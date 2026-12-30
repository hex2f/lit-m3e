import { html } from 'lit';
import 'lit-m3e/button';
import 'lit-m3e/fab';
import type { M3eFab } from 'lit-m3e/fab';
import 'lit-m3e/icon';
import { page } from '../page.js';

const variants = [
  'primary-container',
  'secondary-container',
  'tertiary-container',
  'primary',
  'secondary',
  'tertiary',
] as const;
const sizes = ['s', 'm', 'l'] as const;

const fabOf = (event: Event) =>
  (event.target as HTMLElement).closest('.demo')!.querySelector<M3eFab>('m3e-fab')!;

const recipes = [
  'Tomato soup with basil',
  'Lemon and ricotta pancakes',
  'Mushroom risotto',
  'Roasted carrots with honey',
  'Flatbread with za’atar',
  'Potato and leek gratin',
  'Pear and almond tart',
  'Chickpea stew',
  'Spinach and feta pie',
  'Blackberry crumble',
];

export default page({
  title: 'FAB',
  tags: ['m3e-fab'],
  group: 'Actions',
  summary:
    'The floating action button is for the most important action on a screen. The extended FAB says in words what it does.',
  spec: 'https://m3.material.io/components/floating-action-button/overview',
  demos: [
    {
      title: 'Sizes',
      text: 'Use the larger ones on larger windows, or when nothing else on the screen competes.',
      content: () => html`
        ${sizes.map(
          (size) => html`
            <m3e-fab size=${size} aria-label="Compose">
              <m3e-icon slot="icon">edit</m3e-icon>
            </m3e-fab>
          `,
        )}
      `,
    },
    {
      title: 'Colour styles',
      text: 'All have the same emphasis. Choose the one that stands out from the content below it.',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-fab variant=${variant} aria-label="Add">
              <m3e-icon slot="icon">add</m3e-icon>
            </m3e-fab>
          `,
        )}
      `,
    },
    {
      title: 'Extended',
      layout: 'column',
      content: () => html`
        ${sizes.map(
          (size) => html`
            <div class="row">
              <m3e-fab extended size=${size}>
                <m3e-icon slot="icon">edit</m3e-icon>
                Compose
              </m3e-fab>
              <m3e-fab size=${size} variant="tertiary-container">Navigate</m3e-fab>
            </div>
          `,
        )}
      `,
    },
    {
      title: 'Extended colour styles',
      content: () => html`
        ${variants.map(
          (variant) => html`
            <m3e-fab extended variant=${variant}>
              <m3e-icon slot="icon">add</m3e-icon>
              Create
            </m3e-fab>
          `,
        )}
      `,
    },
    {
      title: 'Between FAB and extended FAB',
      text: 'The trailing edge stands still. Try to interrupt it.',
      content: () => html`
        <div style="inline-size: 200px; display: flex; justify-content: flex-end">
          <m3e-fab extended variant="primary">
            <m3e-icon slot="icon">publish</m3e-icon>
            Publish
          </m3e-fab>
        </div>
        <m3e-button
          variant="tonal"
          @click=${(event: Event) => {
            const fab = fabOf(event);
            fab.extended = !fab.extended;
          }}
        >
          Extend
        </m3e-button>
      `,
    },
    {
      title: 'Enter and exit',
      text: 'Take the FAB away while the page changes, or when its action is not available.',
      content: () => html`
        <m3e-fab aria-label="Compose">
          <m3e-icon slot="icon">edit</m3e-icon>
        </m3e-fab>
        <m3e-button
          variant="tonal"
          @click=${(event: Event) => {
            const fab = fabOf(event);
            fab.exited = !fab.exited;
          }}
        >
          Show or hide
        </m3e-button>
      `,
    },
    {
      title: 'On a scrolling page',
      text: 'It collapses when people scroll down and expands when they scroll back up.',
      hideCode: true,
      content: () => html`
        <div class="stage" style="block-size: 420px">
          <div
            tabindex="0"
            role="region"
            aria-label="Recipes"
            style="block-size: 100%; overflow-y: auto; padding: 8px 24px; box-sizing: border-box"
            @scroll=${({ currentTarget }: Event) => {
              const list = currentTarget as HTMLElement & { last?: number };
              const fab = list.parentElement!.querySelector<M3eFab>('m3e-fab')!;
              const { scrollTop, last = 0 } = list;
              if (Math.abs(scrollTop - last) > 4) fab.extended = scrollTop < last;
              list.last = scrollTop;
            }}
          >
            ${recipes.map(
              (recipe) => html`
                <p style="margin-block: 20px">
                  ${recipe}<br /><small>Ready in 30 minutes, for four people</small>
                </p>
              `,
            )}
          </div>
          <m3e-fab extended style="position: absolute; inset: auto 16px 16px auto">
            <m3e-icon slot="icon">add</m3e-icon>
            New recipe
          </m3e-fab>
        </div>
      `,
    },
    {
      title: 'Lowered',
      text: 'With less shadow, for a FAB inside of a navigation rail or a bar.',
      content: () => html`
        <m3e-fab lowered aria-label="Compose">
          <m3e-icon slot="icon">edit</m3e-icon>
        </m3e-fab>
      `,
    },
  ],
});
