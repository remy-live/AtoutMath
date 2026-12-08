// LE ROBOT ET LE DÉCOR, RÉGLÉS DANS « MODE & BARÈME » (remarque 121).
//
// Rémy, 8 décembre : « Dans mode et barèmes, par défaut, on ne laisse pas
// choisir le décor et aussi permets ou non d'activer le robot. Par défaut (sauf
// pour le mode apprentissage, il est désactivé) ».
//
// ── LE PIÈGE QUE CETTE ÉPREUVE GARDE D'ABORD ─────────────────────────────────
//
// L'empreinte d'un parcours (`compact`, core/shortcodes.js) n'émet que les
// ÉCARTS de sa politique à celle de son mode. Changer un défaut de mode fait
// donc d'une valeur déjà enregistrée un écart, l'empreinte de toutes les
// séances données change, et le travail des élèves ne s'y rattache plus —
// « ça a remis à zéro tous les élèves ». Le décor imposé par défaut vit donc
// dans la politique d'une séance NEUVE, et le robot est un champ qui n'existait
// pas : un parcours d'avant lui reçoit la valeur de son mode.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    defaultPolicy, apprentissagePolicy, evaluationPolicy, resolvePolicy,
    robotPermis, politiqueDUneSeanceNeuve, describePolicy
} from '../js/core/policy.js';
import { Shortcodes, identiteDeParcours } from '../js/core/shortcodes.js';
import { makeStep } from '../js/core/path.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('LE ROBOT : COUPÉ PAR DÉFAUT, SAUF EN APPRENTISSAGE', () => {
    assert.equal(defaultPolicy().robot, false, 'entraînement');
    assert.equal(evaluationPolicy().robot, false, 'évaluation');
    assert.equal(apprentissagePolicy().robot, true, '« sauf pour le mode apprentissage »');
    // UN PARCOURS ENREGISTRÉ AVANT CE RÉGLAGE n'a pas le champ : il prend
    // celui de son mode.
    assert.equal(resolvePolicy({ mode: 'apprentissage' }).robot, true);
    assert.equal(resolvePolicy({ mode: 'entrainement' }).robot, false);
});

test('HORS SÉANCE, PERSONNE N\'A RIEN RÉGLÉ : LE ROBOT RESTE', () => {
    assert.equal(robotPermis(defaultPolicy(), false), true,
        'le catalogue exploré à la maison garde son robot');
    assert.equal(robotPermis(defaultPolicy(), true), false, 'une séance d\'entraînement le coupe');
    assert.equal(robotPermis(apprentissagePolicy(), true), true);
    assert.equal(robotPermis({ ...apprentissagePolicy(), robot: false }, true), false,
        'le professeur peut le retirer d\'un apprentissage');
    assert.equal(robotPermis({ ...defaultPolicy(), robot: true }, true), true,
        'et le donner à un entraînement');
    // LA PHRASE DE L'APPRENTISSAGE NE PROMET PAS UN ROBOT ABSENT.
    assert.match(describePolicy(apprentissagePolicy()), /leçon et robot/);
    assert.doesNotMatch(describePolicy({ ...apprentissagePolicy(), robot: false }), /robot/);
});

test('L\'EMPREINTE DES SÉANCES DÉJÀ DONNÉES NE BOUGE PAS D\'UN CARACTÈRE', () => {
    // La politique telle qu'elle était ENREGISTRÉE avant ce réglage : celle
    // d'usine, sans le champ `robot`, avec `decor: 'libre'` écrit en toutes
    // lettres — c'est ce que la fenêtre « Mode & barème » sauvait.
    const avant = { ...defaultPolicy(), decor: 'libre' };
    delete avant.robot;
    const parcours = (policy) => ({
        id: 'p1', name: 'La séance de mardi', version: 2, policy,
        steps: [makeStep('calc-add', {}), makeStep('frac-simplifier', {})]
    });
    assert.equal(identiteDeParcours(parcours(avant)), identiteDeParcours(parcours(defaultPolicy())),
        'un parcours d\'avant et le même parcours relu aujourd\'hui : la même empreinte');
    const appr = { ...apprentissagePolicy() };
    delete appr.robot;
    assert.equal(identiteDeParcours(parcours(appr)), identiteDeParcours(parcours(apprentissagePolicy())));
    // ET LE DÉFAUT D'USINE DU DÉCOR NE CHANGE PAS : c'est lui que `compact`
    // compare, et le changer ferait un écart de chaque « libre » enregistré.
    assert.equal(defaultPolicy().decor, 'libre');
});

test('LE ROBOT VOYAGE AVEC LE CODE DE LA SÉANCE', () => {
    // Un réglage qui ne suit pas le lien n'est pas un réglage de la séance.
    const p = {
        id: 'p1', name: 'Entraînement avec robot', version: 2,
        policy: { ...defaultPolicy(), robot: true },
        steps: [makeStep('calc-add', {})]
    };
    const relu = resolvePolicy(Shortcodes.decodePath(Shortcodes.encodePath(p)).policy);
    assert.equal(relu.robot, true);
    const sans = { ...p, policy: { ...apprentissagePolicy(), robot: false } };
    assert.equal(resolvePolicy(Shortcodes.decodePath(Shortcodes.encodePath(sans)).policy).robot, false);
});

test('UNE SÉANCE NEUVE NE LAISSE PLUS L\'ÉLÈVE CHOISIR SON DÉCOR', () => {
    // « par défaut, on ne laisse pas choisir le décor ». Le décor DU MOMENT :
    // Noël arrive aussi dans ces séances-là, mais les boutons disparaissent.
    assert.equal(politiqueDUneSeanceNeuve().decor, 'moment');
    assert.equal(politiqueDUneSeanceNeuve().robot, false);
    const PV = sansCommentaires(lire('js/ui/pathView.js'));
    assert.match(PV, /if \(v === 'moment'\) return decorDuMoment\(\) \|\| DECOR_PAR_DEFAUT;/,
        '« moment » est une imposition : elle doit rendre un décor, jamais null');
    // LES DEUX BERCEAUX D'UNE SÉANCE NEUVE : le bouton « Nouveau parcours »
    // et le parcours vide de l'ouverture.
    assert.match(sansCommentaires(lire('js/ui/builder.js')),
        /makePath\('Nouveau parcours', \[\], politiqueDUneSeanceNeuve\(\)\)/);
    assert.match(sansCommentaires(lire('js/core/state.js')),
        /name: 'Nouveau parcours', policy: politiqueDUneSeanceNeuve\(\)/);
});

test('LES TROIS PORTES DU ROBOT DEMANDENT TOUTES À LA SÉANCE', () => {
    // L'écran de leçon, l'aide d'un jeu, et « Recommencer avec le robot ». Une
    // seule qui oublie, et la case du professeur ne fait rien — sans erreur.
    const RUN = sansCommentaires(lire('js/core/runner.js'));
    assert.match(RUN, /const avecRobot = robotPermis\(this\.policy, this\.isStudentPath\);/);
    assert.match(RUN, /const robot = avecRobot \?/);
    const AIDE = sansCommentaires(lire('js/ui/aideExercice.js'));
    assert.match(AIDE, /return robotPermis\(meneur && meneur\.policy, !!\(meneur && meneur\.isStudentPath\)\);/);
    assert.match(AIDE, /ongletsPour\(\{ exo, lecons, robot: robotIci\(\) \}\)/,
        'l\'onglet « Le robot joue » doit disparaître avec le robot');
    const ACC = sansCommentaires(lire('js/ui/accueilUI.js'));
    assert.match(ACC, /if \(bilan\.relancer && exo && !d\.evaluation && robotOk\)/);
    // ET LA CASE S'ENREGISTRE.
    const CFG = sansCommentaires(lire('js/games/configUI.js'));
    assert.match(CFG, /robot: !!\(document\.getElementById\('cfg-robot'\) \|\| \{\}\)\.checked,/);
});

test('UN JEU SANS ROBOT N\'A PLUS D\'ONGLET « LE ROBOT JOUE »', async () => {
    const { ongletsPour } = await import('../js/core/aideExercice.js');
    const { getExerciseById, exercices } = await import('../js/data/catalog.js');
    const { peutMontrerUnExemple } = await import('../js/core/aideExercice.js');
    const jeu = exercices.find(e => !peutMontrerUnExemple(e));
    assert.ok(jeu, 'il faut un exercice sans exemple pour mesurer');
    assert.ok(ongletsPour({ exo: jeu }).some(o => o.id === 'exemple'), 'avec le robot, l\'onglet est là');
    assert.ok(!ongletsPour({ exo: jeu, robot: false }).some(o => o.id === 'exemple'),
        'sans robot, un onglet qui porte son nom ne doit pas rester');
    // L'EXEMPLE D'UN EXERCICE N'EST PAS LE ROBOT : il reste.
    const calcul = getExerciseById('num-pourcentages-3e');
    assert.ok(ongletsPour({ exo: calcul, robot: false }).some(o => o.id === 'exemple' && o.label === 'Un exemple'));
});
