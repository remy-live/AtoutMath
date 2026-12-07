// LA NOTE DE L'ÉLÈVE ET CELLE DU PROFESSEUR, SUR LES MÊMES RÉPONSES.
//
// `api/lib/grading.php` se dit « miroir de js/core/grading.js » depuis le
// premier jour. Le balayage de décembre (docs/audit-2026-12.md, ligne B1) a
// donné les mêmes événements aux deux : 20/20 chez l'élève, 8/20 chez le
// professeur ; 20/20 contre 10/20 ; « pas de note » contre 10/20. Le navigateur
// avait appris des règles que le serveur ignorait, et rien ne le disait.
//
// On donne donc LES MÊMES ÉVÉNEMENTS aux deux, scénario par scénario, et l'on
// exige la même note, le même nombre de questions, et la même décision « au
// bilan de classe ou pas ». C'est aussi ici que vivent les règles tranchées
// par Rémy le 7 décembre (remarque 96) :
//
//   B2  un indice demandé à la question 2 ne retire pas le point de la 1 ;
//   B3  une interrogation arrêtée par la sonnerie compte 0 pour chaque
//       question prévue et jamais posée, et reste au bilan de classe ;
//   B9  une paire fausse du Memory n'entre ni à la note ni au bilan.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import './helpers.mjs';
import { computeRuns, computeErrors, computeAttempts } from '../js/core/projections.js';
import { gradeRun } from '../js/core/grading.js';
import { evaluationPolicy } from '../js/core/policy.js';

const phpDisponible = spawnSync('php', ['-v'], { encoding: 'utf8' }).status === 0;

let t = 1_700_000_000_000;
const ev = (type, payload) => ({ id: 'e' + t, type, ts: t++, payload });
const tent = (runId, stepId, seed, correct, extra = {}) => ev('attempt', {
    runId, stepId, itemSeed: seed, questionText: 'Q ' + seed, skillId: 'num.add.entiers',
    given: correct ? '5' : '4', expected: '5', correct, attemptIndex: 0, hintsUsed: 0,
    msElapsed: 4000, ...extra
});
const depart = (runId, policy, plan) => ev('run_started', {
    runId, pathId: 'p', pathName: runId, mode: policy.mode, policy, plan, stepCount: plan.length
});
const fin = (runId, extra = {}) => ev('run_finished', { runId, aborted: false, ...extra });
const notee = (g = {}, p = {}) => ({ ...evaluationPolicy(), ...p, grading: { ...evaluationPolicy().grading, ...g } });
const etape = (stepId, questions, extra = {}) => ({ stepId, questions, compte: true, ...extra });

const SCENARIOS = {
    'morceaux (partiel)': [
        depart('r1', notee(), [etape('s1', 2)]),
        tent('r1', 's1', 'q1', true), tent('r1', 's1', 'q2', true),
        tent('r1', 's1', 'm1', false, { partiel: true }), tent('r1', 's1', 'm2', false, { partiel: true }),
        fin('r1')
    ],
    'indice sur Q2': [
        depart('r2', notee({ rule: 'firstTry' }, { hints: true }), [etape('s1', 2)]),
        tent('r2', 's1', 'q1', true),
        ev('hint_used', { runId: 'r2', skillId: 'num.add.entiers' }),
        tent('r2', 's1', 'q2', true, { hintsUsed: 1 }),
        fin('r2')
    ],
    'pas de note': [
        depart('r3', notee({ note: 'aucune' }), [etape('s1', 2)]),
        tent('r3', 's1', 'q1', true), tent('r3', 's1', 'q2', false),
        fin('r3')
    ],
    'jeu bonus après': [
        depart('r4', notee(), [etape('s1', 2), etape('b', 4, { bonus: true, compte: false })]),
        tent('r4', 's1', 'q1', true), tent('r4', 's1', 'q2', true),
        ev('step_completed', { runId: 'r4', stepId: 's1' }),
        tent('r4', 'b', 'g1', false), tent('r4', 'b', 'g2', false),
        fin('r4')
    ],
    'sonnerie après 2 sur 20': [
        depart('r5', notee(), [etape('s1', 20)]),
        tent('r5', 's1', 'q1', true), tent('r5', 's1', 'q2', true),
        fin('r5', { aborted: true, arrete: 'sonnerie' })
    ],
    'fermé par l\'élève': [
        depart('r6', notee(), [etape('s1', 20)]),
        tent('r6', 's1', 'q1', true),
        fin('r6', { aborted: true })
    ],
    'pause de vingt minutes': [
        depart('r7', notee(), [etape('s1', 1)]),
        tent('r7', 's1', 'q1', true, { msElapsed: 20 * 60 * 1000 }),
        fin('r7')
    ],
    'paire fausse du Memory': [
        depart('r8', notee(), [etape('s1', 2)]),
        tent('r8', 's1', 'q1', true),
        tent('r8', 's1', null, false, { memoire: true, itemSeed: null, questionText: '6 × 5', given: '27', expected: '30' }),
        tent('r8', 's1', 'q2', true),
        fin('r8')
    ]
};

const TOUS = Object.values(SCENARIOS).flat();

function parLePhp() {
    const r = spawnSync('php', ['tools/notesPhp.php'], { input: JSON.stringify(TOUS), encoding: 'utf8' });
    assert.equal(r.status, 0, 'php a échoué : ' + (r.stderr || ''));
    return JSON.parse(r.stdout);
}

/** La décision du bilan de classe côté JS, recopiée de `runAuBilan`. */
const auBilanJs = (run) => !!run.finishedAt && (!run.aborted || run.arrete === 'sonnerie');

test('B1 — sur les mêmes réponses, l\'élève et le professeur lisent la même note', { skip: !phpDisponible && 'php absent' }, () => {
    const php = parLePhp();
    const runs = computeRuns(TOUS);
    for (const [nom, evs] of Object.entries(SCENARIOS)) {
        const runId = evs[0].payload.runId;
        const run = runs.find(r => r.runId === runId);
        const js = gradeRun(run, run.policy);
        const p = php[runId];
        assert.deepEqual(
            { note: p.note, sur: p.sur, questions: p.totalQuestions, reussies: p.totalReussies,
                premierEssai: p.premierEssai, temps: p.tempsTotal, auBilan: p.auBilan },
            { note: js.note, sur: js.sur, questions: js.totalQuestions, reussies: js.totalReussies,
                premierEssai: js.premierEssai, temps: js.tempsTotal, auBilan: auBilanJs(run) },
            `« ${nom} » : le serveur et le navigateur divergent`);
    }
});

test('les règles elles-mêmes, scénario par scénario', () => {
    const runs = computeRuns(TOUS);
    const note = (id) => { const r = runs.find(x => x.runId === id); return gradeRun(r, r.policy); };
    assert.equal(note('r1').note, 20, 'des morceaux ratés ont compté comme des questions');
    assert.equal(note('r1').totalQuestions, 2);
    assert.equal(note('r2').note, 10, 'B2 : l\'indice de Q2 a retiré le point de Q1');
    assert.equal(note('r3').note, null, '« pas de note » a donné une note');
    assert.equal(note('r4').note, 20);
    assert.equal(note('r4').totalQuestions, 2, 'le jeu bonus compte encore dans le total');
    assert.equal(note('r5').note, 2, 'B3 : 2 justes sur 20 prévues, arrêté par la sonnerie, doit valoir 2/20');
    assert.equal(note('r5').totalQuestions, 20);
    assert.equal(note('r5').jamaisPosees, 18);
    assert.ok(auBilanJs(runs.find(r => r.runId === 'r5')), 'B3 : la sonnerie a sorti l\'interrogation du bilan');
    assert.ok(!auBilanJs(runs.find(r => r.runId === 'r6')), 'un run fermé par l\'élève est entré au bilan');
    assert.equal(note('r7').tempsTotal, 300, 'une pause de vingt minutes a compté comme du travail');
    assert.equal(note('r8').note, 20, 'B9 : une paire fausse du Memory a compté à la note');
    assert.equal(note('r8').totalQuestions, 2);
});

test('B9 — une paire fausse du Memory n\'entre ni au carnet ni à la maîtrise', () => {
    const evs = SCENARIOS['paire fausse du Memory'];
    assert.ok(!computeErrors(evs).some(e => e.lastGiven === '27' || (e.questionData && e.questionData.input === '27')),
        'la paire fausse est au carnet');
    assert.ok(computeErrors(evs).length === 0, 'le carnet n\'est pas vide');
    assert.ok(!computeAttempts(evs).some(a => a.memoire), 'la paire fausse compte à la maîtrise');
});

test('B3 — un run écrit avant le plan qui dit « compte » garde sa note', () => {
    // Les interrogations déjà passées n'ont pas de champ `compte` dans leur
    // plan : on ne recalcule pas leur note à zéro pour des étapes qu'on ne
    // sait plus distinguer d'un jeu bonus ou d'un mot du professeur.
    const vieux = [
        depart('v1', notee(), [{ stepId: 's1', questions: 20 }]),
        tent('v1', 's1', 'q1', true), tent('v1', 's1', 'q2', true),
        fin('v1')
    ];
    const run = computeRuns(vieux)[0];
    assert.equal(gradeRun(run, run.policy).note, 20);
});

test('B3 — la vraie sonnerie dit « sonnerie » au journal, et le serveur le lit', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const moment = sansCommentaires(readFileSync('js/ui/leMoment.js', 'utf8'));
    assert.match(moment, /meneur\.finish\(true, \{\s*arrete: 'sonnerie'/, 'leMoment ne dit plus que c\'est la sonnerie');
    const meneur = sansCommentaires(readFileSync('js/core/runner.js', 'utf8'));
    assert.match(meneur, /\.\.\.\(arrete \? \{ arrete \} : \{\}\)/, 'le meneur n\'écrit plus qui a arrêté');
    const api = sansCommentaires(readFileSync('api/index.php', 'utf8'));
    assert.match(api, /if \(!runAuBilan\(\$run\)\) continue;/, 'le bilan de classe n\'emploie plus runAuBilan');
});
