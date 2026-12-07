// LE BILAN EN TABLEUR — Rémy, remarque 100 : « 5. Oui ».
// Voir js/core/bilanCsv.js : un fichier qui s'ouvre d'un double-clic dans un
// tableur français, et des NOMBRES qu'on peut trier et moyenner.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { csvDuBilan, nomDuFichierDuBilan, COLONNES_DU_BILAN } from '../js/core/bilanCsv.js';

const LEA = { firstName: 'MARTIN Léa', totalQuestions: 40, successRate: 0.675, timeSeconds: 3900,
    openErrors: 2, lastNote: { note: 13.5, sur: 20 }, lastSeenAt: Date.UTC(2026, 11, 7, 10) / 1000,
    weakSkills: [{ skillId: 'num.frac.add' }] };
const TOM = { firstName: 'Tom; « le grand »', totalQuestions: 0, successRate: null, timeSeconds: 0,
    openErrors: 0, lastNote: null, lastSeenAt: null, weakSkills: [] };

test('LE FICHIER S\'OUVRE TOUT SEUL : BOM, point-virgule, fins de ligne Windows', () => {
    const csv = csvDuBilan([LEA], '5e B');
    assert.equal(csv[0], '﻿', 'sans BOM, Excel lit « Léa » en « LÃ©a »');
    assert.ok(csv.endsWith('\r\n'));
    const lignes = csv.slice(1).split('\r\n').filter(Boolean);
    assert.equal(lignes.length, 2);
    assert.equal(lignes[0], COLONNES_DU_BILAN.join(';'));
});

test('DES NOMBRES, PAS DES PHRASES : 68 et non « 68 % », 65 minutes, « 13,5 »', () => {
    const [, l] = csvDuBilan([LEA], '5e B').slice(1).split('\r\n');
    const c = l.split(';');
    assert.deepEqual(c.slice(0, 8), ['5e B', 'MARTIN Léa', '40', '68', '65', '2', '13,5', '20']);
    assert.equal(c[8], '07/12/2026');
    assert.ok(c[9].length > 0 && !/num\.frac/.test(c[9]), `la notion s'écrit par son nom : ${c[9]}`);
});

test('RIEN, C\'EST UNE CASE VIDE — et un point-virgule dans un nom ne casse pas la ligne', () => {
    const [, l] = csvDuBilan([TOM]).slice(1).split('\r\n');
    assert.match(l, /^;"Tom; « le grand »";0;;0;0;;;;$/);
});

test('UN NOM DE FICHIER QU\'UN SYSTÈME ACCEPTE PARTOUT', () => {
    assert.equal(nomDuFichierDuBilan('5e B — Élèves', new Date(2026, 11, 7)), 'bilan-5e-b-eleves-2026-12-07.csv');
    assert.equal(nomDuFichierDuBilan('', new Date(2026, 0, 2)), 'bilan-classe-2026-01-02.csv');
});
