/**
 * Damped springs as Material 3 defines them: a damping ratio and a stiffness, with a mass of 1.
 * Pure math with no DOM, so the theme build uses the same code as the runtime.
 */

export interface Spring {
  /** Damping ratio. Below 1 the spring overshoots, at 1 it does not. */
  readonly damping: number;
  readonly stiffness: number;
}

export type SpringToken =
  | 'fast-spatial'
  | 'default-spatial'
  | 'slow-spatial'
  | 'fast-effects'
  | 'default-effects'
  | 'slow-effects';

export type MotionScheme = 'expressive' | 'standard';

const EFFECTS = {
  'fast-effects': { damping: 1, stiffness: 3800 },
  'default-effects': { damping: 1, stiffness: 1600 },
  'slow-effects': { damping: 1, stiffness: 800 },
} as const;

/** `md.sys.motion.spring.*` */
export const motionSchemes: Record<MotionScheme, Record<SpringToken, Spring>> = {
  expressive: {
    'fast-spatial': { damping: 0.6, stiffness: 800 },
    'default-spatial': { damping: 0.8, stiffness: 380 },
    'slow-spatial': { damping: 0.8, stiffness: 200 },
    ...EFFECTS,
  },
  standard: {
    'fast-spatial': { damping: 0.9, stiffness: 1400 },
    'default-spatial': { damping: 0.9, stiffness: 700 },
    'slow-spatial': { damping: 0.9, stiffness: 300 },
    ...EFFECTS,
  },
};

/** Distance from the target and velocity (per second) at a time in seconds. */
export type Solution = (seconds: number) => readonly [distance: number, velocity: number];

/** Exact solution for a start `distance` from the target and a start velocity. */
export function solveSpring(
  { damping: z, stiffness }: Spring,
  distance: number,
  velocity = 0,
): Solution {
  const w = Math.sqrt(stiffness);
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    const a = distance;
    const b = (velocity + z * w * distance) / wd;
    return (t) => {
      const e = Math.exp(-z * w * t);
      const c = Math.cos(wd * t);
      const s = Math.sin(wd * t);
      return [e * (a * c + b * s), e * ((b * wd - z * w * a) * c - (a * wd + z * w * b) * s)];
    };
  }
  if (z === 1) {
    const b = velocity + w * distance;
    return (t) => {
      const e = Math.exp(-w * t);
      return [(distance + b * t) * e, (b - w * (distance + b * t)) * e];
    };
  }
  const q = w * Math.sqrt(z * z - 1);
  const r1 = -z * w + q;
  const r2 = -z * w - q;
  const b = (velocity - r1 * distance) / (r2 - r1);
  const a = distance - b;
  return (t) => {
    const e1 = a * Math.exp(r1 * t);
    const e2 = b * Math.exp(r2 * t);
    return [e1 + e2, r1 * e1 + r2 * e2];
  };
}

const STEP = 1 / 240;
const MAX_SECONDS = 5;

/** Seconds until the spring stays within `threshold` of its target. */
export function settleTime(spring: Spring, distance: number, velocity: number, threshold: number) {
  const { damping: z, stiffness } = spring;
  const w = Math.sqrt(stiffness);
  if (z < 1) {
    // The oscillation lives inside a decaying envelope, which has a closed form.
    const b = (velocity + z * w * distance) / (w * Math.sqrt(1 - z * z));
    const amplitude = Math.hypot(distance, b);
    return amplitude <= threshold
      ? 0
      : Math.min(Math.log(amplitude / threshold) / (z * w), MAX_SECONDS);
  }
  const at = solveSpring(spring, distance, velocity);
  // Without oscillation there is at most one crossing: walk back from the end of the slow part.
  let t = 0;
  for (let i = 1; i * STEP < MAX_SECONDS; i++) {
    if (Math.abs(at(i * STEP)[0]) > threshold) t = i * STEP;
    else if (i * STEP - t > 0.1) break;
  }
  return t + STEP;
}

export interface SpringTiming {
  /** A CSS `linear()` easing that follows the spring from rest. */
  readonly easing: string;
  /** Milliseconds. */
  readonly duration: number;
}

const SETTLED = 0.001;
const timings = new Map<string, SpringTiming>();

/** The spring from 0 to 1, as an easing and duration for CSS and the Web Animations API. */
export function springTiming(spring: Spring): SpringTiming {
  const key = `${spring.damping}/${spring.stiffness}`;
  let timing = timings.get(key);
  if (!timing) {
    const seconds = settleTime(spring, 1, 0, SETTLED);
    const at = solveSpring(spring, 1);
    const count = Math.max(8, Math.ceil(seconds / STEP));
    const points: [number, number][] = [];
    for (let i = 0; i <= count; i++) {
      points.push([i / count, i === count ? 1 : 1 - at((i / count) * seconds)[0]]);
    }
    const stops = simplify(points, 0.0015).map(([x, y], i, all) => {
      const value = String(+y.toFixed(4));
      return i === 0 || i === all.length - 1 ? value : `${value} ${+(x * 100).toFixed(2)}%`;
    });
    timing = { easing: `linear(${stops.join(', ')})`, duration: Math.round(seconds * 1000) };
    timings.set(key, timing);
  }
  return timing;
}

/** Ramer–Douglas–Peucker, with the error measured along y. */
function simplify(points: [number, number][], tolerance: number): [number, number][] {
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [from, to] = stack.pop()!;
    const [x0, y0] = points[from]!;
    const [x1, y1] = points[to]!;
    let worst = tolerance;
    let index = -1;
    for (let i = from + 1; i < to; i++) {
      const [x, y] = points[i]!;
      const error = Math.abs(y - (y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)));
      if (error > worst) {
        worst = error;
        index = i;
      }
    }
    if (index > 0) {
      keep[index] = 1;
      stack.push([from, index], [index, to]);
    }
  }
  return points.filter((_, i) => keep[i]);
}
