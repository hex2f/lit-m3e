/**
 * Transitions between screens, on top of view transitions. The browser fades and moves pictures of
 * the old and new screen, so the content can be as heavy as it likes.
 */
import { prefersReducedMotion } from './motion.js';

/**
 * - `forward`, `backward`: one level deeper or back. A short slide with a fade.
 * - `next`, `previous`: between peers, such as tabs. Old and new slide together, without a fade.
 * - `top-level`: between the destinations of the navigation. Fades out, then in.
 */
export type PagePattern = 'forward' | 'backward' | 'next' | 'previous' | 'top-level';

export interface PageTransitionOptions {
  pattern?: PagePattern;
  /**
   * The part of the page that changes. Everything around it, such as a navigation bar, stays in
   * place. Default: the whole page.
   */
  region?: HTMLElement;
}

const NAME = 'm3e-page';

// Common transitions do not bounce, so these use the easing set and not the springs.
const css = `
::view-transition-group(${NAME}) { overflow: clip; animation-duration: 300ms; }
::view-transition-image-pair(${NAME}) { isolation: auto; }
::view-transition-old(${NAME}), ::view-transition-new(${NAME}) {
  height: 100%; object-fit: none; object-position: 0 0; mix-blend-mode: normal;
}
::view-transition-old(${NAME}) { animation: m3e-out 90ms cubic-bezier(0.3, 0, 1, 1) both; }
::view-transition-new(${NAME}) { animation: m3e-in 210ms 90ms cubic-bezier(0, 0, 0, 1) both; }
:root:active-view-transition-type(m3e-slide)::view-transition-old(${NAME}) {
  animation: m3e-out 90ms cubic-bezier(0.3, 0, 1, 1) both,
    m3e-shift-out 400ms cubic-bezier(0.2, 0, 0, 1) both;
}
:root:active-view-transition-type(m3e-slide)::view-transition-new(${NAME}) {
  animation: m3e-in 210ms 90ms cubic-bezier(0, 0, 0, 1) both,
    m3e-shift-in 400ms cubic-bezier(0.2, 0, 0, 1) both;
}
:root:active-view-transition-type(m3e-lateral)::view-transition-old(${NAME}) {
  animation: m3e-shift-out 500ms cubic-bezier(0.2, 0, 0, 1) both;
}
:root:active-view-transition-type(m3e-lateral)::view-transition-new(${NAME}) {
  animation: m3e-shift-in 500ms cubic-bezier(0.2, 0, 0, 1) both;
}
@keyframes m3e-out { to { opacity: 0; } }
@keyframes m3e-in { from { opacity: 0; } }
@keyframes m3e-shift-out { to { transform: translateX(calc(var(--m3e-page-shift) * -1)); } }
@keyframes m3e-shift-in { from { transform: translateX(var(--m3e-page-shift)); } }
`;

let sheet: CSSStyleSheet | undefined;
/** The transition on screen. Its end gives the region back its own name. */
let running: { transition: ViewTransition; clean: () => void } | undefined;

/**
 * Change the screen with one of the Material transition patterns.
 *
 * ```ts
 * await pageTransition(() => navigate('/settings'), { pattern: 'forward', region: main });
 * ```
 *
 * With reduced motion the slides become fades. Without support in the browser the screen just
 * changes. Another call in the middle ends the first one at once. Resolves when the new screen is in
 * place.
 */
export async function pageTransition(
  update: () => unknown,
  { pattern = 'top-level', region = document.documentElement }: PageTransitionOptions = {},
): Promise<void> {
  if (!document.startViewTransition || document.visibilityState === 'hidden') {
    await update();
    return;
  }
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets.push(sheet);
  }
  // Two regions with the same name would stop the transition, and so would none.
  running?.transition.skipTransition();
  running?.clean();

  const root = document.documentElement;
  const lateral = pattern === 'next' || pattern === 'previous';
  const back = pattern === 'backward' || pattern === 'previous';
  const rtl = getComputedStyle(region).direction === 'rtl';
  const shift = lateral ? region.clientWidth : 30;
  root.style.setProperty('--m3e-page-shift', `${back !== rtl ? -shift : shift}px`);
  const types: string[] = [];
  if (pattern !== 'top-level' && !prefersReducedMotion())
    types.push(lateral ? 'm3e-lateral' : 'm3e-slide');

  const own = region.style.viewTransitionName;
  region.style.viewTransitionName = NAME;
  const transition = document.startViewTransition({
    update: async () => void (await update()),
    types,
  });
  const clean = () => {
    if (running?.transition !== transition) return;
    running = undefined;
    region.style.viewTransitionName = own;
    root.style.removeProperty('--m3e-page-shift');
  };
  running = { transition, clean };
  transition.finished.then(clean, clean);
  transition.ready.catch(() => {}); // Skipped: the update still happened.
  await transition.updateCallbackDone;
}
