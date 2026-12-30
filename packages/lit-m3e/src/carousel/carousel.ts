import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { drag } from '../core/drag.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { deepActiveElement, holds, tabbables } from '../core/focus.js';
import { prefersReducedMotion } from '../core/motion.js';
import { SlotController } from '../core/slots.js';
import { M3eCarouselItem } from './carousel-item.js';
import styles from './carousel.css';
import {
  LEAVING,
  maskedTrack,
  plainTrack,
  uniformSize,
  type Edges,
  type Track,
} from './keylines.js';
import { SpringValue } from './spring-value.js';

export { M3eCarouselItem } from './carousel-item.js';

export type CarouselLayout = 'multi-browse' | 'uncontained' | 'hero' | 'full-screen';

const PADDING = 16;
/** A pressed item grows by this on each side, where it has a neighbour. */
const PRESS = 5;
/** What is visible of the next item in a hero carousel without motion. */
const PEEK = 16;
/** What is visible of the last item in an uncontained carousel, as in the design kit. */
const CUT = 72;
/** Largest size of the large items, so that a phone shows as many as the design kit. */
const MAX_SIZE = { 'multi-browse': 200, uncontained: 200, hero: 400, 'full-screen': Infinity };
const NARROW = 9 / 16;
const WIDE = 16 / 9;

const hasScrollEnd = !isServer && 'onscrollend' in window;
const reduced = isServer ? null : matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * A row of pictures that people can scroll through. What does not fit is only hinted at.
 *
 * ```html
 * <m3e-carousel aria-label="Albums">
 *   <m3e-carousel-item label="Glass Souls" href="/albums/1">
 *     <img src="glass-souls.jpg" alt="" />
 *   </m3e-carousel-item>
 * </m3e-carousel>
 * ```
 *
 * Give it an `aria-label`, and offer the items in another way, too, such as on a page that a button
 * "Show all" below the carousel opens. Put no buttons on it or beside it.
 *
 * The pictures are cropped in the middle while they get smaller. Keep what matters there.
 *
 * Every item is a tab stop. The arrow keys in the direction of the carousel move to the next and
 * the previous item, Home and End to the ends. The other two arrow keys leave the carousel. With
 * reduced motion all items have one size.
 *
 * @slot - `m3e-carousel-item` elements.
 *
 * @fires change - The user has scrolled to another item. `index` has the new value.
 *
 * @cssprop [--m3e-carousel-item-height=205px] - Height of the items, if the carousel has no height
 * of its own.
 *
 * @see https://m3.material.io/components/carousel/overview
 */
@define('m3e-carousel')
export class M3eCarousel extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * - `multi-browse`: large, medium and small items, to look through many at once.
   * - `uncontained`: items of one size, or of their `ratio`, that flow past the edge. For content
   *   with more text.
   * - `hero`: large items, and a small one that shows what is next.
   * - `full-screen`: one item at a time, scrolled vertically. Give the carousel a height.
   */
  @property(option) layout: CarouselLayout = 'multi-browse';

  /** Puts the large items in the middle, with smaller ones on both sides. */
  @property(flag) centered = false;

  /** Lets items of the uncontained layout stop only at the start. The other layouts always do. */
  @property(flag) snap = false;

  /**
   * The largest width of an item in pixels. As many items as needed are shown to stay below it.
   * Default: 200, for a hero 400.
   */
  @property({ type: Number, attribute: 'item-size' }) itemSize?: number;

  /** Position of the first large item. Set it to move there. */
  @property({ type: Number }) index = 0;

  @query('.scroller') private readonly scroller!: HTMLElement;
  @query('.track') private readonly track!: HTMLElement;

  readonly #slots = new SlotController(this);
  #items: M3eCarouselItem[] = [];
  #geometry: Track | null = null;
  #masked = false;
  /** Distance between the paddings. */
  #space = 0;
  /** The scroll position that is drawn. */
  #at = 0;
  #drawn: readonly [number, number] = [0, -1];
  /** `index` as the carousel has set it. If the property has another value, a script did that. */
  #known = 0;
  /** The user has started what is going on. */
  #byUser = true;
  #sign: 1 | -1 = 1;
  #timer = 0;
  #sizes: ResizeObserver | null = null;
  #hidden: MutationObserver | null = null;
  #stopDrag: (() => void) | null = null;
  #dragged = false;

  readonly #glide: SpringValue = new SpringValue(this, 0, 0.3, (at, moving) => {
    // There is nothing beyond the ends to swing over.
    const end = this.#geometry?.end ?? 0;
    if (moving && (at < 0 || at > end) && clamp(at, 0, end) === this.#glide.target) {
      this.#glide.set(this.#glide.target);
      return;
    }
    this.#scrollTo(at);
    this.#draw(at);
    if (!moving) this.#arrived();
  });
  readonly #presses = new Map<M3eCarouselItem, SpringValue>();
  /** Where items were before they got another place, for as long as they are on the way. */
  #before: Map<M3eCarouselItem, Edges> | null = null;
  /** The scroll position at that time. */
  #since = 0;
  readonly #settling = new SpringValue(this, 0, 0.001, (_, moving) => {
    if (!moving) this.#before = null;
    this.#draw();
  });

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('focusin', this.#focusin);
    this.addEventListener('m3e-press', this.#pressed, true);
    this.addEventListener('m3e-ratio', () => this.#arrange(true));
  }

  /** The items, in their order. */
  get items(): M3eCarouselItem[] {
    return this.#slots
      .elements()
      .filter((item): item is M3eCarouselItem => item instanceof M3eCarouselItem && !item.hidden);
  }

  /** Whether there is nothing more after the visible items. */
  get atEnd() {
    const track = this.#geometry;
    return !track || track.stops[this.#stop]! >= track.end - 1;
  }

  /** Scroll on by one item. */
  next() {
    this.index = Math.min(this.#stop + 1, this.#last);
  }

  /** Scroll back by one item. */
  previous() {
    this.index = Math.max(this.#stop - 1, 0);
  }

  get #vertical() {
    return this.layout === 'full-screen';
  }

  get #snaps() {
    return this.layout !== 'uncontained' || this.snap;
  }

  /** One flick moves by one item. */
  get #single() {
    return this.layout === 'hero' || this.layout === 'full-screen';
  }

  /** The last item that can be first. In a plain track the last ones share their position. */
  get #last() {
    const track = this.#geometry;
    if (!track) return 0;
    const last = track.stops.findIndex((stop) => stop >= track.end - 0.5);
    return last < 0 ? track.stops.length - 1 : last;
  }

  get #stop() {
    return clamp(this.index, 0, this.#last);
  }

  // Life cycle ------------------------------------------------------------------------------------

  override connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    reduced?.addEventListener('change', this.#motionChanged);
    if (this.hasUpdated) this.#start();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    reduced?.removeEventListener('change', this.#motionChanged);
    this.#sizes?.disconnect();
    this.#sizes = null;
    this.#hidden?.disconnect();
    this.#hidden = null;
    this.#stopDrag?.();
    this.#stopDrag = null;
    this.#dragged = false;
    this.#glide.stop();
    this.#settling.stop();
    this.#before = null;
    for (const press of this.#presses.values()) press.stop();
    this.#presses.clear();
    clearTimeout(this.#timer);
    this.scroller?.classList.remove('free', 'dragged');
    // The browser forgets the scroll position.
    this.#geometry = null;
  }

  readonly #motionChanged = () => this.#arrange(false);

  #start() {
    if (!this.#sizes) {
      this.#sizes = new ResizeObserver(() => this.#arrange(false));
      this.#sizes.observe(this.scroller);
      // The slot does not tell when an item is hidden or shown.
      this.#hidden = new MutationObserver(() => this.requestUpdate());
      this.#hidden.observe(this, { subtree: true, attributeFilter: ['hidden'] });
    }
    this.#stopDrag?.();
    this.#stopDrag = this.#dragging();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.setAria({ role: 'group' });
    this.setState('vertical', this.#vertical);
    // With other items there are other limits. Those come with the new layout.
    if (this.#geometry && changed.has('index') && !this.#stale) this.index = this.#stop;
  }

  /** Items came, went or changed places. */
  get #stale() {
    const { items } = this;
    return items.length !== this.#items.length || items.some((item, i) => item !== this.#items[i]);
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (!this.isConnected) return;
    if (!this.#sizes || changed.has('layout')) this.#start();
    if (!this.#geometry) return; // The observer starts it, before the first paint.
    const layout = ['layout', 'centered', 'snap', 'itemSize'] as const;
    if (this.#stale || layout.some((name) => changed.has(name))) this.#arrange(true);
    if (this.index === this.#known) return;
    this.#known = this.index;
    this.#byUser = false;
    this.#glideTo(this.#geometry.stops[this.index] ?? 0);
  }

  // Layout ------------------------------------------------------------------------------------------

  /** Decide on the sizes of all items. With `move` the items spring to their new places. */
  #arrange(move: boolean) {
    const { scroller } = this;
    const vertical = this.#vertical;
    const extent = vertical ? scroller?.clientHeight : scroller?.clientWidth;
    if (!extent || !this.isConnected) return;

    const before = new Map<M3eCarouselItem, Edges>();
    const old = this.#geometry;
    if (move && old) {
      for (let i = this.#drawn[0]; i <= this.#drawn[1]; i++) {
        const item = this.#items[i];
        if (item) before.set(item, this.#edges(i, this.#at));
      }
    }
    // The first large item stays where it is, also when others before it come or go.
    const first = this.#items[this.#stop];
    const rest = old && !this.#snaps ? this.#at - old.stops[this.#stop]! : 0;
    const items = (this.#items = this.items);
    for (const item of this.#presses.keys()) if (!items.includes(item)) this.#presses.delete(item);

    const space = vertical ? extent : extent - PADDING * 2;
    this.#space = space;
    this.#sign = !vertical && getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const still = prefersReducedMotion();
    this.#masked = this.layout !== 'uncontained' && !still;
    const track = (this.#geometry = this.#masked
      ? this.#maskedTrack(space)
      : this.#plainTrack(space, vertical ? extent : scroller.clientHeight - 16));

    scroller.classList.toggle('masked', this.#masked);
    scroller.classList.toggle('snap', this.#snaps);
    scroller.classList.toggle('single', this.#single);
    this.#setStops(this.#masked ? track.stops.length : 0, extent);
    const { text } = track;
    // On a full screen the text fades out half way, before it meets the one of the next item.
    const small = this.#masked && vertical ? LEAVING : track.small;
    const medium = track.medium || track.size(0) / (vertical ? 3 : 2);
    items.forEach((item, i) =>
      item.arrange({ size: track.size(i), masked: this.#masked, vertical, text, small, medium }),
    );
    this.#drawn = [0, items.length - 1]; // All of them have to be put in their new place.

    // Move on to the same item.
    const moved = first && old ? items.indexOf(first) : -1;
    const index = clamp(
      moved >= 0 && this.index === this.#known ? moved : this.index,
      0,
      this.#last,
    );
    // Items that come later than the index still find it.
    if (items.length) this.#known = this.index = index;
    this.#glide.stop();
    this.scroller.classList.remove('free');
    const at = clamp((track.stops[index] ?? 0) + rest, 0, track.end);
    this.#scrollTo(at);

    this.#settling.stop();
    this.#before = null;
    if (move && old && !still) {
      this.#before = before;
      this.#since = at;
      this.#settling.to(0, 'default-spatial', { from: 1, velocity: 0 });
    }
    this.#draw(at);
  }

  #maskedTrack(space: number): Track {
    const { layout, centered } = this;
    const count = this.#items.length;
    const max = this.itemSize || MAX_SIZE[layout];
    if (layout === 'full-screen')
      return maskedTrack({ space, gap: PADDING, max, count, before: [], after: [] });
    if (layout === 'hero')
      return maskedTrack({
        space,
        gap: 8,
        max,
        count,
        before: centered ? ['small'] : [],
        after: ['small'],
      });
    return maskedTrack({
      space,
      gap: 8,
      max,
      count,
      before: centered ? ['small', 'medium'] : [],
      after: ['medium', 'small'],
    });
  }

  #plainTrack(space: number, height: number): Track {
    const { layout, centered } = this;
    const max = this.itemSize || MAX_SIZE[layout];
    const vertical = this.#vertical;
    const gap = vertical ? PADDING : 8;
    // On both sides, or only at the end, items go on to the edge.
    const beyond = space + PADDING;
    let size = space;
    if (layout === 'uncontained') size = uniformSize(beyond, gap, max, CUT);
    else if (layout === 'multi-browse') size = uniformSize(beyond, gap, max, PEEK * 2);
    else if (layout === 'hero')
      size = centered
        ? Math.min(max, space - gap * 2)
        : uniformSize(beyond, gap, Math.max(max, PEEK), PEEK);
    const sizes = this.#items.map(({ ratio }) =>
      layout === 'uncontained' && ratio ? height * clamp(ratio, NARROW, WIDE) : size,
    );
    return plainTrack({ sizes, space, gap, padding: vertical ? 0 : PADDING, centered });
  }

  /** Elements that the browser can snap to. The items themselves do not move while it scrolls. */
  #setStops(count: number, extent: number) {
    const { track, scroller } = this;
    while (track.childElementCount > count) track.lastElementChild!.remove();
    while (track.childElementCount < count) track.append(document.createElement('i'));
    const pitch = this.#geometry!.stops[1] ?? 0;
    scroller.style.setProperty('--_pitch', `${pitch}px`);
    scroller.style.setProperty('--_extent', `${extent}px`);
  }

  // Drawing -----------------------------------------------------------------------------------------

  #edges(index: number, at: number): Edges {
    const track = this.#geometry!;
    let [start, end] = track.edges(index, at);
    const press = (i: number) => {
      const item = this.#items[i];
      return (item && this.#presses.get(item)?.value) ?? 0;
    };
    // The pressed item takes the room from its neighbours.
    if (this.#presses.size) {
      if (index > 0) start += (press(index - 1) - press(index)) * PRESS;
      if (index < this.#items.length - 1) end += (press(index) - press(index + 1)) * PRESS;
    }
    if (this.#before) {
      const progress = this.#settling.value;
      const middle = (start + end) / 2;
      // New items grow from their middle.
      const from = this.#before.get(this.#items[index]!);
      const scrolled = this.#masked ? 0 : at - this.#since;
      start += ((from ? from[0] - scrolled : middle) - start) * progress;
      end += ((from ? from[1] - scrolled : middle) - end) * progress;
    }
    return [start, end];
  }

  /**
   * Put the items where they belong at a scroll position. All of it is computed: nothing is
   * measured, and no layout is needed. An item, its mask and its text have to be from the same
   * frame, so this does not leave a part of it to animations that the browser runs on its own.
   */
  #draw(at = this.#at) {
    const track = this.#geometry;
    if (!track || !this.#items.length) return;
    this.#at = at = clamp(at, 0, track.end);
    const range = track.range(at);
    const from = Math.min(range[0], this.#drawn[0]);
    const to = Math.max(range[1], this.#drawn[1]);
    this.#drawn = range;
    const sign = this.#sign;
    // At rest a full-screen item has the corners of the screen.
    const pitch = track.stops[1] ?? 1;
    const off = Math.abs(at / pitch - Math.round(at / pitch)) * pitch;
    const radius = this.#vertical ? clamp(off, 0, 28) : undefined;
    const still = !this.#masked && prefersReducedMotion();
    for (let i = from; i <= to; i++) {
      const size = track.size(i);
      const [start, end] = this.#edges(i, at);
      const cut = (size - (end - start)) / 2;
      const base = this.#masked ? 0 : track.edges(i, at)[0];
      let slide = 0;
      if (!this.#masked && !still) {
        // The picture stays in the middle of what is visible of the item.
        const before = clamp(-PADDING - start, 0, size);
        const after = clamp(end - this.#space - PADDING, 0, size);
        slide = (before - after) / 2;
      }
      this.#items[i]!.place({ move: start - cut - base, cut, slide, radius, sign });
    }
  }

  readonly #pressed = (event: Event) => {
    const item = event.target;
    if (!(item instanceof M3eCarouselItem) || this.#vertical || !this.#geometry) return;
    let press = this.#presses.get(item);
    if (!press) {
      if (!item.pressed) return;
      press = new SpringValue(this, 0, 0.005, (value, moving) => {
        if (!moving && !value) this.#presses.delete(item);
        this.#draw();
      });
      this.#presses.set(item, press);
    }
    press.to(item.pressed ? 1 : 0, 'fast-spatial');
  };

  // Scrolling ---------------------------------------------------------------------------------------

  #scrollTo(at: number) {
    if (this.#vertical) this.scroller.scrollTop = at;
    else this.scroller.scrollLeft = at * this.#sign;
  }

  readonly #scrolled = () => {
    if (this.#glide.moving || !this.#geometry) return;
    const { scrollTop, scrollLeft } = this.scroller;
    this.#draw(this.#vertical ? scrollTop : scrollLeft * this.#sign);
    if (hasScrollEnd || this.#dragged) return;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(this.#arrived, 120);
  };

  /** Scrolling has come to rest. */
  readonly #arrived = () => {
    const track = this.#geometry;
    if (!track || this.#glide.moving || this.#dragged) return;
    this.scroller.classList.remove('free');
    const index = this.#nearest(this.#at);
    // The browser does not snap if a glide was interrupted while snapping was off.
    if (this.#snaps && hasScrollEnd && Math.abs(track.stops[index]! - this.#at) > 1) {
      this.#glideTo(track.stops[index]!);
      return;
    }
    const byUser = this.#byUser;
    this.#byUser = true;
    if (index === this.#known) return;
    this.#known = this.index = index;
    if (byUser) this.emit('change');
  };

  #nearest(at: number) {
    const { stops } = this.#geometry!;
    let nearest = 0;
    stops.forEach((stop, i) => {
      if (Math.abs(stop - at) < Math.abs(stops[nearest]! - at) - 0.5) nearest = i;
    });
    return nearest;
  }

  /** Spring to a scroll position. Snapping would hold it back, so it is off until then. */
  #glideTo(to: number, velocity?: number) {
    const track = this.#geometry!;
    const from = this.#glide.moving ? undefined : this.#at;
    this.scroller.classList.add('free');
    this.#glide.to(clamp(to, 0, track.end), 'default-spatial', { from, velocity });
  }

  /** The user takes over from a glide, with a finger or a touchpad. */
  readonly #interrupt = (event: Event) => {
    if (!this.#glide.moving) return;
    if (event instanceof WheelEvent) {
      const { deltaX, deltaY, shiftKey } = event;
      const along = this.#vertical || shiftKey ? deltaY || deltaX : deltaX;
      if (Math.abs(along) < Math.abs(this.#vertical || shiftKey ? 0 : deltaY) || !along) return;
    }
    this.#glide.stop();
    this.#byUser = true;
    this.scroller.classList.remove('free');
  };

  /** A finger scrolls natively. A mouse drags, with the same momentum. */
  #dragging() {
    const vertical = this.#vertical;
    let base = 0;
    let from = 0;
    return drag(this.scroller, {
      axis: vertical ? 'y' : 'x',
      accept: (event) =>
        event.pointerType === 'mouse' &&
        Boolean(this.#geometry?.end) &&
        !(event.composedPath()[0] as Element).closest?.('input, textarea, select'),
      onStart: () => {
        this.#glide.stop();
        this.#dragged = true;
        this.#byUser = true;
        base = this.#at;
        from = this.#nearest(base);
        this.scroller.classList.add('free', 'dragged');
        for (const item of this.#presses.keys()) item.cancelPress();
      },
      onMove: ({ dx, dy }) => {
        const at = base - (vertical ? dy : dx * this.#sign);
        this.#scrollTo(at);
        this.#draw(at);
      },
      onEnd: ({ vx, vy }) => {
        this.#dragged = false;
        this.scroller.classList.remove('dragged');
        const track = this.#geometry;
        if (!track) return;
        const velocity = -(vertical ? vy : vx * this.#sign);
        let to = this.#at + velocity * 0.2;
        if (this.#snaps) {
          let index = this.#nearest(clamp(to, 0, track.end));
          if (this.#single) index = clamp(index, from - 1, from + 1);
          to = track.stops[index]!;
        }
        this.#glideTo(to, velocity);
      },
    });
  }

  /** One notch of a mouse wheel is less than one page, and the browser would snap back. */
  readonly #wheel = (event: WheelEvent) => {
    if (!this.#vertical || !this.#geometry || event.ctrlKey || !event.deltaY) return;
    const { wheelDeltaY } = event as WheelEvent & { wheelDeltaY?: number };
    // A touchpad reports small distances and scrolls natively.
    if (event.deltaMode === 0 && !(wheelDeltaY && wheelDeltaY % 120 === 0)) return;
    const { stops } = this.#geometry;
    const to =
      this.#nearest(this.#glide.moving ? this.#glide.target : this.#at) + Math.sign(event.deltaY);
    if (to < 0 || to >= stops.length) return; // The page scrolls on.
    event.preventDefault();
    if (this.#glide.moving) return;
    this.#byUser = true;
    this.#glideTo(stops[to]!);
  };

  // Focus and keyboard ------------------------------------------------------------------------------

  #itemOf(event: Event) {
    const path = event.composedPath();
    return this.#items.findIndex((item) => path.includes(item));
  }

  /** Show the item that has got the focus from the keyboard in full. */
  readonly #focusin = (event: Event) => {
    const track = this.#geometry;
    const index = this.#itemOf(event);
    if (!track || index < 0 || !deepActiveElement()?.matches(':focus-visible')) return;
    const now = this.#glide.moving ? this.#glide.target : this.#at;
    let to = now;
    if (this.#masked) {
      const first = this.#nearest(now);
      if (index < first) to = track.stops[index]!;
      else if (index >= first + track.large) to = track.stops[index - track.large + 1]!;
    } else {
      const [start, end] = track.edges(index, now);
      if (start < 0 || this.centered) to = track.stops[index]!;
      else if (end > this.#space) {
        const least = now + end - this.#space;
        to = this.#snaps ? track.stops.find((stop) => stop >= least - 0.5)! : least;
      }
    }
    // Also if it is there already: the browser scrolls on its own to what has the focus, and it
    // does not know about the masks.
    this.#byUser = true;
    this.#glideTo(to);
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const index = this.#itemOf(event);
    const target = event.composedPath()[0] as Node;
    const item = this.#items[index];
    // Controls in the content of an item have their own keys.
    if (!item || (target !== item && target.getRootNode() !== item.shadowRoot)) return;
    const vertical = this.#vertical;
    const forward = vertical ? 'ArrowDown' : this.#sign < 0 ? 'ArrowLeft' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : this.#sign < 0 ? 'ArrowRight' : 'ArrowLeft';
    const { key } = event;
    if (key === forward) this.#moveFocus(index + 1, 1);
    else if (key === backward) this.#moveFocus(index - 1, -1);
    else if (key === 'Home') this.#moveFocus(0, 1);
    else if (key === 'End') this.#moveFocus(this.#items.length - 1, -1);
    else if (!vertical && (key === 'ArrowDown' || key === 'ArrowUp')) {
      if (!this.#leave(key === 'ArrowDown')) return; // The page scrolls.
    } else return;
    event.preventDefault();
  };

  #moveFocus(index: number, step: number) {
    while (this.#items[index]?.disabled) index += step;
    this.#items[index]?.focus({ preventScroll: true });
  }

  /** Go on to what comes after the carousel, or before it, without a stop at every item. */
  #leave(forward: boolean) {
    const all = tabbables(document.body);
    const inside = all.map((element) => holds(this, element));
    const next = all[forward ? inside.lastIndexOf(true) + 1 : inside.indexOf(true) - 1];
    next?.focus();
    return Boolean(next);
  }

  protected override render() {
    // Firefox makes everything that scrolls a tab stop, but the first item has to be the first one.
    return html`<div
      class="scroller"
      tabindex="-1"
      @scroll=${this.#scrolled}
      @scrollend=${this.#arrived}
      @wheel=${this.#vertical ? this.#wheel : this.#interrupt}
      @pointercancel=${this.#interrupt}
      @dragstart=${(event: Event) => event.preventDefault()}
    >
      <div class="stage" role="list"><slot></slot></div>
      <div class="track"></div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-carousel': M3eCarousel;
  }
}
