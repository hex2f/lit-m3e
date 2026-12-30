/**
 * Lines to draw a progress indicator along: straight, round, and with a wave on them. Positions are
 * distances along the line without its wave, so that a value is in the same place in both shapes.
 */

/** A point of the line, and the direction there: how x and y change with the distance. */
export type Line = (distance: number) => readonly [x: number, y: number, dx: number, dy: number];

export interface Wave {
  /** From the middle of the line to its peaks. */
  amplitude: number;
  /** From peak to peak. */
  length: number;
  /** How far the wave has moved towards the start, in waves. */
  phase: number;
}

/**
 * How high a wave is after a number of waves, and how it changes there. Every half is an arc, as in
 * the design kit. Next to that a sine looks pointed.
 */
function arcs(waves: number): [height: number, slope: number] {
  const at = waves - Math.floor(waves);
  const [along, side] = at < 0.5 ? [at, 1] : [at - 0.5, -1];
  return [side * 16 * along * (0.5 - along), side * (8 - 32 * along)];
}

/** From (`x`, `y`) to the right. */
export function straightLine(x: number, y: number, { amplitude, length, phase }: Wave): Line {
  return (d) => {
    const [height, slope] = arcs(d / length + phase);
    return [x + d, y + amplitude * height, 1, (amplitude * slope) / length];
  };
}

/** Around a centre, clockwise from the top. One turn is 1 long, and so is the unit of the wave. */
export function roundLine(
  centre: number,
  radius: number,
  { amplitude, length, phase }: Wave,
): Line {
  const turn = 2 * Math.PI;
  return (d) => {
    const [height, slope] = arcs(d / length + phase);
    const r = radius + amplitude * height;
    const dr = (amplitude * slope) / length;
    const sin = Math.sin(d * turn);
    const cos = Math.cos(d * turn);
    return [
      centre + r * sin,
      centre - r * cos,
      dr * sin + r * turn * cos,
      -dr * cos + r * turn * sin,
    ];
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Where to cut a line with a wave: in the middle and at the ends of its arcs. */
export const cuts = (wave: Wave, flat: number): [step: number, start?: number] =>
  wave.amplitude ? [wave.length / 4, -wave.phase * wave.length] : [flat];

/**
 * An SVG path along the line, with curves that end at each `step` from `start`. One curve can
 * follow an arc of a wave, but not a part of the next one too.
 */
export function trace(line: Line, from: number, to: number, step: number, start = from): string {
  let [x, y, dx, dy] = line(from);
  let path = `M${round(x)} ${round(y)}`;
  // A line of no length gets no round ends in some browsers.
  if (to - from < 1e-3) return `${path}h0.01`;
  let next = Math.floor((from - start) / step + 1e-6);
  for (let at = from; at < to;) {
    const end = Math.min(to, start + ++next * step);
    const third = (end - at) / 3;
    const [x1, y1, dx1, dy1] = line(end);
    path +=
      `C${round(x + dx * third)} ${round(y + dy * third)} ` +
      `${round(x1 - dx1 * third)} ${round(y1 - dy1 * third)} ${round(x1)} ${round(y1)}`;
    [at, x, y, dx, dy] = [end, x1, y1, dx1, dy1];
  }
  return path;
}

/**
 * How long the drawn line is up to a distance. A wave is longer than the way it covers, and dashes
 * count along the drawn line. `period` is a distance after which the line repeats itself.
 */
export function ruler(line: Line, period: number): (distance: number) => number {
  const STEPS = 48;
  const lengths = [0];
  for (let i = 0; i < STEPS; i++) {
    const [, , dx, dy] = line(((i + 0.5) / STEPS) * period);
    lengths.push(lengths[i]! + (Math.hypot(dx, dy) * period) / STEPS);
  }
  const total = lengths[STEPS]!;
  return (distance) => {
    const periods = Math.floor(distance / period);
    const at = (distance / period - periods) * STEPS;
    const i = Math.min(STEPS - 1, Math.floor(at));
    return periods * total + lengths[i]! + (lengths[i + 1]! - lengths[i]!) * (at - i);
  };
}

/** Longer than any line on a page, so that dashes do not repeat. */
const FAR = 1e5;

/** Dashes for parts of a line, in order, as `stroke-dasharray` and `stroke-dashoffset`. */
export function dashes(parts: readonly (readonly [from: number, to: number])[]) {
  const start = parts[0]![0];
  const lengths: number[] = [];
  parts.forEach(([from, to], i) => {
    lengths.push(Math.max(0, to - from));
    const next = parts[i + 1];
    lengths.push(Math.max(0, next ? next[0] - to : FAR - (to - start)));
  });
  return {
    strokeDasharray: lengths.map((n) => `${n.toFixed(2)}px`).join(' '),
    // Not negative, which not every browser supports.
    strokeDashoffset: `${(FAR - start).toFixed(2)}px`,
  };
}
