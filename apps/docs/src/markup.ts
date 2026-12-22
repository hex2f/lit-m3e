import { nothing, type TemplateResult } from 'lit';
import type { Code } from './page.js';

/** Attributes that say nothing about how to use a component. */
const isNoise = (value: unknown) =>
  value === nothing || value === undefined || value === null || typeof value === 'function';

/** The HTML that a template stands for, with all lists and values filled in. */
function flatten(value: unknown): string {
  if (value === nothing || value === undefined || value === null) return '';
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  }
  if (Array.isArray(value)) return value.map(flatten).join('');
  if (typeof value !== 'object' || !('strings' in value)) return '';
  const { strings, values } = value as TemplateResult;
  let result = '';
  let dropped = false;
  for (let i = 0; i < strings.length; i++) {
    let text = strings[i]!;
    // The rest of a quoted attribute whose start was left out.
    if (dropped) text = text.replace(/^[^"]*"/, '');
    dropped = false;
    if (i === values.length) {
      result += text;
      break;
    }
    const item = values[i];
    const attribute = /\s([.?@]?)([\w-]+)=("?)([^"<>]*)$/.exec(text);
    if (!attribute || !isInTag(result + text)) {
      result += text + flatten(item);
      continue;
    }
    const [whole, kind, name, quote] = attribute;
    if (kind || (!quote && isNoise(item))) {
      result += text.slice(0, -whole.length);
      if (kind === '?' && item) result += ` ${name}`;
      dropped = Boolean(quote);
    } else {
      const plain = String(isNoise(item) ? '' : item);
      // Pictures of the demos are drawn by code.
      const shown = plain.startsWith('data:') ? 'photo.jpg' : plain.replaceAll('"', '&quot;');
      result += quote ? text + shown : `${text}"${shown}"`;
    }
  }
  return result;
}

const isInTag = (text: string) => text.lastIndexOf('<') > text.lastIndexOf('>');

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const token = (kind: string, text: string) =>
  `<span style="color:var(--code-token-${kind})">${escape(text)}</span>`;

const VOID = new Set(['img', 'input', 'br', 'hr']);
const WIDTH = 88;

/** One piece of a line: what it says, and how it looks. */
type Piece = [text: string, html: string];
const join = (pieces: Piece[]): Piece => [
  pieces.map(([text]) => text).join(''),
  pieces.map(([, html]) => html).join(''),
];

const attributes = (element: Element): Piece[] =>
  [...element.attributes].map(({ name, value }) =>
    value
      ? [
          `${name}="${value}"`,
          `${token('function', name)}${token('punctuation', '=')}${token('string-expression', `"${value}"`)}`,
        ]
      : [name, token('function', name)],
  );

function print(node: Node, indent: string, lines: Piece[]) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent!.trim().replace(/\s+/g, ' ');
    if (text) lines.push([indent + text, indent + escape(text)]);
    return;
  }
  if (!(node instanceof Element)) return;
  const tag = node.localName;
  const list = attributes(node);
  const space: Piece = [' ', ' '];
  const start: Piece = [`<${tag}`, token('punctuation', '<') + token('keyword', tag)];
  const close: Piece = ['>', token('punctuation', '>')];
  const end: Piece = VOID.has(tag)
    ? ['', '']
    : [`</${tag}>`, token('punctuation', '</') + token('keyword', tag) + token('punctuation', '>')];

  const inner: Piece[] = [];
  const children = node instanceof HTMLTemplateElement ? node.content : node;
  for (const child of children.childNodes) print(child, '', inner);

  const oneLine = join([start, ...list.flatMap((a) => [space, a]), close]);
  // All on one line, if it is short and has nothing but text and icons in it.
  const all = join([oneLine, ...inner, end]);
  const isShort =
    indent.length + all[0].length <= WIDTH && inner.length <= 2 && !all[0].includes('\n');
  const isSimple = [...children.children].every((c) => !c.children.length) && inner.length <= 1;
  if (inner.length === 0 || (isShort && isSimple)) {
    if (indent.length + all[0].length <= WIDTH || !list.length) {
      lines.push(join([[indent, indent], all]));
      return;
    }
  }
  if (indent.length + oneLine[0].length <= WIDTH || !list.length) {
    lines.push(join([[indent, indent], oneLine]));
  } else {
    lines.push(join([[indent, indent], start]));
    for (const item of list) lines.push(join([[`${indent}  `, `${indent}  `], item]));
    lines.push(join([[indent, indent], close]));
  }
  for (const child of children.childNodes) print(child, `${indent}  `, lines);
  if (end[0]) lines.push(join([[indent, indent], end]));
}

/** What someone would write in HTML to get a demo, without its scripts. */
export function markupOf(template: TemplateResult): Code {
  const holder = document.createElement('template');
  holder.innerHTML = flatten(template);
  const lines: Piece[] = [];
  for (const child of holder.content.childNodes) print(child, '', lines);
  return {
    text: lines.map(([text]) => text).join('\n'),
    html: `<code>${lines.map(([, html]) => html).join('\n')}</code>`,
  };
}
