import { isServer } from 'lit';

/** The element that has the focus, also when it is in a shadow root. */
export function deepActiveElement(): HTMLElement | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active === document.body ? null : (active as HTMLElement | null);
}

/** The parent on the screen: the slot of what is slotted, and the host of a shadow root. */
export const flatParent = (node: Node): Node | null =>
  (node as Element).assignedSlot ?? node.parentNode ?? (node as ShadowRoot).host ?? null;

/** Whether an element is inside of another one, also through shadow roots. */
export function holds(container: Node, element: Node): boolean {
  for (let node: Node | null = element; node; node = node.parentNode ?? (node as ShadowRoot).host) {
    if (node === container) return true;
  }
  return false;
}

let last: 'keyboard' | 'pointer' | undefined;

if (!isServer) {
  document.addEventListener('keydown', () => (last = 'keyboard'), true);
  document.addEventListener('pointerdown', () => (last = 'pointer'), true);
}

/** What people used last. `:focus-visible` always matches in a text field, so it does not tell. */
export const lastUsed = () => last;

/**
 * Options for moving the focus because of what people did: with a ring after a key, and without one
 * after a click. Browsers do not agree on it if the focus comes later, such as after an update.
 */
export const following = (): FocusOptions =>
  ({
    preventScroll: true,
    ...(last && { focusVisible: last === 'keyboard' }),
  }) as FocusOptions;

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

/**
 * Everything the Tab key stops at inside of an element, through slots and shadow roots. With `all`
 * also what only arrow keys reach, such as the other items of a list.
 */
export function tabbables(root: Element, all = false): HTMLElement[] {
  return [...flatTree(root)].filter(
    (element) =>
      element.matches(FOCUSABLE) &&
      !element.matches(':disabled') &&
      (all || element.tabIndex >= 0) &&
      element.checkVisibility({ visibilityProperty: true }),
  );
}

/**
 * Make a scrolling part work with the keyboard: if nothing in it takes the focus, it has to do that
 * itself. Call it when the content or the size has changed.
 */
export function reachable(scroller: HTMLElement) {
  const scrolls = scroller.scrollHeight > scroller.clientHeight + 1;
  if (scrolls && !tabbables(scroller).some((element) => element !== scroller))
    scroller.tabIndex = 0;
  else scroller.removeAttribute('tabindex');
}

/** Focus the element with `autofocus`, or else the first one that takes the focus. */
export function focusFirstIn(root: HTMLElement, options?: FocusOptions) {
  const wanted = [...flatTree(root)].find((element) => element.hasAttribute('autofocus'));
  (wanted ?? tabbables(root)[0] ?? root).focus(options);
}

/**
 * Whether a key belongs to an input method, such as one for Japanese. In Safari the Enter that takes
 * its text comes after the end of the composition, and only has this code.
 */
export const composes = (event: KeyboardEvent) => event.isComposing || event.keyCode === 229;
