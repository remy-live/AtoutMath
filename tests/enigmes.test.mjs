// LES ÉNIGMES SUR PAPIER — remarques 262 et 263.
//
// RÉMY : « peux tu en refaire où il n'y a pas de texte, où juste une phrase d'introduction et on cherche les éléments, Le but
// par exemple, si tu fais du morse c'est d'avoir les infos disponibles sur la pages ». Une page imprimée ne se corrige plus :
// ici on garde ce qui la rendrait impossible à jouer, ou qui la donnerait. Aucun navigateur : le dessin est du texte.
// Puis : « Refais moi 40 énigmes muettes c est fantastique et de plus en plus dur avec les solutions ».

import { sansCommentaires } from './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { charger, dessiner, ROUGE } from '../tools/enigmes/outils.mjs';

const MUETTES = await charger('muettes'), DECORS = await charger('pages'), TOUTES = [...MUETTES, ...DECORS];
const nom = (q) => `${q.phrase ? 'énigme' : 'jeu'} ${q.n} (${q.nom || q.titre})`;
/** Ce qui se lit sur la page, dans l'ordre du dessin. */
const textes = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1].replaceAll('&lt;', '<').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim()).filter(Boolean);
const nu = (s) => s.normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').toUpperCase();
/** La réponse se lit-elle ? Un mot se cherche lettres collées — un cadenas rempli s'écrit « N U A G E » —, un nombre texte par texte. */
const seLit = (T, r) => (/\d/.test(r) ? T.some(x => nu(x) === nu(r)) : nu(T.join('')).includes(nu(r)));
/** Ce que la solution écrit : les textes en rouge. */
const enRouge = (s) => (s.match(new RegExp(`<text[^>]*fill="${ROUGE}"`, 'g')) || []).length;
const lettresSeules = (s) => s.replace(/[^\p{L}]/gu, '');

test('CHAQUE PAGE SE RÉSOUT : le solveur lit le dessin et trouve la réponse du cadenas', () => {
    assert.ok(MUETTES.length >= 50 && DECORS.length >= 26, `${MUETTES.length} énigmes, ${DECORS.length} jeux`);
    for (const q of TOUTES) assert.equal(q.verifier(), q.reponse, nom(q));
    for (const L of [MUETTES, DECORS]) assert.deepEqual(L.map(q => q.n), L.map((_, i) => i + 1), 'numérotées de 1 en 1');
    assert.equal(new Set(TOUTES.map(q => q.reponse)).size, TOUTES.length, 'deux pages ont la même réponse : la première souffle la seconde');
});

test('RIEN D\'ILLISIBLE NE S\'IMPRIME : ni « undefined », ni « NaN », et la solution se remplit', () => {
    for (const q of TOUTES) {
        const e = dessiner(q), c = dessiner(q, true);
        assert.doesNotMatch(e + c, /undefined|NaN|TITRE TROP LONG/, nom(q)); assert.ok(enRouge(c) > 0, nom(q) + ' : la solution est vide'); assert.equal(enRouge(e), 0, nom(q) + ' : la feuille de l\'élève est déjà remplie');
        assert.deepEqual(textes(dessiner(q)), textes(e), nom(q) + ' : dessiner la solution a changé la feuille de l\'élève');
    }
});

test('UNE ÉNIGME MUETTE N\'A QUE SA PHRASE : aucun autre mot sur la page', () => {
    const TOUCHE = /^(ABC|DEF|GHI|JKL|MNO|PQRS|TUV|WXYZ)$/; // ce qui est gravé sur les touches d'un vieux téléphone n'est pas un mot
    for (const q of MUETTES) {
        const T = textes(dessiner(q)), mots = T.filter(x => lettresSeules(x).length > 2 && !TOUCHE.test(x)).join(' ');
        assert.equal(mots, q.phrase.replace(/[~\s]+/g, ' '), nom(q)); assert.ok(q.phrase.length <= 130, nom(q) + ' : une phrase, pas une consigne');
    }
});

test('LA FEUILLE DE L\'ÉLÈVE NE DONNE PAS LA RÉPONSE, et la phrase non plus', () => {
    // deux jeux font CHOISIR la réponse parmi plusieurs, écrites exprès : le lexique de la mosaïque, les portraits de la galerie.
    const AU_CHOIX = ['VIE', 'MAGICIEN'];
    for (const q of TOUTES) if (!AU_CHOIX.includes(q.reponse)) { assert.ok(!seLit(textes(dessiner(q)), q.reponse), nom(q) + ' : la réponse est écrite'); if (/^\p{L}+$/u.test(q.reponse)) assert.ok(seLit(textes(dessiner(q, true)), q.reponse), nom(q) + ' : la solution ne la montre pas'); }
    for (const q of MUETTES) for (const p of q.pouces) assert.ok(!seLit([p], q.reponse), nom(q) + ' : un coup de pouce dit la réponse');
});

test('DE PLUS EN PLUS DUR : de la page 11 à la page 50, les étoiles ne redescendent jamais', () => {
    for (const q of MUETTES) assert.ok(q.dur >= 1 && q.dur <= 5, nom(q)); const D = MUETTES.filter(q => q.n > 10).map(q => q.dur);
    assert.deepEqual(D, [...D].sort()); for (const k of [1, 2, 3, 4, 5]) assert.equal(D.filter(d => d === k).length, 8, `huit énigmes à ${k} étoile(s)`);
});

test('LE PROFESSEUR A DE QUOI AIDER : ce qui est caché, la solution, trois coups de pouce', () => {
    for (const q of MUETTES) { assert.ok(q.voir.length >= 2 && q.solution.length > 20, nom(q)); assert.equal(q.pouces.length, 3, nom(q)); }
    for (const q of DECORS) assert.ok(Array.isArray(q.solution) && q.solution.length >= 3, nom(q) + ' : trois étapes');
});

test('LES PAGES SE RELISENT SANS NAVIGATEUR, et leurs dessins sont au dépôt', () => {
    const src = sansCommentaires(readFileSync(new URL('../tools/enigmes/outils.mjs', import.meta.url), 'utf8'));
    assert.doesNotMatch(src, /playwright|\/home\/|\/tmp\//, 'outils.mjs doit tourner sur n\'importe quelle machine');
    assert.match(readFileSync(new URL('../vendor/fluent-emoji/LICENCE.txt', import.meta.url), 'utf8'), /tools\/enigmes\/icones\.json/, 'la licence des dessins');
});
