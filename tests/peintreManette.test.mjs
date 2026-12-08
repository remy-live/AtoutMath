// LA MANETTE DU PEINTRE (remarque 135, jeu 24/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/skweek.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UNE MANETTE DE LA NUIT DU TERRAIN', () => {
    assert.match(regle('.sk-pied'), /linear-gradient\(180deg, #2e2a6b, #1e1b4b\)/, 'la manette a disparu');
    assert.match(regle('.sk-fleche'), /color: #e0e7ff;/);
    assert.doesNotMatch(regle('.sk-fleche'), /var\(--bg-panel\)/, 'les flèches sont revenues au fond de la page');
});
