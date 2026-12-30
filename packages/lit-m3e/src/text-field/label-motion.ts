import { startMotion, takeMotion } from '../core/motion.js';

/** Where the text of the label is, measured from the start of the field. */
interface Place {
  start: number;
  middle: number;
  size: number;
}

/**
 * Moves the label between its two places. In both it has its real font, and nothing is scaled, so
 * the text is as sharp as any other. Only on the way it is the new text in the old size.
 */
export function moveLabel(label: HTMLElement, field: HTMLElement, change: () => void) {
  const rtl = getComputedStyle(field).direction === 'rtl';
  const measure = (): Place => {
    const box = label.getBoundingClientRect();
    const around = field.getBoundingClientRect();
    return {
      start: rtl ? around.right - box.right : box.left - around.left,
      middle: (box.top + box.bottom) / 2 - around.top,
      size: parseFloat(getComputedStyle(label).fontSize),
    };
  };
  // Without the motion, the box is where the layout has it.
  const moved = takeMotion(label, 'translate');
  const scaled = takeMotion(label, 'scale');
  const before = measure();
  change();
  if (!label.isConnected) return;
  const after = measure();
  const sign = rtl ? -1 : 1;
  const [x = 0, y = 0] = moved?.values ?? [];
  const ratio = before.size / after.size;
  const scale = (scaled?.values[0] ?? 1) * ratio;
  const swelling = (scaled?.velocities[0] ?? 0) * ratio;
  startMotion(
    label,
    [
      {
        property: 'translate',
        from: [(before.start - after.start) * sign + x, before.middle - after.middle + y],
        velocities: moved?.velocities,
        to: '0px 0px',
      },
      { property: 'scale', from: [scale, scale], velocities: [swelling, swelling], to: '1 1' },
    ],
    { spring: 'fast-spatial' },
  );
}
