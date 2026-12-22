import { html } from 'lit';
import 'lit-m3e/switch';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import { page } from '../page.js';

const row =
  'display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px;cursor:pointer';

const submitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  form.querySelector('output')!.value =
    [...new FormData(form)].map(([name, value]) => `${name}: ${value}`).join(', ') || 'Nothing on';
};

export default page({
  title: 'Switch',
  tags: ['m3e-switch'],
  group: 'Selection',
  summary:
    'A switch turns one setting on or off. It takes effect at once, without a button to save.',
  spec: 'https://m3.material.io/components/switch/overview',
  demos: [
    {
      title: 'Icons',
      text: 'Without icons, with an icon only while it is on, and with icons in both states. The icon helps where colour alone is not enough.',
      content: () => html`
        <m3e-switch aria-label="Wi-Fi"></m3e-switch>
        <m3e-switch checked aria-label="Bluetooth"></m3e-switch>
        <m3e-switch icons="selected" aria-label="Location"></m3e-switch>
        <m3e-switch icons="selected" checked aria-label="Hotspot"></m3e-switch>
        <m3e-switch icons="both" aria-label="Airplane mode"></m3e-switch>
        <m3e-switch icons="both" checked aria-label="Battery saver"></m3e-switch>
      `,
    },
    {
      title: 'Settings',
      text: 'The label is part of the target. The handle can be tapped, dragged and thrown.',
      layout: 'column',
      content: () => html`
        <div style="inline-size:320px;max-inline-size:100%">
          <label style=${row}>Wi-Fi <m3e-switch checked icons="selected"></m3e-switch></label>
          <label style=${row}>Bluetooth <m3e-switch icons="selected"></m3e-switch></label>
          <label style=${row}>
            Share location <m3e-switch checked icons="selected"></m3e-switch>
          </label>
          <label style=${row}>
            Emergency alerts <m3e-switch checked disabled icons="selected"></m3e-switch>
          </label>
        </div>
      `,
    },
    {
      title: 'Own icons',
      text: 'They have to mean on and off. A moon or a pencil does not say that.',
      content: () => html`
        <m3e-switch icons="both" checked aria-label="Notifications">
          <m3e-icon slot="selected-icon">notifications</m3e-icon>
          <m3e-icon slot="unselected-icon">notifications_off</m3e-icon>
        </m3e-switch>
        <m3e-switch icons="both" aria-label="Microphone">
          <m3e-icon slot="selected-icon">mic</m3e-icon>
          <m3e-icon slot="unselected-icon">mic_off</m3e-icon>
        </m3e-switch>
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        <m3e-switch disabled aria-label="Off"></m3e-switch>
        <m3e-switch disabled checked aria-label="On"></m3e-switch>
        <m3e-switch disabled icons="both" aria-label="Off"></m3e-switch>
        <m3e-switch disabled icons="both" checked aria-label="On"></m3e-switch>
      `,
    },
    {
      title: 'In a form',
      layout: 'column',
      content: () => html`
        <form style="inline-size:320px;max-inline-size:100%" @submit=${submitted}>
          <label style=${row}>
            Weekly summary <m3e-switch name="summary" value="weekly" checked></m3e-switch>
          </label>
          <label style=${row}>Product news <m3e-switch name="news"></m3e-switch></label>
          <div class="row">
            <m3e-button type="submit">Save</m3e-button>
            <m3e-button type="reset" variant="text">Reset</m3e-button>
            <output></output>
          </div>
        </form>
      `,
    },
  ],
});
