# Interaction: states, selection, inputs, gestures

How interactive elements look and behave for mouse, touch, keyboard and stylus.

Sources: [States overview](https://m3.material.io/foundations/interaction/states/overview) · [State layers](https://m3.material.io/foundations/interaction/states/state-layers) · [Applying states](https://m3.material.io/foundations/interaction/states/applying-states) · [Selection](https://m3.material.io/foundations/interaction/selection) · [Inputs](https://m3.material.io/foundations/interaction/inputs) · [Gestures](https://m3.material.io/foundations/interaction/gestures) | Tokens: `md.sys.state.*` in [`tokens/_system.json`](../tokens/_system.json)

## State layers

A state layer is an overlay between container and content. It has the colour of the content and a fixed opacity.

| State | Opacity | Token | Emphasis and extra cue |
| --- | --- | --- | --- |
| Hover | 8% | `md.sys.state.hover.state-layer-opacity` | Low; fades in and out |
| Focus | 10% | `md.sys.state.focus.state-layer-opacity` | Higher; plus focus indicator |
| Pressed | 10% | `md.sys.state.pressed.state-layer-opacity` | High; ripple, sometimes a change in elevation |
| Dragged | 16% | `md.sys.state.dragged.state-layer-opacity` | Low, so that it does not distract; often raised elevation |

- Colour: take the icon colour, or the label colour if there is no icon. That is usually the "on" role of the container: `secondary-container` gets an `on-secondary-container` layer. A `surface` container with `primary` content gets a `primary` layer.
- Order from back to front: container, state layer, content.
- Extent: the whole component, one element inside it, or a circle over a part.
- Show only one state layer at a time.
- Size where the layer is a separate shape: 40dp, inside a 48dp target.
- Every state needs two visual cues, not only a change of colour.

### Disabled

- Uses colour change and lower elevation, not a state layer. `md.sys.state.disabled.state-layer-opacity` is 0.38.
- Component tokens: content 0.38. Container 0.1 in current buttons, icon buttons and text fields; 0.12 in older button, icon button and elevated chip sets; 0.04 in older filled text fields; 0.38 in cards, carousel items, checkboxes and selected list and menu items. Outline 0.12 in most sets. Check the component's own file.
- A disabled element cannot be focused, pressed or dragged, and does not react to hover.
- Any number of elements may be disabled at once. They need not meet contrast rules.

## Focus indicator

A ring around the element for keyboard focus, in addition to the state layer.

| Attribute | Value |
| --- | --- |
| Thickness | 3px (`md.sys.state.focus-indicator.thickness`) |
| Offset, outside | 2px gap between element and ring (`…outer-offset`) |
| Offset, inside | -3px (`…inner-offset`) |
| Colour | `md.sys.color.secondary`; `md.sys.color.error` for an outlined text field with an error |
| Shape | Follows the element's shape |

- Component tokens use the inner offset for [lists](../components/lists.md), [menus](../components/menus.md), [navigation bar](../components/navigation-bar.md), navigation drawer, [tabs](../components/tabs.md) and [text fields](../components/text-fields.md), and the outer offset for the others that define one.
- Show the ring for keyboard focus. Use `:focus-visible` on the web (inferred).

## Which components take which state

| State | Yes | No (for the component as a whole) |
| --- | --- | --- |
| Disabled | Buttons, cards, checkboxes, chips, list items, radio buttons, switches, text fields | App bars, badges, dialogs, FABs, menus, navigation bar, drawer and rail, sheets, tabs, tooltips |
| Hover | Buttons, cards, checkbox, chips, date and time pickers, list items, slider, switch, text fields | App bars, badges, dialogs, menus, navigation bar, drawer and rail, sheets, tabs |
| Focused | Buttons, cards, checkbox, chips, date and time pickers, list items, selection controls, text fields | App bars, badges, banner, dialogs, navigation bar, drawer and rail, sheets |
| Pressed | Buttons, cards, checkbox, chips, list items, text fields | App bars, badges, bottom navigation, dialogs, menus, sheets, tabs |
| Dragged | Cards, chips, list items, sliders | App bars, badges, buttons, dialogs, menus, navigation bar, drawer and rail |

- "No" means the container. The items inside (an icon button in an app bar, a menu item, a tab, a navigation destination) do have hover, focus and pressed states, and the token files define them.
- If the action of a FAB is unavailable, remove the FAB instead of disabling it.

> Conflict: the focus section lists cards both as having and as not having a focus state. The card tokens define a focus indicator.

> Conflict: menus are listed as never disabled, but [`tokens/menus.json`](../tokens/menus.json) has disabled menu item tokens. Read it as: items yes, menu no.

### Combining states

| State | Combines with | At once in a layout |
| --- | --- | --- |
| Hover | focused, activated, selected, pressed | One |
| Focused | hover, activated, selected | One |
| Pressed | hovered, focused, activated, selected | One |
| Dragged | not stated | One |
| Disabled | nothing | Any number |

## Selection

- Show it with a check mark, a checkbox, a change of surface colour, or a mix.
- Navigation bar, drawer, rail and tabs use an active indicator instead, with exactly one item selected.
- Components with a selected state: cards, checkboxes, chips, data tables, icon buttons, list items, menu items, pickers, radio buttons, segmented buttons, sliders, switch.

### Touch

- Enter selection mode with a long press or two-finger touch, or a shortcut such as tapping the avatar. Then tap to add items.
- Leave it by unselecting every item, or with an action on the toolbar.
- Long press and drag selects a range, unless that gesture already picks up and moves items.

### Pointer

- If selecting is the main activity, show checkboxes all the time.
- If not, show an item's checkbox on hover, and all checkboxes once one item is selected.
- For Ctrl, Shift and drag selection, see [desktop](desktop.md#multiple-selection).

## Pointer input

| Action | Expected result |
| --- | --- |
| Primary click | Same feedback as touch: ripple, pressed state |
| Secondary click | Context menu for that object |
| Hover (mouse or stylus) | Hover state, and a tooltip where one exists |
| Wheel or two-finger drag | Scrolls the area under the cursor, vertically or horizontally |
| Trackpad pinch | Zooms the element or page |
| Drag over text | Mouse selects; touch scrolls |

| Cursor | Where |
| --- | --- |
| Pointer (arrow) | Default |
| Hand | Links and linked images |
| Resize arrows | Edges of resizable elements |
| I-beam | Selectable or editable text |
| Circle | Stylus tool, to show brush size or shape. Otherwise a stylus needs no cursor |

> Conflict: the text reserves the hand for links and linked images. The state images also show it over buttons, chips and FABs, and the Inputs page shows an arrow over the same kinds of components.

### Text selection

- Click places the cursor, double click selects a word, triple click a paragraph, another click deselects.
- One highlight colour.
- Touch: show selection handles, even if a mouse is connected. Mouse, trackpad or stylus: no handles, use the context menu.

## Keyboard

| Key | Expected result |
| --- | --- |
| Tab | Next item in logical order, usually left to right and top to bottom |
| Enter | Common action, such as sending a message |
| Space | Play or pause media |
| Escape | Closes menus, dialogs and bottom sheets; removes the focus indicator and resets the focus order to the start; removes the text cursor but keeps the typed text; clears a selection |

- Everything the virtual keyboard can do must work on a physical one.
- Hide the virtual keyboard while a physical one is attached, and show it again after.
- For more on focus order see [accessibility](accessibility.md#focus-and-keyboard).

## Gestures

Elements follow the finger in real time.

| Gesture | Use |
| --- | --- |
| Tap | Open, activate |
| Double tap | Zoom in and out |
| Long press | Extra functions, selection |
| Scroll, pan | Move content in any direction |
| Swipe | Switch between peer views such as tabs; reveal or perform an item action |
| Drag | Reorder, or slide a surface in and out |
| Long press and drag | Pick up and move |
| Pinch | Scale a surface, for example open a photo full screen |
| Compound | Move between pan and pinch without a break, as on maps |
| Predictive back (Android) | Preview the previous view before finishing the swipe. For bottom sheet, navigation bar, navigation rail, search bar, side sheet |

## Do and don't

**Do**
- Apply states to the actionable part inside a bar, so that users see what will react.

**Don't**
- Put hover, focus or press on a whole app bar: it is not one control.
- Use one gesture for two purposes on the same item: long press and drag either moves or selects.

## Look at

- [State layer opacities](../full/media/foundations-interaction-states/ly2qnx2g-1p-state-layer-tokensandvalue.png)
- [Focus ring on a button](../full/media/foundations-interaction-states/ly2wdmfh-16.png): 2dp gap, 3dp ring
- [State layer and target](../full/media/foundations-interaction-states/ly2qhye4-1p-state-layers-2.png): 40dp in 48dp
- [Hover](../full/media/foundations-interaction-states/ly2vxl8i-8.png), [pressed](../full/media/foundations-interaction-states/ly2wl23l-27.png): FAB, icon button, chip, segmented button
- [Hover in a menu](../full/media/foundations-interaction-inputs/mx5a8vjy-07.png): the item reacts, not the menu
