# Loading indicator

A shape that keeps changing form while something short is loading. It never shows how far along the process is.

Sources: [Overview](https://m3.material.io/components/loading-indicator/overview) · [Specs](https://m3.material.io/components/loading-indicator/specs) · [Guidelines](https://m3.material.io/components/loading-indicator/guidelines) · [Accessibility](https://m3.material.io/components/loading-indicator/accessibility) | Tokens: [`tokens/loading-indicator.json`](../tokens/loading-indicator.json)

## Status

- New in Expressive (May 2025). Replaces most uses of the indeterminate circular [progress indicator](progress-indicators.md).
- The site lists it as not yet available for web.

## Use it when

| Expected wait | Show |
| --- | --- |
| Under 200ms | Nothing, only the content |
| 200ms to 5s | Loading indicator |
| Over 5s | Progress indicator. If it takes very long, let people leave the page |

- Progress becomes known later: start with an indeterminate progress indicator, not with this one.

## Variants

- **Default**: the shape alone, directly on a surface.
- **Contained**: on a circle. Use it on top of other content and for pull-to-refresh.

## Anatomy

1. Active indicator
2. Container (optional)

## Measurements

| Attribute | Value |
| --- | --- |
| Overall size and container | 48 x 48dp, circle |
| Active indicator | 38dp |
| Allowed overall size | 24dp to 240dp |
| Ratio when resizing | Stays 38 : 48 |

## Colour and states

| Variant | Active indicator | Container |
| --- | --- | --- |
| Default | `primary` | None |
| Contained | `on-primary-container` | `primary-container` |

> Conflict: the token set also has a container colour `secondary-container` without the contained prefix. The page uses `primary-container`.

## Layout

- Whole page or container loading: centre it there.
- More items loading below existing ones: centre it in the empty space where they will appear, without covering content.
- Inside a [button](buttons.md) or tab: it takes the place of the label or icon.
- Larger windows: scale it up with the space around it. Keep very large sizes for large and extra-large windows.

## Behaviour

- **Loop**: morphs through seven Material shapes while turning, without a pause or an end.
- **Order in the video**: nine-lobed cookie, pentagon, pill, eight-pointed sun, four-lobed cookie, oval, soft burst, then again from the start (shape names inferred from the picture).
- **In a button**: the button shrinks to a circle around the indicator, then widens again when done.
- **End**: the indicator disappears as the content appears.

Pull-to-refresh (Jetpack Compose only):
- Use it at the top of lists, grids and card collections that change often.
- The indicator grows in as people pull, above the content or on top of it.
- Released past the threshold: the refresh starts. Pulled back before release: it shrinks away and nothing happens.
- It stays visible until the new content is there or people leave the page.

## Do and don't

**Do**
- Keep it in view until loading is finished: it is the only status.
- Show the container over photos or other content, so it stands out.

**Don't**
- Turn it into a progress indicator halfway: the two mean different things.
- Use it as decoration: it always means that something is happening.
- Let it scroll away with the content: it then seems to belong to one item.

## Accessibility

- Role: `progressbar`. The label says what is loading, such as "Loading news article" or "Refreshing page".
- Contrast: at least 3:1 between the active indicator and what is behind it, including a button. The container does not need 3:1.
- Offer refresh without a gesture, such as a Refresh item in the [app bar](app-bars.md) menu or a button next to the content.

## Look at

- [Measurements](../full/media/components-loading-indicator/ma6gfgvp-6-3p.png)
- [Shape sequence](../full/media/components-loading-indicator/m0fcl84h-loading-indicator-overview-a-sync.mp4): default and contained.
- [Smallest and largest size](../full/media/components-loading-indicator/m0caprda-12.png)
- [In a button](../full/media/components-loading-indicator/m0fd5yv7-loading-indicator-j.mp4)
- [Cancelled refresh](../full/media/components-loading-indicator/m0fdfhyq-loading-indicator-o.mp4)
