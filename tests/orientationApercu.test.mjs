// L'ORIENTATION DE LA TABLETTE ET DU TÉLÉPHONE DANS L'APERÇU (remarque 223).
//
// Rémy : « pour la vue, on n'a pas l'orientation de la tablette et du
// téléphone ». Un bouton « ⟲ » les tourne, dans la petite fenêtre du volet et
// dans « Voir comme l'élève ». Mesuré dans le navigateur : tablette 277 × 362
// → 339 × 260, téléphone 186 × 368 → 339 × 190, vue en grand 820 × 400.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const BUILDER = lire('js/ui/builder.js');

function fonction(src, debut) {
    const i = src.indexOf(debut);
    assert.ok(i >= 0, `introuvable : ${debut}`);
    return src.slice(i, src.indexOf('\n};', i) + 3);
}

test('EN PAYSAGE, L’ÉCRAN DE LA TABLETTE ET DU TÉLÉPHONE SE TOURNE — jamais celui de l’ordinateur', () => {
    const corps = fonction(BUILDER, 'const ecranDApercu = () => {');
    assert.match(corps, /app !== 'desktop' && orientationVolet === 'paysage' \? \{ l: e\.h, h: e\.l \} : e/);
});

test('LA TABLETTE EST EN PORTRAIT PAR DÉFAUT (768 × 1024)', () => {
    assert.match(BUILDER, /tablet: \{ l: 768, h: 1024 \}/);
});

test('LE BOUTON « ⟲ » N’EXISTE QUE POUR LA TABLETTE ET LE TÉLÉPHONE, et son clic est entendu', () => {
    assert.match(BUILDER, /modeActuel === 'tablet' \|\| modeActuel === 'mobile'\s*\?\s*`<button[^`]*data-volet-tourner/);
    const selecteur = BUILDER.match(/closest\('(\[data-volet-onglet\][^']*)'\)/);
    assert.ok(selecteur && selecteur[1].includes('[data-volet-tourner]'), 'le clic sur ⟲ doit être dans le sélecteur du volet');
});

test('L’ORIENTATION CHANGE L’APERÇU (elle est dans sa clé) et se retient', () => {
    assert.match(fonction(BUILDER, 'function cleDApercu(step) {').replace('\n};', '\n}'), /orientationVolet/);
    assert.match(BUILDER, /localStorage\.setItem\('atoutmath\.orientation', orientationVolet\)/);
});

test('« VOIR COMME L’ÉLÈVE » SUIT L’ORIENTATION (body[data-orientation])', () => {
    const css = lire('css/layout.css');
    assert.match(css, /body\[data-orientation="paysage"\] #game-layer\.device-simulator \{[^}]*width/);
    assert.match(css, /body\[data-orientation="paysage"\] #game-layer\.tablet-simulator \{[^}]*width/);
});
