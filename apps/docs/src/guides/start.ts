import { html } from 'lit';
import { page, snippet } from '../page.js';
import { href } from '../router.js';
import { codeBlock } from '../views/code.js';

export default page({
  title: 'Get started',
  summary: 'Install the package, load the theme, and use the elements like any other tag.',
  order: 1,
  body: () => html`
    <section>
      <h2>Install</h2>
      ${codeBlock(snippet('sh', `bun add lit-m3e lit`))}
      <p>
        Or <code>npm install</code>, <code>pnpm add</code> and so on. Everything is an ES module,
        and nothing has to be compiled.
      </p>
    </section>

    <section>
      <h2>Load the theme</h2>
      <p>
        One stylesheet has all tokens: colours for light and dark, contrast, type, shape and motion.
        The elements work without it, in the baseline colours. With it, they follow the system’s
        settings and your own.
      </p>
      ${codeBlock(
        snippet(
          'css',
          `
          @import 'lit-m3e/theme.css';
          @import 'lit-m3e/typography.css'; /* optional: classes such as .md-typescale-title-large */

          body {
            background: var(--md-sys-color-surface);
            color: var(--md-sys-color-on-surface);
            font: var(--md-sys-typescale-body-large);
          }
          `,
        ),
      )}
    </section>

    <section>
      <h2>Use an element</h2>
      <p>Import the ones that you need. Each import registers its tag.</p>
      ${codeBlock(
        snippet(
          'html',
          `
          <script type="module">
            import 'lit-m3e/button';
            import 'lit-m3e/icon';
          </script>

          <m3e-button variant="tonal">
            <m3e-icon slot="icon">send</m3e-icon>
            Send
          </m3e-button>
          `,
        ),
      )}
      <p>
        <code>import 'lit-m3e'</code> loads all of them, which is handy for a prototype. In an app
        the single imports keep the bundle small.
      </p>
    </section>

    <section>
      <h2>Fonts</h2>
      <p>
        Text is in Roboto, and icons come from the Material Symbols font. Load both the way you load
        fonts, from Google Fonts or from your own server:
      </p>
      ${codeBlock(
        snippet(
          'html',
          `
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&family=Roboto:wght@100..900&display=block"
          />
          `,
        ),
      )}
      <p>
        The font has all axes, so that icons can fill when something is selected. You can also put
        an <code>svg</code> wherever an icon goes. The icons inside of the components, such as
        arrows and check marks, are built in.
      </p>
    </section>

    <section>
      <h2>In a framework</h2>
      <p>
        The elements work in every framework that can write a tag. There is more help for
        <a href=${href('start-react')}>React</a>, <a href=${href('start-svelte')}>Svelte</a> and
        <a href=${href('start-frameworks')}>others</a>.
      </p>
    </section>

    <section>
      <h2>Events</h2>
      <p>
        Controls fire <code>input</code> and <code>change</code>, like native ones, after a person
        has changed something. Setting a property from a script fires nothing. What opens and closes
        fires <code>open</code>, <code>opened</code>, <code>close</code> and <code>closed</code>,
        and <code>close</code> can be cancelled.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          dialog.addEventListener('close', (event) => {
            if (event.reason === 'escape' && hasChanges) event.preventDefault();
          });
          `,
        ),
      )}
    </section>

    <section>
      <h2>Forms</h2>
      <p>
        Fields, checkboxes, sliders and pickers are form controls: they have a <code>name</code>,
        appear in <code>FormData</code>, take part in validation and work with
        <code>&lt;label&gt;</code>, <code>&lt;fieldset disabled&gt;</code> and
        <code>form.reset()</code>.
      </p>
    </section>

    <section>
      <h2>Browsers</h2>
      <p>
        Tested in current versions of Chromium, Firefox and WebKit. The library uses what they all
        have today: anchor positioning, popovers, <code>:state()</code>, view transitions. It does
        not ship polyfills.
      </p>
    </section>
  `,
});
