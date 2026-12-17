// L'APERÇU VIVANT DU VOLET « L'ÉTAPE » (remarque 220).
//
// Rémy, capture de l'aperçu épinglé du catalogue : « tu as déjà qqch qui donne
// l'aperçu, c'est ça que je veux voir à droite quand on clique sur l'exercice
// mais en petit et on peut passer les questions ». L'épreuve garde :
//   · le MÊME moteur que l'aperçu du catalogue et des réglages (`launchPreview`),
//     avec les réglages de l'étape, `depuis` et `nbItems` ;
//   · la mise à l'échelle du catalogue (`adapterAuContenu`) ;
//   · ‹ et « Question suivante » qui changent de question ;
//   · un cadre qui survit au redessin du volet tant que l'étape ne change pas ;
//   · un jeu qu'on arrête quand on replie le volet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const B = sansCommentaires(readFileSync('js/ui/builder.js', 'utf8'));
const corps = (nom) => {
    const i = B.indexOf(`function ${nom}(`);
    assert.ok(i >= 0, nom);
    return B.slice(i, B.indexOf('\nfunction ', i + 10));
};

test('le volet monte l\'exercice par launchPreview, à la question choisie', () => {
    const m = corps('monterLApercuDuVolet');
    assert.match(m, /launchPreview\(exo, toile, step\.overrides \|\| \{\},\s*\{ muet: true, depuis: apercuVolet\.rang, nbItems: total \}\)/);
    assert.match(m, /adapterAuContenu\(deroulerLesDefilants\(toile\)/);
});

test('‹ et « Question suivante » changent de question', () => {
    assert.match(B, /data-vap-suivante>\$\{escapeHtml\(motDeRelance\(exo\)\)\}/);
    assert.match(B, /apercuVolet\.rang \+= d\.vapSuivante !== undefined \? 1 : -1;/);
});

test('le cadre survit au redessin, et s\'arrête quand on replie', () => {
    const d = corps('dessinerLeVolet');
    assert.match(d, /neuf\.replaceWith\(ancien\)/);
    assert.equal((B.match(/fermerProprietes\(\); arreterLApercuDuVolet\(\); apercuVolet\.cle = null;/g) || []).length, 2);
});
