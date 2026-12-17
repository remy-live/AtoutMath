// LES BILANS, REMARQUE 222 — Rémy : « Bilans : oui pour les 3 ».
//   1. « Exporter ▾ » commence par ce que l'onglet ouvert sait exporter ;
//   2. « ⚡ La réviser maintenant » : une séance express sur une notion ;
//   3. « jamais venu » : la dernière réponse tient lieu de connexion notée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { exercisesForSkill } from '../js/data/catalog.js';
import { faireUneRevision } from '../js/core/sessionExpress.js';
import { csvDeTableaux } from '../js/core/bilanCsv.js';

const EC = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
const API = sansCommentaires(readFileSync('api/index.php', 'utf8'));

test('la révision d\'une notion : ses exercices calmes, trois au plus, cinq questions', () => {
    const p = faireUneRevision({ exercices: exercisesForSkill('num.add.entiers') || [], nom: 'Révision — addition' });
    assert.ok(p, 'l\'addition a des exercices');
    assert.ok(p.steps.length >= 1 && p.steps.length <= 3, String(p.steps.length));
    assert.ok(p.steps.every(s => s.nbItems === 5 && !s.threshold));
    assert.equal(p.express, true);
    assert.equal(faireUneRevision({ exercices: [] }), null);
});

test('des tableaux en CSV : point-virgule, guillemets, une ligne vide entre deux', () => {
    const t = csvDeTableaux([[['a', 'b;c']], [['d']]]);
    assert.equal(t, '\ufeffa;"b;c"\r\n\r\nd\r\n');
});

test('Exporter ▾ commence par l\'export de l\'onglet ouvert', () => {
    assert.match(EC, /barreDuBilanHtml\(quel\)/);
    assert.match(EC, /function exportsDeLOnglet\(quel\)/);
    assert.match(EC, /data-qcm-pronote="\$\{esc\(q\.id\)\}"/);
    assert.match(EC, /\[data-bilan-csv-onglet\]/);
});

test('le Résumé propose « La réviser maintenant » sur chaque notion à réviser', () => {
    assert.match(EC, /data-bres-reviser="\$\{esc\(n\.skillId\)\}"/);
    assert.match(EC, /reviserLaNotion\(rev\.dataset\.bresReviser\)/);
});

test('« jamais venu » : sans connexion notée, la dernière réponse en tient lieu', () => {
    assert.match(API, /'lastSeenAt' => instantDe\(\$s\['last_seen_at'\]\)\s*\?\? \(\$events \?/);
});
