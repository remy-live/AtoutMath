// BOULDER MATH A SON PROPRE DESSIN (remarques 135-136, jeu 8/30).
//
// Le jeu reprend le principe d'un jeu de 1984 ; son dessin ne reprend plus
// ses couleurs — les murs d'acier bleu, la terre orange, le fond bleu nuit.
// Et ce que nomme la consigne reste vrai : rochers GRIS, diamants BLEUS,
// porte qui devient VERTE. La mesure au navigateur : `tools/sondeMine.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/boulderDash.js', import.meta.url), 'utf8'));
const ENCRE = JEU.slice(JEU.indexOf('const ENCRE = {'), JEU.indexOf('};', JEU.indexOf('const ENCRE = {')));
const teinte = (nom) => {
    const m = new RegExp(`\\b${nom}: '(#[0-9a-f]{6})'`).exec(ENCRE);
    assert.ok(m, `la couleur « ${nom} » a disparu`);
    const n = parseInt(m[1].slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
};

test('PLUS D\'ACIER BLEU NI DE NUIT BLEUE : LE BLEU NE DOMINE NI LES MURS NI LE FOND', () => {
    for (const nom of ['moellon', 'joint', 'fond']) {
        const [r, , b] = teinte(nom);
        assert.ok(b <= r + 10, `« ${nom} » est bleu (${teinte(nom)}) : c'est la couleur du jeu d'origine`);
    }
    assert.doesNotMatch(ENCRE, /#3f4e86|#6b7cc4|#0b1226/, 'une couleur du dessin d\'avant est revenue');
});

test('LA CONSIGNE RESTE VRAIE : ROCHERS GRIS, DIAMANTS BLEUS, PORTE VERTE', () => {
    const [r, g, b] = teinte('rocher');
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) < 30, `le rocher n'est plus gris (${[r, g, b]})`);
    const [dr, , db] = teinte('diamant');
    assert.ok(db > dr + 100, 'le diamant n\'est plus bleu');
    const [sr, sg] = teinte('sortie');
    assert.ok(sg > sr + 100, 'la porte ouverte n\'est plus verte');
});

test('LE MUR EST MAÇONNÉ, LE DIAMANT TAILLÉ', () => {
    const t = JEU.slice(JEU.indexOf('    dessinerTuile(g, t, x, y) {'), JEU.indexOf('    dessinerMineur(g, f) {'));
    assert.match(t, /const moellon = \(x0, y0, w\) =>/, 'les moellons ont disparu');
    assert.match(t, /ENCRE\.diamantSombre/, 'le diamant a perdu sa facette sombre');
});

test('AU TÉLÉPHONE, « 0 / 5 » RESTE D\'UN BLOC', () => {
    const i = JEU.indexOf('.bd-hud > div {');
    assert.ok(i >= 0 && /white-space: nowrap/.test(JEU.slice(i, JEU.indexOf('}', i))), 'un compteur du bandeau peut de nouveau se couper');
});
