// LA TABLETTE TOURNÉE, PUIS PASSÉE EN ÉLÈVE (remarque 239). Rémy, tablette en
// paysage : « est-ce bien pertinent d'avoir le tiroir en bas ? et il n'y a pas
// la possibilité de passer en plein écran », puis « je pense qu'il y a un bug
// lorsque je passe du mode prof au mode élève ». Mesuré au navigateur par
// tools/sondeTabletteRotation.mjs ; ici, les deux règles qui le gardent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { presentationMobile } from '../js/core/presentation.js';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('LA ROTATION REPASSE TOUJOURS PAR LA RÈGLE, MÊME QUAND UN CHOIX EST MÉMORISÉ', () => {
    const a = lire('js/app.js');
    const i = a.indexOf('function initDeviceMode()');
    const corps = a.slice(i, a.indexOf('\n}\n', i));
    const rotation = corps.slice(corps.indexOf("addEventListener('resize'"));
    assert.ok(rotation.length > 0, 'l\'écoute de la rotation');
    assert.doesNotMatch(rotation, /choixMemorise\(\)\)\s*return/,
        'un choix mémorisé fige la présentation : ouverte en portrait, la tablette reste « téléphone » en paysage');
    assert.match(rotation, /setTimeout\(appliquer, 250\)/);
    // Et la règle elle-même dit bien ce que la rotation doit trouver :
    assert.equal(presentationMobile('desktop', true), true, 'portrait : téléphone');
    assert.equal(presentationMobile('desktop', false), false, 'paysage : ordinateur');
});

test('PASSER EN ÉLÈVE REFERME « MES CLASSES »', () => {
    const e = lire('js/ui/espaceClasses.js');
    assert.match(e, /addEventListener\('role_change', \(e\) => \{\s*if \(e\.detail && e\.detail\.professeur === false\) fermerEspaceClasses\(\);/);
});

test('LE PLEIN ÉCRAN DU PROFESSEUR NE S\'EFFACE QUE SUR UN TÉLÉPHONE (remarque 240)', async () => {
    // Mesuré : à 625 px (la tablette en portrait), le bouton tient dans la
    // barre ; à 390 px, il la faisait passer sur trois rangées.
    const { sansCommentairesCss } = await import('./helpers.mjs');
    const ui = sansCommentairesCss(readFileSync(new URL('../css/ui.css', import.meta.url), 'utf8'));
    assert.match(ui, /@media \(max-width: 599px\) \{\s*body\.mobile-view\.teacher-mode #top-navbar #btn-fullscreen \{ display: none; \}\s*\}/,
        'le plein écran est retiré à toute largeur : la tablette en portrait le perd');
});
