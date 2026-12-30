import type { PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ActionElement } from '../core/action.js';
import { flag } from '../core/element.js';
import { StyleMotion } from '../core/style-motion.js';

/**
 * What buttons and icon buttons have in common: they can be toggled, and their corners morph when
 * they are pressed and selected.
 */
export abstract class ToggleButtonElement extends ActionElement {
  /** Makes this a toggle button. */
  @property(flag) toggle = false;

  /** Whether a toggle button is on. */
  @property(flag) selected = false;

  readonly #morph = new StyleMotion(this, () => this.surface, ['border-radius'], {
    spring: 'fast-spatial',
  });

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
    const on = this.toggle ? this.selected : null;
    // A button group with a single choice turns its buttons into radio buttons.
    const radio = this.getAttribute?.('role') === 'radio';
    this.setAria({ ariaPressed: radio ? null : on, ariaChecked: radio ? on : null });
  }
}
