import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/chip';
import 'lit-m3e/icon';
import 'lit-m3e/progress';
import 'lit-m3e/switch';
import 'lit-m3e/theme';
import { page, snippet } from '../page.js';
import { href } from '../router.js';
import { codeBlock } from '../views/code.js';

// Loaded late, because it needs a browser and the build also reads this page without one.
const openPanel = async () => (await import('../views/settings-panel.js')).toggleSettings();

const sample = html`
  <div
    style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 24px; border-radius: 28px; background: var(--md-sys-color-surface-container); color: var(--md-sys-color-on-surface)"
  >
    <m3e-button>Follow</m3e-button>
    <m3e-button variant="tonal">Message</m3e-button>
    <m3e-chip selected>News</m3e-chip>
    <m3e-switch checked aria-label="Notifications"></m3e-switch>
  </div>
`;

export default page({
  title: 'Theming',
  summary:
    'Everything the components show comes from tokens: custom properties that you can set for the page, or for a part of it.',
  order: 6,
  body: () => html`
    <section data-site-only>
      <h2>Try it on this site</h2>
      <p>
        The panel changes the colours, the contrast and the motion of all pages here, in the ways
        that this page is about.
      </p>
      <p>
        <m3e-button variant="tonal" @click=${openPanel}>
          <m3e-icon slot="icon">tune</m3e-icon>Open the panel
        </m3e-button>
      </p>
    </section>

    <section>
      <h2>Light and dark</h2>
      <p>
        The theme follows the system. To choose for people, set an attribute, on the page or on any
        element:
      </p>
      ${codeBlock(snippet('html', `<html data-theme="dark">`))}
      <p>
        Colours are written with <code>light-dark()</code>, so they also follow
        <code>color-scheme</code> wherever you set it.
      </p>
    </section>

    <section>
      <h2>Contrast and motion</h2>
      ${codeBlock(snippet('html', `<html data-contrast="medium" data-motion="standard">`))}
      <p>
        <code>data-contrast</code> is <code>standard</code>, <code>medium</code> or
        <code>high</code>. Without it, people who ask their system for more contrast get it.
        <code>data-motion</code> is <code>expressive</code>, with springs that bounce, or
        <code>standard</code>, without. Reduced motion is always respected.
      </p>
    </section>

    <section>
      <h2>Colours from one colour</h2>
      <p>
        Give it your colour, and it makes all roles from it, for light and dark, with enough
        contrast between what belongs together.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { applyTheme } from 'lit-m3e/theme';

          await applyTheme(document.documentElement, { source: '#006a6a', variant: 'expressive' });
          `,
        ),
      )}
      <p>
        If the colour does not change at run time, make the CSS once and ship that. Then nothing has
        to be computed in the browser, and the first paint has the right colours.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          // build-theme.js
          import { writeFile } from 'node:fs/promises';
          import { createTheme, themeCss } from 'lit-m3e/theme';

          await writeFile('theme.css', themeCss(await createTheme({ source: '#006a6a' })));
          `,
        ),
      )}
      <p>
        The palettes of the design kit are ready as CSS, too: import
        <code>lit-m3e/palettes.css</code> and set <code>data-palette="teal"</code>. The kit has them
        for the standard contrast only: for more contrast, make the theme from a colour.
      </p>
    </section>

    <section>
      <h2>A theme for a part of the page</h2>
      <p>
        <a href=${href('components/theme')}><code>m3e-theme</code></a> gives its content colours,
        contrast, motion or typefaces of its own, and what it does not set stays as it is around it.
        It can also take the colours from a picture.
      </p>
      <div style="display: grid; gap: 8px; margin-block-start: 16px">
        <m3e-theme source="#146c2e">${sample}</m3e-theme>
        <m3e-theme source="#c2185b" scheme="dark">${sample}</m3e-theme>
      </div>
      ${codeBlock(
        snippet(
          'html',
          `
          <m3e-theme source="#146c2e">…</m3e-theme>
          <m3e-theme source="#c2185b" scheme="dark">…</m3e-theme>
          `,
        ),
      )}
    </section>

    <section>
      <h2>Single tokens</h2>
      <p>All of them have the official names, so what you set works everywhere at once.</p>
      ${codeBlock(
        snippet(
          'css',
          `
          :root {
            --md-ref-typeface-brand: 'Fraunces', serif; /* display, headline, large titles */
            --md-ref-typeface-plain: 'Inter', sans-serif; /* everything else */
            --md-sys-color-primary: light-dark(#0b57d0, #a8c7fa);
          }
          `,
        ),
      )}
    </section>

    <section>
      <h2>One component</h2>
      <p>
        First see if there is a property for it. Some components have custom properties for sizes,
        such as <code>--m3e-side-sheet-width</code>. For the rest there are parts:
      </p>
      ${codeBlock(
        snippet(
          'css',
          `
          m3e-card.ticket::part(surface) {
            border-radius: 28px 28px 4px 4px;
          }
          `,
        ),
      )}
      <p>
        Every component also shows its states, such as <code>:state(pressed)</code>, for your own
        styles around it. The reference of each component lists what it has.
      </p>
    </section>

    <section>
      <h2>With Tailwind</h2>
      <p>
        The reset of Tailwind does not change the components. For your own elements next to them,
        give the roles to Tailwind. With <code>inline</code>, they also follow an
        <code>m3e-theme</code> further out.
      </p>
      ${codeBlock(
        snippet(
          'css',
          `
          @import 'tailwindcss';
          @import 'lit-m3e/theme.css';

          @theme inline {
            --color-primary: var(--md-sys-color-primary); /* bg-primary */
            --color-on-primary: var(--md-sys-color-on-primary); /* text-on-primary */
            --color-surface-container: var(--md-sys-color-surface-container);
            --radius-large: var(--md-sys-shape-corner-large); /* rounded-large */
          }
          `,
        ),
      )}
    </section>
  `,
});
