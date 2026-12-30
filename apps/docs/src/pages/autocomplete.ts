import { html, render } from 'lit';
import 'lit-m3e/autocomplete';
import type { M3eAutocomplete } from 'lit-m3e/autocomplete';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/menu';
import { page } from '../page.js';

const variants = ['filled', 'outlined'] as const;

const cities = [
  'Atlanta, GA',
  'Cabo San Lucas, Mexico',
  'Chicago, IL',
  'Dallas, TX',
  'Los Angeles, CA',
  'New York City, NY',
  'San Antonio, TX',
  'San Diego, CA',
  'San Francisco, CA',
  'San Sebastián, Spain',
  'South San Francisco, CA',
];

const countries = [
  ['dk', 'Denmark', '+45'],
  ['fi', 'Finland', '+358'],
  ['is', 'Iceland', '+354'],
  ['no', 'Norway', '+47'],
  ['se', 'Sweden', '+46'],
] as const;

const people = ['Ada Lind', 'Björn Ek', 'Mina Park', 'Moses Obi', 'Ziad Aouad'];

const rivers = ['Amazon', 'Danube', 'Ganges', 'Mekong', 'Mississippi', 'Nile', 'Volga', 'Yukon'];

const waiting = new WeakMap<HTMLElement, number>();

/** Stands for a server that takes its time. */
const search = (event: Event) => {
  const field = event.target as M3eAutocomplete;
  const text = field.text.trim().toLowerCase();
  clearTimeout(waiting.get(field));
  const show = (names: string[]) =>
    render(
      names.map((name) => html`<m3e-option>${name}</m3e-option>`),
      field,
    );
  if (!text) {
    field.loading = false;
    show([]);
    return;
  }
  field.loading = true;
  const timer = setTimeout(() => {
    field.loading = false;
    show(rivers.filter((name) => name.toLowerCase().includes(text)));
  }, 900);
  waiting.set(field, Number(timer));
};

const submitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  form.querySelector('output')!.value = [...new FormData(form)]
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');
};

export default page({
  title: 'Autocomplete',
  tags: ['m3e-autocomplete', 'm3e-option'],
  group: 'Text input',
  summary:
    'An autocomplete is a text field with a list of options, which gets shorter while people type. For lists that are too long for a select, and for text with suggestions.',
  spec: 'https://m3.material.io/components/menus/guidelines',
  demos: [
    {
      title: 'Suggestions',
      text: 'Any text is allowed. The list shows the options that contain it, without regard to case and accents.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-autocomplete variant=${variant} label="Where from?" clearable>
              ${cities.map((city) => html`<m3e-option>${city}</m3e-option>`)}
            </m3e-autocomplete>
          `,
        )}
      `,
    },
    {
      title: 'Only what is in the list',
      text: 'The best match is highlighted, and Enter or Tab takes it. A text that matches nothing goes away with the focus.',
      content: () => html`
        <m3e-autocomplete label="Country" value="se" strict>
          <m3e-icon slot="leading-icon">public</m3e-icon>
          ${countries.map(
            ([code, name, prefix]) =>
              html`<m3e-option value=${code} trailing-text=${prefix}>${name}</m3e-option>`,
          )}
        </m3e-autocomplete>
        <m3e-autocomplete variant="outlined" label="Airport" strict>
          <m3e-menu-group label="Sweden">
            <m3e-option value="ARN">Stockholm Arlanda</m3e-option>
            <m3e-option value="GOT">Gothenburg Landvetter</m3e-option>
          </m3e-menu-group>
          <m3e-menu-group label="Norway">
            <m3e-option value="OSL">Oslo Gardermoen</m3e-option>
            <m3e-option value="BGO">Bergen Flesland</m3e-option>
          </m3e-menu-group>
        </m3e-autocomplete>
      `,
    },
    {
      title: 'Several values',
      text: 'Each choice becomes a chip. Backspace goes to the last chip, and a second one removes it.',
      content: () => html`
        <m3e-autocomplete
          label="To"
          multiple
          .values=${['Ziad Aouad', 'Mina Park']}
          style="inline-size:min(340px,100%)"
        >
          ${people.map((name) => html`<m3e-option>${name}</m3e-option>`)}
        </m3e-autocomplete>
        <m3e-autocomplete
          variant="outlined"
          label="Labels"
          multiple
          strict
          chips="wrap"
          .values=${['Design', 'Accessibility', 'Motion']}
          style="inline-size:min(340px,100%)"
        >
          ${['Accessibility', 'Bug', 'Design', 'Docs', 'Motion'].map(
            (name) => html`<m3e-option>${name}</m3e-option>`,
          )}
        </m3e-autocomplete>
      `,
    },
    {
      title: 'Options from a server',
      text: 'Type the name of a river, such as “mi”. The page searches, and the field shows that it is loading.',
      content: () => html`
        <m3e-autocomplete
          label="River"
          filter="none"
          strict
          supporting-text="Search by name"
          @input=${search}
        >
          <m3e-icon slot="leading-icon">search</m3e-icon>
        </m3e-autocomplete>
        <m3e-autocomplete variant="outlined" label="River" loading></m3e-autocomplete>
      `,
    },
    {
      title: 'Error, disabled and read-only',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-autocomplete
              variant=${variant}
              label="City"
              value="Atlantis"
              error
              error-text="We do not fly there"
            ></m3e-autocomplete>
            <m3e-autocomplete variant=${variant} label="City" value="Oslo" disabled>
            </m3e-autocomplete>
            <m3e-autocomplete variant=${variant} label="City" value="Oslo" readonly>
            </m3e-autocomplete>
          `,
        )}
      `,
    },
    {
      title: 'In a form',
      layout: 'column',
      content: () => html`
        <form style="display:grid;gap:20px;inline-size:min(360px,100%)" @submit=${submitted}>
          <span>* Required</span>
          <m3e-autocomplete name="country" label="Country*" strict required>
            ${countries.map(([code, name]) => html`<m3e-option value=${code}>${name}</m3e-option>`)}
          </m3e-autocomplete>
          <m3e-autocomplete name="guest" label="Guests" multiple>
            ${people.map((name) => html`<m3e-option>${name}</m3e-option>`)}
          </m3e-autocomplete>
          <div style="display:flex;gap:8px">
            <m3e-button type="submit">Invite</m3e-button>
            <m3e-button type="reset" variant="text">Reset</m3e-button>
          </div>
          <output></output>
        </form>
      `,
    },
    {
      title: 'Baseline',
      text: 'The look before M3 Expressive, for products that have not moved on yet.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-autocomplete baseline variant=${variant} label="Where to?" clearable>
              ${cities.map((city) => html`<m3e-option>${city}</m3e-option>`)}
            </m3e-autocomplete>
            <m3e-autocomplete
              baseline
              variant=${variant}
              label="To"
              multiple
              .values=${['Mina Park']}
              style="inline-size:min(300px,100%)"
            >
              ${people.map((name) => html`<m3e-option>${name}</m3e-option>`)}
            </m3e-autocomplete>
          `,
        )}
      `,
    },
  ],
});
