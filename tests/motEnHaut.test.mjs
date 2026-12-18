// REMARQUE 234 — « le message dans l'éditeur de parcours est mal situé, je
// l'aimerais en haut ». Et deux défauts vus en le mesurant : le mot compté
// comme un exercice, et comme dix questions de plus dans la durée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';

const SRC = sansCommentaires(readFileSync(new URL('../js/ui/builder.js', import.meta.url), 'utf8'));
const fonction = (nom) => { const i = SRC.indexOf(`function ${nom}(`); assert.ok(i >= 0, nom); return SRC.slice(i, SRC.indexOf('\n}\n', i)); };

test('UN CLIC SUR « + UN MESSAGE » POSE LE MOT EN TÊTE DU PARCOURS', () => {
    assert.match(SRC, /btnMot\.onclick = \(\) => ajouterUnMot\(0\);/);
});

test('UN MOT N\'EST NI UN EXERCICE NI DIX QUESTIONS', () => {
    assert.match(SRC, /const nbExos = steps\.length - nbMots;/);
    assert.match(fonction('pastilleDuree'), /steps\.filter\(s => !estUnMessage\(s\)\)/);
});
