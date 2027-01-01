import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { beginTransition, inSteps, type SpringToken } from '../core/motion.js';
import { shapes, type ShapeName } from '../core/shape-data.js';
import { morphShape, type Shape } from '../core/shapes.js';
import { VisibleController } from '../core/visible.js';
import styles from './shape.css';

export * from '../core/shape-data.js';
export { mixShapes, morphKeyframes, morphShape, Shape } from '../core/shapes.js';

// Before the element: it can be in the page already, and runs as soon as it is defined.
/** How far the outline may move in a step while it spins, in pixels. */
const STRIDE = 0.6;
const EVENTS = ['pointerenter', 'pointerleave', 'pointerdown', 'pointerup', 'pointercancel'];

/**
 * One of the 35 abstract shapes of Material, for decoration: a crop for an image, the background
 * of an icon, an avatar. It morphs whenever `name` changes, and follows a new name in the middle
 * of a morph without a jump.
 *
 * ```html
 * <m3e-shape name="9-sided-cookie" style="width: 120px"><img src="portrait.jpg" alt="Mia" /></m3e-shape>
 * ```
 *
 * Set the size with `width` or `inline-size`. A shape cuts off shadows, so give the element
 * `filter: drop-shadow(…)` instead of a `box-shadow`.
 *
 * Use few shapes, and do not put long text in them. To clip or morph an element of your own, import
 * the shape and `morphShape` from the same module.
 *
 * @slot - An image, which fills the shape, or an icon or a few characters, which are centred.
 *
 * @csspart shape - The clipped area.
 *
 * @cssprop [--m3e-shape-color] - Fill behind the content. Default: `primary-container`.
 * @cssprop [--m3e-shape-spin-duration=24s] - Time for one turn with `spin`.
 *
 * @see https://m3.material.io/styles/shape/overview-principles
 */
@define('m3e-shape')
export class M3eShape extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** The shape, by its official name in kebab case, such as `soft-burst`. */
  @property(option) name: ShapeName = 'circle';

  /**
   * Shape while a pointer is over it, or over the link or button around it.
   */
  @property() hover?: ShapeName;

  /** Shape while it, or the link or button around it, is pressed. */
  @property() press?: ShapeName;

  /** Rotation of the outline in degrees. The content stays upright. Changes are animated. */
  @property({ type: Number }) rotation = 0;

  /** Turns the outline slowly, without an end. Off with reduced motion. */
  @property(flag) spin = false;

  /** Spring of the morph and the rotation. */
  @property() spring: SpringToken = 'default-spatial';

  @query('.shape') private readonly clip!: HTMLElement;
  @query('.content') private readonly content!: HTMLElement;

  @state() private hovered = false;
  @state() private pressed = false;

  /** The first shape is part of the markup, so that it shows without any script. */
  #first?: string;
  #target: Element | null = null;
  readonly #visible: VisibleController | undefined;

  constructor() {
    super();
    if (isServer) return;
    this.#visible = new VisibleController(this, (on) => {
      this.setState('visible', on);
      this.#pace();
    });
    this.addController(this.#visible);
  }

  /** A small shape that spins slowly needs few frames. */
  #pace() {
    if (!this.spin || !this.#visible?.visible) return;
    // By then, CSS has started it.
    requestAnimationFrame(() => {
      if (!this.spin || !this.#visible!.visible || !this.hasUpdated) return;
      for (const part of [this.clip, this.content]) {
        for (const animation of part.getAnimations()) {
          if ((animation as CSSAnimation).animationName !== 'spin') continue;
          const seconds = Number(animation.effect?.getTiming().duration) / 1000;
          inSteps(animation, (Math.PI * this.#visible!.width) / seconds / STRIDE);
        }
      }
    });
  }

  get #shape(): Shape {
    const { name, hover, press } = this;
    return (
      (this.pressed && press && shapes[press]) ||
      (this.hovered && hover && shapes[hover]) ||
      shapes[name] ||
      shapes.circle
    );
  }

  static override get observedAttributes() {
    return [...super.observedAttributes, 'aria-label'];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name === 'aria-label') this.requestUpdate();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.setAria({ role: this.getAttribute('aria-label') ? 'img' : null });
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.#listen();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#ignore();
    this.hovered = this.pressed = false;
  }

  protected override updated(changed: PropertyValues) {
    const { clip, spring } = this;
    const shape = this.#shape;
    morphShape(clip, shape, { spring });
    // Turned, the outline reaches further out than the box. An image grows a bit to fill it.
    const cover = this.spin || this.rotation % 360 ? shape.reach : 1;
    clip.style.setProperty('--_cover', cover.toFixed(3));
    if (changed.has('rotation') && (this.rotation || changed.get('rotation'))) {
      // Both at once, so that the content does not move.
      const parts = [clip, this.content].map((part) => beginTransition(part, ['rotate']));
      clip.style.setProperty('--_rotation', `${this.rotation}deg`);
      if (changed.get('rotation') !== undefined) for (const run of parts) run({ spring });
    }
    if (changed.has('spin')) this.#pace();
    if (changed.has('hover') || changed.has('press')) this.#listen();
  }

  /** The control that the shape is a part of, or else the shape. */
  #listen() {
    this.#ignore();
    if (!this.hover && !this.press) return;
    this.#target = this.closest('a, button, [tabindex]') ?? this;
    for (const type of EVENTS) this.#target.addEventListener(type, this.#react);
  }

  #ignore() {
    for (const type of EVENTS) this.#target?.removeEventListener(type, this.#react);
    this.#target = null;
  }

  readonly #react = (event: Event) => {
    const { type, pointerType } = event as PointerEvent;
    if (type === 'pointerenter') this.hovered = pointerType !== 'touch';
    if (type === 'pointerleave') this.hovered = false;
    this.pressed = type === 'pointerdown';
  };

  protected override render() {
    this.#first ??= `clip-path:${this.#shape.css}`;
    return html`<div class="shape" part="shape" style=${this.#first}>
      <div class="content"><slot></slot></div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-shape': M3eShape;
  }
}
