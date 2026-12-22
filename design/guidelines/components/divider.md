# Divider

Thin line that groups content in lists and containers.

Sources: [Overview](https://m3.material.io/components/divider/overview) · [Specs](https://m3.material.io/components/divider/specs) · [Guidelines](https://m3.material.io/components/divider/guidelines) · [Accessibility](https://m3.material.io/components/divider/accessibility) | Tokens: [`tokens/divider.json`](../tokens/divider.json)

## Use it when

- Open space alone cannot show the grouping. Try [spacing](../styles/spacing.md) first.
- You need to group things, or show a parent and child relation. Not to separate every single item.

## Variants

| Variant | Use |
| --- | --- |
| Full width | Larger sections of unrelated content; interactive from non-interactive areas, for example in a [card](cards.md) |
| Inset | Related items within a section, with an anchor such as an icon or avatar |
| Middle inset | Parts in the middle of a layout, such as body text and chips |
| Vertical | Side-by-side content on larger screens, such as text and media |

## Measurements

| Attribute | Value |
| --- | --- |
| Thickness | 1dp |
| Full width | 100% |
| Inset: leading, trailing margin | 16dp, 0dp |
| Middle inset: leading, trailing margin | 16dp, 16dp |
| Top and bottom margin | 8dp |
| Space between divider and supporting text | 4dp |

> Conflict: the Guidelines page says inset dividers are indented equally on both sides by default. The Specs table does that only for the middle inset.

## Colour and states

- `outline-variant`. No states.

## Layout

- Using both on one screen: full width between different kinds of content, inset between nested items.
- Items with a repeating format may need no divider; margins are enough.

## Do and don't

**Do**
- Keep dividers visible but subtle.

**Don't**
- Put a full-width divider after every piece of content: the page looks cluttered.

## Accessibility

- Decorative: no minimum contrast. Hide it from assistive technology (inferred).

## Look at

- [Both variants together](../full/media/components-divider/mx7q501h-11-do.png): hierarchy of full-width and inset dividers.
- [Vertical divider](../full/media/components-divider/mx7q98ha-13.png): between image and text.
