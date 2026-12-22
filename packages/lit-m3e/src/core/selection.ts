import { isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import action from './action.css';
import { flag } from './element.js';
import { FormControlElement, type FormValue } from './form-control.js';
import { nameByLabels } from './labels.js';
import { PressController, type PressOptions } from './press.js';
import surface from './surface.css';

/**
 * Base class for checkbox, radio button and switch.
 *
 * The element itself is the control, as with a native input: it takes the focus, carries the role,
 * and a `<label>` around it or with `for` names it and passes clicks on.
 */
export abstract class SelectionControlElement extends FormControlElement {
  static override styles: CSSResultGroup = [surface, action];

  /** Whether the control is on. */
  @property(flag) checked = false;

  /** What the form gets while the control is on. */
  @property() value = 'on';

  @query('.surface') protected readonly surface!: HTMLElement | null;

  protected abstract readonly defaultRole: 'checkbox' | 'radio' | 'switch';

  protected readonly press = new PressController(this, this.pressOptions());

  /** State to go back to when the form is reset. */
  #initial = false;

  /** When a pointer or key on the element itself has last shown a press. */
  #shown = -Infinity;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('pointerup', () => (this.#shown = performance.now()));
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
    this.addEventListener('focus', () => nameByLabels(this, this.internals.labels));
    this.addEventListener('blur', () => this.press.release());
  }

  /**
   * Change the state as a click does. Returns a function that takes it back, or `null` if there was
   * nothing to change.
   */
  protected abstract toggle(): (() => void) | null;

  protected pressOptions(): PressOptions {
    return {
      surface: () => this.surface,
      isDisabled: () => this.isDisabled,
      onChange: (pressed) => this.pressedChanged(pressed),
    };
  }

  /** Called when a press starts and ends. Override to add motion. */
  protected pressedChanged(pressed: boolean) {
    // The pressed layer has the colour of the state to come. It keeps it while it fades.
    if (pressed) this.setState('pressed-on', this.checked);
    this.setState('pressed', pressed);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.updateFocusable();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (!this.hasUpdated) this.#initial = this.checked;
    this.setAria({ role: this.defaultRole, ariaDisabled: this.isDisabled ? 'true' : null });
    if (this.hasUpdated && (changed.has('disabled') || changed.has('fieldsetDisabled'))) {
      this.updateFocusable();
    }
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    nameByLabels(this, this.internals.labels);
  }

  /** The tab index in place before the element was disabled. */
  #tabIndex: string | null = null;

  protected updateFocusable() {
    if (isServer) return;
    if (!this.isDisabled) {
      if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', this.#tabIndex ?? '0');
      this.#tabIndex = null;
    } else if (this.hasAttribute('tabindex')) {
      this.#tabIndex = this.getAttribute('tabindex');
      this.removeAttribute('tabindex');
    }
  }

  protected formValue(): FormValue {
    return this.checked ? this.value : null;
  }

  protected override formState(): FormValue {
    return this.checked ? 'on' : 'off';
  }

  formResetCallback() {
    this.checked = this.#initial;
  }

  formStateRestoreCallback(state: FormValue) {
    this.checked = state === 'on';
  }

  /** Whether a key works like a click. */
  protected isActivationKey(key: string): boolean {
    return key === ' ';
  }

  /** A click is on its way up to the label around the element. */
  #inLabel = false;

  override click() {
    this.#inLabel = false;
    super.click();
    this.#inLabel = false;
  }

  readonly #click = (event: Event) => {
    // Firefox lets the label send a click back that came from the element itself.
    if (this.isDisabled || this.#inLabel) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this.closest('label')) {
      this.#inLabel = true;
      setTimeout(() => (this.#inLabel = false));
    }
    if (event.defaultPrevented) return;
    // A click on the label comes without a press on the control itself.
    if (event.isTrusted && performance.now() - this.#shown > 300) this.press.tap();
    this.change();
  };

  /** Change the state on behalf of the user: with events, of which `change` can take it back. */
  protected change() {
    const undo = this.toggle();
    if (!undo) return;
    this.emit('input');
    if (!this.emit('change', { cancelable: true })) undo();
  }

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.target !== this || event.defaultPrevented || !this.isActivationKey(event.key)) return;
    event.preventDefault(); // No page scroll.
    if (event.repeat || this.isDisabled) return;
    if (event.key === ' ') {
      this.press.press();
    } else {
      this.press.tap();
      this.#shown = performance.now();
      this.click();
    }
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (event.target !== this || event.key !== ' ' || !this.press.pressed) return;
    this.press.release();
    if (event.defaultPrevented) return;
    this.#shown = performance.now();
    this.click();
  };
}
