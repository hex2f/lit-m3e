import { html } from 'lit';
import 'lit-m3e/avatar';
import 'lit-m3e/bottom-sheet';
import type { M3eBottomSheet } from 'lit-m3e/bottom-sheet';
import 'lit-m3e/button';
import 'lit-m3e/divider';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/list';
import 'lit-m3e/navigation-bar';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const sheet = (id: string) => document.getElementById(id) as M3eBottomSheet;
const open = (id: string) => () => sheet(id).show();
const toggle = (id: string) => () => (sheet(id).open = !sheet(id).open);

const COMMENTS = [
  ['Ines Villanueva', 'The light in the third one is unreal. Where did you stand?'],
  ['Oli Ortega', 'We were there in May and it rained for the whole week.'],
  ['Astrid Lindqvist', 'Take the path on the left after the bridge, it is much quieter.'],
  ['Marcus Chen', 'Is the hut by the lake still open in October?'],
  ['Priya Raman', 'Saving this for the summer.'],
  ['Alejandro Ortega', 'You can see our tent if you zoom in far enough.'],
  ['Leila Haddad', 'How long did it take you to get up there?'],
  ['Jonas Berg', 'Five hours, with a long break for lunch.'],
  ['Mei Tanaka', 'The colours after the storm are the best part.'],
  ['Tom Okafor', 'Next time I am coming along.'],
  ['Sofia Almeida', 'Did you see any eagles?'],
  ['Ravi Shah', 'Two of them, right above the ridge. No picture, sadly.'],
  ['Hanna Vogel', 'What a view for a Tuesday.'],
  ['Emil Nyberg', 'The bus stops at the trailhead again since last week.'],
  ['Zoe Laurent', 'Thank you for the packing list, it saved me.'],
  ['Kwame Mensah', 'Now I want to buy a tent.'],
];

const TRACKS = [
  ['Strangers', 'Trapezoid', '3:42'],
  ['21st Century Tides', 'For Now', '4:10'],
  ['Decorations', 'Personal Voice', '2:58'],
  ['Paper Moons', 'Trapezoid', '3:21'],
  ['North of Here', 'The Ferry Line', '5:03'],
  ['Slow Weather', 'For Now', '3:36'],
  ['Kitchen Radio', 'Ida Holm', '2:47'],
  ['Lanterns', 'The Ferry Line', '4:28'],
];

const PLACES = [
  ['Kafé Hamnen', 'Coffee and pastries, open until 18:00', 'local_cafe'],
  ['Stegeholm ruins', 'Castle from the 14th century', 'castle'],
  ['Gränsö nature reserve', 'Oak forest and quiet beaches', 'forest'],
  ['City library', 'Closes at 19:00', 'local_library'],
  ['Slottsholmen', 'Hotel and restaurant on its own island', 'hotel'],
  ['Ferry to Idö', 'Next departure at 14:30', 'directions_boat'],
];

export default page({
  title: 'Bottom sheet',
  tags: ['m3e-bottom-sheet'],
  group: 'Containment',
  summary:
    'A bottom sheet shows secondary content or actions on phones and small tablets. In larger windows use a side sheet with the same content.',
  spec: 'https://m3.material.io/components/bottom-sheets/overview',
  demos: [
    {
      title: 'Modal',
      text: 'A list of actions that needs icons or descriptions. Swipe it down, press the scrim, Escape or the handle to dismiss it.',
      content: () => html`
        <m3e-button @click=${open('share')}>Share album</m3e-button>
        <m3e-bottom-sheet id="share" label="Share album" detents="fit">
          <m3e-list>
            <m3e-list-item interactive data-close>
              <m3e-icon slot="leading">link</m3e-icon>Copy link
            </m3e-list-item>
            <m3e-list-item interactive data-close>
              <m3e-icon slot="leading">person_add</m3e-icon>Add people
            </m3e-list-item>
            <m3e-list-item interactive data-close>
              <m3e-icon slot="leading">mail</m3e-icon>Send by mail
            </m3e-list-item>
            <m3e-divider></m3e-divider>
            <m3e-list-item interactive data-close supporting-text="Everybody nearby can see it">
              <m3e-icon slot="leading">cast</m3e-icon>Show on a screen
            </m3e-list-item>
          </m3e-list>
        </m3e-bottom-sheet>
      `,
    },
    {
      title: 'More than half of the window',
      text: 'It opens at half of the height. Pull it up, and the same gesture goes on to scroll the comments. The handle steps through the heights, and so do the arrow keys on it.',
      content: () => html`
        <m3e-button @click=${open('comments')}>16 comments</m3e-button>
        <m3e-bottom-sheet id="comments" detents="half full">
          <h2
            slot="header"
            style="margin:0;padding:0 16px 12px;font:var(--md-sys-typescale-title-large)"
          >
            Comments
          </h2>
          <m3e-list>
            ${COMMENTS.map(
              ([name, text], i) => html`
                <m3e-list-item supporting-text=${text!}>
                  <m3e-avatar slot="leading" src=${portrait(i)} alt=""></m3e-avatar>${name}
                </m3e-list-item>
              `,
            )}
          </m3e-list>
        </m3e-bottom-sheet>
      `,
    },
    {
      title: 'From a peek to a page',
      text: 'A standard sheet stays with the page. This one rests at three heights: only its header, a part of the screen, and all of it, where it becomes a page with a collapse button.',
      content: () => html`
        <div class="stage">
          <img
            src=${landscape(1, 412, 640)}
            alt="The coast near Västervik"
            style="position:absolute;inset:0;inline-size:100%;block-size:100%;object-fit:cover"
          />
          <m3e-bottom-sheet
            open
            persistent
            variant="standard"
            label="Places nearby"
            detents="peek 45% screen"
            detent="45%"
          >
            <h2
              slot="header"
              style="margin:0;padding:0 16px 8px;font:var(--md-sys-typescale-title-large)"
            >
              Places nearby
            </h2>
            <m3e-list>
              ${PLACES.map(
                ([name, text, icon]) => html`
                  <m3e-list-item interactive supporting-text=${text!}>
                    <m3e-icon slot="leading">${icon}</m3e-icon>${name}
                  </m3e-list-item>
                `,
              )}
            </m3e-list>
          </m3e-bottom-sheet>
        </div>
      `,
    },
    {
      title: 'Above a navigation bar',
      text: 'With an offset a standard sheet comes out from behind the bar. The list below it stays usable.',
      content: () => html`
        <div class="stage" style="display:flex;flex-direction:column">
          <m3e-list style="flex:1;overflow:auto">
            ${TRACKS.map(
              ([name, artist, time]) => html`
                <m3e-list-item
                  interactive
                  supporting-text=${artist!}
                  trailing-text=${time!}
                  @click=${open('player')}
                >
                  <m3e-icon slot="leading">music_note</m3e-icon>${name}
                </m3e-list-item>
              `,
            )}
          </m3e-list>
          <m3e-bottom-sheet
            id="player"
            variant="standard"
            label="Now playing"
            detents="fit"
            style="--m3e-bottom-sheet-offset:64px"
          >
            <div
              style="display:grid;grid-template-columns:auto 1fr auto;gap:0 16px;align-items:center;padding:0 16px 24px"
            >
              <img
                src=${landscape(4, 96, 96)}
                alt=""
                width="72"
                height="72"
                style="border-radius:12px"
              />
              <div>
                <div style="font:var(--md-sys-typescale-title-medium)">Paper Moons</div>
                <div style="color:var(--md-sys-color-on-surface-variant)">Trapezoid</div>
              </div>
              <m3e-icon-button variant="filled" aria-label="Pause">
                <m3e-icon>pause</m3e-icon>
              </m3e-icon-button>
            </div>
          </m3e-bottom-sheet>
          <m3e-navigation-bar value="library" aria-label="Music" style="z-index:2">
            <m3e-navigation-item value="home">
              <m3e-icon slot="icon">home</m3e-icon>Home
            </m3e-navigation-item>
            <m3e-navigation-item value="search">
              <m3e-icon slot="icon">search</m3e-icon>Search
            </m3e-navigation-item>
            <m3e-navigation-item value="library">
              <m3e-icon slot="icon">library_music</m3e-icon>Library
            </m3e-navigation-item>
          </m3e-navigation-bar>
        </div>
        <m3e-button variant="tonal" @click=${toggle('player')}>Show or hide the player</m3e-button>
      `,
    },
    {
      title: 'Full screen',
      text: 'A modal sheet that can fill the window turns into a page with a close button on the way up.',
      content: () => html`
        <m3e-button @click=${open('article')}>Read the guide</m3e-button>
        <m3e-bottom-sheet id="article" detents="half screen">
          <h2
            slot="header"
            style="margin:0;padding:0 16px;font:var(--md-sys-typescale-title-large)"
          >
            A weekend in Västervik
          </h2>
          <img
            src=${landscape(3, 640, 280)}
            alt="Evening over the archipelago"
            style="display:block;inline-size:100%;block-size:220px;margin-block-start:12px;object-fit:cover"
          />
          <div style="padding:8px 16px 24px;font:var(--md-sys-typescale-body-large)">
            <p>
              Start at the harbour. The boats to the islands leave in the morning, and the first one
              is rarely full. Bring a jacket, even in July: the wind picks up as soon as you are out
              of the bay.
            </p>
            <p>
              On Idö there is a pilot station from the 18th century, a small restaurant and a path
              around the island that takes about an hour. The last boat back leaves at five.
            </p>
            <p>
              In the evening go to the ruins of Stegeholm. The sun sets behind the town, and the
              café next to it stays open for as long as somebody is there.
            </p>
            <p>
              On Sunday take the bikes to Gränsö. The road ends at a castle, and from there it is a
              short walk through old oaks to beaches where you may be the only guest.
            </p>
          </div>
        </m3e-bottom-sheet>
      `,
    },
    {
      title: 'Without a handle',
      text: 'It has one height, or a button that changes it. It cannot be dismissed by accident with persistent.',
      content: () => html`
        <m3e-button @click=${open('rate')}>Rate the trip</m3e-button>
        <m3e-bottom-sheet id="rate" label="Rate the trip" detents="fit" no-handle persistent>
          <div style="display:grid;gap:8px;padding:24px;text-align:center;justify-items:center">
            <h2 style="margin:0;font:var(--md-sys-typescale-headline-small)">How was your trip?</h2>
            Your answer helps others to choose a route.
            <div style="display:flex;gap:4px;margin-block:16px">
              ${[1, 2, 3, 4, 5].map(
                (n) => html`
                  <m3e-icon-button variant="standard" data-close aria-label=${`${n} of 5 stars`}>
                    <m3e-icon>star</m3e-icon>
                  </m3e-icon-button>
                `,
              )}
            </div>
            <m3e-button variant="text" data-close>Not now</m3e-button>
          </div>
        </m3e-bottom-sheet>
      `,
    },
  ],
});
