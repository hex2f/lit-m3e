export interface DragMove {
  /** Distance from the start, in pixels. */
  dx: number;
  dy: number;
  /** Speed in pixels per second. */
  vx: number;
  vy: number;
  event: PointerEvent;
}

export interface DragOptions {
  /** Direction that starts a drag. Moves in the other direction stay with the browser. */
  axis?: 'x' | 'y' | 'both';
  /** Pixels to move before it counts as a drag and no longer as a tap. Default: 4, for touch 8. */
  threshold?: number;
  /** Return `false` to leave the gesture alone. Called on pointer down. */
  accept?: (event: PointerEvent) => boolean | void;
  onStart?: (move: DragMove) => void;
  onMove?: (move: DragMove) => void;
  /** `cancelled` if the browser took over, for example to scroll. */
  onEnd?: (move: DragMove, cancelled: boolean) => void;
}

/** Speed from the last 80ms, so that a stop before the release counts as a stop. */
class Speedometer {
  #samples: { t: number; x: number; y: number }[] = [];

  add(event: PointerEvent) {
    this.#samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY });
    while (this.#samples.length > 2 && event.timeStamp - this.#samples[0]!.t > 80)
      this.#samples.shift();
  }

  read(now: number): [number, number] {
    const first = this.#samples[0];
    const last = this.#samples.at(-1);
    if (!first || !last || last.t - first.t < 1 || now - last.t > 80) return [0, 0];
    const seconds = (last.t - first.t) / 1000;
    return [(last.x - first.x) / seconds, (last.y - first.y) / seconds];
  }
}

/**
 * Drag gesture with speed, for sheets, sliders and carousels. Hand the speed over to a spring:
 *
 * ```ts
 * drag(handle, {
 *   axis: 'y',
 *   onMove: ({ dy }) => (sheet.style.translate = `0 ${dy}px`),
 *   onEnd: ({ dy, vy }) =>
 *     startMotion(sheet, [{ property: 'translate', from: [0, dy], velocities: [0, vy], to: '0px 0px' }]),
 * });
 * ```
 *
 * Set `touch-action` in CSS, so that the browser leaves the direction to you: `pan-x` for vertical
 * drags. Returns the function that stops it.
 */
export function drag(element: HTMLElement, options: DragOptions): () => void {
  const { axis = 'both' } = options;
  let start: PointerEvent | null = null;
  let dragging = false;
  let speed = new Speedometer();

  const describe = (event: PointerEvent): DragMove => {
    const [vx, vy] = speed.read(event.timeStamp);
    return {
      dx: event.clientX - start!.clientX,
      dy: event.clientY - start!.clientY,
      vx,
      vy,
      event,
    };
  };

  const down = (event: PointerEvent) => {
    if (start || event.button !== 0 || !event.isPrimary || options.accept?.(event) === false)
      return;
    start = event;
    dragging = false;
    speed = new Speedometer();
    speed.add(event);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  };

  const move = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.pointerId) return;
    speed.add(event);
    const change = describe(event);
    if (!dragging) {
      const slop = options.threshold ?? (event.pointerType === 'touch' ? 8 : 4);
      const x = Math.abs(change.dx);
      const y = Math.abs(change.dy);
      if (Math.max(x, y) < slop) return;
      if ((axis === 'x' && y > x) || (axis === 'y' && x > y)) {
        stop();
        return;
      }
      dragging = true;
      // Keeps the pointer when it leaves the element, and suppresses hover elsewhere.
      if (element.isConnected) element.setPointerCapture(event.pointerId);
      options.onStart?.(change);
    }
    options.onMove?.(change);
  };

  const finish = (event: PointerEvent, cancelled: boolean) => {
    if (!start || event.pointerId !== start.pointerId) return;
    const change = describe(event);
    const was = dragging;
    stop();
    if (!was) return;
    if (!cancelled) {
      // The release of a drag is not a click.
      const swallow = (click: Event) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, true));
    }
    options.onEnd?.(change, cancelled);
  };
  const up = (event: PointerEvent) => finish(event, false);
  const cancel = (event: PointerEvent) => finish(event, true);

  const stop = () => {
    start = null;
    dragging = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
  };

  element.addEventListener('pointerdown', down);
  return () => {
    stop();
    element.removeEventListener('pointerdown', down);
  };
}
