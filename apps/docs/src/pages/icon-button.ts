import { html } from 'lit';
import 'lit-m3e/icon-button';
import 'lit-m3e/icon';
import { page } from '../page.js';

const variants = ['filled', 'tonal', 'outlined', 'standard'] as const;
const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;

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
      content: () => html`
        <m3e-icon-button aria-label="Settings"><m3e-icon>settings</m3e-icon></m3e-icon-button>
        <m3e-icon-button variant="tonal" aria-label="Settings">
          <m3e-icon>settings</m3e-icon>
        </m3e-icon-button>
        <m3e-icon-button variant="outlined" aria-label="Settings">
          <m3e-icon>settings</m3e-icon>
        </m3e-icon-button>
        <m3e-icon-button variant="standard" aria-label="Settings">
          <m3e-icon>settings</m3e-icon>
        </m3e-icon-button>
      `,
    },
    {
      title: 'Sizes and widths',
      layout: 'column',
      content: () => html`
        ${(['narrow', 'default', 'wide'] as const).map(
          (width) =>
            html`<div class="row">
              ${sizes.map(
                (size) =>
                  html`<m3e-icon-button size=${size} width=${width} aria-label="Settings">
                    <m3e-icon>settings</m3e-icon>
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
            html`<m3e-icon-button size=${size} shape="square" aria-label="Settings">
              <m3e-icon>settings</m3e-icon>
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
      title: 'Disabled',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-icon-button disabled variant=${variant} aria-label="Settings">
              <m3e-icon>settings</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button disabled toggle selected variant=${variant} aria-label="Settings">
              <m3e-icon>settings</m3e-icon>
            </m3e-icon-button>
          `,
        )}
      `,
    },
  ],
});
