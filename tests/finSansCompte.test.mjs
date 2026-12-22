// CE QU'UN ÉLÈVE EMPORTE À LA FIN DE SON PARCOURS, AVEC OU SANS COMPTE.
//
// RÉMY : « Est-ce qu'à la fin d'un parcours dont on donne le code, et même si
// du coup rien n'est enregistré, l'élève peut quand même avoir un bilan, ses
// points forts, faibles et même un poly pour travailler, ou à nouveau des
// exercices pour qu'il puisse s'améliorer ? » — remarque 253.
//
// L'écran, le téléchargement et le chemin de l'élève se regardent avec
// `tools/sondeFinSansCompte.mjs`. Ici, ce que ces trois choses CONTIENNENT.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    avecLesReglages, etapesDAmelioration, feuillePourSAmeliorer,
    competencesATravailler, competencesSues, exerciceVu
} from '../js/core/amelioration.js';
import { gradeRun } from '../js/core/grading.js';
import { phraseDeReprise } from '../js/core/reprise.js';
import { placerConsigne } from '../js/core/fiche.js';
import { ItemSession } from '../js/core/itemSession.js';
import { registerGenerator } from '../js/core/registry.js';
import { additionGenerator } from '../js/core/generators/calcul.js';
import { factorisationGenerator } from '../js/core/generators/factorisation.js';

const lire = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ADD = 'num.add.entiers';
// Le navigateur enregistre les générateurs en ouvrant l'application ; ici, un
// seul suffit : celui des additions, pour que la feuille sache l'imprimer.
registerGenerator(additionGenerator);

/** Un bilan sorti de `gradeRun`, comme à l'écran : `justes` du premier coup. */
const bilanDe = (etapes) => gradeRun({
    runId: 'r', attempts: etapes.flatMap((e) => Array.from({ length: e.n }, (_, i) => {
        const base = { stepId: e.stepId, exerciseId: e.exo, skillId: e.skill, itemSeed: `${e.stepId}${i}`,
            questionText: `question ${i}`, expected: '7', place: [i, e.n] };
        if (i < e.justes) return [{ ...base, given: '7', correct: true, attemptIndex: 0 }];
        return [{ ...base, given: '6', correct: false, attemptIndex: 0 },
            { ...base, given: '7', correct: true, attemptIndex: 1 }];
    }).flat())
});

test('« M\'AMÉLIORER » GARDE LES RÉGLAGES DU PROFESSEUR', () => {
    // MESURÉ avant : des additions réglées par le professeur, et la révision
    // ouvrait l'exercice du catalogue, sans aucun réglage.
    const b = avecLesReglages(bilanDe([{ stepId: 'a', exo: 'calc-add', skill: ADD, n: 5, justes: 2 }]),
        [{ stepId: 'a', exerciseId: 'calc-add', overrides: { max: 100, retenue: 'avec' } }]);
    assert.deepEqual(etapesDAmelioration(b).map(s => [s.exerciseId, s.overrides]),
        [['calc-add', { max: 100, retenue: 'avec' }]]);
    // La feuille et le cours aussi.
    assert.deepEqual(feuillePourSAmeliorer(b).steps[0].overrides, { max: 100, retenue: 'avec' });
    assert.equal(exerciceVu(b, ADD).params.max, 100);
});

test('MAIS LES RÉGLAGES D\'UNE AUTRE ÉTAPE NE VIENNENT PAS', () => {
    const b = avecLesReglages(bilanDe([{ stepId: 'a', exo: 'calc-add', skill: ADD, n: 5, justes: 2 }]),
        [{ stepId: 'b', exerciseId: 'calc-add', overrides: { max: 100 } }]);
    assert.deepEqual(etapesDAmelioration(b)[0].overrides, {});
});

test('LA QUESTION RATÉE SE REPOSE À SA MARCHE, et la suivante y reste', () => {
    // Quatorze questions, sept marches. L'élève rate la onzième.
    const params = {}, neuf = (o) => new ItemSession({ generator: factorisationGenerator, params, isDemo: true, ...o });
    const s = neuf({ nbItems: 14 });
    let item, place;
    for (let i = 0; i < 11; i++) { item = s.next(); place = s.place; }
    assert.deepEqual(place, [10, 14], 'la place part avec la réponse');
    assert.equal(String(item.meta.marche), '6');
    const r = neuf({ nbItems: 2, forceSeed: item.seed, rejeu: { index: place[0], total: place[1], suite: true } });
    const reposee = r.next();
    assert.equal(reposee.prompt.text, item.prompt.text, 'mot pour mot la question ratée');
    assert.deepEqual(r.place, [10, 14], 'ratée une seconde fois, elle se retrouve encore');
    assert.equal(String(r.next().meta.marche), '6', 'la semblable est de la même marche');
});

test('LE BILAN DONNE CETTE PLACE À LA RÉVISION', () => {
    const b = bilanDe([{ stepId: 'a', exo: 'calc-add', skill: ADD, n: 10, justes: 9 }]);
    const [pas] = etapesDAmelioration(b);
    assert.deepEqual(pas.rejeu, { index: 9, total: 10, suite: true });
    assert.equal(pas.forceSeed, 'a9');
});

test('À 8 SUR 10, « quelques points restent à consolider » PROPOSE DE LE FAIRE', () => {
    // Le bilan l'écrivait, et n'offrait rien : aucune compétence sous le seuil,
    // aucune question définitivement ratée.
    const b = bilanDe([{ stepId: 'a', exo: 'calc-add', skill: ADD, n: 10, justes: 8 }]);
    assert.equal(etapesDAmelioration(b).length, 1);
    assert.equal(feuillePourSAmeliorer(b).notions.length, 1);
});

test('ET UN SANS-FAUTE NE PROPOSE TOUJOURS RIEN', () => {
    const b = bilanDe([{ stepId: 'a', exo: 'calc-add', skill: ADD, n: 10, justes: 10 }]);
    assert.equal(etapesDAmelioration(b).length, 0);
    assert.equal(feuillePourSAmeliorer(b), null);
    assert.equal(feuillePourSAmeliorer(null), null);
});

test('« À TRAVAILLER » ET « POINTS FORTS » SE PARTAGENT TOUT, SANS DOUBLON', () => {
    const b = bilanDe([
        { stepId: 'a', exo: 'calc-add', skill: ADD, n: 5, justes: 1 },
        { stepId: 'b', exo: 'num-rang', skill: 'num.rang', n: 5, justes: 4 }]);
    assert.deepEqual(competencesATravailler(b).map(c => c.skillId), [ADD]);
    assert.deepEqual(competencesSues(b).map(c => c.skillId), ['num.rang']);
    // Le compte affiché est celui de la barre : le premier coup.
    assert.equal(competencesATravailler(b)[0].premierEssai, 1);
    assert.equal(competencesATravailler(b)[0].reussies, 5);
});

test('LA FEUILLE RAPPELLE L\'ERREUR, ET NE DIT PAS « acquis » DE CE QU\'IL N\'A PAS VU', () => {
    const seule = feuillePourSAmeliorer(bilanDe([{ stepId: 'a', exo: 'calc-add', skill: ADD, n: 5, justes: 1 }]));
    assert.equal(seule.erreur.donne, '6');
    assert.equal(seule.erreur.attendu, '7');
    assert.ok(!/acquis/.test(seule.phrase), seule.phrase);
    const deux = feuillePourSAmeliorer(bilanDe([
        { stepId: 'a', exo: 'calc-add', skill: ADD, n: 5, justes: 1 },
        { stepId: 'b', exo: 'num-rang', skill: 'num.rang', n: 5, justes: 5 }]));
    assert.match(deux.phrase, /Le reste est acquis/);
    assert.ok(deux.pagesMax >= 1, 'et elle ne fait pas douze pages');
});

test('« LE RESTE EST ACQUIS » SE TAIT QUAND IL RESTE DES NOTIONS FRAGILES', () => {
    const trois = [{ nom: 'A' }, { nom: 'B' }, { nom: 'C' }];
    assert.match(phraseDeReprise(trois), /Le reste est acquis/);
    assert.doesNotMatch(phraseDeReprise(trois, { autres: 2 }), /acquis/);
    assert.match(phraseDeReprise(trois, { autres: 2 }), /Le reste viendra après/);
});

test('LE QCM DU PROFESSEUR NE SE ROUVRE PAS TOUT SEUL', () => {
    // Ses questions sont dans la séance, corrigées au serveur : rouvert par
    // « M'améliorer », il n'aurait rien à poser.
    const b = bilanDe([{ stepId: 'q', exo: 'qcm-prof', skill: 'auto.qcm', n: 4, justes: 0 }]);
    assert.ok(!etapesDAmelioration(b).some(s => s.exerciseId === 'qcm-prof'));
    assert.equal(feuillePourSAmeliorer(b), null);
});

test('UNE FRACTION DANS LA RÈGLE PREND SES DEUX ÉTAGES', () => {
    const plat = placerConsigne(['un', 'deux'], 3, false);
    assert.equal(plat.ys, undefined, 'sans fraction, rien ne change pour les autres feuilles');
    const col = placerConsigne(['1/2 × 3/4', 'suite'], 3, true);
    assert.ok(col.h > plat.h);
    assert.ok(col.ys[1] - col.ys[0] > 3 * 1.45, 'la ligne d\'après descend sous le dénominateur');
});

test('L\'ÉTAPE RATÉE MÈNE AUSSI AU BILAN, SANS RIEN VALIDER', () => {
    const R = sansCommentaires(lire('js/core/runner.js'));
    assert.match(R, /const peutVoirSonBilan = !passed && !this\.sansTrace && this\.policy\.mode !== 'evaluation';/);
    assert.match(R, /versLeBilan\.onclick = \(\) => this\.finish\(true, \{\s*bilanQuandMeme:/);
});
