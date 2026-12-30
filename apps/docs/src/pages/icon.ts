import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/slider';
import { page } from '../page.js';

const NAMES = ['favorite', 'home', 'settings', 'bookmark', 'mic', 'cloud', 'palette', 'bolt'];

const axis = (event: Event) => {
  const slider = event.currentTarget as HTMLElement & { value: number };
  const icon = slider.closest('.axes')!.querySelector<HTMLElement>('.sample')!;
  icon.style.setProperty(slider.dataset['axis']!, `${slider.value}${slider.dataset['unit'] ?? ''}`);
};

export default page({
  title: 'Icon',
  tags: ['m3e-icon'],
  group: 'Foundation',
  summary:
    'A symbol from the Material Symbols font, or an SVG of your own. Controls colour and size their icons themselves.',
  spec: 'https://m3.material.io/styles/icons/overview',
  demos: [
    {
      title: 'By name',
      text: 'The name of any symbol from fonts.google.com/icons. Load the font once, as shown in “Get started”.',
      content: () => html`${NAMES.map((name) => html`<m3e-icon>${name}</m3e-icon>`)}`,
    },
    {
      title: 'Filled',
      text: 'For what is selected or switched on. Toggle buttons and navigation items fill their icons on their own, and the change is animated.',
      content: () => html`
        ${NAMES.map((name) => html`<m3e-icon filled>${name}</m3e-icon>`)}
        <m3e-icon-button toggle aria-label="Favourite" variant="tonal">
          <m3e-icon>favorite</m3e-icon>
        </m3e-icon-button>
      `,
    },
    {
      title: 'Axes of the font',
      text: 'Weight and grade match an icon to the text next to it. The strokes adapt to the size by themselves.',
      hideCode: true,
      layout: 'column',
      content: () => html`
        <div
          class="axes"
          style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:24px;align-items:center"
        >
          <div style="display:grid;place-items:center;block-size:180px">
            <m3e-icon class="sample" style="--m3e-icon-size:120px">potted_plant</m3e-icon>
          </div>
          <div style="display:grid;gap:12px">
            <span>Fill</span>
            <m3e-slider
              aria-label="Fill"
              data-axis="--m3e-icon-fill"
              max="1"
              step="0.01"
              value="0"
              @input=${axis}
            ></m3e-slider>
            <span>Weight</span>
            <m3e-slider
              aria-label="Weight"
              data-axis="--m3e-icon-weight"
              min="100"
              max="700"
              value="400"
              @input=${axis}
            ></m3e-slider>
            <span>Size</span>
            <m3e-slider
              aria-label="Size"
              data-axis="--m3e-icon-size"
              data-unit="px"
              min="20"
              max="160"
              value="120"
              @input=${axis}
            ></m3e-slider>
          </div>
        </div>
      `,
    },
    {
      title: 'Your own SVG',
      text: 'It takes the colour and the size of the icon around it.',
      content: () => html`
        <m3e-button variant="filled">
          <m3e-icon slot="icon">
            <svg viewBox="0 0 24 24"><path d="M12 2 22 20H2Z" /></svg>
          </m3e-icon>
          Launch
        </m3e-button>
      `,
    },
    {
      title: 'With a meaning of its own',
      text: 'Icons are hidden from screen readers, because there is usually a text next to them. Where there is none, name the icon. `mirror` turns arrows around in right-to-left layouts.',
      content: () => html`
        <m3e-icon aria-label="Verified" filled style="color:var(--md-sys-color-primary)">
          verified
        </m3e-icon>
        <m3e-icon mirror>arrow_forward</m3e-icon>
      `,
    },
  ],
});
