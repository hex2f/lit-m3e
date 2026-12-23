import {
  animate,
  isMoving,
  motionSchemes,
  resolveSpring,
  stopMotion,
  type MotionHandle,
} from '../core/motion.js';
import type { Spring } from '../core/spring.js';

/**
 * How a menu opens.
 *
 * - `spread` grows away from the anchor, and the items spread out with it. Menus of buttons.
 * - `reveal` uncovers the items, which slide towards the anchor. Menus of fields.
 * - `scale` is the menu before M3 Expressive.
 * - `fade` for submenus.
 */
export type MenuMotionKind = 'spread' | 'reveal' | 'scale' | 'fade' | 'none';

export interface MenuParts {
  popup: HTMLElement;
  container: HTMLElement;
  clip: HTMLElement;
  content: HTMLElement;
  /** Groups with containers of their own. Empty if the menu has a single one. */
  groups: readonly HTMLElement[];
  rows: readonly HTMLElement[];
}

/** One property on its way from the closed to the open menu. */
interface Leg {
  element: HTMLElement;
  pseudoElement?: string;
  property: string;
  closed: string | number;
  open: string | number;
}

// Measured in the videos of the page, frame by frame. The springs that fit are the default ones.
/** Part of its height with which a menu starts. */
const START = 0.15;
/** Distance that the content of a field menu slides, as a part of the height. */
const SLIDE = { down: 0.12, up: 0.24 };

/** Moves a menu in and out. It can turn around at any point. */
export class MenuMotion {
  #legs: Leg[] = [];
  #popup: HTMLElement | null = null;
  #kind: MenuMotionKind = 'none';

  /** Whether the menu is still on its way in. */
  running = false;

  /** `up` if the menu grows upwards, away from an anchor below it. */
  enter(parts: MenuParts, kind: MenuMotionKind, up: boolean): MotionHandle | void {
    const turns = this.#moving(parts.popup);
    if (!turns) {
      this.stop();
      this.#popup = parts.popup;
      this.#kind = kind;
      this.#legs = legsOf(parts, kind, up);
    }
    if (kind === 'none') return;
    const spring = this.#spring();
    const moves = this.#legs.map(({ element, pseudoElement, property, closed, open }) =>
      animate(element, { [property]: [turns ? null : closed, open] }, { spring, pseudoElement }),
    );
    const motion = all([this.#fade(turns ? null : 0, 1), ...moves]);
    this.running = true;
    void motion.finished.then((ended) => {
      if (ended) this.running = false;
    });
    return motion;
  }

  exit(parts: MenuParts, kind: MenuMotionKind, up: boolean): MotionHandle | void {
    // In the middle of the entrance the parts are not where they belong, so keep what was measured.
    const turns = this.#moving(parts.popup);
    if (!turns) {
      this.#popup = parts.popup;
      this.#kind = kind;
      this.#legs = legsOf(parts, kind, up);
      // The baseline menu does not shrink again, and the one of a field keeps its height.
      if (kind === 'scale') this.#legs = [];
      if (kind === 'reveal')
        this.#legs = this.#legs.filter(({ element }) => element === parts.content);
    }
    if (kind === 'none') return;
    const spring = this.#spring();
    for (const { element, pseudoElement, property, closed, open } of this.#legs)
      animate(element, { [property]: [turns ? null : open, closed] }, { spring, pseudoElement });
    // Nothing is left to see after the fade.
    return this.#fade(null, 0);
  }

  /** Show the menu at its place at once. */
  stop() {
    this.running = false;
    if (this.#popup) stopMotion(this.#popup);
    for (const { element } of this.#legs) stopMotion(element);
    this.#legs = [];
    this.#popup = null;
  }

  #moving(popup: HTMLElement) {
    return this.#popup === popup && isMoving(popup, 'opacity');
  }

  #spring(): Spring {
    return this.#kind === 'scale'
      ? motionSchemes.standard['fast-spatial']
      : resolveSpring(this.#popup!, 'default-spatial');
  }

  #fade(from: number | null, to: number) {
    return animate(
      this.#popup!,
      { opacity: [from, to] },
      { spring: 'default-effects', essential: true },
    );
  }
}

const all = (handles: MotionHandle[]): MotionHandle => ({
  finished: Promise.all(handles.map(({ finished }) => finished)).then((ends) =>
    ends.every(Boolean),
  ),
  cancel: () => handles.forEach((handle) => handle.cancel()),
});

function legsOf(parts: MenuParts, kind: MenuMotionKind, up: boolean): Leg[] {
  if (kind === 'spread') return spread(parts, up);
  if (kind === 'reveal') return reveal(parts, up);
  if (kind === 'scale')
    return [{ element: parts.container, property: 'scale', closed: '0.8 0.8', open: '1 1' }];
  return [];
}

/** The edge of the container that moves, and the content that is cut off there. */
function edge({ container, clip, groups }: MenuParts, closed: number, up: boolean): Leg[] {
  if (groups.length) return [];
  const corner = parseFloat(getComputedStyle(clip).borderTopLeftRadius) || 0;
  const inset = (far: number) =>
    `inset(${up ? far : 0}px 0px ${up ? 0 : far}px 0px round ${corner}px)`;
  const property = up ? 'top' : 'bottom';
  return [
    { element: container, pseudoElement: '::before', property, closed, open: 0 },
    { element: clip, property: 'clip-path', closed: inset(closed), open: inset(0) },
  ];
}

function spread(parts: MenuParts, up: boolean): Leg[] {
  const box = parts.container.getBoundingClientRect();
  const anchored = up ? box.bottom : box.top;
  const away = 1 - START;
  const legs = edge(parts, box.height * away, up);
  for (const element of parts.groups) {
    const { top, bottom } = element.getBoundingClientRect();
    for (const pseudoElement of ['::before', '::after']) {
      legs.push(
        {
          element,
          pseudoElement,
          property: 'top',
          closed: (anchored - top) * away,
          open: 0,
        },
        {
          element,
          pseudoElement,
          property: 'bottom',
          closed: (bottom - anchored) * away,
          open: 0,
        },
      );
    }
  }
  // The text keeps its size. Only the places of the items spread out.
  for (const element of parts.rows) {
    const { top, bottom, height } = element.getBoundingClientRect();
    if (!height || bottom < box.top || top > box.bottom) continue;
    const shift = (anchored - (top + bottom) / 2) * away;
    legs.push({ element, property: 'translate', closed: `0px ${shift}px`, open: '0px 0px' });
  }
  return legs;
}

function reveal(parts: MenuParts, up: boolean): Leg[] {
  const height = parts.container.offsetHeight;
  const shift = up ? -height * SLIDE.up : height * SLIDE.down;
  return [
    ...edge(parts, height, up),
    { element: parts.content, property: 'translate', closed: `0px ${shift}px`, open: '0px 0px' },
  ];
}
