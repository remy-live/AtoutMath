// LE FANTÔME DU MESSAGE (remarque 236). Rémy : « j'aimerais bien voir le
// fantôme du message ». Mesuré au navigateur par tools/sondeFantomeMot.mjs ;
// ici, les trois règles qui le gardent juste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const B = sansCommentaires(readFileSync(new URL('../js/ui/builder.js', import.meta.url), 'utf8'));
const corps = (nom) => { const i = B.indexOf(`function ${nom}(`); return B.slice(i, B.indexOf('\n}\n', i)); };

test('LE FANTÔME N\'EST PAS UNE ÉTAPE : il ne décale pas le rang du dépôt', () => {
    const f = corps('poserLeFantomeDuMot');
    assert.match(f, /className = 'pmf-fantome'/);
    assert.doesNotMatch(f, /className = '[^']*path-step/, 'une .path-step se compterait dans rangDuDepot');
    assert.match(corps('rangDuDepot'), /querySelectorAll\('\.path-step'\)/);
});

test('LE SURVOL D\'UN MESSAGE POSE LE FANTÔME AU RANG DU DÉPÔT', () => {
    assert.match(B, /includes\('text\/mot'\)\) poserLeFantomeDuMot\(pathBox, rangDuDepot\(e, pathBox\)\)/);
});

test('LE FANTÔME S\'EN VA : au dépôt, en quittant la zone, et au glisser abandonné', () => {
    assert.match(corps('handleDrop'), /retirerLeFantomeDuMot\(\)/);
    assert.match(B, /btnMot\.ondragend = \(\) => retirerLeFantomeDuMot\(\)/);
    assert.match(B, /pathBox\.classList\.remove\('drag-over'\);\s*retirerLeFantomeDuMot\(\);\s*\}/);
});
