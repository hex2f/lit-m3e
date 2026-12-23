import { html, nothing } from 'lit';
import 'lit-m3e/icon';
import 'lit-m3e/list';
import 'lit-m3e/search-bar';
import type { M3eSearchBar } from 'lit-m3e/search-bar';
import 'lit-m3e/search-view';
import type { M3eSearchView } from 'lit-m3e/search-view';
import index, { type Entry } from 'virtual:pages';
import { href } from '../router.js';

interface Result {
  title: string;
  detail: string;
  path: string;
  icon: string;
  score: number;
}

const pathTo = (name: string) => (name === 'motion' ? name : `components/${name}`);

let query = '';

/** 3 for a match at the start, 2 at the start of a word, 1 anywhere. */
function rate(text: string, term: string) {
  const at = text.toLowerCase().indexOf(term);
  if (at < 0) return 0;
  return at === 0 ? 3 : /[\s-]/.test(text[at - 1]!) ? 2 : 1;
}

function find(): Result[] {
  const term = query.trim().toLowerCase();
  const results: Result[] = [];
  const add = (entry: Entry, path: string, icon: string) => {
    const title = Math.max(
      rate(entry.title, term),
      ...entry.tags.map((tag) => rate(tag.slice(4), term)),
    );
    if (title)
      results.push({
        title: entry.title,
        detail: entry.group ?? 'Guide',
        path,
        icon,
        score: title * 10,
      });
    for (const topic of entry.topics) {
      const score = rate(topic, term);
      if (score) {
        const id = topic
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, '-')
          .replace(/^-|-$/g, '');
        results.push({
          title: topic,
          detail: entry.title,
          path: `${path}#${id}`,
          icon: 'tag',
          score,
        });
      }
    }
    if (!title && rate(entry.summary, term) > 1)
      results.push({ title: entry.title, detail: entry.group ?? 'Guide', path, icon, score: 1.5 });
  };
  for (const entry of index.guides)
    if (entry.name !== 'motion') add(entry, entry.name, 'menu_book');
  for (const entry of index.components) add(entry, pathTo(entry.name), 'widgets');
  return results.toSorted((a, b) => b.score - a.score).slice(0, 8);
}

const suggestions: Result[] = ['button', 'list', 'motion', 'theme'].flatMap((name) => {
  const entry = index.components.find((c) => c.name === name);
  return entry
    ? [
        {
          title: entry.title,
          detail: entry.group ?? '',
          path: pathTo(name),
          icon: 'widgets',
          score: 0,
        },
      ]
    : [];
});

const view = () => document.querySelector('m3e-search-view') as M3eSearchView;

export function searchView(update: () => void) {
  const results = query.trim() ? find() : suggestions;
  return html`
    <m3e-search-view
      slot="search"
      @closed=${() => {
        query = '';
        view().bar!.value = '';
        update();
      }}
    >
      <m3e-search-bar
        slot="bar"
        label="Search the docs"
        @input=${(event: Event) => {
          query = (event.currentTarget as M3eSearchBar).value;
          update();
        }}
        @search=${(event: Event) => {
          event.preventDefault();
          const [first] = query.trim() ? find() : [];
          if (!first) return;
          view().hide();
          location.assign(href(first.path));
        }}
      >
        <m3e-icon slot="leading">search</m3e-icon>
        <kbd slot="trailing" aria-hidden="true">/</kbd>
      </m3e-search-bar>
      ${
        results.length
          ? html`<m3e-list aria-label=${query.trim() ? 'Results' : 'Suggestions'}>
              ${results.map(
                ({ title, detail, path, icon }) => html`
                  <m3e-list-item href=${href(path)} supporting-text=${detail}>
                    <m3e-icon slot="leading">${icon}</m3e-icon>${title}
                  </m3e-list-item>
                `,
              )}
            </m3e-list>`
          : html`<p class="nothing">Nothing found for “${query.trim()}”</p>`
      }
      ${nothing}
    </m3e-search-view>
  `;
}

addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.composedPath()[0] as HTMLElement;
  if (target.matches?.('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  view().bar?.focus();
});
