import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ControlElement } from '../core/control.js';
import { define, flag } from '../core/element.js';
import { hitsControl } from '../core/interactive.js';
import { PressController } from '../core/press.js';
import { isServed, SlotController } from '../core/slots.js';
import surfaceStyles from '../core/surface.css';
import styles from './carousel-item.css';

/** What the carousel tells its items after layout. */
export interface Arrangement {
  /** Size of the whole picture, of which the mask shows a part. */
  size: number;
  /** Whether the carousel moves the items, and not the browser. */
  masked: boolean;
  vertical: boolean;
  /** Size at which lines of text break. `0`: the text can use the whole item. */
  text: number;
  /** Size of a small item. `0`: all items are large. */
  small: number;
  /** Size of a medium item. Content of the user is hidden up to it. */
  medium: number;
}

/** Where an item is on this frame. */
export interface Placement {
  /** Distance from its place in the layout. */
  move: number;
  /** What the mask hides on each side. */
  cut: number;
  /** Shift of the picture inside of the item. */
  slide: number;
  /** Radius of the corners, if it is not the one from the tokens. */
  radius?: number;
  /** `-1` if it goes from right to left. */
  sign: 1 | -1;
}

const ratio = {
  /** `16/9`, `16:9` or `1.78`. */
  fromAttribute(value: string | null) {
    const [width = NaN, height = 1] = (value ?? '').split(/[/:]/).map(parseFloat);
    return width / height || undefined;
  },
};

/** Room around the text. */
const PADDING = 16;
/** Text fades while the item changes its size by this much. */
const FADE = 24;

/** With forced colours every item has a line around it. */
const forcedColors =
  typeof matchMedia === 'function' ? matchMedia('(forced-colors: active)') : null;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/**
 * One picture in a carousel, with an optional short text on it.
 *
 * Without `interactive` or `href` it only shows something. People can still move to it with the
 * keyboard.
 *
 * @slot - The picture: an `img`, `picture`, `video`, `svg` or anything that fills the item.
 * @slot label - The label, if it is more than text.
 * @slot supporting-text - The supporting text, if it is more than text.
 * @slot content - Other content on top of the picture, such as buttons. Only shown while the item is
 * large.
 * @slot below - Content below the picture, for the uncontained layout.
 *
 * @csspart surface - The visible part of the item.
 *
 * @cssprop --m3e-carousel-item-container-color - Colour behind the picture.
 *
 * @see https://m3.material.io/components/carousel/overview
 */
@define('m3e-carousel-item')
export class M3eCarouselItem extends ControlElement {
  static override styles: CSSResultGroup = [surfaceStyles, styles];

  /** Makes the item a button. Listen for `click`. */
  @property(flag) interactive = false;

  /** Turns the item into a link to this URL. */
  @property() href?: string;
  /** Where to open the link. */
  @property() target?: string;
  /** Relationship of the linked URL. */
  @property() rel?: string;
  /** Download the linked URL, optionally under this name. */
  @property() download?: string;

  /** Short title on the picture. */
  @property() label = '';
  /** Second line below the label. */
  @property({ attribute: 'supporting-text' }) supportingText = '';

  /** Draws a line around the item, for pictures that look like the background. */
  @property(flag) outlined = false;

  /**
   * Width divided by height, such as `16/9`, for the uncontained layout with items of different
   * widths. From 9/16 to 16/9.
   */
  @property({ converter: ratio }) ratio?: number;

  @query('.box') private readonly box!: HTMLElement;
  @query('.surface') private readonly surface!: HTMLElement | null;
  @query('.action') private readonly action!: HTMLElement | null;
  @query('.frame') private readonly frame!: HTMLElement | null;
  @query('.media') private readonly media!: HTMLElement;
  @query('.scrim') private readonly scrim!: HTMLElement;
  @query('.lines') private readonly lines!: HTMLElement;
  @query('.content') private readonly content!: HTMLElement;

  readonly #slots = new SlotController(this);
  readonly #press = new PressController(this, {
    surface: () => this.surface,
    isDisabled: () => this.isDisabled || !this.#acts,
    ignore: (event) => hitsControl(event, this),
    onChange: (pressed) => {
      this.setState('pressed', pressed);
      this.dispatchEvent(new Event('m3e-press'));
    },
  });

  #arrangement: Arrangement | null = null;
  #placement: Placement | null = null;
  /** Room that each line of text needs, as the observer has told. */
  readonly #needs = new Map<Element, number>();
  #texts: ResizeObserver | null = null;
  #hovered = false;
  /** Whether the element has set `tabindex`, and not the user. */
  #tabStop = false;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
    for (const type of ['pointerenter', 'pointerleave', 'focusin'])
      this.addEventListener(type, this.#emphasise);
  }

  get #acts() {
    return this.interactive || this.href !== undefined;
  }

  get #isLink() {
    return this.href !== undefined && !this.isDisabled;
  }

  /** @internal */
  get pressed() {
    return this.#press.pressed;
  }

  /** The press has become a drag. @internal */
  cancelPress() {
    this.#press.cancel();
  }

  override focus(options?: FocusOptions) {
    if (this.action) this.action.focus(options);
    else super.focus(options);
  }

  override click() {
    if (this.action) this.action.click();
    else super.click();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#texts?.disconnect();
    this.#texts = null;
    this.#hovered = false;
    // Outside of the carousel it is a plain box again.
    this.arrange(null);
  }

  // Place in the carousel ---------------------------------------------------------------------------

  /** @internal */
  arrange(arrangement: Arrangement | null) {
    this.#arrangement = arrangement;
    this.setState('masked', arrangement?.masked ?? false);
    this.setState('vertical', arrangement?.vertical ?? false);
    const size = arrangement ? `${arrangement.size}px` : '';
    this.style.inlineSize = arrangement?.vertical ? '' : size;
    this.style.blockSize = arrangement?.vertical ? size : '';
    if (!arrangement) this.place(null);
    // Lines break as in the smallest place that shows the text, so that they never break anew.
    const width = arrangement?.text ? `${arrangement.text - PADDING * 2}px` : '100%';
    this.lines?.style.setProperty('--_width', width);
  }

  /**
   * Called on every frame of a scroll, so it only writes, and only what does not cause layout.
   * @internal
   */
  place(placement: Placement | null) {
    this.#placement = placement;
    const { surface } = this;
    if (!surface) return;
    // Where the browser scrolls, it has to find the elements at their own place to snap to them.
    const mover = this.#arrangement?.masked ? this : this.box;
    const other = mover === this ? this.box : this;
    if (other.style.translate) other.style.translate = '';
    if (!placement || !this.#arrangement) {
      mover.style.translate = '';
      surface.style.clipPath = '';
      this.media.style.translate = '';
      this.lines.style.translate = '';
      this.content.style.translate = '';
      this.#frame();
      return;
    }
    const { size, vertical } = this.#arrangement;
    const { move, cut, slide, sign, radius } = placement;
    const along = (distance: number) =>
      vertical ? `0 ${distance.toFixed(2)}px` : `${(distance * sign).toFixed(2)}px`;
    const side = `${cut.toFixed(2)}px`;
    mover.style.translate = move ? along(move) : '';
    surface.style.clipPath = `inset(${vertical ? `${side} 0` : `0 ${side}`} round ${
      radius === undefined ? 'var(--_shape)' : `${radius.toFixed(2)}px`
    })`;
    this.media.style.translate = slide ? along(slide) : '';
    // Text stays at the visible edge: at the start of the lines, or at the end of the page.
    const text = cut > 0 ? along(vertical ? -cut : cut) : '';
    this.lines.style.translate = text;
    this.content.style.translate = text;
    this.#fade(size - cut * 2);
    this.#frame();
  }

  /** Each line shows as long as there is room for it. A medium item may only have the second one. */
  #fade(visible: number) {
    const { small, medium, size } = this.#arrangement!;
    let most = 0;
    for (const [line, needed] of this.#needs) {
      let opacity = 1;
      if (small && needed > small) {
        const start = Math.max(small, needed > medium ? medium : 0, needed - FADE);
        const end = Math.min(size, Math.max(needed, start + FADE));
        opacity = end > start ? clamp((visible - start) / (end - start)) : Number(visible >= end);
      }
      (line as HTMLElement).style.opacity = opacity < 1 ? opacity.toFixed(3) : '';
      most = Math.max(most, opacity);
    }
    this.scrim.style.opacity = most.toFixed(3);
    const opacity = small ? clamp((visible - medium) / (size - medium)) : 1;
    this.content.style.opacity = opacity < 1 ? opacity.toFixed(3) : '';
    this.content.style.visibility = opacity < 0.01 ? 'hidden' : '';
  }

  /**
   * Shadow, outline and focus ring lie around the mask, so they cannot be cut by it. They need
   * layout, so they only follow while they are visible.
   */
  #frame() {
    const { frame } = this;
    if (!frame) return;
    const cut = this.#placement?.cut ?? 0;
    const shown =
      this.outlined ||
      this.#hovered ||
      Boolean(forcedColors?.matches) ||
      this.matches(':focus-within');
    const side = shown && cut ? `${cut.toFixed(2)}px` : '';
    const vertical = this.#arrangement?.vertical;
    frame.style.insetInline = vertical ? '' : side;
    frame.style.insetBlock = vertical ? side : '';
  }

  readonly #emphasise = (event: Event) => {
    if (event.type !== 'focusin') this.#hovered = event.type === 'pointerenter';
    // When it leaves, the shadow fades out where it is.
    if (event.type !== 'pointerleave') this.#frame();
  };

  /** Learn how wide the text is, without asking for it while scrolling. */
  readonly #measured = (entries: ResizeObserverEntry[]) => {
    for (const { target, contentRect } of entries) {
      const { width, height } = contentRect;
      const needed = this.#arrangement?.vertical ? height : width;
      if (needed) this.#needs.set(target, needed + PADDING * 2);
      else this.#needs.delete(target);
    }
    if (this.#placement && this.#arrangement)
      this.#fade(this.#arrangement.size - this.#placement.cut * 2);
  };

  // Updates ---------------------------------------------------------------------------------------

  #text(name: string, fallback: string) {
    const elements = this.#slots.elements(name);
    const text = elements.length ? elements.map((el) => el.textContent).join(' ') : fallback;
    return text.replace(/\s+/g, ' ').trim();
  }

  /** What the item is called: its text, or else what the picture shows. */
  get #name() {
    const text = [
      this.#text('label', this.label),
      this.#text('supporting-text', this.supportingText),
    ]
      .filter(Boolean)
      .join(', ');
    return text || this.querySelector('img')?.alt || '';
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (isServer) return;
    const acts = this.#acts;
    this.setState('acts', acts);
    this.setState('disabled', this.isDisabled);
    this.setAria({
      role: 'listitem',
      // The button inside has the name otherwise.
      ariaLabel: acts ? null : this.#name || null,
      ariaDisabled: this.isDisabled && !acts ? 'true' : null,
    });
    // Without an action it takes the focus itself, so that people can move through the pictures.
    const stop = !acts && !this.isDisabled;
    if (stop && !this.hasAttribute('tabindex')) this.tabIndex = 0;
    else if (!stop && this.#tabStop) this.removeAttribute('tabindex');
    else return;
    this.#tabStop = stop;
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (!this.isConnected) return;
    if (!this.#texts) {
      this.#texts = new ResizeObserver(this.#measured);
      for (const line of this.lines.children) this.#texts.observe(line);
    }
    if (changed.has('outlined')) this.#frame();
    // The carousel may have been ready first.
    if (this.#arrangement && !this.lines.style.getPropertyValue('--_width'))
      this.arrange(this.#arrangement);
    if (this.#placement && !this.surface!.style.clipPath) this.place(this.#placement);
    if (changed.has('ratio') && changed.get('ratio') !== this.ratio)
      this.dispatchEvent(new Event('m3e-ratio', { bubbles: true }));
  }

  // Acting ------------------------------------------------------------------------------------------

  /** A click on the content belongs to the action behind it. */
  readonly #click = (event: MouseEvent) => {
    const { action } = this;
    if (!action || event.defaultPrevented || hitsControl(event, this)) return;
    if (this.isDisabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.composedPath().includes(action)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    action.dispatchEvent(new MouseEvent('click', event));
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (!this.action || event.composedPath()[0] !== this.action || event.repeat) return;
    if (event.key === 'Enter') this.#press.tap();
    else if (event.key === ' ' && !this.#isLink) this.#press.press();
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (event.key === ' ' && this.action) this.#press.release();
  };

  #renderAction() {
    if (!this.#acts) return nothing;
    const user = this.getAttribute?.('aria-label');
    const name = user || (isServed(this) ? this.label : this.#name) || nothing;
    return this.#isLink
      ? html`<a
          class="action"
          href=${this.href!}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)}
          draggable="false"
          aria-label=${name}
        ></a>`
      : html`<button
          class="action"
          type="button"
          ?disabled=${this.isDisabled}
          aria-label=${name}
        ></button>`;
  }

  protected override render() {
    const slots = this.#slots;
    const label = Boolean(this.label) || slots.has('label');
    const supporting = Boolean(this.supportingText) || slots.has('supporting-text');
    return html`<div class="box">
      <div class="container">
        <div class="frame"></div>
        <div class="surface" part="surface">
          <div class="picture">
            <div class="media"><slot></slot></div>
            <div
              class="text"
              aria-hidden=${this.#acts ? 'true' : nothing}
              ?hidden=${!label && !supporting}
            >
              <div class="scrim"></div>
              <div class="lines">
                <div class="label" ?hidden=${!label}>
                  <slot name="label">${this.label}</slot>
                </div>
                <div class="supporting" ?hidden=${!supporting}>
                  <slot name="supporting-text">${this.supportingText}</slot>
                </div>
              </div>
            </div>
          </div>
          ${this.#renderAction()}
          <div class="content" ?hidden=${!slots.has('content')}><slot name="content"></slot></div>
        </div>
      </div>
      <slot name="below"></slot>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-carousel-item': M3eCarouselItem;
  }
}
