// LE COFFRE-FORT, TEL QU'UN ÉLÈVE LE VOIT (remarque 135, jeu 3/30).
//
//   node tools/sondeCoffre.mjs [largeur hauteur]
//
// Elle photographie le coffre au repos, après deux essais, ouvert, et elle
// exige : les voyants (rouge au repos, vert à l'ouverture) ; un pavé dont
// les touches restent visables au pouce (44 px au moins) ; un coffre qui
// tient dans sa zone ; la dichotomie qui ouvre le coffre en sept essais au
// plus — la règle, inchangée — et qui compte pour l'étape.
// Photos : tools/tmp/coffre-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/coffre-${largeur}-${q}.png`;
const voyants = () => s.page.evaluate(() => {
    const v = (sel) => { const e = document.querySelector(`#game-layer ${sel}`); return e ? getComputedStyle(e).backgroundColor : null; };
    return { rouge: v('.vault-led--rouge'), vert: v('.vault-led--vert') };
});
const allume = (c) => {
    const m = /rgb\((\d+), (\d+), (\d+)\)/.exec(c || '');
    return m ? Math.max(+m[1], +m[2], +m[3]) > 150 : false;
};

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-vault', {}, { questions: 3 });
    exiger(!rate, 'le coffre s\'ouvre', rate || '');
    await s.doitExister('#game-layer .vault-wrapper', 'le coffre');
    await dormir(500);
    await s.photo('#game-layer .vault-wrapper', nom('repos'));
    const repos = await voyants();
    exiger(allume(repos.rouge) && !allume(repos.vert), 'au repos : le voyant rouge veille, le vert est éteint', JSON.stringify(repos));

    const pave = await s.page.evaluate(() => {
        const w = document.querySelector('#game-layer .vault-wrapper').getBoundingClientRect();
        const z = document.querySelector('#game-layer .vault-wrapper').parentElement.getBoundingClientRect();
        const t = [...document.querySelectorAll('#game-layer .vault-pad button')].map((b) => b.getBoundingClientRect());
        return { plusPetite: Math.round(Math.min(...t.map((r) => Math.min(r.width, r.height)))),
            tient: w.bottom <= z.bottom + 1 && w.top >= z.top - 1, page: document.documentElement.scrollWidth - innerWidth };
    });
    exiger(pave.plusPetite >= 44, 'les touches se visent au pouce (44 px au moins)', `${pave.plusPetite} px`);
    exiger(pave.tient && pave.page <= 0, 'le coffre tient dans sa zone', JSON.stringify(pave));

    // LA DICHOTOMIE, au pavé, comme l'élève.
    const taper = async (n) => {
        for (const c of String(n)) await s.page.click(`#game-layer .vault-pad [data-k="${c}"]`);
        await s.page.click('#game-layer .vault-pad [data-k="OK"]');
        await dormir(250);
    };
    let bas = 1, haut = 100, essais = 0, ouvert = false;
    while (!ouvert && essais < 10) {
        const m = Math.floor((bas + haut) / 2);
        await taper(m);
        essais++;
        const r = await s.page.evaluate(() => document.querySelector('#game-layer [data-sub]').textContent);
        if (/CORRECT/.test(r)) ouvert = true;
        else if (/PLUS/.test(r)) bas = m + 1;
        else if (/MOINS/.test(r)) haut = m - 1;
        if (essais === 2) await s.photo('#game-layer .vault-wrapper', nom('essais'));
    }
    exiger(ouvert && essais <= 7, 'la dichotomie ouvre le coffre en sept essais au plus', `${essais} essai(s)`);
    await dormir(300);
    const fin = await voyants();
    exiger(allume(fin.vert) && !allume(fin.rouge), 'ouvert : le vert s\'allume, le rouge s\'éteint', JSON.stringify(fin));
    await s.photo('#game-layer .vault-wrapper', nom('ouvert'));
    const j = await s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js');
        return journal.all().filter((e) => e.type === 'attempt' && (e.payload || e).correct).length;
    });
    exiger(j === 1, 'le coffre ouvert compte pour l\'étape', `${j} essai(s) juste(s)`);
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE COFFRE-FORT SE LIT ET S\'OUVRE.');
