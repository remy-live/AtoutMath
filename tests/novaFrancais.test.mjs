// NOVA EN FRANÇAIS (remarque 135, jeu 21/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/nova.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('« JOUER » ET « PARTEZ ! », PLUS « START » NI « GO ! »', () => {
    assert.match(JEU, /'▶ JOUER'/);
    assert.doesNotMatch(JEU, /'▶ START'|'GO !'/, 'un mot anglais est revenu sur l\'écran titre');
    assert.match(JEU, /'PARTEZ !'/);
});

// La consigne de « GLISSE » se réduisait jusqu'à 9 px pour tenir dans sa
// carte : coupée à son « · », chaque moitié garde la taille des autres.
test('LA CONSIGNE LONGUE DE L\'ÉCRAN TITRE SE COUPE EN DEUX LIGNES', () => {
    assert.match(JEU, /const lignes = v\.sous\.split\(' · '\);/, 'la consigne longue est de nouveau écrasée sur une ligne');
});
