import { nothing, type TemplateResult } from 'lit';
import { getDirectiveClass } from 'lit/directive-helpers.js';
import { UnsafeHTMLDirective } from 'lit/directives/unsafe-html.js';
import type { Code } from './page.js';

/** Attributes that say nothing about how to use a component. */
const isNoise = (value: unknown) =>
  value === nothing || value === undefined || value === null || typeof value === 'function';

/** The HTML that a template stands for, with all lists and values filled in. */
export function flatten(value: unknown): string {
  if (value === nothing || value === undefined || value === null) return '';
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  }
  if (Array.isArray(value)) return value.map(flatten).join('');
  if (getDirectiveClass(value) === UnsafeHTMLDirective)
    return String((value as { values: unknown[] }).values[0]);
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
      // Pictures of the demos are drawn by code.
      const plain = String(isNoise(item) ? '' : item).replace(
        /url\("data:[^"]*"\)/g,
        "url('photo.jpg')",
      );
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

const printed = ({ name, value }: Attr, shown = `"${value}"`): Piece =>
  value
    ? [
        `${name}=${shown}`,
        `${token('function', name)}${token('punctuation', '=')}${token('string-expression', shown)}`,
      ]
    : [name, token('function', name)];

/** Put parts together to lines that are not too long. */
function wrap(parts: string[], width: number): string[] {
  const lines = [''];
  for (const part of parts) {
    if (lines.at(-1) && (lines.at(-1)! + part).trimEnd().length > width) lines.push('');
    lines[lines.length - 1] += part;
  }
  return lines.map((line) => line.trim());
}

/** An attribute on lines of its own. Long styles go on in the next line, after a declaration. */
function printAttribute(attribute: Attr, indent: string, lines: Piece[]) {
  const { name, value } = attribute;
  const isLong = indent.length + name.length + value.length + 3 > WIDTH;
  if (name !== 'style' || !isLong) {
    lines.push(join([[indent, indent], printed(attribute)]));
    return;
  }
  const [first, ...rest] = wrap(value.split(/(?<=[;,])/), WIDTH - indent.length - 8);
  const start = printed(attribute, `"${first}${rest.length ? '' : '"'}`);
  lines.push(join([[indent, indent], start]));
  rest.forEach((line, i) => {
    const text = `${line}${i === rest.length - 1 ? '"' : ''}`;
    lines.push([`${indent}  ${text}`, `${indent}  ${token('string-expression', text)}`]);
  });
}

/** Not from `Node`, which is not there when the build makes the Markdown. */
const ELEMENT = 1;
const TEXT = 3;

function print(node: Node, indent: string, lines: Piece[]) {
  if (node.nodeType === TEXT) {
    const text = node.textContent!.trim().replace(/\s+/g, ' ');
    if (!text) return;
    for (const line of wrap(text.split(/(?<= )/), WIDTH - indent.length))
      lines.push([indent + line, indent + escape(line)]);
    return;
  }
  if (node.nodeType !== ELEMENT) return;
  const element = node as Element;
  const tag = element.localName;
  const list = [...element.attributes].map((attribute) => printed(attribute));
  const space: Piece = [' ', ' '];
  const start: Piece = [`<${tag}`, token('punctuation', '<') + token('keyword', tag)];
  const close: Piece = ['>', token('punctuation', '>')];
  const end: Piece = VOID.has(tag)
    ? ['', '']
    : [`</${tag}>`, token('punctuation', '</') + token('keyword', tag) + token('punctuation', '>')];

  if (tag === 'style') {
    // As it was written, but for the space in front of it.
    const rules = node.textContent!.replace(/^\s*\n|\s+$/g, '').split('\n');
    const margin = Math.min(...rules.filter((r) => r.trim()).map((r) => r.search(/\S/)));
    lines.push(join([[indent, indent], start, ...list.flatMap((a) => [space, a]), close]));
    for (const rule of rules) {
      const line = rule.trim() && `${indent}  ${rule.slice(margin)}`;
      lines.push([line, escape(line)]);
    }
    lines.push(join([[indent, indent], end]));
    return;
  }

  const inner: Piece[] = [];
  const children = tag === 'template' ? (element as HTMLTemplateElement).content : element;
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
    for (const attribute of element.attributes) printAttribute(attribute, `${indent}  `, lines);
    lines.push(join([[indent, indent], close]));
  }
  for (const child of children.childNodes) print(child, `${indent}  `, lines);
  if (end[0]) lines.push(join([[indent, indent], end]));
}

/** What someone would write in HTML to get a demo, without its scripts. */
export function markupOf(template: TemplateResult, owner: Document = document): Code {
  const holder = owner.createElement('template');
  holder.innerHTML = flatten(template);
  const lines: Piece[] = [];
  for (const child of holder.content.childNodes) print(child, '', lines);
  return {
    text: lines.map(([text]) => text).join('\n'),
    html: `<code>${lines.map(([, html]) => html).join('\n')}</code>`,
  };
}
