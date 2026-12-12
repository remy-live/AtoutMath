// LES JEUX DE LA VISITE GUIDÉE — remarque 168.
//
// Rémy : « il y a des jeux hyper cools et visuels, il faut les intégrer aussi
// dans la visite d'AtoutMath ». Une carte morte (un jeu disparu du catalogue,
// une photo absente) est le seul défaut qu'un visiteur verra : il ne voit pas
// « image manquante », il voit un logiciel cassé.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { JEUX_DE_LA_VISITE, VISITE } from '../js/core/decouverte.js';
import { getExerciseById } from '../js/data/catalog.js';

test('chaque jeu de la visite existe au catalogue, et sa photo est sur le disque', () => {
    assert.ok(JEUX_DE_LA_VISITE.length >= 6, 'moins de six jeux : ce n\'est plus une galerie');
    for (const j of JEUX_DE_LA_VISITE) {
        assert.ok(getExerciseById(j.id), `${j.id} n'est plus au catalogue`);
        const chemin = new URL(`../${j.image}`, import.meta.url);
        assert.ok(existsSync(chemin), `${j.image} manque — node tools/photosDesJeux.mjs ${j.id}`);
        const ko = statSync(chemin).size / 1024;
        assert.ok(ko > 20 && ko < 400, `${j.image} pèse ${Math.round(ko)} Ko : photo vide, ou trop lourde`);
        assert.ok(j.pourquoi && j.pourquoi.length > 20, `${j.id} : la phrase de la carte est vide`);
    }
});

test('la visite a son étape des jeux', () => {
    assert.ok(VISITE.some(e => e.id === 'jeux' && e.ou === 'jeux'));
});
