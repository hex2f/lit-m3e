// Regenerates code.js after editing extract.figma.js or main.js.
import fs from 'fs';
const u = f => new URL(f, import.meta.url);
fs.writeFileSync(u('code.js'), fs.readFileSync(u('../extract.figma.js'), 'utf8') + '\n' + fs.readFileSync(u('main.js'), 'utf8'));
