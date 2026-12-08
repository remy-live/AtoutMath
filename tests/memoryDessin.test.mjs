// LE MEMORY DES TABLES DESSINÉ COMME DE VRAIES CARTES (remarques 135-136).
//
// Rémy l'a choisi en premier des trente jeux à redessiner. Le dessin change,
// les règles non : ces épreuves gardent ce que le dessin a gagné — un dos
// vide, une face qui porte le calcul, un vrai retournement —, et
// `tests/memoryPaire.test.mjs` garde les règles. La mesure au navigateur est
// `tools/sondeMemory.mjs` (au poste et à 390 px).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/math_memory.js', import.meta.url), 'utf8'));

/** Le corps d'une règle CSS du gabarit, lu jusqu'à son accolade fermante. */
function regle(selecteur) {
    const i = JEU.indexOf(`${selecteur} {`);
    assert.ok(i >= 0, `la règle « ${selecteur} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
}

/** Le corps de la boucle qui fabrique les cartes. */
function fabrique() {
    const i = JEU.indexOf('pairsData.forEach((data, index) => {');
    assert.ok(i >= 0, 'la boucle qui fabrique les cartes a disparu');
    return JEU.slice(i, JEU.indexOf('this.cards.push(', i));
}

test('LE CALCUL N\'EST ÉCRIT QUE SUR LA FACE ; LE DOS EST VIDE', () => {
    const f = fabrique();
    assert.match(f, /face\.textContent = data\.text/, 'la face ne porte plus le calcul');
    assert.doesNotMatch(f, /el\.textContent\s*=/, 'le calcul est de nouveau écrit sur la carte entière');
    assert.doesNotMatch(f, /dos\.(textContent|innerHTML|innerText)\s*=/, 'le dos porte du texte : il se lirait');
    assert.doesNotMatch(JEU, /color:\s*transparent/, 'on cache de nouveau le texte en le peignant transparent');
});

test('UNE OPÉRATION PORTE « × » DANS SES COINS, UN RÉSULTAT « = », PEINTS PAR LA FEUILLE', () => {
    assert.match(fabrique(), /face\.dataset\.coin = data\.type === 'question' \? '×' : '='/);
    assert.match(regle('.memory-face::before, .memory-face::after'), /content:\s*attr\(data-coin\)/,
        'les index de coin ne viennent plus de data-coin : ils entreraient dans le texte de la carte');
});

test('LA CARTE TOURNE : DEUX FACES DOS À DOS, CACHÉES QUAND ELLES TOURNENT LE DOS', () => {
    assert.match(regle('.memory-card.hidden .memory-tourne'), /rotateY\(180deg\)/, 'une carte cachée ne tourne plus');
    assert.match(regle('.memory-dos'), /transform:\s*rotateY\(180deg\)/, 'le dos n\'est plus monté à l\'envers');
    const faces = regle('.memory-dos, .memory-face');
    assert.match(faces, /backface-visibility:\s*hidden/, 'sans backface-visibility, la face se lit à travers le dos');
    assert.match(faces, /-webkit-backface-visibility:\s*hidden/, 'Safari (iPad) veut le préfixe');
    assert.match(regle('.memory-tourne'), /transform-style:\s*preserve-3d/);
});

test('UNE PAIRE TROUVÉE LAISSE SA PLACE ; LE MOUVEMENT SE COUPE SUR DEMANDE', () => {
    assert.match(regle('.memory-card.matched .memory-tourne'), /opacity:\s*0/);
    assert.doesNotMatch(regle('.memory-card.matched'), /opacity|transform/,
        'c\'est la carte entière qui s\'efface : sa place en pointillés disparaît avec elle');
    assert.match(regle('.memory-card.matched::before'), /dashed/);
    const i = JEU.indexOf('@media (prefers-reduced-motion: reduce)');
    assert.ok(i >= 0, 'plus rien ne coupe le retournement pour qui l\'a demandé');
    assert.match(JEU.slice(i, i + 300), /\.memory-tourne[^{]*\{\s*transition:\s*none/);
});
