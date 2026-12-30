import { html, render } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, expect, test } from 'vitest';
import '../src/app-bar/app-bar.js';
import '../src/avatar/avatar.js';
import type { M3eAppBar } from '../src/app-bar/app-bar.js';
import '../src/icon-button/icon-button.js';
import '../src/search-bar/search-bar.js';
import '../src/search-view/search-view.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

const icon = (slot: string, label: string) =>
  html`<m3e-icon-button slot=${slot} variant="standard" aria-label=${label}
    ><svg viewBox="0 0 24 24"></svg
  ></m3e-icon-button>`;

const part = (bar: Element, selector: string) =>
  bar.shadowRoot!.querySelector<HTMLElement>(selector)!;
const top = (element: Element, from: Element) =>
  element.getBoundingClientRect().top - from.getBoundingClientRect().top;
const frames = async (count = 3) => {
  for (let i = 0; i < count; i++) await frame();
};

/** Keep the bar where the scroll position puts it. A jump by script ends at once. */
const withoutEnd = (source: Element) =>
  source.addEventListener('scrollend', (e) => e.stopImmediatePropagation(), true);

/** A bar in a scroller of 400×300, with a mark in the content. */
async function scroller(bar: unknown) {
  const root = await fixture(
    html`<div style="width:400px;height:300px;overflow:auto">
      ${bar}
      <div class="content" style="height:2000px">Content</div>
    </div>`,
  );
  await frames();
  const el = root.querySelector<M3eAppBar>('m3e-app-bar')!;
  const content = root.querySelector<HTMLElement>('.content')!;
  const to = async (y: number) => {
    root.scrollTop = y;
    await frames();
  };
  return { root, el, content, to };
}

test.each([
  ['small', '', 64],
  ['small', 'June', 64],
  ['medium', '', 112],
  ['medium', 'June', 136],
  ['large', '', 120],
  ['large', 'June', 152],
] as const)('%s bar with subtitle "%s" is %ipx high', async (size, subtitle, height) => {
  const el = await fixture(
    html`<m3e-app-bar size=${size} headline="Photos" subtitle=${subtitle}
      >${icon('leading', 'Back')}${icon('trailing', 'Search')}</m3e-app-bar
    >`,
  );
  expect(el.offsetHeight).toBe(height);
  await expectAccessible(el);
});

test('the parts are where the measurements say', async () => {
  const root = await fixture(
    html`<div style="width:412px">
      <m3e-app-bar headline="Photos"
        >${icon('leading', 'Back')}${icon('trailing', 'Search')}${icon('trailing', 'More')}</m3e-app-bar
      >
    </div>`,
  );
  const el = root.querySelector('m3e-app-bar')!;
  const left = (e: Element) => e.getBoundingClientRect().left - root.getBoundingClientRect().left;
  const [back, search, more] = el.querySelectorAll('m3e-icon-button');
  // Targets are 48px wide around buttons of 40px, 4px from the edges and without a gap.
  expect(left(back!)).toBe(8);
  expect(left(search!)).toBe(412 - 4 - 96 + 4);
  expect(left(more!)).toBe(412 - 4 - 48 + 4);
  expect(left(part(el, '.headline'))).toBe(56);

  root.dir = 'rtl';
  expect(left(back!)).toBe(412 - 48);
  expect(left(more!)).toBe(8);
});

test('centred text is centred in the bar, also with more icons on one side', async () => {
  const el = await fixture(
    html`<m3e-app-bar align="center" headline="Photos"
      >${icon('leading', 'Back')}${icon('trailing', 'Search')}${icon('trailing', 'More')}</m3e-app-bar
    >`,
  );
  const bar = el.getBoundingClientRect();
  const text = part(el, '.headline').getBoundingClientRect();
  expect(text.left + text.width / 2).toBeCloseTo(bar.left + bar.width / 2, 0);
});

test('the headline is a heading with a level of choice, once', async () => {
  const el = await fixture(
    html`<m3e-app-bar size="large" heading-level="2" headline="Photos"></m3e-app-bar>`,
  );
  await expect.element(page.getByRole('heading', { name: 'Photos', level: 2 })).toBeVisible();
  expect(page.getByRole('heading').elements()).toHaveLength(1);
  await expectAccessible(el);
});

test('takes the headline from its content, and keeps the small copy up to date', async () => {
  const el = await fixture<M3eAppBar>(html`<m3e-app-bar size="medium">Inbox</m3e-app-bar>`);
  expect(part(el, '.copy').textContent.trim()).toBe('Inbox');
  el.firstChild!.nodeValue = 'Archive';
  await wait(0);
  await settled();
  expect(part(el, '.copy').textContent.trim()).toBe('Archive');
});

test('tab goes from the leading to the trailing buttons', async () => {
  const el = await fixture(
    html`<m3e-app-bar size="medium" headline="Photos"
      >${icon('leading', 'Back')}${icon('trailing', 'Search')}</m3e-app-bar
    >`,
  );
  const [back, search] = el.querySelectorAll('m3e-icon-button');
  await userEvent.tab();
  expect(document.activeElement).toBe(back);
  await userEvent.tab();
  expect(document.activeElement).toBe(search);
});

test('fills when content is under it, and only then', async () => {
  const { el, to } = await scroller(html`<m3e-app-bar headline="Inbox"></m3e-app-bar>`);
  const colour = () => getComputedStyle(part(el, '.bar')).backgroundColor;
  const rest = colour();
  await to(20);
  await expect.poll(colour).not.toBe(rest);
  expect(el.matches(':state(scrolled)')).toBe(true);
  await to(0);
  await expect.poll(colour).toBe(rest);
});

test('a medium bar collapses with the content, without a layout shift', async () => {
  const { root, el, content, to } = await scroller(
    html`<m3e-app-bar size="medium" headline="Inbox">${icon('leading', 'Back')}</m3e-app-bar>`,
  );
  const button = el.querySelector('m3e-icon-button')!;
  const big = part(el, '.big');
  const at = top(button, root);
  for (const y of [0, 10, 24, 47, 48, 60, 200, 30, 0]) {
    await to(y);
    expect(top(content, root)).toBeCloseTo(112 - y, 0);
    expect(top(button, root)).toBeCloseTo(at, 0);
    expect(el.getBoundingClientRect().bottom - root.getBoundingClientRect().top).toBeCloseTo(
      Math.max(112 - y, 64),
      0,
    );
    // Gone after 80% of the way, as in the official video.
    expect(Number(getComputedStyle(big).opacity)).toBeCloseTo(Math.max(1 - y / 38.4, 0), 1);
    expect(el.matches(':state(compact)')).toBe(y >= 48);
    expect(el.matches(':state(scrolled)')).toBe(y > 48);
  }
  // The heading stays for screen readers.
  await to(200);
  expect(page.getByRole('heading', { name: 'Inbox' }).elements()).toHaveLength(1);
});

test('collapses by as much as the text is high', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar
      size="large"
      headline="A week by the sea with everyone"
      subtitle="June"
    ></m3e-app-bar>`,
  );
  expect(el.offsetHeight).toBe(196); // Two lines.
  await to(300);
  expect(el.getBoundingClientRect().bottom - root.getBoundingClientRect().top).toBeCloseTo(64, 0);
  el.headline = 'A week';
  await settled();
  await frames();
  expect(el.offsetHeight).toBe(152);
  expect(el.getBoundingClientRect().bottom - root.getBoundingClientRect().top).toBeCloseTo(64, 0);
});

test.each(['start', 'center'] as const)('breaks a long word (%s)', async (align) => {
  const word = 'Datenschutzgrundverordnungseinstellungen';
  const root = await fixture(
    html`<div style="inline-size:320px;overflow:auto">
      <m3e-app-bar size="large" align=${align} headline=${word} subtitle=${word}></m3e-app-bar>
    </div>`,
  );
  const el = root.firstElementChild!;
  await frames();
  expect(root.scrollWidth).toBe(320);
  for (const line of ['.headline', '.subtitle']) {
    const { left, right } = part(el, `.big ${line}`).getBoundingClientRect();
    expect(left - el.getBoundingClientRect().left).toBeGreaterThanOrEqual(16);
    expect(el.getBoundingClientRect().right - right).toBeGreaterThanOrEqual(16);
  }
});

test('stays at its size if told so', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar size="large" scroll-behavior="stay" headline="Inbox"></m3e-app-bar>`,
  );
  await to(100);
  expect(top(el, root)).toBeCloseTo(0, 0);
  expect(el.matches(':state(scrolled)')).toBe(true);
  expect(getComputedStyle(part(el, '.big')).opacity).toBe('1');
});

test('slides out and back in with the content, pixel by pixel', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar scroll-behavior="hide" headline="Inbox"></m3e-app-bar>`,
  );
  withoutEnd(root);
  const bar = part(el, '.bar');
  const scroll = async (y: number) => {
    await to(y);
    return Math.round(top(bar, root));
  };
  expect(await scroll(20)).toBe(-20);
  expect(await scroll(50)).toBe(-50);
  expect(await scroll(400)).toBe(-64);
  // It comes back at any place, not only at the top.
  expect(await scroll(390)).toBe(-54);
  expect(await scroll(360)).toBe(-24);
  expect(await scroll(300)).toBe(0);
  expect(await scroll(310)).toBe(-10);
  expect(await scroll(0)).toBe(0);
});

test('does not stay half hidden, and does not jump', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar scroll-behavior="hide" headline="Inbox"></m3e-app-bar>`,
  );
  const bar = part(el, '.bar');
  const slide = part(el, '.slide');
  // Hold the glide where it starts.
  let glide: Animation | undefined;
  slide.animate = (keyframes, options) => {
    const animation = Element.prototype.animate.call(slide, keyframes, options);
    if (!(options as { timeline?: unknown }).timeline) (glide = animation).pause();
    return animation;
  };
  await to(300);
  root.scrollTop = 280;
  await expect.poll(() => glide).toBeDefined();
  expect(top(bar, root)).toBeCloseTo(-44, 0);
  glide!.finish();
  expect(top(bar, root)).toBeCloseTo(-64, 0);
  glide = undefined;
  root.scrollTop = 240;
  await expect.poll(() => glide).toBeDefined();
  expect(top(bar, root)).toBeCloseTo(-24, 0);
  glide!.finish();
  expect(top(bar, root)).toBeCloseTo(0, 0);
});

test('comes back when the focus enters it', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar scroll-behavior="hide" headline="Inbox"
      >${icon('leading', 'Back')}</m3e-app-bar
    >`,
  );
  await to(500);
  expect(Math.round(top(part(el, '.bar'), root))).toBe(-64);
  el.querySelector('m3e-icon-button')!.focus({ preventScroll: true });
  await expect.poll(() => Math.round(top(part(el, '.bar'), root))).toBe(0);
});

test('does not leave while the keyboard focus is in it', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar scroll-behavior="hide" headline="Inbox"
      >${icon('leading', 'Back')}</m3e-app-bar
    >`,
  );
  const place = () => Math.round(top(part(el, '.bar'), root));
  await to(100);
  await userEvent.tab();
  if (!el.contains(document.activeElement)) await userEvent.tab(); // Scrollers can be tab stops.
  await expect.poll(place).toBe(0);
  await to(400);
  expect(place()).toBe(0);
  (document.activeElement as HTMLElement).blur();
  await to(800);
  expect(place()).toBe(-64);
});

test('the headline is there after the content has got short', async () => {
  const { root, el, content, to } = await scroller(
    html`<m3e-app-bar size="large" headline="Inbox"></m3e-app-bar>`,
  );
  const opacity = (name: string) => Number(getComputedStyle(part(el, name)).opacity);
  await to(500);
  content.style.height = '10px'; // Nothing to scroll.
  await expect.poll(() => opacity('.big')).toBe(1);
  await expect.poll(() => opacity('.copy')).toBe(0);
  // The end comes before the bar has collapsed.
  content.style.height = '230px';
  await to(500);
  expect(root.scrollTop).toBe(50);
  await expect.poll(() => opacity('.copy')).toBe(1);
  await expect.poll(() => opacity('.big')).toBe(0);
  expect(el.matches(':state(scrolled)')).toBe(false);
});

test('the icons stay when the headline gets longer while it is out of view', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar size="large" headline="Inbox">${icon('leading', 'Back')}</m3e-app-bar>`,
  );
  await to(500);
  el.headline = 'A headline that is much longer than the one before';
  await settled();
  await frames();
  expect(top(el.querySelector('m3e-icon-button')!, root)).toBeCloseTo(12, 0);
});

test('follows a scroller that comes later, or is replaced', async () => {
  const root = await fixture(
    html`<div><m3e-app-bar scroll-target="late" headline="Inbox"></m3e-app-bar></div>`,
  );
  const el = root.querySelector('m3e-app-bar')!;
  for (let i = 0; i < 2; i++) {
    root.querySelector('#late')?.remove();
    const list = document.createElement('div');
    list.id = 'late';
    list.style.cssText = 'height:200px;overflow:auto';
    list.innerHTML = '<div style="height:1000px"></div>';
    root.append(list);
    await frames();
    expect(el.matches(':state(scrolled)')).toBe(false);
    list.scrollTop = 100;
    await expect.poll(() => el.matches(':state(scrolled)')).toBe(true);
  }
});

test('avatars have the size of the bar they are in', async () => {
  const root = await fixture(
    html`<div>
      <m3e-app-bar headline="Inbox"><m3e-avatar slot="avatar" name="Ada"></m3e-avatar></m3e-app-bar>
      <m3e-search-bar label="Search">
        <m3e-icon-button slot="avatar" variant="standard" aria-label="Account"
          ><m3e-avatar name="Ada"></m3e-avatar
        ></m3e-icon-button>
      </m3e-search-bar>
    </div>`,
  );
  const sizes = [...root.querySelectorAll('m3e-avatar')].map((avatar) => avatar.offsetWidth);
  expect(sizes).toEqual([32, 30]);
});

test('medium bars collapse before they hide', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar size="medium" scroll-behavior="hide" headline="Inbox"></m3e-app-bar>`,
  );
  withoutEnd(root);
  const bottom = () =>
    Math.round(part(el, '.bar').getBoundingClientRect().bottom - root.getBoundingClientRect().top);
  await to(48);
  expect(bottom()).toBe(64);
  await to(78);
  expect(bottom()).toBe(34);
  await to(400);
  expect(bottom()).toBe(0);
  await to(300);
  expect(bottom()).toBe(64);
  expect(el.matches(':state(compact)')).toBe(true);
});

test('in transparent mode the text leaves and the buttons stay', async () => {
  for (const size of ['small', 'medium'] as const) {
    const { root, el, to } = await scroller(
      html`<m3e-app-bar size=${size} scroll-behavior="transparent" headline="Inbox"
        >${icon('leading', 'Back')}</m3e-app-bar
      >`,
    );
    const button = el.querySelector('m3e-icon-button')!;
    const text = part(el, '.headline');
    const at = top(text, root);
    const surface = button.shadowRoot!.querySelector('.surface')!;
    const clear = getComputedStyle(surface).backgroundColor;
    for (const y of [10, 40, 100]) {
      await to(y);
      expect(top(text, root)).toBeCloseTo(at - Math.min(y, el.offsetHeight), 0);
      expect(top(button, root)).toBeCloseTo(12, 0);
    }
    await expect.poll(() => getComputedStyle(surface).backgroundColor).not.toBe(clear);
    expect(getComputedStyle(part(el, '.bar')).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    root.remove();
  }
});

test('works with the scroll position of the page', async () => {
  const root = await fixture(
    html`<div>
      <m3e-app-bar size="medium" headline="Inbox"></m3e-app-bar>
      <div style="height:3000px"></div>
    </div>`,
  );
  await frames();
  const el = root.querySelector('m3e-app-bar')!;
  scrollTo(0, 500);
  await frames();
  expect(Math.round(el.getBoundingClientRect().bottom)).toBe(64);
  expect(el.matches(':state(compact)')).toBe(true);
  scrollTo(0, 0);
  await frames();
  expect(el.matches(':state(compact)')).toBe(false);
});

test.each(['collapse', 'hide', 'transparent'] as const)(
  '%s works with a scroller next to the bar, without a layout shift',
  async (behavior) => {
    const root = await fixture(
      html`<div style="width:400px;height:300px;display:flex;flex-direction:column">
        <m3e-app-bar size="medium" scroll-behavior=${behavior} scroll-target="list" headline="Inbox"
          >${icon('leading', 'Back')}</m3e-app-bar
        >
        <div id="list" style="flex:1;min-height:0;overflow:auto;padding-top:8px">
          <div class="content" style="height:2000px"></div>
        </div>
      </div>`,
    );
    await frames();
    const el = root.querySelector('m3e-app-bar')!;
    const list = root.querySelector<HTMLElement>('#list')!;
    withoutEnd(list);
    const content = root.querySelector('.content')!;
    const button = el.querySelector('m3e-icon-button')!;
    for (const y of [0, 20, 48, 80, 300, 0]) {
      list.scrollTop = y;
      await frames();
      expect(top(content, root)).toBeCloseTo(120 - y, 0);
      const out = behavior === 'hide' ? Math.min(Math.max(y - 48, 0), 64) : 0;
      expect(top(button, root)).toBeCloseTo(12 - out, 0);
      if (behavior === 'collapse') {
        expect(
          part(el, '.bar').getBoundingClientRect().bottom - root.getBoundingClientRect().top,
        ).toBeCloseTo(Math.max(112 - y, 64), 0);
      }
    }
    el.remove();
    expect(list.style.paddingTop).toBe('8px');
  },
);

test('follows the scroll events where the browser has no scroll timelines', async () => {
  const { ScrollTimeline } = window as { ScrollTimeline?: unknown };
  (window as { ScrollTimeline?: unknown }).ScrollTimeline = undefined;
  try {
    const { root, el, to } = await scroller(
      html`<m3e-app-bar size="medium" scroll-behavior="hide" headline="Inbox"></m3e-app-bar>`,
    );
    await to(19);
    expect(Number(getComputedStyle(part(el, '.big')).opacity)).toBeCloseTo(0.5, 1);
    await to(400);
    expect(Math.round(top(part(el, '.bar'), root))).toBe(-112);
    await to(0);
    expect(getComputedStyle(part(el, '.big')).opacity).toBe('1');
    expect(Math.round(top(part(el, '.bar'), root))).toBe(0);
  } finally {
    (window as { ScrollTimeline?: unknown }).ScrollTimeline = ScrollTimeline;
  }
});

test('can change at any time, and be moved', async () => {
  const { root, el, to } = await scroller(
    html`<m3e-app-bar size="medium" headline="Inbox"></m3e-app-bar>`,
  );
  await to(100);
  el.size = 'small';
  await settled();
  await frames();
  expect(el.offsetHeight).toBe(64);
  expect(top(el, root)).toBeCloseTo(0, 0);
  el.size = 'large';
  el.scrollBehavior = 'hide';
  await settled();
  await frames();
  expect(el.matches(':state(compact)')).toBe(true);

  el.remove();
  root.scrollTop = 0;
  root.prepend(el);
  await settled();
  await frames();
  expect(el.matches(':state(compact)')).toBe(false);
  expect(getComputedStyle(part(el, '.big')).opacity).toBe('1');
  await to(56);
  expect(el.matches(':state(compact)')).toBe(true);
});

test('the headline can be changed through a framework', async () => {
  const container = document.createElement('div');
  document.body.append(container);
  const view = (name: string) => html`<m3e-app-bar headline=${name}></m3e-app-bar>`;
  render(view('One'), container);
  await settled(container);
  render(view('Two'), container);
  await settled(container);
  expect(page.getByRole('heading', { name: 'Two' }).elements()).toHaveLength(1);
  container.remove();
});

afterEach(() => scrollTo(0, 0));

test.each([
  [400, 'all'],
  [600, 312],
  [900, 'half'],
] as const)('the search field of a bar of %ipx fills %s of the room', async (width, share) => {
  const root = await fixture(
    html`<div style="width:${width}px">
      <m3e-app-bar headline="Messages">
        ${icon('leading', 'Menu')}
        <m3e-search-bar slot="search" label="Search messages"></m3e-search-bar>
        ${icon('trailing', 'More')}
      </m3e-app-bar>
    </div>`,
  );
  const el = root.querySelector('m3e-app-bar')!;
  const field = root.querySelector('m3e-search-bar')!;
  const center = part(el, '.center');
  const { paddingLeft, paddingRight } = getComputedStyle(center);
  const room = center.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const expected = share === 'all' ? room : share === 'half' ? room / 2 : share;
  expect(field.offsetWidth).toBeCloseTo(expected, -0.5);
  // The headline is still there for screen readers.
  await expect.element(page.getByRole('heading', { name: 'Messages' })).toBeInTheDocument();
  await expectAccessible(el);
});

test('the search field gets darker with the bar, and opens a view', async () => {
  const { el, to } = await scroller(
    html`<m3e-app-bar headline="Messages">
      <m3e-search-view slot="search">
        <m3e-search-bar slot="bar" label="Search messages"></m3e-search-bar>
        <p>Results</p>
      </m3e-search-view>
    </m3e-app-bar>`,
  );
  const bar = el.querySelector('m3e-search-bar')!;
  const view = el.querySelector('m3e-search-view')!;
  const color = () => getComputedStyle(part(bar, '.surface')).backgroundColor;
  const flat = color();
  await to(30);
  await expect.poll(color).not.toBe(flat);
  await wait(300);
  const place = bar.getBoundingClientRect().top;
  await userEvent.click(part(bar, 'input'));
  expect(view.open).toBe(true);
  await expect.poll(() => bar.expanded).toBe('docked');
  await wait(400);
  expect(bar.getBoundingClientRect().top).toBeCloseTo(place, 0);
  view.hide();
  await expect.poll(() => part(view, '.popup').matches(':popover-open')).toBe(false);
});
