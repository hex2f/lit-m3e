# Chips

Compact elements, used in sets, that filter content or represent something a person entered.

Sources: [Overview](https://m3.material.io/components/chips/overview) · [Specs](https://m3.material.io/components/chips/specs) · [Guidelines](https://m3.material.io/components/chips/guidelines) · [Accessibility](https://m3.material.io/components/chips/accessibility) | Tokens: [`tokens/chips.json`](../tokens/chips.json) (`chips.*` is expressive; `assist-chip.*`, `filter-chip.*`, `input-chip.*`, `suggestion-chip.*` are baseline)

## Status

- Expressive (August 2026): only filter and input chips, with new shape and colour.
- Assist and suggestion chips are baseline only. Replace them with extra-small [buttons](buttons.md), square, outlined or elevated.
- Baseline filter and input chips remain available without the new shape and colour.

## Use it when

- **Filter chip**: narrow down a list or search results. An alternative to [button groups](button-groups.md) and [checkboxes](checkbox.md).
- **Input chip**: show something a person entered, such as a recipient, as one unit in a [text field](text-fields.md) or [search](search.md).
- Primary choices, such as starting or finishing a task: use a [button](buttons.md). Chips are for secondary choices.

## Variants

| Chip | Options | Trailing icon |
| --- | --- | --- |
| Filter | Outlined or elevated; single-select or multi-select | Optional: opens a menu or removes the chip |
| Input | Default or avatar (people chip) | Required: removes the chip |
| Assist (baseline) | Outlined or elevated | - |
| Suggestion (baseline) | Outlined or elevated | - |

## Anatomy

1. Container
2. Label text
3. Trailing icon
4. Leading icon, logo or avatar (optional)

Assist and suggestion chips have no trailing icon.

## Measurements

| Attribute | Expressive | Baseline |
| --- | --- | --- |
| Height | 32dp | 32dp |
| Corner, unselected | 12dp | 8dp |
| Corner, selected | Fully rounded | 8dp |
| Corner, pressed | 8dp | 8dp |
| Corner, people chip | Fully rounded, selected or not | Fully rounded |
| Outline, unselected | 1dp | 1dp |
| Outline, selected | 0dp | 0dp |
| Leading and trailing icon | 18dp | 18dp |
| Avatar | 24dp circle | 24dp circle |
| Space between icon or avatar and label | 4dp | 8dp |
| Side padding, no icon: filter, assist, suggestion | 16dp | 16dp |
| Start padding, no icon: input | 12dp | 12dp |
| Side padding next to an icon | 8dp | 8dp |
| Start padding before an avatar | 4dp | 4dp |
| Label | Centred vertically, start-aligned | Same |

| Sets and targets | Value |
| --- | --- |
| Gap between chips | 8dp |
| Gap between lines | 16dp in the diagram (measured from the drawing; the text gives no number) |
| Target per action | 48x48dp |
| Minimum width with two actions | 88dp |

> Conflict: the comparison table on the Specs page gives 4dp expressive side padding next to an icon; the measurement diagram and the tokens give 8dp.

> Conflict: the text and tokens make selected chips fully rounded; the state diagrams draw them with the unselected radius.

## Colour and states

| Element | Unselected | Selected |
| --- | --- | --- |
| Container | None; elevated: `surface-container-low` | `secondary-container` |
| Outline | `outline-variant` | None |
| Label, icons, state layer | `on-surface-variant` | `on-secondary-container` |

| State | Change |
| --- | --- |
| Hovered | State layer 0.08, elevation level 1 (elevated chip: level 2) |
| Focused | State layer 0.1, focus ring 3dp `secondary`, 2dp outside |
| Pressed | State layer 0.1 as a ripple, corners morph to 8dp with `motion.spring.fast.spatial` |
| Dragged | State layer 0.16, elevation level 4 |
| Disabled | Content `on-surface` at 0.38; outline or selected container `on-surface` at 0.1 |

- Elevated chips rest at level 1.
- The trailing icon has its own hover, focus and pressed state in a circle around it.
- Baseline differences: unselected leading icon of a filter chip, and icons of assist and suggestion chips, are `primary`. Assist label is `on-surface`. Disabled container and outline use 0.12.

> Conflict: the filter chip state diagram fills disabled unselected chips with grey; the tokens only define an outline.

## Layout

- Use chips in sets, never one filter chip alone.
- No room: scroll the set horizontally, or wrap to the next line if all chips must be visible. Truncate a label that does not fit on the screen.
- Many filters: put them in a [side sheet](side-sheets.md). Filter chips may also sit under a search field.
- Outlined on a plain page. Elevated only on images or busy backgrounds.
- **RTL**: the trailing icon stays at the end side, so it moves to the left. See [RTL](../foundations/rtl.md).

## Behaviour

**Filter**
- A tap toggles. On selection the chip widens and a check mark draws in at the start; neighbours shift. The check mark is optional.
- All sets on one page follow the same rule: single-select or multi-select.
- With a menu: the start part selects the chip and the trailing part opens the [menu](menus.md). In compact windows the whole chip opens the menu. The arrow flips while it is open and the chosen value becomes the label.
- Offered filters may change with the current selection.

**Input**
- Turn entered text into a chip. Tapping the chip selects it for editing or moving; the demo turns it back into selected text.
- Backspace with the cursor behind a chip selects the chip; a second Backspace deletes it.
- A field can hold several chips. They can be reordered and moved to other fields.
- A chip can expand into a panel with more details (container transform): it grows from its own position and shrinks back on close.
- Overflow in a text field: show the beginning while unfocused. On focus, scroll to the end and place the cursor there.

**Assist and suggestion (baseline)**
- Single action, no selected state. They appear dynamically, after the primary content.
- An assist chip can show progress and confirmation, and may open a dialog or full-screen view.

## Content

- At most 20 characters. Drop articles.
- Filter: nouns for what is **included**, never a negative such as "Exclude images".
- Assist: start with a verb; update the label with the state ("Save" becomes "Saved").
- Suggestion: a noun or short phrase.

## Do and don't

**Do**
- Give each action in a chip its own 48x48dp target.
- Offer a way to show all chips without scrolling.

**Don't**
- Elevate chips on a plain page: elevation is for separation from busy backgrounds.
- Show the pressed state with a shadow: use the ripple.
- Mix single-select and multi-select sets on a page.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Focus an enabled chip or the chip set |
| Arrow keys | Move between chips |
| Space or Enter | Activate, select or deselect |
| Backspace or Delete | Remove the focused input chip |

- Role: button. Single-select chips: radio button.
- The accessible name is the label text. The remove action is separately focusable and separately labelled, for example "Remove".
- Selecting several chips still happens one at a time: only one has focus.
- Label contrast at least 3:1.
- Show that chips are interactive, by one of these: a heading such as "Select type"; page context such as "Filter results"; an `outline` stroke instead of `outline-variant` (3:1); an action label or leading icon.
- **Show all**, when a row does not fit: a leading button either wraps the set and pushes the content down, or opens a menu with every category and leaves the content in place.
- Do not apply density by default: targets fall below 48x48 CSS px. Keep the controls that change density at 48x48.

## Look at

- [Filter chip measurements](../full/media/components-chips/mwuz8m1m-08-3p.png) and [input chip measurements](../full/media/components-chips/mwuz9iri-09-3p.png).
- [Input chip states](../full/media/components-chips/mwuz7qb3-07-3p.png): includes the separate states of the remove icon.
- [Two targets](../full/media/components-chips/mwuzaxco-10-3p.png): where the chip is split.
- [Chip with menu](../full/media/components-chips/mwd6zw7m-gm3-chips-guidelines-39-v01.mp4): compact behaviour.
- [Show all](../full/media/components-chips/m9a4c1yw-gm3-chips-guidelines-07-ia-v01.mp4): reflow method.
