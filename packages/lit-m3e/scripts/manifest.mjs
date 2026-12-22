// The custom elements manifest: tags, attributes, properties, events, slots and parts, read from the
// source and its comments. Typings for frameworks, editors and the docs are generated from it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { create, ts } from '@custom-elements-manifest/analyzer';
import { litPlugin } from '@custom-elements-manifest/analyzer/src/features/framework-plugins/lit/lit.js';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Folders with a file of the same name: the public entry points. */
export const entries = readdirSync(join(root, 'src'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, 'src', d.name, `${d.name}.ts`)))
  .map((d) => d.name)
  .toSorted();

function* sources(dir) {
  for (const file of readdirSync(join(root, dir), { withFileTypes: true })) {
    const path = `${dir}/${file.name}`;
    if (file.isDirectory()) yield* sources(path);
    else if (path.endsWith('.ts') && !path.endsWith('.d.ts')) yield path;
  }
}

/** Our short forms, spelled out for the analyzer. */
const spellOut = (code) =>
  code
    .replace(/@define\(/g, '@customElement(')
    .replace(/@property\(option\)/g, '@property({ reflect: true })')
    .replace(/@property\(flag\)/g, '@property({ type: Boolean, reflect: true })')
    .replace(/\{\s*\.\.\.flag,/g, '{ type: Boolean, reflect: true,')
    .replace(/\{\s*\.\.\.option,/g, '{ reflect: true,');

/** Members that are not for users, although TypeScript lets subclasses see them. */
const INTERNAL = new Set(['styles', 'formAssociated', 'internals', 'constructor']);
const isPublic = (member) =>
  !INTERNAL.has(member.name) &&
  !/^[#_]/.test(member.name) &&
  !member.name.endsWith('Callback') &&
  (member.privacy ?? 'public') === 'public' &&
  !member.static;

/** `type ButtonSize = 'xs' | 's'` and so on, to show the values and not only the name. */
function aliases(modules) {
  const found = new Map();
  for (const module of modules) {
    ts.forEachChild(module, (node) => {
      if (ts.isTypeAliasDeclaration(node)) found.set(node.name.text, node.type.getText(module));
    });
  }
  return found;
}

/** Events of all overlays carry a reason. */
const OVERLAY_EVENTS = new Set(['open', 'opened', 'close', 'closed']);

export function analyze() {
  const modules = [...sources('src')].map((path) =>
    ts.createSourceFile(
      path,
      spellOut(readFileSync(join(root, path), 'utf8')),
      ts.ScriptTarget.ES2022,
      true,
    ),
  );
  const types = aliases(modules);
  const manifest = create({ modules, plugins: litPlugin() });

  manifest.modules = manifest.modules.filter((module) =>
    module.declarations.some((declaration) => declaration.customElement && declaration.tagName),
  );
  for (const module of manifest.modules) {
    const compiled = (path) => path?.replace(/^\/?src\//, 'dist/').replace(/\.ts$/, '.js');
    module.source = module.path;
    module.path = compiled(module.path);
    for (const e of module.exports)
      if (e.declaration?.module) e.declaration.module = compiled(e.declaration.module);
    for (const declaration of module.declarations) {
      if (!declaration.customElement) continue;
      declaration.members = (declaration.members ?? []).filter(isPublic);
      const names = new Set(declaration.members.map((member) => member.name));
      declaration.attributes = (declaration.attributes ?? []).filter(
        (a) => !a.fieldName || names.has(a.fieldName),
      );
      for (const item of [
        ...declaration.members,
        ...declaration.attributes,
        ...(declaration.events ?? []),
      ]) {
        delete item.inheritedFrom;
        delete item.privacy;
        if (item.default) item.default = item.default.replace(/^\((.*)\)$/, '$1');
      }
      for (const item of [...declaration.members, ...declaration.attributes]) {
        const text = item.type?.text.replace(/ \| undefined$/, '');
        if (!types.has(text)) continue;
        item.parsedType = {
          text: types
            .get(text)
            .replace(/\s+/g, ' ')
            .replace(/^ ?\| /, ''),
        };
      }
      // `emit(type)` in the base class is not an event.
      declaration.events = (declaration.events ?? [])
        .filter((event) => event.name && event.name !== 'type')
        .map((event) => ({
          ...event,
          type: {
            text: event.type?.text ?? (OVERLAY_EVENTS.has(event.name) ? 'OverlayEvent' : 'Event'),
          },
        }));
    }
  }
  return manifest;
}

/** All elements, sorted by tag. */
export const elementsOf = (manifest) =>
  manifest.modules
    .flatMap((module) =>
      module.declarations
        .filter((declaration) => declaration.customElement && declaration.tagName)
        .map((declaration) => ({ ...declaration, module: module.path, source: module.source })),
    )
    .toSorted((a, b) => a.tagName.localeCompare(b.tagName));
