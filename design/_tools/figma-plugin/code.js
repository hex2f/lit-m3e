// Runs INSIDE Figma (Plugin API, read-only) through the Figma MCP `use_figma` tool.
// Serialises pages / foundations to JSON, compresses (LZ77 + adaptive range coder) and returns
// one base64 slice per call, because use_figma caps a return value at 64 KB.
// Usage: append `return await run({pages:[...]}, chunkIndex)`.
const r2 = x => Math.round(x * 100) / 100;
const h2 = x => Math.round(x * 255).toString(16).padStart(2, '0');
const hex = c => '#' + h2(c.r) + h2(c.g) + h2(c.b) + (c.a !== undefined && c.a < 1 ? h2(c.a) : '');
const vid = a => a && a.id ? a.id.replace('VariableID:', '') : undefined;
const mixed = figma.mixed;
const G = [], Gi = new Map(), M = {}; let iconPage = '55594:2483';
const geo = d => { if (!Gi.has(d)) { Gi.set(d, G.length); G.push(d); } return Gi.get(d); };
function paints(ps) {
  if (ps === mixed) return 'mixed';
  if (!ps) return undefined;
  const out = [];
  for (const p of ps) {
    if (p.visible === false) continue;
    const o = {};
    if (p.type === 'SOLID') { o.c = hex(p.color); const v = vid(p.boundVariables && p.boundVariables.color); if (v) o.v = v; }
    else if (p.type.startsWith('GRADIENT')) { o.g = p.type; o.stops = p.gradientStops.map(s => { const q = { p: r2(s.position), c: hex(s.color) }; const v = vid(s.boundVariables && s.boundVariables.color); if (v) q.v = v; return q; }); o.m = p.gradientTransform.map(r => r.map(r2)); }
    else { o.img = p.imageHash || p.type; o.mode = p.scaleMode; }
    if (p.opacity !== undefined && p.opacity < 1) o.o = r2(p.opacity);
    if (p.blendMode && p.blendMode !== 'NORMAL') o.blend = p.blendMode;
    out.push(o);
  }
  return out.length ? out : undefined;
}
function effects(es) {
  const out = [];
  for (const e of es || []) {
    if (e.visible === false) continue;
    const o = { t: e.type, r: r2(e.radius || 0) };
    if (e.offset) { o.x = r2(e.offset.x); o.y = r2(e.offset.y); }
    if (e.spread) o.s = r2(e.spread);
    if (e.color) o.c = hex(e.color);
    const b = e.boundVariables || {}; for (const k in b) (o.bv = o.bv || {})[k] = vid(b[k]);
    out.push(o);
  }
  return out.length ? out : undefined;
}
function text(n) {
  const o = { s: n.characters };
  const g = k => n[k] === mixed ? 'mixed' : n[k];
  const f = g('fontName'); o.font = f === 'mixed' ? f : f.family + '/' + f.style;
  o.size = g('fontSize'); o.weight = g('fontWeight');
  const u = v => v === 'mixed' ? v : v.unit === 'AUTO' ? 'auto' : v.unit === 'PERCENT' ? r2(v.value) + '%' : r2(v.value);
  o.lh = u(g('lineHeight')); o.ls = u(g('letterSpacing'));
  if (n.textAlignHorizontal !== 'LEFT') o.ha = n.textAlignHorizontal;
  if (n.textAlignVertical !== 'TOP') o.va = n.textAlignVertical;
  if (n.textAutoResize !== 'NONE') o.auto = n.textAutoResize;
  if (n.textTruncation === 'ENDING') { o.ellipsis = true; if (n.maxLines) o.maxLines = n.maxLines; }
  if (g('textCase') !== 'ORIGINAL') o.case = g('textCase');
  if (g('textDecoration') !== 'NONE') o.deco = g('textDecoration');
  const ts = g('textStyleId'); if (ts) o.style = ts;
  if (n.fontSize === mixed || n.fills === mixed || ts === 'mixed') {
    o.runs = n.getStyledTextSegments(['fontName', 'fontSize', 'fills', 'textStyleId']).map(s => ({ s: s.characters, font: s.fontName.family + '/' + s.fontName.style, size: s.fontSize, f: paints(s.fills), style: s.textStyleId || undefined }));
  }
  return o;
}
async function mainRef(n) {
  const m = await n.getMainComponentAsync(); if (!m) return null;
  if (!M[m.id]) {
    const set = m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent : null;
    let p = m; while (p && p.type !== 'PAGE') p = p.parent;
    M[m.id] = { name: m.name, key: m.key, set: set ? set.id : undefined, setName: set ? set.name : undefined, page: p ? p.id : undefined, remote: m.remote || undefined };
  }
  return m.id;
}
async function ser(n, root, inIcon) {
  const o = { n: n.name, t: n.type };
  const p = n.parent, grp = p && (p.type === 'GROUP' || p.type === 'BOOLEAN_OPERATION');
  if (!root) o.b = [r2(n.x - (grp ? p.x : 0)), r2(n.y - (grp ? p.y : 0)), r2(n.width), r2(n.height)];
  else { const a = n.absoluteBoundingBox; o.abs = a ? [a.x, a.y, a.width, a.height].map(r2) : null; }
  if (n.visible === false) o.hidden = true;
  if (n.rotation) o.rot = r2(n.rotation);
  const m = n.relativeTransform; if (m && m[0][0] * m[1][1] - m[0][1] * m[1][0] < 0) o.flip = true; // mirrored
  if (n.opacity !== undefined && n.opacity < 1) o.op = Math.round(n.opacity * 1000) / 1000;
  if (n.blendMode && n.blendMode !== 'PASS_THROUGH' && n.blendMode !== 'NORMAL') o.blend = n.blendMode;
  if (n.isMask) o.mask = n.maskType || true;
  if (n.clipsContent) o.clip = true;
  if (n.layoutMode && n.layoutMode !== 'NONE') {
    const l = o.layout = { mode: n.layoutMode, pad: [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map(r2), gap: r2(n.itemSpacing), main: n.primaryAxisAlignItems, cross: n.counterAxisAlignItems };
    if (n.layoutWrap === 'WRAP') { l.wrap = true; l.crossGap = n.counterAxisSpacing; }
    if (n.itemReverseZIndex) l.reverseZ = true;
    if (n.strokesIncludedInLayout) l.strokesInLayout = true;
  }
  const pl = p && p.layoutMode && p.layoutMode !== 'NONE';
  if (o.layout || pl) o.sz = [n.layoutSizingHorizontal, n.layoutSizingVertical];
  if (n.layoutPositioning === 'ABSOLUTE') o.absolute = true;
  if (n.constraints && (!pl || o.absolute) && !root && !inIcon) o.cons = [n.constraints.horizontal, n.constraints.vertical];
  for (const k of ['minWidth', 'maxWidth', 'minHeight', 'maxHeight']) if (n[k]) o[k] = r2(n[k]);
  if ('topLeftRadius' in n) { const c = [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius].map(r2); if (c.some(x => x)) o.r = c.every(x => x === c[0]) ? c[0] : c; }
  else if (typeof n.cornerRadius === 'number' && n.cornerRadius) o.r = r2(n.cornerRadius);
  if (n.cornerSmoothing) o.smooth = r2(n.cornerSmoothing);
  if ('fills' in n) { const f = paints(n.fills); if (f) o.f = f; if (n.fillStyleId && n.fillStyleId !== mixed && f) o.fs = n.fillStyleId; }
  if ('strokes' in n && n.strokes.length) {
    const s = paints(n.strokes);
    if (s) {
      o.s = s; if (n.strokeStyleId) o.ss = n.strokeStyleId;
      o.sw = n.strokeWeight === mixed ? [n.strokeTopWeight, n.strokeRightWeight, n.strokeBottomWeight, n.strokeLeftWeight].map(r2) : r2(n.strokeWeight);
      o.sa = n.strokeAlign; if (n.dashPattern && n.dashPattern.length) o.dash = n.dashPattern;
      if (n.strokeCap && n.strokeCap !== mixed && n.strokeCap !== 'NONE') o.cap = n.strokeCap;
    }
  }
  const e = effects(n.effects); if (e) { o.fx = e; if (n.effectStyleId) o.es = n.effectStyleId; }
  const bv = n.boundVariables || {};
  for (const k in bv) { if (k === 'fills' || k === 'strokes' || k === 'effects') continue; const v = Array.isArray(bv[k]) ? bv[k].map(vid) : k === 'componentProperties' ? undefined : vid(bv[k]); if (v) (o.bv = o.bv || {})[k] = Array.isArray(v) && v.length === 1 ? v[0] : v; }
  const ref = n.componentPropertyReferences; if (ref && Object.keys(ref).length) o.refs = ref;
  if (n.type === 'TEXT') o.text = text(n);
  if (n.type === 'ELLIPSE' && n.arcData && (n.arcData.innerRadius || Math.abs(n.arcData.endingAngle - n.arcData.startingAngle) < 6.28)) o.arc = [n.arcData.startingAngle, n.arcData.endingAngle, n.arcData.innerRadius].map(x => Math.round(x * 1e4) / 1e4);
  if (n.reactions && n.reactions.length) o.react = n.reactions.map(r => ({ on: r.trigger && (r.trigger.type + (r.trigger.delay ? ':' + r.trigger.delay : '') + (r.trigger.timeout ? ':' + r.trigger.timeout : '')), do: (r.actions || []).map(a => a && ({ type: a.type, nav: a.navigation, to: a.destinationId, tr: a.transition && { type: a.transition.type, dur: a.transition.duration, ease: a.transition.easing } })) }));
  if (n.type === 'INSTANCE') {
    o.mc = await mainRef(n);
    const cp = n.componentProperties; o.props = {}; for (const k in cp) o.props[k] = cp[k].value;
    if (n.isExposedInstance) o.exposed = true;
    if (o.mc && M[o.mc].page === iconPage) { inIcon = true; o.icon = M[o.mc].name; }
  }
  if (!inIcon && (n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION' || n.type === 'STAR' || n.type === 'POLYGON' || n.type === 'LINE')) {
    if (o.f && n.fillGeometry && n.fillGeometry.length) o.geo = n.fillGeometry.map(g => geo(g.data));
    if (o.s && n.strokeGeometry && n.strokeGeometry.length) o.sgeo = n.strokeGeometry.map(g => geo(g.data));
  }
  if (n.children && n.type !== 'BOOLEAN_OPERATION') {
    if (inIcon && n.type === 'INSTANCE') { // icons: keep only the tint
      const v = n.findOne(c => 'fills' in c && c.type !== 'FRAME' && c.type !== 'GROUP' && Array.isArray(c.fills) && c.fills.some(f => f.visible !== false)); if (v) { o.tint = paints(v.fills); if (v.fillStyleId && v.fillStyleId !== mixed) o.tintStyle = v.fillStyleId; }
    } else { const ch = []; for (const c of n.children) ch.push(await ser(c, false, inIcon)); if (ch.length) o.ch = ch; }
  }
  return o;
}
async function page(id) {
  const p = await figma.getNodeByIdAsync(id); await p.loadAsync();
  const tops = p.findAllWithCriteria({ types: ['COMPONENT', 'COMPONENT_SET'] }).filter(n => n.parent.type !== 'COMPONENT_SET');
  const comps = [];
  for (const c of tops) {
    let sec = c; while (sec.parent.type !== 'PAGE') sec = sec.parent;
    const a = c.absoluteBoundingBox;
    const o = { id: c.id, key: c.key, name: c.name, type: c.type, section: sec.id, sectionName: sec.name, desc: c.description || undefined, docs: c.documentationLinks.length ? c.documentationLinks.map(d => d.uri) : undefined, props: c.componentPropertyDefinitions, abs: [a.x, a.y, a.width, a.height].map(r2) };
    if (c.type === 'COMPONENT_SET') { o.variants = []; for (const v of c.children) { if (v.type !== 'COMPONENT') continue; const s = await ser(v, true); s.id = v.id; s.vp = v.variantProperties; o.variants.push(s); } }
    else { const s = await ser(c, true); s.id = c.id; o.variants = [s]; }
    comps.push(o);
  }
  // Free text on the page (headings, usage notes) that is not part of a component or instance.
  const docs = []; const walk = n => { if (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET' || n.type === 'INSTANCE') return; if (n.type === 'TEXT') { const a = n.absoluteBoundingBox; if (a && n.visible) docs.push({ s: n.characters, size: n.fontSize === mixed ? 0 : n.fontSize, x: r2(a.x), y: r2(a.y) }); } else if (n.children) n.children.forEach(walk); }; p.children.forEach(walk);
  return { id: p.id, name: p.name, sections: p.children.map(s => ({ id: s.id, name: s.name, type: s.type, abs: s.absoluteBoundingBox && [s.absoluteBoundingBox.x, s.absoluteBoundingBox.y, s.absoluteBoundingBox.width, s.absoluteBoundingBox.height].map(r2) })), docs, comps };
}
async function foundations() {
  const val = v => v && v.type === 'VARIABLE_ALIAS' ? { ref: vid(v) } : v && typeof v === 'object' && 'r' in v ? hex(v) : typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v;
  const cols = [];
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) {
    const vars = [];
    for (const id of c.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); vars.push({ id: vid(v), name: v.name, type: v.resolvedType, desc: v.description || undefined, scopes: v.scopes, syntax: v.codeSyntax, values: c.modes.map(m => val(v.valuesByMode[m.modeId])) }); }
    cols.push({ id: c.id, name: c.name, modes: c.modes.map(m => m.name), vars });
  }
  const tx = (await figma.getLocalTextStylesAsync()).map(s => { const b = {}; for (const k in s.boundVariables || {}) b[k] = vid(s.boundVariables[k]); return { id: s.id, name: s.name, desc: s.description || undefined, font: s.fontName, size: s.fontSize, lh: s.lineHeight, ls: s.letterSpacing, case: s.textCase, bv: b }; });
  const fx = (await figma.getLocalEffectStylesAsync()).map(s => ({ id: s.id, name: s.name, desc: s.description || undefined, fx: effects(s.effects) }));
  const pt = (await figma.getLocalPaintStylesAsync()).map(s => ({ id: s.id, name: s.name, desc: s.description || undefined, f: paints(s.paints) }));
  return { collections: cols, textStyles: tx, effectStyles: fx, paintStyles: pt };
}
async function svgs(pageId, names) {
  const p = await figma.getNodeByIdAsync(pageId); await p.loadAsync(); const out = [];
  for (const c of p.findAllWithCriteria({ types: ['COMPONENT'] })) out.push({ id: c.id, name: c.name, desc: c.description || undefined, w: r2(c.width), h: r2(c.height), paths: c.findAll(n => 'fillGeometry' in n && n.visible && (n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION' || n.type === 'ELLIPSE' || n.type === 'RECTANGLE' || n.type === 'STAR' || n.type === 'POLYGON') && n.parent.type !== 'BOOLEAN_OPERATION' && n.fillGeometry.length).map(n => { const t = n.absoluteTransform, q = c.absoluteTransform; return { m: [t[0][0], t[1][0], t[0][1], t[1][1], t[0][2] - q[0][2], t[1][2] - q[1][2]].map(x => Math.round(x * 1e4) / 1e4), d: n.fillGeometry.map(g => g.data), rule: n.fillGeometry[0].windingRule, w: r2(n.width), h: r2(n.height) }; }) });
  return out;
}
function pack(str) {
  const s = unescape(encodeURIComponent(str)), N = s.length, B = new Uint8Array(N); for (let i = 0; i < N; i++) B[i] = s.charCodeAt(i);
  const out = []; let low = 0, range = 0xFFFFFFFF, cache = 0, cs = 1;
  const shift = () => { if (low < 0xFF000000 || low >= 4294967296) { const cy = low >= 4294967296 ? 1 : 0; let c = cache; do { out.push((c + cy) & 255); c = 255; } while (--cs); cache = (low >>> 24) & 255; } cs++; low = ((low >>> 0) & 0xFFFFFF) * 256; };
  const P = new Uint16Array(65536 + 4096 * 4).fill(1024);
  const bit = (i, b) => { const bd = (range >>> 11) * P[i]; if (!b) { range = bd; P[i] += (2048 - P[i]) >> 5; } else { low += bd; range = (range - bd) >>> 0; P[i] -= P[i] >> 5; } while (range < 16777216) { range = (range << 8) >>> 0; shift(); } };
  const A = 65536; // A+0..3 match flag by state, A+4.. rep flag, A+64 lengths, A+4160 distances
  const tree = (base, n, v) => { let m = 1; for (let i = n - 1; i >= 0; i--) { const b = (v >> i) & 1; bit(base + m, b); m = m * 2 + b; } };
  const num = (base, v) => { const nb = 32 - Math.clz32(v); tree(base, 5, nb); for (let i = nb - 2; i >= 0; i--) bit(base + 32 + nb * 32 + i, (v >>> i) & 1); };
  const H = new Int32Array(1 << 17).fill(-1), prev = new Int32Array(N); const hash = i => (Math.imul(B[i] | B[i + 1] << 8 | B[i + 2] << 16 | B[i + 3] << 24, 2654435761) >>> 15);
  let i = 0, rep = 1, st = 0;
  const ins = j => { if (j + 4 <= N) { const h = hash(j); prev[j] = H[h]; H[h] = j; } };
  while (i < N) {
    let bl = 0, bd = 0;
    if (i >= rep) { let l = 0; while (i + l < N && B[i + l] === B[i + l - rep]) l++; if (l >= 2) { bl = l + 1; bd = rep; } }
    if (i + 4 <= N) { let c = H[hash(i)], k = 48; while (c >= 0 && k--) { if (B[c + bl] === B[i + bl]) { let l = 0; while (i + l < N && B[c + l] === B[i + l]) l++; if (l > bl && l >= 4) { bl = l; bd = i - c; } } c = prev[c]; } }
    if (bd === rep && bl) { let l = 0; while (i + l < N && B[i + l] === B[i + l - rep]) l++; bl = l; }
    if (bl >= 2) { bit(A + st, 1); if (bd === rep) bit(A + 4 + st, 1); else { bit(A + 4 + st, 0); num(A + 4160, bd); rep = bd; } num(A + 64, bl); for (let k = 0; k < bl; k++) ins(i + k); i += bl; st = 1; }
    else { bit(A + st, 0); tree((i ? B[i - 1] : 0) * 256, 8, B[i]); ins(i); i++; st = 0; }
  }
  for (let k = 0; k < 5; k++) shift();
  return { raw: N, bytes: new Uint8Array(out) };
}
async function run(job, chunk) {
  const t0 = Date.now(); const data = {};
  if (job.foundations) data.foundations = await foundations();
  if (job.svgs) data.svgs = await svgs(job.svgs);
  if (job.pages) { data.pages = []; for (const id of job.pages) data.pages.push(await page(id)); data.geo = G; data.mains = M; }
  const k = pack(JSON.stringify(data)); const b64 = figma.base64Encode(k.bytes), SZ = 60000;
  const c = b64.slice(chunk * SZ, (chunk + 1) * SZ);
  // Pad so that every slice is large enough to be spooled to disk instead of the chat.
  return { job: job.name, chunk, chunks: Math.ceil(b64.length / SZ), raw: k.raw, packed: k.bytes.length, ms: Date.now() - t0, data: c, pad: c.length < 50000 ? b64.slice(0, 50000 - c.length) || c : '' };
}

// Plugin entry. code.js = ../extract.figma.js + this file (see build-plugin.mjs). Read-only: never edits the document.
(async () => {
  figma.showUI(__html__, { width: 380, height: 180 });
  const say = t => figma.ui.postMessage({ status: t });
  const file = (name, data) => figma.ui.postMessage({ name, data });
  const failed = [];
  try {
    const all = figma.root.children, icons = all.find(p => p.name === 'Icons'), shape = all.find(p => p.name === 'Shape');
    if (icons) iconPage = icons.id;
    say('Reading variables and styles');
    file('foundations.json', JSON.stringify({ foundations: await foundations() }));
    file('svgs.json', JSON.stringify({ svgs: { icons: icons ? await svgs(icons.id) : [], shapes: shape ? await svgs(shape.id) : [] } }));
    const pages = [];
    for (const p of all) {
      say('Reading ' + p.name); await new Promise(r => setTimeout(r, 10));
      try { pages.push(await page(p.id)); } catch (e) { failed.push(p.name + ': ' + e.message); }
    }
    file('pages.json', JSON.stringify({ pages, geo: G, mains: M }));
    const list = pages.filter(p => p.name !== 'Icons').flatMap(p => p.comps.map(c => [p.name, c]));
    for (let i = 0; i < list.length; i++) {
      const [pn, c] = list[i]; say(`Rendering ${i + 1}/${list.length}: ${pn} / ${c.name}`);
      try {
        const n = await figma.getNodeByIdAsync(c.id), s = Math.min(2, 8000 / Math.max(n.width, n.height));
        file('renders/' + c.id.replace(':', '_') + '.png', await n.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: s } }));
      } catch (e) { failed.push(c.name + ': ' + e.message); }
    }
    if (failed.length) file('failed.txt', failed.join('\n'));
    figma.ui.postMessage({ done: true, failed: failed.length });
  } catch (e) { say('Failed: ' + e.message); }
})();
