import { html, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/checkbox';
import 'lit-m3e/divider';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/list';
import type { M3eListItem } from 'lit-m3e/list';
import { autoLayout } from 'lit-m3e/motion';
import 'lit-m3e/radio';
import 'lit-m3e/switch';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

/** Segmented lists stand on a background with another colour. */
const tray = (content: TemplateResult, width = 360) => html`
  <div
    style="inline-size:${width}px;max-inline-size:100%;padding:16px;border-radius:28px;box-sizing:border-box;background:var(--md-sys-color-surface-container)"
  >
    ${content}
  </div>
`;

const FOLDERS = [
  ['inbox', 'Inbox', '24'],
  ['send', 'Sent', ''],
  ['draft', 'Drafts', '3'],
  ['delete', 'Bin', '100+'],
];

const RECORDINGS = [
  ['Strangers', 'Trapezoid'],
  ['21st Century Tides', 'For Now'],
  ['Decorations', 'Personal Voice'],
];

const TASKS = ['Water the ferns', 'Book the ferry', 'Call the plumber', 'Return the drill'];

const MAIL = [
  ['Ines Villanueva', 'Trip to the coast', 'I found a cabin with a view over the bay.'],
  ['Oli Ortega', 'Sourdough', 'The starter is alive again. Do you want some?'],
  ['Alejandro Ortega', 'Keys', 'They are under the blue flower pot.'],
];

let added = 0;

const addTask = (event: Event) => {
  const list = (event.target as HTMLElement).parentElement!.querySelector('m3e-list')!;
  const item = document.createElement('m3e-list-item') as M3eListItem;
  item.textContent = TASKS[added++ % TASKS.length]!;
  list.prepend(item);
};

const removeTask = (event: Event) => {
  (event.target as HTMLElement).parentElement!.querySelector('m3e-list-item')?.remove();
};

export default page({
  title: 'List',
  tags: ['m3e-list', 'm3e-list-item', 'm3e-list-item-action'],
  group: 'Containment',
  summary:
    'A vertical group of items with text, icons, pictures and actions, for finding one item and acting on it.',
  spec: 'https://m3.material.io/components/lists/overview',
  demos: [
    {
      title: 'Standard and segmented',
      text: 'Only the look differs. Put a segmented list on a background with another colour than surface.',
      content: () => html`
        <m3e-list aria-label="Mail folders" style="inline-size:328px">
          ${FOLDERS.map(
            ([icon, name, count]) => html`
              <m3e-list-item interactive trailing-text=${count!}>
                <m3e-icon slot="leading">${icon}</m3e-icon>${name}
              </m3e-list-item>
            `,
          )}
        </m3e-list>
        ${tray(html`
          <m3e-list variant="segmented" aria-label="Mail folders">
            ${FOLDERS.map(
              ([icon, name, count]) => html`
                <m3e-list-item interactive trailing-text=${count!}>
                  <m3e-icon slot="leading">${icon}</m3e-icon>${name}
                </m3e-list-item>
              `,
            )}
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Lines of text',
      text: 'The height follows from the text. From three lines on, everything is aligned to the top.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented">
            <m3e-list-item trailing-text="⌘C">
              <m3e-icon slot="leading">stars</m3e-icon>One line
            </m3e-list-item>
            <m3e-list-item supporting-text="Supporting text" trailing-text="⌘C">
              <m3e-icon slot="leading">stars</m3e-icon>Two lines
            </m3e-list-item>
            <m3e-list-item overline="Overline" supporting-text="Supporting text" trailing-text="⌘C">
              <m3e-icon slot="leading">stars</m3e-icon>Three lines
              <m3e-icon slot="trailing">arrow_right</m3e-icon>
            </m3e-list-item>
            <m3e-list-item
              supporting-text="Supporting text can take up to three lines before it is cut off at the end. It may also be set to fewer lines, or to as many as the text needs."
              trailing-text="⌘C"
            >
              <m3e-icon slot="leading">stars</m3e-icon>Long text
              <m3e-icon slot="trailing">arrow_right</m3e-icon>
            </m3e-list-item>
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Leading slot',
      text: 'Round or expressive shapes for people, rectangles for products and video.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented">
            <m3e-list-item supporting-text="20px"
              ><m3e-icon slot="leading">hiking</m3e-icon>Icon</m3e-list-item
            >
            <m3e-list-item supporting-text="40px">
              <m3e-avatar slot="leading" name="Ada"></m3e-avatar>Monogram
            </m3e-list-item>
            <m3e-list-item supporting-text="40px, in a shape">
              <m3e-avatar slot="leading" src=${portrait(1)} shape="9-sided-cookie"></m3e-avatar
              >Avatar
            </m3e-list-item>
            <m3e-list-item supporting-text="56 × 56px">
              <img slot="leading" src=${landscape(2)} alt="" />Image
            </m3e-list-item>
            <m3e-list-item supporting-text="100 × 56px" media="video">
              <img slot="leading" src=${landscape(3)} alt="" />Video
            </m3e-list-item>
            <m3e-list-item supporting-text="114 × 64px" media="large-video">
              <img slot="leading" src=${landscape(5)} alt="" />Large video
            </m3e-list-item>
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Trailing slot',
      text: 'A plain icon is a status. For an action use an icon button.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented">
            <m3e-list-item trailing-text="2 km">Text</m3e-list-item>
            <m3e-list-item trailing-text="Shared">
              Text and icon<m3e-icon slot="trailing">lock</m3e-icon>
            </m3e-list-item>
            <m3e-list-item>
              Icon button
              <m3e-icon-button
                slot="trailing"
                variant="tonal"
                width="narrow"
                aria-label="Add to favourites"
              >
                <m3e-icon>favorite</m3e-icon>
              </m3e-icon-button>
            </m3e-list-item>
            <m3e-list-item>
              Switch<m3e-switch slot="trailing" checked aria-label="Switch"></m3e-switch>
            </m3e-list-item>
            <m3e-list-item>
              Checkbox<m3e-checkbox slot="trailing" checked aria-label="Checkbox"></m3e-checkbox>
            </m3e-list-item>
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'One action, links and disabled items',
      text: 'With interactive an item is a button, with href a link. The whole item is the target.',
      content: () => html`
        <m3e-list aria-label="Settings" style="inline-size:328px">
          <m3e-list-item interactive supporting-text="Wi-Fi, mobile data, hotspot">
            <m3e-icon slot="leading">wifi</m3e-icon>Network
            <m3e-icon slot="trailing">chevron_right</m3e-icon>
          </m3e-list-item>
          <m3e-list-item
            href="https://m3.material.io/components/lists/overview"
            target="_blank"
            supporting-text="Opens the guidelines"
          >
            <m3e-icon slot="leading">help</m3e-icon>Help
            <m3e-icon slot="trailing">open_in_new</m3e-icon>
          </m3e-list-item>
          <m3e-list-item interactive disabled supporting-text="No SIM card">
            <m3e-icon slot="leading">sim_card</m3e-icon>Mobile plan
            <m3e-icon slot="trailing">chevron_right</m3e-icon>
          </m3e-list-item>
        </m3e-list>
      `,
    },
    {
      title: 'Several actions',
      text: 'The action of the item ends before the buttons. The arrow keys go through all of them.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented" aria-label="Recordings">
            ${RECORDINGS.map(
              ([title, artist], i) => html`
                <m3e-list-item interactive supporting-text=${artist!}>
                  <img slot="leading" src=${landscape(i + 6)} alt="" />${title}
                  <m3e-icon-button
                    slot="trailing"
                    variant="outlined"
                    width="narrow"
                    toggle
                    aria-label="Save ${title}"
                    @click=${(event: Event) => event.stopPropagation()}
                  >
                    <m3e-icon>bookmark</m3e-icon>
                  </m3e-icon-button>
                  <m3e-icon-button
                    slot="trailing"
                    variant="standard"
                    width="narrow"
                    aria-label="More for ${title}"
                    @click=${(event: Event) => event.stopPropagation()}
                  >
                    <m3e-icon>more_vert</m3e-icon>
                  </m3e-icon-button>
                </m3e-list-item>
              `,
            )}
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Select one',
      text: 'The radio button shows the state of the item. The item itself is the control.',
      content: () => html`
        <m3e-list selection="single" aria-label="Ringtone" style="inline-size:328px">
          ${['Aurora', 'Harbour', 'Rainfall', 'Silent'].map(
            (name, i) => html`
              <m3e-list-item ?selected=${i === 1} value=${name.toLowerCase()} ?disabled=${i === 3}>
                <m3e-radio slot="leading"></m3e-radio>${name}
              </m3e-list-item>
            `,
          )}
        </m3e-list>
        ${tray(html`
          <m3e-list variant="segmented" selection="single" aria-label="Folder">
            ${FOLDERS.map(
              ([icon, name, count], i) => html`
                <m3e-list-item ?selected=${i === 1} trailing-text=${count!}>
                  <m3e-icon slot="leading">${icon}</m3e-icon>${name}
                </m3e-list-item>
              `,
            )}
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Select several',
      text: 'With a checkbox or a switch. Never mix them with radio buttons.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented" selection="multiple" aria-label="Toppings">
            ${['Pickled onion', 'Hummus', 'Roasted pepper', 'Feta'].map(
              (name, i) => html`
                <m3e-list-item
                  ?selected=${i === 1 || i === 2}
                  supporting-text=${['Contains sulphites', 'With sesame', 'Smoky', 'Sold out'][i]!}
                  ?disabled=${i === 3}
                >
                  ${name}<m3e-checkbox slot="trailing"></m3e-checkbox>
                </m3e-list-item>
              `,
            )}
          </m3e-list>
        `)}
        <m3e-list selection="multiple" aria-label="Notifications" style="inline-size:328px">
          <m3e-list-item selected>
            <m3e-icon slot="leading">mail</m3e-icon>Messages
            <m3e-switch slot="trailing"></m3e-switch>
          </m3e-list-item>
          <m3e-list-item>
            <m3e-icon slot="leading">event</m3e-icon>Calendar
            <m3e-switch slot="trailing"></m3e-switch>
          </m3e-list-item>
          <m3e-list-item selected disabled>
            <m3e-icon slot="leading">security</m3e-icon>Security
            <m3e-switch slot="trailing"></m3e-switch>
          </m3e-list-item>
        </m3e-list>
      `,
    },
    {
      title: 'Expand and collapse',
      text: 'The items inside slide out from under their parent, and the others make room.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented" aria-label="Places">
            <m3e-list-item>
              <m3e-icon slot="leading">home</m3e-icon>Home
              <m3e-list-item slot="items" interactive>
                <m3e-icon slot="leading">bed</m3e-icon>Bedroom
              </m3e-list-item>
              <m3e-list-item slot="items" interactive>
                <m3e-icon slot="leading">kitchen</m3e-icon>Kitchen
              </m3e-list-item>
              <m3e-list-item slot="items" interactive>
                <m3e-icon slot="leading">yard</m3e-icon>Garden
              </m3e-list-item>
            </m3e-list-item>
            <m3e-list-item open>
              <m3e-icon slot="leading">work</m3e-icon>Studio
              <m3e-list-item slot="items" interactive>
                <m3e-icon slot="leading">meeting_room</m3e-icon>Meeting room
              </m3e-list-item>
              <m3e-list-item slot="items">
                <m3e-icon slot="leading">apartment</m3e-icon>Upstairs
                <m3e-list-item slot="items" interactive>
                  <m3e-icon slot="leading">mic</m3e-icon>Recording booth
                </m3e-list-item>
                <m3e-list-item slot="items" interactive>
                  <m3e-icon slot="leading">piano</m3e-icon>Piano room
                </m3e-list-item>
              </m3e-list-item>
            </m3e-list-item>
            <m3e-list-item interactive>
              <m3e-icon slot="leading">cabin</m3e-icon>Cabin
            </m3e-list-item>
          </m3e-list>
        `)}
        <div style="inline-size:328px">
          <m3e-list aria-label="Documents">
            <m3e-list-item interactive supporting-text="With an action of its own">
              <m3e-icon slot="leading">folder</m3e-icon>Taxes
              <m3e-list-item slot="items" interactive>
                <m3e-icon slot="leading">draft</m3e-icon>Receipts
              </m3e-list-item>
              <m3e-list-item slot="items" interactive>
                <m3e-icon slot="leading">draft</m3e-icon>Statement
              </m3e-list-item>
            </m3e-list-item>
            <m3e-list-item interactive>
              <m3e-icon slot="leading">draft</m3e-icon>Rental agreement
            </m3e-list-item>
          </m3e-list>
          <p>The text below the list moves along.</p>
        </div>
      `,
    },
    {
      title: 'Selection with items inside',
      text: 'A tree: the right arrow key opens an item and goes in, the left one closes it and goes out.',
      content: () => html`
        ${tray(html`
          <m3e-list variant="segmented" selection="multiple" aria-label="Languages to learn">
            <m3e-list-item open>
              Nordic
              <m3e-list-item slot="items" selected
                >Swedish<m3e-checkbox slot="trailing"></m3e-checkbox
              ></m3e-list-item>
              <m3e-list-item slot="items"
                >Icelandic<m3e-checkbox slot="trailing"></m3e-checkbox
              ></m3e-list-item>
            </m3e-list-item>
            <m3e-list-item>
              Romance
              <m3e-list-item slot="items"
                >Catalan<m3e-checkbox slot="trailing"></m3e-checkbox
              ></m3e-list-item>
              <m3e-list-item slot="items"
                >Romanian<m3e-checkbox slot="trailing"></m3e-checkbox
              ></m3e-list-item>
            </m3e-list-item>
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Reorder',
      text: 'Drag an item by its handle. By keyboard: Space on the handle picks it up, or press Alt and an arrow key. If the list comes from your data, cancel the reorder event and move the entry from event.from to event.to there.',
      content: () => html`
        <m3e-list reorderable aria-label="Tasks" style="inline-size:328px">
          ${TASKS.map((task) => html`<m3e-list-item>${task}</m3e-list-item>`)}
        </m3e-list>
        ${tray(html`
          <m3e-list variant="segmented" reorderable aria-label="Playlist">
            ${RECORDINGS.map(
              ([title, artist], i) => html`
                <m3e-list-item interactive supporting-text=${artist!}>
                  <img slot="leading" src=${landscape(i + 6)} alt="" />${title}
                </m3e-list-item>
              `,
            )}
          </m3e-list>
        `)}
      `,
    },
    {
      title: 'Swipe actions',
      text: 'Swipe to the start to reveal them. A long swipe runs the last one. Offer every action in another way, too.',
      content: () => html`
        ${tray(
          html`
            <m3e-list
              variant="segmented"
              aria-label="Mail"
              ${ref((list) => list && autoLayout(list as HTMLElement))}
            >
              ${MAIL.map(
                ([from, subject, text], i) => html`
                  <m3e-list-item
                    interactive
                    overline=${from!}
                    supporting-text=${text!}
                    ?revealed=${i === 1}
                  >
                    <m3e-avatar slot="leading" src=${portrait(i + 3)}></m3e-avatar>${subject}
                    <m3e-list-item-action slot="swipe-actions" aria-label="Star">
                      <m3e-icon>star</m3e-icon>
                    </m3e-list-item-action>
                    <m3e-list-item-action slot="swipe-actions" aria-label="Snooze">
                      <m3e-icon>schedule</m3e-icon>
                    </m3e-list-item-action>
                    <m3e-list-item-action
                      slot="swipe-actions"
                      aria-label="Archive"
                      @click=${(event: Event) =>
                        (event.target as Element).closest('m3e-list-item')!.remove()}
                    >
                      <m3e-icon>archive</m3e-icon>
                    </m3e-list-item-action>
                  </m3e-list-item>
                `,
              )}
            </m3e-list>
          `,
          412,
        )}
      `,
    },
    {
      title: 'Dividers',
      text: 'Only for lists without containers, and only where they are needed.',
      content: () => html`
        <m3e-list aria-label="Contacts" style="inline-size:328px">
          <m3e-list-item interactive>
            <m3e-avatar slot="leading" src=${portrait(0)}></m3e-avatar>Alejandro Ortega
          </m3e-list-item>
          <m3e-divider inset="middle"></m3e-divider>
          <m3e-list-item interactive>
            <m3e-avatar slot="leading" src=${portrait(1)}></m3e-avatar>Ines Villanueva
          </m3e-list-item>
          <m3e-divider inset="middle"></m3e-divider>
          <m3e-list-item interactive>
            <m3e-avatar slot="leading" src=${portrait(2)}></m3e-avatar>Oli Ortega
          </m3e-list-item>
        </m3e-list>
      `,
    },
    {
      title: 'Colour from the image',
      text: 'An item with an image may take its container colour from it.',
      content: () => html`
        <m3e-list variant="segmented" aria-label="Albums" style="inline-size:328px">
          <m3e-list-item
            supporting-text="Dusk recordings"
            style="--m3e-list-item-container-color:color-mix(in srgb, #7a4fb5 22%, var(--md-sys-color-surface))"
          >
            <img slot="leading" src=${landscape(4)} alt="" />Northern ridge
          </m3e-list-item>
          <m3e-list-item
            supporting-text="Morning recordings"
            style="--m3e-list-item-container-color:color-mix(in srgb, #e8a02c 22%, var(--md-sys-color-surface))"
          >
            <img slot="leading" src=${landscape(1)} alt="" />Southern shore
          </m3e-list-item>
        </m3e-list>
      `,
    },
    {
      title: 'Items that come and go',
      text: 'With autoLayout(list) the others glide.',
      content: () => html`
        ${tray(html`
          <m3e-button variant="tonal" @click=${addTask}>Add</m3e-button>
          <m3e-button variant="outlined" @click=${removeTask}>Remove</m3e-button>
          <m3e-list
            variant="segmented"
            aria-label="Tasks"
            style="margin-block-start:12px"
            ${ref((list) => list && autoLayout(list as HTMLElement))}
          >
            <m3e-list-item>Sharpen the skates</m3e-list-item>
            <m3e-list-item>Order firewood</m3e-list-item>
          </m3e-list>
        `)}
      `,
    },
  ],
});
