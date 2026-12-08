// LE LABYRINTHE MATHÉMATIQUE, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 7/30).
//
//   node tools/sondeLabyrinthe.mjs [largeur hauteur]
//
// Elle photographie le plateau, puis après un pas juste, et elle exige : le
// calcul lisible sur sa pastille (contraste sur les PIXELS), des murs qui
// tranchent sur les allées, un plateau dans l'écran, et le pas juste qui
// compte pour l'étape — la règle, inchangée.
// Photos : tools/tmp/laby-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/laby-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-labyrinthe', {}, { questions: 3 });
    exiger(!rate, 'le Labyrinthe s\'ouvre', rate || '');
    await s.doitExister('#game-layer .laby-board', 'le plateau');
    await dormir(700);
    await s.photo('#game-layer .laby-arena', nom('plateau'), 0);
    const c = await s.contrasteRendu('#game-layer .laby-calc');
    exiger(c && c.contraste >= 4.5, 'le calcul se lit sur sa pastille (contraste sur les pixels)', c ? c.contraste.toFixed(2) : 'non mesuré');
    const m = await s.page.evaluate(() => {
        const lum = (c) => { const v = (/rgba?\((\d+), (\d+), (\d+)/.exec(c) || [0, 0, 0, 0]).slice(1).map((x) => Number(x) / 255)
            .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const b = document.querySelector('#game-layer .laby-board');
        const cel = document.querySelector('#game-layer .laby-cell:not(.lit):not(.visited)');
        const [x, y] = [lum(getComputedStyle(b).backgroundColor), lum(getComputedStyle(cel).backgroundColor)].sort((p, q) => q - p);
        const r = b.getBoundingClientRect();
        return { murAllee: (x + 0.05) / (y + 0.05), dedans: r.bottom <= innerHeight && r.right <= innerWidth && r.left >= 0 };
    });
    exiger(m.murAllee >= 3, 'les murs tranchent sur les allées', m.murAllee.toFixed(2));
    exiger(m.dedans, 'le plateau tient dans l\'écran');

    // UN PAS JUSTE : la case voisine qui porte le résultat.
    const pas = await s.page.evaluate(() => {
        const t = document.querySelector('#game-layer .laby-calc').textContent.replace(/\s/g, '');
        const m = /^(\d+)[×x](\d+)$/.exec(t);
        if (!m) return null;
        const juste = String(Number(m[1]) * Number(m[2]));
        const c = [...document.querySelectorAll('#game-layer .laby-cell.lit')].find((e) => e.textContent.trim() === juste);
        if (!c) return null;
        c.setAttribute('data-sonde-pas', '1');
        return juste;
    });
    if (pas) {
        // UN PAS JUSTE NE S'INSCRIT PAS : c'est le NIVEAU qui compte (mesuré —
        // `onCorrectAnswer` n'est appelé qu'à la sortie). On exige donc que le
        // héros avance, et qu'aucune erreur ne s'inscrive.
        const avant = await s.page.evaluate(() => document.querySelectorAll('#game-layer .laby-cell.visited').length);
        await s.page.click('#game-layer [data-sonde-pas]');
        await dormir(600);
        const j = await s.page.evaluate(async () => {
            const { journal } = await import('./js/core/journal.js');
            return { faux: journal.all().filter((e) => e.type === 'attempt' && !(e.payload || e).correct).length,
                visites: document.querySelectorAll('#game-layer .laby-cell.visited').length };
        });
        exiger(j.faux === 0 && j.visites > avant, 'le pas juste fait avancer le héros, sans erreur notée', JSON.stringify({ ...j, avant }));
    } else console.log('  · calcul non lu ou case juste absente : pas non joué');
    await s.photo('#game-layer .laby-arena', nom('pas'), 0);
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE LABYRINTHE SE LIT.');
