import { applyTheme, clearTheme, type ThemeColors, type ThemeVariant } from 'lit-m3e/theme';
import favicon from './favicon.svg?raw';

export interface Settings {
  /** Empty for the baseline colours. */
  source: string;
  variant: ThemeVariant;
  scheme: 'light' | 'dark' | 'auto';
  contrast: 'standard' | 'medium' | 'high' | 'auto';
  motion: 'expressive' | 'standard';
  dir: 'ltr' | 'rtl';
}

const defaults: Settings = {
  source: '',
  variant: 'tonal-spot',
  scheme: 'auto',
  contrast: 'auto',
  motion: 'expressive',
  dir: 'ltr',
};

const KEY = 'lit-m3e-docs';
const root = document.documentElement;

function load(): Settings {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...defaults };
  }
}

export const settings = load();
export const isDefault = () =>
  Object.entries(defaults).every(([key, value]) => settings[key as keyof Settings] === value);

const listeners = new Set<() => void>();
/** Returns a function that ends it. */
export const onSettings = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
const standardIcon = icon?.href;

/**
 * The icon in the tab has the colour of the theme. If it is the one for light or for dark is up to
 * the system and not to the site, like the colour of the tab around it.
 */
function paintIcon(primary?: ThemeColors[string]) {
  if (!icon) return;
  icon.href = primary
    ? `data:image/svg+xml,${encodeURIComponent(
        favicon.replace('#6750a4', primary.light).replace('#d0bcff', primary.dark),
      )}`
    : standardIcon!;
}

let latest = 0;

async function apply(crossfade: boolean) {
  const turn = ++latest;
  const { source, variant, scheme, contrast, motion, dir } = settings;
  const set = (name: string, value: string, standard: string) => {
    if (value === standard) delete root.dataset[name];
    else root.dataset[name] = value;
  };
  set('theme', scheme, 'auto');
  set('contrast', contrast, 'auto');
  set('motion', motion, 'expressive');
  root.dir = dir;
  let colors: ThemeColors | undefined;
  if (source) colors = await applyTheme(root, { source, variant, crossfade });
  else await clearTheme(root, { crossfade });
  if (turn === latest) paintIcon(colors?.['primary']);
}

export async function change(values: Partial<Settings>) {
  Object.assign(settings, values);
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Private windows may not allow it. The settings then last until the page closes.
  }
  for (const listener of listeners) listener();
  const colorsChange = 'source' in values || 'variant' in values || 'contrast' in values;
  await apply(colorsChange);
}

export const reset = () => change(defaults);

await apply(false);
