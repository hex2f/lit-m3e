import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ActionElement } from '../core/action.js';
import { define, flag, option } from '../core/element.js';
import { SlotController } from '../core/slots.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './button.css';

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'elevated' | 'text';
export type ButtonSize = 'xs' | 's' | 'm' | 'l' | 'xl';
export type ButtonShape = 'round' | 'square';

/**
 * A labelled button that performs an action, or toggles a binary state.
 *
 * Its corners morph when it is pressed and when it is selected. Rapid presses blend into each
 * other, because the shape spring carries its velocity over.
 *
 * @slot - Label. One to three words in sentence case.
 * @slot icon - Icon before the label.
 * @slot selected-icon - Icon while a toggle button is selected. Without it `icon` stays, and an
 * `m3e-icon` in it fills.
 *
 * @fires input - A toggle button was toggled. Cannot be cancelled.
 * @fires change - A toggle button was toggled. Cancel it to keep the previous state.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/buttons/overview
 */
@define('m3e-button')
export class M3eButton extends ActionElement {
  static override styles: CSSResultGroup = [ActionElement.styles, styles];

  /** Colour style, by emphasis. `text` has no toggle version. */
  @property(option) variant: ButtonVariant = 'filled';

  /** Extra small to extra large: 32, 40, 56, 96 and 136px high. */
  @property(option) size: ButtonSize = 's';

  /** Resting shape. A selected toggle button swaps it. */
  @property(option) shape: ButtonShape = 'round';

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
      <slot name="icon" ?hidden=${selected && this.#slots.has('selected-icon')}></slot>
      <slot name="selected-icon" ?hidden=${!selected}></slot>
      <slot></slot>
    `);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-button': M3eButton;
  }
}
