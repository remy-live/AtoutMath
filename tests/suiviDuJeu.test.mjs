// REMARQUE 231 — « dans les jeux de classe, j'aimerais bien voir les équipes
// […] et on voit leur score », « quand on choisit les jeux de classe, on n'est
// plus obligé de voir le tableau du direct », « jeu de classe quand ça s'ouvre
// ça n'occupe pas tout l'écran comme on avait dit ? ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import { suiviEnEquipes, direQuiMene, direLeResultat, DECROCHE_S } from '../js/core/suiviDuJeu.js';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const JEU = {
    type: 'plateau', scores: [86, 65],
    liste: [
        { id: 'a', prenom: 'Tom', equipe: 0, points: 18, age: 1 },
        { id: 'b', prenom: 'Lucas', equipe: 0, points: 3, age: DECROCHE_S + 35 },
        { id: 'c', prenom: 'Inès', equipe: 1, points: 16, age: 2 },
        { id: 'd', prenom: 'Emma', equipe: 0, points: 14, age: 0 }
    ]
};

test('LES DEUX ÉQUIPES, LEURS SCORES, LES MEILLEURS EN HAUT', () => {
    const s = suiviEnEquipes(JEU);
    assert.deepEqual(s.equipes.map(e => e.score), [86, 65]);
    assert.deepEqual(s.equipes[0].joueurs.map(j => j.prenom), ['Tom', 'Emma', 'Lucas']);
    assert.equal(s.equipes[0].joueurs[0].part, 1, 'le premier remplit sa barre');
    assert.equal(direQuiMene(s), 'Bleus devant de 21');
});

test('UN ÉLÈVE QUI NE BAT PLUS A DÉCROCHÉ, et lui seul', () => {
    const s = suiviEnEquipes(JEU);
    assert.deepEqual(s.decroches.map(j => j.prenom), ['Lucas']);
});

test('LE RÉSULTAT : le vainqueur, l\'écart, les trois meilleurs ; l\'égalité se dit', () => {
    const r = direLeResultat(suiviEnEquipes(JEU));
    assert.equal(r.titre, 'Les Bleus gagnent, 86 à 65');
    assert.equal(r.meilleurs, 'Meilleurs : Tom (18), Inès (16), Emma (14)');
    assert.equal(direLeResultat(suiviEnEquipes({ ...JEU, scores: [5, 5] })).titre, 'Égalité, 5 partout');
});

test('PAS DE SUIVI EN ÉQUIPES pour un jeu qui n\'en a pas', () => {
    assert.equal(suiviEnEquipes({ ...JEU, type: 'kart' }), null);
    assert.equal(suiviEnEquipes(null), null);
});

test('LE SERVEUR DONNE AU PROFESSEUR CHAQUE JOUEUR (équipe, points, âge du battement)', () => {
    const php = lire('api/lib/jeu.php');
    assert.match(php, /'liste' => \$liste,/);
    assert.match(php, /'age' => max\(0, \$maintenant - \(int\) \$l\['maj'\]\)/);
});

test('LE DIRECT BASCULE : interrupteur aiguillé, scène « jeu », jeux sur toute la largeur', () => {
    const ec = lire('js/ui/espaceClasses.js');
    assert.match(ec, /closest\([^)]*\[data-scene\]/, 'le crochet doit être aiguillé');
    // TOUTE SCÈNE AUTRE QUE LA LISTE prend la grande place : jeu, fin, jeux
    // ouverts, puis le chrono et le tableau (remarque 233).
    assert.match(ec, /if \(scene !== 'eleves'\) \{\s*return `<div class="ec-direct dir dir--scene-jeu">/);
    assert.match(ec, /`scene:\$\{sceneDuDirect\(\)\}:\$\{decrochesDuJeu\(\)\}`/, 'la scène entre dans la signature du bandeau');
    const css = readFileSync(new URL('../css/ui.css', import.meta.url), 'utf8');
    assert.match(css, /\.ec-direct\.dir\.dir--scene-jeu > \.ec-pilote \{ display: contents; \}/);
});

test('LA GALERIE : la même place pour chaque jeu, et la Ligue dedans', () => {
    const css = readFileSync(new URL('../css/ui.css', import.meta.url), 'utf8');
    assert.ok(!/\.gjc-carte:first-child \{ grid-column: 1 \/ -1; \}/.test(css), 'le défi ne prend plus toute la largeur');
    const ec = lire('js/ui/espaceClasses.js');
    assert.match(ec, /\{ outil: 'ligue', nom: 'La Ligue',/);
    assert.match(ec, /vifs: outilJeuxVifs, ligue: outilLigue \}\[outil\]/, 'la carte ouvre le panneau de la Ligue');
});
