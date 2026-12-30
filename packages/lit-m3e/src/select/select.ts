import { html, nothing, type CSSResultGroup } from 'lit';
import { define } from '../core/element.js';
import { arrowDropDownIcon } from '../core/icons.js';
import { TypeAhead } from '../core/roving.js';
import { ListFieldElement } from './list-field.js';
import type { M3eOption } from './option.js';
import styles from './select.css';

export { M3eOption } from './option.js';

/** Options that Page Up and Page Down go past. */
const PAGE = 10;

/**
 * A field for choosing from a list that opens below it. For lists of up to about 15 options. If
 * people have to search in the list, use `m3e-autocomplete`. If they should see all options at once,
 * use radio buttons or chips.
 *
 * ```html
 * <m3e-select label="Size" name="size" required>
 *   <m3e-option value="s">Small</m3e-option>
 *   <m3e-option value="m">Medium</m3e-option>
 * </m3e-select>
 * ```
 *
 * It takes part in forms like a native select. Set the choice with `value`, or with `selected` on an
 * option. Options can be in an `m3e-menu-group` with a `label`.
 *
 * @slot - `m3e-option`, `m3e-menu-group` and `m3e-divider` elements.
 * @slot leading-icon - Icon or small image at the start.
 * @slot supporting-text - Help below the field, if it needs more than text.
 *
 * @fires input - The user has chosen or cleared something.
 * @fires change - The user has chosen or cleared something. Cancel it to keep the previous choice.
 * @fires open - The list starts to open. Does not bubble.
 * @fires opened - The list is open and at rest. Does not bubble.
 * @fires close - The list starts to close. Cancelable if the user closes it. Does not bubble.
 * @fires closed - The list is gone. Does not bubble.
 *
 * @csspart field - The container.
 * @csspart label - The label.
 * @csspart control - The text of the choice.
 *
 * @cssprop --m3e-field-shape - Corners of the container.
 * @cssprop [--m3e-menu-max-height=292px] - Largest height of the list. The default shows six options.
 * @cssprop --m3e-menu-max-width - Lets the list be wider than the field, up to this width.
 *
 * @cssstate focused - Has the focus.
 * @cssstate floating - The label is at the top.
 * @cssstate error - Shows a problem.
 *
 * @see https://m3.material.io/components/menus/guidelines
 */
@define('m3e-select')
export class M3eSelect extends ListFieldElement {
  static override styles: CSSResultGroup = [ListFieldElement.styles, styles];

  readonly #typeAhead = new TypeAhead();

  protected override get endsWithIcon() {
    return true;
  }

  readonly #keydown = (event: KeyboardEvent) => {
    const { key, altKey, ctrlKey, metaKey } = event;
    if (event.defaultPrevented || ctrlKey || metaKey || this.readOnly) return;
    const { active, open } = this;
    if (key === 'Tab') {
      // The option that the keyboard is on is the choice. The focus goes on.
      if (open && active && this.byKeyboard && !this.multiple) this.choose(active);
      this.open = false;
      return;
    }
    const typed = key.length === 1 && !altKey && (key !== ' ' || this.#typeAhead.running);
    let next: M3eOption | undefined;
    if (typed) next = this.#find(key);
    else if (key === 'Enter' || key === ' ') {
      if (open && active) this.choose(active);
      else next = this.#current;
    } else if (altKey && key === 'ArrowUp') {
      if (open && active && !this.multiple) this.choose(active);
      this.open = false;
    } else if (key === 'ArrowDown') next = open && !altKey ? this.step(1) : this.#current;
    else if (key === 'ArrowUp') next = open ? this.step(-1) : this.#current;
    else if (key === 'Home') next = this.choices[0];
    else if (key === 'End') next = this.choices.at(-1);
    else if (key === 'PageDown' && open) next = this.step(PAGE);
    else if (key === 'PageUp' && open) next = this.step(-PAGE);
    else return;
    event.preventDefault();
    if (next) this.openAt(next, 'keyboard');
  };

  /** Where the list opens. */
  get #current() {
    return this.active ?? this.selectedOptions[0] ?? this.choices[0];
  }

  #find(key: string) {
    const { choices } = this;
    const from = this.active ?? this.selectedOptions[0];
    const at = from ? choices.indexOf(from) : -1;
    return this.#typeAhead.find(key, choices, at, (option) => option.label) ?? this.#current;
  }

  protected override renderControl() {
    const { label, placeholder } = this;
    return html`<div
      id="control"
      class="control"
      part="control"
      role="combobox"
      tabindex=${this.isDisabled ? nothing : 0}
      aria-haspopup="listbox"
      aria-expanded=${this.open}
      aria-controls="list"
      aria-labelledby=${label ? 'label' : nothing}
      aria-label=${this.controlLabel ?? nothing}
      aria-describedby=${this.describedBy}
      aria-required=${this.required ? 'true' : nothing}
      aria-invalid=${this.failing ? 'true' : nothing}
      aria-readonly=${this.readOnly ? 'true' : nothing}
      aria-disabled=${this.isDisabled ? 'true' : nothing}
      @keydown=${this.#keydown}
    >
      ${
        this.populated
          ? this.values.map((value) => this.labelOf(value)).join(', ')
          : placeholder
            ? html`<span class="placeholder" aria-hidden="true">${placeholder}</span>`
            : nothing
      }
    </div>`;
  }

  protected override renderTrailing() {
    return html`<span class="arrow">${arrowDropDownIcon}</span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-select': M3eSelect;
  }
}
