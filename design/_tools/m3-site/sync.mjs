// node design/_tools/m3-site/sync.mjs <cacheDir> <nodeModulesDir> [--media]
// Copies the text, token tables and (with --media) the images and videos of m3.material.io into design/guidelines.
//   guidelines/full/    complete page text and media. Google's content, so it is git-ignored: run this to recreate it.
//   guidelines/tokens/  component and system token values, committed.
// Downloads are cached in <cacheDir> and can be resumed. Needs turndown and @joplin/turndown-plugin-gfm.
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const [cache, nmArg] = process.argv.slice(2).filter(a => !a.startsWith('--')), media = process.argv.includes('--media');
const req = createRequire(path.join(path.resolve(nmArg), 'x.js')), Turndown = req('turndown'), { gfm } = req('@joplin/turndown-plugin-gfm'), domino = req('@mixmark-io/domino');
const D = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../guidelines'), FULL = path.join(D, 'full'), SITE = 'https://m3.material.io';
const wait = t => new Promise(r => setTimeout(r, t));
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Windows briefly locks files that are being indexed, so writes are retried.
const put = async (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); for (let i = 0; ; i++) try { return fs.writeFileSync(f, b); } catch (e) { if (i > 40) throw e; await wait(250); } };
const pull = async (u, bin) => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(u); if (r.ok) return bin ? Buffer.from(await r.arrayBuffer()) : await r.text(); if (r.status === 404) return null; if (i > 4) throw new Error(r.status + ' ' + u); } catch (e) { if (i > 4) throw e; }
    await wait(1500 * (i + 1));
  }
};
const cached = async (name, u) => {
  const f = path.join(cache, name); if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  const t = await pull(u); if (t === null) { console.log('404', u); return null; } await put(f, t); await wait(150); return t;
};

// ---------- site map: the main script lists every page and its content file ----------
const home = await pull(SITE + '/'), main = home.match(/static\/angular\/main\.[0-9a-f]+\.js/)[0], js = (await pull(`${SITE}/${main}`)).replace(/\\"/g, '"');
const version = js.match(/carbonVersion:"([^"]+)"/)[1];
const routes = [...js.matchAll(/\{"slug":"([^"]*)","exportedCarbonFileId":"([^"]+)"(?:,"carbonPath":"([^"]+)")?/g)].map(m => ({ slug: m[1], file: m[2], old: m[3] }));
const oldPath = new Map(routes.filter(r => r.old).map(r => [r.old, r.slug])); // pages link to each other by an internal path
for (const m of js.matchAll(/\{"slug":"([^"]*)","exportedCarbonFileId":"[^"]+"[^{}]*?"alternateSlugs":\[([^\]]*)\]/g)) for (const x of m[2].matchAll(/"(m3\/pages\/[^"/]+)"/g)) if (!oldPath.has(x[1])) oldPath.set(x[1], m[1]);
const postIds = [...js.matchAll(/"slug":"([^"]+)","document_id":"(\d+)"/g)].map(m => ({ slug: m[1], id: m[2] }));
console.log('site version', version, '|', routes.length, 'pages |', postIds.length, 'posts');

// ---------- HTML to Markdown ----------
const siteUrl = h => { const m = h.match(/^\/(m3\/pages\/[^/#?]+)(.*)$/); return SITE + (m && oldPath.has(m[1]) ? '/' + oldPath.get(m[1]) + m[2] : h); };
const inCell = n => { for (let p = n.parentNode; p; p = p.parentNode) if (/^T[DH]$/.test(p.nodeName)) return true; return false; };
const td = new Turndown({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' }); td.use(gfm);
td.addRule('cellBreaks', { filter: 'br', replacement: (c, n) => inCell(n) ? '<br>' : '  \n' });
td.addRule('cellBlocks', { filter: n => /^(P|LI|DIV)$/.test(n.nodeName) && inCell(n), replacement: c => c.trim() + '<br>' });
td.addRule('siteLinks', { filter: n => n.nodeName === 'A' && /^\//.test(n.getAttribute('href') || ''), replacement: (c, n) => c.trim() ? `[${c.trim()}](${siteUrl(n.getAttribute('href'))})` : '' });
// Markdown tables have no spans: repeat a cell that spans rows, and pad one that spans columns.
const spans = h => {
  if (!/(row|col)span/i.test(h)) return h; const doc = domino.createDocument(h);
  for (const t of Array.from(doc.querySelectorAll('table'))) {
    const rows = Array.from(t.querySelectorAll('tr')), open = [];
    rows.forEach(tr => {
      const cells = Array.from(tr.children); let col = 0; const out = [];
      const fill = () => { while (open[col]?.left > 0) { out.push(open[col].cell.cloneNode(true)); open[col].left--; col++; } };
      for (const c of cells) { fill(); const rs = +c.getAttribute('rowspan') || 1, cs = +c.getAttribute('colspan') || 1; c.removeAttribute('rowspan'); c.removeAttribute('colspan'); for (let i = 0; i < cs; i++) { const x = i ? doc.createElement(c.nodeName) : c; out.push(x); if (rs > 1) open[col] = { cell: x, left: rs - 1 }; col++; } }
      fill(); out.forEach(x => tr.appendChild(x));
    });
  }
  return doc.body.innerHTML;
};
const md = h => td.turndown(spans(h || '').replace(/&nbsp;| |​/g, ' ')).replace(/(<br>\s*)+\|/g, ' |').replace(/\\([_\-.])/g, '$1').replace(/^(\s*)(-|\d+\.) +/gm, '$1$2 ').replace(/[ \t]*\n[ \t]*\n(?=\s*(-|\d+\.) )/g, '\n').trim();
const one = h => /<li/.test(h || '') ? md(h) : md(h).replace(/\s*\n+\s*/g, ' ').trim();
const clean = s => (s || '').replace(/[\[\]\n]/g, ' ').trim();

// ---------- media: each URL gets one local file ----------
const jobs = new Map(), taken = new Set();
const ext = u => (u.match(/\.(png|jpe?g|gif|webp|svg|mp4|webm)(?=\?|$)/i)?.[1] || 'png').toLowerCase();
const fileFor = (u, dir, name) => {
  if (jobs.has(u)) return jobs.get(u);
  const n = name || slug(decodeURIComponent(u.split('?')[0]).split('/').pop().replace(/\.[a-z0-9]+$/i, '')).slice(0, 70);
  let f = `media/${dir}/${n}.${ext(u)}`, i = 1; while (taken.has(f)) f = `media/${dir}/${n}-${++i}.${ext(u)}`;
  taken.add(f); jobs.set(u, f); return f;
};
const CASE = { DO: 'Do', "DON'T": "Don't", DONT: "Don't", CAUTION: 'Caution' };

// ---------- pages ----------
const need = new Set(), index = [];
const dataFile = n => cached(`data/${n}.json`, `${SITE}/_dsm/data/dsdb-m3/${version}/${n}.json`);
for (const r of routes) {
  const j = JSON.parse(await cached('pages/' + r.file, `${SITE}/_dsm/content/m3/${version}/${r.file}`));
  const name = r.slug || 'home', out = path.join(FULL, name + '.md'), dir = slug(name);
  const rel = f => path.relative(path.dirname(out), path.join(FULL, f)).replace(/\\/g, '/');
  let o = `# ${j.headerTitle || j.title}\n\nSource: ${SITE}/${r.slug}\n\n`, imgs = 0, vids = 0;
  if (j.description) o += one(j.description) + '\n\n';
  if (j.headerImageUrl) { o += `![Header](${rel(fileFor(j.headerImageUrl, dir))})\n\n`; imgs++; }
  const secs = (j.sections || []).filter(s => s.isVisible !== false).sort((a, b) => a.position - b.position);
  for (const s of secs) {
    if (secs.length > 1) o += `---\n\n# ${s.name}\n\nSource: ${SITE}/${r.slug}/${slug(s.name.replace(/&/g, ' '))}\n\n`;
    for (const b of s.contentBlocks || []) {
      if (b.isHidden) continue; if (b.title) o += `### ${b.title}\n\n`;
      for (const c of b.contentChunks || []) {
        const cap = c.captionModifier ? `**${c.captionModifierCustomName || CASE[c.captionModifier] || c.captionModifier}:** ` : '', foot = one(c.footer);
        if (c.htmlValue) o += md(c.htmlValue) + '\n\n';
        if (c.videoUrl) { const f = rel(fileFor(c.videoUrl, dir)); o += `[Video: ${clean(c.altText) || path.basename(f)}](${f})\n\n`; vids++; }
        else if (c.imageUrl) { o += `![${clean(c.altText)}](${rel(fileFor(c.imageUrl, dir))})\n\n`; imgs++; }
        if (c.prototypeUrl) o += `[Embedded video](${c.prototypeUrl})\n\n`;
        if (c.snippetCode) o += '```' + (c.snippetLanguage || '').toLowerCase() + `\n${c.snippetCode.trim()}\n\`\`\`\n\n`;
        if (cap || foot) o += cap + (cap && /^(-|\d+\.) /.test(foot) ? '\n\n' : '') + foot + '\n\n';
        if (c.linkUrl) o += `[Link](${c.linkUrl.startsWith('/') ? siteUrl(c.linkUrl) : c.linkUrl})\n\n`;
        if (c.libraryModuleType === 'STATUS_TABLE') {
          const t = await dataFile(c.resourceName.replace(/\//g, '_'));
          if (t) o += '| Resource | Status |\n|---|---|\n' + (JSON.parse(t).connections || []).sort((a, b) => a.orderInComponent - b.orderInComponent).map(x => `| ${x.resourceUrl ? `[${x.displayName}](${x.resourceUrl})` : x.displayName} | ${(x.status || '').toLowerCase().replace(/_/g, ' ')} |`).join('\n') + '\n\n';
        } else if (c.libraryModuleType) {
          need.add(c.libraryModuleType === 'TOKEN_TABLE' ? 'TOKEN_TABLE.' + c.resourceName.split('components/')[1] : c.libraryModuleType + '.' + c.resourceName.split('/')[1]);
          const sets = c.moduleConfigurationOverrides?.tokenSets; o += `*Token table${sets ? ` (${sets.join(', ')})` : ''}: see \`guidelines/tokens/\`.*\n\n`;
        }
      }
    }
  }
  await put(out, o.replace(/\n{3,}/g, '\n\n')); index.push({ page: name, title: j.title, tabs: secs.map(s => s.name), words: o.split(/\s+/).length, images: imgs, videos: vids });
}

// ---------- blog ----------
for (const p of postIds) {
  const t = await cached(`posts/${p.id}.json`, `${SITE}/page-data/Posts/${p.id}.json`); if (!t) continue;
  const j = JSON.parse(t), out = path.join(FULL, 'blog', p.slug + '.md'), dir = 'blog-' + p.slug.slice(0, 60); let imgs = 0, vids = 0;
  const show = {
    image: (b, i) => { const m = b.image?.[i]; if (!m?.file?.url) return ''; const k = CASE[(m.case || '').toUpperCase()], cap = (k ? `**${k}:** ` : '') + (m.caption ? one(m.caption) : ''); return `![${clean(m.a11y_description)}](../${fileFor(m.file.url, dir, `image-${++imgs}`)})${cap ? '\n\n' + cap : ''}`; },
    video: (b, i) => { const v = b.video?.[i]; if (!v) return ''; const u = v.file?.url; if (!u) { const e = JSON.stringify(v).match(/https?:[^"]*youtu[^"]*/)?.[0]; return e ? `[Video](${e})` : ''; } return `[Video: ${clean(v.a11y_description) || 'clip'}](../${fileFor(u, dir, `video-${++vids}`)})${v.caption ? '\n\n' + one(v.caption) : ''}`; },
    code: (b, i) => { const c = b.code_snippet?.[i]; if (!c) return ''; const text = typeof c === 'string' ? c : Object.values(c).filter(x => typeof x === 'string').sort((a, z) => z.length - a.length)[0] || ''; return '```\n' + text.trim() + '\n```'; },
    table: (b, i) => { const x = b.table?.[i]; return x ? '```json\n' + JSON.stringify(x) + '\n```' : ''; },
  };
  const kind = k => k.startsWith('code') ? 'code' : k;
  let o = `# ${j.title}\n\nSource: ${SITE}/blog/${p.slug}\n\nPublished: ${String(j.published_date?.value || j.published_date || '').slice(0, 10)}\n\nBy: ${(j.author || []).map(a => a.document_content?.name).filter(Boolean).join(', ')}\n\n${j.subtitle ? one(j.subtitle) + '\n\n' : ''}`;
  for (const b of j.body_content || []) {
    const slots = [], used = new Set();
    const html = (b.content || '').replace(/(?:&lt;|<)mio-([a-z-]+)\s+index=["']?(\d+)["']?\s*(?:&gt;|>)\s*(?:&lt;|<)\/mio-[a-z-]+(?:&gt;|>)/g, (m, k, i) => { slots.push([k, +i]); return `SLOT${slots.length - 1}TOLS`; });
    let t2 = md(html).replace(/SLOT(\d+)TOLS/g, (m, i) => { const [k, x] = slots[i]; used.add(kind(k) + x); return show[kind(k)]?.(b, x) || `<!-- ${k} ${x} -->`; });
    for (const k of ['image', 'video']) (b[k] || []).forEach((_, i) => { if (!used.has(k + i)) { const x = show[k](b, i); if (x) t2 += '\n\n' + x; } });
    o += t2 + '\n\n';
  }
  await put(out, o.replace(/\n{3,}/g, '\n\n')); index.push({ page: 'blog/' + p.slug, title: j.title, words: o.split(/\s+/).length, images: imgs, videos: vids });
}

// ---------- tokens ----------
// A value can differ by platform, theme or device. The base value is the best match for a public web app in the light theme;
// `dark`, `expressive` and `desktop` are listed only where they differ from it.
const PREF = ['web', '3p', 'light', 'default', 'mobile', 'static', 'standard', 'small'], OFF = new Set(['1p.baseline', 'ios', 'ios.bold', 'tv', 'auto', 'elevated', 'bold', 'variable']), ALT = ['dark', 'high.contrast', 'medium.contrast', 'expressive'];
const px = l => +(l?.value || 0).toFixed(4) + 'px', hex = c => '#' + ['red', 'green', 'blue', ...((c.alpha ?? 0) < 1 ? ['alpha'] : [])].map(k => Math.round((c[k] || 0) * 255).toString(16).padStart(2, '0')).join('');
const lit = v => {
  if (!v || v.undefined) return null; const k = Object.keys(v)[0], x = v[k];
  switch (k) {
    case 'color': return hex(x);
    case 'length': case 'elevation': case 'fontSize': case 'lineHeight': case 'fontTracking': return px(x);
    case 'fontNames': return x.values.join(', ');
    case 'cubicBezier': return `cubic-bezier(${['x0', 'y0', 'x1', 'y1'].map(q => +(x[q] || 0).toFixed(3)).join(', ')})`;
    case 'durationMs': return x + 'ms';
    case 'axisValue': return `${x.tag} ${x.value}`;
    case 'type': return { font: x.fontNames?.values.join(', '), weight: x.fontWeight, size: px(x.fontSize), lineHeight: px(x.lineHeight), tracking: px(x.fontTracking) };
    case 'shape': return x.family === 'SHAPE_FAMILY_CIRCULAR' ? 'full' : ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'].some(c => x[c]) ? ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'].map(c => px(x[c] || x.defaultSize)).join(' ') : px(x.defaultSize);
    default: return typeof x === 'number' ? +x.toFixed(4) : x;
  }
};
// A composite type token refers to a font, size, line height, weight and tracking: name the style they share.
const ref = t => { const c = (t.childNodes || []).map(x => x.tokenName).filter(Boolean); if (c.length < 2) return c[0]; const p = c.map(x => x.split('.').slice(0, -1).join('.')); return p.every(x => x === p[0]) ? p[0] : c.join(' '); };
const sys = {}, comps = {}, conflicts = [];
for (const n of need) {
  const t = await dataFile(n); if (!t) continue;
  const s = JSON.parse(t).system, tag = Object.fromEntries(s.tags.map(x => [x.name, x.tagName])), setOf = Object.fromEntries(s.tokenSets.map(x => [x.name, x])), vals = {};
  for (const v of s.values) (vals[v.name.split('/values/')[0]] ??= []).push(v);
  for (const k of s.tokens) {
    const tree = s.contextualReferenceTrees[k.name]?.contextualReferenceTree || [];
    const opts = tree.length
      ? tree.map(x => ({ tags: (x.contextTags || []).map(y => tag[y]), v: ref(x.referenceTree) || lit(x.resolvedValue) }))
      : (vals[k.name] || []).map(v => { const { name, tokenName, revisionId, revisionCreateTime, state, createTime, contextTags, specificityScore, ...val } = v; return { tags: (contextTags || []).map(y => tag[y]), v: tokenName || lit(val) }; });
    const score = o => o.tags.reduce((a, g) => a + (PREF.includes(g) ? 10 - PREF.indexOf(g) / 10 : OFF.has(g) ? -20 : ALT.includes(g) ? -15 : -1), 0);
    opts.sort((a, b) => score(b) - score(a));
    for (const o of opts) if (o.v === k.tokenName || o.v + '.type' === k.tokenName || o.v?.properties || (o.v?.size === '0px' && !o.v.font)) o.v = { composite: k.tokenName.replace(/\.type$/, '') + '.*' }; // made of its own parts, listed separately
    const base = opts[0]?.v ?? null, e = { value: base };
    const pick = g => opts.find(o => o.tags.includes(g) && !o.tags.some(x => OFF.has(x) || (x !== g && ALT.includes(x))))?.v;
    for (const [g, name] of [['medium', 'mediumScript'], ['large', 'largeScript'], ['extra.large', 'extraLargeScript']]) { const d = pick(g); if (d !== undefined && JSON.stringify(d) !== JSON.stringify(base)) e[name] = d; } // line height for scripts with taller letters
    for (const g of ['dark', 'expressive', 'desktop']) { const d = pick(g); if (d !== undefined && JSON.stringify(d) !== JSON.stringify(base)) e[g] = d; }
    if (base === null) { const o = opts.find(o => o.v !== null); if (o) e[o.tags[0] || 'other'] = o.v; } // deliberately unset on web, for example optical size, which browsers choose themselves
    const st = [k.state, setOf[k.name.split('/tokens/')[0]]?.state].find(x => x && x !== 'ACTIVE'); if (st) e.state = st.toLowerCase();
    if (k.description) e.description = k.description.trim();
    if (/^md\.(sys|ref)\./.test(k.tokenName)) {
      const old = sys[k.tokenName]; if (old && old.value !== null && JSON.stringify(old.value) !== JSON.stringify(e.value)) conflicts.push([k.tokenName, old.value, e.value]);
      if (!old || old.value === null) sys[k.tokenName] = e;
    } else (comps[slug(s.components[0]?.displayName || 'other')] ??= {})[k.tokenName] = e;
  }
}
const sorted = o => '{\n' + Object.keys(o).sort().map(k => ` ${JSON.stringify(k)}: ${JSON.stringify(o[k])}`).join(',\n') + '\n}\n'; let nt = 0, empty = 0;
for (const [c, o] of Object.entries(comps)) { await put(path.join(D, 'tokens', c + '.json'), sorted(o)); for (const k in o) { nt++; if (o[k].value === null) empty++; } }
await put(path.join(D, 'tokens/_system.json'), sorted(sys));
console.log('tokens', nt, 'in', Object.keys(comps).length, 'components |', empty, 'without a value |', Object.keys(sys).length, 'system tokens | conflicts', conflicts.length); conflicts.slice(0, 40).forEach(c => console.log(' ', JSON.stringify(c)));
await put(path.join(FULL, '_index.json'), JSON.stringify({ version, pages: index }, null, 1)); await put(path.join(FULL, '_media.json'), JSON.stringify(Object.fromEntries([...jobs].map(([u, f]) => [f, u])), null, 1));
console.log(index.length, 'Markdown files |', index.reduce((a, b) => a + b.words, 0), 'words |', jobs.size, 'media files');

// ---------- media ----------
if (media) {
  const L = [...jobs], failed = []; let i = 0, done = 0, bytes = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < L.length) {
      const [u, f] = L[i++], p = path.join(FULL, f);
      if (!fs.existsSync(p)) try { const b = await pull(u, true); if (!b) { failed.push('404 ' + u); continue; } await put(p + '.part', b); fs.renameSync(p + '.part', p); } catch (e) { failed.push(String(e.message).slice(0, 80) + ' ' + u); continue; }
      bytes += fs.statSync(p).size; if (++done % 300 === 0) console.log(done, 'of', L.length, (bytes / 1e6).toFixed(0) + ' MB');
    }
  }));
  console.log('media', done, 'of', L.length, (bytes / 1e6).toFixed(0) + ' MB, failed', failed.length); failed.slice(0, 30).forEach(f => console.log(f));
}
