import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { drag } from '../core/drag.js';
import { define, flag, option } from '../core/element.js';
import { reachable } from '../core/focus.js';
import { arrowBackIcon, closeIcon } from '../core/icons.js';
import {
  animate,
  beginTransition,
  currentMotion,
  isMoving,
  prefersReducedMotion,
  startMotion,
  stopMotion,
  takeMotion,
  type MotionHandle,
} from '../core/motion.js';
import { arrival, OverlayElement, together } from '../core/overlay.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import styles from './side-sheet.css';

export type { CloseReason, OverlayEvent } from '../core/overlay.js';

/**
 * `standard` is beside the content, `modal` over it. `auto` is modal in a compact window, which is
 * below 600px, and otherwise standard.
 */
export type SideSheetVariant = 'standard' | 'modal' | 'auto';

/** Where a compact window ends. */
const COMPACT = '(width < 600px)';
/** Opacity of the scrim, from the scrim style. */
const SCRIM = 0.32;
/** Room for the shadow when it is out of sight. */
const SHADOW = 8;
/** Milliseconds until the content of a standard sheet appears. Until then it is too narrow. */
const CONTENT_DELAY = 90;
/** How far a flick carries, in seconds of its speed. */
const CARRY = 0.2;

const isField = (node: EventTarget) =>
  node instanceof Element && node.matches('input, textarea, select, [contenteditable]');

/**
 * A panel at the trailing edge of the window with content or actions that support the main content:
 * filters, details, settings. On a phone a bottom sheet does the same.
 *
 * A `standard` one is a part of the layout. Put it into a flex row or a grid next to the content,
 * which gives way when it opens. It stays in view when the page scrolls, and scrolls on its own.
 * A `modal` one can be anywhere in the document.
 *
 * ```html
 * <div style="display: flex">
 *   <main style="flex: 1">…</main>
 *   <m3e-side-sheet><h2 slot="headline">Filters</h2>…</m3e-side-sheet>
 * </div>
 * ```
 *
 * @slot - Content.
 * @slot headline - What it is about. Use a heading element.
 * @slot header-actions - Icon buttons before the close button, for example for a search.
 * @slot actions - One or two buttons at the bottom, the main one first and with more emphasis.
 *
 * @fires open - It starts to open.
 * @fires opened - It is open and at rest.
 * @fires close - It is about to close. Can be cancelled, unless a script closes it.
 * @fires closed - It has disappeared.
 * @fires back - The back button was pressed. Does not bubble.
 *
 * @csspart container - The sheet.
 * @csspart scrim - What darkens the page behind a modal sheet.
 * @csspart body - The part that scrolls.
 *
 * @cssprop --m3e-side-sheet-width - Up to 400px. Default: 256px.
 *
 * @see https://m3.material.io/components/side-sheets/overview
 */
@define('m3e-side-sheet')
export class M3eSideSheet extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /** Whether it is beside the content or over it. It can change while the sheet is open. */
  @property(option) variant: SideSheetVariant = 'standard';

  /** The edge of the window. `end` keeps it away from the navigation. */
  @property(option) edge: 'start' | 'end' = 'end';

  /** Keeps a distance of 16px to the edges of the window, and has round corners on all sides. */
  @property(flag) detached = false;

  /** Shows a back button, for views inside the sheet. Listen for `back`. */
  @property(flag) back = false;

  /** Leaves out the lines next to the content and above the actions. */
  @property({ ...flag, attribute: 'no-dividers' }) noDividers = false;

  /** Escape, a press outside and a swipe do not close a modal one. */
  @property(flag) persistent = false;

  /** Whether it is over the content at the moment. */
  @state() private over = false;

  @query('.scrim') private readonly scrim!: HTMLElement;
  @query('.sheet') private readonly sheet!: HTMLElement;
  @query('.surface') private readonly surface!: HTMLElement;
  @query('.body') private readonly body!: HTMLElement;
  @query('.close') private readonly closer!: HTMLElement;

  readonly #slots = new SlotController(this);
  readonly #compact = isServer ? null : matchMedia(COMPACT);
  readonly #sizes = isServer ? null : new ResizeObserver(() => reachable(this.body));
  #shape: ReturnType<typeof beginTransition> | null = null;
  /** Speed of the swipe that throws it away. */
  #thrown = 0;

  protected override get modal() {
    return this.over;
  }

  protected override get inline() {
    return !this.over;
  }

  protected override get dismissible() {
    return { escape: !this.persistent, outside: !this.persistent };
  }

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('closed', () => this.#reset());
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#compact?.addEventListener('change', this.#fit);
    this.#fit();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#compact?.removeEventListener('change', this.#fit);
    // It may only have gone to another place.
    if (this.hasUpdated && !this.isConnected) this.#reset();
  }

  readonly #fit = () => {
    this.over = this.variant === 'modal' || (this.variant === 'auto' && !!this.#compact?.matches);
  };

  /** Back to how it is before it opens. */
  #reset() {
    stopMotion(this);
    stopMotion(this.sheet);
    stopMotion(this.closer);
    this.#sizes!.disconnect();
    this.sheet.style.translate = '';
    this.scrim.style.opacity = '';
    this.setState('yields', false);
    this.setState('covers', false);
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has('variant')) this.#fit();
    if (this.hasUpdated && changed.has('over') && !changed.has('open') && this.hasState('shown'))
      this.#shape = beginTransition(this.surface, ['border-radius', 'background-color']);
    this.setState('modal', this.over);
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    drag(this.sheet, {
      axis: 'x',
      accept: (event) => this.modal && this.open && !event.composedPath().some(isField),
      onStart: () => stopMotion(this.sheet, 'translate'),
      onMove: ({ dx }) => {
        const out = Math.max(0, dx * this.#outwards);
        this.sheet.style.translate = `${out * this.#outwards}px`;
        stopMotion(this.scrim);
        this.scrim.style.opacity = String(SCRIM * Math.max(0, 1 - out / this.sheet.offsetWidth));
      },
      onEnd: ({ dx, vx }, cancelled) => this.#drop(dx, cancelled ? 0 : vx),
    });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.open) this.#sizes!.observe(this.body);
    const shape = this.#shape;
    this.#shape = null;
    if (!shape || !this.isConnected) return;
    shape({ spring: 'default-spatial' });
    this.#makeRoom();
  }

  protected override focusInside(popup: HTMLElement) {
    this.body.removeAttribute('tabindex');
    super.focusInside(popup);
    reachable(this.body);
  }

  /** The direction out of the window: 1 is to the right. */
  get #outwards() {
    const rtl = getComputedStyle(this.sheet).direction === 'rtl';
    return (this.edge === 'end') === rtl ? -1 : 1;
  }

  /** How far it goes to be out of sight. */
  get #way() {
    const { sheet } = this;
    const margin = this.detached ? 16 : 0;
    return sheet.offsetWidth + margin;
  }

  /** The gap of a flex row or a grid is there as soon as the sheet is. Let it come along. */
  get #gap() {
    const { parentElement } = this;
    return -(parentElement ? parseFloat(getComputedStyle(parentElement).columnGap) || 0 : 0);
  }

  protected override enter(): MotionHandle {
    this.#dim(true);
    const { over, sheet, closer } = this;
    if (prefersReducedMotion()) return this.#fade(true);
    const way = this.#way;
    if (over) {
      const start = `${(way + SHADOW) * this.#outwards}px 0px`;
      return animate(sheet, {
        translate: [isMoving(sheet, 'translate') ? null : start, '0px 0px'],
      });
    }
    // It comes out of the edge as the content gives way. The close button is in its place first.
    const turns = isMoving(this, 'inline-size');
    this.#fadeContent(true, turns);
    animate(
      closer,
      { translate: [turns ? null : `${-way * this.#outwards}px 0px`, '0px 0px'] },
      { sync: true },
    );
    return animate(this, {
      inlineSize: [turns ? null : 0, way],
      marginInlineStart: [turns ? null : this.#gap, 0],
    });
  }

  protected override exit(): MotionHandle {
    const { over, sheet, closer, scrim } = this;
    const dim = this.#dim(false);
    if (prefersReducedMotion()) return this.#fade(false);
    const way = this.#way;
    if (over) {
      const moving = takeMotion(sheet, 'translate');
      const x = moving?.values[0] ?? (parseFloat(sheet.style.translate) || 0);
      const vx = this.#thrown || (moving?.velocities[0] ?? 0);
      const to = (way + SHADOW) * this.#outwards;
      this.#thrown = 0;
      sheet.style.translate = '';
      startMotion(sheet, [
        { property: 'translate', from: [x, 0], velocities: [vx, 0], to: `${to}px 0px` },
      ]);
      const gone = arrival(sheet, 'default-spatial', x - to, vx);
      return scrim ? together(gone, dim) : gone;
    }
    const now = currentMotion(this, 'inline-size');
    this.#fadeContent(false, !!now);
    animate(
      closer,
      { translate: [now ? null : '0px 0px', `${-way * this.#outwards}px 0px`] },
      { sync: true },
    );
    animate(this, {
      inlineSize: [now ? null : way, 0],
      marginInlineStart: [now ? null : 0, this.#gap],
    });
    return arrival(this, 'default-spatial', now?.values[0] ?? way, now?.velocities[0]);
  }

  /** It went from beside the content to over it, or back. The sheet itself stays where it is. */
  #makeRoom() {
    const { over, sheet, closer, scrim } = this;
    const way = this.#way;
    stopMotion(closer);
    this.setState('yields', over);
    this.setState('covers', !over);
    const now = currentMotion(this, 'inline-size');
    const size = animate(this, {
      inlineSize: [now ? null : over ? way : 0, over ? 0 : way],
      marginInlineStart: [now ? null : over ? 0 : this.#gap, over ? this.#gap : 0],
    });
    stopMotion(sheet, 'translate');
    if (!over) {
      const hidden = (now?.values[0] ?? 0) - way;
      const speed = now?.velocities[0] ?? 0;
      startMotion(
        sheet,
        [
          {
            property: 'translate',
            from: [hidden * this.#outwards, 0],
            velocities: [speed * this.#outwards, 0],
            to: '0px 0px',
          },
        ],
        { sync: true },
      );
      // They only cancel each other out if they start in the same frame.
      const { currentTime } = document.timeline;
      for (const animation of [...this.getAnimations(), ...sheet.getAnimations()])
        if (animation.pending) animation.startTime = currentTime;
    }
    const dim = animate(
      scrim,
      { opacity: [isMoving(scrim, 'opacity') ? null : over ? 0 : SCRIM, over ? SCRIM : 0] },
      { spring: 'default-effects', essential: true },
    );
    together(size, dim).finished.then((ended) => {
      if (!ended || this.over !== over) return;
      this.setState('yields', false);
      this.setState('covers', false);
    });
  }

  #fade(open: boolean) {
    const { sheet } = this;
    const start = isMoving(sheet, 'opacity') ? null : open ? 0 : 1;
    return animate(
      sheet,
      { opacity: [start, open ? 1 : 0] },
      { spring: 'default-effects', essential: true },
    );
  }

  #fadeContent(open: boolean, turns: boolean) {
    for (const element of this.renderRoot.querySelectorAll('.fades')) {
      const start = isMoving(element, 'opacity') ? null : open ? 0 : 1;
      animate(
        element,
        { opacity: [start, open ? 1 : 0] },
        {
          spring: open ? 'default-effects' : 'fast-effects',
          delay: open && !turns ? CONTENT_DELAY : 0,
        },
      );
    }
  }

  #dim(open: boolean): MotionHandle {
    const { scrim } = this;
    // A swipe may have made it lighter.
    const from = scrim.style.opacity || SCRIM;
    scrim.style.opacity = '';
    const start = isMoving(scrim, 'opacity') ? null : open ? 0 : from;
    return animate(
      scrim,
      { opacity: [start, open ? SCRIM : 0] },
      { spring: 'default-effects', essential: true },
    );
  }

  /** The end of a swipe. */
  #drop(dx: number, vx: number) {
    const { sheet, scrim } = this;
    const outwards = this.#outwards;
    const aim = (dx + vx * CARRY) * outwards;
    if (!this.persistent && aim > sheet.offsetWidth / 2) {
      this.#thrown = Math.max(0, vx * outwards) * outwards;
      if (this.dismiss('swipe')) return;
      this.#thrown = 0;
    }
    const x = parseFloat(sheet.style.translate) || 0;
    sheet.style.translate = '';
    startMotion(sheet, [
      { property: 'translate', from: [x, 0], velocities: [vx, 0], to: '0px 0px' },
    ]);
    const light = scrim.style.opacity || SCRIM;
    scrim.style.opacity = '';
    animate(scrim, { opacity: [light, SCRIM] }, { spring: 'default-effects' });
  }

  readonly #back = () => this.dispatchEvent(new Event('back'));

  protected override render() {
    const named = this.#slots.has('headline');
    return html`<dialog
      class="popup"
      aria-label=${(!named && this.ariaLabel) || nothing}
      aria-labelledby=${named ? 'headline' : nothing}
    >
      <div class="scrim" part="scrim"></div>
      <div class="sheet" part="container">
        <div class="surface"></div>
        <div class="content">
          <div class="header">
            ${
              this.back
                ? html`<m3e-icon-button
                    class="back fades"
                    variant="standard"
                    aria-label=${strings.back}
                    @click=${this.#back}
                    >${arrowBackIcon}</m3e-icon-button
                  >`
                : nothing
            }
            <div id="headline" class="headline fades"><slot name="headline"></slot></div>
            <div class="more fades" ?hidden=${!this.#slots.has('header-actions')}>
              <slot name="header-actions"></slot>
            </div>
            <m3e-icon-button class="close" variant="standard" aria-label=${strings.close} data-close
              >${closeIcon}</m3e-icon-button
            >
          </div>
          <div class="body fades" part="body">
            <div class="inner"><slot></slot></div>
          </div>
          <div class="actions fades" ?hidden=${!this.#slots.has('actions')}>
            <slot name="actions"></slot>
          </div>
        </div>
      </div>
    </dialog>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-side-sheet': M3eSideSheet;
  }
}
