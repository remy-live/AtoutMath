// LE DÉMINEUR, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 6/30).
//
//   node tools/sondeDemineur.mjs [largeur hauteur]
//
// Elle photographie le champ neuf, puis après un premier coup, et elle
// exige : le fermé et l'ouvert de deux COULEURS franchement différentes
// (l'herbe et le sable), un chiffre lisible sur une case ouverte (contraste
// sur les PIXELS), et un plateau qui tient dans l'écran.
// Photos : tools/tmp/demineur-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/demineur-${largeur}-${q}.png`;
const rgb = (c) => (/rgba?\((\d+), (\d+), (\d+)/.exec(c) || []).slice(1).map(Number);

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('logi-demineur', {}, { questions: 3 });
    exiger(!rate, 'le Démineur s\'ouvre', rate || '');
    await s.doitExister('#game-layer .dm-plateau', 'le plateau');
    await dormir(500);
    await s.photo('#game-layer .dm-wrap', nom('neuf'));

    // LE PREMIER COUP, au milieu : il ouvre une zone.
    const n = await s.page.locator('#game-layer .dm-case').count();
    await s.page.locator('#game-layer .dm-case').nth(Math.floor(n / 2)).click();
    await dormir(500);
    await s.photo('#game-layer .dm-wrap', nom('ouvert'));

    const teintes = await s.page.evaluate(() => {
        const f = document.querySelector('#game-layer .dm-case:not(.dm-case--ouverte)');
        const o = document.querySelector('#game-layer .dm-case--ouverte');
        return { ferme: f ? getComputedStyle(f).backgroundColor : null, ouvert: o ? getComputedStyle(o).backgroundColor : null };
    });
    const [fr, fg, fb] = rgb(teintes.ferme), [or, og, ob] = rgb(teintes.ouvert);
    exiger(fg > fr && fg > fb, 'une case fermée est de l\'herbe (le vert domine)', teintes.ferme);
    exiger(or > og && og > ob && or > 200, 'une case ouverte est du sable (clair, chaud)', teintes.ouvert);
    const chiffre = await s.page.evaluate(() => {
        const c = [...document.querySelectorAll('#game-layer .dm-case--ouverte')].find((e) => /^[1-8]$/.test(e.textContent.trim()));
        if (!c) return null;
        c.setAttribute('data-sonde-chiffre', '1');
        return c.textContent.trim();
    });
    if (chiffre) {
        const k = await s.contrasteRendu('#game-layer [data-sonde-chiffre]');
        exiger(k && k.contraste >= 4.5, `un « ${chiffre} » se lit sur le sable (contraste sur les pixels)`, k ? k.contraste.toFixed(2) : 'non mesuré');
    } else console.log('  · aucun chiffre ouvert à ce coup : contraste non mesuré');
    const bord = await s.page.evaluate(() => {
        const p = document.querySelector('#game-layer .dm-plateau').getBoundingClientRect();
        return { dedans: p.left >= 0 && p.right <= innerWidth && p.bottom <= innerHeight, page: document.documentElement.scrollWidth - innerWidth };
    });
    exiger(bord.dedans && bord.page <= 0, 'le plateau tient dans l\'écran', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE DÉMINEUR SE LIT : L\'HERBE, LE SABLE, LES CHIFFRES.');
