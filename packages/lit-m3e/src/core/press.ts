import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { prefersReducedMotion, resolveSpring } from './motion.js';
import { solveSpring, type SpringToken } from './spring.js';

// Compose's ripple. The site describes the ripple but gives no timing, and names Compose as the
// reference for such cases.
const FADE_IN = 75;
const GROW = 225;
const FADE_OUT = 150;
const GROW_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';

/** A finger may be about to scroll. Wait this long before showing a press. */
const TOUCH_DELAY = 64;

export interface PressOptions {
  /** The `.surface` that draws the ripple. */
  surface: () => HTMLElement | null | undefined;
  isDisabled: () => boolean;
  /**
   * Called when the press starts and ends. The end is held back until the press has become visible,
   * so that a quick tap shows it too.
   */
  onChange?: (pressed: boolean) => void;
  /** Leave out presses that belong to a control inside, such as the remove button of a chip. */
  ignore?: (event: Event) => boolean;
  /** Spring of the press motion. Decides how long a quick tap is held. */
  spring?: SpringToken;
}

/** Pressed state and ripple, for pointer and keyboard. */
export class PressController implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  readonly #options: PressOptions;
  #pressed = false;
  #start = 0;
  #pointer: number | null = null;
  #delay = 0;
  #release = 0;
  #ripple: Animation | null = null;
  #settled = 0;

  constructor(host: ReactiveControllerHost & HTMLElement, options: PressOptions) {
    this.#host = host;
    this.#options = options;
    host.addController(this);
    host.addEventListener('pointerdown', this.#down);
  }

  get pressed() {
    return this.#pressed;
  }

  hostDisconnected() {
    // Most leave at rest, and often many at once.
    if (this.#pointer === null && !this.#pressed && !this.#ripple) return;
    this.#listen(false);
    clearTimeout(this.#delay);
    clearTimeout(this.#release);
    this.#pointer = null;
    this.#ripple?.cancel();
    this.#ripple = null;
    if (this.#pressed) this.#set(false);
  }

  /** Start a press without a pointer, such as with the space key. */
  press(origin?: { clientX: number; clientY: number }) {
    if (this.#options.isDisabled()) return;
    clearTimeout(this.#release);
    this.#start = performance.now();
    this.#grow(origin);
    if (!this.#pressed) this.#set(true);
  }

  release() {
    if (!this.#pressed) return;
    const wait = Math.max(0, this.#start + this.#visibleAfter() - performance.now());
    clearTimeout(this.#release);
    const end = () => {
      this.#set(false);
      this.#fade();
    };
    if (wait > 0) this.#release = window.setTimeout(end, wait);
    else end();
  }

  /** The press has turned into another gesture, such as a drag. */
  cancel() {
    this.#finish();
  }

  /** A press and release in one, for activation by keyboard or script. */
  tap(origin?: { clientX: number; clientY: number }) {
    this.press(origin);
    this.release();
  }

  #set(pressed: boolean) {
    this.#pressed = pressed;
    this.#options.onChange?.(pressed);
  }

  /** Milliseconds in which the press spring covers three quarters of its way, as in Compose. */
  #visibleAfter() {
    const surface = this.#options.surface();
    if (!surface || !this.#options.onChange || prefersReducedMotion()) return FADE_IN;
    const at = solveSpring(resolveSpring(surface, this.#options.spring ?? 'fast-spatial'), 1);
    let t = 0;
    while (at(t)[0] > 0.25 && t < 0.3) t += 0.004;
    return t * 1000;
  }

  readonly #down = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    if (this.#options.isDisabled() || this.#options.ignore?.(event)) return;
    this.#pointer = event.pointerId;
    this.#listen(true);
    clearTimeout(this.#delay);
    if (event.pointerType === 'touch') {
      const { clientX, clientY } = event;
      this.#delay = window.setTimeout(() => {
        this.#delay = 0;
        this.press({ clientX, clientY });
      }, TOUCH_DELAY);
    } else {
      this.press(event);
    }
  };

  readonly #up = (event: PointerEvent) => {
    if (event.pointerId !== this.#pointer) return;
    if (this.#delay && event.type === 'pointerup') {
      // Shorter than the delay: it was a tap after all.
      clearTimeout(this.#delay);
      this.press(event);
    }
    this.#finish();
  };

  readonly #leave = (event: PointerEvent) => {
    if (event.pointerId === this.#pointer) this.#finish();
  };

  #finish() {
    clearTimeout(this.#delay);
    this.#delay = 0;
    this.#pointer = null;
    this.#listen(false);
    this.release();
  }

  #listen(on: boolean) {
    const method = on ? 'addEventListener' : 'removeEventListener';
    this.#host[method]('pointerup', this.#up as EventListener);
    this.#host[method]('pointercancel', this.#leave as EventListener);
    this.#host[method]('pointerleave', this.#leave as EventListener);
  }

  #grow(origin?: { clientX: number; clientY: number }) {
    const surface = this.#options.surface();
    if (!surface?.animate) return;
    this.#ripple?.cancel();
    const { left, top, width, height } = surface.getBoundingClientRect();
    const opacity =
      parseFloat(
        getComputedStyle(surface).getPropertyValue('--md-sys-state-pressed-state-layer-opacity'),
      ) || 0.1;
    const reduced = prefersReducedMotion();
    // From 30% of the longer side at the pointer, to a circle around the whole surface.
    const end = Math.hypot(width, height) + 20;
    const x = origin ? origin.clientX - left - width / 2 : 0;
    const y = origin ? origin.clientY - top - height / 2 : 0;
    surface.style.setProperty('--_ripple', `${Math.ceil(end)}px`);
    const common = { pseudoElement: '::after', fill: 'forwards' } as const;
    const from = `translate(${x}px, ${y}px) scale(${(Math.max(width, height) * 0.6) / end})`;
    const grow = surface.animate(
      reduced ? { transform: ['none', 'none'] } : { transform: [from, 'none'] },
      { ...common, duration: GROW, easing: GROW_EASING },
    );
    this.#ripple = surface.animate({ opacity: [0, opacity] }, { ...common, duration: FADE_IN });
    this.#ripple.addEventListener('cancel', () => grow.cancel());
    this.#settled = performance.now() + GROW;
  }

  #fade() {
    const ripple = this.#ripple;
    const surface = this.#options.surface();
    if (!ripple || !surface) return;
    this.#ripple = null;
    // Let the circle reach the edge first, then fade.
    const delay = Math.max(0, this.#settled - performance.now());
    const fade = surface.animate(
      { opacity: 0 }, // From whatever it is by then.
      { pseudoElement: '::after', duration: FADE_OUT, delay, fill: 'forwards' },
    );
    fade.finished.then(
      () => {
        ripple.cancel();
        fade.cancel();
      },
      () => ripple.cancel(),
    );
  }
}
