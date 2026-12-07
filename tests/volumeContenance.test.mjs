// VOLUMES ET CONTENANCES — 1 dm³ = 1 L (Rémy, remarque 100 : « 2? oui »).
// Voir js/core/generators/volumeContenance.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { evaluate } from '../js/core/items.js';
import {
    MARCHES_CONTENANCE, tirerContenance, enonceContenance, expliquerContenance,
    leurresContenance, volumeContenanceGenerator, fr
} from '../js/core/generators/volumeContenance.js';

const MARCHES = MARCHES_CONTENANCE.map(m => m.id);
/** Le facteur qu'on attend, recompté à partir des unités et non relu dans le tirage. */
const EN_LITRES = { 'm³': 1000, 'dm³': 1, 'cm³': 0.001, L: 1, mL: 0.001 };

test('LA RÉPONSE EST JUSTE : recomptée en litres de part et d\'autre', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 150; k++) {
            const t = tirerContenance(makeRng(`juste-${m}-${k}`), m);
            const depart = m === 'probleme' ? t.dims.reduce((a, b) => a * b, 1) : t.depart;
            const attendu = depart * EN_LITRES[t.de] / EN_LITRES[t.vers];
            assert.ok(Math.abs(t.reponse - attendu) < 1e-9, `${m} : ${enonceContenance(t)} → ${t.reponse} ≠ ${attendu}`);
        }
    }
});

test('ENTRE UN VOLUME ET DES LITRES, LE PREMIER LEURRE EST LE RANG UNIQUE (× 10)', () => {
    for (let k = 0; k < 80; k++) {
        const t = tirerContenance(makeRng(`rang-${k}`), 'm3-L');
        assert.equal(leurresContenance(t)[0].value, Math.round(t.depart * 10 * 1e6) / 1e6);
        assert.match(leurresContenance(t)[0].why, /UN rang/);
    }
});

test('LES LEURRES SONT DISTINCTS, POSITIFS, DIFFÉRENTS DE LA RÉPONSE, ET DISENT POURQUOI', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 100; k++) {
            const t = tirerContenance(makeRng(`leurre-${m}-${k}`), m);
            const l = leurresContenance(t);
            assert.ok(l.length >= 3, `${m} : ${l.length}`);
            assert.equal(new Set(l.map(x => x.value)).size, l.length);
            assert.ok(l.every(x => x.value > 0 && x.value !== t.reponse && x.why));
        }
    }
});

test('L\'EXPLICATION DONNE LA RÉPONSE ÉCRITE À LA FRANÇAISE, ET REVIENT À 1 dm³ = 1 L', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 60; k++) {
            const t = tirerContenance(makeRng(`dit-${m}-${k}`), m);
            const e = expliquerContenance(t);
            assert.ok(e.includes(fr(t.reponse)), `${m} : ${e}`);
            assert.ok(!/\d\.\d/.test(e), `point décimal : ${e}`);
            assert.ok(/1 dm³ = 1 L|1 m³ = 1 000 L|1 cm³ = 1 mL|1 000 L = 1 000 dm³/.test(e), e);
        }
    }
    assert.equal(fr(2500), '2 500');
    assert.equal(fr(0.33), '0,33');
});

test('AU CLAVIER, « 25 » POUR 2,5 m³ EST NOMMÉ : converti comme une longueur', () => {
    let vus = 0;
    for (let i = 0; i < 60; i++) {
        const it = volumeContenanceGenerator.generate({ marches: ['m3-L'] }, { rng: makeRng(`clavier-${i}`), index: 0, total: 1 });
        const m3 = Number(it.prompt.text.match(/contient ([\d\s ,]+) m³/)[1].replace(/[\s ]/g, '').replace(',', '.'));
        const v = evaluate(it, String(Math.round(m3 * 10 * 1e6) / 1e6).replace('.', ','));
        assert.equal(v.correct, false);
        assert.match(v.misconception, /UN rang/);
        assert.equal(evaluate(it, fr(it.answer)).correct, true, `« ${fr(it.answer)} » refusé`);
        vus++;
    }
    assert.equal(vus, 60);
});

test('LE GÉNÉRATEUR FAIT UNE QUESTION COMPLÈTE, au clavier comme parmi quatre', () => {
    for (const reponse of ['saisie', 'choix']) {
        for (let i = 0; i < 12; i++) {
            const it = volumeContenanceGenerator.generate({ reponse }, { rng: makeRng(`gen-${reponse}-${i}`), index: i, total: 12 });
            assert.ok(it.prompt.text.endsWith('?') && it.explanation && it.hints.length === 3);
            if (reponse === 'choix') {
                assert.equal(it.choices.length, 4);
                assert.equal(it.choices.filter(c => c.correct).length, 1);
            }
        }
    }
});
