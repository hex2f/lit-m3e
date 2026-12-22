import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import '../button/button.js';
import { drag } from '../core/drag.js';
import { define, flag, option } from '../core/element.js';
import { deepActiveElement, holds, tabbables } from '../core/focus.js';
import { closeIcon } from '../core/icons.js';
import {
  animate,
  isMoving,
  prefersReducedMotion,
  startMotion,
  stopMotion,
  type MotionHandle,
} from '../core/motion.js';
import {
  followKeyboard,
  moveEdge,
  OverlayElement,
  topModal,
  watchLayers,
  type OverlayEvent,
} from '../core/overlay.js';
import { strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import styles from './snackbar.css';

export type { CloseReason, OverlayEvent } from '../core/overlay.js';

/** Between the end of one snackbar and the start of the next. From the official film. */
const PAUSE = 200;
/** The text appears when there is room for it. */
const TEXT_DELAY = 60;
/** An action wider than this goes below a text of two lines. */
const LONG_ACTION = 100;
/** A live region has to be there before its text, or screen readers miss it. */
const LIVE_DELAY = 150;
/** What is left at least when the pointer or the focus leaves. */
const MIN_REST = 2000;
/** How far a flick carries, in seconds of its speed. */
const CARRY = 0.2;

/** Time to read a text, within the 4 to 10 seconds of the guidelines. */
const readingTime = (text: string) => Math.min(10000, Math.max(4000, 2000 + text.length * 80));

/** The one on the screen. There is never more than one. */
let shown: M3eSnackbar | null = null;

/** What to do when one has gone, also if its element was just removed. */
const ends = new WeakMap<M3eSnackbar, () => void>();

function present(element: M3eSnackbar) {
  if (shown && shown !== element) shown.hide();
  shown = element;
}

/**
 * A short message at the bottom of the window about something the app did or will do.
 *
 * In most cases the function `snackbar()` is easier: it needs no element and lets messages wait for
 * each other.
 *
 * Without an action it closes by itself after 4 to 10 seconds, depending on its length. The time
 * stands still while the pointer or the focus is on it. With an action it stays until people act
 * or dismiss it, with the close button, a swipe or Escape.
 *
 * It does not take the focus. Alt+G moves the focus to its buttons, from anywhere on the page.
 *
 * ```html
 * <m3e-snackbar action="Undo" closable>Photo moved to the bin</m3e-snackbar>
 * ```
 *
 * @slot - The message, as text. One line if possible, and two at most.
 *
 * @fires action - The action was pressed. It closes then, unless this is cancelled. Does not bubble.
 * @fires open - It starts to open.
 * @fires opened - It is open and at rest.
 * @fires close - It is about to close. Can be cancelled, unless a script closes it.
 * @fires closed - It has disappeared.
 *
 * @csspart container - The visible container.
 *
 * @cssprop --m3e-snackbar-offset - Distance to the bottom of the window. Set it on the page if there
 * is a FAB, a toolbar or a navigation bar. Default: 16px.
 * @cssprop --m3e-snackbar-max-width - In windows from 600px. Default: 672px.
 *
 * @see https://m3.material.io/components/snackbar/overview
 */
@define('m3e-snackbar')
export class M3eSnackbar extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /** Label of the action, such as "Undo". It must not be the only way to do that. */
  @property() action = '';

  /** Has a close button. */
  @property(flag) closable = false;

  /** Milliseconds until it closes. `0` depends on the length. Has no effect with an action. */
  @property({ type: Number }) duration = 0;

  /** Where it goes in windows from 600px. Choose one for the whole app. */
  @property(option) placement: 'center' | 'start' = 'center';

  @query('.container') private readonly container!: HTMLElement;
  @query('.surface') private readonly surface!: HTMLElement;
  @query('.clip') private readonly clip!: HTMLElement;
  @query('.row') private readonly row!: HTMLElement;
  @query('.text') private readonly text!: HTMLElement;
  @query('.action') private readonly button!: HTMLElement | null;
  @query('.live') private readonly live!: HTMLElement;

  // Not at once: it may change its own size with that.
  readonly #sizes = isServer
    ? null
    : new ResizeObserver(() => requestAnimationFrame(() => this.open && this.#stack()));
  readonly #texts = isServer ? null : new MutationObserver(() => this.#renew());
  #stopKeyboard: (() => void) | null = null;
  #speaking = 0;
  /** Where the focus was before it came in here. */
  #from: HTMLElement | null = null;
  /** What has lost the focus last. */
  #left: HTMLElement | null = null;
  /** Speed of the swipe that throws it away. */
  #thrown = 0;

  #timer = 0;
  #remaining = 0;
  #since = 0;
  /** What keeps the time from running. */
  readonly #holds = new Set<string>();

  protected override get passive() {
    return true;
  }

  protected override get dismissible() {
    return { escape: false, outside: false };
  }

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('closed', () => this.#reset());
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    // It may only have gone to another place.
    if (this.hasUpdated && !this.isConnected) this.#reset();
  }

  #reset() {
    stopMotion(this.container);
    this.container.style.translate = '';
    this.container.style.opacity = '';
    this.live.textContent = '';
    clearTimeout(this.#speaking);
    clearTimeout(this.#timer);
    this.#timer = this.#remaining = this.#thrown = 0;
    this.#holds.clear();
    this.#from = this.#left = null;
    this.#sizes!.disconnect();
    this.#texts!.disconnect();
    this.#stopKeyboard?.();
    window.removeEventListener('keydown', this.#shortcut);
    window.removeEventListener('focusout', this.#blurred, true);
    document.removeEventListener('visibilitychange', this.#visibility);
    if (shown === this) {
      shown = null;
      rest();
    }
    ends.get(this)?.();
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    const { container } = this;
    container.addEventListener('pointerenter', () => this.#hold('pointer', true));
    container.addEventListener('pointerleave', () => this.#hold('pointer', false));
    container.addEventListener('focusin', (event) => {
      const from = event.relatedTarget as HTMLElement | null;
      // The one in a shadow root is only known from when it lost the focus.
      if (from && !holds(this, from))
        this.#from = this.#left && holds(from, this.#left) ? this.#left : from;
      this.#hold('focus', true);
    });
    container.addEventListener('focusout', (event) => {
      if (!event.relatedTarget || !holds(this, event.relatedTarget as Node))
        this.#hold('focus', false);
    });
    container.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      this.dismiss('escape');
    });
    drag(container, {
      axis: 'x',
      onStart: () => {
        this.#hold('drag', true);
        stopMotion(container, 'translate', 'opacity');
      },
      onMove: ({ dx }) => {
        container.style.translate = `${dx}px`;
        container.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / container.offsetWidth));
      },
      onEnd: ({ dx, vx }, cancelled) => this.#drop(dx, cancelled ? 0 : vx),
    });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (!this.open) return;
    if (changed.has('action') || changed.has('duration')) this.#count();
    this.#stack();
  }

  /** A long action goes on a line of its own, if the text needs two lines as well. */
  #stack() {
    const { text, button } = this;
    this.setState('stacked', false);
    if (!button || button.offsetWidth <= LONG_ACTION) return;
    const line = parseFloat(getComputedStyle(text.firstElementChild!).lineHeight);
    this.setState('stacked', text.firstElementChild!.clientHeight > line * 1.5);
  }

  /** The text has changed while it is open. */
  #renew() {
    this.#announce();
    this.#count();
    this.#stack();
  }

  #announce() {
    this.live.textContent = '';
    clearTimeout(this.#speaking);
    this.#speaking = window.setTimeout(() => {
      this.live.textContent = this.textContent!.trim();
    }, LIVE_DELAY);
  }

  // Time

  #count() {
    clearTimeout(this.#timer);
    this.#timer = 0;
    this.#remaining = this.action ? 0 : this.duration || readingTime(this.textContent!.trim());
    this.#run();
  }

  #run() {
    if (!this.#remaining || this.#timer || this.#holds.size) return;
    this.#since = performance.now();
    this.#timer = window.setTimeout(() => {
      this.#timer = 0;
      this.dismiss('timeout');
    }, this.#remaining);
  }

  #hold(name: string, on: boolean) {
    if (!on) {
      if (this.#holds.delete(name) && this.#remaining)
        this.#remaining = Math.max(MIN_REST, this.#remaining);
      this.#run();
      return;
    }
    this.#holds.add(name);
    if (!this.#timer) return;
    clearTimeout(this.#timer);
    this.#timer = 0;
    this.#remaining = Math.max(1, this.#remaining - (performance.now() - this.#since));
  }

  readonly #blurred = (event: FocusEvent) => {
    const element = event.composedPath()[0] as HTMLElement;
    if (!holds(this, element)) this.#left = element;
  };

  readonly #visibility = () => this.#hold('hidden', document.hidden);

  readonly #shortcut = (event: KeyboardEvent) => {
    // The character is another one on some keyboards.
    if (!event.altKey || event.code !== 'KeyG' || event.ctrlKey || event.metaKey) return;
    const target = tabbables(this.container)[0];
    if (!target || event.defaultPrevented) return;
    event.preventDefault();
    // A key with a modifier does not count as the use of the keyboard everywhere.
    target.focus({ focusVisible: true } as FocusOptions);
  };

  // Motion

  protected override enter(popup: HTMLElement): MotionHandle {
    present(this);
    this.#stopKeyboard?.();
    this.#stopKeyboard = followKeyboard(popup);
    this.#sizes!.observe(this.container);
    this.#texts!.observe(this, { childList: true, characterData: true, subtree: true });
    window.addEventListener('keydown', this.#shortcut);
    window.addEventListener('focusout', this.#blurred, true);
    document.addEventListener('visibilitychange', this.#visibility);
    this.#visibility();
    this.#announce();
    this.#count();
    this.#stack();

    const { container, surface, clip, row } = this;
    if (prefersReducedMotion() || isMoving(container, 'opacity')) return this.#fade(true);
    const height = container.offsetHeight;
    animate(
      row,
      { opacity: [0, 1] },
      { spring: 'fast-effects', delay: TEXT_DELAY, essential: true },
    );
    // It opens upwards. The text stays in the middle of what is there.
    animate(row, { translate: [`0px ${height / 2}px`, '0px 0px'] });
    return moveEdge(surface, clip, 'top', [height, 0]);
  }

  protected override exit(): MotionHandle {
    const { container } = this;
    clearTimeout(this.#timer);
    this.#timer = this.#remaining = 0;
    // The focus goes back to what opened it. That may be gone.
    const active = deepActiveElement();
    if (this.#from?.isConnected && (!active || holds(this, active))) {
      this.#from.focus({ preventScroll: true });
    }
    if (this.#thrown) {
      const x = parseFloat(container.style.translate) || 0;
      const to = Math.sign(this.#thrown) * (container.offsetWidth + 16);
      const velocities = [this.#thrown, 0];
      startMotion(container, [
        { property: 'translate', from: [x, 0], velocities, to: `${to}px 0px` },
      ]);
    }
    return this.#fade(false);
  }

  #fade(open: boolean) {
    const { container } = this;
    // A swipe has faded it already.
    const from = container.style.opacity || (open ? 0 : 1);
    container.style.opacity = '';
    return animate(
      container,
      { opacity: [isMoving(container, 'opacity') ? null : from, open ? 1 : 0] },
      { spring: 'fast-effects', essential: true },
    );
  }

  /** The end of a swipe. */
  #drop(dx: number, vx: number) {
    const { container } = this;
    this.#hold('drag', false);
    if (Math.abs(dx + vx * CARRY) > container.offsetWidth / 2) {
      this.#thrown = vx * dx > 0 ? vx : Math.sign(dx);
      if (this.dismiss('swipe')) return;
      this.#thrown = 0;
    }
    container.style.translate = '';
    startMotion(container, [
      { property: 'translate', from: [dx, 0], velocities: [vx, 0], to: '0px 0px' },
    ]);
    this.#fade(true);
  }

  readonly #act = () => {
    if (this.dispatchEvent(new Event('action', { cancelable: true }))) this.dismiss('action');
  };

  protected override render() {
    const { action, closable } = this;
    return html`<div class="popup" popover="manual">
      <div class="container" part="container">
        <div class="surface"></div>
        <div class="clip">
          <div class="row">
            <div class="text">
              <div aria-hidden="true"><slot></slot></div>
              <div class="live" role="status"></div>
            </div>
            <div class="buttons" ?hidden=${!action && !closable}>
              ${
                action
                  ? html`<m3e-button
                      class="action"
                      variant="text"
                      aria-keyshortcuts="Alt+G"
                      @click=${this.#act}
                      >${action}</m3e-button
                    >`
                  : nothing
              }
              ${
                closable
                  ? html`<m3e-icon-button
                      class="close"
                      variant="standard"
                      aria-label=${strings.close}
                      data-close
                      >${closeIcon}</m3e-icon-button
                    >`
                  : nothing
              }
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }
}

export interface SnackbarOptions {
  /** Label of the action. With one the snackbar stays until people act or dismiss it. */
  action?: string;
  /** The action was pressed. */
  onAction?: () => void;
  /** Has a close button. By default it has one if there is an action. */
  closable?: boolean;
  /** Milliseconds until it closes. By default 4 to 10 seconds, depending on the length. */
  duration?: number;
  /** Where it goes in windows from 600px. */
  placement?: 'center' | 'start';
  /** Show it at once instead of the current one and all that wait. For news about the same thing. */
  replace?: boolean;
}

/** How a snackbar ended. */
export type SnackbarResult = 'action' | 'dismissed' | 'timeout';

export interface SnackbarHandle {
  /** The element, for example to change its text. */
  readonly element: M3eSnackbar;
  /** Resolves when it has disappeared. */
  readonly closed: Promise<SnackbarResult>;
  /** Take it away, also if it is still waiting. */
  close(): void;
}

interface Waiting {
  element: M3eSnackbar;
  /** It is never shown. */
  drop: () => void;
}

const queue: Waiting[] = [];
let resting = 0;

/** Wait for a moment before the next one. */
function rest() {
  clearTimeout(resting);
  resting = window.setTimeout(() => {
    resting = 0;
    next();
  }, PAUSE);
}

function next() {
  if (shown || !queue.length) return;
  const { element } = queue.shift()!;
  // Everything outside of a modal is inert, so it has to be in there.
  const settle = () => {
    const home = topModal() ?? document.body;
    if (element.parentNode !== home) home.append(element);
  };
  settle();
  const stop = watchLayers(settle);
  // Nobody hears when the `<dialog>` of someone else opens or closes.
  const others = setInterval(settle, 200);
  const end = ends.get(element)!;
  ends.set(element, () => {
    ends.delete(element);
    clearInterval(others);
    stop();
    element.remove();
    end();
  });
  present(element);
  element.show();
}

/**
 * Show a short message at the bottom of the window. If there is one already, it waits for its turn.
 *
 * ```ts
 * snackbar('Saved');
 * snackbar('Photo moved to the bin', { action: 'Undo', onAction: restore });
 *
 * const { closed } = snackbar('3 messages archived', { action: 'Undo' });
 * if ((await closed) !== 'action') archive();
 * ```
 *
 * It is on top of everything, also of open dialogs. A message that disappears by itself needs a
 * second place where people can find it, such as a button that changes from "Save" to "Saved".
 */
export function snackbar(message: string, options: SnackbarOptions = {}): SnackbarHandle {
  const { action = '', onAction, duration = 0, placement = 'center', replace } = options;
  const element = document.createElement('m3e-snackbar');
  element.textContent = message;
  Object.assign(element, { action, duration, placement, closable: options.closable ?? !!action });

  let end!: (result: SnackbarResult) => void;
  const closed = new Promise<SnackbarResult>((resolve) => (end = resolve));
  let result: SnackbarResult = 'dismissed';
  element.addEventListener('action', () => {
    result = 'action';
    onAction?.();
  });
  element.addEventListener('close', (event) => {
    if ((event as OverlayEvent).reason === 'timeout') result = 'timeout';
  });
  ends.set(element, () => end(result));

  if (replace) {
    for (const { drop } of queue.splice(0)) drop();
    shown?.hide();
    shown = null;
  }
  const waiting: Waiting = { element, drop: () => end('dismissed') };
  queue.push(waiting);
  // Not while the last one has just gone.
  if (replace || !resting) next();
  return {
    element,
    closed,
    close() {
      const at = queue.indexOf(waiting);
      if (at < 0) element.hide();
      else {
        queue.splice(at, 1);
        waiting.drop();
      }
    },
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-snackbar': M3eSnackbar;
  }
}
