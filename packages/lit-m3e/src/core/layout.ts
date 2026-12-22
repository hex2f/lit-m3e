/**
 * Layout motion: elements glide to where the layout puts them.
 *
 * - `autoLayout(container)`: children glide whenever they are added, removed, moved or resized.
 *   One call, no bookkeeping, works with any framework.
 * - `animateLayout(container, change)`: the same for a single change, such as a switch from a list
 *   to a grid, including shared elements.
 * - `expandFrom` / `collapseInto`: the container transform between a trigger and what it opens.
 *
 * The page is in its final layout from the first frame on. Elements are only shown where they were
 * and spring to where they are, so nothing waits for an animation, and everything can be
 * interrupted at any time: springs keep their velocity.
 */
import {
  animate,
  currentMotion,
  isMoving,
  prefersReducedMotion,
  resolveSpring,
  startMotion,
  stopMotion,
  takeMotion,
  type MotionHandle,
  type MotionLeg,
  type MotionOptions,
  type Spring,
} from './motion.js';

/** How an element appears or leaves. `expand` grows along the axis of the container. */
export type Presence = 'expand' | 'scale' | 'fade' | 'none';

export interface LayoutOptions {
  /** Spring of the movement. Default: `default-spatial`. */
  spring?: MotionOptions['spring'];
  /** How new elements appear. Default: `expand`. */
  enter?: Presence;
  /** How removed elements leave. Default: `fade`. */
  exit?: Presence;
  /** Also animate a change in size. Default: `true`. */
  resize?: boolean;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

type Point = [x: number, y: number];

/** A removed element that is still visible. */
interface Ghost {
  scope: LayoutScope;
  /** Give it back its style, and remove it if it is at its end. */
  finish: (settle: boolean) => void;
}

/** The scope that tracks an element at the moment, so that it can travel between containers. */
const owners = new WeakMap<Element, LayoutScope>();
const ghosts = new WeakMap<Element, Ghost>();
/** Scopes of `autoLayout`, by container. */
const active = new WeakMap<Element, LayoutScope>();
/** Scopes of `animateLayout` that wait for their change. Others leave their elements alone. */
const waiting = new Set<LayoutScope>();

const near = (a: number, b: number) => Math.abs(a - b) < 0.5;
const isRendered = (element: Element) => element.checkVisibility({ visibilityProperty: true });
/** Pixels around the visible part that still count, for shadows and springs that swing over. */
const AROUND = 100;
const isResizing = (element: Element) =>
  isMoving(element, 'min-width') || isMoving(element, 'min-height');
/**
 * A motion as it is part of `getBoundingClientRect()`, to take it out of there. That is not always
 * where it is by the clock: in WebKit, styles only follow the clock in the next frame, which is late
 * if the page is busy.
 */
function shownMotion(element: Element, property: 'translate' | 'scale') {
  if (!isMoving(element, property)) return undefined;
  const value = getComputedStyle(element)[property];
  return value.split(' ').map((part) => parseFloat(part) || 0);
}
/** Where an element rests, in pixels: one that people drag is not in its place in the layout. */
function restOf(element: HTMLElement): Point {
  const parts = element.style.translate.split(' ');
  if (!parts.every((part) => part.endsWith('px'))) return [0, 0];
  return [parseFloat(parts[0]!), parseFloat(parts[1] ?? '0')];
}
/** By how much a transform or `zoom` scales an element. `offset` sizes are rounded. */
const scaleOf = (shown: number, own: number) => (Math.abs(shown - own) < 1 ? 1 : shown / own || 1);

/** The parent on screen, through slots and out of shadow roots. */
const parentOf = (node: Element): Element | null =>
  node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;

/** How far everything around the content of an element is scrolled, together. */
function scrolled(element: Element): Point {
  let x = 0;
  let y = 0;
  for (let at: Element | null = element; at; at = parentOf(at)) {
    x += at.scrollLeft;
    y += at.scrollTop;
  }
  return [x, y];
}

/** How much of the content of an element people can see at once, at most. */
function sight(element: Element): Point {
  let x = innerWidth;
  let y = innerHeight;
  for (let at: Element | null = element; at; at = parentOf(at)) {
    const { overflowX, overflowY } = getComputedStyle(at);
    if (overflowX !== 'visible') x = Math.min(x, at.clientWidth);
    if (overflowY !== 'visible') y = Math.min(y, at.clientHeight);
  }
  return [x, y];
}

/** Styles that are only needed for a while, with the number of reasons for each. */
const loans = new WeakMap<HTMLElement, Map<string, number>>();

/** Set a style until the returned function is called, if the page has not set it itself. */
function lend(element: HTMLElement, name: string, value: string, initial: string) {
  const uses = loans.get(element) ?? new Map<string, number>();
  loans.set(element, uses);
  if (!uses.has(name)) {
    if (getComputedStyle(element).getPropertyValue(name) !== initial) return () => {};
    element.style.setProperty(name, value);
  }
  uses.set(name, (uses.get(name) ?? 0) + 1);
  return () => {
    const left = uses.get(name)! - 1;
    if (left) uses.set(name, left);
    else {
      uses.delete(name);
      element.style.removeProperty(name);
    }
  };
}

/**
 * Browsers scroll with an element that the layout moves away, so that people do not lose it. Firefox
 * does this for one that is moved by an animation of `translate` too, if that makes the content
 * longer. Returns a function that turns it off, for as long as the given motions last.
 */
function holdScroll(element: Element) {
  const isStill = (at: HTMLElement) => !!loans.get(at)?.has('overflow-anchor');
  const before: [HTMLElement, number, number][] = [];
  for (let at: Element | null = element; at; at = parentOf(at)) {
    if (at instanceof HTMLElement && (at.scrollTop || at.scrollLeft || isStill(at)))
      before.push([at, at.scrollLeft, at.scrollTop]);
  }
  return (motions: MotionHandle[]) => {
    for (const [scroller, left, top] of before) {
      const moved = scroller.scrollLeft !== left || scroller.scrollTop !== top;
      if (!moved && !isStill(scroller)) continue;
      const release = lend(scroller, 'overflow-anchor', 'none', 'auto');
      if (moved) scroller.scrollTo({ left, top, behavior: 'instant' });
      void Promise.all(motions.map(({ finished }) => finished)).then(release);
    }
  };
}

/** What is above the others while something moves, and how to put it back. */
const raised = new WeakMap<HTMLElement, () => void>();

/**
 * Put an element above its siblings for as long as `mover` is on its way: the element itself, or
 * something in it. It stays below what is above `area`, such as a bar at the edge of the page. The
 * page has its own order in all other cases.
 */
function raise(element: HTMLElement, area: HTMLElement, mover = element) {
  const isMoved = () => isMoving(mover, 'translate') || isResizing(mover);
  if (raised.has(element) || !isMoved()) return;
  let parent = parentOf(element);
  while (parent && getComputedStyle(parent).display === 'contents') parent = parentOf(parent);
  const level = `${(parseInt(getComputedStyle(element).zIndex) || 0) + 1}`;
  // An animation, and not a style, so that a framework that writes styles does not end it.
  const lift = element.animate({ zIndex: [level, level] }, { duration: 1e6 });
  const releases = [lend(area, 'isolation', 'isolate', 'auto')];
  // In the normal flow, `z-index` does nothing on its own.
  if (!parent || !/flex|grid/.test(getComputedStyle(parent).display))
    releases.push(lend(element, 'position', 'relative', 'static'));
  const lower = () => {
    raised.delete(element);
    lift.cancel();
    for (const release of releases) release();
  };
  raised.set(element, lower);
  const watch = () => {
    if (raised.get(element) !== lower) return;
    if (isMoved() && mover.isConnected) requestAnimationFrame(watch);
    else lower();
  };
  requestAnimationFrame(watch);
}

/** The one element that has another place among the others, if those are still in their order. */
function moverOf(before: Iterable<HTMLElement>, after: HTMLElement[]) {
  const present = new Set(after);
  const old = [...before].filter((item) => present.has(item));
  const known = new Set(old);
  const now = after.filter((item) => known.has(item));
  let start = 0;
  let end = now.length - 1;
  while (start < end && old[start] === now[start]) start++;
  while (start < end && old[end] === now[end]) end--;
  // Of two neighbours that swap, nobody knows which one it was.
  if (end - start < 2) return undefined;
  const between = (from: HTMLElement[], a: number, to: HTMLElement[], b: number) =>
    from.slice(a, a + end - start).every((item, i) => item === to[b + i]);
  if (old[start] === now[end] && between(old, start + 1, now, start)) return old[start];
  if (old[end] === now[start] && between(old, start, now, start + 1)) return old[end];
  return undefined;
}

class LayoutScope {
  boxes = new Map<HTMLElement, Box>();
  width = 0;
  direction = '';
  /** Scroll position of the last frame. */
  scroll: Point = [0, 0];
  view = { left: 0, top: 0, right: 0, bottom: 0 };
  /** Removed in this change. */
  leaving: HTMLElement[] = [];
  /** Motion that an element takes over from the one it replaces. */
  handed = new Map<HTMLElement, ReturnType<typeof motionOf>>();
  /** Where elements rested before a change, which may let go of one that was dragged. */
  rests = new Map<HTMLElement, Point>();
  /** Children that went to another container, for that one to pick up. */
  departed = new Map<HTMLElement, Box>();
  /** While a change is under way, collects what the observer sees. */
  pending: MutationRecord[] | null = null;
  settle?: () => void;
  apply: (records: MutationRecord[]) => void = () => {
    for (const item of this.boxes.keys()) if (!item.isConnected) this.exit(item);
    this.play();
  };

  constructor(
    readonly container: HTMLElement,
    readonly items: () => HTMLElement[],
    readonly options: LayoutOptions,
    /** Whether an element belongs to it, now or after the change. */
    readonly owns: (element: Element) => boolean = (element) => element.parentElement === container,
  ) {}

  /** The place of an element in the content of the container, without its own motion. */
  place(element: HTMLElement): Box {
    const { container } = this;
    const outer = container.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    // Cancel out a transform of an ancestor, such as a dialog that is still opening.
    const sx = scaleOf(outer.width, container.offsetWidth);
    const sy = scaleOf(outer.height, container.offsetHeight);
    let x = (rect.left - outer.left) / sx + container.scrollLeft;
    let y = (rect.top - outer.top) / sy + container.scrollTop;
    let width = rect.width / sx;
    let height = rect.height / sy;
    const scale = shownMotion(element, 'scale');
    if (scale) {
      const [ox, oy = ox] = scale as [number, number?];
      if (ox && oy) {
        x += (width - width / ox) / 2;
        y += (height - height / oy!) / 2;
        width /= ox;
        height /= oy!;
      }
    }
    const offset = shownMotion(element, 'translate') ?? restOf(element);
    x -= offset[0] ?? 0;
    y -= offset[1] ?? 0;
    return { x, y, width, height };
  }

  /** Remember where everything is. */
  record() {
    this.width = this.container.clientWidth;
    this.direction = getComputedStyle(this.container).direction;
    this.look();
    const before = this.boxes;
    this.boxes = new Map();
    for (const item of this.items()) {
      if (ghosts.has(item) || !isRendered(item)) continue;
      const box = this.place(item);
      const known = isResizing(item) && before.get(item);
      if (known) {
        // It is on its way to this size.
        if (this.direction === 'rtl') box.x += box.width - known.width;
        box.width = known.width;
        box.height = known.height;
      }
      this.boxes.set(item, box);
      owners.set(item, this);
    }
  }

  /** Remember what is in view, in the coordinates of the content. */
  look() {
    const { container } = this;
    const { left, top, width, height } = container.getBoundingClientRect();
    const { scrollLeft, scrollTop, clientWidth, clientHeight } = container;
    const sx = scaleOf(width, container.offsetWidth);
    const sy = scaleOf(height, container.offsetHeight);
    const view = {
      left: scrollLeft - left / sx,
      top: scrollTop - top / sy,
      right: scrollLeft + (innerWidth - left) / sx,
      bottom: scrollTop + (innerHeight - top) / sy,
    };
    if (
      container.scrollHeight > clientHeight &&
      getComputedStyle(container).overflowY !== 'visible'
    ) {
      view.left = Math.max(view.left, scrollLeft);
      view.top = Math.max(view.top, scrollTop);
      view.right = Math.min(view.right, scrollLeft + clientWidth);
      view.bottom = Math.min(view.bottom, scrollTop + clientHeight);
    }
    this.view = view;
    this.scroll = scrolled(container);
  }

  /** Whether something shows on the way between two places. In long lists most of it does not. */
  passes(from: Box, to = from) {
    const { left, top, right, bottom } = this.view;
    const boxes = [from, to];
    return !(
      boxes.every(({ x, width }) => x + width < left - AROUND) ||
      boxes.every(({ x }) => x > right + AROUND) ||
      boxes.every(({ y, height }) => y + height < top - AROUND) ||
      boxes.every(({ y }) => y > bottom + AROUND)
    );
  }

  /** The layout has changed: show everything where it was, and let it glide to its new place. */
  play() {
    const { container, direction, options, rests } = this;
    this.rests = new Map();
    // The page has changed its direction since: nothing is where it was, and nobody has to see that.
    if (getComputedStyle(container).direction !== direction) {
      this.record();
      return;
    }
    const before = this.boxes;
    const items = this.items().filter((item) => !ghosts.has(item) && isRendered(item));
    const spring = resolveSpring(container, options.spring ?? 'default-spatial');

    const present = new Set<Element>(items);
    const taken = items.map((item) => isTaken(item, this));

    // What is on screen now, with velocities. Then stop it all, to see the new layout.
    const moving = items.map((item, i) => {
      const own = motionOf(item, !taken[i]);
      return this.handed.get(item) ?? own;
    });
    // In front of the others: what takes the place of something else, what comes from elsewhere,
    // and what moves alone.
    const heirs = [...this.handed.keys()];
    const guests: [item: HTMLElement, origin: HTMLElement][] = [];
    const isIn = (item: HTMLElement, set: Set<Element>) => {
      let at = item.parentElement;
      while (at && at !== container && !set.has(at)) at = at.parentElement;
      return !!at && at !== container;
    };
    const outermost = items.filter((item) => !isIn(item, present));
    const mover = heirs.length ? undefined : moverOf(before.keys(), outermost);
    this.handed.clear();
    const outer = container.getBoundingClientRect();
    const after = items.map((item) => this.place(item));
    // What sticks to an edge has no place in the content.
    const sticky = items.map((item) => getComputedStyle(item).position === 'sticky');

    // The content may be scrolled since the last frame: browsers keep what people look at in its
    // place if something above it changes, and a script may show the end of a list.
    const last = this.scroll;
    this.look();
    const jump = this.scroll.map((value, i) => value - last[i]!);
    const far: Point = jump.some(Boolean) ? sight(container) : [0, 0];
    const seen = (moved: number, i: 0 | 1) => {
      const jumped = moved + jump[i]!;
      // Nobody can follow a jump to a far place. But if one keeps the content still, it does.
      return Math.abs(jump[i]!) > far[i] && Math.abs(moved) < Math.abs(jumped) ? moved : jumped;
    };
    for (const { style } of this.leaving.splice(0)) {
      style.left = `${parseFloat(style.left) + seen(0, 0)}px`;
      style.top = `${parseFloat(style.top) + seen(0, 1)}px`;
    }

    const nested = new Map<Element, Point>();
    const inner: { item: HTMLElement; next: Box; move: (along: Point) => Point }[] = [];
    this.boxes = new Map();
    this.width = container.clientWidth;
    for (const [item, box] of before) {
      if (item.isConnected && !present.has(item) && owners.get(item) === this) {
        this.departed.set(item, box);
        setTimeout(() => this.departed.delete(item));
      }
    }

    const hold = holdScroll(container);
    const motions: MotionHandle[] = [];
    const fresh = new Set<Element>();
    items.forEach((item, i) => {
      const next = after[i]!;
      const { offset, width, height } = moving[i]!;
      let from = before.get(item);
      const owner = owners.get(item);
      if (!from && owner && owner !== this && owner.container !== item.parentElement) {
        // It comes from another container: start from where it was over there.
        const box = owner.boxes.get(item) ?? owner.departed.get(item);
        const other = owner.container.getBoundingClientRect();
        from = box && {
          ...box,
          x: box.x + other.left - outer.left - owner.container.scrollLeft + container.scrollLeft,
          y: box.y + other.top - outer.top - owner.container.scrollTop + container.scrollTop,
        };
        owner.boxes.delete(item);
        owner.departed.delete(item);
        if (from) guests.push([item, owner.container]);
      }
      this.boxes.set(item, next);
      owners.set(item, this);
      if (taken[i]) return;
      if (!from) {
        // What is in another new one appears together with it.
        if (this.passes(next) && !isIn(item, fresh)) this.enter(item);
        fresh.add(item);
        return;
      }
      if (sticky[i]) return;

      // Items can contain each other. The outer one already takes the inner one along.
      let carried: Point | undefined;
      let resized = false;
      for (let p = item.parentElement; p && p !== container; p = p.parentElement) {
        carried ??= nested.get(p);
        resized ||= isResizing(p);
      }
      // Sizes change at the end of the line, so the start is what moves.
      const dx = from.x - next.x + (direction === 'rtl' ? from.width - next.width : 0);
      const dy = from.y - next.y;
      const rest = restOf(item);
      const shown = offset?.values ?? rests.get(item) ?? rest;
      const x = seen(dx, 0) + (shown[0] ?? 0);
      const y = seen(dy, 1) + (shown[1] ?? 0);
      // What people hold stays in their hand, whatever happens to its place.
      const held = shown === rest && rest.some(Boolean);
      const total: Point = held ? (carried ?? [0, 0]) : [x - rest[0], y - rest[1]];
      if (!this.passes({ ...from, x: next.x + total[0], y: next.y + total[1] }, next)) return;
      nested.set(item, total);
      const move = (along: Point): Point => {
        const start: Point = [x - along[0], y - along[1]];
        if (offset || !near(start[0], rest[0]) || !near(start[1], rest[1])) {
          const { velocities } = offset ?? {};
          const to = `${rest[0]}px ${rest[1]}px`;
          motions.push(
            startMotion(item, [{ property: 'translate', from: start, velocities, to }], { spring }),
          );
        }
        return [start[0] - rest[0], start[1] - rest[1]];
      };
      if (resized && !held) inner.push({ item, next, move });
      else if (!held) move(carried ?? [0, 0]);

      if (options.resize === false) return;
      const w = width?.values[0] ?? from.width;
      const h = height?.values[0] ?? from.height;
      // A width that swings below its target would break lines for a moment. The height follows it
      // in what keeps its proportions: a circle would be an oval on its way.
      const calm = { ...spring, damping: Math.max(1, spring.damping) };
      const narrower = w > next.width;
      const largest = Math.max(w, h, next.width, next.height);
      const similar = Math.abs(w * next.height - h * next.width) <= 1.5 * largest;
      const [across, down] = [narrower ? calm : spring, narrower && similar ? calm : spring];
      resize(item, 'width', w, next.width, width?.velocities[0], across);
      resize(item, 'height', h, next.height, height?.velocities[0], down);
    });

    // In something that has its old size again, content can be in another place than at the end,
    // such as in the middle of it.
    const starts = inner.map(({ item }) => this.place(item));
    const moved = new Map<Element, Point>();
    inner.forEach(({ item, next, move }, i) => {
      const { x, y, width } = starts[i]!;
      const along: Point = [
        x - next.x + (direction === 'rtl' ? width - next.width : 0),
        y - next.y,
      ];
      for (let p = item.parentElement; p && p !== container; p = p.parentElement) {
        const [mx, my] = moved.get(p) ?? [0, 0];
        along[0] += mx;
        along[1] += my;
      }
      moved.set(item, move(along));
    });

    if (motions.length) hold(motions);
    for (const item of [mover, ...heirs]) if (item) raise(item, container);
    for (const [item, origin] of guests) {
      let around: HTMLElement = container;
      while (!around.contains(origin) && around.parentElement) around = around.parentElement;
      raise(item, container);
      // Its new container has levels of its own, and can be behind the old one.
      if (around !== container) raise(container, around, item);
    }
    this.settle?.();
    this.report(items, after);

    // While a scope around this one animates the size of the container, it cannot see that the
    // content has changed.
    for (let at: HTMLElement | null = container; at; at = at.parentElement) {
      const around = at.parentElement && active.get(at.parentElement);
      if (!around) continue;
      if (isResizing(at)) around.play();
      break;
    }
  }

  /** `autoLayout` leaves elements to a single change, and has to know where they are after it. */
  report(items: HTMLElement[], boxes: Box[]) {
    const others = new Set<LayoutScope>();
    items.forEach((item, i) => {
      const other = item.parentElement && active.get(item.parentElement);
      if (!other || other === this || other.pending) return;
      other.boxes.set(item, boxes[i]!);
      others.add(other);
    });
    for (const other of others) other.record();
  }

  /** Direction in which the children follow each other. */
  get axis(): 'x' | 'y' {
    const style = getComputedStyle(this.container);
    const row = style.display.includes('flex') && !style.flexDirection.startsWith('column');
    return row ? 'x' : 'y';
  }

  enter(item: HTMLElement) {
    const { enter = 'expand', spring } = this.options;
    if (enter === 'none') return;
    animate(
      item,
      { opacity: [0, getComputedStyle(item).opacity] },
      { spring: 'default-effects', essential: true },
    );
    if (enter === 'scale') animate(item, { scale: [0.8, 1] }, { spring });
    if (enter === 'expand') {
      const radius = getComputedStyle(item).borderTopLeftRadius;
      const round = radius.includes('%') || radius.includes(' ') ? '0px' : radius;
      // The clip ends outside of the element, so that a shadow is not cut off.
      const [start, end] =
        this.axis === 'x'
          ? [`inset(-24px 50% -24px 50% round ${round})`, `inset(-24px 0% -24px 0% round ${round})`]
          : [
              `inset(50% -24px 50% -24px round ${round})`,
              `inset(0% -24px 0% -24px round ${round})`,
            ];
      animate(item, { clipPath: [start, end] }, { spring });
    }
  }

  /** Keep a removed element on screen, out of the layout, until it has faded. */
  exit(item: HTMLElement) {
    const box = this.boxes.get(item);
    this.boxes.delete(item);
    owners.delete(item);
    const { exit = 'fade', spring } = this.options;
    if (!box || exit === 'none' || isTaken(item, this) || !this.passes(box)) return;
    const { container } = this;
    const offset = takeMotion(item, 'translate')?.values ?? [0, 0];
    raised.get(item)?.();
    const style = item.getAttribute('style');
    const inert = item.inert;
    container.append(item);
    const thaw = getComputedStyle(item).display === 'table-row' ? freezeRow(item) : undefined;
    Object.assign(item.style, {
      position: 'absolute',
      inset: 'auto',
      left: `${box.x - container.clientLeft}px`,
      top: `${box.y - container.clientTop}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      margin: '0',
      boxSizing: 'border-box',
      translate: `${offset[0]}px ${offset[1]}px`,
      pointerEvents: 'none',
      zIndex: '-1',
    });
    this.leaving.push(item);
    item.inert = true;
    item.toggleAttribute('data-leaving', true);
    const opacity = getComputedStyle(item).opacity;
    item.style.opacity = '0';
    const fade = animate(
      item,
      { opacity: [opacity, 0] },
      { spring: 'default-effects', essential: true },
    );
    if (exit === 'scale') {
      item.style.scale = '0.8';
      animate(item, { scale: [1, 0.8] }, { spring });
    }
    if (exit === 'expand') {
      const end = this.axis === 'x' ? 'inset(0% 50% 0% 50%)' : 'inset(50% 0% 50% 0%)';
      item.style.clipPath = end;
      animate(item, { clipPath: [WHOLE, end] }, { spring: 'default-effects' });
    }
    const finish = (settle: boolean) => {
      ghosts.delete(item);
      stopMotion(item, 'opacity', 'scale', 'clip-path');
      thaw?.();
      if (style === null) item.removeAttribute('style');
      else item.setAttribute('style', style);
      item.inert = inert;
      item.removeAttribute('data-leaving');
      if (settle) item.remove();
    };
    ghosts.set(item, { scope: this, finish });
    fade.finished.then((ended) => {
      if (ended && ghosts.get(item)?.finish === finish) finish(true);
    });
  }

  /** An element that was leaving is back. It turns around from how it looks. */
  revive(item: HTMLElement) {
    const ghost = ghosts.get(item);
    if (!ghost) return;
    const { opacity, scale, clipPath, translate, left, top, width, height } =
      getComputedStyle(item);
    const { clientLeft, clientTop } = this.container;
    ghost.finish(false);
    if (ghost.scope !== this) return;
    const [dx = 0, dy = 0] = translate.split(' ').map((part) => parseFloat(part) || 0);
    this.boxes.set(item, {
      x: parseFloat(left) + clientLeft + dx,
      y: parseFloat(top) + clientTop + dy,
      width: parseFloat(width),
      height: parseFloat(height),
    });
    owners.set(item, this);
    animate(
      item,
      { opacity: [opacity, getComputedStyle(item).opacity] },
      { spring: 'default-effects', essential: true },
    );
    if (scale !== 'none') animate(item, { scale: [scale, 1] });
    if (clipPath !== 'none') animate(item, { clipPath: [clipPath, WHOLE] });
  }
}

const WHOLE = 'inset(0% 0% 0% 0%)';

/** Elements that another scope moves at the moment. */
const isTaken = (item: HTMLElement, by: LayoutScope) =>
  [...waiting].some((scope) => scope !== by && (scope.boxes.has(item) || scope.owns(item)));

/** A row outside of its table loses the widths of its columns. Give it a table of its own. */
function freezeRow(row: HTMLElement) {
  const cells = [...row.children].filter((cell) => cell instanceof HTMLElement);
  const widths = cells.map((cell) => cell.getBoundingClientRect().width);
  const styles = cells.map((cell) => cell.getAttribute('style'));
  row.style.display = 'table';
  row.style.tableLayout = 'fixed';
  cells.forEach((cell, i) => {
    cell.style.boxSizing = 'border-box';
    cell.style.width = `${widths[i]}px`;
  });
  return () =>
    cells.forEach((cell, i) => {
      if (styles[i] === null) cell.removeAttribute('style');
      else cell.setAttribute('style', styles[i]!);
    });
}

/** Sizes are being observed. */
let observing = false;

const EDGE = { width: 'margin-inline-end', height: 'margin-block-end' } as const;
const LIMITS = {
  width: ['min-width', 'max-width'],
  height: ['min-height', 'max-height'],
} as const;

/** What holds the content of an element back while its size changes. */
const clips = new WeakMap<Element, Animation>();

/** Position and size on their way, with velocities. `stop` shows the layout without them. */
function motionOf(item: HTMLElement, stop = false) {
  const read = stop ? takeMotion : currentMotion;
  if (stop)
    for (const side of ['width', 'height'] as const) {
      takeMotion(item, LIMITS[side][1]);
      takeMotion(item, EDGE[side]);
    }
  return {
    offset: read(item, 'translate'),
    width: read(item, 'min-width'),
    height: read(item, 'min-height'),
  };
}

/**
 * Animate the real size, so that text and corners stay undistorted. The margin makes up for the
 * difference, so that everything around is in its final place all the time.
 */
function resize(
  item: HTMLElement,
  side: 'width' | 'height',
  from: number,
  to: number,
  velocity: number | undefined,
  spring: Spring,
) {
  if (near(from, to) && !velocity) return;
  const style = getComputedStyle(item);
  const margin = parseFloat(style.getPropertyValue(EDGE[side])) || 0;
  // `box-sizing: content-box` counts without padding and border.
  let inset = 0;
  if (style.boxSizing !== 'border-box') {
    const [a, b] = side === 'width' ? ['left', 'right'] : ['top', 'bottom'];
    for (const edge of [a, b]) {
      inset += parseFloat(style.getPropertyValue(`padding-${edge}`)) || 0;
      inset += parseFloat(style.getPropertyValue(`border-${edge}-width`)) || 0;
    }
  }
  const velocities = [velocity ?? 0];
  const size = (property: string): MotionLeg => ({
    property,
    from: [from - inset],
    velocities,
    to: `${to - inset}px`,
  });
  const motion = startMotion(
    item,
    [
      ...LIMITS[side].map(size),
      {
        property: EDGE[side],
        from: [margin + to - from],
        velocities: [-(velocity ?? 0)],
        to: `${margin}px`,
      },
    ],
    { spring },
  );
  // The content has its final size already. It shows through a window that opens or closes.
  if (!clips.has(item)) {
    if (prefersReducedMotion() || style.overflow !== 'visible') return;
    clips.set(item, item.animate({ overflow: ['clip', 'clip'] }, { duration: 1e6 }));
  }
  motion.finished.then(() => {
    if (isResizing(item)) return;
    clips.get(item)?.cancel();
    clips.delete(item);
  });
}

const elementsIn = (container: Element) =>
  [...container.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && !['SCRIPT', 'STYLE', 'TEMPLATE'].includes(child.tagName),
  );

/**
 * Animate the children of a container whenever their layout changes. Returns the function that
 * stops it, which is what React refs, Svelte attachments and similar hooks expect:
 *
 * ```ts
 * const stop = autoLayout(list);           // anywhere
 * <ul ref={autoLayout}>                    // React 19
 * <ul {@attach autoLayout}>                // Svelte 5
 * ```
 *
 * The container should be a flex or grid container with `gap`, or have children without margins:
 * collapsing margins cannot be animated.
 */
export function autoLayout(container: HTMLElement | null, options: LayoutOptions = {}): () => void {
  if (!container) return () => {}; // The type of refs in React allows for it.
  const scope = new LayoutScope(container, () => elementsIn(container), options);
  active.set(container, scope);
  // Leaving elements are positioned in the container, behind the others.
  const releases = [
    lend(container, 'position', 'relative', 'static'),
    lend(container, 'isolation', 'isolate', 'auto'),
  ];

  let roots = new Set<Node>();
  const onScroll = () => scope.look();
  const listen = (on: boolean) => {
    for (const root of roots) root.removeEventListener('scroll', onScroll, true);
    roots = new Set();
    if (!on) return;
    // Events of a scroller in a shadow root do not leave it.
    for (let at: Element | null = container; at; at = parentOf(at)) roots.add(at.getRootNode());
    for (const root of roots) {
      root.addEventListener('scroll', onScroll, { capture: true, passive: true });
    }
  };

  // An element that starts its way to a new size has its old one again. If that happens while sizes
  // are observed, browsers report a loop as an error of the page. So look away until the next frame.
  // The container can differ by a fraction of a pixel.
  scope.settle = () => {
    if (!observing) return;
    const resized = [...scope.boxes.keys()].filter(isResizing);
    if (resized.length) resized.push(container);
    for (const item of resized) sizes.unobserve(item);
    requestAnimationFrame(() => {
      if (active.get(container) !== scope) return;
      for (const item of resized) {
        if (item === container || item.parentElement === container) sizes.observe(item);
      }
    });
  };

  const observe = (entries: ResizeObserverEntry[]) => {
    // The first layout, which a custom element has only after it has rendered its slot.
    const first = !scope.boxes.size;
    if (first) listen(true);
    // The user resizes the window: follow directly.
    if (first || scope.width !== container.clientWidth) {
      scope.record();
      return;
    }
    const changed = entries.some(({ target }) => {
      if (target === container || ghosts.has(target)) return false;
      const box = scope.boxes.get(target as HTMLElement);
      if (!box) return isRendered(target); // It was hidden.
      if (isResizing(target)) return false;
      const { offsetWidth, offsetHeight } = target as HTMLElement;
      return Math.abs(offsetWidth - box.width) > 1 || Math.abs(offsetHeight - box.height) > 1;
    });
    if (changed) scope.play();
    // Something else in the layout has changed, such as the gap.
    else if (entries.some(({ target }) => target === container)) scope.record();
  };
  const sizes = new ResizeObserver((entries) => {
    observing = true;
    observe(entries);
    observing = false;
  });

  scope.apply = (records) => {
    const removed = new Set<HTMLElement>();
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        // A framework brings back an element that was leaving.
        if (node.parentElement === container) scope.revive(node);
        removed.delete(node);
        sizes.observe(node);
      }
      for (const node of record.removedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.parentElement !== container) sizes.unobserve(node);
        if (!node.isConnected) removed.add(node);
      }
    }
    // Let a scroller end where it will: what is leaving would keep it open for that long.
    if (removed.size) scrolled(container);
    for (const node of removed) scope.exit(node);
    scope.play();
    children.takeRecords(); // Our own changes.
  };
  const children = new MutationObserver((records) => {
    if (scope.pending) scope.pending.push(...records);
    else scope.apply(records);
  });

  scope.record();
  listen(true);
  children.observe(container, { childList: true, attributes: true, attributeFilter: ['class'] });
  sizes.observe(container);
  for (const child of elementsIn(container)) sizes.observe(child);

  return () => {
    children.disconnect();
    sizes.disconnect();
    listen(false);
    if (active.get(container) === scope) active.delete(container);
    for (const child of elementsIn(container)) ghosts.get(child)?.finish(true);
    for (const release of releases) release();
  };
}

export interface AnimateLayoutOptions extends LayoutOptions {
  /** What moves: a selector inside of the container. Default: its children. */
  items?: string;
}

/** How an element was before a change, for the one that takes its place. */
interface Shared {
  element: HTMLElement;
  look: Look;
  motion: ReturnType<typeof motionOf>;
}

/**
 * Change the layout, and let everything glide to its new place.
 *
 * ```ts
 * animateLayout(gallery, () => gallery.classList.toggle('grid'));
 * animateLayout(page, () => flushSync(() => setOpen(true)), { items: '[data-layout-id]' });
 * ```
 *
 * Two elements with the same `data-layout-id`, one before and one after the change, count as one:
 * the new one starts with the place, size, shape and colour of the old one. It is above its siblings
 * on its way, and below everything that is above the container.
 *
 * The change may be asynchronous, for frameworks that render later (`await tick()`).
 */
export async function animateLayout(
  container: HTMLElement,
  change: () => unknown,
  { items, ...options }: AnimateLayoutOptions = {},
): Promise<void> {
  const list = () =>
    items ? [...container.querySelectorAll<HTMLElement>(items)] : elementsIn(container);
  const tracked = items ? undefined : active.get(container);
  const owns = items
    ? (element: Element) => container.contains(element) && element.matches(items)
    : undefined;
  const scope =
    tracked ?? new LayoutScope(container, list, { enter: 'fade', exit: 'none', ...options }, owns);
  if (tracked) tracked.pending ??= [];
  else {
    scope.record();
    waiting.add(scope);
  }
  const shared = new Map<string, Shared>();
  for (const element of scope.boxes.keys()) {
    scope.rests.set(element, restOf(element));
    const id = element.dataset.layoutId;
    if (id) shared.set(id, { element, look: lookOf(element), motion: motionOf(element) });
  }

  try {
    await change();
  } catch (error) {
    scope.pending = null;
    throw error;
  } finally {
    waiting.delete(scope);
  }

  for (const element of list()) {
    const old = shared.get(element.dataset.layoutId ?? '');
    if (!old || old.element === element || scope.boxes.has(element)) continue;
    const box = scope.boxes.get(old.element);
    if (!box) continue;
    scope.boxes.set(element, box);
    scope.boxes.delete(old.element);
    scope.handed.set(element, old.motion);
    owners.delete(old.element);
    // The children that are shared as well go on, the others fade in.
    const fresh = [...element.children].filter(
      (child) => !(child instanceof HTMLElement && shared.has(child.dataset.layoutId ?? '')),
    );
    morphLook(element, old.look, fresh, options.spring);
  }
  const records = scope.pending ?? [];
  scope.pending = null;
  scope.apply(records);
}

// Container transform -----------------------------------------------------------------------------

interface Look {
  radius: number;
  color: string;
}

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** The visible container of an element. Our own elements draw it on a part in their shadow. */
export const surfaceOf = (element: Element): HTMLElement =>
  (element.shadowRoot?.querySelector<HTMLElement>('.surface') ?? element) as HTMLElement;

/** Corner radius and colour of an element, as it appears. */
export function lookOf(element: HTMLElement): Look {
  const surface = surfaceOf(element);
  const style = getComputedStyle(surface);
  const radius = parseFloat(style.borderTopLeftRadius) || 0;
  const { offsetWidth, offsetHeight } = surface;
  return {
    radius: Math.min(
      style.borderTopLeftRadius.includes('%') ? (radius / 100) * offsetHeight : radius,
      offsetWidth / 2,
      offsetHeight / 2,
    ),
    color: style.backgroundColor,
  };
}

function morphLook(
  element: HTMLElement,
  from: Look,
  fresh: Element[],
  spring?: MotionOptions['spring'],
) {
  const surface = surfaceOf(element);
  const to = lookOf(element);
  if (!near(from.radius, to.radius)) {
    animate(surface, { borderRadius: [`${from.radius}px`, `${to.radius}px`] }, { spring });
  }
  if (from.color !== to.color && from.color !== TRANSPARENT && to.color !== TRANSPARENT) {
    animate(surface, { backgroundColor: [from.color, to.color] }, { spring: 'slow-effects' });
  }
  for (const child of fresh) {
    animate(
      child,
      { opacity: [0, getComputedStyle(child).opacity] },
      { spring: 'default-effects', essential: true },
    );
  }
}

/** How an element looks when it takes the place of another: moved, and cut to its size. */
function disguise(element: HTMLElement, origin: HTMLElement | DOMRect) {
  const look = origin instanceof HTMLElement ? lookOf(origin) : { radius: 0, color: TRANSPARENT };
  const target = origin instanceof HTMLElement ? surfaceOf(origin).getBoundingClientRect() : origin;
  const moved = shownMotion(element, 'translate') ?? [0, 0];
  const rect = element.getBoundingClientRect();
  const left = rect.left - (moved[0] ?? 0);
  const top = rect.top - (moved[1] ?? 0);
  const width = Math.min(target.width, rect.width);
  const height = Math.min(target.height, rect.height);
  // Cut a window of the size of the origin, as close to it as the element allows, then move it.
  const x = Math.min(Math.max(target.left - left, 0), rect.width - width);
  const y = Math.min(Math.max(target.top - top, 0), rect.height - height);
  const inset = [y, rect.width - x - width, rect.height - y - height, x];
  return {
    look,
    clip: `inset(${inset.map((n) => `${n.toFixed(2)}px`).join(' ')} round ${look.radius}px)`,
    move: `${target.left + (target.width - width) / 2 - left - x}px ${target.top + (target.height - height) / 2 - top - y}px`,
  };
}

const wholeOf = (element: HTMLElement) =>
  `inset(0px 0px 0px 0px round ${lookOf(element).radius}px)`;

/**
 * Container transform: an element that has just appeared grows out of another one, such as a dialog
 * out of a card. Its content fades in while the container opens.
 *
 * With reduced motion it only fades.
 */
export function expandFrom(
  element: HTMLElement,
  origin: HTMLElement | DOMRect,
  { spring = 'default-spatial' }: MotionOptions = {},
): MotionHandle {
  const running = isMoving(element, 'clip-path');
  const { look, clip, move } = disguise(element, origin);
  animate(
    element,
    { opacity: [running ? null : 0, 1] },
    { spring: 'fast-effects', essential: true },
  );
  if (look.color !== TRANSPARENT && !running) {
    const surface = surfaceOf(element);
    const to = getComputedStyle(surface).backgroundColor;
    animate(surface, { backgroundColor: [look.color, to] }, { spring: 'slow-effects' });
  }
  return animate(
    element,
    {
      clipPath: [running ? null : clip, wholeOf(element)],
      translate: [running ? null : move, '0px 0px'],
    },
    { spring },
  );
}

/**
 * The way back: the element shrinks into another one. Hide it when `finished` resolves to `true`.
 * If `expandFrom` interrupts it, it turns around with its speed.
 */
export function collapseInto(
  element: HTMLElement,
  origin: HTMLElement | DOMRect,
  { spring = 'default-spatial' }: MotionOptions = {},
): MotionHandle {
  const { clip, move } = disguise(element, origin);
  const start = isMoving(element, 'clip-path') ? null : wholeOf(element);
  const shape = animate(element, { clipPath: [start, clip], translate: [null, move] }, { spring });
  const fade = animate(
    element,
    { opacity: [null, 0] },
    { spring: 'default-effects', essential: true },
  );
  return {
    // The rest of the spring happens out of sight.
    finished: fade.finished,
    cancel() {
      shape.cancel();
      fade.cancel();
    },
  };
}
