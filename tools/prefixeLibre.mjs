// UN PRÉFIXE DE CLASSE EST-IL LIBRE ? — à lancer AVANT d'écrire la première règle.
//
//   node tools/prefixeLibre.mjs <préfixe> [préfixe …]        (sans le tiret)
//
// DEUX FOIS LE 30 NOVEMBRE : « ea- » (la fenêtre des automatismes) était celui
// de l'atelier d'échecs, dont `.ea-corps` écrasait ma grille ; « pn- » (le
// polycopié des notions) celui du pavé numérique. Rien n'est « cassé » dans
// ces cas-là — une règle d'une autre feuille gagne, et l'écran est seulement
// faux. On cherchait alors le défaut dans son propre CSS.
//
// Il regarde les feuilles de style ET les gabarits JavaScript (une classe peut
// n'être stylée que par un `<style>` écrit dans un module).

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const prefixes = process.argv.slice(2).map(p => p.replace(/-$/, ''));
if (!prefixes.length) { console.log('usage : node tools/prefixeLibre.mjs <préfixe> […]'); process.exit(2); }

const fichiers = [];
const parcourir = (dossier, ext) => {
    for (const n of readdirSync(dossier)) {
        const p = join(dossier, n);
        if (statSync(p).isDirectory()) parcourir(p, ext);
        else if (ext.some(e => n.endsWith(e))) fichiers.push(p);
    }
};
parcourir('css', ['.css']);
parcourir('js', ['.js']);

let pris = 0;
for (const pre of prefixes) {
    const motif = new RegExp(`(?:^|[\\s"'\`.{,>+~(])\\.?(${pre}-[a-z][a-z0-9-]*)`, 'g');
    const vus = new Map();
    for (const f of fichiers) {
        const texte = readFileSync(f, 'utf8');
        for (const m of texte.matchAll(motif)) {
            if (!vus.has(f)) vus.set(f, new Set());
            vus.get(f).add(m[1]);
        }
    }
    if (!vus.size) { console.log(`✓ « ${pre}- » est libre.`); continue; }
    pris++;
    console.log(`✗ « ${pre}- » est PRIS — ${vus.size} fichier(s) :`);
    for (const [f, noms] of [...vus].slice(0, 6)) console.log(`    ${f} : ${[...noms].slice(0, 5).join(', ')}${noms.size > 5 ? '…' : ''}`);
}
process.exit(pris ? 1 : 0);
