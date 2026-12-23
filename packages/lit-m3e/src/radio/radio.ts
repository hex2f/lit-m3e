import { html, isServer, type CSSResultGroup, type PropertyValues } from 'lit';
import { query } from 'lit/decorators.js';
import { define } from '../core/element.js';
import { nativeMessage, type FormValue } from '../core/form-control.js';
import { animate, stopMotion } from '../core/motion.js';
import { SelectionControlElement } from '../core/selection.js';
import type { M3eRadioGroup } from './radio-group.js';
import { RadioSet, type RadioMember } from './radio-set.js';
import styles from './radio.css';

export { M3eRadioGroup } from './radio-group.js';

/**
 * A radio button selects one item of a list.
 *
 * Radio buttons in an `m3e-radio-group` belong together, and so do those with the same `name` in a
 * form, as with native radio buttons. The arrow keys move the choice.
 *
 * Name it with a `<label>`. Where that is not possible, use `aria-label`.
 *
 * @fires input - The user has chosen this radio button. Cannot be cancelled.
 * @fires change - The user has chosen this radio button. Cancel it to keep the previous choice.
 *
 * @csspart surface - The round state layer.
 * @csspart ring - The visible ring.
 *
 * @see https://m3.material.io/components/radio-button/overview
 */
@define('m3e-radio')
export class M3eRadio extends SelectionControlElement implements RadioMember {
  static override styles: CSSResultGroup = [SelectionControlElement.styles, styles];

  @query('.dot') private readonly dot!: HTMLElement | null;

  protected readonly defaultRole = 'radio';

  #group: M3eRadioGroup | null = null;
  #set: RadioSet | null = null;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('focus', () => this.#set?.changed());
    this.addEventListener('blur', () => this.#set?.changed());
  }

  protected override get isDisabled() {
    return super.isDisabled || (this.#group?.disabled ?? false);
  }

  /** @internal */
  get inactive() {
    return this.isDisabled;
  }

  override connectedCallback() {
    this.#join();
    super.connectedCallback();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#leave();
  }

  /** @internal */
  formAssociatedCallback() {
    if (this.isConnected) this.#join();
  }

  #leave() {
    this.#set?.delete(this);
    this.#set = null;
    this.#group = null;
  }

  /** Find the radio buttons that this one belongs to. */
  #join() {
    const group = this.closest('m3e-radio-group');
    const set = group
      ? RadioSet.of(group, '')
      : this.name
        ? RadioSet.of(this.form ?? this.getRootNode(), this.name)
        : null;
    if (set && set === this.#set) return;
    this.#leave();
    this.#group = group;
    this.#set = set ?? new RadioSet();
    if (group?.value && group.chooses(this)) this.checked = true;
    this.#set.add(this);
    this.#tellGroup();
  }

  #tellGroup() {
    if (this.checked && this.#group) this.#group.value = this.value;
  }

  override requestUpdate(...args: Parameters<SelectionControlElement['requestUpdate']>) {
    super.requestUpdate(...args);
    const [name, before] = args;
    if (name === undefined || !this.hasUpdated) return;
    // At once and not with the next render: `radio.checked = true` changes the others too.
    if (name === 'name') this.#join();
    if (name === 'checked' && this.checked !== before) this.#checkedChanged();
    if (name === 'value' && this.#group) {
      if (this.#group.value && this.#group.chooses(this)) this.checked = true;
      // The value may have moved on to another radio button, when a list is rendered again.
      else if (this.checked) this.#group.requestUpdate();
    }
    this.#set?.changed();
  }

  #checkedChanged() {
    if (this.checked) {
      this.#set?.select(this);
      this.#tellGroup();
    } else if (!this.#set?.checked && this.#group?.chooses(this)) {
      this.#group.value = '';
    }
  }

  /** @internal */
  setChanged({ tabStop, position, size }: Parameters<RadioMember['setChanged']>[0]) {
    this.setState('disabled', this.isDisabled);
    this.setAria({
      ariaPosInSet: position,
      ariaSetSize: size,
      ariaDisabled: this.isDisabled || null,
    });
    if (this.isDisabled) this.removeAttribute('tabindex');
    else this.setAttribute('tabindex', tabStop ? '0' : '-1');
    if (this.hasUpdated) this.syncForm();
  }

  // The set decides.
  protected override updateFocusable() {}

  protected toggle() {
    if (this.checked) return null;
    const previous = this.#set?.checked;
    this.checked = true;
    return () => {
      this.checked = false;
      if (previous) previous.checked = true;
    };
  }

  protected override formValue(): FormValue {
    if (!this.checked) return null;
    if (this.name || !this.#group?.name) return this.value;
    const data = new FormData();
    data.append(this.#group.name, this.value);
    return data;
  }

  protected override validate() {
    if (this.isDisabled || !this.#set || this.#set.checked) return null;
    const required =
      this.#group?.required || this.#set.radios.some((radio) => (radio as M3eRadio).required);
    return required
      ? { flags: { valueMissing: true }, message: nativeMessage('valueMissing', 'radio') }
      : null;
  }

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const right = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: right, ArrowLeft: -right }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = this.#set?.neighbour(this, step as 1 | -1);
    if (!next || next === this) return;
    next.focus();
    next.click();
  };

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (!this.hasUpdated && !isServer && this.isConnected) {
      this.#join();
      if (this.checked) this.#checkedChanged();
    }
    this.setAria({ ariaChecked: this.checked });
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (!changed.has('checked') || !this.dot || changed.get('checked') === undefined) return;
    if (this.checked) animate(this.dot, { scale: [0, 1] }, { spring: 'fast-spatial' });
    else stopMotion(this.dot);
  }

  protected override render() {
    return html`<span class="reach"></span
      ><span class="surface" part="surface">
        <span class="ring" part="ring"><span class="dot"></span></span>
      </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-radio': M3eRadio;
  }
}
