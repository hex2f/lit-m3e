import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { flag, option } from '../core/element.js';
import { FormControlElement } from '../core/form-control.js';
import { cancelIcon, errorIcon } from '../core/icons.js';
import { beginTransition, isMoving } from '../core/motion.js';
import { isServed, SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import styles from './field.css';
import { moveLabel } from './label-motion.js';
import { currentReport, focusFirst, reporting, watchForm } from './reporting.js';

export type FieldVariant = 'filled' | 'outlined';

/** Attributes of every HTML element that a control for typing has to know. */
export const TYPING = ['autocapitalize', 'autocorrect', 'enterkeyhint', 'inputmode', 'spellcheck'];

let keyboard = false;
let listening = false;

/** `:focus-visible` always matches in a text field, so this finds out what brought the focus. */
function watchInput() {
  if (listening) return;
  listening = true;
  document.addEventListener('keydown', () => (keyboard = true), true);
  document.addEventListener('pointerdown', () => (keyboard = false), true);
}

/**
 * The frame that text field, select and autocomplete have in common: the container with its label,
 * the icons, the text below, and how a problem with the value is shown.
 *
 * A subclass renders its control into it with `renderControl()`.
 */
export abstract class FieldElement extends FormControlElement {
  static override styles: CSSResultGroup = styles;

  static override shadowRootOptions: ShadowRootInit = {
    ...FormControlElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** Attributes that the control gets from the field. */
  protected static passedOn: readonly string[] = [];

  static override get observedAttributes() {
    return [...super.observedAttributes, ...this.passedOn, 'aria-label'];
  }

  /** `outlined` where a filled container has too little contrast. Use one variant per form. */
  @property(option) variant: FieldVariant = 'filled';

  /** The look before M3 Expressive, with a line below or a gap in the outline. */
  @property(flag) baseline = false;

  /** Says what to enter. Always visible, so keep it short. */
  @property() label = '';

  /** Example or format, while the field is empty. The label then stays at the top. */
  @property() placeholder = '';

  /** Help below the field. */
  @property({ attribute: 'supporting-text' }) supportingText = '';

  /** Shows the field with a problem that you have found. */
  @property(flag) error = false;

  /**
   * How to solve the problem. It takes the place of the supporting text, and of the message of the
   * browser when a form with the field is submitted.
   */
  @property({ attribute: 'error-text' }) errorText = '';

  /** Shows the value, but does not let people change it. */
  @property({ ...flag, attribute: 'readonly' }) readOnly = false;

  /** A button that empties the field. */
  @property(flag) clearable = false;

  @state() protected focused = false;

  /** The message of the browser, after a failed submit. */
  @state() private problem = '';

  @query('.field') protected readonly field!: HTMLElement;
  @query('.label') private readonly labelElement!: HTMLElement | null;
  @query('.outline') private readonly outline!: HTMLElement;
  @query('.below') private readonly below!: HTMLElement;

  /** The focusable element with the role. */
  @query('#control') protected readonly control!: HTMLElement | null;

  protected readonly slots = new SlotController(this);

  #byKeyboard = false;
  /** Within an update. An element that loses the focus because of it does not count. */
  protected rendering = false;

  #floated = false;
  #filled = false;
  #resize: ResizeObserver | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('focusin', () => {
      this.#byKeyboard = keyboard;
      this.focused = true;
    });
    this.addEventListener('focusout', () => {
      if (this.rendering) return;
      this.focused = false;
      this.left();
    });
    this.addEventListener('invalid', this.#invalid);
  }

  /** Whether there is something in the place where the label rests. */
  protected abstract get populated(): boolean;

  protected abstract renderControl(): unknown;

  /** Empty the field, without events. */
  protected abstract clear(): void;

  /** The focus has left the field. */
  protected left() {}

  /** What follows after the trailing icon, inside of the container. */
  protected renderTrailing(): unknown {
    return nothing;
  }

  /** Whether `renderTrailing` has an icon at the end. */
  protected get endsWithIcon() {
    return false;
  }

  /** What follows after the container, such as a menu. */
  protected renderPopup(): unknown {
    return nothing;
  }

  /** What the counter shows, and what a screen reader says. */
  protected get count(): { text: string; label: string } | null {
    return null;
  }

  /** Whether the label is at the top. */
  protected get floating() {
    return this.populated || this.focused || Boolean(this.placeholder);
  }

  /** Whether the field shows a problem. */
  protected get failing() {
    return (this.error || Boolean(this.problem)) && !this.isDisabled;
  }

  /** `aria-describedby` for the control. A hidden text would be read too, so only what is there. */
  protected get describedBy() {
    return `${this.#message ? 'message' : 'supporting'} counter`;
  }

  /** Name for the control if there is no label inside of the field. */
  protected get controlLabel(): string | undefined {
    if (this.ariaLabel) return this.ariaLabel;
    if (this.label || isServed(this)) return undefined;
    const labels = [...this.labels] as HTMLElement[];
    return labels.map((label) => label.textContent!.trim()).join(' ') || undefined;
  }

  override connectedCallback() {
    super.connectedCallback();
    watchInput();
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name === 'aria-label') this.requestUpdate();
    else this.#passOn([name]);
  }

  /** Give attributes to the control. */
  #passOn(names: readonly string[]) {
    const { control } = this;
    if (!this.hasUpdated || !control) return;
    for (const name of (this.constructor as typeof FieldElement).passedOn) {
      if (!names.includes(name)) continue;
      const value = this.getAttribute(name);
      if (value === null) control.removeAttribute(name);
      else control.setAttribute(name, value);
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#resize?.disconnect();
    this.#resize = null;
    this.focused = false;
  }

  /** @internal */
  formAssociatedCallback(form: HTMLFormElement | null) {
    if (form) watchForm(form);
  }

  override reportValidity() {
    return reporting(() => super.reportValidity());
  }

  override formResetCallback() {
    this.problem = '';
  }

  readonly #invalid = (event: Event) => {
    if (!currentReport() || event.target !== this) return;
    // The field shows the message, instead of a bubble of the browser.
    event.preventDefault();
    this.problem = this.internals.validationMessage;
    focusFirst(this, this.form);
  };

  /** A press anywhere on the container is for the control. */
  readonly #press = (event: MouseEvent) => {
    const path = event.composedPath() as HTMLElement[];
    const inside = path.slice(0, path.indexOf(this.field));
    const { control } = this;
    if (event.button || !control || inside.includes(control)) return;
    if (inside.some((node) => node.tabIndex >= 0)) return;
    event.preventDefault();
    if (this.isDisabled || inside.some((node) => node.localName === 'm3e-icon-button')) return;
    control.focus();
  };

  readonly #clear = () => {
    this.clear();
    this.emit('input');
    this.emit('change');
    this.control?.focus();
  };

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.focused && this.isDisabled) {
      this.focused = false;
      this.left();
    }
    // The supporting text comes back when the value is right.
    if (this.problem && this.hasUpdated)
      this.problem = this.internals.validity.valid ? '' : this.internals.validationMessage;
  }

  protected override update(changed: PropertyValues) {
    // Some browsers fire `focusout` for an element that goes away with this update, such as a chip.
    // The focus stays in the field then.
    this.rendering = true;
    const { control } = this;
    const held = this.renderRoot && (this.renderRoot as ShadowRoot).activeElement;
    try {
      this.#render(changed);
      if (held && control && !control.isConnected) this.control?.focus();
    } finally {
      this.rendering = false;
    }
  }

  #render(changed: PropertyValues) {
    const { floating, labelElement } = this;
    const filled = this.#hasTextBelow;
    const notched = this.#notched;
    const flips = this.hasUpdated && floating !== this.#floated;
    const grow =
      this.hasUpdated && filled !== this.#filled ? beginTransition(this.below, ['height']) : null;
    const open = flips && notched ? beginTransition(this.outline, ['clip-path']) : null;
    if (flips && labelElement) moveLabel(labelElement, this.field, () => super.update(changed));
    else super.update(changed);
    if (notched && floating) this.#measureLabel();
    open?.({ spring: 'fast-spatial' });
    grow?.({ spring: 'fast-spatial' });
    this.#floated = floating;
    this.#filled = filled;
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    this.setState('focused', this.focused);
    this.setState('floating', this.#floated);
    this.setState('error', this.failing);
    if (this.control === this.#known) return;
    this.#known = this.control;
    this.#passOn((this.constructor as typeof FieldElement).passedOn);
  }

  #known: HTMLElement | null = null;

  /** Whether the outline has a gap for the label. */
  get #notched() {
    return this.baseline && this.variant === 'outlined' && Boolean(this.label) && !isServed(this);
  }

  #measureLabel() {
    const { labelElement } = this;
    if (!labelElement) return;
    this.outline.style.setProperty('--_notch', `${labelElement.offsetWidth}px`);
    // Fonts arrive late, and the text can change.
    this.#resize ??= new ResizeObserver(() => {
      if (this.#floated && this.#notched && !isMoving(this.outline, 'clip-path'))
        this.#measureLabel();
    });
    this.#resize.observe(labelElement);
  }

  get #message() {
    return this.failing ? this.errorText || this.problem : '';
  }

  get #hasTextBelow() {
    return Boolean(
      this.supportingText || this.#message || this.count || this.slots.has('supporting-text'),
    );
  }

  protected override render() {
    const { slots, label, failing, clearable, count } = this;
    const message = this.#message;
    // At the end, a button stays, but an icon makes room for the one of the error.
    const [own] = slots.elements('trailing-icon');
    const replaced = failing && own !== undefined && own.tabIndex < 0;
    const classes = {
      floating: this.floating,
      labelled: Boolean(label),
      populated: this.populated,
      focused: this.focused,
      keyboard: this.#byKeyboard,
      failing,
      explained: Boolean(message),
      disabled: this.isDisabled,
      readonly: this.readOnly,
      'with-leading': slots.has('leading-icon'),
      'with-trailing': clearable || failing || own !== undefined || this.endsWithIcon,
    };
    return html`<div class="root ${classMap(classes)}">
        <div class="field" part="field" @mousedown=${this.#press}>
          <span class="outline"></span>
          <span class="indicator"></span>
          <slot name="leading-icon" class="leading"></slot>
          <div class="body">
            ${
              label
                ? html`<label class="label" part="label" id="label" for="control">${label}</label>`
                : nothing
            }
            <div class="line">${this.renderControl()}</div>
          </div>
          ${
            clearable || failing
              ? html`<span class="end">
                  ${
                    clearable
                      ? html`<m3e-icon-button
                          class="clear"
                          variant="standard"
                          tabindex="-1"
                          aria-label=${strings.clear}
                          @click=${this.#clear}
                          >${cancelIcon}</m3e-icon-button
                        >`
                      : nothing
                  }
                  <span class="error-icon" role="img" aria-label=${strings.error}
                    >${errorIcon}</span
                  >
                </span>`
              : nothing
          }
          <slot name="trailing-icon" class="trailing" ?hidden=${replaced}></slot>
          ${this.renderTrailing()}
        </div>
        <div class="below ${classMap({ filled: this.#hasTextBelow })}">
          <div class="texts">
            <div class="supporting" id="supporting">
              <slot name="supporting-text">${this.supportingText}</slot>
            </div>
            <div class="message" id="message" role="alert">
              ${message ? html`<span>${message}</span>` : nothing}
            </div>
          </div>
          ${
            count
              ? html`<div class="counter" part="counter">
                  <span aria-hidden="true">${count.text}</span>
                  <span class="silent" id="counter">${count.label}</span>
                </div>`
              : nothing
          }
        </div>
      </div>
      ${this.renderPopup()}`;
  }
}
