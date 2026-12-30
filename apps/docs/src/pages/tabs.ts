import { html, nothing } from 'lit';
import 'lit-m3e/icon';
import 'lit-m3e/tabs';
import { landscape } from '../art.js';
import { page } from '../page.js';

const media = [
  ['videocam', 'Video'],
  ['image', 'Photos'],
  ['music_note', 'Audio'],
] as const;

const labels = (count = 3) =>
  media.slice(0, count).map(([, label]) => html`<m3e-tab>${label}</m3e-tab>`);

const both = () =>
  media.map(
    ([icon, label]) => html`<m3e-tab><m3e-icon slot="icon">${icon}</m3e-icon>${label}</m3e-tab>`,
  );

const icons = () =>
  media.map(
    ([icon, label]) =>
      html`<m3e-tab aria-label=${label}><m3e-icon slot="icon">${icon}</m3e-icon></m3e-tab>`,
  );

const fungi = [
  'Boletus',
  'Laetiporus',
  'Porcelain',
  'Shiitake',
  'Tremella',
  'Turkey tail',
  'Oyster',
  'Chanterelle',
];

const pictures = (from: number, count: number, titles: string[]) => html`
  <div
    style="display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; padding: 16px"
  >
    ${Array.from(
      { length: count },
      (_, i) => html`
        <figure style="margin: 0">
          <img
            src=${landscape(from + i)}
            alt=""
            draggable="false"
            style="display: block; inline-size: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 12px"
          />
          <figcaption style="padding: 6px 4px; font: var(--md-sys-typescale-body-small)">
            ${titles[i % titles.length]}
          </figcaption>
        </figure>
      `,
    )}
  </div>
`;

export default page({
  title: 'Tabs',
  tags: ['m3e-tabs', 'm3e-tab', 'm3e-tab-panels'],
  group: 'Navigation',
  summary: 'Tabs organise content into groups of the same rank and let people switch between them.',
  spec: 'https://m3.material.io/components/tabs/overview',
  demos: [
    {
      title: 'With panels',
      text: 'The content slides in the same direction as the indicator. On a touch screen it also follows the finger.',
      layout: 'column',
      content: () => html`
        <div class="stage" style="inline-size: 412px; block-size: 480px">
          <m3e-tabs aria-label="Music">
            <m3e-tab panel="ambient">Ambient</m3e-tab>
            <m3e-tab panel="soundscapes">Soundscapes</m3e-tab>
            <m3e-tab panel="white-noise">White noise</m3e-tab>
          </m3e-tabs>
          <m3e-tab-panels swipe>
            <div id="ambient">
              ${pictures(0, 6, ['Floral explosion', 'Astral meadow', 'Traveler'])}
            </div>
            <div id="soundscapes">
              ${pictures(6, 3, ['Harbour at dawn', 'Night train', 'Pine forest'])}
            </div>
            <div id="white-noise">
              ${pictures(9, 6, ['Desk fan', 'Steady rain', 'Distant sea'])}
            </div>
          </m3e-tab-panels>
        </div>
      `,
    },
    {
      title: 'Primary',
      text: 'For the main groups of content, at the top of the page. With a label, with an icon above it, or with an icon only.',
      layout: 'column',
      content: () => html`
        <m3e-tabs aria-label="Media">${labels()}</m3e-tabs>
        <m3e-tabs aria-label="Media">${both()}</m3e-tabs>
        <m3e-tabs aria-label="Media">${icons()}</m3e-tabs>
        <m3e-tabs aria-label="Media" inline-icon>${both()}</m3e-tabs>
      `,
    },
    {
      title: 'Secondary',
      text: 'For a second level inside of the content. The indicator is as wide as the tab.',
      layout: 'column',
      content: () => html`
        <m3e-tabs variant="secondary" aria-label="Media">${labels()}</m3e-tabs>
        <m3e-tabs variant="secondary" aria-label="Media">${both()}</m3e-tabs>
      `,
    },
    {
      title: 'Scrollable',
      text: 'For many tabs, or for long labels. The first one is not at the edge, so that it is clear that there is more.',
      layout: 'column',
      content: () => html`
        <m3e-tabs scrollable aria-label="Fungi" style="inline-size: 412px">
          ${fungi.map((name) => html`<m3e-tab>${name}</m3e-tab>`)}
        </m3e-tabs>
        <m3e-tabs scrollable variant="secondary" aria-label="Fungi" style="inline-size: 412px">
          ${fungi.map((name) => html`<m3e-tab>${name}</m3e-tab>`)}
        </m3e-tabs>
      `,
    },
    {
      title: 'Badges',
      text: 'On the icon if it is above the label, else after the label.',
      layout: 'column',
      content: () => html`
        <m3e-tabs aria-label="Travel" style="inline-size: 412px">
          ${[
            ['travel', 'Flights', '3'],
            ['luggage', 'Trips', undefined],
            ['explore', 'Explore', ''],
            ['shopping_cart', 'Buy', undefined],
          ].map(
            ([icon, label, badge]) => html`
              <m3e-tab badge=${badge ?? nothing}>
                <m3e-icon slot="icon">${icon}</m3e-icon>${label}
              </m3e-tab>
            `,
          )}
        </m3e-tabs>
        <m3e-tabs aria-label="Travel" style="inline-size: 412px">
          <m3e-tab badge="3" badge-label="3 new flights">Flights</m3e-tab>
          <m3e-tab>Trips</m3e-tab>
          <m3e-tab badge="">Explore</m3e-tab>
          <m3e-tab>Buy</m3e-tab>
        </m3e-tabs>
        <m3e-tabs variant="secondary" aria-label="Hotel" style="inline-size: 412px">
          <m3e-tab badge="999+"> <m3e-icon slot="icon">overview</m3e-icon>Overview </m3e-tab>
          <m3e-tab><m3e-icon slot="icon">list_alt</m3e-icon>Specifications</m3e-tab>
        </m3e-tabs>
      `,
    },
    {
      title: 'Alignment',
      text: 'In a wide window fixed tabs can also stay together. Each is then as wide as the widest.',
      layout: 'column',
      content: () => html`
        <m3e-tabs align="center" aria-label="Music">
          <m3e-tab>Ambient</m3e-tab>
          <m3e-tab>Soundscapes</m3e-tab>
          <m3e-tab>White noise</m3e-tab>
        </m3e-tabs>
        <m3e-tabs align="start" aria-label="Music">
          <m3e-tab>Ambient</m3e-tab>
          <m3e-tab>Soundscapes</m3e-tab>
          <m3e-tab>White noise</m3e-tab>
        </m3e-tabs>
      `,
    },
    {
      title: 'Two levels',
      text: 'Secondary tabs are always below primary ones. Arrow keys activate the tab at once here.',
      layout: 'column',
      content: () => html`
        <div class="stage" style="inline-size: 412px; block-size: auto">
          <m3e-tabs aria-label="Trip" activation="automatic">
            <m3e-tab panel="stay"><m3e-icon slot="icon">hotel</m3e-icon>Stay</m3e-tab>
            <m3e-tab panel="eat"><m3e-icon slot="icon">restaurant</m3e-icon>Eat</m3e-tab>
          </m3e-tabs>
          <m3e-tab-panels>
            <div id="stay">
              <m3e-tabs variant="secondary" aria-label="Stay" activation="automatic">
                <m3e-tab panel="stay-overview">Overview</m3e-tab>
                <m3e-tab panel="stay-reviews" badge="12">Reviews</m3e-tab>
              </m3e-tabs>
              <m3e-tab-panels>
                <div id="stay-overview" style="padding: 16px">
                  Nine rooms above the old harbour, with breakfast on the roof until eleven.
                </div>
                <div id="stay-reviews" style="padding: 16px">
                  “The quietest street in town, and the best coffee.” Guests rate it 4.7 out of 5.
                  Many of them write about the view from the roof, and that the tram stops at the
                  door.
                </div>
              </m3e-tab-panels>
            </div>
            <div id="eat" style="padding: 16px">
              Three places within five minutes on foot. All of them are open on Mondays.
            </div>
          </m3e-tab-panels>
        </div>
      `,
    },
    {
      title: 'Disabled',
      layout: 'column',
      content: () => html`
        <m3e-tabs aria-label="Order" style="inline-size: 412px">
          <m3e-tab>Details</m3e-tab>
          <m3e-tab>Shipping</m3e-tab>
          <m3e-tab disabled>Returns</m3e-tab>
        </m3e-tabs>
      `,
    },
  ],
});
