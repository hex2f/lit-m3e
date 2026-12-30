import { drag, type DragMove } from '../core/drag.js';
import {
  startMotion,
  takeMotion,
  transition,
  type MotionHandle,
  type MotionOptions,
  type Spring,
} from '../core/motion.js';
import type { M3eListItem } from './list-item.js';

// Sizes of the design kit: buttons are 48px wide, a single one 52px, with 2px between everything.
const GAP = 2;
const WIDTH = 48;
const SINGLE = 52;
const SLIVER = 8;

/** Pull this far beyond the open position, and the main action takes over. */
const ARM = 56;
/** Pixels per second that count as a flick. */
const FLICK = 500;

/** For the way out: quick, and without a swing back into view. */
const LEAVE: Spring = { damping: 1, stiffness: 1400 };

/**
 * Swipe to reveal: the item slides to the start, and its buttons grow in from the end. A swipe
 * over the whole item runs the last one.
 */
export class SwipeController {
  readonly #item: M3eListItem;
  /** How far the item is moved, whatever the direction of reading. */
  #offset = 0;
  /** Where a gesture began. */
  #base = 0;
  #armed = false;
  #busy = false;

  constructor(item: M3eListItem) {
    this.#item = item;
    drag(item, {
      axis: 'x',
      accept: (event) =>
        !this.#busy &&
        !item.matches(':disabled') &&
        item.swipeActions.length > 0 &&
        event.composedPath().includes(item.container) &&
        !event.composedPath().includes(item.handle!),
      onStart: () => {
        item.press.cancel();
        this.#base = this.#take()[0];
        item.context?.list.closeSwiped(item);
      },
      onMove: ({ dx }) => this.#follow(this.#base - dx * this.#direction),
      onEnd: (move, cancelled) => this.#release(move, cancelled),
    });
    // The browser would rather drag a link or an image away.
    item.addEventListener('dragstart', (event) => event.preventDefault());
  }

  get #direction() {
    return getComputedStyle(this.#item).direction === 'rtl' ? -1 : 1;
  }

  /** The offset at which the buttons have their size. */
  get #open() {
    const count = this.#item.swipeActions.length;
    return count === 1 ? SINGLE + GAP : count * (WIDTH + GAP);
  }

  /** The item has rendered. */
  update(animated: boolean) {
    const { revealed } = this.#item;
    // An item that `autoLayout` fades out stays as it is.
    if (this.#busy || this.#item.hasAttribute('data-leaving')) return;
    if (revealed) document.addEventListener('pointerdown', this.#outside, true);
    else document.removeEventListener('pointerdown', this.#outside, true);
    const to = revealed ? this.#open : 0;
    if (animated) this.#spring(to);
    else if (to !== this.#offset && !this.#moving) {
      this.#arm(false);
      this.#show(to);
    }
  }

  /** The item leaves the page. */
  stop() {
    document.removeEventListener('pointerdown', this.#outside, true);
    this.#take();
    if (this.#busy) {
      this.#busy = false;
      return;
    }
    this.#arm(false);
    this.#show(this.#item.revealed ? this.#open : 0);
  }

  readonly #outside = (event: Event) => {
    if (!event.composedPath().includes(this.#item)) this.#item.setRevealed(false);
  };

  #moving: MotionHandle | null = null;

  /** Stop where it is. Returns the offset and its speed. */
  #take(): [offset: number, speed: number] {
    const now = takeMotion(this.#item.container, 'translate');
    takeMotion(this.#item.swipeBox, 'width');
    this.#moving = null;
    if (!now) return [this.#offset, 0];
    const direction = -this.#direction;
    this.#place(Math.max(0, now.values[0]! * direction));
    return [this.#offset, now.velocities[0]! * direction];
  }

  /** Put the item at an offset. The buttons share the room next to it. */
  #place(offset: number) {
    const { container, swipeBox } = this.#item;
    this.#offset = offset;
    container.style.translate = offset ? `${-offset * this.#direction}px 0px` : '';
    swipeBox.style.width = `${Math.max(0, offset - GAP)}px`;
  }

  #show(offset: number) {
    this.#place(offset);
    this.#item.morph('swiped', offset > 0.5);
  }

  #follow(offset: number) {
    // There is nothing on the other side.
    this.#show(Math.max(0, offset));
    this.#arm(offset > this.#open + ARM);
  }

  /** The main action takes all the room, or gives it back. */
  #arm(armed: boolean) {
    if (armed === this.#armed) return;
    this.#armed = armed;
    for (const action of this.#item.swipeActions.slice(0, -1)) {
      transition(action, ['flex-grow'], () => action.classList.toggle('sliver', armed), {
        spring: 'fast-spatial',
      });
    }
  }

  #release({ vx }: DragMove, cancelled: boolean) {
    const item = this.#item;
    const speed = -vx * this.#direction;
    if (this.#armed && !cancelled && speed > -FLICK) {
      this.#run(speed);
      return;
    }
    this.#arm(false);
    const revealed = speed > FLICK ? true : speed < -FLICK ? false : this.#offset > this.#open / 2;
    this.#spring(revealed ? this.#open : 0, speed);
    item.setRevealed(revealed);
  }

  #spring(
    to: number,
    speed?: number,
    spring: MotionOptions['spring'] = 'default-spatial',
  ): Promise<boolean> {
    const { container, swipeBox } = this.#item;
    const [from, moving] = this.#take();
    const velocity = speed ?? moving;
    const direction = -this.#direction;
    this.#place(to);
    // The corners stay round until the item is back.
    this.#item.morph('swiped', true);
    const options = { spring, sync: true };
    const motion = startMotion(
      container,
      [
        {
          property: 'translate',
          from: [from * direction, 0],
          velocities: [velocity * direction, 0],
          to: `${to * direction}px 0px`,
        },
      ],
      options,
    );
    startMotion(
      swipeBox,
      [
        {
          property: 'width',
          from: [Math.max(0, from - GAP)],
          velocities: [velocity],
          to: Math.max(0, to - GAP),
        },
      ],
      options,
    );
    this.#moving = motion;
    return motion.finished.then((ended) => {
      if (this.#moving !== motion) return false;
      this.#moving = null;
      if (ended && !to) this.#item.morph('swiped', false);
      return ended;
    });
  }

  /** The item leaves to the side, and the main action runs. */
  async #run(speed: number) {
    const item = this.#item;
    this.#busy = true;
    // The main action fills the whole item, and the slivers of the others go out of it.
    const slivers = (item.swipeActions.length - 1) * (SLIVER + GAP);
    const ended = await this.#spring(item.offsetWidth + GAP + slivers, speed, LEAVE);
    if (!ended || !item.isConnected) return;
    item.swipeActions.at(-1)?.click();
    // Where the action does not remove the item, it comes back. Some apps need a moment for that.
    await new Promise((resolve) => setTimeout(resolve, 100));
    this.#busy = false;
    if (!item.isConnected || item.hasAttribute('data-leaving')) return;
    this.#arm(false);
    item.setRevealed(false);
    void this.#spring(0);
  }
}
