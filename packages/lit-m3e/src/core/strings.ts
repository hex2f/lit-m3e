/**
 * Words the components say on their own, mostly labels for screen readers. Everything else comes
 * from slots and properties.
 */
const strings = {
  back: 'Back',
  cancel: 'Cancel',
  clear: 'Clear',
  close: 'Close',
  decrease: 'Decrease',
  dragHandle: 'Drag handle',
  increase: 'Increase',
  loading: 'Loading',
  menu: 'Menu',
  more: 'More',
  next: 'Next',
  ok: 'OK',
  previous: 'Previous',
  remove: 'Remove',
  search: 'Search',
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

/** The language that applies to an element. */
export const languageOf = (element: Element): string =>
  element.closest('[lang]')?.getAttribute('lang') ||
  document.documentElement.lang ||
  navigator.language;
