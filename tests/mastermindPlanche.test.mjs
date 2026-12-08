// LE MASTERMIND SUR SA PLANCHE (remarque 135, jeu 12/30).
//
// AVANT : des ronds creux sur la page blanche. APRÈS : une planche de noyer,
// des trous où se plantent les fiches, des fiches bombées. Les réponses
// gardent leurs MOTS — « bien placés », « mal placés » —, ce qui évite la
// confusion des chevilles noires et blanches. La mesure au navigateur :
// `tools/sondeMastermind.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/mastermind.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('UNE PLANCHE DE BOIS, DES TROUS, DES FICHES BOMBÉES', () => {
    assert.match(regle('.mm-table'), /linear-gradient\(170deg, #8a5a33, #64401f\)/, 'la planche a disparu');
    assert.match(regle('.mm-jeton--vide'), /radial-gradient\(circle at 50% 38%, #24150a/, 'les trous ont disparu');
    assert.match(regle('.mm-jeton:not(.mm-jeton--vide)::after'), /radial-gradient/, 'les fiches ne sont plus bombées');
});

test('LA CASE VISÉE SE VOIT SUR LE BOIS', () => {
    assert.doesNotMatch(regle('.mm-jeton--vise'), /#6d5cf6/, 'le violet de la case visée se perd sur le noyer');
});
