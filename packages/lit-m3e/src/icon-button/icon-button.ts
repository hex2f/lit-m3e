import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ActionElement } from '../core/action.js';
import { define, flag, option } from '../core/element.js';
import { SlotController } from '../core/slots.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './icon-button.css';

export type IconButtonVariant = 'filled' | 'tonal' | 'outlined' | 'standard';
export type IconButtonSize = 'xs' | 's' | 'm' | 'l' | 'xl';
export type IconButtonWidth = 'narrow' | 'default' | 'wide';
export type IconButtonShape = 'round' | 'square';

/**
 * A button with only an icon, for a common action that people know, or for turning something on
 * and off. Give it an `aria-label` that says what it does.
 *
 * @slot - Icon.
 * @slot selected-icon - Icon while a toggle button is selected. Without it the default icon stays,
 * and an `m3e-icon` fills.
 *
 * @fires input - A toggle button was toggled. Cannot be cancelled.
 * @fires change - A toggle button was toggled. Cancel it to keep the previous state.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/icon-buttons/overview
 */
@define('m3e-icon-button')
export class M3eIconButton extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  /** Colour style, by emphasis. */
  @property(option) variant: IconButtonVariant = 'filled';

  /** Extra small to extra large: 32, 40, 56, 96 and 136px high. */
  @property(option) size: IconButtonSize = 's';

  /** Width of the container. The default is as wide as high. */
  @property(option) width: IconButtonWidth = 'default';

  /** Resting shape. A selected toggle button swaps it. */
  @property(option) shape: IconButtonShape = 'round';

  /** Makes this a toggle button. */
  @property(flag) toggle = false;

  /** Whether a toggle button is on. */
  @property(flag) selected = false;

  readonly #morph = new StyleMotion(this, () => this.surface, ['border-radius'], {
    spring: 'fast-spatial',
  });

  readonly #slots = new SlotController(this);

  protected override pressedChanged(pressed: boolean) {
    this.#morph.run(() => super.pressedChanged(pressed));
  }

  protected override activate() {
    if (!this.toggle) return;
    this.selected = !this.selected;
    this.emit('input');
    if (!this.emit('change', { cancelable: true })) this.selected = !this.selected;
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has('toggle') || changed.has('selected')) {
      this.setAria({ ariaPressed: this.toggle ? this.selected : null });
    }
  }

  protected override render() {
    const selected = this.toggle && this.selected;
    return this.renderSurface(html`
      <slot ?hidden=${selected && this.#slots.has('selected-icon')}></slot>
      <slot name="selected-icon" ?hidden=${!selected}></slot>
    `);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-icon-button': M3eIconButton;
  }
}
