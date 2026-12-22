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
  startMotion,
  takeMotion,
  type MotionHandle,
  type MotionLeg,
  type MotionOptions,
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

/** The scope that tracks an element at the moment, so that it can travel between containers. */
const owners = new WeakMap<Element, LayoutScope>();
/** Removed elements that are still visible, with the function that finishes their exit. */
const ghosts = new WeakMap<Element, (settle: boolean) => void>();

const near = (a: number, b: number) => Math.abs(a - b) < 0.5;
const isRendered = (element: Element) => element.getClientRects().length > 0;

class LayoutScope {
  boxes = new Map<HTMLElement, Box>();
  width = 0;
  /** Children that went to another container, for that one to pick up. */
  departed = new Map<HTMLElement, Box>();
  /** While a change is under way, collects what the observer sees. */
  pending: MutationRecord[] | null = null;
  apply: (records: MutationRecord[]) => void = () => {
    for (const item of this.boxes.keys()) if (!item.isConnected) this.exit(item);
    this.play();
  };

  constructor(
    readonly container: HTMLElement,
    readonly items: () => HTMLElement[],
    readonly options: LayoutOptions,
  ) {}

  /** The place of an element in the content of the container, without its own motion. */
  place(element: HTMLElement): Box {
    const { container } = this;
    const outer = container.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    // Cancel out a transform of an ancestor, such as a dialog that is still opening.
    const sx = outer.width / container.offsetWidth || 1;
    const sy = outer.height / container.offsetHeight || 1;
    let x = (rect.left - outer.left) / sx + container.scrollLeft;
    let y = (rect.top - outer.top) / sy + container.scrollTop;
    let width = rect.width / sx;
    let height = rect.height / sy;
    const scale = currentMotion(element, 'scale')?.values;
    if (scale) {
      const [ox, oy = ox] = scale as [number, number?];
      if (ox && oy) {
        x += (width - width / ox) / 2;
        y += (height - height / oy!) / 2;
        width /= ox;
        height /= oy!;
      }
    }
    const offset = currentMotion(element, 'translate')?.values;
    if (offset) {
      x -= offset[0] ?? 0;
      y -= offset[1] ?? 0;
    }
    return { x, y, width, height };
  }

  /** Remember where everything is. */
  record() {
    this.width = this.container.clientWidth;
    this.boxes.clear();
    for (const item of this.items()) {
      if (ghosts.has(item) || !isRendered(item)) continue;
      this.boxes.set(item, this.place(item));
      owners.set(item, this);
    }
  }

  /** The layout has changed: show everything where it was, and let it glide to its new place. */
  play() {
    const { options } = this;
    const before = this.boxes;
    const items = this.items().filter((item) => !ghosts.has(item) && isRendered(item));

    // What is on screen now, with velocities. Then stop it all, to see the new layout.
    const moving = items.map((item) => ({
      offset: takeMotion(item, 'translate'),
      width: takeSize(item, 'width'),
      height: takeSize(item, 'height'),
    }));
    const outer = this.container.getBoundingClientRect();
    const after = items.map((item) => this.place(item));
    const nested = new Map<Element, Point>();
    this.boxes = new Map();
    this.width = this.container.clientWidth;
    const present = new Set(items);
    for (const [item, box] of before) {
      if (item.isConnected && !present.has(item) && owners.get(item) === this) {
        this.departed.set(item, box);
        setTimeout(() => this.departed.delete(item));
      }
    }

    items.forEach((item, i) => {
      const next = after[i]!;
      const { offset, width, height } = moving[i]!;
      let last = before.get(item);
      const owner = owners.get(item);
      if (!last && owner && owner !== this) {
        // It comes from another container: start from where it was over there.
        const from = owner.boxes.get(item) ?? owner.departed.get(item);
        const other = owner.container.getBoundingClientRect();
        last = from && {
          ...from,
          x:
            from.x +
            other.left -
            outer.left -
            owner.container.scrollLeft +
            this.container.scrollLeft,
          y: from.y + other.top - outer.top - owner.container.scrollTop + this.container.scrollTop,
        };
        owner.boxes.delete(item);
        owner.departed.delete(item);
      }
      this.boxes.set(item, next);
      owners.set(item, this);
      if (!last) {
        this.enter(item);
        return;
      }

      // Items can contain each other. The outer one already takes the inner one along.
      let carried: Point = [0, 0];
      for (let p = item.parentElement; p && p !== this.container; p = p.parentElement) {
        const own = nested.get(p);
        if (own) {
          carried = own;
          break;
        }
      }
      const dx = last.x - next.x;
      const dy = last.y - next.y;
      const x = dx - carried[0] + (offset?.values[0] ?? 0);
      const y = dy - carried[1] + (offset?.values[1] ?? 0);
      nested.set(item, [x + carried[0], y + carried[1]]);
      if (offset || !near(x, 0) || !near(y, 0)) {
        startMotion(
          item,
          [{ property: 'translate', from: [x, y], velocities: offset?.velocities, to: '0px 0px' }],
          { spring: options.spring },
        );
      }
      if (options.resize === false) return;
      resize(
        item,
        'width',
        width?.values[0] ?? last.width,
        next.width,
        width?.velocities[0],
        options,
      );
      resize(
        item,
        'height',
        height?.values[0] ?? last.height,
        next.height,
        height?.velocities[0],
        options,
      );
    });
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
    if (!box || exit === 'none') return;
    const { container } = this;
    const offset = takeMotion(item, 'translate')?.values ?? [0, 0];
    const style = item.getAttribute('style');
    const inert = item.inert;
    container.append(item);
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
      animate(item, { clipPath: ['inset(0% 0% 0% 0%)', end] }, { spring: 'default-effects' });
    }
    const finish = (settle: boolean) => {
      ghosts.delete(item);
      fade.cancel();
      if (style === null) item.removeAttribute('style');
      else item.setAttribute('style', style);
      item.inert = inert;
      item.removeAttribute('data-leaving');
      if (settle) item.remove();
    };
    ghosts.set(item, finish);
    fade.finished.then((ended) => {
      if (ended && ghosts.get(item) === finish) finish(true);
    });
  }
}

const EDGE = { width: 'margin-inline-end', height: 'margin-block-end' } as const;
const LIMITS = {
  width: ['min-width', 'max-width'],
  height: ['min-height', 'max-height'],
} as const;

function takeSize(item: HTMLElement, side: 'width' | 'height') {
  takeMotion(item, LIMITS[side][1]);
  takeMotion(item, EDGE[side]);
  return takeMotion(item, LIMITS[side][0]);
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
  { spring }: LayoutOptions,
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
  if (prefersReducedMotion() || style.overflow !== 'visible') return;
  const clip = item.animate({ overflow: ['clip', 'clip'] }, { duration: 1e6 });
  motion.finished.then((ended) => {
    if (ended || !isMoving(item, LIMITS[side][0])) clip.cancel();
  });
}

const elementsIn = (container: Element) =>
  [...container.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && !['SCRIPT', 'STYLE', 'TEMPLATE'].includes(child.tagName),
  );

const active = new WeakMap<Element, LayoutScope>();

/**
 * Animate the children of a container whenever their layout changes. Returns the function that
 * stops it, which is what React refs, Svelte attachments and similar hooks expect:
 *
 * ```ts
 * const stop = autoLayout(list);           // anywhere
 * <ul ref={(el) => autoLayout(el)}>        // React 19
 * <ul {@attach autoLayout}>                // Svelte 5
 * ```
 *
 * The container should be a flex or grid container with `gap`, or have children without margins:
 * collapsing margins cannot be animated.
 */
export function autoLayout(container: HTMLElement, options: LayoutOptions = {}): () => void {
  const scope = new LayoutScope(container, () => elementsIn(container), options);
  active.set(container, scope);
  const style = getComputedStyle(container);
  const styled: string[] = [];
  // Leaving elements are positioned in the container, behind the others.
  if (style.position === 'static') {
    container.style.position = 'relative';
    styled.push('position');
  }
  if (style.isolation === 'auto') {
    container.style.isolation = 'isolate';
    styled.push('isolation');
  }

  const sizes = new ResizeObserver((entries) => {
    // The user resizes the window: follow directly.
    if (scope.width !== container.clientWidth) {
      scope.record();
      return;
    }
    const changed = entries.some(({ target }) => {
      const box = scope.boxes.get(target as HTMLElement);
      if (!box || isMoving(target, 'min-width') || isMoving(target, 'min-height')) return false;
      const { offsetWidth, offsetHeight } = target as HTMLElement;
      return Math.abs(offsetWidth - box.width) > 1 || Math.abs(offsetHeight - box.height) > 1;
    });
    if (changed) scope.play();
  });

  scope.apply = (records) => {
    const removed = new Set<HTMLElement>();
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        // A framework brings back an element that was leaving.
        if (node.parentElement === container) ghosts.get(node)?.(false);
        removed.delete(node);
        sizes.observe(node);
      }
      for (const node of record.removedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.parentElement !== container) sizes.unobserve(node);
        if (!node.isConnected) removed.add(node);
      }
    }
    for (const node of removed) scope.exit(node);
    scope.play();
    children.takeRecords(); // Our own changes.
  };
  const children = new MutationObserver((records) => {
    if (scope.pending) scope.pending.push(...records);
    else scope.apply(records);
  });

  scope.record();
  children.observe(container, { childList: true });
  sizes.observe(container);
  for (const child of elementsIn(container)) sizes.observe(child);

  return () => {
    children.disconnect();
    sizes.disconnect();
    if (active.get(container) === scope) active.delete(container);
    for (const child of elementsIn(container)) ghosts.get(child)?.(true);
    for (const name of styled) container.style.removeProperty(name);
  };
}

export interface AnimateLayoutOptions extends LayoutOptions {
  /** What moves: a selector inside of the container. Default: its children. */
  items?: string;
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
 * the new one starts with the place, size, shape and colour of the old one.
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
  const scope =
    tracked ?? new LayoutScope(container, list, { enter: 'fade', exit: 'none', ...options });
  if (tracked) tracked.pending ??= [];
  else scope.record();
  const shared = new Map<string, { element: HTMLElement; look: Look }>();
  for (const element of scope.boxes.keys()) {
    const id = element.dataset.layoutId;
    if (id) shared.set(id, { element, look: lookOf(element) });
  }

  try {
    await change();
  } catch (error) {
    scope.pending = null;
    throw error;
  }

  for (const element of list()) {
    const old = shared.get(element.dataset.layoutId ?? '');
    if (!old || old.element === element || scope.boxes.has(element)) continue;
    const box = scope.boxes.get(old.element);
    if (!box) continue;
    scope.boxes.set(element, box);
    scope.boxes.delete(old.element);
    owners.delete(old.element);
    morphLook(element, old.look, options.spring);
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
const surfaceOf = (element: Element): HTMLElement =>
  (element.shadowRoot?.querySelector<HTMLElement>('.surface') ?? element) as HTMLElement;

function lookOf(element: HTMLElement): Look {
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

function morphLook(element: HTMLElement, from: Look, spring?: MotionOptions['spring']) {
  const surface = surfaceOf(element);
  const to = lookOf(element);
  if (!near(from.radius, to.radius)) {
    animate(surface, { borderRadius: [`${from.radius}px`, `${to.radius}px`] }, { spring });
  }
  if (from.color !== to.color && from.color !== TRANSPARENT && to.color !== TRANSPARENT) {
    animate(surface, { backgroundColor: [from.color, to.color] }, { spring: 'slow-effects' });
  }
  for (const child of element.children) {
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
  const moved = currentMotion(element, 'translate')?.values ?? [0, 0];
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
