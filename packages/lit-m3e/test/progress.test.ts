import { html } from 'lit';
import { page } from 'vitest/browser';
import { describe, expect, test } from 'vitest';
import '../src/progress/progress.js';
import type { M3eCircularProgress, M3eLinearProgress } from '../src/progress/progress.js';
import { cuts, straightLine, trace } from '../src/progress/wave.js';
import { expectAccessible, fixture, frame, record, wait } from './helpers.js';

type Progress = M3eLinearProgress | M3eCircularProgress;

const path = (el: Element, name = 'active') =>
  el.shadowRoot!.querySelector<SVGPathElement>(`.${name}`)!;
const animations = (el: Element) => el.shadowRoot!.getAnimations();
const box = (el: Element) => {
  const { width, height } = el.getBoundingClientRect();
  return [width, height];
};

/** Both ends of a drawn line, also while its dashes are animated. */
function ends(line: SVGPathElement): [DOMPoint, DOMPoint] {
  const { strokeDasharray, strokeDashoffset, transform } = getComputedStyle(line);
  const matrix = new DOMMatrix(transform);
  let from = 0;
  let to = line.getTotalLength();
  if (strokeDasharray !== 'none') {
    const lengths = strokeDasharray.split(/[ ,]+/).map(parseFloat);
    const period = lengths.reduce((sum, n) => sum + n, 0);
    from = (period - parseFloat(strokeDashoffset)) % period;
    to = from + lengths[0]!;
  }
  return [from, to].map((at) => {
    const { x, y } = line.getPointAtLength(at);
    return new DOMPoint(x, y).matrixTransform(matrix);
  }) as [DOMPoint, DOMPoint];
}

const head = (el: Element) => ends(path(el))[1].x;

/** From the top, in degrees, with the turn of the ring. */
function angles(el: Element, line = path(el)) {
  const svg = line.ownerSVGElement!;
  const { transform } = getComputedStyle(line);
  const turn = new DOMMatrix(transform);
  const own = new DOMMatrix(getComputedStyle(svg).transform);
  const centre = svg.clientWidth / 2;
  const { rotate, transform: quarter } = getComputedStyle(svg.parentElement!);
  const q = new DOMMatrix(quarter);
  const more =
    (parseFloat(rotate) || 0) +
    (Math.atan2(q.b, q.a) + Math.atan2(turn.b, turn.a) + Math.atan2(own.b, own.a)) *
      (180 / Math.PI);
  line.style.transform = 'none';
  const plain = ends(line).map(({ x, y }) => {
    const back = turn.inverse().transformPoint(new DOMPoint(x, y));
    return (Math.atan2(back.x - centre, centre - back.y) * 180) / Math.PI;
  });
  line.style.transform = '';
  return plain.map((angle) => (((angle + more) % 360) + 360) % 360);
}

const linear = (value?: number, options: { wavy?: boolean; thickness?: number } = {}) =>
  fixture<M3eLinearProgress>(
    html`<m3e-linear-progress
      style="width:400px"
      .value=${value}
      ?wavy=${options.wavy}
      thickness=${options.thickness ?? 4}
    ></m3e-linear-progress>`,
  );

const shown = async () => {
  await frame();
  await frame();
  await wait(50);
};

/**
 * How long a change may have taken that shows in this frame. Frames can be late, and what an
 * element draws in its own frame callback is only seen one frame later.
 */
function stopwatch() {
  let last = Number(document.timeline.currentTime);
  let before = 16;
  return () => {
    const time = Number(document.timeline.currentTime);
    const step = time - last;
    const longest = Math.max(16, step, before);
    [last, before] = [time, step];
    return longest;
  };
}

/** The fastest change per millisecond. */
async function fastest(read: () => number, ms: number) {
  let speed = 0;
  let last: number | undefined;
  const elapsed = stopwatch();
  const values = await record(() => {
    const value = read();
    const time = elapsed();
    if (last !== undefined) speed = Math.max(speed, Math.abs(value - last) / time);
    last = value;
    return value;
  }, ms);
  return { speed, values };
}

/** Between two angles, the short way. */
const between = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

describe('linear', () => {
  test('has the documented heights', async () => {
    const heights = [];
    for (const [wavy, thickness] of [
      [false, 4],
      [false, 8],
      [true, 4],
      [true, 8],
    ] as const)
      heights.push(box(await linear(0.5, { wavy, thickness }))[1]);
    expect(heights).toEqual([4, 8, 10, 14]);
  });

  test('draws the active part, the gap, the track and the dot', async () => {
    const el = await linear(0.505, { thickness: 8 });
    await shown();
    const [from, to] = ends(path(el));
    // Centres of the round ends: 4px from the edge, and half of the way.
    expect(from.x).toBeCloseTo(4, 1);
    expect(to.x).toBeCloseTo(4 + 392 * 0.5, 1);
    const [start, end] = ends(path(el, 'track'));
    expect(start.x - to.x).toBeCloseTo(4 + 4 + 4, 1);
    expect(end.x).toBeCloseTo(396, 1);
    const stop = el.shadowRoot!.querySelector('.stop')!;
    expect([stop.getAttribute('cx'), stop.getAttribute('r')]).toEqual(['396', '2.00']);
  });

  test('is empty at the start, a dot at 1% and full at the end', async () => {
    const el = await linear(0);
    await shown();
    expect(path(el).getAttribute('d')).toBe('');
    expect(ends(path(el, 'track'))[0].x).toBeCloseTo(2, 1);
    el.value = 0.01;
    await wait(700);
    const [from, to] = ends(path(el));
    expect(to.x - from.x).toBeLessThan(0.1);
    el.value = 1;
    await wait(800);
    expect(head(el)).toBeCloseTo(398, 1);
    expect(path(el, 'track').getAttribute('d')).toBe('');
  });

  test('is mirrored in a right-to-left layout', async () => {
    const el = await fixture(
      html`<div dir="rtl"><m3e-linear-progress value="0.2"></m3e-linear-progress></div>`,
    );
    await shown();
    const active = path(el.firstElementChild!).getBoundingClientRect();
    expect(active.right).toBeGreaterThan(el.getBoundingClientRect().right - 5);
  });

  test('moves to a new value without jumps, also when interrupted', async () => {
    const el = await linear(0.1);
    await shown();
    const change = (async () => {
      for (const value of [0.9, 0.2, 1, 0.5]) {
        el.value = value;
        await wait(120);
      }
    })();
    const { speed, values: places } = await fastest(() => head(el), 1300);
    await change;
    // 320px at once, on this spring.
    expect(speed).toBeLessThan(5);
    expect(places.filter((x) => x > 60 && x < 340).length).toBeGreaterThan(8);
    expect(places.at(-1)).toBeCloseTo(2 + (396 * 0.49) / 0.99, 0);
  });

  test('the wave travels while the ends stay', async () => {
    const el = await linear(0.5, { wavy: true });
    await wait(300);
    expect(animations(el)).toHaveLength(1);
    const heights: number[] = [];
    const places = await record(() => {
      const [from, to] = ends(path(el));
      heights.push(to.y);
      expect(Math.abs(from.x - 2)).toBeLessThan(0.4);
      return to.x;
    }, 900);
    expect(Math.max(...places) - Math.min(...places)).toBeLessThan(0.8);
    expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(4);
  });

  test('is flat near both ends', async () => {
    const el = await linear(0.05, { wavy: true });
    await wait(200);
    expect(animations(el)).toHaveLength(0);
    el.value = 0.5;
    await wait(900);
    expect(animations(el)).toHaveLength(1);
    el.value = 1;
    await wait(900);
    expect(animations(el)).toHaveLength(0);
    expect(path(el).getBBox().height).toBeLessThan(0.1);
  });

  test('goes from the search to a value and back', async () => {
    const el = await linear();
    await wait(500);
    expect(animations(el)).toHaveLength(2);
    // One part, which has not left the start for long, becomes the value or leaves at the end.
    el.value = 0.4;
    await wait(1600);
    expect(animations(el)).toHaveLength(0);
    expect(head(el)).toBeCloseTo(2 + (396 * 0.39) / 0.99, 0);
    el.value = undefined;
    const { speed } = await fastest(() => head(el), 120);
    expect(speed).toBeLessThan(3);
    await wait(900);
    expect(animations(el)).toHaveLength(2);
  });

  test('fits a new width', async () => {
    const el = await linear(0.505);
    await shown();
    el.style.width = '200px';
    await shown();
    expect(head(el)).toBeCloseTo(2 + 196 * 0.5, 1);
  });
});

describe('circular', () => {
  const ring = (value?: number, options: { wavy?: boolean; thickness?: number } = {}) =>
    fixture<M3eCircularProgress>(
      html`<m3e-circular-progress
        .value=${value}
        ?wavy=${options.wavy}
        thickness=${options.thickness ?? 4}
      ></m3e-circular-progress>`,
    );

  test('has the documented sizes', async () => {
    expect(box(await ring(0.5))).toEqual([40, 40]);
    expect(box(await ring(0.5, { thickness: 8 }))).toEqual([44, 44]);
    expect(box(await ring(0.5, { wavy: true }))).toEqual([48, 48]);
    expect(box(await ring(0.5, { wavy: true, thickness: 8 }))).toEqual([52, 52]);
    const large = await fixture(
      html`<m3e-circular-progress style="width:240px"></m3e-circular-progress>`,
    );
    expect(box(large)).toEqual([240, 240]);
    const small = await fixture(
      html`<div style="display:grid;width:300px">
        <m3e-circular-progress plain></m3e-circular-progress>
      </div>`,
    );
    expect(box(small.firstElementChild!)).toEqual([18, 18]);
  });

  test('starts at the top and runs clockwise, in both directions of text', async () => {
    for (const dir of ['ltr', 'rtl']) {
      const el = await ring(0.2575);
      el.dir = dir;
      await shown();
      const [from, to] = angles(el);
      expect(from).toBeCloseTo(0, 0);
      expect(to).toBeCloseTo(90, 0);
    }
  });

  test('closes at the end', async () => {
    const el = await ring(0.9, { wavy: true });
    await wait(200);
    el.value = 1;
    await wait(900);
    expect(animations(el)).toHaveLength(0);
    expect(path(el, 'track').getAttribute('d')).toBe('');
    const [from, to] = ends(path(el));
    expect(Math.hypot(from.x - to.x, from.y - to.y)).toBeLessThan(0.1);
  });

  test('a plain ring is as long in pieces as in one', async () => {
    const both = ['rgb(0 0 0)', 'rgb(0 0 0 / 0.5)'].map((color) =>
      fixture<M3eCircularProgress>(
        html`<m3e-circular-progress plain style="color:${color}"></m3e-circular-progress>`,
      ),
    );
    const [pieces, line] = [await both[0]!, await both[1]!];
    await wait(100);
    expect(animations(line)).toHaveLength(4);
    expect(animations(pieces)).toHaveLength(10);
    for (let at = 0; at < 6000; at += 130) {
      for (const el of [pieces, line])
        for (const animation of animations(el)) {
          animation.pause();
          animation.currentTime = at;
        }
      const [start, end] = angles(line) as [number, number];
      const arcs = [...pieces.shadowRoot!.querySelectorAll<SVGPathElement>('.active')]
        .filter((arc) => getComputedStyle(arc.ownerSVGElement!).opacity === '1')
        .map((arc) => angles(pieces, arc).map((angle) => (angle - start + 361) % 360))
        .toSorted((a, b) => a[0]! - b[0]!);
      // The one that runs ahead, and the one that fills the way behind it.
      expect(arcs.length).toBeLessThanOrEqual(2);
      expect(arcs[0]![0]).toBeCloseTo(1, 0);
      expect(arcs.at(-1)![0]).toBeLessThan(arcs[0]![1]! + 1);
      const tips = arcs.map(([, to]) => to!);
      expect(Math.abs(Math.max(...tips) - ((end - start + 361) % 360))).toBeLessThan(1);
    }
  });

  test('goes from the search to a value and back without jumps', async () => {
    for (const wavy of [false, true]) {
      const el = await ring(undefined, { wavy });
      await wait(400);
      expect(animations(el)).toHaveLength(4);
      const change = (async () => {
        await wait(50);
        el.value = 0.6;
        await wait(150);
        el.value = undefined;
        await wait(200);
        el.value = 0.3;
      })();
      let turning = 0;
      let last: number | undefined;
      const elapsed = stopwatch();
      const { speed, values: lengths } = await fastest(() => {
        const [from, to] = angles(el);
        const time = elapsed();
        if (last !== undefined) turning = Math.max(turning, Math.abs(between(last, from!)) / time);
        last = from!;
        return (to! - from! + 360) % 360;
      }, 1500);
      await change;
      expect(turning, 'turn').toBeLessThan(4);
      expect(speed, 'length').toBeLessThan(4);
      expect(lengths.at(-1)).toBeCloseTo((360 * 0.29) / 0.99, -0.5);
    }
  });
});

const both = html`<div>
  <m3e-linear-progress value="0.4" label="Loading news article"></m3e-linear-progress>
  <m3e-circular-progress value="30" max="60" label="Uploading photos"></m3e-circular-progress>
  <m3e-linear-progress></m3e-linear-progress>
</div>`;

test('the path is the wave of the design kit, wherever it starts', () => {
  for (const phase of [0, 0.3, 0.8]) {
    const wave = { amplitude: 3, length: 40, phase };
    const line = straightLine(0, 0, wave);
    const drawn = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    drawn.setAttribute('d', trace(line, 0, 130, ...cuts(wave, Infinity)));
    for (let at = 0; at < drawn.getTotalLength(); at += 1.7) {
      const { x, y } = drawn.getPointAtLength(at);
      expect(y).toBeCloseTo(line(x)[1], 1);
    }
  }
  // Rounder than a sine: 3/4 of the height after 1/8 of the wave.
  expect(straightLine(0, 0, { amplitude: 1, length: 8, phase: 0 })(1)[1]).toBe(0.75);
});

test('the track differs from the active part in schemes with more contrast', async () => {
  const canvas = document.createElement('canvas').getContext('2d')!;
  const luminance = (color: string) => {
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((n) => (n / 255) ** 2.2);
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  for (const [scheme, primary, container] of [
    ['light', '#27174e', '#493971'],
    ['dark', '#fff9ff', '#d3c1ff'],
  ]) {
    const el = await fixture(
      html`<m3e-linear-progress
        value="0.5"
        style="color-scheme:${scheme};--md-sys-color-primary:${primary};--md-sys-color-secondary-container:${container}"
      ></m3e-linear-progress>`,
    );
    const [a, b] = ['active', 'track'].map((name) =>
      luminance(getComputedStyle(path(el, name)).stroke),
    );
    expect((Math.max(a!, b!) + 0.05) / (Math.min(a!, b!) + 0.05), scheme).toBeGreaterThan(3);
  }
});

test('tells its name and value', async () => {
  const el = await fixture(both);
  await expectAccessible(el);
  const news = page.getByRole('progressbar', { name: 'Loading news article' }).element();
  expect(news.getAttribute('aria-valuenow')).toBe('0.4');
  const photos = page.getByRole('progressbar', { name: 'Uploading photos' }).element();
  expect(photos.getAttribute('aria-valuenow')).toBe('30');
  expect(photos.getAttribute('aria-valuemax')).toBe('60');
  const unknown = page.getByRole('progressbar', { name: 'Loading', exact: true }).element();
  expect(unknown.hasAttribute('aria-valuenow')).toBe(false);
  (photos as Progress).value = undefined;
  await (photos as Progress).updateComplete;
  expect(photos.hasAttribute('aria-valuenow')).toBe(false);
});

test('rests where nobody sees it', async () => {
  const el = await fixture(html`
    <div style="height:100px;overflow:auto">
      <div style="height:1000px"></div>
      <m3e-linear-progress></m3e-linear-progress>
      <m3e-circular-progress></m3e-circular-progress>
    </div>
  `);
  const [line, ring] = el.querySelectorAll('m3e-linear-progress, m3e-circular-progress');
  await wait(100);
  expect(animations(line!)).toHaveLength(0);
  el.scrollTop = 1000;
  await wait(150);
  expect(animations(line!)).toHaveLength(2);
  expect(animations(ring!)).toHaveLength(4);
  (ring as HTMLElement).hidden = true;
  await wait(150);
  expect(animations(ring!)).toHaveLength(0);
});

test('can be removed and put back at any time', async () => {
  const el = await fixture(both);
  await shown();
  for (const child of el.querySelectorAll<Progress>('*')) {
    child.value = 0.9;
    await wait(60);
    child.remove();
    child.value = undefined;
    await wait(60);
    el.append(child);
    await wait(150);
    expect(animations(child).length).toBeGreaterThan(0);
    child.value = 0.5;
    child.remove();
    await wait(60);
    expect(animations(child)).toHaveLength(0);
  }
});
