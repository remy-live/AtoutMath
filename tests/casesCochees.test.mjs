// CINQ MENUS DEVENUS DES CASES — remarque 160.
//
// Rémy, devant les menus déroulants restés au catalogue : « Tous ». Les
// figures de « Coder une figure », le programme de l'automate, le vocabulaire
// du pendu, les facteurs du Chasseur de diviseurs, le segment de la Chute des
// décimaux. On tire parmi ce qui est coché ; une étape enregistrée avec
// l'ancienne valeur unique garde son sens.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { casesCochees } from '../js/core/casesCochees.js';
import { exercices, paramSchemaOf } from '../js/data/catalog.js';
import { codageGenerator } from '../js/core/generators/codage.js';
import { creerPartie, ajouterCible, NIVEAUX } from '../js/core/diviseurs.js';
import { makeRng } from '../js/core/ids.js';

test('LA LECTURE COMMUNE : des cases, ou l\'ancienne valeur seule', () => {
    const toutes = ['a', 'b', 'c'];
    assert.deepEqual(casesCochees(['c', 'a'], toutes), ['a', 'c'], 'dans l\'ordre des cases');
    assert.deepEqual(casesCochees('b', toutes), ['b'], 'une étape d\'avant : une seule case');
    assert.deepEqual(casesCochees(3, ['1', '2', '3']), ['3'], 'un nombre se lit comme son texte');
    assert.deepEqual(casesCochees('ab', toutes, { ancien: { ab: ['a', 'b'] } }), ['a', 'b']);
    assert.deepEqual(casesCochees([], toutes, { defaut: ['b'] }), ['b'], 'aucune case : le défaut');
    assert.deepEqual(casesCochees('zz', toutes), toutes, 'rien de lisible : toutes');
});

test('LES CINQ RÉGLAGES SONT DES CASES', () => {
    const attendus = { 'geo-coder-figure': 'familles', 'geo-automate': 'niveau', 'logi-pendu': 'theme',
        'calc-diviseurs': 'niveau', 'dec-chute': 'niveau' };
    for (const [id, cle] of Object.entries(attendus)) {
        const exo = exercices.find(e => e.id === id);
        const p = paramSchemaOf(exo).find(x => x && x.id === cle);
        assert.equal(p && p.type, 'multiselect', `${id} : ${cle}`);
        assert.ok(Array.isArray(p.default), `${id} : un défaut en liste`);
    }
});

test('CODER UNE FIGURE : seulement les figures cochées, et « droites » relu comme avant', () => {
    const types = (familles) => new Set(Array.from({ length: 40 }, (_, k) =>
        codageGenerator.generate({ familles }, { rng: makeRng('cf' + k) }).meta.type));
    assert.deepEqual([...types(['losange'])], ['losange']);
    // DEUX CASES : l'ancien menu ne savait pas les lire, et rendait les quatre.
    assert.deepEqual([...types(['losange', 'carre'])].sort(), ['carre', 'losange']);
    assert.deepEqual([...types('droites')].sort(), ['carre', 'rectangle']);
    assert.equal(types(['carre', 'rectangle', 'losange', 'parallelogramme']).size, 4);
});

test('LE CHASSEUR DE DIVISEURS : chaque cible parmi les facteurs cochés', () => {
    const p = creerPartie({ niveau: 'facile', niveaux: ['facile', 'difficile'] });
    const rng = makeRng('div');
    const vus = new Set();
    for (let k = 0; k < 30; k++) vus.add(ajouterCible(p, rng, 2).niveau);
    assert.deepEqual([...vus].sort(), ['difficile', 'facile']);
    // Une seule case : aucun tirage, les parties d'avant restent les mêmes.
    const seul = creerPartie({ niveau: 'moyen', niveaux: ['moyen'] });
    const a = makeRng('meme'), b = makeRng('meme');
    assert.equal(ajouterCible(seul, a, 1).valeur, ajouterCible(creerPartie({ niveau: 'moyen' }), b, 1).valeur);
    assert.ok(NIVEAUX.moyen);
});

test('L\'AUTOMATE ET LA CHUTE TIRENT PARMI LES CASES, sans tirage quand il n\'y en a qu\'une', () => {
    const AUTO = sansCommentaires(readFileSync('js/games/automate.js', 'utf8'));
    assert.match(AUTO, /this\.niveaux = casesCochees\(this\.params\.niveau, Object\.keys\(TAILLES_NIVEAU\)/);
    assert.match(AUTO, /this\.niveaux\.length > 1 \? this\.rng\.pick\(this\.niveaux\) : this\.niveaux\[0\]/);
    const CHUTE = sansCommentaires(readFileSync('js/games/chuteDecimaux.js', 'utf8'));
    assert.match(CHUTE, /casesCochees\(this\.params\.niveau, \['1', '2', '3', '4'\]/);
    assert.match(CHUTE, /if \(this\.niveaux\.length > 1\) this\.niveau = this\.rng\.pick\(this\.niveaux\);\s*\n\s*this\.tour = genererChute/);
});
