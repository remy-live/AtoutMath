// LE POUSSEUR — son dessin (remarque 131 : « améliorer le graphisme de sokoban »).
//
// Le dessin n'est pas le jeu ; mais trois choses y sont des RÈGLES, payées
// chacune une fois, et c'est elles qu'on garde :
//   · un but se voit au téléphone : une FORME pleine, jamais un pointillé
//     (Rémy : « les cercles pointillés ne se voient pas sur portable ») ;
//   · une caisse et le pousseur se dimensionnent sur la CASE : une marge en
//     pourcentage se lit sur la largeur du plateau, et la caisse rapetissait
//     avec le nombre de colonnes (mesuré : 11 px de marge dans une case de 61) ;
//   · une caisse rangée se reconnaît sans distinguer le vert : elle porte une
//     coche.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, sansCommentairesCss } from './helpers.mjs';

const SRC = sansCommentaires(readFileSync(new URL('../js/games/pousseur.js', import.meta.url), 'utf8'));
const CSS = sansCommentairesCss(SRC);
const regle = (sel) => {
    const i = CSS.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle ${sel} existe`);
    return CSS.slice(i, CSS.indexOf('}', i));
};

test('un but est une forme pleine, pas un pointillé', () => {
    const but = regle('.sk-but::after');
    assert.match(but, /border: 3px solid/);
    assert.doesNotMatch(but, /dashed|dotted/);
    assert.match(but, /radial-gradient/, 'le point au centre de la cible');
});

test('la caisse et le pousseur se dimensionnent sur la case, pas sur le plateau', () => {
    assert.match(regle('.sk-caisse'), /padding: calc\(6% \/ var\(--sk-l, 7\)\);/);
    assert.match(regle('.sk-pousseur'), /padding: calc\(2% \/ var\(--sk-l, 7\)\);/);
});

test('une caisse rangée porte une coche, pas seulement une couleur', () => {
    const i = SRC.indexOf('const CAISSE_POSEE = caisseSvg(');
    assert.ok(i >= 0);
    assert.match(SRC.slice(i, SRC.indexOf(');', i)), /coche: true/);
    assert.match(regle('.sk-caisse--posee .sk-boite'), /CAISSE_POSEE/);
});

test('le pousseur regarde où il va : quatre vues, pas un rond tourné', () => {
    const i = SRC.indexOf('pousseurSvg(dir = 2) {');
    const corps = SRC.slice(i, SRC.indexOf('dessiner() {', i));
    assert.match(corps, /dir === 0 \? dos/);
    assert.match(corps, /dir === 1 \? profil/);
    assert.match(corps, /scale\(-1 1\)/, 'la gauche est le profil retourné');
    assert.doesNotMatch(corps, /rotate\(/, 'plus de personnage vu de dessus qu\'on fait tourner');
});

test('un mur qui ne touche aucun sol est dehors, et un mur au-dessus du sol montre sa face', () => {
    assert.match(SRC, /if \(!toucheLeSol\) cls\.push\('sk-dehors'\);/);
    assert.match(SRC, /estMur\(x, y \+ 1\) \? \[\] : \['sk-mur--face'\]/);
    assert.match(SRC, /if \(estMur\(x, y - 1\)\) cls\.push\('sk-sol--ombre'\);/);
});
