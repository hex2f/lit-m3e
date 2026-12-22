import { render, type TemplateResult } from 'lit';
import { afterEach } from 'vitest';

const mounted: HTMLElement[] = [];

afterEach(() => {
  for (const container of mounted.splice(0)) container.remove();
});

/** Render a template and wait until every element in it has updated. Returns the first element. */
export async function fixture<T extends HTMLElement = HTMLElement>(
  template: TemplateResult,
): Promise<T> {
  const container = document.createElement('div');
  document.body.append(container);
  mounted.push(container);
  render(template, container);
  await settled(container);
  return container.firstElementChild as T;
}

export async function settled(root: ParentNode = document) {
  for (let i = 0; i < 3; i++) {
    await Promise.all(
      [...root.querySelectorAll('*')].map(
        (el) => (el as { updateComplete?: Promise<unknown> }).updateComplete,
      ),
    );
  }
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
