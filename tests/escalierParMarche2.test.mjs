// UNE MARCHE À DEUX RÉPONSES RESTE EN « QCM 2 » (remarque 222).
//
// Rémy, sur l'aperçu de « Divisible, oui ou non ? » qui annonçait « QCM 4 »
// à la question 2, puis le clavier : « bien vu ». La marche « divisible » ne
// pose que Oui / Non ; la grille ne promet plus ni quatre propositions ni le
// clavier. Les autres marches, qui ont quatre réponses et des nombres, gardent
// leur escalier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import '../js/core/activities/index.js';
import { getExerciseById } from '../js/data/catalog.js';
import { grilleDeLApercu } from '../js/games/configUI.js';

test('la marche Oui / Non de « Divisible » reste en QCM 2', () => {
    const exo = getExerciseById('num-divisibilite');
    const g = grilleDeLApercu(exo, { ...(exo.params || {}) }, 12, {});
    const ouiNon = g.colonnes.filter(c => c.m && c.m.id === 'divisible');
    assert.ok(ouiNon.length >= 2, 'la marche « divisible » a des questions');
    assert.deepEqual([...new Set(ouiNon.map(c => c.cle))], ['2']);
    // et les autres marches montent encore
    const autres = g.colonnes.filter(c => c.m && c.m.id !== 'divisible').map(c => c.cle);
    assert.ok(autres.includes('4') && autres.includes('k'), autres.join(' '));
});

test('un exercice sans marche garde son escalier entier', () => {
    const exo = getExerciseById('calc-add');
    const g = grilleDeLApercu(exo, { ...(exo.params || {}) }, 12, {});
    assert.deepEqual([...new Set(g.colonnes.map(c => c.cle))], ['2', '4', 'k']);
});
