import { html, type TemplateResult } from 'lit';

export interface Demo {
  title: string;
  /** What to look at, or when to use it. Markdown is not supported. */
  text?: string;
  /** The live example. Its template is also shown as the code, so keep it readable. */
  content: () => TemplateResult;
  /** Layout of the demo area. Default: a wrapping row. */
  layout?: 'row' | 'column';
  /** Do not show the code, for demos that are not about it. */
  hideCode?: boolean;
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

/** Define a page. For the types only. */
export const page = (definition: Page) => definition;

const pages = import.meta.glob<{ default: Page }>('./pages/*.ts');

export const pageNames = Object.keys(pages).map((path) => /([\w-]+)\.ts$/.exec(path)![1]!);

export async function loadPage(name: string): Promise<Page | null> {
  const load = pages[`./pages/${name}.ts`];
  return load ? (await load()).default : null;
}

/** The source of a template, as someone would write it. */
export function codeOf({ strings }: TemplateResult): string {
  const lines = strings
    .join('…')
    .replace(/^\n+|\s+$/g, '')
    .split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)![0].length));
  return lines.map((line) => line.slice(indent)).join('\n');
}

export const demoTemplate = (demo: Demo, bare = false) =>
  html`<div class="demo ${demo.layout ?? 'row'} ${bare ? 'bare' : ''}">${demo.content()}</div>`;
