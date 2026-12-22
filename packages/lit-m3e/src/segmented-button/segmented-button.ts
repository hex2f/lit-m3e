import type { CSSResultGroup, PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { ButtonSetElement } from '../button-group/button-set.js';
import { define, option } from '../core/element.js';
import styles from './segmented-button.css';

export { M3eSegment } from './segment.js';
import './segment.js';

export type SegmentedButtonSelection = 'single' | 'multiple';
export type SegmentedButtonDensity = 0 | -1 | -2 | -3;

/**
 * Two to five joined segments for choosing options, switching views or sorting.
 *
 * The design system does not recommend it for new products: a connected `m3e-button-group` does the
 * same with the look of today.
 *
 * The segments fire `input` and `change`, which bubble through it.
 *
 * ```html
 * <m3e-segmented-button aria-label="View">
 *   <m3e-segment value="day" selected>Day</m3e-segment>
 *   <m3e-segment value="week">Week</m3e-segment>
 * </m3e-segmented-button>
 * ```
 *
 * @slot - `m3e-segment` elements.
 *
 * @see https://m3.material.io/components/segmented-buttons/overview
 */
@define('m3e-segmented-button')
export class M3eSegmentedButton extends ButtonSetElement {
  static override styles: CSSResultGroup = styles;

  /** Whether one or any number of segments can be selected. */
  @property(option) selection: SegmentedButtonSelection = 'single';

  /** Height, from `0` (40px) to `-3` (28px). */
  @property({ ...option, type: Number }) density: SegmentedButtonDensity = 0;

  protected override get groupRole() {
    return 'group';
  }

  protected override get itemRole() {
    return this.selection === 'single' ? 'radio' : 'checkbox';
  }

  protected override adopt() {}

  protected override render() {
    return this.renderSlot();
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has('selection')) this.adoptAll();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-segmented-button': M3eSegmentedButton;
  }
}
