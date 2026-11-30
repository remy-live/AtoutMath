// UNE SEULE ROUE DANS LA BARRE DU HAUT.
//
// RÉMY, capture de son écran : « il y a deux roues de paramètres en haut ».
// Deux boutons au même dessin : l'un ouvrait le contraste et les couleurs (la
// « petite roue d'option » qu'il avait demandée), l'autre les notations —
// marque des points, signe de multiplication. Le second est parti de la barre,
// et sa fenêtre s'ouvre depuis le panneau du premier.
//
// LA MESURE VIT DANS tools/sondeBarreDuHaut.mjs (un vrai navigateur). Ces
// épreuves gardent ce qui la ferait retomber sans bruit : le bouton qui
// revient, ou — pire — le bouton parti SANS que rien n'ouvre plus la fenêtre,
// c'est-à-dire un réglage devenu introuvable.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sansCommentaires } from './helpers.mjs';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (f) => fs.readFileSync(path.join(RACINE, f), 'utf8');
const PAGE = lire('index.html').replace(/<!--[\s\S]*?-->/g, '');
const APP = sansCommentaires(lire('js/app.js'));
const ROUE = sansCommentaires(lire('js/ui/affichage.js'));
const EVENEMENT = 'atoutmath:ouvrir-les-reglages';

test('LA SECONDE ROUE N\'EST PLUS DANS LA PAGE, et rien ne la cherche', () => {
    assert.ok(!PAGE.includes('btn-open-config'), 'la roue des notations est revenue dans la barre du haut');
    assert.ok(!APP.includes('btn-open-config'), 'app.js attend encore un bouton qui n\'existe plus : la fenêtre ne s\'ouvrirait jamais');
    // Et la roue qui reste est bien là, dehors, avec son nom.
    assert.match(PAGE, /<button id="btn-affichage"[^>]*data-affichage/);
});

test('LA FENÊTRE DES NOTATIONS S\'OUVRE DEPUIS LE PANNEAU DE LA ROUE QUI RESTE', () => {
    assert.ok(ROUE.includes('data-aff-reglages'), 'le panneau n\'offre plus « autres réglages » : les notations sont introuvables');
    assert.ok(ROUE.includes(`new CustomEvent('${EVENEMENT}')`), 'le bouton ne demande plus l\'ouverture');
    assert.ok(APP.includes(`addEventListener('${EVENEMENT}'`), 'personne n\'écoute la demande : le bouton ne ferait rien');
});

test('ET PAS PENDANT UN EXERCICE : la roue de l\'en-tête ne la propose pas', () => {
    assert.match(ROUE, /avecLesReglages = !!bouton && bouton\.id === 'btn-affichage'/);
    assert.match(ROUE, /\$\{avecLesReglages \? '[^']*data-aff-reglages/);
});
