/** The element that has the focus, also when it is in a shadow root. */
export function deepActiveElement(): HTMLElement | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active === document.body ? null : (active as HTMLElement | null);
}

const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]';

function* flatTree(node: Element): Generator<HTMLElement> {
  if (node instanceof HTMLElement) {
    if (node.inert || node.hidden) return;
    yield node;
  }
  const children =
    node instanceof HTMLSlotElement && node.assignedElements().length
      ? node.assignedElements()
      : (node.shadowRoot ?? node).children;
  for (const child of children) yield* flatTree(child);
}

/** Everything the Tab key stops at inside of an element, through slots and shadow roots. */
export function tabbables(root: Element): HTMLElement[] {
  return [...flatTree(root)].filter(
    (element) =>
      element.matches(FOCUSABLE) &&
      !element.matches(':disabled') &&
      element.tabIndex >= 0 &&
      element.checkVisibility({ visibilityProperty: true }),
  );
}

/** Focus the element with `autofocus`, or else the first one that takes the focus. */
export function focusFirstIn(root: HTMLElement, options?: FocusOptions) {
  const wanted = [...flatTree(root)].find((element) => element.hasAttribute('autofocus'));
  (wanted ?? tabbables(root)[0] ?? root).focus(options);
}
