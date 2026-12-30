/** Pixels per second. */
const SPEED = 14;
/** Seconds to get up to speed, and to come to rest at the ends. */
const RAMP = 1.2;

/** From rest to rest, with a steady speed in between. */
function glide(distance: number) {
  const seconds = Math.max(distance / SPEED + RAMP, 2 * RAMP);
  const speed = distance / (seconds - RAMP);
  const stops: string[] = [];
  const add = (time: number, way: number) =>
    stops.push(`${(way / distance).toFixed(5)} ${((time / seconds) * 100).toFixed(3)}%`);
  for (let i = 0; i <= 10; i++) add((i / 10) * RAMP, (speed * RAMP * (i / 10) ** 2) / 2);
  for (let i = 10; i >= 0; i--)
    add(seconds - (i / 10) * RAMP, distance - (speed * RAMP * (i / 10) ** 2) / 2);
  return { duration: seconds * 1000, easing: `linear(${stops.join()})` };
}

/**
 * Moves a column of the wall slowly up and down. Its animation runs on the compositor, so it stays
 * smooth while the page is busy.
 */
export class Drift {
  #animation?: Animation;
  #running = false;

  constructor(
    private readonly track: HTMLElement,
    private direction: 1 | -1,
    /** Where it starts: 0 shows the top, 1 the bottom. */
    private start: number | undefined,
  ) {}

  /** How far it can move. */
  get room() {
    return Math.max(0, this.track.offsetHeight - this.track.parentElement!.clientHeight);
  }

  get position() {
    return parseFloat(getComputedStyle(this.track).translate.split(' ')[1] ?? '0');
  }

  #place(y: number) {
    const pixel = 1 / devicePixelRatio;
    const at = Math.round(Math.min(0, Math.max(-this.room, y)) / pixel) * pixel;
    this.track.style.translate = `0px ${at}px`;
    return at;
  }

  run() {
    if (this.#running) return;
    this.#running = true;
    this.#leg();
  }

  #leg() {
    const { room } = this;
    if (!room) return;
    const from = this.position;
    if (this.direction < 0 ? from <= -room + 1 : from >= -1) this.direction *= -1;
    const to = this.#place(this.direction < 0 ? -room : 0);
    this.#animation?.cancel();
    this.#animation = this.track.animate(
      { translate: [`0px ${from}px`, `0px ${to}px`] },
      glide(Math.abs(to - from)),
    );
    this.#animation.onfinish = () => this.#leg();
  }

  /** Lets it roll out, and leaves it on a whole pixel, where text is sharp. */
  stop() {
    if (!this.#running) return;
    this.#running = false;
    if (!this.#animation) return;
    const { currentTime, effect } = this.#animation;
    const { duration } = effect!.getComputedTiming();
    const seconds = Math.min(Number(currentTime), Number(duration) - Number(currentTime)) / 1000;
    const speed = SPEED * Math.min(1, Math.max(0, seconds / RAMP));
    const from = this.position;
    const to = this.#place(from + (this.direction * speed) / 5);
    this.#animation.cancel();
    this.#animation = this.track.animate(
      { translate: [`0px ${from}px`, `0px ${to}px`] },
      // It starts with the speed that the column has.
      { duration: 400, easing: 'cubic-bezier(0.33, 0.67, 0.67, 1)' },
    );
  }

  /** The wall has its first size, or another one. */
  resize() {
    if (this.start !== undefined) {
      this.#place(-this.start * this.room);
      this.start = undefined;
    } else if (this.#running) this.#leg();
    else this.#place(this.position);
  }

  /** Brings something in the column into view. */
  show(target: Element, move: (from: number, to: number) => void) {
    const frame = this.track.parentElement!.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    if (box.top >= frame.top + 16 && box.bottom <= frame.bottom - 16) return;
    const from = this.position;
    const middle = (box.top + box.bottom - frame.top - frame.bottom) / 2;
    this.#animation?.cancel();
    this.#running = false;
    move(from, this.#place(from - middle));
  }
}
