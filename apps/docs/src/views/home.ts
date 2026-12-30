import { html, LitElement } from 'lit';
import { state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import { animate, animateLayout } from 'lit-m3e/motion';
import 'lit-m3e/shape';
import type { M3eShape, ShapeName } from 'lit-m3e/shape';
import 'lit-m3e/tabs';
import { picture } from '../pictures.js';
import { snippet } from '../page.js';
import { href } from '../router.js';
import '../wall/wall.js';
import { codeBlock } from './code.js';
import './home.css';

/* What the library does that others do not. */

const THINGS = [
  ['Pilea', 'plant-1'],
  ['Armchair', 'room-1'],
  ['Snake plant', 'plant-2'],
  ['Reading lamp', 'room-2'],
  ['Cactus', 'plant-3'],
  ['Side table', 'room-3'],
] as const;

/** A list that becomes a grid, with one line of code. */
class DocsLayoutDemo extends LitElement {
  @state() private grid = false;
  @state() private items = THINGS.map(([name, file], i) => ({ name, file, i }));

  protected override createRenderRoot() {
    return this;
  }

  #change(change: () => void) {
    const box = this.querySelector<HTMLElement>('.things')!;
    animateLayout(
      box,
      async () => {
        change();
        await this.updateComplete;
      },
      { items: '[data-layout-id]' },
    );
  }

  protected override render() {
    return html`
      <div class="demo-controls">
        <m3e-button
          variant="tonal"
          @click=${() =>
            this.#change(() => (this.items = this.items.toSorted(() => Math.random() - 0.5)))}
        >
          <m3e-icon slot="icon">shuffle</m3e-icon>Shuffle
        </m3e-button>
        <m3e-button variant="tonal" @click=${() => this.#change(() => (this.grid = !this.grid))}>
          <m3e-icon slot="icon">${this.grid ? 'view_list' : 'grid_view'}</m3e-icon>
          ${this.grid ? 'List' : 'Grid'}
        </m3e-button>
      </div>
      <div class="things" ?data-grid=${this.grid}>
        ${repeat(
          this.items,
          ({ i }) => i,
          ({ name, file, i }) => html`
            <div class="thing" data-layout-id="thing-${i}">
              <img
                data-layout-id="picture-${i}"
                src=${picture(file)}
                width="420"
                height="420"
                alt=""
              />
              <span data-layout-id="name-${i}">${name}</span>
            </div>
          `,
        )}
      </div>
    `;
  }
}
customElements.define('docs-layout-demo', DocsLayoutDemo);

/** The shapes follow a press, and the pointer for as long as it is held down. */
const lead = (event: PointerEvent) => {
  if (!(event.buttons & 1)) return;
  const field = event.currentTarget as HTMLElement;
  // Goes on outside of the field. The shapes stay in it.
  if (event.type === 'pointerdown') field.setPointerCapture(event.pointerId);
  const { left, top, width, height } = field.getBoundingClientRect();
  const within = (at: number, size: number) => Math.min(Math.max(at, 0), size) - size / 2;
  // From the middle, where they start.
  const to = `${within(event.clientX - left, width)}px ${within(event.clientY - top, height)}px`;
  for (const ball of field.querySelectorAll<HTMLElement>('m3e-shape')) {
    // `null` is where it is now, also in the middle of its way. So the style changes afterwards.
    animate(ball, { translate: [null, to] }, { spring: ball.dataset['spring'] as 'slow-spatial' });
    ball.style.translate = to;
  }
};

const SHAPES: ShapeName[] = [
  '9-sided-cookie',
  'heart',
  'soft-burst',
  '4-leaf-clover',
  'pixel-circle',
  'ghost-ish',
  'very-sunny',
  'gem',
];
/** As soon as it is pressed. A click only counts if there was no press, such as from the keyboard. */
const nextShape = (event: PointerEvent | MouseEvent) => {
  if (event.type === 'click' ? event.detail : event.button) return;
  const button = event.currentTarget as HTMLElement;
  const shape = button.querySelector('m3e-shape') as M3eShape;
  shape.name = SHAPES[(SHAPES.indexOf(shape.name) + 1) % SHAPES.length]!;
  shape.rotation += 45;
};

const INSTALL = snippet('sh', `bun add lit-m3e lit`);

const FRAMEWORKS = [
  {
    name: 'HTML',
    code: snippet(
      'html',
      `
      <link rel="stylesheet" href="lit-m3e/theme.css" />
      <script type="module">
        import 'lit-m3e/button';
        import 'lit-m3e/icon';
      </script>

      <m3e-button toggle>
        <m3e-icon slot="icon">favorite</m3e-icon>
        Like
      </m3e-button>
      `,
    ),
  },
  {
    name: 'React',
    code: snippet(
      'tsx',
      `
      import { Button } from 'lit-m3e/react/button';
      import { Icon } from 'lit-m3e/react/icon';

      export function Like() {
        const [liked, setLiked] = useState(false);
        return (
          <Button toggle selected={liked} onChange={(e) => setLiked(e.currentTarget.selected)}>
            <Icon slot="icon">favorite</Icon>
            {liked ? 'Liked' : 'Like'}
          </Button>
        );
      }
      `,
    ),
  },
  {
    name: 'Svelte',
    code: snippet(
      'svelte',
      `
      <script lang="ts">
        import 'lit-m3e/button';
        import 'lit-m3e/icon';
        let liked = $state(false);
      </script>

      <m3e-button toggle selected={liked} onchange={(e) => (liked = e.currentTarget.selected)}>
        <m3e-icon slot="icon">favorite</m3e-icon>
        {liked ? 'Liked' : 'Like'}
      </m3e-button>
      `,
    ),
  },
  {
    name: 'Vue',
    code: snippet(
      'vue',
      `
      <script setup lang="ts">
      import 'lit-m3e/button';
      import 'lit-m3e/icon';
      import { ref } from 'vue';
      const liked = ref(false);
      </script>

      <template>
        <m3e-button toggle :selected="liked" @change="liked = $event.target.selected">
          <m3e-icon slot="icon">favorite</m3e-icon>
          {{ liked ? 'Liked' : 'Like' }}
        </m3e-button>
      </template>
      `,
    ),
  },
];

const AUTO_LAYOUT = snippet(
  'ts',
  `
  import { autoLayout } from 'lit-m3e/motion';

  autoLayout(list); // that is all
  `,
);

export const homeView = () => html`
  <article class="home-page">
    <section class="hero">
      <h1 tabindex="-1">Material 3 Expressive for every framework</h1>
      <div>
        <p>
          The whole design system as web components, built with Lit. True to the specification down
          to the token, on springs that people can catch in the middle.
        </p>
        <div class="hero-actions">
          <m3e-button size="m" href=${href('start')}>Get started</m3e-button>
          <m3e-button size="m" variant="outlined" href=${href('components')}>Components</m3e-button>
        </div>
      </div>
      <a class="skip" href="#layout">Skip the apps</a>
      <docs-wall></docs-wall>
    </section>

    <section class="feature" aria-labelledby="layout">
      <div>
        <h2 id="layout">Layout that moves by itself</h2>
        <p>
          Change the DOM any way you like. Everything glides from where it was to where it belongs,
          keeps its speed when you change your mind, and nothing stretches on the way.
        </p>
        ${codeBlock(AUTO_LAYOUT)}
        <m3e-button variant="text" href=${href('motion')}>More about motion</m3e-button>
      </div>
      <docs-layout-demo class="panel"></docs-layout-demo>
    </section>

    <section class="feature reverse" aria-labelledby="springs">
      <div>
        <h2 id="springs">Springs, not durations</h2>
        <p>
          Every movement runs on the springs of the motion scheme. Press anywhere, or hold and drag:
          they turn around at any time, with the speed they have.
        </p>
      </div>
      <div class="panel field" @pointerdown=${lead} @pointermove=${lead}>
        <m3e-shape name="circle" data-spring="fast-spatial"></m3e-shape>
        <m3e-shape name="4-sided-cookie" data-spring="default-spatial"></m3e-shape>
        <m3e-shape name="9-sided-cookie" data-spring="slow-spatial"></m3e-shape>
      </div>
    </section>

    <section class="feature" aria-labelledby="shapes">
      <div>
        <h2 id="shapes">35 shapes, and everything between them</h2>
        <p>
          Shapes morph into each other without a library of keyframes. Use them as a crop, a
          background, a loading indicator or a button.
        </p>
        <m3e-button variant="text" href=${href('components/shape')}>All shapes</m3e-button>
      </div>
      <div class="panel shapes">
        ${[0, 1, 2, 3, 4, 5].map(
          (i) => html`
            <button aria-label="Next shape" @pointerdown=${nextShape} @click=${nextShape}>
              <m3e-shape name=${SHAPES[i]!}></m3e-shape>
            </button>
          `,
        )}
      </div>
    </section>

    <section class="frameworks" aria-labelledby="frameworks">
      <h2 id="frameworks">Works where you work</h2>
      <p>
        Real elements with real forms, real links and server rendering. With types for React,
        Svelte, Vue and plain HTML.
      </p>
      ${codeBlock(INSTALL)}
      <m3e-tabs aria-label="Framework">
        ${FRAMEWORKS.map(({ name }) => html`<m3e-tab panel="code-${name}">${name}</m3e-tab>`)}
      </m3e-tabs>
      <m3e-tab-panels>
        ${FRAMEWORKS.map(({ name, code }) => html`<div id="code-${name}">${codeBlock(code)}</div>`)}
      </m3e-tab-panels>
    </section>

    <footer>
      <p>
        lit-m3e follows the guidelines of
        <a href="https://m3.material.io">Material Design 3</a>. It is not made or endorsed by
        Google.
      </p>
    </footer>
  </article>
`;
