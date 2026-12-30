import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/date-picker';
import type { M3eDatePicker } from 'lit-m3e/date-picker';
import { page } from '../page.js';

/** Weekends are closed. */
const isWeekend = (date: string) => [0, 6].includes(new Date(date).getUTCDay());

/** Show the chosen date on the button that opens the picker. */
const show = (event: Event) => {
  const picker = event.currentTarget as M3eDatePicker;
  picker.previousElementSibling!.textContent = new Date(picker.value).toLocaleDateString('en', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  });
};

export default page({
  title: 'Date picker',
  tags: ['m3e-date-picker', 'm3e-calendar'],
  group: 'Selection',
  summary: 'Date pickers let people choose a date or a range of dates, by typing or in a calendar.',
  spec: 'https://m3.material.io/components/date-pickers/overview',
  demos: [
    {
      title: 'Docked',
      text: 'The calendar opens below the field, and typing goes on. Any separator is fine, and so are dates without a year in full.',
      content: () => html`
        <m3e-date-picker label="Event date" name="event" value="2026-08-17"></m3e-date-picker>
      `,
    },
    {
      title: 'Modal',
      text: 'In a dialog, for small windows and for dates close to today. The pencil switches to typing. With the variant auto the window decides.',
      content: () => html`
        <m3e-date-picker variant="modal" label="Appointment" value="2026-08-17"></m3e-date-picker>
      `,
    },
    {
      title: 'Date range',
      text: 'The months scroll. In compact windows the dialog fills the screen.',
      content: () => html`
        <m3e-date-picker
          variant="modal"
          range
          label="Trip"
          dialog-label="Depart – return dates"
          label-start="Depart"
          label-end="Return"
          value="2026-08-17/2026-08-23"
        ></m3e-date-picker>
        <m3e-date-picker range label="Vacation"></m3e-date-picker>
      `,
    },
    {
      title: 'Date input',
      text: 'For dates that need no calendar, such as a date of birth.',
      content: () => html`
        <m3e-date-picker
          variant="modal"
          mode="input"
          label="Date of birth"
          max="2026-01-01"
        ></m3e-date-picker>
      `,
    },
    {
      title: 'From a button',
      text: 'With an anchor the picker has no field of its own.',
      content: () => html`
        <m3e-button id="reminder-date" variant="outlined">Add a reminder</m3e-button>
        <m3e-date-picker
          anchor="reminder-date"
          variant="modal"
          clearable
          @change=${show}
        ></m3e-date-picker>
      `,
    },
    {
      title: 'Limits',
      text: 'A first and a last date, and a function for all others. Here on weekdays from August 10 to September 11.',
      content: () => html`
        <m3e-date-picker
          label="Delivery"
          min="2026-08-10"
          max="2026-09-11"
          .isDateDisabled=${isWeekend}
          value="2026-08-14"
        ></m3e-date-picker>
      `,
    },
    {
      title: 'Languages',
      text: 'The format, the names, the digits and the first day of the week follow the lang attribute.',
      content: () => html`
        <m3e-date-picker lang="de" label="Datum" value="2026-08-17"></m3e-date-picker>
        <m3e-date-picker lang="ja" label="日付" value="2026-08-17"></m3e-date-picker>
        <m3e-date-picker
          lang="ar-EG"
          dir="rtl"
          label="التاريخ"
          value="2026-08-17"
        ></m3e-date-picker>
      `,
    },
    {
      title: 'States',
      content: () => html`
        <m3e-date-picker
          label="Start"
          value="2026-08-17"
          error
          error-text="The course starts on September 1"
        ></m3e-date-picker>
        <m3e-date-picker label="Booked on" value="2026-08-17" readonly></m3e-date-picker>
        <m3e-date-picker label="End" value="2026-08-17" disabled></m3e-date-picker>
      `,
    },
    {
      title: 'Fields',
      text: 'The look of the field, to match the other fields of a form.',
      content: () => html`
        <m3e-date-picker label="Date" field-variant="filled" value="2026-08-17"></m3e-date-picker>
        <m3e-date-picker label="Date" baseline value="2026-08-17"></m3e-date-picker>
      `,
    },
    {
      title: 'Calendar on the page',
      text: 'The calendar alone, where it should always be visible. Try to swipe it.',
      content: () => html`
        <m3e-calendar aria-label="Day" value="2026-08-17"></m3e-calendar>
        <m3e-calendar
          aria-label="Stay"
          range
          layout="docked"
          value="2026-08-17/2026-08-23"
        ></m3e-calendar>
        <m3e-calendar
          aria-label="Trip"
          range
          layout="scroll"
          value="2026-08-17/2026-09-02"
          style="block-size: 480px"
        ></m3e-calendar>
      `,
    },
  ],
});
