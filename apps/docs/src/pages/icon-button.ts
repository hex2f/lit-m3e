import { html } from 'lit';
import 'lit-m3e/icon-button';
import 'lit-m3e/icon';
import 'lit-m3e/menu';
import { page } from '../page.js';

const variants = ['filled', 'tonal', 'outlined', 'standard'] as const;
const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;
const widths = ['narrow', 'default', 'wide'] as const;

export default page({
  title: 'Icon button',
  tags: ['m3e-icon-button'],
  group: 'Actions',
  summary:
    'Icon buttons help people take minor actions with one tap, or turn something on and off.',
  spec: 'https://m3.material.io/components/icon-buttons/overview',
  demos: [
    {
      title: 'Colour styles',
      text: 'Give each an aria-label that says what it does. The icon alone has no name.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-icon-button variant=${variant} aria-label="Settings">
              <m3e-icon>settings</m3e-icon>
            </m3e-icon-button>
          `,
        )}
      `,
    },
    {
      title: 'Sizes and widths',
      layout: 'column',
      content: () => html`
        ${widths.map(
          (width) =>
            html`<div class="row">
              ${sizes.map(
                (size) =>
                  html`<m3e-icon-button size=${size} width=${width} aria-label="Search">
                    <m3e-icon>search</m3e-icon>
                  </m3e-icon-button>`,
              )}
            </div>`,
        )}
      `,
    },
    {
      title: 'Square',
      content: () => html`
        ${sizes.map(
          (size) =>
            html`<m3e-icon-button size=${size} shape="square" aria-label="Search">
              <m3e-icon>search</m3e-icon>
            </m3e-icon-button>`,
        )}
      `,
    },
    {
      title: 'Toggle',
      text: 'The icon fills and the shape changes, so that the state does not depend on colour alone.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-icon-button toggle variant=${variant} aria-label="Favourite">
              <m3e-icon>favorite</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button toggle selected variant=${variant} aria-label="Favourite">
              <m3e-icon>favorite</m3e-icon>
            </m3e-icon-button>
          `,
        )}
      `,
    },
    {
      title: 'Another icon while selected',
      text: 'The name stays the same. Screen readers say whether it is on.',
      content: () => html`
        <m3e-icon-button toggle size="m" variant="tonal" aria-label="Mute">
          <m3e-icon>mic</m3e-icon>
          <m3e-icon slot="selected-icon">mic_off</m3e-icon>
        </m3e-icon-button>
        <m3e-icon-button toggle selected size="m" variant="tonal" aria-label="Mute">
          <m3e-icon>mic</m3e-icon>
          <m3e-icon slot="selected-icon">mic_off</m3e-icon>
        </m3e-icon-button>
      `,
    },
    {
      title: 'With a menu',
      text: 'The button keeps its pressed layer while the menu is open.',
      content: () => html`
        <m3e-icon-button id="photo-more" variant="standard" aria-label="More options">
          <m3e-icon>more_vert</m3e-icon>
        </m3e-icon-button>
        <m3e-menu anchor="photo-more">
          <m3e-menu-item>Add to album</m3e-menu-item>
          <m3e-menu-item>Edit location</m3e-menu-item>
          <m3e-menu-item>Move to bin</m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Disabled',
      text: 'soft-disabled keeps the button focusable, so that people can find out why it is off.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-icon-button disabled variant=${variant} aria-label="Favourite">
              <m3e-icon>favorite</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button disabled toggle selected variant=${variant} aria-label="Favourite">
              <m3e-icon>favorite</m3e-icon>
            </m3e-icon-button>
          `,
        )}
        <m3e-icon-button soft-disabled aria-label="Favourite">
          <m3e-icon>favorite</m3e-icon>
        </m3e-icon-button>
      `,
    },
    {
      title: 'Link',
      content: () => html`
        <m3e-icon-button
          variant="outlined"
          href="https://m3.material.io"
          target="_blank"
          aria-label="Open Material Design"
        >
          <m3e-icon>open_in_new</m3e-icon>
        </m3e-icon-button>
      `,
    },
  ],
});
