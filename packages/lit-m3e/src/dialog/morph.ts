import { lookOf, surfaceOf } from '../core/layout.js';
import { animate, isMoving, type MotionHandle, type MotionOptions } from '../core/motion.js';
import { together } from '../core/overlay.js';

/**
 * Container transform between an element and a container whose surface lies behind its content. All
 * four edges of the surface move, so its shadow and corners stay whole, and the content stays at
 * its top, uncovered as it grows.
 */
export function morph(
  surface: HTMLElement,
  content: HTMLElement,
  origin: HTMLElement,
  open: boolean,
  options: MotionOptions,
): MotionHandle {
  const box = surface.parentElement!.getBoundingClientRect();
  const from = surfaceOf(origin).getBoundingClientRect();
  const look = lookOf(origin);
  const style = getComputedStyle(surface);
  const radius = parseFloat(style.borderTopLeftRadius);

  const top = from.top - box.top;
  const right = box.right - from.right;
  const bottom = box.bottom - from.bottom;
  const left = from.left - box.left;
  // Seen from the content, which moves along with the top edge and stays centred.
  const side = (left + right) / 2;
  const small = `inset(0px ${side}px ${bottom + top}px ${side}px round ${look.radius}px)`;
  const whole = `inset(0px 0px 0px 0px round ${radius}px)`;
  const away = `${(left - right) / 2}px ${top}px`;

  const turns = isMoving(surface, 'top');
  const way = <T extends string | number>(start: T, end: T): [T | null, T] =>
    open ? [turns ? null : start, end] : [turns ? null : end, start];
  if (look.color !== 'rgba(0, 0, 0, 0)') {
    animate(
      surface,
      { backgroundColor: way(look.color, style.backgroundColor) },
      { spring: 'default-effects', delay: options.delay },
    );
  }
  return together(
    animate(
      surface,
      {
        top: way(top, 0),
        right: way(right, 0),
        bottom: way(bottom, 0),
        left: way(left, 0),
        borderRadius: way(`${look.radius}px`, `${radius}px`),
      },
      options,
    ),
    animate(content, { clipPath: way(small, whole), translate: way(away, '0px 0px') }, options),
  );
}
