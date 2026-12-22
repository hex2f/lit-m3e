import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/time-picker';
import type { M3eTimePicker } from 'lit-m3e/time-picker';
import { page } from '../page.js';

/** Show the chosen time next to the button that opens the picker. */
const show = (event: Event) => {
  const picker = event.currentTarget as M3eTimePicker;
  const [hour, minute] = picker.value.split(':').map(Number);
  picker.nextElementSibling!.textContent = new Date(2026, 0, 1, hour, minute).toLocaleTimeString(
    picker.lang || 'en',
    { timeStyle: 'short' },
  );
};

export default page({
  title: 'Time picker',
  tags: ['m3e-time-picker'],
  group: 'Selection',
  summary:
    'Time pickers let people choose an hour and a minute: by scrolling, by typing or on a dial.',
  spec: 'https://m3.material.io/components/time-pickers/overview',
  demos: [
    {
      title: 'Inline',
      text: 'The best place is on the page itself, next to what it belongs to. The keyboard button switches to typing.',
      content: () => html`
        <m3e-time-picker
          label="Start of the class"
          hour-cycle="h12"
          value="07:07"
        ></m3e-time-picker>
        <m3e-time-picker label="End of the class" hour-cycle="h23" value="19:45"></m3e-time-picker>
      `,
    },
    {
      title: 'Dial',
      text: 'In a dialog, with OK and Cancel. After the hour the dial goes on to the minutes.',
      content: () => html`
        <m3e-button id="wake-up" variant="tonal">
          <m3e-icon slot="icon">alarm</m3e-icon>
          Wake up
        </m3e-button>
        <m3e-time-picker
          anchor="wake-up"
          presentation="modal"
          variant="dial"
          hour-cycle="h12"
          label="Wake up"
          value="07:00"
          @change=${show}
        ></m3e-time-picker>
        <output>7:00 AM</output>
      `,
    },
    {
      title: 'Dial with 24 hours',
      text: 'The hours from 12 to 23 are on the inner ring. Languages decide by themselves which clock to use.',
      content: () => html`
        <m3e-button id="departure" variant="tonal">Departure</m3e-button>
        <m3e-time-picker
          anchor="departure"
          presentation="modal"
          variant="dial"
          lang="de"
          label="Abfahrt"
          value="20:15"
          @change=${show}
        ></m3e-time-picker>
        <output>20:15</output>
      `,
    },
    {
      title: 'Scroll and input in a dialog',
      content: () => html`
        <m3e-button id="reminder" variant="outlined">Reminder</m3e-button>
        <m3e-time-picker
          anchor="reminder"
          presentation="modal"
          hour-cycle="h12"
          label="Reminder"
          value="18:30"
        ></m3e-time-picker>
        <m3e-button id="deadline" variant="outlined">Deadline</m3e-button>
        <m3e-time-picker
          anchor="deadline"
          presentation="modal"
          variant="input"
          hour-cycle="h23"
          label="Deadline"
          value="23:59"
        ></m3e-time-picker>
      `,
    },
    {
      title: 'Popup',
      text: 'Next to its button, where the page has no room for a picker.',
      content: () => html`
        <m3e-button id="quiet" variant="text">Quiet from 10:00 PM</m3e-button>
        <m3e-time-picker
          anchor="quiet"
          presentation="docked"
          hour-cycle="h12"
          label="Quiet from"
          value="22:00"
        ></m3e-time-picker>
      `,
    },
    {
      title: 'Limits and steps',
      text: 'Only times from 8:30 to 17:00, every 15 minutes.',
      content: () => html`
        <m3e-time-picker
          label="Appointment"
          hour-cycle="h23"
          min="08:30"
          max="17:00"
          step="15"
          value="10:15"
        ></m3e-time-picker>
        <m3e-button id="visit" variant="outlined">Visit</m3e-button>
        <m3e-time-picker
          anchor="visit"
          presentation="modal"
          variant="dial"
          hour-cycle="h23"
          label="Visit"
          min="08:30"
          max="17:00"
          step="15"
          value="10:15"
        ></m3e-time-picker>
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        <m3e-time-picker disabled label="Start" hour-cycle="h12" value="09:00"></m3e-time-picker>
      `,
    },
  ],
});
