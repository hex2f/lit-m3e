import { html, type TemplateResult } from 'lit';
import type { Guide } from '../page.js';

export const guideView = (guide: Guide): TemplateResult => html`
  <article class="page guide prose">
    <header class="page-header">
      <div>
        <h1 tabindex="-1">${guide.title}</h1>
        <p>${guide.summary}</p>
      </div>
    </header>
    ${guide.body()}
  </article>
`;
