import { html } from 'lit';
import 'lit-m3e/button';
import type { M3eButton } from 'lit-m3e/button';
import 'lit-m3e/icon';
import { page } from '../page.js';

const styles = [
  ['filled', 'Filled'],
  ['tonal', 'Tonal'],
  ['elevated', 'Elevated'],
  ['outlined', 'Outlined'],
  ['text', 'Text'],
] as const;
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
        ${styles.map(([variant, name]) => html`<m3e-button variant=${variant}>${name}</m3e-button>`)}
      `,
    },
    {
      title: 'With an icon',
      content: () => html`
        ${styles.map(
          ([variant]) =>
            html`<m3e-button variant=${variant}>
              <m3e-icon slot="icon">send</m3e-icon>
              Send
            </m3e-button>`,
        )}
      `,
    },
    {
      title: 'Sizes',
      text: 'The larger ones are for the most important action of a screen, such as a timer’s start.',
      content: () => html`
        ${sizes.map(
          (size) =>
            html`<m3e-button size=${size}>
              <m3e-icon slot="icon">play_arrow</m3e-icon>
              Start
            </m3e-button>`,
        )}
      `,
    },
    {
      title: 'Square',
      content: () => html`
        ${sizes.map((size) => html`<m3e-button size=${size} shape="square">Start</m3e-button>`)}
      `,
    },
    {
      title: 'Toggle',
      text: 'A selected toggle button swaps its shape, so that the state does not depend on colour alone. An icon in it fills.',
      content: () => html`
        ${styles.slice(0, 4).map(
          ([variant]) => html`
            <m3e-button toggle variant=${variant}>
              <m3e-icon slot="icon">favorite</m3e-icon>
              Like
            </m3e-button>
            <m3e-button toggle selected variant=${variant}>
              <m3e-icon slot="icon">favorite</m3e-icon>
              Like
            </m3e-button>
          `,
        )}
      `,
    },
    {
      title: 'Another icon and label while selected',
      text: 'Keep both labels about as long as each other.',
      content: () => html`
        <m3e-button
          toggle
          size="m"
          variant="tonal"
          @change=${(event: Event) => {
            const button = event.target as M3eButton;
            button.querySelector('span')!.textContent = button.selected ? 'Pause' : 'Play';
          }}
        >
          <m3e-icon slot="icon">play_arrow</m3e-icon>
          <m3e-icon slot="selected-icon">pause</m3e-icon>
          <span>Play</span>
        </m3e-button>
      `,
    },
    {
      title: 'Disabled',
      text: 'soft-disabled looks the same, but keeps the button focusable, so that people can find out why it is off.',
      content: () => html`
        ${styles.map(
          ([variant, name]) => html`<m3e-button disabled variant=${variant}>${name}</m3e-button>`,
        )}
        <m3e-button toggle selected disabled variant="outlined">Selected</m3e-button>
        <m3e-button soft-disabled>Soft-disabled</m3e-button>
      `,
    },
    {
      title: 'In a form',
      text: 'With type="submit" or type="reset", like a native button.',
      content: () => html`
        <form
          style="display: flex; gap: 8px; align-items: center"
          @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            const form = event.target as HTMLFormElement;
            form.querySelector('output')!.textContent =
              `Subscribed for ${new FormData(form).get('period')}`;
          }}
        >
          <m3e-button type="submit" name="period" value="a month">Monthly</m3e-button>
          <m3e-button type="submit" name="period" value="a year" variant="tonal">Yearly</m3e-button>
          <output></output>
        </form>
      `,
    },
    {
      title: 'Link',
      content: () => html`
        <m3e-button variant="outlined" href="https://m3.material.io" target="_blank">
          <m3e-icon slot="icon">open_in_new</m3e-icon>
          Material Design
        </m3e-button>
      `,
    },
    {
      title: 'Full width',
      text: 'It grows with its container. Limit that on large windows.',
      content: () => html`
        <m3e-button size="m" style="inline-size: 100%; max-inline-size: 360px">
          Continue to payment
        </m3e-button>
      `,
    },
  ],
});
