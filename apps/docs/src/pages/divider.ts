import { html } from 'lit';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/divider';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

export default page({
  title: 'Divider',
  tags: ['m3e-divider'],
  group: 'Containment',
  summary:
    'A thin line that groups content in lists and containers. Try open space first, and use a line where that is not enough.',
  spec: 'https://m3.material.io/components/divider/overview',
  demos: [
    {
      title: 'Full width and insets',
      text: 'Full width separates larger sections. Inset belongs to related items with an icon or avatar at the start, middle inset to parts in the middle of a layout.',
      layout: 'column',
      content: () => html`
        <div>Full width</div>
        <m3e-divider></m3e-divider>
        <div>Inset</div>
        <m3e-divider inset></m3e-divider>
        <div>Middle inset</div>
        <m3e-divider inset="middle"></m3e-divider>
      `,
    },
    {
      title: 'With a subhead',
      text: 'The content of the divider names the group below it.',
      layout: 'column',
      content: () => html` <m3e-divider inset="middle"><h3>Recent searches</h3></m3e-divider> `,
    },
    {
      title: 'Between related items',
      layout: 'column',
      hideCode: true,
      content: () => html`
        <div style="max-inline-size:360px">
          ${['Alejandro Ortega', 'Ines Villanueva', 'Oli Ortega'].map(
            (name, i) => html`
              ${i ? html`<m3e-divider style="margin:8px 0" inset></m3e-divider>` : ''}
              <div style="display:flex;gap:16px;align-items:center;padding-inline:16px">
                <m3e-avatar src=${portrait(i)}></m3e-avatar>${name}
              </div>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Vertical',
      text: 'Between things side by side on larger screens. The line is as high as its row.',
      content: () => html`
        <div style="display:flex;gap:16px;max-inline-size:640px">
          <img
            src=${landscape(4)}
            alt="Hills at dusk"
            style="inline-size:45%;border-radius:28px;object-fit:cover"
          />
          <m3e-divider vertical inset="middle"></m3e-divider>
          <div>
            <p>Dusk over the valley</p>
            <p>
              Thirty minutes of field recordings from the northern ridge, mixed for headphones. Best
              after sunset.
            </p>
            <m3e-button variant="tonal">Add to playlist</m3e-button>
          </div>
        </div>
      `,
    },
    {
      title: 'Vertical insets',
      content: () => html`
        <div style="display:flex;gap:32px;block-size:120px">
          <m3e-divider vertical></m3e-divider>
          <m3e-divider vertical inset></m3e-divider>
          <m3e-divider vertical inset="middle"></m3e-divider>
        </div>
      `,
    },
  ],
});
