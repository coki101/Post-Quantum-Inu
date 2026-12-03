import {access, readFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {normalizeConfig} from '../server/domain.mjs';
import {validateArtConfig} from '../public/js/art-direction.js';

const root = new URL('../', import.meta.url);

async function checkScripts(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const child = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) await checkScripts(child);
    else if (/\.m?js$/.test(entry.name)) {
      const result = spawnSync(process.execPath, ['--check', fileURLToPath(child)], {stdio: 'inherit'});
      if (result.status !== 0) throw new Error('Syntax check failed for ' + entry.name);
    }
  }
}

for (const directory of ['public/', 'server/', 'scripts/', 'tests/']) {
  await checkScripts(new URL(directory, root));
}
normalizeConfig(JSON.parse(await readFile(new URL('public/config/token.json', root), 'utf8')));
const art = validateArtConfig(JSON.parse(await readFile(new URL('public/config/art.json', root), 'utf8')));
if (!art) throw new Error('Invalid art configuration');

// Validate the poster, responsive sources, favicon and artwork used by the DOM.
const html = await readFile(new URL('public/index.html', root), 'utf8');
const images = [...html.matchAll(/(?:src|srcset|href|content)="(\/art\/[^"]+)"/g)].map(match => match[1]);
for (const path of new Set([...images, ...Object.values(art.hero).filter(Boolean)])) {
  await access(new URL('public' + path, root));
}
console.log('Build validation passed.');
