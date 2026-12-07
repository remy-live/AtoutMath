// LE QCM DU PROFESSEUR — ce qui se fait sans la clé (docs/qcm.md).
// Rémy, remarques 95, 97 et 100. La correction, elle, est au serveur :
// voir tools/testApi.php, section « LE QCM DU PROFESSEUR ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { lireUneListe, qcmGenerator, plusieursBonnes } from '../js/core/qcm.js';

const LISTE = `1. Combien font 3/4 + 1/4 ?
A. 1 *
B. 4/8 // tu as additionné les dénominateurs
C. 3/16
Explication : le dénominateur reste 4.

2. Quels nombres sont pairs ?
A. 12
B. 7
C. 30
Réponses : A, C

3) Le triangle ABC
est rectangle en A. Quelle égalité est vraie ?
A) BC² = AB² + AC² *
B) AB² = BC² + AC²`;

test('« COLLER UNE LISTE » : étoiles, « // », « Réponses : A, C », énoncé sur deux lignes', () => {
    const { questions, avertissements } = lireUneListe(LISTE);
    assert.deepEqual(avertissements, []);
    assert.equal(questions.length, 3);
    assert.equal(questions[0].texte, 'Combien font 3/4 + 1/4 ?');
    assert.deepEqual(questions[0].propositions.map(p => [p.texte, p.juste]), [['1', true], ['4/8', false], ['3/16', false]]);
    assert.equal(questions[0].propositions[1].pourquoi, 'tu as additionné les dénominateurs');
    assert.equal(questions[0].explication, 'le dénominateur reste 4.');
    assert.deepEqual(questions[1].propositions.map(p => p.juste), [true, false, true]);
    assert.ok(plusieursBonnes(questions[1]));
    assert.equal(questions[2].texte, 'Le triangle ABC\nest rectangle en A. Quelle égalité est vraie ?');
    assert.equal(questions[2].propositions[0].texte, 'BC² = AB² + AC²');
});

test('ON NE JETTE RIEN EN SILENCE : une question sans bonne réponse, ou à une proposition, est dite', () => {
    const { questions, avertissements } = lireUneListe('1. Sans étoile ?\nA. oui\nB. non\n\n2. Seule\nA. une *');
    assert.equal(questions.length, 2);
    assert.match(avertissements[0], /Question 1 : aucune bonne réponse/);
    assert.match(avertissements[1], /Question 2 : il faut au moins deux propositions/);
});

test('UNE LETTRE N\'OUVRE UNE PROPOSITION QUE DANS L\'ORDRE : « A. Dupont a 12 billes » reste un énoncé', () => {
    const { questions } = lireUneListe('A. Dupont a 12 billes. Combien en a-t-il ?\nA. 12 *\nB. 21');
    assert.equal(questions.length, 1);
    assert.equal(questions[0].propositions.length, 2);
});

test('LE GÉNÉRATEUR NE PORTE AUCUNE RÉPONSE — la clé reste au serveur', () => {
    const it = qcmGenerator.generate({ qcm: 'abc', titre: 'Fractions', questions: 3 }, { index: 2 });
    assert.equal(it.answer, '');
    assert.equal(it.seed, 'qcm|abc|2');
    assert.deepEqual(it.meta.qcm, { id: 'abc', titre: 'Fractions', position: 2 });
    assert.deepEqual(qcmGenerator.etapeImposee({ questions: 7 }), { nbItems: 7, threshold: 0, overrides: {} });
});

test('LA NOTE DU NAVIGATEUR LIT LE CRÉDIT DU SERVEUR — partiel, et jamais sous zéro', async () => {
    const { gradeRun } = await import('../js/core/grading.js');
    const run = (credits) => ({
        runId: 'r', steps: [], plan: [],
        policy: { mode: 'evaluation', grading: { rule: 'firstTry', scale: 20, arrondi: 0.5 } },
        attempts: credits.map((c, rang) => ({ itemSeed: `qcm|q|${rang}`, stepId: 's', attemptIndex: 0,
            correct: c >= 1, credit: c, qcm: { id: 'q', rang, choix: [0] } }))
    });
    assert.equal(gradeRun(run([1, 0.5])).note, 15, 'une question juste, une à moitié : 15/20');
    assert.equal(gradeRun(run([0, 0.5])).note, 5);
    assert.equal(gradeRun(run([-0.5, -0.5])).note, 0, 'avec pénalité, la note ne descend pas sous zéro');
});

test('LA SESSION ACCEPTE LE VERDICT DU SERVEUR, et la tentative emporte le QCM et le crédit', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/core/itemSession.js', 'utf8'));
    assert.match(src, /const verdict = opts\.verdict\s*\?/, 'la session rejuge avec la clé qu\'elle n\'a pas');
    assert.match(src, /\.\.\.\(opts\.qcm \? \{ qcm: opts\.qcm, credit: opts\.credit \} : \{\}\)/);
    const etat = sansCommentaires(readFileSync('js/core/state.js', 'utf8'));
    assert.match(etat, /\.\.\.\(a\.qcm \? \{ qcm: a\.qcm, credit: Number\(a\.credit\) \|\| 0 \} : \{\}\)/,
        'le crédit ne voyage plus jusqu\'au journal');
});

test('LE QCM DU PROFESSEUR N\'EST PROPOSÉ QU\'AU PROFESSEUR — quel que soit le filtre', async () => {
    const { exercices, filterByStatus, getExerciseById } = await import('../js/data/catalog.js');
    const ids = (o) => filterByStatus(exercices, o).map(e => e.id);
    assert.ok(!ids({ teacher: false }).includes('qcm-prof'));
    assert.ok(!ids({ only: 'valide', teacher: false }).includes('qcm-prof'));
    assert.ok(ids({ teacher: true }).includes('qcm-prof'));
    assert.ok(getExerciseById('qcm-prof'), 'une séance qui le contient doit le trouver');
});

test('UN QCM RANGÉ SE RÉÉCRIT EN LISTE, ET LA LISTE REDONNE LE MÊME QCM', async () => {
    const { enTexte } = await import('../js/core/qcm.js');
    const { questions } = lireUneListe(LISTE);
    const relu = lireUneListe(enTexte({ questions }));
    assert.deepEqual(relu.avertissements, []);
    assert.deepEqual(relu.questions, questions);
});

test('LE BILAN DES QCM : la répartition des choix, et la couleur au taux réel', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
    const debut = src.indexOf('function qcmBilanHtml(');
    const corps = src.slice(debut, src.indexOf('\nfunction ', debut + 10));
    assert.match(corps, /niveauDuTaux\(Math\.round\(\(x\.reussite \|\| 0\) \* 100\)/,
        'une question réussie à moitié repasserait en vert');
    assert.match(corps, /ec-qcm-repartition/);
    assert.match(src, /\['qcm', 'QCM'\]/, 'l\'onglet des QCM a disparu des bilans');
    const fen = sansCommentaires(readFileSync('js/ui/fenetreQcm.js', 'utf8'));
    assert.match(fen, /\.\.\.\(enModification \? \{ id: enModification \} : \{\}\)/,
        'modifier un QCM en créerait un second');
});
