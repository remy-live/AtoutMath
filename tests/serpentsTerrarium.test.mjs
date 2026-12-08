// LES SERPENTS DANS UN TERRARIUM (remarque 135, jeu 27/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/colorierMorceaux.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('DU SABLE DANS UN CADRE DE MOUSSE', () => {
    assert.match(regle('.cm-grille'), /background: #3f6212;/, 'le cadre de mousse a disparu');
    assert.match(regle('.cm-case'), /background: #fbf1d6;/, 'le sable a disparu');
    assert.doesNotMatch(regle('.cm-case'), /var\(--bg-panel\)/);
});
