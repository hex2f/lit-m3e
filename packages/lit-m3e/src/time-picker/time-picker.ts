import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { keyed } from 'lit/directives/keyed.js';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import '../button/button.js';
import { define, option } from '../core/element.js';
import { dateFormat, numberFormat } from '../core/format.js';
import { nativeMessage, type FormValue } from '../core/form-control.js';
import { keyboardIcon, scheduleIcon, swipeVerticalIcon } from '../core/icons.js';
import {
  animate,
  beginTransition,
  currentMotion,
  isMoving,
  type MotionHandle,
} from '../core/motion.js';
import part from '../core/part.css';
import { PartsController } from '../core/parts.js';
import { PickerElement } from '../core/picker.js';
import { isServed } from '../core/slots.js';
import { fill, renderLanguageOf, strings } from '../core/strings.js';
import { StyleMotion } from '../core/style-motion.js';
import '../icon-button/icon-button.js';
import '../scroll-field/scroll-field.js';
import type { M3eScrollField } from '../scroll-field/scroll-field.js';
import styles from './time-picker.css';

export type TimePickerVariant = 'scroll' | 'input' | 'dial';
export type TimePickerPresentation = 'inline' | 'docked' | 'modal';
export type TimePickerOrientation = 'auto' | 'vertical' | 'horizontal';
export type TimePickerHourCycle = 'auto' | 'h12' | 'h23';

type Unit = 'hour' | 'minute';

/** Minutes since midnight. */
type Time = number;

/** Distance of the numbers from the middle of the dial. Measured in the design kit. */
const OUTER = 102;
const INNER = 74;

// Registered, so that the browser knows how to animate them. All parts of the hand follow.
if (!isServer) {
  for (const [name, syntax, initialValue] of [
    ['--m3e-dial-angle', '<angle>', '0deg'],
    ['--m3e-dial-radius', '<length>', '0px'],
  ] as const) {
    try {
      CSS.registerProperty({ name, syntax, inherits: true, initialValue });
    } catch {
      // By another copy of the library.
    }
  }
}

function parseTime(text: string | null | undefined): Time | null {
  const match = /^(\d\d):(\d\d)(:\d\d(\.\d+)?)?$/.exec(text?.trim() ?? '');
  if (!match) return null;
  const [hour, minute] = [+match[1]!, +match[2]!];
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

const formatTime = (time: Time) =>
  `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`;

/** The focus stays on the field. Numbers disappear when the dial goes on to the minutes. */
const keepFocus = (event: Event) => event.preventDefault();

const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Lets people choose an hour and a minute: by scrolling, by typing or on a dial. A button switches
 * to typing and back.
 *
 * Best on the page itself, with the content around it in view. With `presentation` it opens in a
 * popup or a dialog instead, from its `anchor` or with `show()`. The value then changes with OK.
 *
 * On the dial the arrow keys go through the numbers, and with Shift through single minutes.
 *
 * @fires input - The time changes, also while it scrolls or while the hand is dragged.
 * @fires change - A time was chosen. In a dialog it can be cancelled, which keeps it open.
 * @fires tick - Another number passes while the user scrolls or turns the hand. For a sound, or for
 * `navigator.vibrate()`.
 * @fires variantchange - The user switched between typing and the other variant.
 * @fires open - The dialog opens.
 * @fires opened - The dialog is open.
 * @fires close - The dialog closes. Cancel it to keep it open, if the user closes it.
 * @fires closed - The dialog is closed.
 *
 * @csspart container - The container of the popup or dialog.
 *
 * @see https://m3.material.io/components/time-pickers/overview
 */
@define('m3e-time-picker')
export class M3eTimePicker extends PickerElement {
  static override styles: CSSResultGroup = [part, styles];

  /** The time as `14:30`, always with 24 hours. */
  @property({ useDefault: true }) value = '';

  /** How the time is chosen. The dial needs a lot of room and belongs into a dialog. */
  @property(option) variant: TimePickerVariant = 'scroll';

  /**
   * - `inline`: on the page
   * - `docked`: in a popup next to the anchor
   * - `modal`: in a dialog
   */
  @property(option) presentation: TimePickerPresentation = 'inline';

  /** 12 hours with AM and PM, or 24 hours. Default: what the language uses. */
  @property({ ...option, attribute: 'hour-cycle' }) hourCycle: TimePickerHourCycle = 'auto';

  /** Layout of the dial. By default it depends on the window. */
  @property(option) orientation: TimePickerOrientation = 'auto';

  /** Earliest time, such as `08:00`. */
  @property({ useDefault: true }) min = '';

  /** Latest time. */
  @property({ useDefault: true }) max = '';

  /** Minutes between the times that can be chosen. */
  @property({ type: Number, useDefault: true }) step = 1;

  /** What the time is for. Read out, and the name of the dialog. */
  @property() label = '';

  /** What is chosen so far. In a dialog it becomes the value with OK. */
  @state() private draft: Time = 0;
  @state() private active: Unit = 'hour';
  @state() private problem = '';
  /** Which dial fits into the window. */
  @state() private room: 'vertical' | 'horizontal' | 'none' = 'vertical';
  @state() private dialLeaves = false;

  @query('.picker') private readonly picker!: HTMLElement | null;
  @query('.face') private readonly dial!: HTMLElement | null;
  @query('[data-unit="hour"]') private readonly hourField!: HTMLElement | null;
  @query('[data-unit="minute"]') private readonly minuteField!: HTMLElement | null;

  #touched = false;
  #openings = 0;
  #language = 'en';
  /** The value that the user has just picked. Another one comes from a script. */
  #picked: string | null = null;
  /** What the toggle returns to from typing. */
  #home: Exclude<TimePickerVariant, 'input'> | null = null;
  #layout = '';
  /** The last update gave what a server renders. */
  #wasServed = false;
  /** Finishes a change of the layout, once the new one is there. */
  #settle: (() => void) | null = null;
  #angle = 0;
  #radius = OUTER;
  #hand: MotionHandle | null = null;
  #pick = 0;
  #focusNext: 'number' | Unit | null = null;
  /** Number of the dial with the focus. */
  #focused: number | null = null;

  constructor() {
    super();
    new PartsController(this, { isDisabled: () => this.isDisabled, morph: true });
    for (const index of [0, 1]) {
      new StyleMotion(
        this,
        () => this.renderRoot?.querySelectorAll('.period .part')[index],
        ['border-radius'],
        { spring: 'fast-spatial' },
      );
    }
  }

  // Form ------------------------------------------------------------------------------------------

  protected override formValue(): FormValue {
    const time = parseTime(this.value);
    return time === null ? null : formatTime(time);
  }

  override formResetCallback() {
    this.value = this.getAttribute('value') ?? '';
  }

  override formStateRestoreCallback(saved: FormValue) {
    this.value = String(saved ?? '');
  }

  protected override validate() {
    if (this.presentation === 'inline' && this.#badInput()) {
      return { flags: { badInput: true }, message: this.#badInput()! };
    }
    const time = parseTime(this.value);
    if (time === null) {
      if (!this.required) return null;
      return { flags: { valueMissing: true }, message: nativeMessage('valueMissing', 'time') };
    }
    return this.#limitProblem(time);
  }

  protected override validityAnchor() {
    return this.picker ?? undefined;
  }

  // Values ----------------------------------------------------------------------------------------

  get #twelve() {
    if (this.hourCycle !== 'auto') return this.hourCycle === 'h12';
    const { hourCycle } = dateFormat(this.#language, { hour: 'numeric' }).resolvedOptions();
    return hourCycle === 'h11' || hourCycle === 'h12';
  }

  #format(options: Intl.DateTimeFormatOptions, time: Time) {
    return dateFormat(this.#language, options).formatToParts(time * 60_000);
  }

  /** AM and PM in the language of the user. */
  #periodName(pm: boolean) {
    const parts = this.#format({ hour: 'numeric', hour12: true }, pm ? 21 * 60 : 9 * 60);
    return parts.find(({ type }) => type === 'dayPeriod')?.value ?? (pm ? 'PM' : 'AM');
  }

  #describe(time: Time) {
    const hourCycle = this.#twelve ? 'h12' : 'h23';
    return this.#format({ hour: 'numeric', minute: '2-digit', hourCycle }, time)
      .map(({ value }) => value)
      .join('');
  }

  #number(value: number, digits: number) {
    return numberFormat(this.#language, { minimumIntegerDigits: digits }).format(value);
  }

  #limitProblem(time: Time): { flags: ValidityStateFlags; message: string } | null {
    const min = parseTime(this.min);
    const max = parseTime(this.max);
    if (min !== null && time < min) {
      const message = fill(strings.timeTooEarly, { time: this.#describe(min) });
      return { flags: { rangeUnderflow: true }, message };
    }
    if (max !== null && time > max) {
      const message = fill(strings.timeTooLate, { time: this.#describe(max) });
      return { flags: { rangeOverflow: true }, message };
    }
    return null;
  }

  /** What a field says about a text that is not a number in its range. */
  #badInput(): string | null {
    for (const field of this.renderRoot?.querySelectorAll('m3e-scroll-field') ?? []) {
      if (field.validity.badInput) return field.validationMessage;
    }
    return null;
  }

  get #step() {
    return this.step >= 1 && this.step < 60 ? Math.round(this.step) : 1;
  }

  #range(): [Time, Time] {
    return [parseTime(this.min) ?? 0, parseTime(this.max) ?? 24 * 60 - 1];
  }

  /** The nearest time within the limits, on a minute that can be chosen. */
  #clamp(time: Time): Time {
    const step = this.#step;
    const [min, max] = this.#range();
    const minute = Math.ceil((min % 60) / step) * step;
    const first = min - (min % 60) + Math.min(minute, 60);
    const last = max - ((max % 60) % step);
    if (first > last) return Math.max(min, Math.min(max, time));
    return Math.max(first, Math.min(last, time));
  }

  /** The time as the fields can show it. */
  #onStep(time: Time): Time {
    const step = this.#step;
    const last = Math.floor(59 / step) * step;
    return time - (time % 60) + Math.min(last, Math.round((time % 60) / step) * step);
  }

  /** Whether the limits leave something of the morning, or of the afternoon. */
  #hasPeriod(pm: boolean) {
    const [min, max] = this.#range();
    return pm ? max >= 720 : min < 720;
  }

  /** The user changes the time. */
  #set(time: Time, commit: boolean) {
    const changed = time !== this.draft || !this.#touched;
    this.draft = time;
    this.#touched = true;
    this.problem = '';
    if (this.presentation !== 'inline') return;
    const value = formatTime(time);
    this.#picked = this.value = value;
    if (changed) this.emit('input');
    if (commit) this.#commit();
  }

  #committed = '';

  #commit() {
    if (this.presentation !== 'inline' || this.value === this.#committed) return;
    this.#committed = this.value;
    this.emit('change');
  }

  /** OK. */
  readonly #confirm = () => {
    for (const field of this.renderRoot.querySelectorAll('m3e-scroll-field')) field.blur();
    const problem = this.#badInput() ?? this.#limitProblem(this.draft)?.message ?? '';
    this.problem = problem;
    if (problem) return;
    const before = this.value;
    const value = formatTime(this.draft);
    if (value !== before) {
      this.#picked = this.value = value;
      this.emit('input');
      if (!this.emit('change', { cancelable: true })) {
        this.#picked = this.value = before;
        return;
      }
    }
    this.close('action');
  };

  readonly #dismiss = () => this.close('action');

  // Fields ----------------------------------------------------------------------------------------

  readonly #fieldInput = (event: Event) => {
    event.stopPropagation();
    const field = event.target as M3eScrollField;
    const value = Number(field.value);
    const { draft } = this;
    const minute = draft % 60;
    let hour = Math.floor(draft / 60);
    if (field.dataset.unit === 'minute') {
      this.#set(hour * 60 + value, false);
      return;
    }
    if (!this.#twelve) hour = value;
    else if (field.typing) hour = (value % 12) + (hour >= 12 ? 12 : 0);
    else {
      // From 11 to 12 the wheel goes on into the other half of the day.
      const by = mod((value % 12) - (hour % 12) + 6, 12) - 6;
      hour = mod(hour + by, 24);
    }
    this.#set(hour * 60 + minute, false);
  };

  readonly #fieldChange = (event: Event) => {
    event.stopPropagation();
    const field = event.target as M3eScrollField;
    // What was scrolled too far comes back. What was typed stays, with an error.
    if (!field.typing) this.#set(this.#clamp(this.draft), true);
    else this.#checkTyped();
  };

  #checkTyped() {
    this.problem = this.#badInput() ?? this.#limitProblem(this.draft)?.message ?? '';
    if (!this.problem) this.#commit();
    this.syncForm();
  }

  readonly #fieldBlur = () => {
    if (this.variant === 'input') this.#checkTyped();
  };

  readonly #filled = (event: Event) => {
    if ((event.target as HTMLElement).dataset.unit === 'hour') this.minuteField?.focus();
  };

  readonly #fieldKey = (event: KeyboardEvent) => {
    const { unit } = (event.target as HTMLElement).dataset;
    const { key } = event;
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    if (key === ':' && unit === 'hour') {
      event.preventDefault();
      this.minuteField?.focus();
    } else if (this.#twelve && /^[ap]$/i.test(key)) {
      event.preventDefault();
      this.#setPeriod(key.toLowerCase() === 'p');
    } else if (key === 'Enter' && this.presentation !== 'inline' && this.variant === 'input') {
      event.preventDefault();
      this.#confirm();
    }
  };

  #setPeriod(pm: boolean) {
    const { draft } = this;
    if (draft >= 720 === pm || !this.#hasPeriod(pm)) return;
    this.#set(this.#clamp(pm ? draft + 720 : draft - 720), true);
  }

  readonly #periodKey = (event: KeyboardEvent) => {
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const pm = this.draft < 720;
    this.#setPeriod(pm);
    this.renderRoot.querySelectorAll<HTMLElement>('.period')[this.draft >= 720 ? 1 : 0]?.focus();
  };

  readonly #toggle = () => {
    const before = this.#shown;
    if (before === 'input') {
      this.variant = this.#home ?? (this.presentation === 'inline' ? 'scroll' : 'dial');
      // What was typed wrong is gone.
      this.problem = '';
      this.active = 'hour';
    } else {
      this.variant = 'input';
      this.#focusNext = 'hour';
    }
    this.emit('variantchange');
  };

  // Dial ------------------------------------------------------------------------------------------

  /** What is really shown: the dial needs room. */
  get #shown(): TimePickerVariant {
    return this.variant === 'dial' && this.room === 'none' ? 'scroll' : this.variant;
  }

  /** The number that the hand points to. */
  get #current() {
    return this.active === 'hour' ? Math.floor(this.draft / 60) : this.draft % 60;
  }

  #angleOf(unit: Unit, value: number) {
    return unit === 'hour' ? (value % 12) * 30 : value * 6;
  }

  #radiusOf(unit: Unit, value: number) {
    return unit === 'hour' && !this.#twelve && value >= 12 ? INNER : OUTER;
  }

  /** Whether an hour or a minute is within the limits. */
  #possible(unit: Unit, value: number) {
    const [min, max] = this.#range();
    if (unit === 'hour') return value * 60 + 59 >= min && value * 60 <= max;
    const time = Math.floor(this.draft / 60) * 60 + value;
    return time >= min && time <= max;
  }

  /** Turn the hand, the shorter way. */
  #turn(angle: number, radius: number, moving: boolean) {
    const { dial } = this;
    const before = [`${this.#angle}deg`, `${this.#radius}px`];
    this.#angle += mod(angle - this.#angle + 180, 360) - 180;
    this.#radius = radius;
    if (!dial) return;
    dial.style.setProperty('--m3e-dial-angle', `${this.#angle}deg`);
    dial.style.setProperty('--m3e-dial-radius', `${radius}px`);
    if (!moving) return;
    const start = (name: string, value: string) => (isMoving(dial, name) ? null : value);
    this.#hand = animate(
      dial,
      {
        '--m3e-dial-angle': [start('--m3e-dial-angle', before[0]!), `${this.#angle}deg`],
        '--m3e-dial-radius': [start('--m3e-dial-radius', before[1]!), `${radius}px`],
      },
      { spring: 'fast-spatial' },
    );
  }

  #dragging: { id: number; x: number; y: number; moved: boolean } | null = null;
  /** The click after a press. The press has done everything already. */
  #ignoreClick = false;

  readonly #dialDown = (event: PointerEvent) => {
    if (this.isDisabled || event.button !== 0 || !event.isPrimary) return;
    this.#dragging = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
    this.#ignoreClick = true;
    this.#pick++;
    this.dial!.setPointerCapture(event.pointerId);
    this.#point(event, false);
  };

  readonly #dialMove = (event: PointerEvent) => {
    const drag = this.#dragging;
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
    drag.moved = true;
    this.#point(event, true);
  };

  readonly #dialUp = (event: PointerEvent) => {
    const drag = this.#dragging;
    if (!drag || drag.id !== event.pointerId) return;
    this.#dragging = null;
    setTimeout(() => (this.#ignoreClick = false));
    const { active } = this;
    if (drag.moved) {
      // From where the finger was to the number itself.
      this.#turn(this.#angleOf(active, this.#current), this.#radiusOf(active, this.#current), true);
    }
    this.#commit();
    if (event.type === 'pointerup') this.#advance(false);
  };

  /** Go on to the minutes, when the hand has arrived at the hour. */
  #advance(focus: boolean) {
    if (this.active !== 'hour') return;
    const pick = ++this.#pick;
    Promise.resolve(this.#hand?.finished).then(() => {
      if (pick !== this.#pick || !this.isConnected || this.#shown !== 'dial') return;
      const { activeElement } = this.shadowRoot!;
      this.active = 'minute';
      this.#focused = null;
      if (focus) this.#focusNext = 'number';
      else if (activeElement === this.hourField) this.minuteField?.focus();
    });
  }

  /** The pointer is somewhere on the dial: take the nearest number that is possible. */
  #point(event: PointerEvent, follow: boolean) {
    const { left, top, width, height } = this.dial!.getBoundingClientRect();
    const x = event.clientX - left - width / 2;
    const y = event.clientY - top - height / 2;
    const angle = mod((Math.atan2(x, -y) * 180) / Math.PI, 360);
    const { active } = this;
    const inner = active === 'hour' && !this.#twelve && Math.hypot(x, y) < (OUTER + INNER) / 2;
    const half = !this.#twelve ? inner : this.draft >= 720;
    const values =
      active === 'hour'
        ? Array.from({ length: 12 }, (_, i) => i + (half ? 12 : 0))
        : this.#minutes();
    let best: number | null = null;
    let distance = Infinity;
    for (const value of values) {
      if (!this.#possible(active, value)) continue;
      const away = Math.abs(mod(this.#angleOf(active, value) - angle + 180, 360) - 180);
      if (away < distance) [best, distance] = [value, away];
    }
    if (best === null) return;
    const { draft } = this;
    if (best !== this.#current) this.emit('tick');
    this.#set(active === 'hour' ? this.#withHour(best) : Math.floor(draft / 60) * 60 + best, false);
    this.#focused = null;
    const radius = this.#radiusOf(active, best);
    if (!follow) this.#turn(this.#angleOf(active, best), radius, true);
    else {
      // Directly under the finger. Only what is left of the way there is still a spring.
      const jump = radius !== this.#radius || isMoving(this.dial!, '--m3e-dial-angle');
      this.#turn(angle, radius, jump);
    }
  }

  /** The time with another hour, within the limits. */
  #withHour(hour: number) {
    return this.#clamp(hour * 60 + (this.draft % 60));
  }

  #minutes() {
    const step = this.#step;
    return Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  }

  readonly #dialClick = (event: Event) => {
    const number = (event.target as Element).closest<HTMLElement>('[data-value]');
    // For the keyboard and for screen readers.
    if (this.#ignoreClick || !number || number.ariaDisabled || this.isDisabled) return;
    const value = Number(number.dataset.value);
    const hour = this.active === 'hour';
    this.#set(hour ? this.#withHour(value) : Math.floor(this.draft / 60) * 60 + value, true);
    this.#turn(this.#angleOf(this.active, value), this.#radiusOf(this.active, value), true);
    this.#focused = value;
    if (hour) this.#advance(true);
  };

  readonly #dialKey = (event: KeyboardEvent) => {
    const number = (event.target as Element).closest<HTMLElement>('[data-value]');
    if (!number || event.ctrlKey || event.metaKey || event.altKey) return;
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!by && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const now = Number(number.dataset.value);
    const single = event.shiftKey && this.active === 'minute';
    const values = (single ? this.#minutes() : this.#numbers(this.active)).filter((value) =>
      this.#possible(this.active, value),
    );
    let next: number | undefined;
    if (!by) next = event.key === 'Home' ? values[0] : values.at(-1);
    else if (values.includes(now)) next = values.at((values.indexOf(now) + by) % values.length);
    else {
      // From a minute between two numbers to the next number.
      next = by > 0 ? values.find((v) => v > now) : values.findLast((v) => v < now);
      next ??= by > 0 ? values[0] : values.at(-1);
    }
    this.#focused = next ?? now;
    this.#focusNext = 'number';
    this.requestUpdate();
  };

  /** Numbers on the dial, clockwise. */
  #numbers(unit: Unit): number[] {
    if (unit === 'minute') {
      const step = this.#step;
      const labels = Array.from({ length: 12 }, (_, i) => i * 5);
      return labels.filter((minute) => minute % step === 0);
    }
    if (!this.#twelve) return Array.from({ length: 24 }, (_, i) => i);
    const start = this.draft >= 720 ? 12 : 0;
    return Array.from({ length: 12 }, (_, i) => i + start);
  }

  readonly #activate = (event: Event) => {
    const { unit } = (event.currentTarget as HTMLElement).dataset;
    this.active = unit as Unit;
    this.#pick++;
    this.#focused = null;
    // With the keyboard the focus goes on to the numbers.
    if ((event as MouseEvent).detail === 0) this.#focusNext = 'number';
    this.requestUpdate();
  };

  // Updates ---------------------------------------------------------------------------------------

  readonly #measure = () => {
    const { innerWidth: width, innerHeight: height } = window;
    // The containers of both layouts, with 8px around them.
    const vertical = width >= 304 + 16 && height >= 472 + 16;
    const horizontal = width >= 572 + 16 && height >= 376 + 16;
    const wide = width > height;
    this.room =
      this.presentation === 'inline'
        ? 'vertical'
        : horizontal && (wide || !vertical)
          ? 'horizontal'
          : vertical
            ? 'vertical'
            : 'none';
  };

  override connectedCallback() {
    super.connectedCallback();
    window.addEventListener('resize', this.#measure);
    this.#measure();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('resize', this.#measure);
    this.#dragging = null;
    this.#pick++;
    this.dialLeaves = false;
  }

  override focus(options?: FocusOptions) {
    this.hourField?.focus(options);
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.#language = renderLanguageOf(this);
    const opens = changed.has('open') && this.open;
    // What a server has rendered counts as nothing: it knows neither the clock nor the language.
    const first = !this.hasUpdated || this.#wasServed;
    this.#wasServed = isServed(this);
    if ((changed.has('value') && this.value !== this.#picked) || opens || first) {
      const time = parseTime(this.value);
      if (time !== null) this.draft = this.#onStep(time);
      else if (!this.#wasServed && (opens || first)) {
        const now = new Date();
        const minutes = now.getHours() * 60 + now.getMinutes();
        this.draft = this.#clamp(minutes - (minutes % this.#step));
      }
      this.#touched = time !== null;
      this.#committed = this.value;
      this.problem = '';
    }
    this.#picked = null;
    if (opens) {
      this.#openings++;
      this.active = 'hour';
      this.#focused = null;
      this.#place(false);
    }
    if (this.variant !== 'input') this.#home = this.variant;
    if (changed.has('presentation') && this.hasUpdated && !isServer) this.#measure();

    const now = this.#layoutKey();
    if (this.#layout !== now) {
      const before = this.#layout;
      this.#layout = now;
      if (before && this.picker && !opens && !first) {
        this.#settle = this.#beginLayout(this.picker);
        this.dialLeaves = before.startsWith('dial') && !now.startsWith('dial');
      } else this.dialLeaves = false;
    }
    this.setAria({
      role: this.presentation === 'inline' ? 'group' : null,
      ariaLabel: this.presentation === 'inline' ? this.label || strings.selectTime : null,
    });
  }

  /** Everything that decides about the size of the container. */
  #layoutKey() {
    const { presentation } = this;
    return [this.#shown, this.#horizontal, presentation, this.#twelve, !this.problem].join(' ');
  }

  /**
   * The container springs to its new size, and what is inside from its old place to the new one.
   * Places count from the start edge, because the container grows to both sides.
   */
  #beginLayout(picker: HTMLElement) {
    const start = this.matches(':dir(rtl)') ? 'right' : 'left';
    const places = () => {
      const origin = picker.getBoundingClientRect();
      return [...picker.querySelectorAll<HTMLElement>('.fields, .period .part, .face')].map(
        (element) => {
          const box = element.getBoundingClientRect();
          return { element, x: box[start] - origin[start], y: box.top - origin.top };
        },
      );
    };
    const before = new Map(places().map(({ element, x, y }) => [element, { x, y }]));
    const fields = picker.querySelector('.fields')!;
    const turned = this.#horizontal;
    const sizes = [
      beginTransition(picker, ['width', 'height']),
      beginTransition(fields, ['width']),
    ];
    return () => {
      const spring = 'default-spatial';
      for (const size of sizes) size({ spring });
      const { dial } = this;
      if (dial) {
        const place = this.#shown === 'dial' ? undefined : before.get(dial);
        dial.style.insetInlineStart = place ? `${Math.abs(place.x)}px` : '';
        dial.style.insetBlockStart = place ? `${place.y}px` : '';
      }
      for (const { element, x, y } of places()) {
        // Between a row and a column the buttons would run into the fields.
        if (turned !== this.#horizontal && element.matches('.part')) {
          animate(element, { opacity: [0, 1] }, { spring: 'default-effects', essential: true });
          continue;
        }
        const old = before.get(element);
        if (!old || element.matches('.leaving')) continue;
        // Running translations are part of both places.
        const now = currentMotion(element, 'translate')?.values ?? [0, 0];
        const from = `${old.x - x + now[0]!}px ${old.y - y + now[1]!}px`;
        animate(element, { translate: [from, '0px 0px'] }, { spring });
      }
    };
  }

  get #horizontal() {
    if (this.#shown !== 'dial') return false;
    return this.orientation === 'auto'
      ? this.room === 'horizontal'
      : this.orientation === 'horizontal';
  }

  /** Let the hand point to the current number. */
  #place(moving: boolean) {
    const current = this.#current;
    const angle = this.#angleOf(this.active, current);
    const radius = this.#radiusOf(this.active, current);
    if (mod(angle - this.#angle, 360) === 0 && radius === this.#radius) return;
    this.#turn(angle, radius, moving);
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    const { dial } = this;
    const all = changed as PropertyValues;
    if (dial && this.#shown === 'dial') {
      if (!dial.style.getPropertyValue('--m3e-dial-angle')) {
        this.#turn(
          this.#angleOf(this.active, this.#current),
          this.#radiusOf(this.active, this.#current),
          false,
        );
      } else if (!this.#dragging && !isMoving(dial, '--m3e-dial-angle')) this.#place(true);
      else if (!this.#dragging && (all.has('active') || changed.has('value'))) this.#place(true);
    }
    if (this.#settle) {
      this.#settle();
      this.#settle = null;
      if (dial && this.#shown === 'dial' && all.has('variant')) {
        const from = isMoving(dial, 'opacity') ? null : 0;
        animate(dial, { opacity: [from, 1] }, { spring: 'default-effects', essential: true });
      } else if (this.dialLeaves && dial) {
        const from = isMoving(dial, 'opacity') ? null : 1;
        animate(
          dial,
          { opacity: [from, 0] },
          { spring: 'fast-effects', essential: true },
        ).finished.then((ended) => {
          if (ended && this.#shown !== 'dial') this.dialLeaves = false;
        });
      }
    }
    const focus = this.#focusNext;
    this.#focusNext = null;
    if (focus === 'number') {
      this.renderRoot
        .querySelector<HTMLElement>('.numbers:not([inert]) [tabindex="0"]')
        ?.focus({ preventScroll: true });
    } else if (focus) {
      this.updateComplete.then(async () => {
        const field = focus === 'hour' ? this.hourField : this.minuteField;
        await (field as M3eScrollField | null)?.updateComplete;
        field?.focus({ preventScroll: true });
      });
    }
  }

  // Rendering -------------------------------------------------------------------------------------

  protected override render() {
    if (this.presentation === 'inline') return this.#renderPicker();
    return this.renderPopup(this.#renderPicker(), {
      blocking: this.presentation === 'modal',
      label: this.label || strings.selectTime,
      anchor: this.opener,
      initialFocus: () => this.hourField,
    });
  }

  #renderPicker() {
    const shown = this.#shown;
    const inline = this.presentation === 'inline';
    const classes = [
      'picker',
      inline ? 'inline' : 'contained',
      shown,
      this.#horizontal ? 'horizontal' : 'vertical',
      this.#twelve ? 'twelve' : 'twentyfour',
    ];
    const toggle = this.#renderToggle();
    const inSide = inline && shown !== 'dial';
    return html`
      <div class=${classes.join(' ')}>
        <div class="fields" @keydown=${this.#fieldKey}>
          ${this.#renderField('hour')}
          <span class="separator" aria-hidden="true">:</span>
          ${this.#renderField('minute')}
        </div>
        ${
          this.#twelve || inSide
            ? html`<div class="side">
                ${this.#twelve ? this.#renderPeriods() : nothing}${inSide ? toggle : nothing}
              </div>`
            : nothing
        }
        <div class="problem" role="alert">${this.problem}</div>
        ${shown === 'dial' || this.dialLeaves ? this.#renderDial() : nothing}
        ${
          inSide
            ? nothing
            : html`<div class="actions">
                ${toggle}
                ${
                  inline
                    ? nothing
                    : html`<m3e-button variant="text" @click=${this.#dismiss}
                          >${strings.cancel}</m3e-button
                        >
                        <m3e-button variant="text" @click=${this.#confirm}
                          >${strings.ok}</m3e-button
                        >`
                }
              </div>`
        }
      </div>
    `;
  }

  #renderToggle() {
    const { variant } = this;
    const back = this.#home ?? (this.presentation === 'inline' ? 'scroll' : 'dial');
    const dial = back === 'dial' && this.room !== 'none';
    const [icon, label] =
      variant !== 'input'
        ? [keyboardIcon, strings.toggleInput]
        : dial
          ? [scheduleIcon, strings.toggleDial]
          : [swipeVerticalIcon, strings.toggleScroll];
    return html`<m3e-icon-button
      class="toggle"
      variant="standard"
      aria-label=${label}
      ?disabled=${this.isDisabled}
      @click=${this.#toggle}
      >${icon}</m3e-icon-button
    >`;
  }

  #renderField(unit: Unit) {
    const hour = unit === 'hour';
    const twelve = this.#twelve;
    const value = hour ? Math.floor(this.draft / 60) : this.draft % 60;
    const shownValue = hour && twelve ? value % 12 || 12 : value;
    const name = hour ? strings.hour : strings.minute;
    if (this.#shown === 'dial') {
      const text = this.#number(shownValue, 2);
      return html`<button
        class="field part"
        type="button"
        data-unit=${unit}
        aria-label="${name}, ${text}"
        aria-pressed=${this.active === unit}
        ?disabled=${this.isDisabled}
        @click=${this.#activate}
      >
        ${text}
      </button>`;
    }
    const field = html`<m3e-scroll-field
      data-unit=${unit}
      aria-label=${name}
      loop
      digits="2"
      .mode=${this.#shown === 'input' ? 'input' : 'scroll'}
      .min=${hour && twelve ? 1 : 0}
      .max=${hour ? (twelve ? 12 : 23) : 59}
      .step=${hour ? 1 : this.#step}
      .value=${live(String(shownValue))}
      ?error=${this.problem !== '' && !this.#badInput()}
      ?disabled=${this.isDisabled}
      @input=${this.#fieldInput}
      @change=${this.#fieldChange}
      @filled=${this.#filled}
      @tick=${() => this.emit('tick')}
      @focusout=${this.#fieldBlur}
    ></m3e-scroll-field>`;
    // New fields each time, without what was typed wrong before.
    return keyed(this.#openings, field);
  }

  #renderPeriods() {
    const pm = this.draft >= 720;
    // A time outside of the limits can be in the half that is off. Tab then goes to the other one.
    const stop = this.#hasPeriod(pm) ? pm : !pm;
    const names = [this.#periodName(false), this.#periodName(true)];
    return html`<div
      class="periods"
      role="radiogroup"
      aria-label=${names.join(' ')}
      @keydown=${this.#periodKey}
    >
      ${[false, true].map(
        (value) =>
          html`<button
            class="period target"
            type="button"
            role="radio"
            aria-checked=${value === pm}
            tabindex=${value === stop ? 0 : -1}
            ?disabled=${this.isDisabled || !this.#hasPeriod(value)}
            @click=${() => this.#setPeriod(value)}
          >
            <span class="part">${names[Number(value)]}</span>
          </button>`,
      )}
    </div>`;
  }

  #renderDial() {
    const units = ['hour', 'minute'] as const;
    return html`<div
      class="face ${this.#shown === 'dial' ? '' : 'leaving'}"
      @mousedown=${keepFocus}
      @pointerdown=${this.#dialDown}
      @pointermove=${this.#dialMove}
      @pointerup=${this.#dialUp}
      @pointercancel=${this.#dialUp}
      @click=${this.#dialClick}
      @keydown=${this.#dialKey}
    >
      ${units.map((unit) => this.#renderNumbers(unit, false))}
      <span class="track"></span>
      <span class="handle"></span>
      <span class="center"></span>
      <div class="lens" aria-hidden="true">
        ${units.map((unit) => this.#renderNumbers(unit, true))}
      </div>
    </div>`;
  }

  /** The numbers, and the copy of them that shows inside of the handle. */
  #renderNumbers(unit: Unit, copy: boolean) {
    const active = this.active === unit;
    const twelve = this.#twelve;
    const values = this.#numbers(unit);
    const current = unit === 'hour' ? Math.floor(this.draft / 60) : this.draft % 60;
    const stop = active ? (this.#focused ?? current) : null;
    // A minute without a number has a place for the focus as well.
    const extra = [current, stop].filter(
      (value): value is number => unit === 'minute' && value !== null && !values.includes(value),
    );
    const all = copy ? values : [...new Set([...values, ...extra])].toSorted((a, b) => a - b);
    const position = (value: number) =>
      `--_a: ${this.#angleOf(unit, value)}deg; --_r: ${this.#radiusOf(unit, value)}px`;
    const text = (value: number) => {
      if (!values.includes(value)) return '';
      if (unit === 'minute') return this.#number(value, 2);
      if (twelve) return this.#number(value % 12 || 12, 1);
      return this.#number(value, value ? 1 : 2);
    };
    const name = (value: number) => {
      if (unit === 'minute') return fill(strings.dialMinute, { n: this.#number(value, 1) });
      return twelve
        ? fill(strings.dialHour, { n: this.#number(value % 12 || 12, 1) })
        : fill(strings.dialHour24, { n: this.#number(value, 1) });
    };
    return html`<div class="numbers ${active ? '' : 'away'}" ?inert=${!active || copy}>
      ${repeat(
        all,
        (value) => (unit === 'hour' && twelve ? value % 12 : value),
        (value) =>
          copy
            ? html`<span
                class="number ${this.#possible(unit, value) ? '' : 'off'}"
                style=${position(value)}
                >${text(value)}</span
              >`
            : html`<button
                class="number part"
                type="button"
                style=${position(value)}
                data-value=${value}
                aria-label=${name(value)}
                aria-pressed=${value === current}
                aria-disabled=${this.#possible(unit, value) ? nothing : 'true'}
                tabindex=${value === stop ? 0 : -1}
                ?disabled=${this.isDisabled}
              >
                ${text(value)}
              </button>`,
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-time-picker': M3eTimePicker;
  }
}
