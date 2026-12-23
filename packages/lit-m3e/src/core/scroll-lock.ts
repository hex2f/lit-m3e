/**
 * Keeps the page from scrolling. It gets its scrolling back when nothing holds it any more, and no
 * view transition runs: WebKit crashes if a page starts to scroll while the pictures move.
 *
 * Where the scroll bar takes up room, its place stays free, so that nothing jumps. Nothing can be
 * drawn over that strip, not even a scrim. Only the colour of the page reaches it. So that one gets
 * as dark as the scrim makes the page, and the page gets a layer with its real colour.
 */

let locks = 0;
/** Takes the lock off, as long as it is there. */
let unlock: (() => void) | undefined;
/** Mixes the colour of the page with that of a scrim, if the page has a strip. */
let tint: { color: string; opacity: number; update(): void } | undefined;
/** Popups that lock the page. */
const popups = new Set<Element>();
/** Sees when a scrim gets lighter, because its sheet is dragged away. */
let drags: MutationObserver | undefined;
let nextFrame = 0;
/** The transition of `pageTransition`, for browsers that do not say which one is active. */
let own: ViewTransition | null = null;

export function keepTransition(transition: ViewTransition) {
  own = transition;
  const forget = () => {
    if (own === transition) own = null;
  };
  transition.finished.then(forget, forget);
}

// Safari got `activeViewTransition` in 26.2, long after view transitions.
const activeTransition = () =>
  'activeViewTransition' in document ? document.activeViewTransition : own;

function release(last?: ViewTransition) {
  if (locks || !unlock) return;
  const active = activeTransition();
  if (active && active !== last) {
    const next = () => release(active);
    active.finished.then(next, next);
    return;
  }
  unlock();
  unlock = undefined;
}

/** Change styles of an element. Returns what puts the old ones back. */
function put(element: HTMLElement, styles: Record<string, string>) {
  const { style } = element;
  const before = Object.keys(styles).map((name) => [name, style.getPropertyValue(name)] as const);
  for (const [name, value] of Object.entries(styles)) style.setProperty(name, value);
  return () => {
    for (const [name, value] of before) style.setProperty(name, value);
    if (!style.length) element.removeAttribute('style');
  };
}

/** Where the background of the page comes from: the root, or the body if the root has none. */
function findCanvas() {
  const { body, documentElement: root } = document;
  const { backgroundColor, backgroundImage } = getComputedStyle(root);
  if (backgroundImage !== 'none') return null;
  if (backgroundColor !== 'rgba(0, 0, 0, 0)') return root;
  return getComputedStyle(body).backgroundImage === 'none' ? body : null;
}

/** Darken the strip with everything that darkens the page. */
function tintStrip(canvas: HTMLElement): () => void {
  const removeLayer = put(canvas, {
    'background-image': 'none',
    'background-position': '0 0',
    'background-repeat': 'repeat-y',
    'background-size': '100% 100%',
  });
  // It has no start, and begins with the colour that the page has at any time. It ends on its way
  // to that of the scrim. It is over at once, as others may wait for everything that moves.
  const mix = canvas.animate([], { duration: 1, iterations: 0, fill: 'both' });
  const effect = mix.effect as KeyframeEffect;
  const update = () => {
    const { color, opacity } = tint!;
    effect.setKeyframes([{ backgroundColor: color }]);
    effect.updateTiming({ iterations: opacity });
    mix.currentTime = 2;
  };
  tint = { color: '#000', opacity: 0, update };

  const match = () => {
    effect.updateTiming({ iterations: 0 });
    const layer = `linear-gradient(${getComputedStyle(canvas).backgroundColor} 0 0)`;
    update();
    if (canvas.style.backgroundImage !== layer) canvas.style.backgroundImage = layer;
  };
  match();
  // The page can get another theme in the meantime.
  const listeners = new AbortController();
  const { signal } = listeners;
  const themes = new MutationObserver(match);
  for (const element of [document.documentElement, document.body]) {
    themes.observe(element, { attributes: true });
    element.addEventListener('transitionend', match, { signal });
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', match, { signal });

  drags = new MutationObserver(followScrim);
  return () => {
    listeners.abort();
    themes.disconnect();
    drags?.disconnect();
    tint = undefined;
    mix.cancel();
    removeLayer();
  };
}

function shade() {
  nextFrame = 0;
  if (!tint) return;
  let light = 1;
  let isMoving = false;
  for (const popup of popups) {
    const scrim = popup.querySelector('.scrim');
    if (!scrim) continue;
    const { backgroundColor, display, opacity } = getComputedStyle(scrim);
    if (display === 'none') continue;
    light *= 1 - Number(opacity);
    isMoving ||= scrim.getAnimations().length > 0;
    tint.color = backgroundColor;
  }
  tint.opacity = 1 - light;
  tint.update();
  if (isMoving) followScrim();
}

/** The scrim of a popup that locks the page moves. */
export function followScrim() {
  if (tint) nextFrame ||= requestAnimationFrame(shade);
}

/** Whether the page has the free place of a scroll bar, for as long as it is locked. */
export const hasStrip = () => tint !== undefined;

function hold() {
  const root = document.documentElement;
  const styles: Record<string, string> = { overflow: 'hidden' };
  if (root.clientWidth < innerWidth) styles['scrollbar-gutter'] = 'stable';
  const undo = [put(root, styles)];
  // The page itself can ask for the free place, also without a scroll bar.
  const strip = innerWidth - root.offsetWidth;
  const canvas = strip > 3 && strip < 40 ? findCanvas() : null;
  if (canvas) undo.unshift(tintStrip(canvas));
  unlock = () => undo.forEach((back) => back());
}

/** Hold the page, or let it go. With the popup that does it, if it has a scrim. */
export function lockScroll(on: boolean, popup?: Element) {
  locks += on ? 1 : -1;
  if (on && !unlock) hold();
  if (popup && on) {
    popups.add(popup);
    drags?.observe(popup, { attributeFilter: ['style'], subtree: true });
  } else if (popup) {
    popups.delete(popup);
    followScrim();
  }
  if (!on) release();
}
