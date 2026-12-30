import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import '../chip/chip.js';
import { define, flag, option } from '../core/element.js';
import { composes, type FormValue } from '../core/form-control.js';
import { beginTransition } from '../core/motion.js';
import { strings } from '../core/strings.js';
import '../progress/progress.js';
import { ListFieldElement } from '../select/list-field.js';
import type { M3eOption } from '../select/option.js';
import { TYPING } from '../text-field/field.js';
import { submitImplicitly } from '../text-field/reporting.js';
import styles from './autocomplete.css';

export { M3eOption } from '../select/option.js';

/** Which options stay in the list for a text. A function decides on its own. */
export type AutocompleteFilter =
  'contains' | 'start' | 'none' | ((option: M3eOption, text: string) => boolean);

/** Without case and accents, so that "malmo" finds "Malmö". */
const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim();

/**
 * A text field with suggestions. The list below it shows only options that match what was typed.
 *
 * ```html
 * <m3e-autocomplete label="Country" name="country" strict>
 *   <m3e-option value="no">Norway</m3e-option>
 *   <m3e-option value="se">Sweden</m3e-option>
 * </m3e-autocomplete>
 * ```
 *
 * The options are suggestions, and any other text is a value too. With `strict` only options count:
 * the best match is highlighted, and a text that matches nothing goes away with the focus.
 *
 * For options from a server, set `filter="none"`, listen to `input`, set `loading`, and replace the
 * options when they arrive. The property `text` has what was typed.
 *
 * With `multiple`, each choice becomes a chip in the field.
 *
 * @slot - `m3e-option`, `m3e-menu-group` and `m3e-divider` elements.
 * @slot leading-icon - Icon or small image at the start.
 * @slot trailing-icon - Icon at the end. Can be a button.
 * @slot supporting-text - Help below the field, if it needs more than text.
 * @slot empty - What the list says if nothing matches, with `strict`. Default: "No results".
 *
 * @fires input - The text changes while typing, or an option was chosen.
 * @fires change - The value has changed. Cancel it to keep the previous one.
 * @fires open - The list starts to open. Does not bubble.
 * @fires opened - The list is open and at rest. Does not bubble.
 * @fires close - The list starts to close. Cancelable if the user closes it. Does not bubble.
 * @fires closed - The list is gone. Does not bubble.
 *
 * @csspart field - The container.
 * @csspart label - The label.
 * @csspart control - The native input.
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
@define('m3e-autocomplete')
export class M3eAutocomplete extends ListFieldElement {
  static override styles: CSSResultGroup = [ListFieldElement.styles, styles];

  protected static override passedOn = TYPING;

  /** Only options are values. */
  @property(flag) strict = false;

  /**
   * How the text finds options: anywhere in the label, at its start, or not at all because someone
   * else does it. As a property it can be a function.
   */
  @property() filter: AutocompleteFilter = 'contains';

  /** Options are on their way. */
  @property(flag) loading = false;

  /** With `multiple`: chips go on in more lines, instead of scrolling in one. */
  @property(option) chips: 'scroll' | 'wrap' = 'scroll';

  @state() private typed = '';

  /** The text was not turned into a value yet. */
  #editing = false;
  /** The values before that. */
  #before: readonly string[] | null = null;
  #own: readonly string[] | null = null;
  /** What the list is filtered by. It stays the same while the list closes. */
  #query = '';
  /** The list is open as soon as there is something in it. */
  #wanted = false;
  readonly #filtered = new Set<HTMLElement>();

  /** The text in the field, also while it is not a value yet. */
  get text(): string {
    return this.multiple || this.#editing ? this.typed : this.#textOf(this.value);
  }

  get #input() {
    return this.control as HTMLInputElement | null;
  }

  protected override get populated() {
    return this.typed !== '' || this.values.length > 0;
  }

  protected override get endsWithIcon() {
    return this.loading;
  }

  // The value.

  #textOf(value: string) {
    return value && (this.labelOf(value) || (this.strict ? '' : value));
  }

  #forget() {
    this.#editing = false;
    this.#before = null;
    this.typed = '';
  }

  protected override clear() {
    super.clear();
    this.#forget();
    this.#query = '';
  }

  override formResetCallback() {
    super.formResetCallback();
    this.#forget();
  }

  override formStateRestoreCallback(saved: FormValue, reason?: 'restore' | 'autocomplete') {
    super.formStateRestoreCallback(saved, reason);
    this.#forget();
  }

  /** The option with exactly this text. */
  #exact(text: string) {
    const wanted = plain(text);
    return wanted ? this.options.find(({ label }) => plain(label) === wanted) : undefined;
  }

  /** The text is complete: turn it into a value. */
  #finish() {
    if (!this.#editing) return;
    const text = this.typed.trim();
    const value = this.#exact(text)?.key ?? (this.strict || !text ? undefined : text);
    const before = this.#before ?? this.values;
    this.#forget();
    if (!this.multiple) {
      const unknown = text && value === undefined;
      this.commit(value ? [value] : unknown ? before : [], before);
    } else if (value && !this.values.includes(value)) {
      this.commit([...this.values, value]);
    }
  }

  protected override choose(choice: M3eOption) {
    if (choice.disabled || choice.softDisabled) return;
    const before = this.#before ?? this.values;
    this.#forget();
    if (this.multiple) this.#query = '';
    super.choose(choice, before);
  }

  #remove(value: string) {
    this.commit(this.values.filter((other) => other !== value));
  }

  // The list.

  /** Hide the options that do not match, and give the others back. */
  #applyFilter() {
    const { filter } = this;
    const query = plain(this.#query);
    const matches = (one: M3eOption) => {
      if (!query || filter === 'none') return true;
      if (typeof filter === 'function') return filter(one, this.#query);
      const label = plain(one.label);
      return filter === 'start' ? label.startsWith(query) : label.includes(query);
    };
    const hide = (element: HTMLElement, hidden: boolean) => {
      if (hidden === this.#filtered.has(element) || (hidden && element.hidden)) return;
      element.hidden = hidden;
      if (hidden) this.#filtered.add(element);
      else this.#filtered.delete(element);
    };
    const { options } = this;
    for (const one of options) hide(one, !matches(one));
    const filters = query !== '' && filter !== 'none';
    for (const group of this.querySelectorAll('m3e-menu-group'))
      hide(group, filters && options.every((one) => one.hidden || !group.contains(one)));
    for (const line of this.querySelectorAll<HTMLElement>('m3e-divider, hr')) hide(line, filters);
  }

  /** The option that the text most likely means. */
  #best(): M3eOption | undefined {
    const query = plain(this.#query);
    const { choices } = this;
    return choices.find(({ label }) => plain(label).startsWith(query)) ?? choices[0];
  }

  protected override pressed() {
    if (this.open) return;
    this.#query = this.#editing ? this.typed : '';
    this.#wanted = true;
    this.openAt(this.selectedOptions[0], 'pointer');
  }

  protected override hideList() {
    this.#wanted = false;
    super.hideList();
  }

  protected override left() {
    this.#wanted = false;
    super.left();
    this.#finish();
  }

  /** The focus is on a chip or has left. */
  readonly #blurred = () => {
    if (!this.rendering) this.open = false;
  };

  readonly #typedText = () => {
    const text = this.#input!.value;
    this.#before ??= this.values;
    this.#editing = true;
    this.typed = text;
    this.#query = text;
    this.#wanted = true;
    this.point(undefined);
    if (this.strict || this.multiple) return;
    // Whatever is there is a value, and has to be in the form at once.
    const value = this.#exact(text)?.key ?? text;
    this.values = this.#own = value ? [value] : [];
  };

  readonly #keydown = (event: KeyboardEvent) => {
    const { key, altKey, ctrlKey, metaKey } = event;
    if (event.defaultPrevented || ctrlKey || metaKey || composes(event) || this.readOnly) return;
    const { active, open } = this;
    let next: M3eOption | undefined;
    if (key === 'Tab') {
      if (open && active && (this.byKeyboard || this.#editing) && !this.multiple)
        this.choose(active);
      this.open = false;
      return;
    }
    if (key === 'Escape') {
      if (!open) this.#wanted = false;
      return;
    }
    if (key === 'Enter') {
      if (open && active && (this.byKeyboard || this.#editing)) {
        event.preventDefault();
        this.choose(active);
        return;
      }
      // With text in it, a field for several values makes a chip of it.
      const chip = this.multiple && this.typed.trim() !== '';
      this.#finish();
      this.hideList();
      if (chip) event.preventDefault();
      else
        setTimeout(() => {
          if (!event.defaultPrevented && this.form) submitImplicitly(this.form);
        });
      return;
    }
    if (altKey && key === 'ArrowUp') {
      event.preventDefault();
      this.hideList();
      return;
    }
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
    event.preventDefault();
    if (open) next = altKey ? active : this.step(key === 'ArrowDown' ? 1 : -1);
    else {
      this.#query = this.#editing ? this.typed : '';
      this.#wanted = true;
      this.#applyFilter();
      const { choices } = this;
      if (!altKey)
        next = this.selectedOptions[0] ?? (key === 'ArrowDown' ? choices[0] : choices.at(-1));
    }
    this.openAt(next, 'keyboard');
  };

  protected override update(changed: PropertyValues) {
    // More chips can need another line.
    const grows = this.hasUpdated && this.multiple && changed.has('values');
    const grow = grows ? beginTransition(this.field, ['height']) : null;
    super.update(changed);
    grow?.({ spring: 'default-spatial' });
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.multiple && this.chips === 'scroll' && this.focused && changed.has('values'))
      void this.#showEnd();
  }

  /** Keep the place for typing in view when a chip comes in before it. */
  async #showEnd() {
    const set = this.renderRoot.querySelector('m3e-chip-set')!;
    await Promise.all(set.chips.map((chip) => chip.updateComplete));
    const left = set.matches(':dir(rtl)') ? -set.scrollWidth : set.scrollWidth;
    set.scrollTo({ left, behavior: 'smooth' });
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (!this.multiple) {
      // The page has set a value while someone was typing.
      if (changed.has('values') && this.values !== this.#own) this.#editing = false;
      if (!this.#editing) this.typed = this.#textOf(this.value);
    }
    if (isServer) return;
    this.#applyFilter();
    if (changed.has('open')) this.#wanted = this.open;
    if (!this.#wanted && !this.open) return;
    const { choices } = this;
    const filled = choices.length > 0 || this.loading || (this.strict && this.#query !== '');
    if (!filled) this.open = false;
    else if (!this.open) this.openAt(undefined, 'match');
    if (this.open && this.strict && this.#editing && this.#query && !this.active)
      this.openAt(this.#best(), 'match');
  }

  // Rendering.

  protected override renderControl() {
    const { label } = this;
    const input = html`<input
      id="control"
      class="control"
      part="control"
      type="text"
      role="combobox"
      autocomplete="off"
      placeholder=${(!this.values.length && this.placeholder) || nothing}
      aria-autocomplete="list"
      aria-expanded=${this.open && this.choices.length > 0}
      aria-controls="list"
      aria-label=${this.controlLabel ?? nothing}
      aria-describedby=${this.describedBy}
      aria-required=${this.required ? 'true' : nothing}
      aria-invalid=${this.failing ? 'true' : nothing}
      .value=${live(this.typed)}
      ?readonly=${this.readOnly}
      ?disabled=${this.isDisabled}
      @input=${this.#typedText}
      @change=${(event: Event) => event.stopPropagation()}
      @keydown=${this.#keydown}
      @blur=${this.#blurred}
    />`;
    if (!this.multiple) return input;
    return html`<m3e-chip-set
      @focus=${this.#setFocused}
      class=${this.values.length ? 'filled' : ''}
      layout=${this.chips}
      aria-label=${label || this.controlLabel || nothing}
      >${repeat(
        this.values,
        (value) => value,
        (value) =>
          html`<m3e-chip
            variant="input"
            ?baseline=${this.baseline}
            ?disabled=${this.isDisabled}
            ?removable=${!this.readOnly}
            @remove=${() => this.#remove(value)}
            >${this.labelOf(value) || value}</m3e-chip
          >`,
      )}${input}</m3e-chip-set
    >`;
  }

  /**
   * Browsers let a scroll container have the focus. A label or `focus()` would end up there. With
   * `tabindex="-1"` the Tab key would skip all that is in it.
   */
  readonly #setFocused = (event: FocusEvent) => {
    const set = event.currentTarget as HTMLElement;
    // Shift and Tab on a chip goes out of the field.
    if (!set.contains(event.relatedTarget as Node | null)) this.#input!.focus();
  };

  protected override renderTrailing() {
    return this.loading
      ? html`<m3e-circular-progress plain width="24" aria-hidden="true"></m3e-circular-progress>`
      : nothing;
  }

  protected override renderExtras() {
    if (this.choices.length) return nothing;
    return html`<div class="note" aria-hidden="true">
      ${this.loading ? strings.loading : html`<slot name="empty">${strings.noResults}</slot>`}
    </div>`;
  }

  protected override renderPopup() {
    const empty = this.open && !this.choices.length;
    return html`${super.renderPopup()}
      <span class="silent" role="status"
        >${empty ? (this.loading ? strings.loading : strings.noResults) : nothing}</span
      >`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-autocomplete': M3eAutocomplete;
  }
}
