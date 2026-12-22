import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/menu';
import 'lit-m3e/select';
import { page } from '../page.js';

const variants = ['filled', 'outlined'] as const;

const states = [
  ['AK', 'Alaska'],
  ['AZ', 'Arizona'],
  ['AR', 'Arkansas'],
  ['CA', 'California'],
  ['CO', 'Colorado'],
  ['CT', 'Connecticut'],
  ['DE', 'Delaware'],
  ['FL', 'Florida'],
  ['GA', 'Georgia'],
  ['HI', 'Hawaii'],
  ['ID', 'Idaho'],
  ['IL', 'Illinois'],
] as const;

const submitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  form.querySelector('output')!.value = [...new FormData(form)]
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');
};

export default page({
  title: 'Select',
  tags: ['m3e-select', 'm3e-option'],
  group: 'Text input',
  summary:
    'A select is a field for choosing from a list. It takes less room than radio buttons or chips, and shows only the choice that was made.',
  spec: 'https://m3.material.io/components/menus/guidelines',
  demos: [
    {
      title: 'Filled and outlined',
      text: 'Click it, or use the arrow keys. Typing goes to the option that starts with the letters.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-select variant=${variant} label="Phone type">
              <m3e-option value="business">Business</m3e-option>
              <m3e-option value="mobile" selected>Mobile</m3e-option>
              <m3e-option value="home">Home</m3e-option>
            </m3e-select>
          `,
        )}
      `,
    },
    {
      title: 'Options with icons and details',
      text: 'A check takes the place of the icon of the selected option.',
      content: () => html`
        <m3e-select label="Phone type" value="mobile">
          <m3e-option value="business"><m3e-icon slot="icon">work</m3e-icon>Business</m3e-option>
          <m3e-option value="mobile"><m3e-icon slot="icon">smartphone</m3e-icon>Mobile</m3e-option>
          <m3e-option value="home"><m3e-icon slot="icon">home</m3e-icon>Home</m3e-option>
        </m3e-select>
        <m3e-select variant="outlined" label="Delivery" value="post">
          <m3e-icon slot="leading-icon">local_shipping</m3e-icon>
          <m3e-option value="post" supporting-text="2 to 4 days">Post</m3e-option>
          <m3e-option value="courier" supporting-text="Tomorrow before 12">Courier</m3e-option>
          <m3e-option value="shop" supporting-text="Closed for the summer" disabled>
            Pick up in the shop
          </m3e-option>
        </m3e-select>
      `,
    },
    {
      title: 'Long lists',
      text: 'The list shows six options and scrolls. The scroll bar stays visible.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-select variant=${variant} label="State">
              ${states.map(
                ([code, name]) =>
                  html`<m3e-option value=${code} trailing-text=${code}>${name}</m3e-option>`,
              )}
            </m3e-select>
          `,
        )}
      `,
    },
    {
      title: 'Groups',
      text: 'In the list of a field, lines separate the groups.',
      content: () => html`
        <m3e-select label="Time zone" value="Stockholm">
          <m3e-menu-group label="Europe">
            <m3e-option>Lisbon</m3e-option>
            <m3e-option>Stockholm</m3e-option>
          </m3e-menu-group>
          <m3e-menu-group label="Asia">
            <m3e-option>Seoul</m3e-option>
            <m3e-option>Tokyo</m3e-option>
          </m3e-menu-group>
        </m3e-select>
      `,
    },
    {
      title: 'Several choices',
      text: 'The list stays open until the focus leaves the field, or with Escape.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-select variant=${variant} label="Toppings" multiple clearable>
              <m3e-option selected>Mushrooms</m3e-option>
              <m3e-option selected>Olives</m3e-option>
              <m3e-option>Onions</m3e-option>
              <m3e-option>Peppers</m3e-option>
            </m3e-select>
          `,
        )}
      `,
    },
    {
      title: 'Placeholder, clear button and supporting text',
      content: () => html`
        <m3e-select
          label="Language"
          placeholder="Same as the system"
          supporting-text="Takes effect after a restart"
          clearable
        >
          <m3e-option value="en">English</m3e-option>
          <m3e-option value="ja">日本語</m3e-option>
          <m3e-option value="sv">Svenska</m3e-option>
        </m3e-select>
        <m3e-select variant="outlined" label="Reminder" value="10" clearable>
          <m3e-option value="10">10 minutes before</m3e-option>
          <m3e-option value="60">1 hour before</m3e-option>
          <m3e-option value="1440">1 day before</m3e-option>
        </m3e-select>
      `,
    },
    {
      title: 'Error, disabled and read-only',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-select variant=${variant} label="Seat" error error-text="Choose a seat">
              <m3e-option>Aisle</m3e-option>
              <m3e-option>Window</m3e-option>
            </m3e-select>
            <m3e-select variant=${variant} label="Class" value="Economy" disabled>
              <m3e-option>Economy</m3e-option>
              <m3e-option>Business</m3e-option>
            </m3e-select>
            <m3e-select variant=${variant} label="Airport" value="Arlanda" readonly>
              <m3e-option>Arlanda</m3e-option>
              <m3e-option>Bromma</m3e-option>
            </m3e-select>
          `,
        )}
      `,
    },
    {
      title: 'In a form',
      text: 'Submit it without a choice: the field shows the message of the browser.',
      layout: 'column',
      content: () => html`
        <form style="display:grid;gap:20px;inline-size:min(360px,100%)" @submit=${submitted}>
          <m3e-select name="size" label="Size" supporting-text="Required" required>
            <m3e-option value="s">Small</m3e-option>
            <m3e-option value="m">Medium</m3e-option>
            <m3e-option value="l">Large</m3e-option>
          </m3e-select>
          <m3e-select name="extra" label="Extras" supporting-text="Optional" multiple>
            <m3e-option value="milk">Oat milk</m3e-option>
            <m3e-option value="shot">Extra shot</m3e-option>
            <m3e-option value="ice">Ice</m3e-option>
          </m3e-select>
          <div style="display:flex;gap:8px">
            <m3e-button type="submit">Order</m3e-button>
            <m3e-button type="reset" variant="text">Reset</m3e-button>
          </div>
          <output></output>
        </form>
      `,
    },
    {
      title: 'List wider than the field',
      text: 'For a narrow field with long options, set the largest width of the list.',
      content: () => html`
        <m3e-select label="Paper" value="A4" style="inline-size:120px;--m3e-menu-max-width:280px">
          <m3e-option value="A4" trailing-text="210 × 297 mm">A4</m3e-option>
          <m3e-option value="A5" trailing-text="148 × 210 mm">A5</m3e-option>
          <m3e-option value="Letter" trailing-text="216 × 279 mm">Letter</m3e-option>
        </m3e-select>
      `,
    },
    {
      title: 'Baseline',
      text: 'The look before M3 Expressive, for products that have not moved on yet.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-select baseline variant=${variant} label="Phone type" value="mobile">
              <m3e-option value="business"
                ><m3e-icon slot="icon">work</m3e-icon>Business</m3e-option
              >
              <m3e-option value="mobile"
                ><m3e-icon slot="icon">smartphone</m3e-icon>Mobile</m3e-option
              >
              <m3e-option value="home"><m3e-icon slot="icon">home</m3e-icon>Home</m3e-option>
            </m3e-select>
            <m3e-select baseline variant=${variant} label="Seat" error error-text="Choose a seat">
              <m3e-option>Aisle</m3e-option>
              <m3e-option>Window</m3e-option>
            </m3e-select>
          `,
        )}
      `,
    },
  ],
});
