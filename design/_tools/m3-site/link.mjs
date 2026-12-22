// node design/_tools/m3-site/link.mjs [--remove]
// Links design/guidelines/full to one shared copy of m3.material.io outside the repository, so that every workspace can use it.
// Conductor runs it when a workspace is created, and with --remove before one is archived: Git cannot fully delete a folder
// that contains a link. --remove deletes the link only, never the shared files.
// The shared folder is ~/m3-site-copy, or the path in M3_SITE_COPY.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
const link = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../guidelines/full'), shared = path.resolve(process.env.M3_SITE_COPY || path.join(os.homedir(), 'm3-site-copy'));
const stat = fs.lstatSync(link, { throwIfNoEntry: false }), isLink = !!stat?.isSymbolicLink();
if (process.argv.includes('--remove')) { if (isLink) fs.unlinkSync(link); console.log(isLink ? 'Link removed.' : 'No link to remove.'); }
else if (isLink && fs.existsSync(link)) console.log('Already linked to', fs.realpathSync(link));
else if (stat && !isLink) console.log('design/guidelines/full is a real folder, left as it is.');
else if (!fs.existsSync(shared)) console.log(`No shared copy at ${shared}. The guidance works without it; design/guidelines/README.md says how to create one.`);
else { if (isLink) fs.unlinkSync(link); fs.symlinkSync(shared, link, 'junction'); console.log('Linked design/guidelines/full to', shared); }
