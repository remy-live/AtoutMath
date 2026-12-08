// UN JEU, TEL QU'UN ÉLÈVE LE VOIT — la mesure commune des retouches de dessin.
//
//   node tools/sondeDessinJeu.mjs <exercice> <sélecteur> <préfixe> [largeur hauteur] [--attendre ms]
//
// Remarque 135 : trente jeux redessinés, un par version. Les retouches
// légères (un décor, une matière, un pupitre) n'ont pas besoin d'une sonde
// à elles ; elles ont besoin de la MÊME mesure avant et après. Celle-ci
// ouvre l'exercice comme une séance, photographie l'élément nommé, dit ses
// trois couleurs dominantes (c'est ce qui change d'un dessin à l'autre), et
// exige : l'élément là et visible, rien qui déborde de la page, ni erreur ni
// fenêtre native. Photo : tools/tmp/<préfixe>-<largeur>-jeu.png
//
// Elle JETTE si le sélecteur ne désigne rien : un sélecteur inventé rendrait
// la même photo vide qu'un jeu cassé.

import { ouvrirSonde, couleursDe } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const args = process.argv.slice(2);
const i = args.indexOf('--attendre');
const attendre = i >= 0 ? Number(args.splice(i, 2)[1]) : 900;
const [EXO, SEL, PRE, L = '1280', H = '800'] = args;
if (!EXO || !SEL || !PRE) {
    console.error('usage : node tools/sondeDessinJeu.mjs <exercice> <sélecteur> <préfixe> [largeur hauteur] [--attendre ms]');
    process.exit(2);
}
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice(EXO, {}, { questions: 3 });
    exiger(!rate, `${EXO} s'ouvre`, rate || '');
    await s.doitExister(`#game-layer ${SEL}`, 'l\'élément à photographier');
    await dormir(attendre);
    const p = await s.photo(`#game-layer ${SEL}`, `tools/tmp/${PRE}-${largeur}-jeu.png`, 0);
    exiger(p && p.seVoit, 'l\'élément se voit', p ? JSON.stringify({ teintes: p.teintes, entiere: p.entiere }) : 'pas de photo');
    if (p) {
        const tot = couleursDe(`tools/tmp/${PRE}-${largeur}-jeu.png`);
        const n = tot.reduce((a, h) => a + h.n, 0);
        console.log('  · dominantes : ' + tot.slice(0, 3).map((h) => `rgb(${h.c.join(', ')}) ${Math.round(100 * h.n / n)} %`).join(' · '));
    }
    const bord = await s.page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth }));
    exiger(bord.page <= 0, 'rien ne déborde de la page', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE JEU S\'OUVRE ET SE VOIT.');
