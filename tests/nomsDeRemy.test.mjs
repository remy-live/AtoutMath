// LES TROIS NOMS DE RÉMY, ET PLUS AUCUN DES ANCIENS À L'ÉCRAN (remarque 136).
//
// « Pour Tetris : La chute des nombres, Pour Boulder Dash : Boulder Math,
// Et Bumpy : Mathy ». La v1340 a changé les titres, et laissé « BUMPY » en
// gros sur le panneau du jeu — vu le lendemain, en le redessinant. Cette
// épreuve lit les fichiers où un élève peut lire ces noms et refuse tout
// TEXTE qui les porte ; les noms de classes et de fichiers (`class Bumpy`,
// `engineTetris`), que personne ne lit, restent permis.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const FICHIERS = ['js/games/tetris.js', 'js/games/bumpy.js', 'js/games/boulderDash.js',
    'js/data/calcul.js', 'js/core/activities/index.js'];
// Un ancien nom en tête d'une chaîne, d'un texte de gabarit, ou après
// « de » dans une phrase : c'est là qu'il se lit.
const ANCIEN = /(['"`>]\s*|\bde\s+)(Math Tetris|MATH TETRIS|Tetris\b|TETRIS\b|Bumpy\b|BUMPY\b|Boulder Dash|BOULDER DASH)/;

test('AUCUN ANCIEN NOM NE SE LIT À L\'ÉCRAN', () => {
    const vus = [];
    for (const f of FICHIERS) {
        lire(f).split('\n').forEach((ligne, i) => {
            const m = ANCIEN.exec(ligne);
            if (m) vus.push(`${f}:${i + 1} « ${m[2]} » — ${ligne.trim().slice(0, 90)}`);
        });
    }
    assert.deepEqual(vus, [], `un ancien nom reste à l'écran :\n${vus.join('\n')}`);
});

test('LES TROIS NOMS DE RÉMY SONT LÀ', () => {
    const cat = lire('js/data/calcul.js');
    assert.match(cat, /title: 'La Chute des Nombres'/);
    assert.match(cat, /title: 'Boulder Math'/);
    assert.match(cat, /title: 'Mathy'/);
    assert.match(lire('js/games/bumpy.js'), /<b>MATHY<\/b>/);
    assert.match(lire('js/games/tetris.js'), />LA CHUTE DES NOMBRES</);
});
