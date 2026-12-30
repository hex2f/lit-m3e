import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/menu';
import 'lit-m3e/split-button';
import { page } from '../page.js';

const variants = ['filled', 'tonal', 'elevated', 'outlined'] as const;
const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;

const watchMenu = () => html`
  <m3e-menu slot="menu" aria-label="Watch options">
    <m3e-menu-item>
      <m3e-icon slot="icon">playlist_add</m3e-icon>
      Add to playlist
    </m3e-menu-item>
    <m3e-menu-item>
      <m3e-icon slot="icon">download</m3e-icon>
      Download
    </m3e-menu-item>
    <m3e-menu-item>
      <m3e-icon slot="icon">share</m3e-icon>
      Share
    </m3e-menu-item>
  </m3e-menu>
`;

export default page({
  title: 'Split button',
  tags: ['m3e-split-button'],
  group: 'Actions',
  summary:
    'A split button runs one main action, and has a small button next to it that opens a menu of close variations.',
  spec: 'https://m3.material.io/components/split-button/overview',
  demos: [
    {
      title: 'With a menu',
      text: 'The trailing button becomes round and its chevron turns inwards while the menu is open. Name it after the main action with menu-label.',
      content: () => html`
        <m3e-split-button menu-label="More watch options">
          <m3e-icon slot="icon">schedule</m3e-icon>
          Watch later ${watchMenu()}
        </m3e-split-button>
      `,
    },
    {
      title: 'Colour styles',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-split-button variant=${variant} menu-label="More reply options">
              <m3e-icon slot="icon">reply</m3e-icon>
              Reply
              <m3e-menu slot="menu" aria-label="Reply options">
                <m3e-menu-item>Reply all</m3e-menu-item>
                <m3e-menu-item>Forward</m3e-menu-item>
              </m3e-menu>
            </m3e-split-button>
          `,
        )}
      `,
    },
    {
      title: 'Sizes',
      layout: 'column',
      content: () => html`
        ${sizes.map(
          (size) => html`
            <div class="row">
              <m3e-split-button size=${size} menu-label="More edit options">
                <m3e-icon slot="icon">edit</m3e-icon>
                Edit
              </m3e-split-button>
              <m3e-split-button size=${size} open menu-label="More edit options">
                <m3e-icon slot="icon">edit</m3e-icon>
                Edit
              </m3e-split-button>
            </div>
          `,
        )}
      `,
    },
    {
      title: 'Icon and label',
      text: 'The main action has an icon, a label or both. With only an icon, set its name with label.',
      content: () => html`
        <m3e-split-button variant="tonal" menu-label="More send options">
          <m3e-icon slot="icon">send</m3e-icon>
          Send
        </m3e-split-button>
        <m3e-split-button variant="tonal" menu-label="More send options">Send</m3e-split-button>
        <m3e-split-button variant="tonal" label="Send" menu-label="More send options">
          <m3e-icon slot="icon">send</m3e-icon>
        </m3e-split-button>
      `,
    },
    {
      title: 'Beside other buttons',
      content: () => html`
        <m3e-split-button size="m" menu-label="More play options">
          <m3e-icon slot="icon">play_arrow</m3e-icon>
          Play
        </m3e-split-button>
        <m3e-button size="m" variant="tonal">Trailer</m3e-button>
        <m3e-icon-button size="m" variant="tonal" aria-label="Save">
          <m3e-icon>bookmark</m3e-icon>
        </m3e-icon-button>
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-split-button disabled variant=${variant} menu-label="More reply options">
              <m3e-icon slot="icon">reply</m3e-icon>
              Reply
            </m3e-split-button>
          `,
        )}
      `,
    },
  ],
});
