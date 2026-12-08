// LE SAMOURAÏ DES FRACTIONS, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 4/30).
//
//   node tools/sondeSamourai.mjs [largeur hauteur]
//
// Elle joue une fraction du rang 1 comme un élève — un diviseur commun tapé,
// « Couper », puis les deux facteurs barrés d'un coup de sabre —, photographie
// le départ, le sabre et l'égalité finale, et exige : la fraction lisible sur
// son rouleau (contraste mesuré sur les PIXELS), un message assez grand, le
// rouleau dans l'écran, et la fraction simplifiée qui compte pour l'étape.
// Photos : tools/tmp/samourai-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/samourai-${largeur}-${q}.png`;
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('frac-samurai', {}, { questions: 3 });
    exiger(!rate, 'le Samouraï s\'ouvre', rate || '');
    await s.doitExister('#game-layer .sam-card', 'le rouleau');
    await dormir(600);
    await s.photo('#game-layer .sam-wrap', nom('depart'));

    const c = await s.contrasteRendu('#game-layer .sam-num');
    const ratio = typeof c === 'number' ? c : (c && (c.ratio || c.contraste)) || 0;
    exiger(ratio >= 7, 'la fraction se lit sur son fond (contraste sur les pixels)', JSON.stringify(c));
    const m = await s.page.evaluate(() => {
        const msg = document.querySelector('#game-layer .sam-msg');
        const carte = document.querySelector('#game-layer .sam-card').getBoundingClientRect();
        return { taille: parseFloat(getComputedStyle(msg).fontSize), dedans: carte.left >= 0 && carte.right <= innerWidth && carte.bottom <= innerHeight };
    });
    exiger(m.taille >= 15, 'la consigne du rouleau se lit (15 px au moins)', `${m.taille} px`);
    exiger(m.dedans, 'le rouleau tient dans l\'écran', JSON.stringify(m));

    // UNE FRACTION, JOUÉE.
    const [n, d] = await s.page.evaluate(() => [...document.querySelectorAll('#game-layer .sam-num, #game-layer .sam-den')].map((e) => Number(e.textContent.trim())));
    const g = pgcd(n, d);
    const div = [10, 5, 2].find((k) => g % k === 0) || g;
    const champ = '#game-layer .sam-input1';
    await s.doitExister(champ, 'le champ du diviseur');
    await s.page.fill(champ, String(div));
    await s.page.click('#game-layer .sam-ok');
    await dormir(900);
    let cibles = await s.page.$$('#game-layer [data-cible]');
    // au rang 1, la décomposition peut demander d'écrire les quotients
    if (!cibles.length) {
        const minis = await s.page.$$('#game-layer .sam-mini');
        if (minis.length === 2) { await minis[0].fill(String(n / div)); await minis[1].fill(String(d / div)); await s.page.click('#game-layer .sam-ok'); await dormir(900); }
        cibles = await s.page.$$('#game-layer [data-cible]');
    }
    // DEUX CIBLES, OU TROIS quand le facteur commun se répète (5 × 5 en haut).
    exiger(cibles.length >= 2, 'des facteurs à barrer', `${cibles.length}`);
    if (cibles.length) {
        await cibles[0].click();
        await dormir(120);
        await s.photo('#game-layer .sam-wrap', nom('sabre'));
        const barre = await s.page.evaluate(() => {
            const b = document.querySelector('#game-layer .sam-barre');
            return b ? getComputedStyle(b, '::after').animationName : null;
        });
        exiger(barre && barre !== 'none', 'le facteur se barre d\'un coup de sabre animé', String(barre));
        if (cibles[1]) await cibles[1].click();
    }
    await dormir(1300);
    await s.photo('#game-layer .sam-wrap', nom('egalite'));
    const j = await s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js');
        return journal.all().filter((e) => e.type === 'attempt' && (e.payload || e).correct).length;
    });
    exiger(j >= 1, 'la fraction simplifiée compte pour l\'étape', `${j}`);
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE SAMOURAÏ SE LIT ET TRANCHE.');
