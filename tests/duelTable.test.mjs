// LE DUEL SUR UNE TABLE DE PING-PONG (remarque 135, jeu 25/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/duel.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('LE BLEU D\'UNE TABLE, SES LIGNES BLANCHES, UN FILET BLANC', () => {
    assert.match(regle('.du-terrain'), /#1e3a8a;/, 'la table a disparu');
    assert.match(regle('.du-terrain'), /border-top: 3px solid #f8fafc;/);
    assert.match(regle('.du-filet'), /border-top: 4px solid #e2e8f0;/, 'le filet n\'est plus blanc');
});
