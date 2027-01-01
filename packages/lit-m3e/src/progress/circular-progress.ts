import { html, nothing } from 'lit';
import { property, queryAll } from 'lit/decorators.js';
import { define, flag } from '../core/element.js';
import { prefersReducedMotion } from '../core/motion.js';
import { Glide, now, startAt } from './glide.js';
import { GAP, partsOf, ProgressElement } from './progress-element.js';
import { cuts, dashes, roundLine, ruler, trace, type Wave } from './wave.js';

/**
 * `progress-indicator.circular.active-indicator.wave`: 1.6px high and 15px long, which is a ninth
 * of the ring. The wave keeps its proportions in other sizes.
 */
const AMPLITUDE = 1.6;
const WAVES = 9;
const FLAT: Wave = { amplitude: 0, length: 1, phase: 0 };
/** One curve for each part of a ring without a wave. */
const STEP = 1 / 24;

/** Milliseconds for the wave to travel by one wavelength, measured in the official film. */
const TRAVEL = 717;

// The search, measured in the official film. The ring turns three times at a steady pace, and a
// quarter turn more, quickly, four times. Meanwhile the active part grows and shrinks once.
const SEARCH = 6000;
const TURNS = 3;
const QUARTERS = 4;
const QUARTER_EASING = [0.13, 1, 0.2, 0.92] as const;
const QUARTER_SHARE = 1060 / (SEARCH / QUARTERS);
const GROW_EASING = [0.2, 0, 0, 1] as const;
const SHORTEST = 0.11;
const LONGEST = 0.79;

/** In so many steps of the shortest length or less, the shortest arc gets as long as the longest. */
const PIECES = Math.ceil(partsOf(LONGEST).way / partsOf(SHORTEST).way) - 1;

/** When a function that grows from 0 to 1 gets to a value. */
function reach(grows: (x: number) => number, value: number) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (grows(middle) < value) low = middle;
    else high = middle;
  }
  return value <= 0 ? 0 : value >= 1 ? 1 : high;
}

/** A CSS easing as a function. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, p: number) =>
    3 * (1 - p) ** 2 * p * a + 3 * (1 - p) * p * p * b + p ** 3;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
    return curve(
      y1,
      y2,
      reach((p) => curve(x1, x2, p), x),
    );
  };
}

/** Keyframes for something that is only there in some parts of the time. */
function showsIn(spans: readonly (readonly [from: number, to: number])[]): Keyframe[] {
  const FADE = 0.0005;
  const frames = spans
    .flatMap(([from, to]) => [
      { offset: from - FADE, opacity: 0 },
      { offset: from, opacity: 1 },
      { offset: to, opacity: 1 },
      { offset: to + FADE, opacity: 0 },
    ])
    .filter(({ offset }) => offset >= 0 && offset <= 1);
  if (frames[0]!.offset > 0) frames.unshift({ offset: 0, opacity: 0 });
  if (frames.at(-1)!.offset < 1) frames.push({ offset: 1, opacity: 0 });
  return frames;
}

const quarter = bezier(...QUARTER_EASING);
const grow = bezier(...GROW_EASING);
const growsTo = (value: number) => reach(grow, value);
const css = (points: readonly number[]) => `cubic-bezier(${points.join(',')})`;

/**
 * A ring that shows how far a long process is, or that it is still running. For waits over 5s; for
 * shorter ones there is `m3e-loading-indicator`. Put it in the middle of what is loading: a page,
 * a card or a button.
 *
 * ```html
 * <m3e-circular-progress value="0.4" label="Uploading photos"></m3e-circular-progress>
 * ```
 *
 * Without `value` it is indeterminate. Set the value once it is known, and the ring goes over to it.
 *
 * Set `width` for another size, from 24px to 240px.
 *
 * @csspart indicator - The drawing.
 * @csspart active - The arc that shows the progress.
 * @csspart track - The rest of the ring.
 *
 * @cssprop [--md-comp-progress-indicator-active-indicator-color] - Colour of the active part.
 * @cssprop [--md-comp-progress-indicator-track-color] - Colour of the track.
 *
 * @see https://m3.material.io/components/progress-indicators/overview
 */
@define('m3e-circular-progress')
export class M3eCircularProgress extends ProgressElement {
  /** For the inside of a button: smaller, in the colour of its text, and without a track. */
  @property(flag) plain = false;

  @queryAll('.piece') private readonly pieces!: NodeListOf<SVGPathElement>;

  // Everything on the ring is measured in turns.
  readonly #end = new Glide(0);
  readonly #turn = new Glide(0);
  readonly #endOffset = new Glide(0);
  readonly #turnOffset = new Glide(0);

  /** When the search started, while there is no value. */
  #search: number | undefined;
  /** Where the ring stood at that time. */
  #base = 0;

  #waveStart = 0;
  #wavePhase = 0;

  protected override get stroke() {
    return this.thickness! > 0 ? this.thickness! : this.plain ? 2 : 4;
  }

  get #radius() {
    return Math.max(0, this.width - this.stroke) / 2;
  }

  /** From the middle of a round end to the middle of the next one, across the gap. */
  get #space() {
    return (GAP + this.stroke) / (2 * Math.PI * Math.max(1, this.#radius));
  }

  #phase(time: number) {
    return this.#search === undefined
      ? (((time - this.#waveStart) / TRAVEL) % 1) + 1
      : this.#wavePhase;
  }

  get #longest() {
    // Some of the track has to be left.
    return this.plain ? LONGEST : Math.max(SHORTEST, Math.min(LONGEST, 1 - 2 * this.#space));
  }

  /** The search at a time after its start. */
  #searching(ms: number) {
    const turns = Math.floor(ms / SEARCH);
    const at = ms / SEARCH - turns;
    const quarters = Math.floor(at * QUARTERS);
    const longest = this.#longest;
    const phase = at < 0.5 ? grow(at * 2) : 1 - grow(at * 2 - 1);
    return {
      turn:
        turns * (TURNS + 1) +
        at * TURNS +
        (quarters + quarter((at * QUARTERS - quarters) / QUARTER_SHARE)) / QUARTERS,
      end: SHORTEST + (longest - SHORTEST) * phase,
    };
  }

  /** Per second. */
  #speed(ms: number) {
    const before = this.#searching(Math.max(0, ms - 8));
    const after = this.#searching(Math.max(0, ms - 8) + 16);
    return {
      turn: ((after.turn - before.turn) / 16) * 1000,
      end: ((after.end - before.end) / 16) * 1000,
    };
  }

  protected override search(time: number) {
    this.#search = time;
    this.#base = 0;
  }

  protected override aim() {
    const { fraction } = this;
    const time = now();
    const spatial = this.spring('default-spatial');
    const effects = this.spring('default-effects');
    if (fraction === undefined && this.#search === undefined) {
      // Join the search where its arc is as long as the value was.
      const end = this.#end.value;
      let ms = 0;
      while (ms < SEARCH / 2 && this.#searching(ms).end < end) ms += 16;
      const start = this.#searching(ms);
      const speed = this.#speed(ms);
      this.#wavePhase = this.#phase(time);
      this.#search = time - ms;
      this.#base = this.#turn.value - start.turn;
      this.#endOffset.set(end - start.end);
      this.#endOffset.to(0, spatial, this.#end.velocity - speed.end);
      this.#turnOffset.set(0);
      this.#turnOffset.to(0, spatial, this.#turn.velocity - speed.turn);
    } else if (fraction !== undefined && this.#search !== undefined) {
      const ms = time - this.#search;
      const { turn, end } = this.#searching(ms);
      const speed = this.#speed(ms);
      this.#waveStart = time - this.#wavePhase * TRAVEL;
      this.#search = undefined;
      const at = this.#base + turn + this.#turnOffset.value;
      // On to the top, always forwards.
      this.#turn.set(at);
      this.#turn.to(Math.ceil(at), spatial, speed.turn + this.#turnOffset.velocity);
      this.#end.set(end + this.#endOffset.value);
      this.#end.velocity = speed.end + this.#endOffset.velocity;
      this.#endOffset.set(0);
      this.#turnOffset.set(0);
    }
    if (fraction !== undefined) this.#end.to(fraction, spatial);
    this.amplitude.to(this.waves(fraction), effects);
  }

  protected override step(time: number) {
    const glides = [this.#end, this.#turn, this.#endOffset, this.#turnOffset, this.amplitude];
    for (const glide of glides) glide.step(time);
    return glides.some((glide) => glide.moving);
  }

  protected override finish() {
    for (const glide of [this.#end, this.#turn, this.#endOffset, this.#turnOffset, this.amplitude])
      glide.set(glide.target);
  }

  #wave(phase: number): Wave {
    // `progress-indicator.circular.with-wave.size`: 48px, and 4px more if it is thick.
    const amplitude = (this.amplitude.value * AMPLITUDE * this.width) / (44 + this.stroke);
    return { amplitude, length: 1 / WAVES, phase };
  }

  /** The peaks touch the edge of the box, where the track is. */
  #ring(wave = FLAT) {
    return roundLine(this.width / 2, this.#radius - wave.amplitude, wave);
  }

  #now(time: number) {
    if (this.#search === undefined) return { turn: this.#turn.value, end: this.#end.value };
    if (prefersReducedMotion()) return { turn: 0, end: 0.25 };
    const { turn, end } = this.#searching(time - this.#search);
    return {
      turn: this.#base + turn + this.#turnOffset.value,
      end: end + this.#endOffset.value,
    };
  }

  #trackOf(end: number, share: number) {
    const space = this.#space * share;
    return { from: end + space, to: 1 - space };
  }

  protected override draw(time: number) {
    const { active, track, stroke } = this;
    const { turn, end } = this.#now(time);
    // It comes in as a dot that grows, and the gaps with it.
    const { dot: share, way: to } = partsOf(end);
    const wave = this.#wave(this.#phase(time));
    active.setAttribute('d', trace(this.#ring(wave), 0, to, ...cuts(wave, STEP)));
    active.style.strokeWidth = share < 1 ? `${(stroke * share).toFixed(2)}px` : '';
    const rest = this.#trackOf(to, share);
    // The last bit of the track gets smaller between the two ends that close in on it.
    const room = Math.max(0, 1 + (rest.to - rest.from) / this.#space);
    const middle = (rest.from + rest.to) / 2;
    const [a, b] = room < 1 ? [middle, middle] : [rest.from, rest.to];
    track.setAttribute('d', this.plain || !room ? '' : trace(this.#ring(), a, b, STEP));
    track.style.strokeWidth = room < 1 ? `${(stroke * room).toFixed(2)}px` : '';
    for (const piece of this.pieces) piece.setAttribute('d', '');
    const angle = turn % 1;
    this.#wheel.style.rotate = angle ? `${angle.toFixed(4)}turn` : '';
  }

  /** What turns. With `rotate` on the SVG itself, Chromium works out every frame on the main thread. */
  get #wheel() {
    return this.active.ownerSVGElement!.parentElement!;
  }

  protected override loop(time: number): Animation[] {
    if (this.#search !== undefined) return this.#startSearch(time);
    return this.amplitude.value ? this.#startWave(time) : [];
  }

  #startSearch(time: number) {
    this.active.style.strokeWidth = this.track.style.strokeWidth = '';
    this.#wheel.style.rotate = '';
    const timing = { duration: SEARCH, iterations: Infinity };
    const animations = [
      ...this.#startTurn(timing),
      ...(this.#inPieces ? this.#startPieces(timing) : this.#startDashes(timing)),
    ];
    const start = time - ((time - this.#search!) % SEARCH);
    return animations.map((animation) => startAt(animation, start));
  }

  /** Pieces lie on top of each other, which shows through in a colour that is not solid. */
  get #inPieces() {
    return (
      this.plain && !this.amplitude.value && !/^rgba|\//.test(getComputedStyle(this.active).stroke)
    );
  }

  /**
   * The arc as two: a short one that runs ahead, and one of `pieces` that fills the way behind it.
   * They only turn and show, which browsers do without the main thread. A change of dashes costs it
   * work in each frame. Each one is an SVG of its own, because Safari draws all of an SVG again when
   * something in it moves. It also keeps steps on the main thread, so they are very short fades.
   */
  #startPieces(timing: KeyframeAnimationOptions) {
    const { active, pieces } = this;
    const shortest = partsOf(SHORTEST).way;
    const far = partsOf(this.#longest).way - shortest;
    const arc = (length: number) => trace(this.#ring(), 0, length, STEP);
    active.setAttribute('d', arc(shortest));
    const ahead = active.ownerSVGElement!.animate(
      [0, far, 0].map((turn) => ({ transform: `rotate(${turn}turn)`, easing: css(GROW_EASING) })),
      timing,
    );
    const count = pieces.length;
    const behind = [...pieces].map((piece, i) => {
      piece.setAttribute('d', arc(((i + 1) / count) * far));
      // Each one takes over where the one before it gets too short, and is not longer than the arc.
      const grows = [i, i + 1].map((n) => growsTo(n / count) / 2) as [number, number];
      const shrinks = [i + 1, i].map((n) => 0.5 + growsTo(1 - n / count) / 2) as [number, number];
      const isLast = i === count - 1;
      const spans = isLast ? [[grows[0], shrinks[1]] as const] : [grows, shrinks];
      return piece.ownerSVGElement!.animate(showsIn(spans), timing);
    });
    return [ahead, ...behind];
  }

  #startDashes(timing: KeyframeAnimationOptions) {
    const { active, track } = this;
    const wave = this.#wave(this.#wavePhase);
    const line = this.#ring(wave);
    const lengthTo = ruler(line, 1 / WAVES);
    active.setAttribute('d', trace(line, 0, 1, ...cuts(wave, STEP)));
    const length = 2 * Math.PI * this.#radius;
    // Backwards from the top, so that only the length changes.
    const end = 1 - this.#space;
    const back = trace(
      (d) => {
        const [x, y, dx, dy] = this.#ring()(end - d);
        return [x, y, -dx, -dy];
      },
      0,
      end,
      STEP,
    );
    track.setAttribute('d', this.plain ? '' : back);
    const easing = css(GROW_EASING);
    const lengths = [SHORTEST, this.#longest, SHORTEST].map((value) => partsOf(value).way);
    return [
      active.animate(
        lengths.map((to) => ({ ...dashes([[0, lengthTo(to)]]), easing })),
        timing,
      ),
      track.animate(
        lengths.map((to) => ({
          ...dashes([[0, Math.max(0, end - to - this.#space) * length]]),
          easing,
        })),
        timing,
      ),
    ];
  }

  #startTurn(timing: KeyframeAnimationOptions) {
    const quarters: Keyframe[] = [];
    for (let i = 0; i < QUARTERS; i++) {
      const transform = `rotate(${(i + 1) / QUARTERS}turn)`;
      quarters.push(
        {
          offset: i / QUARTERS,
          transform: `rotate(${i / QUARTERS}turn)`,
          easing: css(QUARTER_EASING),
        },
        { offset: (i + QUARTER_SHARE) / QUARTERS, transform },
      );
    }
    quarters.push({ offset: 1, transform: 'rotate(1turn)' });
    return [
      this.#wheel.animate(
        [{ rotate: `${this.#base}turn` }, { rotate: `${this.#base + TURNS}turn` }],
        timing,
      ),
      this.#wheel.animate(quarters, timing),
    ];
  }

  /** The wave runs against the clock, while the ends of the arc stay in their place. */
  #startWave(time: number) {
    const end = partsOf(this.#end.value).way;
    const wave = this.#wave(0);
    const line = this.#ring(wave);
    const lengthTo = ruler(line, 1 / WAVES);
    this.active.setAttribute('d', trace(line, 0, end + 1 / WAVES, ...cuts(wave, STEP)));
    const keyframes: Keyframe[] = [];
    const STEPS = 16;
    for (let i = 0; i <= STEPS; i++) {
      const moved = i / STEPS / WAVES;
      keyframes.push({
        transform: `rotate(${-moved}turn)`,
        ...dashes([[lengthTo(moved), lengthTo(moved + end)]]),
      });
    }
    const animation = this.active.animate(keyframes, { duration: TRAVEL, iterations: Infinity });
    return [startAt(animation, time - (this.#phase(time) % 1) * TRAVEL)];
  }

  protected override render() {
    return html`<span class="size" style=${this.thick}></span>
      <div class="wheel">
        <svg part="indicator" aria-hidden="true" style=${this.thick}>
          <path class="track" part="track"></path>
          <path class="active" part="active"></path>
        </svg>
        ${
          this.plain
            ? Array.from(
                { length: PIECES },
                () =>
                  html`<svg aria-hidden="true" style=${this.thick}>
                    <path class="active piece" part="active"></path>
                  </svg>`,
              )
            : nothing
        }
      </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-circular-progress': M3eCircularProgress;
  }
}
