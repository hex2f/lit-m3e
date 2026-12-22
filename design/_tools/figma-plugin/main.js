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
