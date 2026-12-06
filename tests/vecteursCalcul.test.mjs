// LE CALCUL VECTORIEL CLASSIQUE — Rémy, 6 décembre : « Classe seconde »,
// « Oui mais fais aussi des exercices classiques ».
//
// L'ÉPREUVE REFAIT LE CALCUL AVEC DES NOMBRES : chaque lettre reçoit des
// coordonnées tirées au hasard (le parallélogramme et le milieu, les leurs),
// on relit l'expression dans le TEXTE de la question, et la proposition donnée
// pour juste doit valoir la même chose — pour CHAQUE tirage de coordonnées.
// Un leurre, lui, ne doit jamais tomber juste : deux bonnes réponses parmi
// quatre, et l'élève qui a bien calculé se ferait compter faux.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/ids.js';
import { vecteursCalculGenerator as G, MARCHES, NUL } from '../js/core/generators/vecteursCalcul.js';

const tirer = (marche, graine) =>
    G.generate({ marches: [marche] }, { rng: makeRng(`vc:${marche}:${graine}`), index: 0 });

/** Des coordonnées pour toutes les lettres, contraintes par l'énoncé. */
function coordonnees(texte, rnd) {
    const P = {};
    for (const l of 'ABCDEFGHIJKLMNPRST') P[l] = [rnd() * 20 - 10, rnd() * 20 - 10];
    const para = /([A-Z]{4}) est un parallélogramme/.exec(texte);
    if (para) {
        const [A, B, C, D] = para[1];
        P[D] = [P[A][0] + P[C][0] - P[B][0], P[A][1] + P[C][1] - P[B][1]];
    }
    const milieu = /I est le milieu du segment \[([A-Z])([A-Z])\]/.exec(texte);
    if (milieu) P.I = [(P[milieu[1]][0] + P[milieu[2]][0]) / 2, (P[milieu[1]][1] + P[milieu[2]][1]) / 2];
    return P;
}

/** « vecteur AB − vecteur CD » ou « 2XZ », « AM+MB », « FC-FB », « 0 ». */
function evaluer(expr, P) {
    if (expr === NUL) return [0, 0];
    let x = 0, y = 0;
    const re = /([+−-])?\s*(\d+)?\s*(?:vecteur )?([A-Z])([A-Z])/g;
    let m;
    while ((m = re.exec(expr))) {
        const s = (m[1] === '−' || m[1] === '-') ? -1 : 1;
        const k = m[2] ? Number(m[2]) : 1;
        x += s * k * (P[m[4]][0] - P[m[3]][0]);
        y += s * k * (P[m[4]][1] - P[m[3]][1]);
    }
    return [x, y];
}
const proche = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;

/** Ce que vaut la question : l'expression, ou l'égalité à trou résolue. */
function attendu(item, P) {
    const t = item.prompt.text;
    // « vecteur AB = … (en passant par M) » et « vecteur AB = ? » : on
    // cherche ce qui vaut AB.
    const m = /vecteur ([A-Z])([A-Z]) = (…|\?)/.exec(t);
    if (m) return evaluer(`${m[1]}${m[2]}`, P);
    if (t.includes('…')) {
        // « vecteur XY + … = vecteur XZ » : le trou vaut ce qui équilibre.
        const egal = t.slice(t.indexOf('Complète :') + 10).replace(/\.$/, '');
        const [g, d] = egal.split(' = ');
        const vd = evaluer(d, P);
        const sansTrou = g.replace(/[+−]\s*…|…\s*\+?/, '');
        const vg = evaluer(sansTrou, P);
        const signe = /−\s*…/.test(g) ? -1 : 1;
        return [(vd[0] - vg[0]) * signe, (vd[1] - vg[1]) * signe];
    }
    return evaluer(t.slice(t.lastIndexOf(':') + 1), P);
}

test('chaque marche : cinq cents questions, une seule proposition juste', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 500; k++) {
            const item = tirer(m.id, k);
            for (let essai = 0; essai < 3; essai++) {
                const P = coordonnees(item.prompt.text + ' ' + item.prompt.html, Math.random);
                const a = attendu(item, P);
                assert.ok(proche(evaluer(item.answer, P), a),
                    `${m.id} : « ${item.prompt.text} » → ${item.answer} faux`);
                for (const c of item.choices) {
                    if (c.value === item.answer) continue;
                    assert.ok(!proche(evaluer(c.value, P), a),
                        `${m.id} : « ${item.prompt.text} » — le leurre ${c.value} est juste aussi`);
                }
            }
            const valeurs = item.choices.map(c => c.value);
            assert.equal(new Set(valeurs).size, valeurs.length);
            assert.ok(valeurs.length >= 3, `${m.id} : ${valeurs}`);
            assert.ok(valeurs.includes(item.answer));
            assert.equal(item.hints.length, 3);
        }
    }
});

test('le vecteur nul n\'est pas TOUJOURS la réponse de sa marche', () => {
    const reponses = new Set();
    for (let k = 0; k < 120; k++) reponses.add(tirer('nul', k).answer === NUL ? 'nul' : 'autre');
    assert.deepEqual([...reponses].sort(), ['autre', 'nul']);
});

test('chaque leurre dit sa faute', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 100; k++) {
            const item = tirer(m.id, k);
            const fautes = item.choices.filter(c => !c.correct && c.why);
            assert.ok(fautes.length >= 2, `${m.id} : « ${item.prompt.text} » n'a que ${fautes.length} leurre(s) expliqué(s)`);
        }
    }
});
