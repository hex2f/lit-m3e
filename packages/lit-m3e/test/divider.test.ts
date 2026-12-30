import { html } from 'lit';
import { page } from 'vitest/browser';
import { expect, test } from 'vitest';
import '../src/divider/divider.js';
import type { M3eDivider } from '../src/divider/divider.js';
import { expectAccessible, fixture, settled } from './helpers.js';

/** The line in the box of the divider: distance from the start, distance to the end, and its size. */
const line = (el: Element) => {
  const box = el.getBoundingClientRect();
  const inner = el.shadowRoot!.querySelector('.line')!.getBoundingClientRect();
  return {
    left: inner.left - box.left,
    right: box.right - inner.right,
    top: inner.top - box.top,
    bottom: box.bottom - inner.bottom,
    width: inner.width,
    height: inner.height,
  };
};

test('is a line of 1px over the whole width', async () => {
  const el = await fixture(html`<m3e-divider></m3e-divider>`);
  expect(line(el)).toMatchObject({ left: 0, right: 0, height: 1 });
  expect(el.offsetHeight).toBe(1);
});

test('is indented at the start or on both sides, also from right to left', async () => {
  const el = await fixture<M3eDivider>(html`<m3e-divider inset></m3e-divider>`);
  expect(el.inset).toBe('start');
  expect(line(el)).toMatchObject({ left: 16, right: 0 });
  el.dir = 'rtl';
  expect(line(el)).toMatchObject({ left: 0, right: 16 });
  el.inset = 'middle';
  await el.updateComplete;
  expect(el.getAttribute('inset')).toBe('middle');
  expect(line(el)).toMatchObject({ left: 16, right: 16 });
  el.inset = 'none';
  await el.updateComplete;
  expect(el.hasAttribute('inset')).toBe(false);
});

test('is as high as its row when it is vertical', async () => {
  const row = await fixture(
    html`<div style="display:flex;height:80px">
      <m3e-divider vertical></m3e-divider>
      <m3e-divider vertical inset></m3e-divider>
      <m3e-divider vertical inset="middle"></m3e-divider>
    </div>`,
  );
  const [full, start, middle] = [...row.children].map(line);
  expect(full).toMatchObject({ top: 0, bottom: 0, width: 1 });
  expect(start).toMatchObject({ top: 16, bottom: 0, width: 1 });
  expect(middle).toMatchObject({ top: 16, bottom: 16, width: 1 });
});

test('is skipped by screen readers, unless it has a subhead', async () => {
  const el = await fixture(html`<m3e-divider></m3e-divider>`);
  await expect.element(el).toHaveAttribute('aria-hidden', 'true');
  const heading = document.createElement('h3');
  heading.textContent = 'Recent searches';
  el.append(heading);
  await settled();
  await expect.element(page.getByRole('heading', { name: 'Recent searches' })).toBeVisible();
  expect(el.hasAttribute('aria-hidden')).toBe(false);
  await expectAccessible(el);
  heading.remove();
  await settled();
  await expect.element(el).toHaveAttribute('aria-hidden', 'true');
});

test('keeps a role from the page', async () => {
  const el = await fixture(html`<m3e-divider role="separator"></m3e-divider>`);
  expect(el.hasAttribute('aria-hidden')).toBe(false);
  await expect.element(page.getByRole('separator')).toBeInTheDocument();
});
