// « Y A PAS LA BONNE RÉPONSE, NON ? » — le produit de deux écritures, à l'écran.
//
// Rémy, capture à l'appui : sur (2 × 10⁻²) × (5 × 10⁴), les quatre propositions
// étaient 1 × 10⁻⁸, 7 × 10², 1 × 10⁻⁶ et 1 × 10². Le produit vaut 1 × 10³.
//
//   node tools/sondeProduitDePuissances.mjs [combien]
//
// Elle ouvre l'exercice comme un élève, huit fois, sur les marches « produit »
// et « quotient » : à chaque fois elle LIT l'énoncé et les quatre propositions,
// refait le calcul, vérifie qu'une proposition et une seule porte le résultat,
// la clique, et regarde que le logiciel la compte juste. L'épreuve
// tests/produitDePuissancesJuste.test.mjs en tire 600 dans le moteur ; ceci
// vérifie que l'écran dit la même chose.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const COMBIEN = Number(process.argv[2]) || 8;
const HAUT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '−': '-' };
const lire = (t) => {
    const m = /(\d+(?:,\d+)?)\s*×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻−]+)/.exec(String(t));
    return m ? [Number(m[1].replace(',', '.')), Number([...m[2]].map(c => HAUT[c]).join(''))] : null;
};
const norme = ([a, n]) => { let m = a, e = n; while (m >= 10) { m /= 10; e++; } while (m < 1) { m *= 10; e--; } return `${Math.round(m * 1e6) / 1e6}e${e}`; };

let rates = 0;
const s = await ouvrirSonde({ largeur: 1280, hauteur: 800 });
try {
    await s.identifier();
    let jouees = 0, sansBonne = 0, refusees = 0;
    // UNE QUESTION PAR OUVERTURE, et non douze à la suite : entre deux
    // questions un voile de verdict recouvre l'écran, et l'on ne mesure pas ici
    // la façon de le passer. Chaque ouverture tire une graine neuve.
    for (let i = 0; i < COMBIEN; i++) {
        await s.ouvrirExercice('num-puissances-produit', { marches: [i % 2 ? 'quotient' : 'produit'] }, { questions: 3 });
        await s.doitExister('#game-layer .game-question', 'la question');
        await s.doitExister('#game-layer .prio-btn', 'une proposition');
        await dormir(400);
        const vu = await s.page.evaluate(() => ({
            enonce: document.querySelector('#game-layer .game-question').textContent.replace(/\s+/g, ' ').trim(),
            // `.prio-btn` : lu dans l'écran lui-même — les propositions de
            // l'activité « buttons » sont des blocs, pas des `<button>`.
            choix: [...document.querySelectorAll('#game-layer .prio-btn')].filter(b => b.getBoundingClientRect().height > 0)
                .map(b => b.textContent.replace(/\s+/g, ' ').trim())
        }));
        const m = /\((.+?)\)\s*([×÷])\s*\((.+?)\)/.exec(vu.enonce);
        if (!m) { console.log('  énoncé illisible :', vu.enonce); rates++; break; }
        const g = lire(m[1]), d = lire(m[3]);
        const vrai = norme(m[2] === '×' ? [g[0] * d[0], g[1] + d[1]] : [g[0] / d[0], g[1] - d[1]]);
        const bons = vu.choix.filter(c => lire(c) && norme(lire(c)) === vrai);
        jouees++;
        // DEUX PROPOSITIONS AU MOINS, PAS FORCÉMENT QUATRE : ouverte par la
        // sonde, la première question n'en montre que deux — sur le code
        // d'avant comme sur celui-ci (vérifié). Ce qu'on exige, c'est qu'une
        // et une seule vaille le calcul.
        if (vu.choix.length < 2 || bons.length !== 1) {
            sansBonne++;
            console.log(`  ✘ ${m[0]} : ${bons.length} bonne(s) proposition(s) parmi ${vu.choix.join(' | ')}`);
            continue;
        }
        await s.page.evaluate((texte) => {
            const b = [...document.querySelectorAll('#game-layer .prio-btn')].find(x => x.textContent.replace(/\s+/g, ' ').trim() === texte);
            if (b) b.click();
        }, bons[0]);
        await dormir(700);
        const compte = await s.page.evaluate(() => window.__sondeRunner.session.correctCount);
        if (compte !== 1) { refusees++; console.log(`  ✘ ${m[0]} : « ${bons[0]} » cliquée, et le logiciel ne la compte pas juste (${compte})`); }
        else console.log(`  ✔ ${m[0]} → « ${bons[0]} », parmi ${vu.choix.join(' | ')}`);
    }
    console.log(`\n${jouees} question(s) jouée(s) : ${sansBonne} sans bonne proposition, ${refusees} bonne(s) réponse(s) refusée(s).`);
    if (jouees < COMBIEN || sansBonne || refusees) rates++;
    if (s.erreurs.length || s.fenetresNatives.length) { rates++; console.log(s.erreurs.slice(0, 3)); }
} finally { await s.fermer(); }
console.log(rates ? '\nQUELQUE CHOSE NE VA PAS.' : '\nLA BONNE RÉPONSE EST TOUJOURS LÀ, ET ELLE EST COMPTÉE JUSTE.');
process.exit(rates ? 1 : 0);
