import { html } from 'lit';
import 'lit-m3e/app-bar';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/list';
import 'lit-m3e/search-bar';
import 'lit-m3e/search-view';
import { page } from '../page.js';

const mails = [
  ['Dagmar', 'Movie marathon', 'We have to watch these before the summer is over.'],
  ['Ali Connors', 'Brunch this weekend?', 'I will be in your neighbourhood on Saturday morning.'],
  ['So Duri', 'Our cabin for the weekend', 'I have got pictures and more info on our cabin.'],
  ['Renée', 'Book club', 'Chapter four is the best one so far. No spoilers, I promise.'],
  ['Ziad Aouad', 'Volunteering at the shelter', 'They are looking for help with the new arrivals.'],
  ['Peanut', 'Walk at five', 'The usual place by the lake. Bring the red ball.'],
  ['Jonas', 'Train tickets', 'The early one is cheaper, but it leaves at half past six.'],
  ['Mira', 'Recipe for the soup', 'Two onions, a bit of ginger, and a lot of patience.'],
  ['Lin', 'Concert on Friday', 'There are three tickets left. Shall I take them?'],
  ['Emma', 'Plants', 'Please water the big one twice a week while I am away.'],
];

const inbox = html`
  <div style="padding: 8px 16px">
    ${mails.map(
      ([from, subject, text]) => html`
        <p style="margin: 0; padding: 12px 0">
          <b style="font-weight: 500">${from}</b><br />
          ${subject}<br />
          <span style="color: var(--md-sys-color-on-surface-variant)">${text}</span>
        </p>
      `,
    )}
  </div>
`;

const colours = ['#7d9b76', '#d9a566', '#6f8fb3', '#b3766f', '#8d7bb0', '#5f9a96'];
const photos = html`
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 0 12px 12px">
    ${Array.from(
      { length: 12 },
      (_, i) =>
        html`<div
          style="block-size: ${i % 3 ? 140 : 200}px; border-radius: 16px; background: ${
            colours[i % 6]
          }"
        ></div>`,
    )}
  </div>
`;

const avatar = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#f2b8a0"/><circle cx="16" cy="12" r="6" fill="#5b3a29"/><path d="M4 32a12 12 0 0 1 24 0" fill="#3f6b8a"/></svg>',
)}`;

const logo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 32"><circle cx="16" cy="16" r="14" fill="#6750a4"/><path d="M16 6v20M6 16h20" stroke="#fff" stroke-width="4"/><rect x="40" y="10" width="76" height="12" rx="6" fill="#6750a4"/></svg>',
)}`;

const back = html`<m3e-icon-button slot="leading" variant="standard" aria-label="Back">
  <m3e-icon mirror>arrow_back</m3e-icon>
</m3e-icon-button>`;
const menu = html`<m3e-icon-button slot="leading" variant="standard" aria-label="Menu">
  <m3e-icon>menu</m3e-icon>
</m3e-icon-button>`;
const find = html`<m3e-icon-button slot="trailing" variant="standard" aria-label="Search">
  <m3e-icon>search</m3e-icon>
</m3e-icon-button>`;
const like = html`<m3e-icon-button slot="trailing" variant="standard" toggle aria-label="Favourite">
  <m3e-icon>favorite</m3e-icon>
</m3e-icon-button>`;

const account = html`<m3e-icon-button slot="avatar" variant="standard" aria-label="Your account">
  <img src=${avatar} alt="" style="border-radius: 50%" />
</m3e-icon-button>`;
const recent = html`<m3e-list aria-label="Recent searches">
  ${['Cabin', 'Peanut', 'Train tickets'].map(
    (word) =>
      html`<m3e-list-item interactive value=${word}>
        <m3e-icon slot="leading">schedule</m3e-icon>
        ${word}
      </m3e-list-item>`,
  )}
</m3e-list>`;

export default page({
  title: 'App bar',
  tags: ['m3e-app-bar'],
  group: 'Navigation',
  summary:
    'App bars sit at the top of a page. They name it, and hold the way back and one or two actions for the whole page.',
  spec: 'https://m3.material.io/components/app-bars/overview',
  demos: [
    {
      title: 'Sizes',
      layout: 'column',
      content: () => html`
        <m3e-app-bar headline="Inbox">${menu} ${find}</m3e-app-bar>
        <m3e-app-bar size="medium" headline="Recap from June">${back} ${find} ${like}</m3e-app-bar>
        <m3e-app-bar size="large" headline="Photos">${back} ${find}</m3e-app-bar>
      `,
    },
    {
      title: 'With a subtitle',
      layout: 'column',
      content: () => html`
        <m3e-app-bar headline="Trip to Västervik" subtitle="12 to 19 June">
          ${back} ${find}
        </m3e-app-bar>
        <m3e-app-bar size="medium" headline="Trip to Västervik" subtitle="12 to 19 June">
          ${back} ${find}
        </m3e-app-bar>
        <m3e-app-bar size="large" headline="Trip to Västervik" subtitle="12 to 19 June">
          ${back} ${find}
        </m3e-app-bar>
      `,
    },
    {
      title: 'Centred',
      text: 'The text is centred in the bar, however many icons there are on each side.',
      layout: 'column',
      content: () => html`
        <m3e-app-bar align="center" headline="Inbox">
          ${menu}
          <m3e-icon-button slot="avatar" variant="standard" aria-label="Account of Dagmar">
            <img src=${avatar} alt="" style="border-radius: 50%" />
          </m3e-icon-button>
        </m3e-app-bar>
        <m3e-app-bar align="center" headline="Trip to Västervik" subtitle="12 to 19 June">
          ${back} ${find} ${like}
        </m3e-app-bar>
        <m3e-app-bar size="medium" align="center" headline="Recap from June" subtitle="48 photos">
          ${back} ${find} ${like}
        </m3e-app-bar>
        <m3e-app-bar size="large" align="center" headline="Photos">${back} ${find}</m3e-app-bar>
      `,
    },
    {
      title: 'One emphasised action, and a logo',
      text: 'A filled or tonal button stands out only if it is alone.',
      layout: 'column',
      content: () => html`
        <m3e-app-bar headline="New message">
          ${back}
          <m3e-icon-button slot="trailing" aria-label="Send"
            ><m3e-icon>send</m3e-icon></m3e-icon-button
          >
        </m3e-app-bar>
        <m3e-app-bar headline="Edit event">
          ${back}
          <m3e-icon-button slot="trailing" variant="tonal" width="wide" aria-label="Save">
            <m3e-icon>check</m3e-icon>
          </m3e-icon-button>
        </m3e-app-bar>
        <m3e-app-bar align="center">
          ${menu}
          <img slot="logo" src=${logo} alt="Plus" height="32" />
          ${find}
        </m3e-app-bar>
        <m3e-app-bar size="medium" headline="Welcome back">
          ${menu}
          <img slot="logo" src=${logo} alt="Plus" height="32" />
          ${find}
        </m3e-app-bar>
      `,
    },
    {
      title: 'Search',
      text: 'For pages where search comes first. The field opens a search view. It fills the room between the icons up to 312px, and from 624px on half of it.',
      layout: 'column',
      content: () => html`
        <m3e-app-bar headline="Messages">
          ${menu}
          <m3e-search-view slot="search">
            <m3e-search-bar slot="bar" align="center" label="Search messages"></m3e-search-bar>
            ${recent}
          </m3e-search-view>
          ${account}
        </m3e-app-bar>
        <m3e-app-bar headline="Messages">
          ${menu}
          <m3e-search-view slot="search">
            <m3e-search-bar slot="bar" label="Search messages">
              <m3e-icon-button slot="trailing" variant="standard" aria-label="Voice search">
                <m3e-icon>mic</m3e-icon>
              </m3e-icon-button>
            </m3e-search-bar>
            ${recent}
          </m3e-search-view>
          ${account}
        </m3e-app-bar>
        <div class="stage">
          <div style="block-size: 100%; overflow: auto">
            <m3e-app-bar headline="Messages" scroll-behavior="hide">
              ${menu}
              <m3e-search-view slot="search">
                <m3e-search-bar slot="bar" label="Search messages"></m3e-search-bar>
                ${recent}
              </m3e-search-view>
              ${account}
            </m3e-app-bar>
            ${inbox}
          </div>
        </div>
      `,
    },
    {
      title: 'Fill on scroll',
      text: 'The bar has the colour of the page until content is under it.',
      content: () => html`
        <div class="stage">
          <div style="block-size: 100%; overflow: auto">
            <m3e-app-bar headline="Inbox">${menu} ${find}</m3e-app-bar>
            ${inbox}
          </div>
        </div>
      `,
    },
    {
      title: 'Collapse',
      text: 'The big headline scrolls away, and the small one takes over.',
      content: () => html`
        <div class="stage">
          <div style="block-size: 100%; overflow: auto">
            <m3e-app-bar size="medium" headline="Recap from June 12–19" collapsed-align="center">
              ${back} ${find} ${like}
            </m3e-app-bar>
            ${photos}
          </div>
        </div>
        <div class="stage">
          <div style="block-size: 100%; overflow: auto">
            <m3e-app-bar
              size="large"
              headline="A week by the sea with everyone"
              subtitle="12 to 19 June"
            >
              ${back} ${find}
            </m3e-app-bar>
            ${photos}
          </div>
        </div>
      `,
    },
    {
      title: 'Hide',
      text: 'Slides out as the reader moves on, and back in when they return.',
      content: () => html`
        <div class="stage">
          <div style="block-size: 100%; overflow: auto">
            <m3e-app-bar scroll-behavior="hide" headline="Inbox">${menu} ${find}</m3e-app-bar>
            ${inbox}
          </div>
        </div>
      `,
    },
    {
      title: 'Transparent',
      text: 'Only the buttons stay, and get a container of their own.',
      content: () => html`
        <div class="stage">
          <div style="block-size: 100%; overflow: auto">
            <m3e-app-bar
              size="medium"
              scroll-behavior="transparent"
              headline="Our cabin for the weekend"
            >
              <m3e-icon-button slot="leading" variant="standard" width="narrow" aria-label="Back">
                <m3e-icon mirror>arrow_back</m3e-icon>
              </m3e-icon-button>
              <m3e-icon-button slot="trailing" variant="tonal" toggle selected aria-label="Star">
                <m3e-icon>star</m3e-icon>
              </m3e-icon-button>
            </m3e-app-bar>
            ${inbox}
          </div>
        </div>
      `,
    },
    {
      title: 'Next to the part that scrolls',
      text: 'If the bar is outside of the scroller, give it the id. Nothing jumps when it collapses.',
      content: () => html`
        <div class="stage" style="display: flex; flex-direction: column">
          <m3e-app-bar size="large" headline="Photos" scroll-target="photos">
            ${back} ${find}
          </m3e-app-bar>
          <div id="photos" tabindex="0" style="flex: 1; min-block-size: 0; overflow: auto">
            ${photos}
          </div>
        </div>
      `,
    },
  ],
});
