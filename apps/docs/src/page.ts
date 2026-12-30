import { html, type TemplateResult } from 'lit';

/** Code, and the same as highlighted HTML. */
export interface Code {
  text: string;
  html: string;
  lang?: string;
}

export interface Demo {
  title: string;
  /** What to look at, or when to use it. Of Markdown, only `code` is supported. */
  text?: string;
  /** The live example. Its template is also shown as the code, so keep it readable. */
  content: () => TemplateResult;
  /** Layout of the demo area. Default: a wrapping row. */
  layout?: 'row' | 'column';
  /** Do not show the code, for demos that are not about it. */
  hideCode?: boolean;
  /** The source of `content`. Filled in by the build. */
  source?: Code;
}

export interface Page {
  title: string;
  /** Tags on the page, for the API tables. */
  tags: string[];
  group:
    | 'Actions'
    | 'Communication'
    | 'Containment'
    | 'Navigation'
    | 'Selection'
    | 'Text input'
    | 'Foundation';
  /** One or two sentences: what it is and when to use it. */
  summary: string;
  /** Page on m3.material.io. */
  spec?: string;
  demos: Demo[];
}

/** A text with live examples in between. */
export interface Guide {
  title: string;
  summary: string;
  /** Place in the list. */
  order: number;
  body: () => TemplateResult;
}

/** Define a page. For the types only. */
export function page(definition: Page): Page;
export function page(definition: Guide): Guide;
export function page(definition: Page | Guide) {
  return definition;
}

/** Highlighted code. The build replaces each call with its result, so it has to be plain text. */
export function snippet(
  _lang: 'html' | 'css' | 'ts' | 'tsx' | 'svelte' | 'vue' | 'sh' | 'angular-ts',
  _text: string,
): Code {
  throw new Error('The docs plugin is missing');
}

const pages = import.meta.glob<{ default: Page }>('./pages/*.ts');
const guides = import.meta.glob<{ default: Guide }>('./guides/*.ts');

export async function loadPage(name: string): Promise<Page | null> {
  const load = pages[`./pages/${name}.ts`];
  return load ? (await load()).default : null;
}

export async function loadGuide(name: string): Promise<Guide | null> {
  const load = guides[`./guides/${name}.ts`];
  return load ? (await load()).default : null;
}

export const demoTemplate = (demo: Demo, bare = false) =>
  html`<div class="demo ${demo.layout ?? 'row'} ${bare ? 'bare' : ''}">${demo.content()}</div>`;
