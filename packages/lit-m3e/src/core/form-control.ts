import { isServer, type PropertyDeclaration, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ControlElement } from './control.js';
import { flag, option } from './element.js';

export type FormValue = File | string | FormData | null;

export { composes } from './focus.js';

const messages = new Map<string, string>();

/** The browser's own message for a problem, in the language of the user. */
export function nativeMessage(problem: 'valueMissing', type = 'text'): string {
  const key = `${problem}/${type}`;
  let message = messages.get(key);
  if (message === undefined) {
    const input = document.createElement('input');
    input.type = type;
    input.required = true;
    if (type === 'radio') input.name = 'x';
    message = input.validationMessage || 'Please fill out this field.';
    messages.set(key, message);
  }
  return message;
}

/**
 * Base class for controls with a value: they are submitted, reset, restored and validated with the
 * form around them, like native inputs.
 */
export abstract class FormControlElement extends ControlElement {
  /** Name of the value in the submitted form. */
  @property(option) name = '';

  /** Whether the form needs a value here. */
  @property(flag) required = false;

  #customError = '';

  /** The value to submit. `null` submits nothing. */
  protected abstract formValue(): FormValue;

  /** What the browser stores to restore the control later. Default: the value. */
  protected formState(): FormValue {
    return this.formValue();
  }

  /** Back to the initial value, on `form.reset()`. */
  abstract formResetCallback(): void;

  /** Bring back a state from `formState`, on navigation or autofill. */
  abstract formStateRestoreCallback(state: FormValue): void;

  /** Problems with the current value, and the message for people. */
  protected validate(): { flags: ValidityStateFlags; message: string } | null {
    return null;
  }

  /**
   * Where the browser points its message at. Default: the inner field, else the element itself.
   * Firefox and Safari also focus it, and show nothing at all if it cannot take the focus.
   */
  protected validityAnchor(): HTMLElement | undefined {
    return this.renderRoot?.querySelector<HTMLElement>('input, textarea') ?? undefined;
  }

  get validity() {
    this.#syncValidity();
    return this.internals.validity;
  }

  get validationMessage() {
    this.#syncValidity();
    return this.internals.validationMessage;
  }

  get willValidate() {
    return this.internals.willValidate;
  }

  /** Whether the value is valid. Fires `invalid` if it is not. */
  checkValidity() {
    this.#syncValidity();
    return this.internals.checkValidity();
  }

  /** Like `checkValidity`, and shows the problem. */
  reportValidity() {
    this.#syncValidity();
    return this.internals.reportValidity();
  }

  /** Set an error of your own. An empty string clears it. */
  setCustomValidity(message: string) {
    this.#customError = message;
    this.#syncValidity();
    this.requestUpdate();
  }

  /** The own error, if any. */
  protected get customError() {
    return this.#customError;
  }

  // The form has to be right as soon as a property is set, not only after the next render:
  // `checkbox.checked = true; form.requestSubmit()` works with native controls too.
  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
    useNewValue?: boolean,
    newValue?: unknown,
  ) {
    super.requestUpdate(name, oldValue, options, useNewValue, newValue);
    if (name !== undefined && this.hasUpdated) this.syncForm();
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.syncForm();
  }

  /** Tell the form about the current value and its validity. */
  protected syncForm() {
    if (isServer) return;
    // The browser leaves a disabled control out as well, but only after the next render.
    this.internals.setFormValue(this.isDisabled ? null : this.formValue(), this.formState());
    this.#syncValidity();
  }

  #syncValidity() {
    if (isServer) return;
    const problem = this.validate();
    const message = this.#customError || problem?.message || '';
    const flags = { ...problem?.flags, ...(this.#customError && { customError: true }) };
    if (message) this.internals.setValidity(flags, message, this.validityAnchor());
    else this.internals.setValidity({});
  }
}
