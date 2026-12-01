// LA FENÊTRE « FICHE DU PARCOURS », EN DEUX COLONNES — la maquette E.
//
// RÉMY, devant sept maquettes : « Le E ». La feuille d'abord, les réglages
// dans une colonne. MESURÉ AVANT, réglages dépliés : 23 % de hauteur de feuille
// visible à 1440 × 900 ; après, 76 %.
//
// LA MESURE EST DANS `tools/sondeFenetreDeLaFiche.mjs`, qui ouvre la fenêtre à
// cinq tailles d'écran : une disposition ne se prouve pas en lisant une feuille
// de style. Ces épreuves-ci gardent ce qui casserait SANS BRUIT — la sonde ne
// tourne pas à chaque commit, elles si.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const JS = readFileSync(new URL('../js/ui/printParcours.js', import.meta.url), 'utf8');
// LES COMMENTAIRES D'UNE FEUILLE DE STYLE S'ÔTENT À PART : `sansCommentaires`
// (tests/helpers.mjs) lit du JavaScript, et prend « #print-parcours-modal » pour
// autre chose — l'épreuve de la fenêtre détachée y a compté zéro règle. Ici la
// règle est simple : tout ce qui est entre « /* » et « */ ».
const CSS = readFileSync(new URL('../css/modules.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// Le gabarit de la fenêtre, de son panneau à sa fermeture.
const GABARIT = JS.slice(JS.indexOf('<div class="glass-panel modal-panel-lg fp-panel">'), JS.indexOf('document.body.appendChild(m);'));

test('LA MÊME CONDITION DES DEUX CÔTÉS : la feuille de style et le script', () => {
    // Le script OUVRE le repli quand la fenêtre est en colonne, parce que la
    // feuille de style y efface son titre. Deux conditions qui divergent, et
    // l'on obtient une colonne vide — le repli fermé, sans rien pour l'ouvrir.
    const m = JS.match(/const EN_COLONNE = '([^']+)';/);
    assert.ok(m, 'la condition EN_COLONNE a disparu de printParcours.js');
    assert.ok(CSS.includes(`@media ${m[1]}`), `la feuille de style n'a pas de bloc « @media ${m[1]} »`);
    assert.match(JS, /deplierSiEnColonne\(m\);/, 'la fenêtre n\'ouvre plus son repli en colonne');
});

test('la colonne porte TOUS les réglages, et la feuille n\'y est pas', () => {
    const debut = GABARIT.indexOf('<div class="pp-rail">');
    const feuille = GABARIT.indexOf('class="fp-apercu-repli"');
    assert.ok(debut > 0 && feuille > debut, 'la colonne doit précéder la feuille');
    const colonne = GABARIT.slice(debut, feuille);
    for (const id of ['pp-interro', 'pp-choix', 'pp-regen', 'pp-plus', 'pp-orientation', 'pp-couleur',
        'pp-dessins', 'pp-champs', 'pp-tableau', 'pp-numerotation', 'pp-insecable',
        'pp-sol-ou', 'pp-sol-mode', 'pp-sol-colonnes']) {
        assert.ok(colonne.includes(`id="${id}"`), `« ${id} » n'est plus dans la colonne`);
        // UN RÉGLAGE DÉPLACÉ NE DOIT PAS RESTER À SON ANCIENNE PLACE : deux
        // cases du même nom, et le script n'écoute que la première.
        assert.equal(GABARIT.split(`id="${id}"`).length - 1, 1, `« ${id} » est écrit deux fois`);
    }
    assert.ok(!colonne.includes('id="pp-apercu"') && !colonne.includes('id="pp-dl"'));
});

test('les quatre groupes de la colonne sont nommés', () => {
    for (const titre of ['Les questions', 'Le papier', 'La présentation', 'Le corrigé']) {
        assert.ok(GABARIT.includes(`>${titre}</div>`), `le groupe « ${titre} » n'a plus de titre`);
    }
});

test('UN ÉCRAN ÉTROIT NE PERD RIEN : la colonne s\'y dissout, ses titres aussi', () => {
    assert.match(CSS, /\.pp-rail\s*\{\s*display:\s*contents;\s*\}/);
    assert.match(CSS, /\.pp-rail-titre\s*\{\s*display:\s*none;/);
});

test('la fenêtre DÉTACHÉE garde sa propre disposition', () => {
    // Détachée, elle est petite et flottante : la grille à deux colonnes n'y a
    // pas sa place, et toutes les règles de la colonne l'excluent.
    // TOUTES les règles de cette fenêtre, sauf la seule qui date d'avant la
    // colonne (la hauteur de l'aperçu empilé). On ne découpe pas le bloc
    // « @media » à la main : la même condition peut servir ailleurs dans la
    // feuille, et l'on lirait le mauvais bloc — ce qui est arrivé à la
    // première écriture de cette épreuve, tombée sur du code sain.
    const regles = CSS.split('\n').filter(l => l.includes('#print-parcours-modal')
        && !/^#print-parcours-modal \.fp-apercu-cadre \{ max-height: min\(50vh/.test(l.trim()));
    assert.ok(regles.length >= 12, `${regles.length} règles seulement pour la colonne`);
    for (const r of regles) assert.ok(r.includes('#print-parcours-modal:not(.flot-detache)'), `sans l'exclusion : ${r.trim().slice(0, 80)}`);
});

// ── LA COLONNE N'EST PAS UN INVENTAIRE ─────────────────────────────────────
//
// RÉMY, devant la colonne : « Ça ne reste pas trop lourd niveau option pour le
// poly ? », « je trouve que couleur de filet ne veut rien dire ». MESURÉ :
// quinze commandes visibles en « En liste » ; sept après.

test('les réglages RARES sont dans un seul repli, et les courants n\'y sont pas', () => {
    const debut = GABARIT.indexOf('<details class="fp-repli pp-rares" id="pp-rares">');
    assert.ok(debut > 0, 'le repli des réglages rares a disparu');
    const rares = GABARIT.slice(debut, GABARIT.indexOf('</details>', debut));
    for (const id of ['pp-choix', 'pp-champs', 'pp-numerotation', 'pp-insecable']) {
        assert.ok(rares.includes(`id="${id}"`), `« ${id} » devrait être un réglage rare`);
    }
    // CE QUI SERT À CHAQUE FICHE RESTE DEHORS : si l'un d'eux glissait dans le
    // repli, il faudrait l'ouvrir à chaque impression.
    // ET LE CORRIGÉ NE S'Y COUPE PAS EN DEUX : ses trois réglages restent
    // ensemble, dehors — c'est la remarque de Rémy sur les « doublons », que
    // `ficheDirecte.test.mjs` garde et qui a fait tomber ma première version.
    for (const id of ['pp-interro', 'pp-regen', 'pp-orientation', 'pp-couleur', 'pp-tableau', 'pp-dessins',
        'pp-sol-ou', 'pp-sol-mode', 'pp-sol-colonnes']) {
        assert.ok(!rares.includes(`id="${id}"`), `« ${id} » sert à chaque fiche : il ne se replie pas`);
    }
});

test('UN RÉGLAGE RARE CHANGÉ SE NOMME — rien n\'est caché en silence', () => {
    const debut = JS.indexOf('const majRares = () => {');
    assert.ok(debut > 0, 'le témoin des réglages rares a disparu');
    const corps = JS.slice(debut, JS.indexOf('const majRepli = () => {'));
    for (const mot of ['réponses proposées', 'champs remplissables', 'numéros par exercice', 'exercices non coupés']) {
        assert.ok(corps.includes(mot), `le témoin ne sait plus dire « ${mot} »`);
    }
    // Chaque réglage rare rappelle le témoin quand il change.
    for (const el of ['choixEl', 'champsEl', 'numEl', 'insecEl']) {
        assert.match(JS, new RegExp(`${el}\\.onchange = \\(\\) => \\{ majRares\\(\\);`), `« ${el} » change sans prévenir le témoin`);
    }
});

test('« FILET » N\'EST PLUS ÉCRIT : ce sont des traits, et une ligne sur deux', () => {
    const ST = readFileSync(new URL('../js/ui/styleTableauUI.js', import.meta.url), 'utf8');
    const gabarit = ST.slice(ST.indexOf('export function champsStyleTableau'), ST.indexOf('/** Les commandes du filet'));
    assert.ok(gabarit.includes('Épaisseur des traits') && gabarit.includes('\'Couleur des traits\''));
    assert.ok(gabarit.includes('Teinte d\\\'une ligne sur deux'));
    // LES TROIS ANCIENS LIBELLÉS, mot pour mot — et non « le mot filet » : les
    // identifiants le gardent ('filet', 'bande'), ils ne se lisent pas à l'écran,
    // et une épreuve qui le cherchait partout est tombée sur eux.
    for (const ancien of ['Épaisseur du filet', 'Couleur du filet', 'Couleur de l\\\'alternance']) {
        assert.ok(!gabarit.includes(ancien), `le libellé « ${ancien} » est encore là`);
    }
});

test('UNE PASTILLE CACHÉE EST CACHÉE', () => {
    // `.st-champ { display: flex }` l'emportait sur `hidden` : en « En liste »,
    // deux rangées de couleurs restaient peintes pour un tableau qui n'existe pas.
    assert.match(CSS, /\.st-champ\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
});
