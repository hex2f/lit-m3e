import { html, isServer, type CSSResultGroup, type PropertyValues, type TemplateResult } from 'lit';
import { property, query } from 'lit/decorators.js';
import { drag } from '../core/drag.js';
import { option } from '../core/element.js';
import {
  animate,
  beginTransition,
  isMoving,
  prefersReducedMotion,
  startMotion,
  takeMotion,
  type MotionHandle,
} from '../core/motion.js';
import { OverlayElement } from '../core/overlay.js';
import { SingleSelect } from '../core/single-select.js';
import { strings } from '../core/strings.js';
import { itemsIn, type M3eNavigationItem } from '../navigation-item/navigation-item.js';
import styles from './navigation-panel.css';

export type NavigationPanelVariant = 'standard' | 'modal';

/** A swipe closes the panel from this part of its width, or from this speed in pixels per second. */
const SWIPE_PART = 0.4;
const SWIPE_SPEED = 500;

/** Milliseconds until something appears on a sheet that slides in. */
export const APPEAR_DELAY = 90;

/**
 * What the rail and the drawer have in common: a panel at the leading edge, in the page or on top
 * of it.
 *
 * The panel is one element for all states. While it is modal it moves into a `<dialog>`, at the
 * same place on the screen, and the host keeps the room that it had in the page.
 *
 * When a modal panel closes, the dialog stops being modal at once and stays on top as a popover
 * until everything is back in its place. So the page can be used right away, and so can the panel:
 * its menu button turns the motion around.
 */
export abstract class NavigationPanel extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /**
   * The current destination: the `value` of an item, or its `href` if it has none, or its position
   * from `0`. It follows the user, and can be set at any time, for example from a router.
   */
  @property() value = '';

  /**
   * `standard` is a part of the page, which makes room for it. `modal` opens over the page with a
   * scrim, for windows without that room. It closes when a destination is chosen, by a press on the
   * scrim, by a swipe towards its edge, or with Escape.
   */
  @property(option) variant: NavigationPanelVariant = 'standard';

  @query('.home') protected readonly home!: HTMLElement;
  @query('.stage') protected readonly stage!: HTMLElement;
  @query('.panel') protected readonly panel!: HTMLElement;
  @query('.sheet') protected readonly sheet!: HTMLElement;
  @query('.items') protected readonly list!: HTMLElement;
  @query('.scrim') protected readonly scrim!: HTMLElement;

  protected readonly choice = new SingleSelect<M3eNavigationItem>(this, {
    items: () => this.items,
    onChoose: () => {
      if (this.modal) this.dismiss('action');
    },
  });

  #width: ReturnType<typeof beginTransition> | null = null;
  /** Where a swipe has left the panel, and how fast it was. */
  protected swipe: { x: number; velocity: number } | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
  }

  protected get items(): M3eNavigationItem[] {
    return itemsIn(this);
  }

  /** What the arrow keys go through. */
  protected get stops(): HTMLElement[] {
    return this.items.filter((item) => !item.disabled);
  }

  protected override get modal() {
    return this.variant === 'modal';
  }

  protected override get inline() {
    return !this.modal;
  }

  /** Whether nothing is left of it while it is closed. */
  protected abstract get hides(): boolean;

  /** What stays on the page also keeps the focus. */
  protected override get passive() {
    return this.inline && !this.hides;
  }

  /** Write the layout for the current state into the items and sections. */
  protected abstract arrange(): void;

  /** What is inside of the panel. */
  protected abstract renderPanel(): TemplateResult;

  /** The parts are about to move. Returns the function that changes the layout and moves them. */
  protected beginMorph(): (change: () => void) => void {
    return (change) => change();
  }

  #morph: ((change: () => void) => void) | null = null;

  /** 1 if the leading edge is on the left, and -1 if it is on the right. */
  protected get side() {
    return getComputedStyle(this).direction === 'rtl' ? -1 : 1;
  }

  override connectedCallback() {
    super.connectedCallback();
    window.addEventListener('resize', this.#align);
    if (this.hasUpdated) this.#listenForSwipe();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('resize', this.#align);
    this.#stopDrag?.();
    // It may only have gone to another place.
    if (this.hasUpdated && !this.isConnected) this.#place(false);
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setAria({ role: 'navigation' });
    this.setState('apart', this.modal && this.hides);
    if (this.hasUpdated && changed.has('open') && this.isConnected) {
      if (this.inline) this.#width = beginTransition(this, ['width']);
      this.#morph = this.beginMorph();
    }
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.#listenForSwipe();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (!this.isConnected) return;
    if (!changed.has('open')) this.#place(this.modal && this.hasState('shown'));
    this.#morph = null;
    this.#width = null;
    this.arrange();
  }

  protected override enter(): MotionHandle | void {
    if (this.inline) return this.#resize();
    const swiped = this.#letGo();
    this.#apply(true);
    this.#dim(true);
    return this.slide(true, swiped);
  }

  protected override exit(popup: HTMLElement): MotionHandle | void {
    if (this.inline) return this.#resize();
    popup.inert = false;
    const swiped = this.#letGo();
    this.#apply(true);
    this.#dim(false);
    const { finished, cancel } = this.slide(false, swiped);
    return {
      cancel,
      finished: finished.then((ended) => {
        if (ended && !this.open) this.#place(false);
        return ended;
      }),
    };
  }

  #dim(on: boolean) {
    const { scrim } = this;
    const start = isMoving(scrim, 'opacity') ? null : on ? 0 : SCRIM;
    animate(
      scrim,
      { opacity: [start, on ? SCRIM : 0] },
      { spring: 'default-effects', essential: true },
    );
  }

  /** Move the sheet of a modal panel in or out. By default everything on it goes along. */
  protected slide(on: boolean, from: Swiped): MotionHandle {
    return this.move(this.panel, on, from);
  }

  /** The content appears when the sheet is about to be there, and is the first to go. */
  protected fade(element: Element, on: boolean) {
    animate(
      element,
      { opacity: [isMoving(element, 'opacity') ? null : on ? 0 : 1, on ? 1 : 0] },
      {
        spring: on ? 'default-effects' : 'fast-effects',
        delay: on && !isMoving(element, 'opacity') ? APPEAR_DELAY : 0,
        essential: true,
      },
    );
  }

  /** Move something in from the leading edge, or out to it. */
  protected move(element: HTMLElement, on: boolean, { x, velocity }: Swiped): MotionHandle {
    const out = -this.side * element.offsetWidth;
    const now = takeMotion(element, 'translate');
    const start = now?.values[0] ?? (on && !this.#open ? out : 0);
    this.#open = on;
    if (prefersReducedMotion()) {
      const fade = isMoving(element, 'opacity') ? null : on ? 0 : 1;
      return animate(
        element,
        { opacity: [fade, on ? 1 : 0] },
        { spring: 'default-effects', essential: true },
      );
    }
    return startMotion(
      element,
      [
        {
          property: 'translate',
          from: [start + x, 0],
          velocities: [(now?.velocities[0] ?? 0) + velocity, 0],
          to: `${on ? 0 : out}px 0px`,
        },
      ],
      { sync: this.inline },
    );
  }

  #open = false;

  /** The room in the page grows or shrinks. What is next to the panel makes way. */
  #resize(): MotionHandle | void {
    this.#place(false);
    this.#apply(false);
    return this.#width?.();
  }

  #apply(modal: boolean) {
    (this.#morph ?? ((change) => change()))(() => {
      this.#place(modal);
      this.arrange();
    });
  }

  /** Put the panel into the dialog or back into the page. */
  #place(modal: boolean) {
    const { panel, list } = this;
    const target = modal ? this.stage : this.home;
    if (modal) this.#align();
    if (!panel || panel.parentElement === target) return;
    if ('moveBefore' in target && target.isConnected) {
      (target as HTMLElement & { moveBefore(node: Node, before: Node | null): void }).moveBefore(
        panel,
        null,
      );
      return;
    }
    // A move resets the scroll position and the focus.
    const { scrollTop } = list;
    const active = this.renderRoot instanceof ShadowRoot ? this.renderRoot.activeElement : null;
    target.append(panel);
    list.scrollTop = scrollTop;
    (active as HTMLElement | null)?.focus({ preventScroll: true });
  }

  /** The dialog fills the window. Find the place of the panel in it. */
  readonly #align = () => {
    const { stage } = this;
    if (!stage || !this.modal) return;
    const { style } = stage;
    const place = this.hides ? null : this.getBoundingClientRect();
    const edge = place && (this.side > 0 ? place.left : innerWidth - place.right);
    style.setProperty('--_edge', `${edge ?? 0}px`);
    style.setProperty('--_top', `${place?.top ?? 0}px`);
    style.setProperty('--_size', place ? `${place.height}px` : '100%');
  };

  #stopDrag: (() => void) | null = null;

  #listenForSwipe() {
    const { panel } = this;
    /** It may still be moving when the finger takes it. */
    let origin = 0;
    const place = (dx: number) =>
      this.side > 0 ? Math.min(origin + dx, 0) : Math.max(origin + dx, 0);
    this.#stopDrag = drag(panel, {
      axis: 'x',
      accept: () => this.modal && this.open,
      onStart: () => (origin = takeMotion(panel, 'translate')?.values[0] ?? 0),
      onMove: ({ dx }) => {
        this.swipe = { x: place(dx), velocity: 0 };
        panel.style.translate = `${this.swipe.x}px 0`;
      },
      onEnd: ({ dx, vx }, cancelled) => {
        const x = place(dx);
        this.swipe = { x, velocity: vx };
        const speed = -vx * this.side;
        const far = Math.abs(x) > panel.offsetWidth * SWIPE_PART;
        const closes = !cancelled && speed > -SWIPE_SPEED && (far || speed > SWIPE_SPEED);
        if (closes && this.dismiss('swipe')) return;
        const { velocity } = this.#letGo();
        startMotion(panel, [
          { property: 'translate', from: [x, 0], velocities: [velocity, 0], to: '0px 0px' },
        ]);
      },
    });
  }

  #letGo(): Swiped {
    const { swipe } = this;
    this.swipe = null;
    this.panel.style.translate = '';
    return swipe ?? { x: 0, velocity: 0 };
  }

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const path = event.composedPath();
    const stops = this.stops.filter((stop) => stop.checkVisibility({ visibilityProperty: true }));
    const index = stops.findIndex((stop) => path.includes(stop));
    if (index < 0) return;
    const { length } = stops;
    const targets: Record<string, number> = {
      ArrowDown: (index + 1) % length,
      ArrowUp: (index - 1 + length) % length,
      Home: 0,
      End: length - 1,
    };
    const target = stops[targets[event.key] ?? -1];
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  protected override render() {
    // An element that names the panel is inert while the dialog is open. Its text still helps.
    const names = this.ariaLabelledByElements?.map((element) => element.textContent.trim());
    const label = this.ariaLabel || names?.join(' ') || strings.navigation;
    return html`<div class="home" part="container">
        <div class="panel" part="panel">
          <div class="sheet" part="container"></div>
          ${this.renderPanel()}
        </div>
      </div>
      <dialog class="popup" aria-label=${label}>
        <div class="scrim"></div>
        <div class="stage"></div>
      </dialog>`;
  }
}

/** What the scrim ends with. See overlay.css. */
const SCRIM = 0.32;

export interface Swiped {
  x: number;
  velocity: number;
}
