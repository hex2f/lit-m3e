import { html } from 'lit';
import 'lit-m3e/badge';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { page } from '../page.js';

const count = (event: Event, change: (value: number) => number) => {
  const row = (event.currentTarget as HTMLElement).closest('.demo')!;
  for (const badge of row.querySelectorAll('m3e-badge')) {
    badge.value = change(Number(badge.value));
  }
};

const toggle = (event: Event) => {
  const row = (event.currentTarget as HTMLElement).closest('.demo')!;
  for (const badge of row.querySelectorAll('m3e-badge')) badge.invisible = !badge.invisible;
};

export default page({
  title: 'Badge',
  tags: ['m3e-badge'],
  group: 'Communication',
  summary:
    'A badge on an icon says that something is new, or how many. It mostly lives in a navigation bar, a rail, an app bar or tabs.',
  spec: 'https://m3.material.io/components/badges/overview',
  demos: [
    {
      title: 'Small and large',
      text: 'A dot says that there is something new. A label holds up to four characters.',
      content: () => html`
        <div class="row" style="gap:32px">
          <m3e-badge><m3e-icon>notifications</m3e-icon></m3e-badge>
          <m3e-badge value="1"><m3e-icon>mail</m3e-icon></m3e-badge>
          <m3e-badge value="32"><m3e-icon>chat</m3e-icon></m3e-badge>
          <m3e-badge value="1204"><m3e-icon>favorite</m3e-icon></m3e-badge>
          <m3e-badge value="New"><m3e-icon>explore</m3e-icon></m3e-badge>
        </div>
      `,
    },
    {
      title: 'Largest count',
      text: 'Larger counts are cut with a plus.',
      content: () => html`
        <m3e-badge value="9" max="9"><m3e-icon>mail</m3e-icon></m3e-badge>
        <m3e-badge value="10" max="9"><m3e-icon>mail</m3e-icon></m3e-badge>
        <m3e-badge value="100" max="99"><m3e-icon>mail</m3e-icon></m3e-badge>
      `,
    },
    {
      title: 'On an icon button',
      text: 'The badge goes around the icon in the button. Screen readers say it after the name of the button.',
      content: () => html`
        <m3e-icon-button variant="standard" aria-label="Notifications">
          <m3e-badge><m3e-icon>notifications</m3e-icon></m3e-badge>
        </m3e-icon-button>
        <m3e-icon-button variant="standard" aria-label="Inbox">
          <m3e-badge value="3" label="3 unread messages"><m3e-icon>inbox</m3e-icon></m3e-badge>
        </m3e-icon-button>
        <m3e-icon-button variant="tonal" aria-label="Chat">
          <m3e-badge value="1204" label="1204 unread messages">
            <m3e-icon>chat</m3e-icon>
          </m3e-badge>
        </m3e-icon-button>
      `,
    },
    {
      title: 'On its own',
      text: 'Where a label follows the icon, the badge goes to the end.',
      content: () => html`
        <span style="display:inline-flex;align-items:center;gap:4px">
          Favorites <m3e-badge value="84" label="84 new"></m3e-badge>
        </span>
      `,
    },
    {
      title: 'Changing the value',
      text: 'The label rolls up or down and the container follows. Hide the badge once the destination has been opened.',
      content: () => html`
        <m3e-badge value="8"><m3e-icon>mail</m3e-icon></m3e-badge>
        <m3e-button variant="tonal" @click=${(e: Event) => count(e, (n) => n + 1)}>
          One more
        </m3e-button>
        <m3e-button variant="tonal" @click=${(e: Event) => count(e, (n) => Math.max(0, n - 1))}>
          One less
        </m3e-button>
        <m3e-button variant="tonal" @click=${(e: Event) => count(e, (n) => n * 10)}>
          Ten times
        </m3e-button>
        <m3e-button variant="outlined" @click=${toggle}>Hide or show</m3e-button>
      `,
    },
  ],
});
