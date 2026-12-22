import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { autoLayout, type LayoutOptions, type Presence } from '../core/layout.js';
import type { Spring, SpringToken } from '../core/motion.js';
import styles from './motion-group.css';

/**
 * Lets its children glide to their new places whenever the layout changes: when one is added,
 * removed, moved, hidden or resized, and when the class of the group changes. The change itself
 * needs no code for motion, whatever framework makes it.
 *
 * ```html
 * <m3e-motion-group style="display:grid;gap:8px" enter="scale">
 *   <m3e-card>…</m3e-card>
 * </m3e-motion-group>
 * ```
 *
 * It is the element for `autoLayout()` from `lit-m3e/motion`, for places without a script. Give it a
 * layout with `gap`: margins that collapse cannot be animated. For a change that it cannot see, such
 * as a class further out, or for elements that become others, use `animateLayout()`.
 *
 * Children that are removed stay visible until they have faded. Until then they are `inert`, have the
 * attribute `data-leaving` and are the last ones in the group.
 *
 * With reduced motion everything is in its new place at once, and only fades remain.
 *
 * @slot - What moves. Direct children only, but a group can be in another one.
 *
 * @see https://m3.material.io/styles/motion/overview/how-it-works
 */
@define('m3e-motion-group')
export class M3eMotionGroup extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** How a new child appears. `expand` opens it along the direction of the layout. */
  @property(option) enter: Presence = 'expand';

  /** How a child that is removed leaves. */
  @property(option) exit: Presence = 'fade';

  /** What happens if the size of a child changes. With `none` it has its new size at once. */
  @property(option) resize: 'spring' | 'none' = 'spring';

  /**
   * The spring for places and sizes: the name of a token, such as `fast-spatial`, or as a property
   * also one of your own.
   */
  @property() spring: SpringToken | Spring = 'default-spatial';

  /** Show changes at once. For the time in which something else moves the children. */
  @property(flag) disabled = false;

  /** Read again for every change. */
  readonly #options: LayoutOptions = {};
  #stop?: (() => void) | undefined;

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) void this.#start();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#end();
  }

  async #start() {
    // An element that has not rendered yet has no size. It would push the others away later.
    await Promise.all(
      [...this.children].map((child) => (child as Partial<M3eElement>).updateComplete),
    );
    if (!this.isConnected || this.disabled) return;
    this.#stop ??= autoLayout(this, this.#options);
  }

  #end() {
    this.#stop?.();
    this.#stop = undefined;
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    const { enter, exit, spring, resize } = this;
    Object.assign(this.#options, { enter, exit, spring, resize: resize !== 'none' });
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (!changed.has('disabled')) return;
    if (this.disabled) this.#end();
    else void this.#start();
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-motion-group': M3eMotionGroup;
  }
}
