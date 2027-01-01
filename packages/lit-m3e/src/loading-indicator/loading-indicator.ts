import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, flag, M3eElement } from '../core/element.js';
import { inSteps, prefersReducedMotion, resolveSpring, springTiming } from '../core/motion.js';
import {
  circle,
  cookie4Sided,
  cookie9Sided,
  oval,
  pentagon,
  pill,
  softBurst,
  sunny,
} from '../core/shape-data.js';
import { mixShapes, morphKeyframes } from '../core/shapes.js';
import { strings } from '../core/strings.js';
import { VisibleController } from '../core/visible.js';
import styles from './loading-indicator.css';

// The motion is measured in the official film, frame by frame: which outline, how far on the way to
// the next one, how large and at which angle. All values below are read from it.

/** The sequence, with the size of each shape in the 38px box, and how much it swells on arrival. */
const STEPS = [
  { shape: softBurst, size: 0.9, swell: 0.03 },
  { shape: cookie9Sided, size: 0.888, swell: 0.05 },
  { shape: pentagon, size: 0.871, swell: 0.07 },
  { shape: pill, size: 0.844, swell: 0.04 },
  { shape: sunny, size: 0.891, swell: 0.115 },
  { shape: cookie4Sided, size: 0.846, swell: 0.05 },
  { shape: oval, size: 0.873, swell: 0.1 },
];
const TOTAL = 4667;
const STEP = TOTAL / STEPS.length;

type Curve = readonly (readonly [ms: number, value: number])[];

/** From one shape to the next. It rests for a moment first, then passes the target by a bit. */
const MORPH: Curve = [
  [0, 0],
  [50, 0],
  [83, 0.03],
  [108, 0.07],
  [125, 0.13],
  [142, 0.27],
  [158, 0.48],
  [175, 0.65],
  [192, 0.8],
  [208, 0.93],
  [225, 1.02],
  [242, 1.06],
  [262, 1.08],
  [292, 1.075],
  [325, 1.05],
  [358, 1.02],
  [400, 1],
  [433, 0.993],
  [500, 1],
  [STEP, 1],
];

/** A quarter turn with each morph. It starts earlier, on top of the steady rotation. */
const TURN_LEAD = 27;
const TURN: Curve = [
  [0, 0],
  [35, 0.02],
  [52, 0.04],
  [69, 0.075],
  [102, 0.178],
  [135, 0.312],
  [152, 0.392],
  [169, 0.49],
  [185, 0.57],
  [219, 0.7],
  [252, 0.828],
  [285, 0.935],
  [302, 0.972],
  [319, 1.008],
  [335, 1.03],
  [369, 1.046],
  [402, 1.03],
  [435, 1.01],
  [469, 0.995],
  [502, 0.99],
  [585, 1],
  [STEP, 1],
];

const SWELL: Curve = [
  [117, 0],
  [142, 0.35],
  [158, 0.6],
  [175, 0.85],
  [208, 1],
  [250, 1],
  [275, 0.9],
  [308, 0.6],
  [342, 0.2],
  [366, 0],
  [383, -0.1],
  [425, 0],
];

const easing = (curve: Curve) =>
  `linear(${curve.map(([ms, value]) => `${value} ${((ms / STEP) * 100).toFixed(2)}%`).join(',')})`;

function at(curve: Curve, ms: number) {
  const next = curve.findIndex(([time]) => time > ms);
  if (next <= 0) return next ? curve.at(-1)![1] : curve[0]![1];
  const [t0, a] = curve[next - 1]!;
  const [t1, b] = curve[next]!;
  return a + ((b - a) * (ms - t0)) / (t1 - t0);
}

interface Loop {
  keyframes: Keyframe[];
  duration: number;
  delay?: number;
}

let loops: Loop[] | undefined;

/** The endless motion, computed once for all indicators. */
function createLoops(): Loop[] {
  const outline: Keyframe[] = [];
  const scale: Keyframe[] = [];
  STEPS.forEach(({ shape, size, swell }, i) => {
    const next = STEPS[(i + 1) % STEPS.length]!;
    const [from, to] = morphKeyframes(shape, next.shape);
    outline.push(
      { offset: i / STEPS.length, clipPath: from, easing: easing(MORPH) },
      { offset: (i + 1) / STEPS.length, clipPath: to },
    );
    const times = new Set([0, ...[...MORPH, ...SWELL].map(([ms]) => ms)]);
    for (const ms of [...times].toSorted((a, b) => a - b)) {
      const base = size + (next.size - size) * at(MORPH, ms);
      const value = base * (1 + swell * at(SWELL, ms));
      if (ms < STEP) scale.push({ offset: (i * STEP + ms) / TOTAL, scale: value.toFixed(4) });
    }
  });
  scale.push({ offset: 1, scale: String(STEPS[0]!.size) });
  const turns = [0, 90, 180, 270, 360].map((angle) => ({
    transform: `rotate(${angle}deg)`,
    easing: easing(TURN),
  }));
  return [
    { keyframes: outline, duration: TOTAL },
    { keyframes: scale, duration: TOTAL },
    { keyframes: [{ rotate: '0deg' }, { rotate: '360deg' }], duration: TOTAL },
    { keyframes: turns, duration: STEP * 4, delay: -TURN_LEAD },
  ];
}

// Before the element: it can be in the page already, and runs as soon as it is defined.
const reduced =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

/**
 * A shape that keeps changing its form while something loads, for waits between 200ms and 5s.
 * It does not say how long it takes. For longer waits, or known progress, use
 * `m3e-linear-progress` or `m3e-circular-progress`.
 *
 * ```html
 * <m3e-loading-indicator label="Loading messages"></m3e-loading-indicator>
 * ```
 *
 * It is 48px wide. Set `width` for another size, from 24px to 240px. In a button, give it the
 * colour of the label: `--md-comp-loading-indicator-active-indicator-color: currentColor`.
 *
 * The motion costs no script while it runs, and stops where nobody sees it. With reduced motion
 * the shape stays the same and its opacity changes slowly instead.
 *
 * @csspart shape - The changing shape.
 *
 * @cssprop [--md-comp-loading-indicator-active-indicator-color] - Colour of the shape.
 * @cssprop [--md-comp-loading-indicator-contained-active-indicator-color] - Colour of the shape in a container.
 * @cssprop [--md-comp-loading-indicator-contained-container-color] - Colour of the container.
 *
 * @see https://m3.material.io/components/loading-indicator/overview
 */
@define('m3e-loading-indicator')
export class M3eLoadingIndicator extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Shows a round container behind the shape, for a place on top of other content. */
  @property(flag) contained = false;

  /**
   * How far a pull to refresh has come, from 0 to 1. The indicator grows in from nothing, and a
   * circle becomes a soft burst. Remove it when the refresh starts, and the loop goes on from there.
   */
  @property({ type: Number }) value?: number;

  /** What is loading, for screen readers. Default: "Loading". */
  @property() label = '';

  @query('.shape') private readonly shape!: HTMLElement;

  readonly #first = `clip-path:${softBurst.css};scale:${STEPS[0]!.size}`;
  #loop: Animation[] = [];
  /** Where the loop goes on. */
  #time = 0;
  readonly #visible: VisibleController | undefined;

  constructor() {
    super();
    if (!isServer)
      this.addController((this.#visible = new VisibleController(this, () => this.#play())));
  }

  get #pulled() {
    return this.value === undefined || this.value === null || Number.isNaN(this.value)
      ? undefined
      : Math.min(1, Math.max(0, this.value));
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!isServer) reduced?.addEventListener('change', this.#restart);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    reduced?.removeEventListener('change', this.#restart);
    // Chromium never frees an element with an animation that is paused. Perhaps it only moves.
    const time = Number(this.#loop[0]?.currentTime ?? 0);
    this.#stop();
    this.#time = time;
  }

  readonly #restart = () => {
    this.#stop();
    this.#play();
  };

  #stop() {
    for (const animation of this.#loop) animation.cancel();
    this.#loop = [];
    this.#time = 0;
  }

  /** Run the loop only while it is on screen and has something to say. */
  #play() {
    if (!this.hasUpdated) return;
    const wanted = this.#visible?.visible && this.#pulled === undefined;
    if (!wanted || prefersReducedMotion()) {
      for (const animation of this.#loop) animation.pause();
      return;
    }
    if (!this.#loop.length) {
      loops ??= createLoops();
      this.#loop = loops.map(({ keyframes, ...timing }) =>
        this.shape.animate(keyframes, { ...timing, iterations: Infinity }),
      );
      for (const animation of this.#loop) animation.currentTime = this.#time;
    }
    for (const animation of this.#loop) animation.play();
    // Transforms do not concern the page, but it draws each step of the outline. All of it belongs
    // together.
    const { startTime } = inSteps(this.#loop[0]!);
    for (const animation of this.#loop) animation.startTime = startTime;
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const pulled = this.#pulled;
    this.setAria({
      role: 'progressbar',
      ariaLabel: this.label || strings.loading,
      ariaValueMin: pulled === undefined ? null : 0,
      ariaValueMax: pulled === undefined ? null : 1,
      ariaValueNow: pulled ?? null,
    });
    this.setState('looping', pulled === undefined);
  }

  protected override updated(changed: PropertyValues) {
    if (!changed.has('value')) return;
    const { shape } = this;
    const pulled = this.#pulled;
    if (pulled !== undefined) {
      this.#stop();
      // As in the film: large early, while the shape changes evenly.
      const grown = 1 - 0.45 * (1 - pulled) ** 3;
      this.style.scale = String(grown);
      this.style.opacity = String(Math.min(1, pulled * 12));
      shape.style.clipPath = mixShapes(circle, softBurst, pulled);
      shape.style.rotate = `${-180 * pulled}deg`;
      return;
    }
    if (changed.get('value') === undefined) return;
    // Released: bring what is there to the start of the loop, which begins with a short rest.
    const { clipPath, rotate } = getComputedStyle(shape);
    const { scale, opacity } = this.style;
    this.style.scale = this.style.opacity = '';
    shape.style.rotate = '';
    shape.style.clipPath = softBurst.css;
    this.#play();
    const timing = springTiming(resolveSpring(this, 'fast-effects'));
    const [, end] = morphKeyframes(circle, softBurst);
    if (!prefersReducedMotion()) {
      shape.animate([{ clipPath }, { clipPath: end }], timing);
      shape.animate(
        [
          { rotate, composite: 'add' },
          { rotate: '-180deg', composite: 'add' },
        ],
        timing,
      );
      this.animate([{ scale }, { scale: '1' }], timing);
    }
    this.animate([{ opacity }, { opacity: 1 }], timing);
  }

  protected override render() {
    return html`<div class="shape" part="shape" style=${this.#first}></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-loading-indicator': M3eLoadingIndicator;
  }
}
