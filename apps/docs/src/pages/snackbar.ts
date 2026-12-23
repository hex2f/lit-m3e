import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/dialog';
import type { M3eDialog } from 'lit-m3e/dialog';
import { snackbar } from 'lit-m3e/snackbar';
import type { M3eSnackbar } from 'lit-m3e/snackbar';
import { page } from '../page.js';

const FRUIT = ['Apples', 'Pears', 'Plums', 'Cherries', 'Figs'];
let picked = 0;

export default page({
  title: 'Snackbar',
  tags: ['m3e-snackbar'],
  group: 'Communication',
  summary:
    'A snackbar tells people at the bottom of the window what the app has done or will do. It does not interrupt them.',
  spec: 'https://m3.material.io/components/snackbar/overview',
  demos: [
    {
      title: 'Message',
      text: 'It closes by itself after 4 to 10 seconds, but not while the pointer is on it. Say the same at another place too, like this button does.',
      content: () => html`
        <m3e-button
          variant="outlined"
          @click=${(event: Event) => {
            (event.currentTarget as HTMLElement).textContent = 'Saved';
            snackbar('Saved in the album “Vacation”');
          }}
          >Save</m3e-button
        >
      `,
    },
    {
      title: 'With an action',
      text: 'It stays until people act or dismiss it: with the close button, a swipe, or Escape while it has the focus. Alt+G moves the focus to it.',
      content: () => html`
        <m3e-button
          variant="tonal"
          @click=${() => {
            snackbar('Photo moved to the bin', {
              action: 'Undo',
              onAction: () => snackbar('Photo restored'),
            });
          }}
          >Delete photo</m3e-button
        >
        <m3e-button
          variant="tonal"
          @click=${() => {
            snackbar('Cannot add the photo to your favourites', {
              action: 'Retry',
              closable: false,
            });
          }}
          >Without a close button</m3e-button
        >
      `,
    },
    {
      title: 'Two lines, and a long action',
      text: 'In a narrow window the text wraps. An action that would leave too little room for it gets a line of its own.',
      content: () => html`
        <m3e-button
          variant="tonal"
          @click=${() => {
            snackbar('This item already has the label “Travel”. You can add a new label to it.');
          }}
          >Two lines</m3e-button
        >
        <m3e-button
          variant="tonal"
          @click=${() => {
            snackbar('You are offline. New messages will be sent when you are back.', {
              action: 'Network settings',
            });
          }}
          >Long action</m3e-button
        >
      `,
    },
    {
      title: 'One after the other',
      text: 'Press it several times: each message waits until the one before has gone. News about the same thing can replace it at once.',
      content: () => html`
        <m3e-button
          variant="tonal"
          @click=${() => {
            snackbar(`${FRUIT[picked++ % FRUIT.length]} added to the basket`, { duration: 2000 });
          }}
          >Add fruit</m3e-button
        >
        <m3e-button
          variant="tonal"
          @click=${() => {
            snackbar(`${FRUIT[picked++ % FRUIT.length]} added to the basket`, { replace: true });
          }}
          >Add and replace</m3e-button
        >
      `,
    },
    {
      title: 'Above a FAB, a dialog, and at the leading edge',
      text: 'The offset keeps it away from what is at the bottom. It is on top of an open dialog, where it can still be used.',
      content: () => html`
        <m3e-button
          variant="tonal"
          @click=${() => {
            const { element } = snackbar('Draft saved', { placement: 'start' });
            element.style.setProperty('--m3e-snackbar-offset', '88px');
          }}
          >Leading edge, higher</m3e-button
        >
        <m3e-button
          variant="tonal"
          @click=${(event: Event) =>
            ((event.currentTarget as HTMLElement).nextElementSibling as M3eDialog).show()}
          >Dialog</m3e-button
        >
        <m3e-dialog dialog-role="dialog">
          <h2 slot="headline">Share album</h2>
          Everybody with the link can see the pictures.
          <m3e-button
            slot="actions"
            variant="text"
            @click=${() => snackbar('Link copied', { action: 'Open', placement: 'start' })}
            >Copy link</m3e-button
          >
          <m3e-button slot="actions" variant="text" data-close>Done</m3e-button>
        </m3e-dialog>
      `,
    },
    {
      title: 'As an element',
      text: 'For templates that show it from their own state. It has the same behaviour, but does not wait for others.',
      content: () => html`
        <m3e-button
          variant="tonal"
          @click=${(event: Event) =>
            ((event.currentTarget as HTMLElement).nextElementSibling as M3eSnackbar).show()}
          >Archive</m3e-button
        >
        <m3e-snackbar action="Undo" closable>3 messages archived</m3e-snackbar>
      `,
    },
  ],
});
