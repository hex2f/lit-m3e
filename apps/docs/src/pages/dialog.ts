import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/dialog';
import 'lit-m3e/fab';
import 'lit-m3e/icon';
import 'lit-m3e/radio';
import 'lit-m3e/text-field';
import type { M3eDialog, OverlayEvent } from 'lit-m3e/dialog';
import { page } from '../page.js';

const dialog = (id: string) => document.getElementById(id) as M3eDialog;
const open = (id: string) => () => dialog(id).show();

const answer = (event: Event) => {
  const { returnValue, nextElementSibling } = event.target as M3eDialog;
  nextElementSibling!.textContent = `Returned “${returnValue}”`;
};

export default page({
  title: 'Dialog',
  tags: ['m3e-dialog'],
  group: 'Containment',
  summary:
    'A dialog interrupts with critical information, a decision or a short task. It blocks the page until people have answered.',
  spec: 'https://m3.material.io/components/dialogs/overview',
  demos: [
    {
      title: 'Basic',
      text: 'A question, a short explanation and one or two buttons that name the result. Escape and a press outside dismiss it.',
      content: () => html`
        <m3e-button @click=${open('discard')}>Discard draft</m3e-button>
        <m3e-dialog id="discard" @closed=${answer}>
          <h2 slot="headline">Discard draft?</h2>
          The message to Astrid has not been sent. You cannot bring it back later.
          <m3e-button slot="actions" variant="text" data-close>Keep</m3e-button>
          <m3e-button slot="actions" variant="text" data-close="discard">Discard</m3e-button>
        </m3e-dialog>
        <output></output>
      `,
    },
    {
      title: 'With an icon',
      text: 'The icon and the headline are centred, the text is not.',
      content: () => html`
        <m3e-button @click=${open('reset')}>Reset settings</m3e-button>
        <m3e-dialog id="reset">
          <m3e-icon slot="icon">restart_alt</m3e-icon>
          <h2 slot="headline">Reset settings?</h2>
          This resets your app preferences to their defaults. Your accounts and files stay as they
          are.
          <m3e-button slot="actions" variant="text" data-close>Cancel</m3e-button>
          <m3e-button slot="actions" variant="text" data-close="reset">Reset</m3e-button>
        </m3e-dialog>
      `,
    },
    {
      title: 'Long labels',
      text: 'Buttons that do not fit side by side are stacked, with the confirming one on top.',
      content: () => html`
        <m3e-button @click=${open('location')}>Use location</m3e-button>
        <m3e-dialog id="location" style="--m3e-dialog-width: 312px">
          <h2 slot="headline">Use location service?</h2>
          Let the app find your location. It sends anonymous data, also while the app is not open.
          <m3e-button slot="actions" variant="text" data-close>Only while I use it</m3e-button>
          <m3e-button slot="actions" variant="text" data-close="on">Turn on for speed</m3e-button>
        </m3e-dialog>
      `,
    },
    {
      title: 'Scrolling content',
      text: 'Avoid it if you can. The headline and the buttons stay, and lines appear next to them.',
      content: () => html`
        <m3e-button @click=${open('ringtone')}>Phone ringtone</m3e-button>
        <m3e-dialog id="ringtone" dialog-role="dialog" style="--m3e-dialog-width: 312px">
          <h2 slot="headline">Phone ringtone</h2>
          <form id="ringtones" method="dialog">
            ${[
              'None',
              'Callisto',
              'Ganymede',
              'Luna',
              'Europa',
              'Dione',
              'Hyperion',
              'Iapetus',
              'Mimas',
              'Oberon',
              'Phobos',
              'Titania',
              'Triton',
              'Umbriel',
            ].map(
              (name) => html`
                <label style="display:flex;align-items:center;gap:16px;min-block-size:48px">
                  <m3e-radio
                    style="margin-inline:-10px"
                    name="tone"
                    value=${name}
                    ?checked=${name === 'Callisto'}
                  ></m3e-radio>
                  ${name}
                </label>
              `,
            )}
          </form>
          <m3e-button slot="actions" variant="text" data-close>Cancel</m3e-button>
          <m3e-button slot="actions" variant="text" type="submit" form="ringtones" value="ok">
            OK
          </m3e-button>
        </m3e-dialog>
      `,
    },
    {
      title: 'Form',
      text: 'A form with method="dialog" closes it, after its fields have been checked. The result is the value of the button.',
      content: () => html`
        <m3e-button @click=${open('rename')}>Rename album</m3e-button>
        <m3e-dialog
          id="rename"
          dialog-role="dialog"
          style="--m3e-dialog-width: 400px"
          @closed=${answer}
        >
          <h2 slot="headline">Rename album</h2>
          <form id="rename-form" method="dialog" style="padding-block-start: 8px">
            <m3e-text-field
              variant="outlined"
              label="Name"
              name="name"
              value="Summer in Skåne"
              required
              autofocus
              style="inline-size:100%"
            ></m3e-text-field>
          </form>
          <m3e-button slot="actions" variant="text" data-close>Cancel</m3e-button>
          <m3e-button slot="actions" variant="text" type="submit" form="rename-form" value="rename">
            Rename
          </m3e-button>
        </m3e-dialog>
        <output></output>
      `,
    },
    {
      title: 'Full-screen',
      text: 'For a task with several fields on a phone. A FAB grows into it. Closing it with changes asks first.',
      content: () => html`
        <m3e-fab id="new-event" aria-label="New event" @click=${open('event')}>
          <m3e-icon slot="icon">add</m3e-icon>
        </m3e-fab>
        <m3e-dialog
          id="event"
          fullscreen
          from="new-event"
          @close=${(event: OverlayEvent) => {
            const self = event.target as M3eDialog;
            const field = self.querySelector('m3e-text-field')!;
            if (!event.cancelable || self.returnValue || !field.value) return;
            event.preventDefault();
            dialog('discard-event').show();
          }}
        >
          <h2 slot="headline">New event</h2>
          <form id="event-form" method="dialog" style="display:grid;gap:16px">
            <m3e-text-field
              style="inline-size:100%"
              variant="outlined"
              label="Title"
              name="title"
            ></m3e-text-field>
            <m3e-text-field
              style="inline-size:100%"
              variant="outlined"
              label="Where"
              name="place"
            ></m3e-text-field>
            <m3e-text-field
              style="inline-size:100%"
              variant="outlined"
              label="Notes"
              name="notes"
            ></m3e-text-field>
          </form>
          <m3e-button slot="actions" variant="text" type="submit" form="event-form" value="save">
            Save
          </m3e-button>
          <m3e-dialog
            id="discard-event"
            @closed=${(event: Event) => {
              if ((event.target as M3eDialog).returnValue) dialog('event').hide();
            }}
          >
            <h2 slot="headline">Discard event?</h2>
            What you have entered will be lost.
            <m3e-button slot="actions" variant="text" data-close>Keep editing</m3e-button>
            <m3e-button slot="actions" variant="text" data-close="discard">Discard</m3e-button>
          </m3e-dialog>
        </m3e-dialog>
      `,
    },
    {
      title: 'Full-screen in a compact window',
      text: 'With fullscreen="compact" it fills the screen on a phone, and is a basic dialog in larger windows. Resize the window while it is open.',
      content: () => html`
        <m3e-button @click=${open('address')}>Edit address</m3e-button>
        <m3e-dialog
          id="address"
          fullscreen="compact"
          dialog-role="dialog"
          style="--m3e-dialog-width: 480px"
        >
          <h2 slot="headline">Edit address</h2>
          <form id="address-form" method="dialog" style="display:grid;gap:16px">
            <m3e-text-field
              style="inline-size:100%"
              label="Name"
              value="Astrid Lindqvist"
            ></m3e-text-field>
            <m3e-text-field
              style="inline-size:100%"
              label="Street"
              value="Storgatan 12"
            ></m3e-text-field>
            <m3e-text-field
              style="inline-size:100%"
              label="City"
              value="Västervik"
            ></m3e-text-field>
          </form>
          <m3e-button slot="actions" variant="text" data-close>Cancel</m3e-button>
          <m3e-button slot="actions" variant="text" type="submit" form="address-form" value="save">
            Save
          </m3e-button>
        </m3e-dialog>
      `,
    },
    {
      title: 'Out of an element, and elsewhere in the window',
      text: 'The dialog grows out of the element that opened it. The second one sits at the lower end, within reach.',
      content: () => html`
        <m3e-button id="details" variant="tonal" @click=${open('grow')}>Storage details</m3e-button>
        <m3e-dialog id="grow" from="details">
          <h2 slot="headline">14 of 15 GB used</h2>
          Photos take 9 GB, mail takes 3 GB, and files take 2 GB. Once it is full, new photos are no
          longer backed up.
          <m3e-button slot="actions" variant="text" data-close>Got it</m3e-button>
        </m3e-dialog>
        <m3e-button variant="tonal" @click=${open('corner')}>At the lower end</m3e-button>
        <m3e-dialog id="corner" style="--m3e-dialog-placement: end; --m3e-dialog-width: 312px">
          <h2 slot="headline">Leave the call?</h2>
          The others can go on without you.
          <m3e-button slot="actions" variant="text" data-close>Stay</m3e-button>
          <m3e-button slot="actions" variant="text" data-close="leave">Leave</m3e-button>
        </m3e-dialog>
      `,
    },
  ],
});
