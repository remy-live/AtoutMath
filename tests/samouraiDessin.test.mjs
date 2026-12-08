// LE SAMOURAÏ DES FRACTIONS DESSINÉ (remarque 135, jeu 4/30).
//
// Le dessin change, les règles non. Ces épreuves gardent ce que le dessin a
// gagné : un décor (le soir sur les montagnes) au lieu d'un fond uni, la
// fraction à l'ENCRE sur un rouleau de papier — donc plus aucun texte blanc
// sur la carte —, et un coup de sabre animé qu'on peut couper. La mesure au
// navigateur : `tools/sondeSamourai.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/fractions_samurai.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('UN DÉCOR : LES MONTAGNES ET LA LUNE, PAS UN FOND UNI', () => {
    const fond = JEU.slice(JEU.indexOf('.sam-wrap {'), JEU.indexOf('.sam-top {'));
    assert.match(fond, /url\("\$\{MONTAGNES\}"\)/, 'les montagnes ont quitté le décor');
    assert.match(fond, /radial-gradient\(circle at 82% 17%/, 'la lune a quitté le décor');
    assert.match(JEU, /const MONTAGNES = 'data:image\/svg\+xml,' \+ encodeURIComponent\(/);
});

test('LA FRACTION EST À L\'ENCRE SUR LE PAPIER : PLUS DE BLANC SUR LA CARTE', () => {
    assert.match(regle('.sam-card'), /background: linear-gradient\(180deg, #f8f0dd, #eee0c0\)/);
    assert.match(regle('.sam-num, .sam-den'), /color: #1f1a17/, 'la fraction n\'est plus à l\'encre');
    assert.match(regle('.sam-bar'), /background: #1f1a17/, 'le trait de fraction n\'est plus à l\'encre');
    for (const sel of ['.sam-mini', '.sam-input1']) {
        assert.doesNotMatch(regle(sel), /color: #fff\b/, `${sel} écrit en blanc sur le papier`);
    }
});

test('LE COUP DE SABRE EST ANIMÉ, ET SE COUPE POUR QUI L\'A DEMANDÉ', () => {
    assert.match(regle('.sam-barre::after'), /animation: sam-coup/);
    assert.match(JEU, /@media \(prefers-reduced-motion: reduce\) \{ \.sam-barre::after \{ animation: none; \} \}/);
});
