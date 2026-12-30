const INTERACTIVE =
  'a[href], button, input, select, textarea, summary, label, audio[controls], video[controls], [tabindex], [contenteditable]';

const acts = (element: Element) =>
  element.matches(INTERACTIVE) ||
  // Our own controls, and most others: only controls can be disabled.
  ('disabled' in element && !(element instanceof HTMLLinkElement));

/** Whether an element, or one inside of it, does something on its own when people click it. */
export const isInteractive = (element: Element): boolean =>
  acts(element) || [...element.children].some(isInteractive);

/** Whether an event belongs to a control between its target and the element that listens. */
export function hitsControl(event: Event, listener: Element): boolean {
  for (const node of event.composedPath()) {
    if (node === listener) return false;
    // What is in the shadow of the listener is its own business.
    if (node instanceof Element && node.getRootNode() !== listener.shadowRoot && acts(node)) {
      return true;
    }
  }
  return false;
}

/** Whether there is a control inside of an element at a point of the window, also below others. */
export function hasControlAt(element: Element, x: number, y: number): boolean {
  const root = element.getRootNode() as Document | ShadowRoot;
  return root
    .elementsFromPoint(x, y)
    .some(
      (node) =>
        node !== element &&
        element.contains(node) &&
        (acts(node) || node.shadowRoot?.elementsFromPoint(x, y).some(acts)),
    );
}

/**
 * Whether an element does something shows once it is defined. Calls back when that has changed.
 * `seen` keeps the names that are waited for already.
 */
export function whenDefined(elements: Element[], seen: Set<string>, callback: () => void) {
  for (const element of elements) {
    for (const { localName } of [element, ...element.querySelectorAll(':not(:defined)')]) {
      if (!localName.includes('-') || customElements.get(localName) || seen.has(localName))
        continue;
      seen.add(localName);
      void customElements.whenDefined(localName).then(callback);
    }
  }
}
