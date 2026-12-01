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
    // LA CONDITION EST ÉCRITE UNE FOIS, dans ui/repli.js, pour les trois fenêtres.
    const REPLI = readFileSync(new URL('../js/ui/repli.js', import.meta.url), 'utf8');
    const m = REPLI.match(/export const EN_COLONNE = '([^']+)';/);
    assert.ok(m, 'la condition EN_COLONNE a disparu de ui/repli.js');
    assert.ok(CSS.includes(`@media ${m[1]}`), `la feuille de style n'a pas de bloc « @media ${m[1]} »`);
    assert.match(JS, /deplierSiEnColonne\(m, m\.querySelector\('#pp-plus'\)\);/, 'la fenêtre n\'ouvre plus son repli en colonne');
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
    // ET LES TROIS FENÊTRES SONT NOMMÉES ENSEMBLE, dans chaque règle : une
    // fenêtre oubliée d'une seule ligne, et elle ne ressemble plus aux deux
    // autres à cet endroit-là. Rémy : « il faut absolument de la cohérence ».
    const LES_TROIS = ':is(#print-parcours-modal, #print-questions-modal, #print-sheet-modal):not(.flot-detache)';
    for (const r of regles) assert.ok(r.includes(LES_TROIS), `une règle n'est pas pour les trois fenêtres : ${r.trim().slice(0, 90)}`);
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

// ── LES TROIS FENÊTRES D'IMPRESSION SE RESSEMBLENT ─────────────────────────
//
// RÉMY : « Oui je pense qu il faut absolument de la cohérence ». La fiche
// d'exercices et la fiche à imprimer ont pris la disposition de la fiche du
// parcours ; `tools/sondeTroisFiches.mjs` les ouvre toutes les trois.

const FENETRES = [
    ['printParcours.js', 'pp'], ['printQuestions.js', 'fq'], ['printSheet.js', 'fp']
].map(([fichier, prefixe]) => {
    const src = readFileSync(new URL(`../js/ui/${fichier}`, import.meta.url), 'utf8');
    return { fichier, prefixe, src, gabarit: src.slice(src.indexOf('fp-panel">'), src.indexOf('document.body.appendChild(')) };
});

test('LES TROIS ONT UNE COLONNE DE RÉGLAGES, ET LA FEUILLE DEHORS', () => {
    for (const f of FENETRES) {
        const a = f.gabarit.indexOf('<div class="pp-rail">');
        const b = f.gabarit.indexOf('class="fp-apercu-repli"');
        assert.ok(a > 0 && b > a, `${f.fichier} : pas de colonne avant la feuille`);
        const colonne = f.gabarit.slice(a, b);
        assert.ok(colonne.includes(`id="${f.prefixe}-plus"`), `${f.fichier} : le repli du papier n'est pas dans la colonne`);
        assert.ok(colonne.includes('>Le papier</div>'), `${f.fichier} : le groupe « Le papier » n'est pas nommé`);
        // Les balises s'équilibrent : une colonne mal fermée avalerait la feuille.
        const ouvre = (colonne.match(/<div\b/g) || []).length, ferme = (colonne.match(/<\/div>/g) || []).length;
        assert.equal(ouvre, ferme, `${f.fichier} : ${ouvre} <div> pour ${ferme} </div> dans la colonne`);
        assert.match(f.src, new RegExp(`deplierSiEnColonne\\((m|modal), (m|modal)\\.querySelector\\('#${f.prefixe}-plus'\\)\\)`),
            `${f.fichier} n'ouvre pas son repli en colonne`);
    }
});

test('LES TROIS REPLIENT LES MÊMES RÉGLAGES RARES', () => {
    for (const f of FENETRES) {
        const a = f.gabarit.indexOf(`<details class="fp-repli pp-rares" id="${f.prefixe}-rares">`);
        assert.ok(a > 0, `${f.fichier} : pas de repli « Réglages rares »`);
        const rares = f.gabarit.slice(a, f.gabarit.indexOf('</details>', a));
        assert.match(rares, /<summary>Réglages rares/);
        assert.ok(rares.includes(`id="${f.prefixe}-champs"`), `${f.fichier} : « Champs remplissables » n'est pas un réglage rare`);
        assert.ok(rares.includes(`id="${f.prefixe}-rares-etat"`), `${f.fichier} : le titre ne peut rien signaler`);
        // Et le témoin est branché : un réglage rare coché doit se nommer.
        assert.match(f.src, /'champs remplissables'/, `${f.fichier} : le témoin ne sait pas dire « champs remplissables »`);
    }
    // « Proposer les réponses » est rare dans les deux fenêtres qui l'ont.
    for (const f of FENETRES.slice(0, 2)) {
        const a = f.gabarit.indexOf(`id="${f.prefixe}-rares"`);
        assert.ok(f.gabarit.slice(a, f.gabarit.indexOf('</details>', a)).includes(`id="${f.prefixe}-choix"`),
            `${f.fichier} : « Proposer les réponses » n'est pas avec les réglages rares`);
    }
});

test('UNE FENÊTRE DÉTACHÉE GARDE SON REPLI', () => {
    // Détachée, elle est petite : on n'y ouvre pas de force les réglages, qui
    // repousseraient la feuille. `deplierSiEnColonne` le vérifie lui-même, et
    // il est appelé APRÈS la décision de détacher.
    const REPLI = readFileSync(new URL('../js/ui/repli.js', import.meta.url), 'utf8');
    assert.match(REPLI, /large\.matches && !fenetre\.classList\.contains\('flot-detache'\)/);
    for (const f of FENETRES.slice(1)) {
        const detache = f.src.indexOf('fenetreFiche.detacher();');
        const deplie = f.src.indexOf('deplierSiEnColonne(modal');
        assert.ok(detache > 0 && deplie > detache, `${f.fichier} : le repli s'ouvre avant qu'on sache si la fenêtre se détache`);
    }
});
