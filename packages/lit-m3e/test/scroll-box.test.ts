import { html, type TemplateResult } from 'lit';
import { expect, test } from 'vitest';
import '../src/button/button.js';
import '../src/button-group/button-group.js';
import '../src/checkbox/checkbox.js';
import '../src/chip/chip.js';
import '../src/chip/chip-set.js';
import '../src/date-picker/date-picker.js';
import '../src/icon-button/icon-button.js';
import '../src/list/list.js';
import '../src/list/list-item.js';
import '../src/radio/radio.js';
import '../src/segmented-button/segmented-button.js';
import '../src/segmented-button/segment.js';
import '../src/slider/slider.js';
import '../src/split-button/split-button.js';
import '../src/switch/switch.js';
import '../src/time-picker/time-picker.js';
import { fixture, frame } from './helpers.js';

/*
 * What sticks out of an element without being seen, such as a touch target or a state layer, must
 * not give a scroll bar to a box that the element fills.
 */

const icon = html`<svg viewBox="0 0 24 24"></svg>`;
const segments = ['Day', 'Week'].map(
  (name) => html`<m3e-segment value=${name}>${name}</m3e-segment>`,
);

const flush: Record<string, TemplateResult> = {
  'a button': html`<m3e-button size="xs">Send</m3e-button>`,
  'a link': html`<m3e-button size="xs" href="#there">Send</m3e-button>`,
  'an icon button': html`<m3e-icon-button size="xs" aria-label="Add">${icon}</m3e-icon-button>`,
  'a button group': html`<m3e-button-group size="xs"
    ><m3e-button>One</m3e-button><m3e-button>Two</m3e-button></m3e-button-group
  >`,
  'a split button': html`<m3e-split-button size="xs">Send</m3e-split-button>`,
  'a segmented button': html`<m3e-segmented-button aria-label="Range"
    >${segments}</m3e-segmented-button
  >`,
  'a chip': html`<m3e-chip>Music</m3e-chip>`,
  'a chip with a remove button': html`<m3e-chip removable>Music</m3e-chip>`,
  'a chip set': html`<m3e-chip-set aria-label="Tags"
    ><m3e-chip removable>Music</m3e-chip><m3e-chip>Art</m3e-chip></m3e-chip-set
  >`,
  'a checkbox': html`<m3e-checkbox aria-label="Agree"></m3e-checkbox>`,
  'a radio button': html`<m3e-radio aria-label="Agree"></m3e-radio>`,
  'a switch': html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`,
  'a switch that is on': html`<m3e-switch aria-label="Wi-Fi" checked></m3e-switch>`,
  'a slider': html`<m3e-slider aria-label="Volume" style="inline-size:200px"></m3e-slider>`,
  'a list': html`<m3e-list aria-label="Files" style="inline-size:200px"
    ><m3e-list-item interactive>One</m3e-list-item
    ><m3e-list-item interactive>Two</m3e-list-item></m3e-list
  >`,
  'a date picker': html`<m3e-date-picker aria-label="Day"></m3e-date-picker>`,
  'a time picker': html`<m3e-time-picker aria-label="Start"></m3e-time-picker>`,
};

for (const dir of ['ltr', 'rtl']) {
  for (const [name, content] of Object.entries(flush)) {
    test(`${name} fits in a box of its size, ${dir}`, async () => {
      const box = await fixture(
        html`<div dir=${dir} style="display:grid;overflow:auto;inline-size:max-content">
          ${content}
        </div>`,
      );
      await frame();
      await frame();
      expect(box.firstElementChild!.getBoundingClientRect().height).toBeGreaterThan(20);
      expect([box.scrollWidth, box.scrollHeight]).toEqual([box.clientWidth, box.clientHeight]);
    });
  }
}

for (const [name, content] of Object.entries({
  'a button': html`<m3e-button size="xs">Send</m3e-button>`,
  'a chip': html`<m3e-chip>Music</m3e-chip>`,
  'a chip with a remove button': html`<m3e-chip removable>Music</m3e-chip>`,
  'an icon button': html`<m3e-icon-button size="xs" aria-label="Add">${icon}</m3e-icon-button>`,
  'a switch': html`<m3e-switch aria-label="Wi-Fi"></m3e-switch>`,
})) {
  test(`${name} still has its target of 48px around it`, async () => {
    const root = await fixture(html`<div style="padding:40px">${content}</div>`);
    const el = root.firstElementChild!;
    const { left, width, top, height } = el.getBoundingClientRect();
    const x = left + width / 3;
    const middle = top + height / 2;
    expect(height).toBeLessThan(48);
    expect(document.elementFromPoint(x, middle - 23.5)).toBe(el);
    expect(document.elementFromPoint(x, middle + 23.5)).toBe(el);
    expect(document.elementFromPoint(x, middle - 25)).not.toBe(el);
    expect(document.elementFromPoint(x, middle + 25)).not.toBe(el);
  });
}
