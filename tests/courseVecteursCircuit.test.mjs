// LA COURSE DE VECTEURS DANS L'HERBE (remarque 135, jeu 29/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/courseVecteurs.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('LA PELOUSE AUTOUR, UN BITUME CLAIR OÙ LE QUADRILLAGE SE LIT', () => {
    assert.match(regle('.cv-hors'), /fill: #7cb860;/, 'la pelouse a disparu');
    assert.match(regle('.cv-sol'), /fill: #e5e7eb;/, 'la piste n\'est plus un bitume clair');
    assert.match(regle('.cv-grille'), /stroke: rgba\(51, 65, 85, \.32\)/);
});
