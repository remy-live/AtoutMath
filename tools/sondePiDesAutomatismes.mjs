// LA TOUCHE π DE L'ÉPREUVE D'AUTOMATISMES EST-ELLE À CÔTÉ DE LA RÉPONSE ?
//
// Rémy, devant « Calcule le volume de ce cône. Donne la valeur EXACTE, avec
// π. » : « Comment fait on pour faire Pi ? Je vois qu'il est tout en bas mais
// c'est pas pratique, il ne faudrait pas le mettre à côté ? » — puis : « je
// parlais du pi pour les automatistmes ».
//
//   node tools/sondePiDesAutomatismes.mjs
//
// Elle ouvre une épreuve de six questions de volumes (3ᵉ) — certaines
// demandent π, d'autres non —, sur un téléphone puis sur un grand écran, et
// dit : à quelle distance la touche π se trouve du champ où l'on en a besoin,
// si elle écrit bien dans SA question, si le « − » est partout, et si le pied
// de la copie ne porte plus que « Je rends ma copie ».

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rates = 0;
const dire = (quoi, ok, detail = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '✔' : '✘'} ${quoi}${detail ? ' — ' + detail : ''}`);
};

for (const [largeur, hauteur, nom] of [[390, 844, 'TÉLÉPHONE'], [1280, 800, 'GRAND ÉCRAN']]) {
    const s = await ouvrirSonde({ largeur, hauteur });
    try {
        await s.identifier();
        console.log(`\n${nom} (${largeur} px)`);
        const themes = ['volumes', 'volumes', 'volumes', 'volumes', 'volumes', 'volumes'];
        const r = await s.ouvrirExercice('auto-epreuve', { niveau: '3ème', themes }, { questions: 6 });
        if (r) { dire('l\'épreuve s\'ouvre', false, r); continue; }
        await s.doitExister('#game-layer .au-feuille', 'la feuille de l\'épreuve');
        await dormir(400);
        // CE QUE CHAQUE QUESTION ATTEND, lu dans le sujet que la session rejouera.
        const attendus = await s.page.evaluate(async () => {
            const { automatismesGenerator } = await import('./js/core/automatismes.js');
            const ses = window.__sondeRunner.session;
            const n = document.querySelectorAll('#game-layer .au-q').length;
            return Array.from({ length: n }, (_, i) => String(automatismesGenerator.generate(ses.params, { index: i }).answer));
        });
        const avecPi = attendus.map((a, i) => (/π/.test(a) ? i : -1)).filter(i => i >= 0);
        dire('la copie porte des questions avec π et des questions sans', avecPi.length > 0 && avecPi.length < attendus.length,
            `réponses attendues : ${attendus.join(' ; ')}`);

        const m = await s.page.evaluate((avecPi) => {
            const r = (e) => e.getBoundingClientRect();
            const qs = [...document.querySelectorAll('#game-layer .au-q')];
            const tousLesPi = [...document.querySelectorAll('#game-layer [data-symbole="π"]')].filter(b => r(b).height > 0);
            const parQ = qs.map((q, i) => {
                const champ = q.querySelector('[data-champ]');
                const pi = q.querySelector('[data-symbole="π"]');
                const moins = q.querySelector('[data-symbole="−"]');
                // La touche π la plus proche de ce champ, où qu'elle soit sur la page.
                const proche = tousLesPi.map(b => Math.abs((r(b).top + r(b).bottom) / 2 - (r(champ).top + r(champ).bottom) / 2));
                return { i, veut: avecPi.includes(i), aPi: !!pi && r(pi).height > 0, aMoins: !!moins && r(moins).height > 0,
                    distance: proche.length ? Math.round(Math.min(...proche)) : null,
                    aCote: !!pi && Math.abs(r(pi).top - r(champ).top) < 12 && r(pi).left >= r(champ).right - 1,
                    largeChamp: Math.round(r(champ).width), cible: pi ? Math.round(Math.min(r(pi).width, r(pi).height)) : null };
            });
            return { parQ, auPied: document.querySelectorAll('#game-layer .au-pied [data-symbole]').length,
                deborde: document.documentElement.scrollWidth - innerWidth };
        }, avecPi);
        const veulent = m.parQ.filter(q => q.veut), autres = m.parQ.filter(q => !q.veut);
        const loin = Math.max(...veulent.map(q => q.distance ?? 99999));
        dire('la touche π est à côté du champ de chaque question qui la demande', veulent.every(q => q.aPi && q.aCote),
            `au plus loin : ${loin} px du champ (${veulent.length} question(s))`);
        dire('elle se touche du doigt, et le champ garde sa place', veulent.every(q => q.cible >= 44 && q.largeChamp >= 120),
            `touche de ${Math.min(...veulent.map(q => q.cible))} px, champ de ${Math.min(...veulent.map(q => q.largeChamp))} px au plus étroit`);
        dire('aucune touche π là où la réponse n\'en a pas', autres.every(q => !q.aPi));
        dire('le « − » est à côté de CHAQUE champ (il ne dit donc pas le signe)', m.parQ.every(q => q.aMoins));
        dire('le pied de la copie ne porte plus de touche', m.auPied === 0, `${m.auPied}`);
        dire('la page ne défile pas de côté', m.deborde <= 0, `${m.deborde} px`);

        // ELLE ÉCRIT DANS SA QUESTION — même quand on vient de toucher une autre.
        const k = avecPi[0], autre = autres[0].i;
        const champ = (i) => `#game-layer [data-champ="${i}"]`;
        await s.page.fill(champ(k), '12');
        await s.page.click(champ(autre));
        await s.page.click(`#game-layer .au-q[data-q="${k}"] [data-symbole="π"]`);
        await dormir(150);
        const ecrit = await s.page.evaluate(([a, b]) => [document.querySelector(a).value, document.querySelector(b).value], [champ(k), champ(autre)]);
        dire('π s\'écrit dans SA question, pas dans le dernier champ touché', ecrit[0] === '12π' && ecrit[1] === '', `« ${ecrit[0]} » et « ${ecrit[1]} »`);
        await s.page.click(`#game-layer .au-q[data-q="${autre}"] [data-symbole="−"]`);
        await dormir(150);
        dire('« − » aussi', (await s.page.inputValue(champ(autre))) === '−');
        await s.page.locator(`#game-layer .au-q[data-q="${k}"]`).screenshot({ path: `tools/tmp/pi-auto-${largeur}.png` });

        // RENDUE, LA COPIE NE S'ÉCRIT PLUS.
        await s.page.click('#game-layer [data-rendre]'); await dormir(300);
        await s.page.click('#game-layer [data-rendre]'); await dormir(900);
        const restent = await s.page.evaluate(() => [...document.querySelectorAll('#game-layer [data-symbole]')].filter(b => b.getBoundingClientRect().height > 0).length);
        dire('une fois la copie rendue, les touches ont disparu', restent === 0, `${restent}`);
        dire('aucune erreur de page, aucune fenêtre native', s.erreurs.length === 0 && s.fenetresNatives.length === 0);
        if (s.erreurs.length) console.log(s.erreurs.slice(0, 3));
    } finally { await s.fermer(); }
}
console.log(rates ? `\n${rates} MESURE(S) NE PASSE(NT) PAS.` : '\nTOUT PASSE.');
process.exit(rates ? 1 : 0);
