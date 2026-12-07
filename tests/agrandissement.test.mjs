// AGRANDIR, RÉDUIRE — la 3e (Rémy, remarque 100 : « 2? oui »).
// Voir js/core/generators/agrandissement.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import {
    MARCHES_AGRANDISSEMENT, tirerAgrandissement, enonceAgrandissement, reponseAgrandissement,
    expliquerAgrandissement, leurresAgrandissement, agrandissementGenerator
} from '../js/core/generators/agrandissement.js';

const MARCHES = MARCHES_AGRANDISSEMENT.map(m => m.id);
const fr = (x) => String(x).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

test('LES NOMBRES TOMBENT JUSTE : un entier ou un demi, jamais une division décimale', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 120; k++) {
            const t = tirerAgrandissement(makeRng(`juste-${m}-${k}`), m);
            const r = reponseAgrandissement(t);
            assert.ok(r > 0 && Number.isInteger(r * 2), `${m} : ${r}`);
        }
    }
});

test('UNE AIRE × k², UN VOLUME × k³ — et « × k » est toujours le premier leurre', () => {
    for (const m of ['aire', 'volume']) {
        for (let k = 0; k < 60; k++) {
            const t = tirerAgrandissement(makeRng(`k-${m}-${k}`), m);
            assert.equal(reponseAgrandissement(t), t.depart * t.k ** (m === 'aire' ? 2 : 3));
            assert.equal(leurresAgrandissement(t)[0].value, Math.round(t.depart * t.k * 100) / 100);
        }
    }
});

test('LES LEURRES SONT DISTINCTS, DIFFÉRENTS DE LA RÉPONSE, ET DISENT POURQUOI', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 120; k++) {
            const t = tirerAgrandissement(makeRng(`leurre-${m}-${k}`), m);
            const l = leurresAgrandissement(t);
            const r = reponseAgrandissement(t);
            assert.ok(l.length >= 2, `${m} : ${l.length} leurres`);
            assert.equal(new Set(l.map(x => x.value)).size, l.length);
            assert.ok(l.every(x => x.value !== r && x.why), `${m} : ${JSON.stringify(l)}`);
        }
    }
});

test('L\'EXPLICATION CONTIENT LA RÉPONSE, ET L\'ÉNONCÉ NE LA DONNE PAS', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 60; k++) {
            const t = tirerAgrandissement(makeRng(`dit-${m}-${k}`), m);
            const r = fr(reponseAgrandissement(t));
            assert.ok(expliquerAgrandissement(t).includes(r), `${m} : ${expliquerAgrandissement(t)}`);
            const e = enonceAgrandissement(t);
            assert.ok(e.trim().endsWith('?'), e);
            if (m !== 'longueur') assert.ok(!new RegExp(`(^|[^\\d,])${r.replace(/[.,]/g, '\\$&')}( |$)(?!%)`).test(e),
                `${m} : l'énoncé donne la réponse — ${e}`);
        }
    }
});

test('LE GÉNÉRATEUR FAIT UNE QUESTION COMPLÈTE, au clavier comme parmi quatre', () => {
    for (const reponse of ['saisie', 'choix']) {
        for (let i = 0; i < 10; i++) {
            const it = agrandissementGenerator.generate({ reponse }, { rng: makeRng(`gen-${reponse}-${i}`), index: i, total: 10 });
            assert.ok(it.prompt.text && it.explanation && it.hints.length === 3);
            if (reponse === 'choix') {
                assert.equal(it.choices.length, 4);
                assert.equal(it.choices.filter(c => c.correct).length, 1);
            }
        }
    }
});
