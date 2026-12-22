# Motion

Components move with springs (the motion physics system). Transitions between screens still use the older easing and duration system. This page covers both, and what to use on the web.

Sources: [How it works](https://m3.material.io/styles/motion/overview/how-it-works) · [Specs](https://m3.material.io/styles/motion/overview/specs) · [Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/applying-easing-duration) · [Easing tokens](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) · [Transition patterns](https://m3.material.io/styles/motion/transitions/transition-patterns) · [Applying transitions](https://m3.material.io/styles/motion/transitions/applying-transitions) · [Motion theming article](https://m3.material.io/m3-expressive-motion-theming) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## Choosing a spring

Three choices: scheme, type, speed.

**1. Scheme**, once for the whole product.

| Scheme | Character | Use |
| --- | --- | --- |
| Expressive | Overshoots the target and settles back | Recommended for most products, hero moments, key interactions |
| Standard | Eases in with minimal bounce | Utilitarian products |

**2. Type**, by what changes.

| Type | For | Overshoot |
| --- | --- | --- |
| Spatial | Position, size, rotation, corner radius, shape | Yes |
| Effects | Colour, opacity | Never |

One interaction usually needs both. A growing button uses a spatial spring for its size and an effects spring for its colour.

**3. Speed**, by how much of the screen moves.

| Speed | Spatial | Effects |
| --- | --- | --- |
| Fast | Small components: switch, buttons | Colour of the switch handle |
| Default | Parts of the screen: bottom sheet, expanding navigation rail. Use this when unsure | Opacity of the content in the rail |
| Slow | Full-screen animation | Full-screen content refresh |

## Spring values

| Token `md.sys.motion.spring.` | Standard: damping / stiffness | Expressive: damping / stiffness |
| --- | --- | --- |
| `fast.spatial` | 0.9 / 1400 | 0.6 / 800 |
| `default.spatial` | 0.9 / 700 | 0.8 / 380 |
| `slow.spatial` | 0.9 / 300 | 0.8 / 200 |
| `fast.effects` | 1 / 3800 | 1 / 3800 |
| `default.effects` | 1 / 1600 | 1 / 1600 |
| `slow.effects` | 1 / 800 | 1 / 800 |

- Each token is a composite of `.damping` and `.stiffness`.
- The scheme is not part of the token name. It is set for the product, so it can be swapped without renaming anything.
- The exact values may differ between watch, phone and tablet. Fast is always faster than default on the same device.
- Interrupted springs continue from their current velocity towards the new target. Animations with a fixed duration do not, so they respond less smoothly to an interruption.

> Conflict: the captions of the two "all speeds" videos call one of them "effects" and the other "spatial". File names and frames show expressive and standard, both moving in space.

## On the web

The site lists the web as compatible, not as implemented. It says:

- Use springs when possible.
- Otherwise use the curves below. They imitate the springs and are meant for animations that are not interrupted and not driven by a gesture.

| Spring | Curve | Duration |
| --- | --- | --- |
| Expressive fast spatial | `cubic-bezier(0.42, 1.67, 0.21, 0.90)` | 350ms |
| Expressive default spatial | `cubic-bezier(0.38, 1.21, 0.22, 1.00)` | 500ms |
| Expressive slow spatial | `cubic-bezier(0.39, 1.29, 0.35, 0.98)` | 650ms |
| Standard fast spatial | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` | 350ms |
| Standard default spatial | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` | 500ms |
| Standard slow spatial | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` | 750ms |
| Fast effects, both schemes | `cubic-bezier(0.31, 0.94, 0.34, 1.00)` | 150ms |
| Default effects, both schemes | `cubic-bezier(0.34, 0.80, 0.34, 1.00)` | 200ms |
| Slow effects, both schemes | `cubic-bezier(0.34, 0.88, 0.34, 1.00)` | 300ms |

- The site gives the four numbers only. Writing them as `cubic-bezier()` is the CSS form (inferred).
- CSS has no spring timing function, so "springs when possible" means a script-driven animation with the damping and stiffness above (inferred).
- Put the curve and its duration in a pair of custom properties per spring, so that the scheme can be swapped in one place (inferred).

## Customising

1. Use one of the two schemes. This is enough for most products.
2. Define an own scheme that returns a spring for each of the six tokens. The article's "playful" example uses spatial damping 0.6 with stiffness 1400 fast, 700 default and 300 slow, and leaves the effects springs unchanged.
3. Swap the scheme for one element or screen, for example standard inside an otherwise expressive product.

Give custom components the scheme's springs, not their own durations, so that they follow a change of scheme.

## What it looks like

Read from sampled video frames.

- **Expressive and standard:** an expressive shape passes its target and comes back. A standard shape stops on the target.
- **Speeds:** expressive fast overshoots clearly; expressive default and slow only slightly. Standard shows no visible overshoot at any speed.
- **Switch:** with the expressive scheme the handle briefly pushes to the end of the track before it settles. With the standard scheme it lands directly.
- **[Button group](../components/button-groups.md):** the pressed button widens and its neighbours get narrower.
- **[FAB menu](../components/fab-menu.md):** the rounded-square FAB becomes a round close button while the items appear.

All component motion in the overview video uses only two springs: expressive fast spatial and expressive fast effects.

## Easing and duration

No longer maintained. Use it for transitions, and for products that have not moved to springs.

### Pairs to start with

| Movement | Easing | Duration |
| --- | --- | --- |
| Begins and ends on screen | Emphasized | 500ms |
| Enters the screen | Emphasized decelerate | 400ms |
| Leaves for good | Emphasized accelerate | 200ms |
| Begins and ends on screen, small and practical | Standard | 300ms |
| Enters, small and practical | Standard decelerate | 250ms |
| Leaves, small and practical | Standard accelerate | 200ms |

- Use the emphasized set for most transitions. Use the standard set for small, quick ones, and where emphasized is not available, as on iOS and the web.
- If an element leaves only for now, such as a drawer, use emphasized. It comes to rest just outside the screen and seems retrievable. Accelerating out says that it is gone.
- Scale the duration with the area that moves.
- Make exits shorter than entrances. The examples use 500ms in and 200ms out.

> Conflict: the pairs table gives 400ms for entering. The enter and exit examples (dialog, bottom sheet) use 500ms.

### Curves

| Token `md.sys.motion.easing.` | CSS |
| --- | --- |
| `emphasized` | None. Use `standard` |
| `emphasized.decelerate` | `cubic-bezier(0.05, 0.7, 0.1, 1)` |
| `emphasized.accelerate` | `cubic-bezier(0.3, 0, 0.8, 0.15)` |
| `standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `standard.decelerate` | `cubic-bezier(0, 0, 0, 1)` |
| `standard.accelerate` | `cubic-bezier(0.3, 0, 1, 1)` |

> Conflict: emphasized is a two-part path on Android (`M 0,0 C 0.05,0 0.133333,0.06 0.166666,0.4 C 0.208333,0.82 0.25,1 1,1`). The token file and the CSS column fall back to standard, which is a different curve.

### Durations

| Token `md.sys.motion.duration.` | 1 | 2 | 3 | 4 | Use |
| --- | --- | --- | --- | --- | --- |
| `short` | 50ms | 100ms | 150ms | 200ms | Small and practical. Selection controls: 200ms, standard |
| `medium` | 250ms | 300ms | 350ms | 400ms | Part of the screen. FAB to sheet: 400ms, emphasized |
| `long` | 450ms | 500ms | 550ms | 600ms | Large. Card to full screen: 500ms, emphasized |
| `extra-long` | 700ms | 800ms | 900ms | 1000ms | Rare, without user input. Auto-advancing carousel: 1000ms, emphasized |

## Transition patterns

| Situation | Pattern |
| --- | --- |
| An element opens into its own detail, shallow hierarchy, hero moment | Container transform |
| One level deeper or back | Forward and backward |
| Between peers: tabs, carousel, gallery | Lateral |
| Between destinations of a navigation bar, rail or drawer | Top level |
| A component appears over or beside the current screen | Enter and exit |
| Content is still loading | Skeleton loader |

### Container transform

For cards, list items, images in a gallery, search boxes, sheets, chips and FABs.

- Keep one element through the whole transition, usually the container, sometimes a hero image. In the examples a card keeps its colour while it grows to the full screen and the new content fades in inside it.
- A FAB can grow into a sheet; its icon stays visible throughout.
- This is the strongest and most dramatic link between two states. Do not use it in deep hierarchies or for practical navigation such as settings: the motion becomes too much.

### Forward and backward

For lists, cards, buttons and links.

- Slide horizontally. Android slides a short distance and fades; iOS slides the new screen over the old one, which moves more slowly.
- Use the platform's default. The site names none for the web.
- Do not use it for a hero moment such as opening a photo memory. Use a container transform.

### Lateral

For tabs, carousels and image galleries.

- Slide old and new content together, as one group. No fade, no parallax: the plain slide shows that the content can be swiped.
- Do not use it to go down a hierarchy, or between top-level destinations. It suggests peers that can be swiped, and it conflicts with the swipe gestures of carousels and list items.

### Top level

- Fade the old screen out quickly, then fade the new one in. In the examples the navigation stays in place and only its indicator changes.
- Do not share elements or slide. The destinations are not related.

### Enter and exit

Inside the screen: FABs, dialogs, menus, snackbars, time pickers, tooltips.

- Android: expand and collapse along x or y. Avoid scaling and z-axis motion, because they suggest a change in elevation.
- iOS: scale in evenly, fade out.
- Expand away from the nearest edge. A menu at the top opens downwards, a snackbar at the bottom opens upwards.

Across the edge of the screen: app bars, banners, navigation bar, rail and drawer, sheets.

- Android: expand or collapse while sliding. iOS: slide without changing shape.
- Let a sheet on the same level as the content make the content area smaller.
- Bars may slide away on scroll to free space.
- Always use the same edge for the same thing: notifications from the top, the navigation drawer from the left, sheets and keyboard from the bottom.

Do not use enter and exit to move through a hierarchy: a slide over the full height is too much and hides the relation between the screens.

### Skeleton loader

- Show placeholders where the content will appear.
- Pulse them subtly, from the top left to the bottom right.
- Fade the content in quickly on top once it is loaded.

## Rules for every transition

- **Reduced motion:** when the setting is on, replace slides and scaling with subtle fades, and turn off parallax and shape morphing.
- **Consistency:** use the same pattern for the same kind of navigation everywhere.
- **Stable layout:** content must not jump or pop in while loading.
- **No jump cuts,** except where speed is everything, such as a menu in a productivity app.
- **One spatial model:** a horizontal carousel stays horizontal when it is expanded.
- **One direction:** move grouped elements along one axis. Only an important element, such as a hero image, travels separately.
- **Clean fades:** fade the old content out completely before the new content comes in. If a crossfade is needed, keep it short and place it in the fastest part.
- **Simple style:** no bouncy springs on common transitions.

## Do and don't

Do
- Fade a dialog quickly if it appears in the middle of the screen, so that the see-through phase is hidden.
- Use the platform's transition for everyday navigation: it stays current.

Don't
- Let colour or opacity overshoot. Use effects springs for them.
- Fade a bottom sheet in or out: the content below shows through.
- Move many elements in different directions: nobody can follow them.
- Fade content during a lateral slide: it then looks like forward and backward.
- Make a transition so short that it jars, or so long that people wait.

## Look at

- Expressive spring, [video](../full/media/styles-motion-overview/m0g74buu-00-scheme-spring-expressive-export.mp4) and [frames](../full/media/styles-motion-overview/m0g74buu-00-scheme-spring-expressive-export.mp4.strip.jpg): passes the target and returns
- Standard spring, [video](../full/media/styles-motion-overview/m0g75t7b-00-scheme-spring-standard-export.mp4) and [frames](../full/media/styles-motion-overview/m0g75t7b-00-scheme-spring-standard-export.mp4.strip.jpg): stops on the target
- Components, [video](../full/media/styles-motion-overview/m0g79o8z-00-versatile-export.mp4) and [frames](../full/media/styles-motion-overview/m0g79o8z-00-versatile-export.mp4.strip.jpg): button group, FAB menu and toolbar on two springs
- Container transform, [video](../full/media/styles-motion-transitions/lyfrcr6e-gm3-transitions-transitionpatterns-3-3-v01.mp4) and [frames](../full/media/styles-motion-transitions/lyfrcr6e-gm3-transitions-transitionpatterns-3-3-v01.mp4.strip.jpg): a card and a search box growing to full screen
- Enter and exit, [video](../full/media/styles-motion-transitions/lyfs2znj-gm3-transitions-transitionpatterns-7-1-v01.mp4) and [frames](../full/media/styles-motion-transitions/lyfs2znj-gm3-transitions-transitionpatterns-7-1-v01.mp4.strip.jpg): a dialog on Android and iOS, scrim first
- Reduced motion, [video](../full/media/styles-motion-transitions/lygy2t4f-gm3-styles-motion-transitions-applyingtransitions-1-v01.mp4) and [frames](../full/media/styles-motion-transitions/lygy2t4f-gm3-styles-motion-transitions-applyingtransitions-1-v01.mp4.strip.jpg): the default next to the fade
