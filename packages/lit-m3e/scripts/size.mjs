// What an app pays: bundled, minified and gzipped, with Lit. Run after a build.
import { gzipSync } from 'node:zlib';
import { rolldown } from 'rolldown';
import { entries, root } from './manifest.mjs';

process.chdir(root);

async function size(names, external) {
  const bundle = await rolldown({
    input: 'entry',
    external,
    logLevel: 'silent',
    resolve: { conditionNames: ['production', 'browser', 'import', 'default'] },
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id === 'entry' ? id : null),
        load: (id) =>
          id === 'entry' ? names.map((n) => `export * from './dist/${n}.js';`).join('\n') : null,
      },
    ],
  });
  const { output } = await bundle.generate({ minify: true });
  await bundle.close();
  // Parts that load on demand do not count.
  return gzipSync(output.find((chunk) => chunk.isEntry).code).length;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const rows = [];
for (const name of entries) rows.push([name, await size([`${name}/${name}`])]);
for (const [name, bytes] of rows.toSorted((a, b) => b[1] - a[1])) {
  console.log(name.padEnd(20), kb(bytes));
}
console.log('everything'.padEnd(20), kb(await size(['index'])));
