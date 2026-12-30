// The icon font has thousands of symbols and weighs 5 MB. A build keeps the ones that the docs use.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { convert } from 'fontverter';
import * as hb from 'harfbuzzjs';
import subsetFont from 'subset-font';

const docs = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FONT = 'material-symbols-rounded-latin-full-normal';

/** Everything in the source that could be the name of a symbol. A few too many do no harm. */
function* words(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* words(path);
    else if (path.endsWith('.ts')) yield* readFileSync(path, 'utf8').match(/\b[a-z0-9_]{3,40}\b/g);
  }
}

/** Keep only some symbols. Their names go on to work as ligatures. */
export async function subsetIcons(woff2, names) {
  const face = new hb.Face(new hb.Blob(await convert(woff2, 'sfnt')), 0);
  const font = new hb.Font(face);
  const glyphs = new Map();
  for (const code of face.collectUnicodes()) {
    if (code >= 0xe000) glyphs.set(font.nominalGlyph(code), code);
  }
  const kept = [];
  for (const name of new Set(names)) {
    const buffer = new hb.Buffer();
    buffer.addText(name);
    buffer.guessSegmentProperties();
    hb.shape(font, buffer);
    const infos = buffer.getGlyphInfos();
    const code = infos.length === 1 && glyphs.get(infos[0].codepoint);
    if (code) kept.push(code);
  }
  const text = `abcdefghijklmnopqrstuvwxyz0123456789_${String.fromCodePoint(...kept)}`;
  // Without this, all symbols whose names have these letters would stay.
  const font2 = await subsetFont(woff2, text, { targetFormat: 'woff2', noLayoutClosure: true });
  return { font: font2, count: kept.length };
}

export function iconFont() {
  return {
    name: 'icon-font',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const asset = Object.values(bundle).find((file) => file.fileName.includes(FONT));
        if (!asset) return;
        const { font, count } = await subsetIcons(
          Buffer.from(asset.source),
          words(join(docs, 'src')),
        );
        asset.source = font;
        this.info(`${count} icons, ${(font.length / 1024).toFixed(0)} KB`);
      },
    },
  };
}
