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
  StyleChange,
  takeMotion,
  visualStyles,
  type MotionHandle,
  type MotionLeg,
  type MotionOptions,
  type Spring,
} from './motion.js';
import { solveSpring } from './spring.js';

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

/** Where an element is in the content of its container, once nothing moves any more. */
interface Place extends Box {
  /** How far a `translate` of the page moves it from there. */
  shift: Point;
  /** A transform scales or turns it. The box is the one without that, around the same centre. */
  turned: boolean;
  /** It sticks to an edge, so its place depends on how far people have scrolled. */
  sticky: boolean;
  /** Middle of its first child, if it shares free height among its rows. */
  row: number | undefined;
  /** `content-visibility` leaves out its content, so its size is only a guess. */
  skipped: boolean;
}

/** A removed element that is still visible. */
interface Ghost {
  scope: LayoutScope;
  /** The window that closes over it, when it is open. */
  whole?: string;
  /** Give it back its style, and remove it if it is at its end. */
  finish: (settle: boolean) => void;
}

/** The scope that tracks an element at the moment, so that it can travel between containers. */
const owners = new WeakMap<Element, LayoutScope>();
const ghosts = new WeakMap<Node, Ghost>();
/** Elements that nobody has seen yet. */
const unseen = new WeakSet<Element>();
/** Scopes of `autoLayout`, by container. */
const active = new WeakMap<Element, LiveScope>();
/** The same, from the moment they are stopped until the end of the task. */
const resting = new WeakMap<Element, LiveScope>();
/** Scopes of `animateLayout` that wait for their change. `autoLayout` leaves their elements alone. */
const waiting = new Set<LayoutScope>();

const near = (a: number, b: number) => Math.abs(a - b) < 0.5;
const isRendered = (element: Element) => element.checkVisibility({ visibilityProperty: true });
/** Whether it is in something that `content-visibility` leaves out, far from what people see. */
const isLeftOut = (element: Element) => !element.checkVisibility({ contentVisibilityAuto: true });
/** Browsers hold motion back in a hidden tab. People would see all of it when they come back. */
const isTabHidden = () => document.visibilityState === 'hidden';
/** Pixels around the visible part that still count, for shadows and springs that swing over. */
const AROUND = 100;
const isResizing = (element: Element) =>
  isMoving(element, 'min-width') || isMoving(element, 'min-height');
/** By how much a transform or `zoom` scales an element. `offset` sizes are rounded. */
const scaleOf = (shown: number, own: number) => (Math.abs(shown - own) < 1 ? 1 : shown / own || 1);

/** A computed `translate` in pixels. Percentages count from the size of the element. */
function inPixels(translate: string, width: number, height: number): Point {
  const parts = translate.match(/calc\([^)]*\)|\S+/g) ?? [];
  const lengthOf = (part = '', side: number) => {
    let sum = 0;
    for (const [, sign, n, unit] of part.matchAll(/([-+]?)\s*([\d.]+(?:e-?\d+)?)(px|%)/g))
      sum += (sign === '-' ? -1 : 1) * Number(n) * (unit === '%' ? side / 100 : 1);
    return sum;
  };
  return [lengthOf(parts[0], width), lengthOf(parts[1], height)];
}

/** How much larger an element will be than it is now, if its size is on its way. */
function growthOf(element: Element, style: CSSStyleDeclaration, side: Side) {
  const left = (property: string) => {
    const motion = currentMotion(element, property);
    return motion ? motion.targets[0]! - parseFloat(style.getPropertyValue(property)) : 0;
  };
  const limit = LIMITS[side][0];
  if (!isMoving(element, limit)) return 0;
  // With `border-box`, the padding is a part of the size.
  const paddings = style.boxSizing === 'border-box' ? [] : EDGES[side];
  return paddings.reduce((sum, edge) => sum + left(`padding-${edge}`), left(limit));
}

/** How an element is scaled and turned: nothing if that is not in the plane of the page. */
function matrixOf({ rotate, scale, transform }: CSSStyleDeclaration) {
  const angle = rotate === 'none' ? 0 : /^[-\d.e]+deg$/.test(rotate) ? parseFloat(rotate) : NaN;
  const [across = 1, down = across] = scale === 'none' ? [] : scale.split(' ').map(Number);
  const matrix = new DOMMatrix().rotate(angle || 0).scale(across, down);
  matrix.multiplySelf(new DOMMatrix(transform));
  return !isNaN(angle) && matrix.is2D ? matrix : undefined;
}

/** Whether people drag an element: then its own style says how far it is from its place. */
const isDragged = ({ style }: HTMLElement) =>
  style.translate.split(' ').some((part) => part.endsWith('px') && parseFloat(part));

/** The parent on screen, through slots and out of shadow roots. */
const parentOf = (node: Element): HTMLElement | null =>
  (node.assignedSlot ??
    node.parentElement ??
    (node.getRootNode() as ShadowRoot).host ??
    null) as HTMLElement | null;

/** Whether an element has no box, so that its children are laid out by the element around it. */
const isBoxless = (element: Element) => getComputedStyle(element).display === 'contents';

/** The element that lays out others: the given one, or the first around it that has a box. */
function areaOf(element: HTMLElement | null) {
  let at = element;
  while (at && isBoxless(at)) at = parentOf(at);
  return at;
}

/** The scope of `autoLayout` that an element belongs to. */
function homeOf(element: Element) {
  for (let at = parentOf(element); at; at = parentOf(at)) {
    const scope = active.get(at);
    if (scope || !isBoxless(at)) return scope;
  }
  return undefined;
}

/**
 * Let what is around a container react to its new size, before its content starts to move. Returns
 * whether something around it can.
 */
function flushAround(area: HTMLElement) {
  for (let at: HTMLElement | null = area; at; at = at.parentElement) {
    const around = homeOf(at);
    if (!around) continue;
    around.flush(at);
    return true;
  }
  return false;
}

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

/** Call a function when something around an element scrolls. Returns the function that ends it. */
function followScroll(element: Element, follow: () => void) {
  const roots = new Set<Node>();
  // Events of a scroller in a shadow root do not leave it.
  for (let at: Element | null = element; at; at = parentOf(at)) roots.add(at.getRootNode());
  for (const root of roots)
    root.addEventListener('scroll', follow, { capture: true, passive: true });
  return () => {
    for (const root of roots) root.removeEventListener('scroll', follow, true);
  };
}

/** See `Place.row`. */
function rowIn(element: HTMLElement, { display, flexWrap, alignContent }: CSSStyleDeclaration) {
  const first = element.firstElementChild;
  const hasRows = display.includes('grid') || (display.includes('flex') && flexWrap !== 'nowrap');
  if (!hasRows || !/normal|stretch/.test(alignContent) || !(first instanceof HTMLElement)) return;
  const top = first.offsetParent === element ? 0 : element.offsetTop;
  return first.offsetTop + first.offsetHeight / 2 - top;
}

/** Whether browsers leave out the content of an element while it is out of view. */
const isLazy = (element: Element, style = getComputedStyle(element)) =>
  style.getPropertyValue('content-visibility') === 'auto';

/** See `Place.skipped`. */
function isSkipped(element: Element, style = getComputedStyle(element)) {
  if (!isLazy(element, style)) return false;
  const first = element.firstElementChild;
  return !!first?.checkVisibility() && !first.checkVisibility({ contentVisibilityAuto: true });
}

/** How far down an element is in the page, whatever scrolls or moves it. */
function depthOf(element: HTMLElement) {
  let depth = 0;
  for (let at: Element | null = element; at instanceof HTMLElement; at = at.offsetParent)
    depth += at.offsetTop;
  return depth;
}

/** Measures in the content of an element, whatever ancestors do with it, such as a dialog that opens. */
class Ruler {
  readonly #outer: DOMRect;
  readonly #scale: Point;
  readonly rtl: boolean;

  constructor(readonly area: HTMLElement) {
    this.#outer = area.getBoundingClientRect();
    const { width, height } = this.#outer;
    this.#scale = [scaleOf(width, area.offsetWidth), scaleOf(height, area.offsetHeight)];
    this.rtl = getComputedStyle(area).direction === 'rtl';
  }

  /** Height of the area. Unlike `offsetHeight` it is not rounded. */
  get height() {
    return this.#outer.height / this.#scale[1];
  }

  /** From the window to the content. */
  toContent(x: number, y: number): Point {
    const { left, top } = this.#outer;
    const { scrollLeft, scrollTop } = this.area;
    return [(x - left) / this.#scale[0] + scrollLeft, (y - top) / this.#scale[1] + scrollTop];
  }

  toWindow(x: number, y: number): Point {
    const { left, top } = this.#outer;
    const { scrollLeft, scrollTop } = this.area;
    return [(x - scrollLeft) * this.#scale[0] + left, (y - scrollTop) * this.#scale[1] + top];
  }

  /**
   * What moves is measured where the page shows it. That is not always where it is by the clock: in
   * WebKit, styles only follow the clock in the next frame, which is late if the page is busy.
   */
  place(element: HTMLElement): Place {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    let [x, y] = this.toContent(rect.left, rect.top);
    let width = rect.width / this.#scale[0];
    let height = rect.height / this.#scale[1];
    const turned = [style.transform, style.scale, style.rotate].some((value) => value !== 'none');
    if (turned) {
      // SVG elements have no such sizes.
      const { offsetWidth = width, offsetHeight = height } = element as Partial<HTMLElement>;
      const { a = 0, b = 0, c = 0, d = 0 } = matrixOf(style) ?? {};
      // Those are whole pixels, so they are only used where the scale does not tell the size.
      const isUpright = Math.abs(b) + Math.abs(c) < 1e-4 && Math.abs(a * d) > 1e-4;
      const own = isUpright
        ? [width / Math.abs(a), height / Math.abs(d)]
        : [offsetWidth, offsetHeight];
      x += (width - own[0]!) / 2;
      y += (height - own[1]!) / 2;
      [width, height] = own as Point;
      if (a || b || c || d) {
        // The middle only stays where it is if that is what it is scaled and turned around.
        const [left = 0, top = 0] = style.transformOrigin.split(' ').map(parseFloat);
        const [right, down] = [width / 2 - left, height / 2 - top];
        x -= a * right + c * down - right;
        y -= b * right + d * down - down;
      }
    }
    const shown = inPixels(style.translate, width, height);
    x -= shown[0];
    y -= shown[1];
    const more = growthOf(element, style, 'width');
    width += more;
    if (this.rtl) x -= more;
    height += growthOf(element, style, 'height');
    const shift = (currentMotion(element, 'translate')?.targets as Point | undefined) ?? shown;
    const sticky = style.position === 'sticky';
    const [row, skipped] = [rowIn(element, style), isSkipped(element, style)];
    return { x, y, width, height, shift, turned, sticky, row, skipped };
  }
}

interface Loan {
  value: string;
  /** What the page says: only then it is ours to set. */
  initial: string;
  /** How many things need it at the moment. */
  uses: number;
}

/** Styles that are only needed for a while. */
const loans = new WeakMap<HTMLElement, Map<string, Loan>>();

const isFree = (element: Element, name: string, { initial }: Loan) =>
  getComputedStyle(element).getPropertyValue(name) === initial;

/** Set a style until the returned function is called, if the page has not set it itself. */
function lend(element: HTMLElement, name: string, value: string, initial: string) {
  const all = loans.get(element) ?? new Map<string, Loan>();
  loans.set(element, all);
  const loan = all.get(name) ?? { value, initial, uses: 0 };
  if (!loan.uses) {
    if (!isFree(element, name, loan)) return () => {};
    all.set(name, loan);
    element.style.setProperty(name, value);
  }
  loan.uses++;
  return () => {
    if (--loan.uses) return;
    all.delete(name);
    if (element.style.getPropertyValue(name) === value) element.style.removeProperty(name);
    if (!element.getAttribute('style')) element.removeAttribute('style');
  };
}

/** A page that writes the whole `style` attribute takes away what is lent. */
function renewLoans(element: HTMLElement) {
  for (const [name, loan] of loans.get(element) ?? [])
    if (isFree(element, name, loan)) element.style.setProperty(name, loan.value);
}

/**
 * Browsers scroll with an element that the layout moves away, so that people do not lose it. Firefox
 * does this for one that is moved by an animation of `translate` too, if that makes the content
 * longer, and with every step of a height. Returns a function that turns it off, for as long as the
 * given motions last.
 */
function holdScroll(element: Element) {
  const isStill = (at: HTMLElement) => !!loans.get(at)?.has('overflow-anchor');
  const before: [HTMLElement, number, number][] = [];
  for (let at: Element | null = element; at; at = parentOf(at)) {
    if (at instanceof HTMLElement && (at.scrollTop || at.scrollLeft || isStill(at)))
      before.push([at, at.scrollLeft, at.scrollTop]);
  }
  return (motions: MotionHandle[], sizes: MotionHandle[]) => {
    const all = Promise.all([...motions, ...sizes].map(({ finished }) => finished));
    for (const [scroller, left, top] of before) {
      const moved = scroller.scrollLeft !== left || scroller.scrollTop !== top;
      if (!moved && !sizes.length && !isStill(scroller)) continue;
      const release = lend(scroller, 'overflow-anchor', 'none', 'auto');
      if (moved) scroller.scrollTo({ left, top, behavior: 'instant' });
      void all.then(() => {
        // Lay out the end of the motion first. If both come at once, Chromium takes the last step for
        // one that it has to make up for, and scrolls back.
        scroller.getBoundingClientRect();
        release();
      });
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
  const parent = areaOf(parentOf(element));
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

// Sizes -------------------------------------------------------------------------------------------

type Side = 'width' | 'height';

const EDGE = { width: 'margin-inline-end', height: 'margin-block-end' } as const;
const EDGES = { width: ['left', 'right'], height: ['top', 'bottom'] } as const;
/** What opens together with the height of a new element. */
const PADDINGS = ['padding-top', 'padding-bottom'] as const;
const LIMITS = {
  width: ['min-width', 'max-width'],
  height: ['min-height', 'max-height'],
} as const;

/** Position and size on their way, with velocities. `stop` shows the layout without them. */
function motionOf(item: HTMLElement, look?: Look, stop = false) {
  const read = stop ? takeMotion : currentMotion;
  const size = (side: Side): Point | undefined => {
    const now = read(item, LIMITS[side][0]);
    if (!now) return undefined;
    const edges = resizing.get(item)?.[side];
    const padding = look ? look.paddings(side)[0] : edges?.padding[1];
    return [now.values[0]! + (edges?.isContent ? edges.border + padding! : 0), now.velocities[0]!];
  };
  if (stop)
    for (const side of ['width', 'height'] as const) {
      takeMotion(item, LIMITS[side][1]);
      takeMotion(item, EDGE[side]);
    }
  if (stop) unpin(item, 'alignContent');
  return {
    offset: read(item, 'translate'),
    width: size('width'),
    height: size('height'),
  };
}

/** Styles for the time in which something moves. Animations, so that the page can write its own. */
const pins = new WeakMap<Element, Map<string, Animation>>();

type Pinned = 'overflow' | 'whiteSpace' | 'alignContent';

function unpin(element: Element, property: Pinned) {
  pins.get(element)?.get(property)?.cancel();
  pins.get(element)?.delete(property);
}

function pin(
  element: Element,
  property: Pinned,
  value: string,
  motion: MotionHandle,
  isOver: () => boolean,
) {
  const all = pins.get(element) ?? new Map<string, Animation>();
  pins.set(element, all);
  if (!all.has(property))
    all.set(property, element.animate({ [property]: [value, value] }, { duration: 1e6 }));
  void motion.finished.then(() => {
    if (isOver()) unpin(element, property);
  });
}

/** Whether the page lets content show outside of an element. The motion may hold it back already. */
const showsAll = (element: Element, { overflow }: CSSStyleDeclaration) =>
  overflow === 'visible' || !!pins.get(element)?.has('overflow');

/** What a motion of the size has to know about an element. */
interface Edges {
  margin: number;
  /** Whether `box-sizing` says that a size is the one of the content. */
  isContent: boolean;
  border: number;
  /** At the start and at the end. */
  padding: Point;
}
/** The edges of what has another size at the moment. */
const resizing = new WeakMap<Element, Partial<Record<Side, Edges>>>();

function edgesOf(style: CSSStyleDeclaration, side: Side, look?: Look): Edges {
  const at = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
  const sum = (name: (edge: string) => string) =>
    EDGES[side].reduce((all, edge) => all + at(name(edge)), 0);
  const padding = sum((edge) => `padding-${edge}`);
  return {
    margin: at(EDGE[side]),
    isContent: style.boxSizing !== 'border-box',
    border: sum((edge) => `border-${edge}-width`),
    padding: look?.paddings(side) ?? [padding, padding],
  };
}

/**
 * Animate the real size, so that text and corners stay undistorted. The margin makes up for the
 * difference, so that everything around is in its final place all the time.
 */
function resize(
  item: HTMLElement,
  side: Side,
  [from, to]: Point,
  velocity: number,
  edges: Edges,
  spring: Spring,
) {
  const { margin, isContent, border, padding } = edges;
  // Nothing is smaller than its own edges, and a negative size is none at all.
  from = Math.max(from, border + padding[0]);
  const inset = padding.map((value) => (isContent ? value + border : 0)) as Point;
  resizing.set(item, { ...resizing.get(item), [side]: edges });
  const size = (property: string): MotionLeg => ({
    property,
    from: [from - inset[0]],
    velocities: [velocity],
    to: `${to - inset[1]}px`,
  });
  const rest = {
    property: EDGE[side],
    from: [margin + to - from],
    velocities: [-velocity],
    to: `${margin}px`,
  };
  return startMotion(item, [...LIMITS[side].map(size), rest], { spring });
}

// Looks -------------------------------------------------------------------------------------------

const METRICS = [
  'font-size',
  'line-height',
  'letter-spacing',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
];
const isScaling = (element: Element) => METRICS.some((property) => isMoving(element, property));

/** How an element looks before a change, to go on from there, also as another element. */
class Look {
  readonly #metrics: StyleChange;
  readonly #ink?: StyleChange;
  readonly #paint?: StyleChange;
  readonly #shape?: StyleChange;
  /** The corners as the page says it: with `50%` they follow the size on their own. */
  #corners = '';
  #element: HTMLElement;
  #shared = false;
  #isLine = false;
  #isShaped = false;

  constructor(element: HTMLElement, sizeOnly = false) {
    this.#element = element;
    this.#metrics = new StyleChange(element, METRICS);
    if (sizeOnly) return;
    const surface = surfaceOf(element);
    this.#corners = getComputedStyle(surface).borderRadius;
    this.#shape = new StyleChange(surface, ['border-radius']);
    this.#paint = new StyleChange(surface, ['background-color', 'box-shadow']);
    this.#ink = new StyleChange(element, ['color']);
  }

  /** The look of another element is where it starts. */
  handOver(element: HTMLElement) {
    this.#element = element;
    this.#shared = true;
  }

  /** Our own elements take care of their colours and corners themselves. */
  get #changes() {
    const surface = surfaceOf(this.#element);
    const all = [[this.#metrics, this.#element]] as [StyleChange, HTMLElement][];
    if (this.#ink && (this.#shared || surface === this.#element))
      all.push([this.#shape!, surface], [this.#paint!, surface], [this.#ink, this.#element]);
    return all;
  }

  stop() {
    this.#isShaped = this.#shared || isMoving(surfaceOf(this.#element), 'border-radius');
    for (const [change, target] of this.#changes) change.stop(target);
  }

  read() {
    for (const [change] of this.#changes) change.read();
    this.#isShaped ||= getComputedStyle(surfaceOf(this.#element)).borderRadius !== this.#corners;
    const { fontSize, lineHeight, paddingTop, paddingBottom } = getComputedStyle(this.#element);
    const [size, line] = [parseFloat(fontSize), parseFloat(lineHeight)];
    const room = parseFloat(paddingTop) + parseFloat(paddingBottom);
    const height = this.#element.clientHeight - room;
    this.#isLine = height > 0 && height < 1.6 * (line || 1.2 * size);
  }

  /** A line of text that grows or shrinks. It fills its box, but not to the pixel. */
  get isText() {
    const [before, after] = this.#metrics.of('font-size');
    return this.#isLine && before !== after;
  }

  /** The padding of both edges, before and after. */
  paddings(side: Side): Point {
    const [a, b] = EDGES[side].map((edge) =>
      this.#metrics.of(`padding-${edge}`).map((value) => parseFloat(value) || 0),
    );
    return [a![0]! + b![0]!, a![1]! + b![1]!];
  }

  run(spring: Spring, effects: Spring) {
    const element = this.#element;
    for (const [change] of this.#changes) {
      const isShape = change === this.#shape;
      if (isShape && !this.#isShaped) continue;
      const isSpatial = isShape || change === this.#metrics;
      const motion = change.run({ spring: isSpatial ? spring : effects });
      // A line stays a line.
      if (change === this.#metrics && this.#isLine && isMoving(element, 'font-size'))
        pin(element, 'whiteSpace', 'nowrap', motion, () => !isMoving(element, 'font-size'));
    }
  }
}

// Scopes ------------------------------------------------------------------------------------------

/** What happens to an element that was there before. */
interface Step {
  item: HTMLElement;
  next: Place;
  /** Where to start, as a `translate`. */
  start: Point;
  velocities: number[] | undefined;
  /** How far an item around it already takes it along. */
  carried: Point;
  /** Where it starts depends on what others look like at the start. */
  late: boolean;
  held: boolean;
  sizes: { side: Side; way: Point; velocity: number; edges: Edges; spring: Spring }[];
  /** It has to hold its content back while its size changes. */
  clips: boolean;
  /** Its rows would fill the height that it still has, and what is in them would jump. */
  packs: boolean;
}

class LayoutScope {
  boxes = new Map<HTMLElement, Place>();
  /** What the items are laid out by: the container, or what is around one that has no box. */
  area: HTMLElement;
  width = 0;
  direction = '';
  /** Scroll position of the last frame. */
  scroll: Point = [0, 0];
  view = { left: 0, top: 0, right: 0, bottom: 0 };
  /** Where the area is, and how high, without what scrolls or moves it. */
  stand = { top: 0, height: 0 };
  /** Removed in this change. */
  leaving: HTMLElement[] = [];
  /** Motion that an element takes over from the one it replaces. */
  handed = new Map<HTMLElement, ReturnType<typeof motionOf>>();
  /** How elements looked before a change. */
  looks = new Map<HTMLElement, Look>();
  /** Children that went to another container, for that one to pick up. */
  departed = new Map<HTMLElement, Place>();

  constructor(
    readonly container: HTMLElement,
    readonly items: () => HTMLElement[],
    public options: LayoutOptions,
    /** Whether an element belongs to it, now or after the change. */
    readonly owns: (element: Element) => boolean = (element) =>
      container.contains(element) && areaOf(parentOf(element)) === this.area,
  ) {
    this.area = container;
  }

  /** Remember where everything is. */
  record() {
    this.area = areaOf(this.container) ?? this.container;
    this.width = this.area.clientWidth;
    this.direction = getComputedStyle(this.area).direction;
    const ruler = new Ruler(this.area);
    this.look(ruler);
    this.stand = { top: depthOf(this.area), height: ruler.height };
    this.boxes = new Map();
    for (const item of this.items()) {
      if (ghosts.has(item) || !isRendered(item) || isLeftOut(item)) continue;
      this.boxes.set(item, ruler.place(item));
      owners.set(item, this);
    }
  }

  /** Remember what is in view, in the coordinates of the content. */
  look(ruler = new Ruler(this.area)) {
    const { area } = this;
    const [left, top] = ruler.toContent(0, 0);
    const [right, bottom] = ruler.toContent(innerWidth, innerHeight);
    this.view = { left, top, right, bottom };
    const { scrollLeft, scrollTop, clientWidth, clientHeight } = area;
    if (area.scrollHeight > clientHeight && getComputedStyle(area).overflowY !== 'visible') {
      this.view = {
        left: Math.max(left, scrollLeft),
        top: Math.max(top, scrollTop),
        right: Math.min(right, scrollLeft + clientWidth),
        bottom: Math.min(bottom, scrollTop + clientHeight),
      };
    }
    this.scroll = scrolled(area);
  }

  /** The content is somewhere else, and what sticks to an edge is somewhere else in it. */
  readonly follow = () => {
    const ruler = new Ruler(this.area);
    this.look(ruler);
    for (const [item, { sticky }] of this.boxes)
      if (sticky && item.isConnected) this.boxes.set(item, ruler.place(item));
  };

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

  /**
   * How far the area has grown upwards since the last time. In a scroller that holds on to its end,
   * such as one with `column-reverse`, all of it does: then what is at the end stays where it is on
   * screen, although it is further down in the content.
   */
  #rise(ruler: Ruler) {
    const { stand } = this;
    this.stand = { top: depthOf(ruler.area), height: ruler.height };
    const up = stand.top - this.stand.top;
    const growth = this.stand.height - stand.height;
    if (up * growth <= 0) return 0;
    // How far down it is comes in whole pixels.
    return Math.abs(up) + 1 < Math.abs(growth) ? up : growth;
  }

  /** Whether another scope moves an element at the moment. */
  isTaken(_item: HTMLElement) {
    return false;
  }

  /** The page has changed. */
  apply(_records: MutationRecord[], options = this.options) {
    const gone = [...this.boxes.keys()].filter((item) => !item.isConnected);
    // Let a scroller end where it will: what is leaving would keep it open for that long.
    if (gone.length) scrolled(this.area);
    this.exit(gone, options);
    this.play(options);
  }

  /** The layout has changed: show everything where it was, and let it glide to its new place. */
  play(options = this.options) {
    const { container, handed, looks } = this;
    this.handed = new Map();
    this.looks = new Map();
    const area = (this.area = areaOf(container) ?? container);
    // The page has changed its direction since: nothing is where it was, and nobody has to see that.
    if (isTabHidden() || getComputedStyle(area).direction !== this.direction) {
      this.leaving = [];
      this.record();
      return;
    }
    const before = this.boxes;
    const items = this.items().filter(
      // What takes the place of something else may be too new for browsers to know where it is.
      (item) => !ghosts.has(item) && isRendered(item) && (handed.has(item) || !isLeftOut(item)),
    );
    const spring = resolveSpring(area, options.spring ?? 'default-spatial');
    const present = new Set<Element>(items);
    const taken = items.map((item) => this.isTaken(item));

    // What is on screen now, with velocities. Then stop it all, to see the new layout.
    items.forEach((item, i) => {
      if (taken[i] || looks.has(item) || unseen.has(item)) return;
      if (isScaling(item)) looks.set(item, new Look(item, true));
    });
    for (const [item, look] of looks) {
      if (present.has(item)) look.stop();
      else looks.delete(item);
    }
    const moving = items.map((item, i) => {
      if (unseen.has(item)) stopMotion(item, 'opacity', 'scale', 'clip-path', ...PADDINGS);
      const own = motionOf(item, looks.get(item), !taken[i]);
      return handed.get(item) ?? own;
    });
    const ruler = new Ruler(area);
    const after = items.map((item) => ruler.place(item));
    for (const look of looks.values()) look.read();

    // In front of the others: what takes the place of something else, what comes from elsewhere,
    // and what moves alone.
    const heirs = [...handed.keys()];
    const guests: [item: HTMLElement, origin: HTMLElement][] = [];
    const isIn = (item: HTMLElement, set: Set<Element>) => {
      let at = item.parentElement;
      while (at && at !== container && !set.has(at)) at = at.parentElement;
      return !!at && at !== container;
    };
    const outermost = items.filter((item) => !isIn(item, present));
    const mover = heirs.length ? undefined : moverOf(before.keys(), outermost);

    // The content may be scrolled since the last frame: browsers keep what people look at in its
    // place if something above it changes, and a script may show the end of a list.
    const last = this.scroll;
    this.look(ruler);
    const jump = this.scroll.map((value, i) => value - last[i]!);
    const far: Point = jump.some(Boolean) ? sight(area) : [0, 0];
    const seen = (moved: number, i: 0 | 1) => {
      const jumped = moved + jump[i]!;
      // Nobody can follow a jump to a far place. But if one keeps the content still, it does.
      return Math.abs(jump[i]!) > far[i] && Math.abs(moved) < Math.abs(jumped) ? moved : jumped;
    };

    this.boxes = new Map();
    this.width = area.clientWidth;
    for (const [item, box] of before) {
      if (item.isConnected && !present.has(item) && owners.get(item) === this) {
        this.departed.set(item, box);
        setTimeout(() => this.departed.delete(item));
      }
    }

    // The container itself starts where it was, in the size it had, if something around it lets it
    // glide as well.
    const isInside = flushAround(area);
    const isCarried = isResizing(area);
    const rise = this.#rise(ruler);
    const risen = isInside || isCarried ? 0 : rise;

    // Plan everything before anything moves: to read a layout again after each step takes long.
    const { rtl } = ruler;
    const nested = new Map<Element, Point>();
    const sized = new Set<Element>();
    const fresh = new Set<HTMLElement>();
    const steps: Step[] = [];
    let resizes = false;
    items.forEach((item, i) => {
      const next = after[i]!;
      const { offset, width, height } = moving[i]!;
      let from = before.get(item);
      if (from && risen) from = { ...from, y: from.y + risen };
      const owner = owners.get(item);
      if (!from && owner && !owner.owns(item)) {
        // It comes from another container: start from where it was over there.
        const box = owner.boxes.get(item) ?? owner.departed.get(item);
        if (box) {
          flushAround(owner.area);
          const over = new Ruler(owner.area).toWindow(box.x, box.y);
          const [x, y] = new Ruler(area).toContent(...over);
          from = { ...box, x, y };
          guests.push([item, owner.container]);
        }
        owner.boxes.delete(item);
        owner.departed.delete(item);
      }
      this.boxes.set(item, next);
      owners.set(item, this);
      if (taken[i]) return;
      // One that renders late gets its size after it was added. It was not on screen without it.
      if (!from || (unseen.has(item) && !handed.has(item))) {
        fresh.add(item);
        sized.add(item);
        return;
      }

      // It has come into view or gone out of it, but it is the same as before.
      if (from.skipped !== next.skipped) from = { ...from, width: next.width, height: next.height };

      // Also if the item takes care of that itself.
      resizes ||= !near(from.width, next.width) || !near(from.height, next.height);

      // Items can contain each other. The outer one already takes the inner one along.
      let carried: Point | undefined;
      let late = isCarried;
      for (let p = item.parentElement; p && p !== container; p = p.parentElement) {
        carried ??= nested.get(p);
        late ||= sized.has(p) || isResizing(p);
      }
      // Sizes change at the end of the line, so the start is what moves.
      const dx = from.x - next.x + (rtl ? from.width - next.width : 0);
      const dy = from.y - next.y;
      const rest = next.shift;
      // What people hold stays in their hand, whatever happens to its place.
      const held = !offset && !this.isFixed && isDragged(item);
      const shown = offset?.values ?? (held ? rest : from.shift);
      const start: Point = [seen(dx, 0) + shown[0]!, seen(dy, 1) + shown[1]!];
      const total: Point = held ? (carried ?? [0, 0]) : [start[0] - rest[0], start[1] - rest[1]];
      if (!this.passes({ ...from, x: next.x + total[0], y: next.y + total[1] }, next)) {
        looks.delete(item);
        return;
      }
      nested.set(item, total);
      const step: Step = {
        item,
        next,
        start,
        velocities: offset?.velocities,
        carried: carried ?? [0, 0],
        late,
        held,
        sizes: [],
        clips: false,
        packs: next.row !== undefined && near(from.row ?? NaN, next.row),
      };
      steps.push(step);
      if (options.resize === false) return;
      const [w, vw] = width ?? [from.width, 0];
      const [h, vh] = height ?? [from.height, 0];
      // A width that swings below its target would break lines for a moment. The height follows it
      // in what keeps its proportions: a circle would be an oval on its way.
      const calm = { ...spring, damping: Math.max(1, spring.damping) };
      const narrower = w > next.width;
      const largest = Math.max(w, h, next.width, next.height);
      const similar = Math.abs(w * next.height - h * next.width) <= 1.5 * largest;
      const changes = [
        ['width', [w, next.width], vw, narrower ? calm : spring],
        ['height', [h, next.height], vh, narrower && similar ? calm : spring],
      ] as const;
      const style = getComputedStyle(item);
      for (const [side, way, velocity, own] of changes) {
        if (near(way[0], way[1]) && !velocity) continue;
        const edges = edgesOf(style, side, looks.get(item));
        step.sizes.push({ side, way: [...way], velocity, edges, spring: own });
      }
      if (!step.sizes.length) return;
      sized.add(item);
      // A transform that depends on the size moves it.
      step.late ||= next.turned;
      // The surface of our own elements holds its content, and has a shadow around it.
      step.clips = surfaceOf(item) === item && !looks.get(item)?.isText && showsAll(item, style);
    });
    const news = [...fresh].filter((item) => {
      unseen.add(item);
      // What is in another new one appears together with it.
      return this.passes(this.boxes.get(item)!) && !isIn(item, fresh);
    });
    const entrances = this.entrances(news, options);
    const hold = holdScroll(area);

    // From here on, everything only writes.
    const motions: MotionHandle[] = [];
    const growths: MotionHandle[] = [];
    for (const { style } of this.leaving.splice(0)) {
      style.left = `${parseFloat(style.left) + seen(0, 0)}px`;
      style.top = `${parseFloat(style.top) + seen(risen, 1)}px`;
    }
    const effects = looks.size ? resolveSpring(area, 'slow-effects') : spring;
    for (const look of looks.values()) look.run(spring, effects);
    // What moves next to something that changes its size has to keep the distance.
    const sync = resizes || steps.some(({ sizes, late }) => sizes.length > 0 || late);
    const move = ({ item, next: { shift }, start, velocities }: Step, along: Point): Point => {
      const from: Point = [start[0] - along[0], start[1] - along[1]];
      if (velocities || !near(from[0], shift[0]) || !near(from[1], shift[1])) {
        const to = `${shift[0]}px ${shift[1]}px`;
        const leg = { property: 'translate', from, to, ...(velocities && { velocities }) };
        motions.push(startMotion(item, [leg], { spring, sync }));
      }
      return [from[0] - shift[0], from[1] - shift[1]];
    };
    for (const step of steps) {
      const { item, sizes, clips, packs } = step;
      for (const { side, way, velocity, edges, spring: own } of sizes) {
        const motion = resize(item, side, way, velocity, edges, own);
        growths.push(motion);
        // The content has its final size already. It shows through a window that opens or closes.
        if (clips && isResizing(item))
          pin(item, 'overflow', 'clip', motion, () => !isResizing(item));
        if (packs && side === 'height')
          pin(item, 'alignContent', 'start', motion, () => !isMoving(item, 'min-height'));
      }
      if (!step.late && !step.held) move(step, step.carried);
    }
    for (const enter of entrances) growths.push(...enter());

    // In something that has its old size again, content can be in another place than at the end,
    // such as in the middle of it.
    const late = steps.filter((step) => step.late && !step.held);
    if (late.length) {
      const now = new Ruler(area);
      const starts = late.map(({ item }) => now.place(item));
      const moved = new Map<Element, Point>();
      late.forEach((step, i) => {
        const { item, next } = step;
        const { x, y, width } = starts[i]!;
        const along: Point = [x - next.x + (rtl ? width - next.width : 0), y - next.y];
        for (let p = item.parentElement; p && p !== container; p = p.parentElement) {
          const [mx, my] = moved.get(p) ?? [0, 0];
          along[0] += mx;
          along[1] += my;
        }
        moved.set(item, move(step, along));
      });
    }

    if (motions.length || growths.length) hold(motions, growths);
    if (fresh.size)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          for (const item of fresh) unseen.delete(item);
        }),
      );
    for (const item of [mover, ...heirs]) if (item) raise(item, area);
    for (const [item, origin] of guests) {
      let around = area;
      while (!around.contains(origin) && around.parentElement) around = around.parentElement;
      raise(item, area);
      // Its new container has levels of its own, and can be behind the old one.
      if (around !== area) raise(area, around, item);
    }
    this.settled();
  }

  /** Whether the places were taken right before the change, also of what people drag. */
  isFixed = false;

  settled() {}

  /** Direction in which the children follow each other. */
  get axis(): 'x' | 'y' {
    const style = getComputedStyle(this.area);
    const row = style.display.includes('flex') && !style.flexDirection.startsWith('column');
    return row ? 'x' : 'y';
  }

  /** A window over an element that opens from the middle to the sides. */
  shutter(item: HTMLElement): [closed: string, whole: string] {
    const radii = pixels(cornersOf(surfaceOf(item)));
    return [`inset(0px 50% round ${radii})`, `inset(0px 0% round ${radii})`];
  }

  /** Look at the new elements. Returns what lets each of them appear, and returns how it grows. */
  entrances(items: HTMLElement[], { enter = 'expand', spring = 'default-spatial' }: LayoutOptions) {
    if (enter === 'none' || !items.length) return [];
    const effects = resolveSpring(this.area, 'default-effects');
    const own = resolveSpring(this.area, spring);
    const isRow = this.axis === 'x';
    return items.map((item) => {
      const style = getComputedStyle(item);
      const { opacity } = style;
      const { height } = this.boxes.get(item)!;
      const clips = surfaceOf(item) === item && showsAll(item, style);
      const window = enter === 'expand' && isRow && this.shutter(item);
      // Down the page it grows with the gap that opens for it, so its corners and its shadow are
      // whole. Across, its text would break into other lines on the way.
      const edges = enter === 'expand' && !isRow && edgesOf(style, 'height');
      // With its padding it would be too large for the gap at first.
      const paddings = PADDINGS.map((property) => ({
        property,
        from: [0],
        to: style.getPropertyValue(property),
      }));
      return () => {
        animate(item, { opacity: [0, opacity] }, { spring: effects, essential: true });
        if (enter === 'scale') animate(item, { scale: [0.8, 1] }, { spring: own });
        if (window) openWindow(item, numbersIn(window[0]), window[1], own);
        if (!edges) return [];
        const opening: Edges = { ...edges, padding: [0, edges.padding[1]] };
        const growth = resize(item, 'height', [0, height], 0, opening, own);
        startMotion(item, paddings, { spring: own });
        if (clips && isResizing(item))
          pin(item, 'overflow', 'clip', growth, () => !isResizing(item));
        return [growth];
      };
    });
  }

  /** Keep removed elements on screen, out of the layout, until they have faded. */
  exit(items: HTMLElement[], { exit = 'fade', spring = 'default-spatial' }: LayoutOptions) {
    const { area, container } = this;
    if (isTabHidden()) exit = 'none';
    const gone: { item: HTMLElement; box: Place; at?: number[] | undefined }[] = [];
    for (const item of items) {
      const box = this.boxes.get(item);
      this.boxes.delete(item);
      if (owners.get(item) === this) owners.delete(item);
      if (!box || exit === 'none' || this.isTaken(item) || !this.passes(box)) continue;
      raised.get(item)?.();
      gone.push({ item, box, at: takeMotion(item, 'translate')?.values });
    }
    if (!gone.length) return;
    renewLoans(area);
    container.append(...gone.map(({ item }) => item));
    const rows = gone.map(({ item }) =>
      getComputedStyle(item).display === 'table-row' ? widthsOf(item) : undefined,
    );
    const isStill = prefersReducedMotion();
    const isRow = this.axis === 'x';
    const { clientLeft, clientTop } = area;
    const kept = gone.map(({ item, box, at }, i) => {
      const style = item.getAttribute('style');
      const { inert } = item;
      const thaw = rows[i] && freezeRow(item, rows[i]);
      Object.assign(item.style, {
        position: 'absolute',
        inset: 'auto',
        left: `${box.x - clientLeft}px`,
        top: `${box.y - clientTop}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        margin: '0',
        boxSizing: 'border-box',
        pointerEvents: 'none',
        zIndex: '-1',
        // What the page does for a change of its own is not for these.
        transition: 'none',
        ...(at && { translate: `${at[0]}px ${at[1]}px` }),
      });
      item.inert = true;
      item.toggleAttribute('data-leaving', true);
      this.leaving.push(item);
      return () => {
        thaw?.();
        writeStyle(item, style);
        item.inert = inert;
        item.removeAttribute('data-leaving');
      };
    });
    // A transform of its own, or a page that puts it into another frame, can move it away.
    const ruler = new Ruler(area);
    const looks = gone.map(({ item }) => ({
      now: ruler.place(item),
      opacity: getComputedStyle(item).opacity,
      window: exit === 'expand' && isRow && !isStill ? this.shutter(item) : undefined,
    }));
    const effects = resolveSpring(area, 'default-effects');
    const own = resolveSpring(area, spring);
    gone.forEach(({ item, box }, i) => {
      const { now, opacity, window } = looks[i]!;
      const { style } = item;
      if (!near(now.x, box.x)) style.left = `${parseFloat(style.left) + box.x - now.x}px`;
      if (!near(now.y, box.y)) style.top = `${parseFloat(style.top) + box.y - now.y}px`;
      style.opacity = '0';
      const fade = animate(item, { opacity: [opacity, 0] }, { spring: effects, essential: true });
      if (exit === 'scale' && !isStill) {
        style.scale = '0.8';
        animate(item, { scale: [1, 0.8] }, { spring: own });
      }
      if (window) {
        const [closed, whole] = window;
        style.clipPath = closed;
        startMotion(item, [{ property: 'clip-path', from: numbersIn(whole), to: closed }], {
          spring: own,
        });
      } else if (exit === 'expand' && !isStill) {
        style.height = '0px';
        if (surfaceOf(item) === item) style.overflow = 'clip';
        animate(item, { height: [box.height, 0] }, { spring: { ...own, damping: 1 } });
      }
      const finish = (settle: boolean) => {
        ghosts.delete(item);
        stopMotion(item, 'opacity', 'scale', 'clip-path', 'height');
        kept[i]!();
        // A framework may have put it elsewhere in the meantime.
        if (settle && item.parentElement === container) item.remove();
      };
      const ghost: Ghost = { scope: this, finish, ...(window && { whole: window[1] }) };
      ghosts.set(item, ghost);
      void fade.finished.then((ended) => {
        if (ended && ghosts.get(item) === ghost) finish(true);
      });
    });
  }

  /** An element that was leaving is back. It turns around from how it looks. */
  revive(item: HTMLElement) {
    const ghost = ghosts.get(item)!;
    const fade = takeMotion(item, 'opacity');
    const scale = takeMotion(item, 'scale');
    const clip = takeMotion(item, 'clip-path');
    const isPlaced = ghost.scope === this && isRendered(item);
    if (isPlaced) this.boxes.set(item, new Ruler(this.area).place(item));
    ghost.finish(false);
    // Its transitions would go on from the styles it had while it was leaving.
    const style = item.getAttribute('style');
    item.style.transition = 'none';
    const { opacity } = getComputedStyle(item);
    writeStyle(item, style);
    if (!isPlaced) return;
    owners.set(item, this);
    const back = (property: string, now: typeof fade, to: string) => {
      if (!now) return;
      const spring = property === 'opacity' ? 'default-effects' : 'default-spatial';
      const { values, velocities } = now;
      startMotion(item, [{ property, from: values, velocities, to }], {
        spring,
        ...(property === 'opacity' && { essential: true }),
      });
    };
    back('opacity', fade, opacity);
    back('scale', scale, '1');
    if (ghost.whole) back('clip-path', clip, ghost.whole);
  }
}

function writeStyle(element: Element, style: string | null) {
  if (style === null) element.removeAttribute('style');
  else element.setAttribute('style', style);
}

const pixels = (all: number[]) => all.map((n) => `${n.toFixed(2)}px`).join(' ');
const numbersIn = (text: string) => (text.match(/-?[\d.]+/g) ?? []).map(Number);

const hasShadow = (element: HTMLElement) =>
  getComputedStyle(surfaceOf(element)).boxShadow !== 'none';

/** The widths of the cells in a row. */
const cellsOf = (row: HTMLElement) =>
  [...row.children].filter((cell) => cell instanceof HTMLElement);
const widthsOf = (row: HTMLElement) =>
  cellsOf(row).map((cell) => cell.getBoundingClientRect().width);

/** A row outside of its table loses the widths of its columns. Give it a table of its own. */
function freezeRow(row: HTMLElement, widths: number[]) {
  const cells = cellsOf(row);
  const styles = cells.map((cell) => cell.getAttribute('style'));
  row.style.display = 'table';
  row.style.tableLayout = 'fixed';
  cells.forEach((cell, i) => {
    cell.style.boxSizing = 'border-box';
    cell.style.width = `${widths[i]}px`;
  });
  return () => cells.forEach((cell, i) => writeStyle(cell, styles[i]!));
}

/** The elements that a container lays out, also those in an element without a box. */
function elementsIn(container: Element, wrappers?: Element[]): HTMLElement[] {
  return [...container.children].flatMap((child) => {
    if (!(child instanceof HTMLElement || child instanceof SVGElement)) return [];
    if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(child.tagName)) return [];
    if (!isBoxless(child)) return [child as HTMLElement];
    wrappers?.push(child);
    return elementsIn(child, wrappers);
  });
}

/** Styles of a container that say where its children are. Its own size is not one of them. */
const PLACING =
  /^(--|display|flex-(direction|wrap)|grid|gap|(row|column)-|columns|justify|align|place|direction|padding|text-align|font|line-height|writing-mode)/;
/** The same for a child. It can be dragged with the others. */
const PLACED =
  /^(display|order|float|margin|(align|justify|place)-self|grid|flex|((min|max)-)?(width|height|(inline|block)-size)|aspect-ratio|padding|border|font|line-height)/;

/** Whether the `style` attribute has changed in something that counts. */
function isRestyled({ target, oldValue }: MutationRecord, names: RegExp) {
  const textOf = (style: CSSStyleDeclaration) =>
    [...style].map((name) => names.test(name) && name + style.getPropertyValue(name)).join();
  const before = document.createElement('div').style;
  before.cssText = oldValue ?? '';
  return textOf(before) !== textOf((target as HTMLElement).style);
}

/** Elements that are not defined, or have not rendered for the first time. */
const rawIn = (container: Element) =>
  container.querySelectorAll(':not(:defined)').length +
  [...container.querySelectorAll(':defined')].filter(
    (element) => (element as { hasUpdated?: boolean }).hasUpdated === false,
  ).length;

/** The same for one element, itself included. */
const rawOf = (element: Element) =>
  rawIn(element) +
  Number(
    !element.matches(':defined') || (element as { hasUpdated?: boolean }).hasUpdated === false,
  );

/** Sizes are being observed. */
let observing = false;

/** A container whose children glide after every change. */
class LiveScope extends LayoutScope {
  /** How many callers want it. */
  uses = 0;
  /** While a single change is under way, collects what the observer sees. */
  pending: MutationRecord[] | null = null;
  /** How many elements in it have no content yet. */
  #raw = 0;
  /** New children that were measured before all of their content was there, and how much was not. */
  readonly #unfinished = new Map<HTMLElement, number>();
  #releases: (() => void)[] = [];
  /** It has seen the container in the page. A ref in Lit gets it before that. */
  #isIn = false;
  /** Its content has not rendered, so nobody has seen it. It is measured after the first layout. */
  #isNew = false;
  #observed = new Set<Element>();
  /** What the observer has told the size of. */
  readonly #reported = new WeakSet<Element>();
  /** Everything around the container. A class out there can say how it is laid out. */
  #around = new Set<Node>();
  /** It knows the layout as it is at the end of this task. */
  #isFresh = false;
  /** Sizes that nobody looks at until the next frame. */
  #away = new Set<Element>();

  readonly #changes = new MutationObserver((records) => {
    if (active.get(this.container) !== this) return;
    if (this.pending) this.pending.push(...records);
    else if (records.some(this.#counts)) this.apply(records);
  });

  readonly #sizes = new ResizeObserver((entries) => {
    if (active.get(this.container) !== this) return;
    observing = true;
    this.#resized(entries);
    observing = false;
  });

  constructor(container: HTMLElement, options: LayoutOptions) {
    super(container, () => elementsIn(container), options);
    this.#raw = rawIn(container);
    if (!this.#raw || !container.isConnected) {
      this.#enter();
      this.#observe();
      return;
    }
    // To measure now, browsers would have to lay out a page that is not complete. With many
    // containers they would do so for each of them.
    this.#isNew = true;
    this.#changes.observe(container, { childList: true });
    this.#sizes.observe(container);
    // One without a size is not reported.
    requestAnimationFrame(() => requestAnimationFrame(() => this.#begin()));
  }

  /** The content is there. */
  #begin() {
    if (!this.#isNew) return;
    this.#isNew = false;
    if (active.get(this.container) !== this) return;
    this.#enter();
    this.#observe();
  }

  /**
   * Start over with the changes to look for. A container that is off the page lets go of everything
   * that was around it, which would keep it in memory if nobody calls `stop`.
   */
  #observe() {
    this.#changes.disconnect();
    this.#changes.observe(this.container, {
      childList: true,
      attributes: true,
      attributeOldValue: true,
    });
    for (const item of this.#observed) this.#observeItem(item);
    this.#sync();
  }

  #observeItem(item: Element) {
    if (item === this.area) return;
    this.#changes.observe(item, { attributeFilter: ['class', 'style'], attributeOldValue: true });
  }

  /** The container has come to the page. */
  #enter() {
    this.#leave();
    this.#isIn = this.container.isConnected;
    this.#raw = rawIn(this.container);
    this.record();
    // Leaving elements are positioned in the container, behind the others.
    this.#releases = [
      lend(this.area, 'position', 'relative', 'static'),
      lend(this.area, 'isolation', 'isolate', 'auto'),
      followScroll(this.container, this.follow),
    ];
  }

  #leave() {
    this.#isIn = false;
    for (const release of this.#releases.splice(0)) release();
  }

  end() {
    this.#isNew = false;
    this.#changes.disconnect();
    this.#sizes.disconnect();
    const leaving = [...this.container.children].filter((child) => ghosts.has(child));
    for (const child of leaving) ghosts.get(child)!.finish(true);
    this.#leave();
  }

  /**
   * While a page loads, elements get their definition and their first content. Nobody has seen the
   * layout without that. Returns whether some of them have got it since the last time.
   */
  #hasLoaded() {
    if (!this.#raw) return false;
    const before = this.#raw;
    this.#raw = rawIn(this.container);
    return this.#raw < before;
  }

  override isTaken(item: HTMLElement) {
    for (const scope of waiting) if (scope.boxes.has(item) || scope.owns(item)) return true;
    return false;
  }

  /** Whether a change can move the children. */
  readonly #counts = (record: MutationRecord) => {
    const { type, target, attributeName: name } = record;
    if (type === 'childList') return true;
    const isOwn = target === this.container;
    const isAround = this.#around.has(target);
    if (!isOwn && !isAround && !this.boxes.has(target as HTMLElement)) return false;
    // Pages write styles further out for all kinds of things, and for each frame.
    if (name === 'style') return !isAround && isRestyled(record, isOwn ? PLACING : PLACED);
    return !/^(aria-.*|role|tabindex)$/.test(name!);
  };

  /** A child has another size than before. This would only see it once the page is laid out. */
  flush(child: HTMLElement) {
    if (this.pending || this.#isNew) return;
    const records = this.#changes.takeRecords();
    if (records.some(this.#counts)) this.apply(records);
    else if (!this.#isFresh && (isResizing(child) || this.#isResized(child))) this.play();
  }

  override play(options = this.options) {
    super.play(options);
    for (const item of this.#unfinished.keys())
      if (!this.boxes.has(item)) this.#unfinished.delete(item);
    for (const item of this.boxes.keys()) {
      if (!unseen.has(item) && !this.#unfinished.has(item)) continue;
      const raw = rawOf(item);
      if (raw) this.#unfinished.set(item, raw);
      else this.#unfinished.delete(item);
    }
    // Many groups in it can change at the same time.
    this.#isFresh = true;
    queueMicrotask(() => (this.#isFresh = false));
  }

  #isResized(child: HTMLElement) {
    const box = this.boxes.get(child);
    const { offsetWidth, offsetHeight } = child;
    return (
      !!box && (Math.abs(offsetWidth - box.width) > 1 || Math.abs(offsetHeight - box.height) > 1)
    );
  }

  /** Somebody else has moved what is in it. */
  measure() {
    if (!this.#isNew) this.record();
  }

  /** Catch up with all that has changed, before the change that comes. */
  catchUp() {
    this.#begin();
    const records = this.#changes.takeRecords();
    if (records.some(this.#counts)) this.apply(records);
    else this.record();
  }

  override apply(records: MutationRecord[], options = this.options) {
    const { container } = this;
    if (this.#isNew) return;
    // Its content came together with it. Nothing was on screen before.
    if (!this.#isIn && container.isConnected) {
      this.#enter();
      this.#observe();
      return;
    }
    for (const { addedNodes, removedNodes } of records) {
      for (const node of [...addedNodes, ...removedNodes]) {
        const ghost = ghosts.get(node);
        if (!ghost) continue;
        // A framework brings back an element that was leaving, or puts it elsewhere.
        if (container.contains(node)) this.revive(node as HTMLElement);
        else ghost.finish(false);
      }
    }
    if (this.#hasLoaded()) this.record();
    super.apply(records, options);
    this.#changes.takeRecords(); // Our own changes.
    this.#sync();
  }

  override settled() {
    // An element that starts its way to a new size has its old one again. If that happens while
    // sizes are observed, browsers report a loop as an error of the page. So look away until the
    // next frame. The container can differ by a fraction of a pixel.
    if (!observing) return;
    const resized = [...this.boxes.keys()].filter(isResizing);
    if (!resized.length) return;
    this.lookAway([...resized, this.area]);
    for (const item of resized) active.get(item)?.lookAway([item]);
  }

  lookAway(items: Element[]) {
    for (const item of items) {
      this.#sizes.unobserve(item);
      this.#observed.delete(item);
      this.#away.add(item);
    }
    requestAnimationFrame(() => {
      this.#away.clear();
      if (active.get(this.container) === this) this.#sync();
    });
  }

  /** Observe what there is, also what is hidden. */
  #sync() {
    const wrappers: Element[] = [];
    const all = new Set<Element>([this.area, ...elementsIn(this.container, wrappers)]);
    for (const item of this.#observed) {
      if (all.has(item)) continue;
      this.#sizes.unobserve(item);
      this.#observed.delete(item);
    }
    for (const item of all) {
      if (this.#observed.has(item) || this.#away.has(item)) continue;
      this.#observed.add(item);
      this.#sizes.observe(item);
      this.#observeItem(item);
    }
    for (const wrapper of wrappers) this.#changes.observe(wrapper, { childList: true });
    this.#around.clear();
    for (let at = parentOf(this.container); at; at = parentOf(at)) {
      this.#around.add(at);
      this.#changes.observe(at, { attributes: true });
    }
  }

  #resized(entries: ResizeObserverEntry[]) {
    const { area, boxes } = this;
    // The change that is under way looks at everything at its end.
    if (this.pending) return;
    if (this.#isNew) return this.#begin();
    if (!this.container.isConnected) {
      if (!this.#releases.length) return;
      boxes.clear();
      this.#leave();
      this.#observe();
      return;
    }
    // The first layout, which a custom element has only after it has rendered its slot.
    if (!boxes.size) {
      this.#enter();
      this.#sync();
      return;
    }
    // The user resizes the window, or its scroll bar comes or goes: follow directly.
    if (this.#hasLoaded() || this.width !== area.clientWidth) {
      this.record();
      return;
    }
    let turned = false;
    const changed = entries.some(({ target }) => {
      if (target === area || ghosts.has(target)) return false;
      const box = boxes.get(target as HTMLElement);
      if (!box) return isRendered(target); // It was hidden.
      // People scroll, and the browser gets to know how large it really is.
      // Which content that is, Firefox only says after the first layout.
      const isKnown = !isLazy(target) || this.#reported.has(target);
      this.#reported.add(target);
      const wasSkipped = box.skipped;
      box.skipped = isSkipped(target);
      if (isResizing(target) || !this.#isResized(target as HTMLElement)) return false;
      if (isKnown && wasSkipped === box.skipped) return true;
      turned = true;
      return false;
    });
    // Custom elements render right after they are added. While a new child opens, its size does not
    // tell that there is more in it now.
    const isFilled = [...this.#unfinished].some(([item, raw]) => rawOf(item) < raw);
    if (changed || isFilled) this.play();
    // Something else in the layout has changed, such as the height of a row.
    else if (turned || entries.some(({ target }) => target === area)) this.record();
  }
}

/**
 * Animate the children of a container whenever their layout changes: when one is added, removed,
 * moved, hidden or resized, and when a class or another attribute of the container or of something
 * around it changes, or the layout in its `style`. Returns the function that stops it, which is what
 * React refs, Svelte attachments and similar hooks expect:
 *
 * ```ts
 * const stop = autoLayout(list);                             // anywhere
 * <ul ref={autoLayout}>                                      // React 19
 * <ul ref={(el) => autoLayout(el, { enter: 'scale' })}>      // with options
 * <ul {@attach autoLayout}>                                  // Svelte 5
 * ```
 *
 * A call for a container that has it already sets its options. So has one in the same task as
 * `stop`, which is what frameworks do when they render again: the motion goes on.
 *
 * The container should be a flex or grid container with `gap`, or have children without margins:
 * collapsing margins cannot be animated. Inline text and elements in it do not move either.
 */
export function autoLayout(container: HTMLElement | null, options: LayoutOptions = {}): () => void {
  if (!container) return () => {}; // The type of refs in React allows for it.
  const scope =
    active.get(container) ?? resting.get(container) ?? new LiveScope(container, options);
  scope.options = options;
  scope.uses++;
  resting.delete(container);
  active.set(container, scope);
  let isOn = true;
  return () => {
    if (!isOn) return;
    isOn = false;
    if (--scope.uses) return;
    active.delete(container);
    if (!container.isConnected) {
      scope.end();
      return;
    }
    resting.set(container, scope);
    queueMicrotask(() => {
      if (resting.get(container) !== scope) return;
      resting.delete(container);
      scope.end();
    });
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
 * the new one starts with the place, size, corners, colours, padding and font size of the old one.
 * It is above its siblings on its way, and below everything that is above the container.
 *
 * The change may be asynchronous, for frameworks that render later (`await tick()`). Load data
 * before the call: until the change is done, nothing in the container moves.
 */
export async function animateLayout(
  container: HTMLElement,
  change: () => unknown,
  { items, ...options }: AnimateLayoutOptions = {},
): Promise<void> {
  const live = items ? undefined : active.get(container);
  const list = () =>
    items ? [...container.querySelectorAll<HTMLElement>(items)] : elementsIn(container);
  const all: LayoutOptions = {
    ...(live ? live.options : { enter: 'fade', exit: 'none' }),
    ...options,
  };
  const owns = items
    ? (element: Element) => container.contains(element) && element.matches(items)
    : undefined;
  const scope = live ?? new LayoutScope(container, list, all, owns);
  let unfollow = () => {};
  if (live) {
    if (!live.pending) live.catchUp();
    live.pending ??= [];
  } else {
    scope.record();
    waiting.add(scope);
    unfollow = followScroll(container, scope.follow);
  }
  scope.isFixed = true;
  const shared = new Map<string, HTMLElement>();
  for (const [element, box] of scope.boxes) {
    const id = element.dataset.layoutId;
    if (id) shared.set(id, element);
    if ((id || all.resize !== false) && scope.passes(box) && !scope.looks.has(element))
      scope.looks.set(element, new Look(element));
  }

  try {
    await change();
    for (const element of list()) replace(scope, element, shared);
  } finally {
    waiting.delete(scope);
    unfollow();
    if (live) {
      const records = live.pending ?? [];
      live.pending = null;
      live.apply(records, all);
      scope.isFixed = false;
    }
  }
  if (live) return;
  scope.apply([], all);
  // Others that have to do with these elements need to know where they are: `autoLayout`, which has
  // left them alone, and changes that take longer.
  const homes = new Set<LiveScope | undefined>();
  for (const [item, box] of scope.boxes) {
    if (owners.get(item) === scope) owners.delete(item);
    homes.add(homeOf(item));
    for (const other of waiting) if (other.boxes.has(item)) other.boxes.set(item, box);
  }
  for (const home of homes) if (home && !home.pending) home.measure();
}

/** An element after a change that counts as another one from before it. */
function replace(scope: LayoutScope, element: HTMLElement, shared: Map<string, HTMLElement>) {
  const old = shared.get(element.dataset.layoutId ?? '');
  const box = old && scope.boxes.get(old);
  if (isTabHidden() || !box || old === element || !isRendered(element)) return;
  const isGone = !isRendered(old);
  // Two that are there all the time have nothing to do with each other.
  if (!isGone && scope.boxes.has(element)) return;
  scope.boxes.set(element, box);
  const look = scope.looks.get(old);
  scope.handed.set(element, motionOf(old, look));
  if (isGone) {
    scope.boxes.delete(old);
    scope.looks.delete(old);
    owners.delete(old);
  }
  if (look) {
    look.handOver(element);
    scope.looks.set(element, look);
  }
  // The children that are shared as well go on, the others fade in.
  for (const child of element.children) {
    if (child instanceof HTMLElement && shared.has(child.dataset.layoutId ?? '')) continue;
    const { opacity } = getComputedStyle(child);
    animate(child, { opacity: [0, opacity] }, { spring: 'default-effects', essential: true });
  }
}

// Container transform -----------------------------------------------------------------------------

/** The visible container of an element. Our own elements draw it on a part in their shadow. */
export const surfaceOf = (element: Element): HTMLElement =>
  (element.shadowRoot?.querySelector<HTMLElement>('.surface') ?? element) as HTMLElement;

/** Corner radius and colour of an element, as it appears. */
export function lookOf(element: HTMLElement): { radius: number; color: string } {
  const surface = surfaceOf(element);
  const { backgroundColor: color } = getComputedStyle(surface);
  return { radius: cornersOf(surface)[0]!, color };
}

/** The radii of all four corners in pixels, as they appear. */
function cornersOf(surface: HTMLElement): number[] {
  const [radii] = visualStyles(surface, ['border-radius'])[0]!.split('/');
  const [a = 0, b = a, c = a, d = b] = numbersIn(radii!);
  return [a, b, c, d];
}

/** A window over an element: the distance from its edges, then the radii of the corners. */
const windowOf = (numbers: number[]) => {
  const [inset, radii] = [numbers.slice(0, 4), numbers.slice(4)];
  return `inset(${pixels(inset)} round ${pixels(radii)})`;
};

/** An element between its own place and that of the one it comes from. */
function transformOf(element: HTMLElement, origin: HTMLElement | DOMRect) {
  const clip = takeMotion(element, 'clip-path');
  const move = takeMotion(element, 'translate');
  const { offsetWidth: width, offsetHeight: height } = element;
  const rect = element.getBoundingClientRect();
  const isElement = origin instanceof HTMLElement;
  const target = isElement ? surfaceOf(origin).getBoundingClientRect() : origin;
  // In the coordinates of the element, which can be in something that is scaled.
  const [sx, sy] = [scaleOf(rect.width, width), scaleOf(rect.height, height)];
  const left = (target.left - rect.left) / sx;
  const top = (target.top - rect.top) / sy;
  const [w, h] = [Math.min(target.width / sx, width), Math.min(target.height / sy, height)];
  // Cut a window of the size of the origin, as close to it as the element allows, then move it.
  const x = Math.min(Math.max(left, 0), width - w);
  const y = Math.min(Math.max(top, 0), height - h);
  const small = [y, width - x - w, height - y - h, x];
  const rest = inPixels(getComputedStyle(element).translate, width, height);
  const away = [
    rest[0] + left + (target.width / sx - w) / 2 - x,
    rest[1] + top + (target.height / sy - h) / 2 - y,
  ];
  return {
    /** What is on its way already, in the form it has here. */
    going: clip?.values.length === 8 ? { clip, move } : undefined,
    look: isElement ? lookOf(origin).color : undefined,
    small: [...small, ...(isElement ? cornersOf(surfaceOf(origin)) : [0, 0, 0, 0])],
    whole: [0, 0, 0, 0, ...cornersOf(surfaceOf(element))],
    away,
    rest,
  };
}

/**
 * Open a window over an element. Once it is open, the rest of the spring happens behind the edges. It
 * ends there if there is a shadow, which would be cut off, and which fades in from then on.
 */
function openWindow(
  element: HTMLElement,
  from: number[],
  to: string,
  spring: Spring,
  velocities: number[] = [],
): MotionHandle {
  const leg = { property: 'clip-path', from, to, velocities };
  const motion = startMotion(element, [leg], { spring });
  if (!hasShadow(element) || !isMoving(element, 'clip-path')) return motion;
  const paths = numbersIn(to).map((target, i) =>
    solveSpring(spring, from[i]! - target, velocities[i] ?? 0),
  );
  let duration = 0;
  while (duration < 1000 && paths.some((at) => at(duration / 1000)[0] > 0.5)) duration += 8;

  const surface = surfaceOf(element);
  stopMotion(surface, 'box-shadow');
  const { boxShadow } = getComputedStyle(surface);
  const options = { spring: 'slow-effects', delay: duration } as const;
  animate(surface, { boxShadow: ['none', boxShadow] }, options);

  let isOver = false;
  let isOpen = false;
  const finished = motion.finished.then((ended) => {
    isOver = true;
    return ended || isOpen;
  });
  element.animate(null, { duration }).finished.then(
    () => {
      if (isOver) return;
      isOpen = true;
      stopMotion(element, 'clip-path');
    },
    () => {},
  );
  return { finished, cancel: () => motion.cancel() };
}

const isTransparent = (color: string) => /^rgba\(.*, 0\)$|\/ 0\)$/.test(color);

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
  const shown = isMoving(element, 'opacity') ? getComputedStyle(element).opacity : 0;
  stopMotion(element, 'opacity');
  const { going, look, small, whole, away, rest } = transformOf(element, origin);
  const { opacity } = getComputedStyle(element);
  animate(element, { opacity: [shown, opacity] }, { spring: 'fast-effects', essential: true });
  if (look && !isTransparent(look) && !going) {
    const surface = surfaceOf(element);
    const { backgroundColor } = getComputedStyle(surface);
    animate(surface, { backgroundColor: [look, backgroundColor] }, { spring: 'slow-effects' });
  }
  const own = resolveSpring(element, spring);
  const open = openWindow(
    element,
    going?.clip.values ?? small,
    windowOf(whole),
    own,
    going?.clip.velocities,
  );
  const move = startMotion(
    element,
    [{ property: 'translate', from: away, ...goOn(going?.move), to: `${rest[0]}px ${rest[1]}px` }],
    { spring: own, sync: true },
  );
  return {
    finished: Promise.all([open.finished, move.finished]).then((all) => all.every(Boolean)),
    cancel() {
      open.cancel();
      move.cancel();
    },
  };
}

const goOn = (now?: { values: number[]; velocities: number[] }) =>
  now && { from: now.values, velocities: now.velocities };

/**
 * The way back: the element shrinks into another one. Hide it when `finished` resolves to `true`.
 * If `expandFrom` interrupts it, it turns around with its speed.
 */
export function collapseInto(
  element: HTMLElement,
  origin: HTMLElement | DOMRect,
  { spring = 'default-spatial' }: MotionOptions = {},
): MotionHandle {
  const { going, small, whole, away, rest } = transformOf(element, origin);
  const shape = startMotion(
    element,
    [
      { property: 'clip-path', from: whole, ...goOn(going?.clip), to: windowOf(small) },
      { property: 'translate', from: rest, ...goOn(going?.move), to: `${away[0]}px ${away[1]}px` },
    ],
    { spring },
  );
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
