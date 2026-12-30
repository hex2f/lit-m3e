import { html, LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { animate } from 'lit-m3e/motion';

const status = html`
  <div class="status" aria-hidden="true">
    <span>9:30</span>
    <i></i>
    <svg viewBox="0 0 56 14" width="56" height="14" fill="currentColor">
      <path
        d="M1 10h1.500a.500.500 0 0 1 .500.500v2a.500.500 0 0 1-.500.500H1a.500.500 0 0 1-.500-.500v-2A.500.500 0 0 1 1 10Zm4.250-3h1.500a.500.500 0 0 1 .500.500v5a.500.500 0 0 1-.500.500h-1.500a.500.500 0 0 1-.500-.500v-5a.500.500 0 0 1 .500-.500ZM9.500 4H11a.500.500 0 0 1 .500.500v8a.500.500 0 0 1-.500.500H9.500a.500.500 0 0 1-.500-.500v-8A.500.500 0 0 1 9.500 4Zm4.250-3h1.500a.500.500 0 0 1 .500.500v11a.500.500 0 0 1-.500.500h-1.500a.500.500 0 0 1-.500-.500v-11a.500.500 0 0 1 .500-.500Z"
      />
      <path
        d="M27 1.500c3 0 5.700 1.100 7.700 3l-1.500 1.700A9 9 0 0 0 27 3.800a9 9 0 0 0-6.200 2.400l-1.500-1.700a11.300 11.300 0 0 1 7.700-3Zm0 4.300c1.900 0 3.600.700 4.900 1.900l-1.600 1.700a4.900 4.900 0 0 0-6.600 0l-1.600-1.700A7.200 7.200 0 0 1 27 5.800Zm0 4.200c.700 0 1.400.300 1.900.700L27 12.900l-1.900-2.200c.500-.400 1.200-.700 1.900-.700Z"
      />
      <rect x="38" y="2" width="15" height="10.500" rx="3" />
      <rect x="54" y="5.250" width="1.800" height="4" rx=".9" />
    </svg>
  </div>
`;

/**
 * A phone that runs an app. All phones have the same fixed size, so nothing that happens on one of
 * them can move the others.
 */
export abstract class Phone extends LitElement {
  protected abstract app(): unknown;

  protected override createRenderRoot() {
    return this;
  }

  protected override render() {
    return html`${status}${this.app()}<i class="gesture-bar" aria-hidden="true"></i>`;
  }
}

/** Text whose characters roll over when they change. */
class DocsRoll extends LitElement {
  @property() value = '';

  protected override createRenderRoot() {
    return this;
  }

  protected override render() {
    return html`
      <span class="hidden">${this.value}</span>
      ${[...this.value].map((character) => html`<span aria-hidden="true"><b>${character}</b></span>`)}
    `;
  }

  protected override updated(changed: Map<string, unknown>) {
    const old = changed.get('value') as string | undefined;
    if (!old || old.length !== this.value.length) return;
    const way = old < this.value ? 1 : -1;
    const cells = this.querySelectorAll<HTMLElement>('[aria-hidden]');
    [...this.value].forEach((character, i) => {
      if (character === old[i]) return;
      const cell = cells[i]!;
      cell.dataset['old'] = old[i]!;
      const pseudoElement = '::before';
      animate(cell, { translate: ['0px 0%', `0px ${way * -30}%`] }, { pseudoElement });
      animate(cell, { opacity: [1, 0] }, { spring: 'fast-effects', pseudoElement });
      animate(cell.firstElementChild!, { translate: [`0px ${way * 30}%`, '0px 0%'] });
      animate(cell.firstElementChild!, { opacity: [0, 1] }, { spring: 'default-effects' });
    });
  }
}
customElements.define('docs-roll', DocsRoll);
