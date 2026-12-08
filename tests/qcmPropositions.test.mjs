// LE MÊME NOMBRE DE PROPOSITIONS PARTOUT, ET « PLUSIEURS BONNES RÉPONSES »
// EN OPTION (remarques 105 et 106).
//
// Rémy : « j'ai jamais vu des qcm où il y avait 4 réponses puis 3 réponses
// ça fait chelou dans le tableau », puis « 4 par défaut. Et une option pour
// dire qu'il y a plusieurs réponses ».
//
// MESURÉ AVANT : 859 questions tirées de 94 exercices — 82 % à 4
// propositions, 10 % à 2 (des Oui / Non), 7 % à 3, 1 % à 8. Un QCM généré de
// douze questions mélangeait presque toujours.
//
// Le serveur garde ses deux réglages : voir tools/testApi.php.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { exercices, filterByStatus, getExerciseById } from '../js/data/catalog.js';
import {
    auNombreDePropositions, reglagesNeufs, reglagesDuQcm, problemesDeLaQuestion, avertissementDeLaQuestion, etatDuQcm
} from '../js/core/qcm.js';
import { themesDuNiveau, composerUnQcm, tirerUneQuestion, autreVersion, donneDesQuestions } from '../js/core/qcmGenere.js';
import { lireLeCalcul, remplirAvecLeCalcul } from '../js/core/qcmLeurres.js';

const pr = (texte, juste = false, pourquoi = '') => ({ texte, juste, pourquoi });
const QUATRE = { propositions: 4, plusieurs: false };
const TROIS = { propositions: 3, plusieurs: false };
const justes = (q) => q.propositions.filter(p => p.juste).length;

test('LE DÉFAUT EXISTAIT : sans réglages, le catalogue donne des questions à 2, 3, 4 et 8 propositions', () => {
    const vus = new Set();
    for (const exo of filterByStatus(exercices, { teacher: true })) {
        if (!donneDesQuestions(exo)) continue;
        for (let i = 0; i < 40; i += 8) {
            const { question } = tirerUneQuestion(exo, i, `defaut-${exo.id}-${i}`);
            if (question) vus.add(question.propositions.length);
        }
    }
    assert.ok(vus.has(2) && vus.has(3) && vus.has(4), [...vus].join(', '));
});

test('AUX RÉGLAGES DU QCM, TOUTE QUESTION TIRÉE DU CATALOGUE A 4 (OU 3) PROPOSITIONS ET UNE SEULE BONNE', () => {
    for (const reglages of [QUATRE, TROIS]) {
        const fautes = [];
        let n = 0;
        for (const exo of filterByStatus(exercices, { teacher: true })) {
            if (!donneDesQuestions(exo, reglages)) continue;
            for (let i = 0; i < 40; i += 8) {
                const { question } = tirerUneQuestion(exo, i, `reglee-${exo.id}-${i}`, reglages);
                if (!question) continue;
                n++;
                const textes = question.propositions.map(p => p.texte);
                if (question.propositions.length !== reglages.propositions || justes(question) !== 1
                    || new Set(textes).size !== textes.length) {
                    fautes.push(`${exo.id} : ${textes.join(' | ')}`);
                }
            }
        }
        assert.ok(n > 300, `${n} questions seulement à ${reglages.propositions}`);
        assert.deepEqual(fautes, [], `à ${reglages.propositions} propositions`);
    }
});

test('UN QCM GÉNÉRÉ EN 5e : vingt questions, toutes à 4 propositions — et le sujet B garde le compte', () => {
    const exos = themesDuNiveau('5ème', exercices, QUATRE).flatMap(t => t.exercices);
    assert.ok(exos.length >= 10, `${exos.length} exercices`);
    const r = composerUnQcm(exos, 20, 'quatre', new Set(), QUATRE);
    assert.equal(r.questions.length, 20);
    assert.deepEqual([...new Set(r.questions.map(q => q.propositions.length))], [4]);
    assert.ok(r.questions.every(q => justes(q) === 1));
    let variees = 0;
    for (const [k, q] of r.questions.entries()) {
        const b = autreVersion(q, getExerciseById, `quatre-B-${k}`);
        if (!b) continue;
        variees++;
        assert.equal(b.propositions.length, 4, `B de « ${q.texte} » : ${b.propositions.map(p => p.texte).join(' | ')}`);
        assert.equal(justes(b), 1);
    }
    assert.ok(variees >= 10, `${variees} questions du sujet B avec d'autres nombres`);
});

test('AU NOMBRE DE PROPOSITIONS : trop, on garde la bonne et les leurres qui disent pourquoi ; sans doublon', () => {
    const huit = { texte: '4 × … = 16', propositions: [pr('10'), pr('6', false, 'tu as ajouté'), pr('8'), pr('4', true),
        pr('11'), pr('9', false, 'tu as soustrait'), pr('3', false, 'presque'), pr('2')] };
    const q = auNombreDePropositions(huit, 4);
    assert.deepEqual(q.propositions.map(p => p.texte), ['6', '4', '9', '3'], 'la bonne, puis les trois leurres qui disent pourquoi, dans leur ordre');
    // UN SEUL LEURRE QUI DIT POURQUOI : il ne compte qu'une fois (une question sur sept cents sortait à trois).
    const un = { texte: 'x', propositions: [pr('1', true), pr('2', false, 'p'), pr('3'), pr('4'), pr('5')] };
    assert.equal(auNombreDePropositions(un, 4).propositions.length, 4);
    assert.equal(huit.propositions.length, 8, 'l\'original n\'est pas touché');
});

test('AU NOMBRE DE PROPOSITIONS : pas assez, on complète avec le calcul — sinon la question est écartée', () => {
    const lu = lireLeCalcul('Combien font 3/4 + 1/4 ?');
    assert.ok(lu);
    const trois = { texte: 'Combien font 3/4 + 1/4 ?', propositions: [pr('4/8', false, 'dénominateurs'), pr('1', true), pr('3/16')] };
    const q = auNombreDePropositions(trois, 4, { lu });
    assert.equal(q.propositions.length, 4);
    assert.equal(justes(q), 1);
    assert.equal(new Set(q.propositions.map(p => p.texte)).size, 4);
    // UN CALCUL QUI DONNE UNE AUTRE RÉPONSE n'a rien à faire dans cette question.
    // (« 2 + 2 » ne se lit pas, et l'épreuve ne gardait rien : on prend un
    // calcul QUI SE LIT, et dont la réponse est 5/4, pas 1.)
    const autre = lireLeCalcul('Combien font 3/4 + 2/4 ?');
    assert.ok(autre);
    assert.equal(auNombreDePropositions(trois, 4, { lu: autre }), null);
    // LES OUI / NON NE SE COMPLÈTENT PAS : on n'invente pas de leurre.
    const ouiNon = { texte: '9 est-il divisible par 2 ?', propositions: [pr('Oui'), pr('Non', true)] };
    assert.equal(auNombreDePropositions(ouiNon, 4), null);
    assert.equal(auNombreDePropositions(ouiNon, 3), null);
});

test('PLUSIEURS BONNES RÉPONSES : écartée quand le QCM n\'en veut qu\'une, gardée quand il les permet', () => {
    const deux = { texte: 'Quels nombres sont pairs ?', propositions: [pr('12', true), pr('7'), pr('30', true), pr('9')] };
    assert.equal(auNombreDePropositions(deux, 4), null);
    assert.equal(auNombreDePropositions(deux, 4, { plusieurs: true }).propositions.length, 4);
    // QUATRE BONNES SUR QUATRE n'est pas un QCM.
    const toutes = { texte: 'x', propositions: [pr('1', true), pr('2', true), pr('3', true), pr('4', true), pr('5')] };
    assert.equal(auNombreDePropositions(toutes, 4, { plusieurs: true }), null);
});

test('LES RÉGLAGES : un QCM neuf a 4 propositions et une seule bonne réponse ; un QCM rangé à deux bonnes garde « plusieurs »', () => {
    assert.deepEqual({ ...reglagesNeufs() }, { montrer: 'pourquoi', penalite: 0, melange: false, propositions: 4, plusieurs: false, chrono: 0 });
    const ancien = reglagesDuQcm({ montrer: 'rien', penalite: 0.5 }, [{ texte: 'a', propositions: [pr('1', true), pr('2', true), pr('3')] }]);
    assert.equal(ancien.plusieurs, true);
    assert.equal(ancien.propositions, 4);
    assert.equal(reglagesDuQcm({ propositions: 3 }, []).propositions, 3);
    assert.equal(reglagesDuQcm({ propositions: 9 }, []).propositions, 4);
});

test('L\'ÉDITEUR : deux bonnes réponses bloquent quand le QCM n\'en veut qu\'une ; un autre compte se dit sans bloquer', () => {
    const une = reglagesNeufs();
    const deux = { texte: 'Quels nombres sont pairs ?', propositions: [pr('12', true), pr('7'), pr('30', true), pr('9')] };
    assert.ok(problemesDeLaQuestion(deux, une).some(d => /qu'une bonne réponse/.test(d)), problemesDeLaQuestion(deux, une).join(' '));
    assert.deepEqual(problemesDeLaQuestion(deux, { ...une, plusieurs: true }), []);
    assert.equal(etatDuQcm('T', [deux], une).pret, false);
    assert.equal(etatDuQcm('T', [deux], { ...une, plusieurs: true }).pret, true);
    const trois = { texte: 'x ?', propositions: [pr('1', true), pr('2'), pr('3'), pr('', false)] };
    assert.equal(avertissementDeLaQuestion(trois, une), '3 propositions, quand ce QCM en a 4 par question : il en manque une.');
    assert.equal(avertissementDeLaQuestion(trois, { ...une, propositions: 3 }), '');
    assert.equal(etatDuQcm('T', [trois], une).pret, true, 'un autre compte ne bloque pas l\'enregistrement');
});

test('LES RÉPONSES DU CALCUL REMPLISSENT JUSQU\'AU COMPTE DU QCM — sans jamais perdre la bonne', () => {
    for (const enonce of ['Combien font 3/4 + 1/4 ?', 'Combien font 2 + 3 × 4 ?', 'Combien font (−3) − (+5) ?',
        'Combien font 2/3 × 3/5 ?', 'Combien font 7 − 12 ?', 'Combien font 5/6 − 1/6 ?']) {
        const lu = lireLeCalcul(enonce);
        assert.ok(lu, enonce);
        for (const n of [3, 4]) {
            // DEUX LEURRES DÉJÀ ÉCRITS, deux cases vides : la bonne doit entrer.
            const q = { texte: enonce, propositions: [pr('1000'), pr('999'), pr(''), pr('')] };
            const r = remplirAvecLeCalcul(q, lu, n);
            const ecrites = r.propositions.filter(p => String(p.texte).trim());
            assert.equal(ecrites.length, n, `${enonce} à ${n} : ${ecrites.map(p => p.texte).join(' | ')}`);
            assert.equal(justes(r), 1, `${enonce} à ${n} : la bonne réponse a disparu`);
        }
    }
});

test('LA FENÊTRE PASSE SES RÉGLAGES À CHAQUE TIRAGE, et cocher une lettre décoche l\'autre quand il n\'y a qu\'une bonne', () => {
    const src = sansCommentaires(readFileSync('js/ui/fenetreQcm.js', 'utf8'));
    assert.ok(src.includes('composerUnQcm([...parId.values()], g.n, `gen-${Date.now()}`, signaturesPresentes(), etat.reglages)'),
        'Générer compose aux réglages du QCM');
    assert.match(src, /themesDuNiveau\(g\.niveau, [^;]*, etat\.reglages\)/);
    assert.match(src, /tirerUneQuestion\(exo, k, `\$\{graine\}-\$\{k\}`, reglages\)/);
    assert.match(src, /signaturesPresentes\(\), etat\.reglages\);/, 'le tirage du catalogue');
    assert.match(src, /donneDesQuestions\(e, etat\.reglages\)/, 'la recherche du catalogue');
    assert.match(src, /remplirAvecLeCalcul\(q, lu, etat\.reglages\.propositions\)/);
    assert.match(src, /if \(t\.checked && !etat\.reglages\.plusieurs\) etat\.questions\[i\]\.propositions\.forEach\(p => \{ p\.juste = false; \}\);/);
    assert.match(src, /etat\.reglages = reglagesDuQcm\(r\.qcm\.reglages, etat\.questions\)/);
});
