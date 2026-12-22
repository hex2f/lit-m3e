# Motion

Which transition to use and why, with the research behind it. From the Material blog, 2020-2024. Timing values in these posts are out of date; the current ones are below.

Sources: [Choosing the Right Transitions (2022)](https://m3.material.io/blog/motion-research-container-transform) · [Material Motion for Android (2020)](https://m3.material.io/blog/android-material-motion) · [Redesigning Material.io (2022)](https://m3.material.io/blog/material-io-redesign) · [Android 1.4.0 (2021)](https://m3.material.io/blog/android-stable-release-1-4) · [Android 1.10.0 (2023)](https://m3.material.io/blog/android-stable-release-1-10-0) · [Compose 1.3 (2024)](https://m3.material.io/blog/material-3-compose-1-3)

Current pages: [Motion physics](https://m3.material.io/styles/motion/overview/how-it-works) · [Transitions](https://m3.material.io/styles/motion/transitions/transition-patterns) · [Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## What replaced the old timing

- Components: use spring tokens, `md.sys.motion.spring.{fast,default,slow}.{spatial,effects}`. On the web, use real springs where motion can be interrupted, otherwise the curves on the [motion specs page](https://m3.material.io/styles/motion/overview/specs).
- Screen transitions: these still use the easing and duration tokens, which the site says are no longer maintained.
- Do not use the 2021 values below for new work.

| 2021 value ([Android 1.4.0](https://m3.material.io/blog/android-stable-release-1-4)) | Now |
| --- | --- |
| Standard `cubic-bezier(0.4, 0, 0.2, 1)` | `md.sys.motion.easing.standard`, `cubic-bezier(0.2, 0, 0, 1)`; the old curve lives on as `easing.legacy` |
| Decelerated `cubic-bezier(0, 0, 0.2, 1)` | `easing.standard.decelerate`, `cubic-bezier(0, 0, 0, 1)` |
| Accelerated `cubic-bezier(0.4, 0, 1, 1)` | `easing.standard.accelerate`, `cubic-bezier(0.3, 0, 1, 1)` |
| Short 75/150, medium 200/250, long 300/350 ms | Short 50-200, medium 250-400, long 450-600, extra-long 700-1000 ms, in four steps each |

## Choosing a pattern

| Relationship | Pattern in the 2020 post | Name today |
| --- | --- | --- |
| One element becomes another: list item to detail, FAB to toolbar, chip to card | Container transform | Container transform |
| Steps in space or hierarchy: onboarding, stepper, search over a list | Shared axis (x, y or z) | Forward and backward |
| Peers side by side: tabs | (not covered) | Lateral |
| Unrelated top-level destinations | Fade through | Top level |
| Something appears within the screen | Fade | Enter and exit |

([Material Motion, 2020](https://m3.material.io/blog/android-material-motion), against the current [transitions page](https://m3.material.io/styles/motion/transitions/transition-patterns))

## Why container transform

Study: seven transitions and a jump cut in a food-ordering prototype that opened a card from a grid. ([Choosing the Right Transitions, 2022](https://m3.material.io/blog/motion-research-container-transform)) The post gives no percentages.

- Use it when card and detail are the same object. A clear majority preferred it: it kept their place and felt like picking the item up.
- It was the only transition that people described with positive emotion.
- Consider a fade through or a jump cut where speed matters most. A minority preferred those as quick; others found them uncomfortable.
- Do not use it everywhere. The current [guidance](https://m3.material.io/styles/motion/transitions/applying-transitions) keeps it for hero moments and shallow hierarchies, not deep settings trees.

## Building transitions

From [Material Motion, 2020](https://m3.material.io/blog/android-material-motion) unless noted.

- Animate one clipped container and swap the content inside it.
- Animate the outgoing page as well (fade and scale) or hold it still. Without that it vanishes at once.
- Reverse the same transition on back.
- Start the return transition only after the destination has been laid out, or it has no target.
- Give both halves of a paired transition the same direction.
- Move a page as one group. Animate the whole page at once rather than letting parts load in. ([Redesigning Material.io, 2022](https://m3.material.io/blog/material-io-redesign))
- Slide sideways between tabs, matching their layout. (same post)

> Conflict: the 2020 post fades new content in **over** the old. The current page says to fade the old out fully first, or to keep a cross-fade short.

> Conflict: Material.io itself slid top-level pages vertically to match its rail (2022). The current page asks for a quick fade between top-level destinations and no lateral slide. [10 Steps (2021)](https://m3.material.io/blog/ten-steps-ios-android-design) also warns against lateral motion there.

## Predictive back

Behaviour in Android 1.10.0 (2023) and Compose 1.3 (2024), useful as a model for swipe-to-dismiss on the web (inferred):

- Scale the surface with the gesture so the destination shows before the user commits.
- Let the user cancel at any point.
- Supported on search, bottom sheets, side sheets and drawers.

## Tone

- Use longer timings for a calm product. ([Award winners, 2020](https://m3.material.io/blog/mda-2020-winners))
- Hold back: pair a few motions with sound or haptics rather than animating everything. ([Award winners, 2021](https://m3.material.io/blog/mda-2021-winners))

## Look at

- [The transitions that were compared](../full/media/blog-motion-research-container-transform/video-1.mp4)
