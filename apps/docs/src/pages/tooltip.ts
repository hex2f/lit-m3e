import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/tooltip';
import { page } from '../page.js';

const tool = (id: string, icon: string, label: string) => html`
  <m3e-icon-button id=${id} variant="standard"><m3e-icon>${icon}</m3e-icon></m3e-icon-button>
  <m3e-tooltip anchor=${id}>${label}</m3e-tooltip>
`;

export default page({
  title: 'Tooltip',
  tags: ['m3e-tooltip', 'm3e-rich-tooltip'],
  group: 'Communication',
  summary:
    'A tooltip names an icon button, or explains a term or a feature. Hover, focus or touch and hold its anchor.',
  spec: 'https://m3.material.io/components/tooltips/overview',
  demos: [
    {
      title: 'Plain',
      text: 'Names an element without visible text, for screen readers too. After the first one, its neighbours open at once.',
      content: () => html`
        <div class="row" style="gap:8px;padding-block:32px">
          ${tool('undo', 'undo', 'Undo')} ${tool('redo', 'redo', 'Redo')}
          ${tool('print', 'print', 'Print')} ${tool('format', 'format_paint', 'Copy formatting')}
          ${tool('link', 'link', 'Insert link')}
        </div>
      `,
    },
    {
      title: 'Placement',
      text: 'Above by default. In an app bar it goes below. It turns to the other side if there is no room.',
      content: () => html`
        <div class="row" style="gap:16px;padding:32px 80px">
          <m3e-button id="above" variant="tonal">Above</m3e-button>
          <m3e-tooltip anchor="above">Move up in the list</m3e-tooltip>
          <m3e-button id="below" variant="tonal">Below</m3e-button>
          <m3e-tooltip anchor="below" placement="bottom">Move down in the list</m3e-tooltip>
          <m3e-button id="before" variant="tonal">Before</m3e-button>
          <m3e-tooltip anchor="before" placement="start">Earlier</m3e-tooltip>
          <m3e-button id="after" variant="tonal">After</m3e-button>
          <m3e-tooltip anchor="after" placement="end">Later</m3e-tooltip>
        </div>
      `,
    },
    {
      title: 'Rich',
      text: 'Explains something in one or two sentences. It stays while the pointer is on it, so that people can use the link.',
      content: () => html`
        <div class="row" style="gap:32px;padding-block-end:170px">
          <m3e-icon-button id="storage" variant="tonal" aria-label="Storage">
            <m3e-icon>cloud</m3e-icon>
          </m3e-icon-button>
          <m3e-rich-tooltip anchor="storage">
            <span slot="subhead">Storage almost full</span>
            You have used 14 of 15 GB. New photos will not be backed up once it is full.
            <a href="#storage">Manage storage</a>
          </m3e-rich-tooltip>
          <span>
            Prices are shown
            <span id="vat" tabindex="0" style="text-decoration:underline dotted">without VAT</span>
          </span>
          <m3e-rich-tooltip anchor="vat">
            Value added tax depends on the country and is added at checkout.
          </m3e-rich-tooltip>
        </div>
      `,
    },
    {
      title: 'Persistent, with buttons',
      text: 'A click opens it, and it stays until people go on. Buttons with data-close close it.',
      content: () => html`
        <div style="padding-block-end:190px">
          <m3e-button id="share" variant="outlined">Sharing settings</m3e-button>
          <m3e-rich-tooltip anchor="share" persistent>
            <span slot="subhead">Share with people outside</span>
            Anyone with the link can now open this folder without signing in. You can turn that off
            at any time.
            <m3e-button slot="actions" variant="text" data-close>Got it</m3e-button>
            <m3e-button slot="actions" variant="text" data-close>Learn more</m3e-button>
          </m3e-rich-tooltip>
        </div>
      `,
    },
    {
      title: 'Next to the edge',
      text: 'A rich tooltip goes to another corner, and a plain one moves inwards.',
      content: () => html`
        <div
          style="display:flex;justify-content:space-between;inline-size:100%;padding-block-end:120px"
        >
          <m3e-icon-button id="first" variant="tonal"><m3e-icon>menu</m3e-icon></m3e-icon-button>
          <m3e-tooltip anchor="first">Open the navigation</m3e-tooltip>
          <m3e-icon-button id="last" variant="tonal" aria-label="Account">
            <m3e-icon>account_circle</m3e-icon>
          </m3e-icon-button>
          <m3e-rich-tooltip anchor="last">
            <span slot="subhead">Astrid Lindqvist</span>
            astrid@example.com
          </m3e-rich-tooltip>
        </div>
      `,
    },
  ],
});
