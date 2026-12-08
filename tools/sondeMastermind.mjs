// LE MASTERMIND, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 12/30).
//
//   node tools/sondeMastermind.mjs [largeur hauteur]
//
// Elle photographie la planche vide, puis après une proposition, et elle
// exige : une planche (la couleur dominante n'est plus le blanc de la page),
// des étiquettes « bien placés / mal placés » entières et lisibles, et rien
// qui sorte de l'écran au téléphone — la seconde étiquette en était sortie
// une fois. Photos : tools/tmp/mastermind-<largeur>-*.png

import { ouvrirSonde, couleursDe } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/mastermind-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('log-mastermind', {}, { questions: 3 });
    exiger(!rate, 'le Mastermind s\'ouvre', rate || '');
    await s.doitExister('#game-layer #mm-table', 'la planche');
    await dormir(500);
    await s.photo('#game-layer #mm-table', nom('vide'), 0);
    const [r, g, b] = couleursDe(nom('vide'))[0].c;
    exiger(!(r > 235 && g > 235 && b > 235), 'la planche a sa couleur (pas le blanc de la page)', `dominante rgb(${r}, ${g}, ${b})`);

    // UNE PROPOSITION : quatre couleurs de la palette, puis « Proposer ».
    const n = await s.page.locator('#game-layer .mm-couleur').count();
    for (let i = 0; i < 4; i++) { await s.page.locator('#game-layer .mm-couleur').nth(i % n).click(); await dormir(80); }
    await s.page.click('#game-layer #mm-ok');
    await dormir(600);
    await s.photo('#game-layer .mm-wrap', nom('proposition'), 0);
    const rep = await s.page.evaluate(() => {
        const e = [...document.querySelectorAll('#game-layer .mm-rep span')];
        return { n: e.length, hors: e.filter((x) => x.getBoundingClientRect().right > innerWidth + 1).length,
            texte: e.map((x) => x.textContent.trim()).join(' | ') };
    });
    exiger(rep.n >= 2 && rep.hors === 0, 'les deux étiquettes de réponse sont là, entières', JSON.stringify(rep));
    if (rep.n) {
        await s.page.evaluate(() => document.querySelector('#game-layer .mm-rep span').setAttribute('data-sonde-rep', '1'));
        const k = await s.contrasteRendu('#game-layer [data-sonde-rep]');
        exiger(k && k.contraste >= 4.5, 'une étiquette se lit (contraste sur les pixels)', k ? k.contraste.toFixed(2) : 'non mesuré');
    }
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE MASTERMIND SE LIT SUR SA PLANCHE.');
