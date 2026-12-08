// LE PARKING EST UN PARKING (remarque 135, jeu 15/30).
//
// Un goudron foncé, des places peintes en blanc, la place de dégagement en
// pointillés jaunes — c'est elle le sujet du jeu. La mesure au navigateur :
// `tools/sondeDefis.mjs parking`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/parking.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('UN GOUDRON FONCÉ, DES PLACES PEINTES EN BLANC', () => {
    assert.match(regle('.pk-sol'), /background: #4b5563/);
    assert.match(regle('.pk-case'), /background: #374151; border: 2px solid rgba\(248, 250, 252, \.92\)/);
});

test('LA PLACE DE DÉGAGEMENT EN POINTILLÉS JAUNES', () => {
    assert.match(regle('.pk-case--place'), /border-style: dashed; border-color: #facc15/);
});
