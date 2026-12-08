// LE SERPENT LITTÉRAL DANS UN PRÉ, AVEC DES YEUX (remarque 135, jeu 20/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/serpent.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UN PRÉ, PAS UNE FEUILLE', () => {
    assert.match(regle('.sp-fond'), /fill: #8cc66d;/, 'le pré a disparu');
});
test('LA TÊTE A DES YEUX, ET ILS NE SONT QUE SUR LA TÊTE', () => {
    assert.match(JEU, /const YEUX = '<circle/);
    assert.match(JEU, /\$\{i === 0 \? YEUX : ''\}/, 'les yeux ne sont plus posés sur la tête seule');
});
