// LA ROUE D'UN EXERCICE, DANS LA FICHE DU PARCOURS : UN SEUL ASCENSEUR.
//
// RÉMY, 1er décembre, capture à l'appui : « c'est bizarre la partie droite avec
// le bareme et cette zone centrale scrollable ».
//
// MESURÉ AVANT (tools/sondeRoueEtQcm.mjs, fenêtre de 730 px, « Histoires
// d'Argent ») : trois zones qui défilent l'une dans l'autre — le bloc du
// tableau à 201 px pour 485 de contenu, celui des questions à 236 pour 570, la
// liste des marches à 232 pour 252 —, le barème entre deux, affiché hors du
// mode interrogation, le menu « Comme la feuille » coupé à « Comm », et la
// huitième pastille seule sur une seconde rangée.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const UI = lire('css/ui.css').replace(/\/\*[\s\S]*?\*\//g, '');
const PP = sansCommentaires(lire('js/ui/printParcours.js'));
/** Une règle de la feuille de style, par son sélecteur exact. */
const regle = (selecteur) => {
    const i = UI.indexOf(`\n${selecteur} {`);
    assert.ok(i >= 0, `la règle « ${selecteur} » est introuvable`);
    return UI.slice(i, UI.indexOf('}', i) + 1);
};

test('C\'EST LE PANNEAU QUI DÉFILE, ET LUI SEUL', () => {
    assert.match(regle('.pp-roue-panneau'), /overflow-y: auto;/);
    // Plus rien ne rétrécit dans la colonne : c'est `flex-shrink` qui écrasait
    // les blocs et faisait sortir leur ascenseur.
    assert.match(UI, /\.pp-roue-panneau > \* \{ flex-shrink: 0; \}/);
    const contenu = regle('.pp-roue-contenu');
    assert.ok(!/max-height|overflow/.test(contenu), `un bloc de la roue défile encore : ${contenu}`);
    assert.match(UI, /\.pp-roue-panneau \.cfg-liste-corps \{ max-height: none; overflow: visible; \}/);
});

test('LE BOUTON DU BAS RESTE À PORTÉE, COLLÉ AU BAS DU PANNEAU', () => {
    // C'est pour lui que les blocs avaient leur ascenseur : « sinon le bouton
    // du bas deviendrait inatteignable ».
    assert.match(regle('.pp-roue-panneau > .pp-roue-autres'), /position: sticky; bottom: 0;/);
});

test('LE BARÈME EST AVEC LES AUTRES NOMBRES, ET NE SE MONTRE QU\'EN INTERROGATION', () => {
    const gabarit = PP.slice(PP.indexOf('<div class="pp-roue-titre">'), PP.indexOf('data-r-neuf'));
    const rang = (motif) => { const i = gabarit.indexOf(motif); assert.ok(i >= 0, motif + ' introuvable'); return i; };
    assert.ok(rang('data-r-col') < rang('data-r-bareme'), 'le barème est passé avant les colonnes');
    assert.ok(rang('data-r-bareme') < rang('data-r-num'), 'le barème est retombé sous les cases à cocher');
    assert.ok(rang('data-r-bareme') < rang('pp-roue-contenu'), 'le barème est retombé entre deux blocs');
    // `display: flex` l'emportait sur l'attribut `hidden`.
    assert.match(UI, /\.pp-roue-champ\[hidden\] \{ display: none; \}/);
});

test('« FILET » N\'EST PLUS ÉCRIT, ET LE MENU DIT SA PHRASE EN ENTIER', () => {
    const gabarit = PP.slice(PP.indexOf('<div class="pp-roue-titre">'), PP.indexOf('data-r-neuf'));
    // Le texte MONTRÉ : ce qui est entre deux balises, sans les `${…}`.
    const montre = gabarit.replace(/\$\{[^}]*\}/g, '').replace(/<[^>]*>/g, ' ');
    assert.ok(!/filet/i.test(montre), 'le mot « filet » est revenu dans la roue');
    assert.match(gabarit, /Le tableau de cet exercice/);
    assert.match(gabarit, /<option value="sans">En liste, sans traits<\/option>/);
    assert.match(gabarit, /class="pp-roue-champ pp-roue-champ--large">Présentation/);
    assert.match(UI, /\.pp-roue-champ\.pp-roue-champ--large \.cfg-input \{ max-width: none; width: 100%; \}/);
});

test('HUIT PASTILLES TIENNENT SUR UNE RANGÉE', () => {
    // 8 × 34 px + 7 × 8 px = 328 px, plus 24 de marges et 2 de bordure.
    const m = /max-width: min\((\d+)px, calc\(100vw - 16px\)\);/.exec(regle('.pp-roue-panneau'));
    assert.ok(m, 'la largeur maximale du panneau est introuvable');
    assert.ok(Number(m[1]) - 26 >= 8 * 34 + 7 * 8, `${m[1]} px ne logent pas huit pastilles`);
});

test('LA NOTE D\'ENCRE NE SE DIT QU\'UNE FOIS', () => {
    const ST = sansCommentaires(lire('js/ui/styleTableauUI.js'));
    assert.match(ST, /if \(note\) \{ note\.hidden = !enGris \|\| dite; dite = dite \|\| enGris; \}/);
});
