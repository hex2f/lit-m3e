let count = 0;

/** Put an element on the list of descriptions of another one, or take it off. */
export function describe(target: Element, by: Element, on: boolean) {
  if (on) by.id ||= `${by.localName}-${(count += 1)}`;
  const list = target.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? [];
  if (!by.id || list.includes(by.id) === on) return;
  const next = on ? [...list, by.id] : list.filter((id) => id !== by.id);
  if (next.length) target.setAttribute('aria-describedby', next.join(' '));
  else target.removeAttribute('aria-describedby');
}

const own = new WeakMap<Element, string>();

/**
 * Name an element after its `<label>`s with `aria-labelledby`.
 *
 * Browsers do that on their own for form-associated elements, but test tools (`getByRole`) and
 * accessibility checkers only look at the attributes. A name that the user gave stays.
 */
export function nameByLabels(element: HTMLElement, labels: NodeList) {
  const current = element.getAttribute('aria-labelledby');
  if (current !== null && current !== own.get(element)) return;
  const ids = element.hasAttribute('aria-label')
    ? ''
    : ([...labels] as HTMLElement[])
        .map((label) => (label.id ||= `m3e-label-${(count += 1)}`))
        .join(' ');
  if (ids === (current ?? '')) return;
  if (ids) element.setAttribute('aria-labelledby', ids);
  else element.removeAttribute('aria-labelledby');
  own.set(element, ids);
}
