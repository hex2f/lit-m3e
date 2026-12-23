import { html, type PropertyValues } from 'lit';
import { state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/progress';
import 'lit-m3e/shape';
import type { ShapeName } from 'lit-m3e/shape';
import { picture } from '../pictures.js';
import { Phone } from './phone.js';

interface Song {
  title: string;
  artist: string;
  cover: string;
  shape: ShapeName;
  /** Seconds. */
  length: number;
}

const SONGS: Song[] = [
  { title: 'Aurelia', artist: 'Harbour Lights', cover: 'cover-1', shape: 'puffy', length: 200 },
  { title: 'Embers', artist: 'Red Alder', cover: 'cover-2', shape: 'very-sunny', length: 168 },
  { title: 'Verdant', artist: 'Nightjar', cover: 'cover-3', shape: '8-leaf-clover', length: 231 },
];

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Every song has colours and a shape of its own. */
class DocsPlayer extends Phone {
  @state() private song = 0;
  @state() private playing = false;
  @state() private position = 58;
  #timer = 0;

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#play(false);
  }

  #play(playing: boolean) {
    this.playing = playing;
    clearInterval(this.#timer);
    if (!playing) return;
    this.#timer = window.setInterval(() => {
      if (this.position + 1 < SONGS[this.song]!.length) this.position++;
      else this.#skip(1);
    }, 1000);
  }

  #skip(step: number) {
    this.song = (this.song + step + SONGS.length) % SONGS.length;
    this.position = 0;
  }

  /** All songs are there, and one is on show. The others wait at the side that they come from. */
  #layer(i: number) {
    return i === this.song ? 'on' : i < this.song ? 'before' : 'after';
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.dataset['song'] = String(this.song);
    this.toggleAttribute('data-playing', this.playing);
  }

  protected override app() {
    const { shape, length } = SONGS[this.song]!;
    const played = this.position / length;
    return html`
      <m3e-shape class="cover" name=${shape} spring="slow-spatial">
        <div>
          ${SONGS.map(
            ({ cover }, i) => html`
              <img
                ?data-on=${i === this.song}
                src=${picture(cover)}
                width="640"
                height="480"
                alt=""
              />
            `,
          )}
        </div>
      </m3e-shape>
      <div class="titles">
        ${SONGS.map(
          ({ title, artist }, i) => html`
            <p data-layer=${this.#layer(i)}><strong>${title}</strong><span>${artist}</span></p>
          `,
        )}
      </div>
      <div class="controls">
        <m3e-button size="l" @click=${() => this.#play(!this.playing)}>
          <span class="swap">
            <span ?data-on=${!this.playing}>Play</span>
            <span ?data-on=${this.playing}>Pause</span>
          </span>
        </m3e-button>
        <m3e-icon-button size="l" aria-label="Previous song" @click=${() => this.#skip(-1)}>
          <m3e-icon>skip_previous</m3e-icon>
        </m3e-icon-button>
        <m3e-icon-button size="l" aria-label="Next song" @click=${() => this.#skip(1)}>
          <m3e-icon>skip_next</m3e-icon>
        </m3e-icon-button>
        <div class="seek" style="--played: ${played}">
          <m3e-linear-progress
            aria-hidden="true"
            ?wavy=${this.playing}
            value=${played}
          ></m3e-linear-progress>
          <i></i>
          <input
            type="range"
            aria-label="Position"
            aria-valuetext="${clock(this.position)} of ${clock(length)}"
            max=${length}
            .value=${live(String(this.position))}
            @input=${(event: Event) =>
              (this.position = Number((event.currentTarget as HTMLInputElement).value))}
          />
          <span aria-hidden="true">${clock(this.position)}</span>
          <span aria-hidden="true">${clock(length)}</span>
        </div>
      </div>
    `;
  }
}
customElements.define('docs-player', DocsPlayer);
