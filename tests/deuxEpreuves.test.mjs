// DEUX ÉPREUVES — la 3e des probabilités (Rémy, remarque 100 : « 2? oui »).
// Voir le temps D de js/core/generators/probabilites.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { evaluate, memeFraction } from '../js/core/items.js';
import { ETAPES, question, probabilitesGenerator } from '../js/core/generators/probabilites.js';
import { getExerciseById } from '../js/data/catalog.js';

const D = ETAPES.filter(e => e.temps === 'D');
const valeur = (r) => { const [n, d] = String(r).split('|').map(Number); return d ? n / d : n; };

test('LES SIX MARCHES DE TROISIÈME EXISTENT, ET LA 4e NE LES VOIT PAS', () => {
    assert.deepEqual(D.map(e => e.id), ['issues', 'deux-des', 'piece-de', 'avec-remise', 'sans-remise', 'au-moins-un']);
    const quatrieme = getExerciseById('don-probabilites');
    assert.ok(D.every(e => !quatrieme.params.marches.includes(e.id)));
    const troisieme = getExerciseById('don-probabilites-3e');
    assert.deepEqual(troisieme.params.marches, D.map(e => e.id));
});

test('LA RÉPONSE EST JUSTE : on la recompte par l\'arbre ou le tableau', () => {
    for (let k = 0; k < 200; k++) {
        const rng = makeRng(`juste-${k}`);
        const q = question(D.find(e => e.id === 'deux-des'), rng);
        const s = Number((q.question.match(/égale à (\d+)/) || [])[1]);
        if (!s) continue;
        let n = 0;
        for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) n++;
        assert.equal(valeur(q.reponse), n / 36, q.question);
    }
    for (let k = 0; k < 200; k++) {
        const q = question(D.find(e => e.id === 'sans-remise'), makeRng(`sr-${k}`));
        const [fav, aut] = q.enonce.match(/\d+/g).map(Number);
        const tot = fav + aut;
        assert.ok(Math.abs(valeur(q.reponse) - (fav / tot) * ((fav - 1) / (tot - 1))) < 1e-12, q.enonce);
    }
    for (let k = 0; k < 200; k++) {
        const q = question(D.find(e => e.id === 'avec-remise'), makeRng(`ar-${k}`));
        const [fav, aut] = q.enonce.match(/\d+/g).map(Number);
        assert.ok(Math.abs(valeur(q.reponse) - (fav / (fav + aut)) ** 2) < 1e-12, q.enonce);
    }
});

test('UNE FRACTION ÉGALE EST JUSTE ICI — 6/36 comme 1/6 —, une autre ne l\'est pas', () => {
    for (let k = 0; k < 120; k++) {
        const rng = makeRng(`egal-${k}`);
        const it = probabilitesGenerator.generate({ marches: D.map(e => e.id) }, { rng, index: k % 6, total: 6 });
        if (!String(it.answer).includes('|')) continue;
        const [n, d] = String(it.answer).split('|').map(Number);
        assert.equal(evaluate(it, `${n * 2}|${d * 2}`).correct, true, `${it.answer} et le double`);
        assert.equal(evaluate(it, `${n}|${d + 1}`).correct, false, `${it.answer} et ${n}|${d + 1}`);
    }
});

test('LA 4e GARDE SA RÈGLE : une fraction égale n\'y est pas la réponse écrite', () => {
    const marches = ['sac', 'roue', 'pas-cette-couleur'];
    for (let k = 0; k < 30; k++) {
        const it = probabilitesGenerator.generate({ marches }, { rng: makeRng(`q-${k}`), index: k % 3, total: 3 });
        const [n, d] = String(it.answer).split('|').map(Number);
        assert.equal(evaluate(it, `${n * 2}|${d * 2}`).correct, false);
    }
});

test('LES FAUTES DU CHAPITRE SONT NOMMÉES : 1/11 pour deux dés, l\'addition des branches', () => {
    let vu11 = false, vuAddition = false;
    for (let k = 0; k < 200; k++) {
        const it = probabilitesGenerator.generate({ marches: D.map(e => e.id) }, { rng: makeRng(`faute-${k}`), index: k % 6, total: 6 });
        if (it.meta.marche === 'deux-des' && /somme/.test(it.prompt.text)) {
            const v = evaluate(it, '1|11');
            if (!v.correct) { assert.match(v.misconception, /36 couples/); vu11 = true; }
        }
        if (it.meta.marche === 'avec-remise') {
            const fav = Number(it.prompt.text.match(/\d+/)[0]);
            const tot = Number(it.prompt.text.match(/\((\d+) en tout\)/)[1]);
            const v = evaluate(it, `${2 * fav}|${tot}`);
            assert.equal(v.correct, false);
            assert.match(v.misconception, /multiplie/);
            vuAddition = true;
        }
    }
    assert.ok(vu11 && vuAddition);
});

test('LA CORRECTION ÉCRIT LES DEUX FORMES quand la fraction se simplifie', () => {
    for (let k = 0; k < 200; k++) {
        const q = question(D.find(e => e.id === 'deux-des'), makeRng(`corr-${k}`));
        const [n, d] = String(q.reponse).split('|').map(Number);
        assert.ok(q.pourquoi.includes(`${n}/${d}`), q.pourquoi);
        if (n === 6) assert.ok(q.pourquoi.includes('soit 1/6'), q.pourquoi);
    }
});

test('memeFraction : produits en croix, jamais un dénominateur nul, et le reste comme avant', () => {
    assert.equal(memeFraction('6|36', '1|6'), true);
    assert.equal(memeFraction(' 2 | 12 ', '1|6'), true);
    assert.equal(memeFraction('1|6', '1|7'), false);
    // « 0|0 » vaudrait toutes les fractions par les produits en croix.
    assert.equal(memeFraction('0|0', '1|6'), false);
    assert.equal(memeFraction('1|0', '2|0'), false);
    // Ce qui n'est pas une fraction en deux cases se compare comme avant.
    assert.equal(memeFraction('12', '12,0'), true);
    assert.equal(memeFraction('12', '1|12'), false);
});
