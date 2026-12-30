import { html, LitElement, type TemplateResult } from 'lit';
import { state } from 'lit/decorators.js';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { animate, prefersReducedMotion } from 'lit-m3e/motion';
import 'lit-m3e/theme';
import { fontsReady } from '../fonts.js';
import './apps.js';
import './chat.js';
import { Drift } from './drift.js';
import './photo.js';
import './player.js';
import './wall.css';

/** The fonts that only the wall has. */
export const wallReady = () =>
  fontsReady(
    "16px 'Instrument Serif'",
    "italic 16px 'Instrument Serif'",
    "16px 'Six Caps'",
    "16px 'Roboto Mono Variable'",
  );

/** Where each column starts, and which way it goes first. */
const STARTS = [
  [0.2, 1],
  [0.5, -1],
  [0.78, 1],
  [0.45, -1],
  [0.3, 1],
] as const;

/** They stay light or dark, whatever the site is. `wall.css` has the colours of each. */
const themed = (scheme: string) => (phone: TemplateResult) =>
  html`<m3e-theme scheme=${scheme}>${phone}</m3e-theme>`;
const light = themed('light');
const dark = themed('dark');

interface Column {
  element: HTMLElement;
  drift: Drift;
  /** Why it stands still. */
  holds: Set<string>;
  timer?: number;
}

/**
 * Phones with apps made of the library, in columns that drift up and down. A column stops while
 * people do something in it, and all of them stop with the button.
 */
class DocsWall extends LitElement {
  @state() private paused = false;
  @state() private visible = false;
  #placed = false;
  #columns: Column[] = [];
  #sizes?: ResizeObserver;
  #views?: IntersectionObserver;

  protected override createRenderRoot() {
    return this;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.#watch();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
    this.#views?.disconnect();
    this.visible = false;
    this.#sync();
  }

  protected override firstUpdated() {
    const scroller = this.querySelector('.wall-columns')!;
    this.#columns = [...scroller.querySelectorAll<HTMLElement>('.wall-column')].map(
      (element, i) => {
        const [start, direction] = STARTS[i]!;
        const drift = new Drift(element.firstElementChild as HTMLElement, direction, start);
        return { element, drift, holds: new Set() };
      },
    );
    for (const column of this.#columns) this.#listen(column);
    this.#watch();
  }

  #watch() {
    this.#sizes = new ResizeObserver(() => {
      for (const { drift } of this.#columns) drift.resize();
      if (this.#placed) return;
      this.#placed = true;
      // The one in the middle, with more to see on both sides.
      this.#toMiddle(this.#columns[2]!.element, 'instant');
    });
    this.#sizes.observe(this);
    this.#views = new IntersectionObserver(([entry]) => {
      this.visible = entry!.isIntersecting;
    });
    this.#views.observe(this);
  }

  #listen(column: Column) {
    const { element, drift, holds } = column;
    const hold = (reason: string) => {
      holds.add(reason);
      this.#sync();
    };
    const release = (reason: string) => {
      holds.delete(reason);
      this.#sync();
    };
    element.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType !== 'touch') hold('hover');
    });
    element.addEventListener('pointerleave', () => release('hover'));
    // After a press it waits a little, for the next one.
    element.addEventListener('pointerdown', () => {
      clearTimeout(column.timer);
      hold('press');
    });
    for (const end of ['pointerup', 'pointercancel'] as const) {
      element.addEventListener(end, () => {
        clearTimeout(column.timer);
        column.timer = window.setTimeout(() => release('press'), 3000);
      });
    }
    element.addEventListener('focusin', ({ target }) => {
      if (!(target as Element).matches(':focus-visible')) return;
      hold('focus');
      drift.show(target as Element, (from, to) => {
        animate(element.firstElementChild!, { translate: [`0px ${from}px`, `0px ${to}px`] });
      });
    });
    element.addEventListener('focusout', () => release('focus'));
    // One at the edge comes in.
    element.addEventListener('click', () => {
      const frame = element.parentElement!.getBoundingClientRect();
      const { left, right } = element.getBoundingClientRect();
      if (left < frame.left || right > frame.right)
        this.#toMiddle(element, prefersReducedMotion() ? 'instant' : 'smooth');
    });
  }

  /** `scrollIntoView` would scroll the page too. */
  #toMiddle(column: HTMLElement, behavior: ScrollBehavior) {
    const scroller = column.parentElement!;
    const [at, frame] = [column, scroller].map((element) => element.getBoundingClientRect());
    const left = at!.left + at!.width / 2 - frame!.left - frame!.width / 2;
    scroller.scrollBy({ left, behavior });
  }

  #sync() {
    const moves = this.visible && !this.paused && !prefersReducedMotion();
    for (const { drift, holds } of this.#columns) {
      if (moves && !holds.size) drift.run();
      else drift.stop();
    }
  }

  protected override updated() {
    this.#sync();
  }

  protected override render() {
    const { paused } = this;
    const still = paused || !this.visible;
    const columns = [
      [
        light(html`
          <docs-timer class="phone" .still=${still} role="group" aria-label="Timer"></docs-timer>
        `),
        light(html`<docs-note class="phone" role="group" aria-label="Note"></docs-note>`),
      ],
      [
        light(html`
          <docs-invitation class="phone" role="group" aria-label="Invitation"></docs-invitation>
        `),
        dark(html`<docs-chat class="phone" role="group" aria-label="Chat"></docs-chat>`),
      ],
      [
        dark(html`<docs-photo class="phone" role="group" aria-label="Photo editor"></docs-photo>`),
        dark(
          html`<docs-player class="phone" role="group" aria-label="Music player"></docs-player>`,
        ),
      ],
      [
        light(html`
          <docs-assistant
            class="phone"
            .still=${still}
            role="group"
            aria-label="Assistant"
          ></docs-assistant>
        `),
        dark(html`<docs-alarms class="phone" role="group" aria-label="Alarms"></docs-alarms>`),
      ],
      [
        light(html`<docs-climate class="phone" role="group" aria-label="Climate"></docs-climate>`),
        light(html`<docs-concert class="phone" role="group" aria-label="Concert"></docs-concert>`),
      ],
    ];
    return html`
      <m3e-icon-button
        class="wall-pause"
        size="m"
        aria-label=${paused ? 'Move the wall' : 'Pause the wall'}
        @click=${() => (this.paused = !paused)}
      >
        <m3e-icon filled>${paused ? 'play_arrow' : 'pause'}</m3e-icon>
      </m3e-icon-button>
      <div class="wall-columns" tabindex="-1" role="group" aria-label="Apps made with lit-m3e">
        ${columns.map(
          (phones) => html`<div class="wall-column"><div class="wall-track">${phones}</div></div>`,
        )}
      </div>
    `;
  }
}
customElements.define('docs-wall', DocsWall);
