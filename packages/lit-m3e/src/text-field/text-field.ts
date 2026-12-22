import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { define, flag, option } from '../core/element.js';
import { composes, type FormValue } from '../core/form-control.js';
import { fill, strings } from '../core/strings.js';
import { FieldElement, TYPING } from './field.js';
import { visibilityIcon, visibilityOffIcon } from './icons.js';
import { submitImplicitly } from './reporting.js';
import styles from './text-field.css';

export { FieldElement, type FieldVariant } from './field.js';

export type TextFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'number'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'time'
  | 'week';

/** The browser shows a format in these, also while they are empty. */
const FORMATTED = new Set(['date', 'datetime-local', 'month', 'time', 'week']);

type TextControl = HTMLInputElement | HTMLTextAreaElement;

/**
 * A field for typing text.
 *
 * ```html
 * <m3e-text-field label="Email" type="email" name="email" required></m3e-text-field>
 * ```
 *
 * It takes part in forms like a native input. When a form is submitted with a wrong value, the field
 * shows the message of the browser below, or your `error-text`.
 *
 * Say in the page which fields are `required`: with a note above the form, with "Required" as
 * supporting text, or with an asterisk in the label that the page explains.
 *
 * With `type="textarea"` it has several lines, and grows with the text from `rows` to `max-rows`.
 *
 * @slot leading-icon - Icon or small image at the start. Can be a button.
 * @slot trailing-icon - Icon at the end. Can be a button.
 * @slot prefix - Text before the value, if it needs more than `prefix-text`.
 * @slot suffix - Text after the value, if it needs more than `suffix-text`.
 * @slot supporting-text - Help below the field, if it needs more than text.
 *
 * @fires input - The value changes while typing.
 * @fires change - The value has changed, when the field loses the focus or with Enter.
 * @fires select - Some of the text was selected.
 *
 * @csspart field - The container.
 * @csspart label - The label.
 * @csspart control - The native input.
 * @csspart counter - The character counter.
 *
 * @cssprop --m3e-field-shape - Corners of the container, such as `12px 12px 4px 4px` for the first
 * of several connected fields.
 *
 * @cssstate focused - Has the focus.
 * @cssstate floating - The label is at the top.
 * @cssstate error - Shows a problem.
 *
 * @see https://m3.material.io/components/text-fields/overview
 */
@define('m3e-text-field')
export class M3eTextField extends FieldElement {
  static override styles: CSSResultGroup = [FieldElement.styles, styles];

  protected static override passedOn = TYPING;

  /** Kind of the value, as for a native input. `textarea` has several lines. */
  @property(option) type: TextFieldType = 'text';

  /** The text. The attribute is the initial value, which a reset brings back. */
  @property()
  get value(): string {
    return this.#value;
  }

  set value(value: string | null | undefined) {
    this.#value = String(value ?? '');
  }

  #value = '';

  /** Text before the value, such as a currency. Not a part of the value. */
  @property({ attribute: 'prefix-text' }) prefixText = '';

  /** Text after the value, such as a unit. Not a part of the value. */
  @property({ attribute: 'suffix-text' }) suffixText = '';

  /** What the browser may fill in, such as `email` or `street-address`. */
  @property() autocomplete = '';

  /** Regular expression that the whole value has to match. */
  @property() pattern?: string;

  /** Least number of characters. */
  @property({ type: Number, attribute: 'minlength' }) minLength?: number;

  /** Most characters. People cannot type more. */
  @property({ type: Number, attribute: 'maxlength' }) maxLength?: number;

  /** Smallest number or earliest date. */
  @property() min?: string;

  /** Largest number or latest date. */
  @property() max?: string;

  /** Steps between numbers. `any` allows all. */
  @property() step?: string;

  /** Several addresses, separated by commas. For `type="email"`. */
  @property(flag) multiple = false;

  /** Lines at least. For `type="textarea"`. */
  @property({ type: Number }) rows = 1;

  /** Lines at most. More text scrolls. For a fixed height, the same as `rows`. */
  @property({ type: Number, attribute: 'max-rows' }) maxRows?: number;

  /** Shows how many characters the value has, and how many it can have. */
  @property(flag) counter = false;

  /** A button that shows a password while typing. */
  @property(flag) reveal = false;

  @state() private revealed = false;
  @state() private autofilled = false;

  /** The native control, if there is one already. */
  get #native() {
    return this.hasUpdated ? (this.control as TextControl | null) : null;
  }

  protected override get populated() {
    return (
      this.value !== '' ||
      this.autofilled ||
      FORMATTED.has(this.type) ||
      // Half of a number is not a value yet.
      (this.type === 'number' && Boolean(this.#native?.validity.badInput))
    );
  }

  protected override get count() {
    if (!this.counter) return null;
    const n = this.value.length;
    const max = this.maxLength;
    return max === undefined
      ? { text: `${n}`, label: fill(strings.characters, { n }) }
      : { text: `${n}/${max}`, label: fill(strings.charactersOf, { n, max }) };
  }

  protected override get endsWithIcon() {
    return this.reveal && this.type === 'password';
  }

  // The value.

  /** The value that a reset brings back. */
  get defaultValue(): string {
    return this.getAttribute('value') ?? '';
  }

  set defaultValue(value: string) {
    this.setAttribute('value', value);
  }

  protected override formValue(): FormValue {
    return this.value;
  }

  override formResetCallback() {
    super.formResetCallback();
    this.value = this.defaultValue;
  }

  override formStateRestoreCallback(value: FormValue) {
    this.value = String(value ?? '');
  }

  protected override validate() {
    const control = this.#native;
    if (!control) return null;
    this.#sync(control);
    if (control.validity.valid) return null;
    const flags: ValidityStateFlags = {};
    for (const name in control.validity)
      if (control.validity[name as keyof ValidityState])
        flags[name as keyof ValidityStateFlags] = true;
    return { flags, message: control.validationMessage };
  }

  /** The native control checks the value, so it has to know about changes at once. */
  #sync(control: TextControl) {
    const set = (name: string, value: string | number | undefined | null) => {
      if (value === undefined || value === null || value === '') control.removeAttribute(name);
      else if (control.getAttribute(name) !== String(value))
        control.setAttribute(name, String(value));
    };
    if (control instanceof HTMLInputElement) {
      const type = this.type === 'password' && this.revealed ? 'text' : this.type;
      if (control.type !== type) control.type = type;
      control.multiple = this.multiple;
      set('min', this.min);
      set('max', this.max);
      set('step', this.step);
      set('pattern', this.pattern);
    }
    control.required = this.required;
    control.readOnly = this.readOnly;
    set('minlength', this.minLength);
    set('maxlength', this.maxLength);
    if (control.value !== this.value) control.value = this.value;
  }

  protected override clear() {
    this.value = '';
    // An unfinished number is not in the value.
    const control = this.#native;
    if (control) control.value = '';
  }

  // Selection, as of a native input.

  /** Select the whole text. */
  select() {
    this.#native?.select();
  }

  /** Where the selection starts, or where the text cursor is. */
  get selectionStart(): number | null {
    return this.#native?.selectionStart ?? null;
  }

  set selectionStart(at: number | null) {
    const control = this.#native;
    if (control) control.selectionStart = at;
  }

  /** Where the selection ends. */
  get selectionEnd(): number | null {
    return this.#native?.selectionEnd ?? null;
  }

  set selectionEnd(at: number | null) {
    const control = this.#native;
    if (control) control.selectionEnd = at;
  }

  get selectionDirection(): HTMLInputElement['selectionDirection'] {
    return this.#native?.selectionDirection ?? null;
  }

  /** Select a part of the text. */
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none') {
    this.#native?.setSelectionRange(start, end, direction);
  }

  /** Replace a part of the text. */
  setRangeText(text: string, start?: number, end?: number, mode?: SelectionMode) {
    const control = this.#native;
    if (!control) return;
    if (start === undefined) control.setRangeText(text);
    else control.setRangeText(text, start, end ?? start, mode);
    this.value = control.value;
  }

  /** The value as a number, or `NaN`. */
  get valueAsNumber(): number {
    const control = this.#native;
    return control instanceof HTMLInputElement ? control.valueAsNumber : NaN;
  }

  set valueAsNumber(value: number) {
    this.value = Number.isNaN(value) ? '' : String(value);
  }

  /** Add one or more steps to a number or date. */
  stepUp(steps?: number) {
    this.#step(steps ?? 1);
  }

  /** Take away one or more steps. */
  stepDown(steps?: number) {
    this.#step(-(steps ?? 1));
  }

  #step(steps: number) {
    const control = this.#native;
    if (!(control instanceof HTMLInputElement)) return;
    control.stepUp(steps);
    this.value = control.value;
  }

  /** Open the picker of the browser, for dates and times. */
  showPicker() {
    const control = this.#native;
    if (control instanceof HTMLInputElement) control.showPicker();
  }

  // Events of the native control.

  readonly #input = () => {
    this.value = this.#native!.value;
    this.#fit();
    // Half of a number moves the label too.
    this.requestUpdate();
  };

  readonly #change = () => this.emit('change');

  readonly #selected = () => this.emit('select');

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || composes(event) || this.type === 'textarea') return;
    // Native inputs do it after all listeners had a chance to cancel.
    setTimeout(() => {
      if (!event.defaultPrevented && this.form) submitImplicitly(this.form);
    });
  };

  /** The browser tells nobody when it fills in a value on load. A style starts an animation then. */
  readonly #animated = ({ animationName }: AnimationEvent) => {
    if (animationName === 'autofilled') this.autofilled = true;
    else if (animationName === 'edited') this.autofilled = false;
  };

  /** Browsers without `field-sizing` get the height of the text by script. */
  #fit() {
    const control = this.#native;
    if (this.type !== 'textarea' || !control || CSS.supports('field-sizing', 'content')) return;
    control.style.blockSize = 'auto';
    control.style.blockSize = `${control.scrollHeight}px`;
  }

  readonly #toggle = () => {
    const control = this.#native!;
    const { selectionStart, selectionEnd } = control;
    this.revealed = !this.revealed;
    this.#sync(control);
    // Some browsers lose the caret with the type.
    if (this.focused) control.setSelectionRange(selectionStart, selectionEnd);
  };

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    const control = this.#native;
    if (!control) return;
    if (changed.has('type')) this.syncForm();
    this.#sync(control);
    if (changed.has('value') || changed.has('type')) this.#fit();
  }

  protected override renderControl() {
    const area = this.type === 'textarea';
    const common = {
      invalid: this.failing ? 'true' : nothing,
      name: ifDefined(this.controlLabel),
      autocomplete: (this.autocomplete || nothing) as string,
      // Without script it has its value too.
      value: isServer ? this.value : nothing,
    };
    const lines = this.maxRows
      ? `--_rows:${this.rows};--_max:${this.maxRows}`
      : `--_rows:${this.rows}`;
    return html`<slot name="prefix" class="affix">${this.prefixText}</slot>
      ${
        area
          ? html`<textarea
              id="control"
              class="control"
              part="control"
              rows=${this.rows}
              style=${lines}
              placeholder=${this.placeholder || nothing}
              autocomplete=${common.autocomplete}
              aria-label=${common.name}
              aria-invalid=${common.invalid}
              aria-describedby=${this.describedBy}
              ?disabled=${this.isDisabled}
              @input=${this.#input}
              @change=${this.#change}
              @select=${this.#selected}
              @animationstart=${this.#animated}
            ></textarea>`
          : html`<input
              id="control"
              class="control"
              part="control"
              type=${this.type}
              value=${common.value}
              placeholder=${this.placeholder || nothing}
              autocomplete=${common.autocomplete}
              aria-label=${common.name}
              aria-invalid=${common.invalid}
              aria-describedby=${this.describedBy}
              ?disabled=${this.isDisabled}
              @input=${this.#input}
              @change=${this.#change}
              @select=${this.#selected}
              @keydown=${this.#keydown}
              @animationstart=${this.#animated}
            />`
      }
      <slot name="suffix" class="affix">${this.suffixText}</slot>`;
  }

  protected override renderTrailing() {
    if (!this.endsWithIcon) return nothing;
    return html`<m3e-icon-button
      variant="standard"
      aria-label=${this.revealed ? strings.hidePassword : strings.showPassword}
      ?disabled=${this.isDisabled}
      @click=${this.#toggle}
      >${this.revealed ? visibilityOffIcon : visibilityIcon}</m3e-icon-button
    >`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-text-field': M3eTextField;
  }
}
