import { html, nothing } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/fab';
import 'lit-m3e/icon';
import 'lit-m3e/navigation-rail';
import type { M3eNavigationRail } from 'lit-m3e/navigation-rail';
import { page } from '../page.js';

const mail = [
  ['inbox', 'Inbox', 12],
  ['send', 'Outbox', undefined],
  ['favorite', 'Favourites', ''],
  ['delete', 'Bin', undefined],
] as const;

const items = (badges = false) =>
  mail.map(
    ([icon, label, badge]) => html`
      <m3e-navigation-item value=${icon} badge=${badges ? (badge ?? nothing) : nothing}>
        <m3e-icon slot="icon">${icon}</m3e-icon>
        ${label}
      </m3e-navigation-item>
    `,
  );

const compose = html` <m3e-fab slot="fab"><m3e-icon slot="icon">edit</m3e-icon>Compose</m3e-fab> `;

const labels = html`
  <m3e-navigation-section label="Labels">
    <m3e-navigation-item value="family">
      <m3e-icon slot="icon">label</m3e-icon>Family
    </m3e-navigation-item>
    <m3e-navigation-item value="travel">
      <m3e-icon slot="icon">label</m3e-icon>Travel plans
    </m3e-navigation-item>
  </m3e-navigation-section>
`;

const messages = html`
  <div class="content" style="flex: 1; min-inline-size: 0; padding: 24px; overflow: hidden">
    ${['Dinner on Friday?', 'Your parcel is on its way', 'Minutes of the meeting', 'Photos'].map(
      (subject) => html`
        <div
          style="padding: 16px; margin-block-end: 8px; border-radius: 12px; background: var(--md-sys-color-surface-container-low)"
        >
          ${subject}
        </div>
      `,
    )}
  </div>
`;

const open = (event: Event) => {
  const rail = (event.target as Element).closest('.stage')!.querySelector('m3e-navigation-rail');
  (rail as M3eNavigationRail).show();
};

export default page({
  title: 'Navigation rail',
  tags: ['m3e-navigation-rail', 'm3e-navigation-item', 'm3e-navigation-section'],
  group: 'Navigation',
  summary:
    'Navigation rails let people switch between main destinations in windows from medium width on.',
  spec: 'https://m3.material.io/components/navigation-rail/overview',
  demos: [
    {
      title: 'Expand and collapse',
      text: 'The menu button opens the rail. The page makes room, and secondary destinations appear.',
      content: () => html`
        <div class="stage" style="display: flex; inline-size: 720px; block-size: 600px">
          <m3e-navigation-rail menu value="inbox" aria-label="Main">
            ${compose}${items(true)}${labels}
          </m3e-navigation-rail>
          ${messages}
        </div>
      `,
    },
    {
      title: 'Expanded',
      content: () => html`
        <div class="stage" style="display: flex; inline-size: 720px; block-size: 600px">
          <m3e-navigation-rail menu open value="inbox" aria-label="Main">
            ${compose}${items(true)}${labels}
          </m3e-navigation-rail>
          ${messages}
        </div>
      `,
    },
    {
      title: 'Modal',
      text: 'Opens over the page, for windows without room to spare.',
      content: () => html`
        <div class="stage" style="display: flex; inline-size: 600px; block-size: 600px">
          <m3e-navigation-rail menu variant="modal" value="inbox" aria-label="Main">
            ${compose}${items(true)}${labels}
          </m3e-navigation-rail>
          ${messages}
        </div>
      `,
    },
    {
      title: 'Hidden when collapsed',
      text: 'Nothing stays on the page but a menu button of your own.',
      content: () => html`
        <div class="stage" style="display: flex; block-size: 400px">
          <m3e-navigation-rail menu hide-collapsed variant="modal" value="inbox" aria-label="Main">
            ${compose}${items(true)}${labels}
          </m3e-navigation-rail>
          <div style="padding: 24px">
            <m3e-button @click=${open}>Open navigation</m3e-button>
          </div>
        </div>
      `,
    },
    {
      title: 'Alignment and density',
      text: 'Items in the centre are easier to reach on a tablet. The narrow rail is 80px wide.',
      content: () => html`
        ${[
          html`<m3e-navigation-rail value="inbox" aria-label="Main"
            >${items()}</m3e-navigation-rail
          >`,
          html`<m3e-navigation-rail menu align="center" filled value="inbox" aria-label="Main">
            ${items()}
          </m3e-navigation-rail>`,
          html`<m3e-navigation-rail menu narrow divider value="inbox" aria-label="Main">
            ${items()}
          </m3e-navigation-rail>`,
          html`<m3e-navigation-rail menu narrow labels="hidden" value="inbox" aria-label="Main">
            ${items(true)}
          </m3e-navigation-rail>`,
          html`<m3e-navigation-rail menu elevated value="inbox" aria-label="Main">
            ${items()}
          </m3e-navigation-rail>`,
        ].map(
          (rail) => html`
            <div class="stage" style="inline-size: 140px; block-size: 640px">${rail}</div>
          `,
        )}
      `,
    },
    {
      title: 'Full width indicator',
      text: 'For products that come from a navigation drawer.',
      content: () => html`
        <div class="stage" style="display: flex; inline-size: 480px; block-size: 400px">
          <m3e-navigation-rail open full-width value="send" aria-label="Main">
            ${items(true)}
          </m3e-navigation-rail>
        </div>
      `,
    },
  ],
});
