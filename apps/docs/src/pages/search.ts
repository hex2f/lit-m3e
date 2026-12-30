import { html, LitElement } from 'lit';
import { state } from 'lit/decorators.js';
import 'lit-m3e/avatar';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/list';
import 'lit-m3e/search-bar';
import 'lit-m3e/search-view';
import type { M3eSearchBar } from 'lit-m3e/search-bar';
import { portrait } from '../art.js';
import { page } from '../page.js';

const menu = html`<m3e-icon-button slot="leading" variant="standard" aria-label="Menu">
  <m3e-icon>menu</m3e-icon>
</m3e-icon-button>`;
const voice = html`<m3e-icon-button slot="trailing" variant="standard" aria-label="Voice search">
  <m3e-icon>mic</m3e-icon>
</m3e-icon-button>`;
const account = html`<m3e-icon-button slot="avatar" variant="standard" aria-label="Your account">
  <img src=${portrait(3)} alt="" style="border-radius: 50%" />
</m3e-icon-button>`;

const people = [
  ['Ada Nilsson', 'Volunteer at the shelter'],
  ['Ali Connors', 'Brunch this weekend?'],
  ['Dagmar Lind', 'We have to watch these before the summer is over'],
  ['Jonas Ek', 'Train tickets'],
  ['Mira Holm', 'Recipe for the soup'],
  ['Renée Dubois', 'Book club, chapter four'],
  ['So Duri', 'Our cabin for the weekend'],
  ['Ziad Aouad', 'New arrivals'],
] as const;

/** Results that follow the text in the bar. */
class DemoPeople extends LitElement {
  @state() private text = '';

  protected override render() {
    const text = this.text.trim().toLowerCase();
    const found = people.filter((row) => row.join(' ').toLowerCase().includes(text));
    return html`<m3e-search-view>
      <m3e-search-bar
        slot="bar"
        label="Search people and messages"
        @input=${(event: Event) => (this.text = (event.currentTarget as M3eSearchBar).value)}
      >
        <m3e-icon slot="leading">search</m3e-icon>
      </m3e-search-bar>
      ${
        found.length
          ? html`<m3e-list aria-label="People">
              ${found.map(
                ([name, message], i) =>
                  html`<m3e-list-item interactive value=${name} supporting-text=${message}>
                    <m3e-avatar slot="leading" src=${portrait(i)} name=${name}></m3e-avatar>
                    ${name}
                  </m3e-list-item>`,
              )}
            </m3e-list>`
          : html`<p style="margin: 24px; text-align: center">No one found for “${this.text}”</p>`
      }
    </m3e-search-view>`;
  }
}
if (!customElements.get('demo-people')) customElements.define('demo-people', DemoPeople);

const recent = (words: string[]) => html`
  <m3e-list aria-label="Recent searches">
    ${words.map(
      (word) =>
        html`<m3e-list-item interactive value=${word}>
          <m3e-icon slot="leading">schedule</m3e-icon>
          ${word}
        </m3e-list-item>`,
    )}
  </m3e-list>
`;

export default page({
  title: 'Search',
  tags: ['m3e-search-bar', 'm3e-search-view'],
  group: 'Navigation',
  summary:
    'A search bar lets people find what they look for with words. It grows into a view with suggestions and results.',
  spec: 'https://m3.material.io/components/search/overview',
  demos: [
    {
      title: 'Search with suggestions',
      text: 'The bar opens on a click, when people type, and with the down arrow. In windows below 600px the view covers the screen, in wider ones it is docked to the bar.',
      content: () => html`
        <m3e-search-view style="flex: 1">
          <m3e-search-bar slot="bar" label="Search your messages">
            <m3e-icon slot="leading">search</m3e-icon>
            ${voice}
          </m3e-search-bar>
          ${recent(['Cabin', 'Peanut', 'Train tickets', 'Book club', 'Soup'])}
        </m3e-search-view>
      `,
    },
    {
      title: 'Results while people type',
      text: 'Listen to the input event of the bar, and change the list.',
      content: () => html`<demo-people style="flex: 1; min-width: 0"></demo-people>`,
    },
    {
      title: 'Full screen',
      text: 'In any window, for a page that is all about searching.',
      content: () => html`
        <m3e-search-view layout="full-screen" style="flex: 1">
          <m3e-search-bar slot="bar" label="Search your messages"
            >${menu} ${voice} ${account}</m3e-search-bar
          >
          ${recent(['Cabin', 'Peanut', 'Train tickets', 'Book club', 'Soup'])}
        </m3e-search-view>
      `,
    },
    {
      title: 'Divided',
      text: 'The older style: one container, with a line between the field and the results.',
      content: () => html`
        <m3e-search-view variant="divided" style="flex: 1">
          <m3e-search-bar slot="bar" label="Search your messages">
            <m3e-icon slot="leading">search</m3e-icon>
            ${voice}
          </m3e-search-bar>
          ${recent(['Cabin', 'Peanut', 'Train tickets', 'Book club', 'Soup'])}
        </m3e-search-view>
      `,
    },
    {
      title: 'Divided, full screen',
      content: () => html`
        <m3e-search-view variant="divided" layout="full-screen" style="flex: 1">
          <m3e-search-bar slot="bar" label="Search your messages">
            <m3e-icon slot="leading">search</m3e-icon>
            ${voice}
          </m3e-search-bar>
          ${recent(['Cabin', 'Peanut', 'Train tickets', 'Book club', 'Soup'])}
        </m3e-search-view>
      `,
    },
    {
      title: 'Icons, buttons and an account',
      text: 'On its own, the bar is a search field for a form. Enter submits it.',
      layout: 'column',
      content: () => html`
        <m3e-search-bar label="Search the web">
          <m3e-icon slot="leading">search</m3e-icon>
        </m3e-search-bar>
        <m3e-search-bar label="Search your photos">${menu} ${voice}</m3e-search-bar>
        <m3e-search-bar label="Search your photos">${menu} ${voice} ${account}</m3e-search-bar>
        <m3e-search-bar label="Search places" value="Harbour">
          <m3e-icon slot="leading">search</m3e-icon>
          ${voice}
        </m3e-search-bar>
        <m3e-search-bar label="No icons"></m3e-search-bar>
        <m3e-search-bar label="Not while offline" disabled>
          <m3e-icon slot="leading">search</m3e-icon>
        </m3e-search-bar>
      `,
    },
    {
      title: 'Centred hint',
      text: 'It moves to the start when people search.',
      content: () => html`
        <m3e-search-view style="flex: 1">
          <m3e-search-bar slot="bar" align="center" label="Search your photos">
            ${menu} ${account}
          </m3e-search-bar>
          ${recent(['Lake', 'Sunset', 'Harbour'])}
        </m3e-search-view>
      `,
    },
  ],
});
