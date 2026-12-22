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

  /** The form the control belongs to. */
  get form() {
    return this.internals.form;
  }

  /** The `<label>` elements of the control. */
  get labels() {
    return this.internals.labels;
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
