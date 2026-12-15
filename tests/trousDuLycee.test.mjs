// LES TROUS DU LYCÉE : quatre chapitres de Seconde.
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Voir docs/couverture-programme.md.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import {
    MARCHES_EQUATIONS, tirerEquation, reponseEquation, equationsSecondeGenerator, milieu
} from '../js/core/generators/equationsSeconde.js';
import {
    MARCHES_REFERENCE, tirerReference, reponseReference, fonctionsReferenceGenerator, FONCTIONS
} from '../js/core/generators/fonctionsReference.js';
import {
    MARCHES_REPERE, MARCHES_DROITES, tirerRepere, reponseRepere, tirerDroite, reponseDroite,
    repereSecondeGenerator, droitesSecondeGenerator
} from '../js/core/generators/repereSeconde.js';
import { porteUneFractionEnLigne } from '../js/core/maths/fractionColonne.js';

const generer = (g, marche, graine) => g.generate({ marches: [marche] }, { rng: makeRng(graine), index: 0, total: 1 });

test('CHAQUE ÉTAPE DES QUATRE CHAPITRES : une seule bonne réponse, des propositions distinctes, rien d\'indéfini', () => {
    for (const [g, marches] of [[equationsSecondeGenerator, MARCHES_EQUATIONS], [fonctionsReferenceGenerator, MARCHES_REFERENCE],
        [repereSecondeGenerator, MARCHES_REPERE], [droitesSecondeGenerator, MARCHES_DROITES]]) {
        for (const m of marches) {
            for (let k = 0; k < 120; k++) {
                const it = generer(g, m.id, `${g.id}-${m.id}-${k}`);
                const tout = it.prompt.text + it.answer + JSON.stringify(it.choices) + it.explanation;
                assert.ok(!/NaN|undefined|Infinity/.test(tout), `${g.id}/${m.id} : ${tout.slice(0, 200)}`);
                assert.equal(it.choices.filter(c => c.correct).length, 1, `${g.id}/${m.id}`);
                assert.equal(new Set(it.choices.map(c => c.value)).size, it.choices.length, `${g.id}/${m.id} : ${JSON.stringify(it.choices.map(c => c.value))}`);
                assert.ok(it.choices.length >= 2 && it.explanation.length > 20);
                // « AUCUNE FRACTION À PLAT » : l'énoncé MONTRÉ passe par les colonnes.
                assert.ok(!porteUneFractionEnLigne(it.prompt.html.replace(/<[^>]+>/g, ' ')), it.prompt.html.slice(0, 200));
            }
        }
    }
});

test('LE PRODUIT NUL : chaque solution annule son facteur', () => {
    for (let k = 0; k < 150; k++) {
        const t = tirerEquation(makeRng(`pn-${k}`), 'produit-nul');
        const r = reponseEquation(t);
        assert.ok(r.includes(String(-t.b / t.a).replace('-', '−')) || !Number.isInteger(-t.b / t.a), r);
    }
});

test('L\'INÉQUATION : le sens CHANGE quand on divise par un négatif', () => {
    for (let k = 0; k < 200; k++) {
        const t = tirerEquation(makeRng(`in-${k}`), 'inequation');
        const r = reponseEquation(t);
        // x = k + 1 et x = k − 1 : l'un est solution, l'autre non, et l'intervalle doit le dire.
        const vrai = (x) => ({ '<': (u, v) => u < v, '≤': (u, v) => u <= v, '>': (u, v) => u > v, '≥': (u, v) => u >= v })[t.op](t.a * x + t.b, t.c);
        const solutionADroite = vrai(t.k + 1);
        assert.equal(r.includes('+∞'), solutionADroite, `${t.a}x + ${t.b} ${t.op} ${t.c} → ${r}`);
    }
});

test('LE TABLEAU DE SIGNES : le signe annoncé est celui du produit en un point du milieu', () => {
    for (let k = 0; k < 150; k++) {
        const t = tirerEquation(makeRng(`ts-${k}`), 'tableau');
        const x = milieu(t);
        const s = (t.a * x + t.b) * (t.c * x + t.d);
        assert.equal(reponseEquation(t), s > 0 ? 'Positif' : 'Négatif');
    }
});

test('COMPARER SANS CALCULER : le signe annoncé est celui des vraies images', () => {
    for (let k = 0; k < 200; k++) {
        const t = tirerReference(makeRng(`cp-${k}`), 'comparer');
        const fa = FONCTIONS[t.cle].f(t.a), fb = FONCTIONS[t.cle].f(t.b);
        assert.ok(reponseReference(t).includes(fa < fb ? '<' : '>'), `${t.cle} ${t.a} ${t.b}`);
    }
});

test('LA DISTANCE ET LE MILIEU SE CALCULENT JUSTE', () => {
    for (let k = 0; k < 150; k++) {
        const d = tirerRepere(makeRng(`d-${k}`), 'distance');
        const d2 = (d.B[0] - d.A[0]) ** 2 + (d.B[1] - d.A[1]) ** 2;
        const r = reponseRepere(d);
        assert.ok(r === String(Math.sqrt(d2)) || r === `√${d2}`, r);
        const c = tirerRepere(makeRng(`c-${k}`), 'colineaires');
        assert.equal(reponseRepere(c) === 'Colinéaires', c.u[0] * c.v[1] - c.u[1] * c.v[0] === 0);
    }
});

test('LA DROITE PASSE PAR SES DEUX POINTS, ET LE SYSTÈME A LA SOLUTION ANNONCÉE', () => {
    for (let k = 0; k < 150; k++) {
        const t = tirerDroite(makeRng(`dr-${k}`), 'equation');
        for (const [x, y] of [t.A, t.B]) assert.equal(t.b + t.pn * x / t.pd, y);
        const s = tirerDroite(makeRng(`sy-${k}`), 'systeme');
        assert.equal(s.a1 * s.x + s.b1 * s.y, s.c1);
        assert.equal(s.a2 * s.x + s.b2 * s.y, s.c2);
        assert.notEqual(s.a1 * s.b2 - s.a2 * s.b1, 0);
        assert.equal(reponseDroite(s), `(${String(s.x).replace('-', '−')} ; ${String(s.y).replace('-', '−')})`);
    }
});

test('SUR LA FEUILLE, LES ÉTAPES QUI LISENT UN DESSIN ONT UN ÉNONCÉ SANS DESSIN', () => {
    for (const m of ['reconnaitre', 'graphique', 'tableau']) {
        const it = generer(fonctionsReferenceGenerator, m, `pap-${m}`);
        assert.ok(it.prompt.papier && !/courbe|tableau de variations d'une/.test(it.prompt.papier.replace(/allure de la courbe/, '')), it.prompt.papier);
    }
});

test('TOUT POINT NOMMÉ TOMBE DANS LE REPÈRE DESSINÉ', () => {
    // Vu au téléphone : B(4 ; 8) hors d'un repère qui s'arrête à 7.
    const dans = ([x, y]) => Math.abs(x) <= 7 && Math.abs(y) <= 7;
    for (let k = 0; k < 300; k++) {
        for (const m of ['coef', 'equation']) {
            const t = tirerDroite(makeRng(`cadre-${m}-${k}`), m);
            assert.ok(dans(t.A) && dans(t.B), JSON.stringify(t));
        }
        assert.ok(dans(tirerDroite(makeRng(`cadre-p-${k}`), 'appartient').P));
    }
});
