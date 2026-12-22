# Components: research and reasons

Why several components look and behave the way they do, with study results. From the Material blog, 2020-2024. For current specs use the component pages; this file explains the choices.

Sources: [What does your UI say to your users? (2024)](https://m3.material.io/blog/testing-material-3) · [Reinventing the carousel (2023)](https://m3.material.io/blog/material-3-carousel-research-design) · [The 24-hour Clock Design Challenge (2022)](https://m3.material.io/blog/24-hour-clock-design-research) · Android [1.4.0 (2021)](https://m3.material.io/blog/android-stable-release-1-4), [1.7.0 (2022)](https://m3.material.io/blog/android-stable-release-1-7-0), [1.8.0 (2023)](https://m3.material.io/blog/android-stable-release-1-8-0), [1.9.0 (2023)](https://m3.material.io/blog/android-stable-release-1-9-0), [1.10.0 (2023)](https://m3.material.io/blog/android-stable-release-1-10-0), [1.11/1.12 (2024)](https://m3.material.io/blog/android-stable-release-1-12-0) · Compose [1.0 (2022)](https://m3.material.io/blog/material-3-compose-stable), [1.1 (2023)](https://m3.material.io/blog/material-3-compose-1-1), [1.3 (2024)](https://m3.material.io/blog/material-3-compose-1-3)

## Testing a visual design

From [What does your UI say, 2024](https://m3.material.io/blog/testing-material-3). Ask people to compare two designs on three things:

| Dimension | Ask whether the design |
| --- | --- |
| Hierarchy | draws attention to the most important features; is informative |
| Perceived utility | is obvious to use; has a clear main function |
| Style | is modern, clean, visually appealing, energetic, emotive, positive, playful, friendly, creative; has personality, a good vibe |

This measures first impressions. It does not replace a usability test.

Result for an email app, M3 against M2, 229 people in the US. Only significant differences:

| Question | Chose M3 |
| --- | --- |
| Informative | 92% |
| Draws attention effectively | 81% |
| Obvious to use | 77% |
| Clear main function | 76% |
| Creative | 63% |
| Personality | 63% |
| Playful | 35% (65% chose M2) |

The authors suggest these causes, which were not tested separately:

- Give the main action a large button **with a text label**.
- Make the names in a list prominent.
- Show a full search bar, not only a search icon.
- Use larger areas of colour for a more playful look. M2's coloured app bar probably won that question.

## Carousel

### Choosing a layout

From [Reinventing the carousel, 2023](https://m3.material.io/blog/material-3-carousel-research-design): a survey of 202 people on five variants, then interviews on two.

- Use multi-browse with previews for quick, low-stakes picks.
- Show few items and move slowly for big commitments, such as choosing a two-hour film.
- Decide by how deeply people browse and how much they commit. Visual preference did not decide the fit.
- Show a count or position with hero and vertical layouts. People were unsure how many items those held. (the count is inferred)
- People of all tested ages understood every variant.

### Building it

- Vary the width of the last visible item, so it signals more content. ([Research, 2023](https://m3.material.io/blog/material-3-carousel-research-design))
- Crop small items to the most telling part of the image. (same post)
- **Mask items instead of resizing their content**, and add parallax. Clip and border must follow the mask. ([1.9.0, 2023](https://m3.material.io/blog/android-stable-release-1-9-0); [Compose 1.3, 2024](https://m3.material.io/blog/material-3-compose-1-3))
- Check text inside an item against the mask. ([1.9.0, 2023](https://m3.material.io/blog/android-stable-release-1-9-0))
- Multi-browse: fit as many large items as possible with the least resizing, then add medium and small. At the end of the list the order mirrors. (same post)
- Uncontained: use where the aspect ratio matters, such as album covers. Let the last item peek. ([1.12, 2024](https://m3.material.io/blog/android-stable-release-1-12-0))
- Full-screen: vertical only. (same post)
- Always snap hero and full-screen. (same post) The current page also recommends it for multi-browse.

Now also required: a way to see every item without horizontal scrolling, such as a "Show all" button. ([carousel page](https://m3.material.io/components/carousel/guidelines)) That page also lists a sixth layout, uncontained multi-aspect ratio.

## Time picker, 24-hour

From [24-hour Clock, 2022](https://m3.material.io/blog/24-hour-clock-design-research): over 50 prototypes, four finalists, two studies with more than 50 people in six countries. 10% considered themselves low-vision. They set 10:00, 17:30 and 02:00.

- Default 24-hour users to **typed input**. A large majority found it least confusing, and it caused fewer errors.
- Offer the dual-ring dial as an option, and remember the choice.
- Do not use a single 24-hour ring. It caused the widest range of errors, and only 4% found it least confusing.
- Say whether the field is 12-hour or 24-hour.

Status: the dual ring and the input toggle are on the current [time pickers page](https://m3.material.io/components/time-pickers/guidelines), which also adds a scroll variant. It does not repeat the typed-input default for 24-hour users.

## Other components

| Component | Rule | From | Status |
| --- | --- | --- | --- |
| Switch | On: larger handle, may hold an icon. Off: smaller handle, lower contrast. It grows while pressed | 1.7.0, Compose 1.0 (2022) | Current: 16, 24 and 28dp |
| Side sheet | Standard: both areas stay usable. Modal: blocks content, closes on an outside tap | 1.8.0 (2023) | Current |
| Side sheet | Coplanar: main content shrinks beside it. Large screens only | 1.8.0 (2023) | Not a listed variant now; described under [transitions](https://m3.material.io/styles/motion/transitions/transition-patterns) |
| Side sheet | May open from either edge | 1.10.0 (2023) | Current |
| Search | The bar opens a full-screen view on small screens and a docked one on larger | 1.8.0, Compose 1.1 (2023) | Current; the contained style is now recommended |
| Badge | Top corners only, trailing by default. Bottom corners are deprecated | 1.10.0 (2023) | Current |
| Top app bar | Pinned: container changes colour on scroll. Enter-always: hides on scroll down, returns on scroll up | Compose 1.1 (2023) | Current; medium and large are replaced by the flexible versions |
| Tooltip | Plain: names an unlabelled control. Rich: title, text, action. Persistent ones close on an outside tap | Compose 1.1 (2023) | Current |
| Navigation rail | 3 to 7 destinations | 1.4.0 (2021) | Current |
| Button | Maximum width 320dp | 1.4.0 (2021) | Not on the current page |
| Circular progress | Diameter at least twice the track thickness | 1.4.0 (2021) | Not on the current page |
| Segmented button | Added in Compose 1.2 (2024) | Compose 1.2 | Replaced by the connected button group |

## Shape

- Pick the corner radius for the size of the component. 4dp is 10% of a 40dp button and hardly visible on a drawer. ([Theme: Shape, 2020](https://m3.material.io/blog/design-material-theme-shape))
- Let the logo or typeface suggest the shape. (same post)
- Drop a bottom sheet's bottom corners to 0 where it meets the screen edge. ([Theme on Android: Shape, 2020](https://m3.material.io/blog/android-material-theme-shape))
- The seven-step scale in [1.7.0 (2022)](https://m3.material.io/blog/android-stable-release-1-7-0) is **replaced** by ten steps: 0, 4, 8, 12, 16, 20, 28, 32, 48dp and full. ([corner radius scale](https://m3.material.io/styles/shape/corner-radius-scale))

## Look at

- [M2 against M3 results](../full/media/blog-testing-material-3/image-1.png): the full chart. An asterisk marks a significant difference; other values are not printed.
- [Final 24-hour pickers](../full/media/blog-24-hour-clock-design-research/image-6.png): typed input and dual-ring dial.
- [Carousel masks](../full/media/blog-android-stable-release-1-9-0/image-1.png): one image at several mask levels.
- [Carousel in use](../full/media/blog-material-3-carousel-research-design/video-2.mp4): shape, motion and parallax.
