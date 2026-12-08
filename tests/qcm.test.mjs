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
    // LE COMPOSITEUR (lot 2) GARDE L'IDENTIFIANT DU QCM QU'IL MODIFIE dans
    // `etat.id` — et le perd pour un QCM dupliqué, qui en est un autre.
    assert.match(fen, /\.\.\.\(etat\.id \? \{ id: etat\.id \} : \{\}\)/,
        'modifier un QCM en créerait un second');
    assert.match(fen, /etat\.id = copie \? null : r\.qcm\.id/, 'dupliquer écraserait l\'original');
});

// ── LOT 2 : L'ÉDITEUR QUESTION PAR QUESTION (remarques 101 et 102) ────────
import {
    questionVide, problemesDeLaQuestion, questionsAEnregistrer, etatDuQcm, deplacer,
    dupliquerQuestion, signatureDe, questionDepuisItem, questionVierge
} from '../js/core/qcm.js';
import { texteDeChoix } from '../js/core/apercuChoix.js';

const remplie = () => ({ texte: 'Combien font 3/4 + 1/4 ?', explication: '',
    propositions: [{ texte: '1', juste: true, pourquoi: '' }, { texte: '4/8', juste: false, pourquoi: 'dénominateurs' },
        { texte: '', juste: false, pourquoi: '' }, { texte: '', juste: false, pourquoi: '' }] });

test('UNE CARTE NEUVE NE BLOQUE RIEN ET NE PART PAS ; une carte entamée dit ce qui lui manque', () => {
    const v = questionVide();
    assert.equal(v.propositions.length, 4);
    assert.ok(questionVierge(v));
    assert.deepEqual(problemesDeLaQuestion(v), []);
    assert.deepEqual(questionsAEnregistrer([v]), []);
    const q = questionVide();
    q.propositions[0].texte = '12';
    assert.deepEqual(problemesDeLaQuestion(q), ['Il manque l\'énoncé.', 'Il faut au moins deux propositions écrites.']);
    q.texte = 'Lequel est pair ?';
    q.propositions[1].texte = '7';
    assert.deepEqual(problemesDeLaQuestion(q), ['Cochez la bonne réponse (ou les bonnes).']);
    q.propositions[2].juste = true;
    assert.deepEqual(problemesDeLaQuestion(q), ['Une case cochée « bonne réponse » est vide.']);
});

test('CE QUI PART AU SERVEUR : sans cartes vierges ni cases vides, le pourquoi gardé', () => {
    const a = questionsAEnregistrer([remplie(), questionVide()]);
    assert.equal(a.length, 1);
    assert.deepEqual(a[0].propositions, [{ texte: '1', juste: true, pourquoi: '' },
        { texte: '4/8', juste: false, pourquoi: 'dénominateurs' }]);
});

test('LE PIED DIT UNE CHOSE À LA FOIS, la première à faire', () => {
    assert.equal(etatDuQcm('', [questionVide()]).dit, 'Écrivez une première question.');
    const q = remplie();
    q.propositions[0].juste = false;
    const e = etatDuQcm('Fractions', [q]);
    assert.equal(e.pret, false);
    assert.equal(e.dit, 'La question 1 est à compléter.');
    assert.equal(etatDuQcm('', [remplie()]).dit, 'Il manque un titre.');
    const ok = etatDuQcm('Fractions', [remplie(), questionVide()]);
    assert.equal(ok.pret, true);
    assert.equal(ok.dit, '1 question prête.');
});

test('DÉPLACER ET DUPLIQUER NE LIENT RIEN ; LA SIGNATURE IGNORE CASSE, ESPACES ET CASES VIDES', () => {
    const l = ['a', 'b', 'c'];
    assert.deepEqual(deplacer(l, 0, 1), ['b', 'a', 'c']);
    assert.deepEqual(deplacer(l, 0, -1), ['a', 'b', 'c']);
    assert.deepEqual(l, ['a', 'b', 'c']);
    const q = remplie();
    const d = dupliquerQuestion(q);
    d.propositions[0].texte = 'autre';
    assert.equal(q.propositions[0].texte, '1');
    const r = remplie();
    r.texte = '  COMBIEN font 3/4  + 1/4 ? ';
    r.propositions.push({ texte: '', juste: false, pourquoi: '' });
    assert.equal(signatureDe(r), signatureDe(remplie()));
});

test('UNE QUESTION DU CATALOGUE SE FIGE — sans dessin, avec ses propositions, sa clé et ses pourquoi', () => {
    const item = { prompt: { text: 'Combien font 2 + 2 ?', html: '<div>Combien font 2 + 2 ?</div>' },
        choices: [{ value: 4, label: '4', correct: true }, { value: 5, label: '<b>5</b>', correct: false, why: 'Tu as <i>compté</i> un de trop.' }],
        explanation: '2 + 2 = 4.' };
    const r = questionDepuisItem(item, texteDeChoix);
    assert.deepEqual(r.question, { texte: 'Combien font 2 + 2 ?', explication: '2 + 2 = 4.', propositions: [
        { texte: '4', juste: true, pourquoi: '' }, { texte: '5', juste: false, pourquoi: 'Tu as compté un de trop.' }] });
    assert.equal(questionDepuisItem({ ...item, prompt: { text: 'Mesure', html: '<svg></svg>' } }, texteDeChoix).raison, 'dessin');
    assert.equal(questionDepuisItem({ ...item, choices: null }, texteDeChoix).raison, 'saisie');
    // UNE QUESTION SANS BONNE RÉPONSE MARQUÉE ne devient pas une question
    // dont la clé serait vide — le serveur la refuserait de toute façon.
    assert.equal(questionDepuisItem({ ...item, choices: [{ label: '4', correct: false }, { label: '5', correct: false }] },
        texteDeChoix).raison, 'saisie');
    assert.equal(questionDepuisItem({ ...item, choices: [{ label: 'A', correct: true }, { label: 'A', correct: false }] },
        texteDeChoix).raison, 'dessin');
});

test('LE CATALOGUE DONNE DE VRAIES QUESTIONS FIGÉES — tirées d\'un générateur réel', async () => {
    const { getGenerator } = await import('../js/core/registry.js');
    await import('../js/core/activities/index.js');
    const { getExerciseById } = await import('../js/data/catalog.js');
    const { makeRng } = await import('../js/core/ids.js');
    const exo = getExerciseById('num-euclidienne');
    const gen = getGenerator(exo.generatorId);
    let figees = 0;
    for (let k = 0; k < 10; k++) {
        const it = gen.generate({ ...(exo.params || {}), reponse: 'choix' }, { rng: makeRng(`cat-${k}`), index: k, total: 10 });
        const r = questionDepuisItem(it, texteDeChoix);
        if (!r.question) continue;
        figees++;
        assert.equal(r.question.propositions.filter(p => p.juste).length, 1);
        assert.ok(r.question.propositions.every(p => p.texte && !/<[a-z]/i.test(p.texte)));
    }
    assert.ok(figees >= 5, `${figees} questions figées sur 10`);
});

// ── LOT 3 : NEUTRALISER, PRONOTE, LA REPRISE (remarque 101) ──────────────
import { cleDePronote, colonnePronote, noteSur, csvPronote, aReprendre, questionsRatees } from '../js/core/qcm.js';

test('L\'ORDRE DE PRONOTE : le nom de famille d\'abord, qu\'il soit en capitales devant ou tapé derrière', () => {
    assert.equal(cleDePronote('DURAND Léa'), 'durand lea');
    assert.equal(cleDePronote('Léa Durand'), 'durand lea');
    assert.equal(cleDePronote('DE LA FONTAINE Jean-Baptiste'), 'de la fontaine jean-baptiste');
    const c = colonnePronote([
        { id: 'a', nom: 'ROUX Léo', points: 3, total: 3 },
        { id: 'b', nom: 'DURAND Léa', points: 1, total: 3 },
        { id: 'c', nom: 'Zoé Martin', points: null, total: 3 },
        { id: 'd', nom: 'ÉMERY Paul', points: 1.5, total: 3 }]);
    assert.deepEqual(c.map(l => `${l.nom} ${l.texte}`),
        ['DURAND Léa 6,67', 'ÉMERY Paul 10', 'Zoé Martin Abs', 'ROUX Léo 20']);
});

test('LA NOTE SUR 20, SUR 10 OU SUR LE TOTAL ; « Abs » pour qui n\'a pas rendu', () => {
    assert.equal(noteSur(1, 3, 20), 6.67);
    assert.equal(noteSur(1, 3, 10), 3.33);
    assert.equal(noteSur(2.5, 4, 0), 2.5);
    assert.equal(noteSur(null, 4, 20), null);
    const csv = csvPronote(colonnePronote([{ nom: 'DURAND; Léa', points: 1, total: 2 }], 20), 'Relatifs', 20);
    assert.ok(csv.startsWith('﻿Élève;Relatifs (sur 20)\r\n'));
    assert.ok(csv.includes('"DURAND; Léa";10'), csv);
});

test('LA REPRISE VA À CEUX QUI ONT RATÉ — pas à ceux qui n\'ont pas rendu ; les questions neutralisées n\'y sont pas', () => {
    const eleves = [{ id: 'a', points: 3, total: 3 }, { id: 'b', points: 1, total: 3 }, { id: 'c', points: null, total: 3 },
        { id: 'd', points: 1.5, total: 3 }];
    assert.deepEqual(aReprendre(eleves, 10).map(e => e.id), ['b']);
    assert.deepEqual(aReprendre(eleves, 12).map(e => e.id), ['b', 'd']);
    assert.deepEqual(questionsRatees({ questions: [
        { rang: 0, copies: 2, reussite: 0.4 }, { rang: 1, copies: 2, reussite: 0.5 },
        { rang: 2, copies: 2, reussite: 0, neutralisee: true }, { rang: 3, copies: 0, reussite: null }] }), [0]);
});

test('UNE QUESTION NEUTRALISÉE SORT DE LA NOTE DU NAVIGATEUR — ni juste ni fausse', async () => {
    const { gradeRun } = await import('../js/core/grading.js');
    const tentative = (rang, credit, neutralisee) => ({ itemSeed: `qcm|Q|${rang}`, stepId: 's', correct: credit >= 1,
        attemptIndex: 0, credit, qcm: { id: 'Q', rang, choix: [0], ...(neutralisee ? { neutralisee: true } : {}) } });
    const run = (n4) => ({ runId: 'r', steps: [], plan: [], attempts: [tentative(0, 1), tentative(1, 1), tentative(2, 1), tentative(3, 0, n4)],
        policy: { mode: 'evaluation', grading: { rule: 'firstTry', scale: 20, arrondi: 0.5 } } });
    assert.equal(gradeRun(run(false)).note, 15);
    assert.equal(gradeRun(run(true)).note, 20);
});

// ── LOT 4 : LE PAPIER (remarque 101) ──────────────────────────────────────
import { sujetsPapier, corrigeEnLettres } from '../js/core/qcm.js';

const QCM_PAPIER = { id: 'q-papier', titre: 'Papier', questions: [
    { texte: 'Combien font 3/4 + 1/4 ?', propositions: [{ texte: '1', juste: true }, { texte: '4/8', juste: false }, { texte: '3/16', juste: false }] },
    { texte: 'Pairs ?', propositions: [{ texte: '12', juste: true }, { texte: '7', juste: false }, { texte: '30', juste: true }] },
    { texte: '2 × 3 ?', propositions: [{ texte: '6', juste: true }, { texte: '5', juste: false }] },
    { texte: '4 × 5 ?', propositions: [{ texte: '20', juste: true }, { texte: '9', juste: false }, { texte: '21', juste: false }, { texte: '45', juste: false }] }] };

test('UN SEUL SUJET : le QCM tel qu\'écrit, sa case ronde ou carrée, son corrigé en lettres', () => {
    const [a, ...reste] = sujetsPapier(QCM_PAPIER);
    assert.equal(reste.length, 0);
    assert.equal(a.nom, '');
    assert.deepEqual(a.questions.map(q => q.plusieurs), [false, true, false, false]);
    assert.deepEqual(corrigeEnLettres(a), ['1 : A', '2 : A, C', '3 : A', '4 : A']);
});

test('SUJETS A ET B : le B est une autre disposition du MÊME QCM — même clé, autres lettres, reproductible', () => {
    const [a, b] = sujetsPapier(QCM_PAPIER, { deux: true });
    assert.deepEqual([a.nom, b.nom], ['A', 'B']);
    assert.deepEqual(b.questions.map(q => q.rang).sort(), [0, 1, 2, 3]);
    assert.notDeepEqual(b.questions.map(q => q.rang), [0, 1, 2, 3], 'le sujet B a l\'ordre du A');
    for (const q of b.questions) {
        const original = QCM_PAPIER.questions[q.rang];
        // CHAQUE PROPOSITION GARDE SA CLÉ : la bonne réponse change de lettre, pas de vérité.
        assert.deepEqual(q.propositions.map(p => p.juste), q.propositions.map(p => original.propositions[p.origine].juste));
        assert.deepEqual(q.propositions.map(p => p.origine).sort(), original.propositions.map((_, k) => k));
        assert.notDeepEqual(q.propositions.map(p => p.origine), original.propositions.map((_, k) => k),
            `question ${q.rang + 1} : propositions dans le même ordre qu'au sujet A`);
    }
    assert.deepEqual(sujetsPapier(QCM_PAPIER, { deux: true })[1], b, 'deux impressions, deux sujets B différents');
});

test('LE PAPIER EST BRANCHÉ : « Imprimer » dans Mes QCM ouvre l\'impression, et les fractions s\'y empilent', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const fen = sansCommentaires(readFileSync('js/ui/fenetreQcm.js', 'utf8'));
    assert.match(fen, /import\('\.\/impressionQcm\.js'\)/);
    const imp = sansCommentaires(readFileSync('js/ui/impressionQcm.js', 'utf8'));
    assert.match(imp, /dessinerLigne\(doc, ligne,[^)]*\{ taille: TAILLE \}, true\)/, 'les fractions s\'imprimeraient à plat');
    assert.match(imp, /if \(q\.plusieurs\) doc\.rect\(/, 'la case carrée des questions à plusieurs réponses a disparu');
});

test('LE SUJET B N\'EST JAMAIS LE SUJET A — même à deux questions de deux propositions, où le hasard y retombe une fois sur deux', () => {
    for (let k = 0; k < 40; k++) {
        const qcm = { id: `deux-${k}`, titre: 't', questions: [
            { texte: 'a', propositions: [{ texte: '1', juste: true }, { texte: '2', juste: false }] },
            { texte: 'b', propositions: [{ texte: '3', juste: true }, { texte: '4', juste: false }] }] };
        const [, b] = sujetsPapier(qcm, { deux: true });
        assert.deepEqual(b.questions.map(q => q.rang), [1, 0], qcm.id);
        assert.ok(b.questions.every(q => q.propositions[0].origine === 1), qcm.id);
    }
});
