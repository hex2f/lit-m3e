// For groups of buttons that move into a menu when they have no room.
import { nothing } from 'lit';

/** The length of a row of elements with a gap between them. */
export const lengthOf = (sizes: readonly number[], gap: number) =>
  Math.max(
    0,
    sizes.reduce((sum, size) => sum + size + gap, -gap),
  );

/**
 * How many of the buttons have room, if there is a button for the others after them. The first one
 * always stays.
 */
export function fitting(widths: readonly number[], gap: number, more: number, room: number) {
  // Half a pixel for rounded sizes.
  if (lengthOf(widths, gap) <= room + 0.5) return widths.length;
  let count = widths.length - 1;
  while (count > 1 && lengthOf([...widths.slice(0, count), more], gap) > room + 0.5) count--;
  return count;
}

const ICON = 'm3e-icon, svg, img';

/** The name of a button, without its badge and the letters that make up its icon. */
export function labelOf(button: Element): string {
  const label = button.getAttribute('aria-label');
  if (label) return label;
  const copy = button.cloneNode(true) as Element;
  for (const other of copy.querySelectorAll(`${ICON}, m3e-badge`)) other.remove();
  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

const icons = new WeakMap<Element, Element>();

/** A copy of the icon of a button, for a menu item. */
export function iconOf(button: Element): Element | typeof nothing {
  const icon = [...button.querySelectorAll(ICON)].find(({ slot }) => slot !== 'selected-icon');
  if (!icon) return nothing;
  let copy = icons.get(icon);
  if (!copy) {
    copy = icon.cloneNode(true) as Element;
    copy.slot = 'icon';
    copy.removeAttribute('id');
    icons.set(icon, copy);
  }
  return copy;
}
