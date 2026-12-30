import {
  createTheme,
  themeProperties,
  type ColorOptions,
  type ThemeColors,
  type ThemeContrast,
} from './colors.js';

export interface ApplyThemeOptions extends ColorOptions {
  /**
   * Default: what is set around the target with `data-contrast`, else the system's preference. Call
   * it again after a change of these.
   */
  contrast?: ThemeContrast;
  /**
   * Fade from the old colours to the new ones. The browser fades between pictures of the page, so
   * the price does not depend on what is on it. It does not take clicks for that quarter of a
   * second.
   */
  crossfade?: boolean;
}

const moreContrast =
  typeof matchMedia === 'function' ? matchMedia('(prefers-contrast: more)') : null;

/** What the colours of an element are made from. */
export const origins = new WeakMap<Element, ColorOptions>();

/** What an element inherits from. */
export const parentOf = (element: Element): Element | undefined =>
  element.assignedSlot ??
  element.parentElement ??
  (element.getRootNode() as Partial<ShadowRoot>).host;

function* pathOf(element: Element | undefined) {
  for (let at = element; at; at = parentOf(at)) yield at;
}

/** The contrast that counts for an element. */
export function contrastAround(element: Element | undefined): ThemeContrast {
  for (const at of pathOf(element)) {
    const level =
      at.getAttribute('data-contrast') ??
      (at.localName === 'm3e-theme' ? at.getAttribute('contrast') : null) ??
      origins.get(at)?.contrast;
    if (typeof level === 'number' || level === 'medium' || level === 'high') return level;
    if (level) return 'standard';
  }
  return moreContrast?.matches ? 'high' : 'standard';
}

/** What the colours around an element are made from, unless they come from the stylesheet. */
export function originAround(element: Element | undefined): ColorOptions | undefined {
  for (const at of pathOf(element)) {
    if (origins.has(at)) return origins.get(at);
    if (at.matches('[data-contrast], [data-palette]')) break;
  }
  return undefined;
}

const followers = new Map<Element, () => void>();
let isWatching = false;

/** Call back when something changes around an element that its colours can depend on. */
export function follow(element: Element, callback: () => void) {
  followers.set(element, callback);
  if (isWatching) return;
  isWatching = true;
  const root = document.documentElement;
  const tell = () => announce(root);
  moreContrast?.addEventListener('change', tell);
  new MutationObserver(tell).observe(root, { attributeFilter: ['data-contrast', 'data-palette'] });
}

export const unfollow = (element: Element) => followers.delete(element);

/** Tell what is in an element that the colours there have changed. */
export function announce(element: Element) {
  for (const [follower, callback] of followers) {
    if (follower !== element && [...pathOf(follower)].includes(element)) callback();
  }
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
  const change = () => {
    write(target, colors);
    origins.set(target, contrast === undefined ? options : { ...options, contrast });
    announce(target);
  };
  if (fade) await crossfade(change);
  else change();
  return colors;
}

/** Take back what `applyTheme` has set. At once, or with the same fade. */
export function clearTheme(
  target: HTMLElement,
  { crossfade: fade = false }: Pick<ApplyThemeOptions, 'crossfade'> = {},
): Promise<void> {
  const ticket = {};
  latest.set(target, ticket);
  const change = () => {
    // A fade starts a moment later. There can be new colours by then.
    if (latest.get(target) !== ticket) return;
    write(target, {});
    if (origins.delete(target)) announce(target);
  };
  if (fade) return crossfade(change);
  change();
  return Promise.resolve();
}
