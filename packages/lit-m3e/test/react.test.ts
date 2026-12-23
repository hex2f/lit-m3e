import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { act, createElement, StrictMode, useState, type ReactNode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server.browser';
import '../src/button/button.js';
import '../src/slider/slider.js';
import type { M3eButton } from '../src/button/button.js';
import type { M3eSlider } from '../src/slider/slider.js';
import { wrap } from '../scripts/react-wrap.js';

// As they are generated.
const Button = wrap('m3e-button', 'Button', {}, { softDisabled: 'soft-disabled' });
const Slider = wrap(
  'm3e-slider',
  'Slider',
  { onInput: 'oninput', onChange: 'onchange' },
  { valueIndicator: 'value-indicator' },
);

const percent = (value: number) => `${value}%`;
const errors: string[] = [];
let root: Root | undefined;
let holder: HTMLElement;

function App({ sliderRef }: { sliderRef?: unknown }): ReactNode {
  const [value, setValue] = useState(3);
  return [
    createElement(Slider, {
      key: 's',
      ref: sliderRef,
      'aria-label': 'Volume',
      max: 9,
      value,
      valueIndicator: true,
      format: percent,
      onInput: (event: { currentTarget: M3eSlider }) => setValue(event.currentTarget.value),
    }),
    createElement(
      Button,
      { key: 'b', softDisabled: value > 4, onClick: () => setValue(value + 1) },
      `At ${value}`,
    ),
  ];
}

const slider = () => holder.querySelector<M3eSlider>('m3e-slider')!;
const button = () => holder.querySelector<M3eButton>('m3e-button')!;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const report = console.error;
console.error = (...args: unknown[]) => {
  errors.push(args.join(' '));
  report(...args);
};

afterEach(async () => {
  await act(() => root?.unmount());
  holder.remove();
  expect(errors.splice(0)).toEqual([]);
});

const start = () => {
  holder = document.createElement('div');
  document.body.append(holder);
};

test('properties, events and refs', async () => {
  start();
  root = createRoot(holder);
  const seen: string[] = [];
  const ref = (element: M3eSlider) => {
    seen.push(element.localName);
    return () => seen.push('gone');
  };
  await act(() => root!.render(createElement(App, { sliderRef: ref })));
  expect(seen).toEqual(['m3e-slider']);
  expect(slider().format!(3)).toBe('3%');
  expect(slider().valueIndicator).toBe(true);

  await act(() => button().click());
  expect(slider().value).toBe(4);
  expect(button().softDisabled).toBe(false);
  slider().focus();
  await act(() => userEvent.keyboard('{ArrowRight}'));
  expect(button().textContent).toBe('At 5');
  expect(button().softDisabled).toBe(true);
  expect(seen).toEqual(['m3e-slider']);

  await act(() => root!.unmount());
  expect(seen).toEqual(['m3e-slider', 'gone']);
});

test('takes over what a server has rendered', async () => {
  start();
  const app = createElement(StrictMode, null, createElement(App));
  const markup = renderToString(app);
  expect(markup).toContain('<m3e-slider aria-label="Volume" max="9" value="3" value-indicator="">');
  holder.innerHTML = markup;
  await act(() => {
    root = hydrateRoot(holder, app);
  });
  // React itself leaves out functions here.
  expect(slider().format!(3)).toBe('3%');
  await act(() => button().click());
  expect(slider().value).toBe(4);
});
