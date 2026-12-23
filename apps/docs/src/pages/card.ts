import { html, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/card';
import type { M3eCard } from 'lit-m3e/card';
import 'lit-m3e/divider';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/menu';
import { animate, animateLayout, autoLayout } from 'lit-m3e/motion';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const VARIANTS = ['outlined', 'elevated', 'filled'] as const;

const styles = html`<style>
  .cards {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 8px;
  }
  .cards h3,
  .cards p {
    margin: 0;
  }
  .cards h3 {
    font: var(--md-sys-typescale-body-large);
    letter-spacing: var(--md-sys-typescale-body-large-tracking);
  }
  .cards p {
    color: var(--md-sys-color-on-surface-variant);
  }
  .card-text {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 16px;
  }
  .card-header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding-block: 12px;
    padding-inline: 16px 4px;
  }
  .card-header h3 {
    font: var(--md-sys-typescale-title-medium);
    letter-spacing: var(--md-sys-typescale-title-medium-tracking);
  }
  .card-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
</style>`;

const cards = (content: unknown, style = '') =>
  html`${styles}
    <div class="cards" style=${style}>${content}</div>`;

const toggleSaved = (event: Event) => {
  event.stopPropagation(); // Not the action of the card.
};

const expand = async (event: Event) => {
  const card = event.currentTarget as M3eCard;
  const stack = card.parentElement!;
  const more = card.querySelector<HTMLElement>('.more')!;
  const open = more.hidden;
  // The card grows, and what is below makes room.
  await animateLayout(stack, () => {
    more.hidden = !open;
    card.ariaExpanded = String(open);
  });
  if (open) {
    for (const child of more.children) {
      animate(child, { opacity: [0, 1] }, { spring: 'default-effects', essential: true });
    }
  }
};

/** The card becomes its page, and the page becomes the card again. The picture goes along. */
const togglePage = async (event: Event) => {
  const screen = (event.currentTarget as Element).closest<HTMLElement>('.screen')!;
  const card = screen.querySelector('m3e-card')!;
  const detail = screen.querySelector<HTMLElement>('.detail')!;
  const open = detail.hidden;
  await animateLayout(
    screen,
    () => {
      detail.hidden = !open;
      card.style.visibility = open ? 'hidden' : '';
    },
    { items: '[data-layout-id]' },
  );
  (open ? detail.querySelector<HTMLElement>('m3e-icon-button')! : card).focus();
};

/** Pick a card up, and let the others make room for it. */
const carry = (event: PointerEvent) => {
  const card = (event.target as Element).closest('m3e-card');
  const grid = event.currentTarget as HTMLElement;
  if (!card || event.button || (event.target as Element).closest('m3e-icon-button')) return;
  const { clientX, clientY, pointerId } = event;
  // It may still be on its way from the last time.
  const [dx = 0, dy = 0] = getComputedStyle(card)
    .translate.split(' ')
    .map((v) => parseFloat(v) || 0);
  const home = { x: card.offsetLeft + dx, y: card.offsetTop + dy };
  const place = (move: PointerEvent) => {
    const x = move.clientX - clientX + home.x - card.offsetLeft;
    const y = move.clientY - clientY + home.y - card.offsetTop;
    card.style.translate = `${x}px ${y}px`;
  };
  const move = (moved: PointerEvent) => {
    if (!card.dragged) {
      if (Math.hypot(moved.clientX - clientX, moved.clientY - clientY) < 6) return;
      card.dragged = true;
      for (const settling of card.getAnimations()) settling.cancel();
      grid.setPointerCapture(pointerId);
    }
    const others = [...grid.querySelectorAll('m3e-card')];
    const over = others.find((other) => {
      const x = moved.clientX - grid.getBoundingClientRect().left + grid.offsetLeft;
      const y = moved.clientY - grid.getBoundingClientRect().top + grid.offsetTop;
      const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = other;
      return x > left && x < left + offsetWidth && y > top && y < top + offsetHeight;
    });
    if (over && over !== card) {
      const forward = others.indexOf(over) > others.indexOf(card);
      over[forward ? 'after' : 'before'](card);
    }
    place(moved);
  };
  const drop = () => {
    grid.removeEventListener('pointermove', move);
    if (!card.dragged) return;
    const { translate } = card.style;
    card.style.translate = '';
    card.dragged = false;
    card.style.zIndex = '1'; // Above the others, until it is in its place.
    void animate(card, { translate: [translate, '0px 0px'] }).finished.then(() => {
      card.style.zIndex = '';
    });
  };
  grid.addEventListener('pointermove', move);
  grid.addEventListener('pointerup', drop, { once: true });
  grid.addEventListener('pointercancel', drop, { once: true });
};

/** The same with a single tap or by keyboard. */
const moveBy = (event: Event, by: -1 | 1) => {
  const card = (event.currentTarget as Element).closest('m3e-card')!;
  const other = by < 0 ? card.previousElementSibling : card.nextElementSibling;
  if (other) other[by < 0 ? 'before' : 'after'](card);
};

const arrange = (event: Event) => {
  const board = (event.currentTarget as Element).parentElement!.querySelector<HTMLElement>(
    '.board',
  )!;
  void animateLayout(board, () => board.classList.toggle('rows'), {
    items: 'm3e-card, img, .card-text',
  });
};

const SHOWS = [
  ['Tide', 'Thu · 10:00 PM'],
  ['Low Sun', 'Fri · 9:30 PM'],
  ['Evergreen', 'Sat · 7:30 PM'],
  ['Violet', 'Sun · 11:00 PM'],
];

const stacked = (variant: (typeof VARIANTS)[number], i: number): TemplateResult => html`
  <m3e-card variant=${variant} style="inline-size:300px">
    <div class="card-header">
      <m3e-avatar src=${portrait(i)}></m3e-avatar>
      <div style="flex:1">
        <h3>${['Ines Villanueva', 'Oli Ortega', 'Selen Zeynep'][i]}</h3>
        ${['Two days ago', 'Yesterday', 'Just now'][i]}
      </div>
      <m3e-icon-button variant="standard" aria-label="More options">
        <m3e-icon>more_vert</m3e-icon>
      </m3e-icon-button>
    </div>
    <img src=${landscape(i)} alt="" style="block-size:188px" />
    <div class="card-text">
      <div>
        <h3>${['Up the valley', 'Down to the coast', 'Over the dunes'][i]}</h3>
        <p>${['14 km, 5 hours', '9 km, 3 hours', '6 km, 2 hours'][i]}</p>
      </div>
      <p>An easy path with a place to rest halfway. Take enough water with you.</p>
      <div class="card-actions">
        <m3e-button variant="outlined">Map</m3e-button>
        <m3e-button>Join</m3e-button>
      </div>
    </div>
  </m3e-card>
`;

export default page({
  title: 'Card',
  tags: ['m3e-card'],
  group: 'Containment',
  summary:
    'Content and actions about one subject, in one container. Text that spacing or a divider can organise needs no card.',
  spec: 'https://m3.material.io/components/cards/overview',
  demos: [
    {
      title: 'Outlined, elevated and filled',
      text: 'The card is a container for whatever is in it: it has no role, takes no focus and does not react to the pointer.',
      hideCode: true,
      content: () => cards(VARIANTS.map(stacked)),
    },
    {
      title: 'Horizontal',
      hideCode: true,
      content: () =>
        cards(
          VARIANTS.map(
            (variant, i) => html`
              <m3e-card variant=${variant} style="inline-size:300px">
                <div style="display:flex;block-size:80px">
                  <div class="card-header" style="flex:1;padding:16px">
                    <m3e-avatar>${'ABC'[i]}</m3e-avatar>
                    <div>
                      <h3>${['Aurora', 'Bergen', 'Cabin'][i]}</h3>
                      ${['12 photos', '48 photos', '7 photos'][i]}
                    </div>
                  </div>
                  <img src=${landscape(i + 3)} alt="" style="inline-size:80px;object-fit:cover" />
                </div>
              </m3e-card>
            `,
          ),
        ),
    },
    {
      title: 'One action',
      text: 'With interactive or href the whole card is a button or a link, with hover, ripple and focus ring. It has no other controls inside.',
      content: () => html`
        ${cards(html`
          <m3e-card variant="outlined" interactive style="inline-size:200px">
            <img src=${landscape(5)} alt="" style="block-size:120px" />
            <div class="card-text">
              <div>
                <h3>Glass Souls</h3>
                <p>From your recent favourites</p>
              </div>
            </div>
          </m3e-card>
          <m3e-card href="#card" style="inline-size:200px">
            <img src=${landscape(6)} alt="" style="block-size:120px" />
            <div class="card-text">
              <div>
                <h3>Desert Radio</h3>
                <p>A link to its page</p>
              </div>
            </div>
          </m3e-card>
          <m3e-card variant="filled" interactive style="inline-size:200px;--m3e-card-padding:16px">
            <h3>Only text</h3>
            <p style="margin-block-start:32px">
              With --m3e-card-padding text keeps its distance from the edges.
            </p>
          </m3e-card>
        `)}
      `,
    },
    {
      title: 'An action and controls',
      text: 'Better avoid it. Where you need it, the action of the card and the controls in it stay apart, for the pointer, for the keyboard and for screen readers.',
      content: () =>
        cards(html`
          <m3e-card variant="outlined" interactive style="inline-size:240px">
            <img src=${landscape(7)} alt="" style="block-size:140px" />
            <div class="card-header">
              <div style="flex:1">
                <h3>Morning walk</h3>
                32 minutes
              </div>
              <m3e-icon-button
                variant="standard"
                toggle
                aria-label="Favourite"
                @click=${toggleSaved}
              >
                <m3e-icon>favorite</m3e-icon>
              </m3e-icon-button>
            </div>
          </m3e-card>
        `),
    },
    {
      title: 'Dragged and disabled',
      hideCode: true,
      content: () =>
        cards(
          [
            ...VARIANTS.map((variant) => ({ variant, label: 'Dragged', dragged: true })),
            ...VARIANTS.map((variant) => ({ variant, label: 'Disabled', disabled: true })),
          ].map(
            ({ variant, label, ...state }) => html`
              <m3e-card
                variant=${variant}
                interactive
                ?dragged=${'dragged' in state}
                ?disabled=${'disabled' in state}
                style="inline-size:132px;block-size:80px;margin:4px;--m3e-card-padding:16px"
              >
                <span style="margin-block-start:auto">${label}</span>
              </m3e-card>
            `,
          ),
        ),
    },
    {
      title: 'Expand in place',
      text: 'A card shows more by growing, never by scrolling inside. With animateLayout() everything around it makes room.',
      content: () =>
        cards(
          html`
            <m3e-card variant="filled" interactive aria-expanded="false" @click=${expand}>
              <img
                src=${portrait(2)}
                alt=""
                style="block-size:160px;border-radius:12px;background:#f2b5a7;object-fit:contain"
              />
              <div class="card-text" style="gap:16px">
                <div>
                  <h3>Ana Russo</h3>
                  <p>Sibling</p>
                </div>
                <div class="more" hidden>
                  <p style="display:flex;align-items:center;gap:16px;padding-block:8px">
                    <m3e-icon>call</m3e-icon>(650) 555-1234
                  </p>
                  <p style="display:flex;align-items:center;gap:16px;padding-block:8px">
                    <m3e-icon>mail</m3e-icon>hey@anarusso.com
                  </p>
                </div>
              </div>
            </m3e-card>
            <m3e-card variant="filled" style="--m3e-card-padding:16px">
              <h3>Shared album</h3>
              <p>24 photos from last summer</p>
            </m3e-card>
          `,
          'flex-direction:column;flex-wrap:nowrap;align-items:stretch;inline-size:300px;min-block-size:440px',
        ),
    },
    {
      title: 'From a card to its page',
      text: 'The container transform, for the special moments. The card and the page have the same data-layout-id, and so do their pictures: with animateLayout() one becomes the other, and it can turn around at any time.',
      content: () => html`
        ${styles}
        <div
          class="screen cards"
          style="position:relative;overflow:clip;inline-size:360px;block-size:520px;border-radius:28px;background:var(--md-sys-color-surface);outline:1px solid var(--md-sys-color-outline-variant)"
        >
          <div style="padding:16px;inline-size:100%">
            <h3 style="font:var(--md-sys-typescale-title-large);margin-block:16px">Welcome back</h3>
            <m3e-card interactive data-layout-id="album" @click=${togglePage}>
              <img src=${landscape(4)} alt="" data-layout-id="cover" style="block-size:140px" />
              <div class="card-text" data-layout-id="about">
                <div>
                  <h3>Listen to Glass Souls</h3>
                  <p>From your recent favourites</p>
                </div>
              </div>
            </m3e-card>
          </div>
          <div
            class="detail"
            data-layout-id="album"
            hidden
            style="position:absolute;inset:0;background:var(--md-sys-color-surface)"
          >
            <img
              src=${landscape(4)}
              alt=""
              data-layout-id="cover"
              style="display:block;inline-size:100%;block-size:260px;object-fit:cover"
            />
            <m3e-icon-button
              variant="tonal"
              aria-label="Back"
              style="position:absolute;inset:16px auto auto 16px"
              @click=${togglePage}
            >
              <m3e-icon>arrow_back</m3e-icon>
            </m3e-icon-button>
            <div class="card-text" data-layout-id="about" style="gap:16px">
              <div style="display:flex;align-items:center;gap:8px">
                <h3 style="flex:1;font:var(--md-sys-typescale-title-large)">
                  Glass Souls’ Biggest Hits
                </h3>
                <m3e-button><m3e-icon slot="icon">play_arrow</m3e-icon>Play</m3e-button>
              </div>
              <div>
                <h3>Fragile</h3>
                <p>Glass Souls</p>
              </div>
              <m3e-divider></m3e-divider>
              <div>
                <h3>Northern Line</h3>
                <p>Glass Souls</p>
              </div>
            </div>
          </div>
        </div>
      `,
    },
    {
      title: 'Swipe',
      text: 'The card moves as one piece and uncovers a single action. A long swipe runs it. The action needs a second way, such as a menu.',
      content: () =>
        cards(html`
          <m3e-card variant="outlined" style="inline-size:240px">
            <img src=${landscape(3)} alt="" draggable="false" style="block-size:160px" />
            <div class="card-text">
              <div>
                <h3>World Impact</h3>
                <p>30 MB</p>
              </div>
            </div>
            <m3e-icon-button slot="swipe-action" variant="standard" toggle aria-label="Favourite">
              <m3e-icon>favorite</m3e-icon>
            </m3e-icon-button>
          </m3e-card>
          <m3e-card variant="outlined" revealed style="inline-size:240px">
            <img src=${landscape(1)} alt="" draggable="false" style="block-size:160px" />
            <div class="card-text">
              <div>
                <h3>Quiet Harbour</h3>
                <p>18 MB</p>
              </div>
            </div>
            <m3e-icon-button
              slot="swipe-action"
              variant="standard"
              toggle
              selected
              aria-label="Favourite"
            >
              <m3e-icon>favorite</m3e-icon>
            </m3e-icon-button>
          </m3e-card>
        `),
    },
    {
      title: 'Pick up and move',
      text: 'The dragged card floats above the others, and they make room with autoLayout(). The menu does the same with single taps and by keyboard.',
      hideCode: true,
      content: () => html`
        ${styles}
        <div
          class="cards"
          style="display:grid;grid-template-columns:repeat(2,176px);touch-action:pan-y"
          @pointerdown=${carry}
          @dragstart=${(event: Event) => event.preventDefault()}
          ${ref((grid) => grid && autoLayout(grid as HTMLElement))}
        >
          ${SHOWS.map(
            ([title, time], i) => html`
              <m3e-card variant="filled" style="cursor:grab;user-select:none">
                <img src=${landscape(i + 4)} alt="" style="block-size:112px" />
                <div class="card-header" style="gap:0;padding-block:8px">
                  <div style="flex:1">
                    <h3>${title}</h3>
                    ${time}
                  </div>
                  <m3e-icon-button
                    id="show-${i}"
                    variant="standard"
                    width="narrow"
                    aria-label="Move ${title}"
                  >
                    <m3e-icon>more_vert</m3e-icon>
                  </m3e-icon-button>
                  <m3e-menu anchor="show-${i}">
                    <m3e-menu-item @click=${(event: Event) => moveBy(event, -1)}>
                      Move back
                    </m3e-menu-item>
                    <m3e-menu-item @click=${(event: Event) => moveBy(event, 1)}>
                      Move forward
                    </m3e-menu-item>
                  </m3e-menu>
                </div>
              </m3e-card>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Grid and rows',
      text: 'The same cards for different widths. animateLayout() connects the two layouts.',
      hideCode: true,
      content: () => html`
        ${styles}
        <style>
          .board {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin-block-start: 16px;
            inline-size: 600px;
            max-inline-size: 100%;
          }
          .board img {
            position: relative;
            z-index: 1;
            block-size: 140px;
            inline-size: 100%;
          }
          .board.rows {
            grid-template-columns: 1fr;
          }
          .board.rows .inner {
            display: flex;
          }
          .board.rows .card-text {
            flex: 1;
          }
          .board.rows img {
            block-size: 80px;
            inline-size: 80px;
          }
        </style>
        <div>
          <m3e-button variant="tonal" @click=${arrange}>Change the layout</m3e-button>
          <div class="board cards">
            ${[0, 1, 2].map(
              (i) => html`
                <m3e-card variant="outlined" interactive>
                  <div class="inner">
                    <img src=${landscape(i + 1)} alt="" style="display:block" />
                    <div class="card-text">
                      <div>
                        <h3>${['Bread', 'Soup', 'Salad'][i]}</h3>
                        <p>${['40 minutes', '25 minutes', '10 minutes'][i]}</p>
                      </div>
                    </div>
                  </div>
                </m3e-card>
              `,
            )}
          </div>
        </div>
      `,
    },
  ],
});
