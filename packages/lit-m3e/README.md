# lit-m3e

[Material 3 Expressive](https://m3.material.io) as web components, built with [Lit](https://lit.dev).

```sh
npm install lit-m3e lit
```

## Use

Load the theme once, and import the elements that you use:

```css
@import 'lit-m3e/theme.css';
```

```html
<script type="module">
  import 'lit-m3e/button';
  import 'lit-m3e/dialog';
</script>

<m3e-button id="delete" variant="tonal">Delete</m3e-button>

<m3e-dialog>
  <h2 slot="headline">Delete this trip?</h2>
  The photos stay in your library.
  <m3e-button slot="actions" variant="text" data-close>Keep</m3e-button>
  <m3e-button slot="actions" data-close="delete">Delete</m3e-button>
</m3e-dialog>
```

`import 'lit-m3e'` loads all of them.

The elements use the fonts of the page. Load Roboto, or name your own with
`--md-ref-typeface-brand` and `--md-ref-typeface-plain`, and
[Material Symbols](https://fonts.google.com/icons) for `<m3e-icon>`.

Controls fire `input` and `change` like native ones, work in forms with validation, and take a
`<label>`. What opens and closes fires `open`, `opened`, `close` and `closed`.

## React

```tsx
import { Button } from 'lit-m3e/react/button';
import { Switch } from 'lit-m3e/react/switch';

<Switch checked={on} onChange={(event) => setOn(event.currentTarget.checked)} />;
```

For the plain tags, `import 'lit-m3e/jsx'` adds the types.

## Svelte, Vue and others

The tags work as they are. Types come with `import 'lit-m3e/svelte'` or `import 'lit-m3e/vue'`. For
HTML files in VS Code, add
`node_modules/lit-m3e/dist/vscode.html-custom-data.json` to `html.customData`.

## Motion

```ts
import { animateLayout, autoLayout } from 'lit-m3e/motion';

// The children glide whenever they are added, removed, moved or resized.
autoLayout(list);

// For one change. Elements with the same `data-layout-id` become each other.
animateLayout(gallery, () => gallery.classList.toggle('grid'));
```

`<ul ref={autoLayout}>` in React and `<ul {@attach autoLayout}>` in Svelte do the same.

## Themes

```ts
import { applyTheme } from 'lit-m3e/theme';

applyTheme(document.documentElement, { source: '#006a6a', variant: 'expressive' });
```

The source can be a colour or an image. Colours follow the light or dark setting of the system, or
`data-theme="dark"` on any element. Contrast and reduced motion follow the system, too.

## Browsers

Current versions of Chrome, Edge, Firefox and Safari. There are no polyfills.

---

MIT. Parts of it are Google’s work under the Apache License 2.0: see `THIRD-PARTY-LICENSES.txt`.

Not made or endorsed by Google.
