// node decode.mjs <dir with saved use_figma results> <outDir>
// Joins the chunks returned by extract.figma.js and writes <job>.json per job.
import fs from 'fs'; import path from 'path'; import { unpack } from './unpack.mjs';
const [src, out] = process.argv.slice(2); const jobs = {};
for (const f of fs.readdirSync(src)) {
  let j; try { j = JSON.parse(fs.readFileSync(path.join(src, f), 'utf8')); } catch { continue; }
  if (!j || !j.job || typeof j.data !== 'string') continue;
  const g = jobs[j.job + ':' + j.packed] ??= { ...j, parts: [] }; g.parts[j.chunk] = j.data;
}
for (const g of Object.values(jobs)) {
  const have = g.parts.filter(Boolean).length;
  if (have !== g.chunks) { console.log(g.job, `incomplete ${have}/${g.chunks}`); continue; }
  const buf = Buffer.from(g.parts.join(''), 'base64');
  if (buf.length !== g.packed) throw Error(`${g.job}: size mismatch ${buf.length} != ${g.packed}`);
  const txt = unpack(buf, g.raw).toString('utf8'); JSON.parse(txt);
  fs.writeFileSync(path.join(out, g.job + '.json'), txt); console.log(g.job, 'ok', txt.length);
}
