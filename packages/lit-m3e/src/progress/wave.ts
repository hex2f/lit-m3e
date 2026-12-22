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

/** From (`x`, `y`) to the right. */
export function straightLine(x: number, y: number, { amplitude, length, phase }: Wave): Line {
  const turn = (2 * Math.PI) / length;
  return (d) => {
    const angle = d * turn + phase * 2 * Math.PI;
    return [x + d, y + amplitude * Math.sin(angle), 1, amplitude * turn * Math.cos(angle)];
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
    const angle = (d / length + phase) * turn;
    const r = radius + amplitude * Math.sin(angle);
    const dr = (amplitude * turn * Math.cos(angle)) / length;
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

/** An SVG path along the line, with curves of at most `step`. */
export function trace(line: Line, from: number, to: number, step: number): string {
  const count = Math.max(1, Math.ceil((to - from) / step - 1e-6));
  const third = (to - from) / count / 3;
  let [x, y, dx, dy] = line(from);
  let path = `M${round(x)} ${round(y)}`;
  for (let i = 1; i <= count; i++) {
    const [x1, y1, dx1, dy1] = line(from + third * 3 * i);
    // A line of no length gets no round ends in some browsers.
    const nudge = i === count && to - from < 1e-3 ? 0.01 : 0;
    path +=
      `C${round(x + dx * third)} ${round(y + dy * third)} ` +
      `${round(x1 - dx1 * third)} ${round(y1 - dy1 * third)} ${round(x1 + nudge)} ${round(y1)}`;
    [x, y, dx, dy] = [x1, y1, dx1, dy1];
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
