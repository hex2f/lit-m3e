import { html } from 'lit';
import 'lit-m3e/radio';
import 'lit-m3e/button';
import { page } from '../page.js';

const label = 'display:inline-flex;align-items:center;gap:4px;cursor:pointer';

const submitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  form.querySelector('output')!.value = [...new FormData(form)]
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');
};

export default page({
  title: 'Radio button',
  tags: ['m3e-radio', 'm3e-radio-group'],
  group: 'Selection',
  summary:
    'Radio buttons select one item of a list. Use them where people should see all options side by side.',
  spec: 'https://m3.material.io/components/radio-button/overview',
  demos: [
    {
      title: 'Group',
      text: 'The group has the name and the value. Tab goes to the chosen radio button, the arrow keys move the choice.',
      layout: 'column',
      content: () => html`
        <m3e-radio-group name="ship-to" value="home" aria-label="Ship to">
          <label style=${label}><m3e-radio value="home"></m3e-radio>Home</label>
          <label style=${label}><m3e-radio value="office"></m3e-radio>Office</label>
          <label style=${label}><m3e-radio value="pickup"></m3e-radio>Pick-up point</label>
        </m3e-radio-group>
      `,
    },
    {
      title: 'Without a group element',
      text: 'Radio buttons with the same name in the same form belong together, as native ones do.',
      content: () => html`
        <div role="radiogroup" aria-label="Ringtone" class="row">
          <label style=${label}><m3e-radio name="ringtone" value="none"></m3e-radio>None</label>
          <label style=${label}>
            <m3e-radio name="ringtone" value="callisto" checked></m3e-radio>Callisto
          </label>
          <label style=${label}>
            <m3e-radio name="ringtone" value="ganymede"></m3e-radio>Ganymede
          </label>
          <label style=${label}><m3e-radio name="ringtone" value="luna"></m3e-radio>Luna</label>
        </div>
      `,
    },
    {
      title: 'Disabled',
      text: 'A single option, or the group.',
      layout: 'column',
      content: () => html`
        <m3e-radio-group
          value="wifi"
          aria-label="Download with"
          style="flex-direction:row;gap:16px"
        >
          <label style=${label}><m3e-radio value="wifi"></m3e-radio>Wi-Fi only</label>
          <label style=${label}><m3e-radio value="any" disabled></m3e-radio>Any network</label>
        </m3e-radio-group>
        <m3e-radio-group
          disabled
          value="low"
          aria-label="Quality"
          style="flex-direction:row;gap:16px"
        >
          <label style=${label}><m3e-radio value="low"></m3e-radio>Low</label>
          <label style=${label}><m3e-radio value="high"></m3e-radio>High</label>
        </m3e-radio-group>
      `,
    },
    {
      title: 'In a form',
      text: 'A required group is invalid as long as nothing is chosen.',
      layout: 'column',
      content: () => html`
        <form style="display:grid;justify-items:start;gap:8px" @submit=${submitted}>
          <m3e-radio-group name="size" required aria-label="Size">
            <label style=${label}><m3e-radio value="small"></m3e-radio>Small</label>
            <label style=${label}><m3e-radio value="medium"></m3e-radio>Medium</label>
            <label style=${label}><m3e-radio value="large"></m3e-radio>Large</label>
          </m3e-radio-group>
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
