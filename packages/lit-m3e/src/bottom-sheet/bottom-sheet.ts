import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { drag } from '../core/drag.js';
import { define, flag, option } from '../core/element.js';
import { reachable } from '../core/focus.js';
import { closeIcon, keyboardArrowDownIcon } from '../core/icons.js';
import {
  animate,
  isMoving,
  prefersReducedMotion,
  startMotion,
  stopMotion,
  takeMotion,
  transition,
  type MotionHandle,
} from '../core/motion.js';
import { arrival, followKeyboard, OverlayElement, together } from '../core/overlay.js';
import { SizeObserver } from '../core/sizes.js';
import { SlotController } from '../core/slots.js';
import { strings } from '../core/strings.js';
import '../icon-button/icon-button.js';
import styles from './bottom-sheet.css';

export type { CloseReason, OverlayEvent } from '../core/overlay.js';

/** `modal` blocks the page, `standard` lies on it and leaves it usable. */
export type BottomSheetVariant = 'modal' | 'standard';

/** A height at which the sheet rests. */
interface Stop {
  name: string;
  height: number;
}

interface Touch {
  id: number;
  x: number;
  y: number;
  start: number;
  /** It began in the part that always drags. */
  grip: boolean;
  /** Who follows it. Not known before it has moved. */
  owner: 'browser' | 'sheet' | null;
  samples: { t: number; y: number }[];
  /** Exact place of the content. The browser rounds it. */
  scroll: number;
}

/** Opacity of the scrim, from the scrim style. */
const SCRIM = 0.32;
/** The corners and the handle change over this distance. It is the margin above the sheet. */
const TURN = 72;
/** The upper part of the sheet that always drags it. From the measurements. */
const GRIP = 48;
/** How far a flick carries, in seconds of its speed. */
const CARRY = 0.35;
/** How much of a pull over its end is left at the start. */
const PULL = 0.25;
/** Room for the shadow when it is out of sight. */
const SHADOW = 16;
/** Speed that is left of a scroll after a second, as an exponent. The feel of a native scroll. */
const FRICTION = 3;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The further it is pulled over its end, the harder it gets. */
const band = (distance: number, size: number) =>
  distance <= 0 ? 0 : (1 - 1 / ((distance * PULL) / size + 1)) * size;

/** How far it was pulled to be there. */
const unband = (distance: number, size: number) =>
  distance <= 0 ? 0 : ((1 / (1 - Math.min(0.9, distance / size)) - 1) * size) / PULL;

/** Whether something between a touch and the sheet can still scroll in that direction. */
function scrolls(path: EventTarget[], end: Element, down: boolean): boolean {
  for (const node of path) {
    if (node === end) return false;
    if (!(node instanceof Element)) continue;
    const more = node.scrollHeight - node.clientHeight;
    if (more <= 1 || !/auto|scroll/.test(getComputedStyle(node).overflowY)) continue;
    if (down ? node.scrollTop > 0 : node.scrollTop < more - 1) return true;
  }
  return false;
}

const isText = (node: EventTarget) =>
  node instanceof Element && node.matches('input, textarea, select, [contenteditable]');
const isRange = (node: EventTarget) => node instanceof HTMLInputElement && node.type === 'range';

/**
 * A surface at the bottom edge with secondary content or actions, for phones and small tablets. In
 * larger windows a side sheet does the same.
 *
 * It rests at one or several heights, given in `detents`. People drag it by its upper part or by
 * its content, and a flick carries on: up to the next height, or down and away. The drag handle is
 * a button that steps through the heights, for the keyboard and for everybody who cannot drag.
 *
 * A sheet that covers part of the page only, and does not block it, is `standard`. It stays inside
 * of the nearest ancestor with `contain: layout` or a transform, and otherwise in the window.
 *
 * ```html
 * <m3e-bottom-sheet label="Share" detents="half full">…</m3e-bottom-sheet>
 * ```
 *
 * @slot - Content. It scrolls if it is higher than the sheet.
 * @slot header - Stays above the content, for example a title or a search field.
 *
 * @fires open - It starts to open.
 * @fires opened - It is open and at rest.
 * @fires close - It is about to close. Can be cancelled, unless a script closes it.
 * @fires closed - It has disappeared.
 * @fires detentchange - The user has moved it to another height, see `detent`. Does not bubble.
 *
 * @csspart container - The sheet.
 * @csspart scrim - What darkens the page behind a modal sheet.
 * @csspart body - The part that scrolls.
 *
 * @cssprop --m3e-bottom-sheet-max-width - Default: 640px.
 * @cssprop --m3e-bottom-sheet-offset - Distance of a standard sheet to the bottom of the window,
 * for example the height of a navigation bar. It comes out from behind it. Default: 0px.
 * @cssprop --m3e-bottom-sheet-z-index - Of a standard sheet. Default: 1.
 *
 * @see https://m3.material.io/components/bottom-sheets/overview
 */
@define('m3e-bottom-sheet')
export class M3eBottomSheet extends OverlayElement {
  static override styles: CSSResultGroup = [OverlayElement.styles, styles];

  /** `modal` for a list of actions. `standard` if people use the sheet and the page together. */
  @property(option) variant: BottomSheetVariant = 'modal';

  /**
   * Heights at which it rests, separated by spaces:
   *
   * - `fit`: as high as the content
   * - `half`: half of the window, or less if the content is lower
   * - `full`: up to 72px below the top of the window
   * - `peek`: only the handle and the header
   * - `screen`: the whole window, as a page with a close button and without round corners
   * - `40%`, `320px`: any other height
   */
  @property() detents = 'half fit';

  /** The height it is at, one of `detents`. Empty stands for the lowest one. */
  @property(option) detent = '';

  /** Hides the drag handle. Offer another way to change the height then. */
  @property({ ...flag, attribute: 'no-handle' }) noHandle = false;

  /** Escape, a press outside and a swipe do not close it. */
  @property(flag) persistent = false;

  /** Name for screen readers. Without it the header is the name. */
  @property() label = '';

  @query('.scrim') private readonly scrim!: HTMLElement | null;
  @query('.sheet') private readonly sheet!: HTMLElement;
  @query('.surface') private readonly surface!: HTMLElement;
  @query('.clip') private readonly clip!: HTMLElement;
  @query('.top') private readonly top!: HTMLElement;
  @query('.handle') private readonly handle!: HTMLElement;
  @query('.pill') private readonly pill!: HTMLElement;
  @query('.body') private readonly body!: HTMLElement;
  @query('.inner') private readonly inner!: HTMLElement;
  @query('.content') private readonly content!: HTMLElement;

  readonly #slots = new SlotController(this);

  /*
   * At rest the sheet is as high as what is visible of it, so that its content can be scrolled at
   * any height. While it moves it has the largest height of the motion and is only translated,
   * which costs no layout.
   */
  /** Height of the sheet in the layout. */
  #height = 0;
  /** How much of that is below the edge. */
  #y = 0;
  /** Where it is, or goes. */
  #stop: Stop | null = null;
  /** Speed of the swipe that throws it away. */
  #thrown = 0;

  // A scroller at its end that grows pulls its content down. This much of it is held back.
  #slack = 0;
  #slackStart = 0;
  #slackAt = 0;

  /** The heights during a drag. */
  #held: Stop[] | null = null;
  /** Like `#y`, but without the resistance at the ends. */
  #raw = 0;
  #dragStart = 0;
  #touch: Touch | null = null;
  #coasting = 0;

  #keyboard = 0;
  #fits = false;
  #room = '';
  #initial = '';
  #release: (() => void)[] = [];
  readonly #sizes = isServer
    ? null
    : new SizeObserver(() => {
        const room = this.#room;
        this.#room = this.#measure();
        // A window of another size is not a motion.
        this.#fit(room !== this.#room);
        reachable(this.body);
      });

  protected override get modal() {
    return this.variant === 'modal';
  }

  protected override get inline() {
    return !this.modal;
  }

  protected override get dismissible() {
    return { escape: !this.persistent, outside: !this.persistent };
  }

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('closed', () => {
      this.#reset();
      this.detent = this.#initial;
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    if (this.hasUpdated && !this.isConnected) this.#reset();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.setState('page', this.detent === 'screen');
  }

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    const { sheet } = this;
    // Touches are handled apart, because they can also scroll the content.
    drag(sheet, {
      axis: 'y',
      accept: (event) => event.pointerType !== 'touch' && this.#isGrip(event, event.clientY),
      onStart: () => {
        this.#grab();
        this.#dragStart = this.#raw;
      },
      onMove: ({ dy }) => {
        this.#raw = this.#dragStart + dy;
        this.#follow();
      },
      onEnd: ({ vy }, cancelled) => this.#drop(cancelled ? 0 : vy),
    });
    sheet.addEventListener('touchstart', this.#touchStart, { passive: true });
    sheet.addEventListener('touchmove', this.#touchMove, { passive: false });
    sheet.addEventListener('touchend', this.#touchEnd);
    sheet.addEventListener('touchcancel', this.#touchEnd);
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (!this.open) return;
    if (!this.#release.length) {
      // Open from the start, as a part of the page. It does not move in.
      this.#initial = this.detent;
      this.#watch();
      this.#fit(true);
    } else if (
      changed.has('detents') ||
      (changed.has('detent') && this.#stop?.name !== this.detent)
    ) {
      this.#fit();
    }
  }

  protected override focusInside(popup: HTMLElement) {
    this.body.removeAttribute('tabindex');
    super.focusInside(popup);
    reachable(this.body);
  }

  #watch() {
    this.#unwatch();
    const popup = this.popup!;
    this.#room = this.#measure();
    this.#keyboard = 0;
    this.#sizes!.observe(popup, this.top, this.inner);
    this.#release = [
      () => this.#sizes!.disconnect(),
      followKeyboard(popup, (height) => {
        const change = height - this.#keyboard;
        this.#keyboard = height;
        // The sheet sits on the keyboard at once. Show it where it was, and let it get there.
        if (change && this.#stop) this.#fit(false, change);
      }),
    ];
  }

  #unwatch() {
    for (const stop of this.#release.splice(0)) stop();
    cancelAnimationFrame(this.#coasting);
    this.#held = null;
    this.#touch = null;
  }

  /** Back to how it is before it opens. */
  #reset() {
    const { sheet, scrim, body } = this;
    this.#unwatch();
    stopMotion(sheet);
    this.#stop = null;
    this.#y = this.#thrown = 0;
    this.#setSlack(0);
    sheet.style.translate = '';
    body.style.overflowY = '';
    if (scrim) scrim.style.opacity = '';
  }

  // Heights

  #measure() {
    const { clientWidth, clientHeight } = this.popup!;
    return `${clientWidth} ${clientHeight}`;
  }

  /** The heights in pixels, from low to high, without those that are the same. */
  #stops(): Stop[] {
    const { clientWidth, clientHeight } = this.popup!;
    const room = clientHeight - this.#keyboard;
    // The margins above the sheet, from the measurements.
    const max = room - (clientWidth > 640 ? 56 : 72);
    const top = this.top.offsetHeight;
    const content = Math.min(top + this.inner.offsetHeight, max);
    const heightOf = (name: string) => {
      if (name === 'screen') return room;
      if (name === 'full') return max;
      if (name === 'fit') return content;
      if (name === 'half') return Math.min(content, room / 2);
      if (name === 'peek') return Math.max(56, top);
      const value = parseFloat(name) || 0;
      return Math.min(content, name.endsWith('%') ? (room * value) / 100 : value);
    };
    return this.#names
      .map((name) => ({ name, height: Math.round(heightOf(name)) }))
      .toSorted((a, b) => a.height - b.height)
      .filter(({ height }, i, all) => i === 0 || height - all[i - 1]!.height > 1);
  }

  /** Whether nothing is left to scroll to once it is as high as it can be. */
  #checkRoom(stops: Stop[]) {
    const needed = this.top.offsetHeight + this.inner.offsetHeight;
    const fits = needed <= stops.at(-1)!.height + 1;
    if (fits === this.#fits) return;
    this.#fits = fits;
    this.#sizes!.change(() => this.setState('fits', fits));
  }

  get #names() {
    const names = this.detents.split(/\s+/).filter(Boolean);
    return names.length ? names : ['fit'];
  }

  /** The height that `detent` stands for. */
  #current(stops = this.#stops()): Stop {
    return stops.find(({ name }) => name === this.detent) ?? stops[0]!;
  }

  /**
   * Go where it belongs, after a change of the content, the window or the property. `shift` is how
   * far its bottom edge has just moved up.
   */
  #fit(immediately = false, shift = 0) {
    if (this.#held || !this.open || !this.popup?.clientHeight) return;
    const stop = this.#current();
    if (!immediately) {
      if (shift || stop.height !== this.#stop?.height) this.#settle(stop, undefined, shift);
      else this.#checkRoom(this.#stops());
      return;
    }
    takeMotion(this.sheet, 'translate');
    this.#stop = stop;
    this.#shape(stop.height);
    this.#rest();
  }

  /** Move to a height with a spring that takes the speed along. */
  #settle(stop: Stop, velocity?: number, shift = 0): MotionHandle {
    const { sheet, content } = this;
    this.#checkRoom(this.#stops());
    const moving = takeMotion(sheet, 'translate');
    let y = (moving?.values[1] ?? this.#y) + shift;
    const vy = velocity ?? moving?.velocities[1] ?? 0;
    this.#y = y;
    if (stop.height > this.#height) {
      y += stop.height - this.#height;
      this.#resize(stop.height);
    }
    this.#stop = stop;
    this.#y = this.#height - stop.height;
    sheet.style.translate = `0 ${this.#y}px`;
    this.#shape(stop.height, true);

    const slack = this.#slack;
    this.#slackTo(stop.height);
    if (slack !== this.#slack) {
      const start = isMoving(content, 'translate') ? null : `0px ${-slack}px`;
      animate(content, { translate: [start, `0px ${-this.#slack}px`] });
    }

    const motion = startMotion(sheet, [
      { property: 'translate', from: [0, y], velocities: [0, vy], to: `0px ${this.#y}px` },
    ]);
    motion.finished.then((ended) => {
      if (ended && !this.#held && this.open && this.#stop === stop) this.#rest();
    });
    return motion;
  }

  /** It has arrived: the layout is as high as what is visible. */
  #rest() {
    const { sheet, body, handle } = this;
    const stops = this.#stops();
    this.#checkRoom(stops);
    this.#resize(this.#stop!.height);
    this.#y = 0;
    sheet.style.translate = '';
    const slack = this.#slack;
    this.#setSlack(0);
    if (slack) body.scrollTop += slack;
    if (stops.length > 1) {
      handle.setAttribute('aria-expanded', String(this.#stop!.height === stops.at(-1)!.height));
    } else handle.removeAttribute('aria-expanded');
  }

  #resize(height: number) {
    const { sheet, body } = this;
    const visible = this.#height - this.#y;
    const before = body.scrollTop;
    this.#height = height;
    sheet.style.blockSize = `${height}px`;
    const lost = before - body.scrollTop;
    if (lost < 1) return;
    this.#slackStart = lost + this.#slack;
    this.#slackAt = visible;
    this.#setSlack(this.#slackStart);
  }

  #setSlack(slack: number) {
    this.#slack = slack;
    this.content.style.translate = slack ? `0 ${-slack}px` : '';
  }

  /** The content comes down as the sheet goes up. */
  #slackTo(visible: number) {
    if (!this.#slack) return;
    const way = clamp((visible - this.#slackAt) / Math.max(1, this.#height - this.#slackAt));
    this.#setSlack(this.#slackStart * (1 - way));
  }

  /** Corners and handle for a height. As a page it has neither. */
  #shape(visible: number, animated = false) {
    const { sheet, surface, clip, pill } = this;
    const names = this.#names;
    const room = this.popup!.clientHeight - this.#keyboard;
    const page = names.includes('screen') ? clamp((room - visible) / TURN) : 1;
    // Minimized it is square too, as in the tokens.
    const low = names.includes('peek')
      ? clamp((visible - Math.max(56, this.top.offsetHeight)) / TURN)
      : 1;
    let change = () => {
      sheet.style.setProperty('--_round', String(Math.min(page, low)));
      sheet.style.setProperty('--_handle', String(page));
    };
    if (animated) {
      for (const [element, name, spring] of [
        [pill, 'opacity', 'default-effects'],
        [clip, 'border-radius', 'default-spatial'],
        [surface, 'border-radius', 'default-spatial'],
      ] as const) {
        const inner = change;
        change = () => transition(element, [name], inner, { spring });
      }
    }
    change();
  }

  // In and out

  protected override enter() {
    const { sheet, body } = this;
    const turns = isMoving(sheet, 'translate') || isMoving(sheet, 'opacity');
    this.#watch();
    const stop = this.#current();
    if (!turns) {
      this.#initial = this.detent;
      this.#resize(stop.height);
      this.#y = stop.height + this.#keyboard + SHADOW;
      body.scrollTop = 0;
    }
    this.#dim(true);
    if (prefersReducedMotion()) {
      this.#fit(true);
      return this.#fade(true);
    }
    return this.#settle(stop);
  }

  protected override exit() {
    const { sheet } = this;
    const speed = this.#thrown;
    this.#unwatch();
    this.#stop = null;
    this.#thrown = 0;
    const dim = this.#dim(false);
    if (prefersReducedMotion()) return this.#fade(false);
    const moving = takeMotion(sheet, 'translate');
    const y = moving?.values[1] ?? this.#y;
    const vy = speed || (moving?.velocities[1] ?? 0);
    this.#y = this.#height + this.#keyboard + SHADOW;
    sheet.style.translate = `0 ${this.#y}px`;
    startMotion(sheet, [
      { property: 'translate', from: [0, y], velocities: [0, vy], to: `0px ${this.#y}px` },
    ]);
    const gone = arrival(sheet, 'default-spatial', y - this.#y, vy);
    return dim ? together(gone, dim) : gone;
  }

  #fade(open: boolean) {
    const { sheet } = this;
    const start = isMoving(sheet, 'opacity') ? null : open ? 0 : 1;
    return animate(
      sheet,
      { opacity: [start, open ? 1 : 0] },
      { spring: 'default-effects', essential: true },
    );
  }

  #dim(open: boolean) {
    const { scrim } = this;
    if (!scrim) return null;
    // A drag may have made it lighter.
    const from = scrim.style.opacity || SCRIM;
    scrim.style.opacity = '';
    const start = isMoving(scrim, 'opacity') ? null : open ? 0 : from;
    return animate(
      scrim,
      { opacity: [start, open ? SCRIM : 0] },
      { spring: 'default-effects', essential: true },
    );
  }

  // Dragging

  #isGrip(event: Event, y: number) {
    const path = event.composedPath();
    if (path.some(isText)) return false;
    if (path.includes(this.top)) return true;
    return !this.noHandle && y - this.sheet.getBoundingClientRect().top <= GRIP;
  }

  /** Take hold of it, also while it moves. */
  #grab() {
    const { sheet, content } = this;
    cancelAnimationFrame(this.#coasting);
    const stops = this.#stops();
    this.#held = stops;
    this.#y = takeMotion(sheet, 'translate')?.values[1] ?? this.#y;
    const slack = takeMotion(content, 'translate')?.values[1];
    if (slack) this.#setSlack(-slack);

    const highest = stops.at(-1)!.height;
    const visible = this.#height - this.#y;
    if (highest !== this.#height) this.#resize(highest);
    this.#y = highest - visible;
    const end = highest - stops[0]!.height;
    if (this.#y < 0) this.#raw = -unband(-this.#y, highest);
    else if (this.persistent && this.#y > end) this.#raw = end + unband(this.#y - end, highest);
    else this.#raw = this.#y;
    this.#follow();
  }

  /** Be where the finger is. */
  #follow() {
    if (!this.#held) return;
    const { sheet, scrim } = this;
    const lowest = this.#held[0]!.height;
    const size = this.#height;
    const end = size - lowest;
    const raw = this.#raw;
    if (raw < 0) this.#y = -band(-raw, size);
    else if (this.persistent && raw > end) this.#y = end + band(raw - end, size);
    else this.#y = raw;
    const visible = size - this.#y;
    sheet.style.translate = `0 ${this.#y}px`;
    this.#shape(visible);
    this.#slackTo(visible);
    if (scrim) {
      takeMotion(scrim, 'opacity');
      scrim.style.opacity = String(SCRIM * clamp(visible / lowest));
    }
  }

  /** Let go. The place and the speed decide where it goes. */
  #drop(vy: number) {
    if (!this.#held) return;
    this.#held = null;
    // Not the ones from the start of the drag: the content may have changed since then.
    const stops = this.#stops();
    const { scrim } = this;
    const aim = this.#height - this.#y - vy * CARRY;
    const nearest = (all: Stop[]) =>
      all.reduce((a, b) => (Math.abs(b.height - aim) < Math.abs(a.height - aim) ? b : a));
    const away: Stop = { name: '', height: 0 };
    if (!this.persistent && nearest([away, ...stops]) === away) {
      this.#thrown = Math.max(0, vy);
      if (this.dismiss('swipe')) return;
      this.#thrown = 0;
    }
    if (scrim?.style.opacity) {
      transition(scrim, ['opacity'], () => (scrim.style.opacity = ''), {
        spring: 'default-effects',
        essential: true,
      });
    }
    this.#go(nearest(stops), vy);
  }

  /** The user chose a height. */
  #go(stop: Stop, velocity?: number) {
    const changed = stop.name !== this.#current().name;
    this.detent = stop.name;
    this.#settle(stop, velocity);
    if (changed) this.dispatchEvent(new Event('detentchange'));
  }

  readonly #touchStart = (event: TouchEvent) => {
    cancelAnimationFrame(this.#coasting);
    if (event.touches.length !== 1) {
      this.#drop(0);
      this.#touch = null;
      return;
    }
    const { identifier, clientX, clientY } = event.touches[0]!;
    this.#touch = {
      id: identifier,
      x: clientX,
      y: clientY,
      start: clientY,
      grip: this.#isGrip(event, clientY),
      owner: event.composedPath().some(isRange) ? 'browser' : null,
      samples: [{ t: event.timeStamp, y: clientY }],
      scroll: 0,
    };
  };

  readonly #touchMove = (event: TouchEvent) => {
    const touch = this.#touch;
    if (!touch) return;
    const { clientX, clientY } = event.touches[0]!;
    if (!touch.owner) {
      const dx = Math.abs(clientX - touch.x);
      const dy = Math.abs(clientY - touch.start);
      // Too little to tell the direction.
      if (Math.max(dx, dy) < 3) return;
      if (dx > dy || event.defaultPrevented) {
        this.#touch = null;
        return;
      }
    }
    const step = clientY - touch.y;
    touch.y = clientY;
    touch.samples.push({ t: event.timeStamp, y: clientY });
    while (touch.samples.length > 2 && event.timeStamp - touch.samples[0]!.t > 80)
      touch.samples.shift();

    const { body } = this;
    if (touch.owner !== 'sheet') {
      const path = event.composedPath();
      const down = step > 0;
      const could = down || this.#height - this.#y < this.#stops().at(-1)!.height - 1;
      // Up it is the sheet first, then the content. Down it is the other way round.
      const mine = touch.owner
        ? down && !event.defaultPrevented && !path.some(isRange) && !scrolls(path, this.sheet, true)
        : touch.grip || (could && !down) || !scrolls(path, this.sheet, down);
      if (!mine) {
        touch.owner = 'browser';
        return;
      }
      // Stops a scroll of the browser that is on its way and cannot be cancelled any more.
      if (touch.owner) body.style.overflowY = 'hidden';
      touch.owner = 'sheet';
      this.#grab();
    }
    if (event.cancelable) event.preventDefault();

    // One gesture for both: the sheet up to its highest place, then the content, and back.
    let rest = step;
    if (!touch.grip) {
      const { scrollTop, scrollHeight, clientHeight } = body;
      const at = Math.abs(touch.scroll - scrollTop) < 1 ? touch.scroll : scrollTop;
      let by = 0;
      if (rest > 0) by = -Math.min(rest, at);
      else if (this.#raw + rest < 0)
        by = Math.min(
          -(Math.max(0, this.#raw) + rest),
          Math.max(0, scrollHeight - clientHeight - at),
        );
      if (by) {
        rest += by;
        touch.scroll = at + by;
        body.scrollTop = touch.scroll;
      }
    }
    this.#raw += rest;
    this.#follow();
  };

  readonly #touchEnd = (event: TouchEvent) => {
    const touch = this.#touch;
    if (!touch || event.touches.length) return;
    this.#touch = null;
    if (touch.owner !== 'sheet') return;
    const { body } = this;
    body.style.overflowY = '';
    const first = touch.samples[0]!;
    const last = touch.samples.at(-1)!;
    const seconds = (last.t - first.t) / 1000;
    const stopped = event.type === 'touchcancel' || seconds <= 0 || event.timeStamp - last.t > 80;
    const vy = stopped ? 0 : (last.y - first.y) / seconds;
    if (!touch.grip && this.#raw <= 0 && body.scrollTop > 0) {
      this.#drop(0);
      this.#coast(-vy);
    } else this.#drop(vy);
  };

  /** Go on scrolling after a gesture that began with the sheet. */
  #coast(velocity: number) {
    const { body } = this;
    let last = performance.now();
    let position = body.scrollTop;
    const step = (now: number) => {
      const seconds = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      velocity *= Math.exp(-FRICTION * seconds);
      position += velocity * seconds;
      body.scrollTop = position;
      const ended = Math.abs(body.scrollTop - position) > 1;
      if (Math.abs(velocity) > 20 && !ended) this.#coasting = requestAnimationFrame(step);
    };
    this.#coasting = requestAnimationFrame(step);
  }

  // Buttons

  /** The handle steps through the heights. With only one of them it closes the sheet. */
  readonly #next = () => {
    const stops = this.#stops();
    if (stops.length > 1) {
      const { name } = this.#current(stops);
      const at = stops.findIndex((stop) => stop.name === name);
      this.#go(stops[(at + 1) % stops.length]!);
    } else if (!this.persistent) this.dismiss('action');
  };

  readonly #keydown = (event: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const stops = this.#stops();
    const { name } = this.#current(stops);
    const stop = stops[stops.findIndex((other) => other.name === name) + by];
    if (stop) this.#go(stop);
  };

  /** The button of the page: a modal one closes, a standard one becomes a sheet again. */
  readonly #leavePage = () => {
    const lower = this.#stops().findLast(({ name }) => name !== 'screen');
    if (this.modal || !lower) this.dismiss('action');
    else this.#go(lower);
  };

  protected override render() {
    const { modal } = this;
    const header = this.#slots.has('header');
    const names = this.#names;
    const page = names.includes('screen');
    const collapses = !modal && names.length > 1;
    const label = this.label || this.ariaLabel;
    return html`<dialog
      class="popup"
      aria-label=${label || nothing}
      aria-labelledby=${!label && header ? 'header' : nothing}
    >
      ${modal ? html`<div class="scrim" part="scrim"></div>` : nothing}
      <div class="sheet" part="container">
        <div class="surface"></div>
        <div class="clip">
          <div class="top">
            <div class="grip" ?hidden=${this.noHandle}>
              <button
                class="handle"
                type="button"
                aria-label=${strings.dragHandle}
                @click=${this.#next}
                @keydown=${this.#keydown}
              >
                <span class="pill"></span>
              </button>
            </div>
            <div class="header" ?hidden=${!header && !page}>
              ${
                page
                  ? html`<div class="leave">
                      <m3e-icon-button
                        variant="standard"
                        aria-label=${collapses ? strings.collapse : strings.close}
                        @click=${this.#leavePage}
                        >${collapses ? keyboardArrowDownIcon : closeIcon}</m3e-icon-button
                      >
                    </div>`
                  : nothing
              }
              <div id="header" class="title"><slot name="header"></slot></div>
            </div>
          </div>
          <div class="body" part="body">
            <div class="inner">
              <div class="content"><slot></slot></div>
            </div>
          </div>
        </div>
      </div>
    </dialog>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-bottom-sheet': M3eBottomSheet;
  }
}
