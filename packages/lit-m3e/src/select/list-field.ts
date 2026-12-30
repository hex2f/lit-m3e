import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { flag } from '../core/element.js';
import type { FormValue } from '../core/form-control.js';
import { OverlayEvent } from '../core/overlay.js';
import { isServed } from '../core/slots.js';
import { itemsIn } from '../menu/items.js';
import '../menu/menu.js';
import type { M3eMenu } from '../menu/menu.js';
import { FieldElement } from '../text-field/field.js';
import styles from './list-field.css';
import { M3eOption, type OptionHighlight } from './option.js';

let message: string | undefined;

/** The browser's words for a missing choice. */
function missingChoice() {
  if (message === undefined) {
    const select = document.createElement('select');
    select.required = true;
    message = select.validationMessage || 'Please select an item in the list.';
  }
  return message;
}

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value, i) => value === b[i]);

/**
 * What select and autocomplete have in common: a field with a list of options that opens below it.
 *
 * The focus never leaves the field. It points at one of the options, with `aria-activedescendant`.
 */
export abstract class ListFieldElement extends FieldElement {
  static override styles: CSSResultGroup = [FieldElement.styles, styles];

  /** Several options can be selected. The list then stays open. */
  @property(flag) multiple = false;

  /** Whether the list is open. */
  @property(flag) open = false;

  /** The values of the selected options, in the order in which they were chosen. */
  @property({ attribute: false, hasChanged: (a: string[], b?: string[]) => !b || !same(a, b) })
  values: readonly string[] = [];

  /**
   * The value of the selected option, the first one if there are several. The attribute is the
   * initial value, which a reset brings back.
   */
  @property()
  get value(): string {
    return this.values[0] ?? '';
  }

  set value(value: string | null | undefined) {
    const text = String(value ?? '');
    this.values = text ? [text] : [];
  }

  @query('m3e-menu') protected readonly menu!: M3eMenu | null;

  /** Options that the element has seen, and whether they were selected in the document. */
  readonly #known = new Map<M3eOption, boolean>();
  #observer: MutationObserver | null = null;
  #active: M3eOption | undefined;
  /** The option to go to when the list opens. */
  #start: { option: M3eOption | undefined; by: OptionHighlight } | null = null;

  /** All options, also those that are hidden. */
  get options(): M3eOption[] {
    if (isServed(this)) return [];
    return [...itemsIn(this)].filter((item): item is M3eOption => item instanceof M3eOption);
  }

  /** The options that are selected. */
  get selectedOptions(): M3eOption[] {
    return this.options.filter((option) => option.selected);
  }

  /** The label of an option, also of one that has gone. */
  protected labelOf(value: string): string {
    const option = this.options.find(({ key }) => key === value);
    if (option) this.#labels.set(value, option.label);
    return this.#labels.get(value) ?? '';
  }

  readonly #labels = new Map<string, string>();

  /** The options that people see. */
  protected get choices(): M3eOption[] {
    return this.options.filter(
      (option) => !option.hidden && !option.closest<HTMLElement>('m3e-menu-group')?.hidden,
    );
  }

  /** The option that the focus is on. */
  protected get active() {
    return this.#active;
  }

  protected override get populated() {
    return this.values.length > 0;
  }

  override connectedCallback() {
    super.connectedCallback();
    // The label of an option is in the field, so its text matters too.
    this.#observer ??= new MutationObserver(() => this.requestUpdate());
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value'],
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.open = false;
  }

  // The value.

  protected override formValue(): FormValue {
    if (!this.multiple) return this.value;
    if (!this.name || !this.values.length) return null;
    const data = new FormData();
    for (const value of this.values) data.append(this.name, value);
    return data;
  }

  protected override formState(): FormValue {
    return JSON.stringify(this.values);
  }

  override formStateRestoreCallback(state: FormValue, reason?: 'restore' | 'autocomplete') {
    if (reason !== 'autocomplete') this.values = JSON.parse(String(state ?? '[]')) as string[];
    else this.value = this.#find(String(state))?.key ?? String(state);
  }

  /** Autofill has either the value or the text. */
  #find(text: string) {
    const lower = text.toLowerCase();
    return this.options.find(({ key, label }) => key === text || label.toLowerCase() === lower);
  }

  override formResetCallback() {
    super.formResetCallback();
    const value = this.getAttribute('value');
    const initial =
      value === null
        ? [...this.#known].filter(([, selected]) => selected).map(([option]) => option.key)
        : [value];
    this.values = initial.filter(Boolean);
  }

  protected override validate() {
    if (!this.required || this.values.length) return null;
    return { flags: { valueMissing: true }, message: missingChoice() };
  }

  protected override validityAnchor() {
    return this.control ?? undefined;
  }

  protected override clear() {
    this.values = [];
  }

  /** An option with an empty value stands for no choice. */
  #isChosen(key: string) {
    return key ? this.values.includes(key) : !this.values.length;
  }

  /** Meet new options, and tell all of them whether they are selected. */
  #sync() {
    const { options } = this;
    for (const option of options) {
      // While the page is still loading, an option can be there without its text.
      if (this.#known.has(option) || !option.isConnected || (!option.key && !option.label))
        continue;
      const { selected, key } = option;
      const counts = selected && (this.multiple || !this.values.length);
      this.#known.set(option, counts && !this.hasAttribute('value'));
      if (counts && !this.#isChosen(key)) this.values = [...this.values, key];
    }
    for (const option of options)
      if (this.#known.has(option)) option.selected = this.#isChosen(option.key);
  }

  /** @internal */
  optionSelected(option: M3eOption) {
    const { key, selected } = option;
    if (!this.#known.has(option) || selected === this.#isChosen(key)) return;
    this.values = this.#with(option, selected);
  }

  /** The values with or without an option. */
  #with({ key }: M3eOption, selected: boolean): string[] {
    if (!key) return [];
    if (!this.multiple) return selected ? [key] : [];
    const others = this.values.filter((value) => value !== key);
    return selected ? [...others, key] : others;
  }

  /**
   * Change the values because of the user, with events. Returns whether they have changed.
   * While typing, the values change bit by bit, so `before` says how it began.
   */
  protected commit(values: readonly string[], before = this.values): boolean {
    const typed = same(this.values, values);
    this.values = values;
    this.#sync();
    if (same(before, values)) return false;
    if (!typed) this.emit('input');
    if (this.emit('change', { cancelable: true })) return true;
    this.values = before;
    this.#sync();
    return false;
  }

  /** The user has chosen an option. */
  protected choose(option: M3eOption, before = this.values) {
    if (option.disabled || option.softDisabled) return;
    this.commit(this.#with(option, !this.multiple || !option.selected), before);
    if (!this.multiple) this.hideList();
  }

  // The list.

  /** Open the list, at an option. */
  protected openAt(option: M3eOption | undefined, by: OptionHighlight) {
    if (this.isDisabled || this.readOnly) return;
    if (this.open) this.point(option, by);
    else {
      this.#start = { option, by };
      this.open = true;
    }
  }

  /** Close the list after a choice. */
  protected hideList() {
    if (this.open) this.menu!.hide('action');
    this.open = false;
  }

  /** Whether the active option was reached by key, and not with the mouse. */
  protected byKeyboard = false;

  /** Bring the attention to an option. */
  protected point(option: M3eOption | undefined, by: OptionHighlight = 'keyboard') {
    if (this.#active && this.#active !== option) this.#active.highlight = null;
    this.#active = option;
    this.byKeyboard = by === 'keyboard';
    if (option) {
      option.highlight = by;
      if (by !== 'pointer') this.menu?.scrollToItem(option);
    }
    if (this.control) this.control.ariaActiveDescendantElement = option ?? null;
  }

  /** The option some steps away from the active one. It stops at the ends. */
  protected step(by: number) {
    const { choices } = this;
    const at = this.#active ? choices.indexOf(this.#active) : -1;
    if (at < 0) return by > 0 ? choices[0] : choices.at(-1);
    return choices[Math.min(choices.length - 1, Math.max(0, at + by))];
  }

  /** Whether a press on the container opens and closes the list. */
  protected togglesList(event: Event) {
    const path = event.composedPath() as HTMLElement[];
    const inside = path.slice(0, path.indexOf(this.field));
    return !inside.some(
      (node) =>
        node !== this.control && (node.tabIndex >= 0 || node.localName === 'm3e-icon-button'),
    );
  }

  readonly #pressed = (event: MouseEvent) => {
    if (!event.defaultPrevented && this.togglesList(event)) this.pressed();
  };

  /** The container was pressed. */
  protected pressed() {
    if (this.open) this.open = false;
    else this.openAt(this.selectedOptions[0], 'pointer');
  }

  protected override left() {
    this.open = false;
  }

  readonly #opening = (event: Event) => {
    const { option, by } = this.#start ?? { option: this.selectedOptions[0], by: 'pointer' };
    this.#start = null;
    this.#forward(event);
    this.point(option, by);
    if (option) this.menu!.scrollToItem(option);
  };

  readonly #closing = (event: Event) => {
    this.#forward(event);
    if (event.defaultPrevented) return;
    this.open = false;
    this.point(undefined);
  };

  /** The events of the list are the ones of the field. */
  readonly #forward = (event: Event) => {
    if (event.target !== this.menu) return;
    const { type, reason, cancelable } = event as OverlayEvent;
    const own = new OverlayEvent(type as 'open', reason, { cancelable });
    if (!this.dispatchEvent(own)) event.preventDefault();
  };

  #optionOf(event: Event) {
    return event.composedPath().find((node): node is M3eOption => node instanceof M3eOption);
  }

  readonly #clicked = (event: Event) => {
    const option = this.#optionOf(event);
    if (option && !event.defaultPrevented) this.choose(option);
  };

  /** The keyboard goes on from where the mouse is. */
  readonly #hovered = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || (event.isTrusted && !event.movementX && !event.movementY))
      return;
    const option = this.#optionOf(event);
    if (option && option !== this.#active) this.point(option, 'pointer');
  };

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.field.addEventListener('click', this.#pressed);
    this.menu!.anchorElement = this.field;
  }

  protected override willUpdate(changed: PropertyValues) {
    if (!isServer) this.#sync();
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    // It may have been removed or filtered out.
    if (this.#active && !this.choices.includes(this.#active)) this.point(undefined);
  }

  /** What is in the list apart from the options. */
  protected renderExtras(): unknown {
    return nothing;
  }

  protected override renderPopup() {
    const { open } = this;
    // A list without options is none for a screen reader.
    const list = open && this.choices.length > 0;
    return html`<m3e-menu
      id="list"
      attached
      role=${list ? 'listbox' : nothing}
      aria-labelledby=${list && this.label ? 'label' : nothing}
      aria-label=${(list && this.controlLabel) || nothing}
      aria-multiselectable=${list && this.multiple ? 'true' : nothing}
      ?baseline=${this.baseline}
      .open=${open}
      @open=${this.#opening}
      @opened=${this.#forward}
      @close=${this.#closing}
      @closed=${this.#forward}
      @click=${this.#clicked}
      @pointermove=${this.#hovered}
      ><slot></slot>${this.renderExtras()}</m3e-menu
    >`;
  }
}
