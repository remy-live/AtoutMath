// LA BALANCE DE LAITON (remarque 135, jeu 28/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/balance.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UN FLÉAU DE LAITON, UN PIED DE NOYER : PLUS L\'ENCRE DU THÈME', () => {
    assert.match(regle('.bl-fleau'), /fill: #b7791f;/);
    assert.match(regle('.bl-pied'), /fill: #6b4423;/);
    assert.match(regle('.bl-plateau'), /fill: #fde68a;/);
    for (const sel of ['.bl-fleau', '.bl-pied', '.bl-plateau', '.bl-couteau']) {
        assert.doesNotMatch(regle(sel), /var\(--text-main\)/, `${sel} prend l'encre du thème`);
    }
});
