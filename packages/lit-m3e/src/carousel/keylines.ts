/**
 * Where the items of a carousel are, and how large, at every scroll position.
 *
 * Everything here is plain arithmetic on numbers that are known after layout, so that scrolling
 * does not have to measure anything. Positions count from the start of the first item, in the
 * direction of reading.
 */

/** Limits of a small item. */
const SMALL_MIN = 40;
const SMALL_MAX = 56;
/** What an item shrinks to while it goes over the edge. */
export const LEAVING = 10;

/** From this size on there is room for longer text in a medium item. In others only a word may fit. */
const READABLE = 104;

/** Start and end of an item. */
export type Edges = [start: number, end: number];

export interface Track {
  /** Scroll position for each item that can be first. */
  readonly stops: number[];
  /** The last scroll position. */
  readonly end: number;
  /** Size of the box of an item. What is visible can be less. */
  size(index: number): number;
  /** Size at which lines of text break, so that they can be read in every place that shows them. */
  readonly text: number;
  /** Size of a small item. `0` if there are none. */
  readonly small: number;
  /** Size of a medium item. `0` if there are none. */
  readonly medium: number;
  /** Items shown in full size at a time. */
  readonly large: number;
  /** The first and the last item that can be visible. */
  range(scroll: number): [from: number, to: number];
  /** Where an item is within the viewport. */
  edges(index: number, scroll: number): Edges;
}

const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

type Side = 'small' | 'medium';

export interface MaskOptions {
  /** Room for the visible items. */
  space: number;
  gap: number;
  /** How large an item may get. */
  max: number;
  count: number;
  /** What is next to the large items while the carousel is in the middle, from the outside in. */
  before: Side[];
  /** The same on the other side, from the inside out. */
  after: Side[];
}

/** Sizes with which `large` items and the ones beside them fill the space. */
function solve(large: number, sides: Side[], { space, gap }: MaskOptions) {
  const medium = sides.filter((side) => side === 'medium').length;
  const small = sides.length - medium;
  const free = space - (large + sides.length - 1) * gap;
  // A medium item is half way between the other two.
  const withSmall = (size: number) => (free - size * (small + medium / 2)) / (large + medium / 2);
  // A small one is a third of a large one, within its limits.
  const third = free / (large + (medium * 2) / 3 + small / 3) / 3;
  const size = sides.length ? clamp(third, SMALL_MIN, SMALL_MAX) : 0;
  const exact = withSmall(size);
  if (!medium) return { large: exact, small: size, medium: 0 };
  // Whole pixels for the large ones, so that they are sharp at every stop.
  const whole = Math.floor(exact);
  return { large: whole, small: size, medium: (free - whole * large - size * small) / medium };
}

/**
 * Items that change their size between fixed places: large ones, and smaller ones that show what
 * comes next. Every stop has one more item before the large ones than the stop before it. At both
 * ends the smaller places move to the other side, so that every item can become large.
 */
export function maskedTrack(options: MaskOptions): Track {
  const { space, gap, max, count } = options;
  let large = 0;
  let before: Side[];
  let after: Side[];
  let sizes: ReturnType<typeof solve>;
  do {
    large++;
    before = [...options.before];
    after = [...options.after];
    // Few items: leave out the smallest places first.
    while (large + before.length + after.length > count && before.length + after.length > 0) {
      if (before.length >= after.length) before.shift();
      else after.pop();
    }
    sizes = solve(large, [...before, ...after], options);
  } while (sizes.large > max && large < count);

  if (sizes.large < sizes.small) {
    // There is no room for more than one.
    before = [];
    after = [];
    large = 1;
    sizes = solve(1, [], options);
  }
  const size = Math.min(sizes.large, max);
  const beside = before.length + after.length;
  const used = size * large + gap * (large - 1);
  // With few items they may not fill the space.
  const inset = beside || !options.before.length ? 0 : Math.max(0, (space - used) / 2);

  /** The places for every number of small ones before the large ones. */
  const places = Array.from({ length: beside + 1 }, (_, first) => {
    const start = [...before];
    const end = [...after];
    while (start.length > first) end.push(start.shift()!);
    while (start.length < first) start.unshift(end.pop()!);
    // The larger ones are next to the large ones.
    start.sort((a, b) => sizes[a] - sizes[b]);
    end.sort((a, b) => sizes[b] - sizes[a]);
    let at = inset;
    return [
      ...start.map((side) => sizes[side]),
      ...Array<number>(large).fill(size),
      ...end.map((side) => sizes[side]),
    ].map((width): Edges => {
      const edges: Edges = [at, at + width];
      at += width + gap;
      return edges;
    });
  });

  const medium = before.includes('medium') || after.includes('medium') ? sizes.medium : 0;
  const last = Math.max(0, count - large);
  const pitch = size + gap;
  const outside = LEAVING + gap;
  const stops = Array.from({ length: last + 1 }, (_, i) => i * pitch);

  /** How many smaller items are before the large ones at a stop. */
  const leading = (stop: number) =>
    clamp(before.length, beside - (last - stop), Math.min(stop, beside));

  const edgesAt = (index: number, stop: number): Edges => {
    const first = leading(stop);
    const all = places[first]!;
    const place = index - stop + first;
    if (place < 0) return [place * outside, place * outside + LEAVING];
    if (place < all.length) return all[place]!;
    const start = space + gap + (place - all.length) * outside;
    return [start, start + LEAVING];
  };

  return {
    stops,
    end: last * pitch,
    text: medium >= READABLE ? medium : size,
    small: beside ? sizes.small : 0,
    medium,
    large,
    size: () => size,
    range: (scroll) => {
      const stop = clamp(scroll / pitch, 0, last);
      // One more on each side, for the ones that go over the edge.
      return [
        Math.max(0, Math.floor(stop) - beside - 1),
        Math.min(count - 1, Math.ceil(stop) + large + beside),
      ];
    },
    edges: (index, scroll) => {
      const at = clamp(scroll / pitch, 0, last);
      const stop = Math.floor(at);
      const from = edgesAt(index, stop);
      if (stop === at) return from;
      const to = edgesAt(index, stop + 1);
      return [mix(from[0], to[0], at - stop), mix(from[1], to[1], at - stop)];
    },
  };
}

export interface PlainOptions {
  sizes: number[];
  /** Room between the paddings. */
  space: number;
  gap: number;
  /** Padding at both ends. Items stay visible in it. */
  padding: number;
  centered: boolean;
}

/** Items that keep their size and flow past the edge. */
export function plainTrack({ sizes, space, gap, padding, centered }: PlainOptions): Track {
  const starts: number[] = [];
  let length = 0;
  for (const size of sizes) {
    starts.push(length);
    length += size + gap;
  }
  length = Math.max(0, length - gap);
  const end = Math.max(0, length - space);
  // All of them fit: they stand in the middle.
  const inset = centered ? Math.max(0, (space - length) / 2) : 0;
  const stops = starts.map((start, i) =>
    clamp(centered ? start - (space - sizes[i]!) / 2 : start, 0, end),
  );
  let from = 0;
  return {
    stops,
    end,
    text: 0,
    small: 0,
    medium: 0,
    large: 1,
    size: (index) => sizes[index]!,
    range: (scroll) => {
      const { length: count } = sizes;
      const start = scroll - padding;
      from = Math.min(from, count - 1);
      while (from > 0 && starts[from]! > start) from--;
      while (from < count - 1 && starts[from]! + sizes[from]! < start) from++;
      let to = from;
      while (to < count - 1 && starts[to + 1]! < scroll + space + padding) to++;
      return [Math.max(0, from), to];
    },
    edges: (index, scroll) => {
      const start = starts[index]! - scroll + inset;
      return [start, start + sizes[index]!];
    },
  };
}

/**
 * Size with which items of one size fill the space, so that the last one is cut at the edge by the
 * amount that is visible of it (`peek`). It shows that there is more.
 */
export function uniformSize(space: number, gap: number, max: number, peek: number): number {
  let count = 1;
  while ((space - peek) / count - gap > max) count++;
  return Math.max(SMALL_MIN, (space - peek) / count - gap);
}
