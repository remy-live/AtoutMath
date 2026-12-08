// LE JOURNAL DES FRICTIONS GARDE UNE SEULE FORME DE TITRE (remarque 111).
//
// Le rappel de début de session comptait les entrées par la forme de leurs
// titres — et le journal en avait pris cinq. Mesuré le 8 décembre : 43 entrées
// annoncées sur 435, aucune depuis le 29 septembre. Un rappel qui se tait
// ressemble exactement à un journal vide.
//
// Le rappel lit maintenant le journal par `tools/frictions.mjs` (une entrée,
// c'est un titre suivi d'une puce, quelle que soit sa forme), et cette
// épreuve garde la forme unique : `## Titre — date`. Une entrée écrite
// autrement fait tomber l'épreuve, avec le remède : `node tools/frictions.mjs
// --normaliser`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lireLeJournal, JOURNAL } from '../tools/frictions.mjs';

const TEXTE = readFileSync(JOURNAL, 'utf8');
const LIGNES = TEXTE.split('\n');

test('CHAQUE ENTRÉE DU JOURNAL A UN TITRE « ## Titre — date »', () => {
    const entrees = lireLeJournal(TEXTE);
    assert.ok(entrees.length > 400, `${entrees.length} entrées lues : la lecture du journal ne marche plus`);
    const autres = entrees.filter(e => !/^## \S/.test(LIGNES[e.ligne - 1]) || /^## \*\*/.test(LIGNES[e.ligne - 1]));
    assert.deepEqual(autres.map(e => `l. ${e.ligne} : ${LIGNES[e.ligne - 1].slice(0, 70)}`), [],
        'des titres écrits autrement passent sous le rappel — node tools/frictions.mjs --normaliser');
});

test('UNE ENTRÉE FERMÉE DIT CE QUI LA REMPLACE', () => {
    const fermees = lireLeJournal(TEXTE).filter(e => e.ferme);
    assert.ok(fermees.length >= 50);
    // LES FERMETURES DU 8 DÉCEMBRE ET APRÈS portent la ligne « Fermée le … — ce qui la remplace ».
    const recentes = fermees.filter(e => /^- \*Fermée le /.test(LIGNES[e.ligne + 1] || ''));
    assert.ok(recentes.length >= 38, `${recentes.length} fermetures disent ce qui les remplace`);
    for (const e of recentes) assert.match(LIGNES[e.ligne + 1], /\* — \S/, `l. ${e.ligne} : fermée sans dire par quoi`);
});

test('LE RAPPEL DE DÉBUT DE SESSION COMPTE PAR L\'OUTIL, et non par une forme de titre', () => {
    const reglages = readFileSync(new URL('../.claude/settings.json', import.meta.url), 'utf8');
    assert.match(reglages, /tools\/frictions\.mjs\\" --compte/);
    assert.doesNotMatch(reglages, /grep -c \\"\^## /, 'l\'ancien compte par motif est revenu');
});
