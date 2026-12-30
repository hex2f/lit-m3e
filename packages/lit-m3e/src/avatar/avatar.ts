import { html, nothing, svg, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { checkIcon } from '../core/icons.js';
import {
  circle,
  clover4Leaf,
  clover8Leaf,
  cookie12Sided,
  cookie4Sided,
  cookie7Sided,
  cookie9Sided,
  square,
  sunny,
} from '../core/shape-data.js';
import { morphShape, type Shape } from '../core/shapes.js';
import { SlotController } from '../core/slots.js';
import styles from './avatar.css';

export type AvatarSize = 'xs' | 's' | 'm' | 'l' | 'xl';

/** The shapes that leave enough room for a face or a letter. */
const shapes = {
  square,
  sunny,
  '4-sided-cookie': cookie4Sided,
  '7-sided-cookie': cookie7Sided,
  '9-sided-cookie': cookie9Sided,
  '12-sided-cookie': cookie12Sided,
  '4-leaf-clover': clover4Leaf,
  '8-leaf-clover': clover8Leaf,
};

export type AvatarShape = 'circle' | keyof typeof shapes;

const resolve = (shape: AvatarShape | Shape) =>
  typeof shape !== 'string' ? shape : shape === 'circle' ? circle : (shapes[shape] ?? circle);

/** The placeholder of the design kit, on its 40px grid. */
const person = svg`<path transform="translate(5.91 10)" fill-rule="evenodd" d="M20.09 6A6 6 0 1 1 8.09 6A6 6 0 1 1 20.09 6ZM18.09 6A4 4 0 1 0 10.09 6A4 4 0 1 0 18.09 6Z"/><path transform="translate(5.91 10)" d="M14.09 15C7.62 15 2.1 18.83 0 24.19C.51 24.7 1.05 25.18 1.62 25.63C3.18 20.71 8.09 17 14.09 17C20.1 17 25 20.71 26.57 25.63C27.13 25.18 27.67 24.7 28.18 24.19C26.08 18.83 20.57 15 14.09 15Z"/>`;

/** First letters of the first and the last word. */
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const ends = words.length > 1 ? [words[0]!, words.at(-1)!] : words;
  return ends.map((word) => [...word][0]!.toLocaleUpperCase()).join('');
}

/**
 * A picture, letters or an icon that stands for a person or a thing.
 *
 * It shows the best of what it has: the image, else the content, else the initials of `name`, else
 * a generic person. While an image loads, and if it fails, the next best takes its place.
 *
 * Screen readers skip it, as the name is usually next to it. If it is not, set `alt`.
 *
 * @slot - A letter, an `m3e-icon`, or an SVG or image of your own.
 *
 * @csspart surface - The visible container.
 *
 * @cssprop [--m3e-avatar-size] - Any other size. Default: 40px, or what `size` says.
 */
@define('m3e-avatar')
export class M3eAvatar extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** URL of the picture. It is cropped to fill the shape. */
  @property() src?: string;

  /** Pictures for other resolutions, as on `<img>`. */
  @property() srcset?: string;

  /** Describes the picture, if nothing next to it does. */
  @property() alt = '';

  /** Name of the person or thing, for the initials. */
  @property() name = '';

  /** 24, 32, 40, 96 or 120px, the sizes of the design kit. */
  @property(option) size: AvatarSize = 'm';

  /**
   * Outline. A circle or another expressive shape suits people, a square suits products. In
   * JavaScript it can also be any `Shape` of the library. A change morphs.
   */
  @property({
    ...option,
    converter: { toAttribute: (shape) => (typeof shape === 'string' ? shape : null) },
  })
  shape: AvatarShape | Shape = 'circle';

  /** Shows a check mark instead, for selecting people from a list. */
  @property(flag) selected = false;

  @state() private image: 'loading' | 'loaded' | 'failed' = 'loading';

  @query('.surface') private readonly surface!: HTMLElement;

  readonly #slots = new SlotController(this);

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has('src') || changed.has('srcset')) this.image = 'loading';
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    this.setAria({ ariaLabel: this.alt || null });
    const label = this.ariaLabel; // Of either kind.
    this.setAria({ role: label ? 'img' : null, ariaHidden: label ? null : true });
    if (changed.has('shape')) this.#morph(changed.get('shape') as AvatarShape | Shape | undefined);
    this.#drawn = true;
    if (this.image === 'loading') {
      queueMicrotask(() => {
        // From the cache: show it at once, without a fade.
        const image = this.renderRoot.querySelector('img');
        if (image?.complete && image.naturalWidth) this.image = 'loaded';
      });
    }
  }

  #drawn = false;

  #morph(before: AvatarShape | Shape | undefined) {
    // A plain circle needs no clipping, until it has had another shape.
    if (!this.#drawn && this.shape === 'circle') return;
    this.setState('shaped', true);
    if (this.#drawn && before === 'circle') morphShape(this.surface, circle);
    morphShape(this.surface, resolve(this.shape));
  }

  protected override render() {
    const image = (this.src || this.srcset) && this.image !== 'failed';
    const own = this.#slots.has();
    return html`<span class="surface" part="surface">
      <span class="content ${image && this.image === 'loaded' ? 'covered' : ''}">
        <slot></slot>
        ${
          own
            ? nothing
            : initialsOf(this.name) || html`<svg viewBox="0 0 40 40" class="person">${person}</svg>`
        }
      </span>
      ${
        image
          ? html`<img
              class=${this.image}
              src=${this.src ?? nothing}
              srcset=${this.srcset ?? nothing}
              sizes=${this.srcset ? 'auto, 120px' : nothing}
              loading="lazy"
              alt=""
              draggable="false"
              @load=${() => (this.image = 'loaded')}
              @error=${() => (this.image = 'failed')}
            />`
          : nothing
      }
      <span class="check">${checkIcon}</span>
    </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-avatar': M3eAvatar;
  }
}
