import { type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { flag, M3eElement } from './element.js';
import { deepActiveElement, focusFirstIn } from './focus.js';
import { animate, isMoving, type MotionHandle } from './motion.js';
import overlay from './overlay.css';

/** Why an overlay closes. */
export type CloseReason =
  /** Escape, or the back gesture on Android. */
  | 'escape'
  /** A press outside. */
  | 'outside'
  /** A choice inside, such as a menu item or a dialog button. */
  | 'action'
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

function pressed(event: PointerEvent) {
  const path = event.composedPath();
  for (const layer of stack.toReversed()) {
    if (!layer['pressOutside'](path)) return;
  }
}

function layerAdded(layer: OverlayElement) {
  if (!stack.length) document.addEventListener('pointerdown', pressed, true);
  stack.push(layer);
}

function layerRemoved(layer: OverlayElement) {
  const index = stack.indexOf(layer);
  if (index >= 0) stack.splice(index, 1);
  if (!stack.length) document.removeEventListener('pointerdown', pressed, true);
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

/**
 * Base class of everything that opens on top of the page.
 *
 * It keeps `open`, the top layer, focus, dismissal and events in line. A subclass renders a
 * `.popup`, says how it moves in and out, and can turn around at any point of the motion.
 *
 * The browser's own light dismiss is not used, because it closes at once and leaves no time for an
 * exit.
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
    if (this.modal) focusFirstIn(popup, { preventScroll: true });
  }

  show() {
    this.open = true;
  }

  hide(reason: CloseReason = 'api') {
    this.#reason = reason;
    this.open = false;
  }

  #shown = false;
  #run = 0;
  #reason: CloseReason = 'api';
  #announced = false;
  #before: HTMLElement | null = null;
  #watcher: CloseWatcher | null = null;

  /** Close because of the user. A listener can cancel it. Returns whether it closes. */
  protected dismiss(reason: CloseReason): boolean {
    if (!this.open) return false;
    if (!this.dispatchEvent(new OverlayEvent('close', reason, { cancelable: true }))) return false;
    this.#announced = true;
    this.hide(reason);
    return true;
  }

  /** Whether a press on the path is outside, so that the overlays below are asked too. */
  private pressOutside(path: EventTarget[]): boolean {
    const { popup, source } = this;
    if (!popup || (source && path.includes(source))) return false;
    if (path.includes(popup)) {
      // A modal fills the screen. A press on its scrim is outside.
      const scrim =
        this.modal && (path[0] === popup || (path[0] as Element).classList?.contains('scrim'));
      if (scrim && this.dismissible.outside) this.dismiss('outside');
      return false;
    }
    if (this.modal) return false;
    if (this.dismissible.outside) this.dismiss('outside');
    return true;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated && this.open) this.#enter();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    if (this.#shown) this.#hidden();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (!changed.has('open')) return;
    if (this.open) this.#enter();
    else if (this.#shown) this.#leave();
  }

  #enter() {
    const { popup } = this;
    if (!popup || !this.isConnected) return;
    const run = ++this.#run;
    if (!this.#shown) {
      this.#shown = true;
      // Safari does not focus a native button on click.
      this.#before = deepActiveElement() ?? this.source;
      if (this.modal) {
        lockScroll(true);
        // Escape goes through the close watcher below, for a proper exit.
        popup.setAttribute('closedby', 'none');
        (popup as HTMLDialogElement).showModal();
      } else {
        popup.showPopover({ source: this.source ?? undefined } as ShowPopoverOptions);
      }
    }
    layerAdded(this);
    this.#watch();
    this.dispatchEvent(new OverlayEvent('open'));
    const motion = this.enter(popup);
    this.focusInside(popup);
    Promise.resolve(motion?.finished).then(() => {
      if (run === this.#run) this.dispatchEvent(new OverlayEvent('opened'));
    });
  }

  #leave() {
    const popup = this.popup!;
    const run = ++this.#run;
    const reason = this.#reason;
    this.#reason = 'api';
    this.#unwatch();
    layerRemoved(this);
    if (!this.#announced) this.dispatchEvent(new OverlayEvent('close', reason));
    this.#announced = false;
    // Give the focus back at once: the user goes on before the exit is over.
    const active = deepActiveElement();
    const inside = !active || this.contains(active) || popup.contains(active);
    if (!this.modal && inside && reason !== 'outside') this.#before?.focus({ preventScroll: true });
    popup.inert = true;
    const motion = this.exit(popup);
    Promise.resolve(motion?.finished ?? true).then((ended) => {
      if (run !== this.#run || ended === false) return;
      this.#hidden();
      this.dispatchEvent(new OverlayEvent('closed', reason));
    });
  }

  #hidden() {
    const { popup } = this;
    this.#shown = false;
    this.#run++;
    this.#unwatch();
    layerRemoved(this);
    if (this.modal) lockScroll(false);
    if (!popup) return;
    popup.inert = false;
    if (popup instanceof HTMLDialogElement) {
      popup.close();
      this.#before?.focus({ preventScroll: true });
    } else if (popup.matches(':popover-open')) popup.hidePopover();
  }

  #watch() {
    this.popup!.inert = false;
    this.#unwatch();
    if (!this.dismissible.escape || typeof CloseWatcher === 'undefined') return;
    this.#watcher = new CloseWatcher();
    this.#watcher.onclose = () => {
      this.#watcher = null;
      // A watcher works once. If a listener refused, wait for the next time.
      if (!this.dismiss('escape') && this.open) this.#watch();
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

/** Where a popup goes. It flips to the other side if it does not fit. */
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
  | 'end-end';

export type Side = 'top' | 'bottom' | 'left' | 'right';

/** Base class of popups next to an anchor: menus, rich tooltips, pickers. */
export abstract class AnchoredElement extends OverlayElement {
  /** `id` of the element that it belongs to. A click there opens and closes it. */
  @property() anchor = '';

  /** The element it belongs to. For frameworks, and for an anchor in another shadow root. */
  @property({ attribute: false }) anchorElement: HTMLElement | null = null;

  /** Where it opens. It flips if there is no room. */
  @property() placement: Placement = 'bottom-start';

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

  #root: Node | null = null;

  // Listens on the root, so that the anchor can appear later, or be replaced by a framework.
  readonly #click = (event: Event) => {
    const { source } = this;
    if (!source || event.defaultPrevented || !event.composedPath().includes(source)) return;
    if (this.clickToToggle) {
      if (this.open) this.dismiss('action');
      else this.show();
    }
  };

  override connectedCallback() {
    super.connectedCallback();
    this.#root = this.getRootNode();
    this.#root.addEventListener('click', this.#click);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#root?.removeEventListener('click', this.#click);
    this.#root = null;
  }

  protected override updated(changed: PropertyValues) {
    if (this.popup) this.popup.dataset.placement = this.placement;
    this.describeAnchor();
    super.updated(changed);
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

/** Room for the shadow around a clipped popup. */
const BLEED = 32;

/**
 * Open a container away from its anchor, as Material does on the web and on Android: it expands
 * along one axis and does not scale.
 */
export function unfold(container: HTMLElement, side: Side, radius = 0): MotionHandle {
  const { closed, whole } = clips(container, side, radius);
  const turns = isMoving(container, 'clip-path') && isMoving(container, 'opacity');
  animate(
    container,
    { opacity: [turns ? null : 0, 1] },
    { spring: 'fast-effects', essential: true },
  );
  return animate(
    container,
    { clipPath: [turns ? null : closed, whole] },
    { spring: 'fast-spatial' },
  );
}

/** The way back of `unfold`. */
export function fold(container: HTMLElement, side: Side, radius = 0): MotionHandle {
  const { closed, whole } = clips(container, side, radius);
  const start = isMoving(container, 'clip-path') ? null : whole;
  animate(container, { clipPath: [start, closed] }, { spring: 'fast-spatial' });
  return animate(container, { opacity: [null, 0] }, { spring: 'fast-effects', essential: true });
}

function clips(container: HTMLElement, side: Side, radius: number) {
  const out = `${-BLEED}px`;
  const { offsetWidth, offsetHeight } = container;
  const size = side === 'top' || side === 'bottom' ? offsetHeight : offsetWidth;
  const far = `${Math.round(size * 0.7)}px`;
  const edges = { top: out, right: out, bottom: out, left: out };
  edges[({ top: 'top', bottom: 'bottom', left: 'left', right: 'right' } as const)[side]] = far;
  const inset = (e: typeof edges, r: number) =>
    `inset(${e.top} ${e.right} ${e.bottom} ${e.left} round ${r}px)`;
  return {
    closed: inset(edges, radius),
    whole: inset({ top: out, right: out, bottom: out, left: out }, radius),
  };
}
