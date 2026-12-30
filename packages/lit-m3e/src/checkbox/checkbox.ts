import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { define, flag } from '../core/element.js';
import { nativeMessage, type FormValue } from '../core/form-control.js';
import { isMoving } from '../core/motion.js';
import { SelectionControlElement } from '../core/selection.js';
import { StyleMotion } from '../core/style-motion.js';
import styles from './checkbox.css';

/**
 * A checkbox selects one or more items of a list, or turns an option on.
 *
 * Name it with a `<label>`, as a native checkbox. Where that is not possible, use `aria-label`.
 *
 * ```html
 * <label><m3e-checkbox name="pickles"></m3e-checkbox> Pickles</label>
 * ```
 *
 * The mark opens up from its corner, and turns into a dash and back where the state goes from
 * checked to indeterminate.
 *
 * @fires input - The user has changed the state. Cannot be cancelled.
 * @fires change - The user has changed the state. Cancel it to keep the previous state.
 *
 * @csspart surface - The round state layer.
 * @csspart box - The visible box.
 *
 * @see https://m3.material.io/components/checkbox/overview
 */
@define('m3e-checkbox')
export class M3eCheckbox extends SelectionControlElement {
  static override styles: CSSResultGroup = [SelectionControlElement.styles, styles];

  /**
   * Shows a dash, for the parent of a list in which only some items are checked. It has no effect
   * on the submitted value. A click checks the box.
   */
  @property(flag) indeterminate = false;

  /** Shows that the choice is a problem. Say in words near the checkbox what it is. */
  @property(flag) error = false;

  @query('.mark') private readonly mark!: HTMLElement | null;

  protected readonly defaultRole = 'checkbox';

  #initial = false;

  constructor() {
    super();
    new StyleMotion(this, () => this.mark, ['clip-path'], { spring: 'fast-spatial' });
  }

  protected toggle() {
    const { checked, indeterminate } = this;
    // The parent of a list that is partly checked checks all of it.
    this.checked = indeterminate || !checked;
    this.indeterminate = false;
    return () => {
      this.checked = checked;
      this.indeterminate = indeterminate;
    };
  }

  protected override validate() {
    return this.required && !this.checked
      ? { flags: { valueMissing: true }, message: nativeMessage('valueMissing', 'checkbox') }
      : null;
  }

  protected override formState(): FormValue {
    return this.indeterminate ? `${super.formState()} indeterminate` : super.formState();
  }

  override formStateRestoreCallback(state: FormValue) {
    const [checked = null, indeterminate] = typeof state === 'string' ? state.split(' ') : [];
    super.formStateRestoreCallback(checked);
    this.indeterminate = indeterminate !== undefined;
  }

  override formResetCallback() {
    super.formResetCallback();
    this.indeterminate = this.#initial;
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (!this.hasUpdated) this.#initial = this.indeterminate;
    this.setAria({
      ariaChecked: this.indeterminate ? 'mixed' : this.checked,
      ariaRequired: this.required || null,
      ariaInvalid: this.error || null,
    });
    if (this.mark && (changed.has('checked') || changed.has('indeterminate'))) {
      this.#prepareMark(this.mark, changed);
    }
  }

  /** Choose the shape a new mark starts from, or the one an old mark goes to. */
  #prepareMark(mark: HTMLElement, changed: PropertyValues<this>) {
    const before = (name: 'checked' | 'indeterminate') =>
      changed.has(name) ? changed.get(name) : this[name];
    const shown = this.checked || this.indeterminate;
    if (!shown) mark.dataset.rest = before('indeterminate') ? 'dash' : 'closing';
    // One that is still on its way out turns around from where it is.
    else if (!before('checked') && !before('indeterminate') && !isMoving(mark, 'clip-path')) {
      mark.dataset.rest = this.indeterminate ? 'dash' : 'opening';
    }
  }

  protected override render() {
    return html`<span class="reach"></span
      ><span class="surface" part="surface">
        <span class="box" part="box"><span class="mark" data-rest="opening"></span></span>
      </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-checkbox': M3eCheckbox;
  }
}
