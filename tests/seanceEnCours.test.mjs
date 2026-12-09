// « DONNÉ À 6e B » — le câblage du badge, à chaque commit.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « comment complète-t-on une séance en cours du coup ? »
//
// On la complète dans Préparer, en ajoutant un exercice à la fin du parcours.
// Depuis `complementDeSeance`, l'ajout arrive vraiment aux élèves — y compris
// à ceux qui ont déjà commencé. Rien ne le disait, et c'est pire qu'une
// fonction manquante : celui qui l'ignore ne s'en sert pas, et celui qui
// retouche sans le savoir change le travail d'une classe en pleine heure.
//
// CE QUE CETTE ÉPREUVE GARDE : que le badge existe, qu'il soit rempli aux
// TROIS moments où la réponse peut changer, et surtout que son infobulle dise
// la règle ASYMÉTRIQUE — ajouter arrive, retirer n'arrive pas. C'est la phrase
// qui évite une mauvaise surprise en classe, et c'est exactement le genre de
// phrase qu'une réécriture emporte sans le faire exprès.
//
// La mesure au navigateur est dans `tools/seanceEnCours.mjs` : elle seule voit
// un badge resté à zéro pixel ou arrivé trop tard.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('LE BADGE EXISTE DANS LA PAGE, ET IL EST CACHÉ AU DÉPART', () => {
    const html = lire('index.html');
    assert.match(html, /<span id="path-donne" class="path-donne" hidden><\/span>/,
        'caché : sur un brouillon il n\'a rien à dire');
    // Et il est DANS le bandeau, à côté de « Enregistré 14:32 » — ailleurs,
    // personne ne le verrait au moment où il sert. On borne la recherche à la
    // fin du bandeau : chercher dans tout le fichier le trouverait où qu'il
    // soit, et l'épreuve ne garderait plus sa place.
    const debut = html.indexOf('class="path-bandeau"');
    const bandeau = html.slice(debut, html.indexOf('id="path-container"', debut));
    assert.ok(bandeau.includes('id="path-donne"'),
        'le badge vit dans le bandeau, à côté de « Enregistré »');
    assert.ok(bandeau.indexOf('id="path-etat"') < bandeau.indexOf('id="path-donne"'),
        'et après lui : on lit d\'abord que c\'est enregistré');
});

test('IL SE REMPLIT AUX TROIS MOMENTS OÙ LA RÉPONSE PEUT CHANGER', () => {
    const src = lire('js/ui/builder.js');
    // 1 — à l'ouverture d'un parcours : c'est un autre parcours, donc une
    //     autre réponse, et l'ancien badge resterait affiché sur le nouveau.
    assert.match(src, /state\.currentPath = normalizePath\(p\.data, p\.name\);\n\s*\/\//);
    assert.match(src, /demanderLAuditoire\(true\);/);
    // 2 — après chaque enregistrement : le badge survit aux redessins.
    // ON LIT LA FONCTION, PAS UNE FENÊTRE DE CARACTÈRES : la garde « rien n'a
    // changé » (26 novembre) a repoussé la fin de `autoSavePath` au-delà de
    // 2 000 caractères, et l'épreuve tombait sur du code sain. Les DEUX sorties
    // — enregistré, ou inchangé — redemandent l'auditoire.
    const debutSave = src.indexOf('export function autoSavePath');
    const apresSave = src.slice(debutSave, src.indexOf('\n}\n', debutSave));
    assert.match(apresSave, /direLEtat\(new Date\(\)\);\n[\s\S]{0,200}demanderLAuditoire\(\);/);
    assert.match(apresSave, /direLEtat\(new Date\(range\.timestamp \|\| Date\.now\(\)\)\);\s*demanderLAuditoire\(\);\s*return;/,
        'un parcours inchangé doit garder son badge aussi');
    // 3 — en refermant le panneau des classes, où l'on coche et décoche :
    //     garder la réponse d'avant ferait un badge qui contredit le geste
    //     qu'on vient de faire, dans la même seconde.
    assert.match(src, /ouvrirPanneauClasses\(state\.currentPath, \(\) => \{[\s\S]{0,200}demanderLAuditoire\(true\);/);
});

test('ET L\'INFOBULLE DIT LA RÈGLE ASYMÉTRIQUE', () => {
    // C'EST LA PHRASE QUI ÉVITE UNE MAUVAISE SURPRISE EN CLASSE. Ajouter
    // arrive ; retirer n'arrive pas. Sans elle, le professeur retire une étape,
    // ne voit rien bouger chez ses élèves, et croit que le logiciel est cassé.
    // ON CHERCHE DEPUIS LA FONCTION DU BADGE, et non depuis le début du
    // fichier : `builder.js` pose trois infobulles, et `indexOf('el.title')`
    // tombait sur celle de la durée estimée — l'épreuve échouait en désignant
    // un texte qui n'a rien à voir.
    const src = lire('js/ui/builder.js');
    const fonction = src.indexOf('function direLAuditoire');
    assert.ok(fonction > 0, 'la fonction du badge existe');
    // LA TRANCHE EST LARGE : l'infobulle a grandi le jour où l'on y a ajouté
    // ce qui arrive à l'élève qui n'a pas encore ouvert la séance, et une
    // tranche de neuf cents caractères coupait avant la fin.
    const bulle = src.slice(src.indexOf('el.title = ', fonction),
                            src.indexOf('el.title = ', fonction) + 5200);
    // REMARQUE 140 : la bulle est réécrite en tête et en puces, sans
    // capitales. Les trois règles restent, et c'est elles qu'on garde.
    assert.match(bulle, /Ajouter un exercice à la fin : il leur arrive tout de suite/);
    // L'APOSTROPHE EST ÉCHAPPÉE DANS LA SOURCE : on cherche ce que le fichier
    // contient, pas ce que l'écran affiche.
    assert.match(bulle, /qui a déjà ouvert la séance garde ce qu\\?'il a vu/);
    // Et elle dit où aller pour enlever un exercice, puisque ce n'est pas ici.
    assert.match(bulle, /La classe → « dispenser toute la classe »/);
});

test('ET PAS DE BADGE QUI MENT QUAND LE SERVEUR NE RÉPOND PAS', () => {
    // « Donné à personne » sur une séance en cours serait pire que rien : le
    // professeur retoucherait en croyant que cela n'atteint personne.
    const src = lire('js/ui/builder.js');
    const attrape = src.slice(src.indexOf('async function demanderLAuditoire'));
    assert.match(attrape.slice(0, 1200),
        /catch \(e\) \{[\s\S]{0,400}auditoire = \{ id: null, classes: \[\], eleves: \[\] \};/,
        'en cas d\'échec on efface le badge plutôt que d\'en afficher un faux');
});

// ──────────────── UN SEUL ÉCRAN POUR ENTRER DANS SA SÉANCE ──────────────────

test('ON N\'OUVRE PAS LA SÉANCE SUR LA CARTE QUAND ON VIENT DÉJÀ DE LA CARTE', () => {
    // ─────────────────────────────────────────────────────────────────────
    // RÉMY : « quand l'élève ouvre sa session, et qu'on a imposé une séance,
    // il y a deux mouvements, le premier clic sur un écran joli qui prend
    // presque tout l'espace et après quand on clique on arrive sur le
    // parcours, tu comprends ? »
    //
    // LES DEUX ÉCRANS MONTRAIENT LA MÊME CHOSE. L'accueil (`ui/pathView.js`)
    // dessine la carte entière — le nom de la séance, la règle du jeu,
    // « C'est ici ! » sur la prochaine étape — avec un bouton « Commencer ma
    // séance ». Le meneur, en démarrant, redessinait AUSSITÔT cette même carte
    // avec un bouton « Continuer ». Deux clics, deux fois la même image.
    //
    // POURQUOI CETTE ÉPREUVE PLUTÔT QU'UNE AUTRE : le défaut n'est dans AUCUN
    // des deux écrans, il est dans leur SUCCESSION — et une succession écrite
    // à deux endroits éloignés se recolle au premier refactor qui ne la voit
    // pas. On garde donc le fil : le bouton passe le drapeau, le meneur le lit.
    const seance = lire('js/ui/maSeance.js');
    assert.match(seance, /sansCarteDOuverture: true/,
        'le bouton « Commencer ma séance » ne dit plus d\'où l\'on vient');
    const runner = lire('js/core/runner.js');
    assert.match(runner, /this\.sansCarteDOuverture = !!cfg\.sansCarteDOuverture;/,
        'le meneur n\'écoute plus ce que le bouton lui dit');
    assert.match(runner,
        /this\.avecCarte && !\(this\.sansCarteDOuverture && !this\.policy\.ordreLibre\)/,
        'la carte d\'ouverture se remontrerait par-dessus celle de l\'accueil');
});

test('MAIS L\'ORDRE LIBRE GARDE SA CARTE D\'OUVERTURE, ET IL LE FAUT', () => {
    // C'est là que l'élève CHOISIT par où il commence. Sans elle, le logiciel
    // choisirait à sa place une séance dont tout l'intérêt est qu'il
    // choisisse — l'accueil, lui, ne fait que MONTRER la carte.
    //
    // ET C'EST LE TÉMOIN DE L'ÉPREUVE PRÉCÉDENTE : sans cette ligne, supprimer
    // la carte d'ouverture PARTOUT ferait passer l'autre au vert.
    const runner = lire('js/core/runner.js');
    assert.match(runner, /!this\.policy\.ordreLibre/,
        'une séance à ordre libre démarrerait sans laisser choisir');
    // ET LA CARTE ENTRE LES ÉTAPES RESTE : c'est le seul endroit d'où l'on
    // prend une étape facultative ou un jeu de récompense gagné.
    assert.match(runner, /async showPathMap\(\)/);
    assert.match(runner, /this\.showPathMap\(\)/);
});

test('LE BADGE DIT LA RÈGLE ENTIÈRE, Y COMPRIS CE QUI FAIT DIVERGER DEUX ÉLÈVES', () => {
    // ─────────────────────────────────────────────────────────────────────
    // RÉMY : « si je modifie une séance dans les parcours, le parcours se
    // modifie aussi sur la séance en cours ? »
    //
    // MESURÉ (tools/seanceQuiBouge.mjs), et la réponse est en trois morceaux :
    //
    //   · AJOUTER à la fin descend chez les élèves qui ont déjà la séance ;
    //   · RERÉGLER une étape déjà donnée ne les atteint pas — `complementDeSeance`
    //     le refuse, pour que leur bilan ne désigne pas une étape qu'ils n'ont
    //     jamais vue sous cette forme ;
    //   · MAIS un camarade qui se connecte APRÈS reçoit, lui, la version
    //     modifiée. Mesuré : 4 questions chez l'un, 20 chez l'autre, même
    //     classe, même séance, et rien ne le disait.
    //
    // LE TROISIÈME MORCEAU EST CELUI QUI MANQUAIT À L'INFOBULLE, et c'est le
    // seul des trois qui soit dangereux. Tant que le serveur n'arbitre pas, le
    // remède est de le DIRE avant le geste. Cette épreuve garde la phrase :
    // elle est facile à perdre en réécrivant un texte d'aide.
    const b = lire('js/ui/builder.js');
    // UNE TRANCHE, ET NON `indexOf('\n}')` : le corps de la fonction porte des
    // accolades fermantes en début de ligne, et la découpe s'arrêtait avant le
    // texte qu'on cherche — l'épreuve échouait sur une phrase présente.
    const corps = b.slice(b.indexOf('function direLAuditoire'),
        b.indexOf('function direLAuditoire') + 5200);
    assert.match(corps, /qui ne l\\?'a pas encore ouverte reçoit la version modifiée/,
        'le badge ne prévient plus que deux élèves peuvent diverger');
    assert.match(corps, /deux versions/);
    assert.match(corps, /redonner la séance/,
        'on ne dit plus comment s\'en sortir');
    // ET LA MOITIÉ UTILE EST SUR LE BADGE LUI-MÊME : une règle qui ne vit que
    // dans un `title` n'est lue par personne — surtout pas par un professeur
    // qui a la main sur le clavier.
    assert.match(corps, /on peut ajouter à la fin/,
        'le badge ne dit plus ce qu\'on a le droit de faire sans le survoler');
});
