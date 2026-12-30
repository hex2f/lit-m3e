import { html, nothing, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import 'lit-m3e/button';
import 'lit-m3e/icon';
import type { ElementApi } from 'virtual:api';
import type { Entry } from 'virtual:pages';
import { markupOf } from '../markup.js';
import { demoTemplate, type Code, type Demo, type Guide, type Page } from '../page.js';
import { previewOf } from '../previews.js';
import { href } from '../router.js';
import { codeLine } from './code.js';
import { onThisPage, slug } from './toc.js';

/** Text with `code` in it. */
const withCode = (text: string) =>
  text.split('`').map((part, i) => (i % 2 ? html`<code>${part}</code>` : part));

export const SOURCE = 'https://github.com/hex2f/lit-m3e/tree/main/packages/lit-m3e/src/';

const example = (demo: Demo) => html`
  <section class="example" aria-labelledby=${slug(demo.title)}>
    <h2 id=${slug(demo.title)}><a href="#${slug(demo.title)}">${demo.title}</a></h2>
    ${demo.text ? html`<p>${withCode(demo.text)}</p>` : nothing}
    <div class="frame">
      ${demoTemplate(demo)}
      ${
        demo.hideCode
          ? nothing
          : html`<docs-code
              .markup=${() => markupOf(demo.content())}
              .source=${demo.source}
            ></docs-code>`
      }
    </div>
  </section>
`;

/** A name on the left, what it does on the right. */
function table<T extends { name: string; description: string }>(
  title: string,
  rows: T[],
  name: (row: T) => unknown,
  details?: (row: T) => unknown,
) {
  if (!rows.length) return nothing;
  return html`
    <h4>${title}</h4>
    <dl class="api">
      ${rows.map(
        (row) => html`
          <div>
            <dt>${name(row)}</dt>
            <dd>
              ${row.description ? html`<p>${unsafeHTML(row.description)}</p>` : nothing}
              ${details?.(row) ?? nothing}
            </dd>
          </div>
        `,
      )}
    </dl>
  `;
}

const code = (text: string) => html`<code>${text}</code>`;
const defaultOf = (value?: string) =>
  value && value !== 'undefined' ? html`<span>Default <code>${value}</code></span>` : nothing;

const elementApi = (tag: string, api: ElementApi) => html`
  <section class="element" aria-labelledby=${tag}>
    <h3 id=${tag}><a href="#${tag}">&lt;${tag}&gt;</a></h3>
    <div class="prose">${unsafeHTML(api.description)}</div>
    ${table(
      'Properties',
      api.properties,
      (p) => html`
        ${code(p.name)}
        ${
          p.attribute && p.attribute !== p.name.toLowerCase()
            ? html`<small>attribute ${code(p.attribute)}</small>`
            : p.attribute
              ? nothing
              : html`<small>${p.readonly ? 'read only' : 'property only'}</small>`
        }
      `,
      (p) => html`
        <p class="type">
          ${p.type ? html`<code>${p.type}</code>` : nothing} ${defaultOf(p.default)}
        </p>
      `,
    )}
    ${table(
      'Events',
      api.events,
      (e) => code(e.name),
      (e) => (e.type === 'Event' ? nothing : html`<p class="type">${code(e.type)}</p>`),
    )}
    ${table('Methods', api.methods, (m) => code(m.name))}
    ${table('Slots', api.slots, (s) => (s.name ? code(s.name) : 'default'))}
    ${table(
      'Custom properties',
      api.css,
      (p) => code(p.name),
      (p) => (p.default ? html`<p class="type">${defaultOf(p.default)}</p>` : nothing),
    )}
    ${table('Parts', api.parts, (p) => code(`::part(${p.name})`))}
  </section>
`;

const neighbour = (entry: Entry | undefined, label: string, side: string) =>
  entry
    ? html`<a class="neighbour ${side}" href=${href(`components/${entry.name}`)}>
        <small>${label}</small>${entry.title}
      </a>`
    : html`<span></span>`;

export function componentView(
  entry: Entry,
  page: Page,
  apis: Record<string, ElementApi>,
  around: readonly (Entry | undefined)[],
  /** More to read after the examples. */
  guide?: Guide,
): TemplateResult {
  const tags = page.tags.filter((tag) => apis[tag]);
  const modules = [...new Set(tags.map((tag) => apis[tag]!.module))];
  const importLine: Code = {
    text: modules.map((name) => `import 'lit-m3e/${name}';`).join('\n'),
    html: `<code>${modules
      .map(
        (name) =>
          `<span style="color:var(--code-token-keyword)">import</span> <span style="color:var(--code-token-string-expression)">'lit-m3e/${name}'</span>;`,
      )
      .join('\n')}</code>`,
  };
  const preview = previewOf(entry.name);
  return html`
    <article class="page">
      <header class="page-header">
        <div>
          <h1 tabindex="-1">${page.title}</h1>
          <p>${withCode(page.summary)}</p>
          ${modules.length && !guide ? codeLine(importLine) : nothing}
          <div class="links">
            ${
              page.spec
                ? html`<m3e-button variant="text" size="xs" href=${page.spec} target="_blank">
                    <m3e-icon slot="icon">menu_book</m3e-icon>Guidelines
                  </m3e-button>`
                : nothing
            }
            ${
              modules[0]
                ? html`<m3e-button
                    variant="text"
                    size="xs"
                    href=${SOURCE + modules[0]}
                    target="_blank"
                  >
                    <m3e-icon slot="icon">code</m3e-icon>Source
                  </m3e-button>`
                : nothing
            }
          </div>
        </div>
        ${
          preview
            ? html`<div class="preview" inert style="view-transition-name: preview">
                <div>${preview()}</div>
              </div>`
            : nothing
        }
      </header>
      ${page.demos.map(example)}
      ${guide ? html`<div class="guide prose">${guide.body()}</div>` : nothing}
      ${
        tags.length
          ? html`<section class="reference" aria-labelledby="api">
              <h2 id="api"><a href="#api">API</a></h2>
              ${tags.map((tag) => elementApi(tag, apis[tag]!))}
            </section>`
          : nothing
      }
      <nav class="neighbours" aria-label="More components" ?hidden=${!around[0] && !around[1]}>
        ${neighbour(around[0], 'Previous', 'start')} ${neighbour(around[1], 'Next', 'end')}
      </nav>
    </article>
    ${onThisPage([
      ...page.demos.map((demo) => ({ id: slug(demo.title), title: demo.title })),
      ...(guide ? [{ id: 'in-code', title: 'In code' }] : []),
      ...(tags.length ? [{ id: 'api', title: 'API' }] : []),
      ...(tags.length > 1 ? tags.map((tag) => ({ id: tag, title: `<${tag}>`, level: 2 })) : []),
    ])}
  `;
}
