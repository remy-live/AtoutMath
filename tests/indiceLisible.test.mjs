// L'INDICE NE MONTRE JAMAIS UNE RÉPONSE RANGÉE EN DONNÉES.
//
// Rémy, capture du Chat Géomètre : « l'indice est complexe !!!! ».
// « Donne-moi la réponse » écrivait : La réponse est « [{"type":"repeter",
// "valeur":3,"corps":[{"type":"avancer","valeur":20},{"type":"leveStylo"},…]}] ».
// Le Chat range sa réponse en JSON ; il dit maintenant comment elle se lit
// (`meta.reponseLisible`), et le bouton refuse d'imprimer du code.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { scratchGenerator, NIVEAUX_SCRATCH, programmeEnMots } from '../js/core/generators/scratch.js';
import { makeRng } from '../js/core/ids.js';

test('chaque figure du Chat dit sa réponse en mots, sans accolade ni guillemet', () => {
    for (let i = 0; i < NIVEAUX_SCRATCH.length; i++) {
        const it = scratchGenerator.generate({ depart: i + 1 }, { rng: makeRng(`lisible${i}`), index: 0 });
        const lu = it.meta.reponseLisible;
        assert.ok(lu && lu.length > 5, `figure ${i + 1} : rien à lire`);
        assert.doesNotMatch(lu, /[{}"]|type|leveStylo/, `figure ${i + 1} : ${lu}`);
    }
});

test('les blocs du stylo se disent en français', () => {
    const s = programmeEnMots([{ type: 'repeter', valeur: 3, corps: [
        { type: 'avancer', valeur: 20 }, { type: 'leveStylo' }, { type: 'avancer', valeur: 10 }, { type: 'stylo' }] }]);
    assert.equal(s, 'répéter 3 fois [ avancer de 20 pas, lever le stylo, avancer de 10 pas, poser le stylo ]');
});

test('« Donne-moi la réponse » n\'imprime pas une réponse JSON telle quelle', () => {
    const src = sansCommentaires(readFileSync(new URL('../js/core/activities/choice.js', import.meta.url), 'utf8'));
    const i = src.indexOf('function answerLabelOf');
    const corps = src.slice(i, src.indexOf('\n}', i));
    assert.match(corps, /JSON\.parse/, 'la garde contre une réponse rangée en JSON a disparu');
});
