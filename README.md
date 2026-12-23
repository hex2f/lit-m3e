# lit-m3e

[Material 3 Expressive](https://m3.material.io) as web components, built with [Lit](https://lit.dev).

- **All of it.** 61 elements: buttons, fields, pickers, lists, menus, navigation, sheets, search,
  carousels, shapes and the rest, each with every variant, size and state of the guidelines.
- **True to the token.** Styles name the official tokens, and a build fails on a name that does not
  exist.
- **Motion on springs.** Everything keeps its speed when it is interrupted. `autoLayout(list)` gives
  the same motion to your own layouts, with one line.
- **For every framework.** Real elements with real forms, real links and server rendering. Typed
  components for React, and types for Svelte, Vue and JSX.

```html
<script type="module">
  import 'lit-m3e/theme.css';
  import 'lit-m3e/button';
  import 'lit-m3e/icon';
</script>

<m3e-button toggle>
  <m3e-icon slot="icon">favorite</m3e-icon>
  Like
</m3e-button>
```

How to use the package is in [packages/lit-m3e](packages/lit-m3e/README.md), and in full in [the docs](https://m3e.leah.dog).

## In this repository

| Folder                                 | What it is                                                              |
| -------------------------------------- | ----------------------------------------------------------------------- |
| [`packages/lit-m3e`](packages/lit-m3e) | The library                                                             |
| [`apps/docs`](apps/docs)               | The docs: live examples of every component, its API, theming and motion |
| [`examples/react`](examples/react)     | A to-do app with React 19                                               |
| [`examples/svelte`](examples/svelte)   | A plant guide with Svelte 5                                             |
| [`design`](design/README.md)           | Guidelines, tokens and the design kit that everything is checked with   |

You need [Bun](https://bun.sh) 1.5 and Node 24.

```sh
bun install
bun run dev          # the docs, at http://localhost:5173
bun run build        # the package, the docs and the examples
bun run test         # in Chromium, Firefox and WebKit
bun run typecheck
bun run lint
```

The examples use the built package, so run `bun run build:lib` before you start one:

```sh
cd examples/react && bun run dev
```

Tests need the browsers once: `cd packages/lit-m3e && bunx playwright install`.

To add or change a component, read [CONTRIBUTING.md](packages/lit-m3e/CONTRIBUTING.md) first.

---

[MIT](LICENSE), except for what is in `design`, and the parts in
[THIRD-PARTY-LICENSES.txt](packages/lit-m3e/THIRD-PARTY-LICENSES.txt).

Not made or endorsed by Google. The design system, its icons and its shapes are Google’s work.
