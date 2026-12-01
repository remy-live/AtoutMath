// LA RÉPONSE MARQUÉE JUSTE EST JUSTE — ET ELLE EST PARMI LES QUATRE.
//
// RÉMY, 1er décembre, capture à l'appui : « y pas la bonne réponse non ? »
//
//     Calcule (2 × 10⁻²) × (5 × 10⁴). Donne le résultat sous la forme a × 10ⁿ.
//     1 × 10⁻⁸      7 × 10²      1 × 10⁻⁶      1 × 10²
//
// Le produit vaut 10 × 10² = 1 × 10³. La proposition que le logiciel comptait
// juste, « 1 × 10² », est dix fois trop petite.
//
// LA CAUSE, lue dans le générateur : `scientifiqueTexte` prend des CHIFFRES
// (« 34 » → « 3,4 ») et on lui passait un NOMBRE. 2 × 5 = 10 devenait la
// suite de chiffres « 10 », donc la mantisse « 1,0 », donc « 1 ». Les autres
// paires tombaient sur un seul chiffre, où un nombre et sa suite de chiffres
// s'écrivent pareil : le défaut ne sortait que sur [2, 5].
//
// MESURÉ AVANT, par cette épreuve même : sur 600 produits tirés, ceux de la
// paire [2, 5] — un sur six — avaient une réponse « juste » fausse.
//
// On ne relit pas le code : on RECALCULE chaque question à partir de son
// énoncé, comme le ferait un élève, et l'on compare.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/ids.js';
import { puissancesProduitGenerator } from '../js/core/generators/puissancesProduit.js';

const HAUT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
/** « 5 × 10⁻⁴ » → [5, -4] ; `null` si ce n'est pas de cette forme. */
function lire(ecriture) {
    const m = /^\s*(\d+(?:,\d+)?)\s*×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)\s*$/.exec(String(ecriture));
    if (!m) return null;
    return [Number(m[1].replace(',', '.')), Number([...m[2]].map(c => HAUT[c]).join(''))];
}
/** La valeur d'une écriture, en (mantisse entre 1 et 10, exposant) — comparable sans flottants hasardeux. */
function norme([a, n]) {
    let m = a, e = n;
    while (m >= 10) { m /= 10; e += 1; }
    while (m < 1) { m *= 10; e -= 1; }
    return `${Math.round(m * 1e6) / 1e6}e${e}`;
}

function tirer(marche, combien) {
    return Array.from({ length: combien }, (_, i) => puissancesProduitGenerator.generate(
        { marches: [marche] }, { rng: makeRng(`${marche}-${i}`), index: 0, total: 1 }));
}
/** Les deux facteurs de l'énoncé : « (2 × 10⁻²) × (5 × 10⁴) ». */
function facteurs(it) {
    const m = /^\((.+?)\) ([×÷]) \((.+?)\)$/.exec(it.prompt.papier);
    assert.ok(m, `énoncé illisible : ${it.prompt.papier}`);
    return { g: lire(m[1]), signe: m[2], d: lire(m[3]) };
}

for (const marche of ['produit', 'quotient']) {
    test(`${marche.toUpperCase()} : la réponse comptée juste vaut bien le calcul`, () => {
        const fausses = [];
        for (const it of tirer(marche, 600)) {
            const { g, signe, d } = facteurs(it);
            assert.ok(g && d, `facteur illisible : ${it.prompt.papier}`);
            const vrai = signe === '×' ? [g[0] * d[0], g[1] + d[1]] : [g[0] / d[0], g[1] - d[1]];
            const dit = lire(it.answer);
            assert.ok(dit, `réponse illisible : ${it.answer}`);
            if (norme(dit) !== norme(vrai)) fausses.push(`${it.prompt.papier} → « ${it.answer} »`);
        }
        assert.equal(fausses.length, 0,
            `${fausses.length} réponse(s) « juste(s) » sur 600 sont fausses, par exemple : ${fausses.slice(0, 3).join(' ; ')}`);
    });

    test(`${marche.toUpperCase()} : quatre propositions, une seule vaut le calcul, et c'est celle qu'on compte`, () => {
        for (const it of tirer(marche, 600)) {
            const { g, signe, d } = facteurs(it);
            const vrai = norme(signe === '×' ? [g[0] * d[0], g[1] + d[1]] : [g[0] / d[0], g[1] - d[1]]);
            assert.equal(it.choices.length, 4, `${it.choices.length} propositions pour ${it.prompt.papier}`);
            const egales = it.choices.filter(c => { const l = lire(c.value); return l && norme(l) === vrai; });
            assert.equal(egales.length, 1,
                `${egales.length} proposition(s) valent le calcul pour ${it.prompt.papier} : ${it.choices.map(c => c.value).join(' | ')}`);
            assert.equal(String(egales[0].value), String(it.answer));
        }
    });

    test(`${marche.toUpperCase()} : la réponse a UN chiffre devant — c'est ce que l'exercice promet`, () => {
        // « ON NE RÉÉCRIT PAS LE RÉSULTAT EN SCIENTIFIQUE DE FORCE. Les nombres
        // sont choisis pour que la mantisse du résultat reste entre 1 et 10 » :
        // l'en-tête du générateur le dit, et [2, 5] ne le tenait pas.
        for (const it of tirer(marche, 600)) {
            const [a] = lire(it.answer);
            assert.ok(Number.isInteger(a) && a >= 1 && a <= 9, `${it.prompt.papier} → « ${it.answer} »`);
        }
    });
}

test('UNE FAUTE TYPE S\'ÉCRIT COMME L\'ÉLÈVE L\'ÉCRIRAIT : « 18 × 10³ », PAS « 1,8 × 10³ »', () => {
    // Le leurre « il a multiplié au lieu de diviser » vaut 6 × 3 = 18. Passé
    // lui aussi par la fonction des CHIFFRES, il sortait « 1,8 × 10ⁿ » — une
    // proposition que personne n'obtient en se trompant.
    let vus = 0;
    for (const it of tirer('quotient', 300)) {
        for (const c of it.choices) {
            const l = lire(c.value);
            assert.ok(l, `proposition illisible : ${c.value}`);
            assert.ok(Number.isInteger(l[0]), `une proposition à virgule : « ${c.value} » pour ${it.prompt.papier}`);
            if (l[0] >= 10) vus++;
        }
    }
    assert.ok(vus > 0, 'le leurre « nombres multipliés » ne sort plus jamais');
});

test('PLUS AUCUN NOMBRE N\'EST PASSÉ À LA FONCTION DES CHIFFRES', async () => {
    // Avec [2, 5] retirée, la bonne réponse n'a plus qu'un chiffre et les deux
    // écritures coïncident : remettre l'ancienne ligne ne ferait tomber aucune
    // des épreuves ci-dessus — VU avec `tools/epreuveTombe.mjs`. C'est donc la
    // CAUSE qu'on garde ici, pour le jour où une paire à deux chiffres
    // reviendra : `scientifiqueTexte` veut « 34 » pour 3,4, pas le nombre 34.
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync(new URL('../js/core/generators/puissancesProduit.js', import.meta.url), 'utf8'));
    assert.ok(!/scientifiqueTexte\(String\(/.test(src), 'un nombre est de nouveau lu comme une suite de chiffres');
    assert.match(src, /const bonne = forme\(mantisse, exposant\);/);
    assert.match(src, /const forme = \(a, n\) => `\$\{String\(a\)\.replace\('\.', ','\)\} × \$\{puissanceTexte\(n\)\}`;/);
});
