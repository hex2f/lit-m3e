import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement, option } from '../core/element.js';
import { RadioSet } from './radio-set.js';
import type { M3eRadio } from './radio.js';
import styles from './radio-group.css';

/**
 * Holds radio buttons of which one can be chosen, and gives them a name, a value and a common
 * state. Radio buttons with the same `name` also work together without it.
 *
 * Name the group with `aria-label` or `aria-labelledby`.
 *
 * ```html
 * <m3e-radio-group name="ship-to" value="home" aria-label="Ship to">
 *   <label><m3e-radio value="home"></m3e-radio> Home</label>
 *   <label><m3e-radio value="office"></m3e-radio> Office</label>
 * </m3e-radio-group>
 * ```
 *
 * @slot - Radio buttons with their labels, in any markup.
 *
 * @fires input - The user has chosen another radio button. It bubbles up from there.
 * @fires change - Like `input`. Cancel it to keep the previous choice.
 *
 * @see https://m3.material.io/components/radio-button/overview
 */
@define('m3e-radio-group')
export class M3eRadioGroup extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Name of the value in the submitted form. */
  @property(option) name = '';

  /**
   * Value of the chosen radio button. Empty if there is none. It can be set before the radio button
   * with this value is there.
   */
  @property() value = '';

  /** Whether the form needs a choice. */
  @property(flag) required = false;

  /** Turns all radio buttons off. */
  @property(flag) disabled = false;

  /** @internal */
  get set() {
    return RadioSet.of(this, '');
  }

  /** The radio buttons in the group. */
  get radios() {
    return this.set.radios as M3eRadio[];
  }

  /** @internal Whether the value of the group is the one of this radio button. */
  chooses(radio: { value: string }) {
    // As text: frameworks pass numbers on as they are.
    return String(this.value ?? '') === String(radio.value);
  }

  // At once and not with the next render, so that the form is right as well.
  override requestUpdate(...args: Parameters<M3eElement['requestUpdate']>) {
    super.requestUpdate(...args);
    if (args[0] === 'value' && this.hasUpdated && !isServer) this.#choose();
  }

  #choose() {
    const { radios, checked } = this.set;
    const chosen = radios.find((radio) => this.chooses(radio));
    if (chosen === checked) return;
    if (chosen) chosen.checked = true;
    else if (checked) checked.checked = false;
  }

  /** Whether a choice was made, if one is needed. Fires `invalid` on the radio button if not. */
  checkValidity() {
    return this.set.radios[0]?.checkValidity() ?? true;
  }

  /** Like `checkValidity`, and shows the problem. */
  reportValidity() {
    return this.set.radios[0]?.reportValidity() ?? true;
  }

  override focus(options?: FocusOptions) {
    [...this.set.tabStops()][0]?.focus(options);
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.setAria({
      role: 'radiogroup',
      ariaRequired: this.required || null,
      ariaDisabled: this.disabled || null,
    });
    if (isServer) return;
    if (!this.hasUpdated && this.value) this.#choose();
    const { checked } = this.set;
    // The chosen radio button got another value, and none has taken over the old one.
    if (checked && !this.chooses(checked)) this.value = checked.value;
    this.set.changed();
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-radio-group': M3eRadioGroup;
  }
}
