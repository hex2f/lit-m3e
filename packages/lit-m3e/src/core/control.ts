import { isServer, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { flag, M3eElement } from './element.js';

/** Whether a `<fieldset disabled>` applies. Controls in its first legend are exempt. */
function inDisabledFieldset(element: Element) {
  let fieldset = element.parentElement?.closest('fieldset[disabled]');
  while (fieldset) {
    const legend = [...fieldset.children].find((child) => child.localName === 'legend');
    if (!legend?.contains(element)) return true;
    fieldset = fieldset.parentElement?.closest('fieldset[disabled]');
  }
  return false;
}

/** Base class for everything that can be in a form and can be disabled. */
export abstract class ControlElement extends M3eElement {
  static formAssociated = true;

  /** Turns the control off. It cannot be focused, and is not submitted. */
  @property(flag) disabled = false;

  /** Disabled by a `<fieldset>` around the control. */
  @state() protected fieldsetDisabled = false;

  /** Off, by the control's own attribute or by a `<fieldset disabled>` around it. */
  protected get isDisabled() {
    return this.disabled || this.fieldsetDisabled;
  }

  /** The form the control belongs to. Set the `id` of a form for one that is not around it. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }
  // Native controls only have the attribute for it. React sets properties where there are any.
  set form(id: string | null) {
    if (id === null) this.removeAttribute('form');
    else this.setAttribute('form', id);
  }

  /** The `<label>` elements of the control. */
  get labels() {
    return this.internals.labels;
  }

  /**
   * Submit or reset the form because of a click on a button. Native buttons do it after all
   * listeners had a chance to cancel.
   */
  protected actOnForm(
    event: Event,
    { type, name, value }: { type: 'button' | 'submit' | 'reset'; name: string; value: string },
  ) {
    if (type === 'button') return;
    setTimeout(() => {
      const { form } = this;
      if (event.defaultPrevented || !form) return;
      if (type === 'reset') {
        form.reset();
        return;
      }
      if (name) this.internals.setFormValue(value);
      form.requestSubmit();
      this.internals.setFormValue(null);
    });
  }

  /** @internal */
  formDisabledCallback() {
    this.fieldsetDisabled = inDisabledFieldset(this);
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // The callback above does not run while the own attribute decides.
    if (changed.has('disabled') && !isServer) {
      this.fieldsetDisabled = inDisabledFieldset(this);
    }
  }
}
