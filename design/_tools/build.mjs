// node design/_tools/build.mjs <rawDir>
// rawDir holds *.json with {pages:[...], geo?, mains?, foundations?, svgs?} (from decode.mjs or the export plugin)
// and optionally colors.json {modes, vars}. Regenerates design/tokens and design/components.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const raw = process.argv[2]; const D = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = 'qsVIyYi9XqexLZrm0JcGEG';
const url = id => `https://www.figma.com/design/${FILE}/?node-id=${id.replace(':', '-')}`;
export const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const retry = fn => { for (let i = 0; ; i++) try { return fn(); } catch (e) { if (i > 40 || !/UNKNOWN|EBUSY|EPERM/.test(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }; // Windows briefly locks files that are being indexed
const W = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); retry(() => fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o, null, 1) + '\n')); };
const inv = JSON.parse(fs.readFileSync(path.join(D, '_data/inventory.json'), 'utf8'));

// ---------- load ----------
let pages = [], F = null, colors = null, vec = null; const mains = {};
for (const f of fs.readdirSync(raw)) {
  if (!f.endsWith('.json')) continue;
  const j = JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8'));
  if (f === 'colors.json') { colors = j; continue; }
  if (j.pages) {
    const g = j.geo; // vector path table; absent when only part of an export was recovered
    const fix = x => {
      for (const k of ['geo', 'sgeo']) if (x[k]) { if (g) x[k] = x[k].map(i => typeof i === 'number' ? g[i] : i); else { delete x[k]; x.pathMissing = true; } }
      (x.ch || []).forEach(fix);
    };
    j.pages.forEach(p => p.comps.forEach(c => c.variants.forEach(fix)));
    pages.push(...j.pages.filter(p => p.comps.length && p.name !== 'Icons' && !pages.some(q => q.id === p.id)));
  }
  Object.assign(mains, j.mains || {});
  if (j.foundations) F = j.foundations;
  if (j.svgs) vec = j.svgs;
}
const order = inv.map(p => p.id); pages.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

// ---------- token names ----------
const V = {}; // variable id -> {token, name, inferred?}
const kebab = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const varToken = n => {
  const p = n.split('/');
  if (p[0] === 'Schemes') return 'md.sys.color.' + kebab(p[1]);
  if (p[0] === 'State Layers') return `md.sys.color.${kebab(p[1])}@${+p[2].split('-')[1]}%`;
  const st = n.match(/^(\w+) state layer opacity$/); if (st) return `md.sys.state.${st[1].toLowerCase()}.state-layer-opacity`;
  if (p[0] === 'Corner') return 'md.sys.shape.corner.' + kebab(p[1]);
  return 'figma.' + p.map(kebab).join('.');
};
if (F) for (const c of F.collections) for (const v of c.vars) V[v.id] = { token: varToken(v.name), name: v.name };
else if (colors) for (const v of colors.vars) V[v.id] = { token: varToken(v.name), name: v.name };
// Names that could not be read are inferred from exact values, using Material's published scales.
if (!F) {
  const infer = (id, token) => { V[id] ??= { token, name: null, inferred: true }; };
  for (const [id, t] of Object.entries({ '55064:15588': 'extra-small', '55064:15589': 'small', '55064:15590': 'medium', '55064:15591': 'large', '55064:15592': 'extra-large', '58024:69213': 'extra-extra-large' })) infer(id, 'md.sys.shape.corner.' + t);
  infer('59420:92', 'md.sys.state.state-layer-opacity.8');
  infer('59420:90', 'md.sys.state.state-layer-opacity.10'); infer('59420:91', 'md.sys.state.state-layer-opacity.10');
}
const TS = [['display-large', 57, 64], ['display-medium', 45, 52], ['display-small', 36, 44], ['headline-large', 32, 40], ['headline-medium', 28, 36], ['headline-small', 24, 32], ['title-large', 22, 28], ['title-medium', 16, 24, 0.15], ['title-small', 14, 20, 0.1], ['label-large', 14, 20, 0.1], ['label-medium', 12, 16, 0.5], ['label-small', 11, 16, 0.5], ['body-large', 16, 24, 0.5], ['body-medium', 14, 20, 0.25], ['body-small', 12, 16, 0.4]];
const styles = {}, FXN = {};
if (F) {
  for (const s of F.textStyles) styles[s.id] = { token: 'md.sys.typescale.' + s.name.replace(/^M3\//, '').split('/').map(kebab).join('-'), name: s.name };
  for (const s of F.effectStyles) FXN[s.id] = s.name.replace(/^M3\/Elevation (Light|Dark)\//, 'md.sys.elevation.level'); // light and dark levels are identical
}
const LVL = { level1: [[3, 1, 1, '26'], [2, 1, 0, '4d']], level2: [[6, 2, 2, '26'], [2, 1, 0, '4d']], level3: [[3, 1, 0, '4d'], [8, 4, 3, '26']], level4: [[3, 2, 0, '4d'], [10, 6, 4, '26']], level5: [[4, 4, 0, '4d'], [12, 8, 6, '26']] };
const elevation = fx => {
  const k = fx.map(e => [e.r, e.y || 0, e.s || 0, (e.c || '').slice(7)].join()).sort().join('|');
  const l = Object.entries(LVL).find(([, a]) => a.map(x => x.join()).sort().join('|') === k);
  return l && 'md.sys.elevation.' + l[0];
};
const usedText = {}, usedShape = {}, usedFx = {}, unresolved = {};
function typo(n) {
  const t = n.text, st = styles[t.style]; let token = st?.token, inferred = false;
  if (!token && t.style && t.size !== 'mixed') {
    const c = TS.filter(s => s[1] === t.size && s[2] === t.lh && (s[3] === undefined || s[3] === t.ls));
    const m = c.length > 1 ? c.find(s => s[0] === (n.bv?.fontSize === '55064:15539' ? 'title-small' : 'label-large')) : c[0];
    if (m) { token = 'md.sys.typescale.' + m[0] + (t.weight > (/^(title-(medium|small)|label)/.test(m[0]) ? 500 : 400) ? '-emphasized' : ''); inferred = true; }
  }
  if (token) usedText[token] ??= { family: t.font.split('/')[0], weight: t.weight, size: t.size, lineHeight: t.lh, tracking: t.ls, ...(inferred ? { inferredName: true } : {}), figmaStyle: st?.name || t.style };
  return token;
}
const vt = (id, seen) => { if (V[id]) return V[id].token; (unresolved[id] ??= new Set()).add(seen); return `var(${id})`; };
const op = o => o === undefined ? '' : ` / ${Math.round(o * 100)}%`;
const paint = ps => !ps ? undefined : ps === 'mixed' ? 'mixed' : ps.map(p =>
  (p.g ? `${p.g.toLowerCase()}(${p.stops.map(s => (s.v ? vt(s.v, s.c) + ' ' : '') + s.c + ' ' + Math.round(s.p * 100) + '%').join(', ')})`
    : p.img ? `image(${p.mode})` : p.v ? vt(p.v, p.c) : p.c) + (p.v && vt(p.v, p.c).endsWith(`@${Math.round((p.o ?? 1) * 100)}%`) ? '' : op(p.o))).join(' + '); // state-layer variables already carry their alpha

// ---------- component registry ----------
const reg = {};
// ---------- icons and shapes ----------
const written = new Map(), iconFile = new Map(); // iconFile: Figma component id -> file name in icons/, because one name can have several drawings
if (vec) for (const [kindDir, list] of Object.entries(vec)) for (const g of list) {
  const name = kindDir === 'icons' ? g.name.replace(/[^\w-]+/g, '-') : slug(g.name.replace(/^.*=/, ''));
  const paths = g.paths.map(p => `<path transform="matrix(${p.m.join(' ')})" d="${p.d.join(' ')}"${p.rule === 'EVENODD' ? ' fill-rule="evenodd"' : ''}/>`).join('');
  let f = path.join(D, kindDir, name + '.svg'), i = 1; const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${g.w}" height="${g.h}" viewBox="0 0 ${g.w} ${g.h}" fill="currentColor">${paths}</svg>\n`;
  while (written.has(f) && written.get(f) !== svg) f = path.join(D, kindDir, `${name}-${++i}.svg`); // same name, different drawing
  written.set(f, svg); W(f, svg); if (kindDir === 'icons') iconFile.set(g.id, path.basename(f, '.svg'));
}

for (const p of pages) for (const c of p.comps) for (const v of c.variants) reg[v.id] = { set: c.name, page: p.name, variant: c.type === 'COMPONENT_SET' ? v.vp : undefined };
for (const [id, m] of Object.entries(mains)) reg[id] ??= { set: m.setName || m.name, page: inv.find(p => p.id === m.page)?.page, variant: m.setName ? Object.fromEntries(m.name.split(', ').map(x => x.split('='))) : undefined };
for (const p of inv) for (const c of p.components) reg[c.id] ??= { set: c.name, page: p.page };
// Fallback for instances whose main component was not exported: recognise the set by its property ids.
const SIG = { '#58735:1179': 'Icon button - standard', '#58735:726': 'Icon button - tonal', '#58654:2276': 'Button - text', '#58654:2174': 'Button (secondary action)', '#58654:2072': 'Button (primary action)', '#58687:2812': 'FAB', '#58687:2885': 'Extended FAB', '#52946:34': 'FAB (deprecated)', '#55581:28': 'Generic avatar', '#58115:0': 'Search bar', '#52808:847': 'Text field', '#2892:': 'List item (baseline)', '#52081:6': 'Icon button (deprecated)' };
const guess = pr => { const s = JSON.stringify(pr || {}); for (const k in SIG) if (s.includes(k)) return SIG[k]; };
const comp = n => { const r = reg[n.mc]; return r ? { ref: r.set, page: r.page, ...(r.variant ? { variant: r.variant } : {}) } : { ref: guess(n.props) || n.n, id: n.mc, unresolved: true }; };

// ---------- flatten a node into named properties ----------
const cleanProps = p => { const o = {}; for (const k in p || {}) o[k.split('#')[0]] = typeof p[k] === 'string' && /^\d+:\d+$/.test(p[k]) ? (reg[p[k]]?.set || p[k]) : p[k]; return o; };
const DIR = { HORIZONTAL: 'row', VERTICAL: 'column', GRID: 'grid' };
function flat(n, root) {
  const o = {}, b = n.bv || {}; const S = (k, v) => { if (v !== undefined && v !== null) o[k] = v; };
  S('type', n.t); if (n.hidden) o.hidden = true;
  if (!root) { S('x', n.b[0]); S('y', n.b[1]); S('width', n.b[2]); S('height', n.b[3]); } else if (n.abs) { S('width', n.abs[2]); S('height', n.abs[3]); }
  const l = n.layout;
  if (l) {
    S('layout.direction', DIR[l.mode] || l.mode); S('layout.padding', l.pad.join(' ')); S('layout.gap', l.main === 'SPACE_BETWEEN' ? 'auto' : l.gap);
    S('layout.justify', l.main.toLowerCase()); S('layout.align', l.cross.toLowerCase());
    if (l.wrap) S('layout.wrap', l.crossGap ?? true); if (l.reverseZ) S('layout.reverseZ', true); if (l.strokesInLayout) S('layout.strokesInLayout', true);
  }
  if (n.sz) S('sizing', n.sz.join(' ').toLowerCase()); if (n.absolute) o.absolute = true; if (n.cons) S('constraints', n.cons.join(' ').toLowerCase());
  for (const k of ['minWidth', 'maxWidth', 'minHeight', 'maxHeight']) S(k, n[k]);
  S('rotation', n.rot); if (n.flip) o.mirrored = true; if (n.op !== undefined) S('opacity', n.op + (b.opacity ? ` (${vt(b.opacity, n.op)})` : '')); S('blend', n.blend); S('mask', n.mask); if (n.clip) o.clip = true;
  if (n.r !== undefined) {
    const arr = Array.isArray(n.r), v = arr ? n.r.join(' ') : n.r;
    const tk = [...new Set(['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius', 'cornerRadius'].map(k => b[k]).filter(Boolean))].map(i => vt(i, v));
    if (!arr) tk.forEach(t => { if (t.startsWith('md.')) usedShape[t] = n.r; }); S('shape', tk.length ? `${tk.join(' ')} (${v})` : v >= 100 ? `full (${v})` : v);
  }
  S('shape.smoothing', n.smooth); S('fill', paint(n.f));
  if (n.s) { S('stroke', paint(n.s)); S('stroke.width', Array.isArray(n.sw) ? n.sw.join(' ') : n.sw); S('stroke.align', n.sa.toLowerCase()); if (n.dash) S('stroke.dash', n.dash.join(' ')); if (n.cap) S('stroke.cap', n.cap.toLowerCase()); }
  if (n.fx) {
    const css = n.fx.map(e => e.t.includes('SHADOW') ? `${e.t === 'INNER_SHADOW' ? 'inset ' : ''}${e.x || 0}px ${e.y || 0}px ${e.r}px ${e.s || 0}px ${e.c}` : `${e.t.toLowerCase()}(${e.r}px)`).join(', ');
    const e = FXN[n.es] || elevation(n.fx) || null; if (e) usedFx[e] ??= css; S('elevation', e || css);
  }
  if (n.text) {
    const t = n.text; S('text', t.s); S('typography', typo(n) || (t.size === 'mixed' ? 'mixed' : `${t.font} ${t.size}/${t.lh} tracking ${t.ls}`));
    if (t.runs) S('text.runs', t.runs.map(r => ({ text: r.s, font: r.font, size: r.size, color: paint(r.f) })));
    if (t.ha) S('text.align', t.ha.toLowerCase()); if (t.va) S('text.valign', t.va.toLowerCase()); if (t.auto) S('text.autosize', t.auto.toLowerCase());
    if (t.ellipsis) S('text.maxLines', t.maxLines || 1); S('text.case', t.case); S('text.decoration', t.deco);
  }
  S('arc', n.arc); S('path.fill', n.geo); S('path.stroke', n.sgeo); if (n.pathMissing && n.t !== 'LINE') o.pathMissing = true;
  if (n.icon) { S('icon', iconFile.get(n.mc) || n.icon); S('icon.color', paint(n.tint)); }
  else if (n.t === 'INSTANCE') { S('component', comp(n)); const p = cleanProps(n.props); if (Object.keys(p).length) S('component.props', p); }
  if (n.exposed) o.exposed = true; if (n.refs) S('bindings', Object.fromEntries(Object.entries(n.refs).map(([k, v]) => [k, v.split('#')[0]])));
  return o;
}
function tree(v) { // -> ordered [{path, n, root, inC, d}]; inC = inside a nested component instance
  const out = [];
  const rec = (n, p, root, inC, d) => {
    out.push({ path: p, n, root, inC, d }); const cnt = {};
    (n.ch || []).forEach(c => { const nm = c.n.replace(/[/#]/g, '-').trim() || c.t.toLowerCase(); const k = (cnt[nm] = (cnt[nm] || 0) + 1); rec(c, (root ? '' : p + '/') + nm + (k > 1 ? '#' + k : ''), false, inC || (n.t === 'INSTANCE' && !root), d + 1); });
  };
  rec(v, 'root', true, false, 0); return out;
}
const pop = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
// Smallest set of variant axes that fully determines a value across all variants.
function factor(vals, vps, axes) {
  const js = vals.map(v => JSON.stringify(v ?? null)); if (js.every(x => x === js[0])) return { v: vals[0] };
  const subs = [...Array(1 << axes.length).keys()].slice(1).sort((a, b) => pop(a) - pop(b) || a - b);
  for (const m of subs) {
    const ax = axes.filter((_, i) => m >> i & 1), map = new Map(); let ok = true;
    for (let i = 0; i < vals.length && ok; i++) { const k = ax.map(a => vps[i][a]).join(' | '); if (!map.has(k)) map.set(k, i); else if (js[map.get(k)] !== js[i]) ok = false; }
    if (ok) return { by: ax, values: Object.fromEntries([...map].map(([k, i]) => [k, vals[i] ?? null])) };
  }
  return { by: ['$variant'], values: Object.fromEntries(vals.map((v, i) => [i, v ?? null])) };
}
const VIS = /^(fill|stroke|stroke\.width|shape|elevation|typography|opacity|icon\.color|height|width|minWidth|maxWidth|minHeight|maxHeight|layout\.padding|layout\.gap)$/;
const md = s => String(s).replace(/\|/g, '\\|').replace(/\n+/g, ' ');

// ---------- write components ----------
const cov = new Set(); let nSpec = 0, lossErr = 0; const index = [];
for (const p of pages) {
  const dir = path.join(D, 'components', slug(p.name)), used = {}, sets = [];
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f !== 'renders') retry(() => fs.rmSync(path.join(dir, f), { recursive: true }));
  for (const c of p.comps) {
    let s = slug(c.name); if (used[s]) s += '-' + (++used[s]); else used[s] = 1;
    const bb = /building\s*blocks?|^\./i.test(c.name), isSet = c.type === 'COMPONENT_SET';
    const axes = isSet ? Object.keys(c.props).filter(k => c.props[k].type === 'VARIANT') : [];
    const vps = c.variants.map(v => v.vp || {}), T = c.variants.map(tree), paths = [], seen = new Map();
    T.forEach(t => { let last = -1; for (const e of t) { if (!seen.has(e.path)) { paths.splice(++last, 0, e.path); seen.set(e.path, e); } else last = paths.indexOf(e.path); } });
    const FL = T.map(t => new Map(t.map(e => [e.path, flat(e.n, e.root)]))), parts = {}, tokens = {};
    for (const pt of paths) {
      const rows = FL.map(m => m.get(pt)), keys = [...new Set(rows.flatMap(r => r ? Object.keys(r) : []))], o = parts[pt] = {};
      for (const k of keys) { const f = factor(rows.map(r => r?.[k]), vps, axes); o[k] = f.by ? f : f.v; }
      if (!seen.get(pt).inC) for (const k of keys) if (VIS.test(k) && !(/^(width|height)$/.test(k) && rows.some(r => r?.type === 'TEXT'))) (tokens[pt] ??= {})[k] = o[k];
      // Check that the factored form reproduces every variant exactly.
      rows.forEach((r, i) => { for (const k of keys) { const f = o[k], val = f?.by && f.values ? f.values[f.by[0] === '$variant' ? i : f.by.map(a => vps[i][a]).join(' | ')] : f; if (JSON.stringify(val ?? null) !== JSON.stringify(r?.[k] ?? null)) lossErr++; } });
    }
    const def = isSet ? Math.max(0, c.variants.findIndex(v => axes.every(a => v.vp[a] === c.props[a].defaultValue))) : 0;
    const motion = new Set(), idx = new Map(c.variants.map(v => [v.id, v]));
    c.variants.forEach(v => (v.react || []).forEach(r => r.do.forEach(a => {
      const to = a && idx.get(a.to); if (!to || !v.vp) return;
      const ch = axes.filter(x => v.vp[x] !== to.vp[x]).map(x => `${x}: ${v.vp[x]} → ${to.vp[x]}`).join(', '); if (!ch) return;
      const t = a.tr, ez = t?.ease?.easingFunctionCubicBezier;
      motion.add([r.on.replace(/:0\.001.*/, ' (immediately)').toLowerCase().replace(/_/g, ' '), ch, t ? Math.round(t.dur * 1000) + 'ms' : 'instant', t ? (ez ? `cubic-bezier(${[ez.x1, ez.y1, ez.x2, ez.y2].map(x => +x.toFixed(2)).join(', ')})` : t.ease.type.toLowerCase().replace(/_/g, '-')) : ''].join(' | '));
    })));
    const props = Object.fromEntries(Object.entries(c.props || {}).map(([k, v]) => [k.split('#')[0], { type: v.type, default: v.type === 'INSTANCE_SWAP' ? (reg[v.defaultValue]?.set || v.defaultValue) : v.defaultValue, ...(v.variantOptions ? { options: v.variantOptions } : {}) }]));
    const spec = { name: c.name, figma: { id: c.id, key: c.key, type: c.type, url: url(c.id) }, section: c.sectionName || undefined, description: c.desc, docs: c.docs?.map(d => d.trim()), props, axes, defaultVariant: c.variants[def].vp, variants: c.variants.map(v => ({ id: v.id, ...(v.vp ? { values: v.vp } : {}), size: v.abs ? v.abs.slice(2) : null })), motion: [...motion], parts };
    W(path.join(dir, 'specs', s + '.spec.json'), spec);
    W(path.join(dir, 'tokens', s + '.tokens.json'), { component: c.name, figmaId: c.id, axes, parts: tokens });
    const png = path.join(raw, 'renders', c.id.replace(':', '_') + '.png'), hasPng = fs.existsSync(png) && (h => h.length > 24 && (h.readUInt32BE(16) > 1 || h.readUInt32BE(20) > 1))(fs.readFileSync(png)); // true Figma render from the plugin; an empty node exports as 1x1
    if (hasPng) { fs.mkdirSync(path.join(dir, 'renders'), { recursive: true }); retry(() => fs.copyFileSync(png, path.join(dir, 'renders', s + '.png'))); }
    const tag = c.sectionName + ' ' + c.name;
    sets.push({ c, s, bb, hasPng, spec, tokens, axes, T, def, base: /baseline|baseilne/i.test(tag), depr: /deprecated/i.test(tag) }); cov.add(c.id); nSpec++;
  }
  // ---------- README per page ----------
  const kind = x => (x.depr ? 'deprecated' : x.base ? 'baseline (superseded)' : 'current') + (x.bb ? ' building block' : '');
  const rk = x => (x.bb ? 4 : 0) + (x.depr ? 2 : 0) + (x.base ? 1 : 0); sets.sort((a, b) => rk(a) - rk(b));
  let o = `# ${p.name}\n\nFigma page: [${p.name}](${url(p.id)}) · ${p.comps.length} components · ${p.comps.reduce((a, c) => a + c.variants.length, 0)} variants\n\n`;
  o += '| Component | Status | Variants | Spec | Tokens |\n|---|---|---|---|---|\n' + sets.map(x => `| [${md(x.c.name)}](#${x.s}) | ${kind(x)} | ${x.c.variants.length} | [spec](specs/${x.s}.spec.json) | [tokens](tokens/${x.s}.tokens.json) |`).join('\n') + '\n';
  for (const x of sets) {
    const { c, spec, tokens } = x;
    index.push({ page: p.name, dir: `components/${slug(p.name)}`, slug: x.s, name: c.name, status: kind(x), variants: c.variants.length, figmaId: c.id });
    o += `\n<a id="${x.s}"></a>\n\n## ${c.name}\n\n${c.desc ? c.desc.trim() + '\n\n' : ''}[Figma](${url(c.id)})${(c.docs || []).map(d => ` · [Guidelines](${d.trim()})`).join('')}\n\n![${c.name}](renders/${x.s}.png)\n\n${x.hasPng ? '' : 'Light image redrawn from the spec, because Figma exported this one empty. '}[Dark, redrawn](renders/${x.s}.dark.png)\n\n`;
    const pr = Object.entries(spec.props);
    if (pr.length) o += '### Properties\n\n| Property | Type | Default | Options |\n|---|---|---|---|\n' + pr.map(([k, v]) => `| ${md(k)} | ${v.type.toLowerCase()} | ${md(typeof v.default === 'object' ? JSON.stringify(v.default) : v.default ?? '')} | ${(v.options || []).map(md).join(', ')} |`).join('\n') + '\n\n';
    const A = x.T[x.def].filter(e => !e.inC), lim = 60, vp = c.variants[x.def].vp;
    o += `### Anatomy\n\nDefault variant${vp ? ` (${Object.entries(vp).map(([k, v]) => k + '=' + v).join(', ')})` : ''}, sizes are width × height.\n\n\`\`\`text\n` + A.slice(0, lim).map(e => {
      const f = flat(e.n, e.root);
      return '  '.repeat(e.d) + (e.root ? c.name : e.n.n) + ` ${f.width}×${f.height}` + (f.icon ? ` icon:${f.icon}` : f.component ? ` → ${f.component.ref}` : '') + (f.text ? ` "${f.text.slice(0, 40).replace(/\n/g, ' ')}"` : '') + (f['layout.direction'] ? ` [${f['layout.direction']}, padding ${f['layout.padding']}, gap ${f['layout.gap']}]` : '') + (f.hidden ? ' (hidden)' : '');
    }).join('\n') + (A.length > lim ? `\n… ${A.length - lim} more, see spec` : '') + '\n```\n\n';
    const rows = [];
    for (const pt in tokens) for (const k in tokens[pt]) {
      const v = tokens[pt][k];
      if (/^(width|height)$/.test(k) && pt !== 'root' && !v?.by && !/icon|container|handle|indicator|layer|avatar|divider/i.test(pt.split('/').pop())) continue;
      if ((k === 'layout.gap' && v === 0) || (k === 'layout.padding' && v === '0 0 0 0')) continue;
      if (!v?.by) { rows.push([pt, k, '', `\`${v}\``]); continue; }
      const g = new Map(); for (const [a, b] of Object.entries(v.values)) { const t = b === null ? 'none' : typeof b === 'object' ? JSON.stringify(b) : String(b); g.set(t, [...(g.get(t) || []), a]); }
      rows.push([pt, k, v.by.join(' × '), g.size > 8 ? `${g.size} values, see tokens file` : [...g].map(([val, ks]) => `\`${val}\`: ${ks.length > 6 ? ks.length + ' combinations' : ks.join('; ')}`).join('<br>')]);
    }
    if (rows.length) o += '### Design tokens\n\n| Part | Property | Varies by | Value |\n|---|---|---|---|\n' + rows.slice(0, 80).map(r => `| ${md(r[0])} | ${r[1]} | ${r[2]} | ${md(r[3])} |`).join('\n') + (rows.length > 80 ? `\n\n${rows.length - 80} more rows in [tokens/${x.s}.tokens.json](tokens/${x.s}.tokens.json).` : '') + '\n\n';
    if (spec.motion.length) o += '### Motion\n\n| Trigger | Change | Duration | Easing |\n|---|---|---|---|\n' + spec.motion.slice(0, 40).map(m => `| ${m} |`).join('\n') + (spec.motion.length > 40 ? `\n\n${spec.motion.length - 40} more in the spec.` : '') + '\n';
  }
  W(path.join(dir, 'README.md'), o);
}

// ---------- foundations ----------
const TD = path.join(D, 'tokens'), css = [], dtcg = {};
const setPath = (t, v) => { const k = t.split('.'); let o = dtcg; k.slice(0, -1).forEach(x => { o = o[x] ??= {}; }); o[k.at(-1)] = v; };
const dash = t => '--' + t.replace(/[^\w-]+/g, '-');
let CM = colors;
if (F) {
  const c = F.collections.find(x => x.name === 'M3'), by = Object.fromEntries(F.collections.flatMap(x => x.vars.map(v => [v.id, v])));
  const rs = (v, i) => v?.ref ? rs(by[v.ref].values[i] ?? by[v.ref].values[0], i) : v;
  CM = { modes: c.modes, vars: c.vars.filter(v => v.type === 'COLOR').map(v => ({ id: v.id, name: v.name, values: v.values.map(rs) })) };
}
if (CM) {
  const base = CM.vars.filter(v => v.name.startsWith('Schemes/')), L = CM.modes.indexOf('Light'), K = CM.modes.indexOf('Dark');
  const table = vs => Object.fromEntries(vs.map(v => [varToken(v.name), Object.fromEntries(CM.modes.map((m, i) => [m, v.values[i]]))]));
  W(path.join(TD, 'color.json'), { source: 'Figma variable collection "M3"', modes: CM.modes, tokens: table(base) });
  W(path.join(TD, 'state-layers.json'), { note: 'A role colour at 8%, 10% or 16% opacity. In CSS, prefer color-mix(in srgb, var(--role) 8%, transparent).', modes: CM.modes, tokens: table(CM.vars.filter(v => v.name.startsWith('State Layers/'))) });
  const block = (sel, i) => `${sel} {\n${base.map(v => `  ${dash(varToken(v.name))}: ${v.values[i]};`).join('\n')}\n}`;
  css.push(block(':root', L), `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-theme])', K)}\n}`, ...CM.modes.map((m, i) => block(`[data-theme="${slug(m)}"]`, i)));
  base.forEach(v => setPath(varToken(v.name), { $type: 'color', $value: v.values[L], $extensions: { figmaVariable: v.name, dark: v.values[K] } }));
}
if (F) { // full scales, not only the values the components happen to use
  const by = Object.fromEntries(F.collections.flatMap(x => x.vars.map(v => [v.id, v]))), W8 = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
  for (const s of F.textStyles) usedText[styles[s.id].token] = { family: s.font.family, weight: s.font.variationSettings?.wght || W8[s.font.style], size: s.size, lineHeight: s.lh.value, tracking: s.ls.value, figmaStyle: s.name, variables: Object.fromEntries(Object.entries(s.bv).map(([k, v]) => [k, by[v]?.name || v])) };
  for (const c of F.collections) for (const v of c.vars) if (v.name.startsWith('Corner/')) usedShape[varToken(v.name)] = v.values[0];
  for (const s of F.effectStyles) usedFx[FXN[s.id]] = s.fx.map(e => `${e.x || 0}px ${e.y || 0}px ${e.r}px ${e.s || 0}px ${e.c}`).join(', ');
  const st = Object.fromEntries(F.collections.flatMap(c => c.vars).filter(v => / state layer opacity$/.test(v.name)).map(v => [varToken(v.name), v.values[0] / 100]));
  W(path.join(TD, 'state.json'), st); for (const [t, v] of Object.entries(st)) setPath(t, { $type: 'number', $value: v });
  for (const [f, n] of [['layout.json', 'UI Specs'], ['devices.json', 'Devices']]) { const c = F.collections.find(x => x.name === n); if (c) W(path.join(TD, f), { source: `Figma variable collection "${n}"`, modes: c.modes, values: Object.fromEntries(c.vars.map(v => [v.name, c.modes.length === 1 ? v.values[0] : Object.fromEntries(c.modes.map((m, i) => [m, v.values[i]]))])) }); }
  css.push(`:root {\n${Object.entries(st).map(([t, v]) => `  ${dash(t)}: ${v};`).join('\n')}\n}`);
}
const sc = [], rank = t => TS.findIndex(s => t.includes(s[0]));
for (const [t, v] of Object.entries(usedText).sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].length - b[0].length)) {
  sc.push(`  ${dash(t)}: ${v.weight} ${v.size / 16}rem/${v.lineHeight / 16}rem ${v.family}, sans-serif;`, `  ${dash(t)}-tracking: ${+(v.tracking / 16).toFixed(5)}rem;`);
  setPath(t, { $type: 'typography', $value: { fontFamily: v.family, fontWeight: v.weight, fontSize: v.size + 'px', lineHeight: v.lineHeight + 'px', letterSpacing: v.tracking + 'px' } });
}
for (const [t, v] of Object.entries(usedShape)) { sc.push(`  ${dash(t)}: ${v}px;`); setPath(t, { $type: 'dimension', $value: v + 'px' }); }
for (const [t, v] of Object.entries(usedFx)) { sc.push(`  ${dash(t)}: ${v};`); setPath(t, { $type: 'shadow', $value: v }); }
css.push(`:root {\n${sc.join('\n')}\n}`);
W(path.join(TD, 'tokens.css'), '/* Generated by design/_tools/build.mjs from Figma variables. Do not edit. */\n' + css.join('\n\n') + '\n');
W(path.join(TD, 'tokens.dtcg.json'), dtcg); W(path.join(TD, 'typography.json'), usedText); W(path.join(TD, 'shape.json'), usedShape); W(path.join(TD, 'elevation.json'), usedFx);
if (F) W(path.join(TD, 'figma-variables.json'), F);
W(path.join(TD, 'unresolved-variables.json'), Object.fromEntries(Object.entries(unresolved).map(([k, v]) => [k, [...v]])));
W(path.join(D, '_data/index.json'), index);
W(path.join(D, '_data/coverage.json'), inv.map(p => { const got = p.components.filter(c => cov.has(c.id)).length; return { page: p.page, id: p.id, extracted: got, total: p.components.length, variants: p.components.reduce((a, c) => a + c.variants, 0), ...(p.note ? { note: p.note } : {}), status: !p.components.length ? (vec?.icons?.length ? 'complete, as SVG files in icons/' : 'missing') : got === 0 ? 'missing' : got === p.components.length ? 'complete' : 'partial' }; }));
console.log({ specs: nSpec, lossErr, text: Object.keys(usedText).length, shape: usedShape, fx: Object.keys(usedFx), unresolved: Object.keys(unresolved) });
