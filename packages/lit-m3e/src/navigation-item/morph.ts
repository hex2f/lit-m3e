import { animate, startMotion, takeMotion } from '../core/motion.js';

/** Milliseconds until the label appears beside the icon, where the indicator first has to grow. */
const LABEL_DELAY = 90;

const FONT = [
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStretch',
  'lineHeight',
  'letterSpacing',
  'color',
  'textAlign',
] as const;

const boxOf = (element: Element) => element.getBoundingClientRect();
const opacityOf = (element: Element) => parseFloat(getComputedStyle(element).opacity);

type Motion = ReturnType<typeof takeMotion>;

/**
 * An item on its way from one layout to another: the label goes from below the icon to beside it,
 * and the indicator from a small pill to one around both.
 *
 * The item is in its final layout at once. The indicator changes its size, the icon glides, and the
 * label does not travel: it fades at its old place and appears at the new one, so no text is ever
 * squeezed. Everything can turn around at any time.
 *
 * Reading and writing are apart, so that many items cause one layout only.
 */
export class ItemMorph {
  readonly #link: HTMLElement;
  readonly #shape: HTMLElement;
  readonly #glyph: HTMLElement;
  readonly #label: HTMLElement;
  /** The badge beside the label, where the layout has one. */
  readonly #badge: HTMLElement | null;
  readonly #before: { shape: DOMRect; glyph: DOMRect; label: DOMRect; badge: DOMRect | null };
  readonly #look: Partial<Record<(typeof FONT)[number], string>> = {};
  /** How much of the label at the old and of the one at the new place is visible. */
  readonly #opacity: number;
  #ghostly = 0;
  #edges: Motion;
  #offset: Motion;
  #after!: { link: DOMRect; shape: DOMRect; glyph: DOMRect; label: DOMRect };

  constructor(link: HTMLElement) {
    this.#link = link;
    this.#shape = link.querySelector('.shape')!;
    this.#glyph = link.querySelector('.glyph')!;
    this.#label = link.querySelector('.label')!;
    this.#badge = link.querySelector('.end m3e-badge');
    const text = link.querySelector('.text')!;
    this.#before = {
      shape: boxOf(this.#shape),
      glyph: boxOf(this.#glyph),
      label: boxOf(text),
      badge: this.#badge?.checkVisibility({ visibilityProperty: true }) ? boxOf(this.#badge) : null,
    };
    // Clipped away where only screen readers get it.
    const isShown = getComputedStyle(this.#label).clipPath === 'none';
    this.#opacity = isShown ? opacityOf(this.#label) : 0;
    const ghost = link.querySelector('.ghost');
    if (ghost) this.#ghostly = opacityOf(ghost);
    const style = getComputedStyle(text);
    for (const name of FONT) this.#look[name] = style[name];
  }

  /** Stop what is moving, so that the new layout can be seen. */
  hold() {
    this.#edges = takeMotion(this.#shape, 'inset');
    this.#offset = takeMotion(this.#glyph, 'translate');
    takeMotion(this.#label, 'opacity');
    for (const ghost of this.#link.querySelectorAll('.ghost')) ghost.remove();
  }

  /** The new layout is in place. */
  measure() {
    this.#after = {
      link: boxOf(this.#link),
      shape: boxOf(this.#shape),
      glyph: boxOf(this.#glyph),
      label: boxOf(this.#link.querySelector('.text')!),
    };
  }

  play() {
    const { shape, glyph, label } = this.#before;
    const { link, ...after } = this.#after;
    if (!after.shape.width) return;
    startMotion(this.#shape, [
      {
        property: 'inset',
        from: [
          shape.top - after.shape.top,
          after.shape.right - shape.right,
          after.shape.bottom - shape.bottom,
          shape.left - after.shape.left,
        ],
        velocities: this.#edges?.velocities,
        to: '0px 0px 0px 0px',
      },
    ]);
    startMotion(
      this.#glyph,
      [
        {
          property: 'translate',
          from: [
            (glyph.left + glyph.right - after.glyph.left - after.glyph.right) / 2,
            glyph.top - after.glyph.top,
          ],
          velocities: this.#offset?.velocities,
          to: '0px 0px',
        },
      ],
      { sync: true },
    );
    this.#swapLabel(label, link, after.shape.width > shape.width);
  }

  #swapLabel(old: DOMRect, link: DOMRect, grows: boolean) {
    const text = document.createElement('span');
    text.textContent = labelOf(this.#link);
    Object.assign(text.style, this.#look);
    if (this.#opacity) this.#leave(text, old, link);
    const { badge } = this.#before;
    if (badge) this.#leave(this.#badge!.cloneNode(true) as HTMLElement, badge, link);
    // On the way back the label is still there, as the ghost of the first change.
    animate(
      this.#label,
      { opacity: [this.#ghostly, 1] },
      {
        spring: 'default-effects',
        delay: grows && this.#ghostly < 0.1 ? LABEL_DELAY : 0,
        essential: true,
      },
    );
  }

  /** Leave a copy at the old place, which fades. */
  #leave(ghost: HTMLElement, old: DOMRect, link: DOMRect) {
    ghost.classList.add('ghost');
    ghost.ariaHidden = 'true';
    Object.assign(ghost.style, {
      left: `${old.left - link.left}px`,
      top: `${old.top - link.top}px`,
      // Rounded up, so that the text does not break where it did not before.
      width: `${Math.ceil(old.width)}px`,
    });
    this.#link.append(ghost);
    animate(
      ghost,
      { opacity: [this.#opacity, 0] },
      { spring: 'fast-effects', essential: true },
    ).finished.then(() => ghost.remove());
  }
}

/** The text in the label, without the badge. */
function labelOf(link: HTMLElement): string {
  const slot = link.querySelector<HTMLSlotElement>('.text slot')!;
  return slot
    .assignedNodes({ flatten: true })
    .map((node) => node.textContent)
    .join('')
    .trim();
}

/**
 * Remember where the parts of all items are. The function that comes back takes the change of the
 * layout, and lets the parts move to where they are then.
 */
export function morphItems(items: readonly { beginMorph?(): ItemMorph | null }[]) {
  const morphs = items
    .map((item) => item.beginMorph?.())
    .filter((morph): morph is ItemMorph => Boolean(morph));
  return (change: () => void) => {
    for (const morph of morphs) morph.hold();
    change();
    for (const morph of morphs) morph.measure();
    for (const morph of morphs) morph.play();
  };
}
