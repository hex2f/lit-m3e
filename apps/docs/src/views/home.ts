import { html, LitElement } from 'lit';
import { state } from 'lit/decorators.js';
import { ref } from 'lit/directives/ref.js';
import { repeat } from 'lit/directives/repeat.js';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { animate, animateLayout, autoLayout, stopMotion } from 'lit-m3e/motion';
import 'lit-m3e/progress';
import 'lit-m3e/shape';
import type { M3eShape, ShapeName } from 'lit-m3e/shape';
import 'lit-m3e/switch';
import 'lit-m3e/tabs';
import { createTheme } from 'lit-m3e/theme';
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

const glide = (list?: Element) => {
  if (list) autoLayout(list as HTMLElement);
};

/** A list that becomes a grid, with one line of code. Things can be dragged to another place. */
class DocsLayoutDemo extends LitElement {
  @state() private grid = false;
  @state() private items = THINGS.map(([name, file], i) => ({ name, file, i }));
  /** What a screen reader says after a step with the keyboard. */
  @state() private news = '';
  #dragged?: HTMLElement | undefined;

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

  /** Only the order changes. That everything glides to its new place is up to `autoLayout()`. */
  #move(thing: Element, to: number) {
    const from = [...thing.parentElement!.children].indexOf(thing);
    this.items = this.items.toSpliced(from, 1).toSpliced(to, 0, this.items[from]!);
    this.performUpdate();
  }

  /** Pick something up, and let the others make room for it. */
  readonly #pick = (event: PointerEvent) => {
    const list = event.currentTarget as HTMLElement;
    const thing = (event.target as Element).closest<HTMLElement>('.thing');
    if (!thing || this.#dragged || event.button || !event.isPrimary) return;
    const { pointerId } = event;
    const end = new AbortController();
    const { signal } = end;
    /** Where the pointer holds it. */
    let grip: { x: number; y: number } | undefined;
    let last = event;

    const follow = () => {
      if (!grip) return;
      const { left, top } = list.getBoundingClientRect();
      const [x, y] = [last.clientX - left, last.clientY - top];
      // The places in the layout, whatever is on its way to them.
      const things = [...list.children] as HTMLElement[];
      const to = things.findIndex(
        ({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) =>
          x > offsetLeft &&
          x < offsetLeft + offsetWidth &&
          y > offsetTop &&
          y < offsetTop + offsetHeight,
      );
      if (to >= 0 && things[to] !== thing) this.#move(thing, to);
      thing.style.translate = `${x - grip.x - thing.offsetLeft}px ${y - grip.y - thing.offsetTop}px`;
    };
    const move = (moved: PointerEvent) => {
      if (moved.pointerId !== pointerId) return;
      last = moved;
      if (!grip) {
        if (Math.hypot(moved.clientX - event.clientX, moved.clientY - event.clientY) < 6) return;
        // It may still be on its way from the last time.
        const { left, top } = thing.getBoundingClientRect();
        grip = { x: moved.clientX - left, y: moved.clientY - top };
        stopMotion(thing, 'translate');
        this.#dragged = thing;
        thing.dataset['drag'] = 'held';
        list.setPointerCapture(pointerId);
      }
      follow();
    };
    const drop = (up: PointerEvent) => {
      if (up.pointerId !== pointerId) return;
      end.abort();
      if (!grip) return;
      const { translate } = thing.style;
      thing.style.translate = '';
      this.#dragged = undefined;
      // Above the others, until it is in its place.
      thing.dataset['drag'] = 'dropped';
      void animate(thing, { translate: [translate, '0px 0px'] }).finished.then(() => {
        if (this.#dragged !== thing) delete thing.dataset['drag'];
      });
    };
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', drop, { signal });
    window.addEventListener('pointercancel', drop, { signal });
    window.addEventListener('scroll', follow, { signal, passive: true });
  };

  /** The same with the arrow keys. */
  readonly #step = (event: KeyboardEvent) => {
    const handle = event.currentTarget as HTMLElement;
    const thing = handle.closest('.thing')!;
    const list = thing.parentElement!;
    const { gridTemplateColumns, direction } = getComputedStyle(list);
    const columns = gridTemplateColumns.split(' ').length;
    const onwards = columns === 1 ? 0 : direction === 'rtl' ? -1 : 1;
    const by = {
      ArrowUp: -columns,
      ArrowDown: columns,
      ArrowLeft: -onwards,
      ArrowRight: onwards,
    }[event.key];
    if (!by) return;
    event.preventDefault();
    const to = [...list.children].indexOf(thing) + by;
    if (to < 0 || to >= this.items.length || this.#dragged) return;
    this.#move(thing, to);
    // An element that moves in the document loses the focus.
    handle.focus({ preventScroll: true });
    this.news = `${this.items[to]!.name}, ${to + 1} of ${this.items.length}`;
  };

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
      <div
        class="things"
        role="list"
        ?data-grid=${this.grid}
        @pointerdown=${this.#pick}
        @dragstart=${(event: Event) => event.preventDefault()}
        ${ref(glide)}
      >
        ${repeat(
          this.items,
          ({ i }) => i,
          ({ name, file, i }) => html`
            <div class="thing" role="listitem" data-layout-id="thing-${i}">
              <img
                data-layout-id="picture-${i}"
                src=${picture(file)}
                width="420"
                height="420"
                alt=""
              />
              <span data-layout-id="name-${i}">${name}</span>
              <button
                data-layout-id="handle-${i}"
                aria-label="Move ${name} with the arrow keys"
                @keydown=${this.#step}
              >
                <m3e-icon>drag_indicator</m3e-icon>
              </button>
            </div>
          `,
        )}
      </div>
      <span class="hidden" role="status">${this.news}</span>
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

const COLORS = [
  ['', 'Baseline'],
  ['#c25e00', 'Orange'],
  ['#c2185b', 'Pink'],
  ['#146c2e', 'Green'],
  ['#0b57d0', 'Blue'],
] as const;
const PHOTOS = [
  ['arches', 'Photo of arches in the water'],
  ['cover-1', 'Photo of blue and pink glass'],
  ['cover-3', 'Photo of green glass'],
] as const;
const PLANTS = 5;

/** Gives the whole site another colour, like the panel for the theme does, and a small app to see it. */
class DocsThemeDemo extends LitElement {
  @state() private watered = 3;
  /** Loaded late, because it needs a browser and the build also reads this page without one. */
  #site?: typeof import('../settings.js');
  #unfollow?: () => void;
  /** The colours that were made from photos. */
  readonly #photos = new Map<string, string>();
  #latest = '';

  protected override createRenderRoot() {
    return this;
  }

  override async connectedCallback() {
    super.connectedCallback();
    this.#site ??= await import('../settings.js');
    if (!this.isConnected) return;
    this.#unfollow?.();
    this.#unfollow = this.#site.onSettings(() => this.requestUpdate());
    this.requestUpdate();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#unfollow?.();
  }

  #pick(source: string) {
    this.#latest = source;
    void this.#site?.change({ source });
  }

  /** The settings keep a colour and no picture, so take the main one out of it. */
  async #pickPhoto(file: string) {
    this.#latest = file;
    if (!this.#photos.has(file)) {
      const image = new Image();
      image.src = picture(file);
      const { primary } = await createTheme({ source: image });
      this.#photos.set(file, primary!.light);
    }
    // Something else may have been picked in the meantime.
    if (this.#latest === file) this.#pick(this.#photos.get(file)!);
  }

  readonly #flip = () => {
    const { scheme } = this.#site!.settings;
    const isDark =
      scheme === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : scheme === 'dark';
    void this.#site!.change({ scheme: isDark ? 'light' : 'dark' });
  };

  #swatch(isOn: boolean, label: string, background: string, pick: () => void) {
    return html`
      <button
        class="swatch"
        style="--swatch: ${background}"
        aria-label=${label}
        aria-pressed=${isOn}
        @click=${pick}
      ></button>
    `;
  }

  protected override render() {
    const { watered } = this;
    const source = this.#site?.settings.source ?? '';
    const isOwn = ![...COLORS.map(([color]) => color as string), ...this.#photos.values()].includes(
      source,
    );
    return html`
      <div class="themed-controls">
        <div class="swatches" role="group" aria-label="Colour of this site">
          ${COLORS.map(([color, name]) =>
            this.#swatch(source === color, name, color || '#6750a4', () => this.#pick(color)),
          )}
          ${PHOTOS.map(([file, name]) =>
            this.#swatch(
              this.#photos.get(file) === source,
              name,
              `url(${picture(file)}) center / cover`,
              () => this.#pickPhoto(file),
            ),
          )}
          <label
            class="swatch own"
            style="--swatch: ${isOwn ? source : 'transparent'}"
            ?data-on=${isOwn}
            title="Your own"
          >
            <m3e-icon>colorize</m3e-icon>
            <input
              type="color"
              aria-label="Your own colour"
              .value=${isOwn ? source : '#6750a4'}
              @change=${(event: Event) => this.#pick((event.target as HTMLInputElement).value)}
            />
          </label>
        </div>
        <m3e-icon-button
          variant="tonal"
          aria-label="Switch between light and dark"
          @click=${this.#flip}
        >
          <m3e-icon>contrast</m3e-icon>
        </m3e-icon-button>
      </div>
      <div class="watering">
        <div class="today">
          <strong>Sunday watering</strong>
          <span>${watered} of ${PLANTS} plants done</span>
          <m3e-linear-progress
            wavy
            thickness="8"
            value=${watered / PLANTS}
            label="Plants done"
          ></m3e-linear-progress>
          <m3e-button size="m" @click=${() => (this.watered = watered < PLANTS ? watered + 1 : 0)}>
            <m3e-icon slot="icon">${watered < PLANTS ? 'water_drop' : 'replay'}</m3e-icon>
            ${watered < PLANTS ? 'Water the next one' : 'Start over'}
          </m3e-button>
        </div>
        <div class="driest">
          <m3e-shape name="9-sided-cookie"><m3e-icon>potted_plant</m3e-icon></m3e-shape>
          <span><strong>Pilea</strong>Very thirsty</span>
        </div>
        <label class="reminder">
          <span><strong>Remind me</strong>Sundays at 9:00</span>
          <m3e-switch checked></m3e-switch>
        </label>
      </div>
    `;
  }
}
customElements.define('docs-theme-demo', DocsThemeDemo);

const THEME = snippet(
  'ts',
  `
  import { applyTheme } from 'lit-m3e/theme';

  const page = document.documentElement;
  applyTheme(page, { source: '#c25e00' });
  `,
);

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
          Every Material 3 Expressive component, built with Lit. Use them in React, Svelte, Vue or a
          plain HTML file.
        </p>
        <div class="hero-actions">
          <m3e-button size="m" href=${href('start')}>Get started</m3e-button>
          <m3e-button size="m" variant="tonal" href=${href('components')}>Components</m3e-button>
        </div>
      </div>
      <a class="skip" href="#layout" data-site-only>Skip the apps</a>
      <docs-wall></docs-wall>
    </section>

    <section class="feature" aria-labelledby="layout">
      <div>
        <h2 id="layout">Layout that moves by itself</h2>
        <p>
          Give <code>autoLayout()</code> a list or a grid. From then on, whenever you add, remove or
          reorder something in it, the rest slides into place. Try dragging something.
        </p>
        ${codeBlock(AUTO_LAYOUT)}
        <m3e-button variant="text" href=${href('motion')}>More about motion</m3e-button>
      </div>
      <docs-layout-demo class="panel"></docs-layout-demo>
    </section>

    <section class="feature reverse" aria-labelledby="springs">
      <div>
        <h2 id="springs">Everything is a little springy</h2>
        <p>
          Components move on Material’s own springs. Interrupt one halfway and it changes course
          from where it is, without a jump or a restart. Press anywhere in the panel, or drag
          around.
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
        <h2 id="shapes">Shapes that morph</h2>
        <p>
          All 35 shapes in the Material library are included, and each can morph into any other. Use
          them to crop images or as backgrounds. Click a shape to change it.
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

    <section class="feature reverse" aria-labelledby="theming">
      <div>
        <h2 id="theming">Pick a colour, any colour</h2>
        <p>
          Go on, try one. The whole site changes with it: <code>applyTheme()</code> makes every
          colour from the one you give it, for light and dark. A photo works too.
        </p>
        ${codeBlock(THEME)}
        <m3e-button variant="text" href=${href('theming')}>More about theming</m3e-button>
      </div>
      <docs-theme-demo class="panel"></docs-theme-demo>
    </section>

    <section class="frameworks" aria-labelledby="frameworks">
      <h2 id="frameworks">Use it with any framework</h2>
      <p>
        The components are custom elements that work in forms and can be rendered on the server.
        There are typed components for React, and types for Svelte, Vue and JSX.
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
