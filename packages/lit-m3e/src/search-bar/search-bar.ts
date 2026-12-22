import { html, isServer, LitElement, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import { define, option } from '../core/element.js';
import {
  composes,
  FormControlElement,
  nativeMessage,
  type FormValue,
} from '../core/form-control.js';
import { arrowBackIcon, closeIcon } from '../core/icons.js';
import { animate } from '../core/motion.js';
import { PressController } from '../core/press.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import surface from '../core/surface.css';
import '../icon-button/icon-button.js';
import styles from './search-bar.css';

export type SearchBarAlign = 'start' | 'center';

/**
 * A field to search with. On its own it works like a native search input: it takes text, can be
 * cleared and submits its form.
 *
 * Put it into an `m3e-search-view` to show suggestions or results while people type.
 *
 * ```html
 * <m3e-search-bar label="Search your messages" name="q">
 *   <m3e-icon slot="leading">search</m3e-icon>
 *   <m3e-icon-button slot="trailing" variant="standard" aria-label="Voice search">…</m3e-icon-button>
 * </m3e-search-bar>
 * ```
 *
 * The bar is as wide as its place, from 360 to 720px. Give it a margin of 24px on small screens.
 *
 * @slot leading - A search icon, or an icon button such as the menu or back.
 * @slot trailing - One or two icon buttons, such as voice search.
 * @slot avatar - The account of the user. An `m3e-avatar` or `img`, on its own or in an
 * `m3e-icon-button`. Together with at most one other button.
 *
 * @fires input - The text has changed, by typing or by the clear button.
 * @fires change - The text has changed and people are done with it.
 * @fires search - People want to see the results: they pressed Enter, or picked a suggestion.
 * If there is a form around the bar, it is submitted, too. Cancel the event to stop that, and to
 * keep an `m3e-search-view` open.
 *
 * @csspart surface - The visible container.
 *
 * @see https://m3.material.io/components/search/overview
 */
@define('m3e-search-bar')
export class M3eSearchBar extends FormControlElement {
  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles: CSSResultGroup = [surface, styles];

  static override get observedAttributes() {
    return [...super.observedAttributes, 'aria-label'];
  }

  /** Hint in the empty field, and its name for screen readers. Say what people can search. */
  @property(option) label = '';

  /** The text in the field. */
  @property() value = '';

  /** Where the hint is. */
  @property(option) align: SearchBarAlign = 'start';

  /** Set by the view around the bar while it is open. @internal */
  @property({ reflect: true }) expanded: 'full-screen' | 'docked' | null = null;

  @query('.surface') private readonly surface!: HTMLElement | null;
  @query('input') private readonly input!: HTMLInputElement | null;

  readonly #slots = new SlotController(this);

  protected readonly press = new PressController(this, {
    surface: () => this.surface,
    isDisabled: () => this.isDisabled || this.expanded !== null || this.matches(':focus-within'),
    ignore: (event) => !this.isField(event),
  });

  /** When a pointer was last pressed on the bar. */
  #pointed = -Infinity;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('pointerdown', () => (this.#pointed = performance.now()), true);
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (name === 'aria-label') this.requestUpdate();
  }

  /** Whether an event is about the field, and not about one of the buttons in the bar. @internal */
  isField(event: Event) {
    for (const node of event.composedPath()) {
      if (node === this.surface || node === this.input) return true;
      if (node instanceof HTMLElement && node.tabIndex >= 0) return false;
    }
    return false;
  }

  /** Not the first control in the bar, which is the back button in an open view. */
  override focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  /** Select the text in the field. */
  select() {
    this.input?.select();
  }

  /** Run the search with the current text, as the Enter key does. Returns whether it went ahead. */
  search(): boolean {
    if (!this.emit('search', { cancelable: true })) return false;
    this.form?.requestSubmit();
    return true;
  }

  /** Change the text for the user, with the events of doing it by hand. @internal */
  fill(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.emit('input');
    this.emit('change');
  }

  protected formValue() {
    return this.value;
  }

  formResetCallback() {
    this.value = this.getAttribute('value') ?? '';
  }

  formStateRestoreCallback(state: FormValue) {
    if (typeof state === 'string') this.value = state;
  }

  protected override validate() {
    return this.required && !this.value
      ? { flags: { valueMissing: true }, message: nativeMessage('valueMissing') }
      : null;
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    // A centred hint jumps to the start when the view opens, and back. Fade it in there.
    if (
      changed.has('expanded') &&
      changed.get('expanded') !== undefined &&
      this.align === 'center' &&
      !this.value
    ) {
      animate(this.input!, { opacity: [0, 1] }, { spring: 'slow-effects', essential: true });
    }
  }

  readonly #input = () => {
    this.value = this.input!.value;
  };

  readonly #clear = () => {
    this.fill('');
    this.input!.focus();
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || composes(event) || event.defaultPrevented) return;
    event.preventDefault();
    this.search();
  };

  readonly #focus = () => {
    this.setState('ring', performance.now() - this.#pointed > 500);
  };

  readonly #blur = () => this.setState('ring', false);

  protected override render() {
    const slots = this.#slots;
    const { expanded } = this;
    const leading = slots.has('leading');
    const trailing = slots.elements('trailing').length;
    const avatar = slots.has('avatar');
    const filled = this.value !== '';
    // There is room for two at the end. In a full-screen view the clear button comes instead.
    const beside =
      trailing > 0 && (expanded ? expanded === 'docked' && trailing < 2 : !avatar && trailing < 2);
    const off = (on: boolean) => (on ? '' : 'off');
    const name = this.ariaLabel || this.label || (slots.known ? this.#labelText : '');

    return html`<div class="surface" part="surface">
      <div class=${classMap({ leading: true, empty: !leading && !expanded })}>
        <slot name="leading" class=${off(!expanded)}></slot>
        <m3e-icon-button
          class="back ${off(Boolean(expanded))}"
          variant="standard"
          aria-label=${strings.back}
          data-close="back"
          >${arrowBackIcon}</m3e-icon-button
        >
      </div>
      <input
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        spellcheck="false"
        placeholder=${this.label || nothing}
        aria-label=${name || nothing}
        .value=${live(this.value)}
        ?disabled=${this.isDisabled}
        @input=${this.#input}
        @change=${() => this.emit('change')}
        @keydown=${this.#keydown}
        @focus=${this.#focus}
        @blur=${this.#blur}
      />
      <div
        class=${classMap({
          trailing: true,
          beside,
          empty: !filled && !trailing && (!avatar || Boolean(expanded)),
        })}
      >
        <m3e-icon-button
          class="clear ${off(filled && !this.isDisabled)}"
          variant="standard"
          aria-label=${strings.clear}
          @click=${this.#clear}
          >${closeIcon}</m3e-icon-button
        >
        <slot name="trailing" class=${off(!filled || beside)}></slot>
        <slot name="avatar" class=${off(avatar && !expanded)}></slot>
      </div>
    </div>`;
  }

  get #labelText() {
    return [...this.labels].map((label) => label.textContent?.trim()).join(' ');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-search-bar': M3eSearchBar;
  }
}
