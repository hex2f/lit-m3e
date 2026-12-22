// Builds the package: JavaScript, typings, the manifest and the framework files.
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rolldown } from 'rolldown';
import { m3eCss } from './css-plugin.mjs';
import { writeFrameworks } from './frameworks.mjs';
import { analyze, elementsOf, entries, root } from './manifest.mjs';

process.chdir(root);
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });

const options = {
  tsconfig: 'tsconfig.json',
  checks: { pluginTimings: false },
  onLog(level, log, handler) {
    if (level === 'warn') throw new Error(log.message);
    handler(level, log);
  },
};

// One module per source file: an app loads only what it uses, and shared code once.
const bundle = await rolldown({
  ...options,
  input: Object.fromEntries([
    ['index', 'src/index.ts'],
    ...entries.map((name) => [`${name}/${name}`, `src/${name}/${name}.ts`]),
  ]),
  external: /^(lit|@lit)|material-colors/,
  plugins: [m3eCss()],
});
await bundle.write({
  dir: 'dist',
  format: 'es',
  preserveModules: true,
  preserveModulesRoot: 'src',
  sourcemap: true,
  entryFileNames: ({ name }) =>
    `${name.replace('.css.m3e', '.css').replace(/^_virtual.*\//, 'core/')}.js`,
});
await bundle.close();

// The colour library in one file, with only what is used of it.
const colors = await rolldown({
  ...options,
  input: { 'theme/material-colors': 'src/theme/material-colors.ts' },
  treeshake: { moduleSideEffects: false },
});
await colors.write({
  dir: 'dist',
  format: 'es',
  minify: true,
  banner:
    '/*! Material Color Utilities. Copyright Google LLC. Licensed under the Apache License 2.0 */',
  entryFileNames: '[name].js',
});
await colors.close();

const tsc = spawnSync('bunx', ['tsc', '-p', 'tsconfig.build.json'], {
  stdio: 'inherit',
  shell: true,
});
if (tsc.status) process.exit(tsc.status);
// It is not a part of the public typings, and the package behind it is not a dependency.
rmSync(join(dist, 'theme/material-colors.d.ts'));

const manifest = analyze();
writeFileSync('custom-elements.json', JSON.stringify(manifest, null, 1));
const elements = elementsOf(manifest);
writeFrameworks(elements, dist);

for (const element of elements) {
  if (!existsSync(join(root, element.module))) throw new Error(`Not built: ${element.module}`);
}
console.log(`${elements.length} elements from ${entries.length} entry points`);
