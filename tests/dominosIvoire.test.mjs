// LES DOMINOS EN IVOIRE (remarque 135, jeu 17/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/dominos.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('UNE PIÈCE D\'IVOIRE, À L\'ENCRE FIXE, AVEC SA GOUPILLE', () => {
    assert.match(regle('.dm-piece'), /background: #fffaf0;/, 'la pièce n\'est plus en ivoire');
    assert.doesNotMatch(regle('.dm-piece'), /var\(--bg-panel\)/, 'la pièce suit le thème : noire en thème sombre');
    assert.match(regle('.dm-demi'), /color: #1c1917;/, 'l\'encre suit le thème : blanc sur ivoire en thème sombre');
    assert.match(regle('.dm-piece::after'), /radial-gradient\(circle at 35% 30%, #fef3c7, #b45309\)/, 'la goupille a disparu');
});

// LE MILIEU DU DOMINO : le trait entre les deux moitiés, posée ou en
// réserve, couchée ou debout. En couleur de thème, il devenait clair sur
// l'ivoire en thème sombre — le domino n'avait plus de milieu.
test('LE TRAIT DU MILIEU EST GRAVÉ À L\'ENCRE FIXE, PARTOUT', () => {
    const traits = JEU.split('\n').filter((l) => l.includes('.dm-demi + .dm-demi {'));
    assert.equal(traits.length, 3, `on attendait trois règles du trait du milieu, on en lit ${traits.length}`);
    for (const t of traits) assert.match(t, /solid #1c1917/, `un trait du milieu suit le thème : ${t.trim()}`);
});
