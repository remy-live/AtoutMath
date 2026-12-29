// node tools/enigmes/mondes/preparer.mjs — ce qu'il faut avant de fabriquer « Une page, un monde », et qui ne va pas dans le dépôt.
//
// Les cent polices (licence OFL) et les quatre collections de petits dessins (MIT) viennent du registre npm, dans tools/tmp/enigmes/. Puis on refait icones.json : les seuls
// dessins que les pages emploient vraiment — on les compte en DESSINANT chaque page, pas en cherchant leurs noms dans le texte, où certains sont fabriqués par morceaux —,
// pour que les épreuves tournent sans réseau.
import { execSync } from 'node:child_process'; import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const ICI = new URL('.', import.meta.url).pathname, T = ICI + '../../tmp/enigmes/';
const npm = (nom, d) => { if (existsSync(d + '/package.json')) return; mkdirSync(d, { recursive: true }); execSync(`cd ${d} && npm pack ${nom} --silent > nom.txt && tar xzf "$(cat nom.txt)" --strip-components=1 && rm -f *.tgz nom.txt`); console.log('+', nom); };
for (const p of Object.keys(JSON.parse(readFileSync(ICI + 'polices.json', 'utf8')))) npm('@fontsource/' + p, T + 'polices/' + p);
for (const c of ['fluent-emoji-high-contrast', 'ph', 'tabler']) npm('@iconify-json/' + c, T + 'icones/' + c);
if (!existsSync(T + 'fluent-flat.json')) { npm('@iconify-json/fluent-emoji-flat', T + 'fluent'); writeFileSync(T + 'fluent-flat.json', readFileSync(T + 'fluent/icons.json')); }
globalThis.dessinsVus = new Set(); const { lesEnigmes, page, petit } = await import('./kit.mjs'), L = [...await lesEnigmes(), ...await lesEnigmes(null, 2), ...await lesEnigmes(null, 3), ...await lesEnigmes(null, 4), ...await lesEnigmes(null, 5), ...await lesEnigmes(null, 6), ...await lesEnigmes(null, 7)]; for (const P of L) for (const d of P.quoi || []) petit(d); for (const P of L) for (const o of [{}, { sol: true }, { nb: true }]) page(P, { ...o, folio: 1, solp: 1 });
const N = [...globalThis.dessinsVus].sort(), t = JSON.stringify(Object.fromEntries(N.map(n => [n, petit(n)]))); writeFileSync(ICI + 'icones.json', t); console.log(L.length, 'pages,', N.length, 'petits dessins,', Math.round(t.length / 1024), 'Ko');
