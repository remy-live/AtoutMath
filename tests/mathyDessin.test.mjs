// MATHY A SON PROPRE DESSIN (remarques 135-136, jeu 9/30).
//
// Le jeu reprend le principe d'un jeu de 1989 ; son dessin ne reprend plus
// ses couleurs — le cadre d'acier bleu, le damier bleu nuit, les plates-formes
// de métal. Un jardin du soir : ciel étoilé, cadre de bois, coussins de
// rebond. La mesure au navigateur : `tools/sondeMine.mjs mathy`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/bumpy.js', import.meta.url), 'utf8'));
const ENCRE = JEU.slice(JEU.indexOf('const ENCRE = {'), JEU.indexOf('};', JEU.indexOf('const ENCRE = {')));

test('LE CADRE EST DE BOIS, LES PLATES-FORMES SONT DES COUSSINS', () => {
    assert.match(ENCRE, /cadre: '#7c4a1e'/, 'le cadre n\'est plus de bois');
    assert.doesNotMatch(ENCRE, /#3f4e86|#6b7cc4|#0b1226|#101a36/, 'une couleur du dessin d\'avant est revenue');
    assert.match(ENCRE, /plate: '#0f766e'/, 'les coussins de rebond ont disparu');
});

test('LE CIEL EST ÉTOILÉ, PLUS UN DAMIER', () => {
    const d = JEU.slice(JEU.indexOf('    dessiner() {'), JEU.indexOf('    dessinerTuile('));
    assert.match(d, /createLinearGradient\(0, 0, 0, this\.toile\.height\)/);
    assert.match(d, /g\.arc\(x, y, r, 0, Math\.PI \* 2\)/, 'les étoiles ont disparu');
    assert.doesNotMatch(d, /g\.fillRect\(x, y, 9, 9\)/, 'le damier est revenu');
});
