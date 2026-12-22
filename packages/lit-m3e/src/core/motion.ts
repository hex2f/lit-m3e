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
 * `transform`, `translate`, `scale`, `rotate` and `opacity` run on the compositor.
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
   * and spatial ones do not; `false` is for something that moves with an effects spring.
   */
  essential?: boolean;
}

export interface MotionHandle {
  /** Resolves to `true` when the motion ended, `false` when something else replaced it. */
  readonly finished: Promise<boolean>;
  /** Stop and show the CSS state at once. */
  cancel(): void;
}

/** `null` as the start stands for what is on screen now. */
export type MotionTargets = Record<
  string,
  readonly [from: string | number | null, to: string | number]
>;

const reducedMotionQuery =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

export const prefersReducedMotion = () => reducedMotionQuery?.matches ?? false;

const isEffects = (spring: SpringToken | Spring) =>
  typeof spring === 'string' ? spring.endsWith('effects') : spring.damping >= 1;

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
  if (property === 'border-radius' && !v.includes('/')) {
    // One to four values. Spell out all corners, so that any two shapes have the same parts.
    const [a = '0px', b = a, c = a, d = b] = v.split(/\s+/);
    return `${a} ${b} ${c} ${d}`;
  }
  return v;
}

interface Track {
  animation: Animation;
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

/** Position and velocity of a running motion. */
function sample(track: Track): { values: number[]; velocities: number[] } {
  const ms = Math.max(0, Number(track.animation.currentTime ?? 0) - track.delay);
  const values: number[] = [];
  const velocities: number[] = [];
  for (const { target, at } of track.parts) {
    const [distance, velocity] = at(ms / 1000);
    values.push(target + distance);
    velocities.push(velocity);
  }
  return { values, velocities };
}

const done: MotionHandle = { finished: Promise.resolve(true), cancel() {} };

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
  if (skipsMotion(element, options)) return done;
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

const skipsMotion = (element: Element, { spring = 'default-spatial', essential }: MotionOptions) =>
  typeof element.animate !== 'function' ||
  (!(essential ?? isEffects(spring)) && prefersReducedMotion());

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
  const skip = skipsMotion(element, options);
  const legs: Leg[] = [];
  for (const name in targets) {
    const property = kebab(name);
    const [start, end] = targets[name]!;
    const now = take(tracks, trackKey(property, pseudoElement));
    if (skip) continue;
    const to = parse(normalize(property, end));
    let from: number[];
    if (start === null && now) from = now.values;
    else {
      const value =
        start ?? getComputedStyle(element, pseudoElement ?? null).getPropertyValue(property);
      from = parse(normalize(property, value)).numbers;
    }
    legs.push({ property, from, velocities: now?.velocities, to });
  }
  return run(element, tracks, legs, options);
}

function run(
  element: Element,
  tracks: Map<string, Track>,
  legs: Leg[],
  { spring: token = 'default-spatial', delay = 0, pseudoElement }: MotionOptions,
): MotionHandle {
  // Different parts, such as `auto` against a length, cannot be animated. CSS has the end state.
  legs = legs.filter(({ from, to }) => from.length > 0 && from.length === to.numbers.length);
  if (!legs.length) return done;
  const spring = resolveSpring(element, token);
  const animations: Animation[] = [];
  const outcomes: Promise<boolean>[] = [];

  for (const { property, from, velocities, to } of legs) {
    const parts: Track['parts'] = [];
    let seconds = 0;
    let moving = false;
    let atRest = true;
    const cap = radiusCap(element, property, from, to.numbers, pseudoElement);
    if (cap < Infinity) atRest = false;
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
        const numbers = parts.map(({ target, at }) => {
          const value = i === count ? target : target + at(t)[0];
          return clamp && target >= 0 ? Math.min(cap, Math.max(0, value)) : value;
        });
        keyframes.push({ [name]: format(numbers, to.text) });
      }
    }

    const animation = element.animate(keyframes, {
      duration,
      easing,
      delay,
      fill: 'backwards',
      ...(pseudoElement && { pseudoElement }),
    });
    const key = trackKey(property, pseudoElement);
    const track: Track = { animation, parts, delay };
    tracks.set(key, track);
    animations.push(animation);
    outcomes.push(
      animation.finished.then(
        () => {
          if (tracks.get(key) === track) tracks.delete(key);
          return true;
        },
        () => false,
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

/** The largest radius a corner can have: half of the shorter side. */
function maxRadius(element: Element, pseudo?: string) {
  if (!pseudo && element instanceof HTMLElement)
    return Math.min(element.offsetWidth, element.offsetHeight) / 2;
  const style = getComputedStyle(element, pseudo ?? null);
  return Math.min(parseFloat(style.width) || 0, parseFloat(style.height) || 0) / 2;
}

/**
 * A corner that swings past its largest radius would make CSS scale down all the others with it.
 * Where they are not all the same this shows, so such a corner stops there.
 */
function radiusCap(
  element: Element,
  property: string,
  from: number[],
  to: number[],
  pseudo?: string,
) {
  const even = (radii: number[]) => radii.every((radius) => radius === radii[0]);
  if (!RADIUS.test(property) || (even(from) && even(to))) return Infinity;
  return Math.max(maxRadius(element, pseudo), ...to);
}

/** Computed values as they appear, so that a fully round corner is half the height, not 9999px. */
function visualStyles(element: Element, properties: readonly string[], pseudo?: string) {
  const style = getComputedStyle(element, pseudo ?? null);
  let limit: number | undefined;
  return properties.map((property) => {
    const name = kebab(property);
    const value = style.getPropertyValue(name);
    if (!RADIUS.test(name) || value.includes('%')) return value;
    limit ??= maxRadius(element, pseudo);
    return value.replace(NUMBER, (n) => String(Math.min(parseFloat(n), limit!)));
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
  const before = visualStyles(element, properties, pseudoElement);
  return (options = {}) => {
    const tracks = tracksOf(element);
    // Stop first: the end state is only visible without the running motion on top.
    const moving = properties.map((p) => take(tracks, trackKey(kebab(p), pseudoElement)));
    const after = visualStyles(element, properties, pseudoElement);
    const all = { ...options, pseudoElement };
    if (skipsMotion(element, all)) return done;
    const legs: Leg[] = [];
    properties.forEach((p, i) => {
      const property = kebab(p);
      const now = moving[i];
      if (before[i] === after[i] && !now) return;
      legs.push({
        property,
        from: now?.values ?? parse(normalize(property, before[i]!)).numbers,
        velocities: now?.velocities,
        to: parse(normalize(property, after[i]!)),
      });
    });
    return run(element, tracks, legs, all);
  };
}
