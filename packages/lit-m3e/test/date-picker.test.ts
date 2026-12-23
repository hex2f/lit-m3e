import { html, type TemplateResult } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import '../src/button/button.js';
import type { M3eCalendar } from '../src/date-picker/calendar.js';
import { M3eDatePicker } from '../src/date-picker/date-picker.js';
import {
  addMonths,
  formatHint,
  formatNumeric,
  parseIso,
  parseTyped,
  parseTypedRange,
  today,
  toIso,
  weekStartOf,
} from '../src/date-picker/dates.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { atRest, box, once, part, topSpeed, until } from './picker-helpers.js';

// The pointers of these tests are not real, so nothing can capture them.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
  return () => vi.restoreAllMocks();
});
afterEach(() => page.viewport(1000, 800));

/**
 * Dates of the months before and after are as pale as the design kit has them, which is less than
 * the contrast for texts. Their months have them once more.
 */
async function expectAccessibleDates(root: Element, calendar: Element) {
  const outside = calendar.shadowRoot!.querySelectorAll<HTMLElement>('.outside .date');
  for (const day of outside) day.style.visibility = 'hidden';
  await expectAccessible(root);
  for (const day of outside) day.style.visibility = '';
}

describe('dates', () => {
  test('are days without a time zone', () => {
    for (const text of ['0001-01-01', '0099-12-31', '1970-01-01', '2024-02-29', '2026-03-29']) {
      expect(toIso(parseIso(text)!)).toBe(text);
    }
    for (const text of ['', '2026', '2026-2-3', '2026-02-29', '2026-13-01', '2026-00-10', 'x']) {
      expect(parseIso(text), text).toBe(null);
    }
    const last = parseIso('2024-01-31')!;
    expect(toIso(addMonths(last, 1))).toBe('2024-02-29');
    expect(toIso(addMonths(last, -11))).toBe('2023-02-28');
    expect(toIso(addMonths(last, 12))).toBe('2025-01-31');
  });

  test('have the format of the language', () => {
    const day = parseIso('2026-08-07')!;
    const formats = {
      'en-US': ['08/07/2026', 'MM/DD/YYYY'],
      'en-GB': ['07/08/2026', 'DD/MM/YYYY'],
      de: ['07.08.2026', 'TT.MM.JJJJ'],
      sv: ['2026-08-07', 'ÅÅÅÅ-MM-DD'],
      fr: ['07/08/2026', 'JJ/MM/AAAA'],
      ja: ['2026/08/07', 'YYYY/MM/DD'],
    };
    for (const [language, [text, hint]] of Object.entries(formats)) {
      expect(formatNumeric(language, day), language).toBe(text);
      expect(formatHint(language), language).toBe(hint);
    }
    const more =
      'ar-EG fa hu ko lt bg cs da fi hr he hi it nl pl pt-BR ru th tr uk vi zh-Hans zh-Hant';
    for (const language of [...Object.keys(formats), ...more.split(' ')]) {
      expect(parseTyped(language, formatNumeric(language, day)), language).toBe(day);
    }
  });

  test('can be typed in many ways', () => {
    const read = (text: string, language = 'en-US') => {
      const day = parseTyped(language, text);
      return day === null ? null : toIso(day);
    };
    for (const text of ['8/7/2026', '08072026', '080726', '8 7 26', '2026-08-07', 'Aug 7, 2026']) {
      expect(read(text), text).toBe('2026-08-07');
    }
    expect(read('7. August 2026', 'de')).toBe('2026-08-07');
    expect(read('7.8.26', 'de')).toBe('2026-08-07');
    expect(read('7 août 2026', 'fr')).toBe('2026-08-07');
    expect(read('٧/٨/٢٠٢٦', 'ar-EG')).toBe('2026-08-07');
    expect(read('２０２６/８/７', 'ja-JP')).toBe('2026-08-07');
    expect(read('8/7/85')).toBe('1985-08-07');
    for (const text of ['2/30/2026', '13/13/2026', '8/7', 'tomorrow', '8/7/2026 8/8/2026']) {
      expect(read(text), text).toBe(null);
    }
    const range = parseTypedRange('en-US', '8/7/2026 - 8/9/2026')!;
    expect([range.start, range.end].map((day) => toIso(day!))).toEqual([
      '2026-08-07',
      '2026-08-09',
    ]);
    expect(parseTypedRange('en-US', '8/7/2026')).toBe(null);
  });

  test('have years with four digits', () => {
    for (const language of ['en-US', 'de', 'sv', 'ja', 'ar-EG', 'fa']) {
      for (const text of ['0001-01-01', '0099-04-03', '0999-12-31', '9999-12-31']) {
        const day = parseIso(text)!;
        expect(parseTyped(language, formatNumeric(language, day)), language).toBe(day);
      }
    }
    // Someone forgot a digit. The year 202 is hardly what they mean.
    expect(parseTyped('en-US', '8/17/202')).toBe(null);
    expect(parseTyped('sv', '202-08-17')).toBe(null);
  });

  test('know when the week starts', () => {
    expect(weekStartOf('en-US')).toBe(0);
    expect(weekStartOf('de')).toBe(1);
    expect(weekStartOf('ar-EG')).toBe(6);
    expect(weekStartOf('not a language')).toBeTypeOf('number');
  });
});

/** The date with the focus, as ISO text. */
const focusedDate = (calendar: Element) => {
  const { day } = (calendar.shadowRoot!.activeElement as HTMLElement).dataset;
  return toIso(Number(day));
};
/** A date of the current month. */
const date = (calendar: Element, text: string) => {
  const cell = `[data-day="${parseIso(text)}"]:not(.outside)`;
  return part(calendar, `.month ${cell}, .page:not(.ghost) ${cell}`);
};
const arrow = (calendar: Element, label: string) =>
  part(calendar, `.stage > .nav [aria-label="${label}"]`);
const pageOf = (calendar: Element) => part(calendar, '.page:not(.ghost)');
const shift = (el: Element) => parseFloat(getComputedStyle(el).translate) || 0;

async function setupCalendar(template: TemplateResult) {
  const root = await fixture(html`<div>${template}</div>`);
  const calendar = root.querySelector('m3e-calendar')!;
  const events: string[] = [];
  for (const type of ['input', 'change', 'monthchange'])
    calendar.addEventListener(type, () =>
      events.push(`${type}:${type === 'monthchange' ? calendar.month : calendar.value}`),
    );
  return { root, calendar, events };
}

describe('calendar', () => {
  test('is a grid with full names', async () => {
    const { root, calendar } = await setupCalendar(html`
      <m3e-calendar value="2026-08-17"></m3e-calendar>
    `);
    await expectAccessible(root);
    await expect.element(page.getByRole('grid', { name: 'August 2026' })).toBeVisible();
    await expect.element(page.getByRole('columnheader', { name: 'Wednesday' })).toBeVisible();
    const day = page.getByRole('gridcell', { name: 'Monday, August 17, 2026' });
    await expect.element(day).toHaveAttribute('aria-selected', 'true');
    expect(calendar.shadowRoot!.querySelectorAll('[tabindex="0"][data-day]')).toHaveLength(1);
    calendar.layout = 'docked';
    await settled();
    await expectAccessibleDates(root, calendar);
    calendar.layout = 'scroll';
    calendar.range = true;
    calendar.style.height = '500px';
    calendar.value = '2026-08-17/2026-08-20';
    await atRest(calendar);
    await expectAccessible(root);
  });

  test('marks today', async () => {
    const { calendar } = await setupCalendar(html`<m3e-calendar></m3e-calendar>`);
    const now = new Date();
    const cell = part(calendar, '[aria-current="date"]');
    expect(cell.textContent).toBe(String(now.getDate()));
    expect(cell.tabIndex).toBe(0);
    expect(calendar.month).toBe(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    );
  });

  test('moves with the keyboard', async () => {
    const { calendar, events } = await setupCalendar(html`
      <m3e-calendar value="2026-08-17"></m3e-calendar>
    `);
    calendar.focus();
    const steps = [
      ['{ArrowRight}', '2026-08-18'],
      ['{ArrowDown}', '2026-08-25'],
      ['{ArrowLeft}', '2026-08-24'],
      ['{ArrowUp}', '2026-08-17'],
      ['{End}', '2026-08-31'],
      ['{PageDown}', '2026-09-30'],
      ['{PageUp}', '2026-08-30'],
      ['{Shift>}{PageDown}{/Shift}', '2027-08-30'],
      ['{Shift>}{PageUp}{/Shift}', '2026-08-30'],
      ['{Home}', '2026-08-01'],
      ['{ArrowLeft}', '2026-07-31'],
    ];
    for (const [keys, expected] of steps) {
      await userEvent.keyboard(keys!);
      await settled();
      expect(focusedDate(calendar), keys).toBe(expected);
    }
    expect(events.filter((event) => !event.startsWith('month'))).toEqual([]);
    expect(events.at(-1)).toBe('monthchange:2026-07');
    await userEvent.keyboard('{Enter}');
    expect(events.slice(-2)).toEqual(['input:2026-07-31', 'change:2026-07-31']);
  });

  test('goes the other way in RTL', async () => {
    const { calendar } = await setupCalendar(html`
      <div dir="rtl" lang="ar-EG"><m3e-calendar value="2026-08-17"></m3e-calendar></div>
    `);
    calendar.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await settled();
    expect(focusedDate(calendar)).toBe('2026-08-18');
    const cell = date(calendar, '2026-08-18');
    expect(cell.textContent).toBe('١٨');
    expect(box(cell).left).toBeLessThan(box(date(calendar, '2026-08-17')).left);
    arrow(calendar, 'Next month').click();
    await settled();
    expect(shift(pageOf(calendar)), 'the next month comes from the left').toBeLessThan(-8);
  });

  test('mirrors the arrows in RTL', async () => {
    const { root, calendar } = await setupCalendar(html`
      <div dir="rtl"><m3e-calendar layout="docked" value="2026-08-17"></m3e-calendar></div>
    `);
    const scales = () =>
      [...calendar.shadowRoot!.querySelectorAll('.arrow .icon')].map(
        (icon) => getComputedStyle(icon).scale,
      );
    expect(scales()).toEqual(Array(4).fill('-1 1'));
    root.querySelector('div')!.dir = 'ltr';
    expect(scales()).toEqual(Array(4).fill('none'));
  });

  test('keeps to the limits', async () => {
    const { root, calendar, events } = await setupCalendar(html`
      <m3e-calendar
        value="2026-08-17"
        min="2026-08-10"
        max="2026-09-05"
        .isDateDisabled=${(day: string) => day === '2026-08-18'}
      ></m3e-calendar>
    `);
    date(calendar, '2026-08-18').click();
    date(calendar, '2026-08-09').click();
    expect(events).toEqual([]);
    calendar.focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await settled();
    expect(focusedDate(calendar)).toBe('2026-08-10');
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await settled();
    expect(focusedDate(calendar)).toBe('2026-09-05');
    await atRest(calendar);
    const next = page.getByRole('button', { name: 'Next month' });
    await expect.element(next).toHaveAttribute('aria-disabled', 'true');
    await expectAccessible(root);
  });

  test('ends with the year 9999', async () => {
    const { calendar, events } = await setupCalendar(html`
      <m3e-calendar layout="docked" value="9999-12-31"></m3e-calendar>
    `);
    const next = part(calendar, '.outside:last-child');
    expect(next.ariaDisabled).toBe('true');
    next.click();
    calendar.focus();
    await userEvent.keyboard('{ArrowRight}{PageDown}');
    await settled();
    expect(focusedDate(calendar)).toBe('9999-12-31');
    expect(events).toEqual([]);
  });

  test('takes nothing as no value', async () => {
    const { calendar } = await setupCalendar(html`
      <m3e-calendar
        value="2026-08-17"
        month="2026-08"
        min="2026-08-10"
        max="2026-08-20"
      ></m3e-calendar>
    `);
    for (const name of ['value', 'month', 'min', 'max']) calendar.removeAttribute(name);
    await settled();
    expect([calendar.value, calendar.min, calendar.max]).toEqual(['', '', '']);
    // What frameworks set, if a variable has no value yet.
    Object.assign(calendar, { value: undefined, month: null, min: undefined, max: null });
    await settled();
    expect(calendar.shadowRoot!.querySelector('[aria-selected="true"]')).toBe(null);
    expect(calendar.validity.valid).toBe(true);
  });

  // A server writes English and its own date. Lit cannot take over markup that differs from the
  // first update, which would leave a mixture behind.
  test('starts from the markup of a server, and corrects it', async () => {
    const root = await fixture(html`<div lang="de"></div>`);
    const calendar = document.createElement('m3e-calendar');
    const served = calendar.attachShadow({ mode: 'open' });
    served.innerHTML = `<span class="announcement" data-today="${parseIso('2024-10-05')!}"></span>`;
    const names: string[] = [];
    const updated = calendar.updateComplete.then(() => names.push(calendar.month, letters()));
    const letters = () =>
      [...served.querySelectorAll('.weekday')].map((day) => day.textContent.trim()).join('');
    root.append(calendar);
    await updated;
    expect(names).toEqual(['2024-10', 'SMTWTFS']);
    await settled(root);
    expect(letters()).toBe('MDMDFSS');
    expect(calendar.month).toBe(toIso(today()).slice(0, 7));
    expect(served.querySelectorAll('.page')).toHaveLength(1);
  });

  test('has the keys for months and years on the buttons too', async () => {
    const { calendar, events } = await setupCalendar(html`
      <m3e-calendar layout="docked" value="2026-08-17"></m3e-calendar>
    `);
    const next = arrow(calendar, 'Next month');
    next.focus();
    await userEvent.keyboard('{PageDown}{PageDown}{Shift>}{PageUp}{/Shift}');
    await settled();
    expect(events).toEqual(['monthchange:2026-09', 'monthchange:2026-10', 'monthchange:2025-10']);
    expect(calendar.shadowRoot!.activeElement).toBe(next);
    const texts = [...calendar.shadowRoot!.querySelectorAll('m3e-tooltip')].map((tooltip) => {
      expect(tooltip['source'], tooltip.textContent).not.toBe(null);
      return tooltip.textContent;
    });
    expect(texts).toContain('Tuesday');
    expect(texts).toContain('Next month (Page Down)');
    expect(texts).toContain('Previous year (Shift+Page Up)');
    expect(texts).toContain('Choose month (Shift+M)');
  });

  test('keeps its colour transitions when it gets the focus', async () => {
    const { calendar } = await setupCalendar(html`
      <m3e-calendar value="2026-08-17"></m3e-calendar>
    `);
    const circle = part(calendar, '.selected .date');
    const before = getComputedStyle(circle).transitionProperty;
    calendar.focus();
    await userEvent.keyboard('{ArrowLeft}{ArrowRight}');
    await settled();
    expect(focusedDate(calendar)).toBe('2026-08-17');
    expect(getComputedStyle(circle).outlineWidth).toBe('3px');
    expect(getComputedStyle(circle).transitionProperty).toBe(before);
  });

  test('selects the start and the end of a range', async () => {
    const { calendar, events } = await setupCalendar(html`
      <m3e-calendar range month="2026-08"></m3e-calendar>
    `);
    const count = (selector: string) => calendar.shadowRoot!.querySelectorAll(selector).length;
    await userEvent.click(date(calendar, '2026-08-12'));
    expect(events).toEqual(['input:2026-08-12/']);
    await userEvent.hover(date(calendar, '2026-08-20'));
    await settled();
    expect(count('.preview')).toBe(9);
    await userEvent.click(date(calendar, '2026-08-20'));
    expect(events.slice(1)).toEqual([
      'input:2026-08-12/2026-08-20',
      'change:2026-08-12/2026-08-20',
    ]);
    await settled();
    expect(count('.preview')).toBe(0);
    expect(count('.band')).toBe(9);
    expect(count('[aria-selected="true"]')).toBe(9);
    expect(date(calendar, '2026-08-12').getAttribute('aria-label')).toMatch(/, Start date$/);
    expect(date(calendar, '2026-08-20').getAttribute('aria-label')).toMatch(/, End date$/);
    // Before the start: a new range begins.
    await userEvent.click(date(calendar, '2026-08-14'));
    await userEvent.click(date(calendar, '2026-08-05'));
    expect(calendar.value).toBe('2026-08-05/');
    await userEvent.click(date(calendar, '2026-08-05'));
    expect(calendar.value).toBe('2026-08-05/2026-08-05');
  });

  test('slides to the next month without jumps, and back', async () => {
    const { calendar } = await setupCalendar(html`<m3e-calendar month="2026-07"></m3e-calendar>`);
    const height = () => box(part(calendar, '.stage')).height;
    const before = height();
    arrow(calendar, 'Next month').click();
    await settled();
    expect(shift(pageOf(calendar))).toBeGreaterThan(8);
    expect(await topSpeed(height, 800)).toBeLessThan(1500);
    // August 2026 has six weeks.
    await until(() => height() === before + 48);
    await until(() => shift(pageOf(calendar)) === 0 && !part(calendar, '.ghost'));

    arrow(calendar, 'Next month').click();
    await settled();
    const old = part(calendar, '.ghost');
    const opacity = Number(getComputedStyle(old).opacity);
    arrow(calendar, 'Previous month').click();
    await settled();
    expect(pageOf(calendar), 'the same element comes back').toBe(old);
    expect(Math.abs(Number(getComputedStyle(old).opacity) - opacity)).toBeLessThan(0.4);
    await until(() => calendar.shadowRoot!.querySelectorAll('.page').length === 1);
    await until(() => getComputedStyle(old).opacity === '1' && height() === before + 48);
  });

  test('opens a list of years', async () => {
    const { root, calendar, events } = await setupCalendar(html`
      <m3e-calendar value="2026-08-17"></m3e-calendar>
    `);
    await userEvent.click(page.getByRole('button', { name: 'August 2026, Choose year' }));
    await atRest(calendar);
    await expectAccessible(root);
    const focusedText = () => calendar.shadowRoot!.activeElement!.textContent!.trim();
    await expect.element(page.getByRole('option', { name: '2026' })).toBeVisible();
    expect(focusedText()).toBe('2026');
    await userEvent.keyboard('{ArrowDown}{ArrowLeft}');
    expect(focusedText()).toBe('2028');
    await userEvent.keyboard('{Enter}');
    expect(events).toEqual(['monthchange:2028-08']);
    await settled();
    expect((calendar.shadowRoot!.activeElement as HTMLElement).dataset.menu).toBe('years');
    await userEvent.keyboard('{Shift>}y{/Shift}');
    await settled();
    expect(calendar.view).toBe('years');
    await userEvent.keyboard('{Escape}');
    expect(calendar.view).toBe('days');
    calendar.layout = 'docked';
    await settled();
    calendar.focus();
    await userEvent.keyboard('{Shift>}m{/Shift}');
    await settled();
    expect(focusedText()).toBe('August');
    await userEvent.keyboard('{End}{Enter}');
    expect(events.at(-1)).toBe('monthchange:2028-12');
  });

  test('scrolls through the months', async () => {
    const { calendar, events } = await setupCalendar(html`
      <m3e-calendar
        layout="scroll"
        range
        style="height: 500px"
        value="2026-08-17/2026-09-02"
      ></m3e-calendar>
    `);
    await atRest(calendar);
    const scroller = part(calendar, '.scroller');
    const august = part(calendar, `[data-month="${2026 * 12 + 7}"]`);
    expect(box(august).top - box(scroller).top).toBeCloseTo(0, 0);
    expect(calendar.shadowRoot!.querySelectorAll('.month').length).toBeLessThan(6);
    scroller.scrollTop += 400;
    await until(() => events.includes('monthchange:2026-09'));
    await settled();
    expect(date(calendar, '2026-10-01')).toBeTruthy();
    calendar.focus();
    for (let i = 0; i < 4; i++) {
      await userEvent.keyboard('{PageDown}');
      await settled();
    }
    const visible = () => {
      const { top, bottom } = box(calendar.shadowRoot!.activeElement!);
      return bottom <= box(scroller).bottom + 1 && top >= box(scroller).top - 1;
    };
    await until(visible);
    expect(focusedDate(calendar).slice(0, 7) >= '2026-12').toBe(true);
  });

  test('can be swiped', async () => {
    const { calendar, events } = await setupCalendar(html`
      <m3e-calendar month="2026-07"></m3e-calendar>
    `);
    const pages = part(calendar, '.pages');
    const { left, top, width } = box(pages);
    const send = (type: string, x: number) =>
      pages.dispatchEvent(
        new PointerEvent(type, {
          clientX: left + x,
          clientY: top + 100,
          pointerId: 1,
          pointerType: 'touch',
          isPrimary: true,
          button: type === 'pointermove' ? -1 : 0,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    const swipe = async (from: number, to: number) => {
      send('pointerdown', from);
      for (let i = 1; i <= 6; i++) {
        send('pointermove', from + ((to - from) * i) / 6);
        await frame();
      }
      await settled();
    };
    await swipe(width - 40, 60);
    const x = shift(pageOf(calendar));
    expect(x, 'it follows the finger').toBeLessThan(-100);
    send('pointerup', 60);
    await settled();
    expect(events).toEqual(['monthchange:2026-08']);
    expect(shift(part(calendar, '.ghost')), 'and goes on from there').toBeLessThanOrEqual(x + 5);
    await atRest(calendar);
    expect(shift(pageOf(calendar))).toBe(0);
    expect(calendar.shadowRoot!.querySelectorAll('.page')).toHaveLength(1);
    await swipe(100, 130);
    await wait(100);
    send('pointerup', 130);
    await atRest(calendar);
    expect(events, 'too short').toHaveLength(1);
    expect(shift(pageOf(calendar))).toBe(0);
  });

  test('takes part in forms', async () => {
    const { root, calendar } = await setupCalendar(html`
      <form><m3e-calendar name="day" value="2026-08-17" required></m3e-calendar></form>
    `);
    const form = root.querySelector('form')!;
    const data = () => new FormData(form).get('day');
    expect(data()).toBe('2026-08-17');
    await userEvent.click(date(calendar, '2026-08-20'));
    await settled();
    expect(data()).toBe('2026-08-20');
    calendar.max = '2026-08-18';
    await settled();
    expect(calendar.validity.rangeOverflow).toBe(true);
    form.reset();
    await settled();
    expect(data()).toBe('2026-08-17');
    calendar.value = '';
    await settled();
    expect(calendar.validity.valueMissing).toBe(true);
    expect(data()).toBe(null);
  });

  test('ends clean if it is removed in the middle of a motion', async () => {
    const { root, calendar } = await setupCalendar(html`
      <m3e-calendar month="2026-07"></m3e-calendar>
    `);
    arrow(calendar, 'Next month').click();
    await settled();
    await frame();
    calendar.remove();
    await frame();
    root.append(calendar);
    await settled();
    expect(calendar.shadowRoot!.querySelectorAll('.page')).toHaveLength(1);
    expect(shift(pageOf(calendar))).toBe(0);
    expect(part(calendar, '.stage').style.height).toBe('');
    part(calendar, '[data-menu]').click();
    await settled();
    calendar.remove();
    root.append(calendar);
    await settled();
    await frame();
    expect(calendar.shadowRoot!.querySelectorAll('.layer:not([hidden])')).toHaveLength(1);
  });
});

type Field = HTMLElement & { value: string; error: boolean };

const field = (picker: Element) => part(picker, '.field') as Field;
const control = (picker: Element) => part(field(picker), 'input');
const icon = (picker: Element) => part(picker, '.field m3e-icon-button');
/** What the header says, without the line breaks of the template. */
const headline = (picker: Element) =>
  part(picker, '.headline').textContent.trim().replace(/\s+/g, ' ');
const calendarOf = (picker: Element) => part(picker, 'm3e-calendar') as M3eCalendar;
const button = (picker: Element, name: string) =>
  [...picker.shadowRoot!.querySelectorAll('m3e-button')].find(
    (item) => item.textContent.trim() === name,
  )!;
const dialogField = (picker: Element, name: 'start' | 'end') =>
  part(picker, `[data-field="${name}"]`) as Field;
const focused = (picker: Element) => picker.shadowRoot!.activeElement as HTMLElement;

async function setup(template: TemplateResult) {
  const root = await fixture(html`<div>${template}</div>`);
  const picker = root.querySelector('m3e-date-picker')!;
  await frame();
  await frame();
  const events: string[] = [];
  for (const type of ['input', 'change', 'modechange'])
    picker.addEventListener(type, () =>
      events.push(`${type}:${type === 'modechange' ? picker.mode : picker.value}`),
    );
  return { root, picker, events };
}

async function openWith(picker: Element, opener: Element) {
  const opened = once(picker, 'opened');
  await userEvent.click(opener);
  await opened;
  await settled();
}

async function open(attributes: Partial<M3eDatePicker> = {}) {
  const result = await setup(html`
    <m3e-date-picker label="Day" value="2026-08-17"></m3e-date-picker>
  `);
  Object.assign(result.picker, attributes);
  await settled();
  await openWith(result.picker, icon(result.picker));
  return result;
}

const type = async (text: string) => {
  await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}');
  await userEvent.keyboard(text);
};

describe('date picker', () => {
  test('opens a calendar below the field', async () => {
    const { root, picker, events } = await open();
    await expect.element(page.getByRole('dialog', { name: 'Select date' })).toBeVisible();
    const calendar = calendarOf(picker);
    await expectAccessibleDates(root, calendar);
    expect(focused(picker)).toBe(calendar);
    expect(focusedDate(calendar)).toBe('2026-08-17');
    const popup = box(calendar);
    expect([popup.width, popup.height]).toEqual([360, 460]);
    expect(popup.top).toBeGreaterThan(box(field(picker)).bottom);
    expect(popup.left).toBeCloseTo(box(field(picker)).left, 0);

    await userEvent.click(date(calendar, '2026-08-20'));
    await settled();
    expect(field(picker).value, 'the field shows it already').toBe('08/20/2026');
    expect(events, 'but only OK takes it').toEqual([]);
    const closed = once(picker, 'closed');
    await userEvent.click(button(picker, 'OK'));
    expect(events).toEqual(['input:2026-08-20', 'change:2026-08-20']);
    await closed;
    expect(focused(picker)).toBe(icon(picker));
    expect(picker.open).toBe(false);
  });

  test('forgets the date with Cancel, Escape and a press outside', async () => {
    const { root, picker, events } = await open();
    root.style.height = '700px';
    const ways = [
      () => userEvent.click(button(picker, 'Cancel')),
      () => userEvent.keyboard('{Escape}'),
      () => userEvent.click(root, { position: { x: 700, y: 300 } }),
    ];
    for (const leave of ways) {
      if (!picker.open) await openWith(picker, icon(picker));
      await userEvent.click(date(calendarOf(picker), '2026-08-20'));
      const closed = once(picker, 'closed');
      await leave();
      await closed;
      await settled();
      expect(field(picker).value).toBe('08/17/2026');
    }
    expect(picker.value).toBe('2026-08-17');
    expect(events).toEqual([]);
  });

  test('closes the list of years first with Escape', async () => {
    for (const variant of ['docked', 'modal'] as const) {
      const { picker } = await open({ variant });
      await userEvent.keyboard('{Shift>}y{/Shift}');
      await settled();
      expect(calendarOf(picker).view).toBe('years');
      await userEvent.keyboard('{Escape}');
      await until(() => calendarOf(picker).view === 'days');
      expect(picker.open).toBe(true);
      const closed = once(picker, 'closed');
      await userEvent.keyboard('{Escape}');
      await closed;
    }
  });

  test('takes typed dates, and the calendar goes along', async () => {
    const { picker, events } = await setup(html`
      <m3e-date-picker label="Day" value="2026-08-17"></m3e-date-picker>
    `);
    const opened = once(picker, 'opened');
    await userEvent.click(field(picker), { position: { x: 40, y: 30 } });
    await opened;
    expect(focused(picker), 'typing goes on').toBe(field(picker));
    await type('12/24/2025');
    await settled();
    expect(calendarOf(picker).month).toBe('2025-12');
    expect(calendarOf(picker).value).toBe('2025-12-24');
    expect(events).toEqual([]);
    await userEvent.keyboard('{Enter}');
    expect(events).toEqual(['input:2025-12-24', 'change:2025-12-24']);
    await until(() => !picker.open);
    await type('1/2/26');
    expect(field(picker).value, 'nothing moves while typing').toBe('1/2/26');
    await userEvent.keyboard('{Tab}');
    await settled();
    expect(picker.value).toBe('2026-01-02');
    expect(field(picker).value).toBe('01/02/2026');
  });

  test('leaves a typed date to the buttons of the calendar', async () => {
    // October has fewer weeks than August. The buttons must not move away from under the pointer.
    for (const name of ['Cancel', 'OK']) {
      const { root, picker, events } = await setup(html`
        <m3e-date-picker label="Day" value="2026-08-17"></m3e-date-picker>
      `);
      await openWith(picker, control(picker));
      await type('10/3/26');
      const closed = once(picker, 'closed');
      await userEvent.click(button(picker, name));
      await closed;
      await settled();
      const typed = name === 'OK';
      expect(picker.value).toBe(typed ? '2026-10-03' : '2026-08-17');
      expect(field(picker).value).toBe(typed ? '10/03/2026' : '08/17/2026');
      expect(events).toEqual(typed ? ['input:2026-10-03', 'change:2026-10-03'] : []);
      root.remove();
    }
  });

  test('takes a typed date when the focus leaves the picker', async () => {
    const { root, picker, events } = await setup(html`
      <m3e-date-picker label="Day" value="2026-08-17"></m3e-date-picker>
    `);
    root.style.height = '700px';
    await openWith(picker, control(picker));
    await type('10/3/26');
    await userEvent.click(root, { position: { x: 700, y: 600 } });
    await until(() => !picker.open);
    expect(events).toEqual(['input:2026-10-03', 'change:2026-10-03']);
  });

  test('stays open while the key that opened it is held', async () => {
    const { picker, events } = await open();
    const cell = date(calendarOf(picker), '2026-08-17');
    const press = (repeat: boolean) =>
      cell.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, composed: true }),
      );
    press(true);
    await settled();
    expect(picker.open).toBe(true);
    press(false);
    await settled();
    expect(picker.open).toBe(false);
    expect(events).toEqual([]);
  });

  test('can be open from the start', async () => {
    const warn = vi.spyOn(console, 'warn');
    (globalThis as { litIssuedWarnings?: Set<unknown> }).litIssuedWarnings?.clear();
    const { picker } = await setup(html`
      <m3e-date-picker label="Day" value="2026-08-17" open></m3e-date-picker>
    `);
    expect(warn.mock.calls.flat().filter((text) => /scheduled an update/.test(text))).toEqual([]);
    await until(() => box(calendarOf(picker)).top > box(field(picker)).bottom);
    expect(box(calendarOf(picker)).left).toBeCloseTo(box(field(picker)).left, 0);
  });

  test('fits into a window of 320 pixels', async () => {
    await page.viewport(320, 640);
    const { picker } = await open();
    const { left, right } = box(calendarOf(picker));
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(320);
    const nav = part(calendarOf(picker), '.nav');
    expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  });

  test('keeps the date with the focus in sight in a low window', async () => {
    await page.viewport(700, 390);
    for (const attributes of [
      { variant: 'docked' },
      { variant: 'modal' },
      { variant: 'modal', range: true, value: '2026-08-17/2026-08-19' },
    ] as const) {
      const { root, picker } = await open(attributes);
      const popup = part(picker, 'm3e-picker-popup');
      const visible = () => {
        const outer = box(part(popup, '.container'));
        const cell = box(calendarOf(picker).shadowRoot!.activeElement!);
        return (
          outer.top >= 0 &&
          outer.bottom <= innerHeight &&
          cell.top >= outer.top - 1 &&
          cell.bottom <= outer.bottom + 1
        );
      };
      await until(visible);
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      await until(visible);
      root.remove();
    }
  });

  test('keeps the buttons at the bottom while the height changes', async () => {
    const { picker } = await open({ value: '2026-08-17' });
    const container = part(part(picker, 'm3e-picker-popup'), '.container');
    const actions = part(picker, '.actions');
    const before = box(container).height;
    const gaps = new Set<number>();
    arrow(calendarOf(picker), 'Next month').click();
    await until(() => {
      gaps.add(Math.round(box(container).bottom - box(actions).bottom));
      return Math.abs(box(container).height - before + 48) < 0.1;
    });
    expect([...gaps]).toEqual([0]);
  });

  test('says what is wrong with a typed date', async () => {
    const { root, picker, events } = await setup(html`
      <m3e-date-picker label="Day" value="2026-08-17" min="2026-08-01"></m3e-date-picker>
    `);
    field(picker).focus();
    await type('99/99/2026{Tab}');
    await settled();
    await expect.element(page.getByText('Use the format MM/DD/YYYY').first()).toBeVisible();
    expect(picker.validity.badInput).toBe(true);
    expect(events).toEqual([]);
    await atRest(picker);
    await expectAccessible(root);
    control(picker).focus();
    await type('7/1/2026{Tab}');
    await settled();
    await expect.element(page.getByText('Choose 08/01/2026 or later').first()).toBeVisible();
    expect(picker.validity.badInput).toBe(false);
    expect(picker.validity.rangeUnderflow).toBe(true);
    picker.value = '2026-08-02';
    await settled();
    expect(field(picker).value).toBe('08/02/2026');
    expect(field(picker).error).toBe(false);
    expect(picker.validity.valid).toBe(true);
  });

  test('takes a typed range', async () => {
    const { picker, events } = await setup(html`
      <m3e-date-picker label="Trip" range></m3e-date-picker>
    `);
    field(picker).focus();
    await type('8/20/2026 to 8/12/2026{Enter}');
    await settled();
    await expect.element(page.getByText('The end is before the start').first()).toBeVisible();
    expect(picker.validity.badInput).toBe(true);
    await type('8/12/2026-8/20/2026{Enter}');
    await settled();
    expect(events).toEqual(['input:2026-08-12/2026-08-20', 'change:2026-08-12/2026-08-20']);
    expect(field(picker).value).toBe('08/12/2026 – 08/20/2026');
    expect(picker.validity.valid).toBe(true);
  });

  test('opens as a dialog with the measures of the specification', async () => {
    const { root, picker, events } = await open({ variant: 'modal', value: '2026-09-17' });
    await expectAccessible(root);
    await expect.element(page.getByRole('dialog', { name: 'Select date' })).toBeVisible();
    const dialog = part(picker, '.dialog');
    const header = part(picker, '.header');
    expect([box(dialog).width, box(dialog).height]).toEqual([360, 524]);
    expect([box(header).width, box(header).height]).toEqual([360, 120]);
    expect(headline(picker)).toBe('Thu, Sep 17');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await until(() => !picker.open);
    expect(events).toEqual(['input:2026-09-18', 'change:2026-09-18']);
  });

  test('stays open if a listener refuses', async () => {
    const { picker } = await open({ variant: 'modal' });
    picker.addEventListener('change', (event) => event.preventDefault());
    await userEvent.click(date(calendarOf(picker), '2026-08-20'));
    await userEvent.click(button(picker, 'OK'));
    expect(picker.value).toBe('2026-08-17');
    expect(picker.open).toBe(true);
    picker.addEventListener('close', (event) => event.preventDefault());
    await userEvent.click(button(picker, 'Cancel'));
    expect(picker.open).toBe(true);
    picker.hide();
    await settled();
    expect(picker.open).toBe(false);
  });

  test('switches to text fields and back', async () => {
    const { root, picker, events } = await open({ variant: 'modal', max: '2026-12-31' });
    const dialog = part(picker, '.dialog');
    await userEvent.click(page.getByRole('button', { name: 'Switch to text input' }));
    await atRest(picker);
    expect(events).toEqual(['modechange:input']);
    await expectAccessible(root);
    expect([box(dialog).width, Math.round(box(dialog).height)]).toEqual([328, 278]);
    expect(focused(picker)).toBe(dialogField(picker, 'start'));
    await type('1/1/2027');
    await userEvent.click(button(picker, 'OK'));
    await settled();
    expect(picker.open).toBe(true);
    expect(dialogField(picker, 'start').error).toBe(true);
    await expect.element(page.getByText('Choose 12/31/2026 or earlier').first()).toBeVisible();
    dialogField(picker, 'start').focus();
    await type('10/3/2026');
    await userEvent.click(page.getByRole('button', { name: 'Switch to calendar' }));
    await atRest(picker);
    expect(calendarOf(picker).month).toBe('2026-10');
    expect(focusedDate(calendarOf(picker))).toBe('2026-10-03');
    await userEvent.click(button(picker, 'OK'));
    expect(events.slice(1)).toEqual([
      'modechange:calendar',
      'input:2026-10-03',
      'change:2026-10-03',
    ]);
  });

  test('picks a range', async () => {
    const { root, picker, events } = await open({
      variant: 'modal',
      range: true,
      value: '2026-08-17/2026-08-23',
    });
    const dialog = part(picker, '.dialog');
    expect([box(dialog).width, box(dialog).height]).toEqual([360, 696]);
    expect(headline(picker)).toBe('Aug 17 – Aug 23');
    await expectAccessible(root);
    await userEvent.click(date(calendarOf(picker), '2026-08-12'));
    await settled();
    expect(headline(picker)).toBe('Aug 12 – End');
    button(picker, 'OK').click();
    expect(picker.open, 'half a range is not enough').toBe(true);
    await userEvent.click(date(calendarOf(picker), '2026-08-14'));
    await userEvent.click(button(picker, 'OK'));
    expect(events).toEqual(['input:2026-08-12/2026-08-14', 'change:2026-08-12/2026-08-14']);
  });

  test('says which half of a typed range is missing', async () => {
    const { picker, events } = await open({
      variant: 'modal',
      mode: 'input',
      range: true,
      value: '',
    });
    await userEvent.keyboard('8/17/2026{Enter}');
    await settled();
    expect(picker.open).toBe(true);
    expect(dialogField(picker, 'start').error).toBe(false);
    expect(dialogField(picker, 'end').error).toBe(true);
    expect(focused(picker)).toBe(dialogField(picker, 'end'));
    await userEvent.keyboard('8/19/2026');
    await userEvent.click(button(picker, 'OK'));
    expect(events).toEqual(['input:2026-08-17/2026-08-19', 'change:2026-08-17/2026-08-19']);
    expect(picker.open).toBe(false);
  });

  test('fills a small window for a range', async () => {
    await page.viewport(360, 700);
    const { root, picker } = await open({
      variant: 'auto',
      range: true,
      value: '2026-12-28/2027-01-03',
    });
    const { left, top, width, height } = box(part(picker, '.dialog'));
    expect([left, top, width, height]).toEqual([0, 0, 360, 700]);
    expect(headline(picker)).toBe('Dec 28, 2026 – Jan 3, 2027');
    expect(icon(picker).ariaLabel).toBe(
      'Choose date, Monday, December 28, 2026 – Sunday, January 3, 2027',
    );
    await expectAccessible(root);
    await userEvent.click(button(picker, 'Save'));
    expect(picker.open).toBe(false);
  });

  test('leaves the full window for text fields, and the months keep their place', async () => {
    await page.viewport(360, 700);
    const { picker, events } = await open({
      variant: 'auto',
      range: true,
      value: '2026-08-17/2026-08-23',
    });
    const august = () => {
      const { shadowRoot } = calendarOf(picker);
      const month = shadowRoot!.querySelector(`[data-month="${2026 * 12 + 7}"]`)!;
      return Math.round(box(month).top - box(shadowRoot!.querySelector('.scroller')!).top);
    };
    expect(august()).toBe(0);
    part(picker, '.switch').click();
    await settled();
    expect(august(), 'while it fades').toBe(0);
    await atRest(picker);
    const { left, top, width } = box(part(picker, '.dialog'));
    expect([left, top, width]).toEqual([16, 16, 328]);
    expect(headline(picker)).toBe('Aug 17 – Aug 23');
    part(picker, '.switch').click();
    await atRest(picker);
    expect(box(part(picker, '.dialog'))).toMatchObject({ top: 0, width: 360, height: 700 });
    expect(august(), 'and back').toBe(0);
    part(picker, '.switch').click();
    await atRest(picker);
    events.length = 0;
    dialogField(picker, 'end').focus();
    await type('1/5/2027');
    await userEvent.click(button(picker, 'OK'));
    expect(events).toEqual(['input:2026-08-17/2027-01-05', 'change:2026-08-17/2027-01-05']);
  });

  test('changes its size without jumps, also when interrupted', async () => {
    const { picker } = await open({ variant: 'modal' });
    const dialog = part(picker, '.dialog');
    const height = () => box(dialog).height;
    const { top, height: full } = box(dialog);
    part(picker, '.switch').click();
    await settled();
    expect(height()).toBeGreaterThan(full - 40);
    // The spring moves the 246px with at most 3000px per second.
    expect(await topSpeed(height, 800)).toBeLessThan(6000);
    expect(box(dialog).top, 'the top stays').toBeCloseTo(top, 0);
    const small = height();
    part(picker, '.switch').click();
    await settled();
    const moving = topSpeed(height, 1000);
    await until(() => height() > small + 20);
    part(picker, '.switch').click();
    expect(await moving).toBeLessThan(6000);
    expect(height()).toBe(small);
    expect(dialog.querySelectorAll('[data-mode]')).toHaveLength(1);
    expect(getComputedStyle(dialog.querySelector('[data-mode]')!).opacity).toBe('1');
  });

  test('survives being removed while it moves', async () => {
    const { root, picker } = await open({ variant: 'modal' });
    part(picker, '.switch').click();
    await settled();
    picker.remove();
    await wait(50);
    picker.hide();
    root.append(picker);
    await settled();
    await wait(50);
    expect(picker.open).toBe(false);
    const opened = once(picker, 'opened');
    picker.show();
    await opened;
    expect(part(picker, '.dialog').querySelectorAll('[data-mode]')).toHaveLength(1);
  });

  test('opens from a button', async () => {
    const { root, picker } = await setup(html`
      <m3e-button id="pick">Pick a date</m3e-button>
      <m3e-date-picker anchor="pick" variant="modal"></m3e-date-picker>
    `);
    const pick = root.querySelector<HTMLElement>('#pick')!;
    expect(field(picker)).toBe(null);
    expect(box(picker).height).toBe(0);
    await openWith(picker, pick);
    await expectAccessible(root);
    const closed = once(picker, 'closed');
    await userEvent.keyboard('{Escape}');
    await closed;
    expect(document.activeElement).toBe(pick);
  });

  test('takes part in forms', async () => {
    const { root, picker } = await setup(html`
      <form>
        <m3e-date-picker label="Day" name="day" required value="2026-08-17"></m3e-date-picker>
        <button>Send</button>
      </form>
    `);
    const form = root.querySelector('form')!;
    const data = () => new FormData(form).get('day');
    let sent = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      sent++;
    });
    expect(data()).toBe('2026-08-17');
    field(picker).focus();
    await type('8/18/2026{Enter}');
    expect(sent, 'Enter sends the form').toBe(1);
    expect(data()).toBe('2026-08-18');
    form.reset();
    await settled();
    expect(data()).toBe('2026-08-17');
    expect(field(picker).value).toBe('08/17/2026');
    picker.value = '';
    await settled();
    expect(data()).toBe(null);
    await userEvent.click(root.querySelector('button')!);
    await settled();
    expect(sent).toBe(1);
    expect(field(picker).error).toBe(true);
    expect(focused(picker)).toBe(field(picker));
    picker.range = true;
    picker.value = '2026-08-17/2026-08-20';
    await settled();
    expect(data()).toBe('2026-08-17/2026-08-20');
    expect(field(picker).error).toBe(false);
    picker.disabled = true;
    await settled();
    expect(data()).toBe(null);
    icon(picker).click();
    expect(picker.open).toBe(false);
  });

  test('follows the language', async () => {
    const { root, picker, events } = await setup(html`
      <div lang="de"><m3e-date-picker label="Tag" value="2026-08-17"></m3e-date-picker></div>
    `);
    expect(field(picker).value).toBe('17.08.2026');
    await expect.element(page.getByText('TT.MM.JJJJ').first()).toBeVisible();
    field(picker).focus();
    await type('3.10.26{Tab}');
    await settled();
    expect(picker.value).toBe('2026-10-03');
    events.length = 0;
    // On the whole page: Firefox places popups wrong if only a part of it has another direction.
    document.documentElement.dir = 'rtl';
    onTestFinished(() => document.documentElement.removeAttribute('dir'));
    root.querySelector('div')!.lang = 'ar-EG';
    picker.requestUpdate();
    await settled();
    expect(field(picker).value).toBe('٠٣/١٠/٢٠٢٦');
    await openWith(picker, icon(picker));
    expect(box(calendarOf(picker)).right).toBeCloseTo(box(field(picker)).right, 0);
    picker.value = '2026-11-01';
    await settled();
    expect(calendarOf(picker).month).toBe('2026-11');
    expect(events, 'a script changes it silently').toEqual([]);
  });
});
