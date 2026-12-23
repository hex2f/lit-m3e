import { html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import 'lit-m3e/avatar';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/list';
import 'lit-m3e/loading-indicator';
import { prefersReducedMotion } from 'lit-m3e/motion';
import 'lit-m3e/progress';
import 'lit-m3e/slider';
import type { M3eSlider } from 'lit-m3e/slider';
import 'lit-m3e/switch';
import type { M3eSwitch } from 'lit-m3e/switch';
import 'lit-m3e/toolbar';
import { picture } from '../pictures.js';
import { Phone } from './phone.js';

/** Counts down from the start, as long as the wall moves. */
class DocsTimer extends Phone {
  /** The wall stands still. */
  @property({ attribute: false }) still = false;
  @state() private running = !prefersReducedMotion();
  @state() private left = 12 * 60 + 40;
  @state() private total = 20 * 60;
  #timer = 0;
  /** People have started it, so it does not depend on the wall any more. */
  #own = false;

  override connectedCallback() {
    super.connectedCallback();
    this.#timer = window.setInterval(this.#tick, 1000);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.#timer);
  }

  get #counts() {
    return this.running && (this.#own || !this.still);
  }

  #tick = () => {
    if (!this.#counts) return;
    this.left = Math.max(0, this.left - 1);
    if (!this.left) this.running = false;
  };

  #toggle = () => {
    this.#own = true;
    if (!this.left) this.left = this.total;
    this.running = !this.running;
  };

  #more = () => {
    this.left = Math.min(this.left + 60, 99 * 60);
    this.total = Math.max(this.total, this.left);
  };

  protected override app() {
    const time = [Math.floor(this.left / 60), this.left % 60];
    return html`
      <p class="title">Focaccia</p>
      <p>Second rise. It should wobble when you nudge the tin.</p>
      <div class="dial" role="timer" aria-label="Time left">
        <m3e-circular-progress
          ?wavy=${this.#counts}
          thickness="12"
          value=${this.left / this.total}
          aria-hidden="true"
        ></m3e-circular-progress>
        <docs-roll value=${time.map((part) => String(part).padStart(2, '0')).join(':')}></docs-roll>
      </div>
      <div class="actions">
        <m3e-button size="l" @click=${this.#toggle}>
          <span class="swap">
            <span ?data-on=${this.running}>Pause</span>
            <span ?data-on=${!this.running}>Start</span>
          </span>
        </m3e-button>
        <m3e-button size="l" variant="tonal" @click=${this.#more}>+1 min</m3e-button>
      </div>
    `;
  }
}
customElements.define('docs-timer', DocsTimer);

const PAPERS = ['yellow', 'mint', 'rose'];

/** A note. Its toolbar changes the text, which has room for all of it. */
class DocsNote extends Phone {
  @state() private paper = 0;
  @state() private styles: ReadonlySet<string> = new Set(['marked']);

  #toggle(style: string) {
    const styles = new Set(this.styles);
    if (!styles.delete(style)) styles.add(style);
    this.styles = styles;
  }

  #format(style: string, icon: string, label: string) {
    return html`
      <m3e-icon-button
        variant="standard"
        toggle
        ?selected=${this.styles.has(style)}
        aria-label=${label}
        @change=${() => this.#toggle(style)}
      >
        <m3e-icon>${icon}</m3e-icon>
      </m3e-icon-button>
    `;
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.dataset['paper'] = PAPERS[this.paper];
  }

  protected override app() {
    return html`
      <p class="title">Make it lush</p>
      <div class="frames">
        <img src=${picture('plant-1')} width="480" height="560" alt="A pilea in a red pot" />
        <img src=${picture('plant-3')} width="480" height="560" alt="A cactus in a blue pot" />
      </div>
      <p class="text ${[...this.styles].join(' ')}">
        Water the pilea on <mark>Sundays</mark>. The cactus says it is fine. It always
        says&nbsp;that.
      </p>
      <m3e-toolbar color="vibrant" aria-label="Text style">
        ${this.#format('marked', 'ink_highlighter', 'Highlight')}
        ${this.#format('italic', 'format_italic', 'Italic')}
        ${this.#format('underlined', 'format_underlined', 'Underline')}
        <m3e-icon-button
          variant="standard"
          aria-label="Next paper"
          @click=${() => (this.paper = (this.paper + 1) % PAPERS.length)}
        >
          <m3e-icon>palette</m3e-icon>
        </m3e-icon-button>
      </m3e-toolbar>
    `;
  }
}
customElements.define('docs-note', DocsNote);

const ANSWERS = [
  ['going', 'music_note', 'Going'],
  ['no', 'block', 'Can’t'],
  ['maybe', 'help', 'Maybe'],
] as const;

class DocsInvitation extends Phone {
  @state() private answer = 'going';

  protected override app() {
    return html`
      <div class="poster">
        <img src=${picture('stage')} width="640" height="480" alt="" />
        <p class="title">Late set</p>
      </div>
      <dl>
        <div>
          <dt>Where</dt>
          <dd>Echo Bridge</dd>
        </div>
        <div>
          <dt>Registration</dt>
          <dd>Open</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd>10:30 pm</dd>
        </div>
        <div>
          <dt>With Noor</dt>
          <dd><docs-roll value=${this.answer === 'going' ? '79' : '78'}></docs-roll> going</dd>
        </div>
      </dl>
      <m3e-button-group variant="connected" selection="single" required aria-label="Your answer">
        ${ANSWERS.map(
          ([value, icon, label]) => html`
            <m3e-button
              variant="tonal"
              value=${value}
              ?selected=${value === this.answer}
              @change=${() => (this.answer = value)}
            >
              <m3e-icon slot="icon">${icon}</m3e-icon>${label}
            </m3e-button>
          `,
        )}
      </m3e-button-group>
    `;
  }
}
customElements.define('docs-invitation', DocsInvitation);

const IDEAS = [
  ['room-1', 'Armchair'],
  ['room-2', 'Lamp'],
  ['room-3', 'Table'],
] as const;

/** An assistant with its ideas in a pile. The one that people press comes to the front. */
class DocsAssistant extends Phone {
  @property({ attribute: false }) still = false;
  @state() private order = [0, 1, 2];
  @state() private listening = false;

  #front(idea: number) {
    const rest = this.order.filter((other) => other !== idea);
    // The one in front makes room for the next.
    this.order = this.order[0] === idea ? [...rest, idea] : [idea, ...rest];
  }

  protected override app() {
    return html`
      <div class="ideas" role="group" aria-label="Ideas">
        ${IDEAS.map(
          ([name, label], i) => html`
            <button
              data-place=${this.order.indexOf(i)}
              aria-label=${label}
              @click=${() => this.#front(i)}
            >
              <img src=${picture(name)} width="420" height="420" alt="" />
            </button>
          `,
        )}
      </div>
      <m3e-loading-indicator
        label="Looking for more"
        value=${this.still ? 0.5 : nothing}
      ></m3e-loading-indicator>
      <div class="prompt">
        <p class="swap">
          <span ?data-on=${!this.listening}>A corner for slow Sundays, but make it sunny</span>
          <span ?data-on=${this.listening}>Listening…</span>
        </p>
        <m3e-icon-button
          toggle
          aria-label="Speak"
          ?selected=${this.listening}
          @change=${() => (this.listening = !this.listening)}
        >
          <m3e-icon>graphic_eq</m3e-icon>
        </m3e-icon-button>
      </div>
    `;
  }
}
customElements.define('docs-assistant', DocsAssistant);

const ALARMS = [
  ['07', '30', 'AM'],
  ['12', '30', 'PM'],
  ['05', '45', 'PM'],
  ['09', '15', 'PM'],
] as const;

class DocsAlarms extends Phone {
  @state() private on: readonly boolean[] = [true, false, false, true];

  protected override app() {
    const next = ALARMS[this.on.indexOf(true)];
    return html`
      <p class="title"><m3e-icon filled>pets</m3e-icon>Feeding times</p>
      <div class="alarms">
        ${ALARMS.map(
          ([hours, minutes, half], i) => html`
            <label ?data-on=${this.on[i]}>
              <span class="hours">${hours}</span>
              <span class="minutes">${minutes}</span>
              <span class="half">${half}</span>
              <m3e-switch
                ?checked=${this.on[i]}
                aria-label="${hours}:${minutes} ${half}"
                @change=${(event: Event) =>
                  (this.on = this.on.with(i, (event.currentTarget as M3eSwitch).checked))}
              ></m3e-switch>
            </label>
          `,
        )}
      </div>
      <p class="next">
        ${next ? `Next for Pickles: ${Number(next[0])}:${next[1]} ${next[2]}` : 'Pickles is not amused'}
      </p>
    `;
  }
}
customElements.define('docs-alarms', DocsAlarms);

const COLDEST = 14;
const WARMEST = 28;

const MODES = [
  ['mode_heat', 'Heat'],
  ['ac_unit', 'Cool'],
  ['mode_fan', 'Fan'],
] as const;

/** The screen is as warm as the room will be. */
class DocsClimate extends Phone {
  @state() private degrees = 21;
  @state() private mode = 'Heat';

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const warmth = (this.degrees - COLDEST) / (WARMEST - COLDEST);
    this.style.setProperty('--warmth', `${Math.round(warmth * 100)}%`);
  }

  protected override app() {
    return html`
      <p class="title">Living room</p>
      <docs-roll value="${this.degrees}°"></docs-roll>
      <p>It is 19° now, with a draught from the door.</p>
      <m3e-slider
        vertical
        size="xl"
        no-end-stop
        min=${COLDEST}
        max=${WARMEST}
        value=${this.degrees}
        aria-label="Temperature"
        @input=${(event: Event) =>
          (this.degrees = Math.round((event.currentTarget as M3eSlider).value))}
      >
        <m3e-icon slot="icon">thermostat</m3e-icon>
      </m3e-slider>
      <div class="modes" role="group" aria-label="Mode">
        ${MODES.map(
          ([icon, name]) => html`
            <m3e-icon-button
              size="m"
              variant="tonal"
              toggle
              ?selected=${name === this.mode}
              aria-label=${name}
              @click=${(event: Event) => {
                event.preventDefault();
                this.mode = name;
              }}
            >
              <m3e-icon>${icon}</m3e-icon>
            </m3e-icon-button>
          `,
        )}
      </div>
    `;
  }
}
customElements.define('docs-climate', DocsClimate);

const POSTS = [
  ['person-1', 'Sol', 'Row four, near the bar'],
  ['person-4', 'Ilse', 'More seats just in'],
  ['person-2', 'June', 'Waited all month!'],
] as const;

class DocsConcert extends Phone {
  @state() private liked: readonly boolean[] = [true, false, false];
  @state() private coming = false;

  protected override app() {
    return html`
      <div class="poster">
        <img src=${picture('record')} width="640" height="480" alt="" />
        <p class="title">Aura wave</p>
      </div>
      <m3e-list variant="segmented" aria-label="Messages">
        ${POSTS.map(
          ([face, name, text], i) => html`
            <m3e-list-item supporting-text=${text}>
              <m3e-avatar slot="leading" src=${picture(face)} alt=""></m3e-avatar>
              ${name}
              <m3e-icon-button
                slot="trailing"
                variant="standard"
                toggle
                aria-label="Like"
                ?selected=${this.liked[i]}
                @change=${() => (this.liked = this.liked.with(i, !this.liked[i]))}
              >
                <m3e-icon>favorite</m3e-icon>
              </m3e-icon-button>
            </m3e-list-item>
          `,
        )}
      </m3e-list>
      <m3e-button size="m" @click=${() => (this.coming = !this.coming)}>
        <span class="swap">
          <span ?data-on=${!this.coming}>Get a ticket</span>
          <span ?data-on=${this.coming}>See you there</span>
        </span>
      </m3e-button>
    `;
  }
}
customElements.define('docs-concert', DocsConcert);
