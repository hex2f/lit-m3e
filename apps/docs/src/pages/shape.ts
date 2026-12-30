import { html } from 'lit';
import 'lit-m3e/icon';
import { morphShape, shapes, type ShapeName } from 'lit-m3e/shape';
import { landscape, portrait } from '../art.js';
import { page } from '../page.js';

const names = Object.keys(shapes) as ShapeName[];
const words = (name: string) => name.replace(/-(?!sided|leaf|ish)/g, ' ');

const next = (event: Event) => {
  const shape = (event.target as HTMLElement).closest('m3e-shape');
  if (!shape) return;
  shape.name = names[(names.indexOf(shape.name) + 1) % names.length]!;
};

const surprise = (event: Event) => {
  for (const shape of (event.currentTarget as HTMLElement).querySelectorAll('m3e-shape')) {
    shape.name = names[Math.floor(Math.random() * names.length)]!;
    shape.rotation = Math.round(Math.random() * 8 - 4) * 15;
  }
};

const clip = (event: Event) => {
  const card = event.currentTarget as HTMLElement;
  // The first call sets the shape the element has, the second one morphs.
  morphShape(card, shapes.square);
  morphShape(card, event.type === 'pointerenter' ? shapes['4-leaf-clover'] : shapes.square);
};

export default page({
  title: 'Shape',
  tags: ['m3e-shape'],
  group: 'Foundation',
  summary:
    'The 35 shapes of the Material library, to crop an image, to sit behind an icon or to decorate. A change of the name morphs from one to the other.',
  spec: 'https://m3.material.io/styles/shape/overview-principles',
  demos: [
    {
      title: 'All shapes',
      text: 'Press one to see it become the next.',
      content: () => html`
        <div
          @click=${next}
          style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:24px 8px;inline-size:100%;text-align:center;font:var(--md-sys-typescale-label-medium)"
        >
          ${names.map(
            (name) => html`
              <div>
                <m3e-shape
                  name=${name}
                  style="inline-size:80px;--m3e-shape-color:var(--md-sys-color-primary);cursor:pointer"
                ></m3e-shape>
                <div style="margin-block-start:8px">${words(name)}</div>
              </div>
            `,
          )}
        </div>
      `,
    },
    {
      title: 'Images',
      text: 'An image fills the shape and is cropped by it.',
      content: () => html`
        <m3e-shape name="9-sided-cookie" style="inline-size:160px">
          <img src=${portrait(4)} alt="Portrait of Noor" />
        </m3e-shape>
        <m3e-shape name="arch" style="inline-size:160px">
          <img src=${landscape(1)} alt="Green hills by the sea" />
        </m3e-shape>
        <m3e-shape name="4-leaf-clover" style="inline-size:160px">
          <img src=${landscape(4)} alt="Mountains at night" />
        </m3e-shape>
        <m3e-shape name="puffy-diamond" style="inline-size:160px">
          <img src=${landscape(2)} alt="Desert in the evening" />
        </m3e-shape>
      `,
    },
    {
      title: 'Icons and short text',
      content: () => html`
        <m3e-shape name="sunny" style="inline-size:72px">
          <m3e-icon>light_mode</m3e-icon>
        </m3e-shape>
        <m3e-shape
          name="soft-burst"
          style="inline-size:72px;--m3e-shape-color:var(--md-sys-color-tertiary-container);color:var(--md-sys-color-on-tertiary-container)"
        >
          <strong style="font:var(--md-sys-typescale-emphasized-title-medium)">−30%</strong>
        </m3e-shape>
        <m3e-shape name="pill" style="inline-size:72px">
          <m3e-icon>medication</m3e-icon>
        </m3e-shape>
        <m3e-shape
          name="heart"
          style="inline-size:72px;--m3e-shape-color:var(--md-sys-color-error)"
        >
          <m3e-icon filled style="color:var(--md-sys-color-on-error)">bolt</m3e-icon>
        </m3e-shape>
      `,
    },
    {
      title: 'Morph',
      text: 'Press anywhere in the row, also again and again. A morph that is interrupted goes on with its speed.',
      content: () => html`
        <div class="row" @click=${surprise} style="gap:24px;cursor:pointer">
          <m3e-shape name="square" style="inline-size:128px">
            <img src=${landscape(3)} alt="Forest" />
          </m3e-shape>
          <m3e-shape
            name="circle"
            style="inline-size:128px;--m3e-shape-color:var(--md-sys-color-primary)"
          ></m3e-shape>
          <m3e-shape
            name="flower"
            style="inline-size:128px;--m3e-shape-color:var(--md-sys-color-tertiary)"
          ></m3e-shape>
          <m3e-shape name="12-sided-cookie" style="inline-size:128px">
            <img src=${portrait(2)} alt="Portrait of Ida" />
          </m3e-shape>
        </div>
      `,
    },
    {
      title: 'Hover and press',
      text: 'The shape reacts on its own, or together with the link or button around it.',
      content: () => html`
        <m3e-shape name="circle" hover="8-leaf-clover" press="soft-burst" style="inline-size:96px">
          <img src=${portrait(1)} alt="Portrait of Leo" />
        </m3e-shape>
        <a
          href="#/shape"
          style="display:flex;align-items:center;gap:16px;padding:12px 24px 12px 12px;border-radius:28px;background:var(--md-sys-color-surface-container-high);color:inherit;text-decoration:none"
        >
          <m3e-shape name="square" hover="4-sided-cookie" press="circle" style="inline-size:72px">
            <img src=${landscape(6)} alt="" />
          </m3e-shape>
          <span style="font:var(--md-sys-typescale-title-medium)">Weekend trips</span>
        </a>
      `,
    },
    {
      title: 'Rotation',
      text: 'Only the outline turns. With spin it goes on slowly, and stops with reduced motion.',
      content: () => html`
        <m3e-shape name="slanted" style="inline-size:112px">
          <img src=${landscape(5)} alt="Snow" />
        </m3e-shape>
        <m3e-shape name="slanted" rotation="45" style="inline-size:112px">
          <img src=${landscape(5)} alt="Snow" />
        </m3e-shape>
        <m3e-shape name="12-sided-cookie" spin style="inline-size:112px">
          <img src=${portrait(3)} alt="Portrait of Sam" />
        </m3e-shape>
        <m3e-shape
          name="very-sunny"
          spin
          style="inline-size:112px;--m3e-shape-color:var(--md-sys-color-tertiary-container);--m3e-shape-spin-duration:12s"
        >
          <m3e-icon style="--m3e-icon-size:40px">star</m3e-icon>
        </m3e-shape>
      `,
    },
    {
      title: 'Your own elements',
      text: 'morphShape clips any element and morphs it. Hover the picture.',
      content: () => html`
        <div
          @pointerenter=${clip}
          @pointerleave=${clip}
          style=${`inline-size:200px;aspect-ratio:1;clip-path:${shapes.square.css};background:url("${landscape(0)}") center/cover`}
        ></div>
      `,
    },
  ],
});
