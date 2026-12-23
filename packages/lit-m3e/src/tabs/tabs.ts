import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { tabbables } from '../core/focus.js';
import { startMotion, stopMotion, takeMotion } from '../core/motion.js';
import { RovingController } from '../core/roving.js';
import { SingleSelect } from '../core/single-select.js';
import { M3eTab } from './tab.js';
import { M3eTabPanels, type TabStrip } from './tab-panels.js';
import styles from './tabs.css';

export { M3eTab, M3eTabPanels };

export type TabsVariant = 'primary' | 'secondary';
export type TabsAlign = 'stretch' | 'center' | 'start';
export type TabsActivation = 'manual' | 'automatic';

/** The indicator of primary tabs is shorter than the content, but never too short to see. */
const INSET = 2;
const SHORTEST = 24;

/** The two ends of the indicator, from the left edge of the row. */
type Span = readonly [left: number, right: number];

let count = 0;

/**
 * A row of tabs that switches between groups of related content.
 *
 * ```html
 * <m3e-tabs aria-label="Media" value="photos">
 *   <m3e-tab value="videos" panel="videos">Videos</m3e-tab>
 *   <m3e-tab value="photos" panel="photos">Photos</m3e-tab>
 * </m3e-tabs>
 * <m3e-tab-panels>
 *   <section id="videos">…</section>
 *   <section id="photos">…</section>
 * </m3e-tab-panels>
 * ```
 *
 * One tab is always active: the first, as long as `value` does not say something else. If you
 * remove the active tab, the one after it takes over. Panels can be anywhere on the page. In
 * `m3e-tab-panels` they slide. Without panels, listen for `change` and replace the content yourself.
 *
 * @slot - `m3e-tab` elements.
 *
 * @fires input - The user has chosen another tab. Cannot be cancelled.
 * @fires change - The user has chosen another tab. Cancel it to stay.
 *
 * @csspart scroller - The visible part of the row.
 * @csspart indicator - The active indicator.
 *
 * @see https://m3.material.io/components/tabs/overview
 */
@define('m3e-tabs')
export class M3eTabs extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * The active tab: the `value` of a tab, or its position from `0` if it has none. It follows the
   * user, and can be set at any time.
   */
  @property() value = '';

  /** `secondary` is for a second level of tabs inside of the content, below primary tabs. */
  @property(option) variant: TabsVariant = 'primary';

  /**
   * Makes every tab as wide as its label, and the row scrolls. For more than four tabs, or for
   * long labels. Without it all tabs are visible and share the width.
   */
  @property(flag) scrollable = false;

  /**
   * What fixed tabs do in a wide window. `stretch` shares all of the width. With the others each is
   * as wide as the widest, as a group in the center or at the start.
   */
  @property(option) align: TabsAlign = 'stretch';

  /** Puts icons beside the labels and not above them. Secondary tabs always have them there. */
  @property({ ...flag, attribute: 'inline-icon' }) inlineIcon = false;

  /**
   * What an arrow key does. `manual` moves the focus only, and Space or Enter activates the tab.
   * `automatic` activates it at once. Use that if the content is there without a delay.
   */
  @property(option) activation: TabsActivation = 'manual';

  @query('.scroller') private readonly scroller!: HTMLElement;
  @query('.row') private readonly row!: HTMLElement;
  @query('.indicator') private readonly indicator!: HTMLElement;

  readonly #choice = new SingleSelect<M3eTab>(this, { items: () => this.#tabs, required: true });
  #sizes: ResizeObserver | null = null;
  readonly #observed = new Set<Element>();
  #width = 0;

  /** The tab that the indicator is at, and its position in the row. */
  #at: M3eTab | undefined;
  #index = 0;
  /** The row when the indicator was placed: middle of the tab, and width of all. */
  #placed: { tab: M3eTab; middle: number; total: number; span: Span } | null = null;
  /** Where the row was scrolled to for the active tab. */
  #goal = 0;
  /**
   * How far a finger has pulled the content to the next tab, and how fast it was when it left.
   * `null` as long as it is there.
   */
  #pull: { to: M3eTab | undefined; part: number; speed: number | null } | null = null;

  constructor() {
    super();
    const roving = new RovingController<M3eTab>(this, {
      items: () => this.#tabs.filter((tab) => !tab.disabled),
      orientation: () => 'horizontal',
      // A row without an end could trap people who cannot see it.
      wrap: false,
      current: () => this.#choice.selected,
      onMove: (tab) => {
        if (this.activation === 'automatic' && tab.href === undefined && !tab.softDisabled) {
          this.#choice.choose(tab);
        }
      },
    });
    if (isServer) return;
    // Tab enters at the active tab again, wherever the arrow keys have been.
    this.addEventListener('focusout', (event) => {
      if (!this.contains(event.relatedTarget as Node | null)) roving.sync();
    });
  }

  get #tabs(): M3eTab[] {
    const { children } = this;
    return children ? [...children].filter((child) => child instanceof M3eTab) : [];
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#sizes = new ResizeObserver(() => this.#resized());
    this.#observed.clear();
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
    this.#at = undefined;
    this.#placed = null;
    this.#pull = null;
    if (this.hasUpdated) stopMotion(this.indicator);
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'tablist' });
    if (isServer) return;
    const { variant, inlineIcon, scrollable } = this;
    const layout = [
      variant,
      (inlineIcon || variant === 'secondary') && 'inline',
      scrollable && 'scroll',
    ]
      .filter(Boolean)
      .join(' ');
    for (const tab of this.#tabs) {
      if (tab.getAttribute('layout') !== layout) tab.setAttribute('layout', layout);
    }
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (!this.isConnected) return;
    this.#observe();
    // Tabs that have just been added have no content to measure yet.
    void Promise.all(this.#tabs.map((tab) => tab.updateComplete)).then(() => this.#follow());
  }

  /** Bring indicator, scroll position and panels in line with the active tab. */
  #follow() {
    if (!this.isConnected) return;
    this.#observe();
    const before = this.#at;
    const tab = this.#choice.selected;
    if (tab === before && this.#pull?.speed === null) return;
    this.#at = tab;
    if (!before) this.#width = this.scroller.offsetWidth;
    if (tab !== before) this.#reveal(tab, !!before);
    else if (this.#isInPlace) this.#reveal(tab, false);
    this.#place(!!before);
    this.#show(tab, before);
    this.#pull = null;
  }

  #observe() {
    const wanted = new Set<Element>([
      this.scroller,
      ...this.#tabs.map((tab) => tab.content).filter(Boolean),
    ]);
    for (const element of this.#observed) {
      if (wanted.has(element)) continue;
      this.#observed.delete(element);
      this.#sizes?.unobserve(element);
    }
    for (const element of wanted) {
      if (this.#observed.has(element)) continue;
      this.#observed.add(element);
      this.#sizes?.observe(element);
    }
  }

  #resized() {
    const { offsetWidth } = this.scroller;
    // The content of a tab has changed, such as a badge. Else the whole row has another width.
    const same = offsetWidth === this.#width;
    this.#width = offsetWidth;
    if (!this.#at || this.#pull) return;
    if (!same || this.#isInPlace) this.#reveal(this.#at, false);
    this.#place(same);
  }

  get #rtl() {
    return getComputedStyle(this).direction === 'rtl';
  }

  /** A scroll position that the row can have. */
  #clamp(left: number) {
    const { scrollWidth, clientWidth } = this.scroller;
    const end = scrollWidth - clientWidth;
    return this.#rtl ? Math.min(0, Math.max(left, -end)) : Math.max(0, Math.min(left, end));
  }

  /** Whether the row is still where it was scrolled to, and not where the user wants it. */
  get #isInPlace() {
    return Math.abs(this.scroller.scrollLeft - this.#clamp(this.#goal)) < 2;
  }

  #edges(element: Element): Span {
    const { row } = this;
    const frame = row.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    // The row can be in something that grows, such as a dialog that opens.
    const scale = frame.width / row.offsetWidth || 1;
    return [(box.left - frame.left) / scale, (box.right - frame.left) / scale];
  }

  /** Where the indicator belongs for a tab. */
  #span(tab: M3eTab): Span {
    const primary = this.variant === 'primary';
    const [left, right] = this.#edges((primary && tab.content) || tab);
    if (!primary) return [left, right];
    const middle = (left + right) / 2;
    const half = Math.max(right - left - 2 * INSET, SHORTEST) / 2;
    return [middle - half, middle + half];
  }

  #place(moves: boolean) {
    const { indicator } = this;
    const tab = this.#at;
    const total = this.row.offsetWidth;
    const placed = this.#placed;
    indicator.classList.toggle('none', !tab);
    if (!tab || !total) {
      this.#placed = null;
      return;
    }
    const span = this.#span(tab);
    const edges = this.#edges(tab);
    const middle = (edges[0] + edges[1]) / 2;
    const pull = this.#pull;
    this.#placed = { tab, middle, total, span };
    if (
      placed?.tab === tab &&
      placed.total === total &&
      !pull &&
      span.every((x, i) => Math.abs(x - placed.span[i]!) < 0.1)
    ) {
      return;
    }
    // Speed of the ends while a finger moves the content.
    const pulled = pull && this.#between(pull.part, pull.to);
    const ahead = pull && this.#between(pull.part + 0.01, pull.to);
    const speeds = [0, 1].map((i) =>
      pull ? ((ahead![i]! - pulled![i]!) / 0.01) * (pull.speed ?? 0) : 0,
    );

    // If the tab itself is in another place now, the indicator is there at once too.
    const grown = placed ? total - placed.total : 0;
    const shift = placed?.tab === tab ? middle - placed.middle : this.#rtl ? grown : 0;
    const style = getComputedStyle(indicator);
    const motions = (['left', 'right'] as const).map((edge, i) => {
      const now = takeMotion(indicator, edge);
      return {
        from:
          (now?.values[0] ?? parseFloat(style.getPropertyValue(edge))) +
          (i ? grown - shift : shift),
        velocity: now?.velocities[0] ?? (i ? -1 : 1) * speeds[i]!,
      };
    });
    const ends = [span[0], total - span[1]] as const;
    indicator.style.left = `${ends[0]}px`;
    indicator.style.right = `${ends[1]}px`;
    if (!moves || !placed) return;
    const way = span[0] + span[1] - (motions[0]!.from + total - motions[1]!.from);
    (['left', 'right'] as const).forEach((edge, i) => {
      const { from, velocity } = motions[i]!;
      // The end in front runs ahead, and the one behind follows: the indicator stretches.
      const behind = i ? way < -1 : way > 1;
      startMotion(
        indicator,
        [{ property: edge, from: [from], velocities: [velocity], to: `${ends[i]}px` }],
        { spring: behind ? 'slow-spatial' : 'default-spatial' },
      );
    });
  }

  /** The indicator on the way from the active tab to another one, or against the end of the row. */
  #between(part: number, to: M3eTab | undefined): Span {
    const from = this.#span(this.#at!);
    if (!to) return from;
    const goal = this.#span(to);
    const right = goal[0] > from[0];
    const quarter = (Math.min(Math.max(part, 0), 1) * Math.PI) / 2;
    const front = Math.sin(quarter);
    const back = 1 - Math.cos(quarter);
    const mix = (i: 0 | 1, amount: number) => from[i] + (goal[i] - from[i]) * amount;
    return right ? [mix(0, back), mix(1, front)] : [mix(0, front), mix(1, back)];
  }

  /** Scroll the tab to the middle, so that its neighbours are visible too. */
  #reveal(tab: M3eTab | undefined, smooth: boolean) {
    const { scroller } = this;
    if (!tab || !scroller.clientWidth) return;
    const box = tab.getBoundingClientRect();
    const frame = scroller.getBoundingClientRect();
    const by = (box.left + box.right - frame.left - frame.right) / 2;
    this.#goal = this.#clamp(scroller.scrollLeft + by);
    if (Math.abs(this.#goal - scroller.scrollLeft) < 1) return;
    scroller.scrollTo({ left: this.#goal, behavior: smooth ? 'auto' : 'instant' });
  }

  #panelOf(tab: M3eTab | undefined): HTMLElement | null {
    const id = tab?.panel;
    const root = this.getRootNode() as Document | ShadowRoot;
    return id && 'getElementById' in root ? root.getElementById(id) : null;
  }

  #show(tab: M3eTab | undefined, before: M3eTab | undefined) {
    const tabs = this.#tabs;
    const active = this.#panelOf(tab);
    // Also those of tabs that are gone.
    const panels = new Set(this.#panels);
    this.#panels.clear();
    for (const each of tabs) {
      const panel = this.#panelOf(each);
      if (!panel) continue;
      panels.add(panel);
      this.#panels.add(panel);
      this.#name(panel, each);
      if (panel === active) this.#reach(panel);
    }
    const groups = new Set<M3eTabPanels>();
    for (const panel of panels) {
      const group = panel.parentElement;
      if (group instanceof M3eTabPanels) groups.add(group);
      else panel.hidden = panel !== active;
    }

    const index = tab ? tabs.indexOf(tab) : 0;
    const old = before ? tabs.indexOf(before) : -1;
    // If the last tab was removed, the panel comes from the start. Else the next one moves up.
    const step = old < 0 ? Math.sign(index - this.#index) || 1 : Math.sign(index - old);
    this.#index = index;
    for (const group of groups) {
      group.strip = this.#strip;
      const own = active?.parentElement === group ? active : null;
      group.show(own, before ? step : 0);
    }
  }

  readonly #panels = new Set<HTMLElement>();

  /** Role and name of a panel, if it does not have its own. */
  #name(panel: HTMLElement, tab: M3eTab) {
    tab.id ||= `m3e-tab-${++count}`;
    tab.setAttribute('aria-controls', panel.id);
    if (!panel.hasAttribute('role')) panel.setAttribute('role', 'tabpanel');
    const names = panel.getAttribute('aria-labelledby');
    if (names === null ? panel.hasAttribute('aria-label') : names !== this.#names.get(panel))
      return;
    panel.setAttribute('aria-labelledby', tab.id);
    this.#names.set(panel, tab.id);
  }

  readonly #names = new WeakMap<HTMLElement, string>();

  /** A panel in which the Tab key finds nothing would be skipped, so it takes the focus itself. */
  #reach(panel: HTMLElement) {
    requestAnimationFrame(() => {
      if (panel.hidden || (panel.hasAttribute('tabindex') && !this.#reached.has(panel))) return;
      if (tabbables(panel).some((element) => element !== panel)) panel.removeAttribute('tabindex');
      else {
        panel.tabIndex = 0;
        this.#reached.add(panel);
      }
    });
  }

  readonly #reached = new WeakSet<HTMLElement>();

  /** For panels that are moved by a finger. */
  readonly #strip: TabStrip = {
    neighbour: (step) => {
      const tab = this.#next(step);
      return this.#panelOf(tab);
    },
    pull: (step, part) => {
      if (!this.#at) return;
      const to = this.#next(step);
      this.#pull = { to, part, speed: null };
      stopMotion(this.indicator);
      const [left, right] = this.#between(part, to);
      this.indicator.style.left = `${left}px`;
      this.indicator.style.right = `${this.row.offsetWidth - right}px`;
    },
    release: (step, speed) => {
      const pull = this.#pull;
      if (pull) pull.speed = speed;
      const to = step ? this.#next(step) : undefined;
      if (to && this.#choice.choose(to)) return;
      this.#follow();
    },
  };

  /** The next tab that can be chosen, in the order of the row. */
  #next(step: number): M3eTab | undefined {
    const tabs = this.#tabs;
    const at = tabs.indexOf(this.#at!);
    if (at < 0) return undefined;
    for (let i = at + step; tabs[i]; i += step) {
      const tab = tabs[i]!;
      if (!tab.disabled && !tab.softDisabled && this.#panelOf(tab)) return tab;
    }
    return undefined;
  }

  protected override render() {
    return html`
      <div class="scroller" part="scroller">
        <div class="row">
          <slot></slot>
          <span class="indicator" part="indicator"></span>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-tabs': M3eTabs;
  }
}
