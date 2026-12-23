import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { define, option } from '../core/element.js';
import { deepActiveElement, holds, tabbables } from '../core/focus.js';
import { composes } from '../core/form-control.js';
import {
  animate,
  isMoving,
  prefersReducedMotion,
  type MotionHandle,
  type MotionOptions,
} from '../core/motion.js';
import {
  followKeyboard,
  OverlayElement,
  swallowClick,
  together,
  type CloseReason,
} from '../core/overlay.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import type { M3eSearchBar } from '../search-bar/search-bar.js';
import '../search-bar/search-bar.js';
import styles from './search-view.css';

export type SearchViewVariant = 'contained' | 'divided';
export type SearchViewLayout = 'auto' | 'full-screen' | 'docked';

/** How much a contained bar grows on each side in the docked layout: margins of 24px become 12px. */
const GROW = 12;
/** Distance to the edges of the window. */
const EDGE = 12;
/** The smallest height of a docked view. */
const LOW = 240;
/** Results that change with every letter are only announced when they have come to rest. */
const REST = 500;

/** What people can click in the results. */
const ACTION = 'a[href], button, [tabindex], [role="button"], [role="link"], [role="option"]';

const fast = { spring: 'fast-effects', essential: true } as const;

/** Go on from where a property is, or start at a value if it is at rest. */
const move = (
  element: HTMLElement,
  name: string,
  from: string | number,
  to: string | number,
  options: MotionOptions,
) => animate(element, { [name]: [isMoving(element, name) ? null : from, to] }, options);

/**
 * Suggestions and results for a search bar. The bar grows into the view as soon as people use it:
 * over the whole screen on small windows, and as a panel below the bar on larger ones.
 *
 * ```html
 * <m3e-search-view>
 *   <m3e-search-bar slot="bar" label="Search your messages">…</m3e-search-bar>
 *   <m3e-list aria-label="Recent">
 *     <m3e-list-item interactive value="Peanut">Peanut</m3e-list-item>
 *   </m3e-list>
 * </m3e-search-view>
 * ```
 *
 * Listen to `input` on the bar to update the results while people type, and to `search` to run the
 * search. The view closes after a search. If the results are shown inside of it, cancel the
 * `search` event. Then the focus goes from the field to the results, so that an on-screen keyboard
 * makes room for them.
 *
 * The back button and Escape bring back the text from before. A press outside keeps it.
 *
 * A click on a result closes the view. If the result has a `value`, that becomes the text in the
 * bar and is searched for. To let a button inside of a result do something else, call
 * `preventDefault()` on its click.
 *
 * In the field, the down arrow goes to the results. The arrow keys move through them, and from the
 * first one back to the field.
 *
 * @slot bar - The `m3e-search-bar`.
 * @slot - What people can choose from, usually one or more `m3e-list`. Say with a label what they
 * are, such as "Recent".
 *
 * @fires open - It starts to open.
 * @fires opened - It is open.
 * @fires close - It starts to close. Can be cancelled if the user closes it.
 * @fires closed - It is closed.
 *
 * @csspart panel - The container of the results.
 *
 * @see https://m3.material.io/components/search/overview
 */
@define('m3e-search-view')
export class M3eSearchView extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /**
   * `contained` keeps the bar as it is, with the results in a container of their own. `divided` is
   * the older style, one container with a line below the text.
   */
  @property(option) variant: SearchViewVariant = 'contained';

  /** `auto` fills windows below 600px, and is docked to the bar in wider ones. */
  @property(option) layout: SearchViewLayout = 'auto';

  @state() private compact = false;

  @query('.field') private readonly field!: HTMLElement;
  @query('.panel') private readonly panel!: HTMLElement;
  @query('.results') private readonly results!: HTMLElement;
  @query('.divider') private readonly divider!: HTMLElement;
  @query('.scrim') private readonly scrim!: HTMLElement;
  @query('.status') private readonly status!: HTMLElement | null;

  readonly #slots = new SlotController(this);
  readonly #window = isServer ? null : matchMedia('(width < 600px)');
  readonly #resize = isServer ? null : new ResizeObserver(() => this.#place());
  readonly #changes = isServer ? null : new MutationObserver(() => this.#announce());
  #timer = 0;

  #stopKeyboard: (() => void) | null = null;
  /** Height of the on-screen keyboard. */
  #covered = 0;

  /** Whether the last thing the user did was on the keyboard. */
  #keyboard = false;
  /** It closes because of a search. The field does not keep the focus then. */
  #searched = false;
  /** The text in the bar when the view opened. */
  #before: string | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('search', this.#search);
    this.addEventListener('beforeinput', this.#remember);
    const capture = { capture: true };
    this.addEventListener('pointerdown', () => (this.#keyboard = false), capture);
    this.addEventListener('keydown', () => (this.#keyboard = true), capture);
  }

  protected override get locksScroll() {
    return true;
  }

  /** The search bar in the view. */
  get bar(): M3eSearchBar | null {
    return this.#slots.elements<M3eSearchBar>('bar')[0] ?? null;
  }

  get #filled() {
    return this.#slots.elements().some((element) => !element.hidden);
  }

  get #docked() {
    return this.layout === 'auto' ? !this.compact : this.layout === 'docked';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAria({ role: 'search' });
    this.#window?.addEventListener('change', this.#measure);
    this.#measure();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#window?.removeEventListener('change', this.#measure);
    // It may only have gone to another place.
    if (!this.isConnected) this.#rest();
  }

  /** Stop to watch what only matters while it is open. */
  #rest() {
    this.#resize?.disconnect();
    this.#changes?.disconnect();
    this.#stopKeyboard?.();
    clearTimeout(this.#timer);
    if (this.status) this.status.textContent = '';
  }

  readonly #measure = () => {
    this.compact = this.#window?.matches ?? false;
  };

  protected override updated(changed: PropertyValues) {
    const { bar } = this;
    if (bar) bar.expanded = this.open ? (this.#docked ? 'docked' : 'full-screen') : null;
    super.updated(changed);
    if (this.open && !changed.has('open') && (changed.has('compact') || changed.has('layout'))) {
      this.#place();
      animate(this.results, { opacity: [0, 1] }, { spring: 'default-effects', essential: true });
    }
  }

  /** Tell screen readers that there are results, or what is there instead of them. */
  #announce() {
    const { results } = this;
    const status = this.status!;
    clearTimeout(this.#timer);
    status.textContent = '';
    this.#timer = window.setTimeout(() => {
      const found = tabbables(results, true).length > 1; // The container is one of them.
      const text = this.#slots.elements().map((element) => element.innerText);
      status.textContent = found ? strings.resultsAvailable : text.join(' ').slice(0, 200);
      // Text without anything to choose scrolls with the keyboard, too.
      results.tabIndex = !found && results.scrollHeight > results.clientHeight ? 0 : -1;
    }, REST);
  }

  protected override focusInside() {
    this.bar?.focus({ preventScroll: true });
  }

  protected override dismiss(reason: CloseReason) {
    const closes = super.dismiss(reason);
    if (closes && reason === 'escape') this.#restore();
    return closes;
  }

  protected override closeWith(value: string) {
    if (this.dismiss('action') && value === 'back') this.#restore();
  }

  #restore() {
    if (this.#before !== null) this.bar?.fill(this.#before);
    this.#before = null;
  }

  // Motion ----------------------------------------------------------------------------------------

  /** Put the docked view where the bar is in the page. Returns the width of the field. */
  #place(): number {
    const popup = this.popup!;
    const { clientWidth, clientHeight } = popup;
    if (!this.#docked) return clientWidth - 2 * (this.variant === 'contained' ? EDGE : 0);
    const { left, top, width: rest } = this.getBoundingClientRect();
    const wanted = this.variant === 'contained' ? rest + 2 * GROW : rest;
    const width = Math.min(
      Math.max(rest, Math.min(Math.max(wanted, 360), 720)),
      clientWidth - 2 * EDGE,
    );
    const x = Math.max(EDGE, Math.min(left + (rest - width) / 2, clientWidth - EDGE - width));
    // In an app bar it is 4px from the top. Leave room for the smallest panel.
    const y = Math.max(4, Math.min(top, clientHeight - this.#covered - LOW - EDGE));
    popup.style.setProperty('--_x', `${x}px`);
    popup.style.setProperty('--_y', `${y}px`);
    popup.style.setProperty('--_w', `${width}px`);
    return width;
  }

  /** From the field in the open view to the bar in the page. */
  #way() {
    const rest = this.getBoundingClientRect();
    const { left, top } = getComputedStyle(this.field);
    return { rest, dx: rest.left - parseFloat(left), dy: rest.top - parseFloat(top) };
  }

  /** The panel of the divided style, cut to the size and shape of the bar. */
  #pill(rest: DOMRect) {
    const { left, top } = getComputedStyle(this.panel);
    const { offsetWidth, offsetHeight } = this.panel;
    const y = rest.top - parseFloat(top);
    const x = rest.left - parseFloat(left);
    const right = offsetWidth - x - rest.width;
    return `inset(${y}px ${right}px ${offsetHeight - y - rest.height}px ${x}px round ${rest.height / 2}px)`;
  }

  #whole() {
    const { offsetHeight } = this.field;
    return `inset(0px 0px 0px 0px round ${this.#docked ? offsetHeight / 2 : 0}px)`;
  }

  protected override enter(popup: HTMLElement): MotionHandle {
    const { field, panel, results, scrim, divider } = this;
    popup.classList.remove('closing');
    this.#before ??= this.bar?.value ?? '';
    panel.inert = false;
    this.#rest();
    this.#resize?.observe(popup);
    this.#resize?.observe(this);
    this.#changes?.observe(this, { childList: true, characterData: true, subtree: true });
    this.#announce();
    this.#stopKeyboard = followKeyboard(popup, (height) => {
      this.#covered = height;
      this.#place();
    });
    const width = this.#place();
    const { rest, dx, dy } = this.#way();

    const spatial = { spring: 'fast-spatial', sync: true } as const;
    const bar = together(
      move(field, 'translate', `${dx}px ${dy}px`, '0px 0px', spatial),
      move(field, 'width', `${rest.width}px`, `${width}px`, spatial),
    );
    if (this.#docked) move(scrim, 'opacity', 0, 0.32, { ...fast, spring: 'default-effects' });
    if (this.variant === 'divided') {
      // One container that opens up. What is inside follows once there is room for it.
      const opens = prefersReducedMotion()
        ? move(panel, 'opacity', 0, 1, fast)
        : move(panel, 'clip-path', this.#pill(rest), this.#whole(), spatial);
      move(divider, 'opacity', 0, 1, { ...fast, delay: 100 });
      move(results, 'opacity', 0, 1, { spring: 'default-effects', essential: true, delay: 100 });
      return together(bar, opens);
    }
    if (this.#docked) {
      const { offsetHeight } = panel;
      const closed = `inset(0px 0px ${offsetHeight * 0.7}px 0px round 12px)`;
      return together(
        bar,
        move(panel, 'opacity', 0, 1, fast),
        move(panel, 'clip-path', closed, 'inset(0px 0px 0px 0px round 12px)', spatial),
      );
    }
    // The page fades out before the results fade in.
    const covers = move(panel, 'opacity', 0, 1, fast);
    return together(bar, covers, move(results, 'opacity', 0, 1, { ...fast, delay: 50 }));
  }

  protected override exit(popup: HTMLElement): MotionHandle {
    const { field, panel, results, scrim, divider } = this;
    this.#rest();
    const width = this.#place();
    const { rest, dx, dy } = this.#way();
    // A press on the bar can turn it around, so only the rest of the popup is out of use.
    popup.inert = false;
    panel.inert = true;
    popup.style.setProperty('--_dx', `${dx}px`);
    popup.style.setProperty('--_dy', `${dy}px`);
    popup.style.setProperty('--_rest', `${rest.width}px`);
    popup.classList.add('closing');
    this.#before = null;
    this.#passFocus();

    // Bar and container are one in the divided style. A swing would show both of their outlines.
    const spring = this.variant === 'divided' ? 'default-effects' : 'fast-spatial';
    const spatial = { spring, essential: false, sync: true } as const;
    const bar = together(
      move(field, 'translate', '0px 0px', `${dx}px ${dy}px`, spatial),
      move(field, 'width', `${width}px`, `${rest.width}px`, spatial),
    );
    if (this.#docked) move(scrim, 'opacity', 0.32, 0, { ...fast, spring: 'default-effects' });
    move(results, 'opacity', 1, 0, fast);
    if (this.variant === 'divided') {
      const pill = this.#pill(rest);
      popup.style.setProperty('--_pill', pill);
      move(divider, 'opacity', 1, 0, fast);
      if (prefersReducedMotion()) return move(panel, 'opacity', 1, 0, fast);
      return together(bar, move(panel, 'clip-path', this.#whole(), pill, spatial));
    }
    if (this.#docked) {
      const closed = `inset(0px 0px ${panel.offsetHeight * 0.7}px 0px round 12px)`;
      move(panel, 'clip-path', 'inset(0px 0px 0px 0px round 12px)', closed, spatial);
    }
    return together(
      bar,
      move(panel, 'opacity', 1, 0, this.#docked ? fast : { ...fast, delay: 50 }),
    );
  }

  /**
   * After a search and with the back button the field gives up the focus, so that an on-screen
   * keyboard goes away. With a real keyboard it stays, to go on from here.
   */
  #passFocus() {
    const active = deepActiveElement();
    const searched = this.#searched;
    this.#searched = false;
    if (!active || !holds(this, active)) return;
    if (this.#keyboard && !searched) this.bar?.focus({ preventScroll: true });
    else active.blur();
  }

  // Events ----------------------------------------------------------------------------------------

  readonly #click = (event: Event) => {
    const { bar } = this;
    if (this.open || !bar || bar.matches(':disabled') || !bar.isField(event)) return;
    this.#remember();
    this.show();
  };

  /** Keep the text from before for the way back. */
  readonly #remember = () => {
    if (!this.open) this.#before = this.bar?.value ?? '';
  };

  /** The clear button changes the text, too, but does not open the view. */
  readonly #type = (event: Event) => {
    if (!this.open && this.bar?.isField(event)) this.show();
  };

  readonly #keydown = (event: KeyboardEvent) => {
    // Something else is open inside, such as a menu.
    const layer = event.composedPath().find((node) => node instanceof OverlayElement);
    if (layer !== this || composes(event)) return;
    this.#fieldKey(event);
    if (this.open && !event.defaultPrevented) this.#move(event);
  };

  /** Keys in the field open the view before they do anything else. */
  readonly #fieldKey = (event: KeyboardEvent) => {
    const { bar } = this;
    if (!bar?.isField(event)) return;
    const { key } = event;
    if (this.open) {
      // The browser would clear the field, and leave the view open.
      if (key === 'Escape') {
        event.preventDefault();
        this.dismiss('escape');
      }
    } else if (key === 'Enter' || key === 'ArrowDown' || (key === ' ' && !bar.value)) {
      event.preventDefault();
      event.stopPropagation(); // Enter would search at once.
      this.#remember();
      this.show();
    }
  };

  /** Tab stays inside. The arrow keys go through the results, and come before those of a list. */
  readonly #move = (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
      const stops = tabbables(this.popup!);
      const [first, last] = [stops[0], stops.at(-1)];
      const active = deepActiveElement();
      if (active !== (event.shiftKey ? first : last)) return;
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
      return;
    }
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const { bar } = this;
    const from = event.composedPath()[0] as HTMLElement;
    if (from instanceof HTMLTextAreaElement || from instanceof HTMLSelectElement) return;
    const { results } = this;
    const items = tabbables(results, true).filter((element) => element !== results);
    const index = items.indexOf(from);
    // From the field, down goes to the first result. The results as a whole are between them.
    const between = from === results && items.length > 0;
    if (index < 0 && !between && (step < 0 || !bar?.isField(event))) return;
    event.preventDefault();
    event.stopPropagation();
    if (index + step < 0) bar?.focus();
    else items[index + step]?.focus();
  };

  readonly #search = (event: Event) => {
    if (event.target !== this.bar) return;
    // Listeners outside of the view can still cancel it.
    queueMicrotask(() => {
      if (!this.open) return;
      if (event.defaultPrevented) {
        // The query stays, but without the focus, so that an on-screen keyboard makes room.
        if (this.bar?.matches(':focus-within')) this.results.focus({ preventScroll: true });
        return;
      }
      this.#searched = true;
      if (!this.dismiss('action')) this.#searched = false;
    });
  };

  readonly #keys = { handleEvent: this.#keydown, capture: true };

  readonly #choose = (event: Event) => {
    const path = event.composedPath();
    const inside = path.slice(0, path.indexOf(this.results));
    const control = inside.find(
      (node): node is HTMLElement => node instanceof HTMLElement && node.matches(ACTION),
    );
    if (!control) return;
    // Routers cancel the click on a link to follow it on their own.
    if (event.defaultPrevented && !control.matches('a[href]')) return;
    const root = control.getRootNode();
    const owner = root instanceof ShadowRoot && holds(this, root.host) ? root.host : control;
    const value = (owner as { value?: unknown }).value;
    if (typeof value === 'string' && value && this.bar) {
      this.bar.fill(value);
      this.bar.search();
    } else this.dismiss('action');
  };

  readonly #dim = (event: Event) => {
    event.preventDefault(); // The field keeps the focus until the view closes.
    if (this.dismissible.outside && this.dismiss('outside')) swallowClick();
  };

  protected override render() {
    return html`<div
      class=${classMap({ popup: true, docked: this.#docked })}
      popover="manual"
      role=${this.open ? 'dialog' : nothing}
      aria-modal=${this.open ? 'true' : nothing}
      aria-label=${this.open ? this.bar?.label || strings.search : nothing}
      @keydown=${this.#keys}
    >
      <div class="scrim" @pointerdown=${this.#dim}></div>
      <div class="field" @click=${this.#click} @input=${this.#type}>
        <slot name="bar"></slot>
      </div>
      <div class="panel ${this.#filled ? '' : 'empty'}" part="panel">
        <div class="divider"></div>
        <div class="results" tabindex="-1" @click=${this.#choose}><slot></slot></div>
      </div>
      <div class="status" role="status"></div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-search-view': M3eSearchView;
  }
}
