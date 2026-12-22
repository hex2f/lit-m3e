import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { drag, type DragMove } from '../core/drag.js';
import { define, flag, option } from '../core/element.js';
import { asciiDigits, numberFormat } from '../core/format.js';
import { FormControlElement, nativeMessage, type FormValue } from '../core/form-control.js';
import { nameByLabels } from '../core/labels.js';
import { prefersReducedMotion, resolveSpring } from '../core/motion.js';
import { isServed } from '../core/slots.js';
import { solveSpring, type Solution } from '../core/spring.js';
import { fill, languageOf, renderLanguageOf, strings } from '../core/strings.js';
import styles from './scroll-field.css';

export type ScrollFieldSize = 's' | 'm' | 'l';
export type ScrollFieldMode = 'scroll' | 'input';

/** A value that is not a number, such as a unit or a month. */
export interface ScrollFieldOption {
  value: string;
  /** What people read. Default: the value. */
  label?: string;
}

/** Values that are rendered on each side. Enough for a hard fling to find a place to stop at. */
const AROUND = 100;
/** The same until somebody comes near. Most fields on a page are never touched. */
const AT_REST = 12;
/** How many values an endless list has. Nobody scrolls to its end. */
const ENDLESS = 20_000;

/** Safari has had `scrollend` only for a short time. */
const hasScrollEnd = !isServer && 'onscrollend' in (globalThis as object);

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** A list position on its way, frame by frame, because scrolling cannot be animated otherwise. */
interface Glide {
  target: number;
  at: Solution;
  start: number;
  /** Time of the frame that is on screen. The next glide goes on from there. */
  now: number;
  frame: number;
}

/**
 * A wheel for picking a number or another short value. It stops at the value in the middle, which
 * is darker and larger.
 *
 * Give it an `aria-label` or a `<label>`, and always offer typing as well: Enter does it, and a
 * button that switches the `mode`.
 *
 * @slot - `<option>` elements, for values that are not numbers. They are not shown themselves.
 *
 * @fires input - The value changes, also while it scrolls.
 * @fires change - The value has settled.
 * @fires tick - Another value passes the middle because of the user. For a sound, or for
 * `navigator.vibrate()`.
 * @fires filled - The typed value is complete, for moving on to the next field.
 *
 * @csspart field - The visible container.
 *
 * @cssprop [--m3e-scroll-field-gap=-6px] - Space between the lines of the values.
 *
 * @see https://m3.material.io/components/scroll-fields/overview
 */
@define('m3e-scroll-field')
export class M3eScrollField extends FormControlElement {
  static override styles: CSSResultGroup = [styles];

  /** The value in the middle. */
  @property({ useDefault: true }) value = '';

  /** First number. */
  @property({ type: Number, useDefault: true }) min = 0;

  /** Last number. */
  @property({ type: Number, useDefault: true }) max = 99;

  /** Distance between the numbers. */
  @property({ type: Number, useDefault: true }) step = 1;

  /** Digits to show at least, with zeros in front. */
  @property({ type: Number, useDefault: true }) digits = 1;

  /** Values that are not numbers. The same can be written as `<option>` elements inside. */
  @property({ attribute: false }) options: readonly (string | ScrollFieldOption)[] | null = null;

  /** Width at least: small for 1 or 2 digits, medium for 3 and large for 4. */
  @property(option) size: ScrollFieldSize = 's';

  /** Start again after the last value. */
  @property(flag) loop = false;

  /** Scrolling or typing. With Enter people can type in the `scroll` mode too. */
  @property(option) mode: ScrollFieldMode = 'scroll';

  /** Mark the value as wrong. Say what is wrong below the field. */
  @property(flag) error = false;

  /** Someone types into a field in the `scroll` mode. */
  @state() private editing = false;
  /** What was typed, as long as it is not a value. */
  @state() private typed: string | null = null;
  @state() private wrong = false;

  @query('.scroller') private readonly scroller!: HTMLElement | null;
  @query('input') private readonly input!: HTMLInputElement | null;

  #items: { value: string; label: string }[] = [];
  #itemsKey: unknown[] = [];
  #children: ScrollFieldOption[] | null = null;
  /** Position in the list. In an endless list the same value has many. */
  #index = 0;
  #center = 0;
  #around = AT_REST;
  #glide: Glide | null = null;
  /** The value was set for good. What passes on the way there does not count. */
  #decided = false;
  #committed = '';
  /** The value that the user has just picked. Another one comes from a script. */
  #picked: string | null = null;
  /** The value of this update comes from a script. */
  #scripted = true;
  #focusInput = false;
  #timer = 0;
  #dragged = false;
  #stopDrag: (() => void) | null = null;
  #resize: ResizeObserver | null = null;
  #visible = false;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('pointerdown', () => {
      if (!this.isDisabled && !this.typing) this.focus({ preventScroll: true });
    });
  }

  /** Whether the text input is on show. */
  get typing() {
    return this.mode === 'input' || this.editing;
  }

  // Form ------------------------------------------------------------------------------------------

  protected override formValue(): FormValue {
    return this.#text || null;
  }

  override formResetCallback() {
    this.value = this.getAttribute('value') ?? '';
    this.typed = null;
    this.wrong = false;
  }

  override formStateRestoreCallback(saved: FormValue) {
    this.value = String(saved ?? '');
  }

  protected override validate() {
    if (this.wrong) return { flags: { badInput: true }, message: this.#hint() };
    if (this.required && !this.#text) {
      return { flags: { valueMissing: true }, message: nativeMessage('valueMissing') };
    }
    return null;
  }

  protected override validityAnchor() {
    return this.renderRoot?.querySelector<HTMLElement>('.field') ?? undefined;
  }

  #hint() {
    if (this.#isList) return strings.unknownValue;
    // Without the zeros in front.
    const format = numberFormat(languageOf(this));
    const [min = '', max = ''] = [this.#items[0], this.#items.at(-1)].map((item) =>
      format.format(Number(item?.value)),
    );
    return fill(strings.numberRange, { min, max });
  }

  // Values ----------------------------------------------------------------------------------------

  /** The value, also if a script set a number or nothing. */
  get #text() {
    return String(this.value ?? '');
  }

  get #isList() {
    return (this.options ?? this.#children) !== null;
  }

  #updateItems() {
    const language = renderLanguageOf(this);
    const list = this.options ?? this.#children;
    const key = [list, this.min, this.max, this.step, this.digits, language];
    if (key.every((part, i) => part === this.#itemsKey[i])) return;
    this.#itemsKey = key;
    if (list) {
      this.#items = list.map((item) => {
        const { value, label = value } = typeof item === 'string' ? { value: item } : item;
        return { value, label };
      });
      // Options often arrive later than the element.
      if (!list.length) this.#items = [{ value: '', label: '' }];
      return;
    }
    const [min, step] = [this.#first, this.#distance];
    const decimals = Math.max(...[step, min].map((n) => `${n}`.split('.')[1]?.length ?? 0));
    const format = numberFormat(language, {
      minimumIntegerDigits: Math.max(1, this.digits || 1),
      maximumFractionDigits: decimals,
    });
    const count = Math.floor((this.max - min) / step + 1e-9) + 1;
    this.#items = Array.from({ length: Math.max(1, count || 1) }, (_, i) => {
      const number = Number((min + i * step).toFixed(decimals));
      return { value: String(number), label: format.format(number) };
    });
  }

  get #first() {
    return this.min || 0;
  }

  /** Between two numbers. */
  get #distance() {
    return this.step > 0 ? this.step : 1;
  }

  /** Which item has the value. For numbers the nearest one. */
  #find(value: string): number {
    const index = this.#items.findIndex((item) => item.value === value);
    if (index >= 0 || this.#isList || value.trim() === '' || Number.isNaN(Number(value))) {
      return Math.max(0, index);
    }
    const near = Math.round((Number(value) - this.#first) / this.#distance);
    return Math.max(0, Math.min(this.#items.length - 1, near));
  }

  get #count() {
    const { length } = this.#items;
    return this.loop ? length * Math.ceil(ENDLESS / length) : length;
  }

  #item(index: number) {
    return this.#items[mod(index, this.#items.length)]!;
  }

  /** Move to another position because of the user. */
  #pass(index: number) {
    if (index === this.#index) return;
    this.#index = index;
    this.#picked = this.value = this.#item(index).value;
    this.emit('tick');
    this.emit('input');
  }

  #commit() {
    if (this.value === this.#committed) return;
    this.#committed = this.value;
    this.emit('change');
  }

  /** Go some values up or down, by key, click or mouse wheel. */
  #step(by: number) {
    const count = this.#count;
    const index = Math.max(0, Math.min(count - 1, this.#index + by));
    if (index === this.#index) return;
    this.typed = null;
    this.wrong = false;
    this.#decided = true;
    this.#pass(index);
    this.#glideTo(index);
    this.#commit();
  }

  // Scrolling -------------------------------------------------------------------------------------

  get #pitch() {
    const item = this.renderRoot.querySelector('.item');
    // Not the rounded `offsetHeight`: ten thousand values later the difference would be a long way.
    return (item && parseFloat(getComputedStyle(item).height)) || 1;
  }

  readonly #scrolled = () => {
    const { scroller } = this;
    if (!scroller || !this.#visible || this.typing) return;
    if (!this.#decided && !this.isDisabled) {
      const index = Math.round(scroller.scrollTop / this.#pitch);
      this.#pass(Math.max(0, Math.min(this.#count - 1, index)));
    }
    if (this.#glide || hasScrollEnd) return;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(this.#settled, 120);
  };

  /** A pointer is over the field, or a finger has just touched it. It can fling from now on. */
  readonly #approached = () => {
    if (this.#around === AROUND) return;
    this.#around = AROUND;
    this.requestUpdate();
  };

  readonly #settled = () => {
    if (this.#glide || this.#dragged || this.typing || !this.#visible) return;
    this.#decided = false;
    this.#commit();
  };

  /** Spring to a position, with the current speed. Snapping would hold it back, so it is off. */
  #glideTo(target: number, velocity?: number) {
    const scroller = this.scroller!;
    const to = target * this.#pitch;
    const from = scroller.scrollTop;
    velocity ??= this.#speed();
    if (Math.abs(from - to) < 0.5 || prefersReducedMotion() || !this.#visible) {
      this.#stopGlide();
      scroller.scrollTop = to;
      this.#decided = false;
      return;
    }
    // Over a longer way the lively spring would run past more than one value.
    const near = Math.abs(from - to) < this.#pitch * 2;
    const spring = resolveSpring(this, near ? 'fast-spatial' : 'default-spatial');
    const at = solveSpring(spring, from - to, velocity);
    // Not off and on again after a glide before: that would snap to its target for a moment.
    if (this.#glide) cancelAnimationFrame(this.#glide.frame);
    scroller.classList.add('free');
    const start = this.#glide?.now ?? performance.now();
    const glide: Glide = { target: to, at, start, now: start, frame: 0 };
    this.#glide = glide;
    const step = (now: number) => {
      // A frame can have begun before the glide.
      glide.now = Math.max(start, now);
      const [distance, speed] = at((glide.now - start) / 1000);
      if (Math.abs(distance) < 0.3 && Math.abs(speed) < 10) {
        this.#stopGlide();
        scroller.scrollTop = to;
        this.#settled();
        return;
      }
      scroller.scrollTop = to + distance;
      glide.frame = requestAnimationFrame(step);
    };
    glide.frame = requestAnimationFrame(step);
  }

  #speed() {
    const glide = this.#glide;
    return glide ? glide.at((glide.now - glide.start) / 1000)[1] : 0;
  }

  #stopGlide() {
    if (!this.#glide) return;
    cancelAnimationFrame(this.#glide.frame);
    this.#glide = null;
    this.scroller?.classList.remove('free');
  }

  /** A finger scrolls natively. A mouse drags, with the same momentum. */
  #dragging() {
    let base = 0;
    return drag(this.scroller!, {
      axis: 'y',
      accept: (event) => event.pointerType === 'mouse' && !this.isDisabled && !this.typing,
      onStart: () => {
        this.#stopGlide();
        this.#dragged = true;
        this.#decided = false;
        base = this.scroller!.scrollTop;
        this.scroller!.classList.add('free', 'dragged');
      },
      onMove: ({ dy }: DragMove) => (this.scroller!.scrollTop = base - dy),
      onEnd: ({ vy }: DragMove) => {
        this.#dragged = false;
        const { scroller } = this;
        if (!scroller) return;
        scroller.classList.remove('dragged');
        const rest = scroller.scrollTop - vy * 0.2;
        const index = Math.max(0, Math.min(this.#count - 1, Math.round(rest / this.#pitch)));
        this.#glideTo(index, -vy);
        if (this.#glide) return;
        scroller.classList.remove('free');
        this.#settled();
      },
    });
  }

  readonly #wheel = (event: WheelEvent) => {
    if (this.isDisabled || event.ctrlKey || this.typing) return;
    // One notch of a wheel is one value. A touchpad reports small distances and scrolls natively.
    const { wheelDeltaY } = event as WheelEvent & { wheelDeltaY?: number };
    const notch = event.deltaMode !== 0 || (wheelDeltaY && wheelDeltaY % 120 === 0);
    if (!notch || !event.deltaY) return;
    const by = Math.sign(event.deltaY);
    const next = this.#index + by;
    // At the end of the list the page scrolls on.
    if (next < 0 || next >= this.#count) return;
    event.preventDefault();
    this.#step(by);
  };

  readonly #click = (event: MouseEvent) => {
    if (this.isDisabled || this.typing) return;
    const { top, height } = this.getBoundingClientRect();
    const y = event.clientY - top - height / 2;
    // The active value is larger, and pushes the others a little away.
    const by = Math.ceil(Math.abs(y) / this.#pitch - 0.6);
    if (by > 0) this.#step(Math.sign(y) * by);
  };

  // Keyboard and typing ---------------------------------------------------------------------------

  override focus(options?: FocusOptions) {
    // Right after a change of the mode, what takes the focus comes with the update.
    if (this.typing !== Boolean(this.input)) this.updateComplete.then(() => this.focus(options));
    else if (this.input) this.input.focus(options);
    else super.focus(options);
  }

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || this.isDisabled) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    const steps: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
    const { length } = this.#items;
    if (steps[key]) {
      event.preventDefault();
      this.#step(steps[key]);
    } else if (this.typing) {
      if (key === 'Enter') {
        const wasEditing = this.editing;
        this.#finishTyping();
        if (wasEditing && !this.wrong) {
          event.preventDefault();
          this.#leaveInput();
        }
      } else if (key === 'Escape' && this.editing) {
        // Only the typing ends, not the dialog around it.
        event.preventDefault();
        event.stopPropagation();
        this.typed = null;
        this.wrong = false;
        this.#leaveInput();
      }
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      const at = mod(this.#index, length);
      this.#step(key === 'Home' ? -at : length - 1 - at);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      this.#startTyping(null);
    } else if (key.length === 1 && (this.#isList || /[\d.,\p{Nd}]/u.test(key))) {
      event.preventDefault();
      this.#startTyping(key);
    }
  };

  /** Show the input, with the character that was typed to get there. */
  #startTyping(first: string | null) {
    this.#stopGlide();
    this.editing = true;
    this.#focusInput = true;
    if (first !== null) this.#type(first, true);
  }

  #leaveInput() {
    this.editing = false;
    this.updateComplete.then(() => super.focus({ preventScroll: true }));
  }

  readonly #inputEvent = (event: InputEvent) => {
    event.stopPropagation();
    this.#type(this.input!.value, !event.inputType?.startsWith('delete'));
  };

  #type(text: string, adding: boolean) {
    const wanted = this.#plain(text);
    const matches = this.#items.filter(({ label, value }) =>
      [label, value].some((name) => this.#plain(name).startsWith(wanted)),
    );
    const exact = this.#items.find(({ label, value }) =>
      [label, value].some((name) => this.#plain(name) === wanted),
    );
    let found = exact ?? null;
    this.typed = text;
    if (this.#isList && adding && wanted && matches[0]) {
      // Complete the text, and select what was added, so that typing goes on.
      found = matches[0];
      this.typed = found.label;
      const { length } = text;
      this.updateComplete.then(() => this.input?.setSelectionRange(length, found!.label.length));
    }
    if (found) {
      this.wrong = false;
      this.#pass(this.#near(this.#items.indexOf(found)));
      // "7" can be all, or the start of something longer.
      const longer = matches.some((item) => this.#plain(item.label).length > wanted.length);
      const full = this.#isList ? matches.length === 1 : !longer || text.length >= this.#longest();
      if (adding && full && text !== '') this.emit('filled', { bubbles: false });
    } else {
      // Wrong for sure only if nothing starts like this.
      this.wrong = wanted !== '' && !matches.length;
      if (this.wrong && this.#isList && text.length > 1) this.typed = text;
    }
  }

  #longest() {
    return Math.max(...this.#items.map(({ label }) => label.length));
  }

  /** For comparing: 07 is 7, and 0,5 is 0.5. */
  #plain(text: string): string {
    const lower = text.trim().toLocaleLowerCase();
    if (this.#isList) return lower;
    return asciiDigits(lower)
      .replace(/[,٫]/, '.')
      .replace(/^0+(?=\d)/, '');
  }

  #finishTyping() {
    if (this.typed !== null) {
      const wanted = this.#plain(this.typed);
      const known = this.#items.some(({ label, value }) =>
        [label, value].some((name) => this.#plain(name) === wanted),
      );
      if (known || wanted === '') {
        this.typed = null;
        this.wrong = false;
      } else this.wrong = true;
    }
    this.#commit();
  }

  readonly #select = () => {
    // Not if the first character is there already.
    if (!this.#focusInput || this.typed === null) this.input?.select();
  };

  /** Text inputs always count as focused by keyboard. Show the ring only after a Tab. */
  readonly #keyup = (event: KeyboardEvent) => this.setState('ring', event.key === 'Tab');

  readonly #blur = () => {
    this.setState('ring', false);
    this.#finishTyping();
    if (this.editing && !this.wrong) this.editing = false;
  };

  /** The nearest position with this item. */
  #near(item: number) {
    if (!this.loop) return item;
    const { length } = this.#items;
    let by = mod(item - this.#index, length);
    if (by > length / 2) by -= length;
    return this.#index + by;
  }

  // Updates ---------------------------------------------------------------------------------------

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.#scripted = this.value !== this.#picked;
    this.#picked = null;
    if (changed.has('mode') && this.mode === 'scroll') {
      this.typed = null;
      this.wrong = false;
    }
    const before = this.#items;
    this.#updateItems();
    if (this.#items !== before || changed.has('loop')) {
      const { length } = this.#items;
      const middle = this.loop ? Math.floor(this.#count / length / 2) * length : 0;
      this.#index = this.#center = middle + this.#find(this.#text);
      this.#decided = true;
      if (this.#scripted) this.#committed = this.value;
    } else if (changed.has('value') && this.#scripted) {
      this.#index = this.#near(this.#find(this.#text));
      this.#committed = this.value;
      this.#decided = true;
      this.typed = null;
      this.wrong = false;
    }
    if (this.#index !== this.#center) this.#around = AROUND;
    // Render other values before the list runs out of them.
    if (Math.abs(this.#index - this.#center) > AROUND / 2) this.#center = this.#index;

    const { typing } = this;
    const item = this.#item(this.#index);
    const number = !this.#isList;
    this.setAria({
      role: typing ? null : 'spinbutton',
      ariaValueNow: typing
        ? null
        : number
          ? Number(item.value)
          : mod(this.#index, this.#items.length) + 1,
      ariaValueMin: typing ? null : number ? Number(this.#items[0]!.value) : 1,
      ariaValueMax: typing ? null : number ? Number(this.#items.at(-1)!.value) : this.#items.length,
      ariaValueText: typing ? null : item.label,
      ariaDisabled: this.isDisabled && !typing ? 'true' : null,
      ariaInvalid: !typing && (this.error || this.wrong) ? 'true' : null,
      ariaRequired: !typing && this.required ? 'true' : null,
    });
    if (isServer) return;
    if (typing || this.isDisabled) this.removeAttribute('tabindex');
    else if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
    this.setState('typing', typing);
    this.setState('error', this.error || this.wrong);
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    nameByLabels(this, this.labels);
    if (this.#focusInput) {
      this.input?.focus({ preventScroll: true });
      this.#focusInput = false;
    }
    const { scroller } = this;
    if (!scroller || !this.#visible) return;
    const to = this.#index * this.#pitch;
    if (this.#glide ? this.#glide.target === to : Math.abs(scroller.scrollTop - to) < 0.5) return;
    if (this.typing) {
      // Out of sight: be there when the values come back.
      this.#stopGlide();
      scroller.scrollTop = to;
    } else if (this.#scripted && this.#decided) {
      if (changed.has('value')) this.#glideTo(this.#index);
      else {
        this.#stopGlide();
        scroller.scrollTop = to;
      }
    }
  }

  protected override firstUpdated(changed: PropertyValues<this>) {
    super.firstUpdated(changed);
    // A field that appears with the focus has its outline at once.
    this.setState('new', true);
    requestAnimationFrame(() => requestAnimationFrame(() => this.setState('new', false)));
    this.scroller!.addEventListener('wheel', this.#wheel, { passive: false });
    this.#watch();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.#watch();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stopGlide();
    clearTimeout(this.#timer);
    this.#stopDrag?.();
    this.#resize?.disconnect();
    this.#stopDrag = this.#resize = null;
    this.#visible = false;
    this.#dragged = false;
    this.scroller?.classList.remove('free', 'dragged');
  }

  #watch() {
    this.#stopDrag ??= this.#dragging();
    if (this.#resize) return;
    this.#resize = new ResizeObserver(() => {
      const scroller = this.scroller!;
      const visible = scroller.clientHeight > 0;
      // Hidden elements forget how far they were scrolled.
      if (visible && !this.#visible) scroller.scrollTop = this.#index * this.#pitch;
      this.#visible = visible;
    });
    this.#resize.observe(this.scroller!);
  }

  readonly #slotchange = (event: Event) => {
    const options = (event.target as HTMLSlotElement)
      .assignedElements()
      .filter((element) => element instanceof HTMLOptionElement);
    this.#children = options.length
      ? options.map(({ value, label }) => ({ value, label: label || value }))
      : null;
    this.requestUpdate();
  };

  // Rendering -------------------------------------------------------------------------------------

  #label() {
    const own = this.getAttribute('aria-label');
    if (own || isServed(this)) return own ?? '';
    return [...(this.labels as NodeListOf<HTMLLabelElement>)]
      .map((label) => label.textContent.trim())
      .join(' ');
  }

  protected override render() {
    const count = this.#count;
    const from = Math.max(0, this.#center - this.#around);
    const to = Math.min(count - 1, this.#center + this.#around);
    const positions = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const active = this.#item(this.#index);
    const widest = this.#items.reduce(
      (best, { label }) => (label.length > best.length ? label : best),
      '',
    );
    const decimal = !Number.isInteger(this.step) || !Number.isInteger(this.min);
    return html`
      <span class="sizer" aria-hidden="true">${widest}</span>
      <div class="field" part="field">
        <div
          class="scroller"
          tabindex="-1"
          aria-hidden="true"
          @scroll=${this.#scrolled}
          @scrollend=${this.#settled}
          @pointerover=${this.#approached}
          @click=${this.#click}
        >
          <div class="track" style="--_count: ${count}">
            ${repeat(
              positions,
              (index) => index,
              (index) =>
                html`<div
                  class="item ${index === this.#index ? 'active' : ''}"
                  style="--_i: ${index}"
                >
                  <span class="label">${this.#item(index).label}</span>
                </div>`,
            )}
          </div>
        </div>
        ${
          this.typing
            ? html`<input
                type="text"
                inputmode=${this.#isList ? 'text' : decimal ? 'decimal' : 'numeric'}
                autocomplete="off"
                enterkeyhint="done"
                spellcheck="false"
                aria-label=${this.#label()}
                aria-invalid=${this.error || this.wrong ? 'true' : nothing}
                ?required=${this.required}
                ?disabled=${this.isDisabled}
                .value=${live(this.typed ?? active.label)}
                @input=${this.#inputEvent}
                @change=${(event: Event) => event.stopPropagation()}
                @focus=${this.#select}
                @keyup=${this.#keyup}
                @blur=${this.#blur}
              />`
            : nothing
        }
      </div>
      <slot hidden @slotchange=${this.#slotchange}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-scroll-field': M3eScrollField;
  }
}
