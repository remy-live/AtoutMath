// LA GRILLE DU DIRECT — remarque 162.
//
// Rémy : « un tableau où je vois tous les élèves les uns en dessous des autres
// et leurs progressions d'exercices », « l'élève qui clignote si ça fait trop
// longtemps qu'il est sur l'exercice », et pour le seuil : « oui bonne idée pour
// le seuil relatif ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeRuns } from '../js/core/projections.js';
import { avancementDuRun } from '../js/core/avancement.js';
import { colonnesDeLaGrille, seuilsDesEtapes, clignote, caseDe, finisDeLaColonne,
    PLANCHER_S, SANS_REFERENCE_S, mediane } from '../js/core/grilleDuDirect.js';

const T0 = 1_700_000_000_000;
const plan = [0, 1, 2].map(i => ({ rang: i, stepId: 'sc_' + i, titre: 'É' + (i + 1),
    questions: 10, exerciseId: 'x' + i }));
const depart = { id: 'e0', type: 'run_started', ts: T0,
    payload: { runId: 'r1', pathId: 'p1', pathName: 'Fractions', stepCount: 3, plan } };
const rep = (id, stepId, ts, ms, correct = true) => ({ id, type: 'attempt', ts: T0 + ts,
    payload: { runId: 'r1', stepId, itemSeed: id, correct, attemptIndex: 0, msElapsed: ms } });
const clos = (id, stepId, ts, solved, passed = solved >= 7) => ({ id, type: 'step_completed',
    ts: T0 + ts, payload: { runId: 'r1', stepId, questions: 10, solved, passed } });
const av = (events, maintenant = T0 + 600_000) => avancementDuRun(computeRuns(events)[0], maintenant);

test('une case par étape du PLAN, même quand on saute une étape', () => {
    // Envoyé à l'étape 3 avant la 2 : sa case 3 va dans la colonne 3, et il
    // est maintenant sur la 2 — la première qui lui reste — même sans y avoir
    // encore répondu. Le compte désignait la 3, close.
    const a = av([depart, rep('a', 'sc_0', 5_000, 4_000), clos('s0', 'sc_0', 60_000, 9),
        rep('b', 'sc_2', 80_000, 3_000), clos('s2', 'sc_2', 140_000, 8)]);
    assert.deepEqual(a.cases.map(c => c.etat), ['reussie', 'en-cours', 'reussie']);
    assert.equal(a.cases[2].justes, 8);
});

test('une étape refaite moins bien garde sa MEILLEURE case', () => {
    const a = av([depart, rep('a', 'sc_0', 5_000, 4_000), clos('s0', 'sc_0', 60_000, 9),
        rep('b', 'sc_0', 70_000, 2_500, false), clos('s0r', 'sc_0', 95_000, 6)]);
    assert.equal(a.cases[0].etat, 'reussie');
    assert.equal(a.cases[0].justes, 9);
    // Et la durée est celle de CE passage-là : de 1 s (5 s moins 4 s) à 60 s.
    assert.equal(a.cases[0].secondes, 59);
});

test('l\'étape en cours dit depuis quand il y est — depuis sa première réponse', () => {
    const a = av([depart, rep('a', 'sc_0', 5_000, 4_000), clos('s0', 'sc_0', 60_000, 9),
        rep('c', 'sc_1', 130_500, 7_300)]);
    const c = a.cases[1];
    assert.equal(c.etat, 'en-cours');
    assert.equal(c.debut, T0 + 123_200);
    assert.equal(c.secondes, 600 - 123);
});

const eleve = (id, cases, pathId = 'p1') => ({ id, prenom: id,
    avancement: { pathId, pathName: 'Fractions', cases } });
const k = (rang, etat, secondes) => ({ rang, stepId: 'sc_' + (rang - 1), etat, secondes, titre: '' });

test('le seuil : deux fois la médiane de ceux qui ont fini, jamais sous 5 min', () => {
    const classe = [
        eleve('a', [k(1, 'reussie', 400), k(2, 'reussie', 80)]),
        eleve('b', [k(1, 'reussie', 500), k(2, 'ratee', 120)]),
        eleve('c', [k(1, 'ratee', 600), k(2, 'en-cours', 100)]),
        eleve('d', [k(1, 'en-cours', 900), k(2, 'a-venir', null)])
    ];
    const { colonnes } = colonnesDeLaGrille(classe);
    const s = seuilsDesEtapes(classe, colonnes);
    assert.equal(s.get('sc_0').seuil, 1000);              // médiane 500 → 1 000 s
    assert.equal(s.get('sc_1').seuil, PLANCHER_S);        // médiane 100 → 200 s, donc le plancher
});

test('personne n\'a fini l\'étape : huit minutes', () => {
    const classe = [eleve('a', [k(1, 'en-cours', 100)])];
    const { colonnes } = colonnesDeLaGrille(classe);
    assert.equal(seuilsDesEtapes(classe, colonnes).get('sc_0').seuil, SANS_REFERENCE_S);
});

test('il clignote au-delà du seuil, seulement s\'il est là, et le clic l\'arrête', () => {
    const c = k(1, 'en-cours', 1100);
    assert.equal(clignote(c, 1000, 'ok'), true);
    assert.equal(clignote(c, 1000, 'bloque'), true);
    assert.equal(clignote({ ...c, secondes: 900 }, 1000, 'ok'), false);
    assert.equal(clignote(c, 1000, 'parti'), false, 'un élève parti n\'est pas en retard');
    assert.equal(clignote(c, 1000, 'fini'), false);
    assert.equal(clignote(k(1, 'reussie', 5000), 1000, 'ok'), false);
    // « Je l'ai vu » à 1 100 s : plus rien jusqu'à 2 100 s.
    const vu = { cle: 'sc_0', secondes: 1100 };
    assert.equal(clignote({ ...c, secondes: 2000 }, 1000, 'ok', vu), false);
    assert.equal(clignote({ ...c, secondes: 2200 }, 1000, 'ok', vu), true);
    // Vu sur une AUTRE étape : ne compte pas pour celle-ci.
    assert.equal(clignote(c, 1000, 'ok', { cle: 'sc_4', secondes: 1100 }), true);
});

test('les colonnes : la séance imposée d\'abord, ceux qui font autre chose à part', () => {
    const classe = [
        eleve('a', [k(1, 'reussie', 1)], 'p1'),
        eleve('b', [k(1, 'reussie', 1)], 'p2'),
        eleve('c', [k(1, 'reussie', 1)], 'p2'),
        { id: 'z', prenom: 'z', avancement: null }
    ];
    const majorite = colonnesDeLaGrille(classe);
    assert.equal(majorite.pathId, 'p2');
    const imposee = colonnesDeLaGrille(classe, 'p1');
    assert.equal(imposee.pathId, 'p1');
    assert.deepEqual(imposee.sur.map(e => e.id), ['a', 'z']);
    assert.deepEqual(imposee.ailleurs.map(e => e.id), ['b', 'c']);
    assert.equal(finisDeLaColonne(imposee.sur, imposee.colonnes[0]).finis, 1);
    assert.equal(caseDe(classe[3], imposee.colonnes[0]), null);
});

test('la médiane, pas la moyenne', () => {
    assert.equal(mediane([100, 120, 3000]), 120);
    assert.equal(mediane([100, 200]), 150);
    assert.equal(mediane([]), null);
});

// LA GRILLE RÉDUITE DE LA TABLETTE (remarque 214).
import { etapeDeLaClasse, fenetreDeLaGrille } from '../js/core/grilleDuDirect.js';
test('la fenêtre de trois étapes reste dans la séance et garde toujours trois colonnes', () => {
    assert.deepEqual(fenetreDeLaGrille(12, 0), { debut: 0, fin: 3 });
    assert.deepEqual(fenetreDeLaGrille(12, 5), { debut: 4, fin: 7 }, 'l\'étape de la classe au milieu');
    assert.deepEqual(fenetreDeLaGrille(12, 11), { debut: 9, fin: 12 });
    assert.deepEqual(fenetreDeLaGrille(12, 5, 3, 100), { debut: 9, fin: 12 }, 'un glissement trop loin s\'arrête au bout');
    assert.deepEqual(fenetreDeLaGrille(2, 1), { debut: 0, fin: 2 }, 'moins de trois étapes : toutes');
});
test('l\'étape de la classe : celle où le plus d\'élèves travaillent', () => {
    const cols = [{ cle: 'a', rang: 0 }, { cle: 'b', rang: 1 }, { cle: 'c', rang: 2 }];
    const eleve = (etats) => ({ avancement: { pathId: 'p', cases: etats.map((etat, i) => ({ stepId: 'abc'[i], rang: i, etat })) } });
    const un = eleve(['reussie', 'en-cours', 'a-venir']);
    const deux = eleve(['reussie', 'reussie', 'en-cours']);
    const trois = eleve(['reussie', 'reussie', 'en-cours']);
    assert.equal(etapeDeLaClasse([un, deux, trois], cols), 2);
    assert.equal(etapeDeLaClasse([eleve(['reussie', 'a-venir', 'a-venir'])], cols), 1, 'personne en cours : la première pas finie de tous');
    assert.equal(etapeDeLaClasse([], []), 0);
});
