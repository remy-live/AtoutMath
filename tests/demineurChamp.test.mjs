// LE DÉMINEUR EST UN CHAMP (remarque 135, jeu 6/30).
//
// La décision d'avant tient : le connu et l'inconnu se distinguent par leur
// COULEUR, à plat — le relief imitait le bouton de 1990 et brouillait le
// chiffre. Ce qui change, ce sont les couleurs : l'herbe sur le fermé, le
// sable sur l'ouvert, la terre entre les cases. La mesure au navigateur :
// `tools/sondeDemineur.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/demineur.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    return JEU.slice(i, JEU.indexOf('}', i) + 1);
};

test('L\'HERBE SUR LE FERMÉ, LE SABLE SUR L\'OUVERT, LA TERRE ENTRE LES DEUX', () => {
    assert.match(regle('.dm-case'), /#6aaa50;/, 'la case fermée n\'est plus de l\'herbe');
    assert.match(regle('.dm-case--ouverte'), /background: #f4ecd8;/, 'la case ouverte n\'est plus du sable');
    assert.match(regle('.dm-plateau'), /background: #5b4325;/, 'la terre a quitté le plateau');
});

test('À PLAT : AUCUN RELIEF SUR LA CASE, LE CHIFFRE SE LIT SUR UN APLAT', () => {
    assert.doesNotMatch(regle('.dm-case'), /box-shadow|inset/, 'le relief du bouton de 1990 est revenu');
    assert.match(regle('.dm-case--ouverte'), /box-shadow: none/);
});
