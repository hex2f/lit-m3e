import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import type { MotionScheme } from '../core/motion.js';
import {
  announce,
  contrastAround,
  crossfade,
  follow,
  originAround,
  origins,
  parentOf,
  unfollow,
} from './apply.js';
import {
  createTheme,
  themeProperties,
  type ColorOptions,
  type ThemeColors,
  type ThemeImage,
  type ThemeVariant,
} from './colors.js';
import styles from './theme.css';

export { applyTheme, clearTheme, type ApplyThemeOptions } from './apply.js';
export {
  colorRoles,
  createTheme,
  themeCss,
  type ColorOptions,
  type CustomColor,
  type ThemeColors,
  type ThemeContrast,
  type ThemeImage,
  type ThemeVariant,
} from './colors.js';

export type ThemeScheme = 'light' | 'dark' | 'auto';

const isOther = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

const typeStyles = ['', 'emphasized-'].flatMap((weight) =>
  ['display', 'headline', 'title', 'body', 'label'].flatMap((role) =>
    ['large', 'medium', 'small'].map((size) => `${weight}${role}-${size}`),
  ),
);
const usesBrand = /display|headline|title-large/;

/**
 * Gives its content a theme of its own: colours made from one colour or a picture, light or dark,
 * contrast, motion and typefaces. Everything that is not set stays as it is around it.
 *
 * ```html
 * <m3e-theme source="#006a6a" variant="expressive" scheme="dark">…</m3e-theme>
 * <m3e-theme source="image" variant="content"><img src="cover.jpg" alt="" /> …</m3e-theme>
 * ```
 *
 * It has no box and paints nothing: give the element inside a background, such as
 * `var(--md-sys-color-surface)`. For the whole page use `data-theme`, `data-contrast` and
 * `data-motion` on `<html>`, and `applyTheme()` for the colours. `styles/theme.css` has to be
 * loaded.
 *
 * Use at most two sources of colour on a screen, and keep a picture visible whose colours are used.
 *
 * @slot - What gets the theme.
 *
 * @see https://m3.material.io/styles/color/system/overview
 */
@define('m3e-theme')
export class M3eTheme extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /**
   * Where the colours come from: a colour, or `image` for the first picture in the content. As a
   * property also any picture, canvas or video. Pictures of other sites need `crossorigin`.
   */
  @property() source?: string | ThemeImage;

  /** How the colours are made from the source. */
  @property(option) variant: ThemeVariant = 'tonal-spot';

  /** Version of the colour specification. `2021` has the tones of the baseline scheme. */
  @property(option) spec: '2021' | '2025' = '2025';

  /** `auto` follows the system, even in a part of the page that does not. */
  @property({ reflect: true }) scheme?: ThemeScheme;

  /**
   * Without it, the setting of the system or of the page counts. The colours stay the ones around
   * it, made again from their source.
   */
  @property({ reflect: true }) contrast?: 'standard' | 'medium' | 'high';

  /** Springs with or without a bounce. */
  @property({ reflect: true }) motion?: MotionScheme;

  /** Typeface for large text: display, headline and large titles. */
  @property({ attribute: 'brand-typeface' }) brandTypeface?: string;

  /** Typeface for everything else. */
  @property({ attribute: 'plain-typeface' }) plainTypeface?: string;

  /** Fade between old and new colours when something changes. */
  @property(flag) crossfade = false;

  /**
   * Colours to use for a group, such as `{ secondary: '#625b71' }`, instead of ones derived from
   * the source.
   */
  @property({ attribute: false, hasChanged: isOther }) keyColors?: ColorOptions['keyColors'];

  /**
   * Colours with a meaning of their own, next to a source: `{ success: '#146c2e' }`. Each adds four roles:
   * `--md-sys-color-success`, `-on-success`, `-success-container` and `-on-success-container`.
   */
  @property({ attribute: false, hasChanged: isOther }) custom?: ColorOptions['custom'];

  #colors?: ThemeColors;
  #stale = false;
  /** Something of its own has changed, which themes inside can depend on. */
  #hasNews = false;
  #latest?: object;
  #settled: Promise<void> = Promise.resolve();
  #sheet?: CSSStyleSheet;
  #image?: HTMLElement | SVGElement;
  readonly #marks = new Set<string>();

  /** The colours made from the source, by role. Complete after `updateComplete`. */
  get colors(): ThemeColors | undefined {
    return this.#colors;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!isServer) follow(this, this.#refresh);
    this.addEventListener('load', this.#onLoad, true);
    if (this.hasUpdated) this.#refresh();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    unfollow(this);
    this.#watch();
  }

  /** Something outside has changed that the colours depend on. */
  readonly #refresh = () => {
    if (!this.source && !this.contrast) return;
    this.#stale = true;
    this.requestUpdate();
  };

  readonly #onLoad = ({ target }: Event) => {
    if (target === this.#image || (this.source === 'image' && target === this.#picture())) {
      this.#hasNews = true;
      this.#refresh();
    }
  };

  #picture = () => this.querySelector('img') ?? undefined;

  /** A picture outside of the element can get another `src` too. */
  #watch(image?: ThemeImage) {
    if (image === this.#image) return;
    this.#image?.removeEventListener('load', this.#onLoad);
    this.#image = image instanceof Element ? image : undefined;
    if (!this.#image || this.contains(this.#image)) return;
    this.#image.addEventListener('load', this.#onLoad);
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    for (const name of ['source', 'variant', 'spec', 'contrast', 'keyColors', 'custom'] as const) {
      if (changed.has(name)) this.#stale = this.#hasNews = true;
    }
    this.#settled = this.#update();
  }

  /** Make the colours first, so that all changes show at once. */
  async #update() {
    const latest = (this.#latest = {});
    const fades = this.crossfade && this.hasUpdated && !isServer;
    let colors = this.#colors;
    if (this.#stale && !isServer) {
      const source = this.source === 'image' ? this.#picture() : this.source;
      this.#watch(typeof source === 'object' ? source : undefined);
      colors = await this.#create(source);
      if (this.#latest !== latest) return;
    }
    this.#stale = false;
    const apply = () => {
      this.#colors = colors;
      this.#apply();
      if (this.#hasNews && !isServer) announce(this);
      this.#hasNews = false;
    };
    if (fades) await crossfade(apply);
    else apply();
  }

  async #create(source?: string | ThemeImage) {
    const { contrast, variant, spec, keyColors, custom } = this;
    const own = source && { source, variant, spec, keyColors, custom };
    if (own) origins.set(this, own);
    else origins.delete(this);
    const around = parentOf(this);
    // With only another contrast, the colours have the same source as around it.
    const origin = own || (contrast && originAround(around));
    if (!origin) return undefined;
    try {
      return await createTheme({ ...origin, contrast: contrast ?? contrastAround(around) });
    } catch (error) {
      // A wrong colour, or a picture that does not load or must not be read.
      console.warn('m3e-theme:', error);
      return undefined;
    }
  }

  #apply() {
    this.#mark('data-theme', this.scheme);
    this.#mark('data-contrast', this.contrast);
    // The rule for the attribute has the baseline colours. Ours have the contrast in them.
    if (this.#colors && this.contrast) this.#mark('data-contrast');
    this.#mark('data-motion', this.motion);
    this.#mark('data-colors', this.#colors && '');
    if (isServer) return;
    const css = [...themeProperties(this.#colors ?? {}), ...this.#type()]
      .map(([name, value]) => `${name}:${value};`)
      .join('');
    if (!css && !this.#sheet) return;
    if (!this.#sheet) {
      this.#sheet = new CSSStyleSheet();
      this.shadowRoot!.adoptedStyleSheets.push(this.#sheet);
    }
    this.#sheet.replaceSync(`:host{${css}}`);
  }

  #mark(name: string, value?: string) {
    if (value !== undefined) {
      this.setAttribute(name, value);
      this.#marks.add(name);
    } else if (this.#marks.delete(name)) {
      this.removeAttribute(name);
    }
  }

  /** The type styles have their typeface filled in at the root, so they have to be set again. */
  #type(): [string, string][] {
    const { brandTypeface: brand, plainTypeface: plain } = this;
    if (!brand && !plain) return [];
    const result: [string, string][] = [];
    if (brand) result.push(['--md-ref-typeface-brand', `${brand}, system-ui, sans-serif`]);
    if (plain) result.push(['--md-ref-typeface-plain', `${plain}, system-ui, sans-serif`]);
    const around = getComputedStyle(this);
    for (const style of typeStyles) {
      const name = `--md-sys-typescale-${style}`;
      // Weight, size and line height. The rest is the typeface.
      const metrics = /^[^/]+\/\s*\S+/.exec(around.getPropertyValue(name).trim());
      if (!metrics) continue;
      const typeface = usesBrand.test(style) ? 'brand' : 'plain';
      result.push([name, `${metrics[0]} var(--md-ref-typeface-${typeface})`]);
    }
    return result;
  }

  protected override async getUpdateComplete(): Promise<boolean> {
    let done = await super.getUpdateComplete();
    for (let settled; settled !== this.#settled;) {
      settled = this.#settled;
      await settled;
      done = (await super.getUpdateComplete()) && done;
    }
    return done;
  }

  protected override render() {
    return html`<slot @slotchange=${this.#onSlotChange}></slot>`;
  }

  #onSlotChange() {
    if (this.source !== 'image' || this.#picture() === this.#image) return;
    this.#hasNews = true;
    this.#refresh();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-theme': M3eTheme;
  }
}
