// LA CHUTE DES NOMBRES DESSINÉE (remarques 135-136, jeu 2/30).
//
// Le dessin change, les règles non. Ces épreuves gardent ce que le dessin a
// gagné : un puits sombre au lieu d'une grille au trait, des tuiles en
// relief au chiffre blanc cerné (le noir sur le violet du 8 ne se lisait
// pas), un fantôme en pointillés. La mesure au navigateur :
// `tools/sondeChuteDesNombres.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/tetris.js', import.meta.url), 'utf8'));

/** Le corps d'une fonction, lu jusqu'à la première accolade seule en colonne 0 ou 4. */
function corps(entete) {
    const i = JEU.indexOf(entete);
    assert.ok(i >= 0, `« ${entete} » a disparu`);
    const fin = JEU.slice(i).search(/\n(\}|    \})\n/);
    return JEU.slice(i, i + fin + 3);
}

test('LE CHIFFRE D\'UNE TUILE EST BLANC, ET CERNÉ AVANT D\'ÊTRE PEINT', () => {
    const t = corps('function dessinerTuile(');
    const cerne = t.indexOf('ctx.strokeText(valeur');
    const peint = t.indexOf('ctx.fillText(valeur');
    assert.ok(cerne > 0 && peint > cerne, 'le chiffre n\'est plus cerné avant d\'être peint');
    assert.match(t.slice(cerne, peint), /ctx\.fillStyle = '#ffffff'/, 'le chiffre n\'est plus blanc');
    assert.doesNotMatch(t, /#1c2833/, 'le chiffre noir revient : illisible sur le violet du 8');
});

test('TOUTES LES TUILES PASSENT PAR LA MÊME MAIN : LE PLATEAU, LA PIÈCE, L\'APERÇU', () => {
    const d = corps('    drawMatrix(matrix, offset, context');
    assert.match(d, /dessinerTuile\(context,/);
    assert.doesNotMatch(d, /fillText|drawRoundRect/, 'drawMatrix redessine une tuile à sa façon');
});

test('LE PUITS EST PEINT, PAS QUADRILLÉ AU TRAIT GRIS', () => {
    const d = corps('    draw() {');
    assert.match(d, /createLinearGradient\(0, 0, 0, H\)/, 'le fond du puits n\'est plus peint');
    assert.doesNotMatch(d, /rgba\(100, 116, 139, 0\.14\)/, 'la grille grise au trait est revenue');
    assert.match(d, /setLineDash\(/, 'le fantôme n\'est plus en pointillés');
});

test('LE NOM EST CELUI DE RÉMY, ET LA CIBLE A SA PLAQUE', () => {
    assert.match(JEU, />LA CHUTE DES NOMBRES</);
    assert.doesNotMatch(JEU, />MATH TETRIS</);
    assert.match(JEU, /class="tetris-panel tetris-panel--cible"/);
});
