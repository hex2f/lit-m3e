import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/progress';
import type { M3eCircularProgress, M3eLinearProgress } from 'lit-m3e/progress';
import { landscape } from '../art.js';
import { page } from '../page.js';

type Progress = M3eLinearProgress | M3eCircularProgress;

const values = [0, 0.01, 0.1, 0.3, 0.6, 0.9, 1];
const kinds = [
  { name: 'Flat', wavy: false, thickness: 4 },
  { name: 'Flat, 8px', wavy: false, thickness: 8 },
  { name: 'Wavy', wavy: true, thickness: 4 },
  { name: 'Wavy, 8px', wavy: true, thickness: 8 },
];

const label = 'font:var(--md-sys-typescale-label-medium)';
const muted = 'color:var(--md-sys-color-on-surface-variant)';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const all = (event: Event) => [
  ...(event.currentTarget as HTMLElement)
    .closest('.stack')!
    .querySelectorAll<Progress>('m3e-linear-progress, m3e-circular-progress'),
];

const set = (value?: number) => (event: Event) => {
  for (const progress of all(event)) progress.value = value;
};

/** A process of unknown length whose progress becomes known after a while. */
async function open(event: Event) {
  const card = (event.currentTarget as HTMLElement).closest<HTMLElement>('.article')!;
  const progress = card.querySelector('m3e-linear-progress')!;
  const picture = card.querySelector('img')!;
  if (!progress.hidden) return;
  picture.style.opacity = '0';
  progress.value = undefined;
  progress.hidden = false;
  await wait(2600);
  for (const value of [0.08, 0.22, 0.31, 0.58, 0.66, 0.87, 1]) {
    progress.value = value;
    await wait(380);
  }
  await wait(500);
  progress.hidden = true;
  picture.style.opacity = '1';
}

async function save(event: Event) {
  const button = event.currentTarget as HTMLElement & { disabled: boolean };
  const text = button.querySelector<HTMLElement>('span')!;
  const ring = button.querySelector<M3eCircularProgress>('m3e-circular-progress')!;
  if (!ring.hidden) return;
  // The words stay in place without being seen, so that the button keeps its size.
  text.style.visibility = 'hidden';
  ring.hidden = false;
  await wait(3200);
  ring.hidden = true;
  text.style.visibility = '';
  text.textContent = text.textContent!.trim() === 'Download' ? 'Delete episode' : 'Download';
}

export default page({
  title: 'Progress',
  tags: ['m3e-linear-progress', 'm3e-circular-progress'],
  group: 'Communication',
  summary:
    'A line or a ring for waits of more than five seconds. It shows how far a process is, or that it is still running.',
  spec: 'https://m3.material.io/components/progress-indicators/overview',
  demos: [
    {
      title: 'Linear',
      text: 'At 1% the active part is a dot. The wave is flat near both ends.',
      content: () => html`
        <div
          style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:32px;inline-size:100%"
        >
          ${kinds.map(
            ({ name, wavy, thickness }) => html`
              <div style="display:grid;gap:20px;align-content:start">
                <span style=${label}>${name}</span>
                ${values.map(
                  (value) => html`
                    <m3e-linear-progress
                      value=${value}
                      ?wavy=${wavy}
                      thickness=${thickness}
                      label="Loading news article"
                    ></m3e-linear-progress>
                  `,
                )}
              </div>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Linear, indeterminate',
      text: 'Without a value. It runs until the length of the process is known, or until it is done.',
      content: () => html`
        <div style="display:grid;gap:32px;inline-size:100%">
          ${kinds.map(
            ({ wavy, thickness }) => html`
              <m3e-linear-progress
                ?wavy=${wavy}
                thickness=${thickness}
                label="Looking for updates"
              ></m3e-linear-progress>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Circular',
      content: () => html`
        <div style="display:grid;gap:20px">
          ${kinds.map(
            ({ wavy, thickness }) => html`
              <div class="row" style="gap:20px;min-block-size:52px">
                ${values.map(
                  (value) => html`
                    <m3e-circular-progress
                      value=${value}
                      ?wavy=${wavy}
                      thickness=${thickness}
                      label="Uploading photos"
                    ></m3e-circular-progress>
                  `,
                )}
              </div>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Circular, indeterminate',
      content: () => html`
        ${kinds.map(
          ({ wavy, thickness }) => html`
            <m3e-circular-progress
              ?wavy=${wavy}
              thickness=${thickness}
              label="Loading comments"
            ></m3e-circular-progress>
          `,
        )}
      `,
    },
    {
      title: 'From one value to another',
      text: 'Values move on the spring of the theme. Change them while they move, or take the value away.',
      content: () => html`
        <div class="stack" style="display:grid;gap:28px;inline-size:100%">
          <div class="row">
            <m3e-button variant="tonal" @click=${set(0)}>0%</m3e-button>
            <m3e-button variant="tonal" @click=${set(0.2)}>20%</m3e-button>
            <m3e-button variant="tonal" @click=${set(0.7)}>70%</m3e-button>
            <m3e-button variant="tonal" @click=${set(1)}>100%</m3e-button>
            <m3e-button variant="outlined" @click=${set()}>Unknown</m3e-button>
          </div>
          <m3e-linear-progress value="0.2" label="Installing update"></m3e-linear-progress>
          <m3e-linear-progress
            value="0.2"
            wavy
            thickness="8"
            label="Installing update"
          ></m3e-linear-progress>
          <div class="row" style="gap:28px">
            <m3e-circular-progress value="0.2" label="Installing update"></m3e-circular-progress>
            <m3e-circular-progress
              value="0.2"
              wavy
              label="Installing update"
              style="width:96px"
            ></m3e-circular-progress>
          </div>
        </div>
      `,
    },
    {
      title: 'On a card',
      text: 'The line sits on the edge of what is loading. It is indeterminate first, and goes over to the value once the size of the download is known.',
      content: () => html`
        <div
          class="article"
          style="position:relative;inline-size:min(360px,100%);border-radius:12px;overflow:hidden;background:var(--md-sys-color-surface-container-highest)"
        >
          <img
            src=${landscape(5)}
            alt="A lake between mountains"
            style="display:block;inline-size:100%;aspect-ratio:2;object-fit:cover;transition:opacity .3s"
          />
          <m3e-linear-progress
            hidden
            wavy
            label="Loading picture of the lake"
            style="position:absolute;inset:4px 4px auto"
          ></m3e-linear-progress>
          <div style="display:grid;gap:8px;padding:16px">
            <span style="font:var(--md-sys-typescale-title-medium)">A week at the lake</span>
            <span style="font:var(--md-sys-typescale-body-medium);${muted}">
              Three quiet places to stay, and the best path around the water.
            </span>
            <m3e-button variant="filled" style="justify-self:end" @click=${open}>
              Load again
            </m3e-button>
          </div>
        </div>
      `,
    },
    {
      title: 'In a button',
      text: 'With plain the ring takes the colour of the label and has no track. The button keeps its size.',
      content: () => html`
        <m3e-button variant="filled" @click=${save}>
          <span style="display:grid;place-items:center">
            <span style="grid-area:1/1">Download</span>
            <m3e-circular-progress
              hidden
              plain
              label="Downloading episode"
              style="grid-area:1/1"
            ></m3e-circular-progress>
          </span>
        </m3e-button>
        <m3e-button variant="tonal">
          <m3e-circular-progress plain label="Saving"></m3e-circular-progress>
        </m3e-button>
        <m3e-button variant="outlined">
          <m3e-circular-progress plain value="0.6" label="Saving"></m3e-circular-progress>
        </m3e-button>
      `,
    },
    {
      title: 'Sizes',
      text: 'From 24px to 240px. The wave keeps its proportions.',
      content: () => html`
        ${[24, 32, 64, 120, 240].map(
          (size) => html`
            <m3e-circular-progress
              value="0.65"
              wavy
              thickness=${size > 200 ? 12 : size > 100 ? 8 : size < 30 ? 3 : 4}
              label="Backing up"
              style="width:${size}px"
            ></m3e-circular-progress>
          `,
        )}
      `,
    },
  ],
});
