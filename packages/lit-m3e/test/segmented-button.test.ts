import { html } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { expect, test, vi } from 'vitest';
import '../src/segmented-button/segmented-button.js';
import type { M3eSegment, M3eSegmentedButton } from '../src/segmented-button/segmented-button.js';
import { expectAccessible, fixture, record, settled, wait } from './helpers.js';

const surface = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
const boxOf = (el: Element) => surface(el).getBoundingClientRect();
const segments = (el: Element) => [...el.querySelectorAll<M3eSegment>('m3e-segment')];
const values = (el: M3eSegmentedButton) =>
  el.selectedItems.map((item) => (item as M3eSegment).value);

const view = (selection: 'single' | 'multiple' = 'single', required = false) => html`
  <m3e-segmented-button selection=${selection} ?required=${required} aria-label="View">
    <m3e-segment value="day" selected><span>Day</span></m3e-segment>
    <m3e-segment value="week"><span>Week</span></m3e-segment>
    <m3e-segment value="month"><span>Whole month</span></m3e-segment>
  </m3e-segmented-button>
`;

test('segments have the same width, with outlines on top of each other', async () => {
  const el = await fixture<M3eSegmentedButton>(view());
  const boxes = segments(el).map(boxOf);
  for (const box of boxes) {
    expect(box.height).toBe(40);
    expect(box.width).toBeCloseTo(boxes[0]!.width, 1);
  }
  expect(boxes[1]!.left).toBeCloseTo(boxes[0]!.right - 1, 1);
  expect(boxes[2]!.right).toBeCloseTo(el.getBoundingClientRect().right, 1);
  expect(boxes[0]!.left).toBeCloseTo(el.getBoundingClientRect().left, 1);
  const { borderTopLeftRadius, borderTopRightRadius } = getComputedStyle(surface(segments(el)[0]!));
  expect([borderTopLeftRadius, borderTopRightRadius]).toEqual(['9999px', '0px']);
  expect(getComputedStyle(surface(segments(el)[2]!)).borderBottomRightRadius).toBe('9999px');
  for (const [density, height] of [
    [-1, 36],
    [-2, 32],
    [-3, 28],
  ] as const) {
    el.density = density;
    await settled(el);
    expect(boxOf(segments(el)[1]!).height).toBe(height);
  }
});

test('the check mark makes room for itself without changing the width', async () => {
  const el = await fixture<M3eSegmentedButton>(view());
  const month = segments(el)[2]!;
  const label = month.querySelector('span')!;
  const center = () => {
    const [a, b] = [label.getBoundingClientRect(), boxOf(month)];
    return (a.left + a.right - b.left - b.right) / 2;
  };
  const { width } = boxOf(month);
  expect(center()).toBeCloseTo(0, 0);
  await userEvent.click(month);
  const places = await record(center, 500);
  for (let i = 1; i < places.length; i++)
    expect(Math.abs(places[i]! - places[i - 1]!)).toBeLessThan(10);
  // Half of the check mark and the gap.
  expect(center()).toBeCloseTo(13, 0);
  expect(boxOf(month).width).toBeCloseTo(width, 1);
});

test('is high enough for large text, also with density', async () => {
  const el = await fixture(html`
    <m3e-segmented-button density="-3" aria-label="View">
      <m3e-segment>Day</m3e-segment><m3e-segment>Week</m3e-segment>
    </m3e-segmented-button>
  `);
  const [day] = segments(el);
  expect(day!.offsetHeight).toBe(28);
  const { style } = document.documentElement;
  style.fontSize = '32px';
  expect(day!.offsetHeight).toBeGreaterThanOrEqual(40);
  style.fontSize = '';
});

test('selects one, by click and by keyboard', async () => {
  const el = await fixture<M3eSegmentedButton>(view());
  const log: string[] = [];
  el.addEventListener('input', () => log.push('input'));
  el.addEventListener('change', () => log.push(`change ${values(el)}`));
  const [day, week, month] = segments(el);
  await userEvent.click(week!);
  expect(values(el)).toEqual(['week']);
  expect(log).toEqual(['input', 'change week']);
  day!.focus();
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  expect(document.activeElement).toBe(month);
  expect(values(el)).toEqual(['week']);
  await userEvent.keyboard(' ');
  expect(values(el)).toEqual(['month']);
  await userEvent.keyboard('{ArrowRight}{Enter}');
  expect(document.activeElement).toBe(day);
  expect(values(el)).toEqual(['day']);
  // Can be cleared, unless a choice is required.
  await userEvent.keyboard('{Enter}');
  expect(values(el)).toEqual([]);
  el.required = true;
  await settled(el);
  await userEvent.keyboard('{Enter}{Enter}');
  expect(values(el)).toEqual(['day']);
});

test('selects several', async () => {
  const el = await fixture<M3eSegmentedButton>(view('multiple'));
  await userEvent.click(segments(el)[2]!);
  expect(values(el)).toEqual(['day', 'month']);
  await userEvent.click(segments(el)[0]!);
  expect(values(el)).toEqual(['month']);
  el.addEventListener('change', (event) => event.preventDefault());
  await userEvent.click(segments(el)[1]!);
  expect(values(el)).toEqual(['month']);
});

test('has the roles of radio buttons or checkboxes', async () => {
  const el = await fixture<M3eSegmentedButton>(view('single', true));
  await expectAccessible(el);
  expect(page.getByRole('radiogroup', { name: 'View' }).elements()).toHaveLength(1);
  expect(page.getByRole('radio', { name: 'Day', checked: true }).elements()).toHaveLength(1);
  expect(page.getByRole('radio', { checked: false }).elements()).toHaveLength(2);
  expect(el.getAttribute('aria-required')).toBe('true');
  el.selection = 'multiple';
  await settled(el);
  await expectAccessible(el);
  expect(page.getByRole('group', { name: 'View' }).elements()).toHaveLength(1);
  expect(page.getByRole('checkbox', { name: 'Day', checked: true }).elements()).toHaveLength(1);
});

test('mirrors in a right-to-left page', async () => {
  const wrapper = await fixture(html`<div dir="rtl">${view()}</div>`);
  const [day, , month] = segments(wrapper);
  expect(boxOf(day!).right).toBeGreaterThan(boxOf(month!).right);
  expect(getComputedStyle(surface(day!)).borderTopRightRadius).toBe('9999px');
  const label = month!.querySelector('span')!.getBoundingClientRect();
  const box = boxOf(month!);
  expect((label.left + label.right - box.left - box.right) / 2).toBeCloseTo(0, 0);
  day!.focus();
  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
  expect(document.activeElement).toBe(month);
});

test('follows segments that come and go', async () => {
  const el = await fixture<M3eSegmentedButton>(view());
  const click = vi.fn();
  el.addEventListener('change', click);
  segments(el)[2]!.remove();
  const year = document.createElement('m3e-segment');
  year.textContent = 'Year';
  year.value = 'year';
  year.disabled = true;
  el.append(year);
  await settled(el);
  await wait(50);
  await settled(el);
  expect(getComputedStyle(surface(segments(el)[1]!)).borderTopRightRadius).toBe('0px');
  expect(getComputedStyle(surface(year)).borderTopRightRadius).toBe('9999px');
  expect(year.getAttribute('role')).toBe('radio');
  await userEvent.click(year, { force: true });
  expect(click).not.toHaveBeenCalled();
  year.disabled = false;
  year.selected = true;
  await settled(el);
  await wait(50);
  expect(values(el)).toEqual(['year']);
});
