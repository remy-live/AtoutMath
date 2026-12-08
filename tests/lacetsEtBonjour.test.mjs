// LE PARCOURS EN LACETS ET LE BONJOUR (remarques 125 et 126).
//
// Rémy, 8 décembre : « pourquoi le parcours de l'élève n'occupe pas tout
// l'écran […] et juste une partie de la fenêtre » ; « Ce serait bien que le
// logiciel note Bonjour Rémy (ou le prénom de l'élève) […] et une phrase
// gentille et motivante ». Maquettes montrées : « parfait sur la largeur et la
// taille des étapes ».
//
// La mesure dans le navigateur, à 1366 × 768 et au téléphone, est
// `node tools/parcoursEnLacets.mjs`. Cette épreuve garde les règles qu'elle a
// fixées : le placement, le prénom, la phrase, et les crochets qui les posent.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, sansCommentairesCss, motFrancais } from './helpers.mjs';
import { placementEnLacets } from '../js/ui/placementEnLacets.js';
import {
    PHRASES_ELEVE, PHRASES_PROF, prenomDuRegistre, prenomDeLEleve, salutation
} from '../js/data/motsGentils.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('LES LACETS : UNE RANGÉE JUSQU\'À CINQ, PUIS 4, 5 ET 6 DE FRONT', () => {
    const forme = (n) => { const r = placementEnLacets(n); return [r.colonnes, r.rangees]; };
    assert.deepEqual(forme(3), [3, 1], 'trois étapes : une rangée');
    assert.deepEqual(forme(5), [5, 1]);
    assert.deepEqual(forme(8), [4, 2], 'huit étapes : deux rangées de quatre');
    assert.deepEqual(forme(15), [5, 3], 'quinze étapes : trois rangées de cinq');
    assert.deepEqual(forme(16), [6, 3]);
    assert.deepEqual(forme(0), [1, 1], 'une séance vide ne divise pas par zéro');
});

test('LE SENTIER NE SAUTE JAMAIS : chaque étape touche la suivante', () => {
    // De gauche à droite, puis de droite à gauche : la rangée suivante repart
    // d'où l'on est arrivé. Un saut (fin de rangée → début de la suivante, à
    // l'autre bout de l'écran) ferait traverser tout l'écran au sentier.
    for (let n = 1; n <= 30; n++) {
        const { places } = placementEnLacets(n);
        assert.equal(places.length, n);
        const cases = new Set(places.map(p => `${p.rang}:${p.col}`));
        assert.equal(cases.size, n, `${n} étapes : deux sur la même case`);
        for (let k = 1; k < n; k++) {
            const a = places[k - 1], b = places[k];
            const voisin = (a.rang === b.rang && Math.abs(a.col - b.col) === 1)
                || (a.col === b.col && b.rang === a.rang + 1);
            assert.ok(voisin, `${n} étapes : de l'étape ${k} à ${k + 1}, le sentier saute`);
            // LE VIRAGE est exactement le passage d'une rangée à l'autre.
            assert.equal(b.virage, b.rang !== a.rang, `${n} étapes, étape ${k + 1} : virage mal posé`);
        }
        assert.equal(places[0].virage, false);
    }
});

test('LE PRÉNOM DU REGISTRE : « NOM Prénom », comme l\'appel', () => {
    // MESURÉ : le premier mot faisait dire « Bonjour Bernard ! » à Tom.
    assert.equal(prenomDuRegistre('Bernard Tom'), 'Tom');
    assert.equal(prenomDuRegistre('DUPONT Emma'), 'Emma');
    assert.equal(prenomDuRegistre('DE LA FONTAINE Jean'), 'Jean');
    assert.equal(prenomDuRegistre('DUPONT Marie Claire'), 'Marie Claire',
        'le dernier mot n\'en garderait que la moitié');
    assert.equal(prenomDuRegistre('Emma'), 'Emma');
    assert.equal(prenomDuRegistre(''), '');
    assert.equal(prenomDuRegistre('Élève'), '', '« Bonjour Élève ! » serait pire que « Bonjour ! »');
});

test('LE PRÉNOM DU PROFIL : le registre d\'abord, jamais « Mon profil »', () => {
    assert.equal(prenomDeLEleve({ name: 'Bernard Tom', remote: { firstName: 'Bernard Tom' } }), 'Tom');
    // Sur l'ordinateur de la salle, le profil garde son nom de départ.
    assert.equal(prenomDeLEleve({ name: 'Mon profil' }), '');
    assert.equal(prenomDeLEleve({ name: 'Léa' }), 'Léa', 'un profil de la maison porte le nom qu\'on lui a donné');
    assert.equal(prenomDeLEleve(null), '');
});

test('LA PASTILLE DU HAUT ET LE BONJOUR DISENT LE MÊME PRÉNOM', () => {
    // Deux règles pour un prénom, c'est deux occasions de dire deux noms
    // différents au même élève — c'est ce qui était arrivé.
    const app = sansCommentaires(lire('js/app.js'));
    const i = app.indexOf('const nomDeLEleve');
    assert.ok(i > 0, 'nomDeLEleve introuvable dans app.js');
    const corps = app.slice(i, app.indexOf('};', i));
    assert.match(corps, /prenomDuRegistre\(/);
    assert.doesNotMatch(corps, /\.pop\(\)/, 'une seconde règle, à côté de celle du bonjour');
    const vue = sansCommentaires(lire('js/ui/pathView.js'));
    const j = vue.indexOf('function bandeauBonjour');
    assert.match(vue.slice(j, vue.indexOf('\n}', j)), /prenomDeLEleve\(getActiveProfile\(\)\)/);
});

test('LA PHRASE : une par jour, la même toute la journée, « Bonsoir » le soir', () => {
    const matin = salutation({ prenom: 'Tom', quand: new Date(2026, 11, 8, 8, 5) });
    const fin = salutation({ prenom: 'Tom', quand: new Date(2026, 11, 8, 17, 59) });
    const soir = salutation({ prenom: 'Tom', quand: new Date(2026, 11, 8, 18, 0) });
    assert.equal(matin.salut, 'Bonjour Tom !');
    assert.equal(soir.salut, 'Bonsoir Tom !');
    assert.equal(matin.phrase, fin.phrase, 'la phrase a changé dans la journée');
    assert.equal(salutation({ prenom: '', quand: new Date(2026, 11, 8, 9) }).salut, 'Bonjour !');
    // ELLE CHANGE D'UN JOUR À L'AUTRE.
    const mois = new Set();
    for (let j = 1; j <= 30; j++) mois.add(salutation({ prenom: 'Tom', quand: new Date(2026, 10, j, 9) }).phrase);
    assert.ok(mois.size >= 20, `seulement ${mois.size} phrases en un mois`);
});

test('L\'ÉLÈVE EST TUTOYÉ, LE PROFESSEUR VOUVOYÉ', () => {
    assert.ok(PHRASES_ELEVE.length >= 20 && PHRASES_PROF.length >= 8);
    // `motFrancais` et non `\b`, qui ignore les accents : « prêtes » y contient « tes ».
    for (const p of PHRASES_ELEVE) assert.doesNotMatch(p, motFrancais('vous|votre|vos'), p);
    for (const p of PHRASES_PROF) assert.doesNotMatch(p, motFrancais('tu|ton|ta|tes|toi|t’|t\''), p);
    const prof = salutation({ nom: 'Rémy Martin', pour: 'prof', quand: new Date(2026, 11, 8, 9) });
    assert.equal(prof.salut, 'Bonjour Rémy !');
    assert.ok(PHRASES_PROF.includes(prof.phrase));
});

test('LES CROCHETS : la grille ne vaut qu\'à l\'élève, sur un écran couché', () => {
    const css = sansCommentairesCss(lire('css/modules.css'));
    const i = css.indexOf('@media (min-width: 900px) and (min-aspect-ratio: 5/4)');
    assert.ok(i > 0, 'la requête de l\'écran couché a disparu');
    const bloc = css.slice(i, css.indexOf('.bonjour-eleve', i));
    assert.match(bloc, /#view-path \.duo-path, \.run-carte \.duo-path \{[^}]*display: grid/);
    assert.match(bloc, /grid-template-columns: repeat\(var\(--lacets-colonnes\)/);
    assert.match(bloc, /grid-row: var\(--lacets-rang\); grid-column: var\(--lacets-col\)/);
    // LA FORMULE DES MAQUETTES, avec ce qui précède la carte propre à chaque écran.
    assert.match(bloc, /#view-path \.duo-path \{ --lacets-dessus: 350px; \}/);
    assert.match(bloc, /\.run-carte \.duo-path \{ --lacets-dessus: 300px; \}/);
    assert.match(bloc, /clamp\(56px, calc\(\(100vh - var\(--lacets-dessus\)\) \/ var\(--lacets-rangees\) - 96px\), 128px\)/);
    assert.match(bloc, /\.run-carte-scene:has\(\.duo-path\) \{ max-width: min\(1400px, 100%\); \}/,
        'la carte du meneur restait dans ses 900 px');
    // Ailleurs (aperçus du professeur, téléphone), la grille ne s'applique pas.
    const hors = css.slice(0, i) + css.slice(i + bloc.length);
    assert.doesNotMatch(hors, /--lacets-colonnes\)/);
});

test('LES CROCHETS : la vue pose les variables, le bonjour ouvre les deux accueils', () => {
    const vue = sansCommentaires(lire('js/ui/pathView.js'));
    assert.match(vue, /setProperty\('--lacets-colonnes'/);
    assert.match(vue, /setProperty\('--lacets-rang'/);
    assert.match(vue, /setProperty\('--lacets-col'/);
    // LE VIRAGE DU SENTIER, seulement quand la grille est vraiment posée :
    // debout, le serpentin vertical garde ses propres virages.
    assert.match(vue, /enLacets && noeuds\[i\]\.dataset\.virageLacets/);
    assert.match(vue, /container\.appendChild\(bandeauBonjour\(\)\)/);
    const classes = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.ok(classes.includes("enTeteHtml('Mes classes', esc(sous)) + bonjourDuProfHtml()"),
        'le bonjour du professeur n\'ouvre plus « Mes classes »');
    const ui = sansCommentairesCss(lire('css/ui.css'));
    assert.match(ui, /\.bonjour-prof \{[^}]*margin: 18px 26px 0/, 'le bonjour colle aux bords de la fenêtre');
});
