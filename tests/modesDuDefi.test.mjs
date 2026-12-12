// LES FAÇONS DE COMPTER UN DÉFI, ET L'ARBRE DES DUELS — remarque 167.
//
// Rémy, 12 décembre : « On peut choisir le mode et chaque mode doit être
// expliqué par image », et, devant la maquette de l'arbre : « est-ce
// humiliant ? » — d'où un arbre sans aucun prénom.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { MODES_DU_DEFI, explicationDuMode } from '../js/core/modesDuDefi.js';
import { colonnesDeLArbre } from '../js/core/arbreDuel.js';

const SRC = sansCommentaires(readFileSync(new URL('../js/ui/espaceClasses.js', import.meta.url), 'utf8'));

test('chaque option de « Comment on compte » a sa phrase et son dessin', () => {
    const i = SRC.search(/<select[^>]*data-defi-ensemble/);
    assert.ok(i > 0, 'le déroulant « comment on compte » est introuvable');
    const bloc = SRC.slice(i, SRC.indexOf('</select>', i));
    const valeurs = [...bloc.matchAll(/<option value="([^"]*)"/g)].map(m => m[1]);
    assert.ok(valeurs.includes('arbre') && valeurs.includes('duel'), 'les deux formes de duel sont proposées');
    for (const v of valeurs) {
        const m = MODES_DU_DEFI[v];
        assert.ok(m, `l'option « ${v} » n'a pas d'explication`);
        assert.ok(m.titre && m.dit.length > 30, `l'option « ${v} » n'a pas de phrase`);
        assert.match(m.dessin, /^<svg[\s\S]*<\/svg>$/, `l'option « ${v} » n'a pas de dessin`);
    }
    assert.equal(explicationDuMode('inconnu'), MODES_DU_DEFI['']);
});

test('l\'arbre se dessine entier dès le premier tour, sans un prénom', () => {
    const arbre = {
        tours: 5, joueurs: 30, fini: false,
        branches: [
            { tour: 1, juge: true, branches: [{ parcours: '', eleves: 30, victoires: 0 }] },
            { tour: 2, juge: false, branches: [{ parcours: 'G', eleves: 15, victoires: 1 },
                { parcours: 'P', eleves: 15, victoires: 0 }] }
        ]
    };
    const cols = colonnesDeLArbre(arbre);
    assert.deepEqual(cols.map(c => c.etat), ['joue', 'encours', 'avenir', 'avenir', 'avenir']);
    assert.deepEqual(cols.map(c => c.noeuds.length), [1, 2, 4, 8, 15]);
    assert.deepEqual(cols[1].noeuds, [{ victoires: 1, eleves: 15 }, { victoires: 0, eleves: 15 }]);
    assert.ok(!JSON.stringify(cols).match(/prenom|nom/), 'un prénom est entré dans l\'arbre');
});
