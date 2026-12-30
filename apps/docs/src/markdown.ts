/**
 * Every page as Markdown, and `llms.txt` with a list of them. Made from the same pages, demos and API
 * as the site. Runs in Node only: the docs plugin writes the files, or serves them while developing.
 */
import type { TemplateResult } from 'lit';
import { parseHTML } from 'linkedom';
import api, { type ElementApi } from 'virtual:api-markdown';
import index, { type Entry } from 'virtual:pages';
import { flatten, markupOf } from './markup.js';
import { loadGuide, loadPage, type Demo, type Guide, type Page } from './page.js';
import { markdownHref } from './router.js';
import { SOURCE } from './views/component.js';
import { byGroup } from './views/components.js';
import { homeView } from './views/home.js';

const ABOUT = 'Material 3 Expressive web components for every framework, built with Lit.';
const COMPONENTS = 'All components of Material 3 Expressive.';

const { document } = parseHTML('<!doctype html><html><body></body></html>');

const blocks = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join('\n\n');
const oneLine = (text: string) => text.replace(/\s+/g, ' ');

/** Code with as many marks around it as it needs. */
function fence(text: string, lang = '') {
  const longest = Math.max(2, ...(text.match(/`{3,}/g) ?? []).map((marks) => marks.length));
  const marks = '`'.repeat(longest + 1);
  return `${marks}${lang}\n${text}\n${marks}`;
}

const code = (text: string) => (text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``);

/** Links go to the Markdown of a page, with the whole address, so that they work in any place. */
const linkTo = (origin: string, path: string) => origin + markdownHref(path);

/* From the HTML of the guides */

const BLOCKS = /^(address|article|div|footer|h\d|header|ol|p|pre|section|ul|m3e-tab-panels)$/;

const isElement = (node: Node): node is Element => node.nodeType === 1;

/** Live parts of the site: they show nothing without a script. */
const isLive = (element: Element) =>
  element.hasAttribute('data-site-only') ||
  /^(button|style|script)$/.test(element.localName) ||
  (element.localName.includes('-') && element.localName !== 'm3e-tab-panels');

function inline(node: Node, origin: string): string {
  if (node.nodeType === 3) return oneLine(node.textContent!);
  if (!isElement(node) || isLive(node)) return '';
  const text = () => [...node.childNodes].map((child) => inline(child, origin)).join('');
  switch (node.localName) {
    case 'code':
      return code(oneLine(node.textContent!));
    case 'a': {
      const to = node.getAttribute('href')!;
      const base = import.meta.env.BASE_URL;
      return `[${text()}](${to.startsWith(base) ? linkTo(origin, to.slice(base.length)) : to})`;
    }
    case 'strong':
    case 'b':
      return `**${text()}**`;
    case 'em':
    case 'i':
      return `*${text()}*`;
    default:
      return text();
  }
}

function block(element: Element, origin: string): string {
  if (isLive(element)) return '';
  const tag = element.localName;
  if (tag === 'pre') return fence(element.textContent!.trim(), element.getAttribute('data-lang')!);
  // The links in headings are only for the address of the heading.
  if (/^h\d$/.test(tag))
    return `${'#'.repeat(Number(tag[1]))} ${oneLine(element.textContent!).trim()}`;
  if (tag === 'ul' || tag === 'ol') {
    return [...element.children]
      .map((item, i) => {
        const mark = tag === 'ol' ? `${i + 1}. ` : '- ';
        return mark + contents(item, origin).replaceAll('\n', `\n${' '.repeat(mark.length)}`);
      })
      .join('\n');
  }
  return contents(element, origin);
}

/** Blocks as they are, and what is between them as paragraphs. */
function contents(parent: Node, origin: string): string {
  const parts = [''];
  for (const child of parent.childNodes) {
    if (isElement(child) && BLOCKS.test(child.localName)) parts.push(block(child, origin), '');
    else parts[parts.length - 1] += inline(child, origin);
  }
  return blocks(...parts.map((part) => part.trim()));
}

function prose(template: TemplateResult, origin: string) {
  const holder = document.createElement('template');
  holder.innerHTML = flatten(template);
  return contents(holder.content, origin);
}

/* Pages */

function example(demo: Demo) {
  // The HTML has all values filled in. What happens in the listeners is only in the template.
  const hasScript = /\s[@.][\w-]+=\$\{/.test(demo.source!.text);
  const parts = demo.hideCode
    ? [demo.text]
    : [
        demo.text,
        fence(markupOf(demo.content(), document).text, 'html'),
        hasScript && 'With Lit:',
        hasScript && fence(`html\`\n${demo.source!.text}\n\``, 'ts'),
      ];
  return parts.some(Boolean) && blocks(`## ${demo.title}`, ...parts);
}

const known = (value?: string) => (value && value !== 'undefined' ? value : undefined);

function list<T extends { name: string; description: string; default?: string }>(
  title: string,
  rows: T[],
  name: (row: T) => string,
  details: (row: T) => (string | false | undefined)[] = () => [],
) {
  if (!rows.length) return '';
  const items = rows.map((row) => {
    const value = known(row.default);
    const facts = [...details(row), value && `default ${code(value)}`].filter(Boolean).join(', ');
    return `- ${name(row)}${facts && ` (${facts})`}${row.description && `: ${row.description}`}`;
  });
  return blocks(`#### ${title}`, items.join('\n'));
}

const elementApi = (tag: string, element: ElementApi) =>
  blocks(
    `### \`<${tag}>\``,
    element.description,
    list(
      'Properties',
      element.properties,
      (p) => code(p.name),
      (p) => [
        p.type && code(p.type),
        !p.attribute
          ? p.readonly
            ? 'read only'
            : 'property only'
          : p.attribute !== p.name.toLowerCase() && `attribute ${code(p.attribute)}`,
      ],
    ),
    list(
      'Events',
      element.events,
      (e) => code(e.name),
      (e) => [e.type !== 'Event' && code(e.type)],
    ),
    list('Methods', element.methods, (m) => code(m.name)),
    list('Slots', element.slots, (s) => (s.name ? code(s.name) : 'default')),
    list('Custom properties', element.css, (p) => code(p.name)),
    list('Parts', element.parts, (p) => code(`::part(${p.name})`)),
  );

function componentPage(page: Page, origin: string, guide?: Guide) {
  const tags = page.tags.filter((tag) => api[tag]);
  const modules = [...new Set(tags.map((tag) => api[tag]!.module))];
  const links = [
    page.spec && `[Guidelines](${page.spec})`,
    modules[0] && `[Source](${SOURCE}${modules[0]})`,
  ];
  return blocks(
    `# ${page.title}`,
    page.summary,
    modules.length > 0 &&
      !guide &&
      fence(modules.map((name) => `import 'lit-m3e/${name}';`).join('\n'), 'ts'),
    links.filter(Boolean).join(' · '),
    ...page.demos.map(example),
    guide && prose(guide.body(), origin),
    tags.length > 0 && '## API',
    ...tags.map((tag) => elementApi(tag, api[tag]!)),
  );
}

/* Lists of pages */

const entryLine = (origin: string, path: string, { title, summary }: Entry) =>
  `- [${title}](${linkTo(origin, path)}): ${summary}`;

const componentLists = (origin: string, heading: (group: string) => string) =>
  byGroup(index.components).map(({ group, entries }) =>
    blocks(
      heading(group),
      entries.map((entry) => entryLine(origin, `components/${entry.name}`, entry)).join('\n'),
    ),
  );

/** See https://llmstxt.org */
const llms = (origin: string) =>
  blocks(
    '# lit-m3e',
    `> ${ABOUT}`,
    'Every page of the docs is also there as Markdown: add `.md` to its address. The pages of the components have examples and the whole API.',
    '## Guides',
    index.guides.map((entry) => entryLine(origin, entry.name, entry)).join('\n'),
    ...componentLists(origin, (group) => `## Components: ${group}`),
  );

/** All files that there are. */
export const files = () => [
  'llms.txt',
  'index.md',
  'components.md',
  ...index.guides.map(({ name }) => `${name}.md`),
  ...index.components.map(({ name }) => `components/${name}.md`),
];

async function contentOf(file: string, origin: string) {
  if (file === 'llms.txt') return llms(origin);
  if (file === 'index.md') {
    const all = `All pages are in [llms.txt](${origin}${import.meta.env.BASE_URL}llms.txt).`;
    return blocks(prose(homeView(), origin), all);
  }
  if (file === 'components.md') {
    return blocks('# Components', COMPONENTS, ...componentLists(origin, (group) => `## ${group}`));
  }
  const path = file.slice(0, -'.md'.length);
  const name = path.replace(/^components\//, '');
  const guide = path === name ? await loadGuide(name) : null;
  // Motion is both: examples and their API, with a guide in between.
  const page = path === name && name !== 'motion' ? null : await loadPage(name);
  if (page) return componentPage(page, origin, guide ?? undefined);
  return blocks(`# ${guide!.title}`, guide!.summary, prose(guide!.body(), origin));
}

/** One of the files. Links in it start with `origin`, such as `https://example.com`. */
export async function render(file: string, origin: string): Promise<string | null> {
  return files().includes(file) ? `${await contentOf(file, origin)}\n` : null;
}
