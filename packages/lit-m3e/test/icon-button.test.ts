import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import '../src/icon-button/icon-button.js';
import type { M3eIconButton } from '../src/icon-button/icon-button.js';
import { expectAccessible, fixture, frame, record, settled, wait } from './helpers.js';
import { rest, watch } from './selection-helpers.js';

const surface = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
const radius = (el: Element) => parseFloat(getComputedStyle(surface(el)).borderTopLeftRadius);
const icon = html`<svg viewBox="0 0 24 24"></svg>`;

test('has the measurements of each size and width', async () => {
  const el = await fixture<M3eIconButton>(
    html`<m3e-icon-button aria-label="Search">${icon}</m3e-icon-button>`,
  );
  for (const [size, height, iconSize, narrow, wide, square, pressed] of [
    ['xs', 32, 20, 28, 40, 12, 8],
    ['s', 40, 24, 32, 52, 12, 8],
    ['m', 56, 24, 48, 72, 16, 12],
    ['l', 96, 32, 64, 128, 28, 16],
    ['xl', 136, 40, 104, 184, 28, 16],
  ] as const) {
    el.size = size;
    for (const [width, px] of [
      ['narrow', narrow],
      ['default', height],
      ['wide', wide],
    ] as const) {
      el.width = width;
      await settled(el);
      const box = surface(el).getBoundingClientRect();
      expect([box.width, box.height]).toEqual([px, height]);
      expect(el.querySelector('svg')!.getBoundingClientRect().width).toBeCloseTo(iconSize, 1);
    }
    // On an element of its own, because the surface is still in motion.
    const probe = el.shadowRoot!.appendChild(document.createElement('i'));
    const resolved = (name: string) => {
      probe.style.borderRadius = `var(${name})`;
      return parseFloat(getComputedStyle(probe).borderTopLeftRadius);
    };
    expect(resolved('--_square')).toBe(square);
    expect(resolved('--_selected-round')).toBe(square);
    expect(resolved('--_pressed')).toBe(pressed);
    probe.remove();
  }
});

test('small ones have a target of 48px', async () => {
  const click = vi.fn();
  const el = await fixture<M3eIconButton>(html`
    <m3e-icon-button size="xs" style="margin: 20px" aria-label="Search" @click=${click}>
      ${icon}
    </m3e-icon-button>
  `);
  const box = el.getBoundingClientRect();
  expect(document.elementFromPoint(box.left - 6, box.top + 16)).toBe(el);
  expect(document.elementFromPoint(box.left + 16, box.bottom + 6)).toBe(el);
});

test('toggles between shapes and icons, and change can be cancelled', async () => {
  const el = await fixture<M3eIconButton>(html`
    <m3e-icon-button toggle aria-label="Mute">
      <svg id="off" viewBox="0 0 24 24"></svg>
      <svg id="on" slot="selected-icon" viewBox="0 0 24 24"></svg>
    </m3e-icon-button>
  `);
  const shown = () => [...el.querySelectorAll('svg')].filter((svg) => svg.checkVisibility());
  expect(el.getAttribute('aria-pressed')).toBe('false');
  expect(shown().map(({ id }) => id)).toEqual(['off']);
  await userEvent.click(el);
  await rest(100);
  expect(el.selected).toBe(true);
  expect(el.getAttribute('aria-pressed')).toBe('true');
  expect(shown().map(({ id }) => id)).toEqual(['on']);
  expect(radius(el)).toBe(12);
  el.addEventListener('change', (event) => event.preventDefault(), { once: true });
  await userEvent.click(el);
  expect(el.selected).toBe(true);
  await userEvent.keyboard(' ');
  expect(el.selected).toBe(false);
});

test('the corners follow quick presses without a jump', async () => {
  const el = await fixture<M3eIconButton>(
    html`<m3e-icon-button toggle size="l" aria-label="Next">${icon}</m3e-icon-button>`,
  );
  el.focus();
  const corner = watch(() => Math.min(radius(el), 48));
  const reading = record(corner.read, 700);
  for (let i = 0; i < 5; i++) {
    await userEvent.keyboard('{ >}');
    await wait(30);
    await userEvent.keyboard('{/ }');
    await wait(30);
  }
  await reading;
  expect(corner.jump()).toBeLessThan(24);
  await rest(100);
  expect(el.selected).toBe(true);
  expect(radius(el)).toBe(28);
  expect(
    surface(el)
      .getAnimations()
      .filter((a) => a.playState === 'running'),
  ).toHaveLength(0);
});

test('is accessible in all variants, as a button and as a link', async () => {
  const wrapper = await fixture(html`
    <div>
      ${(['filled', 'tonal', 'outlined', 'standard'] as const).map(
        (variant) => html`
          <m3e-icon-button variant=${variant} aria-label="Search">${icon}</m3e-icon-button>
          <m3e-icon-button toggle selected variant=${variant} aria-label="Like">
            ${icon}
          </m3e-icon-button>
        `,
      )}
      <m3e-icon-button href="#help" aria-label="Help">${icon}</m3e-icon-button>
    </div>
  `);
  await expectAccessible(wrapper);
  expect(page.getByRole('button', { name: 'Search' }).elements()).toHaveLength(4);
  expect(page.getByRole('button', { name: 'Like', pressed: true }).elements()).toHaveLength(4);
  expect(page.getByRole('link', { name: 'Help' }).elements()).toHaveLength(1);
});

test('disabled ones do nothing, soft-disabled ones keep the focus', async () => {
  const click = vi.fn();
  const wrapper = await fixture(html`
    <div @click=${click}>
      <m3e-icon-button disabled toggle aria-label="Like">${icon}</m3e-icon-button>
      <m3e-icon-button soft-disabled toggle aria-label="Save">${icon}</m3e-icon-button>
    </div>
  `);
  const [off, soft] = [...wrapper.querySelectorAll('m3e-icon-button')];
  off!.focus();
  expect(document.activeElement).not.toBe(off);
  soft!.focus();
  expect(document.activeElement).toBe(soft);
  await userEvent.keyboard('{Enter}');
  off!.click();
  await frame();
  expect(click).not.toHaveBeenCalled();
  expect(soft!.selected).toBe(false);
});

test('can be removed while it morphs', async () => {
  const el = await fixture<M3eIconButton>(
    html`<m3e-icon-button toggle aria-label="Like">${icon}</m3e-icon-button>`,
  );
  const parent = el.parentElement!;
  el.selected = true;
  await el.updateComplete;
  await wait(40);
  el.remove();
  await wait(20);
  parent.append(el);
  await settled(parent);
  await rest(100);
  expect(radius(el)).toBe(12);
});
