// L'ENQUÊTE, PAR LE CHEMIN DE L'ÉLÈVE — le plan en volume, les cartes, les outils.
//
// ─────────────────────────────────────────────────────────────────────────────
//
//   node tools/enqueteAuDoigt.mjs
//
// Refaite le 13 décembre avec l'Enquête (photos du livre de grilles envoyées
// par Rémy, « donne un peu un effet de volume », « fais-en d'autres aussi »).
//
// LA SONDE RÉSOUT L'ENQUÊTE EN LISANT L'ÉCRAN, comme l'élève : le titre de la
// scène et le texte de chaque carte. Elle retrouve l'indice dans le noyau par
// sa phrase, puis demande au solveur la disposition. La page n'a donc pas à
// laisser traîner la solution dans un attribut — qu'un élève curieux lirait.
//
// CE QU'ELLE MESURE :
//   · le plan est UNE image et la grille de clics tombe dessus, case pour case ;
//   · chaque meuble de la scène est dessiné, chaque suspect a sa carte ;
//   · Croix, Notes, Effacer écrivent quelque chose ; un meuble qui bloque
//     refuse le pion ;
//   · une rangée doublée se dit ;
//   · la disposition juste fait apparaître l'objet, la question, et le bon
//     suspect boucle l'enquête ;
//   · et le plan ne déborde pas au doigt.

import { ouvrirSonde } from './sonde.mjs';
import {
    SCENES, MEUBLES, armer, domainesDeDepart, resoudreParDeduction
} from '../js/core/enquete.js';

const TAILLES = [
    { nom: 'doigt', largeur: 390, hauteur: 844 },
    { nom: 'ordi', largeur: 1280, hauteur: 900 }
];

/** Retrouve l'énigme affichée : la scène par son titre, l'indice par sa phrase. */
function relire(titre, phrases) {
    const scene = SCENES.find(s => titre.startsWith(s.titre));
    if (!scene) throw new Error(`scène introuvable pour « ${titre} »`);
    const candidats = (a) => [
        { type: 'fenetre', a },
        ...Object.keys(MEUBLES).flatMap(m => [{ type: 'sur', a, m }, { type: 'cote', a, m }]),
        ...Object.keys(scene.lieux).map(lieu => ({ type: 'dans', a, lieu }))
    ].map(b => armer(b, scene));
    const indices = phrases.map((p, a) => {
        const fin = p.replace(/^était /, '').replace(/\.$/, '');
        const ind = candidats(a).find(x => x.fin === fin);
        if (!ind) throw new Error(`indice illisible : « ${p} »`);
        return ind;
    });
    const s = resoudreParDeduction(scene, domainesDeDepart(scene, indices));
    if (!s.ok) throw new Error('la sonde ne sait pas résoudre ce qu\'elle lit');
    const n = scene.taille;
    return { scene, cases: s.cases.map(v => ({ r: Math.floor(v / n), c: v % n })) };
}

const clic = (s, sel) => s.page.evaluate((q) => { const el = document.querySelector(q); if (el) el.click(); return !!el; }, sel);
const caseSel = (r, c) => `.eq-case[data-r="${r}"][data-c="${c}"]`;
const note = (s) => s.page.evaluate(() => document.querySelector('.eq-note')?.textContent || '');

const constats = [];
const dire = (ok, texte) => { constats.push({ ok, texte }); console.log(`${ok ? '  ok ' : '  ✗  '} ${texte}`); };

for (const t of TAILLES) {
    for (const niveau of [1, 3]) {
        const s = await ouvrirSonde({ largeur: t.largeur, hauteur: t.hauteur });
        console.log(`\n── ${t.nom} (${t.largeur} px), niveau ${niveau}`);
        try {
            await s.identifier();
            await s.ouvrirExercice('logi-enquete', { niveau }, { questions: 2 });
            await s.doitExister('.eq-planBoite svg.eq-plan');
            await s.doitExister('.eq-suspect');

            const lu = await s.page.evaluate(() => ({
                titre: document.querySelector('.eq-histoire b')?.textContent || '',
                phrases: [...document.querySelectorAll('.eq-suspect__dit')].map(e => e.textContent.trim()),
                cases: document.querySelectorAll('.eq-case').length,
                meubles: document.querySelectorAll('svg.eq-plan [data-meuble]').length,
                outils: document.querySelectorAll('.eq-outil').length,
                boite: (() => { const b = document.querySelector('.eq-planBoite').getBoundingClientRect(); return { g: b.left, d: b.right, l: b.width, h: b.height }; })(),
                largeurPage: document.documentElement.clientWidth,
                // LA GRILLE TOMBE-T-ELLE SUR LE PLAN ? La première case et la
                // dernière, comparées aux bords intérieurs de l'image.
                premiere: (() => { const b = document.querySelector('.eq-case').getBoundingClientRect(); return { x: b.left, y: b.top, l: b.width }; })()
            }));
            const { scene, cases } = relire(lu.titre, lu.phrases);
            const n = scene.taille;
            dire(lu.cases === n * n, `${lu.cases} cases pour un plan ${n} × ${n} (« ${scene.titre} »)`);
            dire(lu.phrases.length === n - 1, `${lu.phrases.length} cartes de suspects`);
            dire(lu.meubles === scene.meubles.length, `${lu.meubles} meubles dessinés sur ${scene.meubles.length}`);
            dire(lu.outils === 5, `${lu.outils} outils`);
            dire(lu.boite.d <= lu.largeurPage + 0.5 && lu.boite.g >= -0.5, `le plan tient dans la largeur (${Math.round(lu.boite.g)} → ${Math.round(lu.boite.d)} sur ${lu.largeurPage})`);
            dire(Math.abs(lu.boite.l - lu.boite.h) < 1, `le plan est carré (${Math.round(lu.boite.l)} × ${Math.round(lu.boite.h)})`);
            const attendue = lu.boite.l * 100 / (n * 100 + 36);
            dire(Math.abs(lu.premiere.l - attendue) < 1.5, `une case mesure ${lu.premiere.l.toFixed(1)} px, l'image en dessine ${attendue.toFixed(1)}`);
            await s.photo('.eq-wrap', `tools/tmp/enquete-${t.nom}-${niveau}-depart.png`);

            // UN MEUBLE QUI BLOQUE REFUSE LE PION.
            const bloque = scene.meubles.find(x => MEUBLES[x.m].bloque);
            await clic(s, '.eq-suspect[data-suspect="0"]');
            await clic(s, caseSel(...bloque.cases[0]));
            dire(/meuble/.test(await note(s)) && await s.page.evaluate(() => document.querySelectorAll('.eq-pion').length) === 0,
                `un pion sur ${MEUBLES[bloque.m].un} est refusé : « ${await note(s)} »`);

            // CROIX, NOTES, EFFACER — sur une case libre que la solution n'emploie pas.
            const libre = (() => {
                for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
                    const bl = scene.meubles.some(x => MEUBLES[x.m].bloque && x.cases.some(q => q[0] === r && q[1] === c));
                    if (!bl && !cases.some(q => q.r === r && q.c === c)) return [r, c];
                }
            })();
            await clic(s, '.eq-outil[data-outil="croix"]');
            await clic(s, caseSel(...libre));
            dire(await s.page.evaluate(() => document.querySelectorAll('.eq-croix').length) === 1, 'Croix pose une croix');
            await clic(s, '.eq-outil[data-outil="notes"]');
            await s.page.evaluate(() => { const b = document.querySelector('.eq-suspect[data-suspect="1"]'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); });
            await clic(s, caseSel(...libre));
            dire(await s.page.evaluate(() => document.querySelectorAll('.eq-notes svg').length) === 1
                && await s.page.evaluate(() => document.querySelectorAll('.eq-croix').length) === 0, 'Notes pose un visage et remplace la croix');
            await clic(s, '.eq-outil[data-outil="effacer"]');
            await clic(s, caseSel(...libre));
            dire(await s.page.evaluate(() => document.querySelectorAll('.eq-notes svg, .eq-croix').length) === 0, 'Effacer nettoie la case');

            // UNE RANGÉE DOUBLÉE SE DIT.
            await clic(s, '.eq-outil[data-outil="placer"]');
            await clic(s, '.eq-suspect[data-suspect="0"]');
            await clic(s, caseSel(cases[0].r, cases[0].c));
            const meme = (() => { for (let c = 0; c < n; c++) { if (c !== cases[0].c && !scene.meubles.some(x => MEUBLES[x.m].bloque && x.cases.some(q => q[0] === cases[0].r && q[1] === c))) return c; } })();
            await clic(s, '.eq-suspect[data-suspect="1"]');
            await clic(s, caseSel(cases[0].r, meme));
            await clic(s, '[data-verifier]');
            dire(/même rangée/.test(await note(s)), `deux suspects sur une rangée : « ${await note(s)} »`);

            // LA DISPOSITION JUSTE.
            for (let k = 0; k < n - 1; k++) {
                await s.page.evaluate((i) => { const b = document.querySelector(`.eq-suspect[data-suspect="${i}"]`); if (b.getAttribute('aria-pressed') !== 'true') b.click(); }, k);
                await clic(s, caseSel(cases[k].r, cases[k].c));
            }
            dire(await s.page.evaluate(() => document.querySelectorAll('.eq-pion').length) === n - 1, `${n - 1} pions posés`);
            await clic(s, '[data-verifier]');
            const fin = await s.page.evaluate(() => ({
                objet: !!document.querySelector('svg.eq-plan [data-objet]'),
                question: document.querySelector('.eq-question p')?.textContent || '',
                reponses: document.querySelectorAll('.eq-reponse').length
            }));
            dire(fin.objet && fin.reponses === n - 1, `l'objet apparaît, et la question : « ${fin.question} »`);
            await s.photo('.eq-wrap', `tools/tmp/enquete-${t.nom}-${niveau}-trouve.png`);
            // LE COUPABLE : celui qui partage la pièce de la case restante.
            const rs = new Set(cases.map(q => q.r)), cs = new Set(cases.map(q => q.c));
            const o = { r: [...Array(n).keys()].find(x => !rs.has(x)), c: [...Array(n).keys()].find(x => !cs.has(x)) };
            const coupable = cases.findIndex(q => scene.plan[q.r][q.c] === scene.plan[o.r][o.c]);
            await s.page.evaluate((i) => document.querySelectorAll('.eq-reponse')[i].click(), coupable);
            dire(/Enquête bouclée/.test(await note(s)), `le bon suspect boucle l'enquête : « ${await note(s)} »`);
            dire(s.erreurs.length === 0 && s.fenetresNatives.length === 0,
                `erreurs de page : ${s.erreurs.length}, fenêtres natives : ${s.fenetresNatives.length}`);
        } catch (err) {
            dire(false, 'la sonde a jeté : ' + err.message);
        } finally {
            await s.fermer();
        }
    }
}

const ko = constats.filter(c => !c.ok).length;
console.log(`\n${ko ? `✗ ${ko} constat(s) en défaut sur ${constats.length}` : `TOUT PASSE (${constats.length} constats)`}`);
process.exit(ko ? 1 : 0);
