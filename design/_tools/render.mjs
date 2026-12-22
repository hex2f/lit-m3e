// node design/_tools/render.mjs <rawDir> <nodeModulesDir> [pageSlug] [--verify]
// With Figma renders in <rawDir>/renders only the dark images are drawn here; --verify instead redraws every
// variant in light mode and measures the pixel difference against the Figma render.
// Redraws every variant from the extracted node data (HTML -> headless Chrome -> PNG).
// These are reconstructions, not Figma exports: they show what the specs contain.
// Sets that Figma exported as an empty image get a light reconstruction too.
// Needs sharp, playwright-core, material-symbols, @fontsource/roboto and @fontsource/roboto-mono in <nodeModulesDir>.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const verify = process.argv.includes('--verify'), [raw, nmArg, only] = process.argv.slice(2).filter(a => a !== '--verify'); const nm = path.resolve(nmArg);
const D = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(pathToFileURL(path.join(nm, 'playwright-core/index.mjs')));
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const color = JSON.parse(fs.readFileSync(path.join(D, 'tokens/color.json'), 'utf8')).tokens;
let pages = [], F = null, C = null; const svgs = new Map(); const mains = {};
for (const f of fs.readdirSync(raw)) { if (!f.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8')); if (f === 'colors.json') { C = j; continue; } for (const g of j.svgs?.icons || []) svgs.set(g.id, g); if (j.pages) { j.pages.forEach(p => { p.geo = j.geo; }); pages.push(...j.pages.filter(p => p.comps.length && p.name !== 'Icons')); } if (j.foundations) F = j.foundations; Object.assign(mains, j.mains || {}); }
const vars = {}; for (const v of F ? F.collections.find(c => c.name === 'M3').vars : C.vars) vars[v.id] = v.name;
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/[\u2028\u2029]/g, '\n');
const role = id => { const n = vars[id]; if (!n) return null; const m = n.match(/^(Schemes|State Layers)\/([^/]+)/); return m && '--' + ('md.sys.color.' + m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/\./g, '-'); };
const col = p => { const r = p.v && role(p.v); const base = r && color[r.slice(2).replace('md-sys-color-', 'md.sys.color.')] ? `var(${r})` : p.c; return p.o !== undefined ? `color-mix(in srgb, ${base} ${p.o * 100}%, transparent)` : base; };
const bg = ps => !ps || ps === 'mixed' ? '' : ps.map(p => p.g ? `linear-gradient(${p.stops.map(s => s.c + ' ' + s.p * 100 + '%').join(',')})` : p.img ? 'repeating-linear-gradient(45deg,#c9c2d3 0 8px,#d8d2e0 8px 16px)' : `linear-gradient(${col(p)},${col(p)})`).reverse().join(',');
const first = ps => Array.isArray(ps) && ps.length ? col(ps[ps.length - 1]) : 'transparent';
const write = async (f, b) => { for (let i = 0; ; i++) try { return fs.writeFileSync(f, b); } catch (e) { if (i > 40) throw e; await new Promise(r => setTimeout(r, 250)); } }; // Windows briefly locks files that are being indexed
let missing = 0, geo = null;
// Figma exports a hidden or empty node as a 1x1 PNG; the size is in the header.
const hasImage = f => { if (!fs.existsSync(f)) return false; const b = fs.readFileSync(f); return b.readUInt32BE(16) > 1 || b.readUInt32BE(20) > 1; };
// Parts drawn in inverse colours without their own inverse surface are unreadable on the page surface.
const backdrop = c => { const used = new Set(), walk = n => { for (const k of ['f', 's', 'tint']) if (Array.isArray(n[k])) n[k].forEach(p => p.v && used.add(role(p.v))); (n.ch || []).forEach(walk); }; c.variants.forEach(walk); const has = x => used.has('--md-sys-color-' + x); return (has('inverse-on-surface') || has('inverse-primary')) && !has('inverse-surface') ? 'var(--md-sys-color-inverse-surface)' : ''; };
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
    if (n.s) { const c = first(n.s); if (Array.isArray(n.sw)) s.push('box-sizing:border-box', ...['top', 'right', 'bottom', 'left'].map((k, i) => `border-${k}:${n.sw[i]}px solid ${c}`)); else if (n.dash) { const k = n.sw, o = n.sa === 'INSIDE' ? k / 2 : n.sa === 'OUTSIDE' ? -k / 2 : 0; inner += `<svg style="position:absolute;overflow:visible;left:0;top:0;z-index:1" width="${w}" height="${h}"><rect x="${o}" y="${o}" width="${Math.max(0, w - 2 * o)}" height="${Math.max(0, h - 2 * o)}" rx="${Math.max(0, Math.min(w / 2, h / 2, [].concat(n.r || 0)[0]) - o)}" style="fill:none;stroke:${c}" stroke-width="${k}" stroke-dasharray="${n.dash.join(' ')}"/></svg>`; } else { const k = n.sw; if (n.sa !== 'OUTSIDE') inner += `<i style="position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 ${n.sa === 'CENTER' ? k / 2 : k}px ${c};z-index:1"></i>`; if (n.sa !== 'INSIDE') sh.unshift(`0 0 0 ${n.sa === 'CENTER' ? k / 2 : k}px ${c}`); } }
  }
  if (sh.length) s.push('box-shadow:' + sh.join(','));
  const svg = n.icon && svgs.get(n.mc);
  if (svg) return `<div style="${s.join(';')};overflow:visible"><svg style="display:block;fill:${first(n.tint)}" width="${w}" height="${h}" viewBox="0 0 ${svg.w} ${svg.h}">${svg.paths.map(p => `<path transform="matrix(${p.m.join(' ')})" d="${p.d.join(' ')}"${p.rule === 'EVENODD' ? ' fill-rule="evenodd"' : ''}/>`).join('')}</svg></div>`;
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
const head = m => `<!doctype html><meta charset="utf8"><style>@font-face{font-family:MS;src:url(${url('material-symbols/material-symbols-outlined.woff2')});font-weight:100 700}${[400, 500, 600, 700].map(w => `@font-face{font-family:Roboto;font-weight:${w};src:url(${url(`@fontsource/roboto/files/roboto-latin-${w}-normal.woff2`)})}`).join('')}${[400, 700].map(w => `@font-face{font-family:'Roboto Mono';font-weight:${w};src:url(${url(`@fontsource/roboto-mono/files/roboto-mono-latin-${w}-normal.woff2`)})}`).join('')}
body{margin:0;font-family:Roboto;-webkit-font-smoothing:antialiased}#s{${theme(m)};background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);padding:32px;display:inline-flex;flex-wrap:wrap;gap:28px 24px;max-width:1500px;align-items:flex-end;box-sizing:border-box}figure{margin:0;display:flex;flex-direction:column;gap:10px;align-items:flex-start}figcaption{font:400 11px/14px Roboto;color:var(--md-sys-color-on-surface-variant);max-width:200px}.ms{font-family:MS;line-height:1;display:block;font-feature-settings:'liga';white-space:nowrap;letter-spacing:normal;text-transform:none}</style><div id=s>`;
const br = await chromium.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const pg = await br.newPage({ viewport: { width: 1540, height: 900 }, deviceScaleFactor: 2 }); const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'm3-render-')), 'render.html'); let n = 0, lossy = 0; const flagged = {}, report = []; const sharp = (await import(pathToFileURL(path.join(nm, 'sharp/dist/index.mjs')))).default;
for (const p of pages) {
  if (only && slug(p.name) !== only) continue; geo = p.geo || null; const dir = path.join(D, 'components', slug(p.name), 'renders'); fs.mkdirSync(dir, { recursive: true }); const used = {};
  for (const c of p.comps) {
    let s = slug(c.name); if (used[s]) s += '-' + (++used[s]); else used[s] = 1; missing = 0; const big = c.variants.length > 60;
    const fig = path.join(raw, 'renders', c.id.replace(':', '_') + '.png'), hasFig = hasImage(fig), back = backdrop(c);
    if (verify) {
      if (!hasFig) continue; const [X, Y, CW, CH] = c.abs; // compare at 1x
      const W1 = Math.round(CW), H1 = Math.round(CH), one = c.type === 'COMPONENT', M = one ? 40 : 0;
      const img = sharp(fig, { limitInputPixels: false }), meta = await img.metadata(), raw3 = (b, w, h) => sharp(b, { limitInputPixels: false }).flatten({ background: '#fff' }).resize(w, h, { fit: 'fill' }).removeAlpha().raw().toBuffer();
      // A set is exported at its own bounds; a single component includes its shadows and outside strokes, so it can be larger.
      const W2 = one ? Math.max(W1, Math.round(meta.width / 2)) : W1, H2 = one ? Math.max(H1, Math.round(meta.height / 2)) : H1, b = await raw3(fig, W2, H2);
      const q = one ? null : (await sharp(fig, { limitInputPixels: false }).ensureAlpha().extract({ left: Math.min(16, meta.width >> 1), top: Math.min(16, meta.height >> 1), width: 1, height: 1 }).raw().toBuffer()), canvas = q && q[3] === 255 ? `rgb(${q[0]},${q[1]},${q[2]})` : '#fff';
      const body = c.variants.map(v => `<div style="position:absolute;left:${v.abs[0] - X + M}px;top:${v.abs[1] - Y + M}px">${node(v, true)}</div>`).join(''), W = W1 + 2 * M, H = H1 + 2 * M;
      await write(tmp, head('Light') + `</div><div id=v style="${theme('Light')};position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:${canvas};overflow:hidden">${body}</div>`);
      await pg.goto(pathToFileURL(tmp).href); await pg.evaluate(() => document.fonts.ready);
      const mine = await (await pg.$('#v')).screenshot({ scale: 'css' }), a = await raw3(mine, W, H);
      const diff = (v, ox, oy) => { const x0 = Math.max(0, Math.round(v.abs[0] - X)), y0 = Math.max(0, Math.round(v.abs[1] - Y)), x1 = Math.min(W1, x0 + Math.ceil(v.abs[2])), y1 = Math.min(H1, y0 + Math.ceil(v.abs[3])); let bad = 0, t = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = ((y + M) * W + x + M) * 3, k = ((y + oy) * W2 + x + ox) * 3; if (Math.max(Math.abs(a[i] - b[k]), Math.abs(a[i + 1] - b[k + 1]), Math.abs(a[i + 2] - b[k + 2])) > 48) bad++; t++; } return t ? bad / t : 0; };
      const rows = c.variants.map(v => { let bad = 1; for (let oy = 0; oy <= Math.min(24, H2 - H1); oy++) for (let ox = 0; ox <= Math.min(24, W2 - W1); ox++) bad = Math.min(bad, diff(v, ox, oy)); return { v: v.n, bad }; });
      rows.sort((p, q) => q.bad - p.bad); const med = rows[rows.length >> 1]; report.push({ page: p.name, component: c.name, id: c.id, variants: rows.length, medianBadPct: +(med.bad * 100).toFixed(2), worstBadPct: +(rows[0].bad * 100).toFixed(2), worst: rows[0].v });
      if (process.env.KEEP) { fs.mkdirSync(process.env.KEEP, { recursive: true }); fs.writeFileSync(path.join(process.env.KEEP, c.id.replace(':', '_') + '.png'), mine); } continue;
    }
    const figs = c.variants.map(v => `<figure>${back ? `<div style="background:${back};padding:12px;border-radius:4px">${node(v, true)}</div>` : node(v, true)}<figcaption>${esc(v.vp ? Object.entries(v.vp).map(([k, x]) => `${k}: ${x}`).join(', ') : c.name)}</figcaption></figure>`).join('');
    for (const m of hasFig ? ['Dark'] : ['Light', 'Dark']) {
      await write(tmp, head(m) + figs + '</div>'); await pg.goto(pathToFileURL(tmp).href); await pg.evaluate(() => document.fonts.ready);
      const shot = await (await pg.$('#s')).screenshot({ scale: big ? 'css' : 'device' }); await write(path.join(dir, s + (m === 'Dark' ? '.dark' : '') + '.png'), await sharp(shot, { limitInputPixels: false }).png({ palette: true, quality: 95, effort: 8 }).toBuffer()); n++;
    }
    if (hasFig) { const f = path.join(dir, s + '.png'), src = fs.readFileSync(fig), out = await sharp(src, { limitInputPixels: false }).png({ compressionLevel: 9 }).toBuffer(), same = (await Promise.all([src, out].map(b => sharp(b, { limitInputPixels: false }).ensureAlpha().raw().toBuffer()))).reduce((a, b) => a.equals(b)); await write(f, same && out.length < src.length ? out : src); if (!same) lossy++; } // recompress the Figma image, only if every pixel survives
    if (missing) flagged[p.name + ' / ' + c.name] = missing;
  }
}
await br.close(); fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
if (verify) { report.sort((a, b) => b.medianBadPct - a.medianBadPct); if (!only) fs.writeFileSync(path.join(D, '_data/render-verify.json'), JSON.stringify({ metric: 'percent of pixels whose colour differs from the Figma render by more than 48/255, at 1x', results: report }, null, 1) + '\n'); const q = report.map(r => r.medianBadPct); console.log(report.length, 'sets; median <2%:', q.filter(x => x < 2).length, ' 2-10%:', q.filter(x => x >= 2 && x < 10).length, ' >10%:', q.filter(x => x >= 10).length); report.slice(0, 45).forEach(r => console.log(r.medianBadPct, r.worstBadPct, r.page, '/', r.component, '|', r.worst)); process.exit(); }
if (!only) fs.writeFileSync(path.join(D, '_data/render-gaps.json'), JSON.stringify(flagged, null, 1) + '\n'); console.log(n, 'images redrawn;', lossy, 'Figma images left uncompressed', flagged);
