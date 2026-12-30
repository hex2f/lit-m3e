const files = import.meta.glob<string>('./pictures/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** One of the pictures that `scripts/art` makes. */
export const picture = (name: string) => files[`./pictures/${name}.webp`]!;
