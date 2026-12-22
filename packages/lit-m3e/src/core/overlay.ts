import { isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { flag, M3eElement } from './element.js';
import {
  composes,
  deepActiveElement,
  flatParent,
  focusFirstIn,
  following,
  holds,
} from './focus.js';
import type { MotionHandle } from './motion.js';
import type { Side } from './overlay-motion.js';
import overlay from './overlay.css';

export * from './overlay-motion.js';

/** Why an overlay closes. */
export type CloseReason =
  /** Escape, or the back gesture on Android. */
  | 'escape'
  /** A press outside. */
  | 'outside'
  /** A choice inside, such as a menu item or a dialog button. */
  | 'action'
  /** A swipe that threw it away. */
  | 'swipe'
  /** Its time was over. */
  | 'timeout'
  /** The `open` property or `hide()`. */
  | 'api';

/** `open`, `opened`, `close` and `closed`. They do not bubble. */
export class OverlayEvent extends Event {
  constructor(
    type: 'open' | 'opened' | 'close' | 'closed',
    /** Why it closes. */
    readonly reason?: CloseReason,
    init?: EventInit,
  ) {
    super(type, init);
  }
}

// Open overlays, the last one on top. A press outside closes all above the one that was hit.
const stack: OverlayElement[] = [];

/**
 * Close what a press is outside of. Returns whether the overlays below are asked too. The scrim of
 * a modal does not close it if the press has already closed something above.
 */
function pressOn(layer: OverlayElement, path: EventTarget[], above: boolean): boolean {
  const popup = layer['popup'];
  const source = layer['source'];
  const modal = layer['modal'];
  const closes = layer['dismissible'].outside;
  if (!popup || (source && path.includes(source))) return false;
  if (path.includes(popup)) {
    // A modal fills the screen. A press on its scrim is outside.
    const target = path[0] as Element;
    const scrim =
      modal &&
      (target === popup ||
        (target.classList?.contains('scrim') && target.getRootNode() === popup.getRootNode()));
    if (scrim && closes && !above && layer['dismiss']('outside')) swallowClick();
    return false;
  }
  if (modal) return false;
  if (closes) layer['dismiss']('outside');
  return true;
}

function pressed(event: PointerEvent) {
  const path = event.composedPath();
  let above = false;
  for (const layer of stack.toReversed()) {
    const { open } = layer;
    if (!pressOn(layer, path, above)) return;
    above ||= open && !layer.open;
  }
}

/** The current press of Escape has done its work. */
let escaped = false;

/**
 * Escape, or the back gesture. It is for the overlay on top. A modal that it does not close keeps
 * it from what is below.
 */
function onEscape() {
  if (escaped) return;
  // All watchers that were made without a click in between hear the same press.
  escaped = true;
  setTimeout(() => (escaped = false));
  const top = stack.findLast((layer) => layer['modal'] || layer['dismissible'].escape);
  if (top?.['dismissible'].escape) top['dismiss']('escape');
}

const hasCloseWatcher = () => typeof CloseWatcher !== 'undefined';

/** For browsers without `CloseWatcher`. */
function onKeydown(event: KeyboardEvent) {
  // While composing, the key is for the input method.
  if (event.key !== 'Escape' || event.defaultPrevented || composes(event)) return;
  event.preventDefault();
  onEscape();
}

function layerAdded(layer: OverlayElement) {
  if (!stack.length) {
    document.addEventListener('pointerdown', pressed, true);
    if (!hasCloseWatcher()) document.addEventListener('keydown', onKeydown);
  }
  stack.push(layer);
  for (const listener of watchers) listener();
}

function layerRemoved(layer: OverlayElement) {
  const index = stack.indexOf(layer);
  if (index < 0) return;
  stack.splice(index, 1);
  if (!stack.length) {
    document.removeEventListener('pointerdown', pressed, true);
    document.removeEventListener('keydown', onKeydown);
  }
  for (const listener of watchers) listener();
}

const watchers = new Set<() => void>();

/** Hear when overlays open and close. Returns the function that stops it. */
export function watchLayers(listener: () => void): () => void {
  watchers.add(listener);
  return () => watchers.delete(listener);
}

/**
 * The `<dialog>` of the modal on top, also if it is not one of this library. Everything outside of
 * it is inert, also in the top layer.
 */
export function topModal(): HTMLElement | null {
  // Only the browser knows the order. It finds nothing that is inert.
  const [x, y] = [innerWidth / 2, innerHeight / 2];
  let hit = document.elementFromPoint(x, y);
  for (let inner = hit; inner; hit = inner) {
    inner = hit!.shadowRoot?.elementFromPoint(x, y) ?? null;
    if (inner?.getRootNode() !== hit!.shadowRoot) break;
  }
  for (let node: Node | null = hit; node; node = flatParent(node)) {
    if (node instanceof HTMLDialogElement && node.matches(':modal')) return node;
  }
  return stack.findLast((layer) => layer['modal'])?.['popup'] ?? null;
}

/** The release of the current press is not a click: it closed a modal, or was held for long. */
export function swallowClick() {
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  const stop = () => listeners.abort();
  const swallow = (event: Event) => {
    if (!event.isTrusted) return;
    event.stopPropagation();
    event.preventDefault();
  };
  addEventListener('click', swallow, options);
  // It would take the focus.
  addEventListener('mousedown', swallow, options);
  // After a touch the click takes a moment to arrive.
  addEventListener('pointerup', () => setTimeout(stop, 100), options);
  for (const type of ['pointercancel', 'pointerdown', 'keydown']) {
    addEventListener(type, stop, options);
  }
}

let locks = 0;
let unlocked: { overflow: string; gutter: string };

/** Keep the page behind a modal from scrolling, without a jump when its scroll bar goes away. */
function lockScroll(on: boolean) {
  const { style, clientWidth } = document.documentElement;
  if (on && locks++ === 0) {
    unlocked = { overflow: style.overflow, gutter: style.scrollbarGutter };
    if (clientWidth < innerWidth) style.scrollbarGutter = 'stable';
    style.overflow = 'hidden';
  } else if (!on && --locks === 0) {
    style.overflow = unlocked.overflow;
    style.scrollbarGutter = unlocked.gutter;
  }
}

type Mode = 'modal' | 'popover' | 'inline';

/**
 * Render what is inside of a popup, if it was created or changed together with it. Its size is what
 * the motion begins or ends with.
 */
function renderContent(root: ParentNode) {
  for (const element of root.querySelectorAll('*')) {
    if (!(element instanceof M3eElement) || !element.isUpdatePending) continue;
    // Another overlay comes after this one, and takes no room.
    if (element instanceof OverlayElement) continue;
    element['performUpdate']();
    if (element.shadowRoot) renderContent(element.shadowRoot);
  }
}

/** The overlay that something is in, also through shadow roots. */
function overlayAround(node: Node): OverlayElement | null {
  for (let at: Node | null = node; at; at = flatParent(at)) {
    if (at instanceof OverlayElement) return at;
  }
  return null;
}

/**
 * Base class of everything that opens on top of the page.
 *
 * It keeps `open`, the top layer, focus, dismissal and events in line. A subclass renders a
 * `.popup`, says how it moves in and out, and can turn around at any point of the motion.
 *
 * The browser's own light dismiss is not used, because it closes at once and leaves no time for an
 * exit.
 *
 * A click on anything inside with `data-close` closes it.
 */
export abstract class OverlayElement extends M3eElement {
  static override styles: CSSResultGroup = [overlay];

  /** Whether it is open. */
  @property(flag) open = false;

  @query('.popup') protected readonly popup!: HTMLElement | null;

  /** Blocks the page behind it. The popup has to be a `<dialog>`. */
  protected get modal() {
    return false;
  }

  /** Part of the page and not on top of it, like a standard sheet. The popup is a `<dialog>`. */
  protected get inline() {
    return false;
  }

  /**
   * Only shows something, like a tooltip. It leaves the focus alone, and Escape and a press outside
   * are for what is below.
   */
  protected get passive() {
    return false;
  }

  /** Keeps the page behind it from scrolling. */
  protected get locksScroll() {
    return this.modal;
  }

  /** Which user actions close it. */
  protected get dismissible(): { escape: boolean; outside: boolean } {
    return { escape: true, outside: true };
  }

  /** What the popup is placed next to. */
  protected get source(): HTMLElement | null {
    return null;
  }

  /** Start the entrance. The popup is visible and in its final place. */
  protected abstract enter(popup: HTMLElement): MotionHandle | void;

  /** Start the exit. The popup is hidden when it has finished. */
  protected abstract exit(popup: HTMLElement): MotionHandle | void;

  /** Move the focus into the popup after it opened. By default only modals do. */
  protected focusInside(popup: HTMLElement) {
    if (this.modal) focusFirstIn(popup, following());
  }

  /** Open it. The same as `open = true`. */
  show() {
    this.open = true;
  }

  /** Close it. The same as `open = false`. A listener for `close` cannot keep it open. */
  hide(reason: CloseReason = 'api') {
    if (!this.open) return;
    this.#reason = reason;
    this.open = false;
  }

  /** How it is on the screen, also while it leaves. */
  #mode: Mode | null = null;
  /** The value of `open` that it has acted on. */
  #active = false;
  #locked = false;
  #run = 0;
  #reason: CloseReason = 'api';
  #announced = false;
  /** What had the focus before, and the same for the overlays that this one was opened from. */
  #before: HTMLElement[] = [];
  #watcher: CloseWatcher | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const path = event.composedPath();
      const at = path.findIndex((node) => (node as Element).hasAttribute?.('data-close'));
      // The button may belong to another overlay inside of this one.
      if (at < 0 || path.slice(at).find((node) => node instanceof OverlayElement) !== this) return;
      this.closeWith((path[at] as Element).getAttribute('data-close')!);
    });
  }

  /** Something with `data-close` was clicked. */
  protected closeWith(_value: string) {
    this.dismiss('action');
  }

  /** Close because of the user. A listener can cancel it. Returns whether it closes. */
  protected dismiss(reason: CloseReason): boolean {
    if (!this.open) return false;
    if (!this.dispatchEvent(new OverlayEvent('close', reason, { cancelable: true }))) return false;
    this.#announced = true;
    this.hide(reason);
    return true;
  }

  override connectedCallback() {
    super.connectedCallback();
    // It was moved. That takes it off the top layer.
    if (this.#mode) this.#switch();
    else if (this.hasUpdated && this.open) this.#enter();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    // While it is moved, it is connected already.
    if (!this.#mode || this.isConnected) return;
    const lost = !this.passive && !this.inline && !deepActiveElement();
    this.#hidden();
    if (lost) this.#giveBack();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.open !== this.#active) {
      // What is a part of the page from the start does not move in.
      if (this.open) this.#enter(this.inline && changed.get('open') === undefined);
      else this.#leave();
      return;
    }
    // It may have been closed and opened again in the meantime.
    this.#reason = 'api';
    this.#announced = false;
    if (this.#active && this.#mode !== this.#wanted) this.#switch();
  }

  get #wanted(): Mode {
    return this.inline ? 'inline' : this.modal ? 'modal' : 'popover';
  }

  #present(popup: HTMLElement, mode: Mode) {
    if (this.#mode) this.#retract(popup);
    this.#mode = mode;
    this.#locked = this.#active && this.locksScroll && mode !== 'inline';
    if (this.#locked) lockScroll(true);
    if (mode === 'inline') {
      (popup as HTMLDialogElement).open = true;
    } else if (mode === 'modal') {
      // Escape goes through the close watcher below, for a proper exit.
      popup.setAttribute('closedby', 'none');
      popup.oncancel = (event) => event.preventDefault();
      (popup as HTMLDialogElement).showModal();
    } else {
      popup.popover = 'manual';
      popup.showPopover({ source: this.source ?? undefined } as ShowPopoverOptions);
    }
  }

  #retract(popup: HTMLElement | null) {
    this.#mode = null;
    if (this.#locked) lockScroll(false);
    this.#locked = false;
    if (popup?.matches(':popover-open')) popup.hidePopover();
    if (!(popup instanceof HTMLDialogElement)) return;
    popup.popover = null;
    popup.close();
  }

  /** Give the focus to what had it before. If that has gone, to what it was opened from. */
  #giveBack() {
    for (const element of this.#before) {
      element.focus(following());
      const active = deepActiveElement();
      if (active && holds(element, active)) return;
    }
  }

  /** It was moved, or became modal, or stopped being it. Show it again as it was. */
  #switch() {
    const popup = this.popup!;
    const active = deepActiveElement();
    layerRemoved(this);
    this.#unwatch();
    this.#present(popup, this.#active ? this.#wanted : this.#mode!);
    if (!this.#active) return;
    this.#join();
    if (active && (holds(this, active) || !this.modal)) active.focus({ preventScroll: true });
    else this.focusInside(popup);
  }

  #join() {
    this.popup!.inert = false;
    if (this.passive || this.inline) return;
    layerAdded(this);
    this.#watch();
  }

  #enter(still = false) {
    const { popup } = this;
    if (!popup || !this.isConnected) return;
    const run = ++this.#run;
    this.#active = true;
    this.#reason = 'api';
    this.#announced = false;
    if (!this.#mode) {
      this.setState('shown', true);
      // Safari does not focus a native button on click.
      const before = deepActiveElement() ?? this.source;
      const around = before && overlayAround(before);
      this.#before = before ? [before, ...(around ? around.#before : [])] : [];
    }
    if (this.#mode !== this.#wanted) this.#present(popup, this.#wanted);
    renderContent(this);
    renderContent(this.shadowRoot!);
    this.#join();
    this.dispatchEvent(new OverlayEvent('open'));
    const motion = still ? undefined : this.enter(popup);
    this.focusInside(popup);
    Promise.resolve(motion?.finished).then(() => {
      if (run === this.#run) this.dispatchEvent(new OverlayEvent('opened'));
    });
  }

  #leave() {
    const popup = this.popup!;
    const run = ++this.#run;
    const reason = this.#reason;
    this.#active = false;
    this.#unwatch();
    if (!this.#announced) this.dispatchEvent(new OverlayEvent('close', reason));
    // The user goes on before the exit is over: the page is free, and has the focus again.
    const active = deepActiveElement();
    const inside = active ? holds(this, active) : !this.passive && !this.inline;
    const stays = this.inline && this.passive;
    const modal = this.#mode === 'modal';
    if (modal) this.#present(popup, 'popover');
    layerRemoved(this);
    if (!stays && inside && (modal || reason !== 'outside')) this.#giveBack();
    popup.inert = true;
    const motion = this.exit(popup);
    Promise.resolve(motion?.finished).then(() => {
      // It may have been opened again, or removed.
      if (run !== this.#run) return;
      this.#hidden();
      this.dispatchEvent(new OverlayEvent('closed', reason));
    });
  }

  #hidden() {
    const { popup } = this;
    this.#active = false;
    this.setState('shown', false);
    this.#run++;
    this.#unwatch();
    layerRemoved(this);
    if (popup) popup.inert = false;
    this.#retract(popup);
  }

  #watch() {
    this.#unwatch();
    if ((!this.dismissible.escape && !this.modal) || !hasCloseWatcher()) return;
    this.#watcher = new CloseWatcher();
    this.#watcher.onclose = () => {
      this.#watcher = null;
      onEscape();
      // A watcher works once.
      if (this.open) this.#watch();
    };
  }

  #unwatch() {
    const watcher = this.#watcher;
    this.#watcher = null;
    if (!watcher) return;
    watcher.onclose = null;
    watcher.destroy();
  }
}

/**
 * Where a popup goes. It flips to the other side if it does not fit. `corner` is below and after
 * the anchor and touches its corner, which is where a rich tooltip goes.
 */
export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'start'
  | 'start-start'
  | 'start-end'
  | 'end'
  | 'end-start'
  | 'end-end'
  | 'corner';

type Anchored = HTMLElement & { anchorElement: HTMLElement | null };

/**
 * Listens to the anchor of a popup from the root around it, so that the anchor can appear later, or
 * be replaced by a framework.
 */
export class AnchorEvents {
  readonly #popup: Anchored;
  readonly #listeners: [type: string, listener: (event: Event) => void][];
  #root: Node | null = null;

  constructor(popup: Anchored, listeners: Record<string, (event: Event) => void>) {
    this.#popup = popup;
    this.#listeners = Object.entries(listeners);
  }

  /** Call it when the popup or the anchor may be in another place. */
  update() {
    const { isConnected, anchorElement } = this.#popup;
    const root = isConnected ? (anchorElement ?? this.#popup).getRootNode() : null;
    if (root === this.#root) return;
    for (const [type, listener] of this.#listeners) {
      this.#root?.removeEventListener(type, listener);
      root?.addEventListener(type, listener);
    }
    this.#root = root;
  }
}

/** Base class of popups next to an anchor: menus, rich tooltips, pickers. */
export abstract class AnchoredElement extends OverlayElement {
  /** `id` of the element that it belongs to. A click there opens and closes it. */
  @property() anchor = '';

  /** The element it belongs to. For frameworks, and for an anchor in another shadow root. */
  @property({ attribute: false }) anchorElement: HTMLElement | null = null;

  /** Where it opens. It flips if there is no room. */
  @property() placement: Placement = 'bottom-start';

  /** The placement in use, if a subclass knows better than the browser when to flip. */
  protected get placed(): Placement {
    return this.placement;
  }

  /** `aria-haspopup` of the anchor. `null` leaves the anchor alone. */
  protected get popupRole(): string | null {
    return null;
  }

  /** Whether a click on the anchor toggles it. */
  protected get clickToToggle() {
    return true;
  }

  protected override get source(): HTMLElement | null {
    if (this.anchorElement) return this.anchorElement;
    if (!this.anchor) return null;
    return (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.anchor) ?? null;
  }

  /** The side of the anchor on which it opened. */
  protected side: Side = 'bottom';

  readonly #click = (event: Event) => {
    const { source } = this;
    if (!source || event.defaultPrevented || !event.composedPath().includes(source)) return;
    if (this.clickToToggle) {
      if (this.open) this.dismiss('action');
      else this.show();
    }
  };

  /** What it listens to around its anchor. */
  protected get anchorListeners(): Record<string, (event: Event) => void> {
    return { click: this.#click };
  }

  #anchorEvents?: AnchorEvents;

  override connectedCallback() {
    super.connectedCallback();
    (this.#anchorEvents ??= new AnchorEvents(this, this.anchorListeners)).update();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#anchorEvents?.update();
    this.#attend();
  }

  protected override updated(changed: PropertyValues) {
    if (changed.has('anchorElement')) this.#anchorEvents?.update();
    if (this.popup) this.popup.dataset.placement = this.placed;
    this.describeAnchor();
    super.updated(changed);
    this.#attend();
  }

  #attended: HTMLElement | null = null;
  // The first one is in time for the same frame, but knows nothing about anchors in a line of text.
  #presence: (ResizeObserver | IntersectionObserver)[] = [];

  /** Without its anchor it has no place. It disappears when that is removed or hidden. */
  #attend() {
    const source = this.open && this.isConnected ? this.source : null;
    if (source === this.#attended) return;
    this.#attended = source;
    for (const observer of this.#presence.splice(0)) observer.disconnect();
    if (!source?.getClientRects().length) return;
    const check = async () => {
      if (!this.open || source.getClientRects().length) return;
      this.hide();
      await this.updateComplete;
      for (const motion of this.popup!.getAnimations({ subtree: true })) motion.finish();
    };
    this.#presence.push(new ResizeObserver(check), new IntersectionObserver(check));
    for (const observer of this.#presence) observer.observe(source);
  }

  /** Tell assistive technology what the anchor opens. */
  protected describeAnchor() {
    const { source, popup, popupRole } = this;
    if (!source || !popupRole) return;
    source.setAttribute('aria-haspopup', popupRole);
    source.setAttribute('aria-expanded', String(this.open));
    source.ariaControlsElements = this.open && popup ? [popup] : null;
  }

  /** Find out on which side the browser has placed the popup. Call it at the start of `enter`. */
  protected detectSide(popup: HTMLElement): Side {
    const { source } = this;
    if (!source) return this.side;
    const p = popup.getBoundingClientRect();
    const a = source.getBoundingClientRect();
    const distances: [Side, number][] = [
      ['bottom', p.top - a.bottom],
      ['top', a.top - p.bottom],
      ['right', p.left - a.right],
      ['left', a.left - p.right],
    ];
    this.side = distances.reduce((best, next) => (next[1] > best[1] ? next : best))[0];
    return this.side;
  }
}

/**
 * Keep `--_keyboard` on a popup at the height of the on-screen keyboard. Browsers lay the page out
 * as if the keyboard was not there. Returns the function that stops it.
 */
export function followKeyboard(
  popup: HTMLElement,
  onChange?: (height: number) => void,
): () => void {
  const { visualViewport: view } = window;
  if (!view) return () => {};
  const update = () => {
    // While the page is zoomed the difference has another reason.
    const covered = view.scale > 1.01 ? 0 : innerHeight - view.height - view.offsetTop;
    const height = Math.max(0, Math.round(covered));
    popup.style.setProperty('--_keyboard', `${height}px`);
    onChange?.(height);
  };
  update();
  view.addEventListener('resize', update);
  view.addEventListener('scroll', update);
  return () => {
    view.removeEventListener('resize', update);
    view.removeEventListener('scroll', update);
  };
}
