/**
 * The Material shape library in CSS, and morphs between any two shapes.
 *
 * A shape is a closed outline of cubic curves, written as `clip-path: shape(…)` in percent, so it
 * follows the size of the element. The outlines are in `shape-data.ts`, one export per shape.
 *
 * To morph, both outlines are cut into the same number of curves. Where to cut is decided by their
 * *features*: every rounded or sharp corner of one shape goes to a near corner of the other one,
 * outward to outward and inward to inward, and the outline in between is spread evenly. So a lobe
 * becomes a lobe, instead of sliding along the edge. Where the corners do not fit together, both
 * meet in eight directions instead.
 */
import {
  prefersReducedMotion,
  startMotion,
  takeMotion,
  type MotionHandle,
  type MotionOptions,
} from './motion.js';

/** A corner of an outline, for matching. */
interface Feature {
  /** Its middle, as a part of the length of the outline. */
  at: number;
  x: number;
  y: number;
  /** Points outward. */
  convex: boolean;
}

/** Where an outline starts, then for each curve its end and its two control points: x, y. */
type Points = number[];

interface Outline {
  points: Points;
  /** Part of the length at which each curve ends. The last one is 1. */
  ends: number[];
  features: Feature[];
}

/** A shape of the library. */
export class Shape {
  readonly name: string;
  readonly #data: string;
  #outline?: Outline;
  #css?: string;

  constructor(name: string, data: string) {
    this.name = name;
    this.#data = data;
  }

  /** @internal */
  get outline(): Outline {
    return (this.#outline ??= decode(this.#data));
  }

  /** The shape as a value for `clip-path`, `shape-outside` or `offset-path`. */
  get css(): string {
    return (this.#css ??= shapeCss(this.outline.points));
  }

  /** How far it reaches from the middle, as a part of half the box. Above 1 it has corners. */
  get reach(): number {
    const { points } = this.outline;
    let far = 0;
    for (let i = 2; i < points.length; i += 6)
      far = Math.max(far, Math.hypot(points[i]! - 50, points[i + 1]! - 50));
    return Math.max(1, far / 50);
  }

  toString() {
    return this.css;
  }
}

/**
 * The compact form: the start, then a letter for each part (`v` corner outward, `c` corner inward,
 * `e` edge, `r` round without corners) with its curves, all relative to where the curve starts, in hundredths of a percent.
 * A straight line has only an end.
 */
function decode(data: string): Outline {
  const [start, ...parts] = data.split(/(?=[a-z])/);
  const numbers = (text: string) => (text.match(/-?\d+/g) ?? []).map((n) => Number(n) / 100);
  const points = numbers(start!);
  const corners: [from: number, to: number, convex: boolean][] = [];
  let [x, y] = points as [number, number];
  for (const part of parts) {
    const from = points.length;
    const n = numbers(part);
    const line = n.length === 2;
    for (let i = 0; i < n.length; i += 6) {
      const [ex, ey] = [n[i]!, n[i + 1]!];
      const control = line ? [ex / 3, ey / 3, (ex * 2) / 3, (ey * 2) / 3] : n.slice(i + 2, i + 6);
      points.push(x + ex, y + ey, ...control.map((c, k) => c + (k % 2 ? y : x)));
      x += ex;
      y += ey;
    }
    if ('vc'.includes(part[0]!)) corners.push([from, points.length, part[0] === 'v']);
  }
  const ends = measure(points);
  const endOf = (index: number) => (index > 2 ? ends[(index - 2) / 6 - 1]! : 0);
  const pointAt = (index: number) => (index > 2 ? index - 6 : 0);
  return {
    points,
    ends,
    features: corners.map(([from, to, convex]) => {
      const [a, b] = [pointAt(from), pointAt(to)];
      return {
        at: (endOf(from) + endOf(to)) / 2,
        x: (points[a]! + points[b]!) / 2,
        y: (points[a + 1]! + points[b + 1]!) / 2,
        convex,
      };
    }),
  };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A coordinate of a curve. `i` is the index of its end. */
function curveAt(p: Points, i: number, t: number) {
  const a = p[i > 7 ? i - 6 : i - 2]!;
  const [b, c, d] = [p[i + 2]!, p[i + 4]!, p[i]!];
  const s = 1 - t;
  return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d;
}

const STEPS = 8;

/** Lengths along one curve, at equal steps. */
function lengths(p: Points, i: number): number[] {
  const out = [0];
  let [x, y] = [curveAt(p, i, 0), curveAt(p, i + 1, 0)];
  for (let k = 1; k <= STEPS; k++) {
    const [nx, ny] = [curveAt(p, i, k / STEPS), curveAt(p, i + 1, k / STEPS)];
    out.push(out[k - 1]! + Math.hypot(nx - x, ny - y));
    [x, y] = [nx, ny];
  }
  return out;
}

function measure(points: Points): number[] {
  const ends: number[] = [];
  let total = 0;
  for (let i = 2; i < points.length; i += 6) ends.push((total += lengths(points, i)[STEPS]!));
  return ends.map((end, i) => (i === ends.length - 1 ? 1 : end / total));
}

/** The part of a curve between two times, appended to `out`: end and control points. */
function slice(p: Points, i: number, t0: number, t1: number, out: Points) {
  const parts: number[][] = [];
  for (const k of [i, i + 1]) {
    const a = p[k > 7 ? k - 6 : k - 2]!;
    const [b, c, d] = [p[k + 2]!, p[k + 4]!, p[k]!];
    // The blossom of the curve gives the control points of any part of it.
    const at = (u: number, v: number, w: number) => {
      const [ab, bc, cd] = [mix(a, b, u), mix(b, c, u), mix(c, d, u)];
      return mix(mix(ab, bc, v), mix(bc, cd, v), w);
    };
    parts.push([at(t1, t1, t1), at(t0, t0, t1), at(t0, t1, t1)]);
  }
  for (let k = 0; k < 3; k++) out.push(parts[0]![k]!, parts[1]![k]!);
}

const CLOSE = 1e-4;
const wrap = (n: number) => ((n % 1) + 1) % 1;
/** Distance along a closed outline, in either direction. */
const apart = (a: number, b: number) => Math.min(wrap(a - b), wrap(b - a));

/** Position on a round outline in the direction of a point, seen from the middle. */
function facing({ points, ends }: Outline, x: number, y: number): number {
  let best = -2;
  let at: [curve: number, time: number] = [0, 0];
  const look = (curve: number, time: number) => {
    const dx = curveAt(points, 2 + curve * 6, time) - 50;
    const dy = curveAt(points, 3 + curve * 6, time) - 50;
    const near = (dx * (x - 50) + dy * (y - 50)) / Math.hypot(dx, dy);
    if (near > best) [best, at] = [near, [curve, time]];
  };
  ends.forEach((_, curve) => {
    for (let k = 0; k < STEPS; k++) look(curve, k / STEPS);
  });
  for (let step = 1 / STEPS; step > 1e-4; step /= 2) {
    const [curve, time] = at;
    if (time >= step) look(curve, time - step);
    if (time + step <= 1) look(curve, time + step);
    if (time < step) look((curve || ends.length) - 1, 1 + time - step);
  }
  const [curve, time] = at;
  const start = curve ? ends[curve - 1]! : 0;
  const table = lengths(points, 2 + curve * 6);
  const k = Math.min(STEPS - 1, Math.floor(time * STEPS));
  const length = mix(table[k]!, table[k + 1]!, time * STEPS - k);
  return start + (length / table[STEPS]!) * (ends[curve]! - start);
}

type Matches = [number, number][];

/** Both outlines meet in eight directions, seen from the middle. */
const matchDirections = (a: Outline, b: Outline): Matches =>
  Array.from({ length: 8 }, (_, i): [number, number] => {
    const x = 50 + 50 * Math.cos((i * Math.PI) / 4);
    const y = 50 + 50 * Math.sin((i * Math.PI) / 4);
    return [facing(a, x, y), facing(b, x, y)];
  }).toSorted((p, q) => p[0] - q[0]);

/**
 * Pairs of positions on both outlines that belong together, in order. If `strict`, corners that
 * could go either way are left out.
 */
function matchFeatures(a: Outline, b: Outline, strict: boolean): Matches {
  const pairs: { distance: number; from: Feature; to: Feature }[] = [];
  if (!a.features.length || !b.features.length) {
    // A round shape has no corners. Any place on it can become one.
    for (const feature of [...a.features, ...b.features]) {
      const { x, y } = feature;
      const other = { ...feature, at: facing(a.features.length ? b : a, x, y) };
      const [from, to] = a.features.length ? [feature, other] : [other, feature];
      pairs.push({ distance: 0, from, to });
    }
  } else {
    for (const from of a.features) {
      for (const to of b.features) {
        if (from.convex !== to.convex) continue;
        pairs.push({ distance: Math.hypot(from.x - to.x, from.y - to.y), from, to });
      }
    }
    pairs.toSorted((p, q) => p.distance - q.distance);
  }
  const map: Matches = [];
  const used = new Set<Feature>();
  const isFree = (pair: { from: Feature; to: Feature }) =>
    !used.has(pair.from) && !used.has(pair.to);
  // The nearest first. Later ones have to fit in without crossing them.
  const add = (pair: (typeof pairs)[number]) => {
    if (!isFree(pair)) return;
    const { from, to, distance } = pair;
    // Halfway between two corners: taking either would twist a symmetric shape.
    if (
      strict &&
      pairs.some(
        (other) =>
          other !== pair &&
          (other.from === from || other.to === to) &&
          Math.abs(other.distance - distance) < 0.5 &&
          isFree(other),
      )
    )
      return;
    let index = map.findIndex(([at]) => at > from.at);
    if (index < 0) index = map.length;
    const before = map.at(index - 1);
    const after = map[index % map.length];
    if (before && after) {
      if ([before, after].some(([f, t]) => apart(f, from.at) < CLOSE || apart(t, to.at) < CLOSE))
        return;
      if (map.length > 1 && wrap(to.at - before[1]) > wrap(after[1] - before[1])) return;
    }
    map.splice(index, 0, [from.at, to.at]);
    used.add(from).add(to);
  };
  pairs.forEach(add);
  return map;
}

/** How far the outline has to move, on average, if both belong together like this. */
function effort(a: Outline, b: Outline, map: Matches): number {
  const COUNT = 48;
  const pointAt = (outline: Outline, position: number) => {
    const [curve, time] = locate(outline, position);
    const i = 2 + curve * 6;
    return [curveAt(outline.points, i, time), curveAt(outline.points, i + 1, time)] as const;
  };
  let sum = 0;
  for (let i = 0; i < COUNT; i++) {
    const [x, y] = pointAt(a, i / COUNT);
    const [u, v] = pointAt(b, translate(map, i / COUNT));
    sum += Math.hypot(u - x, v - y);
  }
  return sum / COUNT;
}

/** The best way to bring two outlines together. */
function match(a: Outline, b: Outline): Matches {
  if (!a.features.length && !b.features.length) return matchDirections(a, b);
  const maps = [
    matchFeatures(a, b, true),
    matchFeatures(a, b, false),
    matchDirections(a, b),
  ].filter((map) => map.length > 1);
  // Too few corners, or corners in another order, can twist the outline: then it has to go further.
  const efforts = maps.map((map) => effort(a, b, map));
  return maps[efforts.indexOf(Math.min(...efforts))]!;
}

/** Position on the other outline, straight between the matched features. */
function translate(map: [number, number][], position: number, back = false): number {
  const [x, y] = back ? [1, 0] : [0, 1];
  let index = 0;
  let nearest = 2;
  map.forEach((pair, i) => {
    const behind = wrap(position - pair[x]!);
    if (behind < nearest) [nearest, index] = [behind, i];
  });
  const from = map[index]!;
  const to = map[(index + 1) % map.length]!;
  const span = wrap(to[x]! - from[x]!) || 1;
  return wrap(from[y]! + (nearest / span) * (wrap(to[y]! - from[y]!) || 1));
}

/** One way from an outline to another: both cut into the same curves. */
interface Pair {
  a: Points;
  b: Points;
  /** Cuts of `a`, on its own outline. For the velocity, which is cut the same way. */
  cuts: Cut[];
  /** The start and end shape, to find the features of what is in between. */
  from: Outline;
  to: Outline;
  /** Positions of the end of each curve on both outlines. */
  ends: [number, number][];
}

type Cut = [curve: number, from: number, to: number];

/** Find the curve and the time at a position of an outline. */
function locate({ points, ends }: Outline, position: number): [curve: number, time: number] {
  let curve = ends.findIndex((end) => end > position - 1e-9);
  if (curve < 0) curve = ends.length - 1;
  const start = curve ? ends[curve - 1]! : 0;
  const part = (position - start) / (ends[curve]! - start || 1);
  const table = lengths(points, 2 + curve * 6);
  const length = part * table[STEPS]!;
  let k = table.findIndex((l) => l >= length);
  if (k < 1) return [curve, k < 0 ? 1 : 0];
  const step = table[k]! - table[k - 1]!;
  k += (length - table[k]!) / (step || 1);
  return [curve, k / STEPS];
}

/** Cut an outline at sorted positions, starting at the first. They may wrap around once. */
function cutAt(outline: Outline, positions: number[]): Cut[] {
  const { ends } = outline;
  const places = positions.map((position): [number, number] => {
    // Meet the ends of curves exactly.
    const near = ends.findIndex((end) => apart(end, position) < CLOSE / 2);
    return near >= 0 ? [near, 1] : locate(outline, position);
  });
  return places.map((place, i): Cut => {
    const [curve, to] = places[(i + 1) % places.length]!;
    const from = place[0] === curve && place[1] < to ? place[1] : 0;
    return [curve, from, to];
  });
}

/** The start and the curves of an outline between cuts. */
function applyCuts(points: Points, cuts: Cut[]): Points {
  const out: Points = [0, 0];
  for (const [curve, from, to] of cuts) slice(points, 2 + curve * 6, from, to, out);
  // Closed: it starts where it ends.
  [out[0], out[1]] = [out.at(-6)!, out.at(-5)!];
  return out;
}

const meets = (p: [number, number], q: [number, number]) =>
  apart(p[0], q[0]) < CLOSE * 5 && apart(p[1], q[1]) < CLOSE * 20;

function pairUp(from: Outline, to: Outline): Pair {
  const map = match(from, to);
  // All ends of curves of both, as positions on both. Ends that nearly meet become one.
  const all = [
    ...from.ends.map((end): [number, number, boolean] => [wrap(end), translate(map, end), true]),
    ...to.ends.map((end): [number, number, boolean] => [
      translate(map, end, true),
      wrap(end),
      false,
    ]),
  ].toSorted((p, q) => p[0] - q[0]);
  const ends: [number, number][] = [];
  let ours = false;
  for (const [a, b, own] of all) {
    const last = ends.at(-1);
    if (last && meets(last, [a, b])) {
      // Keep the exact end of each side.
      if (own && !ours) last[0] = a;
      if (!own && ours) last[1] = b;
      continue;
    }
    ends.push([a, b]);
    ours = own;
  }
  if (ends.length > 1 && meets(ends[0]!, ends.at(-1)!)) {
    // The start of the outline is one of our ends.
    const [, b] = ends.pop()!;
    if (!ours) ends[0]![1] = b;
  }
  const cuts = cutAt(
    from,
    ends.map((end) => end[0]),
  );
  return {
    a: applyCuts(from.points, cuts),
    b: applyCuts(
      to.points,
      cutAt(
        to,
        ends.map((end) => end[1]),
      ),
    ),
    cuts,
    from,
    to,
    ends,
  };
}

const percent = (n: number) => `${Math.round(n * 1000) / 1000}%`;

/** An outline as a CSS `shape()`. */
function shapeCss(p: Points): string {
  let out = `shape(from ${percent(p[0]!)} ${percent(p[1]!)}`;
  for (let i = 2; i < p.length; i += 6) {
    const [x, y, ax, ay, bx, by] = p.slice(i, i + 6).map(percent);
    out += `,curve to ${x} ${y} with ${ax} ${ay}/${bx} ${by}`;
  }
  return `${out},close)`;
}

/** All ways between shapes that were asked for, since sequences come back to them. */
const pairs = new WeakMap<Shape, Map<Shape, Pair>>();

function pairOf(from: Shape, to: Shape): Pair {
  let ways = pairs.get(from);
  if (!ways) pairs.set(from, (ways = new Map()));
  let pair = ways.get(to);
  if (!pair) ways.set(to, (pair = pairUp(from.outline, to.outline)));
  return pair;
}

/**
 * Two values for `clip-path` that the browser can animate between, for a CSS or Web Animation of
 * your own. For a single change use `morphShape`.
 */
export function morphKeyframes(from: Shape, to: Shape): [string, string] {
  const { a, b } = pairOf(from, to);
  return [shapeCss(a), shapeCss(b)];
}

/**
 * The outline on the way between two shapes, for a morph that follows a gesture or the scroll
 * position. `progress` goes from 0 to 1, and may go beyond a little.
 */
export function mixShapes(from: Shape, to: Shape, progress: number): string {
  const { a, b } = pairOf(from, to);
  return shapeCss(a.map((value, i) => mix(value, b[i]!, progress)));
}

/** What an element is clipped to, and the pair of outlines while it is on the way. */
const current = new WeakMap<Element, { shape: Shape; pair?: Pair }>();

/** The outline on screen in the middle of a morph, with the features it is made of. */
function between({ a, b, from, to, ends }: Pair, points: Points): Outline {
  const distance = (other: Points) =>
    points.reduce((sum, value, i) => sum + Math.abs(value - other[i]!), 0);
  const side = to.features.length && (distance(a) > distance(b) || !from.features.length) ? 1 : 0;
  const measured = measure(points);
  const features = (side ? to : from).features.map((feature): Feature => {
    // Which curve holds the feature, and how far into it.
    let curve = 0;
    let into = 2;
    ends.forEach((end, i) => {
      const behind = wrap(feature.at - end[side]!);
      if (behind < into) [into, curve] = [behind, i];
    });
    const span = wrap(ends[(curve + 1) % ends.length]![side]! - ends[curve]![side]!) || 1;
    const start = curve ? measured[curve - 1]! : 0;
    const at = start + (into / span) * (measured[curve]! - start);
    const outline = { points, ends: measured, features: [] };
    const [i, t] = locate(outline, at);
    const x = curveAt(points, 2 + i * 6, t);
    const y = curveAt(points, 3 + i * 6, t);
    return { at, x, y, convex: feature.convex };
  });
  return { points, ends: measured, features };
}

/**
 * Clip an element to a shape, morphing from the one it has. In the middle of a morph it continues
 * from the outline on screen with its speed. The first call for an element only sets the shape.
 *
 * ```ts
 * morphShape(avatar, circle);
 * avatar.onclick = () => morphShape(avatar, sunny, { spring: 'default-spatial' });
 * ```
 */
export function morphShape(
  element: HTMLElement | SVGElement,
  shape: Shape,
  options: MotionOptions = {},
): MotionHandle {
  const before = current.get(element);
  const done: MotionHandle = { finished: Promise.resolve(true), cancel() {} };
  if (before?.shape === shape) return done;
  const moving = before && takeMotion(element, 'clip-path');
  element.style.clipPath = shape.css;
  const next: { shape: Shape; pair?: Pair } = { shape };
  current.set(element, next);
  if (!before || (prefersReducedMotion() && !options.essential)) return done;

  let pair: Pair;
  let from: Points;
  let velocities: Points | undefined;
  const old = before.pair;
  if (moving && old) {
    if (shape.outline === old.from) {
      // Back to where it came from: the same curves, the other way around.
      const ends = old.ends.map(([a, b]): [number, number] => [b, a]);
      pair = { ...old, a: old.b, b: old.a, from: old.to, to: old.from, ends };
      ({ values: from, velocities } = moving);
    } else {
      pair = pairUp(between(old, moving.values), shape.outline);
      from = pair.a;
      velocities = applyCuts(moving.velocities, pair.cuts);
    }
  } else {
    pair = pairOf(before.shape, shape);
    from = pair.a;
  }
  next.pair = pair;
  return startMotion(
    element,
    [{ property: 'clip-path', from, velocities, to: shapeCss(pair.b) }],
    options,
  );
}
