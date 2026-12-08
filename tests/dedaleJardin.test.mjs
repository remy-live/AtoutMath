// LES DÉDALES EN LABYRINTHE DE JARDIN (remarque 135, jeu 30/30).
//
// Remarque 135 : le dessin seul, les règles intactes. Ces épreuves gardent ce
// que le dessin a gagné ; la mesure au navigateur est tools/sondeDessinJeu.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, regleCss } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/dedale.js', import.meta.url), 'utf8'));
const regle = (sel) => { const r = regleCss(JEU, sel); assert.ok(r, `la règle « ${sel} » a disparu`); return r; };

test('DES ALLÉES DE GRAVIER ENTRE DES HAIES', () => {
    const c = regle('.dd-case');
    assert.match(c, /background: #f1e7c8;/, 'le gravier a disparu');
    assert.match(c, /border: 0 solid #166534;/, 'les murs ne sont plus des haies');
});

// Le gravier est FIXE : les impasses explorées, posées dessus, le sont aussi.
// En couleur de thème, elles devenaient claires sur clair en thème sombre.
test('LES IMPASSES SE VOIENT SUR LE GRAVIER DANS LES DEUX THÈMES', () => {
    assert.doesNotMatch(regle('.dd-vieux'), /var\(--text-main\)/, 'les impasses suivent le thème : invisibles sur le gravier en thème sombre');
});

// L'arrivée, sur le gravier crème, se cherchait : un fond franc et un liseré.
test('L\'ARRIVÉE SE VOIT SUR LE GRAVIER', () => {
    // Pas regle('.dd-arrivee') : le sélecteur groupé ".dd-depart, .dd-arrivee {"
    // vient AVANT, et l'on lirait la mauvaise règle.
    assert.match(JEU, /\.dd-arrivee \{ background: rgba\(245,158,11,\.55\); box-shadow: inset 0 0 0 2px #b45309;/, 'l\'arrivée a perdu son liseré : elle se perd sur le gravier');
});
