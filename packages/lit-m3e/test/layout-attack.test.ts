/** Layout motion on pages that do not make it easy: nothing may jump at its start or at its end. */
import { html } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import '../src/card/card.js';
import { animateLayout, autoLayout, collapseInto, expandFrom } from '../src/core/layout.js';
import { isMoving } from '../src/core/motion.js';
import { hold, painted, release, rest } from './frames.js';
import { fixture, wait } from './helpers.js';

const problems: string[] = [];
addEventListener('error', ({ message }) => problems.push(message));
afterEach(() => {
  vi.restoreAllMocks();
  expect(problems.splice(0)).toEqual([]);
});

const box = (style = '') => {
  const el = document.createElement('div');
  el.style.cssText = `height:40px;${style}`;
  return el;
};

/** A container with boxes in it, after its first paint. */
async function stack(style = '', children: Element[] = [box(), box(), box()]) {
  const outer = await fixture(html`<div><div></div></div>`);
  const el = outer.firstElementChild as HTMLElement;
  el.style.cssText = `display:grid;gap:8px;width:300px;${style}`;
  el.append(...children);
  const stop = autoLayout(el);
  await painted();
  await painted();
  return { outer, el, stop, items: children as HTMLElement[] };
}

const rects = (items: Element[]) =>
  items.map((item) => {
    const { left, top, width, height } = item.getBoundingClientRect();
    return [left, top, width, height];
  });

function same(now: number[][], before: number[][], text: string) {
  now.forEach((rect, i) =>
    rect.forEach((n, k) =>
      expect(Math.abs(n - before[i]![k]!), `${text}: ${i}, ${rect} for ${before[i]}`).toBeLessThan(
        1,
      ),
    ),
  );
}

/** Make a change. Everything is where it was when it starts, and moves to its place without a jump. */
async function glides(root: Element, items: () => Element[], change: () => unknown) {
  const before = rects(items());
  await change();
  await Promise.resolve();
  hold(root, 0);
  same(rects(items()), before, 'start');
  const motions = root.getAnimations({ subtree: true });
  expect(motions.length).toBeGreaterThan(0);
  for (const motion of motions)
    motion.currentTime = Math.max(0, Number(motion.effect!.getComputedTiming().endTime) - 0.05);
  const end = rects(items());
  for (const motion of motions) motion.finish();
  await rest(root);
  same(rects(items()), end, 'end');
}

for (const property of ['translate:-50% -50%', 'transform:translate(-50%,-50%)']) {
  test(`shared elements that are centred with ${property}`, async () => {
    const el = await fixture(html`
      <div style="position:relative;width:400px;height:300px">
        <div data-layout-id="a" style="width:40px;height:40px"></div>
      </div>
    `);
    const [small] = [...el.children];
    const large = box(`position:absolute;left:50%;top:50%;width:200px;height:120px;${property}`);
    large.dataset.layoutId = 'a';
    const items = () => [el.firstElementChild!];
    const to = (next: Element) => () =>
      animateLayout(el, () => el.replaceChildren(next), { items: '[data-layout-id]' });
    await glides(el, items, to(large));
    await glides(el, items, to(small!));
  });
}

test('items that are scaled or turned', async () => {
  const { el, items } = await stack();
  items[1]!.style.transform = 'scale(1.1)';
  items[2]!.style.cssText += 'rotate:10deg;width:200px';
  await rest(el);
  await glides(
    el,
    () => items,
    () => el.prepend(box()),
  );
  expect(items[1]!.offsetWidth).toBe(300);
  await glides(
    el,
    () => items,
    () => animateLayout(el, () => (items[2]!.style.width = '100px')),
  );
});

test('what leaves stays where it is, whatever the page does with styles', async () => {
  const { el, items } = await stack('padding:20px');
  for (const item of items) item.style.cssText += 'margin:8px;transition:all .5s';
  await rest(el);
  // A framework writes the whole attribute.
  el.setAttribute('style', 'display:grid;gap:8px;width:300px;padding:20px;color:red');
  await painted();
  const [, second] = items as [HTMLElement, HTMLElement];
  const style = second.getAttribute('style');
  const before = rects([second]);
  second.remove();
  await Promise.resolve();
  same(rects([second]), before, 'start');
  await painted();
  await painted();
  if (second.isConnected) same(rects([second]), before, 'later');
  await rest(el);
  expect(second.isConnected).toBe(false);
  expect(second.getAttribute('style')).toBe(style);
});

test('changes of order, of the layout in a style, and of a class further out', async () => {
  const { outer, el, items } = await stack('', [box('width:60px'), box('width:60px')]);
  const sheet = document.createElement('style');
  sheet.textContent = '.wide > div { justify-items: end }';
  outer.append(sheet);
  await painted();
  await glides(
    el,
    () => items,
    () => (items[0]!.style.order = '2'),
  );
  await glides(
    el,
    () => items,
    () => (el.style.gridTemplateColumns = '1fr 1fr'),
  );
  await glides(
    el,
    () => items,
    () => (outer.className = 'wide'),
  );
  // It knows where they are now.
  await glides(
    el,
    () => items,
    () => el.prepend(box('width:60px')),
  );
});

test('an item that people drag by its style is left alone', async () => {
  const { el, items } = await stack();
  for (let i = 1; i < 6; i++) {
    items[1]!.style.translate = `0px ${i * 5}px`;
    await painted();
    expect(el.getAnimations({ subtree: true })).toHaveLength(0);
  }
});

test('children in an element without a box', async () => {
  const wrapper = document.createElement('div');
  wrapper.style.display = 'contents';
  const [a, b, c] = [box(), box(), box()];
  wrapper.append(a, b);
  const { el } = await stack('', [wrapper, c]);
  await glides(
    el,
    () => [a, b, c],
    () => wrapper.prepend(box()),
  );
  await glides(
    el,
    () => [b, c],
    () => a.remove(),
  );
  expect(a.isConnected).toBe(false);
  await glides(
    el,
    () => [c],
    () => wrapper.remove(),
  );
  expect(b.isConnected).toBe(false);
  expect(el.children).toHaveLength(1);
});

test('a header that could stick, but does not', async () => {
  const header = () => box('position:sticky;top:0;flex:none');
  const items = [header(), box(), box(), header(), box(), box()];
  const { el } = await stack(
    'display:flex;flex-direction:column;height:200px;overflow:auto',
    items.map((item) => ((item.style.flex = 'none'), item)),
  );
  await glides(
    el,
    () => items.slice(2, 5),
    () => items[1]!.remove(),
  );
});

test('an element that was leaving is put elsewhere', async () => {
  const { outer, el, items } = await stack();
  const [item] = items as [HTMLElement];
  const style = item.getAttribute('style');
  item.remove();
  await painted();
  outer.append(item);
  await Promise.resolve();
  expect(item.inert).toBe(false);
  expect(item.getAttribute('style')).toBe(style);
  await rest(el);
  await wait(100);
  expect(item.parentElement).toBe(outer);
});

test('people scroll while a change is under way', async () => {
  const outer = await fixture(html`
    <div style="height:300px;width:300px;overflow:auto">
      <div style="display:grid;gap:8px">${Array.from({ length: 30 }, () => box())}</div>
    </div>
  `);
  const el = outer.firstElementChild as HTMLElement;
  const items = [...el.children] as HTMLElement[];
  const seen = items.slice(6, 9);
  let finish = () => {};
  const change = animateLayout(el, async () => {
    await new Promise<void>((resolve) => (finish = resolve));
    items[1]!.style.height = '41px';
  });
  await painted();
  outer.scrollTop = 200;
  await painted();
  await painted();
  const before = rects(seen);
  finish();
  await change;
  hold(outer, 0);
  same(rects(seen), before, 'start');
});

test('two changes that overlap', async () => {
  const el = await fixture(html`<div style="display:grid;gap:8px;width:300px"></div>`);
  const items = [box(), box(), box(), box()];
  el.append(...items);
  await painted();
  const finish: (() => void)[] = [];
  const move = (item: Element) =>
    animateLayout(el, async () => {
      await new Promise<void>((resolve) => finish.push(resolve));
      el.append(item);
    });
  const [first, second] = [move(items[0]!), move(items[1]!)];
  let before = rects(items);
  finish[0]!();
  await first;
  hold(el, 0);
  same(rects(items), before, 'first');
  hold(el, 60);
  before = rects(items);
  finish[1]!();
  await second;
  hold(el, 0);
  same(rects(items), before, 'second');
});

test('a framework that stops and starts it with every render', async () => {
  const { el, items, stop } = await stack();
  let end = stop;
  const render = (change: () => void) => () => {
    change();
    // What React does with `ref={(el) => autoLayout(el, options)}`.
    end();
    end = autoLayout(el, { enter: 'scale' });
  };
  const added = box();
  await glides(
    el,
    () => items,
    render(() => el.prepend(added)),
  );
  await glides(
    el,
    () => items,
    render(() => items[0]!.before(items[2]!)),
  );
  const place = rects([added]);
  render(() => added.remove())();
  await Promise.resolve();
  render(() => {})();
  await painted();
  expect(added.isConnected).toBe(true);
  same(rects([added]), place, 'leaving');
  await rest(el);
  expect(added.isConnected).toBe(false);
  end();
  await Promise.resolve();
  expect(el.style.position).toBe('');
});

test('elements that render or are defined after the start do not move', async () => {
  const outer = await fixture(html`<div style="display:grid;gap:8px;width:300px"></div>`);
  outer.innerHTML = `
    <m3e-card><p>One</p></m3e-card>
    <x-late></x-late>
    <p>Two</p>
  `;
  autoLayout(outer);
  const still = async () => {
    for (let i = 0; i < 4; i++) {
      await painted();
      expect(outer.getAnimations({ subtree: true })).toHaveLength(0);
    }
  };
  await still();
  const late = outer.children[1]!;
  customElements.define(
    'x-late',
    class extends HTMLElement {
      connectedCallback() {
        this.attachShadow({ mode: 'open' }).innerHTML = '<div style="height:60px"></div>';
      }
    },
  );
  await still();
  expect(late.getBoundingClientRect().height).toBeCloseTo(60, 1);
});

test('a card that renders after it was added grows with its gap', async () => {
  const { el, items } = await stack();
  const card = document.createElement('m3e-card');
  card.innerHTML = '<div style="height:90px"></div>';
  const before = rects(items);
  el.prepend(card);
  await painted();
  hold(el, 0);
  // The others have not been pushed away by it yet, and it is not there either.
  expect(Math.abs(rects(items)[0]![1]! - before[0]![1]!)).toBeLessThan(1);
  expect(card.offsetHeight).toBe(0);
  hold(el, 90);
  const bottom = card.getBoundingClientRect().bottom;
  expect(card.offsetHeight).toBeGreaterThan(20);
  expect(bottom).toBeLessThanOrEqual(rects(items)[0]![1]! + 1);
  expect(Number(getComputedStyle(card).opacity)).toBeGreaterThan(0.2);
  // Its shadow is not cut off, in any browser.
  expect(getComputedStyle(card).clipPath).toBe('none');
  release(el);
  await rest(el);
  expect(card.offsetHeight).toBe(90);
});

test('with reduced motion only fades remain', async () => {
  vi.spyOn(MediaQueryList.prototype, 'matches', 'get').mockReturnValue(true);
  const { el, items } = await stack();
  autoLayout(el, { enter: 'expand', exit: 'expand', spring: { damping: 1, stiffness: 300 } });
  const allowed = ['opacity', 'backgroundColor', 'boxShadow', 'color'];
  const others = (root: Element) =>
    root
      .getAnimations({ subtree: true })
      .flatMap((motion) => Object.keys((motion.effect as KeyframeEffect).getKeyframes()[0]!))
      .filter(
        (name) => !['offset', 'easing', 'composite', 'computedOffset', ...allowed].includes(name),
      );
  const fades = async (change: () => unknown) => {
    await change();
    await Promise.resolve();
    expect(others(el)).toEqual([]);
    await rest(el);
  };
  await fades(() => el.prepend(box()));
  await fades(() => items[0]!.remove());
  await fades(() => animateLayout(el, () => (items[1]!.style.cssText = 'height:20px;width:90px')));
  await fades(() => animateLayout(el, () => (items[1]!.style.cssText = 'height:90px')));
  const origin = box('position:fixed;left:0;top:0;width:40px');
  const panel = box('position:fixed;left:100px;top:100px;width:200px');
  el.append(origin, panel);
  await rest(el);
  await fades(() => void expandFrom(panel, origin, { spring: { damping: 1, stiffness: 300 } }));
  await fades(() => void collapseInto(panel, origin));
});

test('a shared element takes over all of the look', async () => {
  const el = await fixture(html`<div style="width:360px;height:300px"></div>`);
  const make = (style: string) => {
    const text = document.createElement('div');
    text.dataset.layoutId = 'x';
    text.textContent = 'Copper evening';
    text.style.cssText = `width:max-content;box-sizing:content-box;${style}`;
    return text;
  };
  const small = make('font:16px/24px serif;padding:4px;border-radius:12px;color:rgb(255,0,0)');
  const large = make(
    'font:32px/40px serif;padding:24px;border-radius:28px 28px 0 0;color:rgb(0,0,255);background:rgb(0,128,0)',
  );
  el.append(small);
  const look = (of: Element) => {
    const style = getComputedStyle(of);
    const numbers = [style.fontSize, style.lineHeight, style.paddingLeft, style.borderRadius];
    return numbers.map((value) => value.split(' ').map((n) => Math.round(parseFloat(n))));
  };
  const height = small.offsetHeight;
  await animateLayout(el, () => el.replaceChildren(large), { items: 'div' });
  hold(el, 0);
  expect(look(large)).toEqual([[16], [24], [4], [12]]);
  expect(large.offsetHeight).toBe(height);
  // Something without a colour gets one, and does not have it at once.
  expect(getComputedStyle(large).backgroundColor).toMatch(/0\)$/);
  for (const ms of [40, 80, 120]) {
    hold(el, ms);
    // One line, as wide as its box.
    const range = document.createRange();
    range.selectNodeContents(large);
    expect(range.getClientRects()).toHaveLength(1);
    const text = range.getBoundingClientRect();
    expect(Math.abs(text.right - large.getBoundingClientRect().right)).toBeLessThan(40);
  }
  const [, , bottom] = look(large)[3]!;
  expect(bottom).toBeLessThan(12);
  release(el);
  await rest(el);
  expect(look(large)).toEqual([[32], [40], [24], [28, 28, 0, 0]]);
  expect(getComputedStyle(large).whiteSpace).toBe('normal');
});

test('an element stays there while another with the same id opens above it', async () => {
  const el = await fixture(html`
    <div style="position:relative;width:400px;height:300px">
      <div data-layout-id="a" style="width:100px;height:60px"></div>
    </div>
  `);
  const [card] = [...el.children] as [HTMLElement];
  const detail = box('position:absolute;inset:20px;height:auto');
  detail.dataset.layoutId = 'a';
  const options = { items: '[data-layout-id]' };
  const before = rects([card]);
  await animateLayout(el, () => el.append(detail), options);
  hold(el, 0);
  same(rects([detail, card]), [...before, ...before], 'open');
  expect(card.getAnimations()).toHaveLength(0);
  release(el);
  await rest(el);
  const open = rects([detail]);
  await animateLayout(el, () => detail.remove(), options);
  hold(el, 0);
  same(rects([card]), open, 'close');
  release(el);
  await rest(el);
  same(rects([card]), before, 'end');
});

test('a change that fails half way still lets the rest glide', async () => {
  const { el, items } = await stack();
  const change = () => {
    el.prepend(box());
    throw new Error('no');
  };
  await glides(
    el,
    () => items,
    () => expect(animateLayout(el, change)).rejects.toThrow('no'),
  );
});

test('a single change has a spring of its own, also in a tracked container', async () => {
  const { el, items } = await stack();
  const time = async (options?: Parameters<typeof animateLayout>[2]) => {
    await animateLayout(el, () => el.append(el.firstElementChild!), options);
    const [motion] = items[0]!.getAnimations();
    const { duration } = motion!.effect!.getComputedTiming();
    await rest(el);
    return Number(duration);
  };
  const slow = await time({ spring: { damping: 1, stiffness: 50 } });
  expect(slow).toBeGreaterThan(2 * (await time()));
});

test('a container transform to a centred element with a shadow', async () => {
  const el = await fixture(html`
    <div>
      <button style="position:fixed;left:20px;top:300px;width:56px;height:56px"></button>
      <div
        style="position:fixed;left:50%;top:200px;translate:-50% -50%;width:240px;height:180px;border-radius:28px 28px 0 0;box-shadow:0 4px 8px 3px #0003"
      ></div>
    </div>
  `);
  const [origin, panel] = [...el.children] as [HTMLElement, HTMLElement];
  const place = rects([panel]);
  const motion = expandFrom(panel, origin);
  hold(el, 0);
  const style = getComputedStyle(panel);
  const [top, right, bottom, left] = style.clipPath
    .slice(6)
    .split(' round')[0]!
    .split(' ')
    .map(parseFloat);
  const b = bottom ?? top!;
  const l = left ?? right!;
  const [now] = rects([panel]) as [number[]];
  const seen = [now[0]! + l, now[1]! + top!, now[2]! - l - right!, now[3]! - top! - b];
  same([seen], rects([origin]), 'window');
  release(el);
  // The window goes as soon as it is open, before everything has come to rest.
  await expect.poll(() => isMoving(panel, 'clip-path')).toBe(false);
  expect(style.clipPath).toBe('none');
  expect(await motion.finished).toBe(true);
  same(rects([panel]), place, 'end');
  await rest(el);
  expect(panel.getAnimations()).toHaveLength(0);

  // It is taken over on its way.
  const again = expandFrom(panel, origin);
  hold(el, 60);
  const before = rects([panel]);
  const back = collapseInto(panel, origin);
  hold(el, 0);
  same(rects([panel]), before, 'back');
  release(el);
  expect(await again.finished).toBe(false);
  expect(await back.finished).toBe(true);
});

test('in a hidden tab changes show at once, and nobody sees them again later', async () => {
  const { el, stop, items } = await stack();
  const state = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  items[0]!.remove();
  el.prepend(items[2]!, box());
  await wait(0);
  const big = box('height:80px');
  await animateLayout(el, () => el.append(big));
  expect(el.children).toHaveLength(4);
  expect(el.getAnimations({ subtree: true })).toHaveLength(0);
  expect(el.querySelector('[data-leaving]')).toBeNull();

  state.mockReturnValue('visible');
  const all = [...el.children];
  await glides(
    el,
    () => all,
    () => el.prepend(big),
  );
  stop();
});

test('a container that was off the page follows what is around it in its other place', async () => {
  const { outer, el, stop, items } = await stack('width:auto');
  el.remove();
  await painted();
  await painted();
  expect(el.style.position).toBe('');
  const style = document.createElement('style');
  style.textContent = '.far.wide > div { grid-template-columns: 1fr 1fr }';
  const far = document.createElement('div');
  far.className = 'far';
  far.append(el);
  outer.append(style, far);
  await painted();
  await painted();
  expect(el.getAnimations({ subtree: true })).toHaveLength(0);
  await glides(
    el,
    () => items,
    () => far.classList.add('wide'),
  );
  stop();
  await wait(0);
  expect(el.style.position).toBe('');
});

for (const align of ['start', 'center']) {
  test(`a child goes to another group in the group, with content at the ${align}`, async () => {
    const group = () => {
      const section = box(`height:auto;display:grid;gap:4px;padding:8px;align-content:${align}`);
      section.append(box(), box());
      return section;
    };
    const { el, items } = await stack('', [group(), group(), group()]);
    const [a, b, c] = items as [HTMLElement, HTMLElement, HTMLElement];
    for (const item of items) autoLayout(item);
    await painted();
    await painted();
    const all = [a, b, c, ...el.querySelectorAll('section > *, div > div > div')];
    const [first] = a.children;
    await glides(
      el,
      () => all,
      () => b.prepend(first!),
    );
    await glides(
      el,
      () => all,
      () => a.append(first!),
    );
    // One goes, and another changes at the same time.
    const others = all.filter((item) => !c.contains(item));
    await glides(
      el,
      () => others,
      async () => {
        c.remove();
        b.append(first!);
        await Promise.resolve();
        expect(c.dataset.leaving).toBe('');
      },
    );
  });
}

test('a size that changes again on its way counts padding and border', async () => {
  const item = box('padding:10px 14px;border:3px solid');
  const { el } = await stack('justify-items:start', [item, box()]);
  item.style.width = '80px';
  await wait(0);
  await rest(el);
  item.style.height = '120px';
  item.style.width = '160px';
  await wait(0);
  hold(el, 60);
  const [before] = rects([item]);
  item.style.height = '60px';
  item.style.width = '120px';
  await wait(0);
  hold(el, 0);
  same(rects([item]), [before!], 'interrupted');
  release(el);
  await rest(el);
  expect(rects([item])[0]!.slice(2)).toEqual([154, 86]);
});

test('the content of what gets smaller stays where it is', async () => {
  for (const [layout, change] of [
    ['display:grid', (item: HTMLElement) => item.lastElementChild!.remove()],
    ['display:flex;flex-wrap:wrap', (item: HTMLElement) => item.lastElementChild!.remove()],
    ['display:grid;height:160px', (item: HTMLElement) => (item.style.height = '90px')],
    [
      'display:grid;grid-template-rows:auto 1fr auto;height:160px',
      (item: HTMLElement) => (item.style.height = '120px'),
    ],
  ] as const) {
    const item = box(`height:auto;gap:4px;align-items:center;${layout}`);
    const parts = [1, 2, 3].map(() => box('height:auto;min-height:20px;width:100%'));
    item.append(...parts, box('width:100%'));
    const { el, stop } = await stack('', [item, box()]);
    const seen = parts.filter((_, i) => i !== 1);
    await glides(
      el,
      () => [item, ...seen],
      async () => {
        change(item);
        await painted(); // It sees changes in its children once they have another size.
      },
    );
    expect(getComputedStyle(item).alignContent).toBe('normal');
    stop();
  }
});
