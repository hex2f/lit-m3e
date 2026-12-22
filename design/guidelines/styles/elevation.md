# Elevation

Elevation orders surfaces from back to front, measured in dp along the z-axis. How that order becomes visible (tone, shadow or scrim) is a separate decision.

Sources: [Overview](https://m3.material.io/styles/elevation/overview) · [Applying elevation](https://m3.material.io/styles/elevation/applying-elevation) · [Tokens](https://m3.material.io/styles/elevation/tokens) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## Levels

| Token | Height | Resting state of |
| --- | --- | --- |
| `md.sys.elevation.level0` | 0dp | App bar (not scrolled), filled, tonal and outlined buttons, button groups, filled and outlined cards, carousel, chips, full-screen dialog, FAB and extended FAB inside a navigation rail, FAB menu items, icon buttons, list, navigation rail, segmented button, docked side sheet, slider, split button, tabs |
| `md.sys.elevation.level1` | 1dp | Banner, modal bottom sheet, elevated button, elevated card, elevated chips, modal navigation drawer, modal side sheet |
| `md.sys.elevation.level2` | 3dp | App bar (scrolled), menu, navigation bar, rich tooltip, toolbar |
| `md.sys.elevation.level3` | 6dp | Date pickers, modal dialogs, FAB, extended FAB, FAB menu close button, search, time pickers |
| `md.sys.elevation.level4` | 8dp | No resting state. Hover and dragged only |
| `md.sys.elevation.level5` | 12dp | No resting state. Hover and dragged only |

> Conflict: the table on the site puts toolbars on level 2. The tokens give a floating toolbar level 3 ([`toolbars.json`](../tokens/toolbars.json)).

> Conflict: the table puts a FAB inside a navigation rail on level 0. The older "lowered" FAB tokens use level 1 ([`floating-action-buttons-fabs.json`](../tokens/floating-action-buttons-fabs.json)).

Not in the table but in the tokens: snackbar level 3, modal expanded navigation rail level 2.

## Rules

- Keep the default elevation of Material components.
- Use few levels. The fewer there are, the more each one directs attention.
- Raise an element by one level on hover, and usually on focus: a FAB goes from level 3 to 4, every button rises by one. Do the same for all similar elements.
- An element may also lift on selection or swipe, and may lower again when something higher appears.
- The tokens carry no shadow and no colour. Each platform chooses its own shadow values; the site gives none for the web.
- Do not use surface tint. It is deprecated.

> Conflict: the FAB hover video counts from 5dp to 8dp. Text and tokens say level 3 to 4, which is 6dp to 8dp.

> Conflict: the text speaks of six levels (0 to 5). The alt text of the diagram says five.

## Showing elevation

A raised surface must show its edges, its overlap with what is below, and its distance from it.

| Means | Use it |
| --- | --- |
| Tonal difference | By default. For example navigation in `surface-container` on a `surface` body |
| Shadow | Only when needed: on a patterned or busy background, or to invite interaction |
| Scrim | Beneath modals and expanded navigation, to bring one large surface into focus |

- Surface roles are not tied to elevation levels. Choose them for containment and hierarchy. See [colour](color.md#surface).
- Give overlapping areas different surface roles.
- The edge of an interactive element must reach accessible contrast with the surface below it.
- A small, sharp shadow means close to the surface below. A large, soft shadow means far from it.
- Put the scrim in the `scrim` role at 32% opacity.

> Conflict: the older navigation drawer tokens give its scrim 40% of `neutral-variant20` ([`navigation-drawer.json`](../tokens/navigation-drawer.json)). The elevation page says 32% of the scrim role.

## Do and don't

Do
- Give a floating element enough contrast with everything it can float over.
- Add a shadow to cards, chips and buttons that sit on an image, because a thin outline is not enough there.

Don't
- Float a FAB in a colour close to the surface without a shadow: the relation between the two becomes unclear.
- Put shadows on every level: tone does that job in M3.

## Look at

- [Levels](../full/media/styles-elevation/mx54xj31-1.png): the six steps and their dp values
- [Three ways to separate](../full/media/styles-elevation/mx54zfbv-2.png): tone, shadow, scrim
- [In a UI](../full/media/styles-elevation/mkdnbs00-3.png): FAB, modal with scrim, navigation bar
- [Shadow on an image](../full/media/styles-elevation/mkdol9kk-9.png): buttons that need protection
- [Scrim](../full/media/styles-elevation/mx55dzip-11.png): expanded navigation above content
- FAB on hover, [video](../full/media/styles-elevation/lwykkk4p-gm3-styles-elevation-overview-2-v01.mp4) and [frames](../full/media/styles-elevation/lwykkk4p-gm3-styles-elevation-overview-2-v01.mp4.strip.jpg): shadow grows and shrinks with the pointer
