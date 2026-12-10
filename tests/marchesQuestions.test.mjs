// ASSEZ DE QUESTIONS POUR TOUTES LES MARCHES, ET LES FRACTIONS PAR OPÉRATION —
// remarque 160.
//
// Rémy : « s'il y a des marches quand on commence les réglages, il faut avoir
// suffisamment de questions pour avoir toutes les marches », puis « au moins
// 4 questions par marche » ; et, devant « Fractions pas à pas » : « il faut
// séparer les opérations ». Mesuré dans le navigateur (8 barreaux ouverts sur
// 3 questions → 32 ; Pythagore, 6 marches → 24 ; « Tout décocher » ne relève
// rien ; un nombre baissé à la main reste baissé).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { marchesCochees, groupesDeMarches } from '../js/core/progression.js';
import { calculFractionsGenerator } from '../js/core/generators/calculFractions.js';
import { questionsPourLesMarches, QUESTIONS_PAR_MARCHE } from '../js/games/configUI.js';

test('QUATRE QUESTIONS PAR MARCHE COCHÉE, au moins — et l\'on ne fait que monter', () => {
    assert.equal(QUESTIONS_PAR_MARCHE, 4);
    assert.equal(questionsPourLesMarches(8, 3), 32);
    assert.equal(questionsPourLesMarches(2, 20), 20, 'un nombre déjà assez grand ne bouge pas');
    assert.equal(questionsPourLesMarches(13, 3, 50), 50, 'sans dépasser le plafond du réglage');
    const SRC = sansCommentaires(readFileSync('js/games/configUI.js', 'utf8'));
    const f = SRC.slice(SRC.indexOf('function assezDeQuestions('), SRC.indexOf('\n}\n', SRC.indexOf('function assezDeQuestions(')));
    assert.match(f, /if \(!n\) return;/, '« Tout décocher » ne relève rien');
    assert.match(f, /champ\._partage === false/, 'un jeu qui monte seul ne partage pas ses questions');
    assert.match(SRC, /if \(e\.target\.closest\('\[data-marches\]'\)\) assezDeQuestions\(racine\);/);
    assert.match(SRC, /setTimeout\(\(\) => \{ if \(racine\.isConnected\) assezDeQuestions\(racine\); \}, 0\);/);
});

test('LES FRACTIONS : un groupe par opération, et l\'ancien « revision » garde son sens', () => {
    const p = calculFractionsGenerator.params.find(x => x.type === 'marches');
    const groupes = groupesDeMarches(p.marches, p.groupes);
    assert.deepEqual(groupes.map(g => [g.cle, g.marches.map(m => m.id).join(',')]), [
        ['addition', '1,2,3'], ['produit', '4,5,6'], ['quotient', '7,8'],
        ['expressions', '9,10,11,12,ensemble']]);
    const ids = (params) => marchesCochees(params, p.marches, p.ancien).map(m => m.id).join(',');
    assert.equal(ids({ barreau: 'revision' }), '1,2,3,4,5,6,7,8', 'une étape enregistrée avant');
    assert.equal(ids({ barreau: 'quotient' }), '7,8');
});
