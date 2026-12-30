import { applyTheme, clearTheme, type ThemeVariant } from 'lit-m3e/theme';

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

async function apply(crossfade: boolean) {
  const { source, variant, scheme, contrast, motion, dir } = settings;
  const set = (name: string, value: string, standard: string) => {
    if (value === standard) delete root.dataset[name];
    else root.dataset[name] = value;
  };
  set('theme', scheme, 'auto');
  set('contrast', contrast, 'auto');
  set('motion', motion, 'expressive');
  root.dir = dir;
  if (source) await applyTheme(root, { source, variant, crossfade });
  else await clearTheme(root, { crossfade });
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
