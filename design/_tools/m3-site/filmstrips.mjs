// node design/_tools/m3-site/filmstrips.mjs <nodeModulesDir> [folder prefix]
// Draws a filmstrip next to every video in guidelines/full/media: <name>.strip.jpg, 12 evenly spaced frames with their time.
// Lets you (or a tool that only reads images) follow an animation. Existing strips are kept. Needs playwright-core and Chrome.
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const [nm, prefix = ''] = process.argv.slice(2), { chromium } = createRequire(path.join(path.resolve(nm), 'x.js'))('playwright-core');
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../guidelines/full/media'), N = 12, COLS = 4;
const list = fs.readdirSync(M).filter(d => d.startsWith(prefix)).flatMap(d => fs.readdirSync(path.join(M, d)).filter(f => /\.(mp4|webm)$/.test(f)).map(f => `${d}/${f}`)).filter(f => !fs.existsSync(path.join(M, f + '.strip.jpg')));
// Seeking needs a server that answers range requests, and same-origin video so the canvas can be read back.
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.slice(1)); if (!u) { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><canvas></canvas>'); }
  const f = path.join(M, u); if (!f.startsWith(M) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1;
  r.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${size}` } : {}) }); fs.createReadStream(f, { start: a, end: b }).pipe(r);
}).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r)); const base = `http://127.0.0.1:${srv.address().port}/`;
const br = await chromium.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
let i = 0, ok = 0; const failed = [], info = {};
await Promise.all(Array.from({ length: 4 }, async () => {
  const pg = await br.newPage(); await pg.goto(base);
  while (i < list.length) {
    const f = list[i++];
    try {
      const o = await pg.evaluate(async ({ src, N, COLS }) => {
        const once = (el, ev) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout ' + ev)), 20000); el.addEventListener(ev, () => { clearTimeout(t); res(); }, { once: true }); el.addEventListener('error', () => { clearTimeout(t); rej(new Error('cannot decode')); }, { once: true }); });
        const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; const ready = once(v, 'loadeddata'); v.src = src; await ready;
        const w = Math.min(480, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = COLS * (w + 6) - 6; c.height = Math.ceil(N / COLS) * (h + 24) - 4; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        for (let k = 0; k < N; k++) { const t = v.duration * (k + 0.5) / N, s = once(v, 'seeked'); v.currentTime = t; await s; const x = (k % COLS) * (w + 6), y = Math.floor(k / COLS) * (h + 24); g.drawImage(v, x, y + 18, w, h); g.fillStyle = '#000'; g.font = '13px sans-serif'; g.fillText(t.toFixed(2) + 's', x + 2, y + 13); }
        const d = v.duration; v.removeAttribute('src'); v.load(); return { d, jpg: c.toDataURL('image/jpeg', 0.82).split(',')[1] };
      }, { src: base + encodeURIComponent(f).replace(/%2F/g, '/'), N, COLS });
      fs.writeFileSync(path.join(M, f + '.strip.jpg'), Buffer.from(o.jpg, 'base64')); info[f] = +o.d.toFixed(2); if (++ok % 100 === 0) console.log(ok, 'of', list.length);
    } catch (e) { failed.push(f + ' ' + String(e.message).split('\n')[0]); await pg.goto(base).catch(() => {}); }
  }
}));
await br.close(); srv.close(); console.log('filmstrips', ok, 'of', list.length, 'failed', failed.length); failed.slice(0, 20).forEach(f => console.log(f));
