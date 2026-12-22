# Colour

Colour is assigned through roles (`md.sys.color.*`), never through fixed values. The scheme behind the roles can then change (light, dark, contrast level, user or content colour) without touching a component.

Sources: [System](https://m3.material.io/styles/color/system/overview) · [How it works](https://m3.material.io/styles/color/system/how-the-system-works) · [Roles](https://m3.material.io/styles/color/roles) · [Choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme) · Static: [baseline](https://m3.material.io/styles/color/static/baseline), [custom brand](https://m3.material.io/styles/color/static/custom-brand) · Dynamic: [choosing a source](https://m3.material.io/styles/color/dynamic/choosing-a-source), [user-generated](https://m3.material.io/styles/color/dynamic/user-generated-source), [content-based](https://m3.material.io/styles/color/dynamic/content-based-source) · Advanced: [apply](https://m3.material.io/styles/color/advanced/apply-colors), [define](https://m3.material.io/styles/color/advanced/define-new-colors), [adjust](https://m3.material.io/styles/color/advanced/adjust-existing-colors) · [Resources](https://m3.material.io/styles/color/resources) | Tokens: [`tokens/_system.json`](../tokens/_system.json)

## Rules that always apply

- Give every part of a component a role. Do not use hex values or palette tones: they break in dark theme and under contrast control.
- Combine roles only in the pairs and layer orders below. Other combinations can look fine at standard contrast and become unreadable at another contrast level.
- Put text and icons on a fill with the matching "on" role: `on-primary` on `primary`, `on-primary-container` on `primary-container`.
- Use "container" roles as fills only, never for text or icons.
- Use a "variant" role for the lower-emphasis version of the same thing.
- Keep the role of a layout region the same at every breakpoint.
- Check a design in light and dark, at the three contrast levels, and with several source colours (red, yellow, green, blue).

## Roles

There are 26 standard roles for accents, errors, surfaces and outlines. The tone columns give the palette tone in the baseline scheme for light and dark theme; the hex values are in the token file.

### Accent and error

| Role | Light | Dark | Use it for |
| --- | --- | --- | --- |
| `primary` | primary 40 | primary 80 | The most prominent fills, text and icons on a surface: high-emphasis buttons, active states |
| `on-primary` | primary 100 | primary 20 | Text and icons on `primary` |
| `primary-container` | primary 90 | primary 30 | A fill that stands out from the surface, for key components such as the FAB |
| `on-primary-container` | primary 30 | primary 90 | Text and icons on `primary-container` |
| `secondary` | secondary 40 | secondary 80 | Less prominent fills, text and icons, for example in filter chips |
| `on-secondary` | secondary 100 | secondary 20 | Text and icons on `secondary` |
| `secondary-container` | secondary 90 | secondary 30 | Quiet fills: tonal buttons, the selected state of a navigation item |
| `on-secondary-container` | secondary 30 | secondary 90 | Text and icons on `secondary-container` |
| `tertiary` | tertiary 40 | tertiary 80 | Contrasting accents on small elements that deserve attention but are not urgent: badges, notifications |
| `on-tertiary` | tertiary 100 | tertiary 20 | Text and icons on `tertiary` |
| `tertiary-container` | tertiary 90 | tertiary 30 | Contrasting container fill, for example an input field |
| `on-tertiary-container` | tertiary 30 | tertiary 90 | Text and icons on `tertiary-container` |
| `error` | error 40 | error 80 | Urgent fills, text and icons on a surface |
| `on-error` | error 100 | error 20 | Text and icons on `error` |
| `error-container` | error 90 | error 30 | Attention-grabbing container fill |
| `on-error-container` | error 30 | error 90 | Text and icons on `error-container` |

- Pick primary, secondary or tertiary by importance, not by looks. Tertiary is the free choice: use it where the design needs a wider range of colour.
- Error stays the same in dynamic schemes. It still switches between light and dark.

> Conflict: the diagram that maps palettes to roles shows a near-black tone 10 for the light-theme `on-*-container` roles. The tokens and the August 2024 update use tone 30.

### Surface

| Role | Light | Dark | Use it for |
| --- | --- | --- | --- |
| `surface` | neutral 98 | neutral 6 | Default background |
| `on-surface` | neutral 10 | neutral 90 | Text and icons on any surface or surface container. Default text colour |
| `on-surface-variant` | neutral variant 30 | neutral variant 80 | Lower-emphasis text and icons on any surface or surface container |
| `surface-container-lowest` | neutral 100 | neutral 4 | Lowest-emphasis container |
| `surface-container-low` | neutral 96 | neutral 10 | Default for elevated buttons and elevated cards |
| `surface-container` | neutral 94 | neutral 12 | Default container; top and bottom bars |
| `surface-container-high` | neutral 92 | neutral 17 | Default for basic dialogs and surface FABs |
| `surface-container-highest` | neutral 90 | neutral 22 | Default for filled text fields and the track of an off switch |
| `inverse-surface` | neutral 20 | neutral 90 | A fill that contrasts with the surrounding UI, such as a snackbar |
| `inverse-on-surface` | neutral 95 | neutral 20 | Text and icons on `inverse-surface` |
| `inverse-primary` | primary 80 | primary 40 | Actions on `inverse-surface`, such as the snackbar's text button |
| `scrim` | neutral 0 | neutral 0 | Layer behind modals, at 32% opacity. See [elevation](elevation.md) |
| `shadow` | neutral 0 | neutral 0 | Shadows |

- Common base: `surface` for the body and `surface-container` for the navigation area.
- Use the other container levels for hierarchy and nested containers, mainly on expanded screens. The names order emphasis, not elevation.
- Give overlapping areas different roles so that their edges show.
- Neutral components have a default surface role that you may remap.

### Outline

| Role | Light | Dark | Use it for |
| --- | --- | --- | --- |
| `outline` | neutral variant 50 | neutral variant 60 | Boundaries that matter, such as the outline of a text field |
| `outline-variant` | neutral variant 80 | neutral variant 30 | Decoration, such as dividers and card outlines, or where the content already gives 4.5:1 |

### Add-on roles

Most products do not need these. If in doubt, leave them out.

| Role | Tone, both themes | Use it for |
| --- | --- | --- |
| `primary-fixed`, `secondary-fixed`, `tertiary-fixed` | 90 | A container fill that must not change between light and dark |
| `primary-fixed-dim`, `secondary-fixed-dim`, `tertiary-fixed-dim` | 80 | The same with a stronger tone |
| `on-primary-fixed`, `on-secondary-fixed`, `on-tertiary-fixed` | 10 | Text and icons on the matching fixed colour |
| `on-primary-fixed-variant`, `on-secondary-fixed-variant`, `on-tertiary-fixed-variant` | 30 | Lower-emphasis text and icons on the matching fixed colour |

| Role | Light | Dark | Use it for |
| --- | --- | --- | --- |
| `surface-dim` | neutral 87 | neutral 6 | The dimmest surface in either theme, for example a rail beside a bright pane |
| `surface-bright` | neutral 98 | neutral 24 | The brightest surface in either theme, for example a chat window |

`surface` flips with the theme: brightest of all when light, dimmest when dark. `surface-bright` and `surface-dim` keep their place in both.

### Legacy roles

The tokens still contain `background`, `on-background`, `surface-variant`, `surface-tint` and `surface-tint-color`. Use `surface` instead of `background`. Surface tint is deprecated: tone-based surface containers replaced it.

> Conflict: the site counts "26" standard roles in one place and "26+" in another, and the overview diagram shows 45 swatches with the add-on roles included.

## Contrast

| Level | Result |
| --- | --- |
| Standard (default) | Mixes high and low contrast to show hierarchy |
| Medium | At least 3:1 |
| High | 7:1 for essential elements, for example the content of a card but not its container |

- The levels apply to light and dark theme and are part of the tokens. A custom component supports them as soon as it uses paired roles.
- Text needs 4.5:1 when small and 3:1 when large. See [typography](typography.md#colour-and-contrast).
- Only "on" pairs are guaranteed to be readable. Check any other combination yourself.
- A boundary that identifies a target needs 3:1 against the surface.
- Contrast comes from the distance in tone. Tones 50 and 98 give more than 3:1; tones 30 and 98 give more than 7:1.

## Do and don't

Do
- Use `primary`, `secondary` or `tertiary` where contrast matters, because they adapt to the theme.
- Use `outline-variant` for dividers and cards, because they are not targets.
- Use `outline-variant` on the border of a chip or button only if the text or icon inside reaches 4.5:1.

Don't
- Pair `primary` with `primary-container`, or put `on-surface` on `secondary-container`: the text disappears when the contrast level changes.
- Use `outline` for dividers or for components that hold several elements, such as cards: it is meant for important boundaries.
- Use `outline-variant` to show hierarchy or the edge of a target: its contrast is too low. Use `outline` or another colour with 3:1.
- Use fixed roles where contrast is needed: they do not adapt to the theme.

## Choosing a scheme

| Choose | When | You give up |
| --- | --- | --- |
| Static, baseline | You are not ready for dynamic colour; you migrate from M2; enterprise product; iOS | Personal colours, content colours, user-controlled contrast |
| Static, custom brand | The product must look like its brand everywhere | The same, and your team maintains the scheme |
| Dynamic, user-generated | You want personalisation from the wallpaper | Identical colours on every device |
| Dynamic, content-based | Content leads, and a part of the UI sits next to its source image, such as a media player | The same, and it takes some customisation |
| Several sources | More than one of these applies | Simplicity |

- Design with the baseline scheme first and get the role mapping right. Then test other source colours. The mapping stays the same; only the values change.
- If you are unsure whether you will mix static and dynamic colour, start with dynamic. Static colours can be added later.

### Static

- The baseline scheme is complete for light and dark theme and works without further choices.
- For a brand scheme, enter the brand hex as the primary source colour in Material Theme Builder. Optionally set secondary, tertiary, error, neutral and neutral variant too.
- Theme Builder exports to Web and JSON, and to Jetpack Compose, Android Views and Flutter.

### Dynamic

1. Take one source colour: from the wallpaper, from in-app content (both by quantization), or by hand.
2. An algorithm derives five key colours: primary, secondary, tertiary, neutral, neutral variant.
3. Each key colour becomes a tonal palette from 0 (black) to 100 (white) in steps of 10, plus 95, 98 and 99. Some palettes have more tones.
4. Tones are assigned to roles for light and dark theme.
5. Components read the roles.

The algorithms are in the Material Color Utilities (MCU) library:

- User-generated: fixed tones, based on system design and user preferences.
- Content-based: tones move towards the look of the source image while contrast is kept.
- Custom colours: stay close to the input, for brand or semantic colours.

> Conflict: the alt texts of the palette diagrams speak of 13 tones. The text and the diagram show 14.

### HCT

Colours are defined by hue, chroma and tone.

| Dimension | Range | Meaning |
| --- | --- | --- |
| Hue | 0–360, circular | The kind of colour |
| Chroma | 0 to about 120 | How colourful it is. The maximum depends on hue and tone |
| Tone | 0–100 | How light it is. This alone decides contrast |

Do not mix HCT with HSL. Three colours with HCT tone 78 have HSL lightness 83, 65 and 77.

## Advanced: apply

### Several schemes on one screen

- Start from a baseline or user-generated scheme. Add content colour only inside contained areas.
- Use at most two schemes from different source types on one screen.
- Keep the source image visible where its colour is used, so that people see where the colour comes from.
- Use content colour to direct attention, and to connect an item in a list with its action.
- A full-screen content colour suits an immersive moment, such as media controls or a purchase flow.
- Leave semantic colours alone. A red error or a green confirmation must keep its colour.

### Remapping a component

- Pick the replacement role by how the colour is used, for example `surface` for a background with `on-surface` for its text.
- Keep the contrast the component needs.
- If no role fits, define a new colour or adjust the scheme. Do not fall back to a fixed value.

## Advanced: define

### Static colours in a dynamic scheme

Use this for semantic or brand colours. One input colour returns four roles that behave like the accent roles: `X`, `on X`, `X container`, `on X container`, for example Success.

- Do not define a red for errors. The error roles exist.
- Harmonize static colours to move their hue a little towards the scheme's primary colour (MCU `blend`). The shift is limited, so red stays red.
- Do not harmonize colours that must stay exact, such as brand colours or transit lines.
- Check harmonized colours with several primary colours, because the shift depends on them.

### New roles

Do this only when no other solution works. Specify:

- a palette (primary, secondary, tertiary, neutral, neutral variant or error) and a reference tone for light and dark;
- which roles it is paired with, and any difference in tone that must remain;
- the contrast it needs.

Example: "primary graphic" uses primary 50 and gives 3:1 against `primary-container`, for a large weather icon.

## Advanced: adjust

- **Own baseline:** set primary, secondary, tertiary, neutral and neutral variant. Keep the usual relations: secondary, neutral variant and neutral share the hue of primary with less and less chroma; tertiary changes the hue.
- **Own dynamic scheme:** set hue and chroma for each of the five groups and generate the scheme with MCU, for example for a more vibrant result from the same wallpaper.
- **Colour fidelity:** moves tones towards the input colour, for example when a dark brand colour comes back too light. In Theme Builder this is "match color", on by default for custom baselines and static colours. In code it is a boolean per role. Keep the "on" pairs together, because fidelity changes tones.

## Look at

- [All roles](../full/media/styles-color-roles/ly2ms4t2-1.png): how the groups and pairs fit together
- [Default surface containers](../full/media/styles-color-roles/ly2n2wcp-17.png): which component uses which level
- [Broken pairing](../full/media/styles-color-roles/ly2mt0z5-3.png): two buttons becoming unreadable as contrast changes
- [Outline and outline variant](../full/media/styles-color-roles/ly2n7081-19.png): text field and divider
- [Contrast levels](../full/media/styles-color-system/mrwa9ldv-21.png): one screen at standard, medium and high
- [Baseline scheme](../full/media/styles-color-static/mx82xoh4-7.png): every role with its tone, light theme
