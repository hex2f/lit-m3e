import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { ActionElement } from '../core/action.js';
import { define, flag, option } from '../core/element.js';
import { animate, currentMotion, isMoving, stopMotion, type MotionHandle } from '../core/motion.js';
import { SlotController } from '../core/slots.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './fab.css';

export type FabVariant =
  | 'primary-container'
  | 'secondary-container'
  | 'tertiary-container'
  | 'primary'
  | 'secondary'
  | 'tertiary';
export type FabSize = 's' | 'm' | 'l';

/** Milliseconds by which the container is ahead of its content when it expands. */
const LEAD = 40;

/**
 * The floating action button, for the most important action on a screen. With `extended` it shows
 * its label too.
 *
 * It does not place itself. Put it 16px from the bottom and from the trailing edge on phones, and
 * into the navigation rail on large windows. When its action is not available take it away with
 * `exited`: the guidelines have no disabled FAB.
 *
 * ```html
 * <m3e-fab extended>
 *   <m3e-icon slot="icon">edit</m3e-icon>
 *   Compose
 * </m3e-fab>
 * ```
 *
 * @slot - Label, one or two words. While it is not `extended`, screen readers still use it as the
 * name. Without a label give the element an `aria-label`.
 * @slot icon - Icon. With only a label the FAB is always extended.
 *
 * @csspart surface - The visible container.
 *
 * @cssprop [--m3e-fab-origin] - The point it grows from when it enters, as a `transform-origin`.
 * Default: the bottom corner at the trailing edge. With `extended` only the width grows.
 *
 * @see https://m3.material.io/components/floating-action-button/overview
 */
@define('m3e-fab')
export class M3eFab extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  /** Colours. All have the same emphasis: choose what stands out from the content. */
  @property(option) variant: FabVariant = 'primary-container';

  /** 56, 80 and 96px high. Use the larger ones on larger windows. */
  @property(option) size: FabSize = 's';

  /** Shows the label. Turn it off while people scroll down, for example. */
  @property(flag) extended = false;

  /** Less shadow, for a FAB inside of a navigation rail or a bar. */
  @property(flag) lowered = false;

  /**
   * Takes the FAB off the screen, and out of reach for keyboards and screen readers. For example
   * while people scroll, or while a page is changing. It keeps its space.
   */
  @property(flag) exited = false;

  @query('.content') private readonly content!: HTMLElement | null;
  @query('.label') private readonly label!: HTMLElement | null;

  readonly #slots = new SlotController(this);

  /** Whether the label shows. */
  #wide = false;
  /** Width before the label came or went. */
  #from: number | null = null;
  /** The edge at the start stands still while the width changes. */
  #standsAtStart = false;
  /** The content hangs on the edge at the start meanwhile. */
  #atStart = false;
  #resize: ResizeObserver | null = null;
  #last = 0;

  protected readonly motions = [
    new StyleMotion(this, () => this.surface, ['scale', 'border-radius'], {
      spring: 'fast-spatial',
    }),
    new StyleMotion(this, () => this.content, ['scale'], { spring: 'fast-spatial' }),
  ];

  override connectedCallback() {
    super.connectedCallback();
    if (this.content) this.#resize?.observe(this.content);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#resize?.disconnect();
    if (this.surface) this.surface.style.justifyContent = '';
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // A server cannot look into the slots, so it takes the attribute at its word.
    const slots = this.#slots;
    const wide = slots.known ? slots.has() && (this.extended || !slots.has('icon')) : this.extended;
    if (this.hasUpdated && wide !== this.#wide) this.#from = this.surface?.offsetWidth ?? null;
    this.#wide = wide;
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    if (isServer) return;
    // Another label changes the width in place.
    this.#resize = new ResizeObserver(() => {
      const width = this.content?.offsetWidth ?? 0;
      const last = this.#last;
      this.#last = width;
      if (last && width && last !== width) this.#relabel(last, width);
    });
    this.#resize.observe(this.content!);
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    const from = this.#from;
    this.#from = null;
    if (from !== null) this.#stretch(this.#wide, from);
    else if (this.#wide && changed.get('exited') !== undefined) this.#stretch(!this.exited, null);
  }

  /**
   * Go from the width of the FAB to the one with the label, or back. The icon keeps its distance to
   * the start of the container. Where that edge stands still, as in a navigation rail, so does the
   * icon. In the corner of a window the other edge stands still. There the content hangs on that one,
   * and the container is a little ahead when it expands.
   */
  #stretch(wide: boolean, from: number | null) {
    const { surface, content, label } = this;
    if (!surface || !content || !label || from === 0) return;
    const whole = content.offsetWidth;
    const size = surface.offsetHeight;
    const style = getComputedStyle(content);
    const px = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
    const origin = from ?? (wide ? size : whole);
    const turns = isMoving(surface, 'inline-size');
    if (!turns) this.#atStart = this.#standsAtStart = this.#findEdge(origin);
    const atStart = this.#atStart;

    // Where the content has to be for the icon to be at its place in the FAB, and with the label.
    const start = (size - px('--_icon-size')) / 2 - px('padding-inline-start');
    const small = atStart ? start : start + whole - size;
    const large = atStart ? px('--_start') - px('padding-inline-start') : 0;
    const x = (by: number) => `${style.direction === 'rtl' ? -by : by}px`;
    const [before, after] = wide ? [small, large] : [large, small];

    const delay = wide && !turns && from !== null ? LEAD : 0;
    this.#last = whole;
    const motion = animate(
      surface,
      { 'inline-size': [turns ? null : origin, wide ? whole : size] },
      { spring: 'fast-spatial' },
    );
    animate(
      content,
      { translate: [turns ? null : x(before), x(after)] },
      { spring: 'fast-spatial', delay: atStart ? 0 : delay, sync: true },
    );
    this.#hang(atStart ? 'flex-start' : 'flex-end', motion);
    if (from === null) {
      // It comes or goes, and keeps its space.
      const space = whole - size;
      const margin = this.#standsAtStart ? 'margin-inline-end' : 'margin-inline-start';
      const now = isMoving(surface, margin) ? null : wide ? space : 0;
      animate(surface, { [margin]: [now, wide ? 0 : space] }, { spring: 'fast-spatial' });
    } else {
      stopMotion(surface, 'margin-inline-start', 'margin-inline-end');
      const now = isMoving(label, 'opacity') ? null : wide ? 0 : 1;
      animate(label, { opacity: [now, wide ? 1 : 0] }, { spring: 'default-effects', delay });
    }
  }

  /** Another label. The icon stays, and the end of the label is cut off until there is room. */
  #relabel(last: number, width: number) {
    const surface = this.surface!;
    const content = this.content!;
    const turns = isMoving(surface, 'inline-size');
    // Without a label the content is as wide as the surface, whatever moves that.
    if (!this.#slots.has() || (!turns && !this.#wide)) return;
    if (!turns) this.#standsAtStart = this.#findEdge(last);
    const now = turns ? parseFloat(getComputedStyle(surface).width) : last;
    // On the way the content may hang on the other edge. From here on it hangs on the start.
    let x = currentMotion(content, 'translate')?.values[0] ?? 0;
    if (turns && !this.#atStart)
      x += (now - last) * (getComputedStyle(this).direction === 'rtl' ? -1 : 1);
    this.#atStart = true;
    const to = this.#wide && !this.exited ? width : surface.offsetHeight;
    animate(content, { translate: [`${x}px`, '0px'] }, { spring: 'fast-spatial', sync: true });
    this.#hang(
      'flex-start',
      animate(surface, { 'inline-size': [turns ? null : last, to] }, { spring: 'fast-spatial' }),
    );
  }

  /** Whether the edge at the start stays where it is when the width changes. It depends on the page. */
  #findEdge(other: number) {
    const surface = this.surface!;
    const now = surface.getBoundingClientRect();
    surface.style.inlineSize = `${other}px`;
    const then = surface.getBoundingClientRect();
    surface.style.inlineSize = '';
    const [left, right] = [Math.abs(now.left - then.left), Math.abs(now.right - then.right)];
    return getComputedStyle(this).direction === 'rtl' ? right < left - 0.5 : left < right - 0.5;
  }

  /** The edge on which the content hangs while the width changes. */
  #hang(edge: 'flex-start' | 'flex-end', motion: MotionHandle) {
    const { style } = this.surface!;
    style.justifyContent = edge;
    motion.finished.then((ended) => {
      if (ended) style.justifyContent = '';
    });
  }

  protected override render() {
    const labelled = !this.#slots.known || this.#slots.has();
    // The label stays in place while it is hidden, as the name of the button.
    return html`<span class="reach"></span>${this.renderSurface(html`
        <span class="content ${this.#wide ? 'wide' : labelled ? '' : 'bare'}">
          <slot name="icon"></slot>
          <span class="label" ?hidden=${!labelled}><slot></slot></span>
        </span>
      `)}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-fab': M3eFab;
  }
}
