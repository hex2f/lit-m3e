import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import type { ButtonShape, ButtonSize } from '../button/button.js';
import { define, flag, option } from '../core/element.js';
import { deepActiveElement, holds } from '../core/focus.js';
import { moreVertIcon } from '../core/icons.js';
import { animate, isMoving, prefersReducedMotion, stopMotion } from '../core/motion.js';
import { fitting, iconOf, labelOf, lengthOf } from '../core/overflow.js';
import { strings } from '../core/strings.js';
import styles from './button-group.css';
import { ButtonSetElement, type SetItem } from './button-set.js';

export type ButtonGroupVariant = 'standard' | 'connected';
export type ButtonGroupSelection = 'none' | 'single' | 'multiple';

/** `pressed.item.width.multiplier`: a pressed button grows by 15%. */
const GROWTH = 0.15;

/** The part of its padding that a button can give to a neighbour, before its content gets tight. */
const YIELD = 0.75;

/**
 * Puts related buttons next to each other and links their shape and motion.
 *
 * In a `standard` group a pressed button gets wider and its neighbours narrower, so that the group
 * keeps its width. A `connected` group is for picking an option, switching a view or sorting: the
 * buttons share the full width and only their corners change.
 *
 * It holds `m3e-button` and `m3e-icon-button`. Use one size and one shape per group, and one
 * variant in a connected group. On large windows give a connected group a `max-inline-size`. Icon
 * buttons in it get no wider than with `width="wide"`, so a group of only icon buttons may leave
 * room at its end.
 *
 * The buttons fire `input` and `change`, which bubble through the group. With `overflow` they also do
 * when they are chosen in the menu, and they get the `click`.
 *
 * ```html
 * <m3e-button-group variant="connected" selection="single" required aria-label="View">
 *   <m3e-button value="day" selected>Day</m3e-button>
 *   <m3e-button value="week">Week</m3e-button>
 * </m3e-button-group>
 * ```
 *
 * @slot - The buttons.
 *
 * @see https://m3.material.io/components/button-groups/overview
 */
@define('m3e-button-group')
export class M3eButtonGroup extends ButtonSetElement {
  static override styles: CSSResultGroup = styles;

  /** Separate buttons that react to each other, or buttons joined to one control. */
  @property(option) variant: ButtonGroupVariant = 'standard';

  /** Size of all buttons in the group. Leave it out to size each on its own. */
  @property({ reflect: true }) size?: ButtonSize;

  /** Shape of all buttons in the group. Leave it out to shape each on its own. */
  @property({ reflect: true }) shape?: ButtonShape;

  /** Makes all buttons toggle buttons, of which one or any number can be selected. */
  @property(option) selection: ButtonGroupSelection = 'none';

  /**
   * Moves the last buttons of a standard group into a menu when they do not fit, and back when there
   * is room again. Without it the group is always as wide as its buttons.
   */
  @property(flag) overflow = false;

  /** The buttons that are in the menu. */
  @state() private hiddenItems: readonly SetItem[] = [];

  @query('.more') private readonly more!: SetItem | null;
  @query('.all') private readonly all!: HTMLElement | null;

  constructor() {
    super();
    if (isServer) return;
    // Does not bubble.
    this.addEventListener('m3e-press', () => this.#spread(), true);
  }

  protected override get stops() {
    if (!this.hiddenItems.length) return this.items;
    const shown = this.items.filter((item) => !this.hiddenItems.includes(item));
    return this.more ? [...shown, this.more] : shown;
  }

  get #overflows() {
    return this.overflow && this.variant === 'standard';
  }

  protected override get groupRole() {
    return this.parentElement?.closest('[role="toolbar"]') ? 'group' : 'toolbar';
  }

  protected override get itemRole() {
    return this.selection === 'single' ? 'radio' : null;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#unwatch();
    // They may go on without this group.
    for (const item of this.hiddenItems) item.removeAttribute('data-overflow');
    for (const surface of this.#spreads.keys()) this.#reset(surface);
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasUpdated || !this.#overflows) return;
    this.#watch();
    this.#fit();
  }

  protected override render() {
    // The size decides about the gap and the inner corners.
    const size = this.size ?? this.items[0]?.getAttribute('size') ?? 's';
    return this.#overflows
      ? html`
          <div class="row ${size}">${this.renderSlot(size)}${this.#renderMore(size)}</div>
          <span class="all"></span>
          ${this.#renderMenu()}
        `
      : this.renderSlot(size);
  }

  #renderMore(size: string) {
    const items = this.hiddenItems;
    const variant = items.at(-1)?.getAttribute('variant');
    return html`
      <m3e-icon-button
        class="more ${items.length ? '' : 'off'}"
        size=${size}
        shape=${this.shape ?? 'round'}
        width="narrow"
        variant=${variant === 'outlined' ? variant : 'tonal'}
        aria-label=${strings.more}
        @m3e-press=${() => this.#spread()}
        @click=${this.#early}
        >${moreVertIcon}</m3e-icon-button
      >
    `;
  }

  #renderMenu() {
    const { selection, hiddenItems: items } = this;
    if (!items.length) return nothing;
    // Without a choice of the group, a button can still be a toggle button on its own.
    const kind = (item: SetItem) =>
      selection === 'none' && item.hasAttribute('toggle') ? 'multiple' : selection;
    const runs = items.reduce<SetItem[][]>((all, item) => {
      if (all.length && kind(all.at(-1)![0]!) === kind(item)) all.at(-1)!.push(item);
      else all.push([item]);
      return all;
    }, []);
    // A menu item is not a button of the group, so its click stays here.
    return html`<span @click=${(event: Event) => event.stopPropagation()}>
      <m3e-menu placement="bottom-end" selection=${kind(items[0]!)} .anchorElement=${this.more}>
        ${
          runs.length === 1
            ? items.map((item) => this.#renderItem(item, kind(item) !== 'none'))
            : runs.map(
                (run) =>
                  html`<m3e-menu-group selection=${kind(run[0]!)}>
                    ${run.map((item) => this.#renderItem(item, kind(item) !== 'none'))}
                  </m3e-menu-group>`,
              )
        }
      </m3e-menu>
    </span>`;
  }

  #renderItem(item: SetItem, choice: boolean) {
    return html`<m3e-menu-item
      ?disabled=${item.matches('[disabled], :disabled')}
      .selected=${live(choice && Boolean(item.selected))}
      @click=${() => this.#choose(item)}
      >${iconOf(item)}${labelOf(item)}</m3e-menu-item
    >`;
  }

  /** The menu opens on its own. If it is still loading, it opens as soon as it is there. */
  readonly #early = () => {
    const menu = this.renderRoot.querySelector('m3e-menu');
    if (!customElements.get('m3e-menu')) menu?.toggleAttribute('open');
  };

  #choose(item: SetItem) {
    item.click();
    // The group may have refused, and then the menu has to show that.
    queueMicrotask(() => this.requestUpdate());
  }

  #resize: ResizeObserver | null = null;
  #content: MutationObserver | null = null;
  #beside: MutationObserver | null = null;
  readonly #widths = new WeakMap<Element, number>();

  /** Find out which buttons fit, now and whenever the room or the buttons change. */
  #watch() {
    if (this.#resize) return;
    // Only groups that need them pay for the menu and its button.
    void Promise.all([
      import('../icon-button/icon-button.js'),
      import('../menu/menu.js'),
      document.fonts?.ready,
    ]).then(() => this.#fit());
    this.#resize = new ResizeObserver((entries) => this.#resized(entries));
    this.#observeRoom();
    this.#content = new MutationObserver(() => this.#fit());
    this.#content.observe(this, { subtree: true, childList: true, characterData: true });
    this.#beside = new MutationObserver(() => {
      this.#observeRoom();
      // What has gone does not report a new width.
      this.#fit();
    });
    if (this.parentNode) this.#beside.observe(this.parentNode, { childList: true });
  }

  #unwatch() {
    this.#resize?.disconnect();
    this.#content?.disconnect();
    this.#beside?.disconnect();
    this.#resize = this.#content = this.#beside = null;
  }

  /**
   * The group is only as wide as the buttons it shows, so its own size does not tell when there is
   * more room. The elements around it and beside it do.
   */
  #observeRoom() {
    this.#resize?.disconnect();
    this.#resize?.observe(this);
    for (let node = outside(this); node; node = outside(node)) this.#resize?.observe(node);
    for (const element of this.parentElement?.children ?? []) this.#resize?.observe(element);
  }

  #resized(entries: ResizeObserverEntry[]) {
    const changed = entries.filter(({ target, contentRect: { width } }) => {
      const before = this.#widths.get(target);
      this.#widths.set(target, width);
      return before !== width;
    });
    if (!changed.length) return;
    let top: Element | null = null;
    for (let node = outside(this); node; node = outside(node))
      if (changed.some(({ target }) => target === node)) top = node;
    this.#fit(top);
  }

  /**
   * An observer may only change what is inside of the elements it has just seen. `top` is the
   * outermost one of those around the group. If something else changes too, the new width of the
   * group has to wait for the next frame.
   */
  #fit(top?: Element | null) {
    const { all, more } = this;
    if (!all || !more || !this.isConnected) return;
    const active = deepActiveElement();
    const outer: Element[] = [];
    if (top !== undefined)
      for (let node: Element | null = top ?? this; node; node = outside(node)) outer.push(node);
    const sizes = () => outer.map(sizeOf).join();
    const settled = sizes();
    const before = all.style.inlineSize;
    // All show for a moment to be measured. Nothing is painted in between.
    for (const item of this.hiddenItems) item.removeAttribute('data-overflow');
    const items = this.items.filter((item) => item.offsetWidth);
    const row = more.parentElement!;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const widths = items.map(widthOf);
    all.style.inlineSize = `${lengthOf(widths, gap)}px`;
    const count = fitting(widths, gap, widthOf(more), widthOf(row));
    if (count < items.length)
      all.style.inlineSize = `${lengthOf([...widths.slice(0, count), widthOf(more)], gap)}px`;
    let hidden: readonly SetItem[] = items.slice(count);
    for (const item of hidden) item.setAttribute('data-overflow', '');
    if (sizes() !== settled) {
      all.style.inlineSize = before;
      // Buttons that come back would make it wider too, and a tall one that goes makes it lower.
      if (hidden.length < this.hiddenItems.length || sizes() !== settled) {
        for (const item of hidden) item.removeAttribute('data-overflow');
        hidden = this.hiddenItems;
      }
      requestAnimationFrame(() => this.#fit());
    }
    this.#hide(hidden, active);
  }

  #hide(hidden: readonly SetItem[], active: Element | null) {
    const before = this.hiddenItems;
    const lost = active && hidden.some((item) => holds(item, active));
    for (const item of hidden) item.setAttribute('data-overflow', '');
    if (hidden.length === before.length && hidden.every((item, i) => item === before[i])) return;
    this.hiddenItems = hidden;
    const back = before.filter((item) => !hidden.includes(item) && item.isConnected);
    const news = this.more && hidden.length && !before.length ? [...back, this.more] : back;
    for (const item of news)
      animate(item, { opacity: [0, 1] }, { spring: 'default-effects', essential: true });
    if (lost) void this.updateComplete.then(() => this.more?.focus({ preventScroll: true }));
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (['size', 'shape', 'selection'].some((name) => changed.has(name))) this.adoptAll();
    if (changed.has('variant')) this.#spread();
    if (!['overflow', 'variant', 'size'].some((name) => changed.has(name))) return;
    if (this.#overflows) {
      this.#watch();
      this.#fit();
    } else if (this.#resize) {
      this.#unwatch();
      for (const item of this.hiddenItems) item.removeAttribute('data-overflow');
      this.hiddenItems = [];
    }
  }

  protected override itemsChanged() {
    this.#spread();
    if (this.#resize) this.#fit();
  }

  /** Buttons that this group has made toggle buttons. */
  readonly #toggled = new WeakSet<SetItem>();

  protected override adopt(item: SetItem) {
    const { size, shape, selection } = this;
    if (size) item.setAttribute('size', size);
    if (shape) item.setAttribute('shape', shape);
    if (selection === 'none') {
      if (this.#toggled.delete(item)) item.removeAttribute('toggle');
    } else if (!item.hasAttribute('toggle')) {
      item.setAttribute('toggle', '');
      this.#toggled.add(item);
    }
    if (selection !== 'single' && item.getAttribute('role') === 'radio') {
      item.setAttribute('role', 'button');
      item.requestUpdate?.(); // It says `aria-pressed` instead of `aria-checked` then.
    }
  }

  /** By how much the surface of a button reaches over its box, at its start and end. */
  readonly #spreads = new Map<HTMLElement, readonly [start: number, end: number]>();

  /**
   * Let pressed buttons grow into their neighbours. The boxes of the buttons stay as they are and
   * only their surfaces change, so nothing in or around the group moves.
   */
  #spread() {
    const items = this.stops.filter((item) => item.offsetWidth);
    const surfaces = items.map(surfaceOf);
    const spreads = items.map((): [number, number] => [0, 0]);
    if (this.variant === 'standard' && !prefersReducedMotion()) {
      items.forEach((item, i) => {
        if (!surfaces[i] || !item.matches(':state(pressed)')) return;
        const sides = [i - 1, i + 1];
        const growth = (item.offsetWidth * GROWTH) / sides.filter((side) => surfaces[side]).length;
        sides.forEach((side, end) => {
          const neighbour = surfaces[side];
          if (!neighbour) return;
          const amount = Math.min(growth, paddingOf(neighbour) * YIELD);
          spreads[i]![end]! += amount;
          spreads[side]![1 - end]! -= amount;
        });
      });
    }
    for (const surface of this.#spreads.keys())
      if (!surfaces.includes(surface)) this.#reset(surface);
    const same = surfaces.every((surface, i) => {
      const [start, end] = (surface && this.#spreads.get(surface)) ?? [0, 0];
      return !surface || (start === spreads[i]![0] && end === spreads[i]![1]);
    });
    // All or none: a spring that starts again does so with the next frame. A neighbour that went on
    // would be ahead of it, and the space between the two would change.
    if (!same) surfaces.forEach((surface, i) => surface && this.#move(surface, spreads[i]!));
  }

  #move(surface: HTMLElement, [start, end]: readonly [number, number]) {
    const [oldStart, oldEnd] = this.#spreads.get(surface) ?? [0, 0];
    if (oldStart === start && oldEnd === end && !isMoving(surface, 'inline-size')) return;
    this.#spreads.set(surface, [start, end]);
    const size = (by: number) => `calc(100% + ${by}px)`;
    const { style } = surface;
    style.flex = 'none';
    style.inlineSize = size(start + end);
    style.insetInlineStart = `${-start}px`;
    const from = (name: string, value: string) => (isMoving(surface, name) ? null : value);
    const motion = animate(
      surface,
      {
        'inline-size': [from('inline-size', size(oldStart + oldEnd)), size(start + end)],
        'inset-inline-start': [from('inset-inline-start', `${-oldStart}px`), `${-start}px`],
      },
      { spring: 'fast-spatial' },
    );
    if (start || end) return;
    motion.finished.then((ended) => {
      if (ended) this.#reset(surface);
    });
  }

  #reset(surface: HTMLElement) {
    this.#spreads.delete(surface);
    stopMotion(surface, 'inline-size', 'inset-inline-start');
    const { style } = surface;
    style.flex = style.inlineSize = style.insetInlineStart = '';
  }
}

/** The element around another one, as it is laid out. */
const outside = (element: Element): Element | null =>
  element.assignedSlot ??
  element.parentElement ??
  (element.getRootNode() as Partial<ShadowRoot>).host ??
  null;

const sizeOf = (element: Element) => {
  const { width, height } = getComputedStyle(element);
  return `${width} ${height}`;
};

/** The width in the layout, with fractions and without transforms. */
const widthOf = (element: Element) => parseFloat(getComputedStyle(element).width) || 0;

const surfaceOf = (item: SetItem) =>
  item.shadowRoot?.querySelector<HTMLElement>('.surface') ?? null;

const paddingOf = (surface: HTMLElement) => {
  const { paddingLeft, paddingRight } = getComputedStyle(surface);
  return parseFloat(paddingLeft) + parseFloat(paddingRight);
};

declare global {
  interface HTMLElementTagNameMap {
    'm3e-button-group': M3eButtonGroup;
  }
}
