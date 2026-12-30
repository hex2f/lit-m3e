import { html, LitElement } from 'lit';
import { afterEach, expect, test } from 'vitest';
import { page, server } from 'vitest/browser';
import { pageTransition } from '../src/core/page-transition.js';
import '../src/search-bar/search-bar.js';
import type { M3eSearchView } from '../src/search-view/search-view.js';
import '../src/search-view/search-view.js';
import { rest } from './frames.js';
import { fixture, wait } from './helpers.js';

afterEach(() => scrollTo(0, 0));

/** The pictures that move at the moment. */
const pictures = () => [
  ...new Set(
    document
      .getAnimations()
      .map((animation) => (animation.effect as KeyframeEffect).pseudoElement)
      .filter((name) => name?.startsWith('::view-transition')),
  ),
];

/** Until the new screen has its pictures. */
async function started() {
  for (let i = 0; i < 100 && !pictures().length; i++) await wait(10);
  const animations = document.getAnimations();
  for (const animation of animations) animation.pause();
  return () => animations.forEach((animation) => animation.play());
}

const over = () => rest(document.documentElement);

const app = () =>
  fixture<HTMLElement>(html`
    <div>
      <header style="position:sticky;top:0;height:48px;background:#ddd">Bar</header>
      <main style="background:#fff"><div style="height:3000px">Old</div></main>
      <div class="fab" style="position:fixed;right:16px;bottom:16px;width:56px;height:56px"></div>
    </div>
  `);

test('the old screen leaves from where it was, even if the page scrolls to its top', async () => {
  const el = await app();
  const main = el.querySelector('main')!;
  scrollTo(0, 700);
  const { top } = main.getBoundingClientRect();
  await pageTransition(
    () => {
      main.innerHTML = '<div style="height:1000px">New</div>';
      scrollTo(0, 0);
    },
    { pattern: 'forward', region: main },
  );
  const moved = top - main.getBoundingClientRect().top;
  expect(moved).toBe(-700);
  const go = await started();
  const old = getComputedStyle(document.documentElement, `::view-transition-old(m3e-page)`);
  expect(parseFloat(old.top)).toBeCloseTo(moved, 0);
  expect(parseFloat(old.height)).toBeCloseTo(3000, 0);
  // The new one is in its place from the start.
  expect(pictures()).not.toContain('::view-transition-group(m3e-page)');
  go();
  await over();
});

/** The colour in the middle of an element, as it is painted. */
async function painted(element: Element) {
  const base64 = await page.elementLocator(element).screenshot({ save: false });
  const image = new Image();
  image.src = `data:image/png;base64,${base64}`;
  await image.decode();
  const context = new OffscreenCanvas(1, 1).getContext('2d')!;
  context.drawImage(image, -Math.floor(image.width / 2), -Math.floor(image.height / 2));
  return context.getImageData(0, 0, 1, 1).data;
}

test('a fade animates a transform too, without a shift', async () => {
  // Without it, Chromium paints nothing far down a long page. Not in a frame, where the tests run.
  const el = await fixture<HTMLElement>(html`<main style="height:200px">Old</main>`);
  await pageTransition(() => (el.textContent = 'New'), { region: el });
  const go = await started();
  for (const name of ['old', 'new']) {
    const picture = `::view-transition-${name}(m3e-page)`;
    const effects = document
      .getAnimations()
      .map(({ effect }) => effect as KeyframeEffect)
      .filter(({ pseudoElement }) => pseudoElement === picture);
    const transforms = effects.flatMap((effect) =>
      effect.getKeyframes().flatMap(({ transform }) => (transform ? [String(transform)] : [])),
    );
    expect(transforms.length).toBeGreaterThan(0);
    for (const transform of transforms)
      expect(new DOMMatrix(transform === 'none' ? '' : transform).isIdentity).toBe(true);
  }
  go();
  await over();
});

// The others do not show the pictures of a transition in a screenshot, or crash.
test.runIf(server.browser === 'chromium')(
  'a screen that gets shorter while it comes in can be seen',
  async () => {
    const block = (height: number) => `<div style="height:${height}px;background:#00f"></div>`;
    const el = await fixture<HTMLElement>(html`<div><main></main></div>`);
    const main = el.querySelector('main')!;
    main.innerHTML = block(400);
    await pageTransition(() => (main.innerHTML = block(4000)), { region: main });
    const go = await started();
    main.innerHTML = block(400);
    for (const animation of document.getAnimations()) animation.currentTime = 250;
    await wait(50);
    const [red, , blue] = await painted(main);
    expect(blue).toBeGreaterThan(200);
    expect(red).toBeLessThan(100);
    go();
    await over();
  },
);

test('what floats over the region keeps its place in front of it, and gets its style back', async () => {
  const el = await app();
  const [bar, main, fab] = [...el.children] as [HTMLElement, HTMLElement, HTMLElement];
  // At the top the bar is next to the region. Further down it is over it.
  await pageTransition(() => scrollTo(0, 500), { region: main });
  const go = await started();
  const names = [bar, main, fab].map((part) => getComputedStyle(part).viewTransitionName);
  expect(new Set(names).size).toBe(3);
  expect(names).not.toContain('none');
  // It was there before, so it does not fade in.
  expect(pictures()).not.toContain(`::view-transition-new(${names[0]})`);
  expect(getComputedStyle(document.documentElement).viewTransitionName).toBe('none');
  go();
  await over();
  for (const part of [bar, main, fab]) {
    expect(part.style.viewTransitionName).toBe('');
    expect(part.style.zIndex).toBe('');
  }
  expect(document.documentElement.style.length).toBe(0);
});

test('a button that comes with the new screen is in front of it', async () => {
  const el = await app();
  const [, main, fab] = [...el.children] as [HTMLElement, HTMLElement, HTMLElement];
  fab.remove();
  await pageTransition(() => el.append(fab), { region: main });
  const go = await started();
  expect(getComputedStyle(fab).viewTransitionName).toMatch(/^m3e-above-/);
  go();
  await over();
  expect(fab.style.viewTransitionName).toBe('');
});

test('what is next to the region can be used while the screen changes', async () => {
  const el = await fixture<HTMLElement>(html`
    <div style="display:flex">
      <button style="width:80px;height:80px"></button>
      <main style="flex:1;height:80px">Old</main>
    </div>
  `);
  const [button, main] = [...el.children] as [HTMLElement, HTMLElement];
  await pageTransition(() => (main.textContent = 'New'), { region: main, pattern: 'next' });
  const go = await started();
  const { left, top } = button.getBoundingClientRect();
  expect(document.elementFromPoint(left + 40, top + 40)).toBe(button);
  go();
  await over();
});

customElements.define(
  'test-app',
  class extends LitElement {
    protected override render() {
      return html`<main part="own" style="height:200px"></main>
        <nav style="position:relative;margin-top:-60px;height:60px"></nav>`;
    }
  },
);

test('a region in a shadow root', async () => {
  const el = await fixture<LitElement>(html`<test-app></test-app>`);
  const main = el.renderRoot.querySelector('main')!;
  const nav = el.renderRoot.querySelector('nav')!;
  await pageTransition(() => (main.textContent = 'New'), { region: main, pattern: 'forward' });
  const go = await started();
  expect(pictures()).toContain('::view-transition-new(m3e-page)');
  expect(getComputedStyle(nav).viewTransitionName).toMatch(/^m3e-above-/);
  go();
  await over();
  expect(main.getAttribute('part')).toBe('own');
  expect(nav.hasAttribute('part')).toBe(false);
});

test('an update that fails leaves nothing behind', async () => {
  const el = await app();
  const main = el.querySelector('main')!;
  const failed = pageTransition(
    async () => {
      await wait(20);
      throw new Error('no page');
    },
    { region: main },
  );
  await expect(failed).rejects.toThrow('no page');
  await wait(50);
  expect(main.style.viewTransitionName).toBe('');
  expect(document.documentElement.style.length).toBe(0);
});

test('page transitions in a row leave nothing behind', async () => {
  const one = await fixture(html`<main style="height:100px">One</main>`);
  const two = await fixture(html`<main style="height:100px">Two</main>`);
  two.style.setProperty('view-transition-name', 'own');
  const all: Promise<unknown>[] = [];
  let count = 0;
  for (const region of [one, one, two, one, two, two]) {
    void pageTransition(() => (count += 1), { pattern: 'forward', region });
    const running = (document as { activeViewTransition?: ViewTransition }).activeViewTransition;
    if (running) all.push(running.finished.catch(() => {}));
    await wait(40);
  }
  await Promise.all(all);
  await wait(700);
  expect(count).toBe(6);
  expect(one.style.getPropertyValue('view-transition-name')).toBe('');
  expect(two.style.getPropertyValue('view-transition-name')).toBe('own');
  expect(document.documentElement.style.length).toBe(0);
});

test('a page behind an overlay scrolls again when the transition is over', async () => {
  // In WebKit the whole page crashes if that happens in the middle.
  const el = await app();
  const main = el.querySelector('main')!;
  const view = document.createElement('m3e-search-view') as M3eSearchView;
  view.innerHTML = '<m3e-search-bar slot="bar" label="Search"></m3e-search-bar><p>Result</p>';
  el.prepend(view);
  const event = (type: string) =>
    new Promise((resolve) => view.addEventListener(type, resolve, { once: true }));
  const opened = event('opened');
  view.show();
  await opened;
  const { style } = document.documentElement;
  expect(style.overflow).toBe('hidden');
  const closed = event('closed');
  view.hide();
  await pageTransition(() => (main.innerHTML = '<div style="height:5000px">New</div>'), {
    region: main,
  });
  const go = await started();
  // Everything stands still. The view closes on its own time.
  for (const animation of view.shadowRoot!.getAnimations()) animation.finish();
  await closed;
  await wait(100);
  expect(style.overflow).toBe('hidden');
  go();
  await expect.poll(() => style.overflow).toBe('');
  await over();
  scrollTo(0, 300);
  expect(scrollY).toBe(300);
});

test('a short screen can get its content while it comes in', async () => {
  // Another one that takes the whole page down in WebKit.
  const el = await fixture<HTMLElement>(html`<main>Old</main>`);
  const { style, scrollHeight, clientHeight } = document.documentElement;
  expect(scrollHeight).toBe(clientHeight);
  await pageTransition(() => (el.textContent = 'Loading'), { region: el });
  await expect.poll(() => pictures().length).toBeGreaterThan(0);
  await wait(50);
  el.innerHTML = '<div style="height:5000px">Loaded</div>';
  await over();
  await expect.poll(() => style.overflow).toBe('');
  scrollTo(0, 300);
  expect(scrollY).toBe(300);
});
