interface Point {
  x: number;
  y: number;
}

/** Room above and below the submenu, for a hand that is not steady. */
const TOLERANCE = 16;

const side = (p: Point, a: Point, b: Point) =>
  (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

function within(p: Point, a: Point, b: Point, c: Point) {
  const sides = [side(p, a, b), side(p, b, c), side(p, c, a)];
  return sides.every((s) => s >= 0) || sides.every((s) => s <= 0);
}

/**
 * Tells whether the pointer is on its way to an open submenu. The straight way there crosses other
 * items, which must not take over.
 */
export class HoverPath {
  #start: Point | null = null;

  /** The pointer is on the item of the submenu. The way begins here. */
  leaveFrom(event: PointerEvent) {
    this.#start = { x: event.clientX, y: event.clientY };
  }

  reset() {
    this.#start = null;
  }

  /** Whether the pointer is between the start and the near side of the submenu. */
  leadsTo(submenu: DOMRect, event: PointerEvent): boolean {
    const start = this.#start;
    if (!start) return false;
    const near = start.x < submenu.left + submenu.width / 2 ? submenu.left : submenu.right;
    return within(
      { x: event.clientX, y: event.clientY },
      // One pixel back, so that the first move is inside as well.
      { x: start.x + Math.sign(start.x - near), y: start.y },
      { x: near, y: submenu.top - TOLERANCE },
      { x: near, y: submenu.bottom + TOLERANCE },
    );
  }
}
