import { html, LitElement } from 'lit';
import { state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/chip';
import 'lit-m3e/fab';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import type { M3eIconButton } from 'lit-m3e/icon-button';
import 'lit-m3e/list';
import 'lit-m3e/loading-indicator';
import { animate, animateLayout } from 'lit-m3e/motion';
import 'lit-m3e/progress';
import 'lit-m3e/shape';
import type { M3eShape, ShapeName } from 'lit-m3e/shape';
import 'lit-m3e/slider';
import type { M3eSlider } from 'lit-m3e/slider';
import 'lit-m3e/switch';
import 'lit-m3e/tabs';
import 'lit-m3e/theme';
import 'lit-m3e/toolbar';
import { landscape, portrait } from '../art.js';
import { snippet } from '../page.js';
import { href } from '../router.js';
import { codeBlock } from './code.js';
import './home.css';

/* The wall: small screens, each with colours of its own. */

const SONGS = [
  ['Slow tide', 'Harbour Lights', 1, '8-leaf-clover'],
  ['Ember season', 'Red Alder', 6, 'soft-burst'],
  ['Violet hour', 'Nightjar', 4, 'flower'],
] as const;

class DocsPlayer extends LitElement {
  @state() private song = 0;
  @state() private playing = false;
  @state() private position = 0.35;
  #timer = 0;

  protected override createRenderRoot() {
    return this;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.#timer);
  }

  #skip = (step: number) => () => {
    this.song = (this.song + step + SONGS.length) % SONGS.length;
    this.position = 0;
  };

  #play = (event: Event) => {
    this.playing = (event.currentTarget as M3eIconButton).selected;
    clearInterval(this.#timer);
    if (!this.playing) return;
    this.#timer = window.setInterval(() => (this.position = (this.position + 0.005) % 1), 500);
  };

  protected override render() {
    const [title, artist, seed, shape] = SONGS[this.song]!;
    const cover = landscape(seed, 480, 480);
    return html`
      <m3e-theme source="image" variant="vibrant" scheme="dark" crossfade>
        <div class="tile player">
          <m3e-shape name=${shape} ?spin=${this.playing}>
            <img src=${cover} alt="" />
          </m3e-shape>
          <strong>${title}</strong>
          <span>${artist}</span>
          <m3e-linear-progress
            ?wavy=${this.playing}
            value=${this.position}
            label="Played"
          ></m3e-linear-progress>
          <m3e-button-group aria-label="Playback" size="l">
            <m3e-icon-button
              variant="tonal"
              width="narrow"
              aria-label="Previous"
              @click=${this.#skip(-1)}
            >
              <m3e-icon>skip_previous</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button toggle width="wide" aria-label="Play" @change=${this.#play}>
              <m3e-icon filled>play_arrow</m3e-icon>
              <m3e-icon slot="selected-icon">pause</m3e-icon>
            </m3e-icon-button>
            <m3e-icon-button
              variant="tonal"
              width="narrow"
              aria-label="Next"
              @click=${this.#skip(1)}
            >
              <m3e-icon>skip_next</m3e-icon>
            </m3e-icon-button>
          </m3e-button-group>
        </div>
      </m3e-theme>
    `;
  }
}
customElements.define('docs-player', DocsPlayer);

const alarm = (hours: string, minutes: string, half: string, on: boolean) => html`
  <label class="alarm" ?data-on=${on}>
    <span class="digits"
      >${hours}<span>${minutes}<small>${half}</small></span></span
    >
    <m3e-switch
      ?checked=${on}
      aria-label="${hours}:${minutes} ${half}"
      @change=${(event: Event) => {
        const element = event.currentTarget as HTMLElement & { checked: boolean };
        element.closest('.alarm')!.toggleAttribute('data-on', element.checked);
      }}
    ></m3e-switch>
  </label>
`;

const alarms = html`
  <m3e-theme source="#6442d6" scheme="dark">
    <div class="tile alarms">
      <strong class="tile-title">Feeding times</strong>
      <div>${alarm('07', '30', 'AM', true)} ${alarm('12', '30', 'PM', false)}</div>
    </div>
  </m3e-theme>
`;

const invitation = html`
  <m3e-theme source="#b3261e" variant="expressive" scheme="light">
    <div class="tile invitation">
      <img src=${landscape(6)} alt="" />
      <strong class="tile-title">Music night out</strong>
      <dl>
        <div>
          <dt>Where</dt>
          <dd>Echo Bridge</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd>10:30 pm</dd>
        </div>
      </dl>
      <m3e-button-group
        variant="connected"
        selection="single"
        required
        size="m"
        aria-label="Your answer"
      >
        <m3e-button variant="tonal" selected
          ><m3e-icon slot="icon">check_circle</m3e-icon>Going</m3e-button
        >
        <m3e-button variant="tonal">Maybe</m3e-button>
        <m3e-button variant="tonal">No</m3e-button>
      </m3e-button-group>
    </div>
  </m3e-theme>
`;

const people = html`
  <m3e-theme source="#0b57d0" scheme="light">
    <div class="tile people">
      <strong class="tile-title">Aura wave</strong>
      <m3e-list variant="segmented" aria-label="Messages">
        ${[
          ['Andrea', 'They’ve just announced more seats', 3],
          ['Camila', 'Yesss I’ve been waiting all month', 1],
          ['Mark', 'Seattle, Washington', 5],
        ].map(
          ([name, text, seed]) => html`
            <m3e-list-item interactive supporting-text=${text as string}>
              <m3e-avatar slot="leading" src=${portrait(seed as number)} alt=""></m3e-avatar>${name}
            </m3e-list-item>
          `,
        )}
      </m3e-list>
    </div>
  </m3e-theme>
`;

const climate = html`
  <m3e-theme source="#c25e00" variant="vibrant" scheme="light">
    <div class="tile climate">
      <strong class="tile-title">Living room</strong>
      <output class="digits">21°</output>
      <m3e-slider
        size="xl"
        min="14"
        max="28"
        value="21"
        aria-label="Temperature"
        @input=${(event: Event) => {
          const slider = event.currentTarget as M3eSlider;
          slider.parentElement!.querySelector('output')!.textContent = `${slider.value}°`;
        }}
      >
        <m3e-icon slot="icon">thermostat</m3e-icon>
      </m3e-slider>
    </div>
  </m3e-theme>
`;

const format = (icon: string, label: string, on = false) => html`
  <m3e-icon-button variant="standard" toggle ?selected=${on} aria-label=${label}>
    <m3e-icon>${icon}</m3e-icon>
  </m3e-icon-button>
`;

const editor = html`
  <m3e-theme source="#146c2e" variant="fruit-salad" scheme="light">
    <div class="tile editor">
      <strong class="tile-title">Make it lush</strong>
      <p>Water the monstera on Sundays, and the fern whenever it looks at you like that.</p>
      <m3e-toolbar color="vibrant" aria-label="Text style">
        ${format('format_bold', 'Bold', true)} ${format('format_italic', 'Italic')}
        ${format('format_underlined', 'Underline')}
        <m3e-fab slot="fab" size="s" variant="tertiary" aria-label="Edit">
          <m3e-icon slot="icon">edit</m3e-icon>
        </m3e-fab>
      </m3e-toolbar>
    </div>
  </m3e-theme>
`;

const timer = html`
  <m3e-theme source="#c2185b" variant="vibrant" scheme="light">
    <div class="tile timer">
      <m3e-circular-progress wavy value="0.62" label="Time left"></m3e-circular-progress>
      <span class="digits">12:40</span>
      <m3e-button size="m">Pause</m3e-button>
    </div>
  </m3e-theme>
`;

const recipe = html`
  <m3e-theme source="#006a6a" scheme="dark">
    <div class="tile">
      <strong class="tile-title">What is for dinner?</strong>
      <m3e-chip-set selection="multiple" aria-label="Filter">
        <m3e-chip selected>Quick</m3e-chip>
        <m3e-chip>Vegan</m3e-chip>
        <m3e-chip selected>For two</m3e-chip>
        <m3e-chip>Spicy</m3e-chip>
        <m3e-chip>Soup</m3e-chip>
      </m3e-chip-set>
    </div>
  </m3e-theme>
`;

const loading = html`
  <m3e-theme source="#7a7a00" variant="vibrant" scheme="light">
    <div class="tile loading">
      <m3e-loading-indicator label="Finding a way"></m3e-loading-indicator>
      <strong class="tile-title">Finding a way…</strong>
    </div>
  </m3e-theme>
`;

/* What the library does that others do not. */

const PLANTS = ['Monstera', 'Pothos', 'Snake plant', 'Fern', 'ZZ plant', 'Fig'];

/** A list that becomes a grid, with one line of code. */
class DocsLayoutDemo extends LitElement {
  @state() private grid = false;
  @state() private items = PLANTS.map((name, i) => ({ name, i }));

  protected override createRenderRoot() {
    return this;
  }

  #change(change: () => void) {
    const box = this.querySelector<HTMLElement>('.plants')!;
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
      <div class="plants" ?data-grid=${this.grid}>
        ${repeat(
          this.items,
          ({ i }) => i,
          ({ name, i }) => html`
            <div class="plant" data-layout-id="plant-${i}">
              <img data-layout-id="picture-${i}" src=${landscape(i + 1, 320, 320)} alt="" />
              <span data-layout-id="name-${i}">${name}</span>
            </div>
          `,
        )}
      </div>
    `;
  }
}
customElements.define('docs-layout-demo', DocsLayoutDemo);

const throwBall = (event: PointerEvent) => {
  const field = event.currentTarget as HTMLElement;
  const { left, top, width, height } = field.getBoundingClientRect();
  // From the middle, where they start.
  const to = `${event.clientX - left - width / 2}px ${event.clientY - top - height / 2}px`;
  for (const ball of field.querySelectorAll<HTMLElement>('m3e-shape')) {
    const from = ball.style.translate || '0px 0px';
    ball.style.translate = to;
    animate(ball, { translate: [from, to] }, { spring: ball.dataset['spring'] as 'slow-spatial' });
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
const nextShape = (event: Event) => {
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
      <div class="hero-text">
        <h1 tabindex="-1">Material 3 Expressive for every framework</h1>
        <p>
          The whole design system as web components, built with Lit. True to the specification down
          to the token, on springs that people can catch in the middle.
        </p>
        <div class="hero-actions">
          <m3e-button size="m" href=${href('start')}>Get started</m3e-button>
          <m3e-button size="m" variant="outlined" href=${href('components')}>Components</m3e-button>
        </div>
      </div>
      <div class="wall">
        <div><docs-player></docs-player>${editor}${loading}</div>
        <div>${invitation}${climate}${recipe}</div>
        <div>${alarms}${people}${timer}</div>
      </div>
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
          Every movement runs on the springs of the motion scheme. Press anywhere, and again before
          they arrive: they turn around with the speed they have.
        </p>
      </div>
      <div class="panel field" @pointerdown=${throwBall}>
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
            <button aria-label="Next shape" @click=${nextShape}>
              <m3e-shape name=${SHAPES[i]!} press="circle"></m3e-shape>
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
