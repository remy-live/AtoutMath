// LES MOTS — anagrammes, grilles croisées, codes.
//
// Une tranche de `printSheet.js`, découpée par `tools/decouperPrintSheet.mjs`.
// Tout ce qui est ici n'est utilisé QUE par les exercices de cette famille ;
// ce qui sert à plusieurs vit dans `socle.js`.

import {
    ENCRE, POINTE, boiteDe, echapperSheet
} from './socle.js';
import { MC_DEF, disposerMotsCroises } from '../../core/dispositionMotsCroises.js';
import { NOM_TYPE as NOM_TYPE_CODAGE, anglesDroitsDe as anglesDroitsDeCodage, classesDeLongueur as classesDeLongueurCodage, construireFigure as construireFigureCodage, sommetsDe as sommetsDeCodage, brasDe as brasDeCodage } from '../../core/codage.js';
import { THEMES as THEMES_MOTCODE } from '../../core/motCode.js';
import { encre, pourPdf } from '../ficheRendu.js';
import { pointsAngleDroit as pointsAngleDroitCodage, pointsProjetes as pointsProjetesCodage, traitsDeMarque as traitsDeMarqueCodage } from '../../core/codageSvg.js';
import { silhouette } from '../../core/blocScratch.js';
// LA MISE EN PAGE D'UN DINGBAT SUR LE PAPIER : des formes en millimètres,
// consommées par l'aperçu ET par le PDF. Voir l'en-tête du module.
import { planDuDingbat } from '../../core/dingbatPlan.js';

/** « un losange » -> « Un losange » : le mot se pose sous la figure. */
// LE NOM SOUS LA FIGURE DIT TOUT CE QU'IL FAUT POUR LA CODER : pour un
// triangle, le sommet principal (« Triangle ABC isocèle en B ») — sans lui, la
// feuille ne dirait pas quels côtés sont égaux. Le générateur l'écrit dans
// `meta.nom` ; les quadrilatères gardent leur nom de famille.
const nomTypeCodage = (type, meta) => {
    if (meta && meta.nom) return meta.nom;
    const n = NOM_TYPE_CODAGE[type] || '';
    return n.charAt(0).toUpperCase() + n.slice(1);
};

// --- LES ANAGRAMMES SUR PAPIER ------------------------------------------------
//
// DEUX LIGNES PAR MOT, ET C'EST RÉMY QUI L'A DEMANDÉ :
//
//   « pour les anagrammes, aucun intérêt de mettre la définition sur plusieurs
//     lignes. Tu écris le mot, puis les cases vides et à la ligne la définition
//     en continu. »
//
// CE QU'IL Y AVAIT AVANT : trois colonnes sur une seule ligne — les lettres
// mélangées, la définition, les cases. La définition héritait donc d'un tiers de
// la largeur, et il fallait l'y faire entrer : on rapetissait le corps jusqu'à
// ce que ça tienne, sur deux, trois, quatre lignes.
//
// MESURÉ SUR LE CAHIER D'UN PARCOURS, 96 définitions : 10 sur une ligne, 48 sur
// deux, 32 sur trois, 6 sur quatre — dans une colonne de 121 pixels, écrites en
// 9,6. Et pendant ce temps la PAGE faisait 700 pixels de large, dont le bloc
// n'en recevait que 307 : 198 perdus à gauche, 196 à droite. Plus de la moitié
// de la feuille pour rien, et la définition serrée dans un sixième.
//
// MAINTENANT : le mot mélangé et les cases se partagent la première ligne, la
// définition prend la seconde POUR ELLE SEULE, sur toute la largeur du bloc —
// et le bloc, lui, prend toute la largeur de la page (`grilleMax` plus bas).

/**
 * LES LETTRES MÉLANGÉES TIENNENT DANS LEUR COLONNE. Écrites à taille fixe, un
 * mot de douze lettres débordait sur la définition d'à côté — deux textes
 * superposés, illisibles tous les deux. La taille suit donc la longueur.
 *
 * Rémy : « pour l'anagramme, c'est qu'en PDF le mot mélangé et la définition
 * se superposent ». Deux erreurs de mesure se cumulaient. La largeur d'une
 * lettre d'abord : 0,66 em vaut pour du texte courant, mais un mélange est
 * tout en CAPITALES GRASSES — un M fait 0,83 em, un O 0,78 —, et il faut y
 * ajouter l'interlettrage de 0,08 em qui aère la suite. La marge ensuite : il
 * n'y en avait aucune, si bien qu'un mot « qui tient tout juste » venait
 * toucher les cases. AVANCE couvre les deux, MARGE_DEF sépare.
 */
const AVANCE_MELANGE = 0.80;

const MARGE_DEF = 3;

/**
 * LA HAUTEUR QU'ON S'AUTORISE POUR UNE ENTRÉE ENTIÈRE, mot ET définition.
 *
 * Vingt millimètres, et non quinze : sur la fiche d'un exercice seul, huit mots
 * ne remplissaient que la moitié de la page et le reste était du blanc. Dans le
 * cahier d'un parcours, ce plafond ne joue pas — c'est `proportions` qui réserve
 * la hauteur du bloc, et l'entrée y vaut exactement ce qu'on lui a réservé.
 */
const HAUTEUR_ENTREE_MAX = 20;

/**
 * COMMENT L'ENTRÉE SE PARTAGE, DE HAUT EN BAS.
 *
 * La définition COLLE à son mot, et le blanc se met APRÈS. Posée au milieu de
 * ce qui restait, elle tombait à égale distance des deux mots et l'œil la
 * rattachait au SUIVANT : on lisait « ESTER » puis, en dessous, la définition
 * de « TNERNATR ». Sur une feuille où l'on cherche un mot, rattacher la
 * définition au mauvais est pire que de ne pas la mettre.
 */
const PART_HAUT = 0.50;        // le mot mélangé et ses cases
const PART_DEFINITION = 0.32;  // la définition, juste dessous
                               // le reste — 18 % — sépare deux entrées

/**
 * LA DÉFINITION TIENT SUR UNE SEULE LIGNE, et c'est tout le changement.
 *
 * Elle dispose maintenant de la largeur ENTIÈRE du bloc : il n'y a plus de
 * raison de la couper. On cherche donc le corps le plus grand qui fasse tenir
 * la plus longue des définitions d'un seul tenant — un texte de n signes écrit
 * au corps t occupe à peu près n × t / 2 —, borné par la hauteur qu'on lui a
 * réservée.
 *
 * UN SEUL CORPS POUR TOUTES LES DÉFINITIONS DE L'EXERCICE : celui de la plus
 * longue. Calculé ligne par ligne, « Six faces carrées identiques » s'écrirait
 * deux fois plus gros que la définition d'à côté, et la colonne aurait l'air
 * bricolée. C'est la même raison qui aligne les « = » de la fiche des pharaons :
 * sur une feuille, l'irrégularité se voit avant le contenu.
 */
function tailleDefinition(hDef, largeur, nSignes) {
    const tenu = largeur / (0.52 * Math.max(8, nSignes));
    // Seule sur sa ligne, la définition peut occuper l'essentiel de la bande
    // qu'on lui a donnée : il n'y a plus d'interligne à ménager.
    return Math.max(1.9, Math.min(hDef * 0.82, tenu));
}

function geoAnagrammes(item, slot) {
    const b = boiteDe(slot);
    const lignes = item.meta.lignes || [];
    const n = Math.max(1, lignes.length);
    const avecDef = item.meta.avecDef !== false;
    const hEntree = Math.min(HAUTEUR_ENTREE_MAX, (b.h - 2) / n);
    // Sans définition, le mot et ses cases prennent toute l'entrée : il n'y a
    // rien à séparer.
    const hDef = avecDef ? hEntree * PART_DEFINITION : 0;
    const hHaut = avecDef ? hEntree * PART_HAUT : hEntree;

    // La case doit rester lisible même sur le mot le plus long de la feuille.
    const maxLettres = Math.max(4, ...lignes.map(l => l.mot.length));
    // LA COLONNE DU MOT MÉLANGÉ se règle sur le plus long mélange de la feuille,
    // pour que toutes les cases commencent à la même abscisse : sur une fiche,
    // un alignement qui se perd se voit avant le contenu.
    const maxMelange = Math.max(4, ...lignes.map(l => String(l.melange || '').length));
    const tailleMel = Math.min(hHaut * 0.62, b.w * 0.30 / (maxMelange * AVANCE_MELANGE));
    const colMelange = maxMelange * tailleMel * AVANCE_MELANGE + MARGE_DEF;
    // Les cases prennent ce qui reste, sans jamais dépasser leur ligne.
    const cote = Math.max(2.4, Math.min(hHaut * 0.78, (b.w - colMelange) / maxLettres));

    const plusLongue = lignes.reduce((m, l) => Math.max(m, String(l.def || '').length), 8);
    return { b, lignes, hEntree, hHaut, hDef, colMelange, cote, maxLettres,
        tailleMel, tailleDef: tailleDefinition(hDef, b.w, plusLongue), avecDef };
}

function anagrammesPreviewHtml(item, slot, k, solution) {
    const g = geoAnagrammes(item, slot);
    const T = (v) => (v * k).toFixed(2);
    let html = '';
    g.lignes.forEach((l, i) => {
        const y = g.b.y + i * g.hEntree;
        html += `<div class="fx-ana-mel" style="left:${T(g.b.x)}px; top:${T(y)}px;
            width:${T(g.colMelange)}px; height:${T(g.hHaut)}px;
            font-size:${T(g.tailleMel)}px">${echapperSheet(l.melange)}</div>`;
        for (let c = 0; c < l.mot.length; c++) {
            html += `<div class="fx-ana-case" style="left:${T(g.b.x + g.colMelange + c * g.cote)}px;
                top:${T(y + (g.hHaut - g.cote) / 2)}px; width:${T(g.cote)}px; height:${T(g.cote)}px;
                font-size:${T(g.cote * 0.62)}px">${solution ? l.mot[c] : ''}</div>`;
        }
        if (g.avecDef) {
            html += `<div class="fx-ana-def" style="left:${T(g.b.x)}px;
                top:${T(y + g.hHaut)}px; width:${T(g.b.w)}px; height:${T(g.hDef)}px;
                font-size:${T(g.tailleDef)}px">${echapperSheet(l.def)}</div>`;
        }
    });
    return html;
}

/**
 * LE MÊME DESSIN, EN PDF. Il doit tomber au pixel près sur l'aperçu : c'est
 * l'aperçu que le professeur règle, et le PDF qu'il distribue.
 */
function dessinerAnagrammesPdf(doc, item, slot, solution, champ) {
    const g = geoAnagrammes(item, slot);
    g.lignes.forEach((l, i) => {
        const y = g.b.y + i * g.hEntree;

        // 1. LE MOT MÉLANGÉ, à gauche de sa ligne.
        doc.setFont('helvetica', 'bold');
        // LA MÊME TAILLE QU'À L'APERÇU. Elle valait « × 2,5 », une échelle
        // sans rapport avec le millimètre : le PDF écrivait plus petit que
        // l'aperçu, et c'est l'aperçu qui décidait des largeurs. 1 pt vaut
        // 0,3528 mm — c'est la conversion qu'emploie déjà le reste du module.
        doc.setFontSize(g.tailleMel / 0.3528);
        doc.setTextColor(...ENCRE.texte);
        doc.text(pourPdf(l.melange), g.b.x, y + g.hHaut * 0.55,
            { baseline: 'middle', charSpace: g.tailleMel * 0.08 });

        // 2. LES CASES, à la suite du mot, toutes à la même abscisse d'une ligne
        //    à l'autre : c'est la colonne du plus long mélange qui la fixe.
        const x0 = g.b.x + g.colMelange;
        const yc = y + (g.hHaut - g.cote) / 2;
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.35);
        doc.setFontSize(Math.min(13, g.cote * 1.4));
        doc.setTextColor(...ENCRE.texte);
        for (let c = 0; c < l.mot.length; c++) {
            const x = x0 + c * g.cote;
            doc.rect(x, yc, g.cote, g.cote, 'S');
            if (solution) {
                doc.text(l.mot[c], x + g.cote / 2, yc + g.cote / 2,
                    { align: 'center', baseline: 'middle' });
            } else if (champ) {
                champ(x + g.cote * 0.1, yc + g.cote * 0.1, g.cote * 0.8, g.cote * 0.8);
            }
        }

        // 3. LA DÉFINITION, EN DESSOUS ET D'UN SEUL TENANT. Plus de découpe en
        //    morceaux : son corps a été calculé pour qu'elle tienne sur la
        //    largeur entière du bloc. Si un texte exceptionnellement long
        //    débordait tout de même, `splitTextToSize` n'en garderait que la
        //    première ligne plutôt que d'écrire par-dessus l'entrée suivante.
        if (g.avecDef) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(g.tailleDef / 0.3528);
            doc.setTextColor(...ENCRE.gris);
            const morceaux = doc.splitTextToSize(pourPdf(l.def), g.b.w);
            doc.text(morceaux[0], g.b.x, y + g.hHaut + g.hDef * 0.62, { baseline: 'middle' });
        }
    });
}

// --- LES MOTS CROISÉS SUR PAPIER ----------------------------------------------
//
// La mise en page du journal : la grille, puis les définitions rangées en
// « Horizontalement » et « Verticalement ». Une grille par page — à deux, un
// 15 × 18 tombe sous trois millimètres par case.

function geoMotsCroises(item, slot) {
    const b = boiteDe(slot);
    const m = item.meta;
    return { b, m, ...disposerMotsCroises(b, m, m.defs) };
}

function motsCroisesPreviewHtml(item, slot, k, solution) {
    const g = geoMotsCroises(item, slot);
    const T = (v) => (v * k).toFixed(2);
    const offertes = new Map((g.m.offertes || []).map(o => [`${o.x},${o.y}`, o.lettre]));
    let html = '';
    for (let y = 0; y < g.m.hauteur; y++) {
        for (let x = 0; x < g.m.largeur; x++) {
            const c = g.m.cases[y][x];
            const X = g.x + x * g.cote, Y = g.y + y * g.cote;
            // ON NE DESSINE RIEN DU TOUT SUR UNE CASE MUETTE.
            //
            // Rémy : « les cases qui ne servent pas, ne les mets juste pas, on
            // ne doit voir que la grille des mots ». Elles étaient noircies —
            // un gâchis d'encre —, puis hachurées — moins d'encre, mais autant
            // de bruit. Or elles ne portent AUCUNE information : ce qui compte,
            // c'est la silhouette des mots, et elle se dessine toute seule dès
            // qu'on laisse le blanc autour. C'est la grille des mots croisés
            // « à l'américaine », celle des grilles de vacances.
            if (c === null) continue;
            const donnee = offertes.get(`${x},${y}`);
            const lettre = solution ? c : (donnee || '');
            const num = (g.m.numeros && g.m.numeros[`${x},${y}`]) || '';
            html += `<div class="fx-mc-case" style="left:${T(X)}px; top:${T(Y)}px;
                width:${T(g.cote)}px; height:${T(g.cote)}px; font-size:${T(g.cote * 0.6)}px">
                ${num ? `<span class="fx-mc-num" style="font-size:${T(g.cote * 0.3)}px">${num}</span>` : ''}
                ${echapperSheet(lettre)}</div>`;
        }
    }
    html += listeDefsHtml(g, k);
    return html;
}

/**
 * Les définitions, là où la disposition les a mises.
 *
 * ELLES COULENT, ELLES NE SE POSENT PLUS UNE PAR UNE. Rémy : « pour les mots
 * croisés, les définitions se superposent ». Chaque définition était placée à
 * un pas fixe fois son rang — et « Du même côté de la sécante, à la même place
 * sur chaque droite. (14) » tient sur deux lignes. La suivante lui passait
 * dessus, et l'on ne lisait plus ni l'une ni l'autre. On donne maintenant des
 * boîtes au navigateur, qui empile dedans mieux qu'aucun calcul de notre part.
 *
 * EN DESSOUS : deux boîtes côte à côte, une par liste. À CÔTÉ : une seule
 * boîte, les deux listes l'une sous l'autre — et c'est la RÉSERVE calculée
 * pour la première qui dit où commence la seconde, pour que le PDF, qui n'a
 * pas de navigateur, tombe au même endroit.
 */
function listeDefsHtml(g, k) {
    const T = (v) => (v * k).toFixed(2);
    const d = g.defs;
    // LES DÉFINITIONS OCCUPENT LEUR COLONNE. La grille est bornée par sa
    // largeur et ne peut pas grandir ; la colonne de texte, elle, restait
    // remplie à six pour cent. La mise en page dit maintenant de combien
    // grossir (voir `core/dispositionMotsCroises.js`).
    const M = d.mesures || MC_DEF;
    const bloc = (titre, liste, x, y) => `
        <div class="fx-mc-col" style="left:${T(x)}px; top:${T(y)}px;
            width:${T(d.largeur)}px; font-size:${T(M.corps)}px;
            line-height:${(M.pas / M.corps).toFixed(2)}">
            <div class="fx-mc-titre" style="font-size:${T(M.titre)}px;
                height:${T(M.apresTitre)}px; line-height:${T(M.titre * 1.2)}px">${titre}</div>
            ${liste.map(x2 => `<div class="fx-mc-def"><b>${x2.num}.</b> `
        + `${echapperSheet(x2.def)} (${x2.longueur})</div>`).join('')}
        </div>`;
    if (d.colonnes === 2) {
        return bloc('Horizontalement', g.m.horizontales, d.x, d.y)
            + bloc('Verticalement', g.m.verticales, d.x2, d.y);
    }
    return bloc('Horizontalement', g.m.horizontales, d.x, d.y)
        + bloc('Verticalement', g.m.verticales, d.x,
            d.y + d.hHoriz + M.entreListes);
}

/** Les mêmes définitions, écrites par jsPDF. */
function dessinerDefsPdf(doc, g) {
    const d = g.defs;
    // Le même grossissement qu'à l'aperçu : c'est le calcul de la mise en page
    // qui le donne, et les deux rendus le lisent au même endroit.
    const M = d.mesures || MC_DEF;
    const bloc = (titre, liste, x, y) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(M.titre / 0.3528);
        doc.setTextColor(...ENCRE.texte);
        doc.text(pourPdf(titre), x, y + M.titre);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(M.corps / 0.3528);
        doc.setTextColor(...ENCRE.gris);
        let ligne = y + M.apresTitre + M.corps;
        liste.forEach(def => {
            const morceaux = doc.splitTextToSize(
                pourPdf(`${def.num}. ${def.def} (${def.longueur})`), d.largeur - 1);
            doc.text(morceaux, x, ligne);
            ligne += morceaux.length * M.pas;
        });
    };
    if (d.colonnes === 2) {
        bloc('Horizontalement', g.m.horizontales, d.x, d.y);
        bloc('Verticalement', g.m.verticales, d.x2, d.y);
    } else {
        bloc('Horizontalement', g.m.horizontales, d.x, d.y);
        bloc('Verticalement', g.m.verticales, d.x,
            d.y + d.hHoriz + M.entreListes);
    }
}

// --- LE MOT CODÉ SUR PAPIER ---------------------------------------------------
//
// La grille en haut, la CLÉ en bas : autant de petites cases numérotées qu'il y
// a de lettres dans la grille, et l'élève écrit dedans la lettre qu'il a
// trouvée. Sans cette clé, il retient de tête que le 14 est un E et se trompe
// trois lignes plus bas ; avec elle, il écrit une fois et relit vingt fois. Le
// professeur, lui, corrige la clé et la grille suit.

/** Combien de cases de clé tiennent sur une ligne, et où tout se pose. */
function geoMotCode(item, slot) {
    const b = boiteDe(slot);
    const m = item.meta;
    const n = m.lettres.length;
    // LA CLÉ D'ABORD : c'est elle qui a une taille imposée — une case où l'on
    // écrit une lettre à la main ne descend pas sous cinq millimètres. Ce qui
    // reste va à la grille, qui sait se réduire.
    //
    // ET SUR UNE SEULE RANGÉE. Rémy : « mets toute la ligne de lettres à
    // trouver sur une seule ligne ». La case se calculait sur la MOITIÉ des
    // numéros — donc pour deux rangées —, et l'on obtenait quinze cases puis
    // quatre, une rangée bancale sous la grille. Deux gains d'un coup : la clé
    // se lit d'un trait, comme l'alphabet qu'elle est, et les seize
    // millimètres que la seconde rangée prenait reviennent à la grille, que
    // Rémy voulait « plus grande ». Le plancher de cinq millimètres tient
    // encore à vingt-six numéros sur un bloc pleine largeur : on n'écrit pas
    // une lettre à la main dans moins que cela.
    const coteCle = Math.max(5, Math.min(9, (b.w - 2) / Math.max(9, n)));
    const parLigne = Math.min(n, Math.max(1, Math.floor((b.w - 2) / coteCle)));
    const lignesCle = Math.ceil(n / parLigne);
    // Chaque rangée de clé porte sa case ET son numéro écrit dessous.
    const hCle = lignesCle * coteCle * 1.5 + 5;
    const dispoH = b.h - hCle - 2;
    const cote = Math.max(3, Math.min((b.w - 2) / m.largeur, dispoH / m.hauteur));
    const w = cote * m.largeur, h = cote * m.hauteur;
    return {
        b, m, cote, coteCle, parLigne, lignesCle,
        x: b.x + (b.w - w) / 2, y: b.y + (dispoH - h) / 2, w, h,
        // La clé est CENTRÉE sous la grille, qui l'est aussi : alignée à
        // gauche, elle donnait une page qui penche.
        xCle: b.x + (b.w - Math.min(n, parLigne) * coteCle) / 2,
        yCle: b.y + dispoH + 2
    };
}

/**
 * LES FLÈCHES DE L'ANNEAU, rangées par case.
 *
 * Elles disent où commence chaque mot et dans quel sens il se lit : c'est ce
 * qui remplace les définitions d'un mot croisé, et sans elles la grille de
 * Rémy n'est qu'un cadre de numéros muets.
 */
function flechesDe(m) {
    return new Map((m.fleches || []).map(f => [`${f.x},${f.y}`, f.type]));
}

/** Le tracé d'une flèche dans une case, en coordonnées 0..1. */
// DE VRAIES FLÈCHES. Rémy : « dessine de plus jolies flèches ». C'étaient trois
// segments — une hampe et deux barres obliques —, qui se lisaient comme un
// oiseau à cinq millimètres et se cassaient à la photocopie : les deux barres
// de la pointe s'y détachaient de la hampe.
//
// Une flèche se dessine d'un seul CHEMIN FERMÉ : la hampe est un rectangle, la
// pointe un triangle, et le tout est REMPLI. Un aplat de deux millimètres reste
// un aplat après trois générations de photocopie, là où trois traits fins
// deviennent trois traits gris.
//
// Les coordonnées sont dans une case unité (0…1), comme avant.
const HAMPE = 0.085;           // demi-épaisseur de la hampe

const AILE = 0.2;              // demi-envergure de la pointe

/**
 * Le chemin d'une flèche, d'un point de départ vers un point d'arrivée.
 * Les deux seules directions utiles ici sont « vers la droite » et « vers le
 * bas » ; on les fabrique par la même fonction pour qu'elles se ressemblent
 * exactement — deux dessins écrits séparément finissent toujours par différer.
 */
/**
 * LA FLÈCHE REND SES POINTS, PAS SON DESSIN.
 *
 * Elle rendait une chaîne SVG — « M 0.16 0.42 L … Z » —, ce qui allait très
 * bien à l'aperçu, qui la pose telle quelle dans un `<path d>`. Le PDF, lui,
 * était resté à la version d'AVANT, celle où une flèche n'était qu'une paire
 * de segments : il écrivait `traitsFleche(type).forEach(([a, b]) => …)`.
 *
 * DÉSTRUCTURER UNE CHAÎNE NE LÈVE AUCUNE ERREUR. `[a, b]` sur « M 0.16… »
 * donne le CARACTÈRE `'M'` et une espace ; `'M' * cote` vaut `NaN`, et jsPDF
 * s'arrête sur « Invalid arguments passed to jsPDF.line ». C'est le bug que
 * Rémy a rapporté : plus aucune fiche de parcours contenant un Mot Codé ne
 * sortait — et le message ne parlait ni de flèche, ni de mot codé.
 *
 * Les deux rendus partent maintenant des MÊMES POINTS, chacun les mettant en
 * forme à sa façon. Une flèche ne peut plus être dessinée d'un côté et pas de
 * l'autre : il n'y a plus deux descriptions à tenir d'accord.
 *
 * @returns {Array<[number, number]>} les sept sommets, en fraction de case
 */
function pointsFleche(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;          // le sens de la flèche
    const nx = -uy, ny = ux;                 // sa perpendiculaire
    const bx = x1 - ux * POINTE, by = y1 - uy * POINTE;   // la base de la pointe
    return [
        [x0 + nx * HAMPE, y0 + ny * HAMPE],
        [bx + nx * HAMPE, by + ny * HAMPE],
        [bx + nx * AILE, by + ny * AILE],
        [x1, y1],
        [bx - nx * AILE, by - ny * AILE],
        [bx - nx * HAMPE, by - ny * HAMPE],
        [x0 - nx * HAMPE, y0 - ny * HAMPE]
    ];
}

/** Les mêmes points, pour l'attribut `d` d'un `<path>`. */
const cheminFleche = (pts) => 'M ' + pts
    .map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join(' L ') + ' Z';

/**
 * LES CHEMINS SONT CALCULÉS AU PREMIER APPEL, PAS AU CHARGEMENT DU MODULE.
 *
 * `pointsFleche` lit `POINTE`, qui vient de `socle.js`, et ces modules forment
 * un CERCLE :
 *
 *     socle.js → ficheRendu.js → printSheet.js → mots.js → socle.js
 *
 * Quand l'entrée du cercle est `printSheet.js` — ce qu'elle est dans
 * l'application —, `socle.js` a fini de s'évaluer avant que `mots.js` ne
 * commence, et trois constantes calculées en tête de module passent. Quand
 * l'entrée est `socle.js` lui-même, ou n'importe quel module de `fiches/` qui
 * l'importe en premier, `mots.js` est évalué PENDANT que `socle.js` est encore
 * en cours : `POINTE` est alors dans sa zone morte et le module jette
 *
 *     ReferenceError: Cannot access 'POINTE' before initialization
 *
 * MESURÉ : une sonde qui importait `fiches/axes.js` sans passer par
 * `printSheet.js` faisait tomber TOUT le sous-système d'impression sur ce
 * message — qui désigne `mots.js`, c'est-à-dire un fichier sans rapport avec
 * ce qu'on mesurait. Vingt minutes pour comprendre que l'ordre d'import était
 * le sujet.
 *
 * Un calcul différé ne dépend plus de l'ordre : au premier dessin de flèche,
 * les deux modules sont évalués depuis longtemps.
 */
let CHEMINS = null;
function chemins() {
    if (!CHEMINS) {
        CHEMINS = {
            droite: [pointsFleche(0.16, 0.5, 0.84, 0.5)],
            bas: [pointsFleche(0.5, 0.16, 0.5, 0.84)],
            // Sur une case d'angle, les deux flèches ne se superposent pas :
            // centrées toutes les deux, elles se croisent en une étoile qu'on
            // ne lit plus. Chacune dans sa moitié, comme les deux départs
            // distincts qu'elles annoncent.
            coin: [
                pointsFleche(0.30, 0.28, 0.86, 0.28),
                pointsFleche(0.28, 0.30, 0.28, 0.86)
            ]
        };
    }
    return CHEMINS;
}

function traitsFleche(type) {
    return chemins()[type] || [];
}

/** La place d'une case de clé, la i-ème (0 en tête). */
function poseCle(g, i) {
    const l = Math.floor(i / g.parLigne), c = i % g.parLigne;
    return { x: g.xCle + c * g.coteCle, y: g.yCle + 5 + l * g.coteCle * 1.5 };
}

function motCodePreviewHtml(item, slot, k, solution) {
    const g = geoMotCode(item, slot);
    const T = (v) => (v * k).toFixed(2);
    const donnees = new Set(g.m.donnees);
    const fleches = flechesDe(g.m);
    let html = '';
    for (let y = 0; y < g.m.hauteur; y++) {
        for (let x = 0; x < g.m.largeur; x++) {
            const c = g.m.cases[y][x];
            const X = g.x + x * g.cote, Y = g.y + y * g.cote;
            // LA CASE MUETTE PORTE SA FLÈCHE : dans un anneau, c'est elle qui
            // dit où commence le mot suivant et dans quel sens il se lit.
            if (c === null) {
                const type = fleches.get(`${x},${y}`);
                if (!type) continue;      // le centre de l'anneau reste blanc
                const traits = traitsFleche(type)
                    .map(pts => `<path d="${cheminFleche(pts)}"/>`).join('');
                html += `<div class="fx-mk-noire" style="left:${T(X)}px; top:${T(Y)}px;
                    width:${T(g.cote)}px; height:${T(g.cote)}px">
                    <svg viewBox="0 0 1 1" preserveAspectRatio="none" class="fx-mk-fl">${traits}</svg>
                    </div>`;
                continue;
            }
            // LA GRILLE RESTE VIDE. Rémy : « pour les mots codés, ne remplis
            // surtout pas la grille, l'élève va se débrouiller (surtout sur le
            // pdf) ». Les lettres du mot de départ étaient recopiées dans
            // toutes les cases qui portaient leur numéro : un quart de la
            // grille arrivait déjà faite, et le premier geste de l'exercice —
            // reporter la clé numéro par numéro — était fait à la place de
            // l'élève. La clé, sous la grille, donne le mot de départ ; c'est
            // de là qu'on part, et c'est tout ce qu'il faut.
            const lettre = solution ? c : '';
            html += `<div class="fx-mk-case" style="left:${T(X)}px; top:${T(Y)}px;
                width:${T(g.cote)}px; height:${T(g.cote)}px; font-size:${T(g.cote * 0.5)}px">
                <span class="fx-mk-num" style="font-size:${T(g.cote * 0.32)}px">${g.m.numeros[y][x]}</span>
                ${echapperSheet(lettre)}</div>`;
        }
    }
    html += `<div class="fx-mc-titre" style="left:${T(g.b.x)}px; top:${T(g.yCle)}px;
        width:${T(g.b.w)}px; text-align:center; font-size:${T(3.2)}px">La clé — une lettre par numéro</div>`;
    g.m.lettres.forEach((_, i) => {
        const num = i + 1;
        const lettre = g.m.parNumero[num];
        const donne = donnees.has(lettre);
        const p = poseCle(g, i);
        html += `<div class="fx-mc-case${donne ? ' fx-mk-donnee' : ''}"
            style="left:${T(p.x)}px; top:${T(p.y)}px; width:${T(g.coteCle)}px;
            height:${T(g.coteCle)}px; font-size:${T(g.coteCle * 0.6)}px">${
    echapperSheet(solution || donne ? lettre : '')}</div>`;
        html += `<div class="fx-mc-cle-num" style="left:${T(p.x)}px;
            top:${T(p.y + g.coteCle + 0.3)}px; width:${T(g.coteCle)}px;
            font-size:${T(g.coteCle * 0.42)}px">${num}</div>`;
    });
    return html;
}

function dessinerMotCodePdf(doc, item, slot, solution, champ) {
    const g = geoMotCode(item, slot);
    const donnees = new Set(g.m.donnees);
    const fleches = flechesDe(g.m);

    for (let y = 0; y < g.m.hauteur; y++) for (let x = 0; x < g.m.largeur; x++) {
        const c = g.m.cases[y][x];
        const X = g.x + x * g.cote, Y = g.y + y * g.cote;
        // LA CASE MUETTE PORTE SA FLÈCHE. En GRIS CLAIR, et non en noir : un
        // anneau compte une case muette par mot, et un aplat noir par case,
        // c'est une cartouche de toner par classe et une photocopie baveuse.
        // Le CENTRE de l'anneau, lui, reste blanc — c'est la place de la
        // consigne, pas une case.
        if (c === null) {
            const type = fleches.get(`${x},${y}`);
            if (!type) continue;
            doc.setFillColor(221, 226, 234);
            doc.rect(X, Y, g.cote, g.cote, 'F');
            // LA MÊME FLÈCHE PLEINE QU'À L'ÉCRAN, et non deux traits : c'est
            // le même polygone, tracé point par point. `doc.lines` veut des
            // DÉPLACEMENTS depuis le point de départ, pas des coordonnées.
            doc.setFillColor(90, 104, 126);
            traitsFleche(type).forEach(pts => {
                const abs = pts.map(([px, py]) => [X + px * g.cote, Y + py * g.cote]);
                const pas = abs.slice(1).map(([px, py], i) =>
                    [px - abs[i][0], py - abs[i][1]]);
                doc.lines(pas, abs[0][0], abs[0][1], [1, 1], 'F', true);
            });
            continue;
        }
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.22);
        doc.rect(X, Y, g.cote, g.cote, 'S');
        // LE NUMÉRO EST DANS UN COIN, PAS AU MILIEU : le milieu appartient à la
        // lettre qu'on va écrire par-dessus, et un chiffre gris sous un stylo
        // se lit encore.
        // EN HAUT À GAUCHE, comme sur une grille de journal. Rémy : « pour le
        // chiffre, mets-le en haut à gauche dans la case. » Centré en haut, il
        // se retrouvait pile au-dessus de la lettre à écrire : deux signes sur
        // le même axe, et le chiffre disparaissait sous le crayon.
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(Math.max(3.6, g.cote * 0.9));
        doc.setTextColor(...ENCRE.gris);
        doc.text(String(g.m.numeros[y][x]), X + g.cote * 0.11, Y + g.cote * 0.33,
            { align: 'left' });

        // La grille reste VIDE sur la feuille : voir l'aperçu ci-dessus.
        const lettre = solution ? c : '';
        if (lettre) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(Math.min(12, g.cote * 1.5));
            doc.setTextColor(...(solution && !donnees.has(c) ? [47, 133, 90] : ENCRE.texte));
            doc.text(lettre, X + g.cote / 2, Y + g.cote * 0.88, { align: 'center' });
        } else if (champ) {
            champ(X + g.cote * 0.15, Y + g.cote * 0.38, g.cote * 0.7, g.cote * 0.56);
        }
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...ENCRE.texte);
    doc.text(pourPdf('La clé — une lettre par numéro'), g.b.x + g.b.w / 2, g.yCle + 3,
        { align: 'center' });

    g.m.lettres.forEach((_, i) => {
        const num = i + 1;
        const lettre = g.m.parNumero[num];
        const donne = donnees.has(lettre);
        const p = poseCle(g, i);
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(donne ? 0.5 : 0.25);
        doc.rect(p.x, p.y, g.coteCle, g.coteCle, 'S');
        if (solution || donne) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(Math.min(12, g.coteCle * 1.6));
            doc.setTextColor(...(solution && !donne ? [47, 133, 90] : ENCRE.texte));
            doc.text(lettre, p.x + g.coteCle / 2, p.y + g.coteCle * 0.72, { align: 'center' });
        } else if (champ) {
            champ(p.x + g.coteCle * 0.12, p.y + g.coteCle * 0.12,
                g.coteCle * 0.76, g.coteCle * 0.76);
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(Math.max(4.4, g.coteCle * 1.1));
        doc.setTextColor(...ENCRE.gris);
        doc.text(String(num), p.x + g.coteCle / 2, p.y + g.coteCle + 2.6, { align: 'center' });
    });
    doc.setTextColor(...ENCRE.texte);
}

function dessinerMotsCroisesPdf(doc, item, slot, solution, champ) {
    const g = geoMotsCroises(item, slot);
    const offertes = new Map((g.m.offertes || []).map(o => [`${o.x},${o.y}`, o.lettre]));

    for (let y = 0; y < g.m.hauteur; y++) for (let x = 0; x < g.m.largeur; x++) {
        const X = g.x + x * g.cote, Y = g.y + y * g.cote;
        // Rien sur une case muette : seule la silhouette des mots se voit.
        if (g.m.cases[y][x] === null) continue;
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.22);
        doc.rect(X, Y, g.cote, g.cote, 'S');

        const num = g.m.numeros && g.m.numeros[`${x},${y}`];
        if (num) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(Math.max(3.6, g.cote * 0.9));
            doc.setTextColor(...ENCRE.gris);
            doc.text(String(num), X + g.cote * 0.12, Y + g.cote * 0.36);
        }
        const donnee = offertes.get(`${x},${y}`);
        const lettre = solution ? g.m.cases[y][x] : (donnee || '');
        if (lettre) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(Math.min(12, g.cote * 1.7));
            doc.setTextColor(...ENCRE.texte);
            doc.text(lettre, X + g.cote / 2, Y + g.cote * 0.62, { align: 'center' });
        } else if (champ) {
            champ(X + g.cote * 0.1, Y + g.cote * 0.1, g.cote * 0.8, g.cote * 0.8);
        }
    }

    dessinerDefsPdf(doc, g);
}

// --- LES MOTS CACHÉS -----------------------------------------------------------
//
// La grille prend la hauteur de la page, la liste des mots se range à côté.
// Une grille par feuille : à deux, les lettres tombent sous quatre millimètres
// et l'on ne cherche plus des mots, on plisse les yeux.
//
// SUR LA CORRECTION, on ne redessine pas la grille en couleur — on éteint les
// lettres de bourrage et l'on trace un trait d'un bout à l'autre de chaque mot.
// C'est exactement le geste qu'on demande à l'élève, et ça se photocopie.

/** La largeur dont dispose la liste quand elle passe sous la grille. */
const empileLargeur = (b) => b.w;

function geoMots(item, slot) {
    const m = item.meta;
    const b = slot.boite;
    // La colonne des indices : large quand elle porte des définitions, étroite
    // quand elle ne porte que les mots.
    const seulsMots = m.indices === 'mots';
    // Ce dont la colonne a BESOIN — son plancher, pas sa part.
    const listeMin = seulsMots
        ? Math.max(34, Math.min(b.w * 0.20, 58))
        : Math.max(58, Math.min(b.w * 0.42, 118));

    // DEUX DISPOSITIONS, ET ON GARDE CELLE QUI DONNE LA PLUS GRANDE GRILLE.
    //
    // Toujours à côté, le bloc d'une fiche composée — presque carré — donnait
    // une grille bornée par sa largeur amputée de la colonne de mots, avec
    // quatre centimètres de blanc au-dessus ET au-dessous. C'est exactement ce
    // qu'on voyait : une grille perdue au milieu de sa page.
    const coteA = Math.max(10, Math.min(b.w - listeMin - 8, b.h));

    // LE RESTE DE LA LARGEUR EST À LA COLONNE DE MOTS.
    //
    // Rémy : « quand la grille est toute seule sans colonne, on peut la faire
    // un peu plus grande et mettre les mots à trouver à droite de la grille. »
    // Les mots sont bien à droite — mais MESURÉ sur une grille seule en
    // paysage : la case, carrée, bute sur la HAUTEUR de la page (164,6 mm) et
    // ne peut plus grandir, pendant que la colonne prenait 20 % de la largeur
    // et laissait CINQ CENTIMÈTRES de papier blanc à sa droite. La grille est
    // déjà à son maximum ; c'est la colonne qui doit prendre le reste, et les
    // mots qui doivent enfin s'écrire gros — ce sont eux qu'on relit à chaque
    // lettre trouvée.
    const listeW = Math.max(listeMin, b.w - coteA - 8);
    // Empilée : les mots passent SOUS la grille, sur plusieurs colonnes.
    const parCol = Math.max(3, Math.ceil(m.mots.length / (seulsMots ? 3 : 2)));
    // EMPILÉE, LA LISTE S'ÉCRIT PLUS PETIT — et la grille prend ce qu'elle
    // rend. Rémy : « tu peux écrire les mots à trouver un peu plus petit et
    // rendre la grille un peu plus grande ». Sous la grille, la liste n'a pas
    // besoin d'être franche : elle tient sur trois colonnes larges, et c'est la
    // GRILLE qu'on regarde de loin. L'interligne suit le corps au lieu d'être
    // un nombre écrit à part — deux chiffres à tenir d'accord finissent
    // toujours par diverger.
    const tailleEmpile = seulsMots ? 9.5 : 8;
    const ligneEmpile = tailleEmpile * 0.3528 * 1.5;
    const listeH = parCol * ligneEmpile + 2;
    const coteB = Math.max(10, Math.min(b.w, b.h - listeH - 3));
    const empile = coteB > coteA + 2;
    const cote = empile ? coteB : coteA;
    const cell = cote / m.taille;

    // L'ensemble est centré : collée à gauche, la grille laissait cinq
    // centimètres de blanc à droite, comme une feuille mal cadrée.
    const x0 = empile
        ? b.x + Math.max(0, (b.w - cote) / 2)
        : b.x + Math.max(0, (b.w - cote - 8 - listeW) / 2);
    const y0 = empile ? b.y : b.y + (b.h - cote) / 2;
    // LA TAILLE DES MOTS À CHERCHER, CALCULÉE UNE FOIS POUR LES DEUX RENDUS.
    //
    // Rémy : « les mots à chercher sont écrits très petit ». Ils l'étaient
    // deux fois : neuf points sur le PDF, et dans l'aperçu une taille déduite
    // de la hauteur disponible qui tombait à six. Or ces mots-là, on les relit
    // à chaque lettre trouvée — c'est la ligne la plus lue de la feuille.
    //
    // Une liste de mots seuls peut être franche ; des définitions, plus
    // longues, tiennent un cran en dessous. En POINTS, comme le PDF ; l'aperçu
    // convertit.
    // ET LA TAILLE SUIT LA COLONNE. Une colonne deux fois plus large ne sert à
    // rien si les mots y restent écrits en 11,5 : on remplit la largeur avec le
    // MOT LE PLUS LONG, et l'on plafonne — passé vingt points, une liste de dix
    // mots ne tient plus en hauteur, et l'on ne lit pas mieux pour autant.
    const leMotLePlusLong = Math.max(...indicesMots(m).map(l => l.length), 1);
    const tailleQuiTient = (largeur) =>
        (largeur - 4) / Math.max(1, leMotLePlusLong * 0.3528 * 0.62);
    const plancher = seulsMots ? 11.5 : 8.5;
    const taille = empile ? tailleEmpile
        : Math.max(plancher, Math.min(seulsMots ? 20 : 13, tailleQuiTient(listeW)));
    // LE NOMBRE DE COLONNES SUIT LE MOT LE PLUS LONG, pas un chiffre décidé
    // d'avance. Trois colonnes fixes convenaient à « ANGLE » et « SOMME » ;
    // « DENOMINATEUR » débordait sur sa voisine et les deux devenaient
    // illisibles — juste à l'endroit qu'on relit à chaque lettre trouvée.
    const largeurMot = leMotLePlusLong * taille * 0.3528 * 0.62 + 4;
    const colonnesTient = Math.max(1, Math.floor((empileLargeur(b) || b.w) / largeurMot));
    return {
        m, b, cell, cote, empile, taille,
        listeW: empile ? b.w : listeW,
        listeColonnes: empile
            ? Math.max(1, Math.min(seulsMots ? 3 : 2, colonnesTient)) : 1,
        x0, y0,
        listeX: empile ? b.x : x0 + cote + 8,
        listeY: empile ? y0 + cote + 3 : y0,
        listeH: empile ? listeH : cote
    };
}

/** Le centre d'une case, en millimètres — la même pour l'aperçu et le PDF. */
const centreMot = (g, x, y) => ({
    cx: g.x0 + (x + 0.5) * g.cell,
    cy: g.y0 + (y + 0.5) * g.cell
});

/** Les lignes de la colonne d'indices, dans l'ordre où elles s'impriment. */
function indicesMots(m) {
    if (m.indices === 'definitions') return m.mots.map((w, i) => `${i + 1}. ${w.def}`);
    if (m.indices === 'les-deux') return m.mots.map(w => `${w.mot} — ${w.def}`);
    return m.mots.map(w => w.mot);
}

function motsPreviewHtml(item, slot, k, solution) {
    const g = geoMots(item, slot);
    const m = g.m;
    // Les cases occupées par un mot : sur la correction, seules celles-là
    // restent noires.
    const dedans = new Set();
    if (solution) {
        m.mots.forEach(w => {
            for (let i = 0; i < w.longueur; i++) dedans.add(`${w.x + w.dx * i},${w.y + w.dy * i}`);
        });
    }

    const T = (v) => (v * k).toFixed(2);
    let svg = '';
    m.grille.forEach((ligne, y) => {
        ligne.forEach((lettre, x) => {
            const c = centreMot(g, x, y);
            const chaude = !solution || dedans.has(`${x},${y}`);
            svg += `<text x="${T(c.cx)}" y="${T(c.cy)}" text-anchor="middle"
                dominant-baseline="central" font-size="${T(g.cell * 0.62)}"
                font-weight="${chaude ? 700 : 400}"
                fill="${chaude ? '#1a202c' : '#c3c8d2'}">${lettre}</text>`;
        });
    });
    if (solution) {
        m.mots.forEach(w => {
            const a = centreMot(g, w.x, w.y);
            const z = centreMot(g, w.x + w.dx * (w.longueur - 1), w.y + w.dy * (w.longueur - 1));
            svg += `<line x1="${T(a.cx)}" y1="${T(a.cy)}" x2="${T(z.cx)}" y2="${T(z.cy)}"
                stroke="#e11d48" stroke-width="${T(g.cell * 0.44)}" stroke-linecap="round"
                opacity="0.26"/>`;
        });
    } else {
        // Le cadre : sans lui, une grille de lettres flotte au milieu du papier.
        svg += `<rect x="${T(g.x0)}" y="${T(g.y0)}" width="${T(g.cote)}" height="${T(g.cote)}"
            fill="none" stroke="#1a202c" stroke-width="${T(0.45)}"/>`;
    }

    let html = `<svg class="fx-mc-svg" style="left:0; top:0; width:100%; height:100%">${svg}</svg>`;
    const lignes = indicesMots(m);
    html += `<div class="fx-mc-liste" style="left:${g.listeX * k}px; top:${g.listeY * k}px;
        width:${g.listeW * k}px; height:${g.listeH * k}px;
        column-count:${g.listeColonnes}; column-gap:${4 * k}px;
        font-weight:${m.indices === 'mots' ? 800 : 600};
        font-size:${g.taille * 0.3528 * k}px; line-height:${g.taille * 0.53 * k}px">`
        + lignes.map(l => `<div>${echapperSheet(l)}</div>`).join('') + '</div>';
    return html;
}

function dessinerMotsPdf(doc, item, slot, solution) {
    const g = geoMots(item, slot);
    const m = g.m;
    const dedans = new Set();
    if (solution) {
        m.mots.forEach(w => {
            for (let i = 0; i < w.longueur; i++) dedans.add(`${w.x + w.dx * i},${w.y + w.dy * i}`);
        });
    }

    if (solution) {
        // Le trait D'ABORD, les lettres par-dessus : l'inverse barrerait le mot
        // au lieu de le désigner.
        // Assez large pour désigner, assez clair pour qu'on lise la lettre au
        // travers : à pleine case, deux mots qui se croisent font une tache.
        doc.setDrawColor(249, 205, 216);
        doc.setLineWidth(g.cell * 0.46);
        m.mots.forEach(w => {
            const a = centreMot(g, w.x, w.y);
            const z = centreMot(g, w.x + w.dx * (w.longueur - 1), w.y + w.dy * (w.longueur - 1));
            doc.line(a.cx, a.cy, z.cx, z.cy);
        });
        doc.setLineWidth(0.4);
    } else {
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.45);
        doc.rect(g.x0, g.y0, g.cote, g.cote, 'S');
    }

    doc.setFontSize(Math.max(5, Math.min(g.cell * 2.1, 13)));
    m.grille.forEach((ligne, y) => {
        ligne.forEach((lettre, x) => {
            const c = centreMot(g, x, y);
            const chaude = !solution || dedans.has(`${x},${y}`);
            doc.setFont('helvetica', chaude ? 'bold' : 'normal');
            doc.setTextColor(...(chaude ? ENCRE.texte : [196, 201, 210]));
            doc.text(lettre, c.cx, c.cy + g.cell * 0.22, { align: 'center' });
        });
    });

    const lignes = indicesMots(m);
    const taille = g.taille;
    doc.setFont('helvetica', m.indices === 'mots' ? 'bold' : 'normal');
    doc.setFontSize(taille);
    doc.setTextColor(...ENCRE.texte);
    // EN COLONNES QUAND LA LISTE EST SOUS LA GRILLE. Une seule colonne y
    // aurait tiré huit mots sur toute la hauteur laissée libre, ou débordé.
    const colW = (g.listeW - 4 * (g.listeColonnes - 1)) / g.listeColonnes;
    const parCol = Math.ceil(lignes.length / g.listeColonnes);
    const interligne = taille * 0.53;
    let col = 0;
    let y = g.listeY + taille * 0.5;
    let dansLaColonne = 0;
    // Chaque indice est découpé à la largeur de sa colonne : une définition
    // d'un seul tenant sortait par la droite de la feuille.
    lignes.forEach(l => {
        if (dansLaColonne >= parCol && col < g.listeColonnes - 1) {
            col++; dansLaColonne = 0; y = g.listeY + taille * 0.5;
        }
        dansLaColonne++;
        doc.splitTextToSize(pourPdf(l), colW).forEach(part => {
            if (y > g.listeY + g.listeH) return;
            doc.text(part, g.listeX + col * (colW + 4), y);
            y += interligne;
        });
        y += interligne * 0.55;
    });
}

// --- CODER UNE FIGURE, SUR LE PAPIER ------------------------------------------
//
// L'exercice de codage est né pour l'ecran, mais c'est sur une feuille qu'il
// se fait depuis toujours : on trace les marques au crayon, on les efface, on
// recommence. Le meme noyau sert les deux — la figure est projetee dans la
// boite du bloc au lieu de la zone du SVG, et les marques se dessinent avec
// les memes fonctions de geometrie. Une figure imprimee est donc exactement
// celle de l'ecran.

const CODAGE_PIED = 5;   // la bande du bas, ou se nomme la figure

function geoCodage(item, slot) {
    const b = boiteDe(slot);
    const m = item.meta;
    const fig = construireFigureCodage(m.type, m.dims, m.rotation);
    const cadre = { x: b.x, y: b.y, w: b.w, h: Math.max(10, b.h - CODAGE_PIED) };
    const pad = Math.min(cadre.w, cadre.h) * 0.15;
    const P = pointsProjetesCodage(fig, { ...cadre, pad });
    const L = Math.max(1.2, Math.min(cadre.w, cadre.h) * 0.035);
    return { b, fig, P, L, cadre, ids: m.segments, pts: m.points,
        avecDiagonales: m.avecDiagonales !== false };
}

/** Ce qu'il y a a tracer : des traits, des points, des mots. */
function tracesCodage(g, solution) {
    const { P, fig, L, ids, pts } = g;
    const traits = [];
    const gras = [];
    // LE CONTOUR SUIT LES SOMMETS : trois pour un triangle (remarque 238).
    const sommets = sommetsDeCodage(fig);
    sommets.forEach((n, i) => gras.push([P[n], P[sommets[(i + 1) % sommets.length]]]));
    if (g.avecDiagonales) {
        traits.push([P.A, P.C]);
        traits.push([P.B, P.D]);
    }

    const marques = [];
    if (solution) {
        // Les paquets seulement : un côté égal à aucun autre ne se code pas.
        classesDeLongueurCodage(fig, ids).filter(c => c.length > 1).forEach((classe, i) => {
            classe.forEach(id => {
                traitsDeMarqueCodage(P[id[0]], P[id[1]], i + 1, L).forEach(t => marques.push(t));
            });
        });
        anglesDroitsDeCodage(fig, pts).forEach(nom => {
            const [b1, b2] = brasDeCodage(nom, fig);
            marques.push(pointsAngleDroitCodage(P[nom], P[b1], P[b2], L * 1.7));
        });
    }

    const centre = P.O || {
        x: sommets.reduce((t, n) => t + P[n].x, 0) / sommets.length,
        y: sommets.reduce((t, n) => t + P[n].y, 0) / sommets.length
    };
    const noms = sommets.map(n => {
        const dx = P[n].x - centre.x, dy = P[n].y - centre.y;
        const d = Math.hypot(dx, dy) || 1;
        return { t: n, x: P[n].x + (dx / d) * L * 2.4, y: P[n].y + (dy / d) * L * 2.4 };
    });
    if (g.avecDiagonales) noms.push({ t: 'O', x: P.O.x - L * 1.9, y: P.O.y + L * 2.2 });

    return { traits, gras, marques, noms };
}


function codagePreviewHtml(item, slot, k, solution) {
    return codagePreviewAvec(item, slot, k, solution, {});
}

// LES DEUX FICHES DES TRIANGLES (remarque 238) dessinent la même figure, avec
// deux réglages : `marques` force le codage (« Quel est ce triangle ? » donne
// un triangle DÉJÀ codé), `pied` remplace le nom sous la figure (« Nature : »
// à remplir, ou la réponse dans le corrigé).
function codagePreviewAvec(item, slot, k, solution, o) {
    const g = geoCodage(item, slot);
    const t = tracesCodage(g, o.marques ?? solution);
    const T = (v) => (v * k).toFixed(2);
    const ligne = ([a, b], w, couleur) => `<line x1="${T(a.x)}" y1="${T(a.y)}" x2="${T(b.x)}" `
        + `y2="${T(b.y)}" stroke="${couleur}" stroke-width="${(w * k).toFixed(2)}" stroke-linecap="round"/>`;
    let dedans = t.traits.map(seg => ligne(seg, 0.28, '#8a90a0')).join('');
    dedans += t.gras.map(seg => ligne(seg, 0.5, '#1a202c')).join('');
    dedans += t.marques.map(m => (m.length === 3
        ? `<path d="M ${T(m[0].x)} ${T(m[0].y)} L ${T(m[1].x)} ${T(m[1].y)} L ${T(m[2].x)} ${T(m[2].y)}"
             fill="none" stroke="#1a202c" stroke-width="${(0.42 * k).toFixed(2)}"/>`
        : ligne(m, 0.55, '#1a202c'))).join('');
    dedans += sommetsDeCodage(g.fig).map(n => `<circle cx="${T(g.P[n].x)}" cy="${T(g.P[n].y)}"
        r="${(0.5 * k).toFixed(2)}" fill="#1a202c"/>`).join('');
    if (g.avecDiagonales) {
        dedans += `<circle cx="${T(g.P.O.x)}" cy="${T(g.P.O.y)}" r="${(0.5 * k).toFixed(2)}" fill="#1a202c"/>`;
    }
    dedans += t.noms.map(n => `<text x="${T(n.x)}" y="${T(n.y)}" fill="#1a202c"
        font-size="${(3.1 * k).toFixed(2)}" font-weight="700" text-anchor="middle"
        dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif">${n.t}</text>`).join('');
    dedans += `<text x="${T(g.b.x + g.b.w / 2)}" y="${T(g.b.y + g.b.h - 1.2)}" fill="#6e7684"
        font-size="${(3 * k).toFixed(2)}" text-anchor="middle"
        font-family="Helvetica, Arial, sans-serif">${o.pied ? o.pied(item, solution) : nomTypeCodage(item.meta.type, item.meta)}</text>`;
    return `<svg style="position:absolute; left:0; top:0; width:100%; height:100%;
        overflow:visible; pointer-events:none">${dedans}</svg>`;
}

/** Le triangle est déjà codé ; sous lui, la nature à écrire — ou, au corrigé, la réponse. */
const PIED_NATURE = {
    marques: true,
    pied: (item, solution) => (solution ? `Triangle ${item.meta.nature}` : 'Nature : ____________________')
};

function dessinerCodagePdf(doc, item, slot, solution) {
    dessinerCodagePdfAvec(doc, item, slot, solution, {});
}

function dessinerCodagePdfAvec(doc, item, slot, solution, o) {
    const g = geoCodage(item, slot);
    const t = tracesCodage(g, o.marques ?? solution);

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.28);
    t.traits.forEach(([a, b]) => doc.line(a.x, a.y, b.x, b.y));

    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.5);
    t.gras.forEach(([a, b]) => doc.line(a.x, a.y, b.x, b.y));

    doc.setLineWidth(0.45);
    t.marques.forEach(m => {
        if (m.length === 3) {
            doc.line(m[0].x, m[0].y, m[1].x, m[1].y);
            doc.line(m[1].x, m[1].y, m[2].x, m[2].y);
        } else {
            doc.line(m[0].x, m[0].y, m[1].x, m[1].y);
        }
    });

    doc.setFillColor(...ENCRE.trait);
    sommetsDeCodage(g.fig).concat(g.avecDiagonales ? ['O'] : [])
        .forEach(n => doc.circle(g.P[n].x, g.P[n].y, 0.5, 'F'));

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...ENCRE.texte);
    t.noms.forEach(n => doc.text(n.t, n.x, n.y, { align: 'center', baseline: 'middle' }));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...ENCRE.gris);
    doc.text(pourPdf(o.pied ? o.pied(item, solution) : nomTypeCodage(item.meta.type, item.meta)),
        g.b.x + g.b.w / 2, g.b.y + g.b.h - 1.2, { align: 'center' });
}

// --- LES DINGBATS SUR PAPIER --------------------------------------------------
//
// RÉMY : « Faire le pdf pour … Ding Bats ». C'est le jeu du catalogue qui
// demandait le moins à l'écran et qui n'avait pourtant aucune feuille : rien
// n'y est animé, rien ne s'y clique, on REGARDE et l'on dit ce qu'on lit. Un
// dingbat sur une photocopie de début d'heure, c'est son usage naturel — et au
// tableau, c'est celui d'où il vient.
//
// LA MISE EN PAGE VIENT DE `core/dingbatPlan.js`, qui rend des formes en
// millimètres : l'aperçu et le PDF consomment la MÊME liste. L'aperçu ne
// réemploie donc PAS le HTML de l'écran — il montrerait une mise en page que
// l'imprimante ne sortira jamais, et l'on jugerait l'une pour valider l'autre.
//
// LA MESURE DES TEXTES EST CELLE DU SOCLE (`largeurTexte`), des deux côtés :
// c'est ce qui garantit que l'aperçu et le PDF posent les mots au même
// endroit. Une estimation partagée vaut mieux qu'une mesure exacte d'un seul
// côté.

/** La largeur d'un texte, en millimètres, pour un corps donné en millimètres. */
const mesurerDingbat = (texte, corps) => String(texte).length * corps * 0.58;

/**
 * LA GÉOMÉTRIE D'UN BLOC : l'énigme en haut, la ligne de réponse en bas.
 *
 * LA LIGNE DE RÉPONSE N'EST PAS UNE CASE. Un dingbat se répond en FRANÇAIS —
 * « racine carrée », « droites parallèles » —, pas en un chiffre : c'est une
 * ligne qu'il faut, et large. La règle est écrite dans `css/modules.css` à
 * propos de `.dg-champ`, et elle vaut tout autant sur le papier.
 */
function geoDingbat(item, slot) {
    const b = boiteDe(slot);
    const ligne = Math.max(7, Math.min(b.h * 0.2, 11));
    return {
        // L'ÉNIGME ELLE-MÊME voyage dans `meta.dingbat` ; la réponse est celle
        // qu'on écrit au tableau — `reponsePapier` —, pas la liste des
        // variantes que le juge accepte.
        enigme: item.meta.dingbat,
        reponse: item.reponsePapier || item.answer || '',
        b, ligne,
        scene: { x: b.x + 2, y: b.y, w: b.w - 4, h: b.h - ligne },
        ligneY: b.y + b.h - ligne * 0.45
    };
}

/** Le cadre d'une forme, en chemin SVG — les mêmes sommets que le PDF. */
function sommetsDeLaForme(f) {
    const { x, y, w, h } = f;
    switch (f.forme) {
    case 'triangle': return [[x + w / 2, y], [x + w, y + h], [x, y + h]];
    case 'losange': return [[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]];
    // LE CUBE N'EST PAS UN CARRÉ, et c'est toute la différence entre « racine
    // carrée » et « racine cubique ». Les mêmes proportions qu'à l'écran.
    case 'cube': return [[x + w * 0.22, y + h * 0.10], [x + w, y + h * 0.10],
        [x + w, y + h * 0.78], [x + w * 0.78, y + h], [x, y + h], [x, y + h * 0.32]];
    // LE COIN : deux traits, et rien d'autre. C'est l'équerre de l'angle droit.
    case 'coin': return null;
    default: return null;
    }
}

function dingbatPreviewHtml(item, slot, k, solution) {
    const g = geoDingbat(item, slot);
    const T = (v) => (v * k).toFixed(2);
    const plan = planDuDingbat(g.enigme, g.scene, mesurerDingbat);
    const encreTrait = `rgb(${ENCRE.trait.join(',')})`;
    const encreGris = `rgb(${ENCRE.gris.join(',')})`;
    let d = '';

    for (const f of plan.formes) {
        if (f.t === 'forme') {
            const pts = sommetsDeLaForme(f);
            if (f.forme === 'cercle') {
                d += `<ellipse cx="${T(f.x + f.w / 2)}" cy="${T(f.y + f.h / 2)}"
                    rx="${T(f.w / 2)}" ry="${T(f.h / 2)}" fill="none"
                    stroke="${encreTrait}" stroke-width="${T(0.6)}"/>`;
            } else if (f.forme === 'coin') {
                d += `<path d="M ${T(f.x)} ${T(f.y)} L ${T(f.x)} ${T(f.y + f.h)} `
                    + `L ${T(f.x + f.w)} ${T(f.y + f.h)}" fill="none" stroke="${encreTrait}"
                    stroke-width="${T(0.8)}"/>`;
            } else if (pts) {
                d += `<polygon points="${pts.map(([px, py]) => `${T(px)},${T(py)}`).join(' ')}"
                    fill="none" stroke="${encreTrait}" stroke-width="${T(0.6)}"/>`;
            } else {
                d += `<rect x="${T(f.x)}" y="${T(f.y)}" width="${T(f.w)}" height="${T(f.h)}"
                    rx="${T(0.6)}" fill="none" stroke="${encreTrait}" stroke-width="${T(0.6)}"/>`;
            }
        } else if (f.t === 'trait' || f.t === 'barre') {
            const x1 = f.t === 'barre' ? f.cx - f.w / 2 : f.x1;
            const x2 = f.t === 'barre' ? f.cx + f.w / 2 : f.x2;
            const y1 = f.t === 'barre' ? f.cy : f.y1;
            const y2 = f.t === 'barre' ? f.cy : f.y2;
            d += `<line x1="${T(x1)}" y1="${T(y1)}" x2="${T(x2)}" y2="${T(y2)}"
                stroke="${f.marque || f.t === 'barre' ? encreGris : encreTrait}"
                stroke-width="${T(f.epaisseur || 0.4)}"
                ${f.pointille ? `stroke-dasharray="${T(1.2)} ${T(1)}"` : ''}/>`;
        } else if (f.t === 'point') {
            d += `<circle cx="${T(f.cx)}" cy="${T(f.cy)}" r="${T(f.r)}" fill="${encreGris}"/>`;
        } else if (f.t === 'fleche') {
            const p = Math.max(0.6, (f.epaisseur || 0.4) * 3);
            d += `<line x1="${T(f.x1)}" y1="${T(f.y1)}" x2="${T(f.x2 - p)}" y2="${T(f.y2)}"
                stroke="${encreGris}" stroke-width="${T(f.epaisseur || 0.4)}"/>`;
            d += `<polygon points="${T(f.x2)},${T(f.y2)} ${T(f.x2 - p)},${T(f.y2 - p * 0.6)}
                ${T(f.x2 - p)},${T(f.y2 + p * 0.6)}" fill="${encreGris}"/>`;
        }
    }

    let html = `<svg class="fx-abs" style="position:absolute; left:0; top:0; overflow:visible"
        width="1" height="1">${d}</svg>`;
    for (const f of plan.formes) {
        if (f.t !== 'mot') continue;
        // LE MIROIR ET LA ROTATION SONT DES TRANSFORMATIONS DU DESSIN, pas du
        // texte : on les pose sur la boîte, autour de son centre, exactement
        // comme le PDF les posera.
        const tr = [];
        if (f.angle) tr.push(`rotate(${f.angle}deg)`);
        if (f.miroir) tr.push('scaleX(-1)');
        // LE CORPS PASSE PAR LE MÊME FACTEUR QUE DANS LE PDF — 0,72 — sans
        // quoi l'aperçu dessine des lettres QUARANTE POUR CENT plus grosses
        // aux mêmes coordonnées : mesuré, « 3,14159 » aux lettres serrées
        // s'empilait en bouillie à l'écran et sortait juste sur la feuille.
        html += `<div class="fx-dg-mot${f.pale ? ' fx-dg-mot--pale' : ''}"
            style="left:${T(f.cx)}px; top:${T(f.cy)}px; font-size:${T(f.corps * 0.72)}px;
            transform:translate(-50%,-50%)${tr.length ? ' ' + tr.join(' ') : ''}"
            >${echapperSheet(f.texte)}</div>`;
    }
    // LA LIGNE DE RÉPONSE, et sur la correction la réponse elle-même.
    html += `<div class="fx-dg-ligne" style="left:${T(g.b.x + g.b.w * 0.12)}px;
        top:${T(g.ligneY)}px; width:${T(g.b.w * 0.76)}px;
        font-size:${T(Math.min(g.ligne * 0.62, 4.2))}px">${
    solution ? echapperSheet(g.reponse) : ''}</div>`;
    return html;
}

function dessinerDingbatPdf(doc, item, slot, solution, champ) {
    const g = geoDingbat(item, slot);
    const plan = planDuDingbat(g.enigme, g.scene, mesurerDingbat);

    for (const f of plan.formes) {
        if (f.t === 'forme') {
            doc.setDrawColor(...ENCRE.trait);
            doc.setLineWidth(f.forme === 'coin' ? 0.8 : 0.6);
            if (f.forme === 'cercle') {
                doc.ellipse(f.x + f.w / 2, f.y + f.h / 2, f.w / 2, f.h / 2, 'S');
            } else if (f.forme === 'coin') {
                doc.line(f.x, f.y, f.x, f.y + f.h);
                doc.line(f.x, f.y + f.h, f.x + f.w, f.y + f.h);
            } else {
                const pts = sommetsDeLaForme(f);
                if (!pts) { doc.roundedRect(f.x, f.y, f.w, f.h, 0.6, 0.6, 'S'); continue; }
                const suite = pts.slice(1).concat([pts[0]])
                    .map(([px, py], j) => [px - pts[j][0], py - pts[j][1]]);
                doc.lines(suite, pts[0][0], pts[0][1], [1, 1], 'S', true);
            }
        } else if (f.t === 'trait' || f.t === 'barre') {
            doc.setDrawColor(...(f.marque || f.t === 'barre' ? ENCRE.gris : ENCRE.trait));
            doc.setLineWidth(f.epaisseur || 0.4);
            if (f.pointille && doc.setLineDashPattern) doc.setLineDashPattern([1.2, 1], 0);
            if (f.t === 'barre') doc.line(f.cx - f.w / 2, f.cy, f.cx + f.w / 2, f.cy);
            else doc.line(f.x1, f.y1, f.x2, f.y2);
            if (f.pointille && doc.setLineDashPattern) doc.setLineDashPattern([], 0);
        } else if (f.t === 'point') {
            doc.setFillColor(...ENCRE.gris);
            doc.circle(f.cx, f.cy, f.r, 'F');
        } else if (f.t === 'fleche') {
            const p = Math.max(0.6, (f.epaisseur || 0.4) * 3);
            doc.setDrawColor(...ENCRE.gris);
            doc.setLineWidth(f.epaisseur || 0.4);
            doc.line(f.x1, f.y1, f.x2 - p, f.y2);
            doc.setFillColor(...ENCRE.gris);
            doc.lines([[-p, -p * 0.6], [0, p * 1.2], [p, -p * 0.6]], f.x2, f.y2, [1, 1], 'F', true);
        }
    }

    for (const f of plan.formes) {
        if (f.t !== 'mot') continue;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(f.corps / 0.3528 * 0.72);
        // LE MOT PÂLE RESTE DE L'ENCRE, PLUS CLAIRE. L'opacité n'existe pas
        // dans un PDF sans état graphique ; un gris moyen dit la même chose et
        // survit mieux à la photocopieuse.
        doc.setTextColor(...(f.pale ? ENCRE.grille : ENCRE.trait));
        // ── CENTRER UN MOT TOURNÉ : ON NE PEUT PAS LE DEMANDER À jsPDF ────
        //
        // MESURÉ, une croix rouge posée à l'endroit demandé et le mot écrit
        // par-dessus : avec `angle`, jsPDF applique le décalage de `align`
        // AVANT de tourner. Un mot vertical sortait donc décalé d'une
        // demi-longueur SUR LE CÔTÉ, et c'est ce qui faisait grimper
        // « DROITE » par-dessus le titre du bloc.
        //
        // On calcule donc le point de départ nous-mêmes : la ligne d'écriture
        // part dans la direction (cos A, −sin A) — l'angle de jsPDF tourne
        // dans l'autre sens que celui du CSS, d'où le signe. À zéro degré, le
        // calcul retombe exactement sur `align: 'center'`.
        const A = -(f.angle || 0);
        const rad = A * Math.PI / 180;
        const large = doc.getTextWidth(pourPdf(f.texte));
        // ET `baseline: 'middle'` SOUFFRE DU MÊME MAL que `align` : sous
        // rotation, le décalage perpendiculaire part dans la direction de la
        // PAGE au lieu de celle du texte, et un mot vertical sortait décalé
        // d'une demi-hauteur de capitale sur le côté. On reste donc sur la
        // ligne d'écriture — le réglage par défaut — et l'on pose le point de
        // départ soi-même, dans les deux directions.
        //
        //   · le long de la ligne   (cos A, −sin A) : reculer d'une demi-largeur ;
        //   · perpendiculairement   (sin A,  cos A) : descendre d'une demi-capitale,
        //     puisque le milieu visuel d'une majuscule est au-dessus de sa ligne.
        const demiCap = f.corps * 0.72 * 0.36;
        const sx = f.cx - Math.cos(rad) * large / 2 + Math.sin(rad) * demiCap;
        const sy = f.cy + Math.sin(rad) * large / 2 + Math.cos(rad) * demiCap;
        const options = {};
        if (A) options.angle = A;
        // LE MIROIR N'EXISTE PAS EN jsPDF. On le fait à la main avec la
        // matrice de transformation du PDF — `\-1 0 0 1 2x 0 cm` renvoie
        // l'abscisse de part et d'autre de x. Sans lui, « un mot RETOURNÉ
        // comme dans un miroir » s'imprimait à l'endroit, et l'énigme n'avait
        // plus de réponse.
        // ── LE MIROIR N'EXISTE PAS EN jsPDF ───────────────────────────────
        //
        // On le fait avec la matrice de transformation du PDF lui-même :
        // `-1 0 0 1 2X 0 cm` renvoie l'abscisse de part et d'autre de X, donc
        // le mot se retourne sans bouger de place. Sans elle, « un mot
        // RETOURNÉ comme dans un miroir » s'imprimait à l'endroit et l'énigme
        // n'avait plus de réponse.
        //
        // ON ENCADRE PAR `q` ET `Q` : la matrice vaudrait sinon pour tout ce
        // qu'on dessine ensuite, et la feuille entière partirait à l'envers.
        if (f.miroir && doc.internal && typeof doc.internal.write === 'function') {
            const k = doc.internal.scaleFactor;
            doc.internal.write('q');
            doc.internal.write(`-1 0 0 1 ${(f.cx * 2 * k).toFixed(3)} 0 cm`);
            doc.text(pourPdf(f.texte), sx, sy, options);
            doc.internal.write('Q');
            continue;
        }
        doc.text(pourPdf(f.texte), sx, sy, options);
    }

    // LA LIGNE DE RÉPONSE : des pointillés larges, pas une case.
    const x = g.b.x + g.b.w * 0.12;
    const w = g.b.w * 0.76;
    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.3);
    doc.line(x, g.ligneY + g.ligne * 0.25, x + w, g.ligneY + g.ligne * 0.25);
    if (solution) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.min(g.ligne * 0.62, 4.2) / 0.3528 * 0.8);
        doc.setTextColor(...ENCRE.trait);
        doc.text(pourPdf(g.reponse), x + w / 2, g.ligneY + g.ligne * 0.1, { align: 'center' });
    } else if (champ) {
        champ(x, g.ligneY - g.ligne * 0.35, w, g.ligne * 0.6);
    }
}

export const RENDUS_MOTS = {
    dingbat: {
        titre: 'Dingbats',
        consigne: () => 'Chaque énigme cache une expression dans la FAÇON dont les mots '
            + 'sont posés : rien n\'est dessiné, c\'est leur place qui parle. Regarde '
            + 'd\'abord le MOT, puis ce qui lui arrive — il est dans une forme, autour '
            + 'd\'une forme, répété, retourné, coupé, écarté. Dis-le à voix haute : '
            + 'beaucoup se résolvent par l\'oreille. Écris ensuite ce que tu lis.',
        previewGrille: dingbatPreviewHtml,
        pdfGrille: dessinerDingbatPdf,
        nomBloc: 'Énigme', nomBlocs: 'énigmes',
        // SIX PAR PAGE, EN DEUX COLONNES. Un dingbat se REGARDE : « RACINE »
        // dans un carré de deux centimètres n'est plus une énigme, c'est un
        // test de vue. Et il lui faut sa ligne de réponse en français, qui est
        // large par nature.
        proportions: { w: 1, h: 0.62 },
        disposition: { cols: 2, rows: 3, maxCols: 3, maxRows: 4 },
        parLigneDefaut: 2
    },
    codage: {
        titre: 'Coder les figures',
        consigne: () => 'CODE CHAQUE FIGURE. Pose la MÊME marque — un trait, deux traits, trois '
            + 'traits, une croix — sur les segments qui ont la même longueur, et le petit carré '
            + 'de l\'angle droit là où l\'angle est droit. Les diagonales comptent pour deux '
            + 'segments chacune, coupés au point O. Une marque affirme une égalité : deux '
            + 'segments de longueurs différentes ne peuvent pas porter la même.',
        previewGrille: codagePreviewHtml,
        pdfGrille: dessinerCodagePdf,
        nomBloc: 'Figure', nomBlocs: 'figures',
        disposition: { cols: 3, rows: 2, maxCols: 4, maxRows: 3 },
        parLigneDefaut: 3
    },
    // LES TRIANGLES PARTICULIERS (remarque 238), dans les deux sens.
    codageTriangle: {
        titre: 'Coder les triangles',
        consigne: () => 'CODE CHAQUE TRIANGLE. Pose la MÊME marque sur les côtés qui ont la '
            + 'même longueur, et le petit carré là où l\'angle est droit. Un côté qui n\'est '
            + 'égal à aucun autre ne se code pas. Le nom sous la figure dit tout ce qu\'il faut '
            + 'savoir — le sommet principal compris.',
        previewGrille: codagePreviewHtml,
        pdfGrille: dessinerCodagePdf,
        nomBloc: 'Triangle', nomBlocs: 'triangles',
        disposition: { cols: 3, rows: 2, maxCols: 4, maxRows: 3 },
        parLigneDefaut: 3
    },
    natureTriangle: {
        titre: 'Quel est ce triangle ?',
        consigne: () => 'DONNE LA NATURE DE CHAQUE TRIANGLE, la plus précise : isocèle (en '
            + 'quel sommet ?), équilatéral, rectangle (en quel sommet ?), rectangle isocèle, '
            + 'ou quelconque. On ne lit QUE le codage : ce qui a l\'air égal ou droit ne '
            + 'compte pas.',
        previewGrille: (item, slot, k, solution) => codagePreviewAvec(item, slot, k, solution, PIED_NATURE),
        pdfGrille: (doc, item, slot, solution) => dessinerCodagePdfAvec(doc, item, slot, solution, PIED_NATURE),
        nomBloc: 'Triangle', nomBlocs: 'triangles',
        disposition: { cols: 3, rows: 2, maxCols: 4, maxRows: 3 },
        parLigneDefaut: 3
    },
    anagrammes: {
        titre: 'Anagrammes du vocabulaire',
        consigne: (items) => {
            const avecDef = items[0] && items[0].meta.avecDef !== false;
            const commun = 'REMETS LES LETTRES DANS L\'ORDRE. Chaque suite de lettres cache un mot '
                + 'de mathématiques : écris-le dans les cases, une lettre par case.';
            return avecDef
                ? `${commun} La définition est là pour te guider — relis-la une fois le mot trouvé.`
                : `${commun} Aucune définition ici : ce sont les lettres seules qui doivent parler.`;
        },
        previewGrille: anagrammesPreviewHtml,
        pdfGrille: dessinerAnagrammesPdf,
        nomBloc: 'Liste', nomBlocs: 'listes',
        titreAGauche: true,
        // UNE LISTE PAR PAGE, ET PAS DEUX.
        //
        // Chaque entrée prend maintenant DEUX lignes — le mot avec ses cases,
        // puis la définition. Deux listes empilées donnaient donc la moitié de
        // la hauteur à chacune : mesuré sur la fiche d'un exercice seul, le mot
        // mélangé tombait à 7,6 pixels et la définition à 5,1, illisibles l'un
        // comme l'autre. Et deux listes CÔTE À CÔTE seraient pires encore :
        // c'est la largeur entière qui permet à la définition de tenir sur une
        // ligne.
        disposition: { cols: 1, rows: 1, maxCols: 1, maxRows: 1 },
        // LA LARGEUR DE LA PAGE, ET PAS LE CARRÉ PAR DÉFAUT.
        //
        // Rémy : « tu vois le gâchis de place ». Mesuré sur le cahier d'un
        // parcours : la page fait 700 pixels, le bloc en recevait 307 — 198
        // perdus à gauche, 196 à droite, plus de la moitié de la feuille. En
        // cause, le plafond commun de `core/fiche.js`, qui inscrit un bloc dans
        // un carré de 78 mm : juste pour un sudoku, absurde pour une liste de
        // mots, qui est large et basse et dont la définition court sur la ligne.
        grilleMax: 400,
        // ET LA HAUTEUR SUIT LE NOMBRE DE MOTS, puisque chacun prend maintenant
        // DEUX lignes : le mot avec ses cases, puis la définition. Quinze
        // millimètres par entrée sur une largeur de page (182 mm en A4
        // portrait), plafonnés pour qu'une liste de seize mots ne réclame pas
        // plus d'une page — au-delà, c'est `hEntree` qui se resserre.
        proportions: (items) => {
            const n = Math.max(1, ...(items || []).map(it => ((it.meta || {}).lignes || []).length));
            return { w: 1, h: Math.max(0.35, Math.min(1.2, (n * HAUTEUR_ENTREE_MAX + 2) / 182)) };
        },
        parLigneDefaut: 1
    },
    motcode: {
        titre: 'Mot codé du vocabulaire',
        consigne: (items) => 'CHAQUE LETTRE EST REMPLACÉE PAR UN NUMÉRO, le même partout dans '
            + 'la grille. Les mots se lisent en anneau autour du cadre : une flèche marque le '
            + 'début de chacun et le sens dans lequel il se lit. LA CLÉ, sous la grille, '
            + 'COMMENCE PAR UN MOT — ses lettres sont déjà posées partout où leur numéro '
            + 'reparaît, et c\'est de là qu\'on part. Retrouve les autres — deux numéros '
            + 'différents ne cachent jamais la même lettre — et '
            + 'reporte chaque trouvaille dans la clé. Tous les mots sont du vocabulaire du cours'
            + (items && items[0] && items[0].meta && THEMES_MOTCODE[items[0].meta.theme]
                ? ` (${THEMES_MOTCODE[items[0].meta.theme].toLowerCase()})` : '') + '.',
        previewGrille: motCodePreviewHtml,
        pdfGrille: dessinerMotCodePdf,
        nomBloc: 'Grille', nomBlocs: 'grilles',
        titreAGauche: true,
        // Une grille par page : la clé prend déjà deux rangées, et à deux
        // grilles les cases tombent sous trois millimètres.
        //
        // C'ÉTAIT VRAI DE CE PLAFOND-LÀ, ET L'EXERCICE PEUT LE LEVER. Rémy,
        // après relecture : « mets deux colonnes par défaut ». Ce que dit
        // `colonnesPapier` sur l'exercice l'emporte sur ce que le rendu a
        // mesuré une fois — c'est le professeur qui a la feuille sous les yeux.
        disposition: { cols: 1, rows: 1, maxCols: 1, maxRows: 1 },
        parLigneDefaut: 1
    },
    motscroises: {
        titre: 'Mots croisés du vocabulaire',
        consigne: () => 'REMPLIS LA GRILLE. Chaque définition donne un mot du cours ; le nombre '
            + 'entre parenthèses est son nombre de lettres. Commence par ceux dont tu es sûr : '
            + 'chaque mot trouvé donne une lettre à ceux qui le croisent, et c\'est là toute '
            + 'l\'aide dont tu disposes.',
        previewGrille: motsCroisesPreviewHtml,
        pdfGrille: dessinerMotsCroisesPdf,
        nomBloc: 'Grille', nomBlocs: 'grilles',
        titreAGauche: true,
        // UNE GRILLE PAR PAGE : à deux, un 15 × 18 tombe sous trois millimètres
        // par case, et les définitions ne tiennent plus.
        disposition: { cols: 1, rows: 1, maxCols: 1, maxRows: 1 },
        // LA LARGEUR DE LA PAGE. Même gâchis que pour les anagrammes, et plus
        // visible encore : le bloc recevait 327 pixels sur 700, si bien que les
        // définitions se serraient dans 117 pixels et prenaient QUATRE ou CINQ
        // lignes chacune — 40 définitions sur 40 — pendant que la moitié de la
        // feuille restait blanche. `disposerMotsCroises` sait déjà poser les
        // listes à côté de la grille plutôt qu'en dessous : encore fallait-il
        // lui donner la place de le faire.
        grilleMax: 400,
        // ET LA PAGE ENTIÈRE EN HAUTEUR. Sans cela le bloc restait un CARRÉ —
        // 182 mm de haut pour 240 disponibles —, et les dernières définitions
        // se faisaient couper net en bas : « Mesure plus de cent quatre-vingts
        // degrés : il rentre vers l'in… ». Une grille par page était déjà la
        // règle (`disposition` juste au-dessus) ; il manquait de le dire à la
        // mise en page du cahier, qui raisonne en proportions.
        proportions: 'plein',
        parLigneDefaut: 1
    },
    motscaches: {
        titre: 'Mots cachés du vocabulaire',
        consigne: (items) => {
            const m = (items[0] && items[0].meta) || {};
            // LA CONSIGNE COMMENCE PAR CE QU'IL FAUT FAIRE. Le reste est du
            // mode d'emploi : un élève qui lit trois lignes avant de savoir
            // ce qu'on lui demande a déjà décroché.
            const commun = 'TROUVE LES MOTS CACHÉS. Ils se lisent dans tous les sens : '
                + 'horizontalement, verticalement, en diagonale — et parfois à l\'envers. '
                + 'Entoure chacun dans la grille.';
            if (m.indices === 'definitions') {
                return `${commun} Ici les mots ne sont pas donnés : chaque définition en `
                    + 'désigne un seul. Écris-le sur la ligne, puis va le chercher.';
            }
            // COMBIEN DE LETTRES SONT DU BRUIT. Rémy le veut écrit : dans une
            // grille serrée, savoir qu'il ne reste que douze lettres au hasard
            // change la façon de chercher — presque tout ce qu'on voit fait
            // partie d'un mot. C'est une information de jeu, pas une
            // statistique.
            const n = Number(m.aleatoires);
            const bruit = Number.isFinite(n)
                ? ` Dans cette grille, ${n} lettre${n > 1 ? 's' : ''} seulement `
                    + `${n > 1 ? 'ont été tirées' : 'a été tirée'} au hasard.`
                : '';
            if (m.indices === 'les-deux') {
                return `${commun} La définition est là pour que le mot veuille dire quelque `
                    + 'chose — relis-la une fois le mot trouvé.' + bruit;
            }
            return commun + bruit;
        },
        previewGrille: motsPreviewHtml,
        pdfGrille: dessinerMotsPdf,
        nomBloc: 'Grille',
        titreAGauche: true,
        // UNE GRILLE PAR PAGE. À deux, un 12 × 12 tombe sous quatre millimètres
        // par lettre : on ne cherche plus des mots, on plisse les yeux.
        // (Ce défaut cède devant `colonnesPapier` : Rémy en veut deux.)
        disposition: { cols: 1, rows: 1, maxCols: 1, maxRows: 1 },
        parLigneDefaut: 1
    },
};
