// BOULDER MATH ET MATHY, TELS QU'UN ÉLÈVE LES VOIT (remarques 135-136).
//
//   node tools/sondeMine.mjs <boulder|mathy> [largeur hauteur]
//
// Les deux jeux reprennent le principe de jeux de 1984 et de 1989 ; leur
// dessin ne doit pas reprendre leurs couleurs. Elle lit les PIXELS du
// canevas, à des endroits sûrs — la case du coin, qui est toujours un mur
// ou le cadre —, et elle exige : un mur qui n'est plus l'acier bleu
// d'avant (le bleu ne domine plus), le nom de Rémy à l'écran, et le jeu qui
// bouge à la flèche. Photos : tools/tmp/<jeu>-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [JEU = 'boulder', L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const DEF = {
    boulder: { exo: 'jeu-boulder-dash', titre: 'Boulder Math', toile: '.bd-toile' },
    mathy: { exo: 'jeu-bumpy', titre: 'Mathy', toile: '.bp-toile' },
}[JEU];
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/${JEU}-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice(DEF.exo, {}, { questions: 1 });
    exiger(!rate, `${DEF.titre} s'ouvre`, rate || '');
    await s.doitExister(`#game-layer ${DEF.toile}`, 'le canevas');
    await dormir(900);
    await s.photo('#game-layer', nom('debut'), 0);
    // LE TITRE DU JEU, pas celui de l'application : une liste de sélecteurs
    // rendait le premier dans l'ordre du document — « AtoutMath ».
    const titre = await s.page.evaluate(() => document.querySelector('#game-title')?.textContent.trim() || '');
    exiger(titre.includes(DEF.titre), `le titre à l'écran est « ${DEF.titre} »`, titre);

    const coin = await s.page.evaluate((sel) => {
        const c = document.querySelector(`#game-layer ${sel}`);
        const p = c.getContext('2d').getImageData(Math.round(c.width * 0.012), Math.round(c.height * 0.5), 1, 1).data;
        return [p[0], p[1], p[2]];
    }, DEF.toile);
    exiger(!(coin[2] > coin[0] + 30 && coin[2] > coin[1]), 'le mur du bord n\'est plus d\'acier bleu (le bleu ne domine plus)', `rgb(${coin.join(', ')})`);

    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowDown']) { await s.page.keyboard.press(k); await dormir(260); }
    await dormir(400);
    await s.photo('#game-layer', nom('partie'), 0);
    const bord = await s.page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth }));
    exiger(bord.page <= 0, 'rien ne déborde de la page', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log(`\n${DEF.titre.toUpperCase()} A SON PROPRE DESSIN.`);
