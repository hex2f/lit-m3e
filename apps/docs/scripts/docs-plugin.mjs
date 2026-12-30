// What the docs know at build time: the API from the library's source, an index of all pages, the
// source of each demo, highlighted code, and a real HTML file for every address. The same pages are
// also there as Markdown: at the address with `.md` at the end, with a list of them in /llms.txt.
import { readdirSync, readFileSync, watch } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { createCssVariablesTheme, createHighlighter } from 'shiki';
import { createServer, parseSync } from 'vite';
import {
  analyze,
  elementsOf,
  root as library,
} from '../../../packages/lit-m3e/scripts/manifest.mjs';

const docs = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = join(docs, 'src/pages');
const guidesDir = join(docs, 'src/guides');

/** Where the docs are. Links in the Markdown have to work without a page around them. */
const ORIGIN = 'https://m3e.leah.dog';
const MARKDOWN = '/src/markdown.ts';

const highlighter = await createHighlighter({
  themes: [createCssVariablesTheme({ name: 'tokens', variablePrefix: '--code-' })],
  langs: ['html', 'css', 'ts', 'tsx', 'svelte', 'vue', 'sh', 'angular-ts'],
});

/** Remove what all lines have in common on the left. */
function dedent(code, first = 0) {
  const lines = code.replace(/^\s*\n|\s+$/g, '').split('\n');
  const rest = lines.slice(first).filter((line) => line.trim());
  const indent = Math.min(...rest.map((line) => /^ */.exec(line)[0].length));
  if (!Number.isFinite(indent)) return lines.join('\n');
  return lines.map((line, i) => (i < first ? line : line.slice(indent))).join('\n');
}

const highlight = (text, lang) => ({
  text,
  lang,
  html: highlighter
    .codeToHtml(text, { lang, theme: 'tokens' })
    .replace(/^<pre[^>]*>/, '')
    .replace(/<\/pre>$/, ''),
});

// Markdown in the comments of the source.
marked.use({
  renderer: {
    code: ({ text, lang }) => `<pre tabindex="0">${highlight(text, lang || 'html').html}</pre>`,
    link: ({ href, text }) => `<a href="${href}">${text}</a>`,
  },
});
const block = (text) => (text ? marked.parse(text.trim()) : '');
const oneLine = (text) => text?.trim().replace(/\s*\n\s*/g, ' ') ?? '';
const line = (text) => (text ? marked.parseInline(oneLine(text)) : '');

/** Every node of a syntax tree. */
function* walk(node) {
  if (Array.isArray(node)) for (const item of node) yield* walk(item);
  else if (node && typeof node.type === 'string') {
    yield node;
    for (const value of Object.values(node)) {
      if (value && typeof value === 'object') yield* walk(value);
    }
  }
}

const properties = (object) =>
  new Map(
    object.properties
      .filter((p) => p.type === 'Property')
      .map((p) => [p.key.name ?? p.key.value, p.value]),
  );

/** Plain values only: strings and lists of strings. */
function valueOf(node) {
  if (node?.type === 'Literal') return node.value;
  if (node?.type === 'ArrayExpression') return node.elements.map(valueOf);
  if (node?.type === 'TemplateLiteral' && !node.expressions.length)
    return node.quasis[0].value.cooked;
  return undefined;
}

const definitionOf = (program) =>
  [...walk(program)].find((n) => n.type === 'CallExpression' && n.callee.name === 'page')
    ?.arguments[0];

/** Title, summary and so on of all pages, without loading them. */
function pageIndex() {
  const read = (dir) =>
    readdirSync(dir)
      .filter((file) => file.endsWith('.ts'))
      .map((file) => {
        const { program } = parseSync(file, readFileSync(join(dir, file), 'utf8'));
        const definition = definitionOf(program);
        if (!definition) throw new Error(`${file} has no page()`);
        const page = properties(definition);
        const demos = page.get('demos')?.elements ?? [];
        return {
          name: basename(file, '.ts'),
          title: valueOf(page.get('title')),
          group: valueOf(page.get('group')),
          summary: valueOf(page.get('summary')) ?? '',
          tags: valueOf(page.get('tags')) ?? [],
          order: valueOf(page.get('order')) ?? 0,
          topics: demos
            .filter((d) => d?.type === 'ObjectExpression')
            .map((d) => valueOf(properties(d).get('title')))
            .filter(Boolean),
        };
      })
      .toSorted((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  return { components: read(pagesDir), guides: read(guidesDir) };
}

/** The manifest, cut down to what the tables show. Descriptions are Markdown in the source. */
function api(format) {
  const result = {};
  for (const element of elementsOf(analyze())) {
    const fields = element.members.filter((m) => m.kind === 'field');
    result[element.tagName] = {
      description: format.block(element.description),
      module: element.module.split('/')[1],
      properties: fields
        .filter((m) => m.description || m.attribute)
        .map((m) => ({
          name: m.name,
          attribute: m.attribute,
          type: (m.parsedType?.text ?? m.type?.text ?? '').replace(/ \| undefined$/, ''),
          default: m.default,
          readonly: m.readonly || undefined,
          description: format.line(m.description),
        })),
      methods: element.members
        .filter((m) => m.kind === 'method' && m.description)
        .map((m) => ({
          name: `${m.name}(${(m.parameters ?? []).map((p) => p.name + (p.optional ? '?' : '')).join(', ')})`,
          description: format.line(m.description),
        })),
      events: element.events
        .filter((e) => e.description)
        .map((e) => ({ name: e.name, type: e.type.text, description: format.line(e.description) })),
      slots: (element.slots ?? []).map((s) => ({
        name: s.name,
        description: format.line(s.description?.replace(/^- /, '')),
      })),
      css: (element.cssProperties ?? []).map((p) => ({
        name: p.name,
        default: p.default,
        description: format.line(p.description?.replace(/^- /, '')),
      })),
      parts: (element.cssParts ?? []).map((p) => ({
        name: p.name,
        description: format.line(p.description?.replace(/^- /, '')),
      })),
    };
  }
  return result;
}

const VIRTUAL = {
  'virtual:pages': pageIndex,
  'virtual:api': () => api({ block, line }),
  'virtual:api-markdown': () => api({ block: (text) => text?.trim() ?? '', line: oneLine }),
};

/** All Markdown files. The pages are code, so they have to run: in Node, without a browser. */
async function markdownFiles({ base, configFile, mode }) {
  const server = await createServer({
    root: docs,
    base,
    configFile,
    mode,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { files, render } = await server.ssrLoadModule(MARKDOWN);
    const result = [];
    for (const file of files()) result.push([file, await render(file, ORIGIN)]);
    return result;
  } finally {
    await server.close();
  }
}

/** Vite plugin. */
export function docsPlugin() {
  let config;
  return {
    name: 'docs',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved;
    },
    resolveId: (id) => (id in VIRTUAL ? `\0${id}` : null),
    load(id) {
      const make = id.startsWith('\0') && VIRTUAL[id.slice(1)];
      if (!make) return null;
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(make()))});`;
    },

    config: () => ({
      environments: {
        // The library's source here too.
        ssr: {
          resolve: { conditions: ['@lit-m3e/source', 'module', 'node', 'development|production'] },
        },
      },
    }),

    // `source` for every demo, and `snippet('ts', `…`)` as highlighted code.
    transform(code, id) {
      const file = id.split('?')[0].replaceAll('\\', '/');
      if (!file.includes('/apps/docs/src/') || !file.endsWith('.ts')) return null;
      const isPage = /\/src\/(pages|guides)\//.test(file);
      if (!isPage && !code.includes('snippet(')) return null;
      const { program } = parseSync(file, code);
      const edits = [];
      for (const node of walk(program)) {
        if (node.type === 'CallExpression' && node.callee.name === 'snippet') {
          const [lang, text] = node.arguments.map(valueOf);
          if (text === undefined) this.error(`snippet() needs plain text in ${file}`);
          const result = highlight(dedent(text), lang);
          edits.push([node.start, node.end, `(${JSON.stringify(result)})`]);
        } else if (isPage && node.type === 'ObjectExpression') {
          const fields = properties(node);
          const content = fields.get('content');
          if (!fields.has('title') || !/Function/.test(content?.type)) continue;
          let text = code.slice(content.body.start, content.body.end);
          if (text.startsWith('html`')) text = text.slice(5, -1);
          const result = highlight(dedent(text, /^\s*\n/.test(text) ? 0 : 1), 'ts');
          // Highlighted as a template, shown without the wrapping.
          const wrapped = highlight(`html\`\n${result.text}\n\``, 'ts').html;
          const lines = wrapped.split('\n');
          result.html = `<code>${lines.slice(1, -1).join('\n')}</code>`;
          edits.push([node.start + 1, node.start + 1, `source: ${JSON.stringify(result)},`]);
        }
      }
      if (!edits.length) return null;
      let result = code;
      for (const [start, end, text] of edits.toSorted((a, b) => b[0] - a[0])) {
        result = result.slice(0, start) + text + result.slice(end);
      }
      return { code: result, map: null };
    },

    configureServer(server) {
      const refresh = (name) => {
        const module = server.moduleGraph.getModuleById(`\0${name}`);
        if (module) server.reloadModule(module);
      };
      const markdown = async (file, origin) =>
        (await server.ssrLoadModule(MARKDOWN)).render(file, origin);
      server.middlewares.use((request, response, next) => {
        const { pathname } = new URL(request.url, 'http://localhost');
        const { base } = server.config;
        if (!/\.md$|\/llms\.txt$/.test(pathname) || !pathname.startsWith(base)) return next();
        markdown(pathname.slice(base.length), `http://${request.headers.host}`)
          .then((text) => {
            if (text === null) return next();
            const type = pathname.endsWith('.md') ? 'markdown' : 'plain';
            response.setHeader('Content-Type', `text/${type}; charset=utf-8`);
            response.end(text);
          })
          .catch(next);
      });
      if (server.config.server.watch === null) return;
      const watcher = watch(join(library, 'src'), { recursive: true }, (_, file) => {
        if (!file?.endsWith('.ts')) return;
        refresh('virtual:api');
        refresh('virtual:api-markdown');
      });
      server.httpServer?.on('close', () => watcher.close());
      server.watcher.on('change', (file) => {
        if (/[\\/]src[\\/](pages|guides)[\\/]/.test(file)) refresh('virtual:pages');
      });
    },

    transformIndexHtml: () => [
      {
        tag: 'link',
        attrs: { rel: 'alternate', type: 'text/markdown', href: `${config.base}index.md` },
        injectTo: 'head',
      },
    ],

    // Real addresses: each one works on a plain file server, with a title and description of its own.
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const index = bundle['index.html'];
        if (!index) return;
        const { components, guides } = pageIndex();
        const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
        const emit = (path, title, summary) =>
          this.emitFile({
            type: 'asset',
            fileName: `${path}/index.html`,
            source: index.source
              .replace(/<title>[^<]*/, `<title>${escape(title)} – lit-m3e`)
              .replace(/(name="description"\s+content=")[^"]*/, `$1${escape(summary)}`)
              .replace(`${config.base}index.md`, `${config.base}${path}.md`),
          });
        emit('components', 'Components', 'All components of Material 3 Expressive.');
        for (const { name, title, summary } of components)
          emit(`components/${name}`, title, summary);
        for (const { name, title, summary } of guides) emit(name, title, summary);
        this.emitFile({ type: 'asset', fileName: '404.html', source: index.source });
        for (const [fileName, source] of await markdownFiles(config))
          this.emitFile({ type: 'asset', fileName, source });
        config.logger.info(`${components.length + guides.length + 2} pages`);
      },
    },
  };
}
