import { html, nothing } from 'lit';
import { state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import 'lit-m3e/loading-indicator';
import { animate, autoLayout } from 'lit-m3e/motion';
import { picture } from '../pictures.js';
import { Phone } from './phone.js';

interface Message {
  id: number;
  /** Nothing for one's own. */
  from?: 'Noor' | 'Theo' | 'Mina';
  /** Nothing while they are still writing. */
  text?: string;
}

const FACES = { Noor: 'person-3', Theo: 'person-5', Mina: 'person-6' };

const START: Message[] = [
  { id: 1, from: 'Mina', text: 'My feet still hurt. Worth it' },
  { id: 2, from: 'Noor', text: 'For real! Who was it that we heard in the taxi?' },
  { id: 3, text: 'Aurelia! I had it on all week' },
  { id: 4, text: 'Who has the group photo?' },
  { id: 5, from: 'Theo', text: 'Hang on, I’m making an album' },
];

const DRAFTS = ['You’re the best, Theo', 'Same time next week?', 'I’ll bring the snacks'];
const REPLIES = [
  { from: 'Theo', text: 'I know, I know' },
  { from: 'Mina', text: 'Only if we dance' },
  { from: 'Noor', text: 'The good ones, please' },
] as const;

const KEPT = 9;

/** A chat that answers. New messages push the older ones up, which `autoLayout` animates. */
class DocsChat extends Phone {
  @state() private messages = START;
  @state() private draft = DRAFTS[0]!;
  #sent = 0;
  #next = START.length + 1;
  readonly #timers = new Set<number>();
  #stop?: () => void;

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stop?.();
    this.#timers.forEach((timer) => clearTimeout(timer));
  }

  protected override firstUpdated() {
    this.#stop = autoLayout(this.querySelector<HTMLElement>('.messages'), { enter: 'scale' });
  }

  #later(ms: number, action: () => void) {
    const timer = window.setTimeout(() => {
      this.#timers.delete(timer);
      action();
    }, ms);
    this.#timers.add(timer);
  }

  #add(message: Omit<Message, 'id'>) {
    const id = this.#next++;
    this.messages = [...this.messages, { ...message, id }].slice(-KEPT);
    return id;
  }

  #send = (event: Event) => {
    event.preventDefault();
    const text = this.draft.trim();
    if (!text) return;
    this.#add({ text });
    const reply = REPLIES[this.#sent % REPLIES.length]!;
    this.#sent++;
    this.draft = DRAFTS[this.#sent % DRAFTS.length]!;
    this.#later(700, () => {
      const id = this.#add({ from: reply.from });
      this.#later(1500, () => this.#answer(id, reply.text));
    });
  };

  /** The bubble with the dots grows to the one with the answer. */
  async #answer(id: number, text: string) {
    const bubble = this.querySelector<HTMLElement>(`[data-key='${id}'] p`);
    if (!bubble) return;
    const from = bubble.offsetWidth;
    this.messages = this.messages.map((message) =>
      message.id === id ? { ...message, text } : message,
    );
    await this.updateComplete;
    animate(bubble, { width: [`${from}px`, `${bubble.offsetWidth}px`] });
    animate(bubble.firstElementChild!, { opacity: [0, 1] }, { spring: 'slow-effects' });
  }

  #message = ({ id, from, text }: Message, i: number) => {
    // The name is above the first of several messages of one person, the face next to the last.
    const first = from && this.messages[i - 1]?.from !== from;
    const last = !this.messages[i + 1] || this.messages[i + 1]!.from !== from;
    return html`
      <li data-key=${id} data-from=${from ?? 'me'} ?data-last=${last}>
        ${first ? html`<span class="name">${from}</span>` : nothing}
        ${
          from && last
            ? html`<img src=${picture(FACES[from])} width="28" height="28" alt="" />`
            : nothing
        }
        <p>
          ${
            text
              ? html`<span>${text}</span>`
              : html`<m3e-loading-indicator label="${from!} is writing"></m3e-loading-indicator>`
          }
        </p>
      </li>
    `;
  };

  protected override app() {
    return html`
      <div class="chat-bar">
        <m3e-icon>arrow_back</m3e-icon>
        <div class="crowd" aria-hidden="true">
          ${[3, 4, 5, 6, 1, 2].map(
            (face) => html`<img src=${picture(`person-${face}`)} width="48" height="48" alt="" />`,
          )}
          <i>JB</i><i>LA</i><i></i><i></i>
        </div>
        <m3e-icon filled>videocam</m3e-icon>
        <m3e-icon filled>call</m3e-icon>
        <strong>Music night out</strong>
      </div>
      <div class="chat-panel">
        <ol class="messages" aria-live="polite" aria-label="Messages">
          ${repeat(this.messages, ({ id }) => id, this.#message)}
        </ol>
        <form @submit=${this.#send}>
          <input
            aria-label="Message"
            autocomplete="off"
            enterkeyhint="send"
            .value=${live(this.draft)}
            @input=${(event: Event) =>
              (this.draft = (event.currentTarget as HTMLInputElement).value)}
          />
          <m3e-icon-button aria-label="Send" @click=${this.#send}>
            <m3e-icon>arrow_upward</m3e-icon>
          </m3e-icon-button>
        </form>
      </div>
    `;
  }
}
customElements.define('docs-chat', DocsChat);
