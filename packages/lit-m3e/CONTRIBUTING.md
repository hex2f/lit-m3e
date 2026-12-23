# Building components for lit-m3e

The goal: Material 3 Expressive as documented, down to the token, with motion that feels alive and
can be interrupted at any point. `button` and `icon-button` are the reference implementations. Read
them first, together with `src/core/`.

## Sources of truth

In this order. `design/README.md` and `design/guidelines/README.md` explain the folders.

1. `design/guidelines/components/<name>.md`: anatomy, measurements, states, behaviour, keyboard,
   and known conflicts with their resolution.
2. `design/guidelines/tokens/<name>.json`: the official tokens.
3. `design/components/<page>/`: the Figma kit. `specs/*.spec.json` has exact values per variant,
   `renders/*.png` (and `*.dark.png`) show what it looks like.
4. `design/guidelines/full/media/**/*.mp4.strip.jpg`: frames of the official motion. The component
   pages link to them under "Look at".

Do not rely on memory of other implementations where these say something. Do not modify `design/`.
If sources disagree and the page gives no resolution, follow the tokens and leave a short comment.

## Files

One folder per component, named like the tag without the prefix:

```
src/<name>/<name>.ts        the element, `m3e-<name>`; closely related elements may share a folder
src/<name>/<name>.css       styles, compiled at build time
test/<name>.test.ts         behaviour, in Chromium, Firefox and WebKit
apps/docs/src/pages/<name>.ts   demos: every variant, size and state. Also used for screenshots
```

A folder is an entry point: `lit-m3e/<name>` loads `src/<name>/<name>.ts`. If a second element lives
in another file of the folder, export it from the main file.

## Styles

- Name official tokens, never copy their values. An unknown name fails the build and lists its
  siblings:
  - `token(button.small.container.height)`: any `md.comp.*` token, without that prefix
  - `token(sys.color.primary)`, `token(sys.shape.corner.large)`, `token(sys.elevation.level2)`
  - `token(sys.motion.spring.fast.spatial)`: duration and easing for `transition` and `animation`
  - `token-mix(sys.color.on-surface, 0.38)`: a colour with an opacity, which can be a token too
  - `typescale: token(sys.typescale.label-large);`: font and letter spacing
- Values that no token covers are fine if the guidelines or the Figma spec give them. Say where from.
- Private custom properties start with `--_`. Set them on `:host` per variant, use them once.
- `[size]`, `[variant]` and so on are only present when they differ from the default.
- Style icons through their slot (`--m3e-icon-size`, `--m3e-icon-fill`, `color`), not `::slotted`,
  so that `m3e-icon` keeps its own transitions. Raw `svg` and `img` need `::slotted` for the size.
- Every rule of the page wins over `:host` and `::slotted`, also `* { margin: 0; padding: 0 }` and
  `img { height: auto }`, which Tailwind has. Where the look depends on such a property, write
  `!important`. `test/resets.test.ts` checks it.
- Keep an icon in one slot over state changes. Moving it to another slot restarts its styles.
- Logical properties everywhere (`inline-size`, `padding-inline`, `inset-inline-start`). For what has
  no logical form use `:host(:dir(rtl)) .x`. WebKit does not match `:dir()` on all elements inside of a
  shadow root.
- Fully round corners are `token(sys.shape.corner.full)` (9999px). Never mix it with small radii on
  one box, CSS then shrinks all of them. Use half of the height for shapes with unequal corners.
- No scroll bar may come or go because of a motion, a touch target or a state layer. They take up
  room for most people with a mouse, even if your own system hides them.
  - What sticks out without being content goes in a box with `contain: layout`, like `.reach` in
    `action.css`. Not on a box with text: it loses its baseline. Add the element to
    `test/scroll-box.test.ts`.
  - A box around something that swings has `overflow: clip`. It gets `auto` in a state, once its
    content is really too long.
  - Such a state changes sizes that are observed. Use `SizeObserver` and its `change()`.
- Support `@media (forced-colors: active)`: borders where only colour separates, `Highlight` for
  selected, `GrayText` for disabled.
- Colours and opacity transition with `effects` springs. Position, size, shape and rotation with
  `spatial` ones.

## Elements

- Extend the fitting base class:
  - `M3eElement`: everything. `setState()` for `:state()`, `setAria()`, `emit()`
  - `ActionElement`: the host is one clickable control: focus, `disabled`, `soft-disabled`, `href`,
    form submission, press state, ripple. Render through `renderSurface()`
  - `ControlElement` / `FormControlElement`: `disabled` / a value in a form, with validation, reset
    and restore
  - `OverlayElement` / `AnchoredElement`: everything in the top layer
- Helpers: `RovingController` (arrow keys), `SlotController` (which slots are filled), `StyleMotion`,
  `PressController`, `drag()`, `strings` (built-in words), `languageOf()`, `icons.ts` (built-in
  icons; add names to `scripts/build-icons.mjs`), `focus.ts`.
- Decorators: `@define('m3e-x')`, `@property(option)` for enums with a default, `@property(flag)` for
  booleans. Booleans default to `false`. Private fields with `#`.
- Vocabulary: `variant` for the colour style or kind, `size` as `xs s m l xl`, `shape` as
  `round square`, `selected` / `checked` / `open` / `value`, `label`.
- Events: `input` and `change` like native controls, `change` can be cancelled where the state can be
  put back. Overlays: `open`, `opened`, `close` (can be cancelled if the user closes it), `closed`,
  which do not bubble. Set the new state before dispatching. No events for changes made by script.
- A parent never forces its children to have a certain tag if a role is enough.
- Constructors do not touch attributes, children or `document`. Rendering must work without a DOM
  (server rendering): guard browser APIs with `isServer`, or use them in `firstUpdated`, `updated` and
  event handlers only. The first update in a browser has to render the same as the server, which knows
  only the attributes: not the children, the elements around, the language or the date. Ask
  `isServed(this)` or `slots.known`; another update follows. `bun run test:ssr` checks it after a
  build, so add new elements to the samples in `test/hydration.mjs`.
- Constants go before the class. Elements can be in the page already, and then run as soon as they are
  defined.
- Document every public thing with JSDoc: a description that says when to use it, `@slot`, `@fires`,
  `@csspart`, `@cssprop`, and a comment on each property. The docs and typings are generated from it.
- Export types for all enums. Add the tag to `HTMLElementTagNameMap`.
- Performance: no layout reads on every render, listeners only while needed, `transform` and
  `opacity` where they can do the job, no timers where an animation event will do.

## Motion

CSS holds the end state; motion only covers the way there. So a component is right without any
animation, and nothing is left behind.

- `transition` in CSS with a spring token: enough for colour, opacity and everything that is rarely
  interrupted.
- `StyleMotion`: morphs CSS properties on every update, and keeps the _velocity_ when interrupted.
  Use it for shape, size and position of anything people press repeatedly.
- `animate()` / `transition()` / `startMotion()` in `core/motion.ts` for the rest. Never call
  `element.animate()` with an own easing if a spring can do it. Set `sync: true` on a `translate` that
  has to match a size, a margin or a clip of another element, or the edge between them trembles.
- `autoLayout()` / `animateLayout()` for children that move because the layout changes,
  `expandFrom()` / `collapseInto()` for a container transform.
- Follow the filmstrips: what moves first, what fades, what overshoots.
- Reduced motion: the helpers skip spatial motion on their own, and so do the spring tokens in CSS.
  Fades stay. Endless motion has to be handled by hand.
- Every motion must survive being reversed in the middle, being triggered ten times in a row, and the
  element being removed.

## Accessibility

- Roles and states are attributes on the element with `setAria`, so that test tools see them. The
  user's own `role` and `aria-label` win.
- Follow the keyboard table of the component page, else the ARIA Authoring Practices.
- Targets are at least 48×48px: `ActionElement` does it with a pseudo-element that takes no space.
- No axe violations: use `expectAccessible()` from `test/helpers.ts`.

## Looking at it

```sh
node apps/docs/scripts/shot.mjs <page>                                 # picture in .context/
node apps/docs/scripts/shot.mjs <page> --demo 3 --theme dark --dir rtl
node apps/docs/scripts/shot.mjs <page> --demo 0 --film "click m3e-button" --ms 500 --frames 12
```

The head of the script lists all options. The film runs at a tenth of the speed, so each frame is
exact. Compare with the renders and filmstrips, side by side.

## Checks

```sh
cd packages/lit-m3e
bunx tsc -p .
bunx vitest run test/<name>.test.ts                     # all three browsers
BROWSERS=chromium bunx vitest run test/<name>.test.ts   # quick
bunx prettier --write src/<name> test/<name>.test.ts
```

## Words

Comments and docs in plain English, short, saying why and not what. No history ("now", "new",
"changed"), no names of other libraries as an explanation.
