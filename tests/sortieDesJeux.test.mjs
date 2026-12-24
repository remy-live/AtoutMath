// REMARQUE 229 — « on ne peut pas quitter la course », « je n'ai pas vu le
// bouton quitter la course, peut-être trop discret », « revérifie pour les
// jeux ». Chaque jeu de classe pose la même sortie, visible, qui demande avant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('LA SORTIE DEMANDE AVANT DE QUITTER, puisqu\'on ne revient pas dans la partie', () => {
    const s = lire('js/ui/sortieDuJeu.js');
    assert.match(s, /Tu ne pourras pas revenir/);
    assert.match(s, /data-jdc-oui/);
    assert.doesNotMatch(s, /showConfirm\(/, 'la fenêtre du site s\'ouvrirait DERRIÈRE le voile du jeu');
});

test('CHAQUE JEU DE CLASSE POSE LA SORTIE : Plateau, tutoriel, MultiKart, Star, Sprint', () => {
    for (const [f, combien] of [['js/ui/jeuDeClasseUI.js', 2], ['js/ui/kartDeClasseUI.js', 1],
        ['js/ui/escadronDeClasseUI.js', 1], ['js/ui/sprintDeClasseUI.js', 1]]) {
        const n = (lire(f).match(/poserLaSortie\(/g) || []).length;
        assert.ok(n >= combien, `${f} : ${n} sortie(s), ${combien} attendue(s)`);
    }
    assert.doesNotMatch(lire('js/ui/sprintDeClasseUI.js'), /sdc-quitter/, 'l\'ancien bouton gris ne revient pas');
});

test('LA PASTILLE SE VOIT : blanche à bord rouge, 44 px au doigt', () => {
    const css = readFileSync(new URL('../css/modules.css', import.meta.url), 'utf8');
    const i = css.indexOf('\n.jdc-sortie-btn {');
    assert.ok(i > 0);
    const regle = css.slice(i, css.indexOf('}', i));
    assert.match(regle, /min-height: 44px/);
    assert.match(regle, /background: #ffffff/);
});
