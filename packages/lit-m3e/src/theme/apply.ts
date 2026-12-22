import {
  createTheme,
  themeProperties,
  type ColorOptions,
  type ThemeColors,
  type ThemeContrast,
} from './colors.js';

export interface ApplyThemeOptions extends ColorOptions {
  /** Default: what is set around the target with `data-contrast`, else the system's preference. */
  contrast?: ThemeContrast;
  /**
   * Fade from the old colours to the new ones. The browser fades between pictures of the page, so
   * the price does not depend on what is on it. It does not take clicks for that quarter of a
   * second.
   */
  crossfade?: boolean;
}

export const moreContrast =
  typeof matchMedia === 'function' ? matchMedia('(prefers-contrast: more)') : null;

/** The contrast that an element without an own setting should have. */
export function contrastAround(element: Element): ThemeContrast {
  for (let at: Element | undefined = element; at;) {
    const found: Element | null = at.closest('[data-contrast], m3e-theme[contrast]');
    if (found) {
      const level = found.getAttribute('data-contrast') ?? found.getAttribute('contrast');
      return level === 'medium' || level === 'high' ? level : 'standard';
    }
    const root: Node = at.getRootNode();
    at = root instanceof ShadowRoot ? root.host : undefined;
  }
  return moreContrast?.matches ? 'high' : 'standard';
}

let changes: (() => void)[] | undefined;
let changed = Promise.resolve();

/** Fade between before and after a change. Changes of the same moment share one fade. */
export function crossfade(change: () => void): Promise<void> {
  if (!document.startViewTransition) {
    change();
    return Promise.resolve();
  }
  if (!changes) {
    const all: (() => void)[] = (changes = []);
    const transition = document.startViewTransition(() => {
      changes = undefined;
      for (const run of all) run();
    });
    // Both reject if another transition takes over. The change happens anyway.
    transition.ready.catch(() => {});
    transition.finished.catch(() => {});
    changed = transition.updateCallbackDone;
  }
  changes.push(change);
  return changed;
}

const applied = new WeakMap<HTMLElement, string[]>();
const latest = new WeakMap<HTMLElement, object>();

function write(target: HTMLElement, colors: ThemeColors) {
  const properties = themeProperties(colors);
  for (const name of applied.get(target) ?? []) target.style.removeProperty(name);
  for (const [name, value] of properties) target.style.setProperty(name, value);
  applied.set(
    target,
    properties.map(([name]) => name),
  );
}

/**
 * Dynamic colour: give a part of the page, or all of it, a scheme made from one colour or a picture.
 *
 * ```ts
 * await applyTheme(document.documentElement, { source: '#006a6a', variant: 'expressive' });
 * await applyTheme(player, { source: cover, variant: 'content' }); // cover: an <img>
 * ```
 *
 * It sets the custom properties `--md-sys-color-*` on the target, each for light and dark, so
 * `data-theme` and the system's setting keep working. The last call wins, even if an earlier one
 * takes longer.
 */
export async function applyTheme(
  target: HTMLElement,
  { crossfade: fade = false, contrast, ...options }: ApplyThemeOptions,
): Promise<ThemeColors> {
  const ticket = {};
  latest.set(target, ticket);
  const colors = await createTheme({ ...options, contrast: contrast ?? contrastAround(target) });
  if (latest.get(target) !== ticket) return colors;
  if (fade) await crossfade(() => write(target, colors));
  else write(target, colors);
  return colors;
}

/** Take back what `applyTheme` has set. */
export function clearTheme(target: HTMLElement) {
  latest.delete(target);
  write(target, {});
}
