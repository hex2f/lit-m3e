/**
 * A small picture of each component, made with the component. The page of a component loads what it
 * needs, so nothing is imported here. What only shows on top of the page is drawn by hand.
 */
import { html, type TemplateResult } from 'lit';
import { landscape, portrait } from './art.js';

const icon = (name: string, slot = 'icon') => html`<m3e-icon slot=${slot}>${name}</m3e-icon>`;
const sheet = (style: string, content: unknown) =>
  html`<div class="mock" style=${style}>${content}</div>`;
const lines = (...widths: number[]) =>
  widths.map((width) => html`<span class="text-line" style="inline-size: ${width}%"></span>`);

const mail = [
  ['inbox', 'Inbox'],
  ['send', 'Sent'],
  ['favorite', 'Saved'],
] as const;
const destinations = mail.map(
  ([name, label]) => html`
    <m3e-navigation-item value=${name}>${icon(name)}${label}</m3e-navigation-item>
  `,
);

const previews: Record<string, () => TemplateResult> = {
  'app-bar': () => html`
    <m3e-app-bar
      headline="Trips"
      style="position: static; inline-size: 300px; border-radius: 16px; overflow: clip"
    >
      <m3e-icon-button slot="leading" variant="standard" aria-label="Back">
        <m3e-icon>arrow_back</m3e-icon>
      </m3e-icon-button>
      <m3e-icon-button slot="trailing" variant="filled" aria-label="Add">
        <m3e-icon>add</m3e-icon>
      </m3e-icon-button>
    </m3e-app-bar>
  `,
  autocomplete: () => html`
    <div style="display: grid; gap: 4px; inline-size: 240px">
      <m3e-autocomplete label="City" value="Lis" variant="outlined"></m3e-autocomplete>
      ${sheet(
        'padding: 8px; gap: 2px; border-radius: 16px',
        ['Lisbon', 'Lisburn'].map(
          (city, i) => html`<span class="option" ?data-on=${i === 0}>${city}</span>`,
        ),
      )}
    </div>
  `,
  avatar: () => html`
    <div style="display: flex; gap: 12px">
      <m3e-avatar size="xl" src=${portrait(1)} alt=""></m3e-avatar>
      <m3e-avatar size="xl" shape="9-sided-cookie" src=${portrait(4)} alt=""></m3e-avatar>
      <m3e-avatar size="xl" name="Mia Lind"></m3e-avatar>
    </div>
  `,
  badge: () => html`
    <div style="display: flex; gap: 40px; --m3e-icon-size: 48px">
      <span style="position: relative; display: inline-flex">
        <m3e-icon>mail</m3e-icon><m3e-badge value="8"></m3e-badge>
      </span>
      <span style="position: relative; display: inline-flex">
        <m3e-icon>notifications</m3e-icon><m3e-badge></m3e-badge>
      </span>
    </div>
  `,
  'bottom-sheet': () => html`
    <div class="mock-screen">
      ${sheet(
        'position: absolute; inset: 40% 0 0; border-radius: 28px 28px 0 0; padding: 12px 20px; gap: 12px',
        html`<span class="handle"></span>${lines(60, 90, 75)}`,
      )}
    </div>
  `,
  button: () => html`
    <div style="display: grid; gap: 12px; justify-items: center">
      <m3e-button size="m">${icon('send')}Send</m3e-button>
      <div style="display: flex; gap: 8px">
        <m3e-button variant="tonal">Reply</m3e-button>
        <m3e-button variant="outlined">Archive</m3e-button>
      </div>
    </div>
  `,
  'button-group': () => html`
    <m3e-button-group variant="connected" selection="single" size="m" aria-label="Transport">
      <m3e-button variant="tonal">Walk</m3e-button>
      <m3e-button variant="tonal" selected>Ride</m3e-button>
      <m3e-button variant="tonal">Train</m3e-button>
    </m3e-button-group>
  `,
  card: () => html`
    <m3e-card variant="elevated" style="inline-size: 220px">
      <img
        src=${landscape(1)}
        alt=""
        style="inline-size: 100%; block-size: 100px; object-fit: cover"
      />
      <div style="padding: 12px 16px; font: var(--md-sys-typescale-title-medium)">
        A week outside
      </div>
    </m3e-card>
  `,
  carousel: () => html`
    <div style="display: flex; gap: 8px; block-size: 140px; inline-size: 290px">
      ${[5, 2, 1].map(
        (size, i) => html`
          <img
            src=${landscape(i + 2)}
            alt=""
            style="flex: ${size}; min-inline-size: 0; object-fit: cover; border-radius: 28px"
          />
        `,
      )}
    </div>
  `,
  checkbox: () => html`
    <div style="display: grid; gap: 4px">
      ${[
        ['Oat milk', true],
        ['Bread', true],
        ['Coffee', false],
      ].map(
        ([label, checked]) => html`
          <label
            style="display: flex; align-items: center; gap: 8px; font: var(--md-sys-typescale-body-large)"
          >
            <m3e-checkbox ?checked=${checked as boolean}></m3e-checkbox>${label}
          </label>
        `,
      )}
    </div>
  `,
  chip: () => html`
    <div
      style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-inline-size: 260px"
    >
      <m3e-chip selected>Vegan</m3e-chip>
      <m3e-chip>Quick</m3e-chip>
      <m3e-chip selected>Under 30 min</m3e-chip>
      <m3e-chip>For two</m3e-chip>
    </div>
  `,
  'date-picker': () => html`
    ${sheet(
      'padding: 16px; border-radius: 28px; inline-size: 224px; display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; justify-items: center',
      Array.from(
        { length: 28 },
        (_, i) =>
          html`<span class="day" ?data-on=${i === 16} ?data-today=${i === 9}>${i + 1}</span>`,
      ),
    )}
  `,
  dialog: () => html`
    ${sheet(
      'inline-size: 260px; padding: 20px; gap: 12px; border-radius: 28px; justify-items: center',
      html`
        <m3e-icon style="color: var(--md-sys-color-secondary)">delete</m3e-icon>
        <span style="font: var(--md-sys-typescale-headline-small)">Delete trip?</span>
        <span style="display: flex; gap: 8px; justify-self: end">
          <m3e-button variant="text">Cancel</m3e-button
          ><m3e-button variant="text">Delete</m3e-button>
        </span>
      `,
    )}
  `,
  divider: () => html`
    <div style="display: grid; gap: 16px; inline-size: 220px">
      ${lines(80)}<m3e-divider></m3e-divider>${lines(60)}<m3e-divider></m3e-divider>${lines(70)}
    </div>
  `,
  fab: () => html`
    <div style="display: flex; align-items: center; gap: 16px">
      <m3e-fab size="m" aria-label="Edit">${icon('edit')}</m3e-fab>
      <m3e-fab variant="tertiary" extended>${icon('add')}New</m3e-fab>
    </div>
  `,
  'fab-menu': () => html`
    <div style="display: grid; gap: 4px; justify-items: end">
      ${[
        ['photo_camera', 'Camera'],
        ['image', 'Gallery'],
      ].map(
        ([name, label]) => html`<span class="fab-item"><m3e-icon>${name}</m3e-icon>${label}</span>`,
      )}
      <span class="fab-close"><m3e-icon>close</m3e-icon></span>
    </div>
  `,
  icon: () => html`
    <div
      style="display: flex; gap: 20px; --m3e-icon-size: 48px; color: var(--md-sys-color-primary)"
    >
      <m3e-icon>rocket_launch</m3e-icon><m3e-icon filled>favorite</m3e-icon
      ><m3e-icon>bolt</m3e-icon>
    </div>
  `,
  'icon-button': () => html`
    <div style="display: flex; align-items: center; gap: 12px">
      <m3e-icon-button size="m" variant="tonal" aria-label="Back"
        ><m3e-icon>skip_previous</m3e-icon></m3e-icon-button
      >
      <m3e-icon-button size="m" width="wide" aria-label="Play"
        ><m3e-icon>play_arrow</m3e-icon></m3e-icon-button
      >
      <m3e-icon-button size="m" variant="tonal" aria-label="Next"
        ><m3e-icon>skip_next</m3e-icon></m3e-icon-button
      >
    </div>
  `,
  list: () => html`
    <m3e-list variant="segmented" aria-label="People" style="inline-size: 260px">
      ${['Mia', 'Noah'].map(
        (name, i) => html`
          <m3e-list-item supporting-text=${['On my way', 'See you there'][i]!}>
            <m3e-avatar slot="leading" src=${portrait(i + 2)} alt=""></m3e-avatar>${name}
          </m3e-list-item>
        `,
      )}
    </m3e-list>
  `,
  'loading-indicator': () => html`
    <m3e-loading-indicator contained label="Loading" style="zoom: 2"></m3e-loading-indicator>
  `,
  menu: () => html`
    ${sheet(
      'padding: 8px; gap: 2px; border-radius: 16px; inline-size: 200px',
      [
        ['content_cut', 'Cut'],
        ['content_copy', 'Copy'],
        ['content_paste', 'Paste'],
      ].map(
        ([name, label], i) => html`
          <span class="option" ?data-on=${i === 1}><m3e-icon>${name}</m3e-icon>${label}</span>
        `,
      ),
    )}
  `,
  motion: () => html`
    <svg viewBox="0 0 240 120" width="240" fill="none" stroke-width="6" stroke-linecap="round">
      <path d="M6 114H234" stroke="var(--md-sys-color-outline-variant)" stroke-width="2" />
      <path
        d="M6 114C40 114 48 14 84 14S122 40 146 40s28-10 46-10 26 4 42 4"
        stroke="var(--md-sys-color-primary)"
      />
      <circle cx="84" cy="14" r="9" fill="var(--md-sys-color-tertiary)" />
    </svg>
  `,
  'navigation-bar': () => html`
    <m3e-navigation-bar
      value="inbox"
      aria-label="Example"
      style="position: static; inline-size: 300px; border-radius: 20px; overflow: clip"
    >
      ${destinations}
    </m3e-navigation-bar>
  `,
  'navigation-drawer': () => html`
    ${sheet(
      'padding: 12px; gap: 2px; border-radius: 0 16px 16px 0; inline-size: 200px',
      mail.map(
        ([name, label], i) => html`
          <span class="option pill" ?data-on=${i === 0}
            ><m3e-icon ?filled=${i === 0}>${name}</m3e-icon>${label}</span
          >
        `,
      ),
    )}
  `,
  'navigation-rail': () => html`
    <div style="zoom: 0.8; overflow: clip; border-radius: 16px">
      <m3e-navigation-rail filled value="inbox" aria-label="Example" style="position: static">
        ${destinations}
      </m3e-navigation-rail>
    </div>
  `,
  progress: () => html`
    <div style="display: flex; align-items: center; gap: 24px">
      <m3e-circular-progress
        wavy
        value="0.7"
        label="Example"
        style="zoom: 1.6"
      ></m3e-circular-progress>
      <m3e-linear-progress
        wavy
        value="0.6"
        label="Example"
        style="inline-size: 160px"
      ></m3e-linear-progress>
    </div>
  `,
  radio: () => html`
    <div style="display: grid; gap: 4px">
      ${['Everyone', 'Friends', 'Nobody'].map(
        (label, i) => html`
          <label
            style="display: flex; align-items: center; gap: 8px; font: var(--md-sys-typescale-body-large)"
          >
            <m3e-radio name="preview" ?checked=${i === 1}></m3e-radio>${label}
          </label>
        `,
      )}
    </div>
  `,
  'scroll-field': () => html`
    <div style="display: flex; gap: 8px">
      <m3e-scroll-field aria-label="Hours" value="7" digits="2"></m3e-scroll-field>
      <m3e-scroll-field aria-label="Minutes" value="30" digits="2"></m3e-scroll-field>
    </div>
  `,
  search: () => html`
    <m3e-search-bar
      label="Search your trips"
      style="
        inline-size: 290px;
        min-inline-size: 0;
        --md-comp-search-bar-container-color: var(--md-sys-color-surface);
      "
    >
      ${icon('search', 'leading')}
      <m3e-avatar slot="avatar" size="xs" src=${portrait(3)} alt=""></m3e-avatar>
    </m3e-search-bar>
  `,
  'segmented-button': () => html`
    <m3e-segmented-button aria-label="Range" style="zoom: 0.9">
      <m3e-segment selected>Day</m3e-segment><m3e-segment>Week</m3e-segment
      ><m3e-segment>Month</m3e-segment>
    </m3e-segmented-button>
  `,
  select: () => html`
    <m3e-select label="Language" value="sv" style="inline-size: 220px">
      <m3e-option value="sv">Swedish</m3e-option>
    </m3e-select>
  `,
  shape: () => html`
    <div style="display: flex; gap: 12px">
      <m3e-shape name="9-sided-cookie" style="inline-size: 80px"></m3e-shape>
      <m3e-shape
        name="heart"
        style="inline-size: 80px; --m3e-shape-color: var(--md-sys-color-tertiary-container)"
      ></m3e-shape>
      <m3e-shape
        name="4-leaf-clover"
        style="inline-size: 80px; --m3e-shape-color: var(--md-sys-color-secondary-container)"
      ></m3e-shape>
    </div>
  `,
  'side-sheet': () => html`
    <div class="mock-screen">
      ${sheet(
        'position: absolute; inset: 0 0 0 45%; border-radius: 16px 0 0 16px; padding: 20px; gap: 12px; align-content: start',
        lines(60, 90, 75, 85),
      )}
    </div>
  `,
  slider: () => html`
    <m3e-slider size="m" value="60" aria-label="Volume" style="inline-size: 260px">
      ${icon('volume_up')}
    </m3e-slider>
  `,
  snackbar: () => html`
    <div class="mock-snackbar"><span>Photo deleted</span><span>Undo</span></div>
  `,
  'split-button': () => html` <m3e-split-button size="m">${icon('edit')}Edit</m3e-split-button> `,
  switch: () => html`
    <div style="display: flex; gap: 16px; zoom: 1.5">
      <m3e-switch checked icons aria-label="On"></m3e-switch
      ><m3e-switch aria-label="Off"></m3e-switch>
    </div>
  `,
  tabs: () => html`
    <m3e-tabs aria-label="Example" style="inline-size: 280px">
      <m3e-tab selected>${icon('flight')}Flights</m3e-tab>
      <m3e-tab>${icon('luggage')}Trips</m3e-tab>
      <m3e-tab>${icon('explore')}Explore</m3e-tab>
    </m3e-tabs>
  `,
  'text-field': () => html`
    <div style="display: grid; gap: 12px; inline-size: 240px">
      <m3e-text-field label="Name" value="Ada Lovelace"></m3e-text-field>
      <m3e-text-field variant="outlined" label="Email"></m3e-text-field>
    </div>
  `,
  theme: () => html`
    <div style="display: grid; grid-template-columns: repeat(3, 64px); gap: 8px">
      ${[
        'primary',
        'secondary',
        'tertiary',
        'primary-container',
        'secondary-container',
        'tertiary-container',
      ].map(
        (role) =>
          html`<span
            style="block-size: 64px; border-radius: 20px; background: var(--md-sys-color-${role})"
          ></span>`,
      )}
    </div>
  `,
  'time-picker': () => html`
    <div style="display: flex; align-items: center; gap: 8px" class="mock-time">
      <span data-on>07</span>:<span>30</span>
    </div>
  `,
  toolbar: () => html`
    <m3e-toolbar aria-label="Example">
      ${['format_bold', 'format_italic', 'format_underlined', 'link'].map(
        (name, i) => html`
          <m3e-icon-button variant="standard" toggle ?selected=${i === 0} aria-label=${name}>
            <m3e-icon>${name}</m3e-icon>
          </m3e-icon-button>
        `,
      )}
    </m3e-toolbar>
  `,
  tooltip: () => html`
    <div style="display: grid; gap: 8px; justify-items: center">
      <span class="mock-tooltip">Add to favourites</span>
      <m3e-icon-button variant="tonal" aria-label="Favourite"
        ><m3e-icon>favorite</m3e-icon></m3e-icon-button
      >
    </div>
  `,
};

export const previewOf = (name: string) => previews[name];
