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

test('UN SEUL BOUTON PLEIN DANS LA BARRE, ET C\'EST LA PAUSE', () => {
    const rangee = corpsDe('rangeeDuHaut', 'function outilMaison');
    const pleins = rangee.match(/<button[^>]*ec-pilote-btn--plein[\s\S]*?>/g) || [];
    assert.equal(pleins.length, 1, 'la rangée du haut doit porter un bouton plein, un seul');
    assert.match(pleins[0], /data-pause-classe=/, 'le bouton plein n\'est pas la pause');
    // Et nulle part ailleurs dans la barre : un second bouton plein, et la
    // pause redevient un bouton parmi d'autres.
    const barre = JS.slice(JS.indexOf('const OUTILS_DE_LHEURE = ['), JS.indexOf('function outilMaison'));
    assert.equal((barre.match(/ec-pilote-btn--plein/g) || []).length, 1);
});

test('LE CATALOGUE ET « TOUT OUVRIR » SONT DES INTERRUPTEURS, qui disent leur état', () => {
    const rangee = corpsDe('rangeeDuHaut', 'function outilMaison');
    const tout = corpsDe('boutonToutOuvrir', 'function rangeeDuHaut');
    const bascules = [...(rangee + tout).matchAll(/<button[^>]*class="[^"]*ec-bascule[\s\S]*?>/g)].map(m => m[0]);
    assert.equal(bascules.length, 3, 'le catalogue, et les deux états de « tout ouvrir »');
    for (const b of bascules) {
        assert.match(b, /aria-pressed="/, `sans aria-pressed, l'état ne se lit ni ne s'entend : ${b.slice(0, 70)}`);
        assert.match(b, /data-pause=|data-tout-ouvrir=/, 'un interrupteur garde son crochet');
    }
    // SON NOM NE CHANGE PLUS : « Catalogue fermé », allumé ou éteint. C'était
    // « Fermer le catalogue » puis « Rouvrir le catalogue » — une action, qui
    // changeait de verbe, pour dire un état.
    assert.match(rangee, /<\/i>Catalogue fermé/);
    assert.ok(!/Rouvrir le catalogue|Fermer le catalogue/.test(rangee));
    // La pastille qui glisse est dessinée par la feuille de style.
    assert.match(CSS, /\.ec-bascule\[aria-pressed="true"\] \.ec-bascule-i::after \{ left: 16px; \}/);
});

test('LES OUTILS SE NOMMENT, SANS IMAGE', () => {
    const table = JS.slice(JS.indexOf('const OUTILS_DE_LHEURE = ['), JS.indexOf('function barrePiloteHtml'));
    const titres = [...table.matchAll(/titre: \([^)]*\) => [`']([^`'$<]*)/g)].map(m => m[1]);
    assert.ok(titres.length >= 9, `${titres.length} titres lus seulement`);
    for (const t of titres) {
        assert.match(t, /^[A-ZÀ-Ý]/, `le titre « ${t} » ne commence pas par une lettre`);
    }
});

test('SUR UN GRAND ÉCRAN, LA BARRE EST UNE COLONNE — en lignes seulement', () => {
    const a = CSS.indexOf('@media (min-width: 1180px) {\n    .ec-direct:not(.ec-direct--tuiles) {');
    assert.ok(a > 0, 'le bloc de la colonne a disparu de css/ui.css');
    const bloc = CSS.slice(a, CSS.indexOf('\n}\n', a));
    assert.match(bloc, /grid-template-columns: minmax\(0, 1fr\) 300px;/);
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

test('LA COLONNE ET LE TÉLÉPHONE DESSINENT LA LISTE DES OUTILS DE LA MÊME FAÇON', () => {
    // Une colonne de 300 px est un téléphone posé à côté de la liste. Les deux
    // blocs écrivent donc les mêmes déclarations à deux endroits — et deux
    // endroits dérivent. On compare ce qu'ils disent des trois mêmes objets.
    // (Une expression, et non un texte exact : entre l'accolade et la première
    // règle il y avait un commentaire, dont il reste les lignes blanches.)
    const debutTel = CSS.search(/@media \(max-width: 560px\) \{\s*\.ec-pilote > \.ec-pilote-rangee/);
    assert.ok(debutTel > 0, 'le bloc du téléphone a disparu de css/ui.css');
    const tel = CSS.slice(debutTel);
    const col = CSS.slice(CSS.indexOf('@media (min-width: 1180px) {\n    .ec-direct:not(.ec-direct--tuiles) {'));
    const dit = (bloc, selecteur) => {
        const m = bloc.match(new RegExp(`${selecteur.replace(/[.\\-]/g, '\\$&')} \\{([^}]*)\\}`));
        assert.ok(m, `« ${selecteur} » introuvable`);
        return m[1].split(';').map(d => d.trim().replace(/\s+/g, ' ')).filter(Boolean);
    };
    for (const [objet, communes] of [
        ['.ec-pilote-onglets', ['flex-direction: column', 'align-items: stretch', 'border-radius: 10px', 'overflow: hidden']],
        ['.ec-pilote-onglet', ['width: 100%', 'justify-content: space-between', 'text-align: left', 'white-space: normal']],
        ['.ec-pilote-onglet--actif', ['margin-bottom: 0', 'box-shadow: inset 3px 0 0 var(--primary)']]
    ]) {
        const t = dit(tel, objet).join(' ; '), c = dit(col, objet).join(' ; ');
        for (const d of communes) {
            assert.ok(t.includes(d), `téléphone, ${objet} : « ${d} » manque`);
            assert.ok(c.includes(d), `colonne, ${objet} : « ${d} » manque — elle ne suit plus le téléphone`);
        }
    }
});
