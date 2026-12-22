/**
 * Keeps the page from scrolling. It gets its scrolling back when nothing holds it any more, and no
 * view transition runs: WebKit crashes if a page starts to scroll while the pictures move.
 */

let locks = 0;
/** The styles from before the lock, as long as it is there. */
let unlocked: { overflow: string; gutter: string } | undefined;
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
  if (locks || !unlocked) return;
  const active = activeTransition();
  if (active && active !== last) {
    const next = () => release(active);
    active.finished.then(next, next);
    return;
  }
  const { style } = document.documentElement;
  style.overflow = unlocked.overflow;
  style.scrollbarGutter = unlocked.gutter;
  unlocked = undefined;
}

/** Hold the page, or let it go. Without a jump when its scroll bar goes away. */
export function lockScroll(on: boolean) {
  locks += on ? 1 : -1;
  if (!on) {
    release();
  } else if (!unlocked) {
    const { style, clientWidth } = document.documentElement;
    unlocked = { overflow: style.overflow, gutter: style.scrollbarGutter };
    if (clientWidth < innerWidth) style.scrollbarGutter = 'stable';
    style.overflow = 'hidden';
  }
}
