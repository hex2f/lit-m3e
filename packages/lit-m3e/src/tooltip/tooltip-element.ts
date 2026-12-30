import type { PropertyValues, ReactiveElement } from 'lit';
import { composes, deepActiveElement, tabbables } from '../core/focus.js';
import { describe } from '../core/labels.js';
import { animate, isMoving, prefersReducedMotion } from '../core/motion.js';
import { AnchoredElement, moveEdge, swallowClick, type Side } from '../core/overlay.js';

/** Hover for this long before the first tooltip opens. From the official film. */
const SHOW_DELAY = 500;
/** A tooltip stays for a moment after the pointer or the focus has left. */
const HIDE_DELAY = 1500;
/** Touch and hold. */
const HOLD = 500;

/** Every tooltip in the document. One set of listeners serves all of them. */
const tooltips = new Set<TooltipElement>();

/** The one that is open. */
let shown: TooltipElement | null = null;
/** The pointer is on its anchor, or on the tooltip. */
let hovered: TooltipElement | null = null;
/** The keyboard focus is on its anchor, or in the tooltip. */
let focused: TooltipElement | null = null;
/** Closed by a press or by Escape. It stays closed until the pointer or the focus has left. */
let muted: TooltipElement | null = null;
/** The last input came from the keyboard. */
let keyboard = false;
/** What had the focus when the window lost it. Its return is not a reason to show anything. */
let away: HTMLElement | null = null;
let timer = 0;

/** The tooltip whose anchor or popup an event went through. The innermost one wins. */
function tooltipAt(path: EventTarget[]): TooltipElement | null {
  let found: TooltipElement | null = null;
  let depth = Infinity;
  for (const tooltip of tooltips) {
    for (const element of [tooltip, tooltip['source']]) {
      const index = element ? path.indexOf(element) : -1;
      if (index < 0 || index >= depth) continue;
      depth = index;
      found = tooltip;
    }
  }
  return found;
}

/** Opens with hover and focus, and closes again on its own. */
const isTransient = (tooltip: TooltipElement | null): tooltip is TooltipElement =>
  !!tooltip && tooltip['passive'];

const isEmpty = (tooltip: TooltipElement) => !tooltip.textContent?.trim();

/** Open or close after the pointer or the focus went somewhere else. */
function settle(immediately = false) {
  clearTimeout(timer);
  const wanted = [hovered, focused].find(
    (tooltip) => isTransient(tooltip) && tooltip !== muted && !isEmpty(tooltip),
  );
  if (wanted) {
    if (wanted === shown) return;
    // Next to an open tooltip the others open without a delay.
    if (immediately || isTransient(shown)) wanted.show();
    else timer = window.setTimeout(() => wanted.show(), SHOW_DELAY);
  } else if (isTransient(shown)) {
    timer = window.setTimeout(() => shown?.['dismiss']('timeout'), HIDE_DELAY);
  }
}

/** One at a time. */
function show(tooltip: TooltipElement) {
  if (shown && shown !== tooltip) shown.hide();
  shown = tooltip;
}

function hover(tooltip: TooltipElement | null) {
  if (tooltip === hovered) return;
  if (muted === hovered) muted = null;
  hovered = tooltip;
  tooltip?.['describeAnchor']();
  if (tooltip && focused !== tooltip) focused = null;
  settle();
}

/** The window and a shadow root can both hear an event. This is what it was for the first one. */
const heard = new WeakMap<Event, EventTarget>();

/**
 * The way of an event through the whole document, or nothing if it was here before. Between two
 * elements of a shadow root it ends at that root, and nobody outside hears it.
 */
function pathOf(event: Event): EventTarget[] | null {
  const path = event.composedPath();
  // For the window, what is in a closed root is its host.
  if (heard.get(event) === path[0]) return null;
  heard.set(event, path[0]!);
  const end = path.at(-1);
  let node = end instanceof ShadowRoot ? end.host : null;
  while (node) {
    path.push(node);
    const parent: Node | null = node.assignedSlot ?? node.parentNode;
    if (parent instanceof ShadowRoot) path.push(parent);
    node = (parent instanceof ShadowRoot ? parent.host : parent) as Element | null;
  }
  return path;
}

const onOver = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return;
  const path = pathOf(event);
  if (path) hover(tooltipAt(path));
};

const onOut = (event: PointerEvent) => {
  if (event.pointerType !== 'touch' && !event.relatedTarget) hover(null);
};

const onDown = (event: PointerEvent) => {
  keyboard = false;
  const path = event.composedPath();
  const tooltip = tooltipAt(path);
  if (tooltip && path.includes(tooltip)) return;
  clearTimeout(timer);
  muted = tooltip;
  if (isTransient(shown)) shown['dismiss']('outside');
  if (event.pointerType === 'touch' && isTransient(tooltip)) hold(tooltip, event);
};

/** Touch and hold opens a tooltip. */
function hold(tooltip: TooltipElement, { pointerId, clientX, clientY }: PointerEvent) {
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  let open = false;
  const fire = () => {
    clearTimeout(wait);
    open = true;
    swallowClick();
    muted = null;
    hovered = tooltip;
    tooltip['describeAnchor']();
    settle(true);
  };
  const wait = window.setTimeout(fire, HOLD);
  const release = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    clearTimeout(wait);
    // Windows asks for the context menu when the finger is lifted.
    setTimeout(() => listeners.abort(), open ? 100 : 0);
    if (hovered === tooltip) hover(null);
  };
  addEventListener('pointerup', release, options);
  addEventListener('pointercancel', release, options);
  addEventListener(
    'pointermove',
    (event) => {
      if (open || event.pointerId !== pointerId) return;
      if (Math.hypot(event.clientX - clientX, event.clientY - clientY) > 10) release(event);
    },
    options,
  );
  addEventListener(
    'contextmenu',
    (event) => {
      // The menu of a link stays: it has things that a tooltip cannot offer.
      if (event.composedPath().some((node) => node instanceof HTMLAnchorElement)) return;
      event.preventDefault();
      if (!open) fire();
    },
    options,
  );
}

const onFocusIn = (event: FocusEvent) => {
  const path = pathOf(event);
  if (!path) return;
  if (path[0] === away) {
    away = null;
    return;
  }
  away = null;
  const tooltip = tooltipAt(path);
  // A persistent one closes when people go on with something else.
  if (keyboard && shown && !shown['passive'] && tooltip !== shown) shown['dismiss']('outside');
  const next = keyboard ? tooltip : null;
  if (next === focused) return;
  if (muted === focused) muted = null;
  focused = next;
  next?.['describeAnchor']();
  settle(true);
};

const onFocusOut = (event: FocusEvent) => {
  if (event.relatedTarget || !focused) return;
  if (muted === focused) muted = null;
  focused = null;
  settle();
};

const onKeyDown = (event: KeyboardEvent) => {
  if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
  keyboard = true;
  if (event.defaultPrevented) return;
  if (event.key === 'Escape') {
    if (composes(event)) return;
    clearTimeout(timer);
    const tooltip = shown;
    if (!isTransient(tooltip) || !tooltip['dismiss']('escape')) return;
    muted = tooltip;
    // Only the tooltip, not the dialog around it.
    event.preventDefault();
    event.stopPropagation();
  } else if (event.key === 'Tab' && !event.shiftKey) {
    // Go on inside of the tooltip. Browsers skip it if the anchor has a shadow root.
    const source = shown?.['source'];
    const popup = shown?.['popup'];
    if (!source || !popup || !event.composedPath().includes(source)) return;
    const [first] = tabbables(popup);
    if (!first) return;
    event.preventDefault();
    first.focus();
  } else if (event.key === 'Enter' || event.key === ' ') {
    const tooltip = tooltipAt(event.composedPath());
    if (!isTransient(tooltip) || event.composedPath().includes(tooltip)) return;
    clearTimeout(timer);
    muted = tooltip;
    if (shown === tooltip) tooltip['dismiss']('outside');
  }
};

const onBlur = (event: FocusEvent) => {
  if (event.target === window) away = deepActiveElement();
};

const LISTENERS = {
  pointerover: onOver,
  pointerout: onOut,
  pointerdown: onDown,
  focusin: onFocusIn,
  focusout: onFocusOut,
  keydown: onKeyDown,
  blur: onBlur,
} as unknown as Record<string, EventListener>;

function listen(on: boolean) {
  for (const [type, listener] of Object.entries(LISTENERS)) {
    if (on) addEventListener(type, listener, true);
    else removeEventListener(type, listener, true);
  }
}

/** Hear what does not leave a shadow root. The listeners are the same ones, and go with it. */
function listenIn(node: Node) {
  const root = node.getRootNode();
  if (!(root instanceof ShadowRoot)) return;
  root.addEventListener('pointerover', onOver as EventListener, true);
  root.addEventListener('focusin', onFocusIn as EventListener, true);
}

/** What the plain and the rich tooltip have in common: when they open, how they move, and ARIA. */
export abstract class TooltipElement extends AnchoredElement {
  protected override get passive() {
    return true;
  }

  protected override get clickToToggle() {
    return !this.passive;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!tooltips.size) listen(true);
    tooltips.add(this);
    listenIn(this);
    if (this.hasUpdated) this.describeAnchor();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    // It may only have gone to another place, and is still open there.
    if (this.isConnected) return;
    tooltips.delete(this);
    if (!tooltips.size) listen(false);
    if (hovered === this) hovered = null;
    if (focused === this) focused = null;
    if (muted === this) muted = null;
    if (shown === this) shown = null;
    this.#release();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'tooltip' });
  }

  #described: HTMLElement | null = null;
  #label: string | null = null;

  /** The name of the anchor without the tooltip. Text inside of icons is not a name. */
  #nameOf(anchor: HTMLElement): string {
    const label = anchor.getAttribute('aria-label');
    if (label && label !== this.#label) return label;
    if (anchor.hasAttribute('aria-labelledby') || anchor.matches('input, select, textarea'))
      return ' ';
    let text = '';
    const read = (node: Node): void => {
      if (node instanceof Text) text += node.data;
      else if (
        node instanceof Element &&
        node !== this &&
        !node.matches('m3e-icon, svg, [aria-hidden="true"], [hidden]')
      )
        node.childNodes.forEach(read);
    };
    anchor.childNodes.forEach(read);
    return text.trim() || anchor.querySelector('img')?.alt || '';
  }

  protected override describeAnchor() {
    const { source } = this;
    if (this.#described && this.#described !== source) this.#release();
    if (!source) return;
    listenIn(source);
    this.#described = source;
    const text = this.textContent!.trim().replace(/\s+/g, ' ');
    const name = this.#nameOf(source);
    if (!name && text) {
      // An icon button without a label is named by its tooltip.
      describe(source, this, false);
      if (text === this.#label) return;
      this.#label = text;
      source.setAttribute('aria-label', text);
      // A link renders its label inside.
      (source as Partial<ReactiveElement>).requestUpdate?.();
    } else {
      if (this.#label !== null && source.getAttribute('aria-label') === this.#label)
        source.removeAttribute('aria-label');
      this.#label = null;
      // The same words twice help nobody.
      describe(source, this, !!text && name !== text);
    }
  }

  #release() {
    const anchor = this.#described;
    if (!anchor) return;
    describe(anchor, this, false);
    if (this.#label !== null && anchor.getAttribute('aria-label') === this.#label)
      anchor.removeAttribute('aria-label');
    this.#label = null;
    this.#described = null;
  }

  protected override enter(popup: HTMLElement) {
    show(this);
    const { source } = this;
    // Without an edge, as around text, it keeps a larger distance.
    const bare = !!source && getComputedStyle(source).display === 'inline';
    popup.toggleAttribute('data-bare', bare);
    return this.#move(popup, true);
  }

  protected override exit(popup: HTMLElement) {
    if (shown === this) shown = null;
    return this.#move(popup, false);
  }

  /** It opens away from the anchor, and folds back to it. The text stays in place. */
  #move(popup: HTMLElement, open: boolean) {
    const container = popup.firstElementChild as HTMLElement;
    const [surface, content] = container.children as unknown as [HTMLElement, HTMLElement];
    const side: Side = this.detectSide(popup);
    const size = /top|bottom/.test(side) ? container.offsetHeight : container.offsetWidth;
    const [from, to] = open ? [size, 0] : [0, size];
    const shape = moveEdge(
      surface,
      content,
      side,
      [isMoving(content, 'clip-path') ? null : from, to],
      { spring: 'fast-spatial' },
    );
    // It opens from nothing, so it only fades in if it does not move, or if it was fading out.
    const fading = isMoving(container, 'opacity');
    if (open && !fading && !prefersReducedMotion()) return shape;
    const fade = animate(
      container,
      { opacity: [fading ? null : open ? 0 : 1, open ? 1 : 0] },
      { spring: 'fast-effects', essential: true },
    );
    return open ? shape : fade;
  }
}
