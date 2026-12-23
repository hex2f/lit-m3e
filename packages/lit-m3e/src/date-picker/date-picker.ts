import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { keyed } from 'lit/directives/keyed.js';
import { live } from 'lit/directives/live.js';
import '../button/button.js';
import { define, flag, option } from '../core/element.js';
import { composes } from '../core/focus.js';
import { nativeMessage, type FormValue } from '../core/form-control.js';
import { closeIcon, edit2Icon, todayIcon } from '../core/icons.js';
import { animate, beginTransition, isMoving } from '../core/motion.js';
import { PickerElement } from '../core/picker.js';
import { isServed } from '../core/slots.js';
import { fill, renderLanguageOf, strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import {
  currentReport,
  focusFirst,
  reporting,
  submitImplicitly,
  watchForm,
} from '../text-field/reporting.js';
import '../text-field/text-field.js';
import type { FieldVariant, M3eTextField } from '../text-field/text-field.js';
import type { M3eCalendar } from './calendar.js';
import './calendar.js';
import styles from './date-picker.css';
import {
  formatDay,
  formatHint,
  formatNumeric,
  formatSelection,
  monthOf,
  parseIso,
  parseSelection,
  parseTyped,
  parseTypedRange,
  problemOf,
  yearOf,
  type Day,
  type Limits,
  type Selection,
} from './dates.js';

export { M3eCalendar, type CalendarLayout, type CalendarView } from './calendar.js';

export type DatePickerVariant = 'docked' | 'modal' | 'auto';
export type DatePickerMode = 'calendar' | 'input';
export type DatePickerFullscreen = 'auto' | 'always' | 'never';

/** The text fields: the one on the page, and the ones in the dialog. */
type Field = 'page' | 'start' | 'end';

const NOTHING: Selection = { start: null, end: null };

const compactQuery = isServer ? null : matchMedia('(width < 600px)');

/**
 * A date or a range of dates, typed into a text field or picked from a calendar.
 *
 * ```html
 * <m3e-date-picker label="Event date" name="date" value="2026-08-17"></m3e-date-picker>
 * ```
 *
 * Values are ISO texts without a time zone. What people see and type has the format of the `lang`
 * around the picker, and so have the names of months and the order of the weekdays.
 *
 * It comes with its own text field. To open it from something else, such as a button, use `anchor`,
 * `anchorElement` or `no-field` with `show()`.
 *
 * @fires input - The date changes.
 * @fires change - A date was typed or chosen. After OK it can be cancelled, and the picker stays
 * open.
 * @fires modechange - The user switched between the calendar and typing.
 * @fires open - The calendar opens.
 * @fires opened - The calendar is open.
 * @fires close - The calendar closes. Cancel it to keep it open, if the user closes it.
 * @fires closed - The calendar is closed.
 *
 * @csspart container - The container of the calendar.
 *
 * @see https://m3.material.io/components/date-pickers/overview
 */
@define('m3e-date-picker')
export class M3eDatePicker extends PickerElement {
  static override styles: CSSResultGroup = styles;

  static override shadowRootOptions: ShadowRootInit = {
    ...PickerElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** The date as `2026-05-01`, or with `range` the start and end as `2026-05-01/2026-05-07`. */
  @property({ useDefault: true }) value = '';

  /** Ask for a start and an end. */
  @property(flag) range = false;

  /**
   * - `docked`: below the field, while the page stays usable
   * - `modal`: in a dialog, with the option to type
   * - `auto`: `modal` in compact windows, else `docked`
   */
  @property(option) variant: DatePickerVariant = 'docked';

  /** Whether the dialog shows the calendar or text fields. */
  @property(option) mode: DatePickerMode = 'calendar';

  /**
   * Let the dialog fill the window. `auto` does it for the calendar of a range in compact windows,
   * and not for the text fields.
   */
  @property(option) fullscreen: DatePickerFullscreen = 'auto';

  /** First date that can be chosen. */
  @property({ useDefault: true }) min = '';

  /** Last date that can be chosen. */
  @property({ useDefault: true }) max = '';

  /** Return `true` for dates that cannot be chosen, such as weekends or booked days. */
  @property({ attribute: false }) isDateDisabled: ((date: string) => boolean) | null = null;

  /** First day of the week, from 0 for Sunday to 6. Default: what the language says. */
  @property({ type: Number, attribute: 'week-start' }) weekStart: number | null = null;

  /** What the date is for, such as "Event date". */
  @property() label = '';

  /** Title of the dialog. Default: "Select date". */
  @property({ attribute: 'dialog-label' }) dialogLabel = '';

  /** Label of the first text field in the dialog. */
  @property({ attribute: 'label-start' }) labelStart = '';

  /** Label of the second text field in the dialog, for a range. */
  @property({ attribute: 'label-end' }) labelEnd = '';

  /** Text below the field. Default: the format, such as MM/DD/YYYY. */
  @property({ attribute: 'supporting-text' }) supportingText = '';

  /** Shows the field with a problem that you have found. */
  @property(flag) error = false;

  /** How to solve the problem. */
  @property({ attribute: 'error-text' }) errorText = '';

  /** Look of the text fields. */
  @property({ ...option, attribute: 'field-variant' }) fieldVariant: FieldVariant = 'outlined';

  /** The look of the text fields before M3 Expressive. */
  @property(flag) baseline = false;

  /** Shows the date, but does not let people change it. */
  @property({ ...flag, attribute: 'readonly' }) readOnly = false;

  /** A button in the calendar that removes the date. One more stop on the way, so rarely needed. */
  @property(flag) clearable = false;

  /** Leave out the text field. */
  @property({ ...flag, attribute: 'no-field' }) noField = false;

  /** What is selected in the calendar. It becomes the value with OK. */
  @state() private draft: Selection = NOTHING;
  /** What people type, until it is read as a date. */
  @state() private typed: Partial<Record<Field, string>> = {};
  @state() private problems: Partial<Record<Field, string>> = {};
  @state() private compact = compactQuery?.matches ?? false;
  /** The part of the dialog that fades out after a switch. */
  @state() private leaving: DatePickerMode | null = null;
  @state() private focused: Field | null = null;

  @query('.field') private readonly field!: M3eTextField | null;
  @query('.dialog') private readonly dialog!: HTMLElement | null;
  @query('.header') private readonly header!: HTMLElement | null;
  @query('m3e-calendar') private readonly calendar!: M3eCalendar | null;

  /** The value that the user has just picked. Another one comes from a script. */
  #picked: string | null = null;
  /** The text in the field cannot be read. */
  #unreadable = false;
  #language = 'en';
  #openings = 0;
  /** The press on the field opened the calendar, and typing goes on. */
  #fromField = false;
  /** The dialog opened with the calendar, so it keeps its top when it becomes smaller. */
  #hanging = false;
  #settle: (() => void) | null = null;
  #focusNext = false;
  /** The current press is in the calendar. Safari does not tell where the focus goes. */
  #pressInside = false;

  constructor() {
    super();
    if (!isServer) this.addEventListener('invalid', this.#invalid);
  }

  // Form ------------------------------------------------------------------------------------------

  protected override formValue(): FormValue {
    const selection = parseSelection(this.value, this.range);
    return selection.end === null ? null : formatSelection(selection, this.range);
  }

  override formResetCallback() {
    this.value = this.getAttribute('value') ?? '';
    this.#forget();
  }

  override formStateRestoreCallback(saved: FormValue) {
    this.value = String(saved ?? '');
  }

  protected override validate() {
    if (this.#unreadable) {
      return { flags: { badInput: true }, message: this.problems.page || this.#formatProblem };
    }
    const selection = parseSelection(this.value, this.range);
    if (selection.end === null) {
      if (!this.required && selection.start === null) return null;
      return { flags: { valueMissing: true }, message: nativeMessage('valueMissing', 'date') };
    }
    return problemOf(selection, this.#limits, renderLanguageOf(this));
  }

  protected override validityAnchor() {
    return this.field ?? undefined;
  }

  /** @internal */
  formAssociatedCallback(form: HTMLFormElement | null) {
    if (form) watchForm(form);
  }

  override reportValidity() {
    return reporting(() => super.reportValidity());
  }

  /** The field shows the problem below, instead of a bubble of the browser. */
  readonly #invalid = (event: Event) => {
    if (!currentReport() || event.target !== this || !this.#hasField) return;
    event.preventDefault();
    this.problems = { ...this.problems, page: this.internals.validationMessage };
    focusFirst(this, this.form);
  };

  // Dates -----------------------------------------------------------------------------------------

  get #limits(): Limits {
    return {
      min: parseIso(this.min),
      max: parseIso(this.max),
      isDateDisabled: this.isDateDisabled,
    };
  }

  get #formatProblem() {
    const format = formatHint(this.#language);
    return fill(strings.dateFormat, { format: this.range ? `${format} – ${format}` : format });
  }

  /** What the user has picked becomes the value. Returns `false` if a listener refuses. */
  #commit(selection: Selection, cancelable = false): boolean {
    const before = this.value;
    const value = formatSelection(selection, this.range);
    if (value === before) return true;
    this.#picked = this.value = value;
    this.emit('input');
    if (this.emit('change', { cancelable }) || !cancelable) return true;
    this.#picked = this.value = before;
    return false;
  }

  #forget() {
    this.typed = {};
    this.problems = {};
    this.#unreadable = false;
  }

  /** The text of a selection, as people type it. */
  #text({ start, end }: Selection) {
    if (start === null) return '';
    const first = formatNumeric(this.#language, start);
    if (!this.range) return first;
    return end === null ? `${first} – ` : `${first} – ${formatNumeric(this.#language, end)}`;
  }

  #read(text: string): Selection | null {
    if (!text.trim()) return NOTHING;
    if (this.range) return parseTypedRange(this.#language, text);
    const day = parseTyped(this.#language, text);
    return day === null ? null : { start: day, end: day };
  }

  // The field on the page -------------------------------------------------------------------------

  get #hasField() {
    return !this.noField && !this.anchor && !this.anchorElement;
  }

  readonly #pageInput = (event: Event) => {
    // Typing changes the text. The date changes later, with an event of its own.
    event.stopPropagation();
    const text = (event.target as M3eTextField).value;
    this.typed = { page: text };
    // The calendar follows as soon as the year is complete.
    const selection =
      this.open && !this.#modal && /\p{Nd}{4}/u.test(text) ? this.#read(text) : null;
    if (selection && !isReversed(selection)) this.draft = selection;
  };

  /** Read what was typed. The text gets its format only now, so that nothing moves while typing. */
  #readPage(): boolean {
    const { page } = this.typed;
    if (page === undefined) return !this.problems.page;
    const selection = this.#read(page);
    this.#unreadable = selection === null || isReversed(selection);
    if (!selection || this.#unreadable) {
      this.problems = { page: selection ? strings.dateOrder : this.#formatProblem };
      this.syncForm();
      return false;
    }
    this.typed = {};
    this.draft = selection;
    this.#commit(selection);
    const problem = problemOf(selection, this.#limits, this.#language)?.message;
    this.problems = problem ? { page: problem } : {};
    this.syncForm();
    return !problem;
  }

  readonly #pageLeft = (event: FocusEvent) => {
    const to = event.relatedTarget as Node | null;
    const inside = this.open && (to ? this.popup!.contains(to) : this.#pressInside);
    if (!inside) {
      this.#readPage();
      return;
    }
    // OK or Cancel decide about the date. During a press the calendar stays as it is: with another
    // number of weeks, the button under the pointer would move away before the click.
    if (this.#pressInside) return;
    const selection = this.typed.page === undefined ? null : this.#read(this.typed.page);
    if (selection && !isReversed(selection)) this.draft = selection;
  };

  readonly #calendarPress = () => {
    this.#pressInside = true;
    setTimeout(() => (this.#pressInside = false));
  };

  readonly #pageKey = (event: KeyboardEvent) => {
    // The button has keys of its own.
    if (event.key !== 'Enter' || composes(event) || event.target !== this.field) return;
    event.preventDefault();
    const right = this.#readPage();
    if (this.open) {
      if (right) this.close('action');
    } else if (right && this.form) submitImplicitly(this.form);
  };

  /** A press on the field opens the calendar below. Keyboard users have the button for that. */
  readonly #pageClick = (event: PointerEvent) => {
    if (event.target !== this.field || event.detail === 0 || this.#modal || this.open) return;
    if (this.isDisabled || this.readOnly) return;
    this.#fromField = true;
    this.show();
  };

  readonly #iconClick = () => {
    if (this.open) this.close('action');
    else this.show();
  };

  // The dialog ------------------------------------------------------------------------------------

  get #modal() {
    return this.variant === 'modal' || (this.variant === 'auto' && this.compact);
  }

  get #full() {
    if (!this.#modal) return false;
    if (this.fullscreen !== 'auto') return this.fullscreen === 'always';
    return this.range && this.compact && this.mode === 'calendar';
  }

  readonly #calendarInput = (event: Event) => {
    event.stopPropagation();
    this.draft = parseSelection((event.target as M3eCalendar).value, this.range);
    this.typed = {};
    this.problems = {};
    this.#unreadable = false;
  };

  /** Enter on a date takes it at once. */
  readonly #calendarKey = (event: KeyboardEvent) => {
    // Not while the Enter that opened the calendar is still held.
    if (event.key !== 'Enter' || event.repeat || this.range) return;
    const cell = event.composedPath()[0] as HTMLElement;
    if (cell.dataset?.day && !cell.ariaDisabled) this.#confirm();
  };

  readonly #dialogInput = (event: Event) => {
    event.stopPropagation();
    const { field } = (event.target as HTMLElement).dataset;
    this.typed = { ...this.typed, [field!]: (event.target as M3eTextField).value };
  };

  /** Read one of the text fields in the dialog. */
  #readDialog(field: 'start' | 'end') {
    const text = this.typed[field];
    if (text === undefined) return;
    const day = text.trim() ? parseTyped(this.#language, text) : null;
    const problems = { ...this.problems };
    delete problems[field];
    if (day === null && text.trim()) {
      const format = formatHint(this.#language);
      problems[field] = fill(strings.dateFormat, { format });
    } else {
      const { [field]: _, ...typed } = this.typed;
      this.typed = typed;
      this.draft = this.range ? { ...this.draft, [field]: day } : { start: day, end: day };
      const one = { start: day, end: day };
      const problem = problemOf(one, this.#limits, this.#language)?.message;
      if (problem) problems[field] = problem;
      else if (this.range) {
        if (problems.end === strings.dateOrder) delete problems.end;
        if (isReversed(this.draft)) problems.end = strings.dateOrder;
      }
    }
    this.problems = problems;
  }

  readonly #dialogKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || composes(event)) return;
    event.preventDefault();
    this.#confirm();
  };

  /** OK. */
  readonly #confirm = () => {
    if (this.#modal && this.mode === 'input') {
      this.#readDialog('start');
      if (this.range) this.#readDialog('end');
      this.#checkHalves();
      const wrong = (['start', 'end'] as const).find((field) => this.problems[field]);
      if (wrong) {
        this.renderRoot.querySelector<HTMLElement>(`[data-field="${wrong}"]`)?.focus();
        return;
      }
    } else if (!this.#modal && this.typed.page !== undefined) {
      // Typed above, without another choice in the calendar since.
      if (this.#readPage()) this.close('action');
      else this.field?.focus();
      return;
    }
    if (!this.#complete) return;
    if (this.#commit(this.draft, true)) this.close('action');
  };

  /** Half of a range is not a value. */
  get #complete() {
    return (this.draft.start === null) === (this.draft.end === null);
  }

  /** Say which half of a range is missing. */
  #checkHalves() {
    const message = nativeMessage('valueMissing', 'date');
    const problems = { ...this.problems };
    for (const field of ['start', 'end'] as const) {
      if (problems[field] === message) delete problems[field];
      if (!this.#complete && this.draft[field] === null) problems[field] ??= message;
    }
    this.problems = problems;
  }

  readonly #dismiss = () => this.close('action');

  readonly #clear = () => {
    this.draft = NOTHING;
    this.#forget();
  };

  readonly #switch = () => {
    const from = this.mode;
    if (from === 'input') {
      this.#readDialog('start');
      if (this.range) this.#readDialog('end');
      this.typed = {};
      this.problems = {};
    }
    this.mode = from === 'input' ? 'calendar' : 'input';
    this.#focusNext = true;
    this.emit('modechange');
  };

  // Updates ---------------------------------------------------------------------------------------

  readonly #resized = () => (this.compact = compactQuery!.matches);

  override connectedCallback() {
    super.connectedCallback();
    compactQuery?.addEventListener('change', this.#resized);
    if (compactQuery) this.#resized();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    compactQuery?.removeEventListener('change', this.#resized);
    this.leaving = null;
    this.focused = null;
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.#language = renderLanguageOf(this);
    this.setState('no-field', !this.#hasField);
    const opens = changed.has('open') && this.open;
    const scripted = changed.has('value') && this.value !== this.#picked;
    this.#picked = null;
    if (scripted && this.hasUpdated) this.#forget();
    if (scripted || changed.has('open') || changed.has('range')) {
      this.draft = parseSelection(this.value, this.range);
    }
    if (opens) {
      this.#openings++;
      this.leaving = null;
      this.#hanging = this.mode === 'calendar';
      const { page } = this.problems;
      this.problems = page ? { page } : {};
    } else if (changed.has('open')) {
      this.#fromField = false;
      // Typed, but not confirmed in the calendar. If the focus is still in the field, typing goes on.
      const typing = this.hasUpdated && this.shadowRoot!.activeElement === this.field;
      if (this.typed.page !== undefined && !typing && !this.#unreadable) this.#forget();
    }
    // The message goes when the value is right.
    if (this.problems.page && this.hasUpdated && this.validity.valid) this.problems = {};

    if (changed.has('mode') && this.hasUpdated && this.open && !opens && this.dialog) {
      this.#beginSwitch(this.dialog, changed.get('mode')!);
    }
  }

  /** The dialog springs to its new size, while one part of it fades out and the other one in. */
  #beginSwitch(dialog: HTMLElement, from: DatePickerMode) {
    const old = dialog.querySelector<HTMLElement>(`[data-mode="${from}"]`);
    // It keeps its size, or else the months would lose how far they are scrolled.
    if (old) {
      const { offsetWidth, offsetHeight } = old;
      Object.assign(old.style, { width: `${offsetWidth}px`, height: `${offsetHeight}px` });
    }
    const sizes = [
      beginTransition(dialog, ['width', 'height']),
      beginTransition(this.header!, ['height', 'min-height']),
    ];
    this.leaving = from;
    const headline = this.header!.querySelector('.headline')!;
    const before = [headline.textContent, dialog.classList.contains('full')].join();
    this.#settle = () => {
      const part = (mode: DatePickerMode) =>
        dialog.querySelector<HTMLElement>(`[data-mode="${mode}"]`);
      const next = part(this.mode);
      const last = part(from);
      // The months have their final height from the start, so that they do not scroll meanwhile.
      const months = this.range && this.mode === 'calendar' ? next : null;
      if (months && !months.style.height && !isMoving(dialog, 'height'))
        months.style.height = `${months.offsetHeight}px`;
      if (next) next.style.width = '';
      if (next && !months) next.style.height = '';
      const [resized] = sizes.map((size) => size({ spring: 'default-spatial' }));
      resized!.finished.then((ended) => {
        if (ended && months && this.leaving !== 'calendar') months.style.height = '';
      });
      // The texts stay as they are, unless they change or move to another place.
      const same = before === [headline.textContent, this.#full].join();
      for (const text of this.header!.querySelectorAll(
        same ? '.switch > *' : '.title, .headline, .switch > *',
      )) {
        animate(text, { opacity: [0, 1] }, { spring: 'default-effects' });
      }
      if (next) {
        const start = isMoving(next, 'opacity') ? null : 0;
        animate(next, { opacity: [start, 1] }, { spring: 'default-effects', essential: true });
      }
      if (!last) return;
      const start = isMoving(last, 'opacity') ? null : 1;
      animate(
        last,
        { opacity: [start, 0] },
        { spring: 'fast-effects', essential: true },
      ).finished.then((ended) => {
        if (ended && this.leaving === from) this.leaving = null;
      });
    };
  }

  /** The new size is known when the parts have rendered, which is still before the next frame. */
  async #settleSwitch(settle: () => void) {
    const parts = this.dialog!.querySelectorAll<M3eCalendar | M3eTextField>(
      '.body :is(m3e-calendar, m3e-text-field)',
    );
    await Promise.all([...parts].map((part) => part.updateComplete));
    settle();
  }

  protected override firstUpdated(changed: PropertyValues<this>) {
    super.firstUpdated(changed);
    // Open from the start: the field to open at exists only now.
    if (this.#hasField) this.popup!.anchorElement = this.field;
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (this.#settle) this.#settleSwitch(this.#settle);
    this.#settle = null;
    const { popup } = this;
    if (popup) {
      popup.toggleAttribute('data-top', this.#modal && this.#hanging);
      popup.toggleAttribute('data-full', this.#full);
      popup.classList.toggle('range', this.range);
      popup.classList.toggle('docked', !this.#modal);
    }
    if (this.#focusNext) {
      this.#focusNext = false;
      this.updateComplete.then(async () => {
        const target = this.#initialFocus();
        await (target as M3eCalendar | M3eTextField | null)?.updateComplete;
        target?.focus({ preventScroll: true });
      });
    }
  }

  readonly #initialFocus = (): HTMLElement | null => {
    if (this.#fromField) return this.field;
    if (this.#modal && this.mode === 'input') {
      return this.renderRoot.querySelector<HTMLElement>('[data-field="start"]');
    }
    return this.calendar;
  };

  // Rendering -------------------------------------------------------------------------------------

  protected override render() {
    const modal = this.#modal;
    return html`
      ${this.#hasField ? this.#renderField() : nothing}
      ${this.renderPopup(
        // Nothing before the first use. Then a new calendar each time, at the month of the value.
        this.#openings
          ? keyed(this.#openings, modal ? this.#renderDialog() : this.#renderDocked())
          : nothing,
        {
          blocking: modal,
          label: this.#title,
          anchor: this.#hasField ? this.field : this.opener,
          describesAnchor: !this.#hasField,
          initialFocus: this.#initialFocus,
        },
      )}
    `;
  }

  get #title() {
    return this.dialogLabel || (this.range ? strings.selectDates : strings.selectDate);
  }

  #renderField() {
    const problem = this.problems.page;
    const text =
      this.typed.page ??
      this.#text(this.open && !this.#modal ? this.draft : parseSelection(this.value, this.range));
    const { start, end } = parseSelection(this.value, this.range);
    const chosen = [start, this.range ? end : null]
      .filter((day) => day !== null)
      .map((day) => formatDay(this.#language, day, { dateStyle: 'full' }));
    const button = [strings.chooseDate, chosen.join(' – ')].filter(Boolean).join(', ');
    return html`<m3e-text-field
      class="field"
      autocomplete="off"
      .variant=${this.fieldVariant}
      .baseline=${this.baseline}
      .label=${this.label}
      aria-label=${this.label ? nothing : this.#outerLabel || strings.date}
      .value=${live(text)}
      .supportingText=${this.supportingText || this.#hint}
      .error=${this.error || Boolean(problem)}
      .errorText=${problem || this.errorText}
      .required=${this.required}
      .readOnly=${this.readOnly}
      .disabled=${this.isDisabled}
      @input=${this.#pageInput}
      @change=${stop}
      @keydown=${this.#pageKey}
      @click=${this.#pageClick}
      @focusout=${this.#pageLeft}
    >
      <m3e-icon-button
        slot="trailing-icon"
        variant="standard"
        aria-label=${button}
        aria-haspopup="dialog"
        aria-expanded=${this.open}
        ?disabled=${this.isDisabled || this.readOnly}
        @click=${this.#iconClick}
        >${todayIcon}</m3e-icon-button
      >
    </m3e-text-field>`;
  }

  get #hint() {
    const format = formatHint(this.#language);
    return this.range ? `${format} – ${format}` : format;
  }

  /** The name from a `<label>` or from `aria-label`. */
  get #outerLabel() {
    if (this.ariaLabel || isServed(this)) return this.ariaLabel ?? '';
    const labels = [...this.labels] as HTMLElement[];
    return labels.map((label) => label.textContent.trim()).join(' ');
  }

  #renderCalendar(layout: 'docked' | 'modal' | 'scroll', actions: unknown = nothing) {
    return html`<m3e-calendar
      data-mode="calendar"
      class=${this.leaving === 'calendar' ? 'leaving' : ''}
      ?inert=${this.leaving === 'calendar'}
      .layout=${layout}
      .range=${this.range}
      .min=${this.min}
      .max=${this.max}
      .isDateDisabled=${this.isDateDisabled}
      .weekStart=${this.weekStart}
      .value=${live(formatSelection(this.draft, this.range))}
      @input=${this.#calendarInput}
      @change=${stop}
      @keydown=${this.#calendarKey}
      @pointerdown=${this.#calendarPress}
      >${actions}</m3e-calendar
    >`;
  }

  #renderDocked() {
    return this.#renderCalendar('docked', this.#renderActions(false));
  }

  /** With a calendar, half of a range cannot be confirmed. Text fields say what is missing. */
  get #halfway() {
    return !this.#complete && !(this.#modal && this.mode === 'input');
  }

  #renderActions(divided: boolean) {
    return html`<div class="actions ${divided ? 'divided' : ''}" slot="actions">
      ${
        this.clearable
          ? html`<m3e-button class="clear" variant="text" @click=${this.#clear}
              >${strings.clear}</m3e-button
            >`
          : nothing
      }
      <m3e-button variant="text" @click=${this.#dismiss}>${strings.cancel}</m3e-button>
      <m3e-button variant="text" ?soft-disabled=${this.#halfway} @click=${this.#confirm}
        >${strings.ok}</m3e-button
      >
    </div>`;
  }

  #renderDialog() {
    const { mode, range, leaving } = this;
    const full = this.#full;
    const classes = ['dialog', mode, range ? 'range' : 'single', full ? 'full' : ''];
    return html`<div class=${classes.join(' ')}>
      <div class="header">
        ${
          full
            ? html`<div class="bar">
                <m3e-icon-button
                  variant="standard"
                  aria-label=${strings.close}
                  @click=${this.#dismiss}
                  >${closeIcon}</m3e-icon-button
                >
                <m3e-button variant="text" ?soft-disabled=${this.#halfway} @click=${this.#confirm}
                  >${strings.save}</m3e-button
                >
              </div>`
            : nothing
        }
        <div class="title">${this.#title}</div>
        ${this.#renderHeadline()}
        <m3e-icon-button
          class="switch"
          variant="standard"
          aria-label=${mode === 'input' ? strings.switchToCalendar : strings.switchToText}
          @click=${this.#switch}
          >${mode === 'input' ? todayIcon : edit2Icon}</m3e-icon-button
        >
      </div>
      <div class="body">
        ${
          mode === 'calendar' || leaving === 'calendar'
            ? this.#renderCalendar(range ? 'scroll' : 'modal')
            : nothing
        }
        ${mode === 'input' || leaving === 'input' ? this.#renderInputs() : nothing}
      </div>
      ${this.#renderActions(range && mode === 'calendar')}
    </div>`;
  }

  #renderHeadline() {
    const { start, end } = this.draft;
    const empty = start === null && end === null;
    // The year only if there are two.
    const year =
      start !== null && end !== null && yearOf(monthOf(start)) !== yearOf(monthOf(end))
        ? 'numeric'
        : undefined;
    const name = (day: Day) =>
      formatDay(this.#language, day, {
        weekday: this.range ? undefined : 'short',
        month: 'short',
        day: 'numeric',
        year,
      });
    const request = empty && this.mode === 'input';
    const text = request
      ? this.range
        ? strings.enterDates
        : strings.enterDate
      : this.range
        ? html`<span>${start === null ? strings.rangeStart : name(start)} –</span>
            <span>${end === null ? strings.rangeEnd : name(end)}</span>`
        : start === null
          ? strings.selectedDate
          : name(start);
    return html`<div
      class="headline ${classMap({ empty: empty && !request, request })}"
      aria-live="polite"
    >
      ${text}
    </div>`;
  }

  #renderInputs() {
    const { start, end } = this.draft;
    const field = (name: 'start' | 'end', day: Day | null, label: string) => {
      const problem = this.problems[name];
      return html`<m3e-text-field
        data-field=${name}
        autocomplete="off"
        .variant=${this.fieldVariant}
        .baseline=${this.baseline}
        .label=${label}
        .placeholder=${this.focused === name ? formatHint(this.#language) : ''}
        .value=${live(this.typed[name] ?? (day === null ? '' : formatNumeric(this.#language, day)))}
        .error=${Boolean(problem)}
        .errorText=${problem ?? ''}
        @input=${this.#dialogInput}
        @change=${stop}
        @focusin=${() => (this.focused = name)}
        @focusout=${() => {
          this.focused = null;
          this.#readDialog(name);
        }}
        @keydown=${this.#dialogKey}
      ></m3e-text-field>`;
    };
    return html`<div
      data-mode="input"
      class="inputs ${this.leaving === 'input' ? 'leaving' : ''}"
      ?inert=${this.leaving === 'input'}
    >
      ${field('start', start, this.labelStart || (this.range ? strings.startDate : strings.date))}
      ${this.range ? field('end', end, this.labelEnd || strings.endDate) : nothing}
    </div>`;
  }
}

const isReversed = ({ start, end }: Selection) => start !== null && end !== null && end < start;

/** Events of the parts inside are not events of the picker. */
const stop = (event: Event) => event.stopPropagation();

declare global {
  interface HTMLElementTagNameMap {
    'm3e-date-picker': M3eDatePicker;
  }
}
