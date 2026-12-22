// node design/_tools/render.mjs <rawDir> <nodeModulesDir> [pageSlug]
// Redraws every variant from the extracted node data (HTML -> headless Chrome -> PNG).
// These are reconstructions, not Figma exports: they show what the specs contain.
// Needs playwright-core, material-symbols and @fontsource/roboto in <nodeModulesDir>.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const [raw, nmArg, only] = process.argv.slice(2); const nm = path.resolve(nmArg);
const D = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(pathToFileURL(path.join(nm, 'playwright-core/index.mjs')));
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const color = JSON.parse(fs.readFileSync(path.join(D, 'tokens/color.json'), 'utf8')).tokens;
let pages = [], F = null, C = null; const mains = {};
for (const f of fs.readdirSync(raw)) { if (!f.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8')); if (f === 'colors.json') { C = j; continue; } if (j.pages) { j.pages.forEach(p => { p.geo = j.geo; }); pages.push(...j.pages.filter(p => p.comps.length)); } if (j.foundations) F = j.foundations; Object.assign(mains, j.mains || {}); }
const vars = {}; for (const v of F ? F.collections.find(c => c.name === 'M3').vars : C.vars) vars[v.id] = v.name;
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/[\u2028\u2029]/g, '\n');
const role = id => { const n = vars[id]; if (!n) return null; const m = n.match(/^(Schemes|State Layers)\/([^/]+)/); return m && '--' + ('md.sys.color.' + m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/\./g, '-'); };
const col = p => { const r = p.v && role(p.v); const base = r && color[r.slice(2).replace('md-sys-color-', 'md.sys.color.')] ? `var(${r})` : p.c; return p.o !== undefined ? `color-mix(in srgb, ${base} ${p.o * 100}%, transparent)` : base; };
const bg = ps => !ps || ps === 'mixed' ? '' : ps.map(p => p.g ? `linear-gradient(${p.stops.map(s => s.c + ' ' + s.p * 100 + '%').join(',')})` : p.img ? 'repeating-linear-gradient(45deg,#c9c2d3 0 8px,#d8d2e0 8px 16px)' : `linear-gradient(${col(p)},${col(p)})`).reverse().join(',');
const first = ps => Array.isArray(ps) && ps.length ? col(ps[ps.length - 1]) : 'transparent';
let missing = 0, geo = null;
function node(n, root) {
  if (n.hidden) return '';
  const s = [], [x, y, w, h] = root ? [0, 0, n.abs[2], n.abs[3]] : n.b; let inner = '';
  s.push(root ? 'position:relative' : 'position:absolute', `left:${x}px`, `top:${y}px`, `width:${w}px`, `height:${h}px`);
  if (n.op !== undefined) s.push(`opacity:${n.op}`); const flip = n.flip || (Math.abs(Math.abs(n.rot || 0) - 180) < 0.01 && y - h < -1); // Figma reports a mirrored layer as rotated by 180
  if (flip) s.push('transform-origin:0 0', `transform:rotate(${180 - (n.rot || 0)}deg) scaleX(-1)`); else if (n.rot) s.push('transform-origin:0 0', `transform:rotate(${-n.rot}deg)`);
  if (n.r !== undefined) s.push('border-radius:' + [].concat(n.r).map(r => r + 'px').join(' ')); if (n.t === 'ELLIPSE') s.push('border-radius:50%'); if (n.clip) s.push('overflow:hidden');
  const sh = (n.fx || []).filter(e => e.t === 'DROP_SHADOW').map(e => `${e.x || 0}px ${e.y || 0}px ${e.r}px ${e.s || 0}px ${e.c}`);
  const paths = geo && (n.geo || n.sgeo);
  if (paths) {
    const P = (ids, c) => (ids || []).map(i => `<path d="${typeof i === 'number' ? geo[i] : i}" fill="${c}"/>`).join('');
    inner += `<svg style="position:absolute;overflow:visible;left:0;top:0" width="${Math.max(w, 1)}" height="${Math.max(h, 1)}"><g style="fill:currentColor">${P(n.geo, first(n.f))}${P(n.sgeo, first(n.s))}</g></svg>`;
  } else if (n.t === 'LINE' || (n.t === 'VECTOR' && h === 0)) {
    const k = n.sw || 1; s.push(`height:${k}px`, `margin-top:${n.sa === 'CENTER' ? -k / 2 : -k}px`, `background:${first(n.s)}`); if (n.cap === 'ROUND') s.push(`border-radius:${k}px`);
  } else if (n.t === 'VECTOR' || n.t === 'BOOLEAN_OPERATION') {
    if (n.n === 'Ripple') s.push('background:' + bg(n.f), 'border-radius:50%', 'filter:blur(4px)'); else { missing++; s.push('outline:1px dashed #b3261e', 'outline-offset:-1px'); }
  } else if (n.t !== 'TEXT') {
    if (n.f && !n.mask) s.push('background:' + bg(n.f));
    if (n.s) { const c = first(n.s); if (Array.isArray(n.sw)) s.push('box-sizing:border-box', ...['top', 'right', 'bottom', 'left'].map((k, i) => `border-${k}:${n.sw[i]}px solid ${c}`)); else { const k = n.sw; if (n.sa !== 'OUTSIDE') inner += `<i style="position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 ${n.sa === 'CENTER' ? k / 2 : k}px ${c};z-index:1"></i>`; if (n.sa !== 'INSIDE') sh.unshift(`0 0 0 ${n.sa === 'CENTER' ? k / 2 : k}px ${c}`); } }
  }
  if (sh.length) s.push('box-shadow:' + sh.join(','));
  if (n.icon) { const f = /_filled$/.test(n.icon) ? 1 : 0; return `<div style="${s.join(';')};overflow:visible"><span class="ms" style="font-size:${w}px;color:${first(n.tint)};font-variation-settings:'FILL' ${f},'opsz' ${Math.min(48, Math.max(20, w))}">${n.icon.replace(/_filled$/, '')}</span></div>`; }
  if (n.text) {
    const t = n.text, st = (font, size) => { const [fam, sty] = font.split('/'); return `font-family:'${fam}',Roboto,sans-serif;font-weight:${{ Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 }[sty] || 400};font-size:${size}px`; };
    const lh = typeof t.lh === 'number' ? t.lh + 'px' : t.lh === 'auto' || t.lh === 'mixed' ? 'normal' : t.lh;
    s.push('display:flex', `align-items:${{ CENTER: 'center', BOTTOM: 'flex-end' }[t.va] || 'flex-start'}`, `line-height:${lh}`, `letter-spacing:${typeof t.ls === 'number' ? t.ls + 'px' : 'normal'}`, `white-space:${t.auto === 'WIDTH_AND_HEIGHT' ? 'pre' : 'pre-wrap'}`); if (t.deco === 'UNDERLINE') s.push('text-decoration:underline');
    if (!t.runs) s.push(st(t.font, t.size), 'color:' + first(n.f)); const body = t.runs ? t.runs.map(r => `<span style="${st(r.font, r.size)};color:${first(r.f)}">${esc(r.s)}</span>`).join('') : esc(t.s);
    inner += `<span style="width:100%;text-align:${(t.ha || 'left').toLowerCase()}${t.ellipsis ? ';overflow:hidden;text-overflow:ellipsis' : ''}">${body}</span>`;
  }
  return `<div style="${s.join(';')}">${inner}${(n.layout?.reverseZ ? [...n.ch || []].reverse() : n.ch || []).map(c => node(c)).join('')}</div>`;
}
const css = Object.entries(color).map(([k, m]) => [k.replace(/\./g, '-'), m]);
const theme = m => css.map(([k, v]) => `--${k}:${v[m]}`).join(';');
const url = f => pathToFileURL(path.join(nm, f)).href;
const head = m => `<!doctype html><meta charset="utf8"><style>@font-face{font-family:MS;src:url(${url('material-symbols/material-symbols-outlined.woff2')});font-weight:100 700}${[400, 500, 600, 700].map(w => `@font-face{font-family:Roboto;font-weight:${w};src:url(${url(`@fontsource/roboto/files/roboto-latin-${w}-normal.woff2`)})}`).join('')}
body{margin:0;font-family:Roboto;-webkit-font-smoothing:antialiased}#s{${theme(m)};background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);padding:32px;display:inline-flex;flex-wrap:wrap;gap:28px 24px;max-width:1500px;align-items:flex-end;box-sizing:border-box}figure{margin:0;display:flex;flex-direction:column;gap:10px;align-items:flex-start}figcaption{font:400 11px/14px Roboto;color:var(--md-sys-color-on-surface-variant);max-width:200px}.ms{font-family:MS;line-height:1;display:block;font-feature-settings:'liga';white-space:nowrap;letter-spacing:normal;text-transform:none}</style><div id=s>`;
const br = await chromium.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const pg = await br.newPage({ viewport: { width: 1540, height: 900 }, deviceScaleFactor: 2 }); const tmp = path.join(path.resolve(raw), '_render.html'); let n = 0; const flagged = {};
for (const p of pages) {
  if (only && slug(p.name) !== only) continue; geo = p.geo || null; const dir = path.join(D, 'components', slug(p.name), 'renders'); fs.mkdirSync(dir, { recursive: true }); const used = {};
  for (const c of p.comps) {
    let s = slug(c.name); if (used[s]) s += '-' + (++used[s]); else used[s] = 1; missing = 0; const big = c.variants.length > 60;
    const figs = c.variants.map(v => `<figure>${node(v, true)}<figcaption>${esc(v.vp ? Object.entries(v.vp).map(([k, x]) => `${k}: ${x}`).join(', ') : c.name)}</figcaption></figure>`).join('');
    for (const m of c.variants.length > 1 || !/block|^\./i.test(c.name) ? ['Light', 'Dark'] : ['Light']) {
      fs.writeFileSync(tmp, head(m) + figs + '</div>'); await pg.goto(pathToFileURL(tmp).href); await pg.evaluate(() => document.fonts.ready);
      await (await pg.$('#s')).screenshot({ path: path.join(dir, s + (m === 'Dark' ? '.dark' : '') + '.png'), scale: big ? 'css' : 'device' }); n++;
    }
    if (missing) flagged[p.name + ' / ' + c.name] = missing;
  }
}
await br.close(); fs.rmSync(tmp, { force: true });
if (!only) fs.writeFileSync(path.join(D, '_data/render-gaps.json'), JSON.stringify(flagged, null, 1) + '\n'); console.log(n, 'images', flagged);
