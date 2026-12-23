import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { drag, type DragMove } from '../core/drag.js';
import { define, option } from '../core/element.js';
import { nativeMessage } from '../core/form-control.js';
import { closeIcon } from '../core/icons.js';
import { currentMotion, startMotion, stopMotion, takeMotion } from '../core/motion.js';
import { SelectionControlElement } from '../core/selection.js';
import { SlotController } from '../core/slots.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './switch.css';

export type SwitchIcons = 'none' | 'selected' | 'both';

/** Speed in pixels per second from which the direction of a drag decides, and not its end. */
const FLING = 100;

/**
 * How fast the handle starts to stretch, for each pixel that it has to go. Half way it is a fifth
 * wider and a fifth lower than at rest, as in the videos of the guidelines.
 */
const STRETCH = 8;

/**
 * A switch turns a single setting on or off, at once.
 *
 * Name it with a `<label>`. Where that is not possible, use `aria-label`.
 *
 * ```html
 * <label>Wi-Fi <m3e-switch checked></m3e-switch></label>
 * ```
 *
 * The handle can be dragged as well as tapped. It grows while it is pressed, stretches on its way,
 * and swings towards the end of the track before it comes to rest.
 *
 * @slot selected-icon - Icon while it is on, in place of the check mark. For `icons="selected"` and
 * `icons="both"`. It has to mean "on".
 * @slot unselected-icon - Icon while it is off, in place of the cross. For `icons="both"`.
 *
 * @fires input - The user has changed the state. Cannot be cancelled.
 * @fires change - The user has changed the state. Cancel it to keep the previous state.
 *
 * @csspart track - The track.
 * @csspart handle - The handle.
 *
 * @see https://m3.material.io/components/switch/overview
 */
@define('m3e-switch')
export class M3eSwitch extends SelectionControlElement {
  static override styles: CSSResultGroup = [SelectionControlElement.styles, styles];

  /** Icons in the handle: none, only while it is on, or in both states. */
  @property(option) icons: SwitchIcons = 'none';

  /** What the switch looks like. Differs from `checked` while the handle is dragged. */
  @state() private on = false;

  @query('.handle') private readonly handle!: HTMLElement | null;
  @query('.knob') private readonly knob!: HTMLElement | null;

  protected readonly defaultRole = 'switch';

  readonly #slots = new SlotController(this);

  readonly #size = this.#motion('.knob', 'clip-path');

  /** Place of the handle when a drag has begun, in pixels from the start of the track. */
  #from = 0;
  #dragged = false;
  /** Let go after a drag, and on the way to one of the ends. */
  #thrown = false;
  #stopDrag: (() => void) | undefined;

  constructor() {
    super();
    this.#motion('.surface', 'translate');
    this.#motion('.handle', 'translate');
    this.#motion('.check', 'clip-path');
    this.#motion('.mark.on', 'rotate', 'scale');
    this.#motion('.mark.off', 'rotate', 'scale');
  }

  #motion(selector: string, ...properties: string[]) {
    return new StyleMotion(this, () => this.renderRoot.querySelector(selector), properties, {
      spring: 'fast-spatial',
    });
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#stopDrag = drag(this, {
      axis: 'x',
      accept: () => !this.isDisabled,
      onStart: () => this.#dragStart(),
      onMove: (move) => this.#place(this.#position(move)),
      onEnd: (move, cancelled) => this.#dragEnd(move, cancelled),
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stopDrag?.();
    if (this.#dragged) this.#release();
    this.on = this.checked;
  }

  protected override pressedChanged(pressed: boolean) {
    this.#size.run(() => super.pressedChanged(pressed));
  }

  protected override isActivationKey(key: string) {
    return key === ' ' || key === 'Enter';
  }

  protected toggle() {
    const { checked } = this;
    this.checked = !checked;
    return () => {
      this.checked = checked;
    };
  }

  protected override validate() {
    return this.required && !this.checked
      ? { flags: { valueMissing: true }, message: nativeMessage('valueMissing', 'checkbox') }
      : null;
  }

  /** Signed distance between both ends of the way of the handle. */
  get #travel() {
    const { offsetWidth, offsetHeight } = this.renderRoot.querySelector<HTMLElement>('.track')!;
    return (offsetWidth - offsetHeight) * (this.matches(':dir(rtl)') ? -1 : 1);
  }

  get #moving() {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.handle, .surface')];
  }

  #dragStart() {
    // Take hold of the handle where it is, also if it is on its way.
    const x = currentMotion(this.handle!, 'translate')?.values[0];
    this.#from = x ?? (this.checked ? this.#travel : 0);
    this.#dragged = true;
    for (const part of this.#moving) stopMotion(part, 'translate');
  }

  #position({ dx }: DragMove) {
    const travel = this.#travel;
    const x = this.#from + dx;
    return Math.min(Math.max(x, Math.min(0, travel)), Math.max(0, travel));
  }

  #place(x: number) {
    for (const part of this.#moving) part.style.translate = `${x}px`;
    this.on = x / this.#travel > 0.5;
  }

  #dragEnd(move: DragMove, cancelled: boolean) {
    const travel = this.#travel;
    const x = this.#position(move);
    const flung = Math.abs(move.vx) > FLING;
    const on = cancelled
      ? this.checked
      : flung
        ? Math.sign(move.vx) === Math.sign(travel)
        : x / travel > 0.5;
    this.#release();
    for (const part of this.#moving) {
      startMotion(
        part,
        [
          {
            property: 'translate',
            from: [x, 0],
            velocities: [cancelled ? 0 : move.vx, 0],
            to: `${on ? travel : 0}px 0px`,
          },
        ],
        { spring: 'fast-spatial' },
      );
    }
    this.on = on;
    if (on !== this.checked) this.change();
    this.on = this.checked;
    this.#thrown = true;
    this.requestUpdate();
  }

  /**
   * Stretch the handle in the direction of its way. The speed of a spring on its way is what the
   * same spring does at rest when it gets a push. So with a push for the distance, the handle is
   * as wide as it is fast, also if it turns around in the middle.
   */
  #stretch() {
    const { handle, knob } = this;
    const way = handle && currentMotion(handle, 'translate');
    if (!way || !knob) return;
    const push = STRETCH * Math.abs(way.values[0]! - (this.on ? this.#travel : 0));
    const now = takeMotion(knob, 'clip-path');
    const to = getComputedStyle(knob).clipPath;
    // From above and below, from the sides, and the rounding.
    const end = to.match(/[\d.]+/g)!.map(Number);
    const velocities = end.map((_, i) => {
      const own = i === end.length - 1 ? 0 : i % 2 ? -push : push;
      return own + (now?.velocities[i] ?? 0);
    });
    startMotion(knob, [{ property: 'clip-path', from: now?.values ?? end, velocities, to }], {
      spring: 'fast-spatial',
    });
  }

  #release() {
    this.#dragged = false;
    for (const part of this.#moving) part.style.removeProperty('translate');
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (changed.has('checked') && !this.#dragged) this.on = this.checked;
    this.setAria({ ariaChecked: this.checked, ariaRequired: this.required || null });
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    // While it is dragged, the finger moves it.
    if (!this.#dragged && (this.#thrown || (changed as PropertyValues).has('on'))) this.#stretch();
    this.#thrown = false;
  }

  protected override render() {
    const { on } = this;
    const both = this.icons === 'both';
    const drawn = !this.#slots.has('selected-icon');
    return html`<span class="reach"></span
      ><span class=${classMap({ root: true, on, 'with-icon': both })}>
        <span class="track" part="track"></span>
        <span class="surface"></span>
        <span class="stage">
          <span class="handle" part="handle">
            <span class="knob"></span>
            ${
              both
                ? html`<span class=${classMap({ mark: true, off: true, shown: !on })}>
                    <slot name="unselected-icon">${closeIcon}</slot>
                  </span>`
                : nothing
            }
            ${
              this.icons === 'none'
                ? nothing
                : html`<span class=${classMap({ mark: true, on: true, shown: on, drawn })}>
                    <slot name="selected-icon"><span class="check"></span></slot>
                  </span>`
            }
          </span>
        </span>
      </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-switch': M3eSwitch;
  }
}
