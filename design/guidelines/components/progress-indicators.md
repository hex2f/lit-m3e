# Progress indicators

A line or ring that shows how far a long-running process is, or that it is still running.

Sources: [Overview](https://m3.material.io/components/progress-indicators/overview) · [Specs](https://m3.material.io/components/progress-indicators/specs) · [Guidelines](https://m3.material.io/components/progress-indicators/guidelines) · [Accessibility](https://m3.material.io/components/progress-indicators/accessibility) | Tokens: [`tokens/progress-indicators.json`](../tokens/progress-indicators.json)

## Status

- Expressive adds a wavy shape and a configurable thickness.
- Earlier update: round ends, a gap between active part and track, a stop dot.
- `circular-progress-indicator.*` and `linear-progress-indicator.*` tokens are deprecated. Use `progress-indicator.*`.

## Use it when

| Expected wait | Show |
| --- | --- |
| Under 200ms | Nothing |
| 200ms to 5s | [Loading indicator](loading-indicator.md) |
| Over 5s | Progress indicator |

- Very long wait: let people leave the page while it runs.

## Variants

| Axis | Options |
| --- | --- |
| Variant | Linear (edge of a container), circular (centre of an element) |
| Behaviour | Determinate (known progress), indeterminate (unknown) |
| Shape | Flat (default), wavy (for long waits and an expressive tone) |
| Thickness | 4dp default, configurable; 8dp is the sample "thick" size |

## Anatomy

1. Active indicator
2. Track
3. Stop indicator (linear determinate only)

## Measurements

Linear:

| Attribute | Flat 4 | Flat 8 | Wavy 4 | Wavy 8 |
| --- | --- | --- | --- | --- |
| Active and track thickness | 4dp | 8dp | 4dp | 8dp |
| Total height | 4dp | 8dp | 10dp | 14dp |
| Amplitude | - | - | 3dp | 3dp |
| Wavelength | - | - | 40dp | 40dp |
| Gap, active to track | 4dp | 4dp | 4dp | 4dp |
| Stop dot | 4dp | 4dp | 4dp | 4dp |
| Stop dot to track end | 0 | 2dp | 0 | 2dp |

Circular:

| Attribute | Flat 4 | Flat 8 | Wavy 4 | Wavy 8 |
| --- | --- | --- | --- | --- |
| Diameter | 40dp | 44dp | 48dp | 52dp |
| Amplitude | - | - | 1.6dp | 1.6dp |
| Wavelength | - | - | 15dp | 15dp |
| Gap, active to track | 4dp | 4dp | 4dp | 4dp |

| Other | Value |
| --- | --- |
| Indeterminate linear wavelength | 20dp |
| Linear inset from the container edge | 4dp min |
| Linear minimum width | 40dp |
| Circular size range | 24dp to 240dp |

- Amplitude: from the centre line to the centre of the stroke at the peak. Wavelength: peak to peak.
- Only the active part is wavy; the track stays flat.
- Scale the wave of a circular indicator with its size, so proportions stay the same.

> Conflict: token `circular.thick.size` is 52dp. The diagram gives 44dp for thick flat and 52dp for thick wavy.

## Colour and states

- Active indicator and stop dot: primary. Track: secondary-container. All ends fully round.
- In a button: use the colour of the button's label or icon and remove the track.
- Stop dot is required when the track has less than 3:1 contrast with its container or the surface behind it. Remove it only at 3:1 or more.

## Layout

- Linear: along the edge of the container that loads, or across its middle. Span its full width. If the container will grow, put it on the edge that moves.
- At the top of a page it means the whole page is loading; on a card it means only that card.
- Circular: centred in the page, card or button. When more items load, put it in the empty space where they will appear, not over content.
- Keep very large circular indicators for large and extra-large windows.
- RTL: mirror linear indicators. Do not mirror circular ones.

## Behaviour

- Determinate linear fills from the leading to the trailing edge. Circular starts at the top and runs clockwise.
- Show progress at once: at about 1% the active part is a dot.
- Determinate values must match real progress.
- Indeterminate: the active part travels along the track and grows and shrinks, over and over.
- Change from indeterminate to determinate when the progress becomes known. In the video the stop dot appears at that moment.
- In the videos the wave is flat near 0%, grows with progress and flattens again near 100%. The complete state is a solid flat line or ring.
- Button example: the label is replaced by a trackless ring, the button keeps its size, then the new label appears.

## Do and don't

Do
- Show one indicator for a group of loading items; it tells people about the whole.
- Use the same variant for the same process across the product, so people recognise it.
- Use the flat shape in very small buttons; a wave is not visible there.

Don't
- Put an indicator on every item or every button in a list; it is cluttered.
- Use linear indicators in elements narrower than 40dp.

> Conflict: the wait table says progress indicators are for waits over 5s. A button example recommends a circular one for indeterminate activity under 5s.

## Accessibility

- Role: `progressbar`.
- Label: the process plus the content, such as "Loading news article" or "Refreshing page".
- Active indicator: at least 3:1 contrast with what it sits on.

## Look at

- [Linear sizes](../full/media/components-progress-indicators/mloz4e98-07-3p.png)
- [Circular sizes](../full/media/components-progress-indicators/mloz4zbx-08-3p.png)
- [1% state](../full/media/components-progress-indicators/mlep6b3j-12.png): the dot and its gaps.
- [Determinate and indeterminate motion](../full/media/components-progress-indicators/m0qw0hzu-progress-indicator-g.mp4)
- [Indeterminate to determinate](../full/media/components-progress-indicators/m0qw2h3o-progress-indicator-k.mp4)
- [In a button](../full/media/components-progress-indicators/m0qwbhkm-progress-indicator-q.mp4)
