// LES THÈMES DU VOCABULAIRE SE COCHENT (remarque 145, suite).
//
// Rémy : « je peux avoir envie de faire la marche 4 et 6 ». Les quatre jeux de
// vocabulaire n'offraient qu'un menu : « tout le vocabulaire », ou UN chapitre.
// Les angles et la géométrie, qu'on révise ensemble, ne se disaient pas. Ce
// que la grille montre vraiment est mesuré dans tools/casesJeuxDeClasse.mjs ;
// ici, le lexique et le catalogue.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { getExerciseById, paramSchemaOf } from '../js/data/catalog.js';
import { LEXIQUE, motsDisponibles, themesDe, themeRelu, nomDesThemes } from '../js/core/motsCaches.js';

const n = (theme) => motsDisponibles({ theme, niveauMax: 3 }).length;
const SIX = ['geometrie', 'angles', 'nombres', 'calcul', 'mesures', 'litteral'];

test('un mot seul garde son sens, une liste fait l\'union', () => {
    // Les parcours enregistrés et les feuilles disent encore « tout », « angles ».
    assert.equal(n('angles'), n(['angles']));
    assert.equal(n('tout'), LEXIQUE.filter(m => !m.bouchon).length);
    // TOUT COCHÉ DIT CE QUE DISAIT « TOUT » — et rien de coché aussi.
    assert.equal(n(SIX), n('tout'));
    assert.equal(n([]), n('tout'));
    // Deux chapitres ensemble : chaque mot vient de l'un ou de l'autre.
    const ag = motsDisponibles({ theme: ['angles', 'geometrie'], niveauMax: 3 });
    assert.ok(ag.length > n('angles') && ag.length > n('geometrie'));
    for (const m of ag) {
        assert.ok([m.theme, ...(m.aussi || [])].some(t => t === 'angles' || t === 'geometrie'), m.mot);
    }
    // UN MOT RANGÉ AILLEURS QUI APPARTIENT AUSSI À CE CHAPITRE en est : ANGLE
    // est de la géométrie, et du vocabulaire des angles (`aussi`).
    assert.ok(motsDisponibles({ theme: ['angles'], niveauMax: 3 }).some(m => m.mot === 'ANGLE'),
        'ANGLE ne sort plus pour les angles');
    // Un mot rangé dans les deux (BISSECTRICE) ne sort qu'une fois.
    assert.equal(new Set(ag.map(m => m.mot)).size, ag.length);
});

test('relire un réglage : liste, mot, ou défaut de l\'exercice', () => {
    assert.deepEqual(themesDe('tout'), []);
    assert.deepEqual(themeRelu(['angles', 'inconnu']), ['angles']);
    assert.equal(themeRelu([], 'angles'), 'tout');
    assert.equal(themeRelu('inconnu', 'angles'), 'angles');
    assert.equal(nomDesThemes(['angles', 'geometrie']), 'Le vocabulaire des angles, Géométrie');
    assert.equal(nomDesThemes(SIX), 'Tout le vocabulaire');
});

test('les quatre jeux de vocabulaire offrent des CASES, et « tout coché » vaut l\'ancien « tout »', () => {
    // LE PIÈGE ÉVITÉ : trois de ces menus n'avaient pas « Le calcul littéral »
    // à part, mais leur « Tout » le comprenait. Tout cocher parmi cinq thèmes
    // aurait perdu ces mots sans un mot pour le dire.
    const lexique = [...new Set(LEXIQUE.map(m => m.theme))].sort();
    for (const id of ['voc-anagrammes', 'voc-mots-croises', 'voc-mot-code', 'voc-mots-caches']) {
        const p = paramSchemaOf(getExerciseById(id)).find(x => x && x.id === 'theme');
        assert.equal(p.type, 'multiselect', `${id} : encore un menu`);
        const offerts = p.options.map(o => o.value);
        assert.ok(!offerts.includes('tout'), `${id} : « tout » reste une option au lieu de tout cocher`);
        assert.deepEqual([...offerts].sort(), lexique, `${id} : les cases ne couvrent pas le lexique`);
    }
});
