# Platforms

What Google has implemented on each platform, how each one is themed, and the guidance from the articles that is not on the style or component pages. State of the site: December 2026.

Sources: [Develop](https://m3.material.io/develop) · [Web](https://m3.material.io/develop/web) · [Jetpack Compose](https://m3.material.io/develop/android/jetpack-compose) · [Android Views](https://m3.material.io/develop/android/mdc-android) · [Flutter](https://m3.material.io/develop/flutter) · Articles: [Building with Expressive](https://m3.material.io/building-with-m3-expressive), [Motion theming](https://m3.material.io/m3-expressive-motion-theming), [Compose 1.5.0](https://m3.material.io/compose-material-3-is-stable), [Compose-first](https://m3.material.io/material-is-compose-first), [Parametric prototyping](https://m3.material.io/enhance-your-component-designs-with-parametric-prototyping), [I/O 2026](https://m3.material.io/whats-new-at-io26), [2026](https://m3.material.io/2026-wrapped) | Tokens: [`tokens/_system.json`](tokens/_system.json)

## Web

**Material 3 Expressive is not implemented on the web. Material Web is in maintenance mode and gets no updates.**

| Part | State on the web |
| --- | --- |
| Components | Material Web, original M3 only. Works in any framework |
| Colour | Material Theme Builder exports a scheme for the web and as JSON |
| Typography | Baseline scale available, emphasized styles not |
| Elevation | Available |
| Spacing tokens | Not available |
| Motion springs | Not implemented. The site calls the web "compatible" and gives [curves that imitate the springs](styles/motion.md#on-the-web) |
| Shape library and morphing | Not available |

What this means for a component:

- There is no official web implementation to copy for the expressive parts. Build them from the specs and tokens (inferred).
- Compose receives Material updates first. Use its behaviour as the reference where a page gives no detail for the web (inferred).
- Angular Material also implements M3. The site warns that it may differ from Material Web and from the guidelines.

## All platforms

| | Jetpack Compose | Android Views (MDC-Android) | Flutter | Web |
| --- | --- | --- | --- | --- |
| State | Active, gets updates first | Maintenance, critical fixes only | Active, kept by the Flutter team | Maintenance, no updates |
| M3 components | Yes | Yes | Yes | Yes |
| Expressive | Yes, stable since 1.5.0 | Yes, up to 1.14.0, the last stable release | No | No |
| Motion springs | Yes, in 21 components | Tokens only, not in components | No | Conversion table only |
| Emphasized type | Yes | Yes | No | No |
| Spacing tokens | Yes, not in every component yet | No | Not stated | No |
| Shape library | Yes, with morphing | Listed as available for shape | Not stated | No |

> Conflict: the motion page says that spring support for Android Views components is "coming soon". The library has since had its last stable release and gets no new features.

### Theming

- **Compose:** `MaterialExpressiveTheme` sets the theme and defaults to the expressive motion scheme. Pass `MotionScheme.standard()` for the quiet one, or an own `MotionScheme` object that returns a spring for each of the six types. Override it for one screen or element through a `CompositionLocal`. One setting changes the brand font for the whole scale. The Material 2 library is deprecated.
- **Flutter:** `ThemeData.useMaterial3` turns on the M3 components, typography, colour and elevation.
- **Android Views:** expressive themes came with 1.14.0. Google recommends moving to Compose.
- **Web:** Material Web has its own theming guide for colour, typography and other styles, linked from the web page above.

> Conflict: the motion article names version 1.4.0-alpha14 in its text and 1.4.0-alpha11 in its code. Both are outdated; the APIs are stable in 1.5.0.

## What Expressive contains

Expressive extends M3. It is not a new version, and M3 is not deprecated.

- **New components:** [button groups](components/button-groups.md), [FAB menu](components/fab-menu.md), [loading indicator](components/loading-indicator.md), [scroll fields](components/scroll-fields.md), [split button](components/split-button.md), [toolbars](components/toolbars.md).
- **Updated:** [app bars](components/app-bars.md), [chips](components/chips.md), [buttons](components/buttons.md), [extended FAB](components/extended-fab.md), [FAB](components/floating-action-button.md), [icon buttons](components/icon-buttons.md), [lists](components/lists.md), [menus](components/menus.md), [navigation bar](components/navigation-bar.md), [navigation rail](components/navigation-rail.md), [progress indicators](components/progress-indicators.md), [search](components/search.md), [sliders](components/sliders.md), [text fields](components/text-fields.md), [time pickers](components/time-pickers.md).
- **Styles:** [springs](styles/motion.md), [emphasized type](styles/typography.md#emphasized-styles), [35 shapes, new corner steps and morphing](styles/shape.md), more use of [colour roles](styles/color.md).

## Seven ways to make a screen expressive

See also [usability and expressive design](foundations/usability-expressive.md).

1. **Vary shapes.** Mix round and square, classic and abstract. Break the surrounding style to mark the main element. Do not make an essential action small: it looks unimportant.
2. **Use the colour range.** Separate actions with primary, secondary and tertiary, and areas with surface tones. Without contrast between them, everything merges.
3. **Lead with type.** Give headlines and actions emphasized styles. Weight, size, colour and space all direct attention.
4. **Contain content.** Group what belongs together. Give the most important group the most space and the brightest surface.
5. **Add natural motion.** Use shape morphing and expressive springs on interaction.
6. **Adapt components.** Change or move controls to suit the context. On large and folding screens use [canonical layouts](foundations/canonical-layouts.md).
7. **Combine these for a hero moment.** Keep it short and surprising. Have one or two in a product, not more: too many distract.

To find the hero moment, ask whether the interaction matters emotionally, and whether it is a key interaction of the product.

## Motion in custom components

- Replace fixed durations with the springs of the scheme: spatial for scale and position, effects for colour. The component then follows a switch between expressive and standard.
- Adapt the duration to the size of the element and the distance it travels. The example is a navigation rail that expands at different speeds on mobile and desktop.

## Prototyping a component

Suited to complex components with many interactions, and to comparing an old version with a new one. Build an interactive prototype with a control for each design variable, such as colour, padding, corner radius and type size.

1. Lay combinations out in a grid to find which values work, and note which do not.
2. Add a control whenever a new variable turns up.
3. Tie variables together that must change together, to rule out bad combinations.
4. Add overlays for keylines, colour tokens and measurements, so that the prototype is also the spec.
5. Save good settings as presets, and export them as JSON.
6. Add a button that randomises the values, to find edge cases.

## Look at

- [Breaking the shape style](full/media/building-with-m3-expressive/moi9di16-blog6.png): media controls with one dominant pause button
- [Colour contrast](full/media/building-with-m3-expressive/moi9t5js-blog8.png): a video editor where play, selection and export stand out
- [Containment](full/media/building-with-m3-expressive/moia1a5k-blog11.png): payments grouped on the brightest surface
- Whole screens, [video](full/media/building-with-m3-expressive/moic2mcz-blog-video4.mp4) and [frames](full/media/building-with-m3-expressive/moic2mcz-blog-video4.mp4.strip.jpg): large type, shaped images, FAB menu
