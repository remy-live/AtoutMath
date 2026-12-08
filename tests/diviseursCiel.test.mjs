// LE CIEL DU CHASSEUR DE DIVISEURS (remarque 135, jeu 23/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/diviseurs.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('DEUX NÉBULEUSES, UNE PLANÈTE, ET UN FOND QUI NE BOUGE PAS', () => {
    const c = regle('.dv-ciel');
    assert.match(c, /rgba\(147, 51, 234, \.28\)/, 'la nébuleuse a disparu');
    assert.match(c, /circle 90px at 100% 34%, #3b82f6/, 'la planète a disparu, ou n\'a plus son rayon fixe');
    // Posée en pourcentages au ras de l'horizon, elle débordait sous la ligne
    // rouge et passait sous la consigne du bas, au téléphone.
    assert.doesNotMatch(c, /circle[^,]* at \d+% 1\d\d%/, 'une planète est posée SOUS le bas du ciel');
    assert.doesNotMatch(c, /animation/, 'le fond bouge : il gêne la lecture des nombres');
});
