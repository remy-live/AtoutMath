// LE PUPITRE DU CANON (remarque 135, jeu 22/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/canon.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UN PUPITRE SOMBRE AUX TOUCHES DE MÉTAL', () => {
    assert.match(regle('.cn-pupitre'), /linear-gradient\(180deg, #1e293b, #0f172a\)/, 'le pupitre a disparu');
    assert.match(regle('.cn-chiffre'), /color: #e2e8f0;/);
    assert.doesNotMatch(regle('.cn-chiffre'), /var\(--bg-panel\)/, 'les touches sont revenues au blanc de la page');
});
