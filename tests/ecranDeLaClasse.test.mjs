// L'ÉCRAN DE LA CLASSE — ce que ses cinq onglets doivent garder.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, en une fois, capture à l'appui :
//
//   « mets des onglets c'est pas terrible et un onglet aussi avec la liste de
//     classe. J'ai du mal à voir la différence avec les murs et le direct.
//     Et aussi la séance en cours, mets le fond d'une autre couleur.
//     Et pour les bilans, propose des onglets, fais le au parcours, de manière
//     globale, une conseil pour chaque élève. »
//
// Quatre règles en sont sorties, et chacune se perd en une ligne :
//
//   · un seul outil de l'heure ouvert à la fois ;
//   · la liste de la classe se lit SANS quitter le direct ;
//   · chaque onglet dit ce qu'il est — le direct et le mur montrent la même
//     classe à la même seconde, et rien ne disait pour quoi faire ;
//   · la séance en cours se voit à son FOND, pas à un filet de quatre pixels ;
//   · les bilans se lisent en trois onglets, dont les conseils.
//
// ── POURQUOI DES ÉPREUVES DE SOURCE ───────────────────────────────────────
//
// Cet écran ne se monte que dans un navigateur, en professeur, sur une classe
// qui a des élèves. Ce qui se vérifie ici est ce qui se lit ; les mesures, elles,
// se refont à la sonde (`tools/tmp/pilote2.mjs` et `tools/tmp/bilans.mjs`), qui
// donnent la hauteur de la barre, l'alignement des champs en pixels et la
// couleur réellement peinte.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireFeuille, corpsDeLaRegle, valeurDe } from './aidesCss.mjs';

const SOURCE = 'js/ui/espaceClasses.js';
const source = lireFeuille(SOURCE);
const feuille = lireFeuille('css/ui.css');

test('LES OUTILS DE L\'HEURE SONT DE VRAIS ONGLETS', () => {
    // RÉMY, deux fois. D'abord « mets des onglets c'est pas terrible », puis,
    // devant les pastilles dépliantes qui avaient suivi : « là ce sont des
    // boutons qui ouvrent ou ferment pas terrible ca fait un peu désorganié ».
    //
    // CE QUI CLOCHAIT : la pastille ouverte prenait toute la largeur et
    // poussait les six autres sur la ligne suivante. La rangée changeait donc
    // de forme à chaque clic. Mesuré après la correction : la rangée d'onglets
    // reste au même pixel (437, hauteur 53) qu'on ouvre le défi, le chrono ou
    // rien du tout.
    //
    // DEPUIS LE DIRECT SIMPLIFIÉ (remarque 208) : les onglets sont rangés dans
    // le menu « Outils ▾ » — mêmes clés, même panneau unique, qui se referme
    // d'une croix. Rémy : « Je veux du très simple ».
    assert.match(source, /<div class="dir-menu" role="menu" hidden>\$\{gestesDuTelephone\(onglet\)\}\$\{etatsDuMenu\(info, onglet\)\}\$\{menu\}<\/div>/,
        'le menu des outils a disparu');
    assert.match(source, /class="ec-pilote-panneau" role="region"/,
        'le panneau unique a disparu : les outils se rouvrent chacun chez soi');
    assert.match(source, /data-outil-fermer aria-label="Fermer ce panneau"/,
        'le panneau ouvert ne se referme plus');
    assert.doesNotMatch(source, /<details class="ec-pilote-outil/,
        'les pastilles dépliantes sont revenues');
    // HUIT OUTILS, ET CHACUN SON CORPS : un onglet sans corps est un bouton
    // qui ne fait rien. C'ÉTAIT SEPT jusqu'au plateau des nombres, et ce
    // nombre-ci n'est pas une tatillonnerie : il est tombé le jour où j'ai
    // ajouté l'onglet, ce qui est exactement ce qu'on lui demande — la barre de
    // pilotage est l'écran que Rémy a le plus corrigé, et on ne lui ajoute pas
    // une commande sans s'en apercevoir.
    const table = source.slice(source.indexOf('const OUTILS_DE_LHEURE = ['),
        source.indexOf('function barrePiloteHtml'));
    const cles = (table.match(/cle: '([a-z]+)'/g) || [])
        .map(m => m.replace(/cle: '|'/g, ''));
    const corps = table.match(/corps: outil/g) || [];
    // ON NOMME LES ONGLETS PLUTÔT QUE DE LES COMPTER.
    //
    // La version d'avant disait « 9 outils au lieu de huit », ce qui est vrai
    // et inutile : il fallait rouvrir le fichier pour savoir LEQUEL était
    // arrivé. Deux fois en deux jours — le plateau, puis les jeux vifs. La
    // liste, elle, dit tout de suite ce qui a changé, et elle garde la même
    // chose : on n'ajoute pas une commande à la barre de pilotage sans s'en
    // apercevoir. C'est l'écran que Rémy a le plus corrigé.
    assert.deepEqual(cles,
        // « kart » : MultiKart, la course de la classe (1er décembre). Rémy :
        // « on pourrait jouer au multi kart à 15 ? ».
        // « star » : Star Multi, la mission de la classe (4 décembre). Rémy :
        // « intègre moi cela et permet le multi joueur, toujours sur du calcul ».
        // « jeux » : depuis le 14 décembre, le défi, le plateau, MultiKart,
        // Star Multi et les jeux vifs sont des cartes d'une galerie, derrière
        // un seul onglet. Rémy : « on pourrait même regrouper un peu ? », puis « B ».
        // « ligue » : la Ligue de la classe (15 décembre). Rémy : « je sens que
        // les élèves adorent s'affronter ». Un onglet À ELLE et non une carte
        // de la galerie : elle s'ouvre pour des semaines, elle ne se lance pas.
        ['maison', 'jeux', 'ligue', 'chrono', 'calc', 'bac', 'liste', 'tableau'],
        'la barre de pilotage a changé d\'onglets');
    assert.equal(corps.length, cles.length, 'un onglet n\'a pas de corps');
    // ET UN SECOND CLIC REFERME : c'est ce qui rend la barre à deux lignes
    // au-dessus de la liste des élèves, qui est ce qu'on vient regarder.
    //
    // LA BASCULE S'ÉCRIT EN DEUX TEMPS DEPUIS QUE LE TÉLÉPHONE EXISTE : il faut
    // savoir si l'on OUVRE pour aller voir le panneau (les sept commandes y
    // sont en colonne, et le panneau peut être six lignes plus bas). Le sens
    // n'a pas changé d'un cheveu — `ouvre` est faux quand on reclique la
    // commande déjà ouverte, et `vue.outil` retombe alors à `null`.
    // (Depuis la galerie des jeux, remarque 173, une CARTE ouvre toujours :
    // elle n'est pas un onglet, on ne la « reclique » pas pour refermer.)
    assert.match(source, /const ouvre = carte \|\| vue\.outil !== d\.outil;\s*\n\s*vue\.outil = ouvre \? d\.outil : null;/,
        'l\'onglet ouvert ne se referme plus : la barre reste dépliée');
});

test('LA LISTE DE LA CLASSE SE LIT SANS QUITTER LE DIRECT', () => {
    // RÉMY : « et un onglet aussi avec la liste de classe ». Ce qu'on y cherche
    // en plein cours est LE CODE d'un élève qui n'arrive pas à entrer, pendant
    // que les vingt-neuf autres travaillent — aller le chercher dans « Les
    // élèves » coûte de perdre les vingt-neuf de vue.
    // L'APPEL, PAS LA DÉFINITION : `/listeDePoche\(\)/` trouvait `function
    // listeDePoche()` et restait verte alors que la barre ne l'appelait plus.
    assert.match(source, /\$\{listeDePoche\(\)\}/,
        'la barre n\'appelle plus la liste de poche');
    const corps = source.slice(source.indexOf('function listeDePoche'),
        source.indexOf('function aQuiLaCalculatrice'));
    for (const quoi of ['join_code', 'e.login', 'e.code', 'estEnLigne']) {
        assert.ok(corps.includes(quoi),
            `la liste de poche ne montre plus « ${quoi} » : c'est pourtant ce qu'on y cherche`);
    }
});

test('CHAQUE ÉCRAN DE LA CLASSE DIT CE QU\'IL EST', () => {
    // RÉMY : « J'ai du mal à voir la différence avec les murs et le direct ».
    // Les deux montrent la même classe à la même seconde ; ce sont deux
    // POSTURES — assis avec les commandes, debout du fond de la salle.
    const dit = source.slice(source.indexOf('const DIT_ONGLET'),
        source.indexOf('// --- Onglet « Le direct »'));
    for (const cle of ['direct', 'seances', 'liste', 'bilans']) {
        assert.ok(new RegExp(`${cle}:`).test(dit), `l'onglet « ${cle} » ne dit plus ce qu'il est`);
    }
    assert.match(source, /class="ec-onglet-dit"/, 'la phrase n\'est plus affichée');
});

test('LE MUR EST UNE FORME DU DIRECT, ET NON UN ÉCRAN DE PLUS', () => {
    // RÉMY, deux fois : « J'ai du mal à voir la différence avec les murs et le
    // direct », puis « j'ai l'impression le direct et le mur font la même
    // chose mais présenté différement ».
    //
    // IL A RAISON : c'est la même classe, la même seconde, les mêmes données —
    // seule la forme change. J'avais d'abord répondu par une PHRASE sous
    // l'onglet, ce qui revenait à expliquer une distinction au lieu de la
    // supprimer. Deux onglets pour cela, c'est une question de plus à se poser
    // chaque fois qu'on ouvre l'écran.
    assert.doesNotMatch(source, /\$\{onglet\('mur'/,
        'l\'onglet « Le mur » est revenu : c\'est le même écran que le direct');
    assert.match(source, /\{ cle: 'tuiles', mot: '▦ en tuiles'/,
        'l\'interrupteur « en tuiles » a disparu : le mur n\'est plus atteignable');
    // (Depuis la remarque 162, la GRILLE passe devant : `enGrille ? … : enTuiles ? murHtml() : …`.)
    assert.match(source, /enTuiles \? murHtml\(\) :/,
        'le direct ne sait plus se montrer en tuiles');
    // ET LE BATTEMENT NE SUIT PLUS QU'UN ÉCRAN.
    assert.doesNotMatch(source, /vue\.onglet === 'mur'/,
        'le battement cherche encore un onglet qui n\'existe plus');
});

test('LA SÉANCE EN COURS SE VOIT À SON FOND', () => {
    // RÉMY : « la séance en cours, mets le fond d'une autre couleur ». Elle ne
    // se distinguait que par un filet de quatre pixels à gauche — sur une liste
    // de quinze séances, cela ne se voit pas.
    const regle = corpsDeLaRegle(feuille, '.ec-seance--imposee', { ou: 'css/ui.css' });
    const fond = valeurDe(regle, 'background');
    assert.ok(fond, 'la séance en cours n\'a plus de fond : elle redevient une ligne comme les autres');
    // ET LES JETONS EXISTENT : un `color-mix` dont un nom est faux ne peint
    // RIEN, en silence. Ce dépôt a payé cette leçon trois fois.
    const base = lireFeuille('css/base.css');
    for (const m of fond.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
        assert.ok(base.includes(`${m[1]}:`),
            `la séance en cours peint avec « ${m[1] }», qui n'est déclaré nulle part : `
            + 'la règle sera ignorée en silence.');
    }
});

test('LES BILANS SE LISENT EN TROIS ONGLETS', () => {
    // RÉMY : « pour les bilans, propose des onglets, fais le au parcours, de
    // manière globale, une conseil pour chaque élève ».
    assert.match(source, /const SOUS_BILANS = \[/, 'les onglets des bilans ont disparu');
    for (const cle of ['ensemble', 'seance', 'conseils']) {
        assert.match(source, new RegExp(`'${cle}'`), `l'onglet « ${cle} » manque`);
    }
    // LE TABLEAU PAR SÉANCE N'EST PLUS DERRIÈRE UN INTERRUPTEUR : il vivait
    // replié en bas d'une page de deux écrans, et pour le voir il fallait
    // savoir qu'il existait.
    assert.doesNotMatch(source, /data-detail-bilan/,
        'le tableau par séance est reparti derrière son interrupteur');
    // ET LE PAPIER SUIT L'ONGLET QU'ON LIT.
    assert.match(source, /vue\.sousBilan === 'seance' \? seanceDuDetail\(\) : null/,
        'le PDF ne suit plus l\'onglet ouvert');
    // LES CONSEILS VIENNENT DU NOYAU, avec leur rang.
    assert.match(source, /conseilDuRapport\(l\)/, 'les conseils ne viennent plus du noyau');
    assert.match(source, /a\.rang - b\.rang/, 'les conseils ne sont plus rangés par urgence');
    // ET LES TROIS ONGLETS SONT BRANCHÉS : les fonctions peuvent toutes
    // exister sans qu'aucune ne soit appelée.
    assert.match(source, /quel === 'seance'\) return barre \+ detailParExerciceHtml/,
        'l\'onglet « Par séance » ne mène plus au tableau');
    assert.match(source, /quel === 'conseils'\) return barre \+ conseilsHtml/,
        'l\'onglet « Conseils » ne mène plus aux conseils');
});

test('L\'EN-TÊTE DU DIRECT TIENT SUR UNE LIGNE', () => {
    // RÉMY : « Je trouve que la partie classe avec direct séance et autre est
    // fouillis ». MESURÉ avant : trois bandeaux empilés dans l'en-tête, et le
    // premier élève à 333 px du haut de l'écran — alors que c'est lui qu'on
    // vient voir. Après : un seul bandeau, 225 px.
    //
    // DIRECT SIMPLIFIÉ (remarque 208) : la séance monte dans le bandeau, et
    // sous lui il ne reste QU'UNE ligne de résumé. MESURÉ : le premier élève à
    // 660 px au lieu de 1 228 sur un téléphone de 390.
    assert.match(source, /const resume = `<div class="dir-resume">/,
        'le résumé du direct n\'est plus une ligne unique');
    assert.match(source, /const aDire = !!info\.impose_path_id \|\| \(cl\.finis \+ cl\.enCours\) > 0;/,
        'la jauge de classe s\'affiche à nouveau quand il n\'y a rien à montrer');
    assert.match(source, /\$\{aDire \? `<span class="ec-classe-chiffres">/,
        'la jauge n\'est plus conditionnée');
    assert.match(source, /quoiFait && quoiFait !== seance/,
        'le direct répète le nom de la séance imposée sous elle-même');
});

test('UN SEUL BOUTON PAR LIGNE DANS « LES ÉLÈVES »', () => {
    // MESURÉ : six boutons par ligne, soit quarante boutons visibles pour six
    // élèves — cent quatre-vingt-dix sur une classe de trente, pour des gestes
    // qu'on fait une fois par trimestre. Après : un par ligne, et quinze en
    // tout.
    const liste = source.slice(source.indexOf('function listeHtml'),
        source.indexOf('function reglagesClasseHtml'));
    assert.match(liste, /data-gerer="\$\{esc\(e\.id\)\}"/,
        'la ligne d\'un élève ne porte plus son bouton « gérer »');
    // LES SIX GESTES SONT DANS LA FICHE DÉPLIÉE, et nulle part ailleurs.
    const rangee = liste.slice(liste.indexOf('<td class="ec-actions">'),
        liste.indexOf('</tbody>'));
    for (const geste of ['data-poste', 'data-billet', 'data-pseudo', 'data-code',
        'data-ecarter', 'data-retirer']) {
        const ou = rangee.indexOf(geste);
        assert.ok(ou > rangee.indexOf('ec-gestes-eleve'),
            `« ${geste} » est ressorti sur la ligne : la colonne d'actions se repeuple`);
    }
    // UNE SEULE FICHE À LA FOIS : trois ouvertes et la liste ne tient plus.
    assert.match(source, /vue\.eleveOuvert = vue\.eleveOuvert === d\.gerer \? null : d\.gerer;/,
        'les fiches d\'élèves ne se referment plus l\'une l\'autre');
    // ET LES SEPT BOUTONS DU HAUT SONT RANGÉS EN TROIS FAMILLES NOMMÉES.
    const familles = liste.match(/class="ec-groupe-eti">/g) || [];
    assert.equal(familles.length, 3,
        `${familles.length} familles au lieu de trois : la liste, les codes, la salle`);
});

test('LES ONGLETS SONT RANGÉS PAR MOMENT', () => {
    // RÉMY : quatre portes de même poids pour quatre usages qui n'ont rien à
    // voir. Elles disent maintenant LEUR MOMENT, et celle qu'on ouvre trois
    // fois par an est mise à part, à droite.
    const nav = source.slice(source.indexOf('<nav class="ec-onglets">'),
        source.indexOf('</nav>'));
    const ordre = [...nav.matchAll(/onglet\('(\w+)'/g)].map(m => m[1]);
    assert.deepEqual(ordre, ['direct', 'seances', 'bilans', 'liste'],
        'l\'ordre des onglets ne suit plus les moments de l\'heure');
    assert.match(nav, /onglet\('liste', 'Les élèves', true\)/,
        '« Les élèves » n\'est plus mis à part');
    // L'APOSTROPHE EST ÉCHAPPÉE DANS LA SOURCE : chercher « PENDANT L'HEURE »
    // dans le fichier ne trouve rien, puisqu'il porte « PENDANT L\\'HEURE ».
    // L'épreuve s'y est fait prendre à sa première écriture.
    const dit = source.slice(source.indexOf('const DIT_ONGLET'),
        source.indexOf('// --- Onglet « Le direct »')).replace(/\\'/g, "'");
    for (const moment of ['Pendant l\'heure', 'Avant l\'heure', 'Après', 'Trois fois par an']) {
        assert.ok(dit.includes(moment), `le moment « ${moment} » n'est plus écrit`);
    }
});
