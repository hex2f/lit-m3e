import { drag, type DragMove } from '../core/drag.js';
import { startMotion, takeMotion, type MotionOptions, type Spring } from '../core/motion.js';
import type { M3eCard } from './card.js';

/** Width of the strip with the action, as in the guidelines. */
const OPEN = 80;
/** Pull this far beyond the open position, and a release runs the action. */
const ARM = 64;
/** Pixels per second that count as a flick. */
const FLICK = 500;

/** For the way out: quick, and without a swing back into view. */
const LEAVE: Spring = { damping: 1, stiffness: 1400 };
/** For the way back. A swing over the edge would show a gap on the other side. */
const RETURN: Spring = { damping: 1, stiffness: 380 };

/**
 * Swipe: the card slides to the end as one piece, and uncovers its action at the start. A swipe
 * over the whole card runs the action.
 */
export class SwipeController {
  readonly #card: M3eCard;
  readonly #stop: () => void;
  /** How far the card is moved, whatever the direction of reading. */
  #offset = 0;
  /** Where a gesture began. */
  #base = 0;
  #busy = false;

  constructor(card: M3eCard) {
    this.#card = card;
    const stop = drag(card, {
      axis: 'x',
      accept: () => !this.#busy && !card.matches(':disabled'),
      onStart: () => {
        card.cancelPress();
        this.#base = this.#take()[0];
      },
      // There is nothing on the other side.
      onMove: ({ dx }) => this.#place(Math.max(0, this.#base + dx * this.#direction)),
      onEnd: (move, cancelled) => this.#release(move, cancelled),
    });
    // The browser would rather drag a link or an image away.
    const keep = (event: Event) => event.preventDefault();
    card.addEventListener('dragstart', keep);
    this.#stop = () => {
      stop();
      card.removeEventListener('dragstart', keep);
    };
  }

  get #direction() {
    return getComputedStyle(this.#card).direction === 'rtl' ? -1 : 1;
  }

  /** The card has rendered. */
  update(animated: boolean) {
    if (this.#busy) return;
    const { revealed } = this.#card;
    if (revealed) document.addEventListener('pointerdown', this.#outside, true);
    else document.removeEventListener('pointerdown', this.#outside, true);
    const to = revealed ? OPEN : 0;
    if (animated) void this.#spring(to);
    else if (!this.#moving) this.#place(to);
  }

  /** The card leaves the page. */
  pause() {
    document.removeEventListener('pointerdown', this.#outside, true);
    this.#take();
    // While `autoLayout` fades it out, it stays away.
    if (!this.#busy) this.#place(this.#card.revealed ? OPEN : 0);
    this.#busy = false;
  }

  /** The card has no action any more. */
  remove() {
    this.pause();
    this.#place(0);
    this.#stop();
  }

  readonly #outside = (event: Event) => {
    if (!event.composedPath().includes(this.#card)) this.#card.setRevealed(false);
  };

  /** Counts the motions, to know which one is the last. */
  #moving = 0;
  #motions = 0;

  /** Stop where it is. Returns the offset and its speed. */
  #take(): [offset: number, speed: number] {
    const now = takeMotion(this.#card.slider, 'translate');
    takeMotion(this.#card.strip, 'width');
    this.#moving = 0;
    if (!now) return [this.#offset, 0];
    const direction = this.#direction;
    this.#place(Math.max(0, now.values[0]! * direction));
    return [this.#offset, now.velocities[0]! * direction];
  }

  #place(offset: number) {
    const { slider, strip } = this.#card;
    this.#offset = offset;
    slider.style.translate = offset ? `${offset * this.#direction}px 0px` : '';
    strip.style.width = `${offset}px`;
    this.#card.swiped = offset > 0;
  }

  #release({ vx }: DragMove, cancelled: boolean) {
    const speed = vx * this.#direction;
    if (!cancelled && this.#offset > OPEN + ARM && speed > -FLICK) {
      void this.#run(speed);
      return;
    }
    const revealed = speed > FLICK ? true : speed < -FLICK ? false : this.#offset > OPEN / 2;
    void this.#spring(revealed ? OPEN : 0, speed);
    this.#card.setRevealed(revealed);
  }

  async #spring(
    to: number,
    speed?: number,
    spring: MotionOptions['spring'] = to ? 'default-spatial' : RETURN,
  ): Promise<boolean> {
    const [from, current] = this.#take();
    const direction = this.#direction;
    let velocity = speed ?? current;
    // Any faster, and even this spring swings over.
    if (!to) velocity = Math.max(velocity, -from * Math.sqrt(RETURN.stiffness));
    const { slider, strip } = this.#card;
    this.#place(to);
    this.#card.swiped = true;
    const id = (this.#moving = ++this.#motions);
    startMotion(strip, [{ property: 'width', from: [from], velocities: [velocity], to }], {
      spring,
    });
    const motion = startMotion(
      slider,
      [
        {
          property: 'translate',
          from: [from * direction, 0],
          velocities: [velocity * direction, 0],
          to: `${to * direction}px 0px`,
        },
      ],
      { spring, sync: true },
    );
    const ended = await motion.finished;
    if (this.#moving !== id) return false;
    this.#moving = 0;
    if (ended) this.#card.swiped = to > 0;
    return ended;
  }

  /** The card leaves to the side, and the action runs. */
  async #run(speed: number) {
    const card = this.#card;
    this.#busy = true;
    const ended = await this.#spring(card.offsetWidth, speed, LEAVE);
    if (!ended || !card.isConnected) return;
    card.swipeAction?.click();
    // Where the action does not remove the card, it comes back. Some apps need a moment for that.
    await new Promise((resolve) => setTimeout(resolve, 100));
    this.#busy = false;
    if (!card.isConnected || card.hasAttribute('data-leaving')) return;
    card.setRevealed(false);
    void this.#spring(0);
  }
}
