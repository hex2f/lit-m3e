import { M3eMenuItem } from './menu-item.js';

/** The children, also those that the page put into a slot of an element around the menu. */
export const childrenOf = (root: Element): Element[] =>
  root instanceof HTMLSlotElement ? root.assignedElements({ flatten: true }) : [...root.children];

/** The items below an element in order, also the ones in groups, without the ones in submenus. */
export function* itemsIn(root: Element): Generator<M3eMenuItem> {
  for (const child of childrenOf(root)) {
    if (child instanceof M3eMenuItem) yield child;
    else if (child.slot !== 'submenu') yield* itemsIn(child);
  }
}
