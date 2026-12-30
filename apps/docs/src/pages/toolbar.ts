import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/divider';
import 'lit-m3e/fab';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/toolbar';
import { page } from '../page.js';

const action = (icon: string, label: string) =>
  html`<m3e-icon-button variant="standard" aria-label=${label}
    ><m3e-icon>${icon}</m3e-icon></m3e-icon-button
  >`;
const toggle = (icon: string, label: string, selected = false) =>
  html`<m3e-icon-button variant="tonal" toggle ?selected=${selected} aria-label=${label}
    ><m3e-icon>${icon}</m3e-icon></m3e-icon-button
  >`;
const add = html`<m3e-icon-button width="wide" aria-label="New tab"
  ><m3e-icon>add</m3e-icon></m3e-icon-button
>`;

const text = [
  'The location seems perfect, nestled in a spot that looks ideal for both relaxation and exploration.',
  'The cabin itself is spacious, with plenty of bedrooms and bathrooms so we can all spread out comfortably.',
  'The kitchen is well equipped, perfect for whipping up some delicious meals together. And let us not forget about the cosy fireplace, where we can gather in the evenings.',
  'From the porch it is a short walk to the lake. There are two boats that we can use, and a sauna right at the water.',
  'The train takes three hours. From the station it is another twenty minutes by bus, or we share a taxi.',
  'I would bring board games and warm socks. Everything else is there, also bed linen and towels.',
  'Let me know by Friday if you are coming, so that I can tell the owner how many we are.',
];
const letter = html`
  <div style="padding: 24px 16px 96px; line-height: 1.6">
    <h2 style="margin: 0 0 12px; font-weight: 400">Our cabin for the weekend</h2>
    ${[...text, ...text].map((line) => html`<p>${line}</p>`)}
  </div>
`;

/** Turns a property of the toolbars next to the button on and off. */
const flip = (name: 'collapsed' | 'exited' | 'flat') => (event: Event) => {
  const button = event.currentTarget as HTMLElement;
  for (const toolbar of button.closest('.states')!.querySelectorAll('m3e-toolbar'))
    toolbar[name] = !toolbar[name];
};

export default page({
  title: 'Toolbar',
  tags: ['m3e-toolbar'],
  group: 'Navigation',
  summary:
    'Toolbars hold the actions for a page, or for what is selected on it. They float above the content, or are docked to the bottom of the window.',
  spec: 'https://m3.material.io/components/toolbars/overview',
  demos: [
    {
      title: 'Floating',
      text: 'In the standard and in the vibrant colours. One action can stand out.',
      content: () => html`
        <m3e-toolbar aria-label="Document">
          ${action('share', 'Share')} ${action('comment', 'Comment')}
          ${action('download', 'Download')}
        </m3e-toolbar>
        <m3e-toolbar color="vibrant" aria-label="Document">
          ${action('share', 'Share')} ${action('comment', 'Comment')}
          ${action('download', 'Download')}
        </m3e-toolbar>
        <m3e-toolbar aria-label="Browser">
          ${action('arrow_back', 'Back')} ${action('arrow_forward', 'Forward')} ${add}
          ${action('tab', 'Tabs')} ${action('more_vert', 'More')}
        </m3e-toolbar>
      `,
    },
    {
      title: 'Toggle buttons',
      text: 'In a button group, one of them can be on at a time.',
      content: () => html`
        <m3e-toolbar aria-label="Text style">
          ${toggle('format_bold', 'Bold', true)} ${toggle('format_italic', 'Italic')}
          ${toggle('format_underlined', 'Underline')}
        </m3e-toolbar>
        <m3e-toolbar color="vibrant" aria-label="Text style">
          ${toggle('format_bold', 'Bold', true)} ${toggle('format_italic', 'Italic')}
          ${toggle('format_underlined', 'Underline')}
        </m3e-toolbar>
        <m3e-toolbar aria-label="Library">
          <m3e-button-group selection="single" required aria-label="Show">
            <m3e-button variant="tonal" selected>Photos</m3e-button>
            <m3e-button variant="tonal">Memories</m3e-button>
            <m3e-button variant="tonal">Library</m3e-button>
          </m3e-button-group>
        </m3e-toolbar>
      `,
    },
    {
      title: 'With a text field or a FAB',
      content: () => html`
        <m3e-toolbar aria-label="Reply">
          <input
            type="text"
            aria-label="Reply"
            value="I’ll be there shortly!"
            style="width: 180px"
          />
          ${action('add_reaction', 'Add a reaction')}
        </m3e-toolbar>
        <m3e-toolbar aria-label="Note">
          ${action('check_box', 'Checklist')} ${action('brush', 'Draw')} ${action('mic', 'Record')}
          ${action('image', 'Add a picture')}
          <m3e-fab slot="fab" aria-label="New note">
            <m3e-icon slot="icon">add</m3e-icon>
          </m3e-fab>
        </m3e-toolbar>
        <m3e-toolbar color="vibrant" aria-label="Note">
          ${action('check_box', 'Checklist')} ${action('brush', 'Draw')} ${action('mic', 'Record')}
          ${action('image', 'Add a picture')}
          <m3e-fab slot="fab" aria-label="New note">
            <m3e-icon slot="icon">add</m3e-icon>
          </m3e-fab>
        </m3e-toolbar>
      `,
    },
    {
      title: 'Vertical',
      text: 'For larger windows, on the side opposite of a navigation rail.',
      content: () => html`
        <m3e-toolbar vertical aria-label="Document">
          ${action('share', 'Share')} ${action('comment', 'Comment')}
          ${action('download', 'Download')}
        </m3e-toolbar>
        <m3e-toolbar vertical color="vibrant" aria-label="Drawing">
          ${toggle('brush', 'Brush', true)} ${toggle('ink_highlighter', 'Highlighter')}
          ${toggle('ink_eraser', 'Eraser')}
          <m3e-divider></m3e-divider>
          ${action('undo', 'Undo')} ${action('redo', 'Redo')}
        </m3e-toolbar>
        <m3e-toolbar vertical aria-label="Note">
          ${action('check_box', 'Checklist')} ${action('brush', 'Draw')} ${action('mic', 'Record')}
          <m3e-fab slot="fab" aria-label="New note">
            <m3e-icon slot="icon">add</m3e-icon>
          </m3e-fab>
        </m3e-toolbar>
      `,
    },
    {
      title: 'Docked',
      text: 'From edge to edge on phones. From 600px on the actions are together in the middle, or at the edges with the most important one between them.',
      layout: 'column',
      content: () => html`
        <m3e-toolbar variant="docked" aria-label="Message" style="align-self: stretch">
          ${action('archive', 'Archive')} ${action('delete', 'Delete')}
          ${action('mark_email_unread', 'Mark as unread')} ${action('snooze', 'Snooze')}
          ${action('star', 'Star')}
        </m3e-toolbar>
        <m3e-toolbar
          variant="docked"
          color="vibrant"
          aria-label="Message"
          style="align-self: stretch"
        >
          ${action('archive', 'Archive')} ${action('delete', 'Delete')} ${action('star', 'Star')}
        </m3e-toolbar>
        <m3e-toolbar variant="docked" aria-label="Browser" style="align-self: stretch">
          <m3e-icon-button slot="leading" variant="standard" aria-label="Back">
            <m3e-icon mirror>arrow_back</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button slot="leading" variant="standard" aria-label="Forward">
            <m3e-icon mirror>arrow_forward</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button shape="square" aria-label="New tab">
            <m3e-icon>add</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button slot="trailing" variant="standard" aria-label="Tabs">
            <m3e-icon>tab</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button slot="trailing" variant="standard" aria-label="More">
            <m3e-icon>more_vert</m3e-icon>
          </m3e-icon-button>
        </m3e-toolbar>
      `,
    },
    {
      title: 'More actions than fit',
      text: 'What has no room is in a menu at the end. Drag the corner to see it. In a wide page the docked toolbar can be round.',
      layout: 'column',
      content: () => html`
        <div
          style="resize: horizontal; overflow: hidden; padding: 12px; inline-size: 420px; max-inline-size: 100%; box-sizing: border-box"
        >
          <m3e-toolbar aria-label="Format">
            ${action('undo', 'Undo')} ${action('redo', 'Redo')}
            <m3e-divider vertical></m3e-divider>
            ${toggle('format_bold', 'Bold', true)} ${toggle('format_italic', 'Italic')}
            ${toggle('format_underlined', 'Underline')}
            <m3e-divider vertical></m3e-divider>
            ${action('link', 'Link')} ${action('add_comment', 'Comment')}
            ${action('image', 'Picture')}
          </m3e-toolbar>
        </div>
        <m3e-toolbar
          variant="docked"
          aria-label="Format"
          style="align-self: stretch; --md-comp-toolbar-docked-container-shape: 32px"
        >
          ${action('undo', 'Undo')} ${action('redo', 'Redo')}
          <m3e-divider vertical></m3e-divider>
          ${toggle('format_bold', 'Bold')} ${toggle('format_italic', 'Italic', true)}
          ${toggle('format_underlined', 'Underline')} ${action('format_color_text', 'Text colour')}
          <m3e-divider vertical></m3e-divider>
          ${action('link', 'Link')} ${action('add_comment', 'Comment')}
          ${action('image', 'Picture')}
          <m3e-divider vertical></m3e-divider>
          ${action('format_align_left', 'Align')} ${action('format_line_spacing', 'Spacing')}
          ${action('checklist', 'Checklist')} ${action('format_list_bulleted', 'List')}
        </m3e-toolbar>
      `,
    },
    {
      title: 'Collapsed, away and flat',
      text: 'Your page can decide, too. The keyboard focus opens a collapsed toolbar for as long as it is inside. Without the shadow the toolbar needs a background that differs clearly.',
      layout: 'column',
      content: () => html`
        <div class="states" style="display: grid; gap: 24px">
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            <m3e-button variant="outlined" toggle @click=${flip('collapsed')}>Collapsed</m3e-button>
            <m3e-button variant="outlined" toggle @click=${flip('exited')}>Away</m3e-button>
            <m3e-button variant="outlined" toggle @click=${flip('flat')}>Flat</m3e-button>
          </div>
          <m3e-toolbar aria-label="Browser">
            ${action('arrow_back', 'Back')} ${action('arrow_forward', 'Forward')} ${add}
            ${action('tab', 'Tabs')} ${action('more_vert', 'More')}
          </m3e-toolbar>
          <m3e-toolbar color="vibrant" aria-label="Note">
            ${action('check_box', 'Checklist')} ${action('brush', 'Draw')}
            ${action('mic', 'Record')} ${action('image', 'Add a picture')}
            <m3e-fab slot="fab" aria-label="New note">
              <m3e-icon slot="icon">add</m3e-icon>
            </m3e-fab>
          </m3e-toolbar>
        </div>
      `,
    },
    {
      title: 'Leave on scroll',
      text: 'It goes when the reader moves on, and comes back when they scroll up.',
      content: () => html`
        <div class="stage">
          <div id="mail" tabindex="0" style="block-size: 100%; overflow: auto">${letter}</div>
          <m3e-toolbar
            variant="docked"
            position="bottom"
            scroll-behavior="hide"
            scroll-target="mail"
            aria-label="Message"
          >
            ${action('archive', 'Archive')} ${action('delete', 'Delete')}
            ${action('mark_email_unread', 'Mark as unread')} ${action('star', 'Star')}
          </m3e-toolbar>
        </div>
        <div class="stage">
          <div id="mail-2" tabindex="0" style="block-size: 100%; overflow: auto">${letter}</div>
          <m3e-toolbar
            position="bottom"
            scroll-behavior="hide"
            scroll-target="mail-2"
            aria-label="Message"
          >
            ${action('archive', 'Archive')} ${action('delete', 'Delete')}
            ${action('mark_email_unread', 'Mark as unread')} ${action('star', 'Star')}
          </m3e-toolbar>
        </div>
      `,
    },
    {
      title: 'Collapse on scroll',
      text: 'Only the most important action is left. With a FAB, that is the FAB.',
      content: () => html`
        <div class="stage">
          <div id="tab" tabindex="0" style="block-size: 100%; overflow: auto">${letter}</div>
          <m3e-toolbar
            position="bottom"
            scroll-behavior="collapse"
            scroll-target="tab"
            aria-label="Browser"
          >
            ${action('arrow_back', 'Back')} ${action('arrow_forward', 'Forward')} ${add}
            ${action('tab', 'Tabs')} ${action('more_vert', 'More')}
          </m3e-toolbar>
        </div>
        <div class="stage">
          <div id="note" tabindex="0" style="block-size: 100%; overflow: auto">${letter}</div>
          <m3e-toolbar
            position="bottom-end"
            color="vibrant"
            scroll-behavior="collapse"
            scroll-target="note"
            aria-label="Note"
          >
            ${action('check_box', 'Checklist')} ${action('brush', 'Draw')}
            ${action('mic', 'Record')} ${action('image', 'Add a picture')}
            <m3e-fab slot="fab" aria-label="New note">
              <m3e-icon slot="icon">add</m3e-icon>
            </m3e-fab>
          </m3e-toolbar>
        </div>
      `,
    },
  ],
});
