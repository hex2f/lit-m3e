import {
  html,
  isServer,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { define, flag, option } from '../core/element.js';
import { drag, type DragMove } from '../core/drag.js';
import { FormControlElement, nativeMessage, type FormValue } from '../core/form-control.js';
import {
  arrowDropDownIcon,
  checkIcon,
  chevronBackwardIcon,
  chevronForwardIcon,
} from '../core/icons.js';
import {
  animate,
  beginTransition,
  currentMotion,
  isMoving,
  prefersReducedMotion,
  startMotion,
  stopMotion,
  type MotionHandle,
  type MotionOptions,
} from '../core/motion.js';
import part from '../core/part.css';
import { PartsController } from '../core/parts.js';
import { isServed } from '../core/slots.js';
import { languageOf, renderLanguageOf, strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import '../tooltip/tooltip.js';
import styles from './calendar.css';
import {
  addMonths,
  FIRST_DAY,
  firstDay,
  formatMonth,
  formatNumber,
  formatDay,
  formatSelection,
  fullDate,
  isAllowed,
  LAST_DAY,
  leadingDays,
  lengthOf,
  monthFrom,
  monthOf,
  parseIso,
  parseIsoMonth,
  parseSelection,
  problemOf,
  toIsoMonth,
  today,
  weeksOf,
  weekStartOf,
  yearOf,
  type Day,
  type Limits,
  type Month,
  type Selection,
} from './dates.js';

export type CalendarLayout = 'modal' | 'docked' | 'scroll';
export type CalendarView = 'days' | 'months' | 'years';

/** Height of a row of dates, of the weekdays and of a subhead. */
const ROW = 48;
/** How far a month moves when it replaces another one. Measured in the official film. */
const SLIDE = 16;
/** Years in the list, as long as the limits do not say otherwise. */
const FIRST_YEAR = 1900;
const LAST_YEAR = 2100;

/** A month next to or below the current one, while the calendar moves. */
interface Ghost {
  month: Month;
  /** It sits next to the current month during a swipe, instead of fading out. */
  beside: boolean;
  leaving?: boolean;
}

/** Where the months are when a swipe ends, and how fast. */
interface Settling {
  places: Map<Month, number>;
  velocity: number;
  height: number;
}

/**
 * A calendar for picking a date or a range of dates, which stays on the page. `m3e-date-picker`
 * has one inside. Use that one to save space, or if people should also be able to type.
 *
 * Dates are ISO texts such as `2026-05-01`, without a time zone. Names, digits, the order of the
 * weekdays and everything that is read out follow the `lang` around the calendar.
 *
 * @slot actions - Buttons below the dates. The lists of the `docked` layout cover them.
 *
 * @fires input - The selection was changed, also when only the start of a range is set.
 * @fires change - A date was chosen, or both ends of a range.
 * @fires monthchange - Another month was opened. For loading data about it.
 *
 * @see https://m3.material.io/components/date-pickers/overview
 */
@define('m3e-calendar')
export class M3eCalendar extends FormControlElement {
  static override styles: CSSResultGroup = [part, styles];

  /** The date as `2026-05-01`, or with `range` the start and end as `2026-05-01/2026-05-07`. */
  @property({ useDefault: true }) value = '';

  /** Select a start and an end. */
  @property(flag) range = false;

  /** First date that can be chosen. */
  @property({ useDefault: true }) min = '';

  /** Last date that can be chosen. */
  @property({ useDefault: true }) max = '';

  /** Return `true` for dates that cannot be chosen, such as weekends or booked days. */
  @property({ attribute: false }) isDateDisabled: ((date: string) => boolean) | null = null;

  /** The month on show, as `2026-05`. Default: the one with the value, or the current one. */
  @property({ useDefault: true }) month = '';

  /**
   * - `modal`: one button for month and year, which opens a grid of years
   * - `docked`: month and year each with arrows and a list
   * - `scroll`: months below each other, for ranges. Give the calendar a height.
   */
  @property(option) layout: CalendarLayout = 'modal';

  /** What is open: the dates, or one of the lists. */
  @property(option) view: CalendarView = 'days';

  /** First day of the week, from 0 for Sunday to 6. Default: what the language says. */
  @property({ type: Number, attribute: 'week-start' }) weekStart: number | null = null;

  /** Always show six weeks, so that the height never changes. */
  @property({ ...flag, attribute: 'fixed-weeks' }) fixedWeeks = false;

  /** The date under the pointer, for the preview of a range. */
  @state() private hovered: Day | null = null;

  @query('.stage') private readonly stage!: HTMLElement | null;
  @query('.scroller') private readonly scroller!: HTMLElement | null;

  #language = 'en';
  #week = 0;
  #today: Day = 0;
  /** The month on show is the current one of a server, which can be long ago. */
  #outdated = false;
  #selection: Selection = { start: null, end: null };
  #limits: Limits = { min: null, max: null, isDateDisabled: null };
  #shown: Month | null = null;
  /** The date that has the focus, or would get it. */
  #focus: Day | null = null;
  #focusNext: 'date' | 'item' | CalendarView | null = null;
  /** The value that the user has just picked. Another one comes from a script. */
  #picked: string | null = null;

  #ghosts: Ghost[] = [];
  #direction = 0;
  #leavingView: CalendarView | null = null;
  #height: ((options?: MotionOptions) => MotionHandle) | null = null;

  constructor() {
    super();
    new PartsController(this, { isDisabled: () => this.isDisabled });
  }

  // Form ------------------------------------------------------------------------------------------

  protected override formValue(): FormValue {
    const selection = parseSelection(this.value, this.range);
    return selection.end === null ? null : formatSelection(selection, this.range);
  }

  override formResetCallback() {
    this.value = this.getAttribute('value') ?? '';
  }

  override formStateRestoreCallback(saved: FormValue) {
    this.value = String(saved ?? '');
  }

  protected override validate() {
    const selection = parseSelection(this.value, this.range);
    if (selection.end === null) {
      if (!this.required && selection.start === null) return null;
      return { flags: { valueMissing: true }, message: nativeMessage('valueMissing', 'date') };
    }
    return problemOf(selection, this.#limitsNow(), languageOf(this));
  }

  protected override validityAnchor() {
    return this.renderRoot?.querySelector<HTMLElement>('.cell[tabindex="0"]') ?? undefined;
  }

  #limitsNow(): Limits {
    return {
      min: parseIso(this.min),
      max: parseIso(this.max),
      isDateDisabled: this.isDateDisabled,
    };
  }

  // Navigation ------------------------------------------------------------------------------------

  /** Move the focus to the selected date, or to today. */
  override focus(options?: FocusOptions) {
    const target =
      this.view === 'days'
        ? ':is(.page:not([inert]), .month) [tabindex="0"]'
        : '.layer:not([inert]) .list [tabindex="0"]';
    this.renderRoot?.querySelector<HTMLElement>(target)?.focus(options);
  }

  /** First and last month that can be opened. */
  #bounds(): [Month, Month] {
    const { min, max } = this.#limits;
    return [monthOf(min ?? FIRST_DAY), monthOf(max ?? LAST_DAY)];
  }

  #clampMonth(month: Month): Month {
    const [first, last] = this.#bounds();
    return Math.max(first, Math.min(last, month));
  }

  /** The user opens another month. */
  #open(month: Month) {
    const next = toIsoMonth(this.#clampMonth(month));
    if (next === this.month) return;
    this.month = next;
    this.emit('monthchange');
  }

  /** Move the focus to a date, in whatever month it is. */
  #moveTo(day: Day) {
    const { min, max } = this.#limits;
    day = Math.max(min ?? FIRST_DAY, Math.min(max ?? LAST_DAY, day));
    this.#focus = day;
    this.#focusNext = 'date';
    if (this.#picking) this.hovered = day;
    this.#open(monthOf(day));
    this.requestUpdate();
  }

  /** A range has a start, and waits for its end. */
  get #picking() {
    return this.range && this.#selection.start !== null && this.#selection.end === null;
  }

  #select(day: Day) {
    if (this.isDisabled || !isAllowed(day, this.#limits)) return;
    const { start } = this.#selection;
    let next: Selection = { start: day, end: day };
    if (this.range) {
      next = this.#picking && day >= start! ? { start, end: day } : { start: day, end: null };
    }
    const value = formatSelection(next, this.range);
    this.#focus = day;
    this.#focusNext = 'date';
    this.hovered = null;
    if (this.layout !== 'scroll') this.#open(monthOf(day));
    if (value === this.value) {
      this.requestUpdate();
      return;
    }
    this.#picked = this.value = value;
    this.#selection = next;
    this.emit('input');
    if (next.end !== null) this.emit('change');
  }

  #openView(view: CalendarView) {
    const from = this.view;
    this.view = view;
    this.#focusNext = view === 'days' ? from : 'item';
  }

  #choose(value: number) {
    const shown = this.#shown!;
    this.#open(
      this.view === 'years' ? monthFrom(value, shown % 12) : monthFrom(yearOf(shown), value),
    );
    this.#openView('days');
  }

  readonly #click = (event: Event) => {
    const cell = this.#cellOf(event);
    if (cell) this.#select(Number(cell.dataset.day));
  };

  #cellOf(event: Event) {
    return (event.target as Element).closest<HTMLElement>('[data-day]');
  }

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key, shiftKey } = event;
    if (shiftKey && this.layout !== 'scroll') {
      const letter = key.toLowerCase();
      const view =
        letter === 'y' ? 'years' : letter === 'm' && this.layout === 'docked' ? 'months' : null;
      if (view) {
        event.preventDefault();
        this.#openView(this.view === view ? 'days' : view);
        return;
      }
    }
    const handled =
      this.view === 'days' || this.layout === 'scroll'
        ? this.#dateKey(event)
        : this.#listKey(event);
    if (handled) event.preventDefault();
  };

  #dateKey(event: KeyboardEvent): boolean {
    const cell = this.#cellOf(event);
    if (!cell) return this.#navKey(event);
    const day = Number(cell.dataset.day);
    const forward = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const month = monthOf(day);
    switch (event.key) {
      case 'ArrowLeft':
        this.#moveTo(day - forward);
        return true;
      case 'ArrowRight':
        this.#moveTo(day + forward);
        return true;
      case 'ArrowUp':
        this.#moveTo(day - 7);
        return true;
      case 'ArrowDown':
        this.#moveTo(day + 7);
        return true;
      case 'PageUp':
        this.#moveTo(addMonths(day, event.shiftKey ? -12 : -1));
        return true;
      case 'PageDown':
        this.#moveTo(addMonths(day, event.shiftKey ? 12 : 1));
        return true;
      case 'Home':
        this.#moveTo(firstDay(month));
        return true;
      case 'End':
        this.#moveTo(firstDay(month) + lengthOf(month) - 1);
        return true;
      case 'Enter':
      case ' ':
        if (!event.repeat) this.#select(day);
        return true;
      default:
        return false;
    }
  }

  /** The buttons above say these keys in their tooltips. There the focus stays where it is. */
  #navKey({ key, shiftKey, target }: KeyboardEvent): boolean {
    const by = { PageUp: -1, PageDown: 1 }[key];
    if (!by || !(target as Element).closest('.nav')) return false;
    this.#open(this.#shown! + (shiftKey ? 12 * by : by));
    return true;
  }

  #listKey(event: KeyboardEvent): boolean {
    if (event.key === 'Escape') {
      // Only the list closes, not the picker around it.
      event.stopPropagation();
      this.#openView('days');
      return true;
    }
    const items = [
      ...this.renderRoot.querySelectorAll<HTMLButtonElement>('.layer:not([inert]) [role="option"]'),
    ].filter((item) => !item.disabled);
    const index = items.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return false;
    const columns = this.layout === 'docked' ? 1 : 3;
    const forward = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const steps: Record<string, number> = {
      ArrowUp: -columns,
      ArrowDown: columns,
      ArrowLeft: columns > 1 ? -forward : 0,
      ArrowRight: columns > 1 ? forward : 0,
      PageUp: -columns * 5,
      PageDown: columns * 5,
      Home: -items.length,
      End: items.length,
    };
    const step = steps[event.key];
    if (!step) return false;
    const last = items.length - 1;
    items[Math.max(0, Math.min(last, index + step))]!.focus();
    return true;
  }

  readonly #over = (event: PointerEvent) => {
    if (!this.#picking || event.pointerType === 'touch') return;
    const cell = this.#cellOf(event);
    if (cell) this.hovered = Number(cell.dataset.day);
  };

  readonly #out = () => (this.hovered = null);

  readonly #focusin = (event: FocusEvent) => {
    const cell = this.#cellOf(event);
    if (!cell || Number(cell.dataset.day) === this.#focus) return;
    this.#focus = Number(cell.dataset.day);
    this.requestUpdate();
  };

  // Updates ---------------------------------------------------------------------------------------

  /** The date that a server has rendered with, for the update that has to give the same. */
  #servedDay(): Day | null {
    if (isServer || !isServed(this)) return null;
    const day = this.renderRoot.querySelector<HTMLElement>('.announcement')?.dataset.today;
    return day === undefined ? null : Number(day);
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.#language = renderLanguageOf(this);
    this.#week = this.weekStart ?? weekStartOf(this.#language);
    this.#today = this.#servedDay() ?? today();
    this.#limits = this.#limitsNow();
    this.#selection = parseSelection(this.value, this.range);
    if (changed.has('layout')) {
      this.#leavingView = null;
      this.#ghosts = [];
    }
    if (this.layout === 'scroll' && this.view !== 'days') this.view = 'days';
    if (this.layout === 'modal' && this.view === 'months') this.view = 'years';

    const { start } = this.#selection;
    const outdated = this.#outdated && !changed.has('month');
    if (outdated) this.month = '';
    this.#outdated = isServed(this) && !this.month && start === null;
    const before = outdated ? null : this.#shown;
    let month = parseIsoMonth(this.month) ?? monthOf(start ?? this.#today);
    if (changed.has('value') && this.value !== this.#picked && start !== null) {
      // A value from outside brings its month along, unless the month was set with it.
      if (!changed.has('month') || !this.month) month = monthOf(start);
      this.#focus = null;
    }
    this.#picked = null;
    month = this.#clampMonth(month);
    this.month = toIsoMonth(month);
    this.#shown = month;

    const viewChanged = changed.has('view') && this.hasUpdated;
    if (viewChanged && this.layout !== 'scroll') {
      this.#leavingView = changed.get('view') ?? 'days';
      this.#ghosts = [];
    }
    if (this.layout === 'scroll') {
      this.#prepareScroll(before);
      return;
    }
    const moved = before !== null && month !== before && this.hasUpdated;
    if (moved && this.view === 'days' && !viewChanged) {
      const beside = this.#settle !== null;
      this.#ghosts = this.#ghosts.filter((ghost) => ghost.month !== month);
      if (!this.#ghosts.some((ghost) => ghost.month === before)) {
        this.#ghosts.push({ month: before, beside });
      }
      this.#direction = Math.sign(month - before);
    } else this.#direction = 0;
    if ((moved || viewChanged || changed.has('fixedWeeks')) && this.stage && !this.#settle) {
      this.#height = beginTransition(this.stage, ['height']);
    }
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (this.layout === 'scroll') this.#scrollUpdated();
    else {
      if (this.#swipe) this.#place(this.#swipe.x);
      else if (this.#settle) this.#release(this.#settle);
      else if (this.#direction) this.#slide();
      if (this.#leavingView && changed.has('view')) this.#exchange();
    }
    this.#height?.({ spring: 'default-spatial' });
    this.#height = null;
    this.#moveFocus();
  }

  protected override firstUpdated(changed: PropertyValues<this>) {
    super.firstUpdated(changed);
    this.renderRoot.addEventListener('keydown', this.#keydown as EventListener);
  }

  #stopDrag: (() => void) | null = null;
  #dragged: HTMLElement | null = null;
  #resize: ResizeObserver | null = null;
  #watched: HTMLElement | null = null;

  /** Listen on what the layout has rendered. */
  #connect() {
    const { stage, scroller } = this;
    if (this.#dragged !== stage) {
      this.#stopDrag?.();
      this.#dragged = stage;
      this.#stopDrag = stage
        ? drag(stage, {
            axis: 'x',
            accept: (event) =>
              !this.isDisabled &&
              this.view === 'days' &&
              (event.target as Element).closest('.pages') !== null,
            onStart: () => this.#swipeStart(),
            onMove: (move) => this.#swipeMove(move),
            onEnd: (move, cancelled) => this.#swipeEnd(move, cancelled),
          })
        : null;
    }
    if (this.#watched !== scroller) {
      this.#resize?.disconnect();
      this.#watched = scroller;
      this.#resize = null;
      if (scroller) {
        this.#resize = new ResizeObserver(() => this.#scrollerResized());
        this.#resize.observe(scroller);
      }
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stopDrag?.();
    this.#stopDrag = null;
    this.#dragged = null;
    this.#resize?.disconnect();
    this.#resize = null;
    this.#watched = null;
    this.#swipe = this.#settle = null;
    this.#ghosts = [];
    this.#leavingView = null;
    this.hovered = null;
    for (const element of this.renderRoot.querySelectorAll<HTMLElement>(
      '.stage, .nav, .page, .layer',
    )) {
      stopMotion(element);
      element.style.removeProperty('height');
      element.style.removeProperty('translate');
    }
    this.requestUpdate();
  }

  protected override update(changed: PropertyValues) {
    super.update(changed);
    if (!isServer && this.isConnected) this.#connect();
  }

  #moveFocus() {
    const wanted = this.#focusNext;
    this.#focusNext = null;
    if (!wanted) return;
    if (wanted !== 'date') {
      if (wanted === 'item') this.focus({ preventScroll: true });
      else this.renderRoot.querySelector<HTMLElement>(`[data-menu="${wanted}"]`)?.focus();
      // The tooltip of the button. Escape would close it instead of the list or the picker.
      for (const tooltip of this.renderRoot.querySelectorAll('m3e-tooltip')) tooltip.open = false;
    } else {
      const cell = this.renderRoot.querySelector<HTMLElement>(
        `:is(.page:not([inert]), .month) [data-day="${this.#focus}"]`,
      );
      if (!cell) return;
      cell.focus({ preventScroll: true });
      const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
      cell.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior });
    }
  }

  // Motion ----------------------------------------------------------------------------------------

  #page(month: Month) {
    return this.renderRoot.querySelector<HTMLElement>(`[data-month="${month}"]`);
  }

  get #nav() {
    return this.renderRoot.querySelector<HTMLElement>('.stage > .nav');
  }

  /** 1, or -1 if the months run from right to left. */
  get #forward() {
    return getComputedStyle(this).direction === 'rtl' ? -1 : 1;
  }

  /** The next month moves in from the side and fades in, the old one goes the same way. */
  #slide() {
    const shift = SLIDE * this.#direction * this.#forward;
    const page = this.#page(this.#shown!);
    if (!page) return;
    page.style.removeProperty('translate');
    const back = isMoving(page, 'opacity') || isMoving(page, 'translate');
    animate(page, { translate: [back ? null : `${shift}px 0px`, '0px 0px'] });
    animate(
      page,
      { opacity: [back ? null : 0, 1] },
      { spring: 'default-effects', essential: true },
    );
    for (const ghost of this.#ghosts) {
      const element = this.#page(ghost.month);
      if (ghost.leaving || !element) continue;
      ghost.leaving = true;
      const from = isMoving(element, 'opacity') ? null : 1;
      animate(element, { translate: [null, `${-shift}px 0px`] });
      const fade = animate(
        element,
        { opacity: [from, 0] },
        { spring: 'fast-effects', essential: true },
      );
      this.#dropAfter(fade, [ghost]);
    }
  }

  #dropAfter(motion: MotionHandle, ghosts: Ghost[]) {
    motion.finished.then((ended) => {
      if (!ended || !ghosts.some((ghost) => this.#ghosts.includes(ghost))) return;
      this.#ghosts = this.#ghosts.filter((ghost) => !ghosts.includes(ghost));
      this.requestUpdate();
    });
  }

  /** The dates and the lists take each other's place. Lists come from above, dates from below. */
  #exchange() {
    const leaving = this.#leavingView!;
    const sign = (view: CalendarView) => (view === 'days' ? 1 : -1);
    const layer = (view: CalendarView) =>
      this.renderRoot.querySelector<HTMLElement>(`.layer[data-view="${view}"]`);
    const enter = layer(this.view);
    const exit = layer(leaving);
    if (enter) {
      const back = isMoving(enter, 'opacity');
      const list = enter.querySelector<HTMLElement>('.list');
      const item = list?.querySelector<HTMLElement>('[tabindex="0"]');
      if (list && item && !back) {
        // In the middle of the rows. In the grid of years in the second row, as in the kit.
        const above =
          this.layout === 'docked' ? (list.clientHeight - item.offsetHeight) / 2 : 8 + 52 + 8;
        list.scrollTop = item.offsetTop - above;
      }
      animate(enter, {
        translate: [back ? null : `0px ${SLIDE * sign(this.view)}px`, '0px 0px'],
      });
      animate(
        enter,
        { opacity: [back ? null : 0, 1] },
        { spring: 'default-effects', essential: true },
      );
    }
    if (exit) {
      const from = isMoving(exit, 'opacity') ? null : 1;
      animate(exit, { translate: [null, `0px ${SLIDE * sign(leaving)}px`] });
      animate(
        exit,
        { opacity: [from, 0] },
        { spring: 'fast-effects', essential: true },
      ).finished.then((ended) => {
        if (!ended || this.#leavingView !== leaving) return;
        this.#leavingView = null;
        this.requestUpdate();
      });
    }
  }

  #swipe: { x: number; base: number; width: number; height: number } | null = null;
  /** Where everything was when the finger was lifted. */
  #settle: Settling | null = null;

  #swipeStart() {
    const { stage } = this;
    const shown = this.#shown!;
    const page = this.#page(shown);
    if (!stage || !page) return;
    const base = currentMotion(page, 'translate')?.values[0] ?? 0;
    for (const element of [...stage.querySelectorAll('.page'), this.#nav!]) stopMotion(element);
    stopMotion(stage, 'height');
    const [first, last] = this.#bounds();
    this.#ghosts = [shown - 1, shown + 1]
      .filter((month) => month >= first && month <= last)
      .map((month) => ({ month, beside: true }));
    this.#settle = null;
    const height = stage.offsetHeight;
    this.#swipe = { x: base, base, width: stage.clientWidth, height };
    this.requestUpdate();
  }

  #swipeMove({ dx }: DragMove) {
    const swipe = this.#swipe;
    if (!swipe) return;
    let x = swipe.base + dx;
    const beyond = !this.#ghosts.some(({ month }) => month === this.#neighbour(x));
    // Nothing there: give way a little.
    if (beyond) x /= 4;
    swipe.x = Math.max(-swipe.width, Math.min(swipe.width, x));
    this.#place(swipe.x);
  }

  /** The month that a move by `x` uncovers. */
  #neighbour(x: number) {
    return this.#shown! - Math.sign(x) * this.#forward;
  }

  #rows(month: Month) {
    return this.fixedWeeks ? 6 : weeksOf(month, this.#week);
  }

  #place(x: number) {
    const { width, height } = this.#swipe!;
    const forward = this.#forward;
    const shown = this.#shown!;
    for (const { month } of [{ month: shown }, ...this.#ghosts]) {
      const page = this.#page(month);
      if (page) page.style.translate = `${(month - shown) * width * forward + x}px`;
    }
    this.#nav!.style.translate = `${x}px`;
    // The height goes along with the finger, so that no row is cut off.
    const rows = this.#rows(this.#neighbour(x)) - this.#rows(shown);
    const share = Math.min(1, Math.abs(x) / width);
    this.stage!.style.height = `${height + rows * ROW * share}px`;
  }

  #swipeEnd({ vx }: DragMove, cancelled: boolean) {
    const swipe = this.#swipe;
    if (!swipe) return;
    this.#swipe = null;
    const { x, width } = swipe;
    const shown = this.#shown!;
    const forward = this.#forward;
    const months = [shown, ...this.#ghosts.map(({ month }) => month)];
    this.#settle = {
      places: new Map(months.map((month) => [month, (month - shown) * width * forward + x])),
      velocity: cancelled ? 0 : vx,
      height: this.stage!.offsetHeight,
    };
    const target = this.#neighbour(x);
    const far = Math.abs(x + vx * 0.15) > width / 2;
    if (!cancelled && far && months.includes(target)) this.#open(target);
    this.requestUpdate();
  }

  /** Bring the months to rest after a swipe, with the speed of the finger. */
  #release({ places, velocity, height }: Settling) {
    this.#settle = null;
    const shown = this.#shown!;
    const stage = this.stage!;
    const nav = this.#nav!;
    const width = stage.clientWidth;
    const forward = this.#forward;
    const move = (element: HTMLElement, from: number, to: number) => {
      element.style.translate = to ? `${to}px` : '';
      return startMotion(element, [
        { property: 'translate', from: [from, 0], velocities: [velocity, 0], to: `${to}px 0px` },
      ]);
    };
    const start = places.get(shown) ?? 0;
    move(nav, start, 0);
    const motion = move(this.#page(shown)!, start, 0);
    for (const { month } of this.#ghosts) {
      const page = this.#page(month);
      const to = (month - shown) * width * forward;
      if (page) move(page, places.get(month) ?? to, to);
    }
    stage.style.removeProperty('height');
    animate(stage, { height: [`${height}px`, `${stage.offsetHeight}px`] });
    this.#dropAfter(motion, [...this.#ghosts]);
  }

  // Scrolling months ------------------------------------------------------------------------------

  /** Tops of all months, from `first` on, with the total height at the end. */
  #tops: { key: string; first: Month; tops: number[] } = { key: '', first: 0, tops: [] };
  #window: [Month, Month] = [0, 0];
  /** The month with the focus stays, however far it was scrolled away. */
  #kept: Month | null = null;
  #jump = true;
  #viewHeight = 0;
  #lastMonth: Month | null = null;

  #prepareScroll(before: Month | null) {
    const { min, max } = this.#limits;
    const shown = this.#shown!;
    const first = min === null ? Math.min(monthFrom(FIRST_YEAR, 0), shown) : monthOf(min);
    const last = max === null ? Math.max(monthFrom(LAST_YEAR, 11), shown) : monthOf(max);
    const key = `${first} ${last} ${this.#week}`;
    if (this.#tops.key !== key) {
      const tops = [0];
      for (let month = first; month <= last; month++) {
        tops.push(tops.at(-1)! + ROW * (1 + weeksOf(month, this.#week)));
      }
      this.#tops = { key, first, tops };
      this.#jump = true;
    }
    if (shown !== before && shown !== this.#lastMonth) {
      // The focus scrolls on its own.
      if (this.#focusNext !== 'date') this.#jump = true;
    }
    if (this.#jump) this.#lastMonth = shown;
    this.#window = this.#visibleMonths();
    const active = this.shadowRoot?.activeElement as HTMLElement | null | undefined;
    this.#kept =
      this.#focus !== null && (this.#focusNext === 'date' || active?.dataset.day)
        ? monthOf(this.#focus)
        : null;
  }

  #topOf(month: Month) {
    return this.#tops.tops[month - this.#tops.first] ?? 0;
  }

  #monthAt(y: number): Month {
    const { tops, first } = this.#tops;
    let low = 0;
    let high = tops.length - 2;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (tops[middle]! <= y) low = middle;
      else high = middle - 1;
    }
    return first + low;
  }

  /** The months to render: what is visible and one on each side. */
  #visibleMonths(): [Month, Month] {
    const top = this.#jump ? this.#topOf(this.#shown!) : (this.scroller?.scrollTop ?? 0);
    const height = this.#viewHeight || 600;
    const last = this.#tops.first + this.#tops.tops.length - 2;
    const from = this.#monthAt(top) - 1;
    const to = this.#monthAt(top + height) + 1;
    return [Math.max(this.#tops.first, from), Math.min(last, to)];
  }

  #scrollUpdated() {
    const { scroller } = this;
    if (!this.#jump || !scroller?.clientHeight) return;
    this.#jump = false;
    scroller.scrollTop = this.#topOf(this.#shown!);
    // In a low calendar the date with the focus can be further down.
    const active = this.shadowRoot!.activeElement as HTMLElement | null;
    if (active?.dataset.day && monthOf(Number(active.dataset.day)) === this.#shown) {
      active.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  #scrollerResized() {
    const height = this.scroller?.clientHeight ?? 0;
    // Hidden elements forget how far they were scrolled.
    if (!this.#viewHeight && height) this.#jump = true;
    if (height === this.#viewHeight) return;
    this.#viewHeight = height;
    if (height) this.requestUpdate();
  }

  readonly #scrolled = () => {
    const { scroller } = this;
    if (!scroller?.clientHeight || this.#jump) return;
    const [from, to] = this.#visibleMonths();
    if (from !== this.#window[0] || to !== this.#window[1]) this.requestUpdate();
    const month = this.#monthAt(scroller.scrollTop + ROW);
    if (month === this.#lastMonth) return;
    this.#lastMonth = month;
    this.#open(month);
  };

  // Rendering -------------------------------------------------------------------------------------

  protected override render() {
    return html`
      ${this.layout === 'scroll' ? this.#renderScroll() : this.#renderStage()}
      <span
        class="announcement"
        aria-live="polite"
        data-today=${isServed(this) ? this.#today : nothing}
        >${this.layout === 'scroll' ? nothing : this.#monthName(this.#shown!)}</span
      >
      ${this.#renderTooltips()}
    `;
  }

  #monthName(month: Month) {
    return formatMonth(this.#language, month, { month: 'long', year: 'numeric' });
  }

  #renderStage() {
    const shown = this.#shown!;
    const days = this.view === 'days' || this.#leavingView === 'days';
    const lists = (['months', 'years'] as const).filter(
      (view) => view === this.view || view === this.#leavingView,
    );
    const pages = [{ month: shown, beside: false, ghost: false }].concat(
      this.#ghosts.map((ghost) => ({ ...ghost, ghost: true })),
    );
    return html`<div
      class="stage"
      style="--_days: ${ROW * (1 + this.#rows(shown))}px"
      @focusin=${this.#focusin}
    >
      ${this.#renderNav(shown, false)}
      <div class="layer" data-view="days" ?hidden=${!days} ?inert=${this.view !== 'days'}>
        <div
          class="pages"
          @click=${this.#click}
          @pointerover=${this.#over}
          @pointerleave=${this.#out}
        >
          ${repeat(
            pages,
            ({ month }) => month,
            ({ month, beside, ghost }) =>
              html`<div
                class="page ${ghost ? 'ghost' : ''} ${beside ? 'beside' : ''}"
                data-month=${month}
                ?inert=${ghost}
              >
                ${beside ? this.#renderNav(month, true) : nothing}
                ${this.#renderGrid(month, this.#monthName(month), false, !ghost)}
              </div>`,
          )}
        </div>
        <slot name="actions"></slot>
      </div>
      ${repeat(
        lists,
        (view) => view,
        (view) => this.#renderList(view),
      )}
    </div>`;
  }

  /** Arrows and menus. A copy without function goes along with a month that is swiped. */
  #renderNav(month: Month, copy: boolean) {
    const [first, last] = this.#bounds();
    const go = (months: number) => () => this.#open(this.#shown! + months);
    const arrow = (months: number, label: string) => {
      const possible = months < 0 ? month > first : month < last;
      return html`<span class="arrow">
        <m3e-icon-button
          id=${copy ? nothing : `by${months}`}
          variant="standard"
          aria-label=${label}
          ?disabled=${this.isDisabled}
          ?soft-disabled=${!possible}
          @click=${go(months)}
          >${months < 0 ? chevronBackwardIcon : chevronForwardIcon}</m3e-icon-button
        >
      </span>`;
    };
    if (this.layout === 'docked') {
      const name = formatMonth(this.#language, month, { month: 'short' });
      const year = formatNumber(this.#language, yearOf(month));
      const names = Array.from({ length: 12 }, (_, i) =>
        formatMonth(this.#language, monthFrom(2000, i), { month: 'short' }),
      );
      return html`<div class="nav" ?inert=${copy}>
        <div class="group">
          ${arrow(-1, strings.previousMonth)} ${this.#renderMenu('months', copy, name, names)}
          ${arrow(1, strings.nextMonth)}
        </div>
        <div class="group year-group">
          ${arrow(-12, strings.previousYear)} ${this.#renderMenu('years', copy, year)}
          ${arrow(12, strings.nextYear)}
        </div>
      </div>`;
    }
    return html`<div class="nav" ?inert=${copy}>
      ${this.#renderMenu('years', copy, this.#monthName(month))}
      <div class="group arrows">
        ${arrow(-1, strings.previousMonth)}${arrow(1, strings.nextMonth)}
      </div>
    </div>`;
  }

  #renderMenu(view: 'months' | 'years', copy: boolean, text: string, all: string[] = []) {
    const open = this.view === view;
    const label = view === 'months' ? strings.chooseMonth : strings.chooseYear;
    // While one list is open, the other button is off.
    const off = this.isDisabled || (this.view !== 'days' && !open);
    return html`<button
      id=${copy ? nothing : view}
      class="menu part"
      type="button"
      data-menu=${view}
      aria-label="${text}, ${label}"
      aria-haspopup="listbox"
      aria-expanded=${open}
      aria-keyshortcuts=${view === 'months' ? 'Shift+M' : 'Shift+Y'}
      ?disabled=${off}
      @click=${() => this.#openView(open ? 'days' : view)}
    >
      <span class="name">
        ${text}
        ${
          // As wide as the longest name, so that the arrows stay under the pointer.
          all.map((name) => html`<span class="sizer" aria-hidden="true">${name}</span>`)
        }
      </span>
      ${arrowDropDownIcon}
    </button>`;
  }

  /**
   * What the arrows and letters stand for, and the keys. They find their anchors by `id`, so they
   * stay while the months come and go.
   */
  #renderTooltips() {
    const { layout } = this;
    const hints: [string, string][] = this.#weekdays().map(({ name }, i) => [`weekday${i}`, name]);
    if (layout !== 'scroll') {
      hints.push(
        ['by-1', `${strings.previousMonth} (Page Up)`],
        ['by1', `${strings.nextMonth} (Page Down)`],
        ['years', `${strings.chooseYear} (Shift+Y)`],
      );
    }
    if (layout === 'docked') {
      hints.push(
        ['months', `${strings.chooseMonth} (Shift+M)`],
        ['by-12', `${strings.previousYear} (Shift+Page Up)`],
        ['by12', `${strings.nextYear} (Shift+Page Down)`],
      );
    }
    return repeat(
      hints,
      ([anchor]) => anchor,
      ([anchor, text]) =>
        html`<m3e-tooltip anchor=${anchor} placement="bottom">${text}</m3e-tooltip>`,
    );
  }

  #weekdays() {
    // 2023-01-01 was a Sunday.
    const sunday = 19_358;
    return Array.from({ length: 7 }, (_, i) => {
      const day = sunday + ((this.#week + i) % 7);
      const name = formatDay(this.#language, day, { weekday: 'long' });
      const letter = formatDay(this.#language, day, { weekday: 'narrow' });
      return { name, letter };
    });
  }

  /** `named`: the letters are the anchors of the tooltips. */
  #renderGrid(month: Month, label: string, scrolls: boolean, named: boolean) {
    const first = firstDay(month) - leadingDays(month, this.#week);
    const rows = scrolls ? weeksOf(month, this.#week) : this.#rows(month);
    const stop = this.#tabStop();
    return html`<div
      class="grid"
      role="grid"
      aria-label=${label}
      aria-multiselectable=${this.range ? 'true' : nothing}
    >
      <div class="week ${scrolls ? 'names' : ''}" role="row">
        ${this.#weekdays().map(
          ({ name, letter }, i) =>
            html`<span
              id=${named ? `weekday${i}` : nothing}
              class="weekday"
              role="columnheader"
              aria-label=${name}
              >${letter}</span
            >`,
        )}
      </div>
      ${Array.from(
        { length: rows },
        (_row, row) =>
          html`<div class="week" role="row">
            ${Array.from({ length: 7 }, (_, column) =>
              this.#renderCell(first + row * 7 + column, month, stop),
            )}
          </div>`,
      )}
    </div>`;
  }

  /** The one date that Tab stops at. */
  #tabStop(): Day {
    const [from, to] =
      this.layout === 'scroll' ? this.#visibleRange() : [this.#shown!, this.#shown!];
    const inside = (day: Day | null): day is Day =>
      day !== null && monthOf(day) >= from && monthOf(day) <= to;
    const { start } = this.#selection;
    for (const day of [this.#focus, start, this.#today]) {
      if (inside(day) && (day === this.#focus || isAllowed(day, this.#limits))) return day;
    }
    const first = firstDay(from);
    for (let day = first; day < first + lengthOf(from); day++) {
      if (isAllowed(day, this.#limits)) return day;
    }
    return first;
  }

  /** Months that are at least partly in view. */
  #visibleRange(): [Month, Month] {
    const [from, to] = this.#window;
    return to - from > 2 ? [from + 1, to - 1] : [from, to];
  }

  #renderCell(day: Day, month: Month, stop: Day) {
    const outside = monthOf(day) !== month;
    if (outside && this.layout !== 'docked') return html`<span role="gridcell"></span>`;
    const { start, end } = this.#selection;
    const allowed = isAllowed(day, this.#limits) && !this.isDisabled;
    const last = end ?? (this.hovered !== null && this.hovered > start! ? this.hovered : start);
    const inside = !outside && start !== null && day >= start && day <= last!;
    const band = this.range && inside && start !== last;
    const selected = !outside && (day === start || day === end);
    const isToday = day === this.#today;
    const names = {
      today: isToday,
      outside,
      selected,
      band: band && end !== null,
      preview: band && end === null,
      from: day === start,
      to: day === last,
    };
    let label = fullDate(this.#language, day);
    if (this.range && selected) {
      if (day === start) label += `, ${strings.startDate}`;
      if (day === end) label += `, ${strings.endDate}`;
    }
    return html`<span
      class="cell target ${classMap(names)}"
      role="gridcell"
      data-day=${day}
      tabindex=${this.isDisabled ? nothing : day === stop && !outside ? 0 : -1}
      aria-label=${label}
      aria-selected=${inside && (selected || end !== null)}
      aria-current=${isToday ? 'date' : nothing}
      aria-disabled=${allowed ? nothing : 'true'}
      ><span class="date part"
        >${formatNumber(this.#language, day - firstDay(monthOf(day)) + 1)}</span
      ></span
    >`;
  }

  #renderList(view: 'months' | 'years') {
    const shown = this.#shown!;
    const [first, last] = this.#bounds();
    const { min, max } = this.#limits;
    const year = yearOf(shown);
    const items =
      view === 'months'
        ? Array.from({ length: 12 }, (_, i) => {
            const month = monthFrom(year, i);
            return {
              value: i,
              text: formatMonth(this.#language, month, { month: 'long' }),
              selected: month === shown,
              possible: month >= first && month <= last,
            };
          })
        : this.#years(min, max, year).map((value) => ({
            value,
            text: formatNumber(this.#language, value),
            selected: value === year,
            possible: true,
          }));
    const rows = this.layout === 'docked';
    return html`<div class="layer" data-view=${view} ?inert=${this.view !== view}>
      <div
        class="list ${rows ? 'rows' : 'years'}"
        role="listbox"
        aria-label=${view === 'months' ? strings.chooseMonth : strings.chooseYear}
      >
        ${items.map(
          ({ value, text, selected, possible }) =>
            html`<button
              class="${rows ? 'row' : 'year'} part"
              type="button"
              role="option"
              aria-selected=${selected}
              tabindex=${selected ? 0 : -1}
              ?disabled=${!possible}
              @click=${() => this.#choose(value)}
            >
              ${rows ? html`<span class="check">${selected ? checkIcon : nothing}</span>` : nothing}
              ${text}
            </button>`,
        )}
      </div>
    </div>`;
  }

  #years(min: Day | null, max: Day | null, shown: number) {
    const first = min === null ? Math.min(FIRST_YEAR, shown) : yearOf(monthOf(min));
    const last = max === null ? Math.max(LAST_YEAR, shown) : yearOf(monthOf(max));
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  }

  #renderScroll(): TemplateResult {
    const [from, to] = this.#window;
    const months = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const kept = this.#kept;
    if (kept !== null && kept < from) months.unshift(kept);
    if (kept !== null && kept > to) months.push(kept);
    return html`
      <div class="weekdays week" aria-hidden="true">
        ${this.#weekdays().map(
          ({ letter }, i) => html`<span id="weekday${i}" class="weekday">${letter}</span>`,
        )}
      </div>
      <div
        class="scroller"
        @scroll=${this.#scrolled}
        @click=${this.#click}
        @pointerover=${this.#over}
        @pointerleave=${this.#out}
        @focusin=${this.#focusin}
      >
        <div class="months" style="block-size: ${this.#tops.tops.at(-1)}px">
          ${repeat(
            months,
            (month) => month,
            (month) =>
              html`<section
                class="month"
                data-month=${month}
                style="inset-block-start: ${this.#topOf(month)}px"
              >
                <h3 class="subhead" aria-hidden="true">${this.#monthName(month)}</h3>
                ${this.#renderGrid(month, this.#monthName(month), true, false)}
              </section>`,
          )}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-calendar': M3eCalendar;
  }
}
