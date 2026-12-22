import { html } from 'lit';
import 'lit-m3e/checkbox';
import 'lit-m3e/button';
import type { M3eCheckbox } from 'lit-m3e/checkbox';
import { page } from '../page.js';

const label = 'display:inline-flex;align-items:center;gap:4px;cursor:pointer';

/** Parent and children keep each other up to date. */
const syncList = (event: Event) => {
  const list = event.currentTarget as HTMLElement;
  const [parent, ...items] = list.querySelectorAll('m3e-checkbox');
  if (event.target === parent) {
    items.forEach((item, i) => setTimeout(() => (item.checked = parent!.checked), i * 60));
    return;
  }
  const checked = items.filter((item) => item.checked).length;
  parent!.checked = checked === items.length;
  parent!.indeterminate = checked > 0 && checked < items.length;
};

const cycle = (event: Event) => {
  const row = (event.currentTarget as HTMLElement).closest('.demo')!;
  for (const box of row.querySelectorAll<M3eCheckbox>('m3e-checkbox')) {
    const { checked, indeterminate } = box;
    box.checked = !checked && !indeterminate;
    box.indeterminate = checked;
  }
};

const submitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  form.querySelector('output')!.value = [...new FormData(form)]
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');
};

export default page({
  title: 'Checkbox',
  tags: ['m3e-checkbox'],
  group: 'Selection',
  summary:
    'Checkboxes select one or more items of a list, or turn an option on. A label names them, as with native checkboxes.',
  spec: 'https://m3.material.io/components/checkbox/overview',
  demos: [
    {
      title: 'States',
      text: 'Unselected, selected and indeterminate. The dash is for a parent of which only some children are selected.',
      content: () => html`
        <m3e-checkbox aria-label="Unselected"></m3e-checkbox>
        <m3e-checkbox checked aria-label="Selected"></m3e-checkbox>
        <m3e-checkbox indeterminate aria-label="Partly selected"></m3e-checkbox>
      `,
    },
    {
      title: 'With labels',
      text: 'The label is part of the target.',
      content: () => html`
        <label style=${label}><m3e-checkbox name="mail" checked></m3e-checkbox>Email</label>
        <label style=${label}><m3e-checkbox name="phone"></m3e-checkbox>Phone call</label>
        <label style=${label}><m3e-checkbox name="sms"></m3e-checkbox>Text message</label>
      `,
    },
    {
      title: 'Parent and children',
      text: 'Checking the parent checks all children. It shows a dash while only some are checked.',
      layout: 'column',
      content: () => html`
        <div style="display:grid;justify-items:start" @change=${syncList}>
          <label style=${label}><m3e-checkbox indeterminate></m3e-checkbox>Additions</label>
          <label style="${label};margin-inline-start:24px">
            <m3e-checkbox></m3e-checkbox>Pickles
          </label>
          <label style="${label};margin-inline-start:24px">
            <m3e-checkbox checked></m3e-checkbox>Tomato
          </label>
          <label style="${label};margin-inline-start:24px">
            <m3e-checkbox></m3e-checkbox>Lettuce
          </label>
        </div>
      `,
    },
    {
      title: 'Error',
      text: 'Say near the checkbox what the problem is.',
      layout: 'column',
      content: () => html`
        <div>
          <label style=${label}>
            <m3e-checkbox error aria-describedby="terms-error"></m3e-checkbox>
            I accept the terms of service
          </label>
          <div
            id="terms-error"
            style="margin-inline-start:44px;font:var(--md-sys-typescale-body-small);color:var(--md-sys-color-error)"
          >
            Accept the terms to continue
          </div>
        </div>
        <div class="row">
          <m3e-checkbox error checked aria-label="Selected"></m3e-checkbox>
          <m3e-checkbox error indeterminate aria-label="Partly selected"></m3e-checkbox>
        </div>
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        <m3e-checkbox disabled aria-label="Unselected"></m3e-checkbox>
        <m3e-checkbox disabled checked aria-label="Selected"></m3e-checkbox>
        <m3e-checkbox disabled indeterminate aria-label="Partly selected"></m3e-checkbox>
      `,
    },
    {
      title: 'Morph',
      text: 'The mark turns from a check mark into a dash and thins out when it goes. A new state takes over at any point.',
      content: () => html`
        <m3e-checkbox aria-label="Example"></m3e-checkbox>
        <m3e-checkbox checked aria-label="Example"></m3e-checkbox>
        <m3e-checkbox indeterminate aria-label="Example"></m3e-checkbox>
        <m3e-button variant="tonal" @click=${cycle}>Next state</m3e-button>
      `,
    },
    {
      title: 'In a form',
      text: 'Takes part in submitting, resetting and validation. The names and values are those of native checkboxes.',
      layout: 'column',
      content: () => html`
        <form style="display:grid;justify-items:start;gap:8px" @submit=${submitted}>
          <label style=${label}>
            <m3e-checkbox name="topping" value="olives" checked></m3e-checkbox>Olives
          </label>
          <label style=${label}>
            <m3e-checkbox name="topping" value="basil"></m3e-checkbox>Basil
          </label>
          <label style=${label}>
            <m3e-checkbox name="terms" required></m3e-checkbox>I accept the terms (required)
          </label>
          <div class="row">
            <m3e-button type="submit">Order</m3e-button>
            <m3e-button type="reset" variant="text">Reset</m3e-button>
            <output></output>
          </div>
        </form>
      `,
    },
  ],
});
