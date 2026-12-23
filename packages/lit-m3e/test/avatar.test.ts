import { html } from 'lit';
import { page } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/avatar/avatar.js';
import type { M3eAvatar } from '../src/avatar/avatar.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

const picture = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="${color}"/></svg>`,
  )}`;
const broken = 'data:image/png;base64,broken';

const surface = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
const content = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.content')!;
const image = (el: Element) => el.shadowRoot!.querySelector('img');
const text = (el: Element) => content(el).textContent!.trim();

test('has the sizes of the kit, and any other', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar name="Ada"></m3e-avatar>`);
  for (const [size, px] of [
    ['m', 40],
    ['xs', 24],
    ['s', 32],
    ['l', 96],
    ['xl', 120],
  ] as const) {
    el.size = size;
    await el.updateComplete;
    expect([el.offsetWidth, el.offsetHeight]).toEqual([px, px]);
  }
  el.size = 'm';
  await el.updateComplete;
  const letters = () => parseFloat(getComputedStyle(content(el)).fontSize);
  expect(letters()).toBeCloseTo(16, 1);
  el.style.setProperty('--m3e-avatar-size', '80px');
  expect(el.offsetWidth).toBe(80);
  expect(letters()).toBeCloseTo(32, 1);
});

test('shows initials, else a person', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar name="  ada maria lovelace "></m3e-avatar>`);
  expect(text(el)).toBe('AL');
  el.name = 'Émile';
  await el.updateComplete;
  expect(text(el)).toBe('É');
  el.name = '';
  await el.updateComplete;
  expect(content(el).querySelector('svg')).not.toBeNull();
  el.textContent = 'Z';
  await settled();
  expect(content(el).querySelector('svg')).toBeNull();
});

test('covers the initials with the image when it has loaded, and shows them again if it fails', async () => {
  const el = await fixture<M3eAvatar>(
    html`<m3e-avatar name="Ada" src=${picture('red')}></m3e-avatar>`,
  );
  await expect.poll(() => image(el)?.className).toBe('loaded');
  await expect.poll(() => getComputedStyle(content(el)).opacity).toBe('0');
  el.src = broken;
  await expect.poll(() => image(el)).toBeNull();
  await expect.poll(() => getComputedStyle(content(el)).opacity).toBe('1');
  expect(text(el)).toBe('A');
  el.src = picture('blue');
  await expect.poll(() => image(el)?.className).toBe('loaded');
});

test('is decoration, until it has a description', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar name="Ada"></m3e-avatar>`);
  await expect.element(el).toHaveAttribute('aria-hidden', 'true');
  el.alt = 'Ada Lovelace';
  await el.updateComplete;
  await expect.element(page.getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
  expect(el.hasAttribute('aria-hidden')).toBe(false);
  await expectAccessible(el);
  el.alt = '';
  await el.updateComplete;
  await expect.element(el).toHaveAttribute('aria-hidden', 'true');
});

test('shows a check mark while it is selected', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar name="Ada" selected></m3e-avatar>`);
  const check = el.shadowRoot!.querySelector('.check')!;
  expect(getComputedStyle(check).opacity).toBe('1');
  expect(getComputedStyle(content(el)).opacity).toBe('0');
  el.selected = false;
  await expect.poll(() => getComputedStyle(check).opacity).toBe('0');
  await expect.poll(() => getComputedStyle(content(el)).opacity).toBe('1');
});

test('morphs to another shape and back in the middle of it', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar name="Ada"></m3e-avatar>`);
  const clip = () => getComputedStyle(surface(el)).clipPath;
  // A plain circle is not clipped.
  expect(clip()).toBe('none');
  el.shape = '9-sided-cookie';
  await el.updateComplete;
  await frame();
  await frame();
  const early = clip();
  expect(early).not.toBe('none');
  await wait(60);
  const later = clip();
  expect(later).not.toBe(early);
  el.shape = 'circle';
  await wait(1200);
  const end = clip();
  await wait(50);
  expect(clip()).toBe(end);
});

test('has its shape from the start, without a morph', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar shape="sunny"></m3e-avatar>`);
  const { clipPath } = getComputedStyle(surface(el));
  expect(clipPath).not.toBe('none');
  await wait(100);
  expect(getComputedStyle(surface(el)).clipPath).toBe(clipPath);
});

test('can leave the page in the middle of a morph', async () => {
  const el = await fixture<M3eAvatar>(html`<m3e-avatar shape="sunny"></m3e-avatar>`);
  const parent = el.parentElement!;
  el.shape = 'square';
  await el.updateComplete;
  await frame();
  el.remove();
  await wait(50);
  parent.append(el);
  await wait(800);
  const other = await fixture<M3eAvatar>(html`<m3e-avatar shape="square"></m3e-avatar>`);
  await wait(50);
  expect(getComputedStyle(surface(el)).clipPath).toBe(getComputedStyle(surface(other)).clipPath);
});
