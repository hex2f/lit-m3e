import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/divider';
import 'lit-m3e/icon';
import 'lit-m3e/navigation-drawer';
import type { M3eNavigationDrawer } from 'lit-m3e/navigation-drawer';
import { page } from '../page.js';

const content = html`
  <m3e-navigation-section label="Mail">
    <m3e-navigation-item value="inbox" badge="24">
      <m3e-icon slot="icon">inbox</m3e-icon>Inbox
    </m3e-navigation-item>
    <m3e-navigation-item value="outbox">
      <m3e-icon slot="icon">send</m3e-icon>Outbox
    </m3e-navigation-item>
    <m3e-navigation-item value="favourites" badge="100+">
      <m3e-icon slot="icon">favorite</m3e-icon>Favourites
    </m3e-navigation-item>
    <m3e-navigation-item value="bin">
      <m3e-icon slot="icon">delete</m3e-icon>Bin
    </m3e-navigation-item>
  </m3e-navigation-section>
  <m3e-divider></m3e-divider>
  <m3e-navigation-section label="Labels">
    <m3e-navigation-item value="family">
      <m3e-icon slot="icon">label</m3e-icon>Family
    </m3e-navigation-item>
    <m3e-navigation-item value="insurance" badge="2">
      <m3e-icon slot="icon">label</m3e-icon>Insurance and other paperwork
    </m3e-navigation-item>
  </m3e-navigation-section>
`;

const drawerNear = (event: Event) =>
  (event.target as Element)
    .closest('.stage')!
    .querySelector<M3eNavigationDrawer>('m3e-navigation-drawer')!;

export default page({
  title: 'Navigation drawer',
  tags: ['m3e-navigation-drawer', 'm3e-navigation-item', 'm3e-navigation-section'],
  group: 'Navigation',
  summary:
    'Navigation drawers list the destinations of an app on a sheet. The open navigation rail has replaced them: prefer that for new work.',
  spec: 'https://m3.material.io/components/navigation-drawer/overview',
  demos: [
    {
      title: 'Standard',
      text: 'A part of the page. Leave it open, or let a menu button open and close it.',
      content: () => html`
        <div class="stage" style="display: flex; inline-size: 720px">
          <m3e-navigation-drawer open value="inbox" aria-label="Main"
            >${content}</m3e-navigation-drawer
          >
          <div style="flex: 1; padding: 24px">
            <m3e-button
              variant="tonal"
              @click=${(event: Event) => {
                const drawer = drawerNear(event);
                drawer.open = !drawer.open;
              }}
            >
              Menu
            </m3e-button>
          </div>
        </div>
      `,
    },
    {
      title: 'Modal',
      text: 'Over the page, with a scrim. It closes when a destination is chosen.',
      content: () => html`
        <div class="stage" style="block-size: 120px">
          <m3e-navigation-drawer variant="modal" value="inbox" aria-label="Main">
            ${content}
          </m3e-navigation-drawer>
          <div style="padding: 24px">
            <m3e-button variant="tonal" @click=${(event: Event) => drawerNear(event).show()}>
              Menu
            </m3e-button>
          </div>
        </div>
      `,
    },
    {
      title: 'Without icons',
      text: 'Give icons to all destinations or to none.',
      content: () => html`
        <div class="stage" style="inline-size: 360px; block-size: 200px">
          <m3e-navigation-drawer open value="overview" aria-label="Documentation">
            <m3e-navigation-item value="overview">Overview</m3e-navigation-item>
            <m3e-navigation-item value="specs">Specs</m3e-navigation-item>
            <m3e-navigation-item value="guidelines" badge="New">Guidelines</m3e-navigation-item>
          </m3e-navigation-drawer>
        </div>
      `,
    },
  ],
});
