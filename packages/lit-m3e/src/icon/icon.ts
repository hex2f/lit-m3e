import { html, isServer, type CSSResultGroup } from 'lit';
import { property } from 'lit/decorators.js';
import { define, flag, M3eElement } from '../core/element.js';
import styles from './icon.css';

/**
 * A symbol from the Material Symbols font, or an SVG of your own.
 *
 * ```html
 * <m3e-icon>favorite</m3e-icon>
 * <m3e-icon><svg viewBox="0 0 24 24">…</svg></m3e-icon>
 * ```
 *
 * Load the font on the page: *Material Symbols Rounded*, Outlined or Sharp, with the axis `FILL`.
 * Icons in selected controls fill on their own.
 *
 * Icons are hidden from screen readers, unless they have an `aria-label`.
 *
 * @slot - Name of the symbol, or an SVG.
 *
 * @cssprop [--m3e-icon-size=24px] - Size. The strokes adapt to it.
 * @cssprop [--m3e-icon-fill=0] - From 0, outlined, to 1, filled.
 * @cssprop [--m3e-icon-weight=400] - Stroke weight from 100 to 700. Match the text next to it.
 * @cssprop [--m3e-icon-grade=0] - Fine thickness. -25 suits light icons on dark.
 * @cssprop [--m3e-icon-font='Material Symbols Rounded'] - Font family.
 *
 * @see https://m3.material.io/styles/icons/overview
 */
@define('m3e-icon')
export class M3eIcon extends M3eElement {
  static override styles: CSSResultGroup = styles;

  /** Shows the filled version. */
  @property(flag) filled = false;

  /** Mirrors the icon in right-to-left layouts. For arrows and other icons with a direction. */
  @property(flag) mirror = false;

  override connectedCallback() {
    super.connectedCallback();
    if (isServer) return;
    // Page translation would turn the name of the symbol into another word.
    this.translate = false;
    this.setAria(this.ariaLabel ? { role: 'img' } : { ariaHidden: true });
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-icon': M3eIcon;
  }
}
