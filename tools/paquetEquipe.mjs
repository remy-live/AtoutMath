// « PROBLÈMES EN ÉQUIPE » EN UNE SEULE PAGE, pour l'essayer sans le site.
//
//     node tools/paquetEquipe.mjs <sortie.html>
//
// Le jeu vit en onze modules (`equipe/js/`) : une page ouverte hors du site ne
// peut pas les charger. On les réunit donc ici, SANS les réécrire — chaque module
// garde sa portée dans sa fonction, ses `import` deviennent des lectures et ses
// `export` un objet rendu. La page n'a pas de serveur : elle offre l'essai seul et
// la classe fictive.

import { readFileSync, writeFileSync } from 'node:fs';

const SRC = new URL('../equipe/', import.meta.url).pathname;
const sortie = process.argv[2];
if (!sortie) { console.error('usage : node tools/paquetEquipe.mjs <sortie.html>'); process.exit(1); }

const faits = new Set();
let js = '';
function prendre(nom) {
    if (faits.has(nom)) return;
    faits.add(nom);
    let t = readFileSync(`${SRC}js/${nom}`, 'utf8');
    const exportes = new Map();
    t = t.replace(/^import \{([^}]*)\} from '\.\/([\w]+\.js)\?e=\d+';$/gm, (_, noms, de) => {
        prendre(de);
        return `const {${noms.replace(/(\w+) as (\w+)/g, '$1: $2')}} = MODULES['${de}'];`;
    });
    t = t.replace(/^export \{([^}]*)\};$/gm, (_, noms) => { noms.split(',').forEach((n) => exportes.set(n.trim(), 1)); return ''; });
    t = t.replace(/^export ((?:async )?function|const|class) (\w+)/gm, (_, quoi, n) => { exportes.set(n, 1); return `${quoi} ${n}`; });
    if (/^(import|export) /m.test(t)) throw new Error(`${nom} : une ligne import ou export n'a pas été comprise`);
    js += `MODULES['${nom}'] = (() => {\n${t}\nreturn { ${[...exportes.keys()].join(', ')} };\n})();\n`;
}
prendre('app.js');

const css = readFileSync(`${SRC}equipe.css`, 'utf8');
writeFileSync(sortie, `<title>Problème en équipe</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Jeu de mathématiques en équipe, à essayer : cinq problèmes type brevet où chaque joueur n'a qu'une partie des informations, avec deux équipiers joués par l'ordinateur, et l'écran du professeur devant une classe fictive. Cartes à poser, calcul à proposer et à approuver, sans aucun chat.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap">
<style>
${css}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
</style>
<div id="app"><main class="cote"><p>Chargement…</p></main></div>
<script>{
globalThis.EQUIPE_SANS_SERVEUR = true;
const MODULES = {};
${js.replace(/<\/script/g, '<\\/script')}}
</script>
`);
console.log(`${sortie} : ${faits.size} modules, ${Math.round((css.length + js.length) / 1024)} Ko`);
