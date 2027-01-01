/**
 * The motion engine: interruptible springs on top of the Web Animations API.
 *
 * Three rules make it easy to use correctly:
 *
 * 1. CSS holds the end state. An animation only covers the way there and leaves nothing behind.
 * 2. Every property remembers its spring, so a new target continues from the current position
 *    *and velocity*. CSS transitions keep the position only, which is visible as a stutter.
 * 3. Springs come from the `--md-sys-motion-spring-*` tokens at the element, so a change of scheme
 *    applies to any part of the page. Spatial motion is skipped when reduced motion is on.
 *
 * `transform`, `translate`, `scale`, `rotate` and `opacity` run on the compositor. A `translate`
 * that has to match a size does not: see `sync`.
 */
import {
  motionSchemes,
  settleTime,
  solveSpring,
  springTiming,
  type Solution,
  type Spring,
  type SpringToken,
} from './spring.js';

export {
  motionSchemes,
  springTiming,
  type MotionScheme,
  type Spring,
  type SpringToken,
} from './spring.js';

export interface MotionOptions {
  /** A spring token or an own spring. Default: `default-spatial`. */
  spring?: SpringToken | Spring;
  /** Milliseconds to wait. The start value is shown while waiting. */
  delay?: number;
  /** Animate a pseudo-element such as `::before`. */
  pseudoElement?: string;
  /**
   * Run although reduced motion is on. For fades that carry meaning. Without it effects springs run
   * and spatial ones do not; with an own spring, colours and opacity do. `false` is for something
   * that moves with an effects spring.
   */
  essential?: boolean;
  /**
   * Keep a `translate` in step with sizes and margins that change at the same time. Browsers move
   * things on a thread of their own, a little ahead of the layout, and more so on a busy page. An
   * edge that should stand still trembles then. It is always on for a `translate` that is animated
   * together with a size of the same element. Firefox does not let itself be told.
   */
  sync?: boolean;
}

export interface MotionHandle {
  /** Resolves to `true` when the motion ended, `false` when something else replaced it. */
  readonly finished: Promise<boolean>;
  /** Stop and show the CSS state at once. */
  cancel(): void;
}

/**
 * `null` as the start stands for what is on screen now. Call `animate()` before the style changes
 * then: if CSS has the new value already, an element at rest has no way to go.
 */
export type MotionTargets = Record<
  string,
  readonly [from: string | number | null, to: string | number]
>;

const reducedMotionQuery =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

export const prefersReducedMotion = () => reducedMotionQuery?.matches ?? false;

const EFFECTS = /opacity|shadow|color|^(fill|stroke)$/;
/** Whether something only changes its looks. An own spring does not say it, but the properties do. */
const isEffects = (spring: SpringToken | Spring, properties: readonly string[]) =>
  typeof spring === 'string'
    ? spring.endsWith('effects')
    : properties.every((property) => EFFECTS.test(property));

/** The spring a token stands for at this element. */
export function resolveSpring(element: Element, spring: SpringToken | Spring): Spring {
  if (typeof spring !== 'string') return spring;
  const style = getComputedStyle(element);
  const name = `--md-sys-motion-spring-${spring}`;
  const damping = parseFloat(style.getPropertyValue(`${name}-damping`));
  const stiffness = parseFloat(style.getPropertyValue(`${name}-stiffness`));
  return damping > 0 && stiffness > 0 ? { damping, stiffness } : motionSchemes.expressive[spring];
}

// A value is split into its numbers and the text between them, so that anything made of
// numbers can be animated: `12px 4px`, `rgb(…)`, `shape(…)`.
interface Parsed {
  numbers: number[];
  text: string[];
}

const NUMBER = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;

function parse(value: string): Parsed {
  const numbers: number[] = [];
  const text: string[] = [];
  let last = 0;
  for (const match of value.matchAll(NUMBER)) {
    numbers.push(parseFloat(match[0]));
    text.push(value.slice(last, match.index));
    last = match.index + match[0].length;
  }
  text.push(value.slice(last));
  return { numbers, text };
}

const round = (n: number) => Math.round(n * 1000) / 1000;

function format(numbers: ArrayLike<number>, text: string[]): string {
  let out = text[0]!;
  for (let i = 0; i < numbers.length; i++) out += round(numbers[i]!) + text[i + 1]!;
  return out;
}

const UNITLESS = new Set([
  'opacity',
  'scale',
  'line-height',
  'font-weight',
  'flex-grow',
  'z-index',
]);
const NON_NEGATIVE =
  /^(width|height|inline-size|block-size|opacity|(min|max)-(width|height)|padding.*|border.*|flex-.*|font-weight)$/;

/** Bring a value to a form in which both ends have the same parts. */
function normalize(property: string, value: string | number): string {
  if (typeof value === 'number') return UNITLESS.has(property) ? `${value}` : `${value}px`;
  const v = value.trim();
  if (property === 'translate') {
    if (v === 'none' || v === '') return '0px 0px';
    return v.includes(' ') ? v : `${v} 0px`;
  }
  if (property === 'scale') {
    if (v === 'none' || v === '') return '1 1';
    return v.includes(' ') ? v : `${v} ${v}`;
  }
  if (property === 'rotate' && (v === 'none' || v === '')) return '0deg';
  if (property === 'border-radius') {
    // One to four values. Spell out all corners, so that any two shapes have the same parts.
    const corners = v.split('/').map((radii) => {
      const [a = '0px', b = a, c = a, d = b] = radii.trim().split(/\s+/);
      return `${a} ${b} ${c} ${d}`;
    });
    return corners.join(' / ');
  }
  return v;
}

const COLOR = /color|^(fill|stroke)$/;
const formOf = ({ text }: Parsed) => text.join();

/**
 * Both ends of a motion in the same form, so that each number has a partner. Colours can come in
 * different notations, or without numbers. Those are mixed. No shadow is one without a size.
 */
function endsOf(property: string, from: string | number, to: string | number): [Parsed, Parsed] {
  if (property === 'box-shadow') {
    const flat = (shadow: string | number) => `${shadow}`.replace(/-?[\d.]+px/g, '0px');
    if (from === 'none') from = flat(to);
    else if (to === 'none') to = flat(from);
  }
  const ends = [from, to].map((value) => parse(normalize(property, value))) as [Parsed, Parsed];
  const [a, b] = ends;
  const isAlike = formOf(a) === formOf(b) && a.numbers.length > 0 && !`${from}`.includes('#');
  if (isAlike || !COLOR.test(property)) return ends;
  const mix = (share: number) => ({
    numbers: [share],
    text: [`color-mix(in srgb, ${from} `, `%, ${to})`],
  });
  return [mix(100), mix(0)];
}

interface Track {
  animation: Animation;
  /** What holds the place for a `translate` that is in step with the layout. */
  holder?: Animation | undefined;
  form: string;
  parts: { target: number; at: Solution }[];
  delay: number;
}

const registry = new WeakMap<Element, Map<string, Track>>();
const trackKey = (property: string, pseudo?: string) =>
  pseudo ? `${pseudo} ${property}` : property;
const kebab = (p: string) =>
  p.startsWith('--') ? p : p.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const camel = (p: string) =>
  p.startsWith('--') ? p : p.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Position and velocity of a running motion, and where it ends. */
function sample(track: Track): { values: number[]; velocities: number[]; targets: number[] } {
  const ms = Math.max(0, Number(track.animation.currentTime ?? 0) - track.delay);
  const values: number[] = [];
  const velocities: number[] = [];
  for (const { target, at } of track.parts) {
    const [distance, velocity] = at(ms / 1000);
    values.push(target + distance);
    velocities.push(velocity);
  }
  return { values, velocities, targets: track.parts.map(({ target }) => target) };
}

/** Steps per second of `inSteps`. All of them divide each other, so they fall on the same frames. */
const PACES = [7.5, 15, 30];

/**
 * Let an endless motion advance in steps too small to see, and not with each frame, of which some
 * screens have 240 per second. For each of them, browsers draw the window again, and for what is not
 * a transform they also work out its styles. Motions that step at the same time share the work.
 * @param speed How many steps per second it needs at least. Beyond 30 it stays as it is.
 * @internal
 */
export function inSteps(animation: Animation, speed = 30) {
  const { effect, startTime } = animation;
  const pace = PACES.find((steps) => steps >= speed);
  const duration = Number(effect?.getTiming().duration);
  if (!pace || !(duration > 0)) return animation;
  effect!.updateTiming({ easing: `steps(${Math.max(1, Math.round((duration / 1000) * pace))})` });
  // It has no start yet if it is about to run.
  const start =
    startTime ?? Number(document.timeline.currentTime) - Number(animation.currentTime ?? 0);
  const step = 1000 / pace;
  animation.startTime = Math.floor(Number(start) / step) * step;
  return animation;
}

const done: MotionHandle = { finished: Promise.resolve(true), cancel() {} };

const GEOMETRY = /width|height|-size$|^margin|^padding|^inset|^clip-path$|^flex/;

/**
 * Move an element on the thread of the layout. Browsers leave a `translate` there that is added to
 * another one, which holds the place of the one in CSS here. Firefox moves it ahead all the same.
 */
function moveInStep(element: Element, keyframes: Keyframe[], timing: KeyframeAnimationOptions) {
  const holder = element.animate({ translate: ['0px 0px', '0px 0px'] }, { duration: 1e6 });
  // It stays at its end until both are taken away.
  const animation = element.animate(keyframes, { ...timing, fill: 'both', composite: 'add' });
  return { holder, animation };
}

/** Where a property starts, for one spring per number in its value. */
interface Leg {
  property: string;
  from: number[];
  velocities?: number[];
  to: Parsed;
}

/** A motion with a known start and velocity. For code that computes them, such as layout motion. */
export interface MotionLeg {
  property: string;
  from: number[];
  velocities?: number[];
  to: string | number;
}

/** Start motions from explicit positions and velocities. @internal */
export function startMotion(
  element: Element,
  legs: readonly MotionLeg[],
  options: MotionOptions = {},
): MotionHandle {
  const tracks = tracksOf(element);
  for (const { property } of legs) take(tracks, trackKey(property, options.pseudoElement));
  const properties = legs.map(({ property }) => property);
  if (skipsMotion(element, properties, options)) return done;
  return run(
    element,
    tracks,
    legs.map((leg) => ({ ...leg, to: parse(normalize(leg.property, leg.to)) })),
    options,
  );
}

/** Stop the motion of a property and return its position and velocity. @internal */
export function takeMotion(element: Element, property: string) {
  const tracks = registry.get(element);
  return tracks && take(tracks, property);
}

/** Whether a property of the element is in motion. */
export const isMoving = (element: Element, property: string) =>
  registry.get(element)?.has(kebab(property)) ?? false;

const tracksOf = (element: Element) => {
  let tracks = registry.get(element);
  if (!tracks) registry.set(element, (tracks = new Map()));
  return tracks;
};

const skipsMotion = (
  element: Element,
  properties: readonly string[],
  { spring = 'default-spatial', essential }: MotionOptions,
) =>
  typeof element.animate !== 'function' ||
  (!(essential ?? isEffects(spring, properties)) && prefersReducedMotion());

/**
 * Animate properties to their new values.
 *
 * ```ts
 * panel.classList.add('open');              // 1. CSS says where it ends
 * animate(panel, { height: [0, 240] });     // 2. the spring gets it there
 * ```
 *
 * A call for a property that is still moving takes over its position and velocity.
 */
export function animate(
  element: Element,
  targets: MotionTargets,
  options: MotionOptions = {},
): MotionHandle {
  const { pseudoElement } = options;
  const tracks = tracksOf(element);
  const skip = skipsMotion(element, Object.keys(targets).map(kebab), options);
  const legs: Leg[] = [];
  for (const name in targets) {
    const property = kebab(name);
    const [start, end] = targets[name]!;
    const key = trackKey(property, pseudoElement);
    const form = tracks.get(key)?.form;
    const isColor = COLOR.test(property);
    // A colour can go on in another notation, so it starts from how it looks.
    const shown =
      start ??
      (isColor || form === undefined
        ? getComputedStyle(element, pseudoElement ?? null).getPropertyValue(property)
        : null);
    const now = take(tracks, key);
    if (skip) continue;
    const [first, to] = endsOf(property, shown ?? end, end);
    const from = shown === null ? now!.values : first.numbers;
    const velocities = isColor && form !== formOf(to) ? undefined : now?.velocities;
    legs.push({ property, from, velocities, to });
  }
  return run(element, tracks, legs, options);
}

function run(
  element: Element,
  tracks: Map<string, Track>,
  legs: Leg[],
  { spring: token = 'default-spatial', delay = 0, pseudoElement, sync }: MotionOptions,
): MotionHandle {
  // Different parts, such as `auto` against a length, cannot be animated. CSS has the end state.
  legs = legs.filter(({ from, to }) => from.length > 0 && from.length === to.numbers.length);
  if (!legs.length) return done;
  const spring = resolveSpring(element, token);
  const animations: Animation[] = [];
  const outcomes: Promise<boolean>[] = [];
  const isInStep = !pseudoElement && (sync || legs.some(({ property }) => GEOMETRY.test(property)));

  for (const { property, from, velocities, to } of legs) {
    const parts: Track['parts'] = [];
    let seconds = 0;
    let moving = false;
    let atRest = true;
    const caps = radiusCaps(element, property, from, to.numbers, pseudoElement);
    if (caps) atRest = false;
    for (let i = 0; i < from.length; i++) {
      const target = to.numbers[i]!;
      const distance = from[i]! - target;
      const velocity = velocities?.[i] ?? 0;
      parts.push({ target, at: solveSpring(spring, distance, velocity) });
      const size = Math.max(Math.abs(distance), Math.abs(velocity) / Math.sqrt(spring.stiffness));
      if (size < 1e-3) continue;
      moving = true;
      if (Math.abs(velocity) > 1e-3) atRest = false;
      seconds = Math.max(seconds, settleTime(spring, distance, velocity, size * 0.001));
    }
    if (!moving) continue;

    const name = camel(property);
    let keyframes: Keyframe[];
    let duration: number;
    let easing = 'linear';
    if (atRest) {
      ({ easing, duration } = springTiming(spring));
      keyframes = [{ [name]: format(from, to.text) }, { [name]: format(to.numbers, to.text) }];
    } else {
      // Each part has its own velocity, which a single easing cannot express: sample the path.
      duration = Math.max(16, seconds * 1000);
      const count = Math.ceil(duration / 12);
      // The parts of a `calc()` may be negative on their own.
      const clamp = NON_NEGATIVE.test(property) && !to.text[0]!.includes('calc');
      keyframes = [];
      for (let i = 0; i <= count; i++) {
        const t = ((i / count) * duration) / 1000;
        const numbers = parts.map(({ target, at }, part) => {
          const value = i === count ? target : target + at(t)[0];
          const cap = caps?.[Math.floor(part / 4)] ?? Infinity;
          return clamp && target >= 0 ? Math.min(cap, Math.max(0, value)) : value;
        });
        keyframes.push({ [name]: format(numbers, to.text) });
      }
    }

    const timing: KeyframeAnimationOptions = {
      duration,
      easing,
      delay,
      fill: 'backwards',
      ...(pseudoElement && { pseudoElement }),
    };
    const form = formOf(to);
    const { animation, holder }: Pick<Track, 'animation' | 'holder'> =
      isInStep && property === 'translate' && form === ',px ,px'
        ? moveInStep(element, keyframes, timing)
        : { animation: element.animate(keyframes, timing) };
    const key = trackKey(property, pseudoElement);
    const track: Track = { animation, holder, form, parts, delay };
    tracks.set(key, track);
    animations.push(animation);
    if (holder) animations.push(holder);
    outcomes.push(
      animation.finished.then(
        () => {
          if (holder) animation.cancel();
          holder?.cancel();
          if (tracks.get(key) === track) tracks.delete(key);
          return true;
        },
        () => {
          holder?.cancel();
          return false;
        },
      ),
    );
  }

  if (!animations.length) return done;
  return {
    finished: Promise.all(outcomes).then((all) => all.every(Boolean)),
    cancel: () => animations.forEach((animation) => animation.cancel()),
  };
}

/** Stop a motion and return where it was, for the next one to continue from. */
function take(tracks: Map<string, Track>, key: string) {
  const track = tracks.get(key);
  if (!track) return undefined;
  const now = sample(track);
  tracks.delete(key);
  track.animation.cancel();
  track.holder?.cancel();
  return now;
}

/** Stop the motion of an element, of all properties or the given ones. */
export function stopMotion(element: Element, ...properties: string[]) {
  const tracks = registry.get(element);
  if (!tracks) return;
  for (const key of properties.length ? properties.map(kebab) : [...tracks.keys()])
    take(tracks, key);
}

/** What a property looks like now, with its velocity per second. For handing over to a gesture. */
export function currentMotion(element: Element, property: string) {
  const track = registry.get(element)?.get(kebab(property));
  return track ? sample(track) : undefined;
}

const RADIUS = /^border-.*radius$/;

function sizeOf(element: Element, pseudo?: string): [width: number, height: number] {
  if (!pseudo && element instanceof HTMLElement) return [element.offsetWidth, element.offsetHeight];
  const style = getComputedStyle(element, pseudo ?? null);
  return [parseFloat(style.width) || 0, parseFloat(style.height) || 0];
}

/**
 * A corner that swings past its largest radius, which is half of the shorter side, would make CSS
 * scale down all the others with it. Where they are not all the same this shows, so such a corner
 * stops there. Returns the largest radius, or the ones across and down if they differ.
 */
function radiusCaps(
  element: Element,
  property: string,
  from: number[],
  to: number[],
  pseudo?: string,
) {
  const even = (radii: number[]) => radii.every((n, i) => n === radii[i - (i % 4)]);
  if (!RADIUS.test(property) || (even(from) && even(to))) return undefined;
  const size = sizeOf(element, pseudo);
  if (to.length < 5) return [Math.max(Math.min(...size) / 2, ...to)];
  return size.map((side, i) => Math.max(side / 2, ...to.slice(i * 4, i * 4 + 4)));
}

/**
 * Computed values as they appear: a fully round corner is half the height, not 9999px or 50%.
 * @internal
 */
export function visualStyles(element: Element, properties: readonly string[], pseudo?: string) {
  const style = getComputedStyle(element, pseudo ?? null);
  let size: ReturnType<typeof sizeOf> | undefined;
  return properties.map((property) => {
    const name = kebab(property);
    const value = style.getPropertyValue(name);
    if (!RADIUS.test(name)) return value;
    const [width, height] = (size ??= sizeOf(element, pseudo));
    // Across and down, which differ if someone says so, or in percent of unequal sides.
    const mark = name === 'border-radius' ? '/' : ' ';
    const [across = '', down = across] = value.split(mark);
    const inPixels = (radii: string, side: number) =>
      radii.trim().replace(/([\d.]+)(px|%)/g, (_, n: string, unit: string) => {
        const [length, limit] =
          unit === '%'
            ? [(Number(n) * side) / 100, side / 2]
            : [Number(n), Math.min(width, height) / 2];
        return `${Math.min(length, limit)}px`;
      });
    const [x, y] = [inPixels(across, width), inPixels(down, height)];
    return x === y ? x : `${x} ${mark} ${y}`;
  });
}

/**
 * Change the state of an element, and animate the listed properties from how they looked before to
 * how CSS says they look after.
 *
 * ```ts
 * transition(button, ['border-radius', 'width'], () => button.classList.toggle('pressed'));
 * ```
 */
export function transition(
  element: Element,
  properties: readonly string[],
  mutate: () => void,
  options?: MotionOptions,
): MotionHandle {
  const change = beginTransition(element, properties, options?.pseudoElement);
  mutate();
  return change(options);
}

/** `transition` in two halves, for state that is applied later, such as a framework's render. */
export function beginTransition(
  element: Element,
  properties: readonly string[],
  pseudoElement?: string,
): (options?: MotionOptions) => MotionHandle {
  const change = new StyleChange(element, properties, pseudoElement);
  return (options) => {
    change.stop();
    change.read();
    return change.run(options);
  };
}

/**
 * A change of styles in single steps, so that many elements can be read before the first of them
 * moves. It can end on another element than the one it started on, which then takes over its look.
 * @internal
 */
export class StyleChange {
  readonly #properties: readonly string[];
  readonly #pseudo: string | undefined;
  readonly #before: string[];
  #element: Element;
  #moving: ReturnType<typeof take>[] = [];
  #after: string[] = [];

  constructor(element: Element, properties: readonly string[], pseudoElement?: string) {
    this.#element = element;
    this.#properties = properties.map(kebab);
    this.#pseudo = pseudoElement;
    this.#before = visualStyles(element, properties, pseudoElement);
  }

  /** The end state is only visible without the running motion on top. */
  stop(target = this.#element) {
    const tracks = tracksOf(target);
    const moving = this.#properties.map((name) => take(tracks, trackKey(name, this.#pseudo)));
    this.#moving = target === this.#element ? moving : [];
    this.#element = target;
  }

  read() {
    this.#after = visualStyles(this.#element, this.#properties, this.#pseudo);
  }

  /** The value of a property before and after. */
  of(property: string): [before: string, after: string] {
    const i = this.#properties.indexOf(property);
    return [this.#before[i]!, this.#after[i]!];
  }

  run(options: MotionOptions = {}): MotionHandle {
    const all = { ...options, pseudoElement: this.#pseudo };
    if (skipsMotion(this.#element, this.#properties, all)) return done;
    const legs: Leg[] = [];
    this.#properties.forEach((property, i) => {
      const now = this.#moving[i];
      let [before, after] = [this.#before[i]!, this.#after[i]!];
      if (before === after && !now) return;
      if (property === 'border-radius' && before.includes('/') !== after.includes('/')) {
        if (before.includes('/')) after = `${after} / ${after}`;
        else before = `${before} / ${before}`;
      }
      const [first, to] = endsOf(property, before, after);
      // A colour can go on in another notation, so it starts from how it looks.
      const going = COLOR.test(property) ? undefined : now;
      const from = going?.values ?? first.numbers;
      legs.push({ property, from, velocities: going?.velocities, to });
    });
    return run(this.#element, tracksOf(this.#element), legs, all);
  }
}
