// LES ÉNIGMES DANS LE LOGICIEL — les 126 pages, prêtes à être posées à l'écran.
//
//     node tools/enigmes/pourLeSite.mjs                 refait enigmes/*.svg et js/core/enigmes/liste.js
//     node tools/enigmes/pourLeSite.mjs --vignettes     refait aussi enigmes/v/*.webp (un navigateur, une minute)
//
// RÉMY, 25 décembre : « As tu intégré les énigmes dans atout math, et je peux les choisir dans les réglages où dans l'apercu,
// j'ai l'énigme, le déroulé et la solution on et on navigue ». Les pages se dessinent avec des outils qui lisent la police et
// les icônes sur le disque : on ne les emmène pas dans le navigateur, on leur donne la page déjà dessinée.
//
// LA SOLUTION EST UN CALQUE : enigmes/d1.sol.svg ne contient que ce que la page corrigée a de plus que celle de l'élève. On la
// pose par-dessus, et la page elle-même ne porte jamais la réponse.

import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { charger, dessiner, etat } from './outils.mjs';
import { POUCES, themesDe } from './classement.mjs';

const ICI = new URL('.', import.meta.url).pathname, D = ICI + '../../enigmes/';
/** Minutes, à peu près : une estimation, que rien n'a encore mesurée en classe. */
const DUREE = { d: () => 20, m: (q) => [0, 5, 10, 15, 20, 25][q.dur], e: (q) => [0, 3, 5, 8][q.dur] };
const SERIES = [['d', 'pages'], ['m', 'muettes'], ['e', 'enfants']];

/** Chaque page a ses dégradés à elle : deux pages dans le même écran ne doivent pas se prendre les leurs. */
const propre = (s, id) => s.replace(/id="([^"]+)"/g, `id="${id}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${id}-$1)`)
    .replace(/href="file:[^"]*\/relief\/([^"]+)"/g, 'href="./enigmes/relief/$1"').replace(/ (?=\/?>)/g, '');
const morceaux = (s) => s.match(/<[^>]+>|[^<]+/g);
/**
 * CE QUE LA SOLUTION AJOUTE. On relit les deux dessins côte à côte : tout ce qui est dans le second et pas à sa place dans le
 * premier est un ajout, et l'on garde autour de lui les groupes où il se trouve (une lettre dans une carte tournée est tournée).
 */
export function calque(eleve, corrige) {
    const A = morceaux(eleve), B = morceaux(corrige), pile = []; let i = 0, s = '', ajout = 0;
    for (const m of B) {
        const ouvre = /^<[a-zA-Z][^>]*[^/]>$/.test(m), ferme = /^<\//.test(m);
        if (!ajout && m === A[i]) { i++; if (ferme) pile.pop(); else if (ouvre) pile.push(m); continue; }
        if (!ajout) s += pile.slice(1).filter(x => x.startsWith('<g')).join('');
        s += m; if (ouvre) ajout++; else if (ferme) ajout--;
        if (!ajout) s += pile.slice(1).filter(x => x.startsWith('<g')).map(() => '</g>').join('');
    }
    // QUELQUES PAGES CHANGENT AU LIEU D'AJOUTER (un point noirci, une tesselle posée) : le calque est alors la page corrigée entière.
    return i === A.length ? s : corrige.replace(/^<svg[^>]*>|<\/svg>$/g, '');
}
const net = (s) => s.replace(/\*/g, '').replace(/~/g, '\u00a0').replace(/\s*\/\/\s*/g, ' ');

export async function toutes() {
    const L = [];
    for (const [s, dossier] of SERIES) for (const q of await charger(dossier)) {
        const id = s + q.n; etat.id = 0; etat.notes = []; const page = dessiner(q), notes = etat.notes; etat.notes = null; etat.id = 0; const plus = dessiner(q, true);
        const consignes = [1, 2, 3].map(n => notes.filter(k => k[0] === n).map(k => net(k[1])).join(' ')), pouces = s === 'd' ? POUCES[q.n] : q.pouces;
        L.push({ svg: propre(page, id), sol: '<svg viewBox="0 0 1050 1485" xmlns="http://www.w3.org/2000/svg">' + propre(calque(page, plus), id + 's') + '</svg>',
            fiche: { id, titre: q.titre || q.nom, niveau: s === 'e' ? { 6: 'CP', 7: 'CE1', 8: 'CE2' }[q.age] : q.niveau + 'e', duree: DUREE[s](q), dur: q.dur || 0, maths: q.maths, themes: themesDe(id), reponse: q.reponse,
                phrase: net(q.histoire || q.phrase), libelle: q.libelle || '', teinte: q.teinte, consignes: s === 'd' ? consignes : [], pouces, solution: [q.solution].flat().map(net) } });
    }
    return L;
}

if (process.argv[1] && process.argv[1].endsWith('pourLeSite.mjs')) {
    const L = await toutes(), js = (v) => JSON.stringify(v).replace(/([{,])"([a-z]+)":/g, '$1 $2: ');
    for (const f of readdirSync(D)) if (/\.svg$/.test(f)) rmSync(D + f);
    for (const { svg, sol, fiche } of L) { writeFileSync(`${D}${fiche.id}.svg`, svg); writeFileSync(`${D}${fiche.id}.sol.svg`, sol); }
    writeFileSync(ICI + '../../js/core/enigmes/liste.js', `// LES 126 ÉNIGMES SUR FEUILLE : ce qu'on sait de chacune. FICHIER FABRIQUÉ par tools/enigmes/pourLeSite.mjs — on corrige une\n// page dans tools/enigmes/, jamais ici. Les dessins sont dans enigmes/, le nom des thèmes dans choix.js.\n// \`pouces\` : les coups de pouce, du plus discret au plus clair. \`consignes\` : ce qui est écrit sur la page, étape par étape.\n\nexport const ENIGMES = [\n${L.map(({ fiche }) => '    ' + js(fiche)).join(',\n')}\n];\n`);
    if (process.argv.includes('--vignettes')) {
        const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 560, height: 792 } }); mkdirSync(D + 'v', { recursive: true });
        const police = `<link rel=stylesheet href="file://${ICI}../../vendor/outfit/outfit.css"><style>body{margin:0;font-family:Outfit}svg{display:block;width:560px;height:792px}</style>`;
        // LES CINQUANTE PAGES DU MOT SECRET ONT LEURS VIGNETTES AUSSI (s1 à s50) : la même fenêtre les fait choisir.
        const [{ fabriquer, PAGES }, { pageEleve }] = await Promise.all([import('../../js/core/motSecret/pages.js'), import('../../js/core/motSecret/papier.js')]);
        for (const { svg, fiche } of [...L, ...PAGES.map(q => ({ svg: pageEleve(fabriquer(q.n, 'apercu')), fiche: { id: 's' + q.n } }))]) {
            writeFileSync(ICI + 'v.html', '<!doctype html><meta charset=utf8>' + police + svg.replaceAll('./enigmes/', `file://${D}`)); await p.goto('file://' + ICI + 'v.html'); await p.evaluate(() => document.fonts.ready);
            const png = (await p.screenshot()).toString('base64'), u = await p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 280; c.height = 396; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 280, 396); return c.toDataURL('image/webp', .78); }, png);
            writeFileSync(`${D}v/${fiche.id}.webp`, Buffer.from(u.split(',')[1], 'base64'));
        }
        rmSync(ICI + 'v.html'); await b.close();
    }
    console.log(L.length, 'énigmes, dont', L.filter(x => x.sol.length > x.svg.length * .9).length, 'où le calque est la page entière', existsSync(D + 'v') ? 'et leurs vignettes' : '');
}
