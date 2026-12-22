import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/carousel';
import type { M3eCarousel } from 'lit-m3e/carousel';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const TRIPS = [
  ['Evening light', '12 photos'],
  ['North coast', '48 photos'],
  ['Red valley', '9 photos'],
  ['Pine hills', '31 photos'],
  ['Night train', '6 photos'],
  ['Snow days', '17 photos'],
  ['Dry season', '22 photos'],
  ['Lake house', '40 photos'],
] as const;

const FILMS = ['The Long Tide', 'Harbour Lights', 'Salt Road', 'Winter Garden', 'Low Season'];

const styles = html`<style>
  .phone {
    inline-size: 412px;
    max-inline-size: 100%;
  }
  .wide {
    inline-size: 100%;
  }
  .show-all {
    display: flex;
    justify-content: flex-end;
    padding: 4px 4px 0;
  }
  .carousel-header {
    display: flex;
    align-items: center;
    padding-inline-start: 16px;
  }
  .carousel-header h3 {
    margin: 0;
    font: var(--md-sys-typescale-title-large);
  }
</style>`;

const item = (i: number, width?: number) => html`
  <m3e-carousel-item interactive label=${TRIPS[i]![0]} supporting-text=${TRIPS[i]![1]}>
    <img src=${landscape(i, width)} alt="" />
  </m3e-carousel-item>
`;

/** The buttons follow the carousel, and the carousel follows them. */
const update = (section: HTMLElement) => {
  const carousel = section.querySelector<M3eCarousel>('m3e-carousel')!;
  const [previous, next] = section.querySelectorAll('m3e-icon-button');
  previous!.softDisabled = carousel.index === 0;
  next!.softDisabled = carousel.atEnd;
};

const step = (event: Event, by: 'next' | 'previous') => {
  const section = (event.currentTarget as HTMLElement).closest<HTMLElement>('section')!;
  section.querySelector<M3eCarousel>('m3e-carousel')![by]();
  update(section);
};

export default page({
  title: 'Carousel',
  tags: ['m3e-carousel', 'm3e-carousel-item'],
  group: 'Containment',
  summary:
    'A row of pictures to scroll through, with a hint at what comes next. For browsing, not for things that people have to find.',
  spec: 'https://m3.material.io/components/carousel/overview',
  demos: [
    {
      title: 'Multi-browse',
      text: 'Large, medium and small items, to look through many at once. Offer all of them on a page of their own, too, with a button below.',
      content: () => html`
        ${styles}
        <div class="phone">
          <m3e-carousel aria-label="Trips">${TRIPS.map((_, i) => item(i))}</m3e-carousel>
          <div class="show-all"><m3e-button variant="text">Show all</m3e-button></div>
        </div>
      `,
    },
    {
      title: 'On larger screens',
      text: 'More large items are visible. `item-size` limits their width, and so decides how many there are.',
      layout: 'column',
      content: () => html`
        ${styles}
        <div class="wide">
          <m3e-carousel aria-label="Trips">${TRIPS.map((_, i) => item(i))}</m3e-carousel>
        </div>
        <div class="wide">
          <m3e-carousel aria-label="Faces" item-size="120">
            ${TRIPS.map(
              (_, i) => html`
                <m3e-carousel-item
                  ><img src=${portrait(i)} alt="Portrait ${i + 1}"
                /></m3e-carousel-item>
              `,
            )}
          </m3e-carousel>
        </div>
      `,
    },
    {
      title: 'Hero',
      text: 'One picture gets the attention, and a small one shows what is next. A flick moves by one.',
      content: () => html`
        ${styles}
        <div class="phone">
          <m3e-carousel layout="hero" aria-label="New films">
            ${FILMS.map(
              (film, i) => html`
                <m3e-carousel-item href="#${i}" label=${film}>
                  <img src=${landscape(i + 2)} alt="" />
                </m3e-carousel-item>
              `,
            )}
          </m3e-carousel>
        </div>
      `,
    },
    {
      title: 'Centred hero',
      text: 'With `centered` the item before it is visible, too. All layouts can be centred.',
      content: () => html`
        ${styles}
        <div class="phone">
          <m3e-carousel layout="hero" centered index="1" aria-label="New films">
            ${FILMS.map(
              (film, i) => html`
                <m3e-carousel-item interactive label=${film}>
                  <img src=${landscape(i + 1)} alt="" />
                </m3e-carousel-item>
              `,
            )}
          </m3e-carousel>
        </div>
      `,
    },
    {
      title: 'Uncontained',
      text: 'Items keep their size and can stop anywhere, so there is room for more text. Add `snap` to let them stop at the start.',
      content: () => html`
        ${styles}
        <style>
          .below {
            padding: 8px 8px 0;
            font: var(--md-sys-typescale-body-medium);
            color: var(--md-sys-color-on-surface-variant);
          }
          .below strong {
            display: block;
            font: var(--md-sys-typescale-title-small);
            color: var(--md-sys-color-on-surface);
          }
        </style>
        <div class="phone">
          <m3e-carousel
            layout="uncontained"
            aria-label="Walks"
            style="--m3e-carousel-item-height:248px"
          >
            ${TRIPS.map(
              ([name], i) => html`
                <m3e-carousel-item interactive aria-label=${name}>
                  <img src=${landscape(i)} alt="" />
                  <div slot="below" class="below">
                    <strong>${name}</strong>
                    ${4 + i} km, ${i % 2 ? 'steep' : 'easy'}
                  </div>
                </m3e-carousel-item>
              `,
            )}
          </m3e-carousel>
        </div>
      `,
    },
    {
      title: 'Different widths',
      text: 'Each item has the shape of its picture, with `ratio`.',
      content: () => html`
        ${styles}
        <div class="phone">
          <m3e-carousel layout="uncontained" aria-label="Prints">
            ${(
              [
                [16, 9],
                [4, 3],
                [1, 1],
                [3, 4],
                [9, 16],
                [4, 3],
              ] as const
            ).map(
              ([width, height], i) => html`
                <m3e-carousel-item interactive ratio="${width}/${height}">
                  <img src=${landscape(i + 1, (480 * width) / height)} alt=${TRIPS[i + 1]![0]} />
                </m3e-carousel-item>
              `,
            )}
          </m3e-carousel>
        </div>
      `,
    },
    {
      title: 'Full screen',
      text: 'One item at a time, from edge to edge, scrolled vertically. Buttons and more text go into the `content` slot.',
      content: () => html`
        <style>
          .full-screen {
            inline-size: 300px;
            block-size: 560px;
            border-radius: 28px;
            overflow: hidden;
          }
          .story {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            inline-size: 100%;
          }
          .story h3 {
            margin: 0;
            font: var(--md-sys-typescale-headline-small);
          }
        </style>
        <div class="full-screen">
          <m3e-carousel layout="full-screen" aria-label="Stories">
            ${TRIPS.slice(0, 5).map(
              ([name], i) => html`
                <m3e-carousel-item aria-label=${name}>
                  <img src=${landscape(i + 3, 300, 560)} alt="" />
                  <div slot="content" class="story">
                    <h3>${name}</h3>
                    <m3e-icon-button variant="tonal" toggle aria-label="Save ${name}">
                      <m3e-icon>favorite</m3e-icon>
                    </m3e-icon-button>
                  </div>
                </m3e-carousel-item>
              `,
            )}
          </m3e-carousel>
        </div>
      `,
    },
    {
      title: 'Buttons',
      text: 'With a header, an arrow next to it opens the page with all items. Other buttons go above or below the carousel, not on it and not beside it.',
      content: () => html`
        ${styles}
        <section class="phone" aria-label="Recent trips">
          <div class="carousel-header">
            <h3 id="recent">Recent trips</h3>
            <div style="flex:1"></div>
            <m3e-icon-button
              variant="standard"
              aria-label="Previous"
              soft-disabled
              @click=${(event: Event) => step(event, 'previous')}
            >
              <m3e-icon>arrow_back</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button
              variant="standard"
              aria-label="Next"
              @click=${(event: Event) => step(event, 'next')}
            >
              <m3e-icon>arrow_forward</m3e-icon>
            </m3e-icon-button>
          </div>
          <m3e-carousel
            aria-labelledby="recent"
            @change=${(event: Event) =>
              update((event.currentTarget as HTMLElement).closest('section')!)}
          >
            ${TRIPS.slice(0, 6).map((_, i) => item(i))}
          </m3e-carousel>
        </section>
      `,
    },
    {
      title: 'Outline and disabled',
      text: 'An outline helps pictures that look like the background.',
      content: () => html`
        ${styles}
        <div class="phone">
          <m3e-carousel aria-label="Plans">
            <m3e-carousel-item interactive outlined label="Floor plan">
              <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <path
                  d="M20 20h60v50H20zM50 20v24M50 54v16M50 44h30"
                  fill="none"
                  stroke="currentColor"
                />
              </svg>
            </m3e-carousel-item>
            <m3e-carousel-item interactive outlined disabled label="Garden">
              <img src=${landscape(3)} alt="" />
            </m3e-carousel-item>
            <m3e-carousel-item interactive outlined label="Roof">
              <img src=${landscape(5)} alt="" />
            </m3e-carousel-item>
            <m3e-carousel-item interactive outlined label="Street">
              <img src=${landscape(6)} alt="" />
            </m3e-carousel-item>
          </m3e-carousel>
        </div>
      `,
    },
  ],
});
