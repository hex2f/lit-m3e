import { html } from 'lit';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/scroll-field';
import type { M3eScrollField } from 'lit-m3e/scroll-field';
import { page } from '../page.js';

/** The button next to the field switches between scrolling and typing. */
const switchMode = (event: Event) => {
  const button = event.currentTarget as HTMLElement;
  const field = button.previousElementSibling as M3eScrollField;
  const typing = field.mode === 'scroll';
  field.mode = typing ? 'input' : 'scroll';
  button.ariaLabel = typing ? 'Switch to scrolling' : 'Switch to typing';
  button.firstElementChild!.textContent = typing ? 'swipe_vertical' : 'keyboard';
  field.focus();
};

const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2026, i).toLocaleString('en', { month: 'short' }),
);

export default page({
  title: 'Scroll field',
  tags: ['m3e-scroll-field'],
  group: 'Selection',
  summary:
    'A wheel for picking a number or another short value, such as a weight or a distance. The value in the middle is the current one.',
  spec: 'https://m3.material.io/components/scroll-fields/overview',
  demos: [
    {
      title: 'Sizes',
      text: 'For 1 or 2, 3 and 4 digits. Fields grow with their content.',
      content: () => html`
        <m3e-scroll-field aria-label="Reps" value="7" digits="2"></m3e-scroll-field>
        <m3e-scroll-field
          size="m"
          aria-label="Weight in pounds"
          min="60"
          max="400"
          value="138"
        ></m3e-scroll-field>
        <m3e-scroll-field
          size="l"
          aria-label="Calories"
          min="1000"
          max="4000"
          step="50"
          value="2200"
        ></m3e-scroll-field>
      `,
    },
    {
      title: 'Endless list',
      text: 'With loop the first value follows the last one.',
      content: () => html`
        <m3e-scroll-field
          loop
          aria-label="Minutes"
          min="0"
          max="59"
          digits="2"
          value="58"
        ></m3e-scroll-field>
      `,
    },
    {
      title: 'Several fields',
      text: 'Label each one if they track different values.',
      content: () => html`
        <m3e-scroll-field id="feet" min="3" max="7" value="5"></m3e-scroll-field>
        <label for="feet">Feet</label>
        <m3e-scroll-field id="inches" min="0" max="11" value="7"></m3e-scroll-field>
        <label for="inches">Inches</label>
      `,
    },
    {
      title: 'Text values',
      text: 'Options instead of numbers. When someone types, the first letters complete the value.',
      content: () => html`
        <m3e-scroll-field size="m" aria-label="Month" .options=${months} value="Aug" loop>
        </m3e-scroll-field>
        <m3e-scroll-field aria-label="Unit" value="oz">
          <option value="oz">oz</option>
          <option value="ml">ml</option>
          <option value="l">L</option>
        </m3e-scroll-field>
      `,
    },
    {
      title: 'Typing',
      text: 'Always offer it next to scrolling, with a button that changes the mode. When a field has the focus, Enter starts typing too.',
      content: () => html`
        <m3e-scroll-field size="m" aria-label="Weight" min="40" max="200" value="72">
        </m3e-scroll-field>
        <m3e-icon-button variant="tonal" aria-label="Switch to typing" @click=${switchMode}>
          <m3e-icon>keyboard</m3e-icon>
        </m3e-icon-button>
      `,
    },
    {
      title: 'Text input',
      content: () => html`
        <m3e-scroll-field
          mode="input"
          aria-label="Litres"
          min="0"
          max="9.9"
          step="0.1"
          value="0.8"
        ></m3e-scroll-field>
        <m3e-scroll-field mode="input" error aria-label="Hour" value="7" digits="2">
        </m3e-scroll-field>
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        <m3e-scroll-field disabled aria-label="Reps" value="7" digits="2"></m3e-scroll-field>
        <m3e-scroll-field disabled mode="input" aria-label="Reps" value="7" digits="2">
        </m3e-scroll-field>
      `,
    },
    {
      title: 'Height',
      text: 'From 120px up. The field shows as many values as fit.',
      content: () => html`
        <m3e-scroll-field
          style="block-size: 120px"
          aria-label="Short"
          value="7"
          digits="2"
        ></m3e-scroll-field>
        <m3e-scroll-field
          style="block-size: 320px; inline-size: 240px"
          aria-label="Tall"
          value="17"
          digits="2"
        ></m3e-scroll-field>
      `,
    },
  ],
});
