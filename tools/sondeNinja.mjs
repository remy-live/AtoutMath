// LE NINJA DES RELATIFS, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 5/30).
//
//   node tools/sondeNinja.mjs [largeur hauteur]
//
// Le reproche était l'OUVERTURE : une zone blanche, vide, le temps que les
// premières bulles arrivent. Elle photographie donc la scène à l'ouverture,
// puis avec des bulles, et elle exige : un décor qui se voit dès l'ouverture
// (la couleur dominante de la photo n'est pas le blanc d'une page), le
// calcul d'une bulle lisible sur elle (contraste sur les PIXELS), et rien
// qui déborde. Le Ninja des Zéros, qui partage le moteur, est photographié
// aussi : ses tuiles doivent se lire sur le nouveau fond.
// Photos : tools/tmp/ninja-<largeur>-*.png

import { ouvrirSonde, couleursDe } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/ninja-${largeur}-${q}.png`;
const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    let rate = await s.ouvrirExercice('num-ninja', {}, { questions: 3 });
    exiger(!rate, 'le Ninja s\'ouvre', rate || '');
    await s.doitExister('#game-layer .nj-scene', 'la scène');
    await dormir(400);
    await s.photo('#game-layer .nj-scene', nom('ouverture'), 0);
    const dominante = couleursDe(nom('ouverture'))[0].c;
    exiger(lum(dominante) < 0.6, 'dès l\'ouverture, la scène a un décor (pas le blanc d\'une page)', `dominante rgb(${dominante.join(', ')})`);

    let bulle = false;
    for (let k = 0; k < 40 && !bulle; k++) {
        await dormir(200);
        bulle = await s.page.evaluate(() => {
            const sc = document.querySelector('#game-layer .nj-scene').getBoundingClientRect();
            return [...document.querySelectorAll('#game-layer .nj-obj--bulle')].some((b) => {
                const r = b.getBoundingClientRect();
                return r.top > sc.top + 20 && r.bottom < sc.bottom - 20 && getComputedStyle(b).opacity > 0.9;
            });
        });
    }
    exiger(bulle, 'des bulles entrent dans la scène');
    await s.photo('#game-layer .nj-scene', nom('bulles'), 0);
    if (bulle) {
        // UNE BULLE BOUGE PENDANT LA PHOTO : la première mesure rendait 1,03,
        // le contraste du fond avec lui-même. On en pose une COPIE immobile,
        // qui porte les mêmes classes donc les mêmes styles.
        await s.page.evaluate(() => {
            const b = document.querySelector('#game-layer .nj-obj--bulle');
            const k = b.cloneNode(true);
            k.id = 'sonde-bulle';
            k.classList.remove('nj-obj--pris', 'nj-leve', 'nj-baisse');
            Object.assign(k.style, { position: 'fixed', left: '20px', top: '20px', zIndex: 99999, opacity: '1', transform: 'none' });
            document.querySelector('#game-layer').appendChild(k);
        });
        const c = await s.contrasteRendu('#sonde-bulle');
        await s.page.evaluate(() => document.getElementById('sonde-bulle')?.remove());
        exiger(c && c.contraste >= 4.5, 'le calcul d\'une bulle se lit sur elle (contraste sur les pixels)', c ? c.contraste.toFixed(2) : 'non mesuré');
    }
    const bord = await s.page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth }));
    exiger(bord.page <= 0, 'rien ne déborde de la page', JSON.stringify(bord));
    await s.fermerExercice();

    rate = await s.ouvrirExercice('num-ninja-zeros', {}, { questions: 3 });
    exiger(!rate, 'le Ninja des Zéros s\'ouvre', rate || '');
    await dormir(2600);
    await s.photo('#game-layer .nj-scene', nom('zeros'), 0);
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE NINJA A SON DÉCOR, ET SES BULLES SE LISENT.');
