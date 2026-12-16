// SPRINT NUMÉRIQUE, JOUÉ POUR DE VRAI — au poste ou au doigt.
//
//     node tools/sondeSprint.mjs [largeur] [format] [adversaires]
//     node tools/sondeSprint.mjs 1280 m100 3
//     node tools/sondeSprint.mjs 390 chrono60 0
//     node tools/sondeSprint.mjs 1280 tableau        → la vue du professeur (robots)
//
// LA SONDE LIT LE CALCUL À L'ÉCRAN (le texte de la carte, pas l'état du jeu),
// le résout, et tape la touche — au clavier au poste, sur le pavé au doigt.
// Une réponse sur cinq est fausse exprès : on veut voir le freinage, et le
// carnet doit recevoir des erreurs. Photos dans tools/tmp/sprint-<largeur>-*.png.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const format = process.argv[3] || 'm100';
const adversaires = Number(process.argv[4] ?? 3);
const hauteur = largeur < 768 ? 844 : 800;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const photo = (s, nom) => s.photo('.sn-hote', `tools/tmp/sprint-${largeur}-${nom}.png`, 0);

const s = await ouvrirSonde({ largeur, hauteur });
await s.identifier();

if (format === 'tableau') {
    // LA VUE DU TABLEAU, MONTÉE COMME LA VIGNETTE DU CATALOGUE (isDemo).
    await s.page.evaluate(async () => {
        const layer = document.createElement('div');
        layer.id = 'sonde-tableau';
        layer.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000';
        document.body.appendChild(layer);
        const { engineSprintNumerique } = await import('./js/games/sprintNumerique.js');
        window.__tableau = engineSprintNumerique(layer, true, {});
    });
    await s.doitExister('.sn-hote');
    let avant = 0;
    for (const t of [1500, 4500, 8000, 13000, 17500]) {
        await dormir(t - avant); avant = t;
        await photo(s, `tableau-${t}`);
    }
    const vu = await s.page.evaluate(() => [...document.querySelector('.sn-hote').shadowRoot.querySelectorAll('.sn-tableau li')].map((l) => l.textContent));
    console.log('tableau :', vu.join(' | '));
    console.log(`erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} ; fenêtres natives : ${s.fenetresNatives.length}`);
    await s.fermer();
    process.exit(s.erreurs.length ? 1 : 0);
}

const rate = await s.ouvrirExercice('calc-sprint-numerique', { format, adversaires, themes: ['muldiv', 'addsub'] }, { questions: 1 });
if (rate) { console.log('ouverture ratée :', rate); process.exit(1); }
await s.doitExister('.sn-hote');
// doitExister ne traverse pas la racine d'ombre ; les localisateurs, si.
const nLancer = await s.page.locator('[data-sn="lancer"]').count();
if (nLancer !== 1) throw new Error(`« Lancer » : ${nLancer} bouton(s) au lieu d'un`);
await photo(s, 'accueil');

// LE PAVÉ TIENT-IL DANS L'ÉCRAN ?
const pave = await s.page.locator('[data-sn="pave"]').boundingBox();
const touches = await s.page.locator('.sn-touche').evaluateAll((b) => b.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.right)]; }));
console.log(`pavé : x ${Math.round(pave.x)} → ${Math.round(pave.x + pave.width)} (écran ${largeur}) ; touche ${touches[0][0]} × ${touches[0][1]} px ; droite max ${Math.max(...touches.map((t) => t[2]))}`);

// CE QUI PART AU CARNET : on compte les tentatives telles que state.js les
// annonce (une par réponse, une de plus par erreur).
await s.page.evaluate(() => {
    window.__sprint = { tentatives: 0, erreurs: 0 };
    document.addEventListener('attempts_updated', () => window.__sprint.tentatives++);
    document.addEventListener('errors_updated', () => window.__sprint.erreurs++);
});
await s.page.locator('[data-sn="lancer"]').click();
await dormir(1200);
await photo(s, 'compte');
await dormir(2200);

/** Lit la carte, résout « a op b = c » au trou près. */
function resoudre(txt) {
    const m = txt.replace(/\s+/g, ' ').trim().match(/^(\S+) ([×:+−]) (\S+) = (\S+)$/);
    if (!m) return null;
    const [, a, op, b, c] = m;
    const n = (x) => Number(x);
    if (a === '?') return op === '×' ? n(c) / n(b) : op === ':' ? n(b) * n(c) : op === '+' ? n(c) - n(b) : n(c) + n(b);
    if (b === '?') return op === '×' ? n(c) / n(a) : op === ':' ? n(a) / n(c) : op === '+' ? n(c) - n(a) : n(a) - n(c);
    return op === '×' ? n(a) * n(b) : op === ':' ? n(a) / n(b) : op === '+' ? n(a) + n(b) : n(a) - n(b);
}

const etat = () => s.page.evaluate(() => document.querySelector('.sn-hote').jeuSprint.jeu.etat());
let tapes = 0; let faux = 0; let lus = 0; let illisibles = 0;
const debut = Date.now();
const photos = new Set();
let dernier = '';
while (Date.now() - debut < 75000) {
    const e = await etat();
    if (e.phase === 'fini') break;
    const txt = await s.page.locator('[data-sn="calcul"]').textContent();
    const ecoule = (Date.now() - debut) / 1000;
    for (const t of [3, 8]) if (ecoule > t && !photos.has(t)) { photos.add(t); await photo(s, `course-${t}s`); }
    // LA LIGNE D'ARRIVÉE, vue en l'approchant.
    if (e.distanceArrivee && e.metres > e.distanceArrivee - 7 && !photos.has('ligne')) { photos.add('ligne'); await photo(s, 'ligne'); }
    if (e.phase !== 'course' || !txt.includes('?') || txt === dernier) { await dormir(120); continue; }
    const rep = resoudre(txt);
    if (rep === null || !Number.isInteger(rep) || rep < 0 || rep > 9) { illisibles++; console.log('illisible :', txt); dernier = txt; await dormir(150); continue; }
    lus++;
    const touche = (lus % 5 === 0) ? (rep + 3) % 10 : rep;
    if (touche !== rep) faux++;
    if (s.doigt) await s.page.locator(`.sn-touche[data-chiffre="${touche}"]`).click();
    else await s.page.keyboard.press(`Digit${touche}`);
    tapes++;
    if (touche === rep) dernier = txt;
    // LA DIXIÈME ÉPREUVE FINIT LA COURSE SUR LA TOUCHE : on regarde tout de
    // suite, l'étape se referme 1,8 s plus tard.
    if ((await etat()).phase === 'fini') break;
    await dormir(350 + (lus % 3) * 250);
}
// L'ÉCRAN D'ARRIVÉE SE RELÈVE TOUT DE SUITE : une course réussie dans un
// parcours referme l'étape 1,8 s plus tard (terminerPartie), et le jeu part.
const fin = await etat();
await dormir(250);
const finVue = await s.page.evaluate(() => { const r = document.querySelector('.sn-hote').shadowRoot; return { titre: r.querySelector('[data-sn="finTitre"]').textContent, verdict: r.querySelector('[data-sn="verdict"]').textContent, podium: r.querySelector('[data-sn="podium"]').textContent.replace(/\s+/g, ' ').trim(), rejouer: !r.querySelector('[data-sn="rejouer"]').hidden }; });
await photo(s, 'fin');
console.log(`format ${format}, ${adversaires} robot(s) : ${tapes} touches dont ${faux} fausses exprès, ${illisibles} carte(s) illisible(s)`);
console.log(`jeu : phase ${fin.phase}, ${Math.round(fin.metres)} m, justes ${fin.justes}, erreurs ${fin.erreurs}, accrochages ${fin.accrochages}, temps d'arrivée ${fin.tempsArrivee === null ? '—' : fin.tempsArrivee.toFixed(2)} s, z ${fin.z.toFixed(2)}, couloirs ${fin.nCouloirs}`);
console.log('écran de fin :', JSON.stringify(finVue));
console.log('au carnet :', JSON.stringify(await s.page.evaluate(() => window.__sprint)));
await dormir(2600);
const apres = await s.page.evaluate(() => ({ jeu: !!document.querySelector('.sn-hote'), texte: (document.querySelector('#game-layer') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 160) }));
console.log(`2,6 s plus tard : ${apres.jeu ? 'le jeu est encore là' : "l'étape est close"} — « ${apres.texte} »`);
await s.page.screenshot({ path: `tools/tmp/sprint-${largeur}-apres.png` });
console.log(`erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} ; fenêtres natives : ${s.fenetresNatives.length}`);
await s.fermer();
