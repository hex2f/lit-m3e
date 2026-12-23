import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { page } from '../page.js';

const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;
const trips = ['Walk', 'Bike', 'Drive'];
const tripIcons: Record<string, string> = {
  Walk: 'directions_walk',
  Bike: 'directions_bike',
  Drive: 'directions_car',
};

export default page({
  title: 'Button group',
  tags: ['m3e-button-group'],
  group: 'Actions',
  summary:
    'Button groups put related buttons next to each other and link their shape and motion. Press a button to see its neighbours make room.',
  spec: 'https://m3.material.io/components/button-groups/overview',
  demos: [
    {
      title: 'Standard',
      text: 'For actions that belong together, such as media controls. Mix widths and colours to show what matters most.',
      content: () => html`
        <m3e-button-group size="m" aria-label="Player">
          <m3e-icon-button variant="tonal" aria-label="Previous">
            <m3e-icon>skip_previous</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button width="wide" aria-label="Play">
            <m3e-icon>play_arrow</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button variant="tonal" aria-label="Next">
            <m3e-icon>skip_next</m3e-icon>
          </m3e-icon-button>
        </m3e-button-group>
      `,
    },
    {
      title: 'Standard sizes',
      text: 'The space between the buttons depends on the size, so that each keeps a target of 48px.',
      layout: 'column',
      content: () => html`
        ${sizes.map(
          (size) => html`
            <div>
              <m3e-button-group size=${size}>
                <m3e-button>Reply</m3e-button>
                <m3e-button variant="tonal">Forward</m3e-button>
                <m3e-icon-button variant="tonal" aria-label="Archive">
                  <m3e-icon>archive</m3e-icon>
                </m3e-icon-button>
              </m3e-button-group>
            </div>
          `,
        )}
      `,
    },
    {
      title: 'Standard with a choice',
      text: 'The selected button swaps its shape, and gives its neighbours a push on the way.',
      content: () => html`
        <m3e-button-group selection="single" aria-label="Way to travel">
          ${trips.map(
            (trip, i) => html`
              <m3e-button variant="tonal" ?selected=${i === 1}>
                <m3e-icon slot="icon">${tripIcons[trip]}</m3e-icon>
                ${trip}
              </m3e-button>
            `,
          )}
        </m3e-button-group>
      `,
    },
    {
      title: 'With a menu for what does not fit',
      text: 'Drag the corner of the frame. The last buttons move into the menu and come back. What is beside the group stays.',
      content: () => html`
        <div
          style="display: flex; gap: 8px; inline-size: 340px; min-inline-size: 180px; max-inline-size: 100%; box-sizing: border-box; padding: 16px; resize: horizontal; overflow: hidden; border: 1px solid var(--md-sys-color-outline-variant); border-radius: 16px"
        >
          <m3e-button-group overflow size="m" aria-label="Call">
            <m3e-icon-button toggle selected variant="tonal" aria-label="Camera">
              <m3e-icon>videocam</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button toggle variant="tonal" aria-label="Mute">
              <m3e-icon>mic_off</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button variant="tonal" aria-label="Send a reaction">
              <m3e-icon>mood</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button variant="tonal" aria-label="Raise hand">
              <m3e-icon>back_hand</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button variant="tonal" aria-label="Captions">
              <m3e-icon>closed_caption</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button variant="tonal" aria-label="Chat">
              <m3e-icon>chat</m3e-icon>
            </m3e-icon-button>
          </m3e-button-group>
          <m3e-icon-button size="m" aria-label="Leave call">
            <m3e-icon>call_end</m3e-icon>
          </m3e-icon-button>
        </div>
      `,
    },
    {
      title: 'Connected',
      text: 'For picking an option or switching a view. It fills the space it is in. With required one button always stays on.',
      layout: 'column',
      content: () => html`
        <m3e-button-group
          variant="connected"
          selection="single"
          required
          aria-label="Calendar view"
          style="max-inline-size: 480px"
        >
          <m3e-button variant="tonal">Day</m3e-button>
          <m3e-button variant="tonal" selected>Week</m3e-button>
          <m3e-button variant="tonal">Month</m3e-button>
          <m3e-button variant="tonal">Year</m3e-button>
        </m3e-button-group>
      `,
    },
    {
      title: 'Connected, any number selected',
      layout: 'column',
      content: () => html`
        <m3e-button-group
          variant="connected"
          selection="multiple"
          aria-label="Text style"
          style="max-inline-size: 480px"
        >
          <m3e-icon-button variant="tonal" selected aria-label="Bold">
            <m3e-icon>format_bold</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button variant="tonal" aria-label="Italic">
            <m3e-icon>format_italic</m3e-icon>
          </m3e-icon-button>
          <m3e-icon-button variant="tonal" selected aria-label="Underlined">
            <m3e-icon>format_underlined</m3e-icon>
          </m3e-icon-button>
        </m3e-button-group>
        <m3e-button-group
          variant="connected"
          selection="multiple"
          aria-label="Food"
          style="max-inline-size: 480px"
        >
          <m3e-button variant="tonal" selected>
            <m3e-icon slot="icon">local_cafe</m3e-icon>
            Coffee
          </m3e-button>
          <m3e-button variant="tonal" selected>
            <m3e-icon slot="icon">bakery_dining</m3e-icon>
            Bakery
          </m3e-button>
          <m3e-button variant="tonal">
            <m3e-icon slot="icon">icecream</m3e-icon>
            Dessert
          </m3e-button>
        </m3e-button-group>
      `,
    },
    {
      title: 'Connected sizes',
      layout: 'column',
      content: () => html`
        ${sizes.map(
          (size) => html`
            <m3e-button-group
              variant="connected"
              selection="single"
              size=${size}
              aria-label="Way to travel"
            >
              ${trips.map(
                (trip, i) =>
                  html`<m3e-button variant="tonal" ?selected=${i === 1}>${trip}</m3e-button>`,
              )}
            </m3e-button-group>
          `,
        )}
      `,
    },
    {
      title: 'Connected and square',
      text: 'The outer corners become as small as the inner ones. A selected button stays round.',
      layout: 'column',
      content: () => html`
        ${sizes.map(
          (size) => html`
            <m3e-button-group
              variant="connected"
              selection="single"
              shape="square"
              size=${size}
              aria-label="Way to travel"
            >
              ${trips.map(
                (trip, i) =>
                  html`<m3e-button variant="tonal" ?selected=${i === 0}>${trip}</m3e-button>`,
              )}
            </m3e-button-group>
          `,
        )}
      `,
    },
    {
      title: 'Colour styles',
      text: 'Use one style for all buttons of a connected group, so that the selection stays clear.',
      layout: 'column',
      content: () => html`
        ${(['filled', 'tonal', 'elevated', 'outlined'] as const).map(
          (variant) => html`
            <m3e-button-group
              variant="connected"
              selection="single"
              aria-label="Sort by"
              style="max-inline-size: 480px"
            >
              <m3e-button variant=${variant} selected>Relevance</m3e-button>
              <m3e-button variant=${variant}>Distance</m3e-button>
              <m3e-button variant=${variant} disabled>Rating</m3e-button>
              <m3e-button variant=${variant}>Price</m3e-button>
            </m3e-button-group>
          `,
        )}
      `,
    },
  ],
});
