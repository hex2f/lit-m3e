import { html } from 'lit';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/chip';
import 'lit-m3e/icon';
import 'lit-m3e/menu';
import type { M3eChip, M3eChipSet } from 'lit-m3e/chip';
import type { M3eMenuItem } from 'lit-m3e/menu';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const chip = (label: string, properties: Partial<M3eChip> = {}, avatar?: number) => {
  const element = document.createElement('m3e-chip');
  Object.assign(element, properties);
  element.append(label);
  if (avatar !== undefined) {
    const picture = document.createElement('m3e-avatar');
    picture.slot = 'avatar';
    picture.src = portrait(avatar);
    element.append(picture);
  }
  return element;
};

const remove = (event: Event) => (event.target as M3eChip).remove();

const people = ['Ali Connors', 'Sandra Adams', 'Trevor Hansen', 'Maya Lindqvist', 'Tom Okafor'];
let person = 0;

/** Enter turns the text into a chip. A click on a chip turns it back into text. */
const typed = (event: KeyboardEvent) => {
  const input = event.target as HTMLInputElement;
  if (event.key !== 'Enter' || !(input instanceof HTMLInputElement) || !input.value.trim()) return;
  input.before(chip(input.value.trim(), { variant: 'input', removable: true }, (person += 1)));
  input.value = '';
};

const edit = (event: Event) => {
  const target = (event.target as Element).closest('m3e-chip');
  const input = (event.currentTarget as HTMLElement).querySelector('input')!;
  if (!target) return;
  input.value = target.label;
  target.remove();
  input.focus();
  input.select();
};

const add = (event: Event) => {
  const set = (event.target as Element).closest('.demo')!.querySelector('m3e-chip-set')!;
  person += 1;
  const element = chip(people[person % 5]!, { variant: 'input', removable: true }, person);
  set.children[1]?.before(element) ?? set.append(element);
};

const choose = (event: Event) => {
  const item = event.target as M3eMenuItem;
  const target = document.getElementById(item.closest('m3e-menu')!.anchor) as M3eChip;
  target.firstChild!.textContent = item.selected ? item.label : 'Price';
  target.selected = item.selected;
};

const showAll = (event: Event) => {
  const target = event.target as M3eChip;
  const set = target.closest('m3e-chip-set') as M3eChipSet;
  set.layout = set.layout === 'scroll' ? 'wrap' : 'scroll';
  target.lastChild!.textContent = set.layout === 'scroll' ? 'Show all' : 'Show less';
};

/** Reorder by dragging, with the drag and drop of the browser. */
let dragged: M3eChip | null = null;
const dragStart = (event: DragEvent) => (dragged = (event.target as Element).closest('m3e-chip'));
const dragOver = (event: DragEvent) => {
  event.preventDefault();
  const over = (event.target as Element).closest<M3eChip>('m3e-chip');
  if (!dragged || !over || over === dragged) return;
  const box = over.getBoundingClientRect();
  if (event.clientX < box.left + box.width / 2) over.before(dragged);
  else over.after(dragged);
};

export default page({
  title: 'Chip',
  tags: ['m3e-chip', 'm3e-chip-set'],
  group: 'Selection',
  summary:
    'Chips filter content, or stand for something that a person has entered. They always come in sets.',
  spec: 'https://m3.material.io/components/chips/overview',
  demos: [
    {
      title: 'Filter chips',
      text: 'The check mark unfolds and pushes the label, and the other chips make room. The corners become round.',
      content: () => html`
        <m3e-chip-set aria-label="Places">
          <m3e-chip selected>Restaurants</m3e-chip>
          <m3e-chip>Museums</m3e-chip>
          <m3e-chip>Parks</m3e-chip>
          <m3e-chip selected>Cafés</m3e-chip>
          <m3e-chip>Theatres</m3e-chip>
          <m3e-chip disabled>Swimming pools</m3e-chip>
          <m3e-chip disabled selected>Cinemas</m3e-chip>
        </m3e-chip-set>
      `,
    },
    {
      title: 'One at a time',
      text: 'The chips are radio buttons for screen readers. With required, one always stays selected.',
      content: () => html`
        <m3e-chip-set selection="single" required aria-label="Softness">
          <m3e-chip selected>Extra soft</m3e-chip>
          <m3e-chip>Soft</m3e-chip>
          <m3e-chip>Medium</m3e-chip>
          <m3e-chip>Hard</m3e-chip>
        </m3e-chip-set>
      `,
    },
    {
      title: 'Icons',
      text: 'The check mark takes the place of the icon. It can also be left out.',
      layout: 'column',
      content: () => html`
        <m3e-chip-set aria-label="Travel with">
          <m3e-chip><m3e-icon slot="icon">directions_car</m3e-icon>Car</m3e-chip>
          <m3e-chip selected><m3e-icon slot="icon">train</m3e-icon>Train</m3e-chip>
          <m3e-chip><m3e-icon slot="icon">directions_bike</m3e-icon>Bike</m3e-chip>
        </m3e-chip-set>
        <m3e-chip-set aria-label="Travel with">
          <m3e-chip no-check><m3e-icon slot="icon">directions_car</m3e-icon>Car</m3e-chip>
          <m3e-chip no-check selected><m3e-icon slot="icon">train</m3e-icon>Train</m3e-chip>
          <m3e-chip no-check>Any</m3e-chip>
        </m3e-chip-set>
      `,
    },
    {
      title: 'Menu',
      text: 'The first chip opens its menu as a whole. The second one has two actions: the label selects it, the arrow opens the menu.',
      content: () => html`
        <m3e-chip-set aria-label="Filter results" @change=${choose}>
          <m3e-chip id="chip-price" dropdown>Price</m3e-chip>
          <m3e-chip id="chip-place" dropdown split selected>Restaurants</m3e-chip>
          <m3e-chip>Open now</m3e-chip>
        </m3e-chip-set>
        <m3e-menu anchor="chip-price" selection="single" @change=${choose}>
          <m3e-menu-item>Up to 10 €</m3e-menu-item>
          <m3e-menu-item>Up to 20 €</m3e-menu-item>
          <m3e-menu-item>Any price</m3e-menu-item>
        </m3e-menu>
        <m3e-menu anchor="chip-place" selection="multiple">
          <m3e-menu-item selected>Italian</m3e-menu-item>
          <m3e-menu-item selected>Thai</m3e-menu-item>
          <m3e-menu-item>Mexican</m3e-menu-item>
        </m3e-menu>
      `,
    },
    {
      title: 'Input chips',
      text: 'The button, Delete and Backspace fire a remove event. The chip stays until the page takes it out, or a framework leaves it out of its list. Then its neighbour gets the focus.',
      layout: 'column',
      content: () => html`
        <m3e-chip-set aria-label="Attachments" @remove=${remove}>
          <m3e-chip variant="input" removable>
            <m3e-icon slot="icon">image</m3e-icon>Harbour.jpg
          </m3e-chip>
          <m3e-chip variant="input" removable>Menu.pdf</m3e-chip>
          <m3e-chip variant="input" removable selected>Tickets.pdf</m3e-chip>
          <m3e-chip variant="input" removable disabled>Draft.txt</m3e-chip>
          <m3e-chip variant="input" removable>
            <m3e-avatar slot="avatar" src=${portrait(2)}></m3e-avatar>Sandra Adams
          </m3e-chip>
          <m3e-chip variant="input" removable selected>
            <m3e-avatar slot="avatar" src=${portrait(3)}></m3e-avatar>Trevor Hansen
          </m3e-chip>
          <m3e-chip variant="input" removable disabled>
            <m3e-avatar slot="avatar" src=${portrait(4)}></m3e-avatar>Ali Connors
          </m3e-chip>
        </m3e-chip-set>
        <div><m3e-button variant="tonal" @click=${add}>Add a person</m3e-button></div>
      `,
    },
    {
      title: 'Recipients',
      text: 'Enter turns the text into a chip, and a click on the chip turns it back. Backspace goes to the chip before the text, a second one removes it.',
      layout: 'column',
      content: () => html`
        <m3e-chip-set
          aria-label="To"
          style="padding:12px 16px;border-radius:12px;background:var(--md-sys-color-surface-container-high)"
          @keydown=${typed}
          @click=${edit}
          @remove=${remove}
        >
          <m3e-chip variant="input" removable>
            <m3e-avatar slot="avatar" src=${portrait(1)}></m3e-avatar>Maya Lindqvist
          </m3e-chip>
          <m3e-chip variant="input" removable>
            <m3e-avatar slot="avatar" src=${portrait(5)}></m3e-avatar>Tom Okafor
          </m3e-chip>
          <input aria-label="Add a recipient" placeholder="Name or address" />
        </m3e-chip-set>
      `,
    },
    {
      title: 'Show all',
      text: 'A set that does not fit scrolls. A chip at the start wraps it, and brings it back into one line.',
      layout: 'column',
      content: () => html`
        <m3e-chip-set layout="scroll" aria-label="Categories" style="inline-size:412px">
          <m3e-chip variant="assist" @click=${showAll}>
            <m3e-icon slot="icon">filter_list</m3e-icon>Show all
          </m3e-chip>
          <m3e-chip>Vegetarian</m3e-chip>
          <m3e-chip selected>Breakfast</m3e-chip>
          <m3e-chip>Bakery</m3e-chip>
          <m3e-chip>Seafood</m3e-chip>
          <m3e-chip>Family-friendly</m3e-chip>
          <m3e-chip>Outdoor seating</m3e-chip>
          <m3e-chip>Live music</m3e-chip>
        </m3e-chip-set>
        <div style="color:var(--md-sys-color-on-surface-variant)">24 places near you</div>
      `,
    },
    {
      title: 'Elevated',
      text: 'Only on images and other busy backgrounds.',
      content: () => html`
        <div
          style="flex:1;padding:24px;border-radius:16px;background:center/cover url('${landscape(
            1,
            960,
            240,
          )}')"
        >
          <m3e-chip-set aria-label="Places">
            <m3e-chip elevated>Restaurants</m3e-chip>
            <m3e-chip elevated selected>Hotels</m3e-chip>
            <m3e-chip elevated><m3e-icon slot="icon">local_gas_station</m3e-icon>Petrol</m3e-chip>
            <m3e-chip elevated disabled>Trains</m3e-chip>
            <m3e-chip elevated variant="assist">
              <m3e-icon slot="icon">bookmark</m3e-icon>Save
            </m3e-chip>
          </m3e-chip-set>
        </div>
      `,
    },
    {
      title: 'Reorder',
      text: 'With draggable, a chip shows that it is dragged. The set lets the others glide out of the way.',
      content: () => html`
        <m3e-chip-set
          aria-label="Stops"
          @dragstart=${dragStart}
          @dragover=${dragOver}
          @drop=${(e: Event) => e.preventDefault()}
        >
          <m3e-chip variant="input" draggable="true">Gothenburg</m3e-chip>
          <m3e-chip variant="input" draggable="true">Jönköping</m3e-chip>
          <m3e-chip variant="input" draggable="true">Linköping</m3e-chip>
          <m3e-chip variant="input" draggable="true">Västervik</m3e-chip>
        </m3e-chip-set>
      `,
    },
    {
      title: 'Assist and suggestion chips',
      text: 'The look before M3 Expressive. Extra small buttons replace them.',
      layout: 'column',
      content: () => html`
        <m3e-chip-set aria-label="Next steps">
          <m3e-chip variant="assist">
            <m3e-icon slot="icon">event</m3e-icon>Add to calendar
          </m3e-chip>
          <m3e-chip variant="assist">Get directions</m3e-chip>
          <m3e-chip variant="assist" href="https://m3.material.io" target="_blank">
            <m3e-icon slot="icon">open_in_new</m3e-icon>Website
          </m3e-chip>
          <m3e-chip variant="assist" disabled> <m3e-icon slot="icon">call</m3e-icon>Call </m3e-chip>
        </m3e-chip-set>
        <m3e-chip-set aria-label="Replies">
          <m3e-chip variant="suggestion">I agree</m3e-chip>
          <m3e-chip variant="suggestion">Looks good to me</m3e-chip>
          <m3e-chip variant="suggestion" disabled>Thank you</m3e-chip>
        </m3e-chip-set>
      `,
    },
    {
      title: 'Baseline',
      text: 'Filter and input chips as they were before M3 Expressive.',
      content: () => html`
        <m3e-chip-set aria-label="Places">
          <m3e-chip baseline>Museums</m3e-chip>
          <m3e-chip baseline selected>Parks</m3e-chip>
          <m3e-chip baseline><m3e-icon slot="icon">local_cafe</m3e-icon>Cafés</m3e-chip>
          <m3e-chip baseline variant="input" removable>Harbour.jpg</m3e-chip>
          <m3e-chip baseline variant="input" removable>
            <m3e-avatar slot="avatar" src=${portrait(2)}></m3e-avatar>Sandra Adams
          </m3e-chip>
        </m3e-chip-set>
      `,
    },
  ],
});
