/**
 * Transitions between screens, on top of view transitions. The browser fades and moves pictures of
 * the old and new screen, so the content can be as heavy as it likes.
 */
import { prefersReducedMotion } from './motion.js';
import { keepTransition, lockScroll } from './scroll-lock.js';

/**
 * - `forward`, `backward`: one level deeper or back. A short slide with a fade.
 * - `next`, `previous`: between peers, such as tabs. Old and new slide together, without a fade.
 * - `top-level`: between the destinations of the navigation. Fades out, then in.
 */
export type PagePattern = 'forward' | 'backward' | 'next' | 'previous' | 'top-level';

export interface PageTransitionOptions {
  pattern?: PagePattern;
  /**
   * The part of the page that changes. Everything around it and on top of it stays in place, such
   * as an app bar or a navigation bar. The region itself has to stay in the page: change what is in
   * it. Default: the whole page.
   */
  region?: HTMLElement;
}

const PAGE = 'm3e-page';

// Common transitions do not bounce, so these use the easing set and not the springs.
const FADE = [
  'm3e-out 90ms cubic-bezier(0.3, 0, 1, 1) both',
  'm3e-in 210ms 90ms cubic-bezier(0, 0, 0, 1) both',
];
const slide = (ms: number) =>
  ['out', 'in'].map((way) => `m3e-shift-${way} ${ms}ms cubic-bezier(0.2, 0, 0, 1) both`);

interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const parentOf = (element: Element): Element | null =>
  element.assignedSlot ??
  element.parentElement ??
  (element.getRootNode() as Partial<ShadowRoot>).host ??
  null;

const overlap = (a: Area, b: Area): Area => ({
  left: Math.max(a.left, b.left),
  top: Math.max(a.top, b.top),
  right: Math.min(a.right, b.right),
  bottom: Math.min(a.bottom, b.bottom),
});

function windowArea(): Area {
  const { clientWidth, clientHeight } = document.documentElement;
  return { left: 0, top: 0, right: clientWidth, bottom: clientHeight };
}

/** The part of the window in which an element can be seen: no container cuts it off there. */
function sightOf(element: Element): Area {
  let sight = windowArea();
  for (let at = parentOf(element); at && at !== document.body; at = parentOf(at)) {
    const { overflow, display } = getComputedStyle(at);
    if (overflow === 'visible' || display === 'contents') continue;
    const box = at.getBoundingClientRect();
    const [left, top] = [box.left + at.clientLeft, box.top + at.clientTop];
    const [right, bottom] = [left + at.clientWidth, top + at.clientHeight];
    sight = overlap(sight, { left, top, right, bottom });
  }
  return sight;
}

/** An element and everything that it is in. */
function pathOf(element: Element): Set<Element> {
  const path = new Set<Element>();
  for (let at: Element | null = element; at; at = parentOf(at)) path.add(at);
  return path;
}

/** Places to look at, closer to each other than the sides of anything that can be pressed. */
const places = (end: number, ...edges: number[]) => [
  ...Array.from({ length: Math.ceil(end / 48) }, (_, i) => i * 48 + 1),
  ...edges.filter((edge) => edge > 0 && edge < end),
];

/**
 * What can be seen around the region, such as bars and buttons that float: everything, and what
 * covers a part of the region.
 */
function look(region: Element, area: Area) {
  const seen = new Set<HTMLElement>();
  const covers = new Set<HTMLElement>();
  const outermost = new Map<Element | null, HTMLElement | undefined>();
  const around = pathOf(region);
  const { right, bottom } = windowArea();
  const columns = places(right, area.left + 1, area.right - 1);
  for (const y of places(bottom, area.top + 1, area.bottom - 1)) {
    for (const x of columns) {
      let at = document.elementFromPoint(x, y);
      while (at?.shadowRoot && around.has(at)) {
        const inner = at.shadowRoot.elementFromPoint(x, y);
        if (!inner || !at.shadowRoot.contains(inner)) break;
        at = inner;
      }
      if (!outermost.has(at)) outermost.set(at, outermostOf(at, region, around));
      const found = outermost.get(at);
      if (!found) continue;
      seen.add(found);
      if (x > area.left && x < area.right && y > area.top && y < area.bottom) covers.add(found);
    }
  }
  return { seen, covers };
}

/** The outermost element with a box, or the one that is above the whole page. */
function outermostOf(at: Element | null, region: Element, around: Set<Element>) {
  let found: HTMLElement | undefined;
  for (; at && !around.has(at); at = parentOf(at)) {
    if (!(at instanceof HTMLElement) || getComputedStyle(at).display === 'contents') continue;
    found = at;
    if (at.matches(':modal, :popover-open')) return found;
  }
  return at === region ? undefined : found;
}

/** What came with the new screen and floats, next to the region or next to what that is in. */
function addedNextTo(region: Element, before: Set<HTMLElement>): HTMLElement[] {
  const around = pathOf(region);
  return [...around]
    .flatMap((at) => [...(at.parentNode?.children ?? [])])
    .filter((at): at is HTMLElement => at instanceof HTMLElement && !around.has(at))
    .filter((at) => !before.has(at) && getComputedStyle(at).position !== 'static');
}

/** A transition, and what it has changed in the page. */
interface Run {
  transition?: ViewTransition;
  names: Map<Element, string>;
  /** Rules for elements in shadow roots. */
  rules: string;
  undo: (() => void)[];
}

/** WebKit crashes if a page that fits the window grows out of it while the pictures move. */
function holdShortPage(run: Run) {
  const { scrollHeight, clientHeight } = document.documentElement;
  if (!('GestureEvent' in window) || scrollHeight > clientHeight) return;
  lockScroll(true);
  run.undo.push(() => lockScroll(false));
}

let running: Run | undefined;
let sheet: CSSStyleSheet | undefined;

/** Give an element a picture of its own in the transition. */
function setName(run: Run, element: HTMLElement, name: string, isCover = false) {
  run.names.set(element, name);
  // The name of the region puts it on the same level as what floats, which has to stay above it.
  const order = isCover && getComputedStyle(element).zIndex === 'auto' ? '1' : '';
  let root = element.getRootNode();
  if (!(root instanceof ShadowRoot)) {
    const { style } = element;
    const { viewTransitionName, zIndex } = style;
    style.viewTransitionName = name;
    if (order) style.zIndex = order;
    run.undo.push(() => {
      style.viewTransitionName = viewTransitionName;
      if (order) style.zIndex = zIndex;
      if (!style.length) element.removeAttribute('style');
    });
    return;
  }
  // A name that is given inside of a shadow root does not count for the page. As a part it can get
  // one from outside, if every host on the way hands the part on.
  const add = (to: Element, attribute: string, separator: string) => {
    const before = to.getAttribute(attribute);
    to.setAttribute(attribute, before ? before + separator + name : name);
    run.undo.push(() => {
      if (before === null) to.removeAttribute(attribute);
      else to.setAttribute(attribute, before);
    });
  };
  add(element, 'part', ' ');
  for (;;) {
    const { host } = root as ShadowRoot;
    root = host.getRootNode();
    if (!(root instanceof ShadowRoot)) break;
    add(host, 'exportparts', ', ');
  }
  run.rules += `::part(${name}) { view-transition-name: ${name}; ${order && 'z-index: 1;'} }\n`;
}

function clean(run: Run | undefined) {
  if (!run || run !== running) return;
  running = undefined;
  for (const undo of run.undo.toReversed()) undo();
  sheet?.replaceSync('');
}

/**
 * Change the screen with one of the Material transition patterns.
 *
 * ```ts
 * await pageTransition(() => navigate('/settings'), { pattern: 'forward', region: main });
 * ```
 *
 * The page can scroll in `update`: the old screen leaves from where it was, and the new one comes
 * in where it will be. With reduced motion the slides become fades. Without support in the browser
 * the screen just changes. Another call in the middle ends the first one at once. Resolves when the
 * new screen is in place.
 */
export async function pageTransition(
  update: () => unknown,
  { pattern = 'top-level', region = document.documentElement }: PageTransitionOptions = {},
): Promise<void> {
  if (!document.startViewTransition || document.visibilityState === 'hidden') {
    await update();
    return;
  }
  // Two regions with the same name would stop the transition, and so would none.
  running?.transition?.skipTransition();
  clean(running);
  if (!sheet) document.adoptedStyleSheets.push((sheet = new CSSStyleSheet()));

  const isPage = region === document.documentElement;
  const run: Run = (running = { names: new Map(), rules: '', undo: [] });
  const visibleArea = () => overlap(sightOf(region), region.getBoundingClientRect());
  const nameCover = (cover: HTMLElement) => {
    const name = `m3e-above-${run.names.size}`;
    setName(run, cover, name, true);
    return name;
  };

  const before = region.getBoundingClientRect();
  const isRtl = getComputedStyle(region).direction === 'rtl';
  let seen = new Set<HTMLElement>();
  if (!isPage) {
    const found = look(region, visibleArea());
    found.covers.forEach(nameCover);
    ({ seen } = found);
    const root = region.getRootNode();
    // What is around the region goes on by itself, with its own motion. Not every browser takes a
    // name from deeper down: there the whole page fades.
    if (!(root instanceof ShadowRoot && root.host.getRootNode() instanceof ShadowRoot))
      setName(run, document.documentElement, 'none');
  }
  setName(run, region, PAGE);
  if (run.rules) sheet.replaceSync(run.rules);

  const isLateral = pattern === 'next' || pattern === 'previous';
  const slides = pattern !== 'top-level' && !prefersReducedMotion();
  const isBack = pattern === 'backward' || pattern === 'previous';
  const side = isBack !== isRtl ? -1 : 1;
  // What only fades has a slide too, over no distance. Far down a long page, Chromium does not paint
  // the picture of a region if no transform is animated: the screen would be empty for that long.
  const shifts = slide(!slides ? 300 : isLateral ? 500 : 400);
  const [out, into] = slides && isLateral ? shifts : FADE.map((fade, i) => `${fade}, ${shifts[i]}`);

  /** Where the pictures are. Everything in pixels of the region, which can be scaled. */
  const css = () => {
    const after = region.isConnected ? region.getBoundingClientRect() : before;
    const scale = after.width / region.offsetWidth || 1;
    const px = (n: number) => `${n / scale}px`;
    const shift = slides ? side * (isLateral ? after.width : 30 * scale) : 0;
    const sight = sightOf(region);
    // A slide stays in the region, and nothing shows where a container would cut it off.
    const area = slides
      ? overlap(sight, { ...sight, left: after.left, right: after.right })
      : sight;
    // From the top left corner: the region can still get another size, as its content renders.
    const inset = [
      px(area.top - after.top),
      `calc(100% - ${px(area.right - after.left)})`,
      `calc(100% - ${px(area.bottom - after.top)})`,
      px(area.left - after.left),
    ];
    return `
      @keyframes m3e-out { to { opacity: 0; } }
      @keyframes m3e-in { from { opacity: 0; } }
      @keyframes m3e-shift-out { to { transform: translateX(${px(-shift)}); } }
      @keyframes m3e-shift-in { from { transform: translateX(${px(shift)}); } }
      ::view-transition { pointer-events: none; }
      ::view-transition-group(${PAGE}) { animation: none; }
      ::view-transition-image-pair(${PAGE}) { isolation: auto; }
      ::view-transition-old(${PAGE}) { mix-blend-mode: normal; animation: ${out}; }
      ::view-transition-new(${PAGE}) { mix-blend-mode: normal; animation: ${into}; }
      ${
        isPage
          ? ''
          : `
      ::view-transition-group(${PAGE}) { clip-path: inset(${inset.join(' ')}); }
      ::view-transition-old(${PAGE}) {
        inset: ${px(before.top - after.top)} auto auto ${px(before.left - after.left)};
        width: ${px(before.width)};
        height: ${px(before.height)};
      }`
      }`;
  };

  run.transition = document.startViewTransition(async () => {
    await update();
    if (running !== run) return;
    let still = '';
    if (!isPage) {
      const { left, top, right, bottom } = visibleArea();
      const isOver = (cover: HTMLElement) => {
        const box = cover.getBoundingClientRect();
        return box.right > left && box.left < right && box.bottom > top && box.top < bottom;
      };
      for (const cover of addedNextTo(region, seen)) if (isOver(cover)) nameCover(cover);
      // What was next to the region, and is above it after scrolling, does not fade in.
      for (const cover of seen) {
        if (run.names.has(cover) || !isOver(cover)) continue;
        still += `::view-transition-new(${nameCover(cover)}) { animation: none; }\n`;
      }
    }
    sheet!.replaceSync(run.rules + css() + still);
    holdShortPage(run);
  });
  keepTransition(run.transition);
  run.transition.finished.catch(() => {}).then(() => clean(run));
  run.transition.ready.catch(() => {}); // Skipped: the update still happened.
  await run.transition.updateCallbackDone;
}
