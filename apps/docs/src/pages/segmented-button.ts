import { html } from 'lit';
import 'lit-m3e/icon';
import 'lit-m3e/segmented-button';
import { page } from '../page.js';

const densities = [0, -1, -2, -3] as const;

export default page({
  title: 'Segmented button',
  tags: ['m3e-segmented-button', 'm3e-segment'],
  group: 'Actions',
  summary:
    'Two to five joined options. It is here for existing products: in new ones use a connected button group.',
  spec: 'https://m3.material.io/components/segmented-buttons/overview',
  demos: [
    {
      title: 'One choice',
      text: 'The selected segment shows a check mark, so that colour is not the only cue.',
      content: () => html`
        <m3e-segmented-button required aria-label="Calendar view">
          <m3e-segment value="day">Day</m3e-segment>
          <m3e-segment value="week" selected>Week</m3e-segment>
          <m3e-segment value="month">Month</m3e-segment>
        </m3e-segmented-button>
      `,
    },
    {
      title: 'Several choices',
      content: () => html`
        <m3e-segmented-button selection="multiple" aria-label="Price">
          <m3e-segment value="1" aria-label="Inexpensive" selected>$</m3e-segment>
          <m3e-segment value="2" aria-label="Moderate" selected>$$</m3e-segment>
          <m3e-segment value="3" aria-label="Expensive">$$$</m3e-segment>
          <m3e-segment value="4" aria-label="Very expensive">$$$$</m3e-segment>
        </m3e-segmented-button>
      `,
    },
    {
      title: 'With icons',
      text: 'The check mark takes the place of the icon. If there is only an icon, it comes before it.',
      layout: 'column',
      content: () => html`
        <m3e-segmented-button required style="align-self: start" aria-label="Songs">
          <m3e-segment value="best" selected>
            <m3e-icon slot="icon">star</m3e-icon>
            Best
          </m3e-segment>
          <m3e-segment value="trending">
            <m3e-icon slot="icon">trending_up</m3e-icon>
            Trending
          </m3e-segment>
          <m3e-segment value="saved">
            <m3e-icon slot="icon">bookmark</m3e-icon>
            Saved
          </m3e-segment>
        </m3e-segmented-button>
        <m3e-segmented-button required style="align-self: start" aria-label="Way of travelling">
          <m3e-segment value="walk" aria-label="Walk" selected>
            <m3e-icon slot="icon">directions_walk</m3e-icon>
          </m3e-segment>
          <m3e-segment value="bike" aria-label="Bicycle">
            <m3e-icon slot="icon">directions_bike</m3e-icon>
          </m3e-segment>
          <m3e-segment value="bus" aria-label="Bus">
            <m3e-icon slot="icon">directions_bus</m3e-icon>
          </m3e-segment>
        </m3e-segmented-button>
      `,
    },
    {
      title: 'Density',
      text: '40, 36, 32 and 28px high. The target for fingers does not get smaller.',
      layout: 'column',
      content: () => html`
        ${densities.map(
          (density) => html`
            <m3e-segmented-button
              required
              density=${density}
              style="align-self: start"
              aria-label=${`Sort by, density ${density}`}
            >
              <m3e-segment value="name" selected>Name</m3e-segment>
              <m3e-segment value="date">Date</m3e-segment>
              <m3e-segment value="size">Size</m3e-segment>
            </m3e-segmented-button>
          `,
        )}
      `,
    },
    {
      title: 'Disabled',
      content: () => html`
        <m3e-segmented-button selection="multiple" aria-label="Meals">
          <m3e-segment value="brunch" selected>Brunch</m3e-segment>
          <m3e-segment value="lunch" selected disabled>Lunch</m3e-segment>
          <m3e-segment value="dinner" disabled>Dinner</m3e-segment>
        </m3e-segmented-button>
      `,
    },
    {
      title: 'Full width',
      content: () => html`
        <m3e-segmented-button required style="inline-size: 100%" aria-label="Units">
          <m3e-segment value="metric" selected>Metric</m3e-segment>
          <m3e-segment value="imperial">Imperial</m3e-segment>
        </m3e-segmented-button>
      `,
    },
  ],
});
