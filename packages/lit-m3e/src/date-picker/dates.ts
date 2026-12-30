/**
 * Calendar math and names. A date is a number of days since 1970-01-01, and a month is a number of
 * months since year 0. No time of day and no time zone is involved, so nothing can shift by a day.
 */
import { asciiDigits, dateFormat, forLanguage, numberFormat } from '../core/format.js';
import { fill, strings } from '../core/strings.js';

/** Days since 1970-01-01. */
export type Day = number;
/** Months since January of year 0. */
export type Month = number;

const MS = 86_400_000;

/** Parts may overflow: the day 0 is the last one of the month before. `month` starts at 0. */
export function dayFrom(year: number, month: number, date: number): Day {
  // `Date.UTC` would take the years 0 to 99 for 1900 to 1999.
  return new Date(0).setUTCFullYear(year, month, date) / MS;
}

/** ISO texts have four digits for the year. Everything outside of them is no date for a picker. */
export const FIRST_DAY = dayFrom(1, 0, 1);
export const LAST_DAY = dayFrom(9999, 11, 31);

const utc = (day: Day) => new Date(day * MS);

export const yearOf = (month: Month) => Math.floor(month / 12);
export const monthFrom = (year: number, month: number): Month => year * 12 + month;
export const firstDay = (month: Month): Day => dayFrom(yearOf(month), month % 12, 1);
export const lengthOf = (month: Month) => firstDay(month + 1) - firstDay(month);

export function monthOf(day: Day): Month {
  const date = utc(day);
  return monthFrom(date.getUTCFullYear(), date.getUTCMonth());
}

/** 0 is Sunday. */
export const weekdayOf = (day: Day) => (((day + 4) % 7) + 7) % 7;

/** The same day in another month, or the last one if that month is shorter. */
export function addMonths(day: Day, months: number): Day {
  const from = monthOf(day);
  const month = from + months;
  return firstDay(month) + Math.min(day - firstDay(from), lengthOf(month) - 1);
}

/** Today, where the user is. */
export function today(): Day {
  const now = new Date();
  return dayFrom(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Days of the month before in the first row. */
export const leadingDays = (month: Month, weekStart: number) =>
  (weekdayOf(firstDay(month)) - weekStart + 7) % 7;

/** Rows that a month needs. */
export const weeksOf = (month: Month, weekStart: number) =>
  Math.ceil((leadingDays(month, weekStart) + lengthOf(month)) / 7);

// ISO texts ---------------------------------------------------------------------------------------

/** `month` starts at 1 here. */
function validDay(year: number, month: number, date: number): Day | null {
  if (!(year >= 1 && year <= 9999) || month < 1 || month > 12 || date < 1) return null;
  if (date > lengthOf(monthFrom(year, month - 1))) return null;
  return dayFrom(year, month - 1, date);
}

/** `2026-05-01` to a day. `null` if it is not a date. */
export function parseIso(text: string | null | undefined): Day | null {
  const match = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text?.trim() ?? '');
  return match ? validDay(+match[1]!, +match[2]!, +match[3]!) : null;
}

export const toIso = (day: Day) => utc(day).toISOString().slice(0, 10);

/** `2026-05` to a month. */
export function parseIsoMonth(text: string | null | undefined): Month | null {
  const day = parseIso(`${text?.trim().slice(0, 7)}-01`);
  return day === null ? null : monthOf(day);
}

export const toIsoMonth = (month: Month) => toIso(firstDay(month)).slice(0, 7);

/** What is selected. A single date has the same start and end. */
export interface Selection {
  start: Day | null;
  end: Day | null;
}

/** `2026-05-01`, or `2026-05-01/2026-05-07` for a range. The end of a range can be missing. */
export function parseSelection(value: string | null | undefined, range: boolean): Selection {
  const [first, second] = value?.split('/') ?? [];
  const start = parseIso(first);
  if (!range) return { start, end: start };
  const end = start === null ? null : parseIso(second);
  return { start, end: end !== null && end < start! ? null : end };
}

export function formatSelection({ start, end }: Selection, range: boolean): string {
  if (start === null) return '';
  return range ? `${toIso(start)}/${end === null ? '' : toIso(end)}` : toIso(start);
}

// Names and formats -------------------------------------------------------------------------------

export const formatDay = (language: string, day: Day, options: Intl.DateTimeFormatOptions) =>
  dateFormat(language, options).format(day * MS);

export const formatMonth = (language: string, month: Month, options: Intl.DateTimeFormatOptions) =>
  formatDay(language, firstDay(month), options);

/** Monday, August 17, 2026 */
export const fullDate = (language: string, day: Day) =>
  formatDay(language, day, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

/** A number in the digits of the language, without the words that some add to days and years. */
export function formatNumber(language: string, value: number, digits = 1): string {
  return numberFormat(language, { minimumIntegerDigits: digits }).format(value);
}

// Where the week does not start on Monday, for browsers without week data. From the CLDR.
const SUNDAY =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW';
const SATURDAY = 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY';

/** The day on which weeks start, 0 is Sunday. */
export function weekStartOf(language: string): number {
  const locale = forLanguage(language, (l) => new Intl.Locale(l ?? 'en')) as Intl.Locale & {
    getWeekInfo?(): { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  const info = locale.getWeekInfo?.() ?? locale.weekInfo;
  if (info) return info.firstDay % 7;
  const region = locale.maximize().region ?? '001';
  if (SUNDAY.includes(region)) return 0;
  if (SATURDAY.includes(region)) return 6;
  return region === 'MV' ? 5 : 1;
}

// Typed dates -------------------------------------------------------------------------------------

type Part = 'day' | 'month' | 'year';

// Letters for day, month and year where people do not write D, M and Y.
const LETTERS: Record<string, string> = {
  bg: 'ДМГ',
  ca: 'DMA',
  cs: 'DMR',
  da: 'DMÅ',
  de: 'TMJ',
  el: 'ΗΜΕ',
  es: 'DMA',
  et: 'PKA',
  fi: 'PKV',
  fr: 'JMA',
  hr: 'DMG',
  hu: 'NHÉ',
  it: 'GMA',
  nb: 'DMÅ',
  nl: 'DMJ',
  nn: 'DMÅ',
  no: 'DMÅ',
  pl: 'DMR',
  pt: 'DMA',
  ro: 'ZLA',
  ru: 'ДМГ',
  sk: 'DMR',
  sv: 'DMÅ',
  tr: 'GAY',
  uk: 'ДМР',
};

const NUMERIC = { year: 'numeric', month: '2-digit', day: '2-digit' } as const;
/** Marks for the text direction, which nobody types. */
const MARKS = /[‎‏؜]/g;

const numericParts = (language: string, day: Day) =>
  dateFormat(language, NUMERIC)
    .formatToParts(day * MS)
    .map(({ type, value }) => ({ type, value: value.replace(MARKS, '') }));

/**
 * 08/17/2026, in the order and with the separators of the language. The year always has four
 * digits, because people mean 1999 when they type 99.
 */
export function formatNumeric(language: string, day: Day): string {
  const zero = formatNumber(language, 0);
  return numericParts(language, day)
    .map(({ type, value }) =>
      type === 'literal' ? value : value.padStart(type === 'year' ? 4 : 2, zero),
    )
    .join('')
    .trim();
}

/** MM/DD/YYYY, in the letters of the language. */
export function formatHint(language: string): string {
  const letters = LETTERS[language.toLowerCase().split('-')[0]!] ?? 'DMY';
  const names: Partial<Record<string, string>> = {
    day: letters[0]!.repeat(2),
    month: letters[1]!.repeat(2),
    year: letters[2]!.repeat(4),
  };
  return numericParts(language, 0)
    .map(({ type, value }) => names[type] ?? value)
    .join('')
    .trim();
}

const orderOf = (language: string) =>
  numericParts(language, 0)
    .map(({ type }) => type)
    .filter((type): type is Part => type === 'day' || type === 'month' || type === 'year');

/** 26 is 2026 and 85 is 1985: up to twenty years ahead, else in the past. 202 is a typing error. */
function fullYear(text: string): number {
  if (text.length > 2) return text.length === 4 ? +text : NaN;
  const now = new Date().getFullYear();
  const year = Math.floor(now / 100) * 100 + +text;
  return year > now + 20 ? year - 100 : year;
}

const lower = (language: string, text: string) =>
  forLanguage(language, (l) => text.toLocaleLowerCase(l));

function monthNamed(language: string, word: string): number | null {
  const start = word.replace(/\.$/, '');
  if (start.length < 3) return null;
  for (let month = 0; month < 12; month++) {
    // Some languages have another form of the name next to a day.
    const names = [{}, { day: 'numeric' } as const].map((day) =>
      formatMonth(language, monthFrom(2000, month), { month: 'long', ...day }),
    );
    const words = lower(language, names.join(' ')).split(/[\s\d.]+/);
    if (words.some((name) => name.startsWith(start))) return month;
  }
  return null;
}

/** All dates in a text. `null` stands for something that is not a date. */
function parseAll(language: string, text: string): (Day | null)[] {
  const plain = lower(language, asciiDigits(text.replace(MARKS, '')));
  const order = orderOf(language);
  const days: (Day | null)[] = [];
  let groups: string[] = [];
  let named: number | null = null;
  const finish = (parts: Record<Part, string>) => {
    days.push(validDay(fullYear(parts.year), +parts.month, +parts.day));
    groups = [];
    named = null;
  };
  for (const [token] of plain.matchAll(/\d+|\p{L}[\p{L}\p{M}.]*/gu)) {
    if (/^\d/.test(token)) {
      if (!groups.length && named === null && (token.length === 8 || token.length === 6)) {
        // Digits alone, in the order of the language.
        let at = 0;
        const parts = { day: '', month: '', year: '' };
        for (const part of order) {
          const length = part === 'year' ? token.length - 4 : 2;
          parts[part] = token.slice(at, (at += length));
        }
        finish(parts);
        continue;
      }
      groups.push(token);
    } else named ??= monthNamed(language, token);

    if (named !== null && groups.length === 2) {
      const [a, b] = groups as [string, string];
      const yearFirst = a.length > 2;
      finish({ day: yearFirst ? b : a, month: String(named + 1), year: yearFirst ? a : b });
    } else if (groups.length === 3) {
      // A long number in front can only be the year, as in the ISO format.
      const real: readonly Part[] = groups[0]!.length > 2 ? ['year', 'month', 'day'] : order;
      const parts = { day: '', month: '', year: '' };
      real.forEach((part, i) => (parts[part] = groups[i]!));
      finish(parts);
    }
  }
  if (groups.length || !days.length) days.push(null);
  return days;
}

/**
 * Read a date that someone typed. Any separator is fine, leading zeros are optional, digits alone
 * are enough, and so is the ISO format or the name of the month.
 */
export function parseTyped(language: string, text: string): Day | null {
  const days = parseAll(language, text);
  return days.length === 1 ? days[0]! : null;
}

/** Two dates with anything between them. */
export function parseTypedRange(language: string, text: string): Selection | null {
  const days = parseAll(language, text);
  const [start = null, end = null] = days;
  return days.length === 2 && start !== null && end !== null ? { start, end } : null;
}

// Limits ------------------------------------------------------------------------------------------

/** Which dates can be chosen. */
export interface Limits {
  min: Day | null;
  max: Day | null;
  isDateDisabled: ((date: string) => boolean) | null;
}

export const isAllowed = (day: Day, { min, max, isDateDisabled }: Limits) =>
  day >= (min ?? FIRST_DAY) && day <= (max ?? LAST_DAY) && !isDateDisabled?.(toIso(day));

/** What is wrong with a selection, for the form and for people. */
export function problemOf(
  { start, end }: Selection,
  limits: Limits,
  language: string,
): { flags: ValidityStateFlags; message: string } | null {
  const { min, max } = limits;
  for (const day of [start, end]) {
    if (day === null) continue;
    if (min !== null && day < min) {
      const message = fill(strings.dateTooEarly, { date: formatNumeric(language, min) });
      return { flags: { rangeUnderflow: true }, message };
    }
    if (max !== null && day > max) {
      const message = fill(strings.dateTooLate, { date: formatNumeric(language, max) });
      return { flags: { rangeOverflow: true }, message };
    }
    if (!isAllowed(day, limits)) {
      return { flags: { customError: true }, message: strings.dateUnavailable };
    }
  }
  return null;
}
