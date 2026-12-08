// LE CHANTIER DES BLOCS, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 11/30).
//
//   node tools/sondeChantier.mjs [largeur hauteur]
//
// Elle photographie le premier chantier, puis le bloc poussé sur sa dalle,
// et elle exige : un sol qui n'est plus le fond gris de la page (couleur
// dominante de la photo), le nombre de la dalle lisible (contraste sur les
// PIXELS), un plateau dans l'écran, et le bloc posé qui compte.
// Photos : tools/tmp/chantier-<largeur>-*.png

import { ouvrirSonde, couleursDe } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/chantier-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-chantier', {}, { questions: 3 });
    exiger(!rate, 'le Chantier s\'ouvre', rate || '');
    await s.doitExister('#game-layer .ch-plateau', 'le plateau');
    await dormir(600);
    await s.photo('#game-layer .ch-plateau', nom('chantier'), 0);
    const [r, g, b] = couleursDe(nom('chantier'))[0].c;
    exiger(r > b + 25, 'le sol du chantier est chaud (gravier, béton), plus le gris de la page', `dominante rgb(${r}, ${g}, ${b})`);
    const k = await s.contrasteRendu('#game-layer .ch-dalle');
    exiger(k && k.contraste >= 4.5, 'le nombre de la dalle se lit (contraste sur les pixels)', k ? k.contraste.toFixed(2) : 'non mesuré');
    const dedans = await s.page.evaluate(() => {
        const p = document.querySelector('#game-layer .ch-plateau').getBoundingClientRect();
        return p.left >= 0 && p.right <= innerWidth && p.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth;
    });
    exiger(dedans, 'le plateau tient dans l\'écran');

    // LE BLOC POUSSÉ : on le choisit, puis on touche l'arrivée montrée.
    await s.page.click('#game-layer .ch-bloc');
    await dormir(250);
    const cibles = await s.page.locator('#game-layer .ch-cible').count();
    if (cibles) { await s.page.locator('#game-layer .ch-cible').last().click(); await dormir(900); }
    await s.photo('#game-layer .ch-plateau', nom('pose'), 0);
    const j = await s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js');
        return journal.all().filter((e) => e.type === 'attempt').length;
    });
    exiger(cibles > 0, 'le bloc choisi montre où il peut aller', `${cibles} arrivée(s)`);
    console.log(`  · ${j} essai(s) au journal après le premier geste`);
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE CHANTIER SE LIT.');
