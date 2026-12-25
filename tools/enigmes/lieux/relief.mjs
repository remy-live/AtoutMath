// LES DESSINS EN RELIEF DES LIEUX — refait relief.json avec les seuls dessins employés par le kit et par les pages.
//
//     npm pack @iconify-json/fluent-emoji   puis   node tools/enigmes/lieux/relief.mjs <…/package/icons.json>
//
// Un nom se reconnaît à ses apostrophes : une clé d'objet s'écrit donc 'moai', et non moai.
// Le paquet entier pèse cent mégaoctets. Fluent Emoji (Microsoft), licence MIT : vendor/fluent-emoji.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
const ICI = new URL('.', import.meta.url).pathname, source = process.argv[2];
if (!source) { console.log('usage : node tools/enigmes/lieux/relief.mjs <icons.json du paquet @iconify-json/fluent-emoji>'); process.exit(1); }
const TOUS = JSON.parse(readFileSync(source, 'utf8')).icons, noms = new Set(), fichiers = ['kit.mjs', 'couverture.mjs', 'complet.mjs', ...readdirSync(ICI).filter(d => statSync(ICI + d).isDirectory()).flatMap(d => readdirSync(ICI + d).map(f => d + '/' + f))];
for (const f of fichiers) for (const [, n] of readFileSync(ICI + f, 'utf8').matchAll(/['"]([a-z][a-z0-9-]+)['"]/g)) if (TOUS[n]) noms.add(n);
const texte = JSON.stringify(Object.fromEntries([...noms].sort().map(n => [n, TOUS[n].body]))); writeFileSync(ICI + 'relief.json', texte); console.log(noms.size, 'dessins,', Math.round(texte.length / 1024), 'Ko');
