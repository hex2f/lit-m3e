import { html, nothing } from 'lit';
import { page, userEvent } from 'vitest/browser';
import { beforeEach, expect, test, vi } from 'vitest';
import '../src/icon/icon.js';
import '../src/tabs/tabs.js';
import type { M3eTab, M3eTabPanels, M3eTabs } from '../src/tabs/tabs.js';
import { eventually, film, still } from './film.js';
import { expectAccessible, fixture, frame, settled, wait } from './helpers.js';

beforeEach(() => {
  // Events from a test have no pointer that could be captured.
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
});

const NAMES = ['one', 'two', 'three'];

async function group({
  dir = 'ltr',
  value = nothing as unknown,
  activation = 'manual',
  disabled = '',
  swipe = false,
  sections = NAMES,
} = {}) {
  const root = await fixture(html`
    <div dir=${dir} style="width: 400px">
      <m3e-tabs aria-label="Numbers" value=${value} activation=${activation}>
        ${sections.map(
          (name) => html`
            <m3e-tab value=${name} panel="panel-${name}" ?disabled=${disabled === name}>
              ${name}
            </m3e-tab>
          `,
        )}
      </m3e-tabs>
      <m3e-tab-panels ?swipe=${swipe}>
        ${sections.map(
          (name, i) =>
            html`<div id="panel-${name}" style="height: ${100 + i * 50}px">${name}</div>`,
        )}
      </m3e-tab-panels>
      <p id="after">After</p>
    </div>
  `);
  await frame();
  const tabs = root.querySelector<M3eTabs>('m3e-tabs')!;
  return {
    root,
    tabs,
    items: [...root.querySelectorAll<M3eTab>('m3e-tab')],
    panels: root.querySelector<M3eTabPanels>('m3e-tab-panels')!,
    panel: (name: string) => root.querySelector<HTMLElement>(`#panel-${name}`)!,
    indicator: tabs.shadowRoot!.querySelector<HTMLElement>('.indicator')!,
  };
}

const left = (el: Element) => el.getBoundingClientRect().left;
const middle = (el: Element) => {
  const box = el.getBoundingClientRect();
  return box.left + box.width / 2;
};
const visible = (all: HTMLElement) =>
  [...all.children].filter((el) => !(el as HTMLElement).hidden).map((el) => el.id);

function touch(
  target: EventTarget,
  type: string,
  x: number,
  y = 100,
  pointerType = 'touch',
  time = performance.now(),
) {
  const event = new PointerEvent(type, {
    bubbles: true,
    composed: true,
    isPrimary: true,
    pointerId: 5,
    pointerType,
    clientX: x,
    clientY: y,
  });
  Object.defineProperty(event, 'timeStamp', { value: time });
  target.dispatchEvent(event);
}

/** One step every 16ms by the clock of the events, so the speed is the same on any machine. */
async function drag(target: Element, from: number, to: number, steps = 6, hold = 0) {
  let time = performance.now();
  touch(target, 'pointerdown', from, 100, 'touch', time);
  for (let i = 1; i <= steps; i++) {
    await frame();
    time += 16;
    touch(window, 'pointermove', from + ((to - from) * i) / steps, 100, 'touch', time);
  }
  touch(window, 'pointerup', to, 100, 'touch', time + hold);
}

test('the first tab is active, and has a name, a role and a panel', async () => {
  const { tabs, items, panel, panels } = await group();
  expect(tabs.value).toBe('one');
  expect(items.map((tab) => tab.selected)).toEqual([true, false, false]);
  expect(page.getByRole('tablist', { name: 'Numbers' }).element()).toBe(tabs);
  expect(page.getByRole('tab', { selected: true }).element()).toBe(items[0]);
  expect(page.getByRole('tabpanel', { name: 'one' }).element()).toBe(panel('one'));
  expect(items[1]!.getAttribute('aria-controls')).toBe('panel-two');
  expect(visible(panels)).toEqual(['panel-one']);
  await expectAccessible(tabs.parentElement!);
});

test('a click selects a tab and tells it', async () => {
  const { tabs, items, panels } = await group();
  const events: string[] = [];
  for (const type of ['input', 'change']) {
    tabs.addEventListener(type, () => events.push(`${type} ${tabs.value}`));
  }
  await userEvent.click(items[1]!);
  expect(events).toEqual(['input two', 'change two']);
  expect(items.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
  await userEvent.click(items[1]!);
  expect(events).toHaveLength(2);
  await still();
  expect(visible(panels)).toEqual(['panel-two']);
});

test('the page can cancel a change, and set the value itself', async () => {
  const { tabs, items, panels } = await group();
  let changes = 0;
  tabs.addEventListener('change', (event) => {
    changes++;
    event.preventDefault();
  });
  items[1]!.click();
  await settled();
  expect(tabs.value).toBe('one');
  expect(visible(panels)).toEqual(['panel-one']);

  tabs.value = 'three';
  await settled();
  expect(items[2]!.selected).toBe(true);
  items[0]!.selected = true;
  await settled();
  expect(tabs.value).toBe('one');
  expect(items[2]!.selected).toBe(false);
  expect(changes).toBe(1);
});

test('arrow keys move the focus, and Space or Enter activates', async () => {
  const { tabs, items, panel } = await group({ disabled: 'two' });
  await userEvent.tab();
  expect(document.activeElement).toBe(items[0]);
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(items[2]);
  expect(tabs.value).toBe('one');
  // No loop: that could trap people who cannot see the row.
  await userEvent.keyboard('{ArrowRight}');
  expect(document.activeElement).toBe(items[2]);
  await userEvent.keyboard(' ');
  expect(tabs.value).toBe('three');
  await userEvent.keyboard('{Home}{Enter}');
  expect(document.activeElement).toBe(items[0]);
  expect(tabs.value).toBe('one');
  await userEvent.keyboard('{End}');
  await frame();
  await frame();
  // The panel has nothing in it for the Tab key, so it is a stop itself.
  await userEvent.tab();
  expect(document.activeElement).toBe(panel('one'));
  // Back to the active tab, not to the one that had the focus.
  await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(items[0]);
});

test('automatic activation, in the reading direction', async () => {
  const { tabs, items } = await group({ dir: 'rtl', activation: 'automatic' });
  items[0]!.focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(tabs.value).toBe('two');
  await userEvent.keyboard('{ArrowLeft}{ArrowRight}{ArrowRight}');
  expect(tabs.value).toBe('one');
});

test('a disabled tab cannot be chosen, and is not where a swipe ends', async () => {
  const { tabs, items, panels } = await group({ disabled: 'two', swipe: true });
  items[1]!.click();
  expect(tabs.value).toBe('one');
  await drag(panels, 350, 50);
  expect(tabs.value).toBe('three');
  await still();
  expect(visible(panels)).toEqual(['panel-three']);
});

test('the indicator fits the content of primary tabs, and the tab of secondary ones', async () => {
  const root = await fixture(html`
    <div style="width: 360px">
      <m3e-tabs value="1">
        <m3e-tab>Video</m3e-tab><m3e-tab>Photographs</m3e-tab><m3e-tab>A</m3e-tab>
      </m3e-tabs>
      <m3e-tabs variant="secondary" value="2">
        <m3e-tab>Video</m3e-tab><m3e-tab>Photos</m3e-tab><m3e-tab>Audio</m3e-tab>
      </m3e-tabs>
    </div>
  `);
  await frame();
  const [primary, secondary] = root.querySelectorAll('m3e-tabs');
  const indicator = (tabs: Element) =>
    tabs.shadowRoot!.querySelector('.indicator')!.getBoundingClientRect();
  expect(primary!.offsetHeight).toBe(48);
  const tab = primary!.children[1] as M3eTab;
  const content = tab.shadowRoot!.querySelector('.content')!.getBoundingClientRect();
  const first = indicator(primary!);
  expect(first.left).toBeCloseTo(content.left + 2, 0);
  expect(first.right).toBeCloseTo(content.right - 2, 0);
  expect(first.height).toBe(3);
  // It is on the line, not over it.
  expect(primary!.getBoundingClientRect().bottom - first.bottom).toBe(1);
  // Not shorter than 24px.
  primary!.value = '2';
  await settled(root);
  await still();
  expect(indicator(primary!).width).toBeCloseTo(24, 0);

  const second = indicator(secondary!);
  expect(second.width).toBeCloseTo(120, 0);
  expect(second.height).toBe(2);
  expect(second.left - left(secondary!)).toBeCloseTo(240, 0);
});

test('sizes with icons', async () => {
  const icon = html`<svg slot="icon" viewBox="0 0 24 24"><path d="M4 4h16v16H4z" /></svg>`;
  const root = await fixture(html`
    <div style="width: 360px">
      <m3e-tabs>
        <m3e-tab><m3e-icon slot="icon">image</m3e-icon>Photos</m3e-tab>
        <m3e-tab><m3e-icon slot="icon">movie</m3e-icon>Video</m3e-tab>
      </m3e-tabs>
      <m3e-tabs>
        <m3e-tab aria-label="Photos">${icon}</m3e-tab>
        <m3e-tab aria-label="Video">${icon}</m3e-tab>
      </m3e-tabs>
      <m3e-tabs inline-icon>
        <m3e-tab><m3e-icon slot="icon">image</m3e-icon>Photos</m3e-tab>
        <m3e-tab><m3e-icon slot="icon">movie</m3e-icon>Video</m3e-tab>
      </m3e-tabs>
    </div>
  `);
  await frame();
  const heights = [...root.children].map((el) => (el as HTMLElement).offsetHeight);
  expect(heights).toEqual([64, 48, 48]);
  const part = (tabs: number, name: string) =>
    root.children[tabs]!.children[0]!.shadowRoot!.querySelector(name)!.getBoundingClientRect();
  const top = (tabs: number) => root.children[tabs]!.getBoundingClientRect().top;
  expect(part(0, '.glyph').top - top(0)).toBe(10);
  expect(part(0, '.label').top - top(0)).toBe(36);
  expect(part(1, '.glyph').top - top(1)).toBe(12);
  expect(part(2, '.label').left - part(2, '.glyph').right).toBeCloseTo(8, 0);
  await expectAccessible(root);
});

test('a badge is on the icon or behind the label, and the indicator goes around it', async () => {
  const { tabs, items, indicator } = await group();
  const before = indicator.getBoundingClientRect().width;
  items[0]!.badge = 12;
  await settled();
  await still();
  expect(indicator.getBoundingClientRect().width).toBeGreaterThan(before + 16);
  expect(items[0]!.shadowRoot!.querySelectorAll('m3e-badge')).toHaveLength(2);
  const shown = [...items[0]!.shadowRoot!.querySelectorAll('m3e-badge')].filter(
    (badge) => badge.getClientRects().length,
  );
  expect(shown).toHaveLength(1);
  expect(shown[0]!.className).toBe('end');
  expect(page.getByRole('tab', { name: 'one 12', exact: true }).element()).toBe(items[0]);
  await expectAccessible(tabs);
});

test('panels slide in the direction of the tabs, without a gap', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const side = dir === 'rtl' ? -1 : 1;
    const { items, panel, panels, root } = await group({ dir });
    const home = left(panels);
    items[1]!.click();
    await settled(root);
    const gaps: number[] = [];
    const path = film(() => {
      gaps.push((left(panel('two')) - left(panel('one'))) * side);
      return (left(panel('two')) - home) * side;
    }, [0, 40, 80, 120, 160]);
    expect(path[0]).toBeCloseTo(400, 0);
    expect(path).toEqual(path.toSorted((a, b) => b - a));
    for (const gap of gaps) expect(gap).toBeCloseTo(400, 0);
    await still();
    expect(left(panel('two'))).toBeCloseTo(home);
    expect(visible(panels)).toEqual(['panel-two']);
    expect(panel('one').getAttribute('style')).toBe('height: 100px;');
    expect(panel('one').inert).toBe(false);
    root.remove();
  }
});

test('the indicator stretches on its way, and goes on from where it is', async () => {
  const { items, indicator, root } = await group();
  const width = () => indicator.getBoundingClientRect().width;
  const rest = width();
  items[2]!.click();
  await settled(root);
  const widths = film(width, [0, 40, 80, 120]);
  expect(Math.max(...widths)).toBeGreaterThan(rest + 20);

  const before = middle(indicator);
  items[0]!.click();
  await settled(root);
  const [first] = film(() => middle(indicator), [0]);
  expect(first).toBeCloseTo(before, 0);
  await still();
  expect(middle(indicator)).toBeCloseTo(middle(items[0]!), 0);
  expect(width()).toBeCloseTo(rest, 0);
});

test('interrupted panels keep together, whichever comes next', async () => {
  const { items, panel, panels, root } = await group();
  const home = left(panels);
  const order = [1, 2, 0, 1, 0, 2, 2, 1];
  for (const i of order) {
    // Positions are only up to date in a frame.
    await frame();
    const shown = [...panels.children].filter((el) => !(el as HTMLElement).hidden);
    const before = new Map(shown.map((el) => [el, left(el)]));
    items[i]!.click();
    await settled(root);
    for (const [el, x] of before) {
      // Whatever was on the screen is still there, and has not jumped.
      if (x > home - 400 && x < home + 400) {
        expect((el as HTMLElement).hidden).toBe(false);
        expect(Math.abs(left(el) - x)).toBeLessThan(250);
      }
    }
    const read = () =>
      [...panels.children]
        .filter((el) => !(el as HTMLElement).hidden)
        .map(left)
        .toSorted((a, b) => a - b);
    // WebKit can go on to a later time between two panels. Twice the same is one moment.
    let places = read();
    for (let next = read(); String(next) !== String(places); next = read()) places = next;
    for (let k = 1; k < places.length; k++) expect(places[k]! - places[k - 1]!).toBeCloseTo(400, 0);
    await wait(60);
  }
  await still();
  expect(visible(panels)).toEqual(['panel-two']);
  expect(left(panel('two'))).toBe(home);
  for (const name of NAMES) {
    expect(panel(name).style.translate).toBe('');
    expect(panel(name).hasAttribute('data-leaving')).toBe(false);
  }
});

test('what is below the panels makes way', async () => {
  const { items, root } = await group();
  const after = root.querySelector('#after')!;
  const top = () => after.getBoundingClientRect().top;
  const before = top();
  items[2]!.click();
  await settled(root);
  const path = film(top, [0, 60, 120]).map((y) => y - before);
  expect(path[0]).toBeCloseTo(0, 0);
  expect(path[1]).toBeGreaterThan(5);
  expect(path[2]).toBeGreaterThan(path[1]!);
  await still();
  expect(top() - before).toBeCloseTo(100, 0);
});

test('a finger pulls the content, and the indicator with it', async () => {
  const { tabs, items, panel, panels, indicator } = await group({ swipe: true });
  const home = left(panels);
  const start = middle(indicator);
  touch(panel('one'), 'pointerdown', 350);
  touch(window, 'pointermove', 340);
  touch(window, 'pointermove', 250);
  await settled();
  expect(left(panel('one')) - home).toBeCloseTo(-100, 0);
  expect(left(panel('two')) - home).toBeCloseTo(300, 0);
  expect(middle(indicator)).toBeGreaterThan(start + 5);
  expect(middle(indicator)).toBeLessThan(middle(items[1]!));
  expect(tabs.value).toBe('one');
  // Back again, and past the start: nothing is there, so it resists.
  touch(window, 'pointermove', 390);
  await settled();
  expect(left(panel('one')) - home).toBeCloseTo(10, 0);
  await wait(100);
  touch(window, 'pointerup', 390);
  await still();
  expect(tabs.value).toBe('one');
  expect(left(panel('one'))).toBe(home);
  expect(middle(indicator)).toBeCloseTo(start, 0);
  expect(visible(panels)).toEqual(['panel-one']);
});

test('a swipe goes on when it was far or fast enough', async () => {
  const { tabs, panels, panel } = await group({ swipe: true });
  let changes = 0;
  tabs.addEventListener('change', () => changes++);
  // Short, and at rest before the finger leaves.
  await drag(panel('one'), 300, 200, 4, 150);
  await still();
  expect(tabs.value).toBe('one');
  await drag(panel('one'), 390, 90, 6, 150);
  await still();
  expect(tabs.value).toBe('two');
  // Fast.
  await drag(panel('two'), 100, 200, 2);
  await still();
  expect(tabs.value).toBe('one');
  expect(changes).toBe(2);
  expect(visible(panels)).toEqual(['panel-one']);
  // A mouse selects text, and does not swipe.
  touch(panel('one'), 'pointerdown', 350, 100, 'mouse');
  touch(window, 'pointermove', 100, 100, 'mouse');
  expect(left(panel('one'))).toBe(left(panels));
  touch(window, 'pointerup', 100, 100, 'mouse');
});

test('a swipe that the page refuses goes back', async () => {
  const { tabs, panels, panel } = await group({ swipe: true });
  tabs.addEventListener('change', (event) => event.preventDefault());
  await drag(panel('one'), 390, 90);
  await still();
  expect(tabs.value).toBe('one');
  expect(visible(panels)).toEqual(['panel-one']);
  expect(left(panel('one'))).toBe(left(panels));
});

test('content that moves sideways keeps its gestures', async () => {
  const { panels, panel } = await group({ swipe: true });
  panel('one').innerHTML =
    '<div id="strip" style="overflow-x:auto;width:200px"><div style="width:900px">Wide</div></div>';
  touch(panel('one').querySelector('#strip')!, 'pointerdown', 150);
  touch(window, 'pointermove', 50);
  expect(left(panel('one'))).toBe(left(panels));
  touch(window, 'pointerup', 50);
});

test('a scrollable row brings the active tab to the middle', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const tabs = await fixture<M3eTabs>(html`
      <m3e-tabs scrollable dir=${dir} style="width: 300px">
        ${Array.from({ length: 12 }, (_, i) => html`<m3e-tab>Number ${i}</m3e-tab>`)}
      </m3e-tabs>
    `);
    await frame();
    const items = [...tabs.querySelectorAll('m3e-tab')];
    const box = tabs.getBoundingClientRect();
    const first = items[0]!.getBoundingClientRect();
    const inset = dir === 'rtl' ? box.right - first.right : first.left - box.left;
    expect(Math.abs(inset - 52)).toBeLessThanOrEqual(1);
    expect(first.width).toBeGreaterThanOrEqual(90);
    items[2]!.click();
    items[6]!.click();
    await settled(tabs.parentElement!);
    await wait(1200);
    expect(Math.abs(middle(items[6]!) - middle(tabs))).toBeLessThan(2);
    const indicator = tabs.shadowRoot!.querySelector('.indicator')!;
    expect(Math.abs(middle(indicator) - middle(tabs))).toBeLessThan(2);
  }
});

test('the row starts with the active tab in view', async () => {
  const tabs = await fixture<M3eTabs>(html`
    <m3e-tabs scrollable value="9" style="width: 300px">
      ${Array.from({ length: 12 }, (_, i) => html`<m3e-tab>Number ${i}</m3e-tab>`)}
    </m3e-tabs>
  `);
  await frame();
  expect(Math.abs(middle(tabs.children[9]!) - middle(tabs))).toBeLessThan(2);
});

test('the active tab stays in view, unless the user has scrolled away', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const root = await fixture(html`
      <div dir=${dir} style="width: 400px; display: none">
        <m3e-tabs scrollable value="t6" aria-label="Numbers">
          ${Array.from({ length: 12 }, (_, i) => html`<m3e-tab value="t${i}">Number ${i}</m3e-tab>`)}
        </m3e-tabs>
      </div>
    `);
    const tabs = root.querySelector('m3e-tabs')!;
    const items = [...tabs.querySelectorAll('m3e-tab')];
    const scroller = tabs.shadowRoot!.querySelector('.scroller')!;
    const indicator = tabs.shadowRoot!.querySelector('.indicator')!;
    const off = () => Math.abs(middle(items[6]!) - middle(tabs));
    const inPlace = async () => {
      await eventually(off).toBeLessThan(2);
      await eventually(() => Math.abs(middle(indicator) - middle(items[6]!))).toBeLessThan(1);
    };
    // Shown later.
    root.style.display = 'block';
    await inPlace();
    // Another width.
    root.style.width = '250px';
    await inPlace();
    root.style.width = '500px';
    await inPlace();
    // Other tabs come and go.
    items[0]!.remove();
    items[1]!.remove();
    await inPlace();
    for (let i = 0; i < 5; i++) {
      const tab = document.createElement('m3e-tab');
      tab.textContent = `New one ${i}`;
      tabs.prepend(tab);
    }
    await inPlace();
    // Labels have another size, such as when the font arrives.
    for (const tab of tabs.querySelectorAll('m3e-tab')) tab.append(' longer');
    await inPlace();

    scroller.scrollTo({ left: 0, behavior: 'instant' });
    items[8]!.append(' and longer');
    await still();
    expect(scroller.scrollLeft).toBe(0);
    root.remove();
  }
});

test('when the active tab goes away the next one takes over', async () => {
  const { tabs, items, root, panels, panel } = await group({ value: 'two' });
  let events = 0;
  tabs.addEventListener('change', () => events++);
  items[1]!.remove();
  await settled(root);
  expect(tabs.value).toBe('three');
  expect(items[2]!.selected).toBe(true);
  await still();
  expect(visible(panels)).toEqual(['panel-three']);
  // Tab and panel at once, and there is none after it.
  items[2]!.remove();
  panel('three').remove();
  await settled(root);
  expect(tabs.value).toBe('one');
  await still();
  expect(visible(panels)).toEqual(['panel-one']);
  expect(events).toBe(0);
});

test('a value without a tab shows no panel, until the tab is there', async () => {
  const { tabs, root, panels, indicator } = await group();
  tabs.value = 'four';
  await settled(root);
  expect(visible(panels)).toEqual([]);
  expect(getComputedStyle(indicator).display).toBe('none');
  const tab = document.createElement('m3e-tab');
  tab.value = 'four';
  tab.panel = 'panel-one';
  tab.textContent = 'four';
  tabs.append(tab);
  await eventually(() => tab.selected).toBe(true);
  await still();
  expect(middle(indicator)).toBeCloseTo(middle(tab), 0);
  expect(visible(panels)).toEqual(['panel-one']);
});

test('the indicator stays at its tab when the tab gets another place', async () => {
  const { tabs, items, root, indicator } = await group({ value: 'three' });
  const tab = document.createElement('m3e-tab');
  tab.textContent = 'new';
  tabs.prepend(tab);
  await settled(root);
  await wait(0);
  const off = film(() => middle(indicator) - middle(items[2]!), [0, 40, 80]);
  for (const x of off) expect(Math.abs(x)).toBeLessThan(3);
});

test('groups in a wide window', async () => {
  const root = await fixture(html`
    <div style="width: 800px">
      <m3e-tabs align="center"><m3e-tab>A</m3e-tab><m3e-tab>Longer label</m3e-tab></m3e-tabs>
      <m3e-tabs align="start"><m3e-tab>A</m3e-tab><m3e-tab>Longer label</m3e-tab></m3e-tabs>
    </div>
  `);
  const [center, start] = root.querySelectorAll('m3e-tabs');
  const [a, b] = center!.querySelectorAll('m3e-tab');
  expect(a!.offsetWidth).toBe(b!.offsetWidth);
  expect(a!.offsetWidth).toBeLessThan(200);
  expect((left(a!) + b!.getBoundingClientRect().right) / 2).toBeCloseTo(middle(center!), 0);
  expect(left(start!.children[0]!)).toBe(left(start!));
});

test('tabs that are links', async () => {
  const tabs = await fixture<M3eTabs>(html`
    <m3e-tabs value="#b" aria-label="Pages">
      <m3e-tab href="#a">A</m3e-tab>
      <m3e-tab href="#b">B</m3e-tab>
      <m3e-tab href="#c" target="_blank">C</m3e-tab>
    </m3e-tabs>
  `);
  const link = (i: number) => tabs.children[i]!.shadowRoot!.querySelector('a')!;
  expect((tabs.children[1] as M3eTab).selected).toBe(true);
  expect(link(1).role).toBe('tab');
  expect(link(1).ariaSelected).toBe('true');
  expect(link(1).tabIndex).toBe(0);
  expect(link(0).tabIndex).toBe(-1);
  link(1).focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect((tabs.children[0] as M3eTab).shadowRoot!.activeElement).toBe(link(0));
  const old = location.hash;
  await userEvent.keyboard(' ');
  expect(tabs.value).toBe('#a');
  expect(location.hash).toBe('#a');
  history.replaceState(null, '', old || location.pathname + location.search);
  // Refused by the page.
  tabs.addEventListener('change', (event) => event.preventDefault(), { once: true });
  const { hash } = location;
  link(1).click();
  expect(tabs.value).toBe('#a');
  expect(location.hash).toBe(hash);
  // It opens somewhere else, and this page stays.
  link(2).addEventListener('click', (event) => event.preventDefault());
  tabs.children[2]!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  expect(tabs.value).toBe('#a');
  await expectAccessible(tabs);
});

test('tabs and panels can come and go', async () => {
  const { tabs, items, panels, root } = await group();
  const tab = document.createElement('m3e-tab');
  tab.value = 'four';
  tab.panel = 'panel-four';
  tab.textContent = 'four';
  tabs.append(tab);
  await settled(root);
  tab.click();
  await settled(root);
  const late = document.createElement('div');
  late.id = 'panel-four';
  panels.append(late);
  await wait(50);
  expect(tab.getAttribute('aria-controls')).toBe('panel-four');
  expect(late.role).toBe('tabpanel');
  expect(visible(panels)).toEqual(['panel-four']);
  items[0]!.click();
  await still();
  expect(visible(panels)).toEqual(['panel-one']);
});

test('panels anywhere on the page', async () => {
  const root = await fixture(html`
    <div>
      <m3e-tabs aria-label="Free">
        <m3e-tab panel="free-a">A</m3e-tab><m3e-tab panel="free-b">B</m3e-tab>
      </m3e-tabs>
      <main><div id="free-a">A</div></main>
      <aside><div id="free-b" aria-labelledby="free-name">B</div></aside>
      <p id="free-name">Own name</p>
    </div>
  `);
  const [a, b] = [
    root.querySelector<HTMLElement>('#free-a')!,
    root.querySelector<HTMLElement>('#free-b')!,
  ];
  expect([a.hidden, b.hidden]).toEqual([false, true]);
  const [first, second] = root.querySelectorAll('m3e-tab');
  second!.click();
  await settled(root);
  expect([a.hidden, b.hidden]).toEqual([true, false]);
  expect(a.getAttribute('aria-labelledby')).toBe(first!.id);
  expect(b.getAttribute('aria-labelledby')).toBe('free-name');
  // The panel of a tab that is gone goes too.
  second!.remove();
  await settled(root);
  await wait(0);
  expect([a.hidden, b.hidden]).toEqual([false, true]);
});

test('leaving the page in the middle of a motion', async () => {
  const { tabs, items, panels, panel, root, indicator } = await group();
  const parent = root.parentElement!;
  items[2]!.click();
  await settled(root);
  await wait(60);
  root.remove();
  await wait(50);
  expect(panel('one').style.translate).toBe('');
  parent.append(root);
  await settled(root);
  await frame();
  expect(visible(panels)).toEqual(['panel-three']);
  expect(left(panel('three'))).toBe(left(panels));
  expect(middle(indicator)).toBeCloseTo(middle(items[2]!), 0);
  expect(tabs.value).toBe('three');
});
