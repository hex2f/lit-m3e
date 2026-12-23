import type { ReactiveController, ReactiveControllerHost } from 'lit';

const parentOf = (node: Element): Element | null => {
  const parent = node.assignedSlot ?? node.parentNode;
  return parent instanceof ShadowRoot ? parent.host : (parent as Element | null);
};

const pageScroller = () => document.scrollingElement ?? document.documentElement;

/** The nearest element around another one that scrolls, or the one that stands for the page. */
export function scrollerOf(element: Element): Element {
  for (let node = parentOf(element); node instanceof Element; node = parentOf(node)) {
    if (node === document.body || node === document.documentElement) break;
    const { overflowY } = getComputedStyle(node);
    if (overflowY !== 'visible' && overflowY !== 'clip') return node;
  }
  return pageScroller();
}

/** Whether an element is in another one, also through slots and shadow roots. */
export function isInside(element: Element, ancestor: Element): boolean {
  if (ancestor === pageScroller()) return true;
  let node: Element | null = element;
  while (node && node !== ancestor) node = parentOf(node);
  return node === ancestor;
}

export interface ScrollOptions {
  /**
   * What to follow, by the user's choice: an element, or the `id` of one, which can come later.
   * Without a choice it is the nearest scroller around the host, and with `null` nothing.
   */
  target?: () => Element | string | null | undefined;
  /** Another scroller is followed from here on, or none. */
  onSource?: (source: Element | null) => void;
  /** The position has changed. Also called at the start. */
  onScroll: (top: number) => void;
  /** Scrolling has come to rest, after any momentum. */
  onEnd?: (top: number) => void;
}

/** Follows the scroll position of the page, or of the container that the host is in. */
export class ScrollController implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement & { hasUpdated: boolean };
  readonly #options: ScrollOptions;
  #events: EventTarget | null = null;
  /** Waits for an element with the `id`. Frameworks add it later, or replace it. */
  #ids: MutationObserver | null = null;
  #timer = 0;
  /** Whether the browser says when scrolling ends. */
  readonly #ends = typeof window !== 'undefined' && 'onscrollend' in window;

  /** The element that scrolls. `null` if it is not there. */
  source: Element | null = null;

  constructor(
    host: ReactiveControllerHost & HTMLElement & { hasUpdated: boolean },
    options: ScrollOptions,
  ) {
    this.#host = host;
    this.#options = options;
    host.addController(this);
  }

  /** Position from the top, without the distance that a page can be pulled beyond its ends. */
  get top() {
    return this.source ? Math.min(Math.max(this.source.scrollTop, 0), this.end) : 0;
  }

  /** The last position. */
  get end() {
    const { source } = this;
    return source ? Math.max(source.scrollHeight - source.clientHeight, 0) : 0;
  }

  hostConnected() {
    if (this.#host.hasUpdated) this.follow();
  }

  hostUpdated() {
    if (!this.source) this.follow();
  }

  hostDisconnected() {
    this.#leave();
    this.#ids?.disconnect();
    this.#ids = null;
    this.#options.onSource?.(null);
  }

  /** Look for the scroller again, after something has changed that decides about it. */
  follow() {
    if (!this.#host.isConnected) return;
    const source = this.#find(this.#options.target?.());
    if (source === this.source) return;
    this.#leave();
    this.source = source;
    if (source) {
      this.#events = source === pageScroller() ? document : source;
      this.#events.addEventListener('scroll', this.#scroll, { passive: true });
      this.#events.addEventListener('scrollend', this.#end);
    }
    this.#options.onSource?.(source);
    if (source) this.#options.onScroll(this.top);
  }

  #find(target: Element | string | null | undefined): Element | null {
    if (typeof target !== 'string' || !target) {
      this.#ids?.disconnect();
      this.#ids = null;
      return target === null || target instanceof Element ? target : scrollerOf(this.#host);
    }
    const root = this.#host.getRootNode() as Document | ShadowRoot;
    if (!this.#ids) {
      this.#ids = new MutationObserver(() => this.follow());
      this.#ids.observe(root, { childList: true, subtree: true, attributeFilter: ['id'] });
    }
    return root.getElementById(target);
  }

  #leave() {
    clearTimeout(this.#timer);
    this.#events?.removeEventListener('scroll', this.#scroll);
    this.#events?.removeEventListener('scrollend', this.#end);
    this.#events = null;
    this.source = null;
  }

  readonly #scroll = () => {
    this.#options.onScroll(this.top);
    if (this.#ends) return;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(this.#end, 120);
  };

  readonly #end = () => this.#options.onEnd?.(this.top);
}

interface ScrollKeyframeOptions extends KeyframeAnimationOptions {
  rangeStart?: string;
  rangeEnd?: string;
}

type ScrollTimelineConstructor = new (options: { source: Element }) => AnimationTimeline;

/**
 * An animation that the scroll position drives, between two positions. It runs where the browser
 * scrolls, so it does not lag behind. Without support for that it follows the scroll events.
 */
export class ScrollAnimation {
  readonly #animation: Animation & { rangeStart?: string; rangeEnd?: string };
  readonly #follows: boolean;
  readonly #source: Element;
  #start = 0;
  #end = 0;

  constructor(
    element: Element,
    keyframes: PropertyIndexedKeyframes,
    source: Element,
    start: number,
    end: number,
  ) {
    const Timeline = (window as { ScrollTimeline?: ScrollTimelineConstructor }).ScrollTimeline;
    this.#follows = !Timeline;
    this.#source = source;
    this.#start = start;
    this.#end = end;
    const options: ScrollKeyframeOptions = { fill: 'both', easing: 'linear' };
    if (Timeline) {
      options.timeline = new Timeline({ source });
      options.rangeStart = `${start}px`;
      options.rangeEnd = `${Math.max(end, start + 0.01)}px`;
    } else options.duration = 1000;
    this.#animation = element.animate(keyframes, options);
    if (this.#follows) this.#animation.pause();
    this.update(source.scrollTop);
  }

  /** Move the two positions. */
  range(start: number, end: number) {
    if (start === this.#start && end === this.#end) return;
    this.#start = start;
    this.#end = end;
    if (this.#follows) return;
    // An empty range has no progress.
    this.#animation.rangeStart = `${start}px`;
    this.#animation.rangeEnd = `${Math.max(end, start + 0.01)}px`;
  }

  /** Tell it the position after every scroll event. */
  update(top: number) {
    if (!this.#follows) {
      // When nothing is left to scroll, browsers would keep what they have shown last.
      if (this.#source.scrollHeight > this.#source.clientHeight) return;
      this.#animation.cancel();
      this.#animation.play();
      return;
    }
    const progress = (top - this.#start) / Math.max(this.#end - this.#start, 0.01);
    this.#animation.currentTime = Math.min(Math.max(progress, 0), 1) * 1000;
  }

  cancel() {
    this.#animation.cancel();
  }
}
