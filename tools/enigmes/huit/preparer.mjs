// node tools/enigmes/huit/preparer.mjs — ce qu'il faut avant de fabriquer les livres, et qui ne va pas dans le dépôt.
//
// Les polices (licence OFL) et le paquet entier de petits dessins (Fluent Emoji, MIT) viennent du registre npm, dans tools/tmp/enigmes/.
// Puis on refait icones.json : les seuls dessins que les pages des huit lieux, du carnet et des énigmes muettes emploient, pour que les épreuves tournent sans réseau.
import { execSync } from 'node:child_process'; import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const ICI = new URL('.', import.meta.url).pathname, T = ICI + '../../tmp/enigmes/', npm = (nom, d) => { if (existsSync(d + '/package.json')) return; mkdirSync(d, { recursive: true }); const v = JSON.parse(execSync(`curl -s https://registry.npmjs.org/${nom}/latest`)).version; execSync(`curl -s https://registry.npmjs.org/${nom}/-/${nom.split('/').pop()}-${v}.tgz | tar xz -C ${d} --strip-components=1`); console.log(nom, v); };
for (const p of ['fredoka', 'dm-sans', 'bangers', 'baloo-2', 'patrick-hand']) npm('@fontsource/' + p, T + 'polices/' + p);
if (!existsSync(T + 'fluent-flat.json')) { npm('@iconify-json/fluent-emoji-flat', T + 'fluent'); writeFileSync(T + 'fluent-flat.json', readFileSync(T + 'fluent/icons.json')); }
const TOUS = JSON.parse(readFileSync(T + 'fluent-flat.json', 'utf8')).icons, noms = new Set(), lire = (d) => readdirSync(ICI + d).filter(f => f.endsWith('.mjs')).map(f => readFileSync(ICI + d + f, 'utf8'));
for (const s of [...lire(''), ...['cabane', 'ferme', 'plage', 'grenier', 'marche', 'gare', 'cirque', 'ile'].filter(d => existsSync(ICI + d)).flatMap(d => lire(d + '/')), ...lire('../carnet/'), ...lire('../carnet/affaires/'), ...lire('../muet/'), ...lire('../muet/pages/')]) for (const [, n] of s.matchAll(/['"`]([a-z][a-z0-9-]+)['"`]/g)) if (TOUS[n]) noms.add(n);
const t = JSON.stringify(Object.fromEntries([...noms].sort().map(n => [n, { body: TOUS[n].body }]).map(([n, q]) => [n, q.body]))); writeFileSync(ICI + 'icones.json', t); console.log(noms.size, 'petits dessins,', Math.round(t.length / 1024), 'Ko');
