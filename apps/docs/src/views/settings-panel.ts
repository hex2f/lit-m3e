import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import type { M3eButtonGroup } from 'lit-m3e/button-group';
import 'lit-m3e/icon';
import 'lit-m3e/side-sheet';
import type { M3eSideSheet } from 'lit-m3e/side-sheet';
import type { ThemeVariant } from 'lit-m3e/theme';
import { change, isDefault, reset, settings, type Settings } from '../settings.js';

const COLORS = [
  ['', 'Baseline'],
  ['#b3261e', 'Red'],
  ['#c25e00', 'Orange'],
  ['#7a7a00', 'Olive'],
  ['#146c2e', 'Green'],
  ['#006a6a', 'Teal'],
  ['#0b57d0', 'Blue'],
  ['#c2185b', 'Pink'],
] as const;

const VARIANTS: [ThemeVariant, string][] = [
  ['tonal-spot', 'Tonal spot'],
  ['vibrant', 'Vibrant'],
  ['expressive', 'Expressive'],
  ['fruit-salad', 'Fruit salad'],
  ['rainbow', 'Rainbow'],
  ['fidelity', 'Fidelity'],
  ['neutral', 'Neutral'],
  ['monochrome', 'Monochrome'],
];

const own = () =>
  settings.source && !COLORS.some(([color]) => color === settings.source) ? settings.source : '';

/** A group of buttons of which one is on. */
function choice<K extends keyof Settings>(
  key: K,
  label: string,
  options: [value: Settings[K], label: string, icon?: string][],
) {
  return html`
    <div class="setting">
      <h3 id="setting-${key}">${label}</h3>
      <m3e-button-group
        variant="connected"
        selection="single"
        required
        aria-labelledby="setting-${key}"
        @change=${(event: Event) => {
          const [button] = (event.currentTarget as M3eButtonGroup).selectedItems;
          change({ [key]: button!.getAttribute('value') } as Partial<Settings>);
        }}
      >
        ${options.map(
          ([value, text, icon]) => html`
            <m3e-button variant="tonal" value=${value} ?selected=${settings[key] === value}>
              ${icon ? html`<m3e-icon slot="icon">${icon}</m3e-icon>` : text}
              ${icon ? html`<span class="hidden">${text}</span>` : ''}
            </m3e-button>
          `,
        )}
      </m3e-button-group>
    </div>
  `;
}

export const settingsPanel = () => html`
  <m3e-side-sheet variant="auto" id="settings" no-dividers>
    <h2 slot="headline">Theme</h2>
    <div class="settings">
      <div class="setting">
        <h3 id="setting-source">Colour</h3>
        <div class="swatches" role="group" aria-labelledby="setting-source">
          ${COLORS.map(
            ([color, name]) => html`
              <button
                class="swatch"
                style="--swatch: ${color || '#6750a4'}"
                aria-label=${name}
                title=${name}
                aria-pressed=${settings.source === color}
                @click=${() => change({ source: color })}
              ></button>
            `,
          )}
          <label
            class="swatch own"
            style="--swatch: ${own() || 'transparent'}"
            ?data-on=${Boolean(own())}
            title="Your own"
          >
            <m3e-icon>colorize</m3e-icon>
            <input
              type="color"
              aria-label="Your own colour"
              .value=${own() || '#6750a4'}
              @change=${(event: Event) =>
                change({ source: (event.target as HTMLInputElement).value })}
            />
          </label>
        </div>
      </div>
      <div class="setting" ?inert=${!settings.source} ?data-off=${!settings.source}>
        <h3 id="setting-variant">Variant</h3>
        <m3e-chip-set selection="single" required aria-labelledby="setting-variant">
          ${VARIANTS.map(
            ([value, name]) => html`
              <m3e-chip
                no-check
                ?selected=${settings.variant === value}
                @change=${() => change({ variant: value })}
                >${name}</m3e-chip
              >
            `,
          )}
        </m3e-chip-set>
      </div>
      ${choice('scheme', 'Scheme', [
        ['light', 'Light', 'light_mode'],
        ['auto', 'Like the system', 'contrast'],
        ['dark', 'Dark', 'dark_mode'],
      ])}
      ${choice('contrast', 'Contrast', [
        ['auto', 'Auto'],
        ['medium', 'Medium'],
        ['high', 'High'],
      ])}
      ${choice('motion', 'Motion', [
        ['expressive', 'Expressive'],
        ['standard', 'Standard'],
      ])}
      ${choice('dir', 'Direction', [
        ['ltr', 'Left to right', 'format_textdirection_l_to_r'],
        ['rtl', 'Right to left', 'format_textdirection_r_to_l'],
      ])}
    </div>
    <m3e-button slot="actions" variant="text" ?disabled=${isDefault()} @click=${reset}>
      Reset
    </m3e-button>
  </m3e-side-sheet>
`;

export const toggleSettings = () => {
  const sheet = document.querySelector('#settings') as M3eSideSheet;
  sheet.open = !sheet.open;
};
