// Typings and wrappers for frameworks, generated from the manifest.
//
//   frameworks/react/<name>.js   a component per element: <Button variant="tonal" onChange={…}>
//   frameworks/react/index.js    all of them, tree-shakeable
//   frameworks/jsx.d.ts          types for the plain tags in JSX: <m3e-button>
//   frameworks/svelte.d.ts       types for the plain tags in Svelte
//   frameworks/vue.d.ts          types for the plain tags in Vue templates
//   vscode.html-custom-data.json completion in HTML files
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pascal = (text) => text.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const comment = (text, indent = '  ') => {
  if (!text) return '';
  const lines = text.trim().replaceAll('*/', '*\\/').split(/\r?\n/);
  return lines.length === 1
    ? `${indent}/** ${lines[0]} */\n`
    : `${indent}/**\n${lines.map((line) => `${indent} * ${line}`.trimEnd()).join('\n')}\n${indent} */\n`;
};
const key = (name) => (/^[\w$]+$/.test(name) ? name : `'${name}'`);
const union = (names) => names.map((name) => `'${name}'`).join(' | ') || 'never';
const local = (path) => path.replace(/^dist\//, '');

/** Properties a framework can set. */
const propsOf = (element) =>
  element.members.filter(
    (member) =>
      member.kind === 'field' &&
      !member.readonly &&
      member.type?.text &&
      (member.attribute || member.description),
  );

/** The form is given by its `id`, and the property returns the element. */
const typeOf = (element, prop) =>
  prop.name === 'form' ? 'string' : `${element.name}['${prop.name}']`;
/** React does not know custom properties, which style the components. */
const STYLE = `type Style = CSSProperties & { [property: \`--\${string}\`]: string | number | undefined };\n`;

const isOverlayEvent = (event) => event.type.text === 'OverlayEvent';
const handler = (element, event) =>
  `(event: ${isOverlayEvent(event) ? 'OverlayEvent' : 'Event'} & { currentTarget: ${element.name} }) => void`;

export function writeFrameworks(elements, dist) {
  const out = join(dist, 'frameworks');
  mkdirSync(join(out, 'react'), { recursive: true });
  const byModule = Map.groupBy(elements, (element) => element.module);

  writeReact(byModule, join(out, 'react'));

  const imports =
    [...byModule]
      .map(
        ([module, group]) =>
          `import type { ${group.map((e) => e.name).join(', ')} } from '../${local(module)}';\n`,
      )
      .join('') + `import type { OverlayEvent } from '../core/overlay.js';\n`;

  /** Members of an interface for a plain tag, and the native ones that they replace. */
  const attributes = (element, on) => {
    const names = [];
    let body = '';
    for (const prop of propsOf(element)) {
      const type = typeOf(element, prop);
      names.push(prop.name);
      body += `${comment(prop.description, '    ')}    ${prop.name}?: ${type};\n`;
      if (prop.attribute && prop.attribute !== prop.name) {
        names.push(prop.attribute);
        body += `    ${key(prop.attribute)}?: ${type};\n`;
      }
    }
    for (const event of element.events) {
      names.push(on(event.name));
      body += `${comment(event.description, '    ')}    ${key(on(event.name))}?: ${handler(element, event)};\n`;
    }
    return { omit: union([...new Set(names)]), body };
  };
  const native = (name) => `on${name}`;

  const jsx = elements.map((element) => ({ element, ...attributes(element, native) }));
  writeFileSync(
    join(out, 'jsx.d.ts'),
    `${imports}import type * as React from 'react';

${STYLE.replace('CSS', 'React.CSS')}
declare namespace M3e {
${jsx
  .map(
    ({ element, omit, body }) =>
      `  interface ${element.name}Attributes extends Omit<React.HTMLAttributes<${element.name}>, 'style' | ${omit}>, React.RefAttributes<${element.name}> {\n${body}    class?: string;\n    style?: Style;\n  }\n`,
  )
  .join('')}}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
${jsx
  .map(
    ({ element }) =>
      `${comment(element.description, '      ')}      '${element.tagName}': M3e.${element.name}Attributes;\n`,
  )
  .join('')}    }
  }
}
`,
  );

  writeFileSync(
    join(out, 'svelte.d.ts'),
    `${imports}import type { HTMLAttributes } from 'svelte/elements';

declare module 'svelte/elements' {
  interface SvelteHTMLElements {
${jsx
  .map(
    ({ element, omit, body }) =>
      `${comment(element.description, '    ')}    '${element.tagName}': Omit<HTMLAttributes<${element.name}>, ${omit}> & {\n${body}    };\n`,
  )
  .join('')}  }
}
`,
  );

  const vueEvent = (name) => `on${name[0].toUpperCase()}${name.slice(1)}`;
  writeFileSync(
    join(out, 'vue.d.ts'),
    `${imports}import type { DefineComponent, HTMLAttributes } from 'vue';

declare module 'vue' {
  interface GlobalComponents {
${elements
  .map((element) => {
    const { omit, body } = attributes(element, vueEvent);
    return `${comment(element.description, '    ')}    '${element.tagName}': DefineComponent<Omit<HTMLAttributes, ${omit}> & {\n${body}    }>;\n`;
  })
  .join('')}  }
}
`,
  );
  // Importing the typings should not fail at runtime.
  for (const file of ['jsx', 'svelte', 'vue']) {
    writeFileSync(join(out, `${file}.js`), 'export {};\n');
  }

  writeFileSync(join(dist, 'vscode.html-custom-data.json'), JSON.stringify(vscode(elements)));
}

function writeReact(byModule, out) {
  writeFileSync(
    join(out, 'wrap.js'),
    `'use client';
import { createElement } from 'react';

// React has own plans for \`onClose\` and \`onChange\`. In lower case they are plain listeners.
export const wrap = (tag, name, events) => {
  const Component = (props) => {
    const own = {};
    for (const key in props) own[events[key] ?? key] = props[key];
    return createElement(tag, own);
  };
  Component.displayName = name;
  return Component;
};
`,
  );
  const files = [];
  for (const [module, group] of byModule) {
    const file = module.split('/').at(-1).replace(/\.js$/, '');
    files.push(file);
    let js = `'use client';\nimport '../../${local(module)}';\nimport { wrap } from './wrap.js';\n\n`;
    let dts = `import type { CSSProperties, HTMLAttributes, ReactElement, ReactNode, Ref } from 'react';
import type { ${group.map((e) => e.name).join(', ')} } from '../../${local(module)}';
${group.some((e) => e.events.some(isOverlayEvent)) ? "import type { OverlayEvent } from '../../core/overlay.js';\n" : ''}
${STYLE}`;
    for (const element of group) {
      const name = pascal(element.tagName.replace(/^m3e-/, ''));
      const events = element.events.map((event) => [`on${pascal(event.name)}`, `on${event.name}`]);
      const props = propsOf(element);
      js += `export const ${name} = /* @__PURE__ */ wrap('${element.tagName}', '${name}', ${JSON.stringify(Object.fromEntries(events))});\n`;
      dts += `export interface ${name}Props
  extends Omit<
    HTMLAttributes<${element.name}>,
    ${union([...props.map((p) => p.name), ...events.map(([prop]) => prop), 'children', 'style'])}
  > {
${props.map((p) => `${comment(p.description)}  ${p.name}?: ${typeOf(element, p)};\n`).join('')}${element.events
        .map(
          (event, i) =>
            `${comment(event.description)}  ${events[i][0]}?: ${handler(element, event)};\n`,
        )
        .join('')}  ref?: Ref<${element.name}>;
  children?: ReactNode;
  style?: Style;
}
${comment(element.description, '')}export declare const ${name}: {
  (props: ${name}Props): ReactElement;
  displayName: string;
};
`;
    }
    writeFileSync(join(out, `${file}.js`), js);
    writeFileSync(join(out, `${file}.d.ts`), dts);
  }
  const all = files.map((file) => `export * from './${file}.js';\n`).join('');
  writeFileSync(join(out, 'index.js'), all);
  writeFileSync(join(out, 'index.d.ts'), all);
}

/** Completion for VS Code, for `html.customData`. */
function vscode(elements) {
  const values = (type) => [...(type ?? '').matchAll(/'([^']+)'/g)].map(([, name]) => ({ name }));
  return {
    version: 1.1,
    tags: elements.map((element) => ({
      name: element.tagName,
      description: element.description,
      attributes: element.attributes.map((attribute) => {
        const options = values(attribute.parsedType?.text ?? attribute.type?.text);
        return {
          name: attribute.name,
          description: attribute.description,
          ...(attribute.type?.text === 'boolean' && { valueSet: 'v' }),
          ...(options.length && { values: options }),
        };
      }),
    })),
  };
}
