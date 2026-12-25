// La bibliothèque du professeur : le catalogue livré, et ce que l'écran en fait.
// Qui entre et qui n'entre pas se mesure au serveur : tools/testApi.php.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import './helpers.mjs';
import { poidsLisible, rayonsDe, cherche, apparier, titreDe } from '../js/ui/bibliotheque.js';

const CATALOGUE = JSON.parse(readFileSync('api/lib/bibliotheque/catalogue.json', 'utf8'));

test('chaque document livré a un titre, une phrase, un rayon et des fichiers PDF', () => {
    assert.equal(new Set(CATALOGUE.map(d => d.id)).size, CATALOGUE.length);
    const noms = CATALOGUE.flatMap(d => d.fichiers.map(f => f.fichier));
    assert.equal(new Set(noms).size, noms.length, 'deux documents pour le même fichier');
    CATALOGUE.forEach(d => {
        assert.ok(d.titre && d.dit.length > 20 && d.rayon && d.fichiers.length, d.id);
        d.fichiers.forEach(f => assert.match(f.fichier, /^[a-z0-9-]+\.pdf$/));
    });
});

test('LES SOLUTIONS ET L\'ADRESSE DU PROFESSEUR N\'ENTRENT PAS AU DÉPÔT', () => {
    CATALOGUE.flatMap(d => d.fichiers).forEach(f => {
        // `check-ignore` jette quand le fichier n'est PAS ignoré.
        assert.doesNotThrow(() => execFileSync('git', ['check-ignore', '-q', `api/lib/bibliotheque/${f.fichier}`]), f.fichier);
    });
    const php = readFileSync('api/lib/bibliotheque.php', 'utf8');
    assert.match(php, /const BIB_LECTEURS = \['[0-9a-f]{64}'\];/, 'une empreinte, rien d\'autre');
    assert.doesNotMatch(php, /@(gmail|orange|free|laposte|ac-)/);
});

test('on cherche sans accent ni majuscule, et tous les mots comptent', () => {
    assert.deepEqual(cherche(CATALOGUE, 'enigmes PETITS').map(d => d.id), ['enfants']);
    assert.equal(cherche(CATALOGUE, '').length, CATALOGUE.length);
    assert.equal(cherche(CATALOGUE, 'girafe').length, 0);
});

test('les rayons comptent leurs documents, les poids se lisent', () => {
    assert.deepEqual(rayonsDe([{ rayon: 'A' }, { rayon: 'B' }, { rayon: 'A' }]), [{ nom: 'A', combien: 2 }, { nom: 'B', combien: 1 }]);
    assert.equal(poidsLisible(3355443), '3,2 Mo');
    assert.equal(poidsLisible(10), '1 Ko');
});

test('DANS LE BAC, LA SOLUTION REJOINT SA FEUILLE, et aucun fichier ne se perd', () => {
    const f = (...noms) => noms.map(name => ({ name }));
    const vu = (l) => l.map(t => [t.feuille.name, t.solution && t.solution.name]);
    // Dans n'importe quel ordre, avec les noms qu'on donne en vrai.
    assert.deepEqual(vu(apparier(f('Lundi - Corrigé.pdf', 'lundi.pdf', 'mardi.docx'))),
        [['lundi.pdf', 'Lundi - Corrigé.pdf'], ['mardi.docx', null]]);
    assert.deepEqual(vu(apparier(f('enigme_1.pdf', 'solution enigme 1.pdf', 'enigme_2.pdf', 'enigme_2_solutions.pdf'))),
        [['enigme_1.pdf', 'solution enigme 1.pdf'], ['enigme_2.pdf', 'enigme_2_solutions.pdf']]);
    // Une solution orpheline reste là, comme une feuille.
    assert.deepEqual(vu(apparier(f('corrigé du contrôle.pdf'))), [['corrigé du contrôle.pdf', null]]);
    // En deux fois : la solution lâchée après coup retrouve la feuille déjà dans le bac.
    assert.deepEqual(vu(apparier(f('a corrigé.pdf'), apparier(f('a.pdf')))), [['a.pdf', 'a corrigé.pdf']]);
    assert.equal(titreDe('mon-enigme_du_lundi.pdf'), 'Mon enigme du lundi');
});
