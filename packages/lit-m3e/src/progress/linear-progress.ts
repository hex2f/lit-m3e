import { html } from 'lit';
import { query } from 'lit/decorators.js';
import { define } from '../core/element.js';
import { prefersReducedMotion } from '../core/motion.js';
import { Glide, now, startAt } from './glide.js';
import { GAP, partsOf, ProgressElement } from './progress-element.js';
import { dashes, ruler, straightLine, trace, type Wave } from './wave.js';

/** `progress-indicator.linear.active-indicator.wave` */
const AMPLITUDE = 3;
const WAVELENGTH = 40;
/** `progress-indicator.linear.indeterminate.active-indicator.wave.wavelength` */
const SEARCH_WAVELENGTH = 20;
/** `progress-indicator.linear.stop-indicator.size` */
const STOP = 4;

/** Milliseconds for the wave to travel by one wavelength, measured in the official film. */
const TRAVEL = 908;

type Curve = readonly (readonly [ms: number, position: number])[];

// The search, measured in the official film: two parts run along the track, one after the other.
// 0 is where a part is about to come in at the start, 1 where it has left at the end.
const SEARCH = 1750;
const HEAD_1: Curve = [
  [0, 0],
  [33, 0.006],
  [67, 0.0165],
  [100, 0.029],
  [133, 0.043],
  [167, 0.058],
  [200, 0.078],
  [233, 0.097],
  [267, 0.119],
  [300, 0.146],
  [333, 0.173],
  [367, 0.202],
  [400, 0.235],
  [433, 0.272],
  [467, 0.311],
  [500, 0.354],
  [533, 0.403],
  [567, 0.457],
  [600, 0.517],
  [633, 0.582],
  [667, 0.658],
  [700, 0.743],
  [733, 0.842],
  [767, 0.957],
  [780, 1],
];
const TAIL_1: Curve = [
  [300, 0],
  [333, 0.006],
  [367, 0.021],
  [400, 0.035],
  [433, 0.053],
  [467, 0.07],
  [500, 0.093],
  [533, 0.115],
  [567, 0.14],
  [600, 0.167],
  [633, 0.198],
  [667, 0.235],
  [700, 0.276],
  [733, 0.321],
  [767, 0.377],
  [783, 0.407],
  [800, 0.442],
  [817, 0.613],
  [833, 0.71],
  [850, 0.772],
  [867, 0.815],
  [883, 0.848],
  [900, 0.872],
  [933, 0.914],
  [967, 0.942],
  [1000, 0.965],
  [1033, 0.984],
  [1083, 1],
];
const HEAD_2: Curve = [
  [800, 0],
  [833, 0.006],
  [867, 0.043],
  [900, 0.076],
  [933, 0.113],
  [967, 0.154],
  [1000, 0.202],
  [1033, 0.255],
  [1067, 0.313],
  [1100, 0.38],
  [1133, 0.459],
  [1167, 0.545],
  [1200, 0.648],
  [1233, 0.77],
  [1267, 0.922],
  [1283, 1],
];
const TAIL_2: Curve = [
  [1100, 0],
  [1133, 0.0165],
  [1167, 0.053],
  [1200, 0.095],
  [1233, 0.144],
  [1267, 0.195],
  [1300, 0.255],
  [1333, 0.321],
  [1367, 0.399],
  [1400, 0.486],
  [1433, 0.589],
  [1467, 0.71],
  [1500, 0.862],
  [1527, 1],
];
const PASSES = [
  { head: HEAD_1, tail: TAIL_1 },
  { head: HEAD_2, tail: TAIL_2 },
];

function at(curve: Curve, ms: number) {
  const next = curve.findIndex(([time]) => time > ms);
  if (next < 0) return curve.at(-1)![1];
  if (next === 0) return curve[0]![1];
  const [t0, a] = curve[next - 1]!;
  const [t1, b] = curve[next]!;
  return a + ((b - a) * (ms - t0)) / (t1 - t0);
}

/** Per second. */
const speed = (curve: Curve, ms: number) => ((at(curve, ms + 8) - at(curve, ms - 8)) / 16) * 1000;

/** When a curve reaches a position. */
function timeOf(curve: Curve, position: number) {
  const next = curve.findIndex(([, value]) => value >= position);
  if (next <= 0) return curve[Math.max(0, next)]![0];
  const [t0, a] = curve[next - 1]!;
  const [t1, b] = curve[next]!;
  return t0 + ((t1 - t0) * (position - a)) / (b - a);
}

/** A part of the line, from tail to head, on the scale of the search. */
type Part = readonly [tail: number, head: number];

const GONE: Part = [1, 1];

/**
 * A line that shows how far a long process is, or that it is still running. For waits over 5s; for
 * shorter ones there is `m3e-loading-indicator`. Put it on the edge of what is loading: the top of
 * a page, a card, or the edge that moves when more content comes in.
 *
 * ```html
 * <m3e-linear-progress value="0.4" label="Loading news article"></m3e-linear-progress>
 * ```
 *
 * Without `value` it is indeterminate. Set the value once it is known, and the line goes over to it.
 *
 * The dot at the end marks where the line will arrive. It is needed where the track has less than
 * 3:1 contrast with what is behind it. With more, `::part(stop) { display: none }` removes it.
 *
 * @csspart indicator - The drawing.
 * @csspart active - The line that shows the progress.
 * @csspart track - The rest of the way.
 * @csspart stop - The dot at the end of the track.
 *
 * @cssprop [--md-comp-progress-indicator-active-indicator-color] - Colour of the active part.
 * @cssprop [--md-comp-progress-indicator-track-color] - Colour of the track.
 * @cssprop [--md-comp-progress-indicator-stop-indicator-color] - Colour of the dot at the end.
 *
 * @see https://m3.material.io/components/progress-indicators/overview
 */
@define('m3e-linear-progress')
export class M3eLinearProgress extends ProgressElement {
  @query('.stop') private readonly stop!: SVGCircleElement;

  readonly #head = new Glide(0);
  /** What the first part of the search is away from its curves, after a change from a value. */
  readonly #headOffset = new Glide(0);
  readonly #tailOffset = new Glide(0);
  readonly #wavelength = new Glide(WAVELENGTH);
  readonly #stopSize = new Glide(0);

  /** When the search started, while there is no value. */
  #search: number | undefined;
  /** Parts of an ended search that are still on their way out. */
  #leaving: { pass: number; search: number }[] = [];

  /** When the wave was at its start, or where it rests during a search. */
  #waveStart = 0;
  #wavePhase = 0;

  get #height() {
    return this.stroke + (this.wavy ? 2 * AMPLITUDE : 0);
  }

  /** All positions run from a gap before the start, where nothing is to be seen, to the end. */
  get #scale() {
    return this.width + GAP;
  }

  #headOf(fraction: number) {
    if (!this.width) return fraction;
    const { dot, way } = partsOf(fraction);
    return ((this.stroke + GAP) * dot + (this.width - this.stroke) * way) / this.#scale;
  }

  #phase(time: number) {
    return this.#search === undefined
      ? (((time - this.#waveStart) / TRAVEL) % 1) + 1
      : this.#wavePhase;
  }

  protected override search(time: number) {
    this.#search = time;
  }

  protected override aim() {
    const { fraction } = this;
    const time = now();
    const spatial = this.spring('default-spatial');
    const effects = this.spring('default-effects');
    if (fraction === undefined && this.#search === undefined) {
      // Join the first part of the search where its head is where the value was.
      const phase = this.#phase(time);
      const head = this.#head.value;
      const ms = head > 0 ? timeOf(HEAD_1, Math.min(1, head)) : 0;
      this.#search = time - ms;
      this.#wavePhase = phase;
      this.#headOffset.set(head - at(HEAD_1, ms));
      // From rest, unless it is at the end already, where it only leaves.
      if (head < 0.99) this.#headOffset.to(0, spatial, this.#head.velocity - speed(HEAD_1, ms));
      else this.#headOffset.set(0);
      this.#tailOffset.set(-at(TAIL_1, ms));
      this.#tailOffset.to(0, spatial, -speed(TAIL_1, ms));
    } else if (fraction !== undefined && this.#search !== undefined) {
      const ms = this.#searchTime(time);
      const phase = this.#phase(time);
      const search = time - ms;
      this.#head.set(0);
      PASSES.forEach((pass, i) => {
        const [tail, head] = this.#searching(i, ms);
        if (head * this.#scale <= GAP || tail >= 1) return;
        // A part that is just coming in becomes the value. Others leave the way they came.
        if (tail <= 0) {
          this.#head.value = head;
          this.#head.velocity = speed(pass.head, ms);
        } else this.#leaving.push({ pass: i, search });
      });
      this.#search = undefined;
      this.#headOffset.set(0);
      this.#tailOffset.set(0);
      this.#waveStart = time - phase * TRAVEL;
    }
    if (fraction !== undefined) this.#head.to(this.#headOf(fraction), spatial);
    this.#wavelength.to(fraction === undefined ? SEARCH_WAVELENGTH : WAVELENGTH, spatial);
    this.#stopSize.to(fraction === undefined ? 0 : 1, effects);
    this.amplitude.to(this.waves(fraction), effects);
  }

  protected override step(time: number) {
    const glides = [
      this.#head,
      this.#headOffset,
      this.#tailOffset,
      this.#wavelength,
      this.#stopSize,
      this.amplitude,
    ];
    for (const glide of glides) glide.step(time);
    this.#leaving = this.#leaving.filter(
      ({ pass, search }) => time - search < PASSES[pass]!.tail.at(-1)![0],
    );
    return this.#leaving.length > 0 || glides.some((glide) => glide.moving);
  }

  protected override finish() {
    this.#leaving = [];
    // The place of a value depends on the width.
    this.#head.set(this.fraction === undefined ? 0 : this.#headOf(this.fraction));
    for (const glide of [
      this.#headOffset,
      this.#tailOffset,
      this.#wavelength,
      this.#stopSize,
      this.amplitude,
    ])
      glide.set(glide.target);
  }

  #searchTime(time: number) {
    return Math.max(0, time - this.#search!) % SEARCH;
  }

  #searching(pass: number, ms: number): Part {
    const { head, tail } = PASSES[pass]!;
    const first = pass === 0;
    const from = at(tail, ms) + (first ? this.#tailOffset.value : 0);
    const to = at(head, ms) + (first ? this.#headOffset.value : 0);
    return [Math.min(1, Math.max(0, from)), Math.min(1, Math.max(0, to))];
  }

  /** The active parts, from the start of the line to its end. */
  #parts(time: number): Part[] {
    const leaving = this.#leaving
      .map(({ pass, search }) => this.#searching(pass, time - search))
      .toSorted(([a], [b]) => a - b);
    let own: Part[];
    if (this.#search === undefined) own = [[0, this.#head.value]];
    else if (prefersReducedMotion()) own = [[0.3, 0.7]];
    else {
      const ms = this.#searchTime(time);
      own = [this.#searching(1, ms), this.#searching(0, ms)];
    }
    // A part that is on its way out goes first. The next one waits behind it.
    const limit = leaving[0]?.[0] ?? 1;
    return [
      ...own.map(([tail, head]): Part => [Math.min(tail, limit), Math.min(head, limit)]),
      ...leaving,
    ];
  }

  /**
   * Where the round ends of lines have their centre, in pixels: of the active parts and of the
   * pieces of the track around them. What is out of view is outside of the box, which cuts it off.
   */
  #layout(parts: Part[]) {
    const { width, stroke } = this;
    const half = stroke / 2;
    const centres = (from: number, to: number): [number, number] => {
      if (to - from >= stroke) return [from + half, to - half];
      // No room between two active parts.
      if (from > 0 && to < width) return [-stroke, -stroke];
      const centre = from <= 0 ? to - half : from + half;
      return [centre, centre];
    };
    const edges = parts.map(([tail, head]) => [tail * this.#scale, head * this.#scale - GAP]);
    const active = edges.map(([from, to]) => centres(from!, to!));
    const track = [...edges, undefined].map((next, i) => {
      const before = edges[i - 1];
      return centres(before ? Math.max(0, before[1]! + GAP) : 0, next ? next[0]! - GAP : width);
    });
    return { active, track };
  }

  #wave(phase: number, amplitude = this.amplitude.value): Wave {
    return { phase, amplitude: amplitude * AMPLITUDE, length: this.#wavelength.value };
  }

  #trace(parts: readonly (readonly [number, number])[], wave: Wave) {
    const { width, stroke } = this;
    const height = this.#height;
    const line = straightLine(stroke / 2, height / 2, wave);
    const step = wave.amplitude ? wave.length / 4 : Infinity;
    return parts
      .filter(([from, to]) => to > -stroke / 2 && from < width + stroke / 2)
      .map(([from, to]) => trace(line, from - stroke / 2, to - stroke / 2, step))
      .join('');
  }

  protected override draw(time: number) {
    const { active, track } = this.#layout(this.#parts(time));
    this.active.setAttribute('d', this.#trace(active, this.#wave(this.#phase(time))));
    this.track.setAttribute('d', this.#trace(track, this.#wave(0, 0)));
    const half = this.stroke / 2;
    this.stop.setAttribute('cx', String(this.width - half));
    this.stop.setAttribute('cy', String(this.#height / 2));
    const size = Math.min(STOP, this.stroke) * Math.max(0, this.#stopSize.value);
    this.stop.setAttribute('r', (size / 2).toFixed(2));
  }

  protected override loop(time: number): Animation[] {
    if (this.#search !== undefined) return this.#startSearch();
    return this.amplitude.value ? this.#startWave(time) : [];
  }

  #startSearch() {
    const { width, stroke } = this;
    const height = this.#height;
    const wave = this.#wave(this.#wavePhase);
    // Dashes on one line that is long enough for the parts that are out of view.
    const margin = GAP + 2 * stroke;
    const line = straightLine(stroke / 2, height / 2, wave);
    const lengthTo = wave.amplitude ? ruler(line, wave.length) : (d: number) => d;
    const from = -margin;
    this.active.setAttribute(
      'd',
      trace(line, from, width + margin, wave.amplitude ? wave.length / 4 : Infinity),
    );
    this.track.setAttribute('d', `M${from + stroke / 2} ${height / 2}H${width + margin}`);
    const start = lengthTo(from);
    const times = new Set([0, SEARCH]);
    for (const { head, tail } of PASSES) for (const [ms] of [...head, ...tail]) times.add(ms);
    const active: Keyframe[] = [];
    const track: Keyframe[] = [];
    for (const ms of [...times].toSorted((a, b) => a - b)) {
      const parts = ms === SEARCH ? [GONE, GONE] : [this.#searching(1, ms), this.#searching(0, ms)];
      const lines = this.#layout(parts);
      const offset = ms / SEARCH;
      const along = (d: number) => lengthTo(d - stroke / 2) - start;
      active.push({ offset, ...dashes(lines.active.map(([a, b]) => [along(a), along(b)])) });
      track.push({
        offset,
        ...dashes(lines.track.map(([a, b]) => [a - stroke / 2 - from, b - stroke / 2 - from])),
      });
    }
    return [
      this.#play(this.active, active, SEARCH, this.#search!),
      this.#play(this.track, track, SEARCH, this.#search!),
    ];
  }

  /** The wave moves towards the start, while the ends of the line stay in their place. */
  #startWave(time: number) {
    const [from, to] = this.#layout(this.#parts(time)).active[0]!;
    const wave = this.#wave(0);
    const line = straightLine(from, this.#height / 2, wave);
    const lengthTo = ruler(line, wave.length);
    this.active.setAttribute('d', trace(line, 0, to - from + wave.length, wave.length / 4));
    const keyframes: Keyframe[] = [];
    const STEPS = 16;
    for (let i = 0; i <= STEPS; i++) {
      const moved = (i / STEPS) * wave.length;
      keyframes.push({
        transform: `translateX(${-moved}px)`,
        ...dashes([[lengthTo(moved), lengthTo(moved + to - from)]]),
      });
    }
    return [this.#play(this.active, keyframes, TRAVEL, this.#waveStart)];
  }

  #play(element: Element, keyframes: Keyframe[], duration: number, start: number) {
    const animation = element.animate(keyframes, { duration, iterations: Infinity });
    // Never in the future.
    return startAt(
      animation,
      start - Math.max(0, Math.ceil((start - now()) / duration)) * duration,
    );
  }

  protected override render() {
    return html`<svg part="indicator" aria-hidden="true" height=${this.#height} style=${this.thick}>
      <path class="track" part="track"></path>
      <path class="active" part="active"></path>
      <circle class="stop" part="stop"></circle>
    </svg>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-linear-progress': M3eLinearProgress;
  }
}
