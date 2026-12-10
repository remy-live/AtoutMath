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
import './helpers.mjs';
import '../js/core/activities/index.js';
import { apercuAideHtml } from '../js/games/configUI.js';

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
    assert.equal(deroule({ marches: ['3', '4'], aide: 'deux' }, 6), '3:2 3:2 3:2 4:2 4:2 4:2');
    assert.equal(deroule({ marches: ['3', '4'], aide: 'propositions' }, 6), '3:4 3:4 3:4 4:4 4:4 4:4');
    assert.equal(deroule({ marches: ['3', '4'], aide: 'clavier' }, 6), '3:P 3:P 3:P 4:P 4:P 4:P');
    // LE RÉGLAGE DE LA v1381 S'APPELAIT `qcm`, dans un menu à part : un
    // parcours réglé ce jour-là se relit tel quel (remarque 149).
    assert.equal(deroule({ marches: ['3', '4'], qcm: 'deux' }, 6), '3:2 3:2 3:2 4:2 4:2 4:2');
    // « Autoriser le clavier » décoché : l'escalier s'arrête aux propositions.
    assert.doesNotMatch(deroule({ marches: ['3', '4', '5'], clavier: false }, 12), /P/);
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

// ── « JE DÉFINIS » : LA FRISE D'UNE MARCHE, RÉPÉTÉE À CHACUNE (remarque 149) ─
//
// Rémy : « on n'avait pas fait quelque chose où […] on pouvait avec la barre
// choisir dans l'étape (on définit), le QCM 2/4 et clavier ? » La frise se
// dessine sur UNE marche — le panneau l'écrit sur sa longueur — et se pose
// sur chacune à ses proportions.

test('LA FRISE D\'UNE MARCHE VAUT POUR CHACUNE', () => {
    // Douze questions, trois marches de quatre : la frise dessinée sur quatre.
    assert.equal(deroule({ marches: ['3', '4', '5'], repartition: '1:2,2:4,1:k' }, 12),
        '3:2 3:4 3:4 3:P 4:2 4:4 4:4 4:P 5:2 5:4 5:4 5:P',
        'la frise ne se répète pas : elle a été lue sur l\'exercice entier');
    // Une frise dessinée ne s'adapte pas : des erreurs n'y changent rien.
    assert.equal(deroule({ marches: ['3', '4', '5'], repartition: '1:2,2:4,1:k' }, 12,
        { premierCoup: () => false }),
    '3:2 3:4 3:4 3:P 4:2 4:4 4:4 4:P 5:2 5:4 5:4 5:P');
});

test('SUR DES MARCHES PLUS COURTES, LA FRISE GARDE SES PROPORTIONS', () => {
    // Dix questions : 3, 3 et 4 (la question de plus va à la dernière marche).
    // « 1, 2, 1 » dessiné sur quatre devient « 1, 1, 1 » sur trois — et le
    // pavé reste au bout de chaque marche.
    assert.equal(deroule({ marches: ['3', '4', '5'], repartition: '1:2,2:4,1:k' }, 10),
        '3:2 3:4 3:P 4:2 4:4 4:P 5:2 5:4 5:4 5:P');
    // Une seule marche cochée : la frise couvre l'exercice.
    assert.equal(deroule({ marches: ['4'], repartition: '1:2,2:4,1:k' }, 8),
        '4:2 4:2 4:4 4:4 4:4 4:4 4:P 4:P');
    // Trois propositions : un palier que la frise offre, et que le jeu tient.
    assert.equal(deroule({ marches: ['4'], repartition: '2:3,2:k' }, 4), '4:3 4:3 4:P 4:P');
});

// ── LE PANNEAU : LE MÊME BLOC, SA FRISE DANS UNE MARCHE (remarque 149) ───────

/** Le texte d'un fragment de panneau, balises retirées. */
const lu = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('LE TITRE DIT QUE LA FRISE VAUT DANS CHAQUE MARCHE, ET LA BULLE MONTRE LE JEU', () => {
    const html = apercuAideHtml({ aide: 'progressive', repartition: '1:2,2:4,1:k' }, 4, 'geo-pythagore');
    assert.match(lu(html), /dans chaque marche à QCM \(4 questions\)/,
        'le titre dit « sur 4 questions » : on croirait que la frise couvre l\'exercice');
    // La bulle : l'égalité à choisir — pas « Calcule BC », la question de la feuille.
    assert.match(lu(html), /L'égalité \?/);
    assert.match(lu(html), /Question 1 de chaque marche/);
    assert.equal((html.match(/<b>[^<]*²[^<]*<\/b>/g) || []).length, 2, 'la bulle n\'a pas deux égalités à choisir');
});

test('SUR UNE MARCHE PLUS COURTE, LE PANNEAU MONTRE LES PROPORTIONS, COMME LE JEU', () => {
    const html = apercuAideHtml({ aide: 'progressive', repartition: '1:2,2:4,1:k' }, 3, 'geo-pythagore');
    // LES ZONES SE COMPTENT AUX COLONNES QUI LES PORTENT — remarque 150 : la
    // frise est devenue une grille, une colonne par question, chacune marquée
    // de la zone dont elle dépend.
    const zones = new Set(html.match(/data-zone="\d+"/g) || []).size;
    assert.equal(zones, 3, 'la frise de quatre questions, montrée sur trois, a perdu un palier');
    assert.match(lu(html), /\(3 questions\)/);
});

test('AILLEURS, LA FRISE COURT TOUJOURS SUR L\'EXERCICE ENTIER', () => {
    const html = apercuAideHtml({ aide: 'progressive', repartition: '3:2,5:4,2:k' }, 10, 'calc-prio-resultat');
    assert.match(lu(html), /sur 10 questions/);
    assert.doesNotMatch(lu(html), /chaque marche/);
});
