// PYTHAGORE : DEUX PROPOSITIONS, PUIS QUATRE, PUIS LE PAVÉ — remarque 148.
//
// Rémy : « comment mettre sur le début du qcm puis clavier ? » Pythagore
// n'avait pas de QCM. À la question « où ? », il a choisi les marches 3, 4 et
// 5 — l'égalité et chaque ligne du calcul —, l'escalier repartant à chaque
// marche ; les marches 1, 2 et 6 ne changent pas.
//
// Ces épreuves gardent les règles du noyau (`core/pythagore.js`) ; la sonde
// `tools/pythagoreQcm.mjs` regarde l'élève les suivre, par sa porte.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    escalierPythagore, etapesCalcul, propositionsDuChamp, propositionsEgalite,
    lireEgaliteTapee, choixParmi, cotesDe, TRIPLETS, niveauPour
} from '../js/core/pythagore.js';
import { makeRng } from '../js/core/ids.js';

/** La forme de chaque question, en une ligne : « 3:2 3:4 … 6:· ». */
function deroule(params, total, { evaluation = false, premierCoup = () => true } = {}) {
    const e = escalierPythagore(params, total, { evaluation });
    const sortie = [];
    for (let r = 1; r <= total; r++) {
        const f = e.forme(r);
        sortie.push(`${niveauPour(params, r, total).id}:${f === null ? '·' : f.clavier ? 'P' : f.propositions}`);
        e.apres(premierCoup(r));
    }
    return sortie.join(' ');
}

test('2, PUIS 4, PUIS LE PAVÉ — ET L\'ESCALIER REPART À CHAQUE MARCHE', () => {
    // Quatre questions par marche, toutes justes du premier coup : la règle de
    // la remarque 146, « 2, 4, 4, clavier », dans CHAQUE marche.
    assert.equal(deroule({ marches: ['3', '4', '5'] }, 12),
        '3:2 3:4 3:4 3:P 4:2 4:4 4:4 4:P 5:2 5:4 5:4 5:P',
        'la marche 4 ne repart pas de deux propositions : l\'élève y entre au pavé');
});

test('LES MARCHES 1, 2 ET 6 N\'ONT PAS DE QCM', () => {
    const d = deroule({ marches: ['1', '2', '6'] }, 6);
    assert.equal(d, '1:· 1:· 2:· 2:· 6:· 6:·', 'une marche sans QCM en reçoit un');
});

test('UNE ERREUR NE FAIT PAS MONTER', () => {
    // Juste APRÈS une erreur : ni preuve ni échec — comme partout.
    const d = deroule({ marches: ['4'] }, 6, { premierCoup: () => false });
    assert.equal(d, '4:2 4:2 4:2 4:2 4:2 4:2');
});

test('DES MARCHES COURTES GARDENT L\'ESCALIER OÙ IL EN ÉTAIT', () => {
    // Six marches pour douze questions : deux par marche. Repartir de deux
    // propositions à chaque fois laisserait l'élève en QCM jusqu'au bout.
    const d = deroule({ marches: ['1', '2', '3', '4', '5', '6'] }, 12);
    assert.match(d, /5:P/, 'avec des marches de deux questions, l\'élève n\'atteint jamais le pavé');
});

test('LES CRANS FIXES TIENNENT, ET L\'ÉVALUATION NE S\'ADAPTE PAS', () => {
    assert.equal(deroule({ marches: ['3', '4'], qcm: 'deux' }, 6), '3:2 3:2 3:2 4:2 4:2 4:2');
    assert.equal(deroule({ marches: ['3', '4'], qcm: 'propositions' }, 6), '3:4 3:4 3:4 4:4 4:4 4:4');
    assert.equal(deroule({ marches: ['3', '4'], qcm: 'clavier' }, 6), '3:P 3:P 3:P 4:P 4:P 4:P');
    // En évaluation, des erreurs à chaque question ne changent rien : le
    // calendrier est le même pour tous.
    const juste = deroule({ marches: ['3', '4', '5'] }, 12, { evaluation: true });
    const faux = deroule({ marches: ['3', '4', '5'] }, 12, { evaluation: true, premierCoup: () => false });
    assert.equal(faux, juste, 'en évaluation, l\'escalier suit les réponses de l\'élève');
    assert.match(juste, /^3:2 .*3:P 4:2 /, 'en évaluation, le calendrier ne repart pas à chaque marche');
});

/** Tous les triangles de l'exercice, et les trois inconnues possibles. */
function* toutesLesLignes() {
    for (const triplet of TRIPLETS) {
        for (let angleDroit = 0; angleDroit < 3; angleDroit++) {
            const t = { nom: 'ABC', sommets: ['A', 'B', 'C'], triplet, angleDroit, orientation: 0 };
            const { cathetes } = cotesDe(t);
            for (const chercher of [null, cathetes[0].nom, cathetes[1].nom]) {
                for (const l of etapesCalcul(t, chercher).lignes) {
                    for (const m of l.morceaux.filter(x => x.champ !== undefined)) yield { t, chercher, m };
                }
            }
        }
    }
}

test('CHAQUE LIGNE A QUATRE PROPOSITIONS DISTINCTES, LA BONNE EN TÊTE', () => {
    let vues = 0;
    for (const { t, chercher, m } of toutesLesLignes()) {
        const p = propositionsDuChamp(m);
        const ou = `${t.triplet} rectangle en ${t.sommets[t.angleDroit]}, ${chercher || 'hypoténuse'}`;
        assert.ok(p.length >= 4, `${ou} : moins de quatre propositions`);
        assert.equal(p[0].juste, true);
        assert.equal(p.filter(x => x.juste).length, 1, `${ou} : deux bonnes réponses`);
        assert.equal(new Set(p.map(x => x.texte.replace(/\s/g, ''))).size, p.length, `${ou} : un doublon`);
        for (const x of p.slice(1)) {
            assert.ok(x.message && x.message.length > 10, `${ou} : « ${x.texte} » n'explique rien`);
            if (!m.expression) assert.ok(Number(x.texte.replace(',', '.')) > 0, `${ou} : une longueur ${x.texte}`);
        }
        vues++;
    }
    assert.ok(vues > 300, 'les lignes n\'ont pas été parcourues');
});

test('À DEUX PROPOSITIONS, LE LEURRE EST L\'ERREUR DE LA LIGNE', () => {
    const t = { nom: 'EFG', sommets: ['E', 'F', 'G'], triplet: [8, 15, 17], angleDroit: 0, orientation: 0 };
    const deux = (chercher, i) => {
        const m = etapesCalcul(t, chercher).lignes[i].morceaux.find(x => x.champ !== undefined);
        return propositionsDuChamp(m)[1].texte;
    };
    // L'hypoténuse : le petit deux perdu, puis le carré pris pour un double.
    assert.equal(deux(null, 1), '8 + 15');
    assert.equal(deux(null, 2), '16 + 30');
    // Un côté : additionner au lieu de soustraire — l'erreur du chapitre.
    assert.equal(deux('EF', 2), '17² + 15²');
    // L'égalité : le carré seul n'est pas celui de l'hypoténuse.
    assert.equal(propositionsEgalite(t)[1].texte, 'EF² = FG² + EG²');
});

test('LE TIRAGE GARDE LA BONNE ET LES PREMIERS LEURRES, MÉLANGÉS', () => {
    const t = { nom: 'ABC', sommets: ['A', 'B', 'C'], triplet: [3, 4, 5], angleDroit: 0, orientation: 0 };
    const liste = propositionsEgalite(t);
    const places = new Set();
    for (let s = 0; s < 30; s++) {
        const c = choixParmi(liste, 2, makeRng('q' + s));
        assert.deepEqual(c.map(x => x.texte).sort(), [liste[0].texte, liste[1].texte].sort());
        places.add(c.findIndex(x => x.juste));
    }
    assert.equal(places.size, 2, 'la bonne réponse est toujours à la même place');
    assert.equal(choixParmi(liste, 4, makeRng('x')).length, 4);
});

test('L\'ÉGALITÉ TAPÉE : CE QUI SE VAUT PASSE, LE RESTE DIT POURQUOI', () => {
    const t = { nom: 'ABC', sommets: ['A', 'B', 'C'], triplet: [3, 4, 5], angleDroit: 0, orientation: 0 };
    for (const ok of ['BC²=AB²+AC²', 'BC² = AC² + AB²', 'cb²=ba²+ca²', 'AB² + AC² = BC²', 'BC^2=AB^2+AC^2']) {
        assert.equal(lireEgaliteTapee(t, ok).juste, true, `« ${ok} » est refusée`);
    }
    const pourquoi = (s) => lireEgaliteTapee(t, s).message;
    assert.match(pourquoi('AB²=BC²+AC²'), /HYPOTÉNUSE/);
    assert.match(pourquoi('BC=AB+AC'), /CARRÉS/);
    assert.match(pourquoi('BC²=AB²−AC²'), /ADDITIONNENT/);
    assert.match(pourquoi('BC²=AB²+AB²'), /DEUX côtés/);
    assert.match(pourquoi('BC²'), /«\s=\s»/);
    assert.match(pourquoi('XY²=AB²+AC²'), /deux sommets/);
});
