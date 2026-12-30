declare module 'virtual:pages' {
  export interface Entry {
    name: string;
    title: string;
    group?: string;
    summary: string;
    tags: string[];
    /** Titles of the demos. */
    topics: string[];
  }
  const index: { components: Entry[]; guides: Entry[] };
  export default index;
}

declare module 'virtual:api' {
  /** Descriptions are HTML. */
  interface Row {
    name: string;
    description: string;
    default?: string;
  }
  export interface ElementApi {
    description: string;
    /** The entry point: `lit-m3e/<module>`. */
    module: string;
    properties: (Row & { attribute?: string; type: string; readonly?: true })[];
    methods: Row[];
    events: (Row & { type: string })[];
    slots: Row[];
    css: Row[];
    parts: Row[];
  }
  const api: Record<string, ElementApi>;
  export default api;
}

/** The same with descriptions as Markdown. Only for the build. */
declare module 'virtual:api-markdown' {
  export type { ElementApi } from 'virtual:api';
  const api: Record<string, import('virtual:api').ElementApi>;
  export default api;
}

declare module '*.svg?raw' {
  const source: string;
  export default source;
}
