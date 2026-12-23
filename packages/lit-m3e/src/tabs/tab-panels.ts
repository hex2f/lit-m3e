import { html, type CSSResultGroup } from 'lit';
import { property } from 'lit/decorators.js';
import { drag } from '../core/drag.js';
import { define, flag, M3eElement } from '../core/element.js';
import {
  animate,
  prefersReducedMotion,
  startMotion,
  stopMotion,
  takeMotion,
} from '../core/motion.js';
import styles from './tab-panels.css';

/** A swipe goes to the next panel from this part of the width, or from this speed in px/s. */
const SWIPE_PART = 0.5;
const SWIPE_SPEED = 400;

/** The content follows a finger this much where there is no next panel. */
const RESISTANCE = 0.25;

/** What the tabs do for a finger on the panels. A step is 1 for the next tab, and -1 back. */
export interface TabStrip {
  neighbour(step: number): HTMLElement | null;
  /** The content is on its way there, by this part of the distance. */
  pull(step: number, part: number): void;
  /** The finger is gone. Go there, or stay with a step of 0. Speed in distances per second. */
  release(step: number, speed: number): void;
}

/**
 * The panels of `m3e-tabs`, of which one is visible. When another tab is chosen they slide in the
 * same direction as the indicator.
 *
 * ```html
 * <m3e-tab-panels swipe>
 *   <section id="videos">…</section>
 *   <section id="photos">…</section>
 * </m3e-tab-panels>
 * ```
 *
 * Any elements can be panels. `panel` of a tab says which one it shows, by `id`.
 *
 * @slot - The panels, one element for each tab.
 *
 * @see https://m3.material.io/components/tabs/guidelines
 */
@define('m3e-tab-panels')
export class M3eTabPanels extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * A finger can also pull the content to the next tab. Only for fixed tabs, and not if there is
   * something in the panels that moves sideways too, such as a map.
   */
  @property(flag) swipe = false;

  /** @internal The tabs that the panels belong to. */
  strip: TabStrip | null = null;

  /**
   * All panels on screen are one rigid strip. This is the place of each while it moves, in widths
   * of the container from the left. The active one is at 0.
   */
  readonly #places = new Map<HTMLElement, number>();
  #active: HTMLElement | null = null;
  /** How far a finger has moved the strip, in percent of the width. */
  #held: number | null = null;
  /** Percent of the width per second, when the finger has left. */
  #flung = 0;
  #dragging = false;
  #stopDrag: (() => void) | null = null;

  override connectedCallback() {
    super.connectedCallback();
    this.#stopDrag = this.#listen();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stopDrag?.();
    this.#dragging = false;
    this.#rest();
  }

  /** @internal Show a panel. A step of 1 or -1 says from which end it comes. */
  show(panel: HTMLElement | null, step: number) {
    const before = this.#active;
    if (panel === before) {
      if (this.#dragging) return;
      if (this.#held === null) {
        if (!this.#places.size) this.#rest();
        return;
      }
    }
    this.#dragging = false;
    this.#active = panel;
    const here = before?.parentElement === this;
    if (!panel || !before || !here || (panel !== before && !step)) this.#rest();
    else this.#slide(before, panel, step);
  }

  #slide(before: HTMLElement, panel: HTMLElement, step: number) {
    const places = this.#places;
    if (!places.size) places.set(before, 0);
    const [shift, velocity] = this.#stop(before);
    if (!places.has(panel)) places.set(panel, this.#end(step * this.#side));
    // The strip moves by this much. Only the places change here, nothing on the screen.
    const by = places.get(panel)!;
    for (const [each, place] of places) places.set(each, place - by);

    const { offsetHeight } = this;
    const top = before.getBoundingClientRect().top;
    this.#lay(0);
    if (before !== panel) {
      // A shorter page may have to scroll up. The panel that leaves stays where it is.
      const moved = top - before.getBoundingClientRect().top;
      if (Math.abs(moved) >= 1) before.style.top = `${moved}px`;
    }
    this.#grow(offsetHeight);
    if (prefersReducedMotion() && before !== panel) {
      animate(panel, { opacity: [0, 1] }, { spring: 'default-effects', essential: true });
    }

    const motions = [...places].map(([each, place]) =>
      startMotion(each, [
        {
          property: 'translate',
          from: [(place + by) * 100 + shift, 0],
          velocities: [velocity, 0],
          to: `${place * 100}% 0%`,
        },
      ]),
    );
    void Promise.all(motions.map(({ finished }) => finished)).then((all) => {
      if (all.every(Boolean) && this.#held === null) this.#rest();
    });
  }

  /** 1 if the next panel is on the right, and -1 if it is on the left. */
  get #side() {
    return getComputedStyle(this).direction === 'rtl' ? -1 : 1;
  }

  /** The free place at the right end of the strip, or at the left one. */
  #end(side: number) {
    const taken = [...this.#places.values()];
    return side > 0 ? Math.max(...taken) + 1 : Math.min(...taken) - 1;
  }

  /** Stop the strip. Returns how far it is off, in percent of the width, and its velocity. */
  #stop(panel: HTMLElement): [shift: number, velocity: number] {
    let result: [number, number] = [this.#held ?? 0, this.#flung];
    for (const [each, place] of this.#places) {
      const now = takeMotion(each, 'translate');
      if (each === panel && now) result = [now.values[0]! - place * 100, now.velocities[0]!];
    }
    this.#held = null;
    this.#flung = 0;
    return result;
  }

  /** Put the panels in their places. */
  #lay(shift: number) {
    for (const [panel, place] of this.#places) {
      const active = panel === this.#active;
      panel.hidden = false;
      panel.inert = !active;
      panel.toggleAttribute('data-leaving', !active);
      panel.style.translate = `${place * 100 + shift}% 0%`;
      if (active) panel.style.top = '';
    }
    this.setState('moving', true);
  }

  /** One panel, and nothing left behind on the others. */
  #rest() {
    for (const panel of this.#places.keys()) {
      stopMotion(panel, 'translate');
      panel.removeAttribute('data-leaving');
      panel.inert = false;
      panel.style.translate = '';
      panel.style.top = '';
    }
    this.#places.clear();
    this.#held = null;
    this.#flung = 0;
    this.setState('moving', false);
    if (!this.strip) return;
    for (const panel of this.children as Iterable<HTMLElement>) {
      const hidden = panel !== this.#active;
      if (panel.hidden !== hidden) panel.hidden = hidden;
    }
  }

  /** What is below makes way. Not on long pages, where that would be far out of sight. */
  #grow(before: number) {
    const now = takeMotion(this, 'height');
    const { offsetHeight } = this;
    if (before === offsetHeight || Math.max(before, offsetHeight) > innerHeight) return;
    const { values, velocities } = now ?? { values: [before], velocities: [0] };
    startMotion(this, [{ property: 'height', from: values, velocities, to: `${offsetHeight}px` }]);
  }

  #listen() {
    let origin = 0;
    let step = 0;
    let part = 0;
    return drag(this, {
      axis: 'x',
      accept: (event) =>
        this.swipe &&
        !!this.strip &&
        !!this.#active &&
        event.pointerType !== 'mouse' &&
        !this.#moves(event),
      onStart: () => {
        const active = this.#active!;
        if (!this.#places.size) this.#places.set(active, 0);
        [origin] = this.#stop(active);
        this.#held = origin;
        this.#dragging = true;
      },
      onMove: ({ dx }) => {
        if (!this.#dragging) return;
        const width = this.offsetWidth || 1;
        let shift = origin + (dx / width) * 100;
        const side = shift < 0 ? 1 : -1;
        step = side * this.#side;
        const next = this.strip!.neighbour(step);
        if (next?.parentElement === this) {
          if (!this.#places.has(next)) this.#places.set(next, this.#end(side));
          part = Math.abs(shift / 100 / this.#places.get(next)!);
        } else {
          shift *= RESISTANCE;
          part = 0;
        }
        this.#held = shift;
        this.#lay(shift);
        this.strip!.pull(step, part);
      },
      onEnd: ({ vx }, cancelled) => {
        if (!this.#dragging) return;
        this.#dragging = false;
        const width = this.offsetWidth || 1;
        this.#flung = (vx / width) * 100 * (part ? 1 : RESISTANCE);
        const speed = -vx * step * this.#side;
        const far = part > SWIPE_PART;
        const goes = !cancelled && part > 0 && speed > (far ? -SWIPE_SPEED : SWIPE_SPEED);
        this.strip?.release(goes ? step : 0, part ? speed / width : 0);
      },
    });
  }

  /** Whether something under the finger moves sideways itself. */
  #moves(event: PointerEvent) {
    for (const node of event.composedPath()) {
      if (node === this) break;
      if (!(node instanceof Element)) continue;
      const { overflowX, touchAction } = getComputedStyle(node);
      if (touchAction !== 'auto' && touchAction !== 'manipulation') return true;
      if ((overflowX === 'auto' || overflowX === 'scroll') && node.scrollWidth > node.clientWidth) {
        return true;
      }
    }
    return false;
  }

  /** Panels that come later than the tabs. */
  #changed() {
    const root = this.getRootNode() as Document | ShadowRoot;
    for (const { id } of this.children) {
      const tab = id && root.querySelector(`m3e-tab[panel="${CSS.escape(id)}"]`);
      if (!tab) continue;
      tab.closest('m3e-tabs')?.requestUpdate();
      return;
    }
  }

  protected override render() {
    return html`<slot @slotchange=${this.#changed}></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-tab-panels': M3eTabPanels;
  }
}
