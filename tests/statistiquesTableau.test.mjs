// LE TABLEAU D'EFFECTIFS — la 3e des statistiques (Rémy, remarque 100 :
// « 2? oui »). Voir le temps D de js/core/generators/statistiques.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { evaluate } from '../js/core/items.js';
import {
    ETAPES, question, statistiquesGenerator, tableauEffectifs, medianeDuTableau
} from '../js/core/generators/statistiques.js';
import { getExerciseById } from '../js/data/catalog.js';

const D = ETAPES.filter(e => e.temps === 'D');
const etape = (id) => D.find(e => e.id === id);
/** La série DÉPLIÉE, relue dans l'énoncé de la feuille : ligne des valeurs, ligne des effectifs. */
const deplier = (texte) => {
    const [, lv, le] = texte.split('\n');
    const nombres = (l) => l.split(':')[1].split(';').map(x => Number(x.trim().replace(/\.$/, '')));
    const v = nombres(lv), e = nombres(le);
    return { v, e, serie: v.flatMap((x, k) => Array(e[k]).fill(x)).sort((a, b) => a - b) };
};

test('TROIS MARCHES DE TROISIÈME, ÉPINGLÉES À PART : la 4e ne les voit pas', () => {
    assert.deepEqual(D.map(e => e.id), ['etendue-tableau', 'moyenne-tableau', 'mediane-tableau']);
    assert.ok(D.every(e => !getExerciseById('don-statistiques').params.marches.includes(e.id)));
    const t = getExerciseById('don-statistiques-3e');
    assert.ok(D.every(e => t.params.marches.includes(e.id)));
});

test('medianeDuTableau : rang du milieu, ou moyenne des deux du milieu', () => {
    assert.equal(medianeDuTableau([1, 2, 3], [1, 1, 1]), 2);
    assert.equal(medianeDuTableau([36, 37, 38, 39], [5, 1, 1, 1]), 36);   // 8 valeurs : 4e et 5e
    assert.equal(medianeDuTableau([0, 1, 2], [2, 1, 1]), 0.5);            // 4 valeurs : 0 et 1
});

test('LA RÉPONSE EST JUSTE, recomptée sur la série DÉPLIÉE', () => {
    for (const id of ['etendue-tableau', 'moyenne-tableau', 'mediane-tableau']) {
        for (let k = 0; k < 150; k++) {
            const q = question(etape(id), makeRng(`juste-${id}-${k}`));
            const { serie } = deplier(q.enonce);
            const n = serie.length;
            const attendu = id === 'etendue-tableau' ? serie[n - 1] - serie[0]
                : id === 'moyenne-tableau' ? serie.reduce((a, b) => a + b, 0) / n
                    : (n % 2 ? serie[(n - 1) / 2] : (serie[n / 2 - 1] + serie[n / 2]) / 2);
            assert.ok(Math.abs(q.reponse - attendu) < 1e-9, `${id} : ${q.enonce} → ${q.reponse} ≠ ${attendu}`);
        }
    }
});

test('LE PIÈGE EST TENDU : la médiane n\'est ni le milieu du tableau ni la plus fréquente', () => {
    let tendus = 0;
    for (let k = 0; k < 200; k++) {
        const { valeurs, effectifs } = tableauEffectifs('mediane-tableau', makeRng(`piege-${k}`));
        const med = medianeDuTableau(valeurs, effectifs);
        const mode = valeurs[effectifs.indexOf(Math.max(...effectifs))];
        if (med !== valeurs[Math.floor(valeurs.length / 2)] && med !== mode) tendus++;
    }
    assert.ok(tendus >= 195, `${tendus}/200`);
});

test('UNE MOYENNE DE TABLEAU TOMBE AU DIXIÈME, et une colonne d\'effectif 0 sort de l\'étendue', () => {
    let zeros = 0;
    for (let k = 0; k < 200; k++) {
        const m = question(etape('moyenne-tableau'), makeRng(`dix-${k}`)).reponse;
        assert.ok(Number.isInteger(Math.round(m * 10 * 1e6) / 1e6), `${m}`);
        const q = question(etape('etendue-tableau'), makeRng(`zero-${k}`));
        if (/effectif 0/.test(q.pourquoi)) {
            zeros++;
            assert.ok(q.leurres.some(l => /effectif 0/.test(l.why)));
        }
    }
    assert.ok(zeros > 40, `${zeros} tableaux à colonne vide sur 200`);
});

test('LA FAUTE TAPÉE EST NOMMÉE : diviser par le nombre de colonnes', () => {
    let vus = 0;
    for (let k = 0; k < 80; k++) {
        const it = statistiquesGenerator.generate({ marches: ['moyenne-tableau'] }, { rng: makeRng(`faute-${k}`), index: 0, total: 1 });
        const q = question(etape('moyenne-tableau'), makeRng(`faute-${k}`));
        const { v: vals, e: effs } = deplier(q.enonce);
        const colonnes = vals.length;
        const total = vals.reduce((a, x, i) => a + x * effs[i], 0);
        const faux = Number((total / colonnes).toFixed(2));
        if (faux === Number(it.answer)) continue;
        const v = evaluate(it, String(faux).replace('.', ','));
        assert.equal(v.correct, false);
        assert.match(v.misconception, /nombre de colonnes/);
        vus++;
    }
    assert.ok(vus > 60);
});
