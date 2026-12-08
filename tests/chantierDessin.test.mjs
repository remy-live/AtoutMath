// LE CHANTIER DES BLOCS EST UN CHANTIER (remarque 135, jeu 11/30).
//
// AVANT : un plateau gris uni — on ne savait pas où l'on était. APRÈS : du
// gravier, une bande jaune et noire, des parpaings, une dalle à couler. Les
// couleurs sont FIXES — le chantier ne suit pas le thème —, donc ses textes
// aussi : un texte de thème (var(--text-muted)) deviendrait clair sur du
// clair en thème sombre. La mesure au navigateur : `tools/sondeChantier.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/chantier.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('LE SOL, LA BANDE, LES PARPAINGS', () => {
    const p = regle('.ch-plateau');
    assert.match(p, /#b99257;/, 'le gravier a quitté le plateau');
    assert.match(p, /border-image: repeating-linear-gradient\(45deg, #facc15/, 'la bande jaune et noire a disparu');
    assert.doesNotMatch(p, /background: var\(--bg-plateau\)/);
    assert.match(regle('.ch-sol'), /background: #e9dfc9;/, 'les allées ne sont plus de béton clair');
    assert.match(regle('.ch-mur'), /linear-gradient\(170deg, #8b939e, #646c78\)/, 'les parpaings ont disparu');
});

test('SUR UN FOND FIXE, DES TEXTES FIXES : LA DALLE N\'EMPRUNTE PLUS LE THÈME', () => {
    const d = regle('.ch-dalle');
    assert.doesNotMatch(d, /var\(--text-muted\)/, 'la dalle prend la couleur du thème : clair sur clair en thème sombre');
    assert.match(d, /color: #44403c;/);
});

test('LA BANDE EST COMPTÉE DANS LA TAILLE DES CASES', () => {
    assert.match(JEU, /\(100cqw - 32px\) \/ var\(--cols\)/, 'les 14 px de la bande ne sont plus retranchés : le plateau déborde');
});
