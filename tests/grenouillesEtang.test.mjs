// LES GRENOUILLES SUR UN ÉTANG (remarque 135, jeu 14/30).
//
// Des nénuphars RONDS sur une bande d'eau, et le fond de chaque feuille dit
// encore QUI l'occupe — la feuille verte, la fleur rose —, comme sur la
// fiche de Rémy. La mesure au navigateur : `tools/sondeDefis.mjs grenouilles`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/grenouilles.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('UNE BANDE D\'EAU, DES NÉNUPHARS RONDS', () => {
    assert.match(regle('.gr-ruban'), /linear-gradient\(180deg, #38bdf8, #0e7490\)/);
    assert.match(regle('.gr-pad'), /border-radius: 50%/);
});

test('LE FOND DIT QUI OCCUPE LA FEUILLE', () => {
    assert.match(regle('.gr-pad--V'), /#bbf7d0/);
    assert.match(regle('.gr-pad--R'), /#fecdd3/);
});
