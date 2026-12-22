// « 48 CM² » QUAND ON ATTEND 48 (remarque 252).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import '../js/core/activities/index.js';
import { lireUneMesure } from '../js/core/uniteEcrite.js';
import { evaluate } from '../js/core/items.js';
import { reponseLisibleDe, valeurLisible } from '../js/core/reponseLisible.js';
import { questionDuTheme, NIVEAUX, THEMES } from '../js/core/automatismes.js';

const item = (answer, unit, plus = {}) => ({ answer, answerKind: 'numeric', prompt: { text: '' }, meta: { unit }, ...plus });

test('L\'ÉLÈVE QUI ÉCRIT LA BONNE UNITÉ A RAISON, comme il l\'écrit', () => {
    const aire = item(48, 'cm²');
    for (const oui of ['48', '48 cm²', '48cm2', '48 cm^2', '48 cm carrés', '48 centimètres carrés', '48 Cm²', ' 48  cm² ']) {
        assert.ok(evaluate(aire, oui).correct, oui);
    }
    for (const [rep, unit, oui] of [[15, '€', '15 euros'], [56, '°', '56°'], [30, 'min', '30 mn'], [30, 'min', '30 minutes'],
        [5, 'L', '5 l'], [1250.5, '€', '1 250,50 €'], ['36π', 'cm²', '36π cm²'], ['36π', 'cm²', '36 π cm2'], [12, '%', '12 %']]) {
        assert.ok(evaluate(item(rep, unit), oui).correct, `${oui} pour ${rep} ${unit}`);
    }
});

test('LA MAUVAISE UNITÉ EST UNE ERREUR, et l\'on dit que le nombre est juste', () => {
    const r = evaluate(item(48, 'cm²'), '48 cm');
    assert.equal(r.correct, false, '48 cm n\'est pas une aire');
    assert.match(r.misconception, /nombre est juste.*cm²/);
    assert.equal(evaluate(item(48, 'cm²'), '47 cm²').correct, false);
    assert.equal(evaluate(item(48, 'cm²'), '47 cm').misconception, null, 'le nombre est faux aussi : ne pas dire le contraire');
});

test('CE QUI N\'EST PAS UNE MESURE NE LE DEVIENT PAS', () => {
    for (const non of ['3x', '16 fois', '3/4', '48', '1 h 30', '', null, 'cm²', '2x + 3 cm']) assert.equal(lireUneMesure(non), null, String(non));
    assert.equal(evaluate(item(3, ''), '3 cm').correct, false, 'une question sans unité n\'en accepte pas');
    // UNE PROPOSITION SE CHOISIT : « 48 cm » et « 48 cm² » y sont deux réponses.
    const qcm = item('48 cm²', 'cm²', { choices: [{ value: '48 cm²', correct: true }, { value: '48 cm' }] });
    assert.ok(evaluate(qcm, '48 cm²').correct);
    assert.ok(!evaluate(qcm, '48 cm').correct);
});

test('LE CARNET N\'ÉCRIT PAS L\'UNITÉ DEUX FOIS', () => {
    assert.equal(valeurLisible(item(48, 'cm²'), '50 cm²'), '50 cm²');
    assert.equal(valeurLisible(item(48, 'cm²'), '50').replace(/\s/g, ' '), '50 cm²');
});

test('DANS UNE ÉPREUVE D\'AUTOMATISMES, LA RÉPONSE AFFICHÉE PAR LE LOGICIEL EST ACCEPTÉE PAR LUI', () => {
    // C'est ainsi que le défaut s'est vu : la sonde retapait la correction. SUR
    // LES VRAIES QUESTIONS, et non sur des modèles : une première version de
    // cette épreuve passait au vert pendant que « 38° » et « 25 min » étaient
    // refusés — les angles rangent leur unité ailleurs.
    const vues = new Set();
    let combien = 0;
    for (const niveau of NIVEAUX) {
        for (const t of THEMES.filter(x => x.niveaux.includes(niveau))) {
            for (let graine = 1; graine <= 15; graine++) {
                const tiree = questionDuTheme(t.id, niveau, graine);
                const q = tiree && (tiree.item || tiree);
                if (!q || String(q.answer).includes('|')) continue;
                const lue = reponseLisibleDe(q);
                const m = lireUneMesure(lue);
                if (!m) continue;
                combien++;
                vues.add(m.unite);
                assert.ok(evaluate(q, lue).correct, `${t.id} : « ${lue} » refusé pour ${q.answer}`);
                assert.ok(evaluate(q, m.nombre).correct, `${t.id} : « ${m.nombre} » sans unité refusé`);
            }
        }
    }
    assert.ok(combien > 150, `${combien} réponses avec unité`);
    for (const u of ['cm', 'cm2', 'cm3', '°', '€', 'min']) assert.ok(vues.has(u), `aucune réponse en ${u}`);
});

test('UN ANGLE EN DEGRÉS, UNE DURÉE EN MINUTES : la phrase se lit', () => {
    const angle = { answer: 38, answerKind: 'numeric', prompt: { text: '' }, meta: {},
        choices: [{ value: 38, label: '38°', correct: true }, { value: 52, label: '52°' }] };
    assert.ok(evaluate(angle, '38 degrés').correct);
    assert.match(evaluate(angle, '38 cm').misconception, /en degrés\./);
});
