import { html, type CSSResultGroup } from 'lit';
import { define } from '../core/element.js';
import { isMoving, type MotionHandle } from '../core/motion.js';
import { NavigationPanel, type Swiped } from '../navigation-rail/navigation-panel.js';
import styles from './navigation-drawer.css';

export { M3eNavigationItem } from '../navigation-item/navigation-item.js';
export { M3eNavigationSection } from '../navigation-item/navigation-section.js';
export type { NavigationPanelVariant as NavigationDrawerVariant } from '../navigation-rail/navigation-panel.js';

/**
 * A list of destinations on a sheet at the leading edge of the window.
 *
 * The expressive update replaced it with the open `m3e-navigation-rail`, which does the same and
 * fits more window sizes. Use the drawer in products that have one already.
 *
 * ```html
 * <m3e-navigation-drawer variant="modal" value="inbox" aria-label="Main">
 *   <m3e-navigation-section label="Mail">
 *     <m3e-navigation-item value="inbox" badge="24">
 *       <m3e-icon slot="icon">inbox</m3e-icon>Inbox
 *     </m3e-navigation-item>
 *     …
 *   </m3e-navigation-section>
 * </m3e-navigation-drawer>
 * ```
 *
 * A `standard` drawer is a part of the page: put it before the content, in a row. Leave it `open`
 * if it is always there. A `modal` one opens over the page. Something else has to open it, such as
 * a menu button.
 *
 * A badge is plain text at the end of an item here. Labels that are too long are cut off.
 *
 * @slot - `m3e-navigation-item` and `m3e-navigation-section` elements, and an `m3e-divider`
 * between groups.
 *
 * @fires input - The user has chosen another destination. Cannot be cancelled.
 * @fires change - The user has chosen another destination. Cancel it to stay.
 * @fires open - The drawer starts to open.
 * @fires opened - It is open.
 * @fires close - The drawer starts to close. Can be cancelled if the user does it.
 * @fires closed - It is closed.
 *
 * @csspart panel - Everything in the drawer.
 * @csspart container - The background.
 *
 * @see https://m3.material.io/components/navigation-drawer/overview
 */
@define('m3e-navigation-drawer')
export class M3eNavigationDrawer extends NavigationPanel {
  static override styles: CSSResultGroup = [NavigationPanel.styles, styles];

  protected override get hides() {
    return true;
  }

  protected override arrange() {
    for (const item of this.items) item.setAttribute('layout', 'drawer wide fill');
    for (const section of this.querySelectorAll('m3e-navigation-section')) {
      section.setAttribute('layout', 'drawer');
    }
  }

  /** Icons and labels appear late on the sheet, but the active indicator comes along with it. */
  get #contents(): Element[] {
    return [
      ...this.items.flatMap((item) => item.contents),
      ...[...this.querySelectorAll('m3e-navigation-section')].flatMap((section) => section.heading),
      ...this.querySelectorAll(':scope > m3e-divider'),
    ];
  }

  protected override slide(on: boolean, from: Swiped): MotionHandle {
    if (!on || isMoving(this.list, 'opacity')) this.fade(this.list, on);
    else for (const part of this.#contents) this.fade(part, on);
    return super.slide(on, from);
  }

  protected override renderPanel() {
    return html`<div class="items"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-navigation-drawer': M3eNavigationDrawer;
  }
}
