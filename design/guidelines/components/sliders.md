# Sliders

A handle on a track for choosing a value, or a range, with an immediate effect.

Sources: [Overview](https://m3.material.io/components/sliders/overview) · [Specs](https://m3.material.io/components/sliders/specs) · [Guidelines](https://m3.material.io/components/sliders/guidelines) · [Accessibility](https://m3.material.io/components/sliders/accessibility) | Tokens: [`tokens/sliders.json`](../tokens/sliders.json)

## Status

- May 2025 added vertical orientation, sizes S to XL and the inset icon. XS is the old default size.
- "Continuous" is now "standard". "Discrete" is now the "stops" option.
- Ignore older token groups for this look: `with-tick-marks`, `with-overlap`, `label.*` (28dp primary label), `state-layer`. The current ones are `value-indicator.*` and `stop-indicator.*` (inferred from the diagrams).

## Use it when

- People adjust a setting on a scale and see the effect at once: volume, brightness, filter strength.
- An exact value matters: add a [text field](text-fields.md) next to the slider.

## Variants

| Axis | Options |
| --- | --- |
| Variant | Standard (from the start), centered (zero in the middle), range (two handles) |
| Orientation | Horizontal (default), vertical (not for range) |
| Size | XS (default), S, M, L, XL |
| Stops | No (default), yes |
| Value indicator | No (default), yes |
| Inset icon | No (default), yes (standard variant, size M and up only) |

## Anatomy

1. Active track
2. Handle
3. Inactive track
4. Stop indicators (optional; the end stop is there by default)
5. Value indicator (optional)
6. Inset icon (optional)

## Measurements

| Attribute | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| Track height | 16dp | 24dp | 40dp | 56dp | 96dp |
| Handle height | 44dp | 44dp | 52dp | 68dp | 108dp |
| Track outer corner | 8dp | 8dp | 12dp | 16dp | 28dp |
| Inset icon | - | - | 24dp | 24dp | 32dp |
| Inset icon padding | - | - | 6dp | 6dp | 8dp |

| Attribute, all sizes | Value |
| --- | --- |
| Handle width | 4dp; 2dp when pressed or focused |
| Gap, handle to each track part | 6dp |
| Track corners next to the handle | 2dp |
| Stop indicator | 4dp circle |
| Stop indicator to track end | 4dp |
| Value indicator | 48dp wide, 44dp high, full corner |
| Value indicator padding | 12dp top and bottom, 16dp left and right |
| Value text | label-large |

> Conflict: the gap from value indicator to handle is 4dp in the diagram. Token `value-indicator.active.bottom-space` is 12dp.

## Colour and states

- Active track and handle: primary. Inactive track: secondary-container.
- Stops: on-primary on the active track, on-secondary-container on the inactive track.
- Inset icon: on-primary on the active track, on-secondary-container on the inactive track.
- Value indicator: inverse-surface with inverse-on-surface text.
- Hover: only the cursor changes.
- Focus: the handle narrows to 2dp, the value indicator shows, and a focus ring surrounds the handle and covers the gaps.
- Pressed: the handle narrows to 2dp and the value indicator shows. The track ends stay next to the thinner handle.
- Disabled: active track and handle on-surface 38%, inactive track on-surface 12%.

## Layout

- LTR: values grow from left to right. RTL: reversed. Vertical: zero at the bottom.
- In a vertical slider the value indicator sits beside the handle.
- Keep both track parts the same size.
- Use XL only when the slider is the main element of the page.
- The inset icon sits at the start of the active track. When that part is too short, it moves to the start of the inactive track. Consider a different icon at zero, such as mute.

## Behaviour

- Apply the value while the person drags.
- Drag: the handle follows smoothly. With stops it snaps to the nearest stop.
- Tap on the track: the handle glides to that value or to the nearest stop.
- The value indicator scales up from the top of the handle on press and back down on release.
- At the end of the track the inactive part and its stop disappear.
- Range: show the value of the moving handle only.
- A linked text field and the slider update each other.

## Content

- Show the full range of values.
- Label the slider. Icons or text at both ends may explain the scale.
- Skip the value indicator if the value is shown elsewhere.

## Do and don't

Do
- Use stops when only certain values are allowed, so people see the choices.

Don't
- Show many stops; the track gets crowded and hard to control.
- Put an inset icon in XS or S, or in a centered or range slider; it is cut off or hides where the range starts.
- Use a vertical range slider; it is hard to understand.

## Accessibility

| Key | Action |
| --- | --- |
| Tab | Moves to the handle; the linked text field comes next |
| Arrow keys | Change the value by one step or one stop |
| Space + arrow keys | Change the value by a larger interval or one stop |
| Home, End | First and last value |

- Role: slider. Accessible name: the visible label.
- Icon buttons at the ends have the button role.
- The end of the inactive track needs 3:1 contrast with the background. The end stop provides it. Remove it only if the track has that contrast, or icons mark the ends.

## Look at

- [All sizes](../full/media/components-sliders/ma6absmo-07-3p.png)
- [Gaps and value indicator](../full/media/components-sliders/ma6abaty-07-3p.png)
- [States](../full/media/components-sliders/ma6aaode-06-3p.png)
- [Inset icon at zero](../full/media/components-sliders/m7lkmte8-20.png)
- [Tap on the track](../full/media/components-sliders/lx2tec5h-gm3-components-sliders-5-1-v01.mp4)
- [Snap to stops](../full/media/components-sliders/lx2tdv5o-gm3-components-sliders-4-2-v01.mp4)
