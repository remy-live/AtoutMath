// LE NINJA A UN DÉCOR DÈS L'OUVERTURE (remarque 135, jeu 5/30).
//
// Le reproche était l'ouverture : une zone BLANCHE et vide, le temps que les
// premières bulles arrivent. La scène porte maintenant une bambouseraie au
// crépuscule ; le stand de fête foraine (mode « positifs ») garde le sien.
// La mesure au navigateur : `tools/sondeNinja.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/ninja.js', import.meta.url), 'utf8'));
const regle = (sel) => {
    const i = JEU.indexOf(`${sel} {`);
    assert.ok(i >= 0, `la règle « ${sel} » a disparu`);
    // JUSQU'À L'ACCOLADE QUI FERME LA RÈGLE, pas la première venue : le décor
    // porte des interpolations (BAMBOUS_GAUCHE entre accolades), dont
    // l'accolade fermait la règle trop tôt — l'épreuve tombait sur du code sain.
    return JEU.slice(i, JEU.indexOf('\n                }', i) + 18);
};

test('LA SCÈNE A SON DÉCOR, PAS LE FOND DE LA PAGE', () => {
    const s = regle('.nj-scene');
    assert.doesNotMatch(s, /background:\s*var\(--bg-plateau\)/, 'la scène est revenue au fond blanc de la page');
    assert.match(s, /url\("\$\{BAMBOUS_GAUCHE\}"\)/);
    assert.match(s, /url\("\$\{BAMBOUS_DROITE\}"\)/);
});

test('LE STAND GARDE LE SIEN, DÉCLARÉ APRÈS POUR L\'EMPORTER', () => {
    assert.ok(JEU.indexOf('.nj-scene--stand {') > JEU.indexOf('.nj-scene {'),
        'le stand est déclaré avant la scène : la bambouseraie le recouvrirait');
    assert.match(regle('.nj-scene--stand'), /background:/);
});
