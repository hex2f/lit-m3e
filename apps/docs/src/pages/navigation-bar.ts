import { html, nothing } from 'lit';
import 'lit-m3e/icon';
import 'lit-m3e/navigation-bar';
import { page } from '../page.js';

const destinations = [
  ['home', 'Home'],
  ['explore', 'Explore'],
  ['subscriptions', 'Subscriptions'],
  ['video_library', 'Library'],
] as const;

const items = (count: number, badges: Record<string, string | number> = {}) =>
  destinations.slice(0, count).map(
    ([icon, label]) => html`
      <m3e-navigation-item value=${icon} badge=${badges[icon] ?? nothing}>
        <m3e-icon slot="icon">${icon}</m3e-icon>
        ${label}
      </m3e-navigation-item>
    `,
  );

const lines = (count: number) =>
  Array.from({ length: count }, (_, i) => html`<p>Episode ${i + 1}: notes from the field</p>`);

export default page({
  title: 'Navigation bar',
  tags: ['m3e-navigation-bar', 'm3e-navigation-item'],
  group: 'Navigation',
  summary:
    'Navigation bars let people switch between the main destinations of an app on phones and small tablets.',
  spec: 'https://m3.material.io/components/navigation-bar/overview',
  demos: [
    {
      title: 'Three to five destinations',
      text: 'In a narrow window the labels are below the icons.',
      layout: 'column',
      content: () => html`
        <m3e-navigation-bar value="mail" aria-label="Main" style="inline-size: 412px">
          <m3e-navigation-item value="mail">
            <m3e-icon slot="icon">mail</m3e-icon>Mail
          </m3e-navigation-item>
          <m3e-navigation-item value="chat">
            <m3e-icon slot="icon">chat_bubble</m3e-icon>Chat
          </m3e-navigation-item>
          <m3e-navigation-item value="spaces">
            <m3e-icon slot="icon">group</m3e-icon>Spaces
          </m3e-navigation-item>
          <m3e-navigation-item value="meet">
            <m3e-icon slot="icon">videocam</m3e-icon>Meet
          </m3e-navigation-item>
        </m3e-navigation-bar>
      `,
    },
    {
      title: 'Wide',
      text: 'From 600px on the labels are beside the icons. The items keep their width, and the rest of the space goes to both ends.',
      layout: 'column',
      content: () => html`
        <m3e-navigation-bar value="home" aria-label="Main">${items(3)}</m3e-navigation-bar>
        <m3e-navigation-bar value="explore" aria-label="Main">${items(4)}</m3e-navigation-bar>
      `,
    },
    {
      title: 'Badges',
      text: 'A dot says that something is new, a large badge how many.',
      layout: 'column',
      content: () => html`
        <m3e-navigation-bar value="home" aria-label="Main" style="inline-size: 412px">
          <m3e-navigation-item value="home">
            <m3e-icon slot="icon">home</m3e-icon>Home
          </m3e-navigation-item>
          <m3e-navigation-item value="mail" badge="3" badge-label="3 unread messages">
            <m3e-icon slot="icon">mail</m3e-icon>Mail
          </m3e-navigation-item>
          <m3e-navigation-item value="chat" badge="999+">
            <m3e-icon slot="icon">chat_bubble</m3e-icon>Chat
          </m3e-navigation-item>
          <m3e-navigation-item value="settings" badge="">
            <m3e-icon slot="icon">settings</m3e-icon>Settings
          </m3e-navigation-item>
        </m3e-navigation-bar>
        <m3e-navigation-bar value="explore" aria-label="Main">
          ${items(4, { home: '', subscriptions: 12, video_library: '999+' })}
        </m3e-navigation-bar>
      `,
    },
    {
      title: 'Links',
      text: 'With href an item is a real link: it can be opened in a new tab, and routers pick it up.',
      layout: 'column',
      content: () => html`
        <m3e-navigation-bar value="#files" aria-label="Main" style="inline-size: 412px">
          <m3e-navigation-item href="#recent">
            <m3e-icon slot="icon">schedule</m3e-icon>Recent
          </m3e-navigation-item>
          <m3e-navigation-item href="#files">
            <m3e-icon slot="icon">folder</m3e-icon>Files
          </m3e-navigation-item>
          <m3e-navigation-item href="#shared">
            <m3e-icon slot="icon">group</m3e-icon>Shared
          </m3e-navigation-item>
        </m3e-navigation-bar>
      `,
    },
    {
      title: 'Hide on scroll',
      text: 'Scrolling down gives the content the whole screen. Scrolling up brings the bar back.',
      content: () => html`
        <div class="stage" style="block-size: 480px; display: grid">
          <div style="overflow: auto; display: flex; flex-direction: column" tabindex="0">
            <div style="padding: 16px; flex: 1">${lines(30)}</div>
            <m3e-navigation-bar value="home" scroll-behavior="hide" aria-label="Main">
              ${items(3)}
            </m3e-navigation-bar>
          </div>
        </div>
      `,
    },
    {
      title: 'Baseline',
      text: 'The taller bar from before the expressive update. No longer recommended.',
      layout: 'column',
      content: () => html`
        <m3e-navigation-bar
          variant="baseline"
          value="explore"
          aria-label="Main"
          style="inline-size: 412px"
        >
          ${items(4, { home: '', video_library: 5 })}
        </m3e-navigation-bar>
      `,
    },
  ],
});
