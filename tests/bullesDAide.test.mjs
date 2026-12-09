// LES BULLES D'AIDE SE LISENT D'UN REGARD — remarque 140.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, capture à l'appui : « pb de recouvrement. Et de manière générale, au
// niveau des aides. Ca fait des gros blocs illisibles. Il faudrait revoir le
// texte et la pagination. »
//
// TROIS RÈGLES :
//   1. UNE BULLE LONGUE SE MET EN PAGE : tête en gras, paragraphes, puces —
//      dans les DEUX bulles du logiciel (boutons, et « ? » des réglages) ;
//   2. AUCUN TEXTE DE BULLE N'EST UN BLOC NI UN CRI (tools/bullesDAide.mjs :
//      plus de 220 signes d'un seul tenant, ou des capitales qui crient) ;
//   3. LA BULLE NE RECOUVRE PAS CE QU'ELLE ANNONCE : jamais sur un bouton dont
//      le menu est ouvert, et au focus seulement s'il vient du clavier.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { decouperBulle, BULLE_COURTE, typographie } from '../js/ui/miseEnPageBulle.js';
import { inventaire } from '../tools/bullesDAide.mjs';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('un nom reste un nom ; un texte long a une tête, des paragraphes et des puces', () => {
    const court = decouperBulle('Réglages : chapitres, accès aux jeux, données');
    assert.equal(court.longue, false, 'le nom d\'une icône ne devient pas un document');
    // (Les espaces insécables du français se comparent comme des espaces.)
    const brut = decouperBulle('Séance en cours chez 6B.\n\n· Ajouter : ça arrive.\n· Retirer :\n  rien ne bouge.\n\nUne dernière phrase.');
    const long = JSON.parse(JSON.stringify(brut).replace(/\u00a0/g, ' '));
    assert.equal(long.longue, true);
    assert.equal(long.tete, 'Séance en cours chez 6B.');
    assert.deepEqual(long.blocs, [
        { puces: ['Ajouter : ça arrive.', 'Retirer : rien ne bouge.'] },
        { texte: 'Une dernière phrase.' }
    ]);
    // ET L'ON NE COUPE PAS « La classe → « » | « dispenser… » (mesuré sur la
    // bulle de la séance en cours) : insécables après « et avant » : ; ! ?
    assert.equal(typographie('→ « dispenser » : oui ; non !'), '→ «\u00a0dispenser\u00a0»\u00a0: oui\u00a0; non\u00a0!');
    // Un texte d'un seul tenant n'a pas de tête qu'on devinerait mal : il
    // reste un paragraphe, aligné à gauche.
    const bloc = decouperBulle('x'.repeat(BULLE_COURTE + 5));
    assert.equal(bloc.longue, true);
    assert.equal(bloc.tete, '');
    assert.equal(bloc.blocs.length, 1);
});

test('les deux bulles du logiciel passent par la même mise en page, sans HTML', () => {
    const IB = sansCommentaires(lire('js/ui/infobulle.js'));
    assert.match(IB, /mettreEnPageBulle\(bulle, texte, 'infobulle--longue'\)/);
    assert.ok(!/bulle\.textContent = texte/.test(IB), 'un seul textContent ramène le bloc centré');
    const CFG = sansCommentaires(lire('js/games/configUI.js'));
    assert.match(CFG, /mettreEnPageBulle\(el, texte, 'cfg-tip--longue'\)/);
    // DES NŒUDS, JAMAIS DU BALISAGE : un texte de bulle porte parfois un nom.
    const MP = sansCommentaires(lire('js/ui/miseEnPageBulle.js'));
    assert.ok(!/innerHTML/.test(MP), 'un texte de bulle ne doit jamais devenir du HTML');
    // ET LA BULLE LONGUE SE LIT À GAUCHE, EN GRAISSE NORMALE.
    const CSS = lire('css/modules.css');
    assert.match(CSS, /\.infobulle--longue, \.cfg-tip--longue \{\s*text-align: left; font-weight: 500;/);
});

test('aucun texte de bulle n\'est un bloc, ni un cri', () => {
    const aRevoir = inventaire().filter(t => t.aRevoir)
        .map(t => `${t.fichier}:${t.ligne} (${t.longueur} signes${t.crie ? ', capitales' : ''})`);
    assert.deepEqual(aRevoir, [],
        'réécrire : une ligne de tête, une ligne vide, puis l\'essentiel en puces « · » — node tools/bullesDAide.mjs');
});

test('la bulle ne recouvre pas le menu qu\'elle annonce', () => {
    const IB = sansCommentaires(lire('js/ui/infobulle.js'));
    const i = IB.indexOf('function montrer(el) {');
    const montrer = IB.slice(i, IB.indexOf('\n}', i));
    assert.match(montrer, /if \(el\.getAttribute\('aria-expanded'\) === 'true'\) return;/,
        'la bulle reviendrait par-dessus le menu ouvert au moindre mouvement de souris');
    assert.match(IB, /clavier = e\.target\.matches\(':focus-visible'\)/,
        'un clic de souris donne le focus : la bulle s\'ouvrirait sans délai après le clic');
    // LE MENU « Réglages » VIT DANS <body> : posé dans la barre, une pile plus
    // basse que la colonne des parcours le coupait.
    const B = sansCommentaires(lire('js/ui/builder.js'));
    assert.match(B, /if \(menu\.parentElement !== document\.body\) document\.body\.appendChild\(menu\);/);
});
