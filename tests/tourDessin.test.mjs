// LA TOUR DE HANOÏ : UN SOCLE DE BOIS, DES CONDUITS DE VERRE (remarque 135, jeu 13/30).
//
// Le dessin est celui de Rémy — des CONDUITS où les boules descendent, pas
// des piquets — et il reste. Ce qui change : la matière. La mesure au
// navigateur : `tools/sondeDefis.mjs tour`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/tourBrahma.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('LE SOCLE EST DE BOIS, LES CONDUITS DE VERRE, LES BOULES BOMBÉES', () => {
    assert.match(regle('.tb-socle'), /linear-gradient\(180deg, #a0703f, #6b4423\)/);
    assert.match(regle('.tb-conduit'), /rgba\(226, 232, 240, \.92\)/);
    assert.match(regle('.tb-boule::after'), /radial-gradient\(circle at 34% 28%/);
});

test('LA BOULE GARDE SA TAILLE : LE REFLET NE PREND PAS DE PLACE', () => {
    assert.match(regle('.tb-boule::after'), /position: absolute; inset: 0;/);
    assert.match(regle('.tb-boule::after'), /pointer-events: none/);
});
