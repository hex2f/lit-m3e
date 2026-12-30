import { html } from 'lit';
import { state } from 'lit/decorators.js';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { picture } from '../pictures.js';
import { Phone } from './phone.js';

const FILTERS = ['None', 'Simple', 'Violet', 'Coral', 'Dusk'];

const TOOLS = [
  ['ink_eraser', 'Erase'],
  ['crop', 'Crop'],
  ['tune', 'Adjust'],
  ['gradient', 'Filter'],
  ['draw', 'Draw'],
] as const;

/** A photo editor. The picture fades from filter to filter. */
class DocsPhoto extends Phone {
  @state() private filter = 'Violet';
  @state() private tool = 'Filter';
  @state() private saved = false;
  #timer = 0;

  #choose(filter: string) {
    this.filter = filter;
    this.saved = false;
  }

  #save = () => {
    this.saved = true;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => (this.saved = false), 1800);
  };

  protected override app() {
    const arches = picture('arches');
    return html`
      <div class="photo" role="img" aria-label="Arches in the water at sunset">
        ${FILTERS.map(
          (name) => html`
            <img
              data-filter=${name}
              ?data-on=${name === this.filter}
              src=${arches}
              width="640"
              height="640"
              alt=""
            />
          `,
        )}
      </div>
      <div class="filters" role="radiogroup" aria-label="Filter">
        ${FILTERS.map(
          (name) => html`
            <label>
              <input
                type="radio"
                name="photo-filter"
                .checked=${name === this.filter}
                @change=${() => this.#choose(name)}
              />
              <span class="thumb">
                <img data-filter=${name} src=${arches} width="640" height="640" alt="" />
                <m3e-icon>check</m3e-icon>
              </span>
              ${name}
            </label>
          `,
        )}
      </div>
      <div class="tools" role="group" aria-label="Tools">
        ${TOOLS.map(
          ([icon, name]) => html`
            <m3e-icon-button
              variant="tonal"
              toggle
              aria-label=${name}
              ?selected=${name === this.tool}
              @click=${(event: Event) => {
                // One of them is always on.
                event.preventDefault();
                this.tool = name;
              }}
            >
              <m3e-icon>${icon}</m3e-icon>
            </m3e-icon-button>
          `,
        )}
      </div>
      <div class="actions">
        <m3e-button variant="text" size="m" @click=${() => this.#choose('None')}>Cancel</m3e-button>
        <m3e-button size="m" @click=${this.#save}>
          <span class="swap">
            <span ?data-on=${!this.saved}>Save</span>
            <span ?data-on=${this.saved}>Saved</span>
          </span>
        </m3e-button>
      </div>
    `;
  }
}
customElements.define('docs-photo', DocsPhoto);
