import { html, LitElement, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import 'lit-m3e/card';
import type { Entry } from 'virtual:pages';
import { loadPage } from '../page.js';
import { previewOf } from '../previews.js';
import { href } from '../router.js';

const GROUPS = [
  'Actions',
  'Communication',
  'Containment',
  'Navigation',
  'Selection',
  'Text input',
  'Foundation',
];

/** Motion has a place of its own in the navigation. */
export const byGroup = (components: Entry[]) =>
  GROUPS.map((group) => ({
    group,
    entries: components.filter((entry) => entry.group === group && entry.name !== 'motion'),
  })).filter(({ entries }) => entries.length);

const loaded = new Set<string>();

/** Shows a preview as soon as it comes near the window. */
class DocsPreview extends LitElement {
  @property() name = '';
  @state() private ready = false;
  #observer?: IntersectionObserver;

  protected override createRenderRoot() {
    return this;
  }

  override connectedCallback() {
    super.connectedCallback();
    if ((this.ready ||= loaded.has(this.name))) return;
    this.#observer = new IntersectionObserver(
      async (seen) => {
        if (!seen.some((entry) => entry.isIntersecting)) return;
        this.#observer?.disconnect();
        await loadPage(this.name);
        loaded.add(this.name);
        this.ready = true;
      },
      { rootMargin: '400px' },
    );
    this.#observer.observe(this);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override render() {
    return html`<div class="preview" ?data-ready=${this.ready}>
      <div>${this.ready ? previewOf(this.name)?.() : nothing}</div>
    </div>`;
  }
}
customElements.define('docs-preview', DocsPreview);

let linked: HTMLElement | null = null;
let timer = 0;

const unlink = () => {
  clearTimeout(timer);
  if (linked) linked.style.viewTransitionName = '';
  linked = null;
  delete document.documentElement.dataset.preview;
};

/** The picture of a card and the one at the top of its page are the same one. */
export async function linkPreview(name: string, way: 'opens' | 'closes') {
  const card = document.querySelector<DocsPreview>(`docs-preview[name='${name}']`);
  await card?.updateComplete;
  // Two with the same name would stop the transition.
  unlink();
  linked = card?.querySelector<HTMLElement>('.preview') ?? null;
  if (linked) {
    linked.style.viewTransitionName = 'preview';
    document.documentElement.dataset.preview = way;
  }
  timer = window.setTimeout(unlink, 1500);
}

export const componentsView = (entries: Entry[]) => html`
  <article class="page overview">
    <header class="page-header">
      <div>
        <h1 tabindex="-1">Components</h1>
        <p>
          All components of Material 3 Expressive, with every size, style and state from the design
          kit and the motion from the guidelines.
        </p>
      </div>
    </header>
    ${byGroup(entries).map(
      ({ group, entries: list }) => html`
        <section aria-labelledby=${group}>
          <h2 id=${group}>${group}</h2>
          <div class="gallery">
            ${list.map(
              ({ name, title, summary }) => html`
                <m3e-card
                  variant="filled"
                  href=${href(`components/${name}`)}
                  @click=${() => linkPreview(name, 'opens')}
                >
                  <docs-preview name=${name} inert></docs-preview>
                  <div class="card-text">
                    <h3>${title}</h3>
                    <p>${summary.split(/(?<=\.) /)[0]}</p>
                  </div>
                </m3e-card>
              `,
            )}
          </div>
        </section>
      `,
    )}
  </article>
`;
