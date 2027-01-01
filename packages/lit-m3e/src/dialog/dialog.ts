import {
  html,
  isServer,
  nothing,
  type ComplexAttributeConverter,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { define, flag, option } from '../core/element.js';
import { focusFirstIn, following, reachable } from '../core/focus.js';
import { closeIcon } from '../core/icons.js';
import {
  animate,
  isMoving,
  prefersReducedMotion,
  type MotionHandle,
  type MotionOptions,
} from '../core/motion.js';
import {
  followKeyboard,
  moveEdge,
  OverlayElement,
  together,
  type CloseReason,
} from '../core/overlay.js';
import { SizeObserver } from '../core/sizes.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import styles from './dialog.css';
import { morph } from './morph.js';

export type { CloseReason, OverlayEvent } from '../core/overlay.js';

/** Full-screen always, never, or only in a compact window. */
export type DialogFullscreen = boolean | 'compact';

/** Where a compact window ends. */
const COMPACT = '(width < 600px)';

const fullscreen: ComplexAttributeConverter<DialogFullscreen> = {
  fromAttribute: (value) => (value === 'compact' ? value : value !== null && value !== 'false'),
  toAttribute: (value) => (value === true ? '' : value || null),
};

/** Opacity of the scrim, from the scrim style. */
const SCRIM = 0.32;
/** The share of its height that a dialog has when it appears, and how much higher it is then. */
const START_HEIGHT = 0.35;
const START_OFFSET = -48;
/** The scrim goes first, then the container, then what is in it. In milliseconds. */
const CONTAINER_DELAY = 50;
const CONTENT_DELAY = 100;
const ACTIONS_DELAY = 170;
/** The shadow does not grow, so it waits until the container is nearly as large. */
const SHADE_DELAY = 150;

/**
 * Interrupts with critical information, a decision, or a short task. Use it sparingly: a snackbar
 * is enough for a message, and a menu for a choice.
 *
 * The first control inside takes the focus, or the one with `autofocus`. Buttons with `data-close`
 * close the dialog, and the value of that attribute becomes its `returnValue`. A
 * `<form method="dialog">` inside closes it with the value of the submit button.
 *
 * With `fullscreen` it becomes a page of its own, with a close button and the confirming action in a
 * header. Dismissing actions (`data-close` without a value) are left out there, because the close
 * button does the same.
 *
 * ```html
 * <m3e-dialog id="discard">
 *   <h2 slot="headline">Discard draft?</h2>
 *   The message has not been sent.
 *   <m3e-button slot="actions" variant="text" data-close>Keep</m3e-button>
 *   <m3e-button slot="actions" variant="text" data-close="discard">Discard</m3e-button>
 * </m3e-dialog>
 * ```
 *
 * @slot - Supporting text, or any content. A form, a list, some options.
 * @slot icon - An icon above the headline, which is centred then. Not in full-screen.
 * @slot headline - A short statement or question. Use a heading element.
 * @slot actions - One or two text buttons, the confirming one last.
 * @slot bar - Bottom action bar of a full-screen dialog.
 *
 * @fires open - It starts to open.
 * @fires opened - It is open and at rest.
 * @fires close - It is about to close. Can be cancelled, unless a script closes it. For example to
 * ask whether to discard changes.
 * @fires closed - It has disappeared.
 *
 * @csspart container - The visible container.
 * @csspart scrim - What darkens the page behind it.
 * @csspart body - The part that scrolls.
 *
 * @cssprop --m3e-dialog-placement - Where it goes in the window, as in `place-items`. For easier
 * reach in larger windows, for example `end center`. Default: `center`.
 * @cssprop --m3e-dialog-width - Its width, between 280 and 560px. Default: as wide as its content.
 *
 * @see https://m3.material.io/components/dialogs/overview
 */
@define('m3e-dialog')
export class M3eDialog extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /**
   * Fills the screen: `true`, or `compact` for windows below 600px. For forms, and for tasks with
   * several steps on a phone. In larger windows a basic dialog is better.
   */
  @property({ reflect: true, converter: fullscreen }) fullscreen: DialogFullscreen = false;

  /** Escape and a press outside do not close it. Buttons in it have to. */
  @property(flag) persistent = false;

  /**
   * Role for screen readers. By default a basic dialog is an `alertdialog`, which is read out at
   * once, and a full-screen one a `dialog`. Use `dialog` for a basic one that has a form or a list.
   */
  @property({ ...option, attribute: 'dialog-role' }) dialogRole: '' | 'dialog' | 'alertdialog' = '';

  /** `id` of an element out of which it grows, such as a card, or a FAB in full-screen. */
  @property() from = '';

  /** The element out of which it grows. For frameworks, and for one in another shadow root. */
  @property({ attribute: false }) fromElement: HTMLElement | null = null;

  /** What it was closed with: the value of `data-close`, or of the submit button. */
  @property({ attribute: false }) returnValue = '';

  /** Whether it fills the screen at the moment. */
  @state() private full = false;

  @query('.scrim') private readonly scrim!: HTMLElement;
  @query('.container') private readonly container!: HTMLElement;
  @query('.shade') private readonly shade!: HTMLElement;
  @query('.surface') private readonly surface!: HTMLElement;
  @query('.content') private readonly content!: HTMLElement;
  @query('.head') private readonly head!: HTMLElement;
  @query('.body') private readonly body!: HTMLElement;
  @query('.text') private readonly text!: HTMLElement;
  @query('.foot') private readonly foot!: HTMLElement;

  readonly #slots = new SlotController(this);
  readonly #compact = isServer ? null : matchMedia(COMPACT);
  readonly #sizes = isServer ? null : new SizeObserver(() => this.#measure());
  #cramped = false;
  #scrolls = false;
  #stopKeyboard: (() => void) | null = null;
  #submitter: EventTarget | null = null;

  constructor() {
    super();
    if (isServer) return;
    // Our buttons submit a form without saying which of them did.
    const isSubmit = (node: EventTarget) =>
      node instanceof Element && node.matches('[type="submit"], button:not([type])');
    this.addEventListener('keydown', () => (this.#submitter = null), true);
    this.addEventListener(
      'click',
      (event) => (this.#submitter = event.composedPath().find(isSubmit) ?? null),
      true,
    );
    this.addEventListener('submit', (event) => {
      const form = event.target as HTMLFormElement;
      if (event.defaultPrevented || form.getAttribute('method')?.toLowerCase() !== 'dialog') return;
      event.preventDefault();
      const button = event.submitter ?? this.#submitter;
      this.closeWith((button as HTMLButtonElement | null)?.value ?? '');
    });
  }

  protected override get modal() {
    return true;
  }

  protected override get dismissible() {
    return { escape: !this.persistent, outside: !this.persistent };
  }

  protected override closeWith(value: string) {
    const before = this.returnValue;
    this.returnValue = value;
    if (!this.dismiss('action')) this.returnValue = before;
  }

  protected override dismiss(reason: CloseReason) {
    if (reason === 'escape' || reason === 'outside') this.returnValue = '';
    return super.dismiss(reason);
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
    if (this.isConnected) return;
    this.#sizes?.disconnect();
    this.#stopKeyboard?.();
  }

  readonly #fit = () => {
    this.full =
      this.fullscreen === true || (this.fullscreen === 'compact' && !!this.#compact?.matches);
  };

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has('fullscreen')) this.#fit();
    if (changed.has('open') && this.open) this.returnValue = '';
    this.setState('full', this.full);
  }

  protected override focusInside(popup: HTMLElement) {
    this.body.scrollTop = 0;
    // The scrolling part takes the focus only if nothing else in it does.
    this.body.removeAttribute('tabindex');
    focusFirstIn(popup, following());
    this.#measure();
  }

  /** Dividers and the header depend on whether there is more to see. */
  readonly #measure = () => {
    const { body, content, foot, head, text } = this;
    // Something may swing out of it for a moment. That is no reason to scroll either.
    const height = [head, body, foot].reduce((sum, { offsetHeight }) => sum + offsetHeight, 0);
    const cramped = height > content.clientHeight + 1;
    // Touch targets and focus rings stick out of the text, and are no reason to scroll. The padding
    // that comes with the state only makes it higher, so the answer stays the same.
    const scrolls = text.offsetHeight > body.clientHeight + 1;
    if (cramped !== this.#cramped || scrolls !== this.#scrolls) {
      this.#cramped = cramped;
      this.#scrolls = scrolls;
      this.#sizes!.change(() => {
        this.setState('cramped', cramped);
        this.setState('scrolls', scrolls);
      });
    }
    this.setState('scrolled', body.scrollTop > 0);
    if (scrolls) reachable(body);
    else body.removeAttribute('tabindex');
  };

  readonly #scrolled = () => this.setState('scrolled', this.body.scrollTop > 0);

  get #origin(): HTMLElement | null {
    const origin =
      this.fromElement ??
      (this.from && (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.from));
    return origin && origin.getClientRects().length ? origin : null;
  }

  protected override enter(popup: HTMLElement) {
    this.#stopKeyboard?.();
    this.#stopKeyboard = followKeyboard(popup);
    this.#sizes!.observe(this.content, this.body, this.text);
    return this.#move(true);
  }

  protected override exit() {
    this.#stopKeyboard?.();
    this.#sizes!.disconnect();
    return this.#move(false);
  }

  #move(open: boolean): MotionHandle {
    const { surface, content, head, body, foot, scrim } = this;
    // Nothing waits when it turns around on its way.
    const turns = isMoving(surface, 'opacity') || isMoving(surface, 'bottom');
    const after = (ms: number) => (open && !turns ? ms : 0);
    const fade = (element: Element, delay: number, spring: MotionOptions['spring'], value = 1) =>
      animate(
        element,
        {
          opacity: [isMoving(element, 'opacity') ? null : open ? 0 : value, open ? value : 0],
        },
        { spring, delay: after(delay), essential: true },
      );

    const origin = this.#origin;
    if (this.full && (!origin || !open)) return this.#slide(open, fade);

    const dim = this.full ? null : fade(scrim, 0, open ? 'slow-effects' : 'default-effects', SCRIM);
    const quick = open ? 'default-effects' : 'fast-effects';
    fade(this.shade, SHADE_DELAY, quick);
    fade(head, origin ? CONTAINER_DELAY : CONTENT_DELAY, quick);
    fade(body, origin ? CONTAINER_DELAY : CONTENT_DELAY, quick);

    if (origin) {
      fade(foot, CONTAINER_DELAY, quick);
      const shape = morph(surface, content, origin, open, { spring: 'default-spatial' });
      if (open) {
        if (isMoving(surface, 'opacity')) fade(surface, 0, 'fast-effects');
        return shape;
      }
      // It becomes the element again, and only then uncovers it.
      const end = animate(
        surface,
        { opacity: [isMoving(surface, 'opacity') ? null : 1, 0] },
        { spring: 'default-effects', delay: turns ? 0 : 100, essential: true },
      );
      return dim ? together(end, dim) : end;
    }

    const appear = fade(surface, CONTAINER_DELAY, 'fast-effects');
    fade(foot, ACTIONS_DELAY, quick);
    const hidden = Math.round(this.container.offsetHeight * (1 - START_HEIGHT));
    const spatial: MotionOptions = {
      spring: open ? 'default-spatial' : 'fast-spatial',
      delay: after(CONTAINER_DELAY),
    };
    const way = (start: number): [string | null, string] => {
      const ends = [`0px ${start}px`, '0px 0px'] as const;
      return [turns ? null : ends[open ? 0 : 1], ends[open ? 1 : 0]];
    };
    animate(this.container, { translate: way(START_OFFSET) }, spatial);
    // The actions come with the lower edge. When it goes back up, it covers them.
    animate(foot, { translate: [turns || !open ? null : `0px ${-hidden}px`, '0px 0px'] }, spatial);
    const edge = moveEdge(
      surface,
      content,
      'bottom',
      [turns ? null : open ? hidden : 0, open ? 0 : hidden],
      spatial,
    );
    return open ? edge : together(appear, dim!);
  }

  /** A full-screen dialog fades in while its content comes from below, and goes the same way. */
  #slide(
    open: boolean,
    fade: (element: Element, delay: number, spring: MotionOptions['spring']) => MotionHandle,
  ) {
    const { surface, head, body, foot } = this;
    const back = fade(surface, 0, 'default-effects');
    fade(this.shade, 0, 'default-effects');
    fade(head, 0, open ? 'default-effects' : 'fast-effects');
    fade(foot, 0, open ? 'default-effects' : 'fast-effects');
    if (prefersReducedMotion()) {
      fade(body, 0, 'default-effects');
      return back;
    }
    const below = `0px ${body.offsetHeight}px`;
    const start = isMoving(body, 'translate') ? null : open ? below : '0px 0px';
    const move = animate(
      body,
      { translate: [start, open ? '0px 0px' : below] },
      { spring: 'default-spatial' },
    );
    return open ? move : together(back, move);
  }

  protected override render() {
    const { full } = this;
    const named = this.#slots.has('headline');
    const role = this.dialogRole || (full ? 'dialog' : 'alertdialog');
    const actions = html`<div class="actions" ?hidden=${!this.#slots.has('actions')}>
      <slot name="actions"></slot>
    </div>`;
    return html`<dialog
      class="popup"
      role=${role}
      aria-label=${(!named && this.ariaLabel) || nothing}
      aria-labelledby=${named ? 'headline' : this.ariaLabel ? nothing : 'text'}
      aria-describedby=${role === 'alertdialog' && (named || this.ariaLabel) ? 'text' : nothing}
    >
      <div class="scrim" part="scrim"></div>
      <div class="container" part="container">
        <div class="shade"></div>
        <div class="surface"></div>
        <div class="content">
          <div class="head">
            ${
              full
                ? html`<m3e-icon-button variant="standard" aria-label=${strings.close} data-close
                    >${closeIcon}</m3e-icon-button
                  >`
                : html`<div class="icon-box" ?hidden=${!this.#slots.has('icon')}>
                    <slot name="icon"></slot>
                  </div>`
            }
            <div id="headline" class="headline" ?hidden=${!named}>
              <slot name="headline"></slot>
            </div>
            ${full ? actions : nothing}
          </div>
          <div class="body" part="body" @scroll=${this.#scrolled}>
            <div id="text" class="text"><slot></slot></div>
          </div>
          <div class="foot">
            ${
              full
                ? html`<div class="bar" ?hidden=${!this.#slots.has('bar')}>
                    <slot name="bar"></slot>
                  </div>`
                : actions
            }
          </div>
        </div>
      </div>
    </dialog>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-dialog': M3eDialog;
  }
}
