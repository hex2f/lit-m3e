import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import '../src/button/button.js';
import { expectAccessible, fixture } from './helpers.js';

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
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  el.dispatchEvent(
    new PointerEvent('pointerdown', { isPrimary: true, button: 0, pointerId: 1, bubbles: true }),
  );
  await wait(60);
  const mid = radius();
  expect(mid).toBeLessThan(48);
  expect(mid).toBeGreaterThan(10);
  await wait(600);
  expect(radius()).toBeCloseTo(16, 0);
  el.dispatchEvent(
    new PointerEvent('pointerup', { isPrimary: true, button: 0, pointerId: 1, bubbles: true }),
  );
  await wait(700);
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

test('is a real link with href', async () => {
  const el = await fixture(html`<m3e-button href="#there">Go</m3e-button>`);
  const a = el.shadowRoot!.querySelector('a')!;
  expect(a.getAttribute('href')).toBe('#there');
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(a);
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
  const el = await fixture(html`<m3e-button size="xs" href="#target" style="margin: 20px">Go</m3e-button>`);
  const click = vi.fn();
  el.addEventListener('click', click);
  const { left, width, top } = el.getBoundingClientRect();
  expect(document.elementFromPoint(left + width / 2, top - 5)).toBe(el);
  await userEvent.click(el, { position: { x: width / 2, y: -5 }, force: true });
  expect(location.hash).toBe('#target');
  expect(click).toHaveBeenCalledTimes(1);
  location.hash = '';
});
