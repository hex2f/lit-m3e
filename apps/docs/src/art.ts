/**
 * Pictures for the demos, drawn by code, so that the docs need no photos and no network. The same
 * number always gives the same picture.
 */

/** Small repeatable random numbers. */
function random(seed: number) {
  let state = seed * 2654435761 + 1;
  return (min: number, max: number) => {
    state = Math.imul(state ^ (state >>> 15), 2246822507) + 0x9e3779b9;
    return min + (((state ^ (state >>> 13)) >>> 0) / 2 ** 32) * (max - min);
  };
}

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** Sky, sun and ground of a scene. */
const SCENES = [
  ['#1d2b53', '#7e4a8c', '#f4a58a', '#ffe3a8', '#2b1f4d', '#4a2f63', '#7b4a74'],
  ['#0e6ba8', '#5fb3d9', '#d8f0f2', '#fff7d6', '#0b4f43', '#1f7a5a', '#69a86a'],
  ['#fbc78d', '#f8a07a', '#fde2c4', '#fffaf0', '#6d2e46', '#a24857', '#d5796a'],
  ['#183a37', '#2f6f62', '#a7d3a6', '#f4f1bb', '#0c211f', '#17443c', '#2d6a4f'],
  ['#23195c', '#5b3fa8', '#c78be0', '#ffd6f0', '#150d3d', '#33206f', '#6a40a5'],
  ['#84b6f4', '#c4dafa', '#fdfdff', '#ffffff', '#3d5a80', '#6f8fb5', '#a9c1dc'],
  ['#e85d04', '#f48c06', '#ffba08', '#fff1c1', '#370617', '#6a040f', '#9d0208'],
  ['#4a6fa5', '#94b0da', '#f0d9da', '#ffe9c9', '#283845', '#48655f', '#8a9a5b'],
] as const;

/** A landscape. It has its subject in the middle, so that it can be cropped to any shape. */
export function landscape(seed: number, width = 640, height = 480): string {
  const next = random(seed + 1);
  const [top, middle, low, sun, ...ground] = SCENES[seed % SCENES.length]!;
  const horizon = height * next(0.5, 0.62);
  const hill = (y: number, size: number) => {
    const step = width / 4;
    let path = `M0 ${height}V${y}`;
    for (let x = 0; x < width; x += step)
      path += `q${step / 2} ${next(-size, size * 0.4)} ${step} ${next(-size, size) / 4}`;
    return `${path}V${height}Z`;
  };
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
<linearGradient id="s" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".5" stop-color="${middle}"/><stop offset=".8" stop-color="${low}"/></linearGradient>
<rect width="${width}" height="${height}" fill="url(#s)"/>
<circle cx="${width * next(0.42, 0.58)}" cy="${horizon - height * next(0.08, 0.2)}" r="${height * next(0.08, 0.13)}" fill="${sun}"/>
<path d="${hill(horizon, 90)}" fill="${ground[2]}"/>
<path d="${hill(horizon + height * 0.12, 70)}" fill="${ground[1]}"/>
<path d="${hill(horizon + height * 0.26, 50)}" fill="${ground[0]}"/>
</svg>`);
}

const SKIN = ['#8d5a3c', '#f0c4a0', '#c98d62', '#5c3a28', '#e3ab82', '#f6d5bd'];
const HAIR = ['#20130e', '#5a3118', '#c9a36a', '#2b2b38', '#8b3a1e', '#d8d4cf'];
const SHIRT = ['#5b7fd1', '#d1495b', '#2e8b74', '#e6a532', '#8659b5', '#3a4a5e'];
const WALL = ['#f7d774', '#a7d7e8', '#f2b5a7', '#c5d9a4', '#d9c5ee', '#f5e1c8'];

/** A simple portrait. */
export function portrait(seed: number): string {
  const next = random(seed + 7);
  const pick = (list: string[], shift: number) => list[(seed + shift) % list.length]!;
  const long = next(0, 1) > 0.5;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
<rect width="120" height="120" fill="${pick(WALL, 0)}"/>
${long ? `<rect x="33" y="30" width="54" height="64" rx="25" fill="${pick(HAIR, 1)}"/>` : ''}
<path d="M18 124c0-26 18-38 42-38s42 12 42 38Z" fill="${pick(SHIRT, 2)}"/>
<path d="M50 72h20v14a10 10 0 0 1-20 0Z" fill="${pick(SKIN, 3)}"/>
<path d="M50 78q10 8 20 0v4q-10 8-20 0Z" fill="#0002"/>
<ellipse cx="60" cy="56" rx="19" ry="23" fill="${pick(SKIN, 3)}"/>
<path d="M39 56c-4-22 8-32 22-32s24 10 20 32c-3-9-6-14-10-17-8 5-18 6-26 4-3 3-5 7-6 13Z" fill="${pick(HAIR, 1)}"/>
<circle cx="52.500" cy="58" r="2" fill="#231815"/><circle cx="67.500" cy="58" r="2" fill="#231815"/>
<path d="M53 67q7 6 14 0" fill="none" stroke="#231815" stroke-width="2" stroke-linecap="round"/>
</svg>`);
}
