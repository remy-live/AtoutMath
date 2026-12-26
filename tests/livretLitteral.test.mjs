// LE LIVRET « CALCUL LITTÉRAL » — remarque 279.
//
// RÉMY : « 20 pages qui permettent d être et de bien comprendre le calcul littéral le développement et la factorisation il faut que ce soit clair et détaillé ».
// Un élève qui apprend avec ce livret croit ce qui est imprimé : une seule égalité fausse, et c'est elle qu'il retiendra.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compte, controle, corriges, enPage, nu, pareils, soucis } from '../tools/livrets/litteral/kit.mjs';
import { lesFiches, pages } from '../tools/livrets/litteral/livre.mjs';

const P = await pages(), F = await lesFiches(), avant = [...soucis];

test('VINGT FICHES, et chaque égalité imprimée est vraie, chaque erreur montrée est bien fausse', () => {
    assert.deepEqual(F.map(f => f.n), Array.from({ length: 20 }, (_, i) => i + 1));
    assert.deepEqual(avant, []);
    assert.ok(compte.egalites > 300, `${compte.egalites} égalités vérifiées`);
    assert.ok(compte.erreurs >= 25, `${compte.erreurs} erreurs vérifiées`);
});

test('LE VÉRIFICATEUR VOIT UNE FAUTE : sans cela, l’épreuve d’avant ne garde rien', () => {
    const n = soucis.length; enPage('essai');
    controle('3(x + 4) = 3x + 4'); assert.equal(soucis.length, n + 1);
    controle('x² − 49 = (x + 7)(x − 7)', true); assert.match(soucis[n + 1], /est vrai, et montré comme une erreur/);
    // le livret dit « teste avec 3, puis avec 5 » : une erreur que ce test-là ne voit pas n'a rien à y faire
    let k = soucis.length; controle('x² + 15 = 8x', true); assert.match(soucis[k], /tester avec 3 puis 5 ne montre pas/); k = soucis.length;
    controle('−(x − 3) = −x + 3'); controle('{x|2} + {x|2} = x'); controle('−x² = −1 × x × x'); controle('x + x = x²', true); assert.equal(soucis.length, k);
    assert.ok(!pareils(['x²', '2x']), 'vrai pour 0 et pour 2 seulement');
    soucis.length = n;
});

test('CHAQUE QUESTION A SA RÉPONSE, dans l’ordre, et les réponses sont imprimées dans les corrigés', () => {
    const fin = P.filter(q => /corrigé/.test(q[0])).map(q => nu(q[1])).join(' ');
    for (const f of F) for (const [k, g] of corriges[f.n].entries()) for (const [q, r] of g.q) {
        assert.ok(r && String(r).trim(), `fiche ${f.n}, groupe ${k + 1} : « ${q} » n’a pas de réponse`);
        if (g.m) assert.ok(fin.includes(nu(String(r)).split(' = ').at(-1).replace(/²/g, '2').replace(/³/g, '3')), `fiche ${f.n} : ${r} n’est pas dans les corrigés`);
    }
});

test('AUCUNE FRACTION À PLAT, AUCUN TIRET POUR UN SIGNE MOINS, AUCUN DOLLAR OUBLIÉ', () => {
    for (const [n, h] of P) { const s = nu(h.replace(/<svg[\s\S]*?<\/svg>/g, m => m.replace(/<path[^>]*>/g, ''))); assert.doesNotMatch(s, /\d\s*\/\s*\d/, `${n} : fraction à plat`); assert.doesNotMatch(s, /[\dx)] - [\dx(]/, `${n} : un tiret`); assert.doesNotMatch(s, /\$|undefined|NaN/, String(n)); }
});
