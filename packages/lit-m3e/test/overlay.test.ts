import { html } from 'lit';
import { userEvent } from 'vitest/browser';
import { property } from 'lit/decorators.js';
import { expect, test } from 'vitest';
import { define, M3eElement } from '../src/core/element.js';
import { animate } from '../src/core/motion.js';
import {
  AnchoredElement,
  fold,
  OverlayElement,
  topModal,
  unfold,
  type OverlayEvent,
} from '../src/core/overlay.js';
import { fixture, wait } from './helpers.js';
import { SLOW, still } from './overlay-helpers.js';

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

@define('test-content')
class TestContent extends M3eElement {
  protected override render() {
    return html`<div style="height:40px"></div>`;
  }
}

const log = (el: HTMLElement) => {
  const events: string[] = [];
  for (const type of ['open', 'opened', 'close', 'closed']) {
    el.addEventListener(type, (e) => events.push(`${type}:${(e as OverlayEvent).reason ?? ''}`));
  }
  return events;
};

async function openPopup() {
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

test(
  'opens next to its anchor, and closes with every way of dismissal',
  async () => {
    const { el, anchor, events } = await openPopup();
    expect(anchor.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(anchor);
    expect(el.open).toBe(true);
    await still(500);
    expect(anchor.getAttribute('aria-expanded')).toBe('true');
    expect(box(el).left).toBeCloseTo(300, 0);
    expect(box(el).top).toBeCloseTo(144, 0);
    expect(el.shadowRoot!.activeElement?.localName).toBe('button');
    await userEvent.keyboard('{Escape}');
    await still(400);
    expect(events).toEqual(['open:', 'opened:', 'close:escape', 'closed:escape']);
    expect(document.activeElement).toBe(anchor);

    events.length = 0;
    await userEvent.click(anchor);
    // How far it is when the next click arrives depends on the machine.
    await still();
    await userEvent.click(document.querySelector('#other')!);
    await still();
    expect(events).toEqual(['open:', 'opened:', 'close:outside', 'closed:outside']);

    events.length = 0;
    await userEvent.click(anchor);
    await userEvent.click(anchor);
    await still();
    expect(events.at(-1)).toBe('closed:action');

    events.length = 0;
    el.show();
    await el.updateComplete;
    el.hide();
    await still();
    // Nothing says that it is open after it has begun to close.
    expect(events).toEqual(['open:', 'close:api', 'closed:api']);
  },
  SLOW,
);

test('flips where there is no room', async () => {
  const { el, anchor } = await openPopup();
  anchor.style.top = '700px';
  anchor.style.left = '900px';
  el.show();
  await still(500);
  expect(box(el).bottom).toBeCloseTo(696, 0);
  expect(box(el).right).toBeLessThanOrEqual(1000);
  expect(box(el).right).toBeCloseTo(980, 0);
});

test('starts in the right corner in a right-to-left layout', async () => {
  const { el, anchor } = await openPopup();
  // On the document: Firefox misplaces popups if only a part of the page is right-to-left.
  document.documentElement.dir = 'rtl';
  anchor.style.left = '300px';
  el.show();
  await still(400);
  const { right } = box(el);
  document.documentElement.dir = '';
  expect(right).toBeCloseTo(380, 0);
});

test('turns around while it closes', async () => {
  const { el, events } = await openPopup();
  el.show();
  await still(900);
  el.hide();
  await wait(40);
  el.show();
  await still(900);
  expect(events).toEqual(['open:', 'opened:', 'close:api', 'open:', 'opened:']);
  expect(el.shadowRoot!.querySelector('.popup')!.matches(':popover-open')).toBe(true);
  expect(el.shadowRoot!.querySelector<HTMLElement>('.popup')!.inert).toBe(false);
});

test('a listener can keep it open', async () => {
  const { el } = await openPopup();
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
  await still(400);
  expect(document.documentElement.style.overflow).toBe('hidden');
  expect(document.activeElement?.id).toBe('in');
  await userEvent.click(root.querySelector('#in')!);
  await still(300);
  expect(menu.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await still(300);
  expect(menu.open).toBe(false);
  expect(dialog.open).toBe(true);
  await userEvent.keyboard('{Escape}');
  await still(400);
  expect(dialog.open).toBe(false);
  expect(events).toEqual(['open:', 'opened:', 'close:escape', 'closed:escape']);
  expect(document.activeElement).toBe(before);
  expect(document.documentElement.style.overflow).toBe('');
});

test(
  'a press on the scrim closes a modal',
  async () => {
    const el = await fixture<TestDialog>(html`<test-dialog open>Hello</test-dialog>`);
    await still(600);
    await userEvent.click(el.shadowRoot!.querySelector('.scrim')!, { position: { x: 20, y: 20 } });
    await still(400);
    expect(el.open).toBe(false);
    expect(el.shadowRoot!.querySelector('dialog')!.open).toBe(false);
  },
  SLOW,
);

test('a press on the scrim closes only what is above the modal', async () => {
  const el = await fixture<TestDialog>(html`
    <test-dialog open>
      <button id="in">Menu</button>
      <test-popup anchor="in" open></test-popup>
    </test-dialog>
  `);
  const popup = el.querySelector<TestPopup>('test-popup')!;
  const scrim = el.shadowRoot!.querySelector('.scrim')!;
  const press = () =>
    scrim.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
  popup.show();
  await still(400);
  press();
  expect([popup.open, el.open]).toEqual([false, true]);
  press();
  expect([popup.open, el.open]).toEqual([false, false]);
});

test('removing an open dialog frees the page', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog open>Hello</test-dialog>`);
  await wait(50);
  el.remove();
  expect(document.documentElement.style.overflow).toBe('');
});

@define('test-sheet')
class TestSheet extends OverlayElement {
  @property({ type: Boolean }) blocking = false;
  protected override get modal() {
    return this.blocking;
  }
  protected override get inline() {
    return !this.blocking;
  }
  protected override enter(popup: HTMLElement) {
    return animate(popup, { opacity: [0, 1] }, { spring: 'default-effects' });
  }
  protected override exit(popup: HTMLElement) {
    return animate(popup, { opacity: [null, 0] }, { spring: 'default-effects' });
  }
  protected override render() {
    return html`<dialog class="popup"><slot></slot></dialog>`;
  }
}

test('a click on data-close closes the overlay around it, and only that one', async () => {
  const root = await fixture(
    html`<div>
      <test-dialog open>
        <button id="outer" data-close>Close</button>
        <button id="in">Menu</button>
        <test-popup anchor="in"><button id="inner" data-close>Done</button></test-popup>
      </test-dialog>
    </div>`,
  );
  const dialog = root.querySelector<TestDialog>('test-dialog')!;
  const menu = root.querySelector<TestPopup>('test-popup')!;
  await still(300);
  const events = log(menu);
  menu.show();
  await still(500);
  root.querySelector<HTMLElement>('#inner')!.click();
  await still(300);
  expect(events).toEqual(['open:', 'opened:', 'close:action', 'closed:action']);
  expect(dialog.open).toBe(true);
  root.querySelector<HTMLElement>('#outer')!.click();
  expect(dialog.open).toBe(false);
});

test('closes with Escape without a close watcher', async () => {
  const original = window.CloseWatcher;
  // @ts-expect-error Older browsers do not have it.
  delete window.CloseWatcher;
  try {
    const el = await fixture<TestDialog>(html`<test-dialog open><button>x</button></test-dialog>`);
    const events = log(el);
    await still(600);
    await userEvent.keyboard('{Escape}');
    await still(400);
    expect(events).toEqual(['opened:', 'close:escape', 'closed:escape']);
  } finally {
    window.CloseWatcher = original;
  }
});

test('changes between a part of the page and a modal while it is open', async () => {
  const el = await fixture<TestSheet>(html`<test-sheet open><input /></test-sheet>`);
  const events = log(el);
  const dialog = el.shadowRoot!.querySelector('dialog')!;
  const input = el.querySelector('input')!;
  expect(dialog.matches(':modal')).toBe(false);
  expect(dialog.checkVisibility()).toBe(true);
  expect(topModal()).toBe(null);
  input.focus();
  el.blocking = true;
  await el.updateComplete;
  expect(dialog.matches(':modal')).toBe(true);
  expect(topModal()).toBe(dialog);
  expect(document.activeElement).toBe(input);
  expect(document.documentElement.style.overflow).toBe('hidden');
  el.blocking = false;
  await el.updateComplete;
  expect(dialog.matches(':modal')).toBe(false);
  expect(document.activeElement).toBe(input);
  expect(document.documentElement.style.overflow).toBe('');
  expect(events).toEqual([]);
  el.hide();
  await still(400);
  expect(dialog.checkVisibility()).toBe(false);
  expect(events).toEqual(['close:api', 'closed:api']);
});

/** Two dialogs that opened without a click, the second one in the first. */
async function openNested() {
  const root = await fixture(
    html`<div>
      <button id="before">x</button>
      <test-dialog id="lower"><button id="a">a</button></test-dialog>
      <test-dialog id="upper"><button id="b">b</button></test-dialog>
    </div>`,
  );
  root.querySelector<HTMLElement>('#before')!.focus();
  const [lower, upper] = root.querySelectorAll<TestDialog>('test-dialog');
  lower!.show();
  upper!.show();
  await still();
  expect(document.activeElement?.id).toBe('b');
  return { root, lower: lower!, upper: upper! };
}

test('Escape closes one overlay at a time, also during the exit of the one above', async () => {
  const { lower, upper } = await openNested();
  await userEvent.keyboard('{Escape}');
  expect([lower.open, upper.open]).toEqual([true, false]);
  await userEvent.keyboard('{Escape}');
  expect([lower.open, upper.open]).toEqual([false, false]);
  expect(document.activeElement?.id).toBe('before');
  await still();
  expect(document.documentElement.style.overflow).toBe('');
});

test('two that opened together close in any order', async () => {
  const { lower, upper } = await openNested();
  lower.hide();
  await still();
  expect(document.activeElement?.id).toBe('b');
  expect(document.documentElement.style.overflow).toBe('hidden');
  upper.hide();
  await still();
  // What had the focus before is in the other one, and that has gone.
  expect(document.activeElement?.id).toBe('before');
  expect(document.documentElement.style.overflow).toBe('');
});

test('the page is free as soon as a modal begins to close', async () => {
  const root = await fixture(
    html`<div>
      <button id="before" @click=${() => el.show()}>x</button>
      <test-dialog
        ><div id="long" style="height:100px;overflow:auto"><p>x</p></div></test-dialog
      >
    </div>`,
  );
  const el = root.querySelector<TestDialog>('test-dialog')!;
  const before = root.querySelector<HTMLElement>('#before')!;
  before.focus();
  el.show();
  await still();
  const long = root.querySelector<HTMLElement>('#long')!;
  long.firstElementChild!.setAttribute('style', 'height:900px');
  long.scrollTop = 300;
  el.hide();
  await el.updateComplete;
  expect(document.activeElement).toBe(before);
  const { left, top } = before.getBoundingClientRect();
  expect(document.elementFromPoint(left + 4, top + 4)).toBe(before);
  // It is still there, and as it was.
  expect(long.checkVisibility()).toBe(true);
  expect(long.scrollTop).toBe(300);
  before.click();
  await still();
  expect(el.open).toBe(true);
  expect(el.shadowRoot!.querySelector('dialog')!.matches(':modal')).toBe(true);
});

test('nothing happens if it closes and opens again at once', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog open><button>x</button></test-dialog>`);
  await still();
  const events = log(el);
  el.hide('action');
  el.show();
  await still();
  expect(events).toEqual([]);
  el.open = false;
  await still();
  // The reason of the first time is forgotten.
  expect(events).toEqual(['close:api', 'closed:api']);
  expect(topModal()).toBe(null);
  expect(document.documentElement.style.overflow).toBe('');
});

test('closing something that is closed leaves no trace', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog><button>x</button></test-dialog>`);
  const events = log(el);
  el.hide('action');
  el.show();
  await still();
  el.open = false;
  await still();
  expect(events).toEqual(['open:', 'opened:', 'close:api', 'closed:api']);
});

test('stays open when it goes to another place in the document', async () => {
  const root = await fixture(
    html`<div>
      <div id="from">
        <test-dialog open><button>x</button></test-dialog>
      </div>
      <div id="to"></div>
    </div>`,
  );
  const el = root.querySelector<TestDialog>('test-dialog')!;
  const dialog = el.shadowRoot!.querySelector('dialog')!;
  await still();
  const events = log(el);
  root.querySelector('#to')!.append(el);
  expect(dialog.matches(':modal')).toBe(true);
  expect(topModal()).toBe(dialog);
  expect(document.activeElement?.localName).toBe('button');
  await still();
  expect(events).toEqual([]);
  // Also while it leaves.
  el.hide();
  await el.updateComplete;
  root.querySelector('#from')!.append(el);
  expect(dialog.checkVisibility()).toBe(true);
  await still();
  expect(dialog.checkVisibility()).toBe(false);
  expect(events).toEqual(['close:api', 'closed:api']);
  expect(document.documentElement.style.overflow).toBe('');
});

test('closes also if something stops its exit', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog open><button>x</button></test-dialog>`);
  await still();
  const events = log(el);
  el.hide();
  await el.updateComplete;
  for (const animation of el.shadowRoot!.getAnimations()) animation.cancel();
  await expect.poll(() => events).toEqual(['close:api', 'closed:api']);
  expect(el.shadowRoot!.querySelector('dialog')!.checkVisibility()).toBe(false);
});

test('the focus goes back to what opened the menu that opened a dialog', async () => {
  const { el, root, anchor } = await openPopup();
  const dialog = document.createElement('test-dialog') as TestDialog;
  dialog.innerHTML = '<button>OK</button>';
  root.append(dialog);
  el.shadowRoot!.querySelector('button')!.addEventListener('click', () => {
    dialog.show();
    el.hide('action');
  });
  anchor.focus();
  await userEvent.keyboard('{Enter}');
  await still();
  expect(el.shadowRoot!.activeElement?.localName).toBe('button');
  await userEvent.keyboard('{Enter}');
  await still();
  expect([dialog.open, el.open]).toEqual([true, false]);
  await userEvent.keyboard('{Escape}');
  await still();
  expect(document.activeElement).toBe(anchor);
});

test('a popup that is removed gives the focus back', async () => {
  const { el, anchor } = await openPopup();
  anchor.focus();
  el.show();
  await still();
  el.remove();
  expect(document.activeElement).toBe(anchor);
});

test('content that is called scrim is not one', async () => {
  const el = await fixture<TestDialog>(
    html`<test-dialog open><button class="scrim" style="position:static">x</button></test-dialog>`,
  );
  await still();
  await userEvent.click(el.querySelector('button')!);
  expect(el.open).toBe(true);
});

test('opens with an anchor from outside of its shadow root', async () => {
  const root = await fixture(
    html`<div>
      <button>Menu</button>
      <div></div>
    </div>`,
  );
  const [anchor, host] = root.children as unknown as [HTMLElement, HTMLElement];
  const el = document.createElement('test-popup') as TestPopup;
  host.attachShadow({ mode: 'open' }).append(el);
  el.anchorElement = anchor;
  await el.updateComplete;
  anchor.click();
  expect(el.open).toBe(true);
  anchor.click();
  expect(el.open).toBe(false);
});

test('finds the modal on top, also a native one in a shadow root', async () => {
  const el = await fixture<TestDialog>(html`<test-dialog open><div></div></test-dialog>`);
  const shadow = el.querySelector('div')!.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<dialog>Native</dialog>';
  const native = shadow.querySelector('dialog')!;
  native.showModal();
  expect(topModal()).toBe(native);
  native.close();
  expect(topModal()).toBe(el.shadowRoot!.querySelector('dialog'));
});

test('disappears together with its anchor', async () => {
  for (const tag of ['button', 'span']) {
    const { el, anchor } = await openPopup();
    const source = document.createElement(tag);
    source.textContent = 'Anchor';
    anchor.replaceWith(source);
    el.anchorElement = source;
    const events = log(el);
    el.show();
    await still();
    source.remove();
    await expect.poll(() => events).toEqual(['open:', 'opened:', 'close:api', 'closed:api']);
    el.remove();
  }
});

test('measures content that was created together with it', async () => {
  const container = document.createElement('div');
  document.body.append(container);
  // As a framework does it: everything at once, and open from the start.
  container.innerHTML = `<test-dialog open><test-content></test-content></test-dialog>`;
  const el = container.firstElementChild as TestDialog;
  expect(el.firstElementChild).toBeInstanceOf(TestContent);
  let height = 0;
  el.addEventListener('open', () => {
    height = (el.firstElementChild as HTMLElement).offsetHeight;
  });
  await el.updateComplete;
  container.remove();
  expect(height).toBe(40);
});
