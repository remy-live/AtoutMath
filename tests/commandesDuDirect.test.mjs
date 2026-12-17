// LES COMMANDES DE « LE DIRECT » : UN BOUTON PLEIN, DEUX INTERRUPTEURS, ET UNE
// COLONNE QUAND L'ÉCRAN EST LARGE.
//
// RÉMY, capture de la barre : « tu pourrais me maquette différents design pour
// cette partie. Qqch me dérange ». Devant les maquettes, il a retenu A (un
// bandeau, les états en interrupteurs) et C (une colonne à côté des élèves) :
// les mêmes commandes, couchées ou debout selon la place.
//
// MESURÉ AVANT (`tools/sondeCommandesDuDirect.mjs`, 1440 × 900) : treize
// boutons dont AUCUN ne se détachait, une barre de 175 px de haut au-dessus de
// la liste, le premier élève à 497 px. Après : un bouton plein, le premier
// élève à 318 px.
//
// La sonde ouvre l'écran ; ces épreuves gardent ce qui casserait sans bruit.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JS = sansCommentaires(readFileSync(new URL('../js/ui/espaceClasses.js', import.meta.url), 'utf8'));
const CSS = readFileSync(new URL('../css/ui.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Le corps d'une fonction, de son nom à la suivante. */
const corpsDe = (nom, suivante) => {
    const a = JS.indexOf(`function ${nom}(`);
    const b = JS.indexOf(suivante, a + 1);
    assert.ok(a > 0 && b > a, `la fonction « ${nom} » a disparu`);
    return JS.slice(a, b);
};

test('UN SEUL BOUTON QUI SE DÉTACHE DANS LE BANDEAU, ET C\'EST LA PAUSE', () => {
    // Le direct simplifié (remarque 208) : quatre gestes dans le bandeau, la
    // pause seule en couleur pleine.
    const barre = corpsDe('barrePiloteHtml', 'function toutEstOuvert');
    assert.equal((barre.match(/dir-geste--pause/g) || []).length, 1, 'la pause doit être seule à se détacher');
    assert.match(barre, /dir-geste dir-geste--pause[\s\S]{0,120}data-pause-classe=/, 'le bouton qui se détache n\'est plus la pause');
    const gestes = barre.slice(barre.indexOf('<div class="dir-bande-gestes">'), barre.indexOf('${pastillesDEtat('));
    const n = (gestes.match(/<button /g) || []).length;
    assert.equal(n, 4, `le bandeau porte ${n} boutons : la pause, un mot, les jeux, les outils`);
});

test('LE CATALOGUE ET LES ÉTAPES DISENT LEUR ÉTAT, et le catalogue bascule sur place', () => {
    // DEPUIS LA REMARQUE 214, l'état ordinaire n'a plus de pastille : il se lit
    // dans « Outils ▾ » (`etatsDuMenu`), toujours, ouvert comme fermé.
    const menu = corpsDe('etatsDuMenu', 'function barrePiloteHtml');
    // SON NOM DIT UN ÉTAT, PAS UNE ACTION : « Le catalogue · ouvert / fermé ».
    assert.match(menu, /Le catalogue\$\{vif\(info\.locked \? 'fermé' : 'ouvert'\)\}/);
    assert.ok(!/Rouvrir le catalogue|Fermer le catalogue/.test(menu));
    assert.match(menu, /data-pause="\$\{info\.locked \? '0' : '1'\}" aria-pressed=/,
        'sans aria-pressed, l\'état ne se lit ni ne s\'entend');
    assert.match(menu, /dans l\\'ordre/);
    // FERMÉ, IL SE VOIT AUSSI SANS RIEN OUVRIR, et se rouvre d'un clic.
    const pastilles = corpsDe('pastillesDEtat', 'function etatsDuMenu');
    assert.match(pastilles, /data-pause="0" aria-pressed="true"[\s\S]{0,200}Catalogue fermé/);
    // « TOUT OUVRIR » GARDE SES DEUX INTERRUPTEURS, dans le panneau des étapes.
    const tout = corpsDe('boutonToutOuvrir', 'function outilMaison');
    const bascules = [...tout.matchAll(/<button[^>]*class="[^"]*ec-bascule[\s\S]*?>/g)].map(m => m[0]);
    assert.equal(bascules.length, 2, 'les deux états de « tout ouvrir »');
    for (const b of bascules) assert.match(b, /aria-pressed="[\s\S]*data-tout-ouvrir=|data-tout-ouvrir=[\s\S]*aria-pressed="/);
    assert.match(CSS, /\.ec-bascule\[aria-pressed="true"\] \.ec-bascule-i::after \{ left: 16px; \}/);
});

test('LES OUTILS SE NOMMENT, SANS IMAGE', () => {
    const table = JS.slice(JS.indexOf('const OUTILS_DE_LHEURE = ['), JS.indexOf('function barrePiloteHtml'));
    const titres = [...table.matchAll(/titre: \([^)]*\) => [`']([^`'$<]*)/g)].map(m => m[1]);
    // SEPT DEPUIS LE 14 DÉCEMBRE : les cinq jeux sont rangés sous « Jeux de
    // classe » (remarque 173).
    assert.ok(titres.length >= 7, `${titres.length} titres lus seulement`);
    for (const t of titres) {
        assert.match(t, /^[A-ZÀ-Ý]/, `le titre « ${t} » ne commence pas par une lettre`);
    }
});

test('SUR UN GRAND ÉCRAN, LA BARRE EST UNE COLONNE — en lignes seulement', () => {
    const a = CSS.indexOf('@media (min-width: 1180px) {\n    .ec-direct:not(.ec-direct--tuiles) {');
    assert.ok(a > 0, 'le bloc de la colonne a disparu de css/ui.css');
    const bloc = CSS.slice(a, CSS.indexOf('\n}\n', a));
    assert.match(bloc, /grid-template-columns: minmax\(0, 1fr\) \d+px;/);
    assert.match(bloc, /> \.ec-pilote \{[^}]*grid-column: 2;[^}]*position: sticky;/s,
        'la colonne doit rester à l\'écran quand la liste défile');
    // EN TUILES, LA BARRE EST EN BAS, et elle y reste : chaque règle de la
    // colonne exclut cette forme.
    const regles = bloc.split('\n').filter(l => /\{/.test(l) && !/^@media/.test(l.trim()));
    assert.ok(regles.length >= 10);
    for (const r of regles) {
        assert.ok(r.trim().startsWith('.ec-direct:not(.ec-direct--tuiles)'), `sans l'exclusion des tuiles : ${r.trim().slice(0, 70)}`);
    }
});

test('DANS LA COLONNE, LES OUTILS SONT SUR DEUX COLONNES ET LE PANNEAU EST UNE GRILLE', () => {
    // RÉMY, capture d'une vraie classe en v1289 : « sur grand écran la partie
    // droite est trop petite et regarde comment c'est moche à droite. On
    // pourrait réduire à gauche et réorganiser à droite. »
    //
    // MESURÉ dans 300 px : les huit réglages du défi sur sept lignes, à six
    // largeurs ; neuf outils l'un sous l'autre, et le panneau sous l'écran.
    // Après, dans 400 px : deux largeurs, six lignes, le panneau sous les yeux.
    const a = CSS.indexOf('@media (min-width: 1180px) {');
    const bloc = CSS.slice(a, CSS.indexOf('\n}\n', a));
    const dit = (selecteur) => {
        const m = bloc.match(new RegExp(`${selecteur.replace(/[.\\-]/g, '\\$&')} \\{([^}]*)\\}`));
        assert.ok(m, `« ${selecteur} » introuvable dans le bloc de la colonne`);
        return m[1].replace(/\s+/g, ' ');
    };
    assert.match(bloc, /grid-template-columns: minmax\(0, 1fr\) 400px;/, 'la colonne des commandes fait 400 px');
    assert.match(dit('.ec-pilote-onglets'), /display: grid; grid-template-columns: 1fr 1fr;/, 'les outils ne sont plus sur deux colonnes');
    assert.match(dit('.ec-pilote-onglet--actif'), /box-shadow: inset 3px 0 0 var\(--primary\)/, 'l\'outil ouvert ne se marque plus');
    // LE PANNEAU : deux colonnes ÉGALES, et chaque commande y prend toute sa case.
    assert.match(dit('.ec-pilote-panneau .ec-pilote-cadre'), /grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\);/);
    assert.match(bloc, /\.ec-pilote-cadre > \.ec-pilote-btn \{ width: 100%; \}/);
});
