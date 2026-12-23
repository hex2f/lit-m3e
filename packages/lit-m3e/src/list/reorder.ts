import { drag } from '../core/drag.js';
import { deepActiveElement, holds } from '../core/focus.js';
import { animateLayout } from '../core/layout.js';
import { prefersReducedMotion, startMotion, takeMotion, transition } from '../core/motion.js';
import { scrollerOf } from '../core/scroll.js';
import { fill, strings } from '../core/strings.js';
import { M3eListItem } from './list-item.js';
import type { M3eList } from './list.js';

/** The user has moved an item to another place among the items with the same parent. */
export class ReorderEvent extends Event {
  constructor(
    /** The item that was moved. */
    readonly item: M3eListItem,
    /** Its index before. */
    readonly from: number,
    /** Its index after the move. */
    readonly to: number,
  ) {
    super('reorder', { bubbles: true, cancelable: true });
  }
}

/** Close to the edge of the scroller, in pixels, the list scrolls by itself. */
const EDGE = 56;
/** Pixels per second at the very edge. */
const SCROLL_SPEED = 900;
/** How long everything keeps its place for an app that renders the new order later. */
const PATIENCE = 500;

/** A place in the layout. It stays the same until the item is dropped. */
interface Box {
  top: number;
  height: number;
  /** Margins. */
  before: number;
  after: number;
}

interface Group {
  /** The items that can swap places. */
  siblings: M3eListItem[];
  /** All children around them with their places, also the dividers. */
  boxes: Map<HTMLElement, Box>;
  gap: number;
  /** From the places to the top of the list. */
  base: number;
}

interface Lifted extends Group {
  item: M3eListItem;
  from: number;
  to: number;
  keyboard: boolean;
  /** Where people see it before they move it. */
  start: { x: number; y: number };
  scroller: Element;
  scrolled: number;
}

/** An element that is not in its place in the layout. */
interface Offset {
  element: HTMLElement;
  values: number[];
  velocities: number[];
  /** The `translate` it is on its way to. */
  goal: string;
}

/**
 * Moves the items of a list by pointer and by keyboard. While one is lifted, only transforms
 * change. The element itself moves when it is dropped.
 */
export class ReorderController {
  readonly #list: M3eList;
  #stop: (() => void) | null = null;
  #lifted: Lifted | null = null;
  /** The app has yet to render the new order. Until then nothing else can be moved. */
  #waiting = false;
  /** The pointer: where it is, and how far from its start. */
  #pointer = { y: 0, dx: 0, dy: 0 };
  #frame = 0;
  #time = 0;

  constructor(list: M3eList) {
    this.#list = list;
  }

  enable(on: boolean) {
    if (on === (this.#stop !== null)) return;
    const list = this.#list;
    if (!on) {
      this.#stop?.();
      this.#stop = null;
      return;
    }
    let candidate: M3eListItem | null = null;
    const stop = drag(list, {
      threshold: 3,
      accept: (event) => {
        const path = event.composedPath();
        candidate = this.#itemOf(event);
        return (
          !this.#lifted &&
          !this.#waiting &&
          candidate !== null &&
          !candidate.matches(':disabled') &&
          path.includes(candidate.handle!)
        );
      },
      onStart: () => this.#lift(candidate!, false),
      onMove: ({ event, dx, dy }) => {
        this.#pointer = { y: event.clientY, dx, dy };
        this.#follow();
      },
      onEnd: ({ vx, vy }, cancelled) => this.#drop(!cancelled, [vx, vy]),
    });
    // Before the items and the arrow keys of the list.
    list.addEventListener('keydown', this.#keydown, true);
    list.addEventListener('focusout', this.#leave);
    this.#stop = () => {
      stop();
      this.#drop(false);
      list.removeEventListener('keydown', this.#keydown, true);
      list.removeEventListener('focusout', this.#leave);
    };
  }

  /** The list leaves the page. */
  cancel() {
    this.#drop(false);
  }

  #itemOf(event: Event) {
    const item = event.composedPath().find((node) => node instanceof M3eListItem);
    return item?.closest('m3e-list') === this.#list ? item : null;
  }

  get #zone() {
    return this.#list.renderRoot.querySelector<HTMLElement>('.drop-zone')!;
  }

  /** The surroundings of an item that is in its place. */
  #measure(item: M3eListItem): Group {
    const list = this.#list;
    const boxes = new Map<HTMLElement, Box>();
    for (const element of item.parentElement!.children) {
      if (!(element instanceof HTMLElement) || element.slot !== item.slot) continue;
      if (!element.offsetParent || element.hasAttribute('data-leaving')) continue;
      const { marginTop, marginBottom } = getComputedStyle(element);
      boxes.set(element, {
        top: element.offsetTop,
        height: element.offsetHeight,
        before: parseFloat(marginTop) || 0,
        after: parseFloat(marginBottom) || 0,
      });
    }
    const [a, b] = boxes.values();
    const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
    return {
      siblings: list.siblingsOf(item),
      boxes,
      gap: b ? b.top - b.before - a!.top - a!.height - a!.after : 0,
      base: top - list.clientTop + list.scrollTop - item.offsetTop,
    };
  }

  #lift(item: M3eListItem, keyboard: boolean) {
    const list = this.#list;
    item.setRevealed(false);
    // It may still be on its way from the last drop.
    const [x = 0, y = 0] = takeMotion(item, 'translate')?.values ?? [];
    const group = this.#measure(item);
    const from = group.siblings.indexOf(item);
    const scroller = scrollerOf(item);
    this.#lifted = {
      ...group,
      item,
      from,
      to: from,
      keyboard,
      start: { x, y: y + item.offsetTop },
      scroller,
      scrolled: scroller.scrollTop,
    };
    const rect = item.getBoundingClientRect();
    const left = rect.left - list.getBoundingClientRect().left - list.clientLeft;
    Object.assign(this.#zone.style, {
      left: `${left + list.scrollLeft}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      translate: this.#zonePlace(),
    });
    this.#zone.classList.add('active');
    item.morph('dragged', true);
    if (keyboard) {
      release({ element: item, values: [x, y], velocities: [0, 0], goal: '' });
      this.#announce();
      return;
    }
    item.style.translate = `${x}px ${y}px`;
    list.toggleAttribute('data-reordering', true);
    this.#pointer = { y: NaN, dx: 0, dy: 0 };
    this.#time = performance.now();
    this.#frame = requestAnimationFrame(this.#tick);
  }

  /** The children of the list have changed. A lifted item stays with the pointer. */
  refresh() {
    const lifted = this.#lifted;
    if (!lifted) return;
    const { item, keyboard, boxes } = lifted;
    const siblings = this.#list.siblingsOf(item);
    const same = (sibling: M3eListItem, i: number) => sibling === lifted.siblings[i];
    if (siblings.length === lifted.siblings.length && siblings.every(same)) return;
    const from = siblings.indexOf(item);
    if (from < 0) {
      this.#drop(false);
      return;
    }
    const { translate } = item.style;
    boxes.forEach((_, element) => (element === item ? take(item) : release(take(element))));
    Object.assign(lifted, this.#measure(item), { from, to: from });
    item.style.translate = translate;
    this.#zone.style.translate = this.#zonePlace();
    if (keyboard) this.#step(from);
    else this.#follow();
  }

  /** Where everything is, once the item is dropped. */
  #places() {
    const { siblings, boxes, gap, from, to } = this.#lifted!;
    const places = new Map<HTMLElement, number>();
    const [first] = boxes.values();
    let y = first!.top - first!.before;
    for (const element of reordered([...boxes.keys()], siblings, from, to)) {
      const { height, before, after } = boxes.get(element)!;
      places.set(element, y + before);
      y += before + height + after + gap;
    }
    return places;
  }

  #zonePlace() {
    const { base, item } = this.#lifted!;
    return `0px ${base + this.#places().get(item)!}px`;
  }

  /** Scroll near the edges, and stay with the pointer while the page scrolls. */
  readonly #tick = (now: number) => {
    const lifted = this.#lifted;
    if (!lifted) return;
    const seconds = Math.min(0.05, (now - this.#time) / 1000);
    this.#time = now;
    const { scroller } = lifted;
    const [top, bottom] = visible(scroller);
    const { y } = this.#pointer;
    const over = y < top + EDGE ? y - top - EDGE : y > bottom - EDGE ? y - bottom + EDGE : 0;
    const before = scroller.scrollTop;
    if (over) {
      const share = Math.max(-1, Math.min(1, over / EDGE));
      scroller.scrollBy({ top: share * SCROLL_SPEED * seconds, behavior: 'instant' });
    }
    if (scroller.scrollTop !== before || before !== this.#seen) this.#follow();
    this.#seen = scroller.scrollTop;
    this.#frame = requestAnimationFrame(this.#tick);
  };
  #seen = 0;

  #follow() {
    const lifted = this.#lifted;
    if (!lifted) return;
    const { item, siblings, boxes, from, start, scroller, scrolled } = lifted;
    const { dx, dy } = this.#pointer;
    const { top: place, height } = boxes.get(item)!;
    const top = start.y + dy + scroller.scrollTop - scrolled;
    item.style.translate = `${start.x + dx}px ${top - place}px`;
    // It takes the place of a neighbour once it covers half of it.
    let to = from;
    siblings.forEach((sibling, i) => {
      const box = boxes.get(sibling)!;
      const middle = box.top + box.height / 2;
      if (i > from && top + height > middle) to = i;
      else if (i < from && top < middle) to = Math.min(to, i);
    });
    this.#shift(to);
  }

  /** The others make room. */
  #shift(to: number) {
    const lifted = this.#lifted!;
    if (to === lifted.to) return;
    lifted.to = to;
    const { item, boxes } = lifted;
    const spring = 'fast-spatial';
    for (const [element, top] of this.#places()) {
      const offset = top - boxes.get(element)!.top;
      const translate = offset ? `0px ${offset}px` : '';
      if (element === item || element.style.translate === translate) continue;
      transition(element, ['translate'], () => (element.style.translate = translate), { spring });
    }
    const zone = this.#zone;
    transition(zone, ['translate'], () => (zone.style.translate = this.#zonePlace()), { spring });
    this.#list.place((all) => {
      if (!all.includes(item)) return all;
      const order = all.filter((other) => other !== item);
      order.splice(to, 0, item);
      return order;
    });
  }

  /** Let go: into the free place, or back to where it was. */
  #drop(commit: boolean, speed?: number[]) {
    const lifted = this.#lifted;
    if (!lifted) return;
    const { item, boxes, from, to } = lifted;
    const place = this.#places().get(item)! - boxes.get(item)!.top;
    this.#lifted = null;
    cancelAnimationFrame(this.#frame);
    this.#list.toggleAttribute('data-reordering', false);
    this.#zone.classList.remove('active');
    item.morph('settling', true);
    item.morph('dragged', false);
    const offsets = [...boxes.keys()].map((element) => {
      const offset = take(element);
      if (element !== item) return offset;
      return { ...offset, velocities: speed ?? offset.velocities, goal: `0px ${place}px` };
    });
    if (commit && from !== to) {
      void this.#move(item, lifted, from, to, offsets).then(() => this.#settled(item));
      return;
    }
    offsets.forEach(release);
    this.#list.place();
    void this.#settled(item);
  }

  /** Stay above the others until it is in its place. */
  async #settled(item: M3eListItem) {
    const running = item.getAnimations().map(({ finished }) => finished);
    await Promise.allSettled(running);
    if (this.#lifted?.item !== item) item.morph('settling', false);
  }

  /** Move the element, or let the app do it. */
  #move(
    item: M3eListItem,
    { siblings, boxes }: Group,
    from: number,
    to: number,
    offsets: Offset[] = [...boxes.keys()].map(take),
  ) {
    const parent = item.parentElement!;
    const other = siblings[to]!;
    const active = deepActiveElement();
    let focused = active && holds(item, active) ? active : null;
    const text = item.textContent;
    const isMoved = () =>
      item.parentElement !== parent || this.#list.siblingsOf(item)[from] !== item;
    const isRewritten = () => !isMoved() && item.textContent !== text;

    const change = async () => {
      if (item.dispatchEvent(new ReorderEvent(item, from, to))) {
        // Chromium would scroll to an element that has the focus and moves.
        focused?.blur();
        moveBefore(parent, item, to > from ? other.nextSibling : other);
        const order = reordered([...boxes.keys()], siblings, from, to);
        order.forEach((element, i) => {
          const next = order[i + 1];
          if (isDivider(element) && next && element.nextElementSibling !== next) {
            next.before(element);
          }
        });
      } else if (!isMoved() && !isRewritten()) {
        // Everything stays where people see it until the app has caught up.
        offsets.forEach(hold);
        this.#waiting = true;
        await until(parent, () => isMoved() || isRewritten());
        this.#waiting = false;
        offsets = offsets.map((offset) => ({ ...take(offset.element), goal: offset.goal }));
      }
      if (isRewritten()) {
        // Without keys an app fills the elements that were there: another one is the item now.
        const own = offsets.find(({ element }) => element === item);
        const [, y = 0] = own?.goal.split(' ').map(parseFloat) ?? [];
        offsets = own
          ? [{ ...own, element: other, values: [own.values[0]!, own.values[1]! - y] }]
          : [];
        if (focused) focused = focused === item.handle ? other.handle : other.primary;
      }
      (isRewritten() ? other : item).scrollIntoView({ block: 'nearest', behavior: 'instant' });
      // From here on the offsets are motions towards none, which the layout motion takes along.
      offsets.forEach(release);
      this.#list.place();
      if (focused?.isConnected && deepActiveElement() !== focused) {
        focused.focus({ preventScroll: true });
      }
    };
    return animateLayout(parent, change, {
      spring: 'default-spatial',
      resize: false,
      enter: 'none',
      exit: 'none',
    });
  }

  #announce() {
    const { item, to, siblings } = this.#lifted!;
    this.#say(item, to, siblings.length);
  }

  #say(item: M3eListItem, to: number, total: number) {
    item.announce(fill(strings.positionOf, { n: to + 1, total }));
  }

  // Keyboard --------------------------------------------------------------------------------------

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey) return;
    const lifted = this.#lifted;
    const { key } = event;
    const down = key === 'ArrowDown';
    const up = key === 'ArrowUp';
    if (lifted) {
      if (!lifted.keyboard && key !== 'Escape') return;
      const last = lifted.siblings.length - 1;
      if (key === 'Tab') {
        this.#drop(true);
        return;
      }
      if (key === 'Escape') this.#drop(false);
      else if (key === ' ' || key === 'Enter') {
        if (!event.repeat) this.#drop(true);
      } else if (down || up) this.#step(Math.max(0, Math.min(last, lifted.to + (down ? 1 : -1))));
      else if (key === 'Home') this.#step(0);
      else if (key === 'End') this.#step(last);
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const item = this.#itemOf(event);
    if (!item || item.matches(':disabled')) return;
    const [target] = event.composedPath();
    const onHandle = target === item.handle;
    if (onHandle && !event.repeat && (key === ' ' || key === 'Enter')) {
      if (!this.#waiting) this.#lift(item, true);
    } else if (event.altKey && (down || up) && (onHandle || target === item.primary)) {
      const siblings = this.#list.siblingsOf(item);
      const from = siblings.indexOf(item);
      const to = from + (down ? 1 : -1);
      if (siblings[to] && !this.#waiting) {
        this.#say(item, to, siblings.length);
        void this.#move(item, this.#measure(item), from, to);
      }
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  #step(to: number) {
    const { item, boxes, base, scroller } = this.#lifted!;
    this.#shift(to);
    const { top, height } = boxes.get(item)!;
    const place = this.#places().get(item)!;
    transition(item, ['translate'], () => (item.style.translate = `0px ${place - top}px`), {
      spring: 'fast-spatial',
    });
    this.#announce();

    // Keep the place it is on its way to in view.
    const list = this.#list;
    const start = list.getBoundingClientRect().top + list.clientTop - list.scrollTop + base + place;
    const [first, last] = visible(scroller);
    const over = Math.min(start - first, 0) || Math.max(start + height - last, 0);
    if (over) {
      const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
      scroller.scrollTo({ top: scroller.scrollTop + over, behavior });
    }
  }

  /** The focus went elsewhere: the item stays where it is. */
  readonly #leave = () => {
    if (this.#lifted?.keyboard) this.#drop(true);
  };
}

/** Wait for an app that renders the new order later. It may also do nothing. */
const until = (parent: Element, isDone: () => boolean) =>
  new Promise<void>((resolve) => {
    const finish = () => {
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => isDone() && finish());
    const timer = setTimeout(finish, PATIENCE);
    observer.observe(parent, { childList: true, characterData: true, subtree: true });
  });

/** The part of the window in which a scroller shows its content. */
function visible(scroller: Element): [top: number, bottom: number] {
  if (scroller === document.scrollingElement) return [0, window.innerHeight];
  const { top, bottom } = scroller.getBoundingClientRect();
  return [Math.max(0, top), Math.min(window.innerHeight, bottom)];
}

const isDivider = (element: Element) => element.matches('m3e-divider, hr');

/**
 * All children, with one item in another place. If there is a divider between all of the items,
 * the dividers stay where they are.
 */
function reordered(
  children: HTMLElement[],
  siblings: M3eListItem[],
  from: number,
  to: number,
): HTMLElement[] {
  if (from === to) return children;
  const item = siblings[from]!;
  if (children.every((child, i) => (i % 2 ? isDivider(child) : child === siblings[i / 2]))) {
    const order = siblings.toSpliced(from, 1).toSpliced(to, 0, item);
    return children.map((child, i) => (i % 2 ? child : order[i / 2]!));
  }
  const others = children.filter((child) => child !== item);
  return others.toSpliced(others.indexOf(siblings[to]!) + (to > from ? 1 : 0), 0, item);
}

/** Put an element back into its place. Returns where it was. */
function take(element: HTMLElement): Offset {
  const { translate } = element.style;
  const now = takeMotion(element, 'translate');
  element.style.translate = '';
  return {
    element,
    values: now?.values ?? translate.split(' ').map((value) => parseFloat(value) || 0),
    velocities: now?.velocities ?? [0, 0],
    goal: translate,
  };
}

function glide({ element, values: [x = 0, y = 0], velocities }: Offset, to: string) {
  if (!x && !y && to === '0px 0px') return;
  startMotion(element, [{ property: 'translate', from: [x, y], velocities, to }]);
}

/** Let an element spring into its place, from where it was and with its speed. */
const release = (offset: Offset) => glide(offset, '0px 0px');

/** Let it go on to where it was meant to be, and stay there. */
function hold(offset: Offset) {
  offset.element.style.translate = offset.goal;
  glide(offset, offset.goal || '0px 0px');
}

/** Move an element without a restart of what is in it, where the browser can do that. */
function moveBefore(parent: Element, child: Element, next: Node | null) {
  const target = parent as Element & { moveBefore?(child: Node, next: Node | null): void };
  if (target.moveBefore) target.moveBefore(child, next);
  else parent.insertBefore(child, next);
}
