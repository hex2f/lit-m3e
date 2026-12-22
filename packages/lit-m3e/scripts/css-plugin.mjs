// Vite / Rolldown plugin: `import styles from './button.css'` in library source
// yields a Lit CSSResult, with official tokens expanded and the CSS minified.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { transform } from 'lightningcss';
import { expandTokens } from './tokens.mjs';

const SUFFIX = '.m3e.js';

export function compileCss(source, filename) {
  const { code, warnings } = transform({
    filename,
    code: Buffer.from(expandTokens(source, filename)),
    minify: true,
  });
  for (const w of warnings) throw new Error(`${filename}:${w.loc?.line} ${w.message}`);
  return code.toString();
}

export function m3eCss({ include = /[\\/]lit-m3e[\\/]src[\\/]/ } = {}) {
  return {
    name: 'm3e-css',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !source.startsWith('.') || !source.endsWith('.css')) return null;
      if (!include.test(importer)) return null;
      return resolve(dirname(importer), source) + SUFFIX;
    },
    load(id) {
      if (!id.endsWith(`.css${SUFFIX}`)) return null;
      const file = id.slice(0, -SUFFIX.length);
      this.addWatchFile?.(file);
      const css = compileCss(readFileSync(file, 'utf8'), file).replace(/[`\\$]/g, '\\$&');
      return `import { css } from 'lit';\nexport default css\`${css}\`;\n`;
    },
  };
}
