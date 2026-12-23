import { html } from 'lit';
import { page } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/badge/badge.js';
import type { M3eBadge } from '../src/badge/badge.js';
import '../src/icon/icon.js';
import '../src/icon-button/icon-button.js';
import { expectAccessible, fixture, settled, wait } from './helpers.js';
import { recordSmooth, still } from './overlay-helpers.js';

const part = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.badge')!;
const place = (el: Element) => {
  const icon = el.getBoundingClientRect();
  const badge = part(el).getBoundingClientRect();
  return [badge.left - icon.left, badge.top - icon.top, badge.width, badge.height].map(
    (n) => Math.round(n * 10) / 10,
  );
};
const icon = html`<svg viewBox="0 0 24 24" width="24" height="24" style="display:block"></svg>`;

test('sits on the corner of the icon', async () => {
  const el = await fixture(html`<m3e-badge>${icon}</m3e-badge>`);
  expect(place(el)).toEqual([18, 0, 6, 6]);
  const large = await fixture(html`<m3e-badge value="1">${icon}</m3e-badge>`);
  expect(place(large)).toEqual([12, -2, 16, 16]);
  const long = await fixture(html`<m3e-badge value="1000">${icon}</m3e-badge>`);
  expect(part(long).innerText).toBe('999+');
  expect(place(long).slice(0, 2)).toEqual([12, -2]);
  expect(place(long)[2]).toBeGreaterThan(28);
});

test('changes side in a right-to-left layout', async () => {
  const el = await fixture(html`<m3e-badge dir="rtl" value="1">${icon}</m3e-badge>`);
  expect(place(el)).toEqual([-4, -2, 16, 16]);
});

test('lies over the element around it when attached', async () => {
  const box = await fixture(
    html`<span style="position:relative;display:inline-block;width:24px;height:24px"
      ><m3e-badge attached value="7"></m3e-badge
    ></span>`,
  );
  expect(place(box.firstElementChild!)).toEqual([12, -2, 16, 16]);
});

test('cuts numbers at the maximum, but not words', async () => {
  const el = await fixture<M3eBadge>(html`<m3e-badge value="100" max="99"></m3e-badge>`);
  expect(part(el).innerText).toBe('99+');
  el.value = 99;
  await el.updateComplete;
  expect(part(el).querySelector('.label')!.textContent).toBe('99');
  el.value = 'New';
  await el.updateComplete;
  expect(part(el).querySelector('.label')!.textContent).toBe('New');
});

test('is part of the name of its control', async () => {
  const el = await fixture(
    html`<div>
      <button>Mail <m3e-badge value="3"></m3e-badge></button>
      <button>Chat <m3e-badge></m3e-badge></button>
      <button>Calls <m3e-badge value="2" label="2 missed calls"></m3e-badge></button>
      <button>Files <m3e-badge invisible></m3e-badge></button>
    </div>`,
  );
  await expectAccessible(el);
  for (const name of ['Mail 3', 'Chat New notification', 'Calls 2 missed calls', 'Files']) {
    expect(page.getByRole('button', { name, exact: true }).elements(), name).toHaveLength(1);
  }
});

test('grows smoothly, also if the value changes again and again', async () => {
  const el = await fixture<M3eBadge>(html`<m3e-badge>${icon}</m3e-badge>`);
  const change = (async () => {
    for (const value of ['1', '12', '', '123', '5', '1000']) {
      el.value = value;
      await wait(40);
    }
  })();
  await recordSmooth(() => part(el).offsetWidth, 900, 24);
  await change;
  await still();
  expect(part(el).getAnimations({ subtree: true })).toHaveLength(0);
  expect(part(el).querySelector('.ghost')).toBeNull();
  expect(place(el).slice(0, 2)).toEqual([12, -2]);
});

test('hides without its icon', async () => {
  const el = await fixture<M3eBadge>(html`<m3e-badge value="1">${icon}</m3e-badge>`);
  el.invisible = true;
  await still(500);
  expect(getComputedStyle(part(el)).visibility).toBe('hidden');
  expect(el.offsetWidth).toBe(24);
  el.invisible = false;
  await still(500);
  expect(place(el)).toEqual([12, -2, 16, 16]);
});

test('a dot comes as a ring that closes, and goes the same way back', async () => {
  const el = await fixture<M3eBadge>(html`<m3e-badge>${icon}</m3e-badge>`);
  const size = () => part(el).getBoundingClientRect().width;
  el.invisible = true;
  await expect.poll(size, { interval: 10 }).toBeGreaterThan(8);
  await still(500);
  expect(getComputedStyle(part(el)).visibility).toBe('hidden');
  el.invisible = false;
  await el.updateComplete;
  expect(size()).toBeGreaterThan(8);
  await still(500);
  expect(place(el)).toEqual([18, 0, 6, 6]);
});

test('goes over the edge of an icon button, and describes it', async () => {
  const el = await fixture(
    html`<m3e-icon-button aria-label="Inbox">
      <m3e-badge value="1204" label="1204 unread messages">${icon}</m3e-badge>
    </m3e-icon-button>`,
  );
  const badge = el.querySelector<M3eBadge>('m3e-badge')!;
  const surface = el.shadowRoot!.querySelector('.surface')!;
  expect(place(badge).slice(0, 2)).toEqual([12, -2]);
  expect(part(badge).getBoundingClientRect().right).toBeGreaterThan(
    surface.getBoundingClientRect().right,
  );
  expect(getComputedStyle(surface).overflow).toBe('visible');
  // The ripple stays inside of the container without the help of a clip.
  expect(getComputedStyle(surface, '::after').width).toBe('40px');
  await expectAccessible(el);
  expect(page.getByRole('button', { name: 'Inbox', exact: true }).elements()).toHaveLength(1);
  expect(el.getAttribute('aria-describedby')).toBe(badge.id);

  badge.invisible = true;
  await badge.updateComplete;
  expect(el.hasAttribute('aria-describedby')).toBe(false);
  badge.invisible = false;
  await badge.updateComplete;
  expect(el.getAttribute('aria-describedby')).toBe(badge.id);
  badge.remove();
  expect(el.hasAttribute('aria-describedby')).toBe(false);
  await settled();
  expect(getComputedStyle(surface).overflow).toBe('clip');
});
