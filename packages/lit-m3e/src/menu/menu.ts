import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { drag } from '../core/drag.js';
import { define, flag, option } from '../core/element.js';
import {
  AnchoredElement,
  swallowClick,
  type CloseReason,
  type Placement,
} from '../core/overlay.js';
import { RovingController } from '../core/roving.js';
import { strings } from '../core/strings.js';
import { HoverPath } from './hover-path.js';
import { childrenOf, itemsIn } from './items.js';
import styles from './menu.css';
import { M3eMenuGroup } from './menu-group.js';
import { M3eMenuItem, type MenuSelection } from './menu-item.js';
import { MenuMotion, type MenuMotionKind, type MenuParts } from './menu-motion.js';

export { M3eMenuGroup } from './menu-group.js';
export { M3eMenuItem, type MenuSelection } from './menu-item.js';

export type MenuColor = 'standard' | 'vibrant';
/** From the most room to the least. For lists that people scan with a mouse. */
export type MenuDensity = 0 | -1 | -2 | -3;

/** Milliseconds that the pointer rests on an item before its submenu opens. */
const HOVER_DELAY = 200;
/** Milliseconds that the pointer may rest on its way to a submenu. */
const PATH_DELAY = 300;
/** Milliseconds of a long press, for browsers that do not report it as `contextmenu`. */
const LONG_PRESS = 500;

/** Less height than two items beside the anchor, and the menu covers it instead. */
const LEAST_ROOM = 96;

/** Distance to the edges of the window. */
const EDGE = 8;

/** A press on a heading or on the scroll bar does not take the focus from the item or the field. */
const keepFocus = (event: Event) => event.preventDefault();

/** The menu that an event belongs to: the innermost one. */
const menuOf = (event: Event) => event.composedPath().find((node) => node instanceof M3eMenu);

/**
 * A list of actions or choices on a temporary surface.
 *
 * ```html
 * <m3e-icon-button id="more" aria-label="More">…</m3e-icon-button>
 * <m3e-menu anchor="more">
 *   <m3e-menu-item>Rename</m3e-menu-item>
 *   <m3e-menu-item>Delete</m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * The anchor opens it on click and with the arrow keys. For a submenu, put a menu with
 * `slot="submenu"` in an item. For choices, set `selection` on the menu or on a group.
 *
 * @slot - `m3e-menu-item`, `m3e-menu-group` and `m3e-divider` elements.
 *
 * @fires open - It starts to open. Does not bubble.
 * @fires opened - It is open and at rest. Does not bubble.
 * @fires close - It starts to close. Cancelable if the user closes it. Does not bubble.
 * @fires closed - It is gone. Does not bubble.
 * @fires input - An item was selected or unselected. Comes from the item and bubbles.
 * @fires change - An item was selected or unselected. Comes from the item and bubbles. Cancel it to
 * keep the previous state.
 *
 * @csspart container - The surface. With gaps, each group has its own.
 *
 * @cssprop [--m3e-menu-min-width=112px] - Smallest width.
 * @cssprop [--m3e-menu-max-width=280px] - Largest width.
 * @cssprop --m3e-menu-max-height - Largest height. A menu that is longer scrolls.
 *
 * @see https://m3.material.io/components/menus/overview
 */
@define('m3e-menu')
export class M3eMenu extends AnchoredElement {
  static override styles: CSSResultGroup = [AnchoredElement.styles, styles];

  /** Colour style. `vibrant` stands out more. A submenu has the one of its menu. */
  @property(option) color: MenuColor = 'standard';

  /** How many items can be selected. Items can have groups with an own `selection`. */
  @property(option) selection: MenuSelection = 'none';

  /**
   * Lines between groups instead of gaps. A menu that scrolls, or that has items outside of its
   * groups, always has lines.
   */
  @property(flag) dividers = false;

  /** Height of the items, from `0` to `-3`. */
  @property({ ...option, type: Number }) density: MenuDensity = 0;

  /** The look before M3 Expressive. */
  @property(flag) baseline = false;

  /** A choice does not close it. Menus with `selection="multiple"` always stay. */
  @property({ ...flag, attribute: 'keep-open' }) keepOpen = false;

  /** Open and close without motion. For dense menus in tools that are used a lot. */
  @property(flag) instant = false;

  /** Open at the pointer, with the secondary button or a long press on the anchor. */
  @property(flag) context = false;

  /**
   * Belongs to a field, which keeps the focus and moves through the options.
   * @internal
   */
  @property(flag) attached = false;

  @query('.container') private readonly container!: HTMLElement;
  @query('.clip') private readonly clip!: HTMLElement;
  @query('.content') private readonly content!: HTMLElement;
  @query('.track') private readonly track!: HTMLElement;
  @query('.thumb') private readonly thumb!: HTMLElement;
  @query('.point') private readonly point!: HTMLElement;

  readonly #motion = new MenuMotion();
  readonly #path = new HoverPath();
  readonly #roving: RovingController<M3eMenuItem>;
  #resize: ResizeObserver | null = null;
  #intent = 0;
  #at: { x: number; y: number } | null = null;
  #first = false;
  /** Where the focus goes when it opens. */
  #focus: 'first' | 'last' | 'none' = 'first';
  #start: M3eMenuItem | undefined;

  constructor() {
    super();
    this.#roving = new RovingController<M3eMenuItem>(this, {
      items: () => (this.attached ? [] : this.items),
      orientation: () => 'vertical',
      text: (item) => item.label,
    });
    if (isServer) return;
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('focusin', this.#focusin);
    this.addEventListener('pointermove', this.#pointermove);
    this.addEventListener('pointerleave', () => clearTimeout(this.#intent));
  }

  /** The items in order, also the ones in groups, without the ones in submenus. */
  get items(): M3eMenuItem[] {
    return [...itemsIn(this)].filter((item) => !item.hidden);
  }

  /** The items that are selected. */
  get selectedItems(): M3eMenuItem[] {
    return this.items.filter((item) => item.selected);
  }

  /** Open it at a point of the window, for example where a click was. */
  showAt(x: number, y: number) {
    // It does not travel from the last place to this one.
    this.#motion.stop();
    this.#at = { x, y };
    this.#place();
    this.show();
  }

  /** @internal */
  focusAnchor(options?: FocusOptions) {
    this.#chain[0]!.#anchor?.focus(options);
  }

  /** The menu around a submenu. */
  get #parent(): M3eMenu | null {
    return this.slot === 'submenu' ? (this.parentElement?.closest('m3e-menu') ?? null) : null;
  }

  get #submenu(): M3eMenu | undefined {
    for (const { submenu } of this.items)
      if (submenu instanceof M3eMenu && submenu.open) return submenu;
    return undefined;
  }

  /** The open menus, from the outermost to the innermost. */
  get #chain(): M3eMenu[] {
    const chain: M3eMenu[] = [this];
    for (let menu = this.#parent; menu; menu = menu.#parent) chain.unshift(menu);
    for (let menu = this.#submenu; menu; menu = menu.#submenu) chain.push(menu);
    return chain;
  }

  protected override get popupRole() {
    return this.attached || this.context ? null : 'menu';
  }

  protected override get clickToToggle() {
    return !this.attached && !this.context && this.slot !== 'submenu';
  }

  protected override get placed(): Placement {
    const { placement } = this;
    if (!this.#flipped) return placement;
    return placement.startsWith('top')
      ? (placement.replace('top', 'bottom') as Placement)
      : (placement.replace('bottom', 'top') as Placement);
  }

  protected override get source(): HTMLElement | null {
    return this.#at && this.point ? this.point : this.#anchor;
  }

  get #anchor() {
    return super.source;
  }

  protected override describeAnchor() {
    super.describeAnchor();
    // The popup is out of reach for the document, but the menu itself is not.
    if (this.popupRole && this.source) this.source.ariaControlsElements = this.open ? [this] : null;
  }

  #scope: Node | null = null;

  override connectedCallback() {
    // Before `super`, which opens it if it was open while it was away.
    if (this.slot === 'submenu' && this.placement === 'bottom-start') this.placement = 'end-start';
    this.#place();
    super.connectedCallback();
    this.#scope = this.getRootNode();
    this.#scope.addEventListener('keydown', this.#anchorKeydown);
    this.#scope.addEventListener('contextmenu', this.#contextmenu);
    this.#scope.addEventListener('pointerdown', this.#anchorDown);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#scope?.removeEventListener('keydown', this.#anchorKeydown);
    this.#scope?.removeEventListener('contextmenu', this.#contextmenu);
    this.#scope?.removeEventListener('pointerdown', this.#anchorDown);
    this.#scope = null;
    // It may only have gone to another place.
    if (!this.isConnected) this.#rest();
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.#first = true;
    this.#place();
    this.track.hidden = true;
    drag(this.track, {
      axis: 'y',
      threshold: 0,
      accept: (event) => this.#grab(event.clientY),
      onMove: ({ dy }) => this.#scrollBy(dy),
    });
  }

  protected override updated(changed: PropertyValues) {
    if (changed.has('selection')) this.#share();
    super.updated(changed);
    this.#first = false;
    if (changed.has('open') && !this.open) {
      this.#closeSubmenus('api');
      this.#mark();
    }
    if (this.open && ['dividers', 'density', 'baseline'].some((name) => changed.has(name)))
      this.#layout();
  }

  /** Tell the items whether they can be selected. */
  #share() {
    for (const item of this.items)
      item.selection =
        (item.parentElement?.closest('m3e-menu-group') as M3eMenuGroup | null)?.selection ??
        this.selection;
  }

  protected override render() {
    return html`<div class="popup" popover="manual">
        <div class="container" part="container" @mousedown=${keepFocus}>
          <div class="clip">
            <div class="content" @scroll=${this.#scrolled}>
              <slot @slotchange=${this.#slotchange}></slot>
            </div>
            <div class="track" aria-hidden="true"><div class="thumb"></div></div>
          </div>
        </div>
      </div>
      <div class="point" popover="manual"></div>`;
  }

  readonly #slotchange = () => {
    this.#share();
    this.#roving.sync();
    if (this.open && !this.#motion.running) this.#layout();
  };

  // Open and close.

  #flipped = false;

  /**
   * Choose the side of the anchor and find out how much room there is. The browser would do it too,
   * but it does not know of the keyboard on the screen, and considers only few combinations.
   */
  #fit() {
    const { popup, source, placement } = this;
    if (!popup) return;
    this.#flipped = false;
    popup.style.removeProperty('--_room');
    // At a point there is nothing to keep free.
    if (source && !this.#at && /^(top|bottom)/.test(placement)) {
      const { height, offsetTop, scale } = visualViewport!;
      const [start, end] = scale > 1 ? [0, innerHeight] : [offsetTop, offsetTop + height];
      const anchor = source.getBoundingClientRect();
      const { marginTop, marginBottom } = getComputedStyle(popup);
      const gap = parseFloat(marginTop) + parseFloat(marginBottom);
      const rooms = [anchor.top - start, end - anchor.bottom].map((room) => room - gap - EDGE);
      const [room, other] = placement.startsWith('top') ? rooms : rooms.toReversed();
      this.#flipped = popup.offsetHeight > room! && other! > room!;
      const free = Math.floor(this.#flipped ? other! : room!);
      if (free >= LEAST_ROOM) popup.style.setProperty('--_room', `${free}px`);
    }
    popup.dataset.placement = this.placed;
  }

  readonly #viewportChanged = () => {
    this.#fit();
    if (!this.#motion.running) this.#layout();
  };

  protected override enter(popup: HTMLElement) {
    const { source } = this;
    // Otherwise Chromium makes a group of it.
    if (this.attached) popup.role = 'none';
    else {
      popup.role = 'menu';
      popup.ariaLabel = this.ariaLabel || (!this.#at && source && nameOf(source)) || strings.menu;
    }
    if (!this.#motion.running) this.#fit();
    visualViewport!.addEventListener('resize', this.#viewportChanged);
    this.#layout();
    // A menu that is in the page from the start does not take the focus from it.
    const quiet = this.#first && !navigator.userActivation?.isActive;
    this.#start =
      this.attached || quiet || this.#focus === 'none'
        ? undefined
        : this.#focus === 'last'
          ? this.items.at(-1)
          : this.items[0];
    this.#focus = 'first';
    if (this.#start) this.scrollToItem(this.#start);
    this.#resize ??= new ResizeObserver(() => {
      // On their way, the items reach over the edge.
      if (!this.#motion.running) this.#layout();
    });
    this.#resize.observe(popup);
    this.#resize.observe(this.content);
    this.#mark();
    const motion = this.#motion.enter(this.#parts, this.#kind, this.#growsUp(popup));
    void motion?.finished.then((ended) => ended && this.open && this.#layout());
    return motion;
  }

  protected override exit(popup: HTMLElement) {
    this.#rest();
    const motion = this.#motion.exit(this.#parts, this.#kind, this.#growsUp(popup));
    void Promise.resolve(motion?.finished ?? true).then((ended) => {
      if (!ended || this.open) return;
      this.#motion.stop();
      this.#at = null;
      if (this.point.matches(':popover-open')) this.point.hidePopover();
    });
    return motion;
  }

  #rest() {
    clearTimeout(this.#intent);
    this.#path.reset();
    this.#resize?.disconnect();
    visualViewport?.removeEventListener('resize', this.#viewportChanged);
    if (!this.isConnected) this.#motion.stop();
  }

  protected override focusInside() {
    const start = this.#start;
    this.#start = undefined;
    if (start) this.#roving.focus(start, { preventScroll: true });
  }

  get #kind(): MenuMotionKind {
    if (this.instant) return 'none';
    if (this.slot === 'submenu') return 'fade';
    if (this.attached) return 'reveal';
    return this.baseline ? 'scale' : 'spread';
  }

  get #parts(): MenuParts {
    const { popup, container, clip, content } = this;
    const grouped = container.hasAttribute('data-grouped');
    const groups = grouped ? this.#groups : [];
    const rows = childrenOf(this).flatMap((child) =>
      child instanceof M3eMenuGroup ? child.rows : child instanceof HTMLElement ? [child] : [],
    );
    return { popup: popup!, container, clip, content, groups, rows };
  }

  /** Beside an anchor it grows from the edge that both have in common. */
  #growsUp(popup: HTMLElement) {
    const side = this.detectSide(popup);
    if (side === 'top' || side === 'bottom') return side === 'top';
    const { source } = this;
    if (!source) return false;
    const own = popup.getBoundingClientRect();
    const other = source.getBoundingClientRect();
    return Math.abs(own.bottom - other.bottom) < Math.abs(own.top - other.top);
  }

  /** Put the point where it was asked for. In the top layer no ancestor can move or clip it. */
  #place() {
    const { point } = this;
    if (!this.#at || !point || !this.isConnected) return;
    point.style.left = `${this.#at.x}px`;
    point.style.top = `${this.#at.y}px`;
    if (!point.matches(':popover-open')) point.showPopover();
  }

  get #groups() {
    return [...this.children]
      .flatMap((child) => (child instanceof HTMLSlotElement ? childrenOf(child) : [child]))
      .filter((child) => child instanceof M3eMenuGroup);
  }

  /** Gaps or lines between groups, and the scroll bar. Both depend on the height. */
  #layout() {
    const { container, clip, content, track } = this;
    if (!container) return;
    const groups = this.#groups;
    // An item outside of the groups has no container of its own.
    const loose = childrenOf(this).some(
      (child) => child instanceof HTMLElement && !child.hidden && !(child instanceof M3eMenuGroup),
    );
    const gaps =
      groups.length > 0 &&
      !loose &&
      !this.dividers &&
      !this.attached &&
      !this.baseline &&
      !this.#parent?.baseline;
    const group = (grouped: boolean) => {
      container.toggleAttribute('data-grouped', grouped);
      content.toggleAttribute('data-grouped', grouped);
      for (const one of groups) one.divided = !grouped;
    };
    const { scrollTop } = content;
    const popup = this.popup!;
    if (this.attached) popup.toggleAttribute('data-up', this.#growsUp(popup));
    group(gaps);
    const scrolls = content.scrollHeight > content.clientHeight + 1;
    if (scrolls && gaps) group(false);
    clip.toggleAttribute('data-scrolls', scrolls);
    track.hidden = !scrolls;
    if (!scrolls) return;
    content.scrollTop = scrollTop;
    this.#scrolled();
  }

  /** @internal Bring an item into view, without scrolling anything around the menu. */
  scrollToItem(item: HTMLElement) {
    const { content } = this;
    const box = content.getBoundingClientRect();
    const { top, bottom } = item.getBoundingClientRect();
    const room = 8;
    if (top < box.top + room) content.scrollTop += top - box.top - room;
    else if (bottom > box.bottom - room) content.scrollTop += bottom - box.bottom + room;
  }

  readonly #scrolled = () => {
    const { content, track, thumb } = this;
    if (track.hidden) return;
    const { scrollTop, scrollHeight, clientHeight } = content;
    const length = track.clientHeight;
    const size = Math.max(24, (length * clientHeight) / scrollHeight);
    const at = scrollTop / Math.max(1, scrollHeight - clientHeight);
    thumb.style.blockSize = `${size}px`;
    thumb.style.translate = `0 ${at * (length - size)}px`;
  };

  #grabbed = 0;

  /** Start to drag the bar. A press beside it brings it there first. */
  #grab(y: number) {
    const { content, track, thumb } = this;
    const bar = thumb.getBoundingClientRect();
    if (y < bar.top || y > bar.bottom) {
      const { top, height } = track.getBoundingClientRect();
      const at = (y - top - bar.height / 2) / (height - bar.height);
      content.scrollTop = at * (content.scrollHeight - content.clientHeight);
    }
    this.#grabbed = content.scrollTop;
  }

  #scrollBy(dy: number) {
    const { content, track, thumb } = this;
    const room = track.clientHeight - thumb.offsetHeight;
    content.scrollTop = this.#grabbed + (dy / room) * (content.scrollHeight - content.clientHeight);
  }

  // Submenus.

  #openSubmenu(item: M3eMenuItem, focus: 'first' | 'none') {
    const { submenu } = item;
    if (!(submenu instanceof M3eMenu) || item.disabled || item.softDisabled) return;
    clearTimeout(this.#intent);
    if (submenu.open) {
      if (focus === 'first') submenu.#roving.focus(submenu.items[0], { preventScroll: true });
      return;
    }
    this.#closeSubmenus('outside');
    submenu.#focus = focus;
    submenu.anchorElement = item;
    submenu.show();
  }

  #closeSubmenus(reason: CloseReason) {
    for (const { submenu } of this.items) {
      if (!(submenu instanceof M3eMenu) || !submenu.open) continue;
      submenu.#closeSubmenus(reason);
      submenu.hide(reason);
    }
  }

  /** Close all menus of the chain. Returns whether nothing objected. */
  #closeChain(reason: CloseReason) {
    return this.#chain.toReversed().every((menu) => menu.dismiss(reason));
  }

  /** In a chain, the menu with the focus is rounder than the others. */
  #mark(active?: M3eMenu) {
    const chain = this.#chain;
    const root = chain[0]!;
    if (active) root.#active = active;
    const current = chain.includes(root.#active!) ? root.#active : chain.at(-2);
    for (const menu of chain)
      menu.setState('inactive', chain.length > 1 && menu !== (current ?? root));
  }

  #active: M3eMenu | undefined;

  // Input.

  /** The item of this menu that an event comes from. */
  #itemOf(event: Event) {
    const path = event.composedPath();
    return this.items.find((item) => path.includes(item));
  }

  readonly #focusin = (event: FocusEvent) => {
    if (menuOf(event) === this) this.#mark(this);
  };

  readonly #click = (event: MouseEvent) => {
    if (this.attached || menuOf(event) !== this) return;
    const item = this.#itemOf(event);
    if (!item) return;
    if (item.submenu instanceof M3eMenu) {
      const touch = (event as PointerEvent).pointerType === 'touch';
      // The focus follows a mouse, but not a finger.
      item.focus({ preventScroll: true });
      if (touch && item.submenu.open) this.#closeSubmenus('action');
      // Without a pointer, from the keyboard or a screen reader, the focus goes along.
      else this.#openSubmenu(item, event.detail === 0 ? 'first' : 'none');
      return;
    }
    // Frameworks listen further up. Give all of them the chance to cancel.
    setTimeout(() => {
      if (event.defaultPrevented) return;
      this.#choose(item);
      const stays = item.keepOpen || this.keepOpen || item.selection === 'multiple';
      if (!stays && this.open) this.#closeChain('action');
    });
  };

  #choose(item: M3eMenuItem) {
    if (item.selection === 'multiple') item.toggle(!item.selected);
    if (item.selection !== 'single' || item.selected) return;
    const group = item.closest('m3e-menu-group[selection]');
    const others = this.items.filter(
      (other) =>
        other !== item && other.selected && other.closest('m3e-menu-group[selection]') === group,
    );
    for (const other of others) other.selected = false;
    if (!item.toggle(true)) for (const other of others) other.selected = true;
  }

  readonly #keydown = (event: KeyboardEvent) => {
    for (const item of this.items) item.pointed = false;
    if (this.attached || event.defaultPrevented || menuOf(event) !== this) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    if (key === 'Tab') {
      // The focus returns to the anchor, and goes on from there.
      this.#closeChain('escape');
      return;
    }
    const back = getComputedStyle(this).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const forward = back === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    const item = this.#itemOf(event);
    if (key === 'Escape' || (key === back && this.#parent)) this.dismiss('escape');
    else if (key === forward && item?.submenu) this.#openSubmenu(item, 'first');
    else return;
    event.preventDefault();
  };

  readonly #anchorKeydown = (event: Event) => {
    const { key, altKey, ctrlKey, metaKey, defaultPrevented } = event as KeyboardEvent;
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
    if (!this.clickToToggle || defaultPrevented || altKey || ctrlKey || metaKey) return;
    const anchor = this.#anchor;
    if (!anchor || this.open || !event.composedPath().includes(anchor)) return;
    if (anchor.matches(':disabled, [soft-disabled]')) return;
    event.preventDefault();
    this.#focus = key === 'ArrowUp' ? 'last' : 'first';
    this.show();
  };

  /** The focus follows the mouse, so that the keyboard goes on from there. */
  readonly #pointermove = (event: PointerEvent) => {
    if (this.attached || event.pointerType !== 'mouse') return;
    // The menu opened or scrolled below a mouse that rests, while the keyboard is in use.
    if (event.isTrusted && !event.movementX && !event.movementY) return;
    const item = this.#itemOf(event);
    if (!item) return;
    const { submenu } = item;
    clearTimeout(this.#intent);
    if (menuOf(event) !== this) return;
    if (submenu instanceof M3eMenu && submenu.open) {
      this.#path.leaveFrom(event);
      this.#point(item);
      return;
    }
    const open = this.#submenu;
    if (open?.popup && this.#path.leadsTo(open.popup.getBoundingClientRect(), event)) {
      this.#intent = window.setTimeout(() => this.#hover(item, 0), PATH_DELAY);
    } else this.#hover(item, HOVER_DELAY);
  };

  #hover(item: M3eMenuItem, delay: number) {
    this.#path.reset();
    this.#point(item);
    if (!item.submenu && !this.#submenu) return;
    this.#intent = window.setTimeout(() => {
      if (item.submenu) this.#openSubmenu(item, 'none');
      else this.#closeSubmenus('outside');
    }, delay);
  }

  #point(item: M3eMenuItem) {
    if (item.matches(':focus')) return;
    this.#roving.focus(item, { preventScroll: true });
    // The ring is for the keyboard, even if it was in use until now.
    for (const other of this.items) other.pointed = other === item;
  }

  // Context menu.

  readonly #contextmenu = (event: Event) => {
    const { clientX: x, clientY: y } = event as MouseEvent;
    const anchor = this.#anchor;
    if (!this.context || !anchor || event.defaultPrevented) return;
    if (!event.composedPath().includes(anchor)) return;
    event.preventDefault();
    clearTimeout(this.#pressing);
    // From the keyboard, in browsers that give no place.
    if (x || y) this.showAt(x, y);
    else {
      const { left, bottom } = (event.target as Element).getBoundingClientRect();
      this.showAt(left, bottom);
    }
  };

  #pressing = 0;

  readonly #anchorDown = (event: Event) => {
    const { pointerType, clientX, clientY } = event as PointerEvent;
    const anchor = this.#anchor;
    if (!this.context || pointerType !== 'touch' || !anchor) return;
    if (!event.composedPath().includes(anchor)) return;
    clearTimeout(this.#pressing);
    const stop = new AbortController();
    const { signal } = stop;
    this.#pressing = window.setTimeout(() => {
      stop.abort();
      if (this.open) return;
      this.showAt(clientX, clientY);
      swallowClick();
    }, LONG_PRESS);
    const cancel = () => {
      clearTimeout(this.#pressing);
      stop.abort();
    };
    const move = (moved: PointerEvent) => {
      if (Math.hypot(moved.clientX - clientX, moved.clientY - clientY) > 8) cancel();
    };
    addEventListener('pointermove', move, { signal });
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, cancel, { signal });
  };
}

/** What a screen reader calls the anchor. */
const nameOf = (element: HTMLElement) =>
  element.ariaLabel || (element as { label?: string }).label || element.textContent!.trim();

declare global {
  interface HTMLElementTagNameMap {
    'm3e-menu': M3eMenu;
  }
}
