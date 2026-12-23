import { html } from 'lit';
import 'lit-m3e/fab';
import 'lit-m3e/fab-menu';
import 'lit-m3e/icon';
import 'lit-m3e/menu';
import { page } from '../page.js';

const variants = [
  ['primary-container', 'Primary container'],
  ['secondary-container', 'Secondary container'],
  ['tertiary-container', 'Tertiary container'],
  ['primary', 'Primary'],
  ['secondary', 'Secondary'],
  ['tertiary', 'Tertiary'],
] as const;
const sizes = ['s', 'm', 'l'] as const;

const share = () => html`
  <m3e-fab-menu-item>
    <m3e-icon slot="icon">link</m3e-icon>
    Copy link
  </m3e-fab-menu-item>
  <m3e-fab-menu-item>
    <m3e-icon slot="icon">mail</m3e-icon>
    Email
  </m3e-fab-menu-item>
  <m3e-fab-menu-item>
    <m3e-icon slot="icon">chat</m3e-icon>
    Message
  </m3e-fab-menu-item>
`;

const notes = [
  ['Packing list', 'Tent, stove, two sleeping bags, rain jackets'],
  ['Books to read', 'The Left Hand of Darkness, Piranesi'],
  ['Garden', 'Prune the apple tree before the end of March'],
  ['Birthday ideas', 'A kite, a cookbook, tickets for the aquarium'],
  ['Bike repair', 'New brake pads, 32 mm tyres'],
];

export default page({
  title: 'FAB menu',
  tags: ['m3e-fab-menu', 'm3e-fab-menu-item'],
  group: 'Actions',
  summary:
    'A FAB that opens two to six related actions, and turns into the button that closes them.',
  spec: 'https://m3.material.io/components/fab-menu/overview',
  demos: [
    {
      title: 'On a screen',
      text: 'It takes the place of a FAB. Its top corner stands still while it opens.',
      content: () => html`
        <div class="stage" style="block-size: 520px; padding: 8px 24px; box-sizing: border-box">
          ${notes.map(
            ([title, text]) => html`
              <p style="margin-block: 20px">${title}<br /><small>${text}</small></p>
            `,
          )}
          <m3e-fab-menu
            label="Create"
            style="position: absolute; inset-block-end: 16px; inset-inline-end: 16px"
          >
            <m3e-icon slot="icon">add</m3e-icon>
            <m3e-fab-menu-item>
              <m3e-icon slot="icon">edit</m3e-icon>
              Note
            </m3e-fab-menu-item>
            <m3e-fab-menu-item>
              <m3e-icon slot="icon">checklist</m3e-icon>
              List
            </m3e-fab-menu-item>
            <m3e-fab-menu-item>
              <m3e-icon slot="icon">brush</m3e-icon>
              Drawing
            </m3e-fab-menu-item>
            <m3e-fab-menu-item>
              <m3e-icon slot="icon">mic</m3e-icon>
              Voice memo
            </m3e-fab-menu-item>
            <m3e-fab-menu-item>
              <m3e-icon slot="icon">image</m3e-icon>
              Photo
            </m3e-fab-menu-item>
          </m3e-fab-menu>
        </div>
      `,
    },
    {
      title: 'Sizes',
      text: 'It opens from a FAB of any size. The menu has one size.',
      content: () => html`
        <div class="row" style="gap: 120px; padding-inline-start: 120px">
          ${sizes.map(
            (size) => html`
              <m3e-fab-menu size=${size} label="Share">
                <m3e-icon slot="icon">share</m3e-icon>
                ${share()}
              </m3e-fab-menu>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'On a desktop',
      text: 'With a mouse and a large window the guidelines prefer a menu that is anchored to a FAB.',
      content: () => html`
        <m3e-fab id="create-event" extended>
          <m3e-icon slot="icon">add</m3e-icon>
          Create
        </m3e-fab>
        <m3e-menu anchor="create-event">
          <m3e-menu-item>Event</m3e-menu-item>
          <m3e-menu-item>Task</m3e-menu-item>
          <m3e-menu-item>Out of office</m3e-menu-item>
          <m3e-menu-item>Working location</m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Colour styles',
      text: 'The close button has more contrast than the items. The colours follow the FAB.',
      content: () => html`
        <div class="row" style="gap: 88px; padding-inline-start: 104px">
          ${variants.map(
            ([variant, name]) => html`
              <m3e-fab-menu variant=${variant} label=${`Share, ${name}`}>
                <m3e-icon slot="icon">share</m3e-icon>
                ${share()}
              </m3e-fab-menu>
            `,
          )}
        </div>
      `,
    },
  ],
});
