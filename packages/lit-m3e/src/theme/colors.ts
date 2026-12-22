/**
 * Dynamic colour: a whole scheme from one source colour or a picture. The algorithms come from the
 * Material Color Utilities, which are only loaded when a scheme is asked for.
 */
import { isServer } from 'lit';

/**
 * How the scheme uses the source colour.
 *
 * - `tonal-spot`: calm, with a hint of the source. The usual choice.
 * - `neutral`: almost without colour.
 * - `vibrant`: the source at its most colourful.
 * - `expressive`: playful, with other hues than the source.
 * - `fidelity`, `content`: stay close to the source itself, for a brand or next to a picture.
 * - `rainbow`, `fruit-salad`: playful, on neutral surfaces or on surfaces with the source colour.
 * - `monochrome`: black, white and greys.
 */
export type ThemeVariant =
  | 'tonal-spot'
  | 'neutral'
  | 'vibrant'
  | 'expressive'
  | 'fidelity'
  | 'content'
  | 'rainbow'
  | 'fruit-salad'
  | 'monochrome';

/** `medium` has at least 3:1, `high` 7:1 where it matters. A number from -1 to 1 is in between. */
export type ThemeContrast = 'standard' | 'medium' | 'high' | number;

/** A picture on the page, or anything else that can be drawn on a canvas. */
export type ThemeImage = Exclude<CanvasImageSource, VideoFrame>;

export interface CustomColor {
  color: string;
  /** Move the hue a little towards the source, so that it fits in. Default: `true`. */
  harmonize?: boolean;
}

export interface ColorOptions {
  /**
   * The colour, or the picture to take it from. Any CSS colour, on a server only hexadecimal ones.
   * A picture of another site has to be loaded with `crossorigin`.
   */
  source: string | ThemeImage;
  /** Default: `tonal-spot`. */
  variant?: ThemeVariant;
  /** Default: `standard`. */
  contrast?: ThemeContrast;
  /**
   * Version of the colour specification. `2025` belongs to Material 3 Expressive: more colour in
   * containers, more distance between surfaces. `2021` has the tones of the baseline scheme and of
   * the design kit. Variants that `2025` does not cover use `2021`. Default: `2025`.
   */
  spec?: '2021' | '2025';
  /** Colours to use for a group instead of the ones derived from the source, such as a brand's. */
  keyColors?: Partial<
    Record<'primary' | 'secondary' | 'tertiary' | 'neutral' | 'neutralVariant' | 'error', string>
  >;
  /**
   * Colours with a meaning of their own. `{ success: '#146c2e' }` adds the roles `success`,
   * `on-success`, `success-container` and `on-success-container`.
   */
  custom?: Record<string, string | CustomColor>;
}

/** Hexadecimal colours by role, such as `on-primary`. */
export type ThemeColors = Record<string, { light: string; dark: string }>;

const accents = ['primary', 'secondary', 'tertiary'];

/** The roles, without the prefix `--md-sys-color-`. */
export const colorRoles: readonly string[] = [
  ...[...accents, 'error'].flatMap((x) => [x, `on-${x}`, `${x}-container`, `on-${x}-container`]),
  ...accents.flatMap((x) => [
    `${x}-fixed`,
    `${x}-fixed-dim`,
    `on-${x}-fixed`,
    `on-${x}-fixed-variant`,
  ]),
  'background',
  'on-background',
  'surface',
  'on-surface',
  'surface-variant',
  'on-surface-variant',
  'surface-dim',
  'surface-bright',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
  'surface-tint',
  'outline',
  'outline-variant',
  'inverse-surface',
  'inverse-on-surface',
  'inverse-primary',
  'shadow',
  'scrim',
];

const CONTRAST = { standard: 0, medium: 0.5, high: 1 };
const camel = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

/** Longest side of the sample of a picture. More does not change the result. */
const SAMPLE = 112;

function context(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

/** `#rgb` or `#rrggbb`, or any other CSS colour in a browser, as a number. */
function parseColor(color: string): number {
  const hex = /^#(?:([\da-f]{6})|([\da-f]{3}))$/i.exec(color.trim());
  if (hex) {
    const digits = hex[1] ?? hex[2]!.replace(/./g, '$&$&');
    return (0xff000000 | parseInt(digits, 16)) >>> 0;
  }
  if (isServer || !CSS.supports('color', color)) throw new Error(`Not a colour: "${color}"`);
  const canvas = context(1, 1);
  canvas.fillStyle = color;
  canvas.fillRect(0, 0, 1, 1);
  const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
  return ((0xff << 24) | (r! << 16) | (g! << 8) | b!) >>> 0;
}

function sizeOf(image: ThemeImage): [number, number] {
  if (image instanceof HTMLImageElement) return [image.naturalWidth, image.naturalHeight];
  if (image instanceof HTMLVideoElement) return [image.videoWidth, image.videoHeight];
  if (image instanceof SVGImageElement) {
    return [image.width.baseVal.value, image.height.baseVal.value];
  }
  return [image.width, image.height];
}

/** The pixels of a picture that count, as numbers. */
async function pixelsOf(image: ThemeImage): Promise<number[]> {
  if (image instanceof HTMLImageElement) await image.decode();
  const [width, height] = sizeOf(image);
  const scale = Math.min(1, SAMPLE / Math.max(width, height));
  const columns = Math.max(1, Math.round(width * scale));
  const rows = Math.max(1, Math.round(height * scale));
  const canvas = context(columns, rows);
  canvas.drawImage(image, 0, 0, columns, rows);
  const { data } = canvas.getImageData(0, 0, columns, rows);
  const pixels: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 255) continue;
    pixels.push(((0xff << 24) | (data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!) >>> 0);
  }
  return pixels;
}

/**
 * Make a scheme. `applyTheme` and `<m3e-theme>` do it for you; use this to keep the colours, for
 * example to put `themeCss()` of them into the page on the server.
 */
export async function createTheme({
  source,
  variant = 'tonal-spot',
  contrast = 'standard',
  spec = '2025',
  keyColors = {},
  custom = {},
}: ColorOptions): Promise<ThemeColors> {
  const {
    Blend,
    DynamicScheme,
    Hct,
    hexFromArgb,
    MaterialDynamicColors,
    QuantizerCelebi,
    Score,
    TonalPalette,
    Variant,
  } = await import('@material/material-color-utilities');

  const argb =
    typeof source === 'string'
      ? parseColor(source)
      : Score.score(QuantizerCelebi.quantize(await pixelsOf(source), 128))[0]!;
  const sourceColorHct = Hct.fromInt(argb);
  const palette = (color: string) => TonalPalette.fromInt(parseColor(color));
  const palettes = Object.fromEntries(
    Object.entries(keyColors).map(([group, color]) => [`${group}Palette`, palette(color)]),
  );

  const schemes = (own: Record<string, ReturnType<typeof TonalPalette.fromInt>>) =>
    [false, true].map(
      (isDark) =>
        new DynamicScheme({
          sourceColorHct,
          variant: Variant[variant.toUpperCase().replace('-', '_') as keyof typeof Variant],
          contrastLevel: typeof contrast === 'number' ? contrast : CONTRAST[contrast],
          isDark,
          specVersion: spec,
          platform: 'phone',
          ...palettes,
          ...own,
        }),
    );
  const all = new MaterialDynamicColors();
  type Role = 'primary';
  const read = (role: string, [light, dark]: ReturnType<typeof schemes>) => ({
    light: hexFromArgb(all[camel(role) as Role]().getArgb(light!)),
    dark: hexFromArgb(all[camel(role) as Role]().getArgb(dark!)),
  });

  const colors: ThemeColors = {};
  const scheme = schemes({});
  for (const role of colorRoles) colors[role] = read(role, scheme);
  for (const [name, value] of Object.entries(custom)) {
    const { color, harmonize = true } = typeof value === 'string' ? { color: value } : value;
    const own = parseColor(color);
    // They behave like the primary group, with a palette of their own.
    const primaryPalette = TonalPalette.fromInt(harmonize ? Blend.harmonize(own, argb) : own);
    const extra = schemes({ primaryPalette });
    for (const role of ['primary', 'on-primary', 'primary-container', 'on-primary-container']) {
      colors[role.replace('primary', name)] = read(role, extra);
    }
  }
  return colors;
}

const valueOf = ({ light, dark }: ThemeColors[string]) =>
  light === dark ? light : `light-dark(${light}, ${dark})`;

/** The scheme as custom properties and their values. */
export const themeProperties = (colors: ThemeColors): [name: string, value: string][] =>
  Object.entries(colors).map(([role, value]) => [`--md-sys-color-${role}`, valueOf(value)]);

/** The scheme as a style rule, for a `<style>` in the page or a file. */
export const themeCss = (colors: ThemeColors, selector = ':root'): string =>
  `${selector} {\n${themeProperties(colors)
    .map(([name, value]) => `  ${name}: ${value};\n`)
    .join('')}}\n`;
