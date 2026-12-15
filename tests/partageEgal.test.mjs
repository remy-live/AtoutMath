// « TOUT, À PARTS ÉGALES » TIENT CE QUE SON NOM PROMET.
//
// Rémy, deux captures du Chat Géomètre : « regarde si je mets 13 ou 12
// questions ». Treize questions pour treize figures donnaient une question
// chacune ; DOUZE donnaient 3, 3, 3, 3 sur quatre figures, et rien aux neuf
// autres. Le bouton vidait le partage et rendait la main à `partageEnBas` —
// la règle « rester en bas plus longtemps », juste pour un escalier de
// notions, fausse pour un bouton qui dit « à parts égales ».
//
// Le bouton écrit maintenant `egal` : un partage égal qui suit le total, que
// la barre, les générateurs et l'aide lisent tous par `lireLongueurs`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { decoupeMarches, lireLongueurs } from '../js/core/progression.js';

const treize = Array.from({ length: 13 }, (_, k) => ({ id: `f${k + 1}`, nom: `Figure ${k + 1}` }));

test('« egal » : douze questions sur treize figures, une chacune et une seule sans', () => {
    const coupe = decoupeMarches(treize, 12, { repartitionMarches: 'egal' });
    assert.deepEqual(coupe.map(z => z.n), [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0]);
});

test('« egal » suit le total : vingt questions sur treize figures', () => {
    const parts = lireLongueurs('egal', 13, 20);
    assert.equal(parts.reduce((s, n) => s + n, 0), 20);
    assert.ok(Math.max(...parts) - Math.min(...parts) <= 1, parts.join(','));
});

test('sans rien d\'écrit, la règle « rester en bas » demeure', () => {
    const coupe = decoupeMarches(treize, 12, {});
    assert.deepEqual(coupe.map(z => z.n).slice(0, 4), [3, 3, 3, 3]);
});

test('le bouton « à parts égales » écrit « egal », il ne vide plus le partage', () => {
    const src = sansCommentaires(readFileSync(new URL('../js/games/configUI.js', import.meta.url), 'utf8'));
    const i = src.indexOf("btn.dataset.equitable === '1'");
    assert.ok(i > 0, 'le bouton express est introuvable');
    const bloc = src.slice(i, src.indexOf('}', i));
    assert.match(bloc, /rep\.value\s*=\s*'egal'/);
});
