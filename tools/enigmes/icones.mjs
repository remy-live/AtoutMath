// LES DESSINS DES PAGES — refait icones.json avec les seuls dessins employés.
//
//     npm pack @iconify-json/fluent-emoji-flat   puis   node tools/enigmes/icones.mjs <…/package/icons.json>
//
// Le paquet entier pèse des mégaoctets ; les pages n'en emploient que cent cinquante. On relit donc les pages, et l'on garde
// tout nom écrit entre apostrophes que le paquet connaît.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const ICI = new URL('.', import.meta.url).pathname, source = process.argv[2];
if (!source) { console.log('usage : node tools/enigmes/icones.mjs <icons.json du paquet @iconify-json/fluent-emoji-flat>'); process.exit(1); }
const TOUS = JSON.parse(readFileSync(source, 'utf8')).icons, noms = new Set();
for (const f of ['outils.mjs', 'outils-enfants.mjs', ...['pages', 'muettes', 'enfants'].flatMap(d => readdirSync(ICI + d).map(f => d + '/' + f))])
    for (const [, n] of readFileSync(ICI + f, 'utf8').matchAll(/['"]([a-z][a-z0-9-]+)['"]/g)) if (TOUS[n]) noms.add(n);
const texte = JSON.stringify(Object.fromEntries([...noms].sort().map(n => [n, TOUS[n].body])));
writeFileSync(ICI + 'icones.json', texte); console.log(noms.size, 'dessins,', Math.round(texte.length / 1024), 'Ko');
