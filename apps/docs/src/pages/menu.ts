import { html } from 'lit';
import 'lit-m3e/badge';
import 'lit-m3e/button';
import 'lit-m3e/divider';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/menu';
import type { M3eMenuItem } from 'lit-m3e/menu';
import { page } from '../page.js';

const area =
  'display:grid;place-items:center;inline-size:100%;block-size:160px;border-radius:16px;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant)';

/** The button shows what is selected. */
const sorted = (event: Event) => {
  const item = event.target as M3eMenuItem;
  const button = (event.currentTarget as HTMLElement).previousElementSibling!;
  button.querySelector('span')!.textContent = `Sort by ${item.label.toLowerCase()}`;
};

const countries = [
  'Argentina',
  'Australia',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'Denmark',
  'Estonia',
  'Finland',
  'France',
  'Germany',
  'Iceland',
  'India',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Norway',
  'Portugal',
  'Sweden',
];

export default page({
  title: 'Menu',
  tags: ['m3e-menu', 'm3e-menu-item', 'm3e-menu-group'],
  group: 'Containment',
  summary:
    'Menus show a list of actions or choices on a temporary surface. They open from a button, a field or the place of a right click.',
  spec: 'https://m3.material.io/components/menus/overview',
  demos: [
    {
      title: 'Menu',
      text: 'The anchor opens it on click and with the arrow keys. Inside, the arrow keys, Home, End and typing move the focus.',
      content: () => html`
        <m3e-icon-button id="message-more" aria-label="More actions">
          <m3e-icon>more_vert</m3e-icon>
        </m3e-icon-button>
        <m3e-menu anchor="message-more">
          <m3e-menu-item>
            <m3e-icon slot="icon">reply</m3e-icon>
            Reply
          </m3e-menu-item>
          <m3e-menu-item>
            <m3e-icon slot="icon">forward</m3e-icon>
            Forward
          </m3e-menu-item>
          <m3e-menu-item>
            <m3e-icon slot="icon">snooze</m3e-icon>
            Snooze
          </m3e-menu-item>
          <m3e-menu-item disabled>
            <m3e-icon slot="icon">archive</m3e-icon>
            Archive
          </m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Groups',
      text: 'A gap separates items that do not belong together. One or two gaps are enough for a menu.',
      content: () => html`
        <m3e-button id="edit" variant="tonal">Edit</m3e-button>
        <m3e-menu anchor="edit">
          <m3e-menu-group>
            <m3e-menu-item trailing-text="⌘Z">
              <m3e-icon slot="icon">undo</m3e-icon>
              Undo
            </m3e-menu-item>
            <m3e-menu-item trailing-text="⇧⌘Z">
              <m3e-icon slot="icon">redo</m3e-icon>
              Redo
            </m3e-menu-item>
          </m3e-menu-group>
          <m3e-menu-group>
            <m3e-menu-item trailing-text="⌘X">
              <m3e-icon slot="icon">content_cut</m3e-icon>
              Cut
            </m3e-menu-item>
            <m3e-menu-item trailing-text="⌘C">
              <m3e-icon slot="icon">content_copy</m3e-icon>
              Copy
            </m3e-menu-item>
            <m3e-menu-item trailing-text="⌘V">
              <m3e-icon slot="icon">content_paste</m3e-icon>
              Paste
            </m3e-menu-item>
          </m3e-menu-group>
        </m3e-menu>
      `,
    },
    {
      title: 'Section labels and lines',
      text: 'With dividers, a line replaces the gap. That is also what a menu does when it scrolls.',
      content: () => html`
        <m3e-button id="view-gaps" variant="tonal">Gaps</m3e-button>
        <m3e-menu anchor="view-gaps">
          <m3e-menu-group label="Layout">
            <m3e-menu-item>List</m3e-menu-item>
            <m3e-menu-item>Grid</m3e-menu-item>
          </m3e-menu-group>
          <m3e-menu-group label="Panels">
            <m3e-menu-item>Details</m3e-menu-item>
            <m3e-menu-item>Preview</m3e-menu-item>
          </m3e-menu-group>
        </m3e-menu>
        <m3e-button id="view-lines" variant="tonal">Lines</m3e-button>
        <m3e-menu anchor="view-lines" dividers>
          <m3e-menu-group label="Layout">
            <m3e-menu-item>List</m3e-menu-item>
            <m3e-menu-item>Grid</m3e-menu-item>
          </m3e-menu-group>
          <m3e-menu-group label="Panels">
            <m3e-menu-item>Details</m3e-menu-item>
            <m3e-menu-item>Preview</m3e-menu-item>
          </m3e-menu-group>
        </m3e-menu>
      `,
    },
    {
      title: 'Vibrant',
      text: 'Stands out more. Use it sparingly.',
      content: () => html`
        <m3e-button id="create">
          <m3e-icon slot="icon">add</m3e-icon>
          Create
        </m3e-button>
        <m3e-menu anchor="create" color="vibrant" selection="single">
          <m3e-menu-group>
            <m3e-menu-item selected supporting-text="Text, tables and images">
              <m3e-icon slot="icon">description</m3e-icon>
              Document
            </m3e-menu-item>
            <m3e-menu-item supporting-text="Slides to present">
              <m3e-icon slot="icon">slideshow</m3e-icon>
              Presentation
            </m3e-menu-item>
          </m3e-menu-group>
          <m3e-menu-group selection="none">
            <m3e-menu-item>
              <m3e-icon slot="icon">upload</m3e-icon>
              Upload a file
            </m3e-menu-item>
          </m3e-menu-group>
        </m3e-menu>
      `,
    },
    {
      title: 'Single selection',
      text: 'A choice closes the menu. The item reports it with an input and a change event.',
      content: () => html`
        <m3e-button id="sort" variant="outlined">
          <m3e-icon slot="icon">sort</m3e-icon>
          <span>Sort by name</span>
        </m3e-button>
        <m3e-menu anchor="sort" selection="single" @change=${sorted}>
          <m3e-menu-item value="name" selected>Name</m3e-menu-item>
          <m3e-menu-item value="date">Date modified</m3e-menu-item>
          <m3e-menu-item value="size">File size</m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Multiple selection',
      text: 'The menu stays open. An icon fills when its item is selected.',
      content: () => html`
        <m3e-button id="show" variant="tonal">Show on map</m3e-button>
        <m3e-menu anchor="show" selection="multiple">
          <m3e-menu-item selected>
            <m3e-icon slot="icon">directions_bus</m3e-icon>
            Bus stops
          </m3e-menu-item>
          <m3e-menu-item selected>
            <m3e-icon slot="icon">directions_subway</m3e-icon>
            Stations
          </m3e-menu-item>
          <m3e-menu-item>
            <m3e-icon slot="icon">local_taxi</m3e-icon>
            Taxi ranks
          </m3e-menu-item>
          <m3e-menu-item disabled>
            <m3e-icon slot="icon">directions_car</m3e-icon>
            Traffic
          </m3e-menu-item>
        </m3e-menu>
        <m3e-button id="columns" variant="tonal">Columns</m3e-button>
        <m3e-menu anchor="columns" selection="multiple">
          <m3e-menu-item selected>Owner</m3e-menu-item>
          <m3e-menu-item selected>Last opened</m3e-menu-item>
          <m3e-menu-item>File size</m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Submenus',
      text: 'Hover, click or press the arrow key to open one. The straight way into it does not close it.',
      content: () => html`
        <m3e-button id="format" variant="tonal">Format</m3e-button>
        <m3e-menu anchor="format">
          <m3e-menu-item>
            <m3e-icon slot="icon">format_bold</m3e-icon>
            Text style
            <m3e-menu slot="submenu" selection="multiple">
              <m3e-menu-item selected>Bold</m3e-menu-item>
              <m3e-menu-item>Italic</m3e-menu-item>
              <m3e-menu-item>Underlined</m3e-menu-item>
            </m3e-menu>
          </m3e-menu-item>
          <m3e-menu-item>
            <m3e-icon slot="icon">format_line_spacing</m3e-icon>
            Line spacing
            <m3e-menu slot="submenu">
              <m3e-menu-item>Single</m3e-menu-item>
              <m3e-menu-item>Double</m3e-menu-item>
              <m3e-menu-item>
                Custom
                <m3e-menu slot="submenu">
                  <m3e-menu-item>1.15</m3e-menu-item>
                  <m3e-menu-item>1.5</m3e-menu-item>
                </m3e-menu>
              </m3e-menu-item>
            </m3e-menu>
          </m3e-menu-item>
          <m3e-menu-item>
            <m3e-icon slot="icon">format_clear</m3e-icon>
            Clear formatting
          </m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Badges and details',
      text: 'Supporting text explains an action. Items can also be links.',
      content: () => html`
        <m3e-button id="account" variant="tonal">Account</m3e-button>
        <m3e-menu anchor="account">
          <m3e-menu-group>
            <m3e-menu-item supporting-text="Elin Berg">
              <m3e-icon slot="icon">account_circle</m3e-icon>
              Profile
            </m3e-menu-item>
            <m3e-menu-item>
              <m3e-icon slot="icon">notifications</m3e-icon>
              Notifications
              <m3e-badge slot="badge" value="3" aria-label="3 new"></m3e-badge>
            </m3e-menu-item>
          </m3e-menu-group>
          <m3e-menu-group>
            <m3e-menu-item href="https://m3.material.io/" target="_blank">
              <m3e-icon slot="icon">help</m3e-icon>
              Help
              <m3e-icon slot="trailing-icon">open_in_new</m3e-icon>
            </m3e-menu-item>
          </m3e-menu-group>
        </m3e-menu>
      `,
    },
    {
      title: 'Context menu',
      text: 'Opens where the secondary button was pressed, or after a long press.',
      content: () => html`
        <div id="canvas" style=${area} tabindex="0">Right-click here</div>
        <m3e-menu anchor="canvas" context>
          <m3e-menu-item trailing-text="⌘C">Copy</m3e-menu-item>
          <m3e-menu-item trailing-text="⌘V">Paste</m3e-menu-item>
          <m3e-divider></m3e-divider>
          <m3e-menu-item>Select all</m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Density',
      text: 'Less height for tools that are used with a mouse. The instant attribute leaves out the motion.',
      content: () => html`
        ${([0, -1, -2, -3] as const).map(
          (density) => html`
            <m3e-button id="density${density}" variant="outlined">${density}</m3e-button>
            <m3e-menu anchor="density${density}" density=${density} ?instant=${density === -3}>
              <m3e-menu-item>Bring to front</m3e-menu-item>
              <m3e-menu-item>Send to back</m3e-menu-item>
              <m3e-menu-item>Group</m3e-menu-item>
            </m3e-menu>
          `,
        )}
      `,
    },
    {
      title: 'Scrolling',
      text: 'A long menu scrolls. Limit its height with --m3e-menu-max-height.',
      content: () => html`
        <m3e-button id="country" variant="tonal">Country</m3e-button>
        <m3e-menu
          anchor="country"
          selection="single"
          style="--m3e-menu-max-height:292px;--m3e-menu-min-width:200px"
        >
          ${countries.map(
            (name) => html`<m3e-menu-item ?selected=${name === 'Finland'}>${name}</m3e-menu-item>`,
          )}
        </m3e-menu>
      `,
    },
    {
      title: 'Baseline',
      text: 'The look before M3 Expressive, for products that have not moved on yet.',
      content: () => html`
        <m3e-button id="file" variant="text">File</m3e-button>
        <m3e-menu anchor="file" baseline>
          <m3e-menu-group>
            <m3e-menu-item trailing-text="⌘N">
              <m3e-icon slot="icon">add</m3e-icon>
              New
            </m3e-menu-item>
            <m3e-menu-item trailing-text="⌘O">
              <m3e-icon slot="icon">folder</m3e-icon>
              Open
            </m3e-menu-item>
          </m3e-menu-group>
          <m3e-menu-group>
            <m3e-menu-item trailing-text="⌘P">
              <m3e-icon slot="icon">print</m3e-icon>
              Print
            </m3e-menu-item>
          </m3e-menu-group>
        </m3e-menu>
      `,
    },
  ],
});
