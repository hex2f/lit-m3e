import { html, LitElement, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';

export interface Heading {
  id: string;
  title: string;
  level?: number;
}

export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');

/** Links to the headings of the page. The one that is being read is marked. */
class DocsToc extends LitElement {
  @property({ attribute: false }) headings: Heading[] = [];
  @state() private current = '';
  #observer?: IntersectionObserver;
  readonly #visible = new Set<string>();

  protected override createRenderRoot() {
    return this;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has('headings')) this.current = this.headings[0]?.id ?? '';
  }

  protected override updated(changed: PropertyValues<this>) {
    if (!changed.has('headings')) return;
    this.#observer?.disconnect();
    this.#visible.clear();
    // The part of the window where people read.
    this.#observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const { id } = target.querySelector('[id]')!;
          if (isIntersecting) this.#visible.add(id);
          else this.#visible.delete(id);
        }
        const first = this.headings.find(({ id }) => this.#visible.has(id));
        if (first) this.current = first.id;
      },
      { rootMargin: '-160px 0px -50% 0px' },
    );
    for (const { id } of this.headings) {
      const section = document.getElementById(id)?.closest('section');
      if (section) this.#observer.observe(section);
    }
  }

  protected override render() {
    return html`
      <nav aria-labelledby="toc-title">
        <h2 id="toc-title">On this page</h2>
        ${this.headings.map(
          ({ id, title, level = 1 }) => html`
            <a
              href="#${id}"
              data-level=${level}
              aria-current=${this.current === id ? 'true' : 'false'}
              >${title}</a
            >
          `,
        )}
      </nav>
    `;
  }
}
customElements.define('docs-toc', DocsToc);

export const onThisPage = (headings: Heading[]) =>
  html`<docs-toc class="toc" .headings=${headings}></docs-toc>`;
