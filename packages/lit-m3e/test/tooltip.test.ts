import { html, render, type TemplateResult } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, expect, test } from 'vitest';
import '../src/button/button.js';
import '../src/icon-button/icon-button.js';
import type { OverlayEvent } from '../src/core/overlay.js';
import { M3eRichTooltip, M3eTooltip } from '../src/tooltip/tooltip.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';
import { recordSmooth, SLOW, still } from './overlay-helpers.js';

const at = (left: number, top: number) => `position:fixed;left:${left}px;top:${top}px`;

const isShown = (el: HTMLElement) => el.shadowRoot!.querySelector('.popup')!.checkVisibility();
const box = (el: HTMLElement) =>
  el.shadowRoot!.querySelector('.container')!.getBoundingClientRect();

const rest = () => userEvent.hover(document.querySelector('#away')!);

async function setup<T extends HTMLElement = M3eTooltip>(content: TemplateResult) {
  const root = await fixture(html`<div>${content}</div>`);
  return { root, tips: [...root.querySelectorAll<T>('m3e-tooltip, m3e-rich-tooltip')] };
}

// A place for the pointer where nothing is.
let away: HTMLElement;
beforeEach(async () => {
  away = document.createElement('div');
  away.id = 'away';
  away.style.cssText = 'position:fixed;left:900px;top:700px;width:40px;height:40px';
  document.body.append(away);
  await rest();
});
afterEach(() => away.remove());

const pair = () => html`
  <m3e-icon-button id="a" style=${at(300, 200)}>x</m3e-icon-button>
  <m3e-tooltip anchor="a">Undo</m3e-tooltip>
  <m3e-icon-button id="b" style=${at(360, 200)}>y</m3e-icon-button>
  <m3e-tooltip anchor="b">Redo</m3e-tooltip>
`;

test(
  'opens after a moment, and next to an open one at once',
  async () => {
    const { root, tips } = await setup(pair());
    const [undo, redo] = tips as [M3eTooltip, M3eTooltip];
    let since = 0;
    let delay = 0;
    root
      .querySelector('#a')!
      .addEventListener('pointerenter', () => (since = performance.now()), { once: true });
    undo.addEventListener('open', () => (delay = performance.now() - since));
    redo.addEventListener('close', () => (delay = performance.now() - since));
    await userEvent.hover(root.querySelector('#a')!);
    await still(700);
    expect(undo.open).toBe(true);
    expect(delay).toBeGreaterThan(450);
    // Centred above it, with a gap of 4px.
    expect(box(undo).bottom).toBeCloseTo(196, 0);
    const anchor = root.querySelector('#a')!.getBoundingClientRect();
    expect(box(undo).left + box(undo).width / 2).toBeCloseTo(anchor.left + anchor.width / 2, 0);
    expect(box(undo).height).toBe(24);

    await userEvent.hover(root.querySelector('#b')!);
    await frame();
    expect(redo.open).toBe(true);
    expect(undo.open).toBe(false);

    since = performance.now();
    await rest();
    await still(1900);
    expect(redo.open).toBe(false);
    expect(delay).toBeGreaterThan(1450);
    expect(isShown(redo)).toBe(false);
  },
  SLOW,
);

test(
  'stays while the pointer is on it',
  async () => {
    const { root, tips } = await setup<M3eRichTooltip>(html`
      <m3e-button id="a" style=${at(300, 200)}>Storage</m3e-button>
      <m3e-rich-tooltip anchor="a">Almost full. <a href="#x">Manage</a></m3e-rich-tooltip>
    `);
    const tip = tips[0]!;
    await userEvent.hover(root.querySelector('#a')!);
    await still(700);
    expect(tip.open).toBe(true);
    // At the corner, below and after.
    const anchor = root.querySelector('#a')!.getBoundingClientRect();
    expect(box(tip).top).toBeCloseTo(anchor.bottom - 4, 0);
    expect(box(tip).left).toBeCloseTo(anchor.right - 4, 0);
    await userEvent.hover(tip.querySelector('a')!);
    await still(1800);
    expect(tip.open).toBe(true);
    await rest();
    await still(1700);
    expect(tip.open).toBe(false);
  },
  SLOW,
);

test('opens with keyboard focus, and closes with Escape', async () => {
  const { root, tips } = await setup(html`<button id="before">x</button>${pair()}`);
  const [undo, redo] = tips as [M3eTooltip, M3eTooltip];
  root.querySelector<HTMLElement>('#before')!.focus();
  await userEvent.keyboard('{Tab}');
  expect(undo.open).toBe(true);
  await userEvent.keyboard('{Tab}');
  expect(undo.open).toBe(false);
  expect(redo.open).toBe(true);
  const reasons: unknown[] = [];
  redo.addEventListener('close', (e) => reasons.push((e as OverlayEvent).reason));
  await userEvent.keyboard('{Escape}');
  expect(redo.open).toBe(false);
  expect(reasons).toEqual(['escape']);
  expect(document.activeElement?.id).toBe('b');
  await still(700);
  expect(redo.open).toBe(false);
});

test(
  'works in a shadow root, for hover and for the keyboard',
  async () => {
    const root = await fixture(html`<div></div>`);
    // Between two elements of a shadow root, the events do not get out of it.
    const shadow = root.attachShadow({ mode: 'open' });
    render(html`<button id="before">x</button>${pair()}<button id="after">y</button>`, shadow);
    await settled(shadow);
    const [undo, redo] = shadow.querySelectorAll('m3e-tooltip');
    const find = (id: string) => shadow.querySelector<HTMLElement>(`#${id}`)!;
    // Into the root, and then only in it.
    await userEvent.hover(find('before'));
    await userEvent.hover(find('a'));
    await still(700);
    expect(undo!.open).toBe(true);
    await userEvent.hover(find('b'));
    await still(100);
    expect(undo!.open).toBe(false);
    expect(redo!.open).toBe(true);
    await userEvent.hover(find('before'));
    await still(1900);
    expect(redo!.open).toBe(false);

    find('before').focus();
    await userEvent.keyboard('{Tab}');
    expect(shadow.activeElement).toBe(find('a'));
    expect(undo!.open).toBe(true);
    await userEvent.keyboard('{Tab}');
    expect(undo!.open).toBe(false);
    expect(redo!.open).toBe(true);
    await userEvent.keyboard('{Tab}');
    await still(1900);
    expect(shadow.activeElement).toBe(find('after'));
    expect(redo!.open).toBe(false);
  },
  SLOW,
);

test('an anchor with tooltips inside of its shadow root keeps its own', async () => {
  const { root, tips } = await setup(html`
    <div id="a" style=${at(300, 200)}></div>
    <m3e-tooltip anchor="a">Player</m3e-tooltip>
  `);
  const shadow = root.querySelector('#a')!.attachShadow({ mode: 'open' });
  render(
    html`
      <button id="play">Play</button><m3e-tooltip anchor="play">Space</m3e-tooltip>
      <button id="title">Paper Moons</button>
    `,
    shadow,
  );
  await settled(shadow);
  await userEvent.hover(shadow.querySelector('#play')!);
  await still(700);
  expect(shadow.querySelector('m3e-tooltip')!.open).toBe(true);
  await userEvent.hover(shadow.querySelector('#title')!);
  await still(100);
  expect(shadow.querySelector('m3e-tooltip')!.open).toBe(false);
  expect(tips[0]!.open).toBe(true);
});

test(
  'a press closes it, and it stays closed until the pointer returns',
  async () => {
    const { root, tips } = await setup(pair());
    const tip = tips[0]!;
    const button = root.querySelector('#a')!;
    await userEvent.hover(button);
    await still(650);
    expect(tip.open).toBe(true);
    await userEvent.click(button);
    expect(tip.open).toBe(false);
    await still(700);
    expect(tip.open).toBe(false);
    await rest();
    await userEvent.hover(button);
    await still(650);
    expect(tip.open).toBe(true);
  },
  SLOW,
);

test('touch and hold opens it without a click', async () => {
  const { root, tips } = await setup(pair());
  const tip = tips[0]!;
  const button = root.querySelector<HTMLElement>('#a')!;
  let clicks = 0;
  button.addEventListener('click', () => clicks++);
  const touch = (type: string) =>
    button.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        pointerType: 'touch',
        pointerId: 7,
        isPrimary: true,
        clientX: 320,
        clientY: 220,
      }),
    );
  touch('pointerdown');
  await wait(100);
  touch('pointerup');
  await still(600);
  expect(tip.open).toBe(false);

  touch('pointerdown');
  await still(600);
  expect(tip.open).toBe(true);
  const menu = new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true });
  button.dispatchEvent(menu);
  expect(menu.defaultPrevented).toBe(true);
  touch('pointerup');
  await still(1000);
  expect(tip.open).toBe(true);
  await still(800);
  expect(tip.open).toBe(false);
});

test('names an anchor without a label, and describes one that has it', async () => {
  const { root } = await setup(html`
    <m3e-icon-button id="a"><svg viewBox="0 0 24 24"></svg></m3e-icon-button>
    <m3e-tooltip anchor="a">Settings</m3e-tooltip>
    <m3e-icon-button id="b" aria-label="Inbox"></m3e-icon-button>
    <m3e-tooltip anchor="b">12 unread</m3e-tooltip>
    <m3e-button id="c">Save</m3e-button>
    <m3e-tooltip anchor="c">Save</m3e-tooltip>
  `);
  await expect.element(page.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
  const [a, b, c] = ['a', 'b', 'c'].map((id) => root.querySelector(`#${id}`)!);
  const [named, describes] = root.querySelectorAll('m3e-tooltip');
  expect(a!.hasAttribute('aria-describedby')).toBe(false);
  expect(b!.getAttribute('aria-describedby')).toBe(describes!.id);
  await expect
    .element(page.getByRole('button', { name: 'Inbox' }))
    .toHaveAccessibleDescription('12 unread');
  // Not twice the same words.
  expect(c!.hasAttribute('aria-describedby')).toBe(false);
  await expectAccessible(root);

  named!.textContent = 'Preferences';
  await wait(0);
  expect(a!.getAttribute('aria-label')).toBe('Preferences');
  named!.remove();
  describes!.remove();
  expect(a!.hasAttribute('aria-label')).toBe(false);
  expect(b!.hasAttribute('aria-describedby')).toBe(false);
});

const persistent = () => html`
  <m3e-button id="a" style=${at(300, 200)}>Share</m3e-button>
  <m3e-rich-tooltip anchor="a" persistent>
    <span slot="subhead">Share with people outside</span>
    Anyone with the link can open it.
    <m3e-button slot="actions" variant="text" data-close>Got it</m3e-button>
  </m3e-rich-tooltip>
  <button id="other" style=${at(300, 600)}>Other</button>
`;

test(
  'a persistent one opens with a click and stays',
  async () => {
    const { root, tips } = await setup<M3eRichTooltip>(persistent());
    const tip = tips[0]!;
    const anchor = root.querySelector<HTMLElement>('#a')!;
    expect(anchor.getAttribute('aria-expanded')).toBe('false');
    await userEvent.hover(anchor);
    await still(700);
    expect(tip.open).toBe(false);
    await userEvent.click(anchor);
    await still(500);
    expect(tip.open).toBe(true);
    expect(anchor.getAttribute('aria-expanded')).toBe('true');
    await expectAccessible(root);
    await rest();
    await still(1800);
    expect(tip.open).toBe(true);
    await userEvent.click(anchor);
    expect(tip.open).toBe(false);
    await userEvent.click(anchor);
    await userEvent.click(tip.querySelector('m3e-button')!);
    expect(tip.open).toBe(false);
    await still(300);
    await userEvent.click(anchor);
    await userEvent.click(root.querySelector('#other')!);
    expect(tip.open).toBe(false);
    await userEvent.click(anchor);
    await userEvent.keyboard('{Escape}');
    expect(tip.open).toBe(false);
  },
  SLOW,
);

test('the Tab key gets to the buttons, and leaving closes it', async () => {
  const { root, tips } = await setup<M3eRichTooltip>(persistent());
  const tip = tips[0]!;
  root.querySelector<HTMLElement>('#a')!.focus();
  await userEvent.keyboard('{Enter}');
  await still(400);
  expect(tip.open).toBe(true);
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement).toBe(tip.querySelector('m3e-button'));
  expect(tip.open).toBe(true);
  await userEvent.keyboard('{Tab}');
  expect(document.activeElement?.id).toBe('other');
  expect(tip.open).toBe(false);
});

test('goes to another corner where there is no room', async () => {
  const { tips } = await setup<M3eRichTooltip>(html`
    <m3e-button id="a" style="position:fixed;right:8px;bottom:8px">Account</m3e-button>
    <m3e-rich-tooltip anchor="a">You are signed in as Astrid Lindqvist.</m3e-rich-tooltip>
  `);
  const tip = tips[0]!;
  tip.show();
  await still(500);
  const anchor = document.querySelector('#a')!.getBoundingClientRect();
  expect(box(tip).bottom).toBeCloseTo(anchor.top + 4, 0);
  expect(box(tip).right).toBeCloseTo(anchor.left + 4, 0);
});

test('stays inside of the screen, and mirrors', async () => {
  const { tips } = await setup(html`
    <m3e-icon-button id="a" style=${at(0, 200)}>x</m3e-icon-button>
    <m3e-tooltip anchor="a">Open the navigation</m3e-tooltip>
  `);
  tips[0]!.show();
  await still(400);
  expect(box(tips[0]!).left).toBeCloseTo(8, 0);
  tips[0]!.remove();

  document.documentElement.dir = 'rtl';
  try {
    const { root, tips: rich } = await setup<M3eRichTooltip>(html`
      <m3e-button id="c" style=${at(500, 200)}>Storage</m3e-button>
      <m3e-rich-tooltip anchor="c">Almost full.</m3e-rich-tooltip>
    `);
    rich[0]!.show();
    await still(400);
    const anchor = root.querySelector('#c')!.getBoundingClientRect();
    expect(box(rich[0]!).right).toBeCloseTo(anchor.left + 4, 0);
  } finally {
    document.documentElement.dir = '';
  }
});

test('turns around without a jump, and leaves nothing behind', async () => {
  const { tips } = await setup(pair());
  const tip = tips[0]!;
  const surface = tip.shadowRoot!.querySelector<HTMLElement>('.surface')!;
  tip.show();
  await wait(60);
  tip.hide();
  await wait(30);
  tip.show();
  const heights = await recordSmooth(() => surface.getBoundingClientRect().height, 500, 16);
  expect(heights.at(-1)).toBeCloseTo(24, 1);
  expect(tip.shadowRoot!.getAnimations().length).toBe(0);

  tip.hide();
  await wait(20);
  tip.remove();
  await settled();
  expect(tip.isConnected).toBe(false);
});

test('in a dialog Escape closes the tooltip first', async () => {
  const root = await fixture(html`
    <dialog>
      <button id="first">x</button>
      ${pair()}
    </dialog>
  `);
  const dialog = root as HTMLDialogElement;
  dialog.showModal();
  root.querySelector<HTMLElement>('#first')!.focus();
  await userEvent.keyboard('{Tab}');
  expect(root.querySelector('m3e-tooltip')!.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  expect(root.querySelector('m3e-tooltip')!.open).toBe(false);
  expect(dialog.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await wait(50);
  expect(dialog.open).toBe(false);
});

test('there is still only one after the open one has gone to another place in the page', async () => {
  const { root, tips } = await setup(pair());
  const [first, second] = tips as [M3eTooltip, M3eTooltip];
  first.show();
  await still();
  const place = document.createElement('div');
  root.append(place);
  place.append(first);
  await still();
  expect(isShown(first)).toBe(true);
  second.show();
  await still();
  expect([first.open, second.open]).toEqual([false, true]);
});

test('a word that is too long wraps', async () => {
  const { tips } = await setup(html`
    <m3e-icon-button id="a" aria-label="x" style=${at(300, 200)}>x</m3e-icon-button>
    <m3e-rich-tooltip anchor="a">
      <span slot="subhead">Datenschutzgrundverordnungskonformitätsbescheinigung</span>
      Text
    </m3e-rich-tooltip>
  `);
  const tip = tips[0]!;
  tip.show();
  await still();
  const word = tip.querySelector('span')!.getBoundingClientRect();
  expect(word.right).toBeLessThanOrEqual(box(tip).right - 15);
});
