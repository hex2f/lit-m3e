import { isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { flag, M3eElement } from '../core/element.js';
import {
  motionSchemes,
  prefersReducedMotion,
  resolveSpring,
  type SpringToken,
} from '../core/motion.js';
import { strings } from '../core/strings.js';
import { VisibleController } from '../core/visible.js';
import { Glide, now } from './glide.js';
import styles from './progress.css';

/** Between the active part and the track: `progress-indicator.*.track-active-indicator-space`. */
export const GAP = 4;

/** At 1% the active part is a dot. */
const DOT = 0.01;

/** How much of the dot there is at a value, and how much of the way from the dot to the end. */
export const partsOf = (value: number) => ({
  dot: Math.min(1, Math.max(0, value / DOT)),
  way: Math.min(1, Math.max(0, (value - DOT) / (1 - DOT))),
});

/**
 * What both progress indicators share. A value is drawn once. While it moves to the next one on
 * its spring, the paths are drawn for each frame. The endless motions, which are the travel of the
 * wave and the search of an indeterminate indicator, are animations with keyframes that are
 * computed once: they need no script while they run, and stop where nobody sees them.
 */
export abstract class ProgressElement extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** How much is done, from 0 to `max`. Without it the indicator is indeterminate. */
  @property({ type: Number }) value?: number;

  /** The value at which everything is done. */
  @property({ type: Number }) max = 1;

  /** Gives the active part a wave, for long waits and an expressive tone. */
  @property(flag) wavy = false;

  /** Thickness of the line in pixels. */
  @property({ type: Number }) thickness?: number;

  /** What is in progress, for screen readers: "Loading news article". Default: "Loading". */
  @property() label = '';

  @query('.active') protected readonly active!: SVGPathElement;
  @query('.track') protected readonly track!: SVGPathElement;

  /** Width of the element in pixels, 0 until it is known. */
  protected width = 0;

  /** How high the wave is, from 0 to 1. */
  protected readonly amplitude = new Glide(0);

  #loops: Animation[] = [];
  #frame = 0;
  #stale = true;
  /** New values are shown at once, so it does not matter how they would move. */
  #jumps = false;
  #sizes: ResizeObserver | undefined;
  readonly #visible: VisibleController | undefined;

  constructor() {
    super();
    if (!isServer)
      this.addController((this.#visible = new VisibleController(this, () => this.#seen())));
  }

  /** The value from 0 to 1, or `undefined` if there is none. */
  protected get fraction(): number | undefined {
    const { value, max } = this;
    if (value === undefined || value === null || Number.isNaN(value)) return undefined;
    return Math.min(1, Math.max(0, value / (max > 0 ? max : 1)));
  }

  protected get stroke() {
    return this.thickness! > 0 ? this.thickness! : 4;
  }

  /** The value or the shape changed. Send the numbers on their way. */
  protected abstract aim(): void;
  /** Start the search for a value from its beginning. */
  protected abstract search(time: number): void;
  /** Move all numbers to a time. Returns whether some are still on their way. */
  protected abstract step(time: number): boolean;
  /** Put all numbers to their targets. */
  protected abstract finish(): void;
  /** Draw the current numbers. */
  protected abstract draw(time: number): void;
  /** Start the endless motion, if there is one now. Draws the paths for it. */
  protected abstract loop(time: number): Animation[];

  protected spring(token: SpringToken) {
    // To read a token, browsers bring the styles of the whole page up to date.
    return this.#jumps ? motionSchemes.expressive[token] : resolveSpring(this, token);
  }

  /** The wave is flat near both ends: a start and a result are calm. */
  protected waves(fraction: number | undefined) {
    return this.wavy && (fraction === undefined || (fraction > 0.1 && fraction < 0.95)) ? 1 : 0;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    reduced?.addEventListener('change', this.#restart);
    if (typeof ResizeObserver !== 'function') return;
    this.#sizes ??= new ResizeObserver(([entry]) => {
      const width = entry!.contentRect.width;
      if (width === this.width) return;
      this.width = width;
      this.#restart();
    });
    this.#sizes.observe(this);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    reduced?.removeEventListener('change', this.#restart);
    this.#sizes?.disconnect();
    this.#stop();
  }

  #stop() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    for (const animation of this.#loops) animation.cancel();
    this.#loops = [];
  }

  /** Nothing moves to a new value any more: draw it, and let the endless motion go on. */
  #rest(time: number) {
    this.#stop();
    if (!this.width || !this.hasUpdated) return;
    this.draw(time);
    if (this.#visible?.visible && !prefersReducedMotion()) this.#loops = this.loop(time);
  }

  readonly #restart = () => {
    this.#jumps = true;
    this.#take();
    this.#jumps = false;
    this.finish();
    this.#rest(now());
  };

  #seen() {
    if (this.#visible!.visible && this.fraction === undefined) this.search(now());
    this.#restart();
  }

  /** Take over new values. */
  #take() {
    if (!this.#stale || !this.hasUpdated) return;
    this.#stale = false;
    this.aim();
  }

  // New values are taken over in a frame, because the clock may stand still between frames.
  readonly #tick = () => {
    const time = now();
    this.step(time);
    this.#take();
    if (!this.step(time)) return this.#rest(time);
    this.#stop();
    this.draw(time);
    this.#frame = requestAnimationFrame(this.#tick);
  };

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const { fraction } = this;
    this.setAria({
      role: 'progressbar',
      ariaLabel: this.label || strings.loading,
      ariaValueMin: fraction === undefined ? null : 0,
      ariaValueMax: fraction === undefined ? null : this.max,
      ariaValueNow: fraction === undefined ? null : fraction * this.max,
    });
    this.setState('indeterminate', fraction === undefined);
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (['value', 'max', 'wavy'].some((name) => changed.has(name))) this.#stale = true;
    const still = prefersReducedMotion() || !this.#visible?.visible || !this.width;
    if (still || changed.has('thickness') || changed.has('plain')) this.#restart();
    else if (this.#stale && !this.#frame) this.#frame = requestAnimationFrame(this.#tick);
  }

  /** The style of everything in the shadow root that depends on the thickness. */
  protected get thick() {
    return this.thickness! > 0 ? `--_thickness:${this.thickness}px` : nothing;
  }
}

const reduced =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
