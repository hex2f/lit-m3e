# Shape

Shape consists of a corner radius scale for rectangular components, a library of 35 abstract shapes for decoration, and morphing between shapes.

Sources: [Overview and principles](https://m3.material.io/styles/shape/overview-principles) · [Corner radius scale](https://m3.material.io/styles/shape/corner-radius-scale) · [Shape morph](https://m3.material.io/styles/shape/shape-morph) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## Corner radius scale

| Token `md.sys.shape.corner.` | Radius | Examples from the component tokens |
| --- | --- | --- |
| `none` | 0dp | App bar, docked toolbar, full-screen search view |
| `extra-small` | 4dp | Outlined text field, baseline menu |
| `small` | 8dp | Baseline chips |
| `medium` | 12dp | Cards, small FAB, expressive text fields |
| `large` | 16dp | FAB, expressive menus and lists |
| `large-increased` | 20dp | Medium FAB |
| `extra-large` | 28dp | Dialog, large FAB, docked search view |
| `extra-large-increased` | 32dp | |
| `extra-extra-large` | 48dp | |
| `full` | Fully rounded | Badge, buttons, icon buttons, sliders, switches, search bar, floating toolbar |

- `full` is its own value, no longer 50% of the size.
- `corner.*` sets all corners. `corner-value.*` holds the same numbers for a single corner (`none` to `extra-extra-large`, no `full`).
- Tokens that round one side, the other corners being square: `extra-small.top` 4dp, `large.top` 16dp, `extra-large.top` 28dp, `large.start` 16dp (left corners in LTR), `large.end` 16dp (right corners in LTR).

> Conflict: the example diagram shows a dialog at `extra-large-increased` (32dp). The dialog token is `extra-large` (28dp).

> Conflict: the example diagram shows an extended FAB at `extra-large`. The tokens use that only for the large size; small is `large` and medium is `large-increased`.

## Symmetric and asymmetric

- Corners are equal by default. Any corner may take another step of the same scale.
- Use smaller **inner corners** where closely grouped items meet, as in [menus](../components/menus.md) and [split buttons](../components/split-button.md). Map them to `corner-value.*`.

## Nested corners

Inner radius = outer radius - padding. Example: 48dp - 14dp = 34dp.

Never give a nested object the radius of its container: the corners look unbalanced.

## Changing the shape of a product

| Level | Change | Effect |
| --- | --- | --- |
| Style | Give a step another value, for example `medium` | Every component on that step, such as cards and small FABs |
| Component | Point a component at another step, for example buttons from `full` to `small` or `medium` | That component everywhere |
| Family | Switch from rounded to cut | Corners become straight lines |

- Use the Material steps consistently. Deviate for hero moments and custom components.
- Add padding with cut corners. At equal size they clip more of the content than rounded ones.
- Keep `large` and `full` corners away from dense components such as cards: text and images get clipped.

## Shape library

Circle, Square, Slanted, Arch, Semicircle, Oval, Pill, Triangle, Arrow, Fan, Diamond, Clamshell, Pentagon, Gem, Very sunny, Sunny, 4-sided cookie, 6-sided cookie, 7-sided cookie, 9-sided cookie, 12-sided cookie, 4-leaf clover, 8-leaf clover, Burst, Soft burst, Boom, Soft boom, Flower, Puffy, Puffy diamond, Ghost-ish, Pixel circle, Pixel triangle, Bun, Heart.

The design kit's shapes are in this repository as SVG in `design/shapes/`. That folder has `hexagon.svg` and no clamshell; it is probably the same shape (inferred).

- Use them for decoration: image crops, avatars, graphics. Do not put text-heavy content in them.
- Use few, and know why each one is there. Different shapes without a reason are clutter.
- No shape has a fixed meaning. A wave is not a sign for progress, and progress can also be a rotating or morphing shape.
- Match shapes to the type: both should share the same roundness or sharpness.
- Mix square and round to create tension: to show a state, draw attention or add interest. Alternating square and fully round items suits a carousel.
- Move the layers of a graphic differently to suggest depth.

## Morphing

Use it to show:

- an interaction state, such as pressed or selected;
- an action in progress, such as typing or loading;
- a change in the surroundings, such as sound, temperature or time of day.

Rules:

- Let the morph respond to the input: tap, swipe, scroll, release, long press.
- Use spatial springs. The expressive scheme is the default, standard is possible. See [motion](motion.md).
- Turn morphing off when reduced motion is on.
- Material uses it in the standard [button group](../components/button-groups.md) and the [loading indicator](../components/loading-indicator.md). The loading indicator turns while it changes from shape to shape inside a round container.

**Web:** the site says that the shape library and the morph API are not available on the web. Compose has both; Android Views is listed for the shape system.

## Look at

- [Corner scale](../full/media/styles-shape/m0c881mj-1.png): the ten steps side by side
- [All 35 shapes](../full/media/styles-shape/m0c3rf47-3.png) with their names
- [Optical roundness](../full/media/styles-shape/m0c9fged-6-1.png): padding, outer and inner radius
- [Inner corners](../full/media/styles-shape/m0c8fgh9-2.png): symmetric and asymmetric shapes
- Button group, [video](../full/media/styles-shape/m0fa2ql9-12-shape-morph-2.mp4) and [frames](../full/media/styles-shape/m0fa2ql9-12-shape-morph-2.mp4.strip.jpg): the pressed button changes, its neighbour gives way
- Loading indicator, [video](../full/media/styles-shape/m0faip5r-13-shape-morph-3.mp4) and [frames](../full/media/styles-shape/m0faip5r-13-shape-morph-3.mp4.strip.jpg): cookie, pentagon, pill, clover, oval and burst in turn
