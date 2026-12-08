// LES AMIS DE DIX SUR UN TAPIS DE CARTES (remarque 135, jeu 18/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/dix.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UN TAPIS VERT, DE VRAIES CARTES', () => {
    assert.match(regle('.dx-table'), /radial-gradient\(ellipse at 50% 35%, #1f8a4c, #0f5132\)/, 'le tapis a disparu');
    assert.match(regle('.dx-carte'), /aspect-ratio: 3 \/ 4;/, 'les cartes ne sont plus des cartes');
    assert.match(regle('.dx-carte'), /background: #fffdf8;/);
});
test('LA CARTE PRISE SE VOIT SUR LE TAPIS', () => {
    assert.match(regle('.dx-carte--prise'), /border-color: #fbbf24;/);
});
