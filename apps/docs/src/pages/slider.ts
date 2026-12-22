import { html } from 'lit';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/slider';
import type { M3eSlider, SliderSize } from 'lit-m3e/slider';
import { page } from '../page.js';

const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;
const names: Record<SliderSize, string> = {
  xs: 'Extra small',
  s: 'Small',
  m: 'Medium',
  l: 'Large',
  xl: 'Extra large',
};

const column = 'flex:1;display:grid;gap:32px;max-inline-size:480px';
/** Labels beside, because the value needs the room above. */
const labelled =
  'flex:1;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:40px 24px;max-inline-size:560px;padding-block-start:40px';
const row = 'display:flex;align-items:center;gap:16px';
const grow = 'flex:1;min-inline-size:0';

/** The icon shows when nothing is left to hear. */
const mute = (event: Event) => {
  const slider = event.target as M3eSlider;
  slider.querySelector('m3e-icon')!.textContent = slider.value === 0 ? 'volume_off' : 'volume_up';
};

const nudge = (by: number) => (event: Event) => {
  const slider = (event.target as Element).parentElement!.querySelector('m3e-slider')!;
  slider.value += by;
};

/** The field and the slider say the same. */
const link = (event: Event) => {
  const [slider, field] = (event.currentTarget as Element).children as unknown as [
    M3eSlider,
    HTMLInputElement,
  ];
  if (event.target === slider) field.value = String(slider.value);
  else slider.value = Number(field.value);
};

const euro = (value: number) => `${value} €`;
const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`.replace('-', '−'));
const clock = (value: number) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;

export default page({
  title: 'Slider',
  tags: ['m3e-slider'],
  group: 'Selection',
  summary: 'A slider sets a value on a scale, or a range, with an immediate effect.',
  spec: 'https://m3.material.io/components/sliders/overview',
  demos: [
    {
      title: 'Standard',
      text: 'The handle follows the pointer, and glides to a press elsewhere on the track.',
      content: () => html`
        <div style=${labelled}>
          <label for="slider-text-size">Text size</label>
          <m3e-slider id="slider-text-size" value="40" value-indicator></m3e-slider>
        </div>
      `,
    },
    {
      title: 'Centered',
      text: 'For scales with a zero in the middle.',
      content: () => html`
        <div style=${labelled}>
          <label for="slider-balance">Balance</label>
          <m3e-slider
            id="slider-balance"
            variant="centered"
            min="-50"
            max="50"
            value="20"
            value-indicator
            .format=${signed}
          ></m3e-slider>
        </div>
      `,
    },
    {
      title: 'Range',
      text: 'Two handles. They cannot pass each other, and submit two values.',
      content: () => html`
        <div style=${labelled}>
          <div id="price">Price per night</div>
          <m3e-slider
            variant="range"
            max="500"
            step="5"
            value-start="80"
            value-end="240"
            value-indicator
            aria-labelledby="price"
            label-start="From"
            label-end="To"
            .format=${euro}
          ></m3e-slider>
        </div>
      `,
    },
    {
      title: 'Stops',
      text: 'The handle goes from stop to stop.',
      content: () => html`
        <div style=${labelled}>
          <label for="slider-volume">Volume</label>
          <m3e-slider id="slider-volume" step="10" value="50" stops value-indicator></m3e-slider>
          <label for="slider-exposure">Exposure</label>
          <m3e-slider
            id="slider-exposure"
            variant="centered"
            min="-3"
            max="3"
            value="-1"
            stops
            value-indicator
            .format=${signed}
          ></m3e-slider>
          <div id="hours">Opening hours</div>
          <m3e-slider
            variant="range"
            min="480"
            max="1200"
            step="60"
            value-start="540"
            value-end="1020"
            stops
            value-indicator
            aria-labelledby="hours"
            label-start="Opens"
            label-end="Closes"
            .format=${clock}
          ></m3e-slider>
        </div>
      `,
    },
    {
      title: 'Sizes',
      text: 'From 16 to 96px. From medium on there is room for an icon.',
      content: () => html`
        <div style=${column}>
          ${sizes.map(
            (size) =>
              html`<m3e-slider size=${size} value="50" aria-label=${names[size]}></m3e-slider>`,
          )}
        </div>
      `,
    },
    {
      title: 'Inset icon',
      text: 'Move the handle to the start: the icon goes to the other side of it.',
      content: () => html`
        <div style=${column}>
          <m3e-slider size="m" value="50" aria-label="Volume" @input=${mute}>
            <m3e-icon slot="icon" filled>volume_up</m3e-icon>
          </m3e-slider>
          <m3e-slider size="l" value="5" aria-label="Brightness">
            <m3e-icon slot="icon" filled>brightness_medium</m3e-icon>
          </m3e-slider>
          <m3e-slider size="xl" value="70" aria-label="Heating">
            <m3e-icon slot="icon" filled>thermostat</m3e-icon>
          </m3e-slider>
        </div>
      `,
    },
    {
      title: 'Vertical',
      text: 'Zero is at the bottom, and the value is beside the handle.',
      content: () => html`
        <div style="display:flex;flex-wrap:wrap;gap:56px;padding-inline-start:56px">
          <m3e-slider vertical value="30" value-indicator aria-label="Bass"></m3e-slider>
          <m3e-slider
            vertical
            variant="centered"
            size="s"
            min="-12"
            max="12"
            value="4"
            value-indicator
            aria-label="Treble"
            .format=${signed}
          ></m3e-slider>
          <m3e-slider
            vertical
            size="m"
            step="10"
            value="60"
            stops
            value-indicator
            aria-label="Blinds"
          ></m3e-slider>
          <m3e-slider vertical size="l" value="50" value-indicator aria-label="Volume">
            <m3e-icon slot="icon" filled>volume_up</m3e-icon>
          </m3e-slider>
          <m3e-slider vertical size="xl" value="70" value-indicator aria-label="Bedroom lights">
            <m3e-icon slot="icon" filled>lightbulb</m3e-icon>
          </m3e-slider>
        </div>
      `,
    },
    {
      title: 'With buttons and a field',
      text: 'When the page sets the value, the handle glides there.',
      content: () => html`
        <div style=${column}>
          <div style=${row}>
            <m3e-icon-button variant="standard" aria-label="Darker" @click=${nudge(-20)}>
              <m3e-icon>brightness_low</m3e-icon>
            </m3e-icon-button>
            <m3e-slider value="60" no-end-stop aria-label="Brightness" style=${grow}></m3e-slider>
            <m3e-icon-button variant="standard" aria-label="Brighter" @click=${nudge(20)}>
              <m3e-icon>brightness_high</m3e-icon>
            </m3e-icon-button>
          </div>
          <div style=${row} @input=${link}>
            <m3e-slider value="35" aria-label="Opacity in percent" style=${grow}></m3e-slider>
            <input
              type="number"
              min="0"
              max="100"
              value="35"
              aria-label="Opacity in percent"
              style="inline-size:72px;block-size:40px;padding:0 12px;border:1px solid var(--md-sys-color-outline);border-radius:4px;background:none;color:inherit;font:inherit"
            />
          </div>
        </div>
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        <div style=${column}>
          <m3e-slider disabled value="50" aria-label="Volume"></m3e-slider>
          <m3e-slider
            disabled
            variant="centered"
            min="-5"
            max="5"
            value="2"
            stops
            aria-label="Balance"
          ></m3e-slider>
          <m3e-slider
            disabled
            size="s"
            variant="range"
            value-start="20"
            value-end="60"
            aria-label="Price"
          ></m3e-slider>
          <m3e-slider disabled size="m" value="60" aria-label="Brightness">
            <m3e-icon slot="icon" filled>brightness_medium</m3e-icon>
          </m3e-slider>
        </div>
      `,
    },
  ],
});
