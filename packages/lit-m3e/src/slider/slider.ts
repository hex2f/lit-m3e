import { html, isServer, nothing, svg, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { define, flag, option } from '../core/element.js';
import { FormControlElement, type FormValue } from '../core/form-control.js';
import { numberFormat } from '../core/format.js';
import { nameByLabels } from '../core/labels.js';
import {
  currentMotion,
  isMoving,
  prefersReducedMotion,
  startMotion,
  stopMotion,
  takeMotion,
  transition,
} from '../core/motion.js';
import { languageOf, strings } from '../core/strings.js';
import styles from './slider.css';

export type SliderVariant = 'standard' | 'centered' | 'range';
export type SliderSize = 'xs' | 's' | 'm' | 'l' | 'xl';

type Side = 'start' | 'end';

// Registered, so that the browser can animate them. Tracks, handles and icon follow with CSS.
if (!isServer) {
  for (const [name, syntax, initialValue] of [
    // Places on the track in percent, and how far the handles still are from there.
    ['--m3e-slider-start', '<number>', '0'],
    ['--m3e-slider-start-offset', '<number>', '0'],
    ['--m3e-slider-end', '<number>', '0'],
    ['--m3e-slider-end-offset', '<number>', '0'],
    // Half the width of the handles.
    ['--m3e-slider-start-half', '<length>', '2px'],
    ['--m3e-slider-end-half', '<length>', '2px'],
    // Where the inset icon is: 0 in the active track, 1 in the inactive one.
    ['--m3e-slider-swap', '<number>', '0'],
  ] as const) {
    try {
      CSS.registerProperty({ name, syntax, inherits: true, initialValue });
    } catch {
      // By another copy of the library.
    }
  }
}

const VALUES = new Set<PropertyKey>(['value', 'valueStart', 'valueEnd']);

/** The centre of a handle stays this far from the ends of the track. */
const EDGE = 6;

/** Inset icon with its padding on both sides. */
const ICON = { xs: 0, s: 0, m: 36, l: 36, xl: 48 };

/** A press this close to the middle of a handle takes hold of it, instead of moving it there. */
const REACH = { mouse: 8, touch: 24 };

/** A finger may be about to scroll. Wait this long before showing a press. */
const TOUCH_DELAY = 64;

/** Even a short press shows the value this long. */
const SHORTEST = 200;

const decimals = (n: number) => {
  const text = String(n);
  return text.includes('e') ? 10 : (text.split('.')[1]?.length ?? 0);
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

interface Gesture {
  pointer: number;
  side: Side;
  /** Where the press was, in percent of the track. */
  at: number;
  /** From the pointer to the handle, in percent of the track. */
  grab: number;
  /** The press was on the handle, which then follows the pointer from the first move on. */
  taken: boolean;
  x: number;
  y: number;
  /** A finger that has not decided yet between moving the handle and scrolling the page. */
  waiting: boolean;
  /** Value to go back to. */
  before: number;
}

/**
 * Selects a value, or a range, from a scale. The change takes effect at once.
 *
 * The slider fills the width around it. A vertical one is 200px high, unless you set its
 * `block-size`.
 *
 * ```html
 * <label for="volume">Volume</label>
 * <m3e-slider id="volume" name="volume" value="40"></m3e-slider>
 *
 * <m3e-slider variant="range" min="0" max="500" value-start="50" value-end="200"
 *   name-start="from" name-end="to" aria-label="Price"></m3e-slider>
 * ```
 *
 * Keys: arrows change the value by a step, and with Space or Shift by a tenth of the scale, as do
 * Page Up and Page Down. Home and End go to the ends.
 *
 * @slot icon - Icon inside of the track, for the standard variant from size `m` on. It moves to
 * the other side of the handle when the active track gets too short.
 *
 * @fires input - The user has changed the value, also while dragging.
 * @fires change - The user has let go of the handle, or pressed a key. Cancel it to go back to the
 * value before.
 *
 * @csspart handle - A handle.
 * @csspart value-indicator - The value above a handle.
 *
 * @see https://m3.material.io/components/sliders/overview
 */
@define('m3e-slider')
export class M3eSlider extends FormControlElement {
  static override styles: CSSResultGroup = styles;

  /**
   * - `standard`: from the start of the track to the handle.
   * - `centered`: from the middle of the track, for scales with a zero in the middle.
   * - `range`: between two handles, with `value-start` and `value-end`. Not for vertical sliders.
   */
  @property(option) variant: SliderVariant = 'standard';

  /** Height of the track: 16, 24, 40, 56 or 96px. */
  @property(option) size: SliderSize = 'xs';

  /** From bottom to top. */
  @property(flag) vertical = false;

  /** Smallest value. */
  @property({ type: Number }) min = 0;

  /** Largest value. */
  @property({ type: Number }) max = 100;

  /** Distance between two values, counted from `min`. `any` or 0 allows all values. */
  @property({ type: Number }) step = 1;

  /** The value. Default: the smallest one, or the middle with `variant="centered"`. */
  @property({ type: Number }) value = NaN;

  /** Lower end of a range. Default: `min`. */
  @property({ type: Number, attribute: 'value-start' }) valueStart = NaN;

  /** Upper end of a range. Default: `max`. */
  @property({ type: Number, attribute: 'value-end' }) valueEnd = NaN;

  /** Show a dot for every step. Only for a few steps, and not with `step="any"`. */
  @property(flag) stops = false;

  /**
   * Show the value above the handle while it moves or has the focus. It takes 48px, beside a
   * vertical slider and above others. Leave that room in containers that cut off what is outside.
   */
  @property({ ...flag, attribute: 'value-indicator' }) valueIndicator = false;

  /**
   * Leave out the dot at the end of the track. Only if something else marks the end, such as an
   * icon, or if the track has enough contrast.
   */
  @property({ ...flag, attribute: 'no-end-stop' }) noEndStop = false;

  /** Name of the lower end of a range in the form. Default: `name`. */
  @property({ attribute: 'name-start' }) nameStart = '';

  /** Name of the upper end of a range in the form. Default: `name`. */
  @property({ attribute: 'name-end' }) nameEnd = '';

  /** What the lower handle is called for screen readers. Default: "Start". */
  @property({ attribute: 'label-start' }) labelStart = '';

  /** What the upper handle is called for screen readers. Default: "End". */
  @property({ attribute: 'label-end' }) labelEnd = '';

  /**
   * How to write a value, in the value indicator and for screen readers. Default: the number, as it
   * is written in the language of the element.
   */
  @property({ attribute: false }) format: ((value: number) => string) | null = null;

  @query('.slider') private readonly slider!: HTMLElement | null;
  @query('.body') private readonly body!: HTMLElement | null;

  /** Places of the handles in percent, without their motion. */
  readonly #at = { start: 0, end: 0 };
  /** Place of a handle that is held, which can be between two values. */
  readonly #held: { [S in Side]?: number } = {};
  readonly #shown = { start: false, end: false };

  #gesture: Gesture | null = null;
  /** The handle that shows a press. It can go on for a moment after the pointer has left. */
  #pressed: Side | null = null;
  #pressedAt = 0;
  #letGo = false;
  /** The handle that was pressed last. */
  #last: Side = 'end';
  /** The handle that was moved by key. */
  #keyed: Side | null = null;
  #space = false;

  #frame = 0;
  #delay = 0;
  #length = 0;
  #sizes: ResizeObserver | null = null;
  #initial: [number, number, number] = [0, 0, 0];

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('pointerdown', this.#down);
    this.addEventListener('mousedown', this.#mousedown);
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
    this.addEventListener('focusin', () => this.#show());
    this.addEventListener('focusout', this.#focusout);
    this.addEventListener('focus', () => nameByLabels(this, this.internals.labels));
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.slider) this.#sizes?.observe(this.slider);
    // An update that is on its way does it too, and may bring another handle first.
    if (this.hasUpdated && !this.isUpdatePending) this.#sync();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
    this.#finish(false);
    this.#pressed = this.#keyed = null;
    this.#letGo = this.#space = false;
    if (this.body) stopMotion(this.body);
    this.#settle();
    this.#show();
  }

  get #isRange() {
    return this.variant === 'range';
  }

  get #sides(): Side[] {
    return this.#isRange ? ['start', 'end'] : ['end'];
  }

  // Values ----------------------------------------------------------------------------------------

  /** Number of steps between the ends, or 0 if all values are allowed. */
  get #steps() {
    return this.step > 0 ? Math.floor((this.max - this.min) / this.step + 1e-9) : 0;
  }

  /** A value as given by the page: a number, text from a field, or nothing. */
  #given(value: unknown, fallback: number) {
    const number = value === null || value === '' ? NaN : Number(value);
    return this.#snap(Number.isNaN(number) ? fallback : number);
  }

  /** Decimal places that matter. Without steps that is a hundredth of the scale. */
  get #decimals() {
    const { min, max, step } = this;
    if (step > 0) return Math.max(decimals(step), decimals(min));
    return max > min ? clamp(2 - Math.floor(Math.log10(max - min)), 0, 20) : 0;
  }

  /** The closest possible value. */
  #snap(value: number) {
    const { min, max, step } = this;
    if (!(max > min)) return min;
    if (!(step > 0)) return clamp(value, min, max);
    const steps = clamp(Math.round((value - min) / step), 0, this.#steps);
    return Number((min + steps * step).toFixed(this.#decimals));
  }

  /** The value for a place that a person has chosen. Without steps, finer than anyone can point. */
  #choose(value: number) {
    const chosen = this.#snap(value);
    return this.step > 0 ? chosen : this.#snap(Number(chosen.toFixed(this.#decimals + 2)));
  }

  #read(side: Side) {
    const { min, max, variant } = this;
    if (!this.#isRange) {
      const none = variant === 'centered' ? (min + max) / 2 : min;
      return this.#given(this.value, none);
    }
    const start = this.#given(this.valueStart, min);
    return side === 'start' ? start : Math.max(start, this.#given(this.valueEnd, max));
  }

  #write(side: Side, value: number) {
    if (!this.#isRange) this.value = value;
    else if (side === 'start') this.valueStart = Math.min(value, this.#read('end'));
    else this.valueEnd = Math.max(value, this.#read('start'));
  }

  #percent(value: number) {
    const { min, max } = this;
    return max > min ? ((value - min) / (max - min)) * 100 : 0;
  }

  /** Bring the values into the scale, as native sliders do. */
  #clean() {
    if (this.#isRange) {
      const [start, end] = [this.#read('start'), this.#read('end')];
      this.valueStart = start;
      this.valueEnd = end;
    } else this.value = this.#read('end');
  }

  protected formValue(): FormValue {
    if (!this.#isRange) return String(this.#read('end'));
    const names = [this.nameStart || this.name, this.nameEnd || this.name] as const;
    const data = new FormData();
    if (names[0]) data.append(names[0], String(this.#read('start')));
    if (names[1]) data.append(names[1], String(this.#read('end')));
    return data;
  }

  protected override formState(): FormValue {
    return this.#sides.map((side) => this.#read(side)).join();
  }

  formResetCallback() {
    [this.value, this.valueStart, this.valueEnd] = this.#initial;
  }

  formStateRestoreCallback(state: FormValue) {
    if (typeof state !== 'string') return;
    const [first = NaN, second = NaN] = state.split(',').map(Number);
    if (this.#isRange) [this.valueStart, this.valueEnd] = [first, second];
    else this.value = first;
  }

  // Updates ---------------------------------------------------------------------------------------

  protected override shouldUpdate(changed: PropertyValues) {
    // The value changes with every move of the pointer. That needs no rendering.
    if (!this.hasUpdated || [...changed.keys()].some((key) => !VALUES.has(key))) return true;
    this.#clean();
    this.#sync();
    return false;
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.#clean();
    if (!this.hasUpdated) {
      this.#initial = [this.value, this.valueStart, this.valueEnd];
      for (const side of this.#sides) this.#at[side] = this.#percent(this.#read(side));
    }
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.#sizes = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      this.#length = this.vertical ? height : width;
      this.#draw();
      // From here on, changes are changes, and not the first look.
      requestAnimationFrame(() => this.body?.classList.add('ready'));
    });
    this.#sizes.observe(this.slider!);
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    const { isDisabled } = this;
    if (changed.has('vertical') && this.#length)
      this.#length = this.slider![this.vertical ? 'clientHeight' : 'clientWidth'];
    if (isDisabled && this.#gesture) this.#finish(false);
    if (isDisabled) this.#pressed = this.#keyed = null;
    if (['disabled', 'fieldsetDisabled', 'variant'].some((name) => changed.has(name)))
      this.#updateFocusable();
    this.#sync();
    this.#show();
    nameByLabels(this, this.internals.labels);
  }

  /** The tab index in place before the slider was disabled or got two handles. */
  #tabIndex: string | null = null;

  #updateFocusable() {
    if (!this.isDisabled && !this.#isRange) {
      if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', this.#tabIndex ?? '0');
      this.#tabIndex = null;
    } else if (this.hasAttribute('tabindex')) {
      this.#tabIndex = this.getAttribute('tabindex');
      this.removeAttribute('tabindex');
    }
  }

  #handle(side: Side) {
    return this.renderRoot.querySelector<HTMLElement>(`.handle[data-side='${side}']`);
  }

  /** Bring handles and semantics in line with the values. */
  #sync() {
    for (const side of this.#sides) {
      const held = this.#held[side];
      this.#place(side, held ?? this.#percent(this.#read(side)), held === undefined);
    }
    this.#describe();
    this.#draw();
  }

  #describe() {
    const { min, max } = this;
    const range = this.#isRange;
    const value = this.#read('end');
    this.setAria({
      role: range ? 'group' : 'slider',
      ariaValueMin: range ? null : min,
      ariaValueMax: range ? null : max,
      ariaValueNow: range ? null : value,
      ariaValueText: range ? null : (this.format?.(value) ?? null),
      ariaOrientation: range ? null : this.vertical ? 'vertical' : 'horizontal',
      ariaDisabled: this.isDisabled || null,
    });
    if (!range) return;
    const start = this.#read('start');
    for (const [side, now, from, to] of [
      ['start', start, min, value],
      ['end', value, start, max],
    ] as const) {
      const handle = this.#handle(side)!;
      handle.setAttribute('aria-valuemin', String(from));
      handle.setAttribute('aria-valuemax', String(to));
      handle.setAttribute('aria-valuenow', String(now));
      if (this.format) handle.setAttribute('aria-valuetext', this.format(now));
      else handle.removeAttribute('aria-valuetext');
    }
  }

  // Motion ----------------------------------------------------------------------------------------
  // For CSS a handle is at once where it belongs. A second number says how far away it still looks,
  // and a spring brings that to zero. So the pointer can go on while the handle catches up with it.

  /** Where a handle is on screen. */
  #now(side: Side) {
    const offset = this.body && currentMotion(this.body, `--m3e-slider-${side}-offset`);
    return clamp(this.#at[side] + (offset?.values[0] ?? 0), 0, 100);
  }

  #place(side: Side, to: number, glide: boolean) {
    const { body } = this;
    const from = this.#at[side];
    if (!body || Math.abs(from - to) < 1e-6) return;
    this.#at[side] = to;
    const offset = `--m3e-slider-${side}-offset`;
    const now = glide ? takeMotion(body, offset) : undefined;
    body.style.setProperty(`--m3e-slider-${side}`, String(to));
    if (glide && this.isConnected) {
      const distance = from - to + (now?.values[0] ?? 0);
      startMotion(body, [
        { property: offset, from: [distance], velocities: now?.velocities, to: '0' },
      ]);
    }
    this.#follow();
  }

  /** Stop a handle where it is on screen. */
  #catch(side: Side) {
    const now = this.#now(side);
    if (!takeMotion(this.body!, `--m3e-slider-${side}-offset`)) return;
    this.#at[side] = now;
    this.body!.style.setProperty(`--m3e-slider-${side}`, String(now));
  }

  /** Keep value and icon up to date while a handle moves on its own. */
  #follow() {
    this.#settle();
    if (this.isConnected && !this.#frame) this.#frame = requestAnimationFrame(this.#tick);
  }

  readonly #tick = () => {
    this.#frame = 0;
    if (!this.isConnected) return;
    this.#draw();
    this.#settle();
    if (this.#letGo) this.#release();
    if (this.#gliding || this.#letGo) this.#follow();
  };

  get #gliding() {
    const { body } = this;
    return !!body && this.#sides.some((side) => isMoving(body, `--m3e-slider-${side}-offset`));
  }

  #settle() {
    const free = !this.stops && Object.keys(this.#held).length > 0;
    this.body?.classList.toggle('moving', free || this.#gliding);
  }

  /** A value for people. */
  #text(value: number) {
    const digits = { maximumFractionDigits: this.#decimals };
    return this.format?.(value) ?? numberFormat(languageOf(this), digits).format(value);
  }

  /** What CSS cannot do: the text of the value, and the side of the icon. */
  #draw() {
    const { min, max } = this;
    for (const side of this.#sides) {
      const text = this.#handle(side)?.querySelector('.value');
      if (!text) continue;
      // On its way the handle counts through the values, but not through stops that it only passes.
      const value =
        this.stops || !this.#gliding
          ? this.#read(side)
          : this.#snap(min + ((max - min) * this.#now(side)) / 100);
      const content = this.#text(value);
      if (text.textContent !== content) text.textContent = content;
    }
    if (!this.#length) return;
    const room = this.variant === 'standard' ? ICON[this.size] : 0;
    const active = ((this.#length - 2 * EDGE) * this.#now('end')) / 100 - 2;
    this.body?.classList.toggle('swapped', active < room);
  }

  /** Narrow the handles that are pressed or have the focus, and show their values. */
  #show() {
    const { body } = this;
    if (!body) return;
    for (const side of ['start', 'end'] as const) {
      const handle = this.#handle(side);
      const focused =
        !body.classList.contains('pointed') &&
        (this.#isRange ? handle : this)?.matches(':focus-visible') === true;
      const on = !this.isDisabled && (this.#pressed === side || this.#keyed === side || focused);
      if (on === this.#shown[side]) continue;
      this.#shown[side] = on;
      body.classList.toggle(`hold-${side}`, on);
      const value = handle?.querySelector('.value');
      if (!value) continue;
      const toggle = () => value.classList.toggle('shown', on);
      if (prefersReducedMotion() || !this.isConnected) toggle();
      // No overshoot on the way back: below zero the value would grow again.
      else
        transition(value, ['scale'], toggle, { spring: on ? 'fast-spatial' : 'default-effects' });
    }
  }

  // Pointer ---------------------------------------------------------------------------------------

  /** Place of the pointer on the track in percent, and the pixels in one percent. */
  #locate(event: PointerEvent): [percent: number, unit: number] {
    const slider = this.slider!;
    const { left, right, bottom, width, height } = slider.getBoundingClientRect();
    // An ancestor may be scaled.
    const edge = EDGE * (width / slider.offsetWidth || 1);
    const unit = Math.max(1, (this.vertical ? height : width) - 2 * edge) / 100;
    if (this.vertical) return [(bottom - edge - event.clientY) / unit, unit];
    const x = this.matches(':dir(rtl)') ? right - event.clientX : event.clientX - left;
    return [(x - edge) / unit, unit];
  }

  /** The handle that a press at a place moves. */
  #nearest(at: number, unit: number): Side {
    if (!this.#isRange) return 'end';
    // Handles that meet are 10px apart on screen.
    const [start, end] = [this.#now('start'), this.#now('end')];
    const push = Math.max(0, 10 / unit - (end - start)) / 2;
    return at < clamp((start + end) / 2, push, 100 - push) ? 'start' : 'end';
  }

  readonly #down = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary || this.isDisabled || !this.slider) return;
    this.#finish();
    const [at, unit] = this.#locate(event);
    const side = this.#nearest(at, unit);
    const now = this.#now(side);
    const touch = event.pointerType === 'touch';
    const close = Math.abs(now - at) * unit <= REACH[touch ? 'touch' : 'mouse'];
    this.#gesture = {
      pointer: event.pointerId,
      side,
      at,
      grab: close ? now - at : 0,
      taken: close,
      x: event.clientX,
      y: event.clientY,
      waiting: touch,
      before: this.#read(side),
    };
    this.#keyed = null;
    this.#last = side;
    window.addEventListener('pointermove', this.#move);
    window.addEventListener('pointerup', this.#up);
    window.addEventListener('pointercancel', this.#cancel);
    if (touch) {
      this.#delay = window.setTimeout(() => this.#press(side), TOUCH_DELAY);
      return;
    }
    this.#press(side);
    try {
      this.setPointerCapture(event.pointerId);
    } catch {
      // The pointer is gone already.
    }
    if (!close) this.#drive(at, unit, true);
    else if (this.#gliding) this.#drive(now, unit);
  };

  readonly #move = (event: PointerEvent) => {
    const gesture = this.#gesture;
    if (!gesture || event.pointerId !== gesture.pointer) return;
    const x = Math.abs(event.clientX - gesture.x);
    const y = Math.abs(event.clientY - gesture.y);
    if (gesture.waiting) {
      const [along, across] = this.vertical ? [y, x] : [x, y];
      if (along < 4 || across > along) return;
      gesture.waiting = false;
      clearTimeout(this.#delay);
      this.#press(gesture.side);
    } else if (!x && !y && this.#held[gesture.side] === undefined) return;
    const [at, unit] = this.#locate(event);
    const first = this.#held[gesture.side] === undefined;
    if (first && this.#isRange && this.#read('start') === this.#read('end')) {
      // Both handles are in the same place. The direction says which one is meant.
      if (Math.abs(at - gesture.at) * unit < 2) return;
      this.#turnTo(at < gesture.at ? 'start' : 'end');
    }
    this.#drive(at + gesture.grab, unit, first && !gesture.taken);
  };

  readonly #up = (event: PointerEvent) => {
    const gesture = this.#gesture;
    if (!gesture || event.pointerId !== gesture.pointer) return;
    if (gesture.waiting) {
      // It was a tap.
      const [at, unit] = this.#locate(event);
      this.#press(gesture.side);
      if (Math.abs(at - this.#now(gesture.side)) * unit > REACH.mouse) this.#drive(at, unit, true);
    }
    this.#finish();
  };

  readonly #cancel = (event: PointerEvent) => {
    if (event.pointerId === this.#gesture?.pointer) this.#finish();
  };

  /** Go on with the other handle, which has the same value. */
  #turnTo(side: Side) {
    const gesture = this.#gesture!;
    if (gesture.side === side) return;
    gesture.side = this.#last = side;
    this.#press(side);
    if (this.matches(':focus-within')) this.#focusLast();
  }

  /** Move the handle of the gesture to a place. */
  #drive(at: number, unit: number, glide = false) {
    const { side } = this.#gesture!;
    const { min, max } = this;
    const from = side === 'end' && this.#isRange ? this.#at.start : 0;
    const to = side === 'start' ? this.#at.end : 100;
    const place = clamp(at, from, to);
    const before = this.#read(side);
    const value = this.#choose(min + ((max - min) * place) / 100);
    // It follows the pointer directly, or glides from stop to stop. To a press elsewhere on the
    // track it glides as well.
    const target = this.stops ? this.#percent(value) : place;
    if (this.#held[side] === undefined && Math.abs(place - this.#now(side)) * unit < 1)
      this.#catch(side);
    this.#held[side] = target;
    this.#place(side, target, this.stops || glide);
    this.#settle();
    if (value !== before) {
      this.#write(side, value);
      this.#describe();
    }
    this.#draw();
    if (value !== before) this.emit('input');
  }

  /** The end of a gesture, for whatever reason. */
  #finish(commit = true) {
    clearTimeout(this.#delay);
    const gesture = this.#gesture;
    if (!gesture) return;
    this.#gesture = null;
    window.removeEventListener('pointermove', this.#move);
    window.removeEventListener('pointerup', this.#up);
    window.removeEventListener('pointercancel', this.#cancel);
    const { side, before } = gesture;
    if (this.#held[side] !== undefined) {
      delete this.#held[side];
      this.#place(side, this.#percent(this.#read(side)), true);
    }
    this.#letGo = this.#pressed !== null;
    this.#follow();
    if (!commit || this.#read(side) === before) return;
    if (!this.emit('change', { cancelable: true })) this.#write(side, before);
  }

  #press(side: Side) {
    this.#pressed = side;
    this.#pressedAt = performance.now();
    this.#letGo = false;
    this.#show();
  }

  /** The press ends when the handle has arrived. */
  #release() {
    const side = this.#pressed;
    const distance = side ? Math.abs(this.#now(side) - this.#at[side]) : 0;
    if (distance > 0.5 || performance.now() - this.#pressedAt < SHORTEST) return;
    this.#pressed = null;
    this.#letGo = false;
    this.#show();
  }

  /** In a range the handles inside take the focus, wherever the slider is pressed. */
  readonly #mousedown = (event: MouseEvent) => {
    if (!this.#isRange || event.button !== 0) return;
    event.preventDefault();
    if (!this.isDisabled) this.#focusLast();
  };

  #focusLast() {
    const handle = this.#handle(this.#last);
    if (!handle || handle === this.shadowRoot!.activeElement) return;
    handle.focus({ preventScroll: true });
    // Browsers show a focus that comes from a script, even after a press.
    this.body!.classList.add('pointed');
    this.#show();
  }

  /** A click without a press comes from the label. */
  readonly #click = () => {
    if (!this.isDisabled && !this.matches(':focus-within')) this.focus();
  };

  // Keyboard --------------------------------------------------------------------------------------

  protected override validityAnchor() {
    return this.#isRange ? (this.#handle('start') ?? undefined) : undefined;
  }

  override focus(options?: FocusOptions) {
    if (this.#isRange) this.#handle('start')?.focus(options);
    else super.focus(options);
  }

  readonly #focusout = () => {
    this.#keyed = null;
    this.#space = false;
    this.body?.classList.remove('pointed');
    // The focus may go to the other handle.
    queueMicrotask(() => this.#show());
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (event.key === ' ') this.#space = false;
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.isDisabled) return;
    this.body?.classList.remove('pointed');
    const { key } = event;
    if (key === ' ') {
      this.#space = true;
      event.preventDefault();
      return;
    }
    const focused = this.shadowRoot!.activeElement as HTMLElement | null;
    const side = this.#isRange ? (focused?.dataset.side as Side | undefined) : 'end';
    if (!side) return;
    const { min, max } = this;
    const step = this.step > 0 ? this.step : (max - min) / 100;
    // A tenth of the scale, but at least one step. People who see stops go from stop to stop.
    const large = this.stops ? step : Math.max(step, Math.round((max - min) / 10 / step) * step);
    const amount = this.#space || event.shiftKey ? large : step;
    const mirrored = !this.vertical && this.matches(':dir(rtl)');
    const before = this.#read(side);
    const target = {
      ArrowUp: before + amount,
      ArrowDown: before - amount,
      ArrowRight: mirrored ? before - amount : before + amount,
      ArrowLeft: mirrored ? before + amount : before - amount,
      PageUp: before + large,
      PageDown: before - large,
      Home: min,
      End: max,
    }[key];
    if (target === undefined) return;
    event.preventDefault();
    this.#keyed = side;
    this.#show();
    this.#write(side, this.#choose(target));
    if (this.#read(side) === before) return;
    this.emit('input');
    if (!this.emit('change', { cancelable: true })) this.#write(side, before);
  };

  // Template --------------------------------------------------------------------------------------

  protected override render() {
    const { variant } = this;
    // The scale in steps, or in one piece: then only its ends are marked.
    const steps = this.stops && this.#steps ? (this.max - this.min) / this.step : 0;
    const ends = steps || (this.noEndStop ? 0 : 1);
    const at = this.#at;
    return html`<div class="slider">
      <div
        class=${classMap({ body: true, [variant]: true })}
        style="--m3e-slider-start: ${at.start}; --m3e-slider-end: ${at.end}"
      >
        ${variant === 'standard' ? nothing : this.#renderTrack('before', ends)}
        ${this.#renderTrack('active', steps)} ${this.#renderTrack('after', ends)}
        ${
          variant === 'standard' && ICON[this.size]
            ? html`<span class="icon-place" aria-hidden="true"><slot name="icon"></slot></span>`
            : nothing
        }
        ${variant === 'range' ? this.#renderHandle('start') : nothing} ${this.#renderHandle('end')}
      </div>
    </div>`;
  }

  /** A track with a dot after each of a number of steps. The dots are the dashes of a line. */
  #renderTrack(name: string, steps: number) {
    // Slightly longer than the scale, because browsers leave out a dot at the very end.
    const line = (from: number, to: number) =>
      svg`<line
        x1="${from}%" x2="${to}%" y1="50%" y2="50%"
        pathLength=${(steps * Math.abs(to - from)) / 100}
      />`;
    // The middle of a centered slider is a gap. A dot there would show at its edges.
    const lines = this.variant === 'centered' ? [line(0, 49.9), line(100, 50.1)] : [line(0, 100.1)];
    return html`<div class="track ${name}">
      ${steps ? html`<svg class="stops" aria-hidden="true">${lines}</svg>` : nothing}
    </div>`;
  }

  #renderHandle(side: Side) {
    const indicator = this.valueIndicator
      ? html`<span class="tip" aria-hidden="true">
          <span
            class=${classMap({ value: true, shown: this.#shown[side] })}
            part="value-indicator"
          ></span>
        </span>`
      : nothing;
    if (!this.#isRange)
      return html`<div class="handle" part="handle" data-side=${side}>${indicator}</div>`;
    const label =
      side === 'start' ? this.labelStart || strings.rangeStart : this.labelEnd || strings.rangeEnd;
    return html`<div
      class="handle"
      part="handle"
      data-side=${side}
      role="slider"
      tabindex=${this.isDisabled ? nothing : 0}
      aria-label=${label}
      aria-valuenow=${this.#read(side)}
      aria-orientation=${this.vertical ? 'vertical' : 'horizontal'}
      aria-disabled=${this.isDisabled || nothing}
    >
      ${indicator}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-slider': M3eSlider;
  }
}
