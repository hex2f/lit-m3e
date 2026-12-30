// Writes src/core/shape-data.ts: the 35 shapes of the Material library, from design/shapes.
//
// Each outline is brought to a common form:
//   - clockwise cubic curves, scaled so that the longer side fills the box, and centred
//   - as few curves as possible, within a tolerance no one can see
//   - split into corners (outward or inward) and edges, which is what a morph matches
//
// Run with `node scripts/build-shapes.mjs`. The output is committed.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { designDir } from './tokens.mjs';

// The official names, in the order of the site. The file in the design kit is named differently
// for the one shape with a second name.
const NAMES = [
  'circle',
  'square',
  'slanted',
  'arch',
  'semicircle',
  'oval',
  'pill',
  'triangle',
  'arrow',
  'fan',
  'diamond',
  ['clamshell', 'hexagon'],
  'pentagon',
  'gem',
  'very-sunny',
  'sunny',
  '4-sided-cookie',
  '6-sided-cookie',
  '7-sided-cookie',
  '9-sided-cookie',
  '12-sided-cookie',
  '4-leaf-clover',
  '8-leaf-clover',
  'burst',
  'soft-burst',
  'boom',
  'soft-boom',
  'flower',
  'puffy',
  'puffy-diamond',
  'ghost-ish',
  'pixel-circle',
  'pixel-triangle',
  'bun',
  'heart',
];

/** Largest distance of a simplified curve from the original, in percent of the box. */
const TOLERANCE = 0.04;
const STRAIGHT = 0.05; // Radians a curve may turn and still count as an edge.
const SHARP = 0.15; // Radians between two curves that make a corner.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const length = ([x, y]) => Math.hypot(x, y);
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const angle = (a, b) => Math.atan2(cross(a, b), dot(a, b));

const at = ([a, b, c, d], t) => {
  const [ab, bc, cd] = [lerp(a, b, t), lerp(b, c, t), lerp(c, d, t)];
  return lerp(lerp(ab, bc, t), lerp(bc, cd, t), t);
};
const split = ([a, b, c, d], t) => {
  const [ab, bc, cd] = [lerp(a, b, t), lerp(b, c, t), lerp(c, d, t)];
  const [abc, bcd] = [lerp(ab, bc, t), lerp(bc, cd, t)];
  const m = lerp(abc, bcd, t);
  return [
    [a, ab, abc, m],
    [m, bcd, cd, d],
  ];
};
/** Direction at the start and the end, also if a control point lies on it. */
const startOf = ([a, b, c, d]) => [b, c, d].map((p) => sub(p, a)).find((v) => length(v) > 1e-3);
const endOf = ([a, b, c, d]) => [c, b, a].map((p) => sub(d, p)).find((v) => length(v) > 1e-3);
/** Signed angle a curve turns by. Clockwise is positive, as y points down. */
function turnOf(curve) {
  let sum = 0;
  let last = startOf(curve);
  for (let i = 1; i <= 16; i++) {
    const next =
      i === 16 ? endOf(curve) : sub(at(curve, i / 16 + 0.001), at(curve, i / 16 - 0.001));
    sum += angle(last, next);
    last = next;
  }
  return sum;
}

function parse(file) {
  const svg = readFileSync(file, 'utf8');
  const [, matrix, d] = /<path transform="matrix\(([^)]+)\)" d="([^"]+)"/.exec(svg);
  const [, , , , tx, ty] = matrix.split(' ').map(Number);
  const curves = [];
  let start;
  let from;
  for (const [, command, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
    const points = [];
    for (let i = 0; i < n.length; i += 2) points.push([n[i] + tx, n[i + 1] + ty]);
    if (command === 'M') start = from = points[0];
    const line = (to) => {
      if (length(sub(to, from)) > 0.05)
        curves.push([from, lerp(from, to, 1 / 3), lerp(from, to, 2 / 3), to]);
      from = to;
    };
    if (command === 'L') points.forEach(line);
    if (command === 'Z') line(start);
    if (command === 'C')
      for (let i = 0; i < points.length; i += 3) {
        const curve = [from, ...points.slice(i, i + 3)];
        if (length(sub(curve[3], from)) > 0.05) {
          curves.push(curve);
          from = curve[3];
        }
      }
  }
  // Close exactly.
  curves.at(-1)[3] = curves[0][0];
  const area = curves.reduce((sum, [p, , , q]) => sum + cross(p, q), 0);
  return area > 0 ? curves : curves.toReversed().map((curve) => curve.toReversed());
}

/** Scale to 0–100 along the longer side, centred. */
function normalize(curves) {
  const samples = curves.flatMap((curve) =>
    Array.from({ length: 65 }, (_, i) => at(curve, i / 64)),
  );
  const [xs, ys] = [0, 1].map((k) => samples.map((p) => p[k]));
  const box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const size = Math.max(box[1] - box[0], box[3] - box[2]);
  const scale = 100 / size;
  const map = ([x, y]) => [
    50 + (x - (box[0] + box[1]) / 2) * scale,
    50 + (y - (box[2] + box[3]) / 2) * scale,
  ];
  return { curves: curves.map((curve) => curve.map(map)), size, box };
}

/** Split where a curve changes from one direction to the other. */
function splitInflections(curves) {
  return curves.flatMap((curve) => {
    const [a, b, c, d] = curve;
    const bend = (t) => {
      const s = 1 - t;
      const first = [0, 1].map(
        (k) => s * s * (b[k] - a[k]) + 2 * s * t * (c[k] - b[k]) + t * t * (d[k] - c[k]),
      );
      const second = [0, 1].map((k) => s * (c[k] - 2 * b[k] + a[k]) + t * (d[k] - 2 * c[k] + b[k]));
      return cross(first, second);
    };
    for (let i = 1; i < 100; i++) {
      const [t, u] = [i / 100, (i + 1) / 100];
      if (u < 1 && bend(t) * bend(u) < 0) {
        const parts = split(curve, t + 0.005);
        if (parts.every((part) => Math.abs(turnOf(part)) > STRAIGHT)) return parts;
      }
    }
    return [curve];
  });
}

/** Distance from a point to a finely sampled line. */
function away(point, line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const ab = sub(b, a);
    const t = Math.min(1, Math.max(0, dot(sub(point, a), ab) / (dot(ab, ab) || 1)));
    best = Math.min(best, length(sub(point, lerp(a, b, t))));
  }
  return best;
}

/** One curve for several, if it stays within the tolerance. */
function fit(curves) {
  const line = curves.flatMap((curve) => Array.from({ length: 24 }, (_, i) => at(curve, i / 24)));
  line.push(curves.at(-1)[3]);
  const [a, d] = [line[0], line.at(-1)];
  const unit = (v) => [v[0] / length(v), v[1] / length(v)];
  const [u, v] = [unit(startOf(curves[0])), unit(endOf(curves.at(-1)))];
  const chord = length(sub(d, a));
  const errorOf = (p, q) => {
    const curve = [a, [a[0] + u[0] * p, a[1] + u[1] * p], [d[0] - v[0] * q, d[1] - v[1] * q], d];
    let worst = 0;
    for (let i = 1; i < 24; i++) worst = Math.max(worst, away(at(curve, i / 24), line));
    return [worst, curve];
  };
  // The tangents are given, so only two lengths are open. Walk to the best ones.
  let [p, q, step] = [chord / 3, chord / 3, chord / 4];
  let [best, curve] = errorOf(p, q);
  while (step > 1e-3) {
    let better = false;
    for (const [dp, dq] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ]) {
      const [np, nq] = [p + dp * step, q + dq * step];
      if (np < 0 || nq < 0) continue;
      const [error, candidate] = errorOf(np, nq);
      if (error < best - 1e-6) {
        [best, curve, p, q] = [error, candidate, np, nq];
        better = true;
      }
    }
    if (!better) step /= 2;
  }
  return best <= TOLERANCE ? curve : null;
}

function simplify(curves) {
  const out = [];
  for (let i = 0; i < curves.length;) {
    let count = curves.length - i;
    let merged = null;
    for (; count > 1 && !merged; count--) {
      const group = curves.slice(i, i + count);
      const turn = Math.abs(group.reduce((sum, c) => sum + turnOf(c), 0));
      // More than a quarter circle does not fit into one curve.
      if (turn < 1.75) merged = fit(group);
      if (merged) break;
    }
    out.push(merged ?? curves[i]);
    i += merged ? count : 1;
  }
  return out;
}

/** Corners and edges, in order. A sharp corner has no curves. */
function partsOf(curves) {
  const kinds = curves.map((curve) => {
    const turn = turnOf(curve);
    const flat = [0.25, 0.5, 0.75].every(
      (t) => away(at(curve, t), [curve[0], curve[3]]) < TOLERANCE,
    );
    return Math.abs(turn) < STRAIGHT && flat ? 'e' : turn > 0 ? 'v' : 'c';
  });
  const joints = curves.map((curve, i) => {
    const before = curves.at(i - 1);
    const joint = angle(endOf(before), startOf(curve));
    if (Math.abs(joint) < 2.9) return joint;
    // The outline turns back on itself. Inward if this is nearer to the middle.
    const off = (p) => length(sub(p, [50, 50]));
    return off(curve[0]) < (off(at(before, 0.5)) + off(at(curve, 0.5))) / 2 ? -Math.PI : Math.PI;
  });
  const parts = [];
  curves.forEach((curve, i) => {
    const kind = kinds[i];
    const joint = joints[i];
    const last = parts.at(-1);
    if (Math.abs(joint) > SHARP)
      parts.push({ kind: joint > 0 ? 'v' : 'c', curves: [], sharp: true });
    else if (last && last.kind === kind) {
      last.curves.push(curve);
      return;
    }
    parts.push({ kind, curves: [curve] });
  });
  // The first and the last part may be one.
  const [first, last] = [parts[0], parts.at(-1)];
  if (parts.length > 1 && !first.sharp && first.kind === last.kind && !last.sharp) {
    first.curves.unshift(...last.curves);
    parts.pop();
  }
  return parts;
}

const sizeOf = (curves) =>
  curves.reduce((sum, c) => {
    for (let i = 0; i < 16; i++) sum += length(sub(at(c, (i + 1) / 16), at(c, i / 16)));
    return sum;
  }, 0);

/** A large round part, such as the top of the arch, is several corners. */
function splitArcs(parts) {
  const total = sizeOf(parts.flatMap((part) => part.curves));
  return parts.flatMap((part) => {
    if (part.kind === 'e' || part.sharp) return [part];
    const turn = Math.abs(part.curves.reduce((sum, curve) => sum + turnOf(curve), 0));
    const degrees = (turn * 180) / Math.PI;
    const share = sizeOf(part.curves) / total;
    const count = degrees > 350 ? 8 : share < 0.24 ? 1 : Math.max(1, Math.round(degrees / 90));
    if (count === 1) return [part];
    // Cut at equal angles.
    const pieces = [];
    let rest = [...part.curves];
    for (let k = 0; k < count - 1; k++) {
      let left = turn / count;
      const piece = [];
      for (;;) {
        const curve = rest[0];
        const own = Math.abs(turnOf(curve));
        if (own <= left + 1e-3) {
          piece.push(rest.shift());
          left -= own;
          if (left < 1e-3) break;
          continue;
        }
        let [low, high] = [0, 1];
        for (let i = 0; i < 40; i++) {
          const mid = (low + high) / 2;
          if (Math.abs(turnOf(split(curve, mid)[0])) < left) low = mid;
          else high = mid;
        }
        const [head, tail] = split(curve, low);
        piece.push(head);
        rest[0] = tail;
        break;
      }
      pieces.push({ kind: part.kind, curves: piece });
    }
    pieces.push({ kind: part.kind, curves: rest });
    return pieces;
  });
}

const camel = (name) => {
  const words = name.replace(/^(\d+)-(sided|leaf)-(\w+)$/, '$3-$1-$2');
  return words.replace(/-(\w)/g, (_, c) => c.toUpperCase());
};

let out = `// Generated by scripts/build-shapes.mjs from design/shapes. Do not edit.
import { Shape } from './shapes.js';

`;
const report = [];
for (const entry of NAMES) {
  const [name, file] = Array.isArray(entry) ? entry : [entry, entry];
  const { curves, size } = normalize(parse(join(designDir, 'shapes', `${file}.svg`)));
  const parts = splitArcs(partsOf(splitInflections(curves))).map((part) => ({
    ...part,
    curves: part.kind === 'e' ? part.curves : simplify(part.curves),
  }));
  // Numbers are relative to the rounded start of each curve, so that errors do not add up.
  const round = ([x, y]) => [Math.round(x * 100), Math.round(y * 100)];
  const first = parts.find((part) => part.curves.length).curves[0][0];
  let from = round(first);
  let data = from.join(' ');
  let count = 0;
  let edges = '';
  // The circle and the oval have no corners.
  const smooth = parts.every((part) => part.kind === 'v' && part.curves.length);
  for (const { kind, curves: own } of parts) {
    let text = '';
    const straight = kind === 'e';
    const list = straight ? [[own[0][0], null, null, own.at(-1)[3]]] : own;
    for (const [, b, c, d] of list) {
      const end = round(d);
      for (const p of straight ? [end] : [end, round(b), round(c)])
        text += ` ${p[0] - from[0]} ${p[1] - from[1]}`;
      from = end;
      count++;
    }
    data += (smooth && kind === 'v' ? 'r' : kind) + text.trim();
    edges += kind;
    if (process.argv.includes(name))
      console.log(
        kind,
        own.length,
        from,
        own.map((c) => ((turnOf(c) * 180) / Math.PI).toFixed(0)).join(' '),
        sizeOf(own).toFixed(1),
      );
  }
  data = data.replace(/ -/g, '-');
  report.push(
    `${name.padEnd(18)} ${curves.length} → ${count} curves, ${size.toFixed(1)} wide, ${edges}`,
  );
  out += `/** ${name[0].toUpperCase()}${name.slice(1).replace(/-(?!sided|leaf|ish)/g, ' ')} */\nexport const ${camel(name)} = /* @__PURE__ */ new Shape(\n  '${name}',\n  '${data}',\n);\n`;
}
const names = NAMES.map((entry) => (Array.isArray(entry) ? entry[0] : entry));
out += `
/** All shapes. Import single ones instead where the names are known, to keep the rest out. */
export const shapes = {
${names.map((name) => (/^[a-z]+$/.test(name) ? `  ${name},` : `  '${name}': ${camel(name)},`)).join('\n')}
} as const;

export type ShapeName = keyof typeof shapes;
`;
writeFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/core/shape-data.ts'), out);
console.log(report.join('\n'));
console.log(`${names.length} shapes, ${(out.length / 1024).toFixed(1)} KB`);
