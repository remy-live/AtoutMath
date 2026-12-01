// DANS L'ÉPREUVE D'AUTOMATISMES, « π » ET « − » SONT À CÔTÉ DE LA RÉPONSE.
//
// RÉMY, 1er décembre, devant « Calcule le volume de ce cône. Donne la valeur
// EXACTE, avec π. » : « Comment fait on pour faire Pi ? Je vois qu'il est tout
// en bas mais c'est pas pratique, il ne faudrait pas le mettre à côté ? »
//
// MESURÉ AVANT (tools/sondePiDesAutomatismes.mjs, téléphone de 390 px, six
// questions de volumes) : la seule touche π de la copie était au pied, à côté
// de « Je rends ma copie » — jusqu'à 1 272 px du champ où l'on en avait
// besoin. APRÈS : 0 px, sur la ligne du champ.
//
// La sonde garde l'écran ; ces épreuves gardent, à chaque commit, les trois
// choix qui ne se voient pas : π seulement où la réponse en a, « − » partout
// (sinon il dirait le signe), et chaque touche écrit dans SA question.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const SRC = sansCommentaires(readFileSync(new URL('../js/core/activities/epreuveAutomatismes.js', import.meta.url), 'utf8'));

test('CHAQUE QUESTION PORTE SES TOUCHES, SUR LA LIGNE DE SON CHAMP', () => {
    assert.match(SRC, /<div class="au-saisie\$\{casesDe\(q\) > 1 \? ' au-saisie--seule' : ''\}">/);
    assert.match(SRC, /\$\{touches\(q, i\)\}/);
    assert.match(SRC, /\.au-saisie \{ display: flex; gap: 6px; align-items: stretch; \}/);
    assert.match(SRC, /\.au-saisie \.au-champ \{ flex: 1 1 0; width: auto; min-width: 0; \}/);
});

test('LE PIED DE LA COPIE NE PORTE PLUS QUE « Je rends ma copie »', () => {
    const pied = SRC.slice(SRC.indexOf('<div class="au-pied">'));
    const bloc = pied.slice(0, pied.indexOf('</div>'));
    assert.ok(!/data-symbole/.test(bloc), 'une touche de symbole est revenue au pied de la copie');
    assert.match(bloc, /data-rendre/);
});

test('« π » SEULEMENT OÙ LA RÉPONSE EN A, « − » À CÔTÉ DE CHAQUE CHAMP', () => {
    assert.match(SRC, /const veutPi = \(q\) => \/π\/\.test\(String\(q\.answer \?\? ''\)\) \|\| !!\(q\.meta && q\.meta\.pi\);/);
    const touches = SRC.slice(SRC.indexOf('const touches = (q, i) =>'), SRC.indexOf('function render()'));
    // Le moins n'est sous AUCUNE condition : une touche qui n'apparaîtrait
    // qu'aux réponses négatives dirait le signe de la réponse.
    const avantLeChoix = touches.slice(0, touches.indexOf('${veutPi(q)'));
    assert.match(avantLeChoix, /data-symbole="−" data-pour="\$\{i\}"/);
    assert.match(touches, /\$\{veutPi\(q\) \? `<button type="button" class="au-touche au-touche--pi" data-symbole="π" data-pour="\$\{i\}"/);
});

test('UNE TOUCHE ÉCRIT DANS SA QUESTION, PAS DANS LE DERNIER CHAMP TOUCHÉ', () => {
    assert.match(SRC, /const siens = champsDe\(b\.dataset\.pour\);/);
    assert.match(SRC, /const c = \(dernierChamp && siens\.includes\(dernierChamp\)\) \? dernierChamp/);
    assert.match(SRC, /: \(siens\.find\(x => x\.value === ''\) \|\| siens\[0\]\);/);
});

test('UNE COPIE RENDUE N\'A PLUS DE TOUCHES', () => {
    assert.match(SRC, /container\.querySelectorAll\('\[data-symbole\]'\)\.forEach\(b => \{ b\.hidden = true; \}\);/);
    assert.match(SRC, /\.au-touche\[hidden\] \{ display: none; \}/);
});
