// SAISIR AU CLAVIER LES RÉPONSES D'UNE GRILLE PAPIER (remarques 109 et 110).
//
// Rémy : « oui 1, 2, 3 » — la première piste : un QCM fait sur feuille doit
// entrer au bilan et dans la colonne Pronote. Le professeur tape les lettres
// de chaque grille ; l'écran les LIT, dit les fautes de frappe avant
// d'envoyer, et TRADUIT la feuille (sujet A ou B) dans les termes du QCM
// rangé. Le serveur corrige ensuite avec sa clé (tools/testApi.php, « LES
// GRILLES PAPIER SAISIES PAR LE PROFESSEUR »).
//
// MESURÉ dans Chromium : Léa sur le sujet A, « a b c a ac », 4 / 5 annoncé et
// la question 4 en rouge avant d'enregistrer ; Entrée enregistre, passe à Tom
// et garde le curseur ; Tom sur le sujet B, la bonne grille, 5 / 5 ; une
// réponse de moins ou une lettre E bloquent ; au serveur, Léa 4, Tom 5, Zoé Abs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import { sujetsPapier, lireUneGrille, creditDeChoix, lettreDe } from '../js/core/qcm.js';

const pr = (texte, juste = false) => ({ texte, juste, pourquoi: '' });
const QCM = { id: 'grille', titre: 'Grille', reglages: { penalite: 0 }, questions: [
    { texte: 'a ?', propositions: [pr('a1', true), pr('a2'), pr('a3'), pr('a4')] },
    { texte: 'b ?', propositions: [pr('b1'), pr('b2', true), pr('b3'), pr('b4')] },
    { texte: 'c ?', propositions: [pr('c1'), pr('c2'), pr('c3', true), pr('c4')], points: 2 },
    { texte: 'd ?', propositions: [pr('d1', true), pr('d2'), pr('d3', true), pr('d4')] }
] };
const [A, B] = sujetsPapier(QCM, { deux: true });

test('SUJET A : les lettres deviennent les propositions d\'origine, et la note est celle du serveur', () => {
    const g = lireUneGrille('a b d ac', A, QCM);
    assert.equal(g.ok, true, g.dits.join(' '));
    assert.deepEqual(g.reponses, { 0: [0], 1: [1], 2: [3], 3: [0, 2] });
    assert.deepEqual(g.lues.map(l => l.credit), [1, 1, 0, 1]);
    assert.equal(g.points, 3, 'la question 3 vaut 2 points et elle est fausse');
    assert.equal(g.total, 5);
    // « ABC » SANS ESPACE se lit lettre à lettre — quand aucune question n'attend plusieurs réponses.
    const sansD = { ...QCM, questions: QCM.questions.slice(0, 3) };
    const [A3] = sujetsPapier(sansD);
    assert.deepEqual(lireUneGrille('abc', A3, sansD).reponses, { 0: [0], 1: [1], 2: [2] });
});

test('SUJET B : la feuille mélangée se traduit par le mélange qui l\'a faite — la bonne grille du B vaut la note pleine', () => {
    const bonneB = B.questions.map(q => q.propositions.map((p, k) => (p.juste ? lettreDe(k) : '')).join('')).join(' ');
    const g = lireUneGrille(bonneB, B, QCM);
    assert.equal(g.ok, true, g.dits.join(' '));
    assert.equal(g.points, g.total);
    // ET CHAQUE RÉPONSE DÉSIGNE LA BONNE PROPOSITION DU QCM RANGÉ.
    for (const [rang, ids] of Object.entries(g.reponses)) {
        assert.ok(ids.every(id => QCM.questions[rang].propositions[id].juste), `question ${Number(rang) + 1} : ${ids}`);
    }
    // LA GRILLE DU A, TAPÉE SUR UN SUJET B, NE DONNE PAS LA NOTE PLEINE : le sujet compte.
    assert.ok(lireUneGrille('a b c ac', B, QCM).points < g.total);
});

test('UNE QUESTION DU B « AVEC D\'AUTRES NOMBRES » SE TRADUIT PAR SA JUSTESSE — la note reste exacte', () => {
    const autre = (q, rang) => (rang === 0 ? { texte: 'a autre ?', propositions: [pr('x'), pr('y', true), pr('z'), pr('w')] } : null);
    const [, Bv] = sujetsPapier(QCM, { deux: true, autre });
    const i = Bv.questions.findIndex(q => q.rang === 0);
    assert.ok(Bv.questions[i].variee);
    const kJuste = Bv.questions[i].propositions.findIndex(p => p.juste);
    const kFaux = Bv.questions[i].propositions.findIndex(p => !p.juste);
    const jetons = Bv.questions.map(q => (q.plusieurs ? 'AB' : 'A'));
    jetons[i] = lettreDe(kJuste);
    let g = lireUneGrille(jetons.join(' '), Bv, QCM);
    assert.deepEqual(g.reponses[0], [0], 'la bonne de la version B devient la bonne du QCM rangé (a1)');
    jetons[i] = lettreDe(kFaux);
    g = lireUneGrille(jetons.join(' '), Bv, QCM);
    assert.equal(QCM.questions[0].propositions[g.reponses[0][0]].juste, false, 'une fausse reste une fausse');
});

test('LES FAUTES DE FRAPPE SE DISENT AVANT D\'ENVOYER : le compte, une lettre qui n\'existe pas, deux lettres pour une seule réponse', () => {
    const court = lireUneGrille('a b c', A, QCM);
    assert.equal(court.ok, false);
    assert.match(court.dits[0], /3 réponses lues pour 4 questions/);
    assert.match(lireUneGrille('a e c ac', A, QCM).dits.join(' '), /« E » n'existe pas/);
    assert.match(lireUneGrille('ab b c ac', A, QCM).dits.join(' '), /question 1 : une seule réponse attendue/i);
    assert.match(lireUneGrille('abcac', A, QCM).dits.join(' '), /séparez les questions par des espaces/);
    // UN TIRET : une question laissée vide, comptée 0, sans faute.
    const vide = lireUneGrille('a - c ac', A, QCM);
    assert.equal(vide.ok, true);
    assert.deepEqual(vide.reponses[1], []);
    assert.equal(vide.lues[1].vide, true);
});

test('LE CRÉDIT EST CELUI DU SERVEUR : une bonne, plusieurs, la pénalité', () => {
    assert.equal(creditDeChoix([true, false, false], [0]), 1);
    assert.equal(creditDeChoix([true, false, false], [1], 0.5), -0.5);
    assert.equal(creditDeChoix([true, false, false], [0, 1], 0.5), -0.5, 'deux cochées pour une seule bonne : faux');
    assert.equal(creditDeChoix([true, false, true, false], [0]), 0.5);
    assert.equal(creditDeChoix([true, false, true, false], [0, 1]), 0);
    assert.equal(creditDeChoix([true, false, true, false], []), 0);
    // LE MÊME CALCUL QUE `creditDeQuestion` (api/lib/qcm.php), lu dans le source.
    const php = readFileSync('api/lib/qcm.php', 'utf8');
    assert.match(php, /return max\(-\$penalite, min\(1\.0, \(\$justes - \$fausses\) \/ \$nb\)\);/);
});

test('LA PORTE DE LA SAISIE EST TOUJOURS LÀ dans le bilan QCM — même sans aucune copie en ligne', () => {
    const src = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
    const f = src.slice(src.indexOf('function qcmBilanHtml'), src.indexOf('function qcmBilanHtml') + 2600);
    const vide = f.slice(f.indexOf('if (!qcms.length)'), f.indexOf('return papier + qcms.map'));
    assert.match(vide, /\$\{papier\}/, 'une classe sans copie en ligne n\'a pas la porte des grilles papier');
    assert.match(src, /\[data-qcm-papier\]'\);/, 'le clic n\'est pas écouté');
});
