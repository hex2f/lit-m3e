#!/usr/bin/env node
// Look at a component. Starts the docs on its own, no server needed.
//
//   node apps/docs/scripts/shot.mjs button                          all demos of the page
//   node apps/docs/scripts/shot.mjs button --demo 3 --theme dark    one demo
//   node apps/docs/scripts/shot.mjs /components/button               the page of the docs around them
//
// Filmstrip of a motion, 10× slowed down so that each frame is exact (Chromium only):
//
//   node apps/docs/scripts/shot.mjs button --demo 4 --film "click m3e-button" --ms 500 --frames 10
//
// Actions, joined with `;`: click <selector>, hover <selector>, down <selector>, up, focus
// <selector>, press <key>, move <x> <y>, wait <ms>, drag <selector> <dx> <dy>, eval <js>.
// `--do` runs actions before the picture, `--film` runs them while filming.
//
// More options: --out name (in .context/), --width 1000, --height 800, --scale 2, --dir rtl,
// --palette green, --contrast high, --motion standard, --reduced, --browser firefox|webkit,
// --forced (forced colours), --clip <selector>, --touch, --full (whole page height)
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';
import { createServer } from 'vite';

const docs = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [name, ...rest] = process.argv.slice(2);
const options = {};
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith('--')) throw new Error(`Unexpected ${rest[i]}`);
  const key = rest[i].slice(2);
  options[key] = rest[i + 1] === undefined || rest[i + 1].startsWith('--') ? true : rest[++i];
}
if (!name) throw new Error('Which page? For example: shot.mjs button');

const server = await createServer({
  root: docs,
  configFile: resolve(docs, 'vite.config.ts'),
  // An own cache for each run, so that several can run at the same time.
  cacheDir: resolve(docs, `node_modules/.vite-shot-${process.pid}`),
  logLevel: 'error',
  server: { port: 0, watch: null },
});
await server.listen();
const { port } = server.httpServer.address();

// Git Bash turns a leading slash into a Windows path.
const query = new URLSearchParams({ bare: name });
for (const key of ['demo', 'theme', 'dir', 'palette', 'contrast', 'motion', 'lang']) {
  if (options[key]) query.set(key, options[key]);
}
const browser = await playwright[options.browser ?? 'chromium'].launch();
const page = await browser.newPage({
  viewport: { width: Number(options.width ?? 1000), height: Number(options.height ?? 800) },
  deviceScaleFactor: Number(options.scale ?? (options.film ? 1 : 1.5)),
  reducedMotion: options.reduced ? 'reduce' : 'no-preference',
  forcedColors: options.forced ? 'active' : 'none',
  hasTouch: Boolean(options.touch),
});
page.on(
  'console',
  (m) =>
    ['error', 'warning'].includes(m.type()) &&
    !m.text().includes('dev mode') &&
    console.log(`[${m.type()}]`, m.text()),
);
page.on('pageerror', (e) => console.log('[error]', e.stack ?? e.message));

const out = resolve(
  docs,
  '../../.context',
  `${options.out ?? `shot-${name.replaceAll('/', '-')}`}.png`,
);
mkdirSync(dirname(out), { recursive: true });

async function act(actions, slow = 1) {
  for (const action of actions
    .split(';')
    .map((a) => a.trim())
    .filter(Boolean)) {
    const [verb, ...args] = action.split(' ');
    const text = args.join(' ');
    const center = async (selector) => {
      const box = await page.locator(selector).first().boundingBox();
      if (!box) throw new Error(`Not visible: ${selector}`);
      return [box.x + box.width / 2, box.y + box.height / 2];
    };
    if (verb === 'click') await page.mouse.click(...(await center(text)));
    else if (verb === 'hover') await page.mouse.move(...(await center(text)));
    else if (verb === 'down') {
      await page.mouse.move(...(await center(text)));
      await page.mouse.down();
    } else if (verb === 'up') await page.mouse.up();
    else if (verb === 'move') await page.mouse.move(Number(args[0]), Number(args[1]));
    else if (verb === 'focus') {
      await page.keyboard.press('Shift');
      await page.locator(text).first().focus();
    } else if (verb === 'press') await page.keyboard.press(text);
    else if (verb === 'wait') await page.waitForTimeout(Number(text) * slow);
    else if (verb === 'drag') {
      const [dy, dx, ...selector] = args.toReversed();
      const [x, y] = await center(selector.toReversed().join(' '));
      await page.mouse.move(x, y);
      await page.mouse.down();
      for (let i = 1; i <= 8; i++)
        await page.mouse.move(x + (Number(dx) * i) / 8, y + (Number(dy) * i) / 8);
      await page.mouse.up();
    } else if (verb === 'eval') await page.evaluate(text);
    else throw new Error(`Unknown action ${verb}`);
  }
}

try {
  await page.goto(`http://localhost:${port}${name.startsWith('/') ? name : `/?${query}`}`);
  await page.waitForSelector('html[data-ready]', { timeout: 30000 });
  await page.waitForTimeout(150);
  const clip = async () => {
    if (!options.clip) return undefined;
    const box = await page.locator(options.clip).first().boundingBox();
    return {
      x: Math.max(0, box.x - 16),
      y: Math.max(0, box.y - 16),
      width: box.width + 32,
      height: box.height + 32,
    };
  };
  if (options.film) {
    const SLOW = 10;
    const ms = Number(options.ms ?? 500);
    const count = Number(options.frames ?? 10);
    if (options.do) await act(options.do);
    const area = (await clip()) ?? (await page.locator('.demo').first().boundingBox());
    const session = await page.context().newCDPSession(page);
    await session.send('Animation.enable');
    await session.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW });
    const shots = [];
    const start = Date.now();
    const running = act(options.film, SLOW);
    for (let i = 0; i < count; i++) {
      const at = (i * ms) / (count - 1);
      const wait = start + at * SLOW - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      const time = Math.round((Date.now() - start) / SLOW);
      const image = await page.screenshot({ clip: area, animations: 'allow' });
      shots.push({ time, image: image.toString('base64') });
    }
    await running;
    const board = await browser.newPage({ deviceScaleFactor: 1 });
    const columns = Number(
      options.columns ?? Math.max(1, Math.min(count, Math.floor(1800 / (area.width + 12)))),
    );
    await board.setContent(
      `<body style="margin:0;display:inline-grid;grid-template-columns:repeat(${columns},auto);gap:12px;padding:12px;background:#888;font:12px sans-serif;color:#fff">${shots
        .map((s) => `<div>${s.time}ms<br><img src="data:image/png;base64,${s.image}"></div>`)
        .join('')}`,
    );
    await board.locator('body').screenshot({ path: out });
  } else {
    if (options.do) await act(options.do);
    await page.waitForTimeout(options.do ? 700 : 0);
    const area = await clip();
    await page.screenshot({
      path: out,
      clip: area,
      fullPage: !area && Boolean(options.full ?? !options.do),
    });
  }
  console.log(out);
} finally {
  await browser.close();
  await server.close();
  const { rmSync } = await import('node:fs');
  rmSync(resolve(docs, `node_modules/.vite-shot-${process.pid}`), { recursive: true, force: true });
}
