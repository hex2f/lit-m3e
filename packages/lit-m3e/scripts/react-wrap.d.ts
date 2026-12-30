import type { FunctionComponent } from 'react';

export declare const wrap: (
  tag: string,
  name: string,
  events: Record<string, string>,
  attributes: Record<string, string>,
) => FunctionComponent<Record<string, unknown>>;
