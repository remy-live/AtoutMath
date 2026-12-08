// LA NAPPE DE LA PIZZERIA (remarque 135, jeu 26/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/pizza.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UNE NAPPE À CARREAUX ROUGES SOUS LA PIZZA', () => {
    const s = regle('.pz-scene');
    assert.match(s, /repeating-linear-gradient\(0deg, rgba\(220, 38, 38, \.16\)/);
    assert.match(s, /repeating-linear-gradient\(90deg, rgba\(220, 38, 38, \.16\)/, 'la nappe n\'a plus ses carreaux');
});
