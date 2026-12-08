// LES ARPENTEURS SUR UN PRÉ (remarque 135, jeu 16/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/arpenteurs.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UN PRÉ VERT, QUADRILLÉ AU CORDEAU, CEINT D\'UNE CLÔTURE', () => {
    const t = regle('.ar-terrain');
    assert.match(t, /background-color: #a7d98b;/, 'le pré a disparu');
    assert.doesNotMatch(t, /var\(--bg-plateau\)/, 'le terrain est revenu au fond de la page');
    assert.match(t, /0 0 0 4px #8b5a2b/, 'la clôture a disparu');
});
