# App bars

Bar at the top of a page that names the page and holds navigation plus one or two essential actions.

Sources: [Overview](https://m3.material.io/components/app-bars/overview) · [Specs](https://m3.material.io/components/app-bars/specs) · [Guidelines](https://m3.material.io/components/app-bars/guidelines) · [Accessibility](https://m3.material.io/components/app-bars/accessibility) | Tokens: [`tokens/app-bars.json`](../tokens/app-bars.json)

## Status

- Renamed from "top app bar".
- New in Expressive: search app bar, medium flexible, large flexible; subtitles, centred text, images and filled icon buttons.
- **Medium** and **large** (baseline) are no longer recommended. Replace them with medium flexible and large flexible.
- **Center-aligned** is no longer a separate variant: use small with centred text.

## Use it when

- A page needs a title, back or menu navigation, and one action (two if necessary). The main action should change or leave the whole page: send, save, edit.
- Global controls such as search or notifications may sit here too.
- For more actions use a [toolbar](toolbars.md), not an overflow menu.

## Variants

| Variant | Use | Headline type | Subtitle type |
| --- | --- | --- | --- |
| Search app bar | Home page where search is key; opens the [search view](search.md) | Body large (hint) | - |
| Small | Dense layouts, and scrolled pages | Title large | Label medium |
| Medium flexible | Larger headline; can collapse to small on scroll | Headline medium | Label large |
| Large flexible | Emphasised headline | Display small | Title medium |
| Medium (baseline, do not use) | - | Headline small | - |
| Large (baseline, do not use) | - | Headline medium | - |

Configurations: text at the leading edge (default) or centred; with or without subtitle; image or logo; single filled icon button.

## Anatomy

1. Container
2. Leading button: menu (opens the modal expanded [navigation rail](navigation-rail.md)) or back
3. Trailing elements (optional): up to two icon buttons, or an avatar
4. Headline (a logo can replace it in the small bar)
5. Subtitle (optional)

Search app bar: container, leading icon button (or product logo), search container with hint text, trailing icon inside the search container (optional), trailing icon or avatar outside it.

## Measurements

| Attribute | Value |
| --- | --- |
| Small and search bar height | 64dp |
| Medium flexible height | 112dp; 136dp with subtitle |
| Large flexible height | 120dp; 152dp with subtitle |
| Small with subtitle | stays 64dp |
| Container corners | 0dp |
| Width | 100% of the window |
| Icon button target | 48dp |
| Icon | 24dp |
| Avatar | 32dp in a 48dp target |
| Leading and trailing edge to icon button target | 4dp |
| Space between icon button targets | 0dp |
| Small: gap from leading button target to headline, and headline area to trailing icons | 4dp each |
| Medium and large flexible: space above the icon row | 8dp |
| Medium and large flexible: headline start padding | 16dp |
| Medium and large flexible: space below the text | 12dp |
| Search: gap between search container and neighbouring targets | 8dp each side |
| Search container height | 56dp, fully rounded |
| Search: start padding of left-aligned hint | 24dp |
| Search: icon inside the container | 48dp target, 4dp from the container's trailing edge |
| Search container width | see Layout |
| Baseline medium | 112dp high; padding 20dp top, 24dp bottom, 16dp sides; 24dp gaps around 24dp icons |
| Baseline large | 152dp high; padding 20dp top, 28dp bottom, 16dp sides; 24dp gaps around 24dp icons |

Flexible bars hug their text, so they also grow when the headline wraps to a second line.

> Conflict: the deprecated centred top app bar token sets a 30px avatar; the current token and the diagram use 32dp.

## Colour and states

- At rest the container is `surface`, the same as the page. On scroll it becomes `surface-container`. No drop shadow: the colour change does the separating.
- Headline and leading icon `on-surface`; subtitle and trailing icons `on-surface-variant`.
- Search container is `surface-container` at rest and `surface-container-highest` on scroll; its text and icon are `on-surface-variant`.
- On a darker page background use a lighter search container such as `surface-bright`. Keep 3:1 between hint text and container.
- To raise one action, make it a filled or tonal icon button, default or wide. Only one.

> Conflict: tokens set `on-scroll.container.elevation` to level 2 (3px), while the text says there is no shadow on scroll.

> Conflict: the search colour diagram marks the leading icon `on-surface-variant` at rest; its scrolled example and the token `app-bar.leading-icon.color` use `on-surface`.

## Layout

- Always span the full window width, keep the default height and square corners.
- The bar is mirrored in RTL.
- **Search width**: the container fills the space between the leading and trailing elements until it is 312dp wide. It then stays at 312dp until that space reaches 624dp, and from there takes 50% of it (demo: 292 of 292, 312 of 476, 312 of 624, 400 of 800). It is centred.
- **Trailing icons, search bar**: up to two plus an avatar on mobile, up to four icons on large screens.
- **Trailing icons, other bars**: extra actions may collapse into an overflow menu at narrow widths and return when there is room.
- Order trailing icons by use: most used nearest the leading edge.
- A logo replaces the text in a small bar and sits above the text in the others.

## Behaviour

- **Fill on scroll**: start page-coloured, fill once content passes under the bar, return at the top.
- **Compress**: medium and large flexible bars may turn into a small bar. In the demo the icon row stays put, the big headline scrolls away, the small headline fades in on the icon row, then the container fills. The bar stays small until the page is back at the top.
- Never turn an app bar into a search app bar.
- **Hide and reveal**: the bar may slide out as the reader moves on and return when they scroll back.
- **Transparent on scroll**: the container can stay clear so that only the buttons float over the content. Give those icon buttons a container fill; use a narrow back button to save space. In the demo the title scrolls away and does not return in the bar.
- An app bar may animate off screen together with another row of controls, such as chips.
- **Search**: activating it opens the search view; the bar grows into the full view and the leading icon becomes back.
- A logo may be decorative or go home or refresh. Do not use it to open the navigation rail.

> Conflict: the caption says the bar hides when scrolling up and shows when scrolling down. The video shows it hiding as content moves up (reading on) and returning as content moves down.

## Content

- Headline: the page, section or product. Keep it short; never truncate.
- Long headline: use medium or large flexible and wrap to two lines at most. Do not wrap in a small bar.
- Hint text always contains the word "Search": "Search", "Search inbox", or "Search [Product]".
- Prefer filled icons; outlined is for unselected toggles.

## Do and don't

**Do**
- Use one filled or tonal icon button for the key action: it stands out only if it is alone.
- Keep the default height: it protects readability.

**Don't**
- Round the container corners: it suggests that the bar can expand.
- Place two filled buttons side by side: they compete.
- Put three icons and an avatar in a search app bar: move actions to a toolbar.
- Resize the headline or subtitle.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Next interactive element |
| Space or Enter | Activate the focused element |

- First focus lands on the leading button.
- Give every interactive element hover, ripple and a visible focus ring.
- Keep the actions reachable after scrolling.
- The title's accessible label equals its text; add context if the page would otherwise be unclear. The screen reader announces the text, then the role ("Title").
- Label icon buttons with the action, for example "View on map". See [icon buttons](icon-buttons.md).
- Search container and label need at least 3:1.

## Look at

- [Small bar](../full/media/components-app-bars/mmaoprdb-14-3p.png), [medium flexible](../full/media/components-app-bars/mmap4u9c-15-3p.png), [search bar](../full/media/components-app-bars/mmaonw2d-13-3p.png): measurements.
- [Compress on scroll](../full/media/components-app-bars/mlp6pkl9-gm3-app-bar-guidelines-37-v01.mp4): flexible bar turning into a small one.
- [Search resizing](../full/media/components-app-bars/mlp6cznn-gm3-app-bar-guidelines-31-ia-v05.mp4): the 312dp and 50% rule with live numbers.
- [Transparent on scroll](../full/media/components-app-bars/mlp6hnuc-gm3-app-bar-guideline-34-ia-v03.mp4): buttons floating over content.
