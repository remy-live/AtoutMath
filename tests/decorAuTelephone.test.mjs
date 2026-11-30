// LE DÉCOR SE RANGE DERRIÈRE UN BOUTON, SUR UN ÉCRAN ÉTROIT.
//
// RÉMY, capture de son téléphone devant « Prochaine étape : … » : « Sur
// téléphone on ne voit presque rien ». Mesuré à 390 × 700 : les vingt-trois
// pastilles de décor prenaient 208 px, la carte 178.
//
// LA MESURE VIT DANS tools/sondeCarteAuTelephone.mjs — elle ouvre un vrai
// navigateur et ne passe pas à chaque commit. Ces épreuves gardent les TROIS
// conditions sans lesquelles la sonde retomberait :
//   · le code range bien les deux rangées de décor dans le tiroir ;
//   · le tiroir naît replié, et son bouton dit s'il est ouvert ;
//   · la feuille de style ne cache les rangées QUE sur un écran étroit — sur
//     un grand écran rien ne doit changer, et le bouton ne doit pas exister.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sansCommentaires } from './helpers.mjs';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (f) => fs.readFileSync(path.join(RACINE, f), 'utf8');
const VUE = sansCommentaires(lire('js/ui/pathView.js'));
const CSS = sansCommentaires(lire('css/modules.css'));

/** Le corps d'une fonction, de son en-tête à l'accolade qui la ferme. */
function corpsDe(source, entete) {
    const debut = source.indexOf(entete);
    assert.ok(debut >= 0, `« ${entete} » a disparu`);
    let i = source.indexOf('{', debut), n = 0;
    for (; i < source.length; i++) {
        if (source[i] === '{') n++;
        if (source[i] === '}' && --n === 0) break;
    }
    return source.slice(debut, i + 1);
}

/** Le contenu du bloc @media qui parle d'écran étroit ET du décor. */
function blocEtroit() {
    let depuis = 0;
    for (;;) {
        const debut = CSS.indexOf('@media (max-width: 767px)', depuis);
        assert.ok(debut >= 0, 'aucun bloc « écran étroit » ne parle du tiroir du décor');
        const bloc = corpsDe(CSS.slice(debut), '@media');
        if (bloc.includes('.path-style-decor')) return { bloc, debut, fin: debut + bloc.length };
        depuis = debut + 10;
    }
}

test('LES DEUX RANGÉES DE DÉCOR SONT DANS LE TIROIR, et la présentation n\'y est pas', () => {
    const barre = corpsDe(VUE, 'export function barreDeStyles(');
    const tiroir = barre.slice(barre.indexOf('tiroirDuDecor('));
    assert.ok(barre.includes('tiroirDuDecor('), 'les pastilles de décor sont revenues à plat');
    assert.match(tiroir, /decorsDeLaFamille\('fete'\)/, 'les fêtes sont sorties du tiroir');
    assert.match(tiroir, /decorsDeLaFamille\('monde'\)/, 'les mondes sont sortis du tiroir');
    assert.ok(barre.indexOf('STYLES') < barre.indexOf('tiroirDuDecor('), 'la présentation ne se range pas : cinq pastilles tiennent sur une ligne');
});

test('LE TIROIR NAÎT REPLIÉ, et son bouton dit s\'il est ouvert', () => {
    const tiroir = corpsDe(VUE, 'function tiroirDuDecor(');
    assert.match(tiroir, /className = 'path-style-decor path-style-decor--replie'/);
    assert.match(tiroir, /setAttribute\('aria-expanded', 'false'\)/);
    assert.match(tiroir, /classList\.toggle\('path-style-decor--replie'\)/);
    assert.match(tiroir, /aria-expanded', replie \? 'false' : 'true'/);
    assert.match(tiroir, /bouton\.type = 'button'/);
});

test('LES RANGÉES NE SE CACHENT QUE SUR UN ÉCRAN ÉTROIT', () => {
    const { bloc, debut, fin } = blocEtroit();
    assert.match(bloc, /\.path-style-decor--replie > \.path-style-groupe\s*\{\s*display: none;/,
        'replié, le tiroir montre encore ses pastilles au téléphone');
    assert.match(bloc, /\.path-style-resume\s*\{[^}]*display: inline-flex/, 'le bouton « Décor » n\'apparaît pas au téléphone');
    // Hors de ce bloc : le bouton n'existe pas, la boîte s'efface, et RIEN ne cache les rangées.
    const dehors = CSS.slice(0, debut) + CSS.slice(fin);
    assert.match(dehors, /\.path-style-resume\s*\{\s*display: none;\s*\}/, 'le bouton « Décor » existe sur grand écran');
    assert.match(dehors, /\.path-style-decor\s*\{\s*display: contents;\s*\}/, 'la boîte ne s\'efface plus sur grand écran');
    assert.ok(!/path-style-decor--replie[^{]*\{[^}]*display: none/.test(dehors),
        'les pastilles de décor sont cachées sur grand écran aussi');
});
