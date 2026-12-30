import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import { M3eButton } from '../src/button/button.js';
import { expectAccessible, fixture, settled } from './helpers.js';
import { holdAt } from './overlay-helpers.js';
import { rest } from './selection-helpers.js';

test('renders with token values', async () => {
  const el = await fixture(html`<m3e-button>Save</m3e-button>`);
  const surface = el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
  expect(surface.offsetHeight).toBe(40);
  expect(getComputedStyle(surface).paddingInlineStart).toBe('16px');
  expect(getComputedStyle(surface).fontSize).toBe('14px');
  expect(el.hasAttribute('variant')).toBe(false);
});

test('is a button for assistive technology and activates by mouse and keys', async () => {
  const click = vi.fn();
  const el = await fixture(html`<m3e-button @click=${click}>Save</m3e-button>`);
  await userEvent.click(el);
  expect(click).toHaveBeenCalledTimes(1);
  el.focus();
  expect(document.activeElement).toBe(el);
  await userEvent.keyboard('{Enter}');
  expect(click).toHaveBeenCalledTimes(2);
  await userEvent.keyboard(' ');
  expect(click).toHaveBeenCalledTimes(3);
});

test('disabled swallows clicks, soft-disabled stays focusable', async () => {
  const click = vi.fn();
  const el = await fixture(html`<m3e-button soft-disabled @click=${click}>Save</m3e-button>`);
  el.click();
  expect(click).not.toHaveBeenCalled();
  el.focus();
  expect(document.activeElement).toBe(el);
  (el as any).disabled = true;
  await (el as any).updateComplete;
  expect(el.hasAttribute('tabindex')).toBe(false);
  (el as any).disabled = false;
  await (el as any).updateComplete;
  expect(el.getAttribute('tabindex')).toBe('0');
});

test('morphs while pressed and keeps the velocity on release', async () => {
  const el = await fixture(html`<m3e-button size="l">Save</m3e-button>`);
  const surface = el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
  const radius = () => parseFloat(getComputedStyle(surface).borderTopLeftRadius);
  el.dispatchEvent(
    new PointerEvent('pointerdown', { isPrimary: true, button: 0, pointerId: 1, bubbles: true }),
  );
  await expect.poll(() => surface.getAnimations().length).toBeGreaterThan(0);
  const motions = holdAt(surface, 60);
  const mid = radius();
  expect(mid).toBeLessThan(48);
  expect(mid).toBeGreaterThan(10);
  for (const motion of motions) motion.play();
  await rest(100);
  expect(radius()).toBeCloseTo(16, 0);
  el.dispatchEvent(
    new PointerEvent('pointerup', { isPrimary: true, button: 0, pointerId: 1, bubbles: true }),
  );
  await rest(100);
  expect(
    surface.getAnimations({ subtree: true }).filter((a) => a.playState === 'running'),
  ).toHaveLength(0);
  expect(radius()).toBeGreaterThan(48);
});

test('toggles, and change can be cancelled', async () => {
  const el = (await fixture(html`<m3e-button toggle>Save</m3e-button>`)) as any;
  el.click();
  expect(el.selected).toBe(true);
  el.addEventListener('change', (e: Event) => e.preventDefault());
  el.click();
  expect(el.selected).toBe(true);
});

test('submits the form around it', async () => {
  const submit = vi.fn((e: SubmitEvent) => {
    e.preventDefault();
    return new FormData(e.target as HTMLFormElement).get('action');
  });
  const form = await fixture(
    html`<form @submit=${submit}>
      <m3e-button type="submit" name="action" value="go">Go</m3e-button>
    </form>`,
  );
  form.querySelector<HTMLElement>('m3e-button')!.click();
  await new Promise((r) => setTimeout(r, 20));
  expect(submit).toHaveReturnedWith('go');
});

test('stays on one line, unless there is no room for the label at all', async () => {
  const label = 'Download the playlist for offline access';
  const row = await fixture(html`
    <div style="display: flex; inline-size: 300px">
      <m3e-button>Cancel</m3e-button><m3e-button>${label}</m3e-button>
    </div>
  `);
  const [cancel, download] = row.querySelectorAll('m3e-button');
  const width = download!.offsetWidth;
  expect([cancel!.offsetHeight, download!.offsetHeight]).toEqual([40, 40]);
  expect(width).toBeLessThanOrEqual(300);
  row.style.inlineSize = '200px';
  await expect.poll(() => [download!.offsetWidth, download!.offsetHeight]).toEqual([200, 52]);
  // With large text it grows, instead of cutting the label off.
  row.style.inlineSize = '600px';
  const { fontSize } = document.documentElement.style;
  document.documentElement.style.fontSize = '32px';
  await expect.poll(() => cancel!.offsetHeight).toBe(52);
  document.documentElement.style.fontSize = fontSize;
});

test('is a real link with href', async () => {
  const el = await fixture(html`<m3e-button href="#there">Go</m3e-button>`);
  const a = el.shadowRoot!.querySelector('a')!;
  expect(a.getAttribute('href')).toBe('#there');
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(a);
});

test('the link inside has the names and descriptions of the element', async () => {
  const wrapper = await fixture(html`
    <div>
      <span id="name">Release notes</span><span id="more">Opens a new page</span>
      <m3e-button href="#x" aria-labelledby="name" aria-describedby="more">Read</m3e-button>
    </div>
  `);
  const el = wrapper.querySelector('m3e-button')!;
  const a = el.shadowRoot!.querySelector('a')!;
  const [name, more] = wrapper.querySelectorAll('span');
  expect(a.ariaLabelledByElements).toEqual([name]);
  expect(a.ariaDescribedByElements).toEqual([more]);
  el.removeAttribute('aria-labelledby');
  el.setAttribute('aria-label', 'All notes');
  await settled(wrapper);
  expect(a.ariaLabelledByElements?.length ?? 0).toBe(0);
  expect(a.getAttribute('aria-label')).toBe('All notes');
});

test('takes properties that were set before it was defined', async () => {
  // Registered later than its element is made, as with a script that loads late.
  const early = document.createElement('m3e-late-button') as M3eButton;
  early.href = '#x';
  early.variant = 'tonal';
  document.body.append(early);
  customElements.define('m3e-late-button', class extends M3eButton {});
  await early.updateComplete;
  expect(early.getAttribute('variant')).toBe('tonal');
  // The link inside is the only tab stop.
  expect(early.hasAttribute('tabindex')).toBe(false);
  expect(early.shadowRoot!.querySelector('a')!.tabIndex).toBe(0);
  early.remove();
});

test('is accessible in all variants', async () => {
  const el = await fixture(
    html`<div>
      <m3e-button>Save</m3e-button><m3e-button variant="tonal" toggle selected>Save</m3e-button>
      <m3e-button variant="elevated">Save</m3e-button
      ><m3e-button variant="text" disabled>Save</m3e-button>
      <m3e-button variant="outlined" href="#x">Save</m3e-button>
    </div>`,
  );
  await expectAccessible(el);
  expect(page.getByRole('button', { name: 'Save', pressed: true }).elements()).toHaveLength(1);
  expect(page.getByRole('link', { name: 'Save' }).elements()).toHaveLength(1);
});

test('the space around a small link opens it too', async () => {
  const el = await fixture(
    html`<m3e-button size="xs" href="#target" style="margin: 20px">Go</m3e-button>`,
  );
  const click = vi.fn();
  el.addEventListener('click', click);
  const { left, width, top } = el.getBoundingClientRect();
  expect(document.elementFromPoint(left + width / 2, top - 5)).toBe(el);
  await userEvent.click(el, { position: { x: width / 2, y: -5 }, force: true });
  expect(location.hash).toBe('#target');
  expect(click).toHaveBeenCalledTimes(1);
  location.hash = '';
});
