import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import '../src/button/button.js';
import '../src/carousel/carousel.js';
import type { CarouselLayout, M3eCarousel, M3eCarouselItem } from '../src/carousel/carousel.js';
import { maskedTrack, plainTrack, uniformSize } from '../src/carousel/keylines.js';
import { deepActiveElement } from '../src/core/focus.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

// Every wait is for frames, and on a busy machine WebKit only makes a few of them per second.
vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  // Events made by a script have no pointer that could be captured.
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'%3E%3C/svg%3E";
const NAMES = ['Pita', 'Rye', 'Naan', 'Bagel', 'Injera', 'Baguette', 'Tortilla', 'Focaccia'];

interface Setup {
  layout?: CarouselLayout;
  centered?: boolean;
  snap?: boolean;
  index?: number;
  count?: number;
  width?: number;
  dir?: string;
  still?: boolean;
}

const template = ({ width = 412, dir = 'ltr', count = 8, ...options }: Setup) => html`
  <div dir=${dir} style="inline-size:${width}px">
    <button id="before">Before</button>
    <m3e-carousel
      aria-label="Bread"
      layout=${options.layout ?? 'multi-browse'}
      ?centered=${options.centered ?? false}
      ?snap=${options.snap ?? false}
      index=${options.index ?? 0}
      style=${options.layout === 'full-screen' ? 'block-size:600px' : ''}
    >
      ${NAMES.slice(0, count).map(
        (name) => html`
          <m3e-carousel-item ?interactive=${!options.still} label=${name}>
            <img src=${PICTURE} alt="" />
          </m3e-carousel-item>
        `,
      )}
    </m3e-carousel>
    <button id="after">Show all</button>
  </div>
`;

async function carousel(setup: Setup = {}) {
  const container = await fixture(template(setup));
  const el = container.querySelector('m3e-carousel')!;
  await frame();
  await frame();
  return el;
}

const scroller = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
const surface = (item: Element) => item.shadowRoot!.querySelector<HTMLElement>('.surface')!;
const inner = (item: Element, name: string) => item.shadowRoot!.querySelector<HTMLElement>(name)!;

/** What is visible of an item, from the start of the first one. */
function seen(item: M3eCarouselItem) {
  const el = item.closest('m3e-carousel')!;
  const vertical = el.layout === 'full-screen';
  const box = surface(item).getBoundingClientRect();
  const around = el.getBoundingClientRect();
  const mask = getComputedStyle(surface(item)).clipPath;
  const values = [.../inset\(([^)]*?)(?:round|\))/.exec(mask)![1]!.matchAll(/-?[\d.]+/g)].map(
    ([value]) => Number(value),
  );
  const cut = (vertical ? values[0] : (values[1] ?? values[0]))!;
  if (vertical) return [box.top - around.top + cut, box.bottom - around.top - cut] as const;
  return getComputedStyle(el).direction === 'rtl'
    ? ([around.right - 16 - box.right + cut, around.right - 16 - box.left - cut] as const)
    : ([box.left - around.left - 16 + cut, box.right - around.left - 16 - cut] as const);
}

const size = (item: M3eCarouselItem) => {
  const [start, end] = seen(item);
  return end - start;
};
const sizes = (el: M3eCarousel, count: number, from = 0) =>
  el.items.slice(from, from + count).map((item) => Math.round(size(item)));

/** Wait until it stands still. */
async function rest(el: M3eCarousel) {
  let last = NaN;
  let since = performance.now();
  for (let same = 0; same < 4 || performance.now() - since < 200; same++) {
    const { scrollLeft, scrollTop } = scroller(el);
    const now = scrollLeft + scrollTop + el.items.reduce((sum, item) => sum + seen(item)[0], 0);
    if (Math.abs(now - last) > 0.01 || Number.isNaN(last)) {
      same = 0;
      since = performance.now();
    }
    last = now;
    await frame();
  }
}

/**
 * From here on the frames only come when the test wants them, one every 16ms, however busy the
 * machine is. `run` reads a value after each of them.
 */
function clock() {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  return (ms: number, read: () => number) => {
    const values = [read()];
    for (let at = 0; at < ms; at += 16) {
      vi.advanceTimersByTime(16);
      values.push(read());
    }
    return values;
  };
}

/** The furthest move from one frame to the next. */
const step = (values: number[]) =>
  Math.max(...values.slice(1).map((value, i) => Math.abs(value - values[i]!)));

/** Scroll without snapping. */
async function scrollTo(el: M3eCarousel, at: number) {
  const box = scroller(el);
  box.style.scrollSnapType = 'none';
  if (el.layout === 'full-screen') box.scrollTop = at;
  else box.scrollLeft = at * (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
  await frame();
  await frame();
}

const pointer = (target: EventTarget, type: string, x: number, y: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      isPrimary: true,
      button: 0,
      pointerId: 77, // Not the one of the real mouse, which is somewhere, too.
      pointerType: 'mouse',
      clientX: x,
      clientY: y,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

async function dragBy(target: Element, dx: number, { steps = 8, stop = true } = {}) {
  const box = target.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  pointer(target, 'pointerdown', x, y);
  for (let i = 1; i <= steps; i++) {
    await frame();
    pointer(target, 'pointermove', x + (dx * i) / steps, y);
  }
  if (stop) await wait(100);
  pointer(target, 'pointerup', x + dx, y);
}

// Arithmetic ----------------------------------------------------------------------------------------

const multi = (space: number, count: number, max = 200) =>
  maskedTrack({ space, gap: 8, max, count, before: [], after: ['medium', 'small'] });
const measure = (track: ReturnType<typeof multi>, count: number, scroll = 0) =>
  Array.from({ length: count }, (_, i) => {
    const [start, end] = track.edges(i, scroll);
    return Math.round(end - start);
  });

test('large, medium and small items fill the width, as in the design kit', () => {
  // 412px and 600px wide windows. The kit has 188, 120, 56 and 184, 184, 120, 56.
  expect(measure(multi(380, 8), 3)).toEqual([186, 122, 56]);
  expect(measure(multi(568, 8), 4)).toEqual([184, 184, 120, 56]);
  for (let space = 180; space < 1600; space += 13) {
    const track = multi(space, 20);
    const count = track.large + 2;
    expect(track.edges(0, 0)[0]).toBeCloseTo(0);
    expect(track.edges(count - 1, 0)[1]).toBeCloseTo(space);
    expect(track.size(0)).toBeLessThanOrEqual(200);
    const [start, end] = track.edges(count - 1, 0);
    expect(end - start).toBeGreaterThanOrEqual(40);
    expect(end - start).toBeLessThanOrEqual(56);
  }
});

test('items keep their gap and their order at every scroll position', () => {
  for (const [before, after] of [
    [[], ['medium', 'small']],
    [
      ['small', 'medium'],
      ['medium', 'small'],
    ],
    [['small'], ['small']],
    [[], ['small']],
    [[], []],
  ] as Parameters<typeof maskedTrack>[0]['before'][][]) {
    for (const count of [1, 2, 3, 4, 5, 9]) {
      const track = maskedTrack({
        space: 700,
        gap: 8,
        max: 200,
        count,
        before: before!,
        after: after!,
      });
      for (let at = 0; at <= track.end; at += 7) {
        for (let i = 1; i < count; i++) {
          expect(track.edges(i, at)[0] - track.edges(i - 1, at)[1]).toBeCloseTo(8);
        }
        // Something is always there from edge to edge, or all of it.
        const [from, to] = track.range(at);
        for (let i = 0; i < count; i++) {
          const [start, end] = track.edges(i, at);
          if (i < from || i > to) expect(end < 0 || start > 700).toBe(true);
        }
      }
      // Every item is large at some time.
      for (let i = 0; i < count; i++) {
        const large = track.stops.some((stop) => {
          const [start, end] = track.edges(i, stop);
          return Math.abs(end - start - track.size(i)) < 0.01;
        });
        expect(large).toBe(true);
      }
    }
  }
});

test('leaves out places when there are few items or little room', () => {
  expect(measure(multi(380, 3), 3)).toEqual([186, 122, 56]);
  expect(measure(multi(380, 2), 2)).toEqual([186, 186]);
  expect(measure(multi(380, 1), 1)).toEqual([200]);
  expect(measure(multi(60, 5), 1)).toEqual([60]);
});

test('items of one size leave one cut at the edge', () => {
  expect(uniformSize(396, 8, 200, 72)).toBeCloseTo(154);
  expect(uniformSize(584, 8, 200, 72)).toBeCloseTo(162.67);
  const track = plainTrack({
    sizes: [100, 200, 300],
    space: 250,
    gap: 10,
    padding: 16,
    centered: false,
  });
  expect(track.stops).toEqual([0, 110, 320]);
  expect(track.end).toBe(370);
  expect(track.range(0)).toEqual([0, 1]);
  expect(track.range(200)).toEqual([1, 2]);
});

// Element ---------------------------------------------------------------------------------------------

test('is a named container with a list of named items', async () => {
  const el = await carousel();
  await expect.element(page.getByRole('group', { name: 'Bread' })).toBeInTheDocument();
  await expect.element(page.getByRole('list')).toBeInTheDocument();
  expect(page.getByRole('listitem').elements()).toHaveLength(8);
  await expect.element(page.getByRole('button', { name: 'Rye' })).toBeInTheDocument();
  await expectAccessible(el);
  expect(el.items.map((item) => item.label)).toEqual(NAMES);
});

test.each(['multi-browse', 'hero', 'uncontained', 'full-screen'] as const)(
  'the %s layout is accessible with items that only show something',
  async (layout) => {
    const el = await carousel({ layout, still: true });
    await expectAccessible(el);
    const item = page.getByRole('listitem', { name: 'Naan' });
    await expect.element(item).toHaveAttribute('tabindex', '0');
    expect(scroller(el).tabIndex).toBe(-1);
  },
);

test('has the sizes of the design kit', async () => {
  const browse = await carousel();
  expect(sizes(browse, 3)).toEqual([186, 122, 56]);
  expect(getComputedStyle(surface(browse.items[0]!)).height).toBe('205px');
  expect(browse.offsetHeight).toBe(221);
  const hero = await carousel({ layout: 'hero' });
  expect(sizes(hero, 2)).toEqual([316, 56]);
  const centered = await carousel({ layout: 'hero', centered: true, index: 1 });
  expect(sizes(centered, 3)).toEqual([56, 252, 56]);
  const plain = await carousel({ layout: 'uncontained' });
  expect(sizes(plain, 3)).toEqual([154, 154, 154]);
  expect(seen(plain.items[2]!)[0]).toBeCloseTo(324, 0); // 72px are visible.
});

test('items grow and shrink while it scrolls, around the middle of their pictures', async () => {
  const el = await carousel();
  await scrollTo(el, 97); // Half way.
  const [first, second, third, fourth] = el.items;
  expect(size(second!)).toBeCloseTo((186 + 122) / 2, -0.5);
  expect(size(third!)).toBeCloseTo((122 + 56) / 2, -0.5);
  expect(seen(second!)[0] - seen(first!)[1]).toBeCloseTo(8, 0);
  expect(seen(third!)[0] - seen(second!)[1]).toBeCloseTo(8, 0);
  expect(seen(fourth!)[0] - seen(third!)[1]).toBeCloseTo(8, 0);
  // The box is what the picture fills, and the mask is in its middle.
  const box = second!.getBoundingClientRect();
  const [start, end] = seen(second!);
  const { left } = el.getBoundingClientRect();
  expect(box.left + box.width / 2 - left - 16).toBeCloseTo((start + end) / 2, 0);
});

test('at the end the smaller items are at the start', async () => {
  const el = await carousel({ index: 7 });
  expect(el.index).toBe(7);
  expect(el.atEnd).toBe(true);
  expect(sizes(el, 3, 5)).toEqual([56, 122, 186]);
  expect(seen(el.items[7]!)[1]).toBeCloseTo(380, 0);
});

test('mirrors from right to left', async () => {
  const el = await carousel({ dir: 'rtl' });
  expect(sizes(el, 3)).toEqual([186, 122, 56]);
  const { right } = el.getBoundingClientRect();
  expect(right - surface(el.items[0]!).getBoundingClientRect().right).toBeCloseTo(16, 0);
  await scrollTo(el, 194);
  expect(sizes(el, 3, 1)).toEqual([186, 122, 56]);
  el.items[1]!.focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(deepActiveElement()?.ariaLabel).toBe('Naan');
});

test('text fades out before the mask cuts it', async () => {
  const el = await carousel();
  const opacity = (item: Element) => Number(getComputedStyle(inner(item, '.label')).opacity);
  expect(opacity(el.items[0]!)).toBe(1);
  expect(opacity(el.items[1]!)).toBe(1);
  expect(opacity(el.items[2]!)).toBe(0);
  await scrollTo(el, 30);
  expect(opacity(el.items[2]!)).toBeGreaterThan(0.05);
  expect(opacity(el.items[2]!)).toBeLessThan(0.9);
});

test('a medium item can do without the first of two lines', async () => {
  const container = await fixture(html`
    <div style="inline-size:412px">
      <m3e-carousel aria-label="Trips">
        ${['Evening by the lake', 'Sun on the hills', 'Rain'].map(
          (label) => html`
            <m3e-carousel-item label=${label} supporting-text="4 photos">
              <img src=${PICTURE} alt="" />
            </m3e-carousel-item>
          `,
        )}
        <m3e-carousel-item label="Rain"><img src=${PICTURE} alt="" /></m3e-carousel-item>
        <m3e-carousel-item><img src=${PICTURE} alt="" /></m3e-carousel-item>
      </m3e-carousel>
    </div>
  `);
  const el = container.querySelector('m3e-carousel')!;
  await rest(el);
  const look = (item: Element) =>
    ['.label', '.supporting'].map((name) => {
      const { opacity } = getComputedStyle(inner(item, name));
      return [Number(opacity), inner(item, name).offsetHeight] as const;
    });
  const [first, second, third] = el.items.map(look);
  // In a large item there is room for both.
  expect(first).toEqual([
    [1, 24],
    [1, 16],
  ]);
  expect(second!.map(([opacity]) => opacity)).toEqual([0, 1]);
  expect(third!.map(([opacity]) => opacity)).toEqual([0, 0]);
  el.index = 1;
  await rest(el);
  expect(el.items.slice(1, 3).map((item) => look(item)[0]![0])).toEqual([1, 1]);
});

test('notices when an item is hidden or shown', async () => {
  const el = await carousel();
  const [first, second] = el.items;
  first!.hidden = true;
  await expect.poll(() => el.items.length).toBe(7);
  await rest(el);
  expect(size(second!)).toBeCloseTo(186, 0);
  expect(seen(second!)[0]).toBeCloseTo(0, 0);
  first!.hidden = false;
  await frame();
  await rest(el);
  expect(el.items[0]).toBe(first);
  expect(seen(second!)[0]).toBeCloseTo(0, 0);
  el.index = 0;
  await rest(el);
  expect(sizes(el, 3)).toEqual([186, 122, 56]);
});

test('snaps to its items, but not when it is uncontained', async () => {
  const el = await carousel();
  expect(getComputedStyle(scroller(el)).scrollSnapType).toBe('x mandatory');
  expect(el.shadowRoot!.querySelectorAll('.track > i')).toHaveLength(8);
  const plain = await carousel({ layout: 'uncontained' });
  expect(getComputedStyle(scroller(plain)).scrollSnapType).toBe('none');
  plain.snap = true;
  await settled(plain.parentElement!);
  expect(getComputedStyle(scroller(plain)).scrollSnapType).toBe('x mandatory');
  scroller(plain).scrollLeft = 150;
  await rest(plain);
  expect(Math.round(scroller(plain).scrollLeft)).toBe(162);
});

test('tells when the user has moved on, but not when a script did', async () => {
  const el = await carousel();
  const change = vi.fn();
  el.addEventListener('change', change);
  el.next();
  expect(el.index).toBe(1);
  await rest(el);
  expect(sizes(el, 3, 1)).toEqual([186, 122, 56]);
  el.index = 4;
  await rest(el);
  el.previous();
  await rest(el);
  expect(el.index).toBe(3);
  el.index = 99;
  await rest(el);
  expect(el.index).toBe(7);
  el.next();
  expect(el.index).toBe(7);
  el.index = 0;
  await rest(el);
  expect(change).not.toHaveBeenCalled();

  scroller(el).scrollLeft = 390; // As a finger would.
  await rest(el);
  await wait(150);
  expect(el.index).toBe(2);
  expect(change).toHaveBeenCalledTimes(1);
});

test('moves with a spring, without jumps, also when it turns around', async () => {
  const el = await carousel();
  const read = () => seen(el.items[2]!)[0];
  const run = clock();
  el.index = 3;
  await settled(el.parentElement!);
  const values = run(120, read);
  el.index = 0;
  await settled(el.parentElement!);
  values.push(...run(1500, read));
  vi.useRealTimers();
  expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(60);
  expect(step(values)).toBeLessThan(90);
  // It goes on in its direction for a moment before it turns.
  expect(values[9]).toBeLessThan(values[7]!);
  await rest(el);
  expect(sizes(el, 3)).toEqual([186, 122, 56]);
  expect(scroller(el).classList.contains('free')).toBe(false);
});

test('Tab and arrow keys move through the items and show them in full', async () => {
  const el = await carousel();
  document.getElementById('before')!.focus();
  await userEvent.keyboard('{Tab}');
  expect(deepActiveElement()?.ariaLabel).toBe('Pita');
  await userEvent.keyboard('{ArrowRight}');
  expect(deepActiveElement()?.ariaLabel).toBe('Rye');
  await rest(el);
  expect(sizes(el, 3, 1)).toEqual([186, 122, 56]);
  await userEvent.keyboard('{ArrowRight}');
  await userEvent.keyboard('{ArrowRight}');
  await rest(el);
  expect(size(el.items[3]!)).toBeCloseTo(186, -0.5);
  expect(el.index).toBe(3);
  await userEvent.keyboard('{ArrowLeft}');
  expect(deepActiveElement()?.ariaLabel).toBe('Naan');
  await userEvent.keyboard('{End}');
  expect(deepActiveElement()?.ariaLabel).toBe('Focaccia');
  await rest(el);
  expect(sizes(el, 3, 5)).toEqual([56, 122, 186]);
  await userEvent.keyboard('{Home}');
  await rest(el);
  expect(el.index).toBe(0);
});

test('the browser does not scroll on its own to what has the focus', async () => {
  const el = await carousel();
  el.items[0]!.focus();
  await rest(el);
  const run = clock();
  el.items[4]!.focus(); // The item is far beyond the edge.
  const values = run(1500, () => seen(el.items[1]!)[0]);
  vi.useRealTimers();
  // A jump would be the whole way at once.
  expect(step(values)).toBeLessThan(100);
  await rest(el);
  expect(el.index).toBe(4);
});

test('up and down leave the carousel', async () => {
  const el = await carousel();
  el.items[1]!.focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(document.activeElement?.id).toBe('after');
  el.items[1]!.focus();
  await userEvent.keyboard('{ArrowUp}');
  expect(document.activeElement?.id).toBe('before');
});

test('items are buttons or links', async () => {
  const click = vi.fn();
  const container = await fixture(
    html`<div style="inline-size:412px">
      <m3e-carousel aria-label="Bread">
        <m3e-carousel-item interactive label="Pita" supporting-text="3 minutes" @click=${click}>
          <img src=${PICTURE} alt="" />
        </m3e-carousel-item>
        <m3e-carousel-item href="#rye"><img src=${PICTURE} alt="Rye" /></m3e-carousel-item>
        <m3e-carousel-item interactive disabled label="Naan" @click=${click}></m3e-carousel-item>
        <m3e-carousel-item interactive label="Bagel"></m3e-carousel-item>
      </m3e-carousel>
    </div>`,
  );
  await frame();
  const el = container.querySelector('m3e-carousel')!;
  await page.getByRole('button', { name: 'Pita, 3 minutes' }).click();
  expect(click).toHaveBeenCalledTimes(1);
  await expect.element(page.getByRole('link', { name: 'Rye' })).toHaveAttribute('href', '#rye');
  await expect.element(page.getByRole('button', { name: 'Naan' })).toBeDisabled();
  el.items[2]!.click();
  expect(click).toHaveBeenCalledTimes(1);
  el.items[0]!.focus();
  await userEvent.keyboard('{Enter}');
  expect(click).toHaveBeenCalledTimes(2);
  await userEvent.keyboard(' ');
  expect(click).toHaveBeenCalledTimes(3);
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  expect(deepActiveElement()?.ariaLabel).toBe('Bagel'); // The disabled one is left out.
  await expectAccessible(el);
});

test('a pressed item takes room from its neighbours', async () => {
  const el = await carousel();
  const target = surface(el.items[1]!);
  const { left, top, width } = target.getBoundingClientRect();
  pointer(target, 'pointerdown', left + width / 2, top + 50);
  await wait(400);
  expect(sizes(el, 3)).toEqual([181, 132, 51]);
  expect(seen(el.items[1]!)[0] - seen(el.items[0]!)[1]).toBeCloseTo(8, 0);
  pointer(target, 'pointerup', left + width / 2, top + 50);
  await rest(el);
  expect(sizes(el, 3)).toEqual([186, 122, 56]);
});

test('a mouse drags it, and that is no click', async () => {
  const el = await carousel();
  const click = vi.fn();
  const change = vi.fn();
  el.addEventListener('click', click);
  el.addEventListener('change', change);
  const target = surface(el.items[1]!);
  await dragBy(target, -170);
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
  await rest(el);
  expect(click).not.toHaveBeenCalled();
  expect(el.index).toBe(1);
  expect(change).toHaveBeenCalledTimes(1);
  expect(sizes(el, 3, 1)).toEqual([186, 122, 56]);
  expect(scroller(el).className).not.toMatch(/free|dragged/);
});

test('a hero moves by one item, however fast', async () => {
  const el = await carousel({ layout: 'hero' });
  await dragBy(surface(el.items[0]!), -300, { steps: 3, stop: false });
  await rest(el);
  expect(el.index).toBe(1);
});

test('stays at its item when others before it come and go', async () => {
  const el = await carousel({ index: 3 });
  const bagel = el.items[3]!;
  const start = seen(bagel)[0];
  el.items[0]!.remove();
  await settled(el.parentElement!);
  await rest(el);
  expect(el.index).toBe(2);
  expect(seen(bagel)[0]).toBeCloseTo(start, 0);
  expect(sizes(el, 3, 2)).toEqual([186, 122, 56]);
});

test('takes an index together with new items, or before there are any', async () => {
  const container = await fixture(html`<div></div>`);
  const show = async (count: number, index: number) => {
    render(
      html`<m3e-carousel aria-label="Bread" .index=${index} style="inline-size:412px">
        ${Array.from({ length: count }, (_, i) => html`<m3e-carousel-item label=${i}></m3e-carousel-item>`)}
      </m3e-carousel>`,
      container,
    );
    await settled(container);
    const el = container.querySelector('m3e-carousel')!;
    await frame();
    await rest(el);
    return el;
  };
  await show(0, 3);
  const el = await show(6, 3);
  expect(el.index).toBe(3);
  expect(seen(el.items[3]!)[0]).toBeCloseTo(0, 0);
  await show(12, 9);
  expect(el.index).toBe(9);
  expect(size(el.items[9]!)).toBeCloseTo(186, 0);
  await show(12, 40);
  expect(el.index).toBe(11);
});

test('items glide to their places when one is removed', async () => {
  const el = await carousel();
  const [, second, third] = el.items;
  const before = seen(third!)[0];
  const run = clock();
  second!.remove();
  await wait(0);
  await settled(el.parentElement!);
  const values = run(1500, () => seen(third!)[0]);
  vi.useRealTimers();
  expect(values[0]).toBeCloseTo(before, 0);
  expect(before - values.at(-1)!).toBeGreaterThan(100);
  expect(step(values)).toBeLessThan(40);
  await rest(el);
  expect(sizes(el, 3)).toEqual([186, 122, 56]);
  expect(el.shadowRoot!.querySelectorAll('.track > i')).toHaveLength(7);
});

test('follows its width and keeps the item', async () => {
  const el = await carousel({ index: 2 });
  el.parentElement!.style.inlineSize = '600px';
  await frame();
  await frame();
  await frame();
  expect(el.index).toBe(2);
  expect(sizes(el, 4, 2)).toEqual([184, 184, 120, 56]);
  expect(seen(el.items[2]!)[0]).toBeCloseTo(0, 0);
});

test('uncontained items can have different widths, and content below', async () => {
  const container = await fixture(
    html`<div style="inline-size:412px">
      <m3e-carousel layout="uncontained" aria-label="Prints">
        <m3e-carousel-item ratio="16/9" label="Wide"></m3e-carousel-item>
        <m3e-carousel-item ratio="1" label="Square"></m3e-carousel-item>
        <m3e-carousel-item ratio="1/9" label="Narrow"></m3e-carousel-item>
        <m3e-carousel-item ratio="3:4" label="High">
          <p slot="below" style="margin:0;block-size:40px">Pine</p>
        </m3e-carousel-item>
      </m3e-carousel>
    </div>`,
  );
  await frame();
  await frame();
  const el = container.querySelector('m3e-carousel')!;
  const widths = el.items.map((item) => Math.round(item.getBoundingClientRect().width));
  expect(widths).toEqual([364, 205, 115, 154]);
  expect(surface(el.items[3]!).getBoundingClientRect().height).toBeCloseTo(165, 1);
  expect(surface(el.items[0]!).getBoundingClientRect().height).toBeCloseTo(205, 1);
});

for (const dir of ['ltr', 'rtl']) {
  test(`pictures of items at the edge show their middle (${dir})`, async () => {
    const el = await carousel({ layout: 'uncontained', dir });
    const box = scroller(el).getBoundingClientRect();
    const check = (item: M3eCarouselItem) => {
      const { left, right } = item.getBoundingClientRect();
      const picture = inner(item, '.media').getBoundingClientRect();
      const middle = (Math.max(left, box.left) + Math.min(right, box.right)) / 2;
      expect((picture.left + picture.right) / 2).toBeCloseTo(middle, 0);
    };
    el.items.slice(0, 3).forEach(check);
    await scrollTo(el, 60);
    el.items.slice(0, 3).forEach(check);
  });
}

test('fills the screen with one item at a time', async () => {
  const el = await carousel({ layout: 'full-screen' });
  expect(el.offsetHeight).toBe(600);
  const [first, second, third] = el.items;
  expect(seen(first!)).toEqual([0, 600]);
  expect(seen(second!)[0]).toBeGreaterThanOrEqual(600);
  await scrollTo(el, 308);
  expect(size(first!)).toBeCloseTo(305, -0.5);
  expect(seen(second!)[0] - seen(first!)[1]).toBeCloseTo(16, 0);
  expect(getComputedStyle(surface(first!)).clipPath).toContain('28px');
  scroller(el).style.scrollSnapType = '';
  el.index = 0;
  await settled(el.parentElement!);
  await rest(el);
  first!.focus();
  await userEvent.keyboard('{ArrowDown}');
  await rest(el);
  expect(seen(second!)[0]).toBeCloseTo(0, 0);
  // One notch of a wheel is one item.
  const wheel = new WheelEvent('wheel', {
    deltaY: 3,
    deltaMode: 1,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  second!.dispatchEvent(wheel);
  expect(wheel.defaultPrevented).toBe(true);
  await rest(el);
  expect(seen(third!)[0]).toBeCloseTo(0, 0);
  expect(el.index).toBe(2);
});

test('with reduced motion all items have one size', async () => {
  vi.spyOn(MediaQueryList.prototype, 'matches', 'get').mockReturnValue(true);
  const el = await carousel();
  expect(sizes(el, 3)).toEqual([174, 174, 174]);
  expect(scroller(el).classList.contains('masked')).toBe(false);
  await scrollTo(el, 60);
  expect(sizes(el, 3)).toEqual([174, 174, 174]);
  scroller(el).style.scrollSnapType = '';
  el.index = 2;
  await settled(el.parentElement!);
  expect(seen(el.items[2]!)[0]).toBeCloseTo(0, 0);

  const hero = await carousel({ layout: 'hero' });
  expect(sizes(hero, 2)).toEqual([372, 372]);
});

test('with forced colours the line around an item follows the mask', async () => {
  vi.spyOn(MediaQueryList.prototype, 'matches', 'get').mockImplementation(function (
    this: MediaQueryList,
  ) {
    return this.media.includes('forced-colors');
  });
  const el = await carousel();
  for (const item of el.items.slice(0, 3)) {
    const shown = item.shadowRoot!.querySelector('.frame')!.getBoundingClientRect();
    expect(shown.width).toBeCloseTo(seen(item)[1] - seen(item)[0], 0);
  }
});

test('can be removed and put back while it moves', async () => {
  const el = await carousel();
  const parent = el.parentElement!;
  el.index = 4;
  await wait(80);
  el.remove();
  await wait(50);
  parent.append(el);
  await settled(parent);
  await frame();
  await frame();
  await rest(el);
  expect(el.index).toBe(4);
  expect(sizes(el, 3, 4)).toEqual([186, 122, 56]);
  const item = el.items[4]!;
  item.remove();
  expect(item.style.translate).toBe('');
  expect(item.style.inlineSize).toBe('');
});

test('changes its layout with motion, and works with items that come later', async () => {
  const container = await fixture(
    html`<div style="inline-size:412px"><m3e-carousel aria-label="Bread"></m3e-carousel></div>`,
  );
  const el = container.querySelector('m3e-carousel')!;
  await frame();
  render(
    NAMES.map((name) => html`<m3e-carousel-item label=${name}></m3e-carousel-item>`),
    el,
  );
  await settled(container);
  await frame();
  await rest(el);
  expect(sizes(el, 3)).toEqual([186, 122, 56]);
  const run = clock();
  el.layout = 'hero';
  await settled(container);
  const values = run(1500, () => size(el.items[0]!));
  vi.useRealTimers();
  expect(values[0]).toBeCloseTo(186, 0);
  expect(step(values)).toBeLessThan(40);
  await rest(el);
  expect(sizes(el, 2)).toEqual([316, 56]);
});

test('controls in the content of an item work on their own', async () => {
  const card = vi.fn();
  const save = vi.fn((event: Event) => event.stopPropagation());
  const container = await fixture(
    html`<div style="inline-size:412px">
      <m3e-carousel aria-label="Bread" layout="hero">
        <m3e-carousel-item interactive label="Pita" @click=${card}>
          <m3e-button slot="content" @click=${save}>Save</m3e-button>
        </m3e-carousel-item>
        <m3e-carousel-item interactive label="Rye">
          <m3e-button slot="content">Keep</m3e-button>
        </m3e-carousel-item>
      </m3e-carousel>
    </div>`,
  );
  await frame();
  await frame();
  await page.getByRole('button', { name: 'Save' }).click();
  expect(save).toHaveBeenCalledTimes(1);
  expect(card).not.toHaveBeenCalled();
  const el = container.querySelector('m3e-carousel')!;
  expect(getComputedStyle(inner(el.items[1]!, '.content')).visibility).toBe('hidden');
  await expectAccessible(el);
});
