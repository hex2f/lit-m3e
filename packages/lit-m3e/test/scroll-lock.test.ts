import { html } from 'lit';
import { userEvent } from 'vitest/browser';
import { afterEach, expect, test } from 'vitest';
import type { M3eDialog } from '../src/dialog/dialog.js';
import '../src/dialog/dialog.js';
import '../src/side-sheet/side-sheet.js';
import { fixture, frame, wait } from './helpers.js';
import { still } from './overlay-helpers.js';

const root = document.documentElement;
const { body } = document;

afterEach(() => {
  root.removeAttribute('style');
  body.removeAttribute('style');
});

const long = html`<div>
  <div style="block-size: 3000px"></div>
  <m3e-dialog><h2 slot="headline">Discard draft?</h2></m3e-dialog>
</div>`;

const colors = (color: string) => color.match(/[\d.]+/g)!.map(Number);
/** The colour that a scrim with this opacity makes of another one. */
const dark = (color: string, opacity: number) =>
  colors(color).map((value) => Math.round(value * (1 - opacity)));
const colorOf = (el: Element) => getComputedStyle(el).backgroundColor;

test('the page does not move when it is locked, and scrolls again afterwards', async () => {
  const el = (await fixture(long)).querySelector<M3eDialog>('m3e-dialog')!;
  const { width } = body.getBoundingClientRect();
  const widths = new Set<number>();
  const watch = async (ms: number) => {
    for (const end = performance.now() + ms; performance.now() < end; await frame())
      widths.add(body.getBoundingClientRect().width);
  };
  el.show();
  await watch(300);
  expect(getComputedStyle(root).overflowY).toBe('hidden');
  el.hide();
  await watch(400);
  await still();
  expect([...widths]).toEqual([width]);
  expect(root.getAttribute('style') ?? '').toBe('');
  expect(body.getAttribute('style') ?? '').toBe('');
});

// Scroll bars take up room only in some browsers and systems. Chromium does it in every test.
const hasBar = () => root.clientWidth < innerWidth;

for (const [name, canvas] of [
  ['root', root],
  ['body', body],
] as const) {
  test(`the place of the scroll bar gets as dark as the page (color of the ${name})`, async (t) => {
    const el = (await fixture(long)).querySelector<M3eDialog>('m3e-dialog')!;
    if (!hasBar()) t.skip();
    canvas.style.backgroundColor = 'rgb(200, 100, 50)';
    el.show();
    await still(400);
    expect(colors(colorOf(canvas)).map(Math.round)).toEqual(dark('200 100 50', 0.32));
    // The page itself is below the scrim, and keeps its colour.
    expect(getComputedStyle(canvas).backgroundImage).toContain('rgb(200, 100, 50)');
    // An app can wait for everything that moves.
    await Promise.all(document.getAnimations().map(({ finished }) => finished));

    // Another theme.
    canvas.style.backgroundColor = 'rgb(20, 40, 60)';
    await frame();
    await frame();
    expect(colors(colorOf(canvas)).map(Math.round)).toEqual(dark('20 40 60', 0.32));
    expect(getComputedStyle(canvas).backgroundImage).toContain('rgb(20, 40, 60)');

    // A sheet that is dragged away takes the scrim with it.
    const scrim = el.shadowRoot!.querySelector<HTMLElement>('.scrim')!;
    scrim.style.opacity = '0.1';
    await frame();
    await frame();
    expect(colors(colorOf(canvas)).map(Math.round)).toEqual(dark('20 40 60', 0.1));
    scrim.style.opacity = '';

    el.hide();
    // It is not in the bright before the scrim has gone.
    await wait(30);
    expect(hasBar()).toBe(false);
    await still(400);
    expect(hasBar()).toBe(true);
    expect(colorOf(canvas)).toBe('rgb(20, 40, 60)');
    expect(getComputedStyle(canvas).backgroundImage).toBe('none');
    expect(canvas.getAnimations()).toEqual([]);
  });
}

test('a page with a picture behind it keeps the picture', async () => {
  const el = (await fixture(long)).querySelector<M3eDialog>('m3e-dialog')!;
  const picture = 'linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255))';
  body.style.backgroundImage = picture;
  el.show();
  await still(300);
  expect(getComputedStyle(body).backgroundImage).toBe(picture);
  await userEvent.keyboard('{Escape}');
  await still(400);
  expect(getComputedStyle(body).backgroundImage).toBe(picture);
  expect(root.style.overflow).toBe('');
});

test('two modals on top of each other darken it twice', async (t) => {
  const page = await fixture(
    html`<div>
      <div style="block-size: 3000px"></div>
      <m3e-side-sheet variant="modal" headline="Filters">
        <m3e-dialog><h2 slot="headline">Discard?</h2></m3e-dialog>
      </m3e-side-sheet>
    </div>`,
  );
  if (!hasBar()) t.skip();
  root.style.backgroundColor = 'rgb(200, 200, 200)';
  const sheet = page.querySelector('m3e-side-sheet')!;
  const dialog = page.querySelector('m3e-dialog')!;
  sheet.show();
  await still(300);
  dialog.show();
  await still(300);
  expect(colors(colorOf(root)).map(Math.round)).toEqual(dark('200 200 200', 1 - 0.68 * 0.68));
  dialog.hide();
  await still(300);
  expect(colors(colorOf(root)).map(Math.round)).toEqual(dark('200 200 200', 0.32));
  sheet.hide();
  await still(300);
  expect(colorOf(root)).toBe('rgb(200, 200, 200)');
});
