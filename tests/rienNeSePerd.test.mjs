// RIEN NE SE PERD — balayage de décembre (docs/audit-2026-12.md), lignes C1 à C3.
//
//   C1  quitter une étape au milieu (la croix, un rechargement) la remettait à
//       zéro : « 3 / 6 » → « 0 / 6 », sans prévenir ;
//   C2  deux onglets sur le même profil s'écrasaient : 3 réponses sur 4 perdues
//       au rechargement, jamais rapatriées ;
//   C3  la copie d'automatismes perdait toutes ses réponses au rechargement,
//       et le chronomètre repartait de 19:59.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { repriseDeLEtape } from '../js/core/repriseEtape.js';
import { Journal } from '../js/core/journal.js';

// ── C1 : la reprise d'une étape ──────────────────────────────────────────
let t = 1_700_000_000_000;
const ev = (type, payload) => ({ id: 'e' + t, type, ts: t++, payload });
const debut = (runId, extra = {}) => ev('step_started', { runId, pathId: 'p', stepId: 's2', ...extra });
const rep = (runId, seed, correct, attemptIndex = 0, extra = {}) =>
    ev('attempt', { runId, stepId: 's2', itemSeed: seed, correct, attemptIndex, ...extra });

test('C1 — une étape quittée à 3 sur 6 reprend à 3 sur 6', () => {
    const evs = [
        debut('r1'),
        rep('r1', 'q1', true), rep('r1', 'q2', false), rep('r1', 'q2', true, 1), rep('r1', 'q3', true),
        rep('r1', 'q4', false)                       // une question ouverte : pas comptée
    ];
    const r = repriseDeLEtape(evs, 'p', 's2', { maxTries: 2, nbItems: 6 });
    assert.ok(r, 'rien n\'a été repris');
    assert.deepEqual(r.resolues.sort(), ['q1', 'q2', 'q3']);
    assert.deepEqual(r.justes.sort(), ['q1', 'q2', 'q3']);
    assert.deepEqual(r.premierCoup.sort(), ['q1', 'q3']);
});

test('C1 — une reprise se chaîne : quitter deux fois ne perd pas le premier morceau', () => {
    const evs = [
        debut('r1'), rep('r1', 'q1', true), rep('r1', 'q2', true),
        debut('r2', { reprise: 2 }), rep('r2', 'q3', true)
    ];
    assert.equal(repriseDeLEtape(evs, 'p', 's2', { nbItems: 6 }).resolues.length, 3);
});

test('C1 — une étape finie, réussie ou ratée, repart de zéro', () => {
    const finie = [debut('r1'), rep('r1', 'q1', true), ev('step_completed', { runId: 'r1', pathId: 'p', stepId: 's2', passed: false })];
    assert.equal(repriseDeLEtape(finie, 'p', 's2', { nbItems: 6 }), null);
    // Et un nouveau départ (pas une reprise) ne relit pas l'ancien.
    const neuf = [debut('r1'), rep('r1', 'q1', true), debut('r2'), rep('r2', 'q9', true)];
    assert.deepEqual(repriseDeLEtape(neuf, 'p', 's2', { nbItems: 6 }).resolues, ['q9']);
});

test('C1 — ni les morceaux, ni les erreurs de mémoire, ni une autre séance', () => {
    const evs = [
        debut('r1'),
        rep('r1', 'm1', true, 0, { partiel: true }),
        rep('r1', 'k1', false, 1, { memoire: true }),
        ev('step_started', { runId: 'r9', pathId: 'autre', stepId: 's2' }),
        ev('attempt', { runId: 'r9', stepId: 's2', itemSeed: 'z1', correct: true, attemptIndex: 0 })
    ];
    assert.equal(repriseDeLEtape(evs, 'p', 's2', { nbItems: 6 }), null);
});

test('C1 — le meneur reprend en entraînement, pas en interrogation', () => {
    const src = sansCommentaires(readFileSync('js/core/runner.js', 'utf8'));
    assert.match(src, /this\.reprise = \(!this\.sansTrace && this\.isStudentPath && !isEvaluation\(this\.policy\)/);
    assert.match(src, /this\.reprise\.resolues\.forEach\(k => this\.itemsResolved\.add\(k\)\)/);
    assert.match(src, /depuis: this\.reprise \? this\.reprise\.resolues\.length : 0/);
    assert.match(src, /\.\.\.\(this\.reprise \? \{ reprise: this\.reprise\.resolues\.length \} : \{\}\)/);
});

// ── C2 : deux onglets sur le même stockage ────────────────────────────────
/** Un stockage partagé, comme le navigateur le partage entre deux onglets. */
function stockagePartage() {
    const m = new Map();
    return {
        async get(k, d = null) { return m.has(k) ? JSON.parse(m.get(k)) : d; },
        async set(k, v) { m.set(k, JSON.stringify(v)); }
    };
}

test('C2 — deux onglets écrivent l\'union, pas chacun le sien', async () => {
    const disque = stockagePartage();
    const a = new Journal(), b = new Journal();
    await a.load(disque, { profileId: 'p1', deviceId: 'd1' });
    await b.load(disque, { profileId: 'p1', deviceId: 'd1' });
    a.emit('attempt', { n: 'A1' }); a.emit('attempt', { n: 'A2' }); a.emit('attempt', { n: 'A3' });
    await a.flush();
    b.emit('attempt', { n: 'B1' });
    await b.flush();                      // B n'avait jamais vu A : avant, il écrasait tout
    const relu = new Journal();
    await relu.load(disque, { profileId: 'p1', deviceId: 'd1' });
    assert.deepEqual(relu.all().map(e => e.payload.n).sort(), ['A1', 'A2', 'A3', 'B1'],
        'des réponses de l\'autre onglet ont été perdues');
    // ET CE QUI N'EST PAS ENCORE PARTI DOIT ENCORE PARTIR : l'union garde l'état.
    assert.equal(relu.pending().length, 4, 'une réponse non poussée a été marquée poussée');
});

test('C2 — ce que le serveur a fait oublier ne revient pas par l\'union', async () => {
    const disque = stockagePartage();
    const a = new Journal();
    await a.load(disque, { profileId: 'p1', deviceId: 'd1' });
    const e1 = a.emit('attempt', { n: 'vieux' });
    await a.flush();
    a.markSynced([e1.id]);
    a.oublier(e => e.payload.n === 'vieux');
    await a.flush();
    const relu = new Journal();
    await relu.load(disque, { profileId: 'p1', deviceId: 'd1' });
    assert.equal(relu.all().length, 0, 'un événement oublié est revenu du disque');
});

// ── C3 : la copie d'automatismes ──────────────────────────────────────────
test('C3 — la copie garde son brouillon et l\'instant de son début', () => {
    const src = sansCommentaires(readFileSync('js/core/activities/epreuveAutomatismes.js', 'utf8'));
    assert.match(src, /const fin = debut \+ minutes \* 60 \* 1000;/, 'le chronomètre repart du montage de la page');
    assert.match(src, /Number\(brouillon\.debut\)/, 'le début ne se relit pas dans le brouillon');
    assert.match(src, /c\.addEventListener\('input', \(\) => \{ compter\(\); desarmer\(\); garder\(\); \}\);/,
        'la frappe ne garde plus le brouillon');
    assert.match(src, /if \(cle\) effacerBrouillon\(cle\);/, 'une copie rendue garde son brouillon');
});
