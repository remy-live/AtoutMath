// LA CHUTE DES DÉCIMAUX EN PLEIN CIEL (remarque 135, jeu 19/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/chuteDecimaux.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UN CIEL À NUAGES, UNE BRIQUE DE TERRE CUITE, UN RUBAN DE MÈTRE', () => {
    assert.match(regle('.cd-ciel'), /linear-gradient\(180deg, #7dd3fc 0%, #e0f2fe 100%\)/, 'le ciel a disparu');
    assert.match(regle('.cd-brique'), /linear-gradient\(180deg, #c2410c, #9a3412\)/, 'la brique n\'est plus de terre cuite');
    assert.match(regle('.cd-axe'), /background: #facc15;/, 'le ruban de mètre a disparu');
});
