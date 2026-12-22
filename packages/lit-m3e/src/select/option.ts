import type { PropertyDeclaration } from 'lit';
import { define } from '../core/element.js';
import { M3eMenuItem } from '../menu/menu-item.js';

/** What brought the attention to an option while the focus is in the field. */
export type OptionHighlight = 'keyboard' | 'match' | 'pointer';

/** An element with options, such as a select. */
export interface OptionOwner extends HTMLElement {
  /** The page has selected or unselected an option. */
  optionSelected?(option: M3eOption): void;
}

/**
 * One choice in an `m3e-select` or an `m3e-autocomplete`.
 *
 * ```html
 * <m3e-option value="se" trailing-text="+46">Sweden</m3e-option>
 * ```
 *
 * Without `value`, the label is the value, as in a native `<option>`. An option with an empty value
 * takes the choice back, so the field is empty then. While an option is selected, a check takes the
 * place of the icon.
 *
 * @slot - Label. Short, in sentence case. The field shows it when the option is selected.
 * @slot icon - Icon or small image before the label.
 * @slot selected-icon - Icon while the option is selected, instead of the check.
 * @slot supporting-text - Second line, if it needs more than text.
 * @slot badge - An `m3e-badge` after the label.
 * @slot trailing-text - Text at the end, if it needs more than text.
 * @slot trailing-icon - Icon at the end.
 *
 * @csspart surface - The shape of the option.
 *
 * @see https://m3.material.io/components/menus/overview
 */
@define('m3e-option')
export class M3eOption extends M3eMenuItem {
  protected override defaultRole = 'option';

  /** Whether the page gave it a value, which can be empty. */
  private valued = false;
  private built = true;

  /** The value, or the label if there is none. @internal */
  get key(): string {
    return this.valued ? this.value : this.label;
  }

  /** @internal */
  set highlight(by: OptionHighlight | null) {
    this.setState('active', by === 'keyboard' || by === 'match');
    this.setState('keyboard', by === 'keyboard');
  }

  protected override get selectable() {
    return true;
  }

  protected override get swapsIcon() {
    return true;
  }

  override connectedCallback() {
    // The focus stays in the field.
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
    super.connectedCallback();
  }

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
    useNewValue?: boolean,
    newValue?: unknown,
  ) {
    super.requestUpdate(name, oldValue, options, useNewValue, newValue);
    // The constructors of the base classes set the defaults before this one is ready.
    if (!this.built) return;
    // Without the attribute it is `null`.
    if (name === 'value') this.valued = typeof this.value === 'string';
    if (name !== 'selected' || this.selected === oldValue) return;
    this.closest<OptionOwner>('m3e-select, m3e-autocomplete')?.optionSelected?.(this);
  }

  protected override describe() {
    const { supportingText, trailingText } = this;
    this.setAria({
      role: 'option',
      ariaSelected: this.selected,
      ariaDisabled: this.inactive ? 'true' : null,
      ariaDescription: [supportingText, trailingText].filter(Boolean).join(', ') || null,
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-option': M3eOption;
  }
}
