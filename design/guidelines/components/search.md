# Search

A search bar that, when focused, opens a list of suggestions or results.

Sources: [Overview](https://m3.material.io/components/search/overview) · [Specs](https://m3.material.io/components/search/specs) · [Guidelines](https://m3.material.io/components/search/guidelines) · [Accessibility](https://m3.material.io/components/search/accessibility) | Tokens: [`tokens/search.json`](../tokens/search.json)

## Status

- "Search bar" and "search view" are now one component, search.
- Build the contained style. The divided style is baseline and not recommended.
- New: the bar gets wider on focus, gaps can group results, more freedom for trailing icons.
- Tokens: `search-bar.*` covers only the unfocused bar. `search-view.*` covers the rest.

## Use it when

- The product has many items, such as files or messages.
- Search covers one view: put a search bar below the title.
- Search is the main, global function: use the search app bar in [app bars](app-bars.md).
- Search is secondary: use a search [icon button](icon-buttons.md).
- Search is the primary action of the product: focused search may be its own destination in the navigation bar.

## Variants

| Axis | Options |
| --- | --- |
| Style | Contained (filled bar stays, separate results container), divided (baseline, line between bar and results) |
| Focused layout | Full-screen (compact default), docked (medium and larger) |
| Trailing content | Avatar; one icon button; two icon buttons; icon button and avatar |

## Anatomy

1. Search bar container
2. Leading icon or icon button
3. Supporting text (hint)
4. Trailing icon buttons or avatar (optional)
5. Input text
6. Container for suggestions or results, filled with a [list](lists.md)

## Measurements

Bar, contained style, focused and unfocused:

| Attribute | Value |
| --- | --- |
| Height | 56dp |
| Width | 360dp min, 720dp max |
| Margin outside the bar, unfocused | 24dp |
| Margin outside the bar, focused | 12dp |
| Icon | 24dp in a 48dp target |
| Bar edge to icon target | 4dp (16dp to the icon) |
| Icon target to text | 4dp |
| Text to trailing target | 4dp |
| Between two trailing targets | 0dp |
| Bar edge to text without an icon | 16dp |
| Avatar | 30dp in a 48dp target |
| Corner | full |
| Text | body-large |

Focused, contained:

| Attribute | Full-screen | Docked |
| --- | --- | --- |
| Width | window | 360dp to 720dp |
| Height | window | 240dp to 2/3 of the screen |
| Bar to results container | - | 2dp |
| Results container padding | - | 4dp on all sides |
| Results container corner | - | 12dp |

Focused, divided:

| Attribute | Full-screen | Docked |
| --- | --- | --- |
| Header height | 72dp | 56dp |
| Side padding | 16dp | 16dp |
| Icon | 24dp | 24dp |
| Corner | 0 | 28dp |

> Conflict: the table gives 16dp leading and trailing padding for the contained bar. Diagram and tokens give 4dp to the 48dp target, which is 16dp to the icon.

## Colour and states

- Bar: surface-container-high. Hint text and trailing icon: on-surface-variant. Input text: on-surface.
- Full-screen contained background: surface-container-low. Docked results container: surface-container-high.
- State layer on the bar: on-surface, hover 8%, pressed 10% with a ripple. In focused search each element has its own states.
- Keep bar and page background more than one container step apart. Surface-container-high on surface-container is too weak.

> Conflict: leading icon is on-surface-variant on the page, on-surface in tokens.

> Conflict: the page says no shadow by default; tokens set elevation level 3 for the bar.

## Layout

- Put the bar at the top, close to the content it searches. It stays in its pane and scales with it.
- Leading and trailing elements stay attached to the bar ends as it scales.
- Compact: full-screen. Medium and larger: docked list below the bar with a scrim over the rest.
- Switch from full-screen to docked when the window grows.

## Behaviour

- On focus the bar widens (margins 24dp to 12dp), keeps its shape, the leading icon becomes a back arrow and the list appears. Token: `spring.fast.spatial`.
- Before typing you may show recent searches. Show results while typing, or only after the query is sent.
- Input text replaces the hint. A clear button may appear.
- Enter runs the search. Choosing a suggestion works too.
- After a search keep the query visible but not focused.
- Results scroll under the bar.
- Back leaves focus, closes the list and restores the bar.
- Page scroll: the bar stays fixed, or scrolls away and returns when the person scrolls back up.
- Android predictive back: the full-screen surface detaches from the edge and shrinks, and the previous screen shows behind it.

> Conflict: the text says the bar returns when scrolling up; one caption says when scrolling down. The text matches the video.

## Content

- Hint: say what can be searched, such as "Search your messages".
- Leading side: a navigation icon button (menu, back) or a search icon that does nothing.
- Trailing side: at most two icons, or an avatar plus one icon button. Examples: voice search, location, overflow menu.
- Group results with labels such as "Recent" and with gaps. Icons, avatars and filter chips help people scan.

## Do and don't

Do
- Keep the contained bar's shape the same in both states; it is part of the style.
- Show that results are results, with a label or a search icon.

Don't
- Add more than two trailing icons; the text loses its space.

## Accessibility

| Key | Action |
| --- | --- |
| Tab, Shift + Tab | Move between interactive elements |
| Space or Enter | Activates the text field |
| Arrow keys | Move between results |

- Initial focus: the first interactive element, a leading icon button or else the text field.
- Label of the field: the hint text. Role: text field on Android, search field on iOS. On web a search input fits (inferred).
- Announce it when suggestions or results appear.
- Label icon buttons as described in [icon buttons](icon-buttons.md). Results follow [lists](lists.md).

## Look at

- [Bar measurements](../full/media/components-search/mm17ne69-16.png)
- [Docked contained](../full/media/components-search/mm17oub1-21.png)
- [Full-screen contained](../full/media/components-search/mm17on8b-20.png)
- [Focus motion](../full/media/components-search/mm28azl5-gm3-search-bar-specs-01-3p-v02.mp4)
- [Full-screen to docked](../full/media/components-search/mlfo0cyf-gm3-search-bar-guidelines-26-v02.mp4)
- [Hide on scroll](../full/media/components-search/mlgrahif-gm3-search-bar-guidelines-29-v01.mp4)
