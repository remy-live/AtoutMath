// L'ÉLÈVE QUI CLIQUE AU HASARD — remarque 165.
//
// Rémy : « j'ai des élèves qui font n'importe quoi, ils cliquent au hasard »,
// puis « 1. oui 2. Pause de lecture et après on remet en normal et on refait
// si besoin 3. Très bien ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guetteur, noterReponse, cliqueAuHasard, direLesHasards, RECENT_S } from '../js/core/clicsAuHasard.js';
import { sansCommentaires } from './helpers.mjs';

const vite = { correct: false, msElapsed: 800 };

test('trois réponses fausses en moins de 2 s, à la suite : une pause', () => {
    const g = guetteur();
    assert.equal(noterReponse(g, vite), false);
    assert.equal(noterReponse(g, vite), false);
    assert.equal(noterReponse(g, vite), true);
});

test('et l\'on recommence à zéro : « on remet en normal et on refait si besoin »', () => {
    const g = guetteur();
    [vite, vite, vite].forEach(r => noterReponse(g, r));
    assert.equal(noterReponse(g, vite), false, 'une seule réponse après la pause ne suffit pas');
    assert.equal(noterReponse(g, vite), false);
    assert.equal(noterReponse(g, vite), true, 'trois de plus : une autre pause');
});

test('une réponse juste, ou réfléchie, remet le compte à zéro', () => {
    const g = guetteur();
    noterReponse(g, vite); noterReponse(g, vite);
    assert.equal(noterReponse(g, { correct: true, msElapsed: 600 }), false);
    assert.equal(noterReponse(g, vite), false);
    noterReponse(g, vite);
    assert.equal(noterReponse(g, { correct: false, msElapsed: 6000 }), false, 'il a réfléchi six secondes');
    assert.equal(noterReponse(g, vite), false);
});

test('faux, juste par élimination, faux… : c\'est le hasard, et on le voit', () => {
    // Le QCM retire la proposition fausse ; à deux, la seule restante se
    // touche forcément. Mesuré dans le navigateur : la première règle ne
    // repérait jamais personne.
    const g = guetteur();
    const elim = { correct: true, msElapsed: 500, parElimination: true, attemptIndex: 1 };
    assert.equal(noterReponse(g, vite), false);
    assert.equal(noterReponse(g, elim), false);
    assert.equal(noterReponse(g, vite), false);
    assert.equal(noterReponse(g, { correct: true, msElapsed: 500, attemptIndex: 1 }), false);
    assert.equal(noterReponse(g, vite), true);
});

test('une réponse sans durée connue ne compte pas contre lui', () => {
    const g = guetteur();
    noterReponse(g, vite); noterReponse(g, vite);
    assert.equal(noterReponse(g, { correct: false }), false);
});

test('le professeur le voit pendant dix minutes, puis plus', () => {
    const t = 1_700_000_000;
    const e = { prenom: 'Inès', avancement: { pauses: 2, dernierePause: (t - 60) * 1000 } };
    assert.deepEqual(cliqueAuHasard(e, t), { pauses: 2, depuis: 60 });
    assert.equal(cliqueAuHasard(e, t + RECENT_S + 61), null);
    assert.equal(cliqueAuHasard({ prenom: 'Tom', avancement: { pauses: 0, dernierePause: null } }, t), null);
    assert.match(direLesHasards([e, { prenom: 'Tom', avancement: {} }], t), /^Inès clique au hasard/);
});

test('le meneur ne guette pas une étape chronométrée ni un jeu sans questions', () => {
    const SRC = sansCommentaires(readFileSync(new URL('../js/core/runner.js', import.meta.url), 'utf8'));
    const i = SRC.indexOf('guetterLeHasard(payload) {');
    assert.ok(i > 0);
    const corps = SRC.slice(i, SRC.indexOf('\n    }\n', i));
    assert.match(corps, /if \(!this\.session \|\| this\.currentTimeLimit\) return false;/);
    assert.match(SRC, /this\.guetterLeHasard\(payload\);/, 'onAttempt doit le guetter');
});
