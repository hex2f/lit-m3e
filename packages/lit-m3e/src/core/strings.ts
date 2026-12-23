import { isServed } from './slots.js';

/**
 * Words the components say on their own, mostly labels for screen readers. Everything else comes
 * from slots and properties.
 */
const strings = {
  back: 'Back',
  cancel: 'Cancel',
  characters: '{n} characters entered',
  charactersOf: '{n} of {max} characters entered',
  chooseDate: 'Choose date',
  chooseMonth: 'Choose month',
  chooseYear: 'Choose year',
  clear: 'Clear',
  close: 'Close',
  collapse: 'Collapse',
  date: 'Date',
  dateFormat: 'Use the format {format}',
  dateOrder: 'The end is before the start',
  dateTooEarly: 'Choose {date} or later',
  dateTooLate: 'Choose {date} or earlier',
  dateUnavailable: 'This date is not available',
  decrease: 'Decrease',
  dialHour: 'Hour {n} of 12',
  dialHour24: 'Hour {n}',
  dialMinute: 'Minute {n} of 60',
  dragHandle: 'Drag handle',
  endDate: 'End date',
  enterDate: 'Enter date',
  enterDates: 'Enter dates',
  error: 'Error',
  hidePassword: 'Hide password',
  hour: 'Hour',
  increase: 'Increase',
  loading: 'Loading',
  menu: 'Menu',
  minute: 'Minute',
  more: 'More',
  navigation: 'Navigation',
  newNotification: 'New notification',
  next: 'Next',
  nextMonth: 'Next month',
  nextYear: 'Next year',
  noResults: 'No results',
  numberRange: 'Enter a number from {min} to {max}',
  ok: 'OK',
  positionOf: '{n} of {total}',
  previous: 'Previous',
  previousMonth: 'Previous month',
  previousYear: 'Previous year',
  rangeEnd: 'End',
  rangeStart: 'Start',
  remove: 'Remove',
  reorder: 'Reorder {name}',
  resultsAvailable: 'Results available',
  save: 'Save',
  search: 'Search',
  selectDate: 'Select date',
  selectDates: 'Select dates',
  selectTime: 'Select time',
  selectedDate: 'Selected date',
  showItems: 'Show items of {name}',
  showPassword: 'Show password',
  startDate: 'Start date',
  switchToCalendar: 'Switch to calendar',
  switchToText: 'Switch to text input',
  timeTooEarly: 'Choose {time} or later',
  timeTooLate: 'Choose {time} or earlier',
  today: 'Today',
  toggleDial: 'Toggle dial picker',
  toggleInput: 'Toggle input picker',
  toggleScroll: 'Toggle scroll picker',
  unknownValue: 'This value is not in the list',
};

export type Strings = typeof strings;

/**
 * Translate the built-in words, once at start, before the components render.
 *
 * ```ts
 * setStrings({ close: 'Stäng', remove: 'Ta bort' });
 * ```
 */
export function setStrings(translations: Partial<Strings>) {
  Object.assign(strings, translations);
}

export { strings };

/** Put values into a text with placeholders: `fill('Hour {n} of 12', { n: 7 })`. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));

/** The language that applies to an element, also from outside of the shadow roots around it. */
export function languageOf(element: Element): string {
  let node: Element | null = element;
  while (node) {
    const lang = node.closest('[lang]')?.getAttribute('lang');
    if (lang) return lang;
    const root: Node = node.getRootNode();
    node = root instanceof ShadowRoot ? root.host : null;
  }
  return document.documentElement.lang || navigator.language;
}

/** The language to render in. A server does not know the one of the page and writes English. */
export const renderLanguageOf = (element: Element) =>
  isServed(element) ? 'en' : languageOf(element);
