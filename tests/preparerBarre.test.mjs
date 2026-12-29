// LA BARRE DE « PRÉPARER », DES BOUTONS QUI DISENT CE QU'ILS FONT — remarque 210.
//
// Rémy : « ca me chagrinne tous ces boutons », « Je veux du très simple,
// ergonomique », « on fait disparaitre les doublons, sauf le pdf ».
// Mesuré au navigateur : tools/sondePreparerBarre.mjs (1440 et 390 px).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const balise = (id) => {
    const i = HTML.indexOf(`<button id="${id}"`);
    assert.ok(i > 0, `le bouton #${id} a disparu`);
    return HTML.slice(i, HTML.indexOf('</button>', i));
};

test('Tester et Donner portent leur nom', () => {
    assert.match(balise('btn-test-sequence'), /<span class="prep-texte">Tester<\/span>/);
    assert.match(balise('btn-donner-classe'), /<span class="prep-texte">Donner à une classe<\/span>/);
});

test('le lien Code Élève et la fiche PDF vivent sous « Donner ▾ »', () => {
    const i = HTML.indexOf('<div id="donner-menu"');
    const menu = HTML.slice(i, HTML.indexOf('</div>', i));
    assert.match(menu, /id="btn-generate-code"/);
    assert.match(menu, /id="btn-fiche-parcours"/);
    assert.match(HTML, /<button id="btn-donner-plus"[^>]*aria-haspopup="menu"/);
});

test('les doublons sont cachés, pas supprimés', () => {
    // « ? » : les boutons portent leur nom. « Mes parcours enregistrés » :
    // c'est l'onglet « Mes parcours » de la colonne de gauche.
    assert.match(balise('btn-aide-outils'), /aria-expanded="false" hidden>/);
    assert.match(balise('btn-open-path-browser'), / hidden>/);
});

test('le menu « Donner » se referme d\'un clic ailleurs', () => {
    const B = readFileSync(new URL('../js/ui/builder.js', import.meta.url), 'utf8');
    assert.match(B, /if \(!e\.target\.closest\('\.donner-hote'\)\) fermer\(\);/);
});

// ── LE VOLET D'APERÇU (remarque 211) ─────────────────────────────────────
const B = readFileSync(new URL('../js/ui/builder.js', import.meta.url), 'utf8');

test('le volet porte « Le parcours » et « L\'étape », et la fiche PDF à son second endroit', () => {
    assert.match(B, /onglet\('etape', 'L\\'étape'\)\}\$\{onglet\('parcours', 'Le parcours'\)\}/);
    assert.match(B, /data-volet-clic="btn-fiche-parcours">🖨 Fiche PDF/);
    assert.match(B, /data-volet-clic="btn-path-policy">🎓 Mode et barème/);
    assert.match(B, /data-volet-clic="btn-presentation">📺 Présenter en grand/);
});

test('Mode et barème, Présenter et l\'appareil ne reviennent pas dans la barre', () => {
    // MESURÉ : inscrits dans OUTILS_DU_PARCOURS, ils réapparaissaient dès la
    // première étape posée — doublons du volet.
    const i = B.indexOf('const OUTILS_DU_PARCOURS = [');
    const liste = B.slice(i, B.indexOf('];', i));
    assert.doesNotMatch(liste, /btn-path-policy|btn-presentation/);
    assert.match(liste, /btn-test-sequence/);
    assert.match(balise('btn-path-policy'), / hidden>/);
    assert.match(balise('btn-presentation'), / hidden>/);
});

test('« Tester » ouvre le volet sur « Le parcours », gestes au-dessus des étapes', () => {
    // Rémy : « quand on met tester, il faut que l'on puisse voir le parcours
    // et aussi le jouer », puis « pdf doivent être au dessus des étapes ».
    const i = B.indexOf("const btnTest = document.getElementById('btn-test-sequence');");
    assert.match(B.slice(i, i + 1400), /ongletDuVolet = 'parcours';[\s\S]*dessinerLeVolet\(\);/);
    const j = B.indexOf('const parcours = `');
    const corps = B.slice(j, B.indexOf('`;', j));
    assert.ok(corps.includes('data-volet-jouer') && corps.includes('btn-fiche-parcours'));
    // LA FRISE EST PARTIE (remarque 215) : elle redisait la liste du milieu.
    // Rémy : « ce que l'élève vivra c'est utile ?? ».
    assert.ok(!corps.includes('volet-frise'), 'la frise doublait la liste des étapes');
});

test('L\'étape : l\'appareil en icônes, « Voir comme l\'élève » à droite, « Présenter » dessous', () => {
    const v = B.slice(B.indexOf('function voletApercuHtml('), B.indexOf('function voletOuvert('));
    assert.match(v, /const tete = \(voir\) => `<div class="volet-tete">[\s\S]*?\$\{appareil\('tablet'[\s\S]*?\$\{voir\}\s*<\/div>\s*<button type="button" class="volet-petit volet-presenter"/);
    assert.match(v, /etape = tete\(`<button type="button" class="volet-voir"/);
});

// LA TÊTE DU VOLET COMME LA MAQUETTE (remarque 214). Rémy : « le petit cercle de
// rétractation du tiroir de droite n'est pas tout à fait le même que sur ta
// maquette ». Et la case sombre qui faisait semblant d'être un écran est partie.
test('« › » est un petit carré sur la ligne des onglets, pas le rond flottant', () => {
    const SB = sansCommentaires(B);
    const v = SB.slice(SB.indexOf('function voletApercuHtml('), SB.indexOf('function voletOuvert('));
    assert.match(v, /<div class="volet-entete">\s*<div class="volet-onglets"[^]*?<button type="button" class="volet-replier" data-volet-fermer/);
    assert.ok(!v.includes('props-close'), 'plus le rond `props-close` des réglages d\'étape');
    const CSSM = readFileSync(new URL('../css/modules.css', import.meta.url), 'utf8');
    assert.match(CSSM, /\.volet-replier \{[^}]*width: 32px; height: 32px;[^}]*border-radius: 8px;/);
});
test('plus de fausse miniature : l\'exercice tourne pour de vrai dans le volet', () => {
    const v = B.slice(B.indexOf('function voletApercuHtml('), B.indexOf('function voletOuvert('));
    assert.ok(!/class="volet-ecran">\s*<span class="volet-ecran-titre"/.test(v));
    assert.match(v, /<div class="vap-vivant" data-vap-cle=/);
});

test('« DONNER » ET SA FLÈCHE : un seul bouton, quel que soit le style (remarque 302)', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), css = readFileSync(new URL('../css/modules.css', import.meta.url), 'utf8');
    const i = html.indexOf('class="donner-duo"'), a = html.indexOf('id="btn-donner-classe"'), b = html.indexOf('id="btn-donner-plus"');
    assert.ok(i > 0 && i < a && a < b && !/<\/span>\s*<\/span>/.test(html.slice(a, b)), 'les deux moitiés sont dans la même boîte');
    // Un identifiant, sinon la règle d'un style ([data-style] .toolbar-icon-btn) arrondit la jointure.
    assert.match(css, /#btn-donner-plus\.donner-fleche \{[^}]*border-top-left-radius: 0; border-bottom-left-radius: 0/);
});
