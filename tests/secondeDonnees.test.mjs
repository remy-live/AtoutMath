// LES DONNÉES DE SECONDE : évolutions, statistiques, probabilités.
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Ces épreuves gardent les trois fautes que le chapitre existe pour
// défaire — et qu'un générateur qui se trompe enseignerait à la place.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
    reponseEvolution, leurresEvolution, quartile, mediane, reponseStat,
    reponseProba, leurresProba, evolutionsGenerator, statistiquesSecondeGenerator,
    probasSecondeGenerator, MARCHES_EVOLUTIONS, MARCHES_STATS, MARCHES_PROBAS
} from '../js/core/generators/donneesSeconde.js';
import { makeRng } from '../js/core/ids.js';

test('+20 % PUIS −20 % NE REVIENT PAS AU MÊME : C\'EST −4 %', () => {
    const t = { marche: 'successives', t1: 20, t2: -20 };
    assert.equal(reponseEvolution(t), '−4 %');
    // Et la faute du chapitre est proposée, avec sa raison.
    const somme = leurresEvolution(t).find(l => l.value === '0 %');
    assert.ok(!somme || /multiplient/.test(somme.why));
});

test('LA RÉCIPROQUE DE +25 % EST −20 %, PAS −25 %', () => {
    const t = { marche: 'reciproque', t: 25 };
    assert.equal(reponseEvolution(t), '−20 %');
    assert.ok(leurresEvolution(t).some(l => l.value === '−25 %'), 'la faute « opposé du taux » n\'est pas proposée');
});

test('LA MÉDIANE ET LES QUARTILES SE LISENT SUR LA SÉRIE RANGÉE, au sens du programme', () => {
    const l = [9, 1, 7, 3, 10, 2, 8, 4, 6, 5];
    assert.equal(mediane(l), 5.5);
    // n = 10 : Q1 est la 3e valeur (10 ÷ 4 = 2,5 arrondi au-dessus), Q3 la 8e.
    assert.equal(quartile(l, 0.25), 3);
    assert.equal(quartile(l, 0.75), 8);
    assert.equal(reponseStat({ marche: 'interquartile', l }), '5');
    // n = 8 : 8 ÷ 4 = 2 TOMBE JUSTE, et Q1 est la 2e valeur, pas la 3e. C'est
    // là que « arrondi au-dessus » et « la suivante » se séparent ; sur dix
    // valeurs, les deux règles donnent la même réponse et l'épreuve ne voyait rien.
    assert.equal(quartile([8, 1, 7, 2, 6, 3, 5, 4], 0.25), 2);
});

test('p(A ∪ B) RETIRE L\'INTERSECTION, et l\'oubli est un leurre', () => {
    const t = { marche: 'union', pA: 0.5, pB: 0.4, pAB: 0.2 };
    assert.equal(reponseProba(t), '0,7');
    assert.ok(leurresProba(t).some(l => l.value === '0,9'));
});

test('LES TROIS EXERCICES : une seule bonne réponse, pas de doublon, des énoncés courts', () => {
    for (const [g, marches] of [[evolutionsGenerator, MARCHES_EVOLUTIONS],
        [statistiquesSecondeGenerator, MARCHES_STATS], [probasSecondeGenerator, MARCHES_PROBAS]]) {
        for (const m of marches) {
            for (let k = 0; k < 40; k++) {
                const it = g.generate({ marches: [m.id] }, { rng: makeRng(`sd-${m.id}-${k}`), index: 0, total: 1 });
                assert.equal(it.choices.filter(c => c.correct).length, 1, `${m.id} : bonnes réponses`);
                const labels = it.choices.map(c => String(c.label));
                assert.equal(new Set(labels).size, labels.length, `${m.id} : doublon ${labels}`);
                assert.ok(it.prompt.text.length <= 160, `${m.id} : ${it.prompt.text.length} signes`);
            }
        }
    }
});
