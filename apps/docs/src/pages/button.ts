import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import { page } from '../page.js';

const variants = ['filled', 'tonal', 'elevated', 'outlined', 'text'] as const;
const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;

export default page({
  title: 'Button',
  tags: ['m3e-button'],
  group: 'Actions',
  summary:
    'Buttons prompt most actions in a UI. The style sets the emphasis, and the corners morph when the button is pressed or selected.',
  spec: 'https://m3.material.io/components/buttons/overview',
  demos: [
    {
      title: 'Colour styles',
      text: 'From the most to the least emphasis. Use one filled button per screen.',
      content: () => html`
        <m3e-button>Filled</m3e-button>
        <m3e-button variant="tonal">Tonal</m3e-button>
        <m3e-button variant="elevated">Elevated</m3e-button>
        <m3e-button variant="outlined">Outlined</m3e-button>
        <m3e-button variant="text">Text</m3e-button>
      `,
    },
    {
      title: 'With an icon',
      content: () => html`
        ${variants.map(
          (variant) =>
            html`<m3e-button variant=${variant}>
              <m3e-icon slot="icon">edit</m3e-icon>
              Label
            </m3e-button>`,
        )}
      `,
    },
    {
      title: 'Sizes',
      content: () => html`
        ${sizes.map(
          (size) =>
            html`<m3e-button size=${size}>
              <m3e-icon slot="icon">edit</m3e-icon>
              Label
            </m3e-button>`,
        )}
      `,
    },
    {
      title: 'Square',
      content: () => html`
        ${sizes.map((size) => html`<m3e-button size=${size} shape="square">Label</m3e-button>`)}
      `,
    },
    {
      title: 'Toggle',
      text: 'A selected toggle button swaps its shape, so that the state does not depend on colour alone.',
      content: () => html`
        ${variants.slice(0, 4).map(
          (variant) => html`
            <m3e-button toggle variant=${variant}>
              <m3e-icon slot="icon">favorite</m3e-icon>
              Label
            </m3e-button>
            <m3e-button toggle selected variant=${variant}>
              <m3e-icon slot="icon">favorite</m3e-icon>
              Label
            </m3e-button>
          `,
        )}
      `,
    },
    {
      title: 'Disabled',
      text: 'soft-disabled looks the same, but keeps the button focusable, so that people can find out why it is off.',
      content: () => html`
        ${variants.map(
          (variant) => html`<m3e-button disabled variant=${variant}>Label</m3e-button>`,
        )}
        <m3e-button soft-disabled>Soft-disabled</m3e-button>
      `,
    },
    {
      title: 'Link',
      content: () => html`<m3e-button variant="tonal" href="#/button">A real link</m3e-button>`,
    },
  ],
});
