import { html } from 'lit';
import { userEvent } from 'vitest/browser';
import { expect, test } from 'vitest';
import { define } from '../src/core/element.js';
import { animate } from '../src/core/motion.js';
import {
  AnchoredElement,
  fold,
  OverlayElement,
  unfold,
  type OverlayEvent,
} from '../src/core/overlay.js';
import { fixture, wait } from './helpers.js';

@define('test-popup')
class TestPopup extends AnchoredElement {
  protected override get popupRole() {
    return 'menu';
  }
  protected override enter(popup: HTMLElement) {
    return unfold(popup.firstElementChild as HTMLElement, this.detectSide(popup));
  }
  protected override exit(popup: HTMLElement) {
    return fold(popup.firstElementChild as HTMLElement, this.side);
  }
  protected override focusInside(popup: HTMLElement) {
    popup.querySelector('button')!.focus();
  }
  protected override render() {
    return html`<div class="popup" popover="manual">
      <div style="width:120px;height:200px;background:#eee"><button>Item</button><slot></slot></div>
    </div>`;
  }
}

@define('test-dialog')
class TestDialog extends OverlayElement {
  protected override get modal() {
    return true;
  }
  protected override enter(popup: HTMLElement) {
    return animate(popup, { opacity: [0, 1] }, { spring: 'default-effects' });
  }
  protected override exit(popup: HTMLElement) {
    return animate(popup, { opacity: [null, 0] }, { spring: 'default-effects' });
  }
  protected override render() {
    return html`<dialog class="popup">
      <div class="scrim"></div>
      <div style="position:absolute;inset:200px;background:#fff"><slot></slot></div>
    </dialog>`;
  }
}

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed']) {
    el.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  }
  return events;
};

async function popup() {
  const root = await fixture(
    html`<div>
      <button id="anchor" style="position:fixed;left:300px;top:100px;width:80px;height:40px">
        Menu
      </button>
      <button id="other" style="position:fixed;left:600px;top:500px">Other</button>
      <test-popup anchor="anchor"></test-popup>
    </div>`,
  );
  const el = root.querySelector<TestPopup>('test-popup')!;
  return { el, root, anchor: root.querySelector<HTMLElement>('#anchor')!, events: log(el) };
}

const box = (el: Element) =>
  el.shadowRoot!.querySelector('.popup')!.firstElementChild!.getBoundingClientRect();

test('opens next to its anchor, and closes with every way of dismissal', async () => {
  const { el, anchor, events } = await popup();
  expect(anchor.getAttribute('aria-expanded')).toBe('false');
  await userEvent.click(anchor);
  expect(el.open).toBe(true);
  await wait(500);
  expect(anchor.getAttribute('aria-expanded')).toBe('true');
  expect(box(el).left).toBeCloseTo(300, 0);
  expect(box(el).top).toBeCloseTo(144, 0);
  expect(el.shadowRoot!.activeElement?.localName).toBe('button');
  await userEvent.keyboard('{Escape}');
  await wait(400);
  expect(events).toEqual(['open:', 'opened:', 'close:escape', 'closed:escape']);
  expect(document.activeElement).toBe(anchor);

  events.length = 0;
  await userEvent.click(anchor);
  await userEvent.click(document.querySelector('#other')!);
  await wait(400);
  expect(events).toEqual(['open:', 'close:outside', 'closed:outside']);

  events.length = 0;
  await userEvent.click(anchor);
  await wait(50);
  await userEvent.click(anchor);
  await wait(400);
  expect(events.at(-1)).toBe('closed:action');
});

test('flips where there is no room', async () => {
  const { el, anchor } = await popup();
  anchor.style.top = '700px';
  anchor.style.left = '900px';
  el.show();
  await wait(500);
  expect(box(el).bottom).toBeCloseTo(696, 0);
  expect(box(el).right).toBeLessThanOrEqual(1000);
  expect(box(el).right).toBeCloseTo(980, 0);
});

test('starts in the right corner in a right-to-left layout', async () => {
  const { el, anchor } = await popup();
  // On the document: Firefox misplaces popups if only a part of the page is right-to-left.
  document.documentElement.dir = 'rtl';
  anchor.style.left = '300px';
  el.show();
  await wait(400);
  const { right } = box(el);
  document.documentElement.dir = '';
  expect(right).toBeCloseTo(380, 0);
});

test('turns around while it closes', async () => {
  const { el, events } = await popup();
  el.show();
  await wait(500);
  el.hide();
  await wait(40);
  el.show();
  await wait(500);
  expect(events).toEqual(['open:', 'opened:', 'close:api', 'open:', 'opened:']);
  expect(el.shadowRoot!.querySelector('.popup')!.matches(':popover-open')).toBe(true);
  expect(el.shadowRoot!.querySelector<HTMLElement>('.popup')!.inert).toBe(false);
});

test('a listener can keep it open', async () => {
  const { el } = await popup();
  el.addEventListener('close', (e) => e.preventDefault(), { once: true });
  el.show();
  await wait(100);
  await userEvent.keyboard('{Escape}');
  await wait(50);
  expect(el.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await wait(50);
  expect(el.open).toBe(false);
});

test('a popup inside of a dialog closes first', async () => {
  const root = await fixture(
    html`<div>
      <button id="before">x</button>
      <test-dialog>
        <button id="in">Menu</button>
        <test-popup anchor="in"></test-popup>
      </test-dialog>
    </div>`,
  );
  const dialog = root.querySelector<TestDialog>('test-dialog')!;
  const menu = root.querySelector<TestPopup>('test-popup')!;
  const before = root.querySelector<HTMLElement>('#before')!;
  before.focus();
  const events = log(dialog);
  dialog.show();
  await wait(400);
  expect(document.documentElement.style.overflow).toBe('hidden');
  expect(document.activeElement?.id).toBe('in');
  await userEvent.click(root.querySelector('#in')!);
  await wait(300);
  expect(menu.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await wait(300);
  expect(menu.open).toBe(false);
  expect(dialog.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await wait(400);
  expect(dialog.open).toBe(false);
  expect(events).toEqual(['open:', 'opened:', 'close:escape', 'closed:escape']);
  expect(document.activeElement).toBe(before);
  expect(document.documentElement.style.overflow).toBe('');
});

test('a press on the scrim closes a modal', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog open>Hello</test-dialog>`);
  await wait(300);
  await userEvent.click(el.shadowRoot!.querySelector('.scrim')!, { position: { x: 20, y: 20 } });
  await wait(400);
  expect(el.open).toBe(false);
  expect(el.shadowRoot!.querySelector('dialog')!.open).toBe(false);
});

test('removing an open dialog frees the page', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog open>Hello</test-dialog>`);
  await wait(50);
  el.remove();
  expect(document.documentElement.style.overflow).toBe('');
});
