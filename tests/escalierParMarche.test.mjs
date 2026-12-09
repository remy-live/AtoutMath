// L'ESCALIER DE L'AIDE RECOMMENCE À CHAQUE MARCHE (remarque 146).
//
// Rémy : « On peut séparer une marche en qcm à 2 puis 4 puis réponse libre ? »
// puis « par défaut partout ». Le parcours d'un élève réel — deux marches de
// six questions, tout juste : 2 2 3 3 ⌨ ⌨ puis de nouveau 2 2 3 3 ⌨ ⌨ — est
// mesuré dans tools/escalierParMarche.mjs ; ici, les règles.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import {
    etatDepart, etatDeMarche, seuilsDeMarche, apresReponse, echelonDe, aideAuRang,
    escalierParMarche, MARCHE_MIN_ESCALIER, PREUVES
} from '../js/core/aide.js';
import { zoneDeMarche, paramMarches } from '../js/core/progression.js';

const forme = (a) => (a.clavier ? 'k' : String(a.propositions));

/** Un élève qui réussit tout, l'escalier remis au bas à chaque début de marche. */
function parcours(marches, { parMarche = true } = {}) {
    const vus = [];
    let etat = etatDepart();
    for (const n of marches) {
        if (parMarche && escalierParMarche({}, { n })) etat = etatDeMarche(n);
        for (let q = 0; q < n; q++) {
            vus.push(forme(echelonDe(etat)));
            etat = apresReponse(etat, { reussi: true });
        }
    }
    return vus.join(' ');
}

test('deux marches de six, tout juste : chacune monte de deux propositions au clavier', () => {
    assert.equal(parcours([6, 6]), '2 2 4 4 k k 2 2 4 4 k k');
    // Avant : l'escalier courait sur les douze, la seconde marche au clavier.
    assert.equal(parcours([6, 6], { parMarche: false }), '2 2 2 4 4 k k k k k k k');
});

test('l\'escalier se règle sur la longueur de la marche', () => {
    // Quatre questions atteignent le clavier ; douze montent comme avant.
    assert.deepEqual(seuilsDeMarche(4), [1, 2, PREUVES[2]]);
    assert.equal(parcours([4]), '2 4 4 k');
    assert.deepEqual(seuilsDeMarche(12).slice(0, 2), PREUVES.slice(0, 2));
    // Les seuils suivent l'élève jusqu'à la marche suivante, même quand il se trompe.
    const e = apresReponse(etatDeMarche(4), { reussi: false });
    assert.deepEqual(e.seuils, seuilsDeMarche(4));
});

test('une marche trop courte garde l\'escalier de l\'exercice, et la case décochée aussi', () => {
    assert.equal(MARCHE_MIN_ESCALIER, 3);
    assert.equal(escalierParMarche({}, { n: 2 }), false);
    assert.equal(escalierParMarche({}, { n: 3 }), true);
    assert.equal(escalierParMarche({ escalierParMarche: false }, { n: 6 }), false);
    assert.equal(escalierParMarche({}, null), false);
    // Six marches de deux questions : pas de vrai/faux du début à la fin.
    assert.equal(parcours([2, 2, 2, 2, 2, 2]), parcours([2, 2, 2, 2, 2, 2], { parMarche: false }));
});

test('sans adaptation (séance notée), le calendrier recommence aussi à chaque marche', () => {
    const marche = { de: 7, n: 6 };
    const vus = [7, 8, 9, 10, 11, 12].map(r => forme(aideAuRang({}, r, 12, marche))).join(' ');
    assert.equal(vus, '2 2 4 4 4 k');
    // Case décochée : le calendrier de l'exercice entier.
    const avant = [7, 8, 9, 10, 11, 12].map(r => forme(aideAuRang({ escalierParMarche: false }, r, 12, marche))).join(' ');
    assert.equal(avant, [7, 8, 9, 10, 11, 12].map(r => forme(aideAuRang({}, r, 12))).join(' '));
    // Une frise dessinée par le professeur reste la loi de l'exercice entier.
    assert.equal(forme(aideAuRang({ repartition: '12:2' }, 7, 12, marche)), '2');
});

test('la marche d\'une question : le partage même que font les générateurs', () => {
    const p = paramMarches({ marches: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] });
    assert.deepEqual(zoneDeMarche(p, { marches: ['a', 'c'] }, 7, 12), { id: 'c', de: 7, a: 12, n: 6, i: 1 });
    assert.equal(zoneDeMarche(p, { marches: ['b'] }, 3, 12), null, 'une seule marche : rien à recommencer');
    assert.equal(zoneDeMarche(p, {}, 3, null), null, 'sans total, pas de partage');
    // Un jeu qui monte tout seul (sans partage) n'a pas de marche par question.
    assert.equal(zoneDeMarche(paramMarches({ marches: ['a', 'b'], partage: false }), {}, 1, 10), null);
});
