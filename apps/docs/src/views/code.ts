import { html, LitElement, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import 'lit-m3e/button';
import 'lit-m3e/button-group';
import 'lit-m3e/icon';
import 'lit-m3e/icon-button';
import { snackbar } from 'lit-m3e/snackbar';
import type { Code } from '../page.js';

const copy = (text: string) => async () => {
  await navigator.clipboard.writeText(text);
  snackbar('Copied');
};

export const copyButton = (text: string, label = 'Copy') => html`
  <m3e-icon-button variant="standard" size="s" aria-label=${label} @click=${copy(text)}>
    <m3e-icon>content_copy</m3e-icon>
  </m3e-icon-button>
`;

/** A block of code that is always there. */
export const codeBlock = ({ text, html: markup, lang }: Code) => html`
  <div class="code">
    <pre tabindex="0" data-lang=${lang ?? nothing}>${unsafeHTML(markup)}</pre>
    ${copyButton(text)}
  </div>
`;

/** A line to copy, such as an import. */
export const codeLine = ({ text, html: markup }: Code) => html`
  <div class="code single">
    <pre tabindex="0">${unsafeHTML(markup)}</pre>
    ${copyButton(text)}
  </div>
`;

/** The code of a demo, as HTML and as the template it comes from. Closed at first. */
export class DocsCode extends LitElement {
  @property({ attribute: false }) markup?: () => Code;
  @property({ attribute: false }) source?: Code;
  @state() private shown: 'html' | 'lit' | null = null;
  #last: Code | null = null;

  protected override createRenderRoot() {
    return this;
  }

  protected override render() {
    const code =
      this.shown === 'html' ? this.markup!() : this.shown === 'lit' ? this.source! : null;
    // The old code stays there until the box has closed.
    const last = (this.#last = code ?? this.#last);
    return html`
      <div class="code-bar">
        <m3e-button-group variant="connected" size="xs" aria-label="Code">
          ${(['html', 'lit'] as const).map(
            (kind) => html`
              <m3e-button
                variant="tonal"
                toggle
                .selected=${this.shown === kind}
                @change=${() => (this.shown = this.shown === kind ? null : kind)}
                >${kind === 'html' ? 'HTML' : 'Lit'}</m3e-button
              >
            `,
          )}
        </m3e-button-group>
        ${code ? copyButton(code.text) : nothing}
      </div>
      <div class="code-box" ?inert=${!code} data-open=${code ? '' : nothing}>
        <div><pre tabindex="0">${last ? unsafeHTML(last.html) : nothing}</pre></div>
      </div>
    `;
  }
}
customElements.define('docs-code', DocsCode);
