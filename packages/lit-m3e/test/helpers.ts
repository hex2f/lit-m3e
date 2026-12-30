import axe from 'axe-core';
import { render, type TemplateResult } from 'lit';
import { afterEach, expect } from 'vitest';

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

/** Wait for the updates of all elements, also for those that they cause in each other. */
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
export const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

/** Fail on accessibility problems that axe finds, in the element and in its shadow root. */
export async function expectAccessible(element: Element) {
  const { violations } = await axe.run(element, {
    rules: { region: { enabled: false } },
    resultTypes: ['violations'],
  });
  const problems = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id}: ${node.html}\n${node.failureSummary}`),
  );
  expect(problems).toEqual([]);
}

/** Record how a value changes on every frame, to check that a motion has no jumps. */
export async function record(read: () => number, ms: number): Promise<number[]> {
  const values: number[] = [];
  const end = performance.now() + ms;
  while (performance.now() < end) {
    values.push(read());
    await frame();
  }
  return values;
}
