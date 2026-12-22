import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { deepActiveElement, holds } from '../core/focus.js';
import { moreVertIcon } from '../core/icons.js';
import {
  animate,
  currentMotion,
  isMoving,
  prefersReducedMotion,
  stopMotion,
  type MotionHandle,
  type MotionOptions,
} from '../core/motion.js';
import { RovingController } from '../core/roving.js';
import { ScrollController } from '../core/scroll.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import type { M3eMenu } from '../menu/menu.js';
import '../menu/menu.js';
import styles from './toolbar.css';

export type ToolbarVariant = 'floating' | 'docked';
export type ToolbarColor = 'standard' | 'vibrant';
export type ToolbarScrollBehavior = 'stay' | 'hide' | 'collapse';
export type ToolbarPosition =
  'bottom' | 'bottom-start' | 'bottom-end' | 'top' | 'top-start' | 'top-end' | 'start' | 'end';

type Control = HTMLElement & { selected?: boolean; disabled?: boolean };

/** What the container leaves free of its box, in pixels. */
interface Cut {
  start: number;
  end: number;
  /** By how much the controls are moved. */
  shift: number;
  /** Of the box. */
  length: number;
}

/** Elements between the controls that are not controls. */
const NO_CONTROL =
  '[hidden], template, m3e-icon, m3e-badge, m3e-avatar, m3e-divider, m3e-menu, m3e-tooltip, m3e-rich-tooltip';
/** Without a box of their own. */
const NO_BOX = '[hidden], template, m3e-menu, m3e-tooltip, m3e-rich-tooltip';
const NATIVE = 'button, a[href], input, select, textarea, [tabindex]';
/** Controls that have others inside, and are one control for the keyboard all the same. */
const FIELDS = 'm3e-search-bar, m3e-search-view, m3e-text-field, m3e-select';
/** What can also be an item in a menu. */
const ACTION = 'm3e-button, m3e-icon-button, button, a[href]';
const TEXT =
  'input:not([type="checkbox"], [type="radio"], [type="button"], [type="range"]), textarea';

/** What gives way when there is not enough room, and the width that it keeps. */
const FIELD = `${TEXT}, m3e-text-field, m3e-search-bar, m3e-search-view`;
const FIELD_WIDTH = 96;

/** Controls that need the arrow keys, Home and End for their value. */
const OWN_KEYS = 'select, input:not([type="checkbox"], [type="button"])';

/** The space of an icon button, with the smallest gap before it. */
const MORE = 52;
/** People scroll by this much in one direction before the toolbar reacts. */
const SCROLL = 12;
/** Room around the button that is left when the toolbar has collapsed. */
const AROUND = 12;
/** From this width on, a docked toolbar has its actions in the middle. */
const WIDE = 600;

const spatial = { spring: 'fast-spatial' } as const;
/** For the edges of the container. A collapsed one has no room to swing. */
const calm = { spring: 'default-effects' } as const;

/** Go on from where a property is, or start at a value if it is at rest. */
const move = (
  element: HTMLElement,
  name: string,
  from: string | number,
  to: string | number,
  options: MotionOptions = spatial,
) => animate(element, { [name]: [isMoving(element, name) ? null : from, to] }, options);

// The size of the FAB is part of its layout, so it takes a number that the browser can animate.
const FAB = '--m3e-toolbar-fab';
if (typeof CSS !== 'undefined' && 'registerProperty' in CSS) {
  try {
    CSS.registerProperty({ name: FAB, syntax: '<number>', inherits: true, initialValue: '0' });
  } catch {
    // Another copy of the library has done it.
  }
}

/**
 * Actions for the page, or for what is selected on it.
 *
 * A `floating` toolbar lies above the content and is as big as it has to be. A `docked` one is a
 * bar over the full width at the bottom of the window. Use either of them or a navigation bar, not
 * both at the same time.
 *
 * ```html
 * <m3e-toolbar position="bottom" scroll-behavior="hide" aria-label="Message">
 *   <m3e-icon-button variant="standard" aria-label="Archive">…</m3e-icon-button>
 *   <m3e-icon-button variant="standard" aria-label="Snooze">…</m3e-icon-button>
 *   <m3e-icon-button aria-label="Reply">…</m3e-icon-button>
 * </m3e-toolbar>
 * ```
 *
 * It holds buttons, icon buttons, button groups, text fields and dividers. For a toggle button use
 * the `tonal` variant. Emphasise one action at most, with a filled button or a FAB. If there is not
 * enough room, a text field gets narrower first, and then actions move into a menu at the end. Give
 * the element a `max-inline-size` to show fewer.
 *
 * It is one stop for the Tab key. The arrow keys move between the controls. A toolbar that has
 * collapsed or left while people scroll comes back when the focus gets there.
 *
 * Without `position` it is a part of the layout like any other element.
 *
 * @slot - The controls.
 * @slot leading - In a docked toolbar: controls at the start, with the others in the middle.
 * @slot trailing - In a docked toolbar: controls at the end.
 * @slot fab - An `m3e-fab` next to a floating toolbar. It has the colours and the size that belong
 * to the toolbar, and gets larger when the toolbar collapses.
 *
 * @csspart container - The visible container.
 *
 * @cssprop --md-comp-toolbar-docked-container-shape - Corners of a docked toolbar. On large
 * screens it can be round, inside of a page.
 *
 * @see https://m3.material.io/components/toolbars/overview
 */
@define('m3e-toolbar')
export class M3eToolbar extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Above the content, or a bar over the full width. */
  @property(option) variant: ToolbarVariant = 'floating';

  /** `vibrant` draws attention to the actions, for example while people edit. */
  @property(option) color: ToolbarColor = 'standard';

  /** The controls of a floating toolbar are below each other. For larger windows. */
  @property(flag) vertical = false;

  /** No shadow, for a floating toolbar on a background that differs clearly. */
  @property(flag) flat = false;

  /**
   * Fixes it to an edge of the window. Leave room for it at the end of the page. A docked toolbar
   * is always at the bottom. Use `start` and `end` for vertical ones.
   */
  @property({ reflect: true }) position?: ToolbarPosition;

  /**
   * What happens while people read on: it stays, leaves the screen, or collapses to its most
   * important action. Only floating toolbars can collapse. All come back when people scroll up.
   */
  @property({ ...option, attribute: 'scroll-behavior' })
  scrollBehavior: ToolbarScrollBehavior = 'stay';

  /** `id` of the element that scrolls. Without it: the one around the toolbar, or the page. */
  @property({ attribute: 'scroll-target' }) scrollTarget = '';

  /** The element that scrolls. For frameworks, and for one in another shadow root. */
  @property({ attribute: false }) scrollTargetElement: Element | null = null;

  /**
   * Shows only the most important action, or the FAB if there is one. It opens for as long as the
   * keyboard focus is in it.
   */
  @property(flag) collapsed = false;

  /** Takes it off the screen, and out of reach. */
  @property(flag) exited = false;

  /**
   * `id` of the action that is left when it collapses, and that is the last to move into the menu.
   * Without it: the first filled button, or the one in the middle.
   */
  @property({ attribute: 'key-action' }) keyAction = '';

  /** Actions that are in the menu. */
  @state() private overflow: readonly HTMLElement[] = [];
  /** Wide enough to have the actions of a docked toolbar in the middle. */
  @state() private wide = false;
  /** The keyboard focus is on a control that would be hidden when it is collapsed. */
  @state() private used = false;

  @query('.root') private readonly root!: HTMLElement | null;
  @query('.bar') private readonly bar!: HTMLElement;
  @query('.surface') private readonly surface!: HTMLElement;
  @query('.clip') private readonly clip!: HTMLElement;
  @query('.items') private readonly items!: HTMLElement;
  @query('.more') private readonly more!: HTMLElement | null;
  @query('.fab') private readonly fab!: HTMLElement;
  @query('m3e-menu') private readonly menu!: M3eMenu | null;

  readonly #slots = new SlotController(this);
  readonly #scroll: ScrollController;
  readonly #resize = isServer ? null : new ResizeObserver(() => this.#measure());
  readonly #mutations = isServer ? null : new MutationObserver((records) => this.#mutated(records));

  /** Length of each control along the toolbar. Ones in the menu keep the last one. */
  readonly #lengths = new WeakMap<Element, number>();
  /** What is cut off from the box at the start and end, and by how much the controls move. */
  #cut: Cut = { start: 0, end: 0, shift: 0, length: 0 };
  #small = false;
  /** What the size of the container depends on, apart from the layout. */
  #reason: unknown[] = [];
  #away = false;
  #measured = false;
  #painted = false;

  /** Whether people read on, away from the toolbar. */
  #reading = false;
  /** The scroll position where the direction has changed. */
  #turn = 0;

  protected readonly roving = new RovingController<Control>(this, {
    items: () => this.#controls,
    orientation: () => (this.#isVertical ? 'vertical' : 'horizontal'),
    // The toolbar has to be earlier, before the button groups inside of it.
    ignore: () => true,
  });

  constructor() {
    super();
    this.#scroll = new ScrollController(this, {
      target: () =>
        this.scrollBehavior === 'stay' ? null : (this.scrollTargetElement ?? this.scrollTarget),
      onSource: () => {
        this.#turn = this.#scroll?.top ?? 0;
        this.#read(false);
      },
      onScroll: (top) => this.#scrolled(top),
    });
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown, true);
    this.addEventListener('focusin', this.#focusin);
    this.addEventListener('focusout', (event) => {
      const to = event.relatedTarget as Element | null;
      if (!to || !holds(this, to)) this.used = false;
    });
  }

  get #isVertical() {
    return this.vertical && this.variant !== 'docked';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#mutations?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ['tabindex', 'disabled', 'hidden', 'selected', 'aria-label', 'slot'],
    });
    if (this.hasUpdated) this.#watch();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#mutations?.disconnect();
    this.#resize?.disconnect();
    this.used = false;
  }

  // Controls --------------------------------------------------------------------------------------

  /** Everything in the toolbar that takes room, in order. */
  get #boxes(): HTMLElement[] {
    return ['leading', '', 'trailing']
      .flatMap((slot) => this.#slots.elements(slot))
      .filter((element) => !element.matches(NO_BOX));
  }

  /** What the arrow keys go through. */
  get #controls(): Control[] {
    if (!this.children) return [];
    const inBar = this.#boxes.filter((box) => !this.overflow.includes(box)).flatMap(controlsIn);
    const more = this.overflow.length && this.more ? [this.more] : [];
    return [...inBar, ...more, ...this.#slots.elements('fab').flatMap(controlsIn)].filter(
      (control) => !control.matches('[disabled], :disabled'),
    );
  }

  /** The most important action. */
  get #key(): HTMLElement | undefined {
    const boxes = this.#boxes;
    if (this.keyAction) return boxes.find((box) => box.id === this.keyAction);
    return boxes.find(
      (box) =>
        box.matches('m3e-button, m3e-icon-button') &&
        (box.getAttribute('variant') ?? 'filled') === 'filled',
    );
  }

  /** The boxes, or a box inside of them, may have another size. */
  #watch() {
    this.#resize?.disconnect();
    if (!this.root) return;
    this.#resize?.observe(this.bar);
    for (const box of this.#boxes) this.#resize?.observe(box);
  }

  #mutated(records: MutationRecord[]) {
    // A button group and the toolbar both decide about the tab stop. The toolbar has the last word.
    if (records.some(({ attributeName }) => attributeName === 'tabindex')) this.roving.sync();
    if (records.every(({ attributeName }) => attributeName === 'tabindex')) return;
    this.#measure();
    this.requestUpdate();
  }

  // Layout ----------------------------------------------------------------------------------------

  readonly #slotted = () => {
    this.#watch();
    this.#measure();
  };

  /** Find out how many controls fit, and where that leaves the edges of the container. */
  #measure() {
    const { bar, items } = this;
    if (!this.root || !bar.isConnected) return;
    const vertical = this.#isVertical;
    const docked = this.variant === 'docked';
    const room = vertical ? bar.offsetHeight : bar.offsetWidth;
    if (!room) return;
    this.#measured = true;

    const boxes = this.#boxes;
    const fields = vertical ? [] : boxes.filter((box) => box.matches(FIELD));
    items.style.removeProperty('--_field');
    for (const box of boxes) {
      if (docked && this.overflow.includes(box)) continue;
      const style = getComputedStyle(box);
      const length = vertical
        ? box.offsetHeight + parseFloat(style.marginTop) + parseFloat(style.marginBottom)
        : box.offsetWidth + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
      this.#lengths.set(box, length);
    }
    const style = getComputedStyle(this);
    const padding = parseFloat(
      getComputedStyle(items).getPropertyValue(
        vertical ? 'padding-block-start' : 'padding-inline-start',
      ),
    );
    const gap = parseFloat(style.getPropertyValue('--_between')) || 4;
    const lengthOf = (box: Element) => this.#lengths.get(box) ?? 0;
    const total = (list: readonly HTMLElement[]) =>
      list.reduce((sum, box) => sum + lengthOf(box) + gap, -gap);

    let shown = boxes;
    // Half a pixel for rounded sizes.
    const space = room - 2 * padding + 0.5;
    const width = fields.reduce((sum, field) => sum + lengthOf(field), 0);
    const least = fields.reduce((sum, field) => sum + Math.min(FIELD_WIDTH, lengthOf(field)), 0);
    if (total(boxes) - width + least > space) {
      const key = this.#key;
      // The last one of them goes first.
      const leaves = boxes.filter((box) => box !== key && (isAction(box) || !isControl(box)));
      if (key) leaves.unshift(key);
      shown = [...boxes];
      while (leaves.length && total(shown) - width + least + MORE > space) {
        shown.splice(shown.indexOf(leaves.pop()!), 1);
        // No line at the end, without anything behind it.
        while (leaves.length && shown.at(-1) === leaves.at(-1) && !isAction(shown.at(-1)!)) {
          shown.pop();
          leaves.pop();
        }
      }
    }
    const overflow = boxes.filter((box) => !shown.includes(box));
    const hides = overflow.length > 0;

    // In a docked toolbar the fields fill what is left on their own.
    const lacks = total(shown) + (hides ? MORE : 0) - space;
    const limits = !docked && fields.length > 0 && lacks > 0;
    this.clip.style.setProperty('--_wish', limits ? `${total(boxes) + 2 * padding}px` : '0px');
    if (limits) {
      const limit = Math.max(FIELD_WIDTH, (width - lacks) / fields.length);
      items.style.setProperty('--_field', `${limit}px`);
      for (const field of fields) this.#lengths.set(field, Math.min(limit, lengthOf(field)));
    }

    const wide = docked && room >= WIDE;
    if (docked) {
      // Up to 32px between them.
      const count = shown.length + (hides ? 1 : 0);
      const rest = space - total(shown) - (hides ? MORE : 0);
      const free = gap + rest / Math.max(1, count - 1);
      items.style.setProperty('--_between', `${wide ? Math.min(32, Math.max(gap, free)) : gap}px`);
    } else {
      items.style.removeProperty('--_between');
      this.#moveMore(
        padding + total(shown) + gap,
        hides && overflow.length !== this.overflow.length,
      );
    }

    // What is free stays outside of the container.
    const free = hides && !docked ? Math.max(0, room - 2 * padding - total(shown) - MORE) : 0;
    const align = this.#align;
    this.#free = { start: free * align, end: free * (1 - align) };

    if (wide !== this.wide) this.wide = wide;
    if (
      overflow.length !== this.overflow.length ||
      overflow.some((box, i) => box !== this.overflow[i])
    ) {
      this.#hide(overflow);
    } else this.#paint();
  }

  #free = { start: 0, end: 0 };
  /** Where the menu button is in a floating toolbar. */
  #moreAt = 0;

  /** The menu button is behind the last control. It slides along when another one leaves. */
  #moveMore(to: number, slides: boolean) {
    const way = this.#moreAt - to;
    this.#moreAt = to;
    this.items.style.setProperty('--_more', `${to}px`);
    const { more } = this;
    if (!more || !way || !slides || !this.overflow.length || prefersReducedMotion()) return;
    const now = currentMotion(more, 'translate')?.values[this.#isVertical ? 1 : 0] ?? 0;
    animate(more, { translate: [this.#along(this.#sign(now) + way), '0px 0px'] }, calm);
  }

  #hide(overflow: readonly HTMLElement[]) {
    const active = deepActiveElement();
    const all = !overflow.length;
    // On a control that goes into the menu, or in the menu that goes away.
    const lost =
      active && (all ? holds(this.root!, active) : overflow.some((box) => holds(box, active)));
    for (const box of this.overflow)
      if (!overflow.includes(box)) box.removeAttribute('data-overflow');
    for (const box of overflow) box.setAttribute('data-overflow', '');
    this.overflow = overflow;
    if (!lost) return;
    void this.updateComplete.then(() => {
      (all ? this.#boxes.flatMap(controlsIn).at(-1) : this.more)?.focus({ preventScroll: true });
    });
  }

  // Motion ----------------------------------------------------------------------------------------

  /** Move the container to the size it has to have by now. */
  #paint() {
    const { bar, root } = this;
    if (!root || !bar.isConnected || !this.#measured) return;
    const vertical = this.#isVertical;
    const docked = this.variant === 'docked';
    const length = vertical ? bar.offsetHeight : bar.offsetWidth;
    const thickness = vertical ? bar.offsetWidth : bar.offsetHeight;
    if (!length) return;

    const fab = this.#slots.has('fab');
    const small =
      !docked &&
      ((this.collapsed && !this.used) || (this.scrollBehavior === 'collapse' && this.#reading));
    const boxes = this.#boxes.filter((box) => !this.overflow.includes(box));
    const key = boxes.find((box) => box === this.#key) ?? boxes[Math.floor((boxes.length - 1) / 2)];
    let { start, end } = this.#free;
    const shift = start;
    if (small && fab) start = length - end;
    else if (small && key) {
      const box = bar.getBoundingClientRect();
      const at = key.getBoundingClientRect();
      const rtl = getComputedStyle(this).direction === 'rtl';
      // Without the motion that the controls may be in.
      const moved = vertical ? at.top - box.top : rtl ? box.right - at.right : at.left - box.left;
      const from = moved - this.#drift(vertical, rtl) + shift;
      const size = vertical ? at.height : at.width;
      const around = Math.max(AROUND, (thickness - size) / 2);
      start = Math.max(0, from - around);
      end = Math.max(0, length - from - size - around);
    }

    // It only moves for a reason of its own. In everything else it follows the layout at once.
    const reason = [small, small && !fab && key, ...this.overflow];
    const last = this.#reason;
    const moves =
      this.#painted &&
      (reason.length !== last.length || reason.some((value, i) => value !== last[i]));
    this.#reason = reason;
    const first = !this.#painted;
    this.#painted = boxes.every((box) => !box.matches(':not(:defined)'));

    const turned = small !== this.#small;
    this.#small = small;
    this.setState('collapsed', small);
    this.#resizeTo({ start, end, shift, length }, thickness, moves);

    if (!turned) return;
    const grown = small && fab;
    bar.classList.toggle('gone', grown);
    this.fab.classList.toggle('grown', grown);
    if (first || !fab) return;
    move(this.fab, FAB, grown ? '0' : '1', grown ? '1' : '0');
    move(bar, 'opacity', grown ? 1 : 0, grown ? 0 : 1, { spring: 'fast-effects', essential: true });
  }

  /** Take the container from what it looks like to where its edges have to be. */
  #resizeTo(next: Cut, thickness: number, starts: boolean) {
    const { bar, surface, clip, items } = this;
    const vertical = this.#isVertical;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const last = this.#cut;
    this.#cut = next;

    const corner = parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 0;
    const radius = Math.min(thickness / 2, corner);
    const cutOf = (start: number, end: number) => {
      const [left, right] = rtl ? [end, start] : [start, end];
      return vertical
        ? `inset(${start}px 0px ${end}px 0px round ${radius}px)`
        : `inset(0px ${right}px 0px ${left}px round ${radius}px)`;
    };
    const cut = cutOf(next.start, next.end);
    bar.style.setProperty('--_cut-start', `${next.start}px`);
    bar.style.setProperty('--_cut-end', `${next.end}px`);
    bar.style.setProperty('--_cut', cut);
    items.style.setProperty('--_shift', next.shift ? this.#along(next.shift) : 'none');

    // The box may have another length by now. What people see of it has not moved with that.
    const grown = next.length - last.length;
    const same = !grown && (['start', 'end', 'shift'] as const).every((k) => last[k] === next[k]);
    if (same) return;
    const names = vertical
      ? (['inset-block-start', 'inset-block-end'] as const)
      : (['inset-inline-start', 'inset-inline-end'] as const);
    const seen = (element: HTMLElement, name: string, rest: number, part = 0) =>
      currentMotion(element, name)?.values[part] ?? rest;
    const align = this.#align;
    const start = Math.max(0, seen(surface, names[0], last.start) + grown * align);
    const end = Math.max(0, seen(surface, names[1], last.end) + grown * (1 - align));
    const drift = seen(items, 'translate', this.#sign(last.shift), vertical ? 1 : 0);
    const shift = this.#sign(drift) + grown * align;

    const moves =
      !prefersReducedMotion() &&
      (starts || names.some((name) => isMoving(surface, name)) || isMoving(items, 'translate')) &&
      [start - next.start, end - next.end, shift - next.shift].some((way) => Math.abs(way) > 0.5);
    clip.classList.toggle('cut', moves || next.start > 0 || next.end > 0);
    if (!moves) {
      for (const element of [surface, clip, items]) stopMotion(element);
      return;
    }
    animate(items, { translate: [this.#along(shift), this.#along(next.shift)] }, calm);
    this.#settle([
      animate(clip, { 'clip-path': [cutOf(start, end), cut] }, calm),
      animate(surface, { [names[0]]: [start, next.start], [names[1]]: [end, next.end] }, calm),
    ]);
  }

  /** Cut nothing off when the container is as big as its box and at rest. */
  async #settle(motions: MotionHandle[]) {
    const ended = await Promise.all(motions.map(({ finished }) => finished));
    const { start, end } = this.#cut;
    if (ended.every(Boolean)) this.clip.classList.toggle('cut', start > 0 || end > 0);
  }

  /** A distance along the toolbar as a `translate`. */
  #along(by: number) {
    return this.#isVertical ? `0px ${by}px` : `${this.#sign(by)}px 0px`;
  }

  /** Between a distance along the toolbar and one to the right or down. */
  #sign(by: number) {
    return !this.#isVertical && getComputedStyle(this).direction === 'rtl' ? -by : by;
  }

  /** Which part of the free room is before the container. It stays at the edges it is fixed to. */
  get #align() {
    const { position } = this;
    if (this.#slots.has('fab')) return 1;
    if (!position) return 0;
    const [first, last] = this.#isVertical ? ['top', 'bottom'] : ['start', 'end'];
    const at = position.split('-');
    return at.includes(last!) ? 1 : at.includes(first!) ? 0 : 0.5;
  }

  /** How far the controls are from their place at the start of the box. */
  #drift(vertical: boolean, rtl: boolean) {
    const [x = 0, y = 0] = getComputedStyle(this.items)
      .translate.split(' ')
      .map((n) => parseFloat(n) || 0);
    return vertical ? y : rtl ? -x : x;
  }

  /** Leave the screen, or come back. */
  #leave() {
    const { root } = this;
    if (!root) return;
    const away = this.exited || (this.scrollBehavior === 'hide' && this.#reading);
    root.inert = this.exited;
    if (this.exited) this.menu?.hide();
    if (away === this.#away) return;
    this.#away = away;
    this.setState('away', away);
    const to = this.#outside();
    root.style.setProperty('--_away', to);
    root.classList.toggle('away', away);
    if (!this.#painted) return;
    move(root, 'translate', away ? '0px 0px' : to, away ? to : '0px 0px');
    // Without a position the edge of the window may be far away.
    if (prefersReducedMotion() || !this.position)
      move(root, 'opacity', away ? 1 : 0, away ? 0 : 1, {
        spring: 'fast-effects',
        essential: true,
      });
    if (this.exited && away) {
      // It can be seen until it is gone.
      const seen = { visibility: ['visible', 'visible'] };
      root.animate(seen, 300);
    }
  }

  /** The way off the screen, over the nearest edge. */
  #outside() {
    const style = getComputedStyle(this);
    const { position } = this;
    const docked = this.variant === 'docked';
    const { offsetWidth, offsetHeight } = this.root!;
    // The margin and the shadow go, too.
    const more = docked ? 0 : 40;
    if (!docked && (position === 'start' || position === 'end' || (!position && this.vertical))) {
      const right = (position === 'start') === (style.direction === 'rtl');
      const edge = parseFloat(style.getPropertyValue(right ? 'right' : 'left')) || 0;
      const way = offsetWidth + more + edge;
      return `${right ? way : -way}px 0px`;
    }
    const top = !docked && position?.startsWith('top');
    const way = offsetHeight + more + (parseFloat(style.paddingBottom) || 0);
    return `0px ${top ? -way : way}px`;
  }

  #read(on: boolean) {
    if (this.#reading === on) return;
    this.#reading = on;
    this.#paint();
    this.#leave();
  }

  #scrolled(top: number) {
    const reading = this.#reading;
    const active = deepActiveElement();
    // Somebody uses it with the keyboard, or is in the menu, which would go along.
    const used = this.menu?.open || (active?.matches(':focus-visible') && holds(this, active));
    this.#turn = reading ? Math.max(this.#turn, top) : Math.min(this.#turn, top);
    if (used || top <= 0 || Math.abs(top - this.#turn) > SCROLL) {
      this.#read(!used && top > 0 && !reading);
      this.#turn = top;
    }
  }

  // Events ----------------------------------------------------------------------------------------

  readonly #focusin = (event: FocusEvent) => {
    const fab = this.#slots
      .elements('fab')
      .some((element) => event.composedPath().includes(element));
    // The FAB can be used while the others are behind it.
    if (fab && this.scrollBehavior !== 'hide') return;
    this.#turn = this.#scroll.top;
    if (!(event.composedPath()[0] as Element).matches(':focus-visible')) return;
    this.used = true;
    this.#read(false);
  };

  /** Before a button group, which only knows about its own buttons. */
  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const controls = this.#controls;
    const path = event.composedPath();
    const index = controls.findIndex((control) => path.includes(control));
    if (index < 0) return;
    const { key } = event;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const [forth, back] = this.#isVertical
      ? ['ArrowDown', 'ArrowUp']
      : rtl
        ? ['ArrowLeft', 'ArrowRight']
        : ['ArrowRight', 'ArrowLeft'];
    const step = key === forth ? 1 : key === back ? -1 : 0;
    const field = path[0] as HTMLInputElement;
    if (field.matches(TEXT)) {
      // In a text field the keys move the cursor first.
      if (!step || event.shiftKey || !atEnd(field, step)) return;
    } else if (field.matches(OWN_KEYS)) return;
    const next = step
      ? controls.at((index + step) % controls.length)
      : key === 'Home'
        ? controls[0]
        : key === 'End'
          ? controls.at(-1)
          : undefined;
    if (!next) return;
    event.preventDefault();
    this.roving.focus(next);
  };

  // Rendering -------------------------------------------------------------------------------------

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'toolbar', ariaOrientation: this.#isVertical ? 'vertical' : null });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (['scrollBehavior', 'scrollTarget', 'scrollTargetElement'].some((name) => changed.has(name)))
      this.#scroll.follow();
    if (changed.has('variant') || changed.has('vertical')) {
      this.#painted = false;
      for (const element of [this.surface, this.clip, this.items]) stopMotion(element);
    }
    // The observer measures before the browser paints. Then it is known what fits.
    if (['variant', 'vertical', 'position', 'keyAction'].some((name) => changed.has(name)))
      this.#watch();
    this.#paint();
    this.#leave();
  }

  protected override render() {
    const slots = this.#slots;
    const hides = this.overflow.length > 0;
    const sides = this.variant === 'docked' && (slots.has('leading') || slots.has('trailing'));
    return html`<div class="root">
      <div class="bar">
        <div class="surface" part="container"></div>
        <div class="clip">
          <div
            class=${classMap({ items: true, sides, hides, wide: this.wide })}
            @slotchange=${this.#slotted}
          >
            <slot name="leading"></slot><slot></slot><slot name="trailing"></slot>
            <m3e-icon-button
              class="more ${hides ? '' : 'off'}"
              variant="standard"
              aria-label=${strings.more}
              >${moreVertIcon}</m3e-icon-button
            >
          </div>
        </div>
      </div>
      <div class="fab ${slots.has('fab') ? '' : 'none'}"><slot name="fab"></slot></div>
      ${hides ? this.#renderMenu() : nothing}
    </div>`;
  }

  /** The button decides whether it can be on or off. */
  #choose(event: Event, action: Control) {
    action.click();
    if (Boolean(action.selected) !== (event.target as Control).selected) event.preventDefault();
  }

  #renderMenu() {
    const groups = groupsOf(this.overflow);
    const item = (action: Control, choice: boolean) =>
      html`<m3e-menu-item
        ?disabled=${action.matches('[disabled], :disabled')}
        .selected=${live(choice && Boolean(action.selected))}
        @click=${choice ? nothing : () => action.click()}
        @change=${choice ? (event: Event) => this.#choose(event, action) : nothing}
        >${iconOf(action)}${labelOf(action)}</m3e-menu-item
      >`;
    return html`<m3e-menu
      placement=${this.#isVertical ? 'start-end' : 'bottom-end'}
      .anchorElement=${this.more}
    >
      ${
        groups.length === 1 && !groups[0]!.choice
          ? groups[0]!.actions.map((action) => item(action, false))
          : groups.map(
              ({ actions, choice }) =>
                html`<m3e-menu-group selection=${choice || 'none'}>
                  ${actions.map((action) => item(action, choice !== ''))}
                </m3e-menu-group>`,
            )
      }
    </m3e-menu>`;
  }
}

const isAction = (box: Element) => box.matches(ACTION) || box.matches('m3e-button-group');

const isControl = (box: Element) => controlsIn(box).length > 0;

/** The controls in an element: itself, or what is inside of a group. */
function controlsIn(element: Element): Control[] {
  if (element.matches(NO_CONTROL)) return [];
  if (element.matches(`${NATIVE}, ${FIELDS}`)) return [element as Control];
  const inside = [...element.children].flatMap(controlsIn);
  if (inside.length) return inside;
  // A custom element that has not told yet whether it takes the focus.
  return element.localName.includes('-') ? [element as Control] : [];
}

/** Whether the cursor cannot move any further in a text field. */
function atEnd(field: HTMLInputElement, step: number) {
  const { selectionStart, selectionEnd, value } = field;
  if (selectionStart === null || selectionStart !== selectionEnd) return false;
  return selectionStart === (step > 0 ? value.length : 0);
}

interface MenuPart {
  actions: Control[];
  /** The buttons are toggle buttons, of which one or any number can be on. */
  choice: '' | 'single' | 'multiple';
}

/** Actions as parts of a menu: a line, a group or another kind of button starts a new one. */
function groupsOf(boxes: readonly HTMLElement[]): MenuPart[] {
  const parts: MenuPart[] = [];
  let open = false;
  for (const box of boxes) {
    if (box.matches('m3e-button-group')) {
      const select = box.getAttribute('select');
      const choice = select === 'single' || select === 'multiple' ? select : '';
      parts.push({ actions: controlsIn(box), choice });
      open = false;
    } else if (!box.matches(ACTION)) open = false;
    else {
      const choice = box.hasAttribute('toggle') ? 'multiple' : '';
      const last = parts.at(-1);
      if (open && last?.choice === choice) last.actions.push(box);
      else parts.push({ actions: [box], choice });
      open = true;
    }
  }
  return parts;
}

/** The name of a button, without the letters that make up its icon. */
function labelOf(action: Element): string {
  const label = action.getAttribute('aria-label');
  if (label) return label;
  const copy = action.cloneNode(true) as Element;
  for (const icon of copy.querySelectorAll('m3e-icon, svg, m3e-badge')) icon.remove();
  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

const icons = new WeakMap<Element, Element>();

/** A copy of the icon of a button. */
function iconOf(action: Element): Element | typeof nothing {
  const icon = action.querySelector('m3e-icon:not([slot="selected"]), svg, img');
  if (!icon) return nothing;
  let copy = icons.get(icon);
  if (!copy) {
    copy = icon.cloneNode(true) as Element;
    copy.setAttribute('slot', 'icon');
    copy.removeAttribute('id');
    icons.set(icon, copy);
  }
  return copy;
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-toolbar': M3eToolbar;
  }
}
