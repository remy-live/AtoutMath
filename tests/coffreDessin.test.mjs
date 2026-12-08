// LE COFFRE-FORT DESSINÉ EN PORTE DE COFFRE (remarque 135, jeu 3/30).
//
// Les règles sont gardées ailleurs ; ces épreuves gardent ce que le dessin a
// gagné et qui DIT quelque chose : deux voyants, dont le vert ne s'allume
// qu'à l'ouverture et le rouge clignote à l'alarme — sauf pour qui a demandé
// un écran calme. La mesure au navigateur : `tools/sondeCoffre.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/vault.js', import.meta.url), 'utf8'));

test('DEUX VOYANTS DANS LE COFFRE, CACHÉS AUX LECTEURS D\'ÉCRAN', () => {
    assert.match(JEU, /<div class="vault-voyants" aria-hidden="true"><span class="vault-led vault-led--rouge"><\/span><span class="vault-led vault-led--vert"><\/span><\/div>/);
});

test('LE VERT NE S\'ALLUME QU\'À L\'OUVERTURE, LE ROUGE CLIGNOTE À L\'ALARME', () => {
    assert.match(JEU, /\.vault-wrapper:has\(\.vault-screen\.success\) \.vault-led--vert \{ background: #22c55e;/);
    assert.match(JEU, /\.vault-wrapper:has\(\.vault-screen\.error\) \.vault-led--rouge \{ animation: vault-alarme/);
    assert.match(JEU, /prefers-reduced-motion: reduce\) \{ \.vault-wrapper:has\(\.vault-screen\.error\) \.vault-led--rouge \{ animation: none; \}/,
        'le voyant clignote même pour qui a demandé un écran calme');
});
