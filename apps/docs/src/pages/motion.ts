import { html, render, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/fab';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import {
  animate,
  animateLayout,
  autoLayout,
  collapseInto,
  expandFrom,
  motionSchemes,
  pageTransition,
  transition,
  type PagePattern,
  type Presence,
  type SpringToken,
} from 'lit-m3e/motion';
import 'lit-m3e/motion-group';
import type { M3eMotionGroup } from 'lit-m3e/motion-group';
import 'lit-m3e/navigation-bar';
import type { M3eNavigationBar } from 'lit-m3e/navigation-bar';
import 'lit-m3e/shape';
import { landscape } from '../art.js';
import { page } from '../page.js';

const kitStyles = html`<style>
  .kit {
    display: flex;
    align-items: center;
    gap: 16px;
    padding-block: 4px;
    padding-inline: 16px 4px;
    border-radius: 20px;
    background: var(--md-sys-color-surface-container-high);
  }
  .kit > span {
    flex: 1;
  }
  .kit small {
    color: var(--md-sys-color-on-surface-variant);
    font: var(--md-sys-typescale-body-medium);
  }
</style>`;

const photoStyles = html`<style>
  .photo small {
    color: var(--md-sys-color-on-surface-variant);
    font: var(--md-sys-typescale-body-medium);
  }
  /* On their way, wide cards reach over the edge. The page gets no scroll bar from that. */
  .demo:has(> .photos) {
    overflow-x: clip;
  }
  .photos {
    display: grid;
    gap: 8px;
    inline-size: 100%;
  }
  .photo {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    border-radius: 24px;
    background: var(--md-sys-color-surface-container);
  }
  .photo img {
    inline-size: 88px;
    block-size: 64px;
    border-radius: 16px;
    object-fit: cover;
  }
  .photo span {
    flex: 1;
    display: grid;
    padding-inline: 8px;
  }
  .photos.grid {
    grid-template-columns: repeat(auto-fill, minmax(144px, 1fr));
  }
  .grid .photo {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding-block-end: 16px;
  }
  .grid .photo img {
    inline-size: 100%;
    block-size: 136px;
  }
</style>`;

const albumStyles = html`<style>
  .album button {
    position: relative;
    inline-size: 100%;
    padding: 0;
    border: 0;
    border-radius: 28px;
    background: none;
    aspect-ratio: 1;
    cursor: pointer;
  }
  .album button:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: 2px;
  }
  .album img {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    border-radius: 28px;
    object-fit: cover;
  }
</style>`;

const tableStyles = html`<style>
  .timetable {
    inline-size: 100%;
    max-inline-size: 640px;
    border-collapse: collapse;
    font: var(--md-sys-typescale-body-large);
    text-align: start;
  }
  .timetable td {
    padding: 12px 16px;
    border-block-start: 1px solid var(--md-sys-color-outline-variant);
  }
  .timetable th {
    padding: 4px;
    text-align: start;
  }
</style>`;

const answerStyles = html`<style>
  .answer {
    padding: 16px 20px;
    border-radius: 24px;
    background: var(--md-sys-color-surface-container-high);
    cursor: pointer;
  }
  .answer h3 {
    margin: 0;
    font: var(--md-sys-typescale-title-medium);
  }
  .answer p {
    margin: 8px 0 0;
    color: var(--md-sys-color-on-surface-variant);
  }
  .answer:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: 2px;
  }
</style>`;

/** The part of the demo that a button is about. */
const find = <T extends HTMLElement = HTMLElement>(event: Event, selector: string) =>
  (event.currentTarget as Element).closest('.demo')!.querySelector<T>(selector)!;

/** An element from a template. */
const create = (template: TemplateResult) => {
  const fragment = document.createElement('div');
  render(template, fragment);
  return fragment.firstElementChild as HTMLElement;
};

/** The children of a group without those that are on their way out. */
const present = (group: Element) => [...group.querySelectorAll(':scope > :not([data-leaving])')];

const shuffled = <T>(items: T[]) => {
  const order = new Map(items.map((item) => [item, Math.random()]));
  return items.toSorted((a, b) => order.get(a)! - order.get(b)!);
};

// Packing list.

const KIT = [
  ['backpack', 'Rucksack', '1.4 kg'],
  ['camping', 'Tent', '1.9 kg'],
  ['water_drop', 'Water filter', '90 g'],
  ['map', 'Map of the coast', '60 g'],
  ['flashlight_on', 'Head torch', '75 g'],
  ['outdoor_grill', 'Stove', '310 g'],
  ['medical_services', 'First aid kit', '240 g'],
  ['umbrella', 'Rain jacket', '330 g'],
  ['photo_camera', 'Camera', '520 g'],
  ['wb_sunny', 'Sun cream', '120 g'],
];
let packed = 5;

const thing = ([icon, name, weight]: string[]) => html`
  <div class="kit">
    <m3e-icon>${icon}</m3e-icon>
    <span>${name}</span>
    <small dir="ltr">${weight}</small>
    <m3e-icon-button
      variant="standard"
      aria-label="Leave ${name} at home"
      @click=${(event: Event) => (event.currentTarget as Element).closest('.kit')!.remove()}
    >
      <m3e-icon>close</m3e-icon>
    </m3e-icon-button>
  </div>
`;

// Photos.

const PHOTOS = [
  ['Low tide', 'Saltstraumen'],
  ['Fern gorge', 'Rjukan'],
  ['Copper evening', 'Lista'],
  ['Pine line', 'Femunden'],
  ['Violet hour', 'Senja'],
  ['First snow', 'Finse'],
];

/** The one that was opened last. It has the focus again afterwards. */
let shown = 0;

const thumbnails = () => html`
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
    ${PHOTOS.map(
      ([title], i) => html`
        <button aria-label="Open ${title}" @click=${(event: Event) => show(event, i)}>
          <img data-layout-id="photo-${i}" src=${landscape(i)} alt="" />
        </button>
      `,
    )}
  </div>
`;

const large = (i: number) => html`
  <div style="display:grid;gap:16px">
    <img
      data-layout-id="photo-${i}"
      src=${landscape(i)}
      alt=${PHOTOS[i]![0]!}
      style="block-size:232px;border-radius:48px"
    />
    <div class="caption" style="display:flex;align-items:center">
      <span style="flex:1">
        <span style="display:block;font:var(--md-sys-typescale-headline-small)"
          >${PHOTOS[i]![0]}</span
        >
        ${PHOTOS[i]![1]}
      </span>
      <m3e-button variant="tonal" @click=${(event: Event) => show(event)}>All photos</m3e-button>
    </div>
  </div>
`;

/** One picture, or all of them. The pictures have the same `data-layout-id` in both. */
const show = async (event: Event, i?: number) => {
  const album = (event.currentTarget as Element).closest<HTMLElement>('.album')!;
  await animateLayout(album, () => render(i === undefined ? thumbnails() : large(i), album), {
    items: '[data-layout-id], .caption',
  });
  album.querySelectorAll<HTMLElement>('button, m3e-button')[i === undefined ? shown : 0]!.focus();
  shown = i ?? shown;
};

// Container transform.

const openNote = (event: Event) => {
  const note = find(event, '.note');
  note.hidden = false;
  expandFrom(note, event.currentTarget as HTMLElement);
  note.querySelector('textarea')!.focus({ preventScroll: true });
};

const closeNote = async (event: Event) => {
  const [note, button] = [find(event, '.note'), find(event, 'm3e-fab')];
  button.focus({ preventScroll: true });
  if (await collapseInto(note, button).finished) note.hidden = true;
};

// Springs.

const SPEEDS = ['fast', 'default', 'slow'] as const;
let away = false;

const race = (event: Event) => {
  away = !away;
  const demo = (event.currentTarget as Element).closest('.demo')!;
  for (const ball of demo.querySelectorAll<HTMLElement>('[data-spring]')) {
    const spring = ball.dataset.spring as SpringToken;
    const properties = spring.endsWith('effects')
      ? ['background-color', 'opacity']
      : ['inset-inline-start', 'border-radius'];
    transition(ball, properties, () => ball.classList.toggle('away', away), { spring });
  }
};

const racetrack = (scheme: keyof typeof motionSchemes) => html`
  <div data-motion=${scheme} style="display:grid;gap:12px;flex:1;min-inline-size:260px">
    <h3 style="margin:0;font:var(--md-sys-typescale-title-medium);text-transform:capitalize">
      ${scheme}
    </h3>
    ${(['spatial', 'effects'] as const).flatMap((kind) =>
      SPEEDS.map((speed) => {
        const { damping, stiffness } = motionSchemes[scheme][`${speed}-${kind}`];
        return html`
          <div>
            <div style="font:var(--md-sys-typescale-label-medium);margin-block-end:4px">
              ${speed}-${kind}
              <span style="color:var(--md-sys-color-on-surface-variant)"
                >damping ${damping}, stiffness ${stiffness}</span
              >
            </div>
            <div
              style="position:relative;block-size:40px;border-radius:20px;background:var(--md-sys-color-surface-container-highest)"
            >
              <div
                data-spring="${speed}-${kind}"
                class=${kind === 'spatial' ? 'runner' : 'light'}
              ></div>
            </div>
          </div>
        `;
      }),
    )}
  </div>
`;

const raceStyles = html`<style>
  .runner {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    inline-size: 40px;
    block-size: 40px;
    border-radius: 20px;
    background: var(--md-sys-color-primary);
  }
  .runner.away {
    inset-inline-start: calc(100% - 64px);
    border-radius: 8px;
  }
  .light {
    block-size: 100%;
    border-radius: 20px;
    background: var(--md-sys-color-tertiary);
    opacity: 0.2;
  }
  .light.away {
    background: var(--md-sys-color-primary);
    opacity: 1;
  }
</style>`;

// Followers.

const FOLLOWERS = [
  ['sunny', 'primary', 700, 0.5],
  ['4-sided-cookie', 'tertiary', 320, 0.55],
  ['heart', 'secondary', 160, 0.6],
  ['4-leaf-clover', 'primary-container', 90, 0.65],
  ['pill', 'tertiary-container', 50, 0.7],
] as const;

const follow = (field: HTMLElement, x: number, y: number) => {
  field.querySelectorAll<HTMLElement>('m3e-shape').forEach((shape, i) => {
    const [, , stiffness, damping] = FOLLOWERS[i]!;
    // They gather around the pointer, so that all of them can be seen.
    const angle = (i / FOLLOWERS.length) * 2 * Math.PI;
    const place = `${x - 28 + 48 * Math.sin(angle)}px ${y - 28 - 48 * Math.cos(angle)}px`;
    // Before the style changes: `null` is where the shape is now. At first it is not anywhere yet.
    if (shape.style.translate)
      animate(shape, { translate: [null, place] }, { spring: { stiffness, damping } });
    shape.style.translate = place;
  });
};

const point = (event: PointerEvent) => {
  const field = event.currentTarget as HTMLElement;
  const { left, top } = field.getBoundingClientRect();
  follow(field, event.clientX - left, event.clientY - top);
};

// Ways to come and go.

const PRESENCES: Presence[] = ['expand', 'scale', 'fade', 'none'];
const TAGS = ['Harbour', 'Lighthouse', 'Ferry', 'Dunes', 'Market', 'Old town'];
let tag = 2;

const pill = (text: string) => html`
  <div
    style="padding:10px 16px;border-radius:20px;background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)"
  >
    ${text}
  </div>
`;

const inAll = (event: Event, change: (group: M3eMotionGroup) => void) =>
  find(event, '.presences').querySelectorAll('m3e-motion-group').forEach(change);

// Timetable.

const DEPARTURES = [
  ['Bergen', '08:05', '7'],
  ['Drammen', '08:12', '3'],
  ['Göteborg', '08:01', '19'],
  ['Kristiansand', '08:25', '11'],
  ['Trondheim', '08:02', '4'],
];

const sort = (event: Event, column: number) => {
  const body = find<HTMLTableSectionElement>(event, 'tbody');
  const text = (row: Element) => row.children[column]!.textContent!.trim();
  body.append(
    ...present(body).toSorted((a, b) => text(a).localeCompare(text(b), 'en', { numeric: true })),
  );
};

// Questions.

const QUESTIONS = [
  [
    'Can I take my bicycle?',
    'Yes, on all regional trains and on most night trains. It needs its own ticket, and a place that you book with your seat.',
  ],
  [
    'What if I miss my connection?',
    'If your first train was late, take the next one. Your ticket counts for it, and nobody has to stamp it.',
  ],
  [
    'Is there food on board?',
    'There is a café in the middle of the train. From six in the evening it has warm dishes too.',
  ],
];

const toggleAnswer = (event: Event) => {
  if (event instanceof KeyboardEvent && event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  const card = event.currentTarget as HTMLElement;
  const answer = card.querySelector('p')!;
  answer.hidden = !answer.hidden;
  card.ariaExpanded = String(!answer.hidden);
  if (!answer.hidden) animate(answer, { opacity: [0, 1] }, { spring: 'slow-effects' });
};

// Screens.

const TRIPS = [
  ['Lofoten by ferry', 'Six days in June'],
  ['Hut to hut', 'Four days in August'],
  ['Night train north', 'A weekend in March'],
];
let destination = 0;

const heading = (text: string) =>
  html`<h3 style="margin:0;font:var(--md-sys-typescale-headline-small)">${text}</h3>`;

const trips = () => html`
  ${heading('Your trips')}
  ${TRIPS.map(
    ([title, time], i) => html`
      <m3e-button
        variant="tonal"
        size="m"
        style="inline-size:100%"
        aria-label="${title}, ${time}"
        @click=${(event: Event) => go(event, 'forward', trip(i))}
      >
        ${title}
      </m3e-button>
    `,
  )}
`;

const trip = (i: number): TemplateResult => html`
  <div style="display:flex;align-items:center;gap:4px;margin-inline-start:-8px">
    <m3e-icon-button
      variant="standard"
      aria-label="Back"
      @click=${(event: Event) => go(event, 'backward', trips())}
    >
      <m3e-icon mirror>arrow_back</m3e-icon>
    </m3e-icon-button>
    ${heading(TRIPS[i]![0]!)}
  </div>
  <img
    src=${landscape(i + 1)}
    alt=""
    style="inline-size:100%;block-size:180px;object-fit:cover;border-radius:28px"
  />
  ${TRIPS[i]![1]}
  <div style="display:flex;gap:8px;margin-block-start:auto">
    <m3e-button
      variant="outlined"
      @click=${(event: Event) => go(event, 'previous', trip((i + 2) % 3))}
      >Previous</m3e-button
    >
    <m3e-button variant="outlined" @click=${(event: Event) => go(event, 'next', trip((i + 1) % 3))}
      >Next</m3e-button
    >
  </div>
`;

const saved = () => html`
  ${heading('Saved places')}
  ${[3, 4, 7].map(
    (n) =>
      html`<img
        src=${landscape(n)}
        alt=""
        style="inline-size:100%;block-size:112px;object-fit:cover;border-radius:28px"
      />`,
  )}
`;

const profile = () => html`
  ${heading('Ines Villanueva')}
  <m3e-shape name="9-sided-cookie" style="inline-size:200px;margin:auto">
    <img src=${landscape(4)} alt="" />
  </m3e-shape>
`;

const go = (event: Event, pattern: PagePattern, next: TemplateResult) => {
  const region = find(event, '.screen');
  return pageTransition(() => render(next, region), { pattern, region });
};

export default page({
  title: 'Motion',
  tags: ['m3e-motion-group'],
  group: 'Foundation',
  summary:
    'The springs of the components for everything else: children that glide to their new place, elements that become others, and transitions between screens. All of it can be interrupted at any time.',
  spec: 'https://m3.material.io/styles/motion/overview/how-it-works',
  demos: [
    {
      title: 'Add, remove, shuffle',
      text: 'The buttons only change the DOM, as every framework does. The group sees it and lets everything glide. Press fast: what is on its way turns around and keeps its speed.',
      layout: 'column',
      content: () => html`
        ${kitStyles}
        <div class="row">
          <m3e-button
            @click=${(event: Event) =>
              find(event, 'm3e-motion-group').prepend(create(thing(KIT[packed++ % KIT.length]!)))}
          >
            <m3e-icon slot="icon">add</m3e-icon>
            Pack something
          </m3e-button>
          <m3e-button
            variant="tonal"
            @click=${(event: Event) => {
              const group = find(event, 'm3e-motion-group');
              group.append(...shuffled(present(group)));
            }}
          >
            <m3e-icon slot="icon">shuffle</m3e-icon>
            Shuffle
          </m3e-button>
        </div>
        <m3e-motion-group style="display:grid;gap:8px;max-inline-size:480px">
          ${KIT.slice(0, 5).map(thing)}
        </m3e-motion-group>
      `,
    },
    {
      title: 'List and grid',
      text: 'One class changes the whole layout. animateLayout() takes everything along that its selector finds, also elements in elements.',
      layout: 'column',
      content: () => html`
        ${photoStyles}
        <m3e-button
          variant="tonal"
          toggle
          style="justify-self:start;align-self:flex-start"
          @click=${(event: Event) => {
            const photos = find(event, '.photos');
            void animateLayout(photos, () => photos.classList.toggle('grid'), {
              items: '.photo, .photo img, .photo span',
            });
          }}
        >
          <m3e-icon slot="icon">grid_view</m3e-icon>
          Grid
        </m3e-button>
        <div class="photos">
          ${PHOTOS.map(
            ([title, place], i) => html`
              <div class="photo">
                <img src=${landscape(i)} alt="" />
                <span>${title} <small>${place}</small></span>
              </div>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Shared elements',
      text: 'The small and the large picture are two elements. Because they have the same data-layout-id, one becomes the other, with its place, size and corners. Go back before it has arrived.',
      layout: 'column',
      content: () => html`
        ${albumStyles}
        <div
          class="album"
          style="max-inline-size:480px;min-block-size:320px"
          ${ref((album) => {
            if (album) render(thumbnails(), album as HTMLElement);
          })}
        ></div>
      `,
    },
    {
      title: 'Container transform',
      text: 'expandFrom() lets a surface grow out of the element that opened it, and collapseInto() puts it back.',
      content: () => html`
        <div
          class="stage"
          style="block-size:400px;background:var(--md-sys-color-surface-container)"
        >
          <m3e-fab
            extended
            style="position:absolute;inset-block-end:16px;inset-inline-end:16px"
            @click=${openNote}
          >
            <m3e-icon slot="icon">edit</m3e-icon>
            New note
          </m3e-fab>
          <div
            class="note"
            role="dialog"
            aria-label="New note"
            hidden
            style="position:absolute;inset:0;box-sizing:border-box;padding:24px;border-radius:24px;background:var(--md-sys-color-surface-container-highest)"
          >
            <textarea
              aria-label="Text"
              placeholder="What do you want to remember?"
              style="inline-size:100%;block-size:calc(100% - 56px);box-sizing:border-box;border:0;outline:0;resize:none;background:none;color:inherit;font:var(--md-sys-typescale-title-large)"
            ></textarea>
            <div style="display:flex;justify-content:flex-end;gap:8px">
              <m3e-button variant="text" @click=${closeNote}>Discard</m3e-button>
              <m3e-button @click=${closeNote}>Save</m3e-button>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'The springs, side by side',
      text: 'Spatial springs are for place, size and shape, effects springs for colour and opacity: those never overshoot. Press in the middle of a run.',
      layout: 'column',
      content: () => html`
        ${raceStyles}
        <m3e-button style="align-self:flex-start" @click=${race}>
          <m3e-icon slot="icon">play_arrow</m3e-icon>
          Run
        </m3e-button>
        <div style="display:flex;flex-wrap:wrap;gap:32px">
          ${racetrack('expressive')} ${racetrack('standard')}
        </div>
      `,
    },
    {
      title: 'Always on their way',
      text: 'Move the pointer over the field, or press on it. Every move gives animate() a new target. The springs go on from where they are, as fast as they are.',
      layout: 'column',
      content: () => html`
        <div
          style="position:relative;overflow:clip;block-size:320px;border-radius:28px;background:var(--md-sys-color-surface-container);cursor:crosshair"
          @pointermove=${point}
          @pointerdown=${point}
          ${ref((field) =>
            requestAnimationFrame(() => {
              if (field) follow(field as HTMLElement, field.clientWidth / 2, 160);
            }),
          )}
        >
          ${FOLLOWERS.map(
            ([name, color]) => html`
              <m3e-shape
                name=${name}
                style="position:absolute;left:0;top:0;inline-size:56px;--m3e-shape-color:var(--md-sys-color-${color})"
              ></m3e-shape>
            `,
          ).toReversed()}
        </div>
      `,
    },
    {
      title: 'Coming and going',
      text: 'What a new element does, and one that is removed. The others always make room with the same spring.',
      layout: 'column',
      content: () => html`
        <div class="row">
          <m3e-button
            @click=${(event: Event) => {
              const next = TAGS[tag++ % TAGS.length]!;
              inAll(event, (group) => group.children[0]!.after(create(pill(next))));
            }}
          >
            Add
          </m3e-button>
          <m3e-button
            variant="tonal"
            @click=${(event: Event) => inAll(event, (group) => present(group)[1]?.remove())}
          >
            Remove
          </m3e-button>
        </div>
        <div
          class="presences"
          style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:24px;inline-size:100%;min-block-size:240px"
        >
          ${PRESENCES.map(
            (presence) => html`
              <div>
                <code>${presence}</code>
                <m3e-motion-group
                  enter=${presence}
                  exit=${presence}
                  style="display:grid;gap:4px;margin-block-start:8px"
                >
                  ${TAGS.slice(0, 2).map(pill)}
                </m3e-motion-group>
              </div>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Rows of a table',
      text: 'autoLayout() does the same as the group for an element that you have already, such as the body of a table. Sort by a column.',
      layout: 'column',
      content: () => html`
        ${tableStyles}
        <table class="timetable">
          <thead>
            <tr>
              ${['To', 'At', 'Platform'].map(
                (name, column) => html`
                  <th>
                    <m3e-button
                      variant="text"
                      size="s"
                      @click=${(event: Event) => sort(event, column)}
                      >${name}</m3e-button
                    >
                  </th>
                `,
              )}
            </tr>
          </thead>
          <tbody
            ${ref((body) => {
              if (body) autoLayout(body as HTMLElement);
            })}
          >
            ${DEPARTURES.map(
              (cells) =>
                html`<tr>
                  ${cells.map((cell) => html`<td>${cell}</td>`)}
                </tr>`,
            )}
          </tbody>
        </table>
      `,
    },
    {
      title: 'Sizes',
      text: 'A child that gets another size springs to it, and is a window on its content until it is there. Text never gets stretched.',
      layout: 'column',
      content: () => html`
        ${answerStyles}
        <m3e-motion-group style="display:grid;gap:8px;max-inline-size:480px">
          ${QUESTIONS.map(
            ([question, answer]) => html`
              <div
                class="answer"
                role="button"
                tabindex="0"
                aria-expanded="false"
                @click=${toggleAnswer}
                @keydown=${toggleAnswer}
              >
                <h3>${question}</h3>
                <p hidden>${answer}</p>
              </div>
            `,
          )}
        </m3e-motion-group>
      `,
    },
    {
      title: 'From screen to screen',
      text: 'pageTransition() has the patterns of Material: forward and backward for levels, next and previous for neighbours, and a fade between the destinations of the navigation. Only the region changes.',
      content: () => html`
        <div class="stage" style="display:flex;flex-direction:column;block-size:560px">
          <div
            class="screen"
            style="flex:1;min-block-size:0;overflow:clip;box-sizing:border-box;padding:24px;display:flex;flex-direction:column;gap:12px;background:var(--md-sys-color-surface)"
            ${ref((screen) => {
              if (screen) render(trips(), screen as HTMLElement);
            })}
          ></div>
          <m3e-navigation-bar
            value="0"
            aria-label="Main"
            style="position:static"
            @change=${(event: Event) => {
              const to = Number((event.currentTarget as M3eNavigationBar).value);
              if (to !== destination) void go(event, 'top-level', [trips, saved, profile][to]!());
              destination = to;
            }}
          >
            ${[
              ['luggage', 'Trips'],
              ['bookmark', 'Saved'],
              ['person', 'You'],
            ].map(
              ([icon, name], i) => html`
                <m3e-navigation-item value=${i}>
                  <m3e-icon slot="icon">${icon}</m3e-icon>${name}
                </m3e-navigation-item>
              `,
            )}
          </m3e-navigation-bar>
        </div>
      `,
    },
  ],
});
