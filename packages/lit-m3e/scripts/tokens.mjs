// Resolves official Material 3 token names (design/guidelines/tokens) to CSS.
//
// Component stylesheets never contain hand-copied values. They write
//   height: token(button.small.container.height);
// and this module turns that into a custom property with a fallback chain:
//   height: var(--md-comp-button-small-container-height, 40px);
// An unknown name is an error, so a typo or an invented token cannot ship.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const designDir = resolve(here, '../../../design');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/** Every official token, name → { value, dark?, expressive? }. */
export const official = Object.assign(
  Object.create(null),
  ...readdirSync(join(designDir, 'guidelines/tokens'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJson(join(designDir, 'guidelines/tokens', f))),
);

/** The site gives no shadow values for the web. These come from the Figma design kit. */
export const shadows = {
  level0: [],
  ...Object.fromEntries(
    Object.entries(readJson(join(designDir, 'tokens/elevation.json'))).map(([name, value]) => [
      name.split('.').pop(),
      value.split(/,\s*/),
    ]),
  ),
};

const FONT_FALLBACK = 'system-ui, sans-serif';

export const SPRINGS = [
  'fast.spatial',
  'default.spatial',
  'slow.spatial',
  'fast.effects',
  'default.effects',
  'slow.effects',
];

/** The curves m3.material.io gives for the web, used where the theme stylesheet is not loaded. */
export const WEB_CURVES = {
  'fast.spatial': '350ms cubic-bezier(0.42, 1.67, 0.21, 0.9)',
  'default.spatial': '500ms cubic-bezier(0.38, 1.21, 0.22, 1)',
  'slow.spatial': '650ms cubic-bezier(0.39, 1.29, 0.35, 0.98)',
  'fast.effects': '150ms cubic-bezier(0.31, 0.94, 0.34, 1)',
  'default.effects': '200ms cubic-bezier(0.34, 0.8, 0.34, 1)',
  'slow.effects': '300ms cubic-bezier(0.34, 0.88, 0.34, 1)',
};

const rem = (px) => `${+(parseFloat(px) / 16).toFixed(5)}rem`;
const isRef = (v) => typeof v === 'string' && v.startsWith('md.');

/** `button.small.x` and `sys.color.primary` are short for the full names. */
export function fullName(name) {
  const n = name.trim();
  if (n.startsWith('md.')) return n;
  return /^(sys|ref)\./.test(n) ? `md.${n}` : `md.comp.${n}`;
}

export const cssName = (name) => `--${name.replaceAll('.', '-')}`;

function lookup(name, from) {
  const token = official[name];
  if (!token) {
    const parent = name.split('.').slice(0, -1).join('.');
    const near = Object.keys(official)
      .filter((k) => k.startsWith(`${parent}.`))
      .slice(0, 12);
    throw new Error(
      `Unknown token "${name}"${from && from !== name ? ` (from ${from})` : ''}.` +
        (near.length ? ` Siblings: ${near.join(', ')}` : ''),
    );
  }
  return token;
}

/** Follow references to the literal value, in the given context (`value`, `dark`, `expressive`). */
export function literal(name, context = 'value') {
  let current = fullName(name);
  for (let i = 0; i < 12; i++) {
    const token = lookup(current, name);
    const value = token[context] ?? token.value;
    if (!isRef(value)) return value;
    current = value;
  }
  throw new Error(`Reference loop at ${name}`);
}

function sysColor(name) {
  const light = literal(name);
  const dark = literal(name, 'dark');
  return `var(${cssName(name)}, ${light === dark ? light : `light-dark(${light}, ${dark})`})`;
}

export function shadowCss(level) {
  const layers = shadows[level];
  if (!layers) throw new Error(`Unknown elevation ${level}`);
  if (!layers.length) return 'none';
  // The kit draws black at 30% and 15%. Keep the shadow role overridable.
  return layers
    .map((layer) => {
      const [, geometry, alpha] = /^(.*)\s#000000([0-9a-f]{2})$/i.exec(layer);
      const percent = Math.round((parseInt(alpha, 16) / 255) * 100);
      const color = `color-mix(in srgb, ${sysColor('md.sys.color.shadow')} ${percent}%, transparent)`;
      return `${geometry.replace(/\b0px/g, '0')} ${color}`;
    })
    .join(', ');
}

/** The typescale style a token stands for, such as `md.sys.typescale.label-large`. */
export function typescaleOf(name) {
  let current = fullName(name);
  for (let i = 0; i < 6; i++) {
    if (/^md\.sys\.typescale\.(emphasized\.)?[a-z]+-(large|medium|small)$/.test(current)) {
      return current;
    }
    const value = official[current]?.value;
    if (isRef(value)) {
      current = value;
      continue;
    }
    // Made of parts such as `x.label-text.size`. They all point at one style: read it off the size.
    const group = value?.composite ? value.composite.replace(/\.\*$/, '') : current;
    const part = official[`${group}.size`]?.value;
    if (!isRef(part)) break;
    current = part.replace(/\.size$/, '');
  }
  throw new Error(`"${name}" is not a typescale token`);
}

export function typescaleParts(style) {
  return {
    weight: literal(`${style}.weight`),
    size: rem(literal(`${style}.size`)),
    lineHeight: rem(literal(`${style}.line-height`)),
    tracking: rem(literal(`${style}.tracking`)),
    face: official[`${style}.font`].value, // md.ref.typeface.brand or .plain
  };
}

/** `font` and `letter-spacing` for a typescale token. */
export function typescaleCss(name) {
  const comp = fullName(name);
  const style = typescaleOf(comp);
  const { weight, size, lineHeight, tracking, face } = typescaleParts(style);
  const family = `var(${cssName(face)}, ${literal(face)}, ${FONT_FALLBACK})`;
  const font = `var(${cssName(style)}, ${weight} ${size}/${lineHeight} ${family})`;
  const spacing = `var(${cssName(style)}-tracking, ${tracking})`;
  if (comp === style) return `font: ${font}; letter-spacing: ${spacing};`;
  return (
    `font: var(${cssName(comp)}, ${font}); ` +
    `letter-spacing: var(${cssName(comp)}-tracking, ${spacing});`
  );
}

/** One token as a CSS value. */
export function tokenCss(name) {
  const full = fullName(name);
  const spring = /^md\.sys\.motion\.spring\.(\w+\.\w+)$/.exec(full);
  if (spring) return `var(${cssName(full)}, ${WEB_CURVES[spring[1]]})`;

  const token = lookup(full, name);
  if (full.startsWith('md.ref.typeface.')) {
    const value = literal(full);
    const css = typeof value === 'number' ? value : `${value}, ${FONT_FALLBACK}`;
    return `var(${cssName(full)}, ${css})`;
  }
  if (full.startsWith('md.sys.color.')) return sysColor(full);
  if (/^md\.sys\.elevation\.level\d$/.test(full)) {
    return `var(${cssName(full)}, ${shadowCss(full.split('.').pop())})`;
  }
  if (full === 'md.sys.shape.corner.full') return `var(${cssName(full)}, 9999px)`;
  // As in the type style itself: it follows the font size of the page and the script of the language.
  const line = /^md\.sys\.typescale\.(?:emphasized\.)?([a-z]+-[a-z]+)\.line-height$/.exec(full);
  if (line) return `var(--md-ref-typeface-${line[1]}-line-height, ${rem(literal(full))})`;

  const { value } = token;
  if (value === null || typeof value === 'object') {
    throw new Error(
      `Token "${full}" has no single value (${JSON.stringify(token)}).` +
        (value?.composite ? ' Use `typescale: token(...)` for type styles.' : ''),
    );
  }
  return `var(${cssName(full)}, ${isRef(value) ? tokenCss(value) : value})`;
}

/**
 * Expand the token functions in a stylesheet.
 *
 *   token(name)                the value, overridable through its custom property
 *   token-mix(color, opacity)  a colour at a token opacity
 *   typescale: token(name);    font and letter-spacing of a type style
 */
export function expandTokens(css, file = '') {
  try {
    return css
      .replace(/typescale:\s*token\(([^)]+)\)\s*;/g, (_, name) => typescaleCss(name))
      .replace(/token-mix\(\s*([\w.-]+)\s*,\s*([\w.-]+)\s*\)/g, (_, color, opacity) => {
        const alpha = /^[\d.]+$/.test(opacity) ? opacity : tokenCss(opacity);
        return `color-mix(in srgb, ${tokenCss(color)} calc(${alpha} * 100%), transparent)`;
      })
      .replace(/token\(([^)]+)\)/g, (_, name) => tokenCss(name));
  } catch (error) {
    error.message = `${file}: ${error.message}`;
    throw error;
  }
}
