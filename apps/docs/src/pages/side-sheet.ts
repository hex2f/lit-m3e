import { html } from 'lit';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/checkbox';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/list';
import 'lit-m3e/radio';
import 'lit-m3e/side-sheet';
import type { M3eSideSheet } from 'lit-m3e/side-sheet';
import 'lit-m3e/switch';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const sheet = (id: string) => document.getElementById(id) as M3eSideSheet;
const toggle = (id: string) => () => (sheet(id).open = !sheet(id).open);

const MAIL = [
  ['Alejandro Ortega', 'Should I get the pre-sale concert tickets this afternoon?', '14:35'],
  ['Carmen Villanueva', 'Photos from the graduation', '7 Nov'],
  ['Andrea Russo', 'Plan for the birthday party this weekend', '8 Nov'],
  ['Sofia Sacchi', 'Do you remember the console at that colour festival?', '8 Nov'],
  ['Marcus Chen', 'Minutes of the last meeting', '9 Nov'],
];

const mails = html`
  <m3e-list aria-label="Inbox" style="flex:1;min-inline-size:0;overflow:hidden auto">
    ${MAIL.map(
      ([name, subject, time], i) => html`
        <m3e-list-item interactive supporting-text=${subject!} trailing-text=${time!}>
          <m3e-avatar slot="leading" src=${portrait(i + 3)} alt=""></m3e-avatar>${name}
        </m3e-list-item>
      `,
    )}
  </m3e-list>
`;

const row = 'display:flex;align-items:center;gap:4px;min-block-size:48px;margin-inline-start:-12px';

const openAlbum = (event: Event) => {
  const self = (event.target as HTMLElement).closest('m3e-side-sheet')!;
  const view = self.dataset.view === 'album' ? 'info' : 'album';
  self.dataset.view = view;
  self.back = view === 'album';
  self.querySelector('h2')!.textContent = view === 'album' ? 'Favourite sights' : 'Info';
  self.querySelector<HTMLElement>('[data-of="info"]')!.hidden = view === 'album';
  self.querySelector<HTMLElement>('[data-of="album"]')!.hidden = view === 'info';
};

export default page({
  title: 'Side sheet',
  tags: ['m3e-side-sheet'],
  group: 'Containment',
  summary:
    'A side sheet shows filters, details or settings at the trailing edge of the window, next to the content that they belong to.',
  spec: 'https://m3.material.io/components/side-sheets/overview',
  demos: [
    {
      title: 'Standard',
      text: 'It is a part of the layout. The content gives way when it opens, and both can be used.',
      layout: 'column',
      content: () => html`
        <div class="stage wide" style="block-size:440px;display:flex;flex-direction:column">
          <div style="display:flex;justify-content:flex-end;padding:8px 16px">
            <m3e-icon-button variant="standard" aria-label="Settings" @click=${toggle('settings')}
              ><m3e-icon>settings</m3e-icon></m3e-icon-button
            >
          </div>
          <div style="flex:1;min-block-size:0;display:flex">
            ${mails}
            <m3e-side-sheet id="settings">
              <h2 slot="headline">Settings</h2>
              <div style="font:var(--md-sys-typescale-title-small)">Density</div>
              ${['Default', 'Comfortable', 'Compact'].map(
                (name, i) => html`
                  <label style=${row}>
                    <m3e-radio name="density" value=${name} ?checked=${i === 0}></m3e-radio>${name}
                  </label>
                `,
              )}
              <label style="${row};margin:0;justify-content:space-between">
                Preview pane <m3e-switch checked></m3e-switch>
              </label>
              <label style="${row};margin:0;justify-content:space-between">
                Group by topic <m3e-switch></m3e-switch>
              </label>
            </m3e-side-sheet>
          </div>
        </div>
      `,
    },
    {
      title: 'Modal',
      text: 'It lies over the content with a scrim. The actions stay at the bottom while the filters scroll.',
      content: () => html`
        <m3e-button @click=${toggle('filters')}>Filter hikes</m3e-button>
        <m3e-side-sheet id="filters" variant="modal" style="--m3e-side-sheet-width:320px">
          <h2 slot="headline">Filters</h2>
          ${[
            ['Length', 'Up to 5 km', '5 to 10 km', '10 to 20 km', 'More than 20 km'],
            ['Difficulty', 'Easy', 'Moderate', 'Hard'],
            ['On the way', 'Lake', 'Viewpoint', 'Hut', 'Fireplace', 'Bus stop', 'Car park'],
          ].map(
            ([title, ...options]) => html`
              <div role="group" aria-label=${title!}>
                <div style="font:var(--md-sys-typescale-title-small);margin-block:8px">
                  ${title}
                </div>
                ${options.map(
                  (name) => html`
                    <label style=${row}><m3e-checkbox></m3e-checkbox>${name}</label>
                  `,
                )}
              </div>
            `,
          )}
          <m3e-button slot="actions" data-close>Show 24 hikes</m3e-button>
          <m3e-button slot="actions" variant="outlined" data-close>Cancel</m3e-button>
        </m3e-side-sheet>
      `,
    },
    {
      title: 'From one to the other',
      text: 'With variant="auto" it is modal in a compact window and standard in larger ones. It can also change while it is open: the sheet stays, the scrim fades and the content makes room.',
      layout: 'column',
      content: () => html`
        <div class="row">
          <m3e-button variant="tonal" @click=${toggle('info')}>Show or hide</m3e-button>
          <m3e-button
            variant="text"
            @click=${() => {
              const self = sheet('info');
              self.open = true;
              self.variant = self.variant === 'modal' ? 'standard' : 'modal';
              if (self.variant === 'modal') setTimeout(() => (self.variant = 'standard'), 1600);
            }}
            >Make it modal for a moment</m3e-button
          >
        </div>
        <div style="display:flex;inline-size:100%;block-size:400px">
          <img
            src=${landscape(2, 960, 480)}
            alt="Sunset over the hills"
            style="flex:1;min-inline-size:0;block-size:100%;object-fit:cover"
          />
          <m3e-side-sheet id="info" open data-view="info" @back=${openAlbum}>
            <h2 slot="headline">Info</h2>
            <div data-of="info">
              <p style="margin-block-start:0">Taken on 14 August at 21:04, near Loftahammar.</p>
              <m3e-button variant="tonal" @click=${openAlbum}>Album: Favourite sights</m3e-button>
            </div>
            <div data-of="album" hidden>378 pictures, shared with Ines and Oli.</div>
          </m3e-side-sheet>
        </div>
      `,
    },
    {
      title: 'Detached, and at the leading edge',
      text: 'A detached sheet keeps 16px to the edges. Use the leading edge only if there is no navigation.',
      content: () => html`
        <m3e-button variant="tonal" @click=${toggle('detached')}>Detached</m3e-button>
        <m3e-side-sheet id="detached" variant="modal" detached>
          <h2 slot="headline">Lake Hjorten</h2>
          <p style="margin-block-start:0">
            A quiet lake in the forest, 4 km from the station. The water is warm enough to swim from
            June to September.
          </p>
          <m3e-button slot="actions" data-close>Directions</m3e-button>
        </m3e-side-sheet>
        <m3e-button variant="tonal" @click=${toggle('leading')}>Leading edge</m3e-button>
        <m3e-side-sheet id="leading" variant="modal" edge="start">
          <h2 slot="headline">Layers</h2>
          ${['Trails', 'Satellite', 'Contours', 'Weather'].map(
            (name, i) => html`
              <label style=${row}><m3e-checkbox ?checked=${i === 0}></m3e-checkbox>${name}</label>
            `,
          )}
        </m3e-side-sheet>
      `,
    },
  ],
});
