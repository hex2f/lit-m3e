import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/button/button.js';
import {
  applyTheme,
  clearTheme,
  colorRoles,
  createTheme,
  themeCss,
  type M3eTheme,
  type ThemeVariant,
} from '../src/theme/theme.js';
// @ts-expect-error Vite gives the text of the file.
import themeStyles from '../styles/theme.css?inline';
import { fixture, wait } from './helpers.js';

const sheet = new CSSStyleSheet();
sheet.replaceSync(themeStyles);
document.adoptedStyleSheets.push(sheet);

const root = document.documentElement;
afterEach(() => {
  clearTheme(root);
  for (const name of ['theme', 'contrast', 'motion']) delete root.dataset[name];
});

const variants: ThemeVariant[] = [
  'tonal-spot',
  'neutral',
  'vibrant',
  'expressive',
  'fidelity',
  'content',
  'rainbow',
  'fruit-salad',
  'monochrome',
];

/**
 * Count the view transitions that a change starts, and wait for their end: the WebKit of the test
 * runner crashes if a test ends before that.
 */
async function transitions(change: () => Promise<unknown>) {
  if (!('startViewTransition' in document)) {
    await change();
    return 1;
  }
  const start = vi.spyOn(document, 'startViewTransition');
  await change();
  await Promise.allSettled(
    start.mock.results.map(({ value }) => (value as ViewTransition).finished),
  );
  const { length } = start.mock.calls;
  start.mockRestore();
  return length;
}

const channels = (hex: string) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].toSorted((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};
/** Biggest difference of a channel, from 0 to 255. */
const distance = (a: string, b: string) =>
  Math.max(
    ...[1, 3, 5].map((i) =>
      Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)),
    ),
  );

/** The scheme in theme.css. */
function baseline() {
  const rule = [...sheet.cssRules].find(
    (r): r is CSSStyleRule => r instanceof CSSStyleRule && r.selectorText.startsWith(':root'),
  )!;
  return Object.fromEntries(
    [...rule.style]
      .filter((name) => name.startsWith('--md-sys-color-'))
      .map((name) => {
        const [light, dark = light] = rule.style.getPropertyValue(name).match(/#\w{6}/g)!;
        return [name.slice('--md-sys-color-'.length), { light: light!, dark: dark! }];
      }),
  );
}

const colorOf = (element: Element, role: string) => {
  const probe = document.createElement('span');
  probe.style.color = `var(--md-sys-color-${role})`;
  element.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return `#${color
    .match(/\d+/g)!
    .slice(0, 3)
    .map((n) => Number(n).toString(16).padStart(2, '0'))
    .join('')}`;
};

function picture(color: string, size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, size, size);
  context.fillStyle = color;
  context.fillRect(0, 0, size, size * 0.8);
  return canvas.toDataURL();
}

describe('createTheme', () => {
  it('has every role of the stylesheet', async () => {
    expect([...colorRoles].toSorted()).toEqual(Object.keys(baseline()).toSorted());
    const colors = await createTheme({ source: '#6750a4' });
    for (const role of colorRoles) {
      expect(colors[role]!.light, role).toMatch(/^#[\da-f]{6}$/);
      expect(colors[role]!.dark, role).toMatch(/^#[\da-f]{6}$/);
    }
  });

  it('makes the baseline scheme from the baseline colour', async () => {
    // The baseline has a more colourful primary group than today's calm variant, and reds that
    // were picked by hand.
    const colors = await createTheme({
      source: '#6750a4',
      spec: '2021',
      keyColors: { primary: '#6750a4' },
    });
    for (const [role, expected] of Object.entries(baseline())) {
      if (role.includes('error')) continue;
      expect(distance(colors[role]!.light, expected.light), `${role} light`).toBeLessThanOrEqual(3);
      expect(distance(colors[role]!.dark, expected.dark), `${role} dark`).toBeLessThanOrEqual(3);
    }
  });

  it('keeps text readable in every variant, version and contrast', async () => {
    const pairs = ['primary', 'secondary', 'tertiary', 'error'].flatMap((x) => [
      [`on-${x}`, x],
      [`on-${x}-container`, `${x}-container`],
    ]);
    for (const variant of variants)
      for (const spec of ['2021', '2025'] as const)
        for (const [contrast, least] of [
          ['standard', 4.45],
          ['medium', 4.45],
          ['high', 6.9],
        ] as const)
          for (const source of ['#b3261e', '#7a7a00', '#0b57d0']) {
            const colors = await createTheme({ source, variant, spec, contrast });
            for (const [text, ground] of [
              ...pairs,
              ['on-surface', 'surface'],
              ['on-surface', 'surface-container-highest'],
            ] as [string, string][])
              for (const scheme of ['light', 'dark'] as const) {
                // These stay close to the source, and only promise 3:1.
                const own = ['fidelity', 'content', 'monochrome'].includes(variant);
                const found = ratio(colors[text]![scheme], colors[ground]![scheme]);
                expect(
                  found,
                  `${text} on ${ground}, ${source} ${variant} ${spec} ${contrast} ${scheme}`,
                ).toBeGreaterThanOrEqual(own && contrast !== 'high' ? 3 : least);
              }
          }
  });

  it('takes any CSS colour', async () => {
    const expected = await createTheme({ source: '#ff0000' });
    for (const source of ['red', 'rgb(255 0 0)', '#f00', 'hsl(0 100% 50%)']) {
      expect(await createTheme({ source })).toEqual(expected);
    }
    await expect(createTheme({ source: 'no colour' })).rejects.toThrow('no colour');
  });

  it('finds the main colour of a picture', async () => {
    const image = new Image();
    image.src = picture('#c2185b', 600);
    const from = await createTheme({ source: image, variant: 'content' });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 10;
    canvas.getContext('2d')!.fillStyle = '#c2185b';
    canvas.getContext('2d')!.fillRect(0, 0, 10, 10);
    const { primary } = await createTheme({ source: canvas, variant: 'content' });
    expect(distance(from['primary']!.light, primary!.light)).toBeLessThan(12);
    expect(from['primary-container']!.light).toBe('#c2185b');
  });

  it('adds colours with a meaning', async () => {
    const own = async (harmonize: boolean) =>
      createTheme({ source: '#0b57d0', custom: { success: { color: '#1e8e3e', harmonize } } });
    const colors = await own(false);
    expect(Object.keys(colors).slice(-4)).toEqual([
      'success',
      'on-success',
      'success-container',
      'on-success-container',
    ]);
    expect(colors['success']).not.toEqual((await own(true))['success']);
    expect(ratio(colors['on-success']!.dark, colors['success']!.dark)).toBeGreaterThan(4.45);
  });

  it('writes a stylesheet', async () => {
    const css = themeCss(await createTheme({ source: '#006a6a' }), '.sea');
    const parsed = new CSSStyleSheet();
    parsed.replaceSync(css);
    const rule = parsed.cssRules[0] as CSSStyleRule;
    expect(rule.selectorText).toBe('.sea');
    expect(rule.style).toHaveLength(colorRoles.length);
    expect(css).toContain('--md-sys-color-primary: light-dark(#');
  });
});

describe('applyTheme', () => {
  it('sets and clears the colours of an element', async () => {
    const box = await fixture(html`<div style="color: red"><b data-theme="dark">Night</b></div>`);
    const before = colorOf(box, 'primary');
    const colors = await applyTheme(box, { source: '#006a6a' });
    expect(colorOf(box, 'primary')).toBe(colors['primary']!.light);
    expect(colorOf(box.firstElementChild!, 'primary')).toBe(colors['primary']!.dark);
    expect(colorOf(root, 'primary')).toBe(before);

    clearTheme(box);
    expect(colorOf(box, 'primary')).toBe(before);
    expect(box.getAttribute('style')).toBe('color: red;');
  });

  it('lets the last call win', async () => {
    const box = await fixture(html`<div></div>`);
    const image = new Image();
    image.src = picture('#c2185b', 900);
    const slow = applyTheme(box, { source: image });
    const fast = await applyTheme(box, { source: '#006a6a' });
    await slow;
    expect(colorOf(box, 'primary')).toBe(fast['primary']!.light);

    const late = applyTheme(box, { source: '#c2185b' });
    clearTheme(box);
    await late;
    expect(box.style).toHaveLength(0);
  });

  it('uses the contrast around the target', async () => {
    const box = await fixture(html`<div data-contrast="high"><p></p></div>`);
    const target = box.querySelector('p')!;
    const high = await createTheme({ source: '#006a6a', contrast: 'high' });
    expect(await applyTheme(target, { source: '#006a6a' })).toEqual(high);
    expect(await applyTheme(target, { source: '#006a6a', contrast: 'standard' })).not.toEqual(high);
  });

  it('fades, and changes of the same moment share one fade', async () => {
    const [a, b] = [await fixture(html`<div></div>`), await fixture(html`<div></div>`)];
    const count = await transitions(() =>
      Promise.all([
        applyTheme(a, { source: '#006a6a', crossfade: true }),
        applyTheme(b, { source: '#c2185b', crossfade: true }),
      ]),
    );
    expect(count).toBe(1);
    expect(colorOf(a, 'primary')).not.toBe(colorOf(root, 'primary'));
    expect(colorOf(b, 'primary')).not.toBe(colorOf(a, 'primary'));
  });

  it('fades back, unless there are new colours by then', async () => {
    const box = await fixture(html`<div></div>`);
    await applyTheme(box, { source: '#006a6a' });
    const count = await transitions(() => clearTheme(box, { crossfade: true }));
    expect(count).toBe(1);
    expect(box.style).toHaveLength(0);

    await applyTheme(box, { source: '#006a6a' });
    await transitions(() =>
      Promise.all([clearTheme(box, { crossfade: true }), applyTheme(box, { source: '#c2185b' })]),
    );
    const { primary } = await createTheme({ source: '#c2185b' });
    expect(colorOf(box, 'primary')).toBe(primary!.light);
  });
});

describe('m3e-theme', () => {
  const themed = async (template: ReturnType<typeof html>) => {
    const theme = await fixture<M3eTheme>(template);
    await theme.updateComplete;
    return theme;
  };

  it('gives its content colours, and nothing else', async () => {
    const theme = await themed(html`<m3e-theme source="#006a6a"><p>Sea</p></m3e-theme>`);
    const p = theme.querySelector('p')!;
    expect(colorOf(p, 'primary')).toBe(theme.colors!['primary']!.light);
    expect(theme.getAttribute('style')).toBeNull();
    expect(theme.getBoundingClientRect().width).toBeCloseTo(0, 1);

    theme.source = '#c2185b';
    await theme.updateComplete;
    expect(colorOf(p, 'primary')).toBe(theme.colors!['primary']!.light);

    theme.source = undefined;
    await theme.updateComplete;
    expect(theme.colors).toBeUndefined();
    expect(colorOf(p, 'primary')).toBe(colorOf(root, 'primary'));
  });

  it('sets the scheme, and the text colour with it', async () => {
    root.dataset.theme = 'light';
    const theme = await themed(html`<m3e-theme scheme="dark"><p>Night</p></m3e-theme>`);
    const p = theme.querySelector('p')!;
    expect(colorOf(p, 'surface')).toBe(baseline()['surface']!.dark);
    expect(getComputedStyle(p).color).not.toBe(getComputedStyle(root).color);
    expect(colorOf(p, 'on-surface')).toBe(baseline()['on-surface']!.dark);

    theme.scheme = 'light';
    await theme.updateComplete;
    expect(colorOf(p, 'surface')).toBe(baseline()['surface']!.light);
    theme.scheme = undefined;
    await theme.updateComplete;
    expect(theme.hasAttribute('data-theme')).toBe(false);
  });

  it('keeps attributes that the user has set', async () => {
    const theme = await themed(html`<m3e-theme data-theme="dark" motion="standard"></m3e-theme>`);
    theme.motion = undefined;
    await theme.updateComplete;
    expect(theme.dataset.theme).toBe('dark');
    expect(theme.dataset.motion).toBeUndefined();
  });

  it('has a contrast, for made and for given colours', async () => {
    const theme = await themed(html`
      <m3e-theme contrast="high">
        <m3e-theme source="#006a6a"><p>Sea</p></m3e-theme>
      </m3e-theme>
    `);
    const inner = theme.querySelector('m3e-theme')!;
    const high = await createTheme({ source: '#006a6a', contrast: 'high' });
    expect(inner.colors).toEqual(high);
    expect(colorOf(theme, 'primary')).not.toBe(colorOf(root, 'primary'));

    theme.contrast = 'medium';
    await theme.updateComplete;
    await inner.updateComplete;
    expect(inner.colors).toEqual(await createTheme({ source: '#006a6a', contrast: 'medium' }));

    // The made colours win over the ones of the stylesheet.
    inner.contrast = 'high';
    await inner.updateComplete;
    expect(colorOf(inner, 'primary')).toBe(high['primary']!.light);
  });

  it('keeps the colours of a source around it, with another contrast', async () => {
    const theme = await themed(html`
      <m3e-theme source="#006a6a">
        <m3e-theme contrast="high"><p>Sea</p></m3e-theme>
      </m3e-theme>
    `);
    const inner = theme.querySelector('m3e-theme')!;
    const settle = () =>
      vi.waitFor(async () => {
        await theme.updateComplete;
        await inner.updateComplete;
        expect(inner.colors).toEqual(
          await createTheme({ source: theme.source!, contrast: 'high' }),
        );
      });
    await settle();
    theme.source = '#c2185b';
    await settle();
    // Without a source further out, the ones of the stylesheet.
    theme.source = undefined;
    await theme.updateComplete;
    await inner.updateComplete;
    expect(inner.colors).toBeUndefined();
    expect(inner.dataset.contrast).toBe('high');

    await applyTheme(theme.parentElement!, { source: '#1f6feb' });
    await inner.updateComplete;
    expect(inner.colors).toEqual(await createTheme({ source: '#1f6feb', contrast: 'high' }));
    clearTheme(theme.parentElement!);
    await inner.updateComplete;
    expect(inner.colors).toBeUndefined();
  });

  it('can have the standard contrast in a place with more', async () => {
    const theme = await themed(html`
      <m3e-theme contrast="high">
        <m3e-theme contrast="standard"><p>Text</p></m3e-theme>
      </m3e-theme>
    `);
    expect(colorOf(theme.querySelector('p')!, 'primary')).toBe(colorOf(root, 'primary'));
    expect(colorOf(theme, 'primary')).not.toBe(colorOf(root, 'primary'));
  });

  it('follows the contrast of the page', async () => {
    const theme = await themed(html`<m3e-theme source="#006a6a"></m3e-theme>`);
    const high = await createTheme({ source: '#006a6a', contrast: 'high' });
    root.dataset.contrast = 'high';
    await vi.waitFor(() => expect(theme.colors).toEqual(high));
    delete root.dataset.contrast;
    await vi.waitFor(() => expect(theme.colors).not.toEqual(high));
  });

  it('follows the first picture inside', async () => {
    const theme = await themed(html`
      <m3e-theme source="image" variant="content">
        <figure><img src=${picture('#c2185b')} alt="Cover" /></figure>
      </m3e-theme>
    `);
    const image = theme.querySelector('img')!;
    expect(theme.colors!['primary-container']!.light).toBe('#c2185b');
    image.src = picture('#1f6feb');
    await vi.waitFor(() => expect(theme.colors!['primary-container']!.light).toBe('#1f6feb'));

    const other = document.createElement('img');
    other.src = picture('#c2185b');
    theme.prepend(other);
    await vi.waitFor(() => expect(theme.colors!['primary-container']!.light).toBe('#c2185b'));
  });

  it('follows a picture outside, until it is removed', async () => {
    const image = new Image();
    image.src = picture('#c2185b');
    const theme = await themed(html`<m3e-theme .source=${image} variant="content"></m3e-theme>`);
    expect(theme.colors!['primary-container']!.light).toBe('#c2185b');
    const parent = theme.parentElement!;
    theme.remove();
    image.src = picture('#1f6feb');
    await image.decode();
    await wait(50);
    expect(theme.colors!['primary-container']!.light).toBe('#c2185b');
    parent.append(theme);
    await theme.updateComplete;
    expect(theme.colors!['primary-container']!.light).toBe('#1f6feb');
  });

  it('survives a wrong colour and a broken picture', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const theme = await themed(html`<m3e-theme source="blurple"><p>Text</p></m3e-theme>`);
    expect(theme.colors).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
    theme.source = '#006a6a';
    await theme.updateComplete;
    expect(theme.colors).toBeDefined();
    const image = new Image();
    image.src = 'data:image/png;base64,broken';
    theme.source = image;
    await theme.updateComplete;
    expect(theme.colors).toBeUndefined();
    warn.mockRestore();
  });

  it('does not lose the source when something else changes meanwhile', async () => {
    const theme = await themed(html`<m3e-theme></m3e-theme>`);
    theme.source = '#006a6a';
    await Promise.resolve();
    await Promise.resolve();
    theme.scheme = 'dark';
    await theme.updateComplete;
    expect(theme.colors).toEqual(await createTheme({ source: '#006a6a' }));
    expect(theme.dataset.theme).toBe('dark');
  });

  it('changes the springs', async () => {
    const theme = await themed(html`<m3e-theme motion="standard"><p></p></m3e-theme>`);
    const damping = () =>
      getComputedStyle(theme.querySelector('p')!).getPropertyValue(
        '--md-sys-motion-spring-fast-spatial-damping',
      );
    expect(Number(damping())).toBe(0.9);
    theme.motion = 'expressive';
    await theme.updateComplete;
    expect(Number(damping())).toBe(0.6);
  });

  it('changes the typefaces of components and of type styles', async () => {
    const theme = await themed(html`
      <m3e-theme brand-typeface="Georgia" plain-typeface="Verdana">
        <h2 style="font: var(--md-sys-typescale-headline-small)">Title</h2>
        <p style="font: var(--md-sys-typescale-body-medium)">Text</p>
        <m3e-button>Save</m3e-button>
      </m3e-theme>
    `);
    const [title, text, button] = [...theme.children].map((child) => getComputedStyle(child));
    expect(title!.fontFamily).toMatch(/^Georgia/);
    expect(title!.fontSize).toBe('24px');
    expect(title!.lineHeight).toBe('32px');
    expect(text!.fontFamily).toMatch(/^Verdana/);
    expect(button).toBeDefined();
    const surface = theme.querySelector('m3e-button')!.shadowRoot!.querySelector('.surface')!;
    expect(getComputedStyle(surface).fontFamily).toMatch(/^Verdana/);

    theme.plainTypeface = undefined;
    await theme.updateComplete;
    expect(text!.fontFamily).toMatch(/^Roboto/);
    expect(title!.fontFamily).toMatch(/^Georgia/);
  });

  it('fades between two states', async () => {
    let theme!: M3eTheme;
    const first = await transitions(async () => {
      theme = await themed(html`<m3e-theme source="#006a6a" crossfade><p></p></m3e-theme>`);
    });
    // At the start there is nothing to fade from.
    expect(first).toBe(0);
    const count = await transitions(() => {
      theme.source = '#c2185b';
      theme.scheme = 'dark';
      return theme.updateComplete;
    });
    expect(count).toBe(1);
    expect(colorOf(theme, 'primary')).toBe(theme.colors!['primary']!.dark);
  });
});

it('has taller lines for scripts that need them, in any part of the page', async () => {
  const container = await fixture(html`
    <div>
      <p lang="en">Text</p>
      <p lang="ja">文字</p>
      <p lang="th-TH">ข้อความ<span lang="de">Text</span></p>
      <p lang="ur">متن</p>
    </div>
  `);
  const heights = [...container.querySelectorAll<HTMLElement>('[lang]')].map((element) => {
    element.style.font = 'var(--md-sys-typescale-body-large)';
    return getComputedStyle(element).lineHeight;
  });
  expect(heights).toEqual(['24px', '27px', '31px', '24px', '41px']);
});
