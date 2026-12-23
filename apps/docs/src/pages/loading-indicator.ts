import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/loading-indicator';
import type { M3eLoadingIndicator } from 'lit-m3e/loading-indicator';
import { animate, animateLayout, transition } from 'lit-m3e/motion';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The button shrinks to a circle around the indicator, and widens again. */
async function scan(event: Event) {
  const button = event.currentTarget as HTMLElement;
  const [label, indicator] = button.querySelectorAll<HTMLElement>('span, m3e-loading-indicator');
  if (!indicator!.hidden) return;
  const swap = (busy: boolean) =>
    transition(button, ['width'], () => {
      label!.hidden = busy;
      indicator!.hidden = !busy;
      button.style.setProperty('--md-comp-button-medium-leading-space', busy ? '10px' : '');
      if (busy) button.setAttribute('aria-label', 'Scanning device');
      else button.removeAttribute('aria-label');
    });
  swap(true);
  animate(indicator!, { opacity: [0, 1] }, { spring: 'default-effects' });
  await wait(4000);
  swap(false);
  animate(label!, { opacity: [0, 1] }, { spring: 'default-effects' });
}

/** The content takes the place of the indicator. */
async function load(event: Event) {
  const demo = (event.currentTarget as HTMLElement).closest('.photos')!;
  const grid = demo.querySelector<HTMLElement>('.grid')!;
  const indicator = demo.querySelector<HTMLElement>('m3e-loading-indicator')!;
  if (!indicator.hidden) return;
  grid.style.visibility = 'hidden';
  indicator.hidden = false;
  await wait(2500);
  indicator.hidden = true;
  grid.style.visibility = '';
  [...grid.children].forEach((image, i) => {
    const options = { delay: i * 30 };
    animate(image, { scale: [0.8, 1] }, options);
    animate(image, { opacity: [0, 1] }, { ...options, spring: 'slow-effects' });
  });
}

const PULL = 96;
const mails = [
  { from: 'Noor, Elias', about: 'Boat trip on Saturday', face: 4 },
  { from: 'Library', about: 'Two books are ready for you', face: 2 },
  { from: 'Ida', about: 'Photos from the lake', face: 5 },
  { from: 'Leo', about: 'Can you bring the big tent?', face: 1 },
];

function pull(event: PointerEvent) {
  const list = event.currentTarget as HTMLElement;
  const indicator = list.querySelector<M3eLoadingIndicator>('m3e-loading-indicator')!;
  const content = list.querySelector<HTMLElement>('.mails')!;
  // While it loads there is nothing to pull.
  if (indicator.value === undefined || event.button) return;
  list.setPointerCapture(event.pointerId);
  const start = event.clientY;

  const place = (distance: number) => {
    // The further it goes, the harder it gets.
    const way = distance < PULL ? distance : PULL + (distance - PULL) * 0.2;
    content.style.translate = `0 ${way * 0.7}px`;
    indicator.style.translate = `0 ${way * 0.7 - 56}px`;
    indicator.value = Math.min(1, distance / PULL);
  };
  const move = (e: PointerEvent) => place(Math.max(0, e.clientY - start));
  const end = async (e: PointerEvent) => {
    list.removeEventListener('pointermove', move);
    const enough = e.type === 'pointerup' && indicator.value === 1;
    if (!enough) {
      const from = { list: content.style.translate, indicator: indicator.style.translate };
      place(0);
      animate(content, { translate: [from.list, '0 0'] });
      return;
    }
    transition(content, ['translate'], () => (content.style.translate = '0 0'));
    transition(indicator, ['translate'], () => (indicator.style.translate = '0 12px'));
    indicator.value = undefined;
    await wait(3000);
    animateLayout(content, () => content.prepend(content.lastElementChild!));
    await animate(indicator, { scale: ['1', '0'] }, { spring: 'fast-effects' }).finished;
    indicator.value = 0;
    indicator.style.translate = '0 -56px';
  };
  list.addEventListener('pointermove', move);
  list.addEventListener('pointerup', end, { once: true });
  list.addEventListener('pointercancel', end, { once: true });
}

export default page({
  title: 'Loading indicator',
  tags: ['m3e-loading-indicator'],
  group: 'Communication',
  summary:
    'A shape that keeps changing its form while something short is loading, between 200ms and five seconds. For longer waits there is progress.',
  spec: 'https://m3.material.io/components/loading-indicator/overview',
  demos: [
    {
      title: 'Default and contained',
      text: 'The container makes it stand out from other content.',
      content: () => html`
        <m3e-loading-indicator label="Loading messages"></m3e-loading-indicator>
        <m3e-loading-indicator contained label="Loading photos"></m3e-loading-indicator>
      `,
    },
    {
      title: 'Sizes',
      text: 'From 24px to 240px. Set the width.',
      content: () => html`
        ${[24, 48, 96, 160, 240].map(
          (size) => html`
            <m3e-loading-indicator
              ?contained=${size === 96 || size === 240}
              label="Loading map"
              style="width:${size}px"
            ></m3e-loading-indicator>
          `,
        )}
      `,
    },
    {
      title: 'In place of what loads',
      text: 'It sits in the middle of the empty space, and leaves as the content appears.',
      content: () => html`
        <div class="photos" style="display:grid;gap:16px;inline-size:min(480px,100%)">
          <div style="display:grid;place-items:center">
            <div
              class="grid"
              style="grid-area:1/1;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;inline-size:100%"
            >
              ${[1, 2, 3, 5, 6, 7].map(
                (n) => html`
                  <img
                    src=${landscape(n)}
                    alt="Holiday picture ${n}"
                    style="inline-size:100%;aspect-ratio:1;object-fit:cover;border-radius:16px"
                  />
                `,
              )}
            </div>
            <m3e-loading-indicator
              hidden
              label="Loading holiday pictures"
              style="grid-area:1/1"
            ></m3e-loading-indicator>
          </div>
          <m3e-button variant="tonal" style="justify-self:start" @click=${load}>
            Load again
          </m3e-button>
        </div>
      `,
    },
    {
      title: 'In a button',
      text: 'The button becomes a circle around the indicator, which has the colour of its label.',
      content: () => html`
        <m3e-button
          size="m"
          @click=${scan}
          style="--md-comp-loading-indicator-active-indicator-color:currentColor"
        >
          <span>Scan device</span>
          <m3e-loading-indicator hidden label="Scanning" style="width:36px"></m3e-loading-indicator>
        </m3e-button>
      `,
    },
    {
      title: 'On a picture',
      content: () => html`
        <div
          style="display:grid;place-items:center;inline-size:min(360px,100%);aspect-ratio:3/2;border-radius:28px;background:0 100%/170% url('${landscape(
            4,
          )}')"
        >
          <m3e-loading-indicator contained label="Loading full picture"></m3e-loading-indicator>
        </div>
      `,
    },
    {
      title: 'Pull to refresh',
      text: 'Drag the list down. With a value the indicator follows the finger. Released far enough, the value goes away and the loop goes on from there. Always offer a button for it too.',
      content: () => html`
        <div
          @pointerdown=${pull}
          style="position:relative;inline-size:min(360px,100%);block-size:340px;padding:16px;border-radius:28px;overflow:hidden;background:var(--md-sys-color-surface-container);touch-action:pan-x;user-select:none;cursor:grab"
        >
          <m3e-loading-indicator
            contained
            value="0"
            label="Refreshing mail"
            style="position:absolute;inset-block-start:0;inset-inline-start:calc(50% - 24px);z-index:1;translate:0 -56px"
          ></m3e-loading-indicator>
          <div class="mails" style="display:grid;gap:4px">
            ${mails.map(
              ({ from, about, face }) => html`
                <div
                  style="display:flex;gap:16px;align-items:center;padding:12px 16px;border-radius:16px;background:var(--md-sys-color-surface)"
                >
                  <img
                    src=${portrait(face)}
                    alt=""
                    draggable="false"
                    style="inline-size:40px;aspect-ratio:1;object-fit:cover;border-radius:50%"
                  />
                  <div>
                    <div style="font:var(--md-sys-typescale-title-small)">${from}</div>
                    <div style="font:var(--md-sys-typescale-body-medium)">${about}</div>
                  </div>
                </div>
              `,
            )}
          </div>
        </div>
      `,
    },
  ],
});
