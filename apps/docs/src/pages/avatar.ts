import { html } from 'lit';
import 'lit-m3e/avatar';
import 'lit-m3e/icon';
import { portrait } from '../art.js';
import { page } from '../page.js';

const sizes = ['xs', 's', 'm', 'l', 'xl'] as const;
const shapes = [
  'circle',
  'square',
  'sunny',
  '4-sided-cookie',
  '7-sided-cookie',
  '9-sided-cookie',
  '12-sided-cookie',
  '4-leaf-clover',
  '8-leaf-clover',
] as const;

const toggle = (event: Event) => {
  const avatar = (event.target as HTMLElement).closest('m3e-avatar');
  if (avatar) avatar.selected = !avatar.selected;
};

const morph = (event: Event) => {
  const avatar = (event.target as HTMLElement).closest('m3e-avatar');
  if (avatar) avatar.shape = avatar.shape === 'circle' ? '9-sided-cookie' : 'circle';
};

export default page({
  title: 'Avatar',
  tags: ['m3e-avatar'],
  group: 'Containment',
  summary:
    'A picture, letters or an icon that stands for a person or a thing, in lists, cards, chips and app bars.',
  demos: [
    {
      title: 'Content',
      text: 'An image, a letter, initials from the name, an icon, or a generic person if there is nothing else.',
      content: () => html`
        <m3e-avatar src=${portrait(1)}></m3e-avatar>
        <m3e-avatar>A</m3e-avatar>
        <m3e-avatar name="Selen Zeynep"></m3e-avatar>
        <m3e-avatar><m3e-icon>pets</m3e-icon></m3e-avatar>
        <m3e-avatar></m3e-avatar>
      `,
    },
    {
      title: 'Sizes',
      text: 'The sizes of the design kit: 24, 32, 40, 96 and 120px. --m3e-avatar-size sets any other.',
      content: () => html`
        ${sizes.map((size) => html`<m3e-avatar size=${size} src=${portrait(3)}></m3e-avatar>`)}
        ${sizes.map((size) => html`<m3e-avatar size=${size}>A</m3e-avatar>`)}
        ${sizes.map((size) => html`<m3e-avatar size=${size}></m3e-avatar>`)}
      `,
    },
    {
      title: 'Shapes',
      text: 'Round and expressive shapes are for people and entities, a square for products.',
      content: () => html`
        ${shapes.map(
          (shape, i) => html`
            <m3e-avatar
              style="--m3e-avatar-size:64px"
              shape=${shape}
              src=${portrait(i)}
            ></m3e-avatar>
          `,
        )}
      `,
    },
    {
      title: 'A change of shape morphs',
      text: 'Press one.',
      content: () => html`
        <div class="row" @click=${morph}>
          <m3e-avatar size="l" src=${portrait(5)}></m3e-avatar>
          <m3e-avatar size="l">B</m3e-avatar>
        </div>
      `,
    },
    {
      title: 'Selected',
      text: 'A check mark takes the place of the picture. Press one.',
      content: () => html`
        <div class="row" @click=${toggle}>
          <m3e-avatar selected src=${portrait(1)}></m3e-avatar>
          <m3e-avatar src=${portrait(2)}></m3e-avatar>
          <m3e-avatar>C</m3e-avatar>
        </div>
      `,
    },
    {
      title: 'When the image fails',
      text: 'The next best takes its place: here the initials.',
      content: () => html`
        <m3e-avatar src="data:image/png;base64,broken" name="Ana Russo"></m3e-avatar>
        <m3e-avatar src="data:image/png;base64,broken"></m3e-avatar>
      `,
    },
  ],
});
