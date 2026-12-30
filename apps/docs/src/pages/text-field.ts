import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/text-field';
import type { M3eTextField } from 'lit-m3e/text-field';
import { page } from '../page.js';

const variants = ['filled', 'outlined'] as const;
const column = 'display:grid;gap:20px;inline-size:min(360px,100%)';

/** An own check while typing. */
const check = (event: Event) => {
  const field = event.target as M3eTextField;
  field.error = field.value !== '' && !/^[a-z0-9_]+$/.test(field.value);
};

const submitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  form.querySelector('output')!.value = [...new FormData(form)]
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');
};

export default page({
  title: 'Text field',
  tags: ['m3e-text-field'],
  group: 'Text input',
  summary:
    'Text fields let people type a value, mostly in forms and dialogs. They have a visible label, help below and native validation.',
  spec: 'https://m3.material.io/components/text-fields/overview',
  demos: [
    {
      title: 'Filled and outlined',
      text: 'Outlined fields are for backgrounds on which the filled container has too little contrast. Use one style per form.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-text-field variant=${variant} label="Name"></m3e-text-field>
            <m3e-text-field variant=${variant} label="Name" value="Elin Berg"></m3e-text-field>
            <m3e-text-field
              variant=${variant}
              label="Phone"
              placeholder="070 123 45 67"
            ></m3e-text-field>
          `,
        )}
      `,
    },
    {
      title: 'Icons and clear button',
      text: 'The clear button appears with the focus.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-text-field variant=${variant} label="Search recipes" value="Pancakes" clearable>
              <m3e-icon slot="leading-icon">search</m3e-icon>
            </m3e-text-field>
            <m3e-text-field variant=${variant} label="Place">
              <m3e-icon slot="leading-icon">location_on</m3e-icon>
              <m3e-icon-button slot="trailing-icon" variant="standard" aria-label="Use my location">
                <m3e-icon>my_location</m3e-icon>
              </m3e-icon-button>
            </m3e-text-field>
          `,
        )}
      `,
    },
    {
      title: 'Supporting text and counter',
      content: () => html`
        <m3e-text-field
          label="Username"
          supporting-text="Letters, numbers and _"
          error-text="Only small letters, numbers and _"
          maxlength="20"
          counter
          @input=${check}
        ></m3e-text-field>
        <m3e-text-field
          variant="outlined"
          label="Delivery note"
          value="Ring twice"
          supporting-text="Optional"
          maxlength="40"
          counter
        ></m3e-text-field>
      `,
    },
    {
      title: 'Prefix and suffix',
      text: 'For currencies, units and fixed endings. Next to a suffix, the value can be aligned to the end.',
      content: () => html`
        <m3e-text-field label="Price" type="number" value="24" prefix-text="$ "></m3e-text-field>
        <m3e-text-field
          label="Weight"
          type="number"
          value="2.5"
          suffix-text=" kg"
          style="text-align:end"
        ></m3e-text-field>
        <m3e-text-field variant="outlined" label="Address" suffix-text="@example.com">
        </m3e-text-field>
      `,
    },
    {
      title: 'Error',
      text: 'The error text replaces the supporting text and says how to solve the problem.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-text-field
              variant=${variant}
              label="Email"
              type="email"
              value="elin@"
              supporting-text="For the receipt"
              error
              error-text="Add the part after @"
            ></m3e-text-field>
            <m3e-text-field
              variant=${variant}
              label="Email"
              type="email"
              error
              error-text="Enter an address"
            >
              <m3e-icon slot="leading-icon">mail</m3e-icon>
            </m3e-text-field>
          `,
        )}
      `,
    },
    {
      title: 'Disabled and read-only',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-text-field
              variant=${variant}
              label="Country"
              value="Sweden"
              supporting-text="Set by your account"
              disabled
            >
              <m3e-icon slot="leading-icon">public</m3e-icon>
            </m3e-text-field>
            <m3e-text-field
              variant=${variant}
              label="Customer number"
              value="4 482 119"
              supporting-text="Cannot be changed"
              readonly
            ></m3e-text-field>
          `,
        )}
      `,
    },
    {
      title: 'Several lines',
      text: 'The first field grows with the text. The second one has a fixed height and scrolls.',
      content: () => html`
        <m3e-text-field
          type="textarea"
          label="Comment"
          max-rows="6"
          value="The cabin is close to the lake, and the path down to it starts right at the door."
        ></m3e-text-field>
        <m3e-text-field
          type="textarea"
          variant="outlined"
          label="Message"
          rows="4"
          max-rows="4"
          maxlength="200"
          counter
        ></m3e-text-field>
      `,
    },
    {
      title: 'Kinds of values',
      text: 'The type sets the keyboard, the checks and, for dates, the picker of the browser.',
      content: () => html`
        <m3e-text-field label="Password" type="password" value="correct horse" reveal>
        </m3e-text-field>
        <m3e-text-field label="Website" type="url" value="https://example.com"></m3e-text-field>
        <m3e-text-field label="Guests" type="number" min="1" max="12" value="4"></m3e-text-field>
        <m3e-text-field label="Arrival" type="date" value="2026-07-14"></m3e-text-field>
      `,
    },
    {
      title: 'In a form',
      text: 'Submit it empty: the fields show what is missing, and the first one gets the focus. Enter submits too.',
      layout: 'column',
      content: () => html`
        <form style=${column} @submit=${submitted}>
          <span>All fields are required.</span>
          <m3e-text-field name="name" label="Name" autocomplete="name" required></m3e-text-field>
          <m3e-text-field
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            supporting-text="We send the ticket here"
            required
          ></m3e-text-field>
          <div style="display:flex;gap:8px">
            <m3e-button type="submit">Book</m3e-button>
            <m3e-button type="reset" variant="text">Reset</m3e-button>
          </div>
          <output></output>
        </form>
      `,
    },
    {
      title: 'Connected fields',
      text: 'Up to three fields that belong together. The page sets the gap and the corners.',
      layout: 'column',
      content: () => html`
        <div style="display:grid;gap:2px;inline-size:min(360px,100%)">
          <m3e-text-field
            label="Street"
            style="inline-size:auto;--m3e-field-shape:12px 12px 4px 4px"
          ></m3e-text-field>
          <m3e-text-field
            label="Postcode"
            inputmode="numeric"
            style="inline-size:auto;--m3e-field-shape:4px"
          ></m3e-text-field>
          <m3e-text-field
            label="Town"
            style="inline-size:auto;--m3e-field-shape:4px 4px 12px 12px"
          ></m3e-text-field>
        </div>
      `,
    },
    {
      title: 'Baseline',
      text: 'The look before M3 Expressive, for products that have not moved on yet.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-text-field
              baseline
              variant=${variant}
              label="First name"
              supporting-text="As in the passport"
            ></m3e-text-field>
            <m3e-text-field baseline variant=${variant} label="Last name" value="Berg" clearable>
              <m3e-icon slot="leading-icon">person</m3e-icon>
            </m3e-text-field>
            <m3e-text-field
              baseline
              variant=${variant}
              label="Email"
              type="email"
              value="elin@"
              error
              error-text="Add the part after @"
            ></m3e-text-field>
          `,
        )}
      `,
    },
  ],
});
