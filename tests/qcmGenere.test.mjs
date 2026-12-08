// LE LOGICIEL GÉNÈRE DES QUESTIONS (Rémy, remarque 103 : « Le logiciel
// pourrait même générer de questions non ? », puis « 1,2,3 »). Trois pistes :
// générer un QCM en un geste, proposer les leurres d'une question écrite à la
// main, et un sujet B imprimé avec d'autres nombres.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import '../js/core/activities/index.js';
import { exercices, getExerciseById } from '../js/data/catalog.js';
import { makeRng } from '../js/core/ids.js';
import { texteDeChoix } from '../js/core/apercuChoix.js';
import { questionDepuisItem, questionsAEnregistrer, sujetsPapier, signatureDe } from '../js/core/qcm.js';
import {
    themesDuNiveau, composerUnQcm, tirerUneQuestion, autreVersion, donneDesQuestions
} from '../js/core/qcmGenere.js';
import { lireLeCalcul, remplirAvecLeCalcul } from '../js/core/qcmLeurres.js';

// ── PISTE 1 : GÉNÉRER UN QCM ─────────────────────────────────────────────

test('LES THÈMES : les chapitres de Rémy en 5e, les sous-domaines en 3e — chacun avec des exercices qui donnent', () => {
    const cinquieme = themesDuNiveau('5ème', exercices);
    assert.ok(cinquieme.some(t => t.nom === 'Relatifs') && cinquieme.some(t => t.nom === 'Fractions'),
        cinquieme.map(t => t.nom).join(', '));
    assert.ok(cinquieme.every(t => t.exercices.length && t.exercices.every(donneDesQuestions)));
    const troisieme = themesDuNiveau('3ème', exercices);
    assert.ok(troisieme.length >= 3 && troisieme.every(t => t.id.startsWith('sd-')), troisieme.map(t => t.nom).join(', '));
});

test('UN QCM GÉNÉRÉ ALTERNE LES EXERCICES, sans doublon, et chaque question garde son origine', () => {
    const exos = themesDuNiveau('5ème', exercices).filter(t => /Relatifs|Fractions/.test(t.nom)).flatMap(t => t.exercices);
    const r = composerUnQcm(exos, 10, 'essai');
    assert.equal(r.questions.length, 10);
    assert.ok(r.parExercice.size >= 6, `${r.parExercice.size} exercices pour 10 questions`);
    assert.equal(new Set(r.questions.map(signatureDe)).size, 10);
    for (const q of r.questions) {
        assert.ok(q.origine && getExerciseById(q.origine.exo), JSON.stringify(q.origine));
        assert.ok(q.propositions.filter(p => p.juste).length >= 1 && q.propositions.length >= 2);
    }
    assert.deepEqual(composerUnQcm(exos, 10, 'essai').questions.map(signatureDe), r.questions.map(signatureDe),
        'la même graine ne redonne pas le même QCM');
    const deja = new Set(r.questions.slice(0, 3).map(signatureDe));
    assert.ok(composerUnQcm(exos, 10, 'essai', deja).questions.every(q => !deja.has(signatureDe(q))),
        'une question déjà dans le QCM revient');
});

test('UNE QUESTION À SAISIE DEVIENT UN QCM avec ses fautes nommées — deux au moins, jamais inventées', () => {
    const item = { seed: 's', answerKind: 'numeric', answer: 2500, meta: { unit: 'L' },
        prompt: { text: 'Une cuve contient 2,5 m³. Combien de litres ?', html: '<div>…</div>' },
        diagnostics: [{ value: 25, why: 'Un seul rang.' }, { value: 250, why: 'Deux rangs.' }, { value: 2500, why: 'doublon de la bonne' }],
        explanation: '1 m³ = 1 000 L.' };
    const r = questionDepuisItem(item, texteDeChoix);
    assert.ok(r.question, JSON.stringify(r));
    assert.deepEqual(r.question.propositions.map(p => p.texte).sort(), ['2 500 L', '25 L', '250 L'].sort());
    assert.equal(r.question.propositions.find(p => p.juste).texte, '2 500 L');
    assert.equal(r.question.propositions.find(p => p.texte === '25 L').pourquoi, 'Un seul rang.');
    const un = { ...item, diagnostics: [{ value: 25, why: 'Un seul rang.' }] };
    assert.equal(questionDepuisItem(un, texteDeChoix).raison, 'saisie', 'un QCM à deux propositions, c\'est pile ou face');
    const ecrite = { ...item, answerKind: 'text' };
    assert.equal(questionDepuisItem(ecrite, texteDeChoix).raison, 'saisie');
});

test('L\'ORIGINE PART AU SERVEUR AVEC LA QUESTION — et une question retouchée la perd dans la fenêtre', async () => {
    const r = tirerUneQuestion(getExerciseById('num-euclidienne'), 5, 'o');
    assert.deepEqual(questionsAEnregistrer([r.question])[0].origine, { exo: 'num-euclidienne', index: 5, total: 40 });
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const fen = sansCommentaires(readFileSync('js/ui/fenetreQcm.js', 'utf8'));
    assert.match(fen, /if \(champ === 'texte' \|\| champ === 'prop'\) delete q\.origine;/);
});

// ── PISTE 2 : LES LEURRES D'UNE QUESTION ÉCRITE À LA MAIN ─────────────────

const lu = (t) => { const r = lireLeCalcul(t); return r && `${r.juste} | ${r.leurres.map(l => l.texte).join(' · ')}`; };

test('LES FRACTIONS : la bonne réponse réduite, les fautes TELLES QUE L\'ÉLÈVE LES ÉCRIT', () => {
    assert.equal(lu('Combien font 3/4 + 1/4 ?'), '1 | 4/8 · 4/16 · 3/16');
    assert.equal(lu('Calcule 2/3 + 1/5.'), '13/15 | 3/8 · 3/15 · 2/15');
    assert.equal(lu('2/5 × 8/5 = ?'), '16/25 | 16/10 · 10/40 · 16/5');
    assert.equal(lu('Calcule 3/4 : 1/2'), '3/2 | 3/8 · 4/6');
    assert.match(lireLeCalcul('Combien font 3/4 + 1/4 ?').leurres[0].pourquoi, /dénominateurs ne s'additionnent pas/);
});

test('POURCENTAGE, PRIORITÉS, PUISSANCES, RELATIFS — et rien quand le calcul ne se lit pas', () => {
    assert.equal(lu('Combien font 20 % de 150 ?'), '30 | 130 · 300 · 3 000');
    assert.equal(lu('Calcule 2 + 3 × 4'), '14 | 20 · 9 · 12');
    assert.equal(lu('Que vaut 2⁵ ?'), '32 | 10 · 25 · 16');
    assert.equal(lu('Calcule (−2)⁴'), '16 | −16 · −8');
    assert.equal(lu('Calcule −5 + 3'), '−2 | 2 · −8 · 8');
    assert.equal(lu('Calcule 7 − (−3)'), '10 | 4 · −10');
    assert.equal(lu('Calcule 3 − 8'), '−5 | 11 · 5 · −11');
    assert.equal(lu('Combien font 7 × 8 ?'), null, 'deux positifs : −56 serait une fausse réponse absurde');
    assert.equal(lu('Quel est le plus grand nombre ?'), null);
});

test('REMPLIR LES PROPOSITIONS garde ce que le professeur a écrit, sans doublon, bonne réponse cochée', () => {
    const q = { texte: 'Combien font 3/4 + 1/4 ?', explication: '',
        propositions: [{ texte: '4/8', juste: false, pourquoi: 'à moi' }, { texte: '', juste: false, pourquoi: '' }] };
    const r = remplirAvecLeCalcul(q, lireLeCalcul(q.texte));
    assert.equal(r.propositions[0].pourquoi, 'à moi');
    assert.deepEqual(r.propositions.map(p => p.texte).sort(), ['1', '3/16', '4/16', '4/8'].sort());
    assert.equal(r.propositions.filter(p => p.juste).map(p => p.texte).join(), '1');
});

// ── PISTE 3 : LE SUJET B AVEC D'AUTRES NOMBRES ───────────────────────────

test('LE SUJET B REPREND LA MÊME QUESTION AVEC D\'AUTRES NOMBRES — même marche, autre signature', () => {
    const exos = themesDuNiveau('5ème', exercices).filter(t => /Relatifs|Fractions/.test(t.nom)).flatMap(t => t.exercices);
    const qs = composerUnQcm(exos, 6, 'papier').questions;
    const qcm = { id: 'q-b', titre: 'B', questions: qs };
    const autre = (q, rang) => (q.origine ? autreVersion(q, getExerciseById, `q-b|B|${rang}`) : null);
    const [a, b] = sujetsPapier(qcm, { deux: true, autre });
    assert.equal(b.questions.filter(q => q.variee).length, 6);
    for (const q of b.questions) {
        const deA = a.questions[q.rang];
        assert.notEqual(signatureDe(q), signatureDe(deA), `question ${q.rang + 1} : mêmes nombres qu'au sujet A`);
        assert.ok(q.propositions.some(p => p.juste));
    }
    const sansOrigine = { ...qcm, questions: qs.map(({ origine, ...q }) => q) };
    assert.equal(sujetsPapier(sansOrigine, { deux: true, autre })[1].questions.filter(q => q.variee).length, 0,
        'une question sans origine ne se réinvente pas');
});

test('UN EXERCICE QUI NE SAIT POSER QU\'UNE QUESTION ne donne pas de « version B » : ce seraient les mêmes nombres', async () => {
    const { registerGenerator } = await import('../js/core/registry.js');
    registerGenerator({ id: 'essai.une-seule', label: 'Une seule', skills: [], params: [],
        generate: () => ({ prompt: { text: 'Combien font 2 + 2 ?', html: '' }, answer: '4', answerKind: 'choice',
            choices: [{ value: '4', label: '4', correct: true }, { value: '5', label: '5', correct: false }] }) });
    const exo = { id: 'essai-une-seule', generatorId: 'essai.une-seule', params: {} };
    const q = tirerUneQuestion(exo, 0, 'a').question;
    assert.ok(q);
    assert.equal(autreVersion(q, () => exo, 'b'), null);
});
