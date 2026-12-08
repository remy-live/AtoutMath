// LES SIX DÉCORS DU LABYRINTHE SE VOIENT (remarque 135, jeu 7/30).
//
// AVANT : des murs d'un vert d'eau qui se confondaient avec les cases, et la
// pastille du calcul — blanc sur l'accent — sous 4,5 de contraste dans
// quatre décors sur six. Ces épreuves CALCULENT, décor par décor, ce que
// l'œil voit : le blanc sur l'accent, et l'écart entre le mur et l'allée.
// La mesure au navigateur : `tools/sondeLabyrinthe.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/labyrinthe.js', import.meta.url), 'utf8'));
const bloc = JEU.slice(JEU.indexOf('const DECORS = ['), JEU.indexOf('];', JEU.indexOf('const DECORS = [')));
const DECORS = [...bloc.matchAll(/nom: '([^']+)'.*?casebg: '(#[0-9a-f]{6})', accent: '(#[0-9a-f]{6})', mur: '(#[0-9a-f]{6})'/g)]
    .map(([, nom, casebg, accent, mur]) => ({ nom, casebg, accent, mur }));

const lum = (hex) => {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('SIX DÉCORS LUS DANS LA SOURCE', () => {
    assert.equal(DECORS.length, 6, `on n'a lu que ${DECORS.length} décor(s) : la forme des décors a changé`);
});

test('LE CALCUL, BLANC SUR L\'ACCENT, SE LIT DANS LES SIX DÉCORS (4,5 AU MOINS)', () => {
    const faibles = DECORS.filter((d) => contraste('#ffffff', d.accent) < 4.5)
        .map((d) => `${d.nom} ${d.accent} : ${contraste('#ffffff', d.accent).toFixed(2)}`);
    assert.deepEqual(faibles, []);
});

test('LE MUR TRANCHE SUR L\'ALLÉE DANS LES SIX DÉCORS (3 AU MOINS)', () => {
    const faibles = DECORS.filter((d) => contraste(d.mur, d.casebg) < 3)
        .map((d) => `${d.nom} mur ${d.mur} / allée ${d.casebg} : ${contraste(d.mur, d.casebg).toFixed(2)}`);
    assert.deepEqual(faibles, []);
});

// Avec des murs FONCÉS, une case presque transparente laisse voir le mur :
// la sortie se lisait comme un trou (photo du 8 décembre). Et dans l'Espace,
// une case éclairée indigo se confondait avec l'allée indigo.
test('LE DÉPART, LA SORTIE ET LA CASE ÉCLAIRÉE SE DÉTACHENT DES MURS FONCÉS', () => {
    const regle = (sel) => { const i = JEU.indexOf(`${sel} {`); assert.ok(i >= 0, `« ${sel} » a disparu`); return JEU.slice(i, JEU.indexOf('}', i) + 1); };
    assert.match(regle('.laby-start'), /var\(--laby-case/, 'le départ n\'a plus le sol de l\'allée');
    assert.match(regle('.laby-end'), /var\(--laby-case/, 'la sortie n\'a plus le sol de l\'allée');
    assert.match(regle('.laby-arena.laby-sombre .laby-cell.lit'), /background: #e0e7ff/, 'dans l\'Espace, la case éclairée n\'est plus la plus claire');
    assert.match(regle('.laby-arena.laby-sombre .laby-cell.lit .laby-door'), /color: #1e1b4b/, 'son chiffre n\'est plus foncé');
});
