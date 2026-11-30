// LA TABLETTE EN PAYSAGE, DANS UN NAVIGATEUR — 1280 de large, 615 de haut.
//
//   node tools/sondeTabletteEnPaysage.mjs
//
// RÉMY, 30 novembre, deux captures de sa tablette : « le texte pour les
// longueurs du rectangle est trop petit », et, sur l'aide d'un exercice,
// « c'est dommage qu'il faille scroller ».
//
// CET ÉCRAN-LÀ N'ÉTAIT MESURÉ PAR RIEN. Il est large comme un ordinateur et bas
// comme un téléphone : les barres du navigateur lui prennent un cinquième de la
// hauteur, et il retombait sur les bornes du téléphone. MESURÉ AVANT : un
// rectangle de 106 × 61 px et des cotes de 9 px ; un panneau d'aide de 560 px
// au milieu de 1280, où 11 onglets sur 15 défilaient.
//
// Ce que la sonde exige :
//   · les cotes des figures d'aires et de volumes font au moins 16 px de haut,
//     « Valider » reste dans l'écran, et le plateau ne défile pas ;
//   · l'exemple de l'aide tient sans défiler pour quatre exercices courants,
//     étapes et réponse comprises.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1280, hauteur: 615 });
try {
    await s.identifier();
    console.log('── Les figures');
    for (const [id, params] of [['mes-aires', { marches: ['rectangle'] }], ['mes-aires', { marches: ['triangle'] }], ['mes-volumes', { marches: ['pave'] }]]) {
        await s.ouvrirExercice(id, params, { questions: 3 });
        await s.doitExister('#game-layer .fig-svg text', 'une cote sur la figure');
        const v = await s.page.evaluate(() => {
            const t = [...document.querySelectorAll('#game-layer .fig-svg text')].map(x => Math.round(x.getBoundingClientRect().height));
            const b = [...document.querySelectorAll('#game-layer button')].find(x => /^Valider/.test(x.textContent.trim()));
            const r = b && b.getBoundingClientRect();
            const ca = document.querySelector('#game-layer .canvas-area');
            return { cotes: Math.min(...t), valider: !!r && r.bottom <= innerHeight, defile: ca.scrollHeight > ca.clientHeight + 2 };
        });
        exiger(v.cotes >= 16 && v.valider && !v.defile, `${id} ${params.marches[0]} : cotes lisibles, « Valider » dans l'écran`, JSON.stringify(v));
    }
    console.log('── L\'exemple de l\'aide');
    for (const id of ['mes-perimetre', 'mes-aires', 'frac-add', 'geo-angles-manquants']) {
        await s.ouvrirExercice(id, {}, { questions: 3 });
        await s.page.click('#btn-show-instruction'); await dormir(500);
        await s.page.click('[data-onglet="exemple"]'); await dormir(400);
        for (let k = 0; k < 8; k++) {
            const n = await s.page.$('#aide-corps [data-suivant]');
            if (!n) break;
            await n.click(); await dormir(250);
        }
        const v = await s.page.evaluate(() => { const c = document.querySelector('#aide-corps'); return { contenu: c.scrollHeight, place: c.clientHeight, reponse: !!c.querySelector('.aide-reponse') }; });
        exiger(v.reponse && v.contenu <= v.place + 2, `${id} : l'exemple entier tient sans défiler`, `${v.contenu} px pour ${v.place}`);
        await s.page.click('#btn-instruction-close'); await dormir(200);
    }
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA TABLETTE EN PAYSAGE MONTRE SES FIGURES ET SON AIDE.');
