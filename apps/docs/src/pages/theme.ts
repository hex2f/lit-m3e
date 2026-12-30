import { html } from 'lit';
import 'lit-m3e/badge';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/card';
import 'lit-m3e/chip';
import 'lit-m3e/fab';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/progress';
import 'lit-m3e/switch';
import {
  applyTheme,
  clearTheme,
  colorRoles,
  type M3eTheme,
  type ThemeScheme,
  type ThemeVariant,
} from 'lit-m3e/theme';
import { landscape } from '../art.js';
import { page } from '../page.js';

const sources = [
  '#6750a4',
  '#b3261e',
  '#c25e00',
  '#7a7a00',
  '#146c2e',
  '#006a6a',
  '#0b57d0',
  '#c2185b',
];
const variants: ThemeVariant[] = [
  'tonal-spot',
  'neutral',
  'vibrant',
  'expressive',
  'fidelity',
  'content',
  'rainbow',
  'fruit-salad',
  'monochrome',
];
const words = (name: string) => name.replaceAll('-', ' ');

const surface =
  'box-sizing:border-box;padding:24px;border-radius:28px;background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface)';
const label = 'font:var(--md-sys-typescale-label-medium)';

/** A small screen that uses many roles. */
const trip = (seed: number) => html`
  <div style="${surface};display:grid;gap:16px;inline-size:328px">
    <div style="display:flex;align-items:center;gap:12px">
      <span style="flex:1;font:var(--md-sys-typescale-emphasized-title-large)"
        >Lofoten in March</span
      >
      <m3e-icon-button variant="standard" aria-label="Notifications">
        <m3e-icon>notifications</m3e-icon>
      </m3e-icon-button>
    </div>
    <img
      src=${landscape(seed)}
      alt="Mountains by the sea"
      style="inline-size:100%;block-size:132px;object-fit:cover;border-radius:20px"
    />
    <m3e-linear-progress value="0.6" wavy label="Packed"></m3e-linear-progress>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <m3e-chip selected>Skis</m3e-chip>
      <m3e-chip selected>Tent</m3e-chip>
      <m3e-chip>Camera</m3e-chip>
    </div>
    <label
      style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:16px;background:var(--md-sys-color-tertiary-container);color:var(--md-sys-color-on-tertiary-container);font:var(--md-sys-typescale-body-large)"
    >
      Share with Mia
      <m3e-switch checked></m3e-switch>
    </label>
    <div style="display:flex;gap:8px">
      <m3e-button>Book cabin</m3e-button>
      <m3e-button variant="tonal">Later</m3e-button>
    </div>
  </div>
`;

const stage = (event: Event) =>
  (event.currentTarget as HTMLElement).closest('.demo')!.querySelector('m3e-theme') as M3eTheme;

/** Take the colour of a swatch or of the colour field, and mark where it comes from. */
const pick = (event: Event) => {
  const picked = event.currentTarget as HTMLElement;
  const isOwn = picked instanceof HTMLInputElement;
  const color = isOwn ? picked.value : picked.ariaLabel!;
  stage(event).source = color;
  const group = picked.closest('[role=group]')!;
  for (const button of group.querySelectorAll('button'))
    button.ariaPressed = String(button === picked);
  const own = group.querySelector<HTMLElement>('.own')!;
  own.toggleAttribute('data-on', isOwn);
  if (isOwn) own.style.setProperty('--swatch', color);
};

const swatches = (roles: string[]) => html`
  <div style="display:flex;block-size:40px;border-radius:12px;overflow:clip">
    ${roles.map(
      (role) =>
        html`<span title=${role} style="flex:1;background:var(--md-sys-color-${role})"></span>`,
    )}
  </div>
`;

const songs = [
  ['Slow tide', 'Harbour Lights', landscape(1, 480, 480)],
  ['Ember season', 'Red Alder', landscape(6, 480, 480)],
  ['Violet hour', 'Nightjar', landscape(4, 480, 480)],
  ['Early train', 'June Hollis', landscape(2, 480, 480)],
] as const;
let song = 0;
const skip = (step: number) => (event: Event) => {
  song = (song + step + songs.length) % songs.length;
  const player = (event.currentTarget as HTMLElement).closest('m3e-theme')!;
  const [title, artist, cover] = songs[song]!;
  player.querySelector('img')!.src = cover;
  player.querySelector('[data-title]')!.textContent = title;
  player.querySelector('[data-artist]')!.textContent = artist;
};

export default page({
  title: 'Theme',
  tags: ['m3e-theme'],
  group: 'Foundation',
  summary:
    'Colours made from one colour or a picture, light and dark, contrast, motion and typefaces: for a part of the page with the element, for all of it with a function.',
  spec: 'https://m3.material.io/styles/color/system/overview',
  demos: [
    {
      title: 'One colour, a whole scheme',
      text: 'Choose a source, a variant and a scheme. Colours fade over.',
      content: () => html`
        <m3e-theme source="#6750a4" crossfade>${trip(5)}</m3e-theme>
        <div style="display:grid;gap:24px;flex:1;min-inline-size:280px">
          <div class="swatches" role="group" aria-label="Source">
            ${sources.map(
              (color, i) => html`
                <button
                  class="swatch"
                  style="--swatch:${color}"
                  aria-label=${color}
                  aria-pressed=${i === 0}
                  @click=${pick}
                ></button>
              `,
            )}
            <label class="swatch own" title="Own colour">
              <m3e-icon>colorize</m3e-icon>
              <input type="color" aria-label="Own colour" value="#6750a4" @input=${pick} />
            </label>
          </div>
          <m3e-chip-set selection="single" required aria-label="Variant">
            ${variants.map(
              (variant, i) => html`
                <m3e-chip
                  no-check
                  ?selected=${i === 0}
                  @change=${(event: Event) => (stage(event).variant = variant)}
                  >${words(variant)}</m3e-chip
                >
              `,
            )}
          </m3e-chip-set>
          <m3e-button-group
            variant="connected"
            selection="single"
            required
            size="xs"
            aria-label="Scheme"
          >
            ${(['light', 'dark', 'auto'] as ThemeScheme[]).map(
              (scheme) => html`
                <m3e-button
                  variant="tonal"
                  ?selected=${scheme === 'auto'}
                  @click=${(event: Event) => (stage(event).scheme = scheme)}
                  >${scheme}</m3e-button
                >
              `,
            )}
          </m3e-button-group>
        </div>
      `,
    },
    {
      title: 'Colours from a picture',
      text: 'With source="image" the first picture inside sets the tone, also when it changes. Keep it in view, so that people see where the colour comes from.',
      content: () => html`
        <m3e-theme source="image" variant="content" crossfade>
          <div
            style="display:grid;grid-template-columns:minmax(64px,128px) 1fr;align-items:center;gap:20px;box-sizing:border-box;inline-size:min(520px,100%);padding:20px;border-radius:32px;background:var(--md-sys-color-surface-container-highest);color:var(--md-sys-color-on-surface)"
          >
            <img
              src=${songs[0][2]}
              alt="Cover"
              style="inline-size:100%;aspect-ratio:1;border-radius:20px;object-fit:cover"
            />
            <div style="display:grid;gap:8px">
              <div>
                <div data-title style="font:var(--md-sys-typescale-emphasized-title-large)">
                  ${songs[0][0]}
                </div>
                <div
                  data-artist
                  style="font:var(--md-sys-typescale-body-medium);color:var(--md-sys-color-on-surface-variant)"
                >
                  ${songs[0][1]}
                </div>
              </div>
              <m3e-linear-progress value="0.4" wavy label="Played"></m3e-linear-progress>
              <div style="display:flex;align-items:center;gap:8px">
                <m3e-icon-button variant="standard" aria-label="Previous" @click=${skip(-1)}>
                  <m3e-icon>skip_previous</m3e-icon>
                </m3e-icon-button>
                <m3e-icon-button variant="filled" width="wide" aria-label="Play">
                  <m3e-icon>play_arrow</m3e-icon>
                </m3e-icon-button>
                <m3e-icon-button variant="standard" aria-label="Next" @click=${skip(1)}>
                  <m3e-icon>skip_next</m3e-icon>
                </m3e-icon-button>
              </div>
            </div>
          </div>
        </m3e-theme>
      `,
    },
    {
      title: 'Variants',
      text: 'The same source, used in nine ways.',
      content: () => html`
        <div
          style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;inline-size:100%"
        >
          ${variants.map(
            (variant) => html`
              <m3e-theme source="#0b57d0" variant=${variant}>
                <div style="${surface};display:grid;gap:12px;padding:16px;border-radius:20px">
                  <span style="font:var(--md-sys-typescale-title-medium)">${words(variant)}</span>
                  ${swatches(['primary', 'secondary', 'tertiary', 'error'])}
                  ${swatches([
                    'primary-container',
                    'secondary-container',
                    'tertiary-container',
                    'error-container',
                  ])}
                  ${swatches([
                    'surface-dim',
                    'surface-container-highest',
                    'surface-container-high',
                    'surface-container',
                    'surface-container-low',
                    'surface-container-lowest',
                  ])}
                </div>
              </m3e-theme>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Light and dark',
      text: 'A part of the page can have its own scheme. Without a source the colours stay the ones around it.',
      content: () => html`
        <m3e-theme scheme="light">${trip(1)}</m3e-theme>
        <m3e-theme scheme="dark">${trip(4)}</m3e-theme>
      `,
    },
    {
      title: 'Contrast',
      text: 'Standard, medium and high. Without the attribute the setting of the system counts.',
      content: () => html`
        ${(['standard', 'medium', 'high'] as const).map(
          (contrast) => html`
            <m3e-theme source="#146c2e" contrast=${contrast}>${trip(3)}</m3e-theme>
          `,
        )}
      `,
    },
    {
      title: 'Colours with a meaning',
      text: 'Success and warning in four roles each, moved a little towards the source, so that they fit in and still mean the same.',
      content: () => html`
        <m3e-theme source="#0b57d0" .custom=${{ success: '#1e8e3e', warning: '#f9ab00' }}>
          <div style="${surface};display:grid;gap:12px;inline-size:min(420px,100%)">
            ${[
              ['success', 'check_circle', 'Payment received'],
              ['warning', 'warning', 'Your card expires in May'],
              ['error', 'error', 'The last payment failed'],
            ].map(
              ([role, icon, text]) => html`
                <div
                  style="display:flex;align-items:center;gap:12px;padding:16px;border-radius:16px;background:var(--md-sys-color-${role}-container);color:var(--md-sys-color-on-${role}-container);font:var(--md-sys-typescale-body-large)"
                >
                  <span
                    style="display:grid;place-items:center;inline-size:40px;aspect-ratio:1;border-radius:50%;background:var(--md-sys-color-${role});color:var(--md-sys-color-on-${role})"
                    ><m3e-icon>${icon}</m3e-icon></span
                  >
                  ${text}
                </div>
              `,
            )}
          </div>
        </m3e-theme>
      `,
    },
    {
      title: 'Motion',
      text: 'The expressive springs bounce, the standard ones do not. Press the buttons.',
      content: () => html`
        ${(['expressive', 'standard'] as const).map(
          (motion) => html`
            <m3e-theme motion=${motion}>
              <div style="display:grid;gap:12px;justify-items:center">
                <m3e-button-group selection="single" size="m" aria-label=${motion}>
                  <m3e-button value="walk">Walk</m3e-button>
                  <m3e-button value="ride">Ride</m3e-button>
                  <m3e-button value="train">Train</m3e-button>
                </m3e-button-group>
                <span style=${label}>${motion}</span>
              </div>
            </m3e-theme>
          `,
        )}
      `,
    },
    {
      title: 'Typefaces',
      text: 'One for large text, one for the rest.',
      content: () => html`
        <m3e-theme brand-typeface="Georgia, serif" plain-typeface="Verdana, sans-serif">
          <m3e-card variant="filled" style="inline-size:360px">
            <div style="padding:16px;display:grid;gap:8px">
              <span style="font:var(--md-sys-typescale-headline-medium)">The slow kitchen</span>
              <span style="font:var(--md-sys-typescale-body-medium)"
                >Twelve dishes that get better the longer you leave them alone.</span
              >
              <m3e-button variant="text" style="justify-self:end">Read</m3e-button>
            </div>
          </m3e-card>
        </m3e-theme>
      `,
    },
    {
      title: 'The whole page',
      text: 'applyTheme() sets the colours on any element, here on the page.',
      content: () => html`
        ${sources.map(
          (source) => html`
            <m3e-button
              variant="tonal"
              @click=${() => applyTheme(document.documentElement, { source, crossfade: true })}
            >
              <span
                slot="icon"
                style="inline-size:20px;aspect-ratio:1;border-radius:50%;background:${source}"
              ></span>
              ${source}
            </m3e-button>
          `,
        )}
        <m3e-button
          variant="outlined"
          @click=${() => clearTheme(document.documentElement, { crossfade: true })}
        >
          Back to the baseline
        </m3e-button>
      `,
    },
    {
      title: 'All roles',
      hideCode: true,
      content: () => html`
        <div
          style="display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px;inline-size:100%"
        >
          ${colorRoles.map(
            (role) => html`
              <div style="display:flex;align-items:center;gap:8px;${label}">
                <span
                  style="flex:none;inline-size:40px;aspect-ratio:1;border-radius:12px;background:var(--md-sys-color-${role});outline:1px solid var(--md-sys-color-outline-variant)"
                ></span>
                ${words(role)}
              </div>
            `,
          )}
        </div>
      `,
    },
  ],
});
