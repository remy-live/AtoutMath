// LE RÉSUMÉ DU BILAN — remarque 218. Rémy : « rajoute un bouton résumé qui dit
// ce qu'il faut réviser et ce qui est bien ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumeDuBilan } from '../js/core/bilanClasse.js';

const eleve = (n, taux, fragiles = [], acquises = [], vu = 1) => ({
    firstName: n, totalQuestions: 20, successRate: taux, lastSeenAt: vu ? 1700000000 : null,
    weakSkills: fragiles.map(s => ({ skillId: s, mastery: 0.3 })),
    strongSkills: acquises.map(s => ({ skillId: s, mastery: 0.9 })),
    masteredSkills: acquises.map(s => ({ skillId: s, mastery: 0.9 }))
});

test('ce qui touche un tiers de la classe se révise en classe ; le reste, avec quelques-uns', () => {
    const lignes = [
        ...Array.from({ length: 6 }, (_, i) => eleve('E' + i, 0.8, ['graduation'])),
        eleve('F0', 0.8, ['toutes-lettres']),
        ...Array.from({ length: 5 }, (_, i) => eleve('G' + i, 0.9))
    ];
    const r = resumeDuBilan(lignes);
    assert.equal(r.actifs, 12);
    assert.deepEqual(r.enClasse.map(n => n.skillId), ['graduation'], '6 sur 12 : au tableau');
    assert.deepEqual(r.quelquesUns.map(n => n.skillId), ['toutes-lettres'], '1 sur 12 : avec lui');
});

test('à suivre : sous 50 % de réussite, et ceux qui ne sont jamais venus', () => {
    const r = resumeDuBilan([eleve('Léo', 0.4), eleve('Inès', 0.9), { firstName: 'Sami', totalQuestions: 0, lastSeenAt: null }]);
    assert.deepEqual(r.faibles, ['Léo']);
    assert.deepEqual(r.jamais, ['Sami']);
    assert.equal(r.actifs, 2, 'celui qui n\'a rien fait ne compte pas dans le tiers');
});

test('personne n\'a travaillé : rien à résumer, sans planter', () => {
    const r = resumeDuBilan([]);
    assert.equal(r.actifs, 0);
    assert.deepEqual([r.enClasse, r.quelquesUns, r.bien, r.faibles, r.jamais], [[], [], [], [], []]);
});

test('« jamais venu » : ni connexion ni question — un élève qui a répondu est venu', () => {
    const r = resumeDuBilan([{ firstName: 'Emma', totalQuestions: 4, successRate: 0.75, lastSeenAt: null }]);
    assert.deepEqual(r.jamais, []);
});
