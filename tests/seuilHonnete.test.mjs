// LE SEUIL D'UNE ÉTAPE NE SE GAGNE PAS AU HASARD, ET NE SE PERD PAS À LA FRAPPE.
//
// Balayage de décembre (docs/audit-2026-12.md) :
//
//   B7  au premier palier, l'escalier ne montre que DEUX cartes. Un élève qui
//       cliquait au hasard validait l'étape : « Tout trouvé ! 4 sur 4, dont 4
//       rattrapées », zéro bonne réponse du premier coup. Rémy : « ok » pour
//       que la bonne réponse trouvée quand il ne reste qu'une carte ne compte
//       plus au seuil.
//   B8  Ctrl+A, Retour arrière, puis « 6 » dans le nombre de questions : « 11
//       bonnes réponses sur 15 » devenait « 1 sur 6 », sans rien dire.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { ItemSession } from '../js/core/itemSession.js';
import { makeItem } from '../js/core/items.js';
import { state } from '../js/core/state.js';

/** Une question à deux cartes, comme au premier palier. */
const genDeuxCartes = {
    id: 'test.deux', label: 'Deux cartes', answerKinds: ['choice'], resolvedSkills: ['num.add.entiers'], params: [],
    generate(params, ctx) {
        return makeItem({
            seed: ctx.rng.seed, generatorId: 'test.deux', skillId: 'num.add.entiers', answerKind: 'choice',
            prompt: { text: '2 + 2 = ?' }, answer: 4,
            choices: [{ value: 4, label: '4', correct: true }, { value: 5, label: '5', correct: false }]
        });
    }
};

function jouer(gestes) {
    const s = new ItemSession({ generator: genDeuxCartes, params: {} });
    s.next();
    const essais = [];
    const record = state.recordAttempt;
    state.recordAttempt = (a) => { essais.push(a); };
    try {
        for (const [valeur, restantes] of gestes) s.submit(valeur, { restantes });
    } finally {
        state.recordAttempt = record;
    }
    return essais;
}

test('B7 — trouvée quand il ne restait qu\'une carte : juste, mais par élimination', () => {
    const essais = jouer([[5, 2], [4, 1]]);
    assert.equal(essais.length, 2);
    assert.equal(essais[1].correct, true, 'la bonne réponse doit rester juste');
    assert.equal(essais[1].parElimination, true, 'le second essai sur la dernière carte n\'est pas marqué');
});

test('B7 — trouvée parmi plusieurs cartes encore jouables : une vraie preuve', () => {
    const premier = jouer([[4, 2]]);
    assert.ok(!premier[0].parElimination, 'une réponse du premier coup marquée par élimination');
    const parmiTrois = jouer([[5, 4], [4, 3]]);
    assert.ok(!parmiTrois[1].parElimination, 'un second essai parmi trois cartes marqué par élimination');
});

test('B7 — le seuil de l\'étape ignore les réponses trouvées par élimination', () => {
    const runner = sansCommentaires(readFileSync('js/core/runner.js', 'utf8'));
    assert.match(runner, /if \(payload\.correct && !payload\.parElimination\) this\.itemsSolved\.add\(key\)/,
        'runner.onAttempt compte au seuil une réponse trouvée par élimination');
    const choix = sansCommentaires(readFileSync('js/core/activities/choice.js', 'utf8'));
    assert.match(choix, /session\.submit\(value, \{ element: el, restantes \}\)/,
        'les cartes ne disent plus combien il en restait');
    const etat = sansCommentaires(readFileSync('js/core/state.js', 'utf8'));
    assert.match(etat, /a\.parElimination \? \{ parElimination: true \}/, 'le journal perd le drapeau');
});

test('B8 — un nombre de questions effacé ne recalcule pas l\'exigence', () => {
    const src = sansCommentaires(readFileSync('js/games/configUI.js', 'utf8'));
    const debut = src.indexOf('function majDuo(');
    const corps = src.slice(debut, src.indexOf('\nfunction ', debut + 10));
    const garde = corps.indexOf('if (!nouveau) return;');
    assert.ok(garde > 0, 'majDuo recalcule l\'exigence sur un champ vide');
    assert.ok(garde < corps.indexOf('ajusterDuo('), 'la garde arrive après le calcul');
});
