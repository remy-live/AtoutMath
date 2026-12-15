// « Le Chat Géomètre » — repasser des figures en programmant le chat.
//
// L'exercice n'est pas un cours de code déguisé : c'est de la GÉOMÉTRIE. Ce
// qu'on travaille, niveau après niveau, c'est l'angle dont il faut tourner
// pour fermer une figure — et la découverte que pour un polygone régulier à
// n côtés, cet angle vaut 360 ÷ n. Les blocs sont le moyen ; l'angle est
// l'objet.
//
// La progression est écrite à la main, pas tirée au sort. Chaque niveau a une
// raison d'exister et prépare le suivant :
//   1-2   un côté, puis un angle : on ne manipule qu'un nombre
//   3     le carré à la main, huit blocs — pénible EXPRÈS
//   4     le même carré avec « répéter » : le soulagement est l'argument
//   5-7   triangle, hexagone, octogone : 360 ÷ n se laisse deviner
//   8-11  stylo levé, figures composées : escalier, croix, maison
//   12    l'étoile à 5 branches, où l'angle dépasse 90°
//
// Chaque niveau porte SA palette : au niveau 1 il n'y a qu'« avancer ». C'est
// ce qui fait tenir l'écran d'un téléphone, et c'est aussi ce qui rend la
// progression lisible — un bloc nouveau est un événement.

import { makeItem } from '../items.js';
import { executer } from '../scratchVM.js';

/**
 * LE PROGRAMME EN TOUTES LETTRES, sur une ligne — ce que dit « Donne-moi la
 * réponse ». Rémy, capture à l'appui : « l'indice est complexe !!!! ».
 * L'indice imprimait la réponse telle qu'elle est rangée :
 * [{"type":"repeter","valeur":3,"corps":[…]}]. Un élève de sixième y lit du
 * code, pas un programme.
 */
export function programmeEnMots(script) {
    const dire = (b) => {
        switch (b.type) {
            case 'avancer': return `avancer de ${b.valeur} pas`;
            case 'droite': return `tourner à droite de ${b.valeur}°`;
            case 'gauche': return `tourner à gauche de ${b.valeur}°`;
            case 'orienter': return `s'orienter à ${b.valeur}°`;
            case 'allerA': return `aller à x : ${b.valeur}, y : ${b.valeur2}`;
            case 'stylo': return 'poser le stylo';
            case 'leveStylo': return 'lever le stylo';
            case 'repeter': return `répéter ${b.valeur} fois [ ${(b.corps || []).map(dire).join(', ')} ]`;
            default: return String(b.type || '');
        }
    };
    return (Array.isArray(script) ? script : []).map(dire).join(', puis ');
}
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';

const SKILL = 'geo.figure.programme';

// Raccourcis d'écriture des scripts modèles.
const av = (n) => ({ type: 'avancer', valeur: n });
const dr = (n) => ({ type: 'droite', valeur: n });
const ga = (n) => ({ type: 'gauche', valeur: n });
const po = () => ({ type: 'stylo' });
const le = () => ({ type: 'leveStylo' });
const va = (x, y) => ({ type: 'allerA', valeur: x, valeur2: y });
const rep = (n, corps) => ({ type: 'repeter', valeur: n, corps });

/** Le corps d'un polygone régulier : le cœur de l'exercice. */
const polygone = (n, cote) => rep(n, [av(cote), dr(360 / n)]);

/**
 * Recale le point de départ pour que la figure tombe au MILIEU de la scène.
 *
 * Écrire les coordonnées de départ à la main est une source d'erreurs sans
 * fin : ajouter un côté à un polygone en déplace le centre, et la figure sort
 * du cadre sans que rien ne le signale. On exécute donc le modèle depuis
 * l'origine, on mesure son encombrement, et on décale le départ d'autant.
 *
 * Exception : un modèle qui contient « aller à » vise des coordonnées
 * ABSOLUES ; les décaler ne déplacerait qu'une partie de la figure. Ces
 * niveaux-là déclarent donc leur départ eux-mêmes, et on les laisse tels quels.
 */
function centrer(niveau) {
    const depart = { ...niveau.depart };
    if (!contientAllerA(niveau.modele)) {
        const pts = executer(niveau.modele, { ...depart, x: 0, y: 0 }).traces.flat();
        if (pts.length) {
            const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
            // Arrondi au carreau : un carreau vaut 10 pas, et une figure dont
            // le départ tombe à 3,7 pas d'une ligne ne se lit plus. On compte
            // les côtés en carreaux ou on ne les compte pas.
            depart.x = Math.round(-(Math.min(...xs) + Math.max(...xs)) / 2 / 10) * 10;
            depart.y = Math.round(-(Math.min(...ys) + Math.max(...ys)) / 2 / 10) * 10;
        }
    }
    return { depart, figure: executer(niveau.modele, depart).traces };
}

function contientAllerA(script) {
    for (const b of script || []) {
        if (b.type === 'allerA') return true;
        if (b.corps && contientAllerA(b.corps)) return true;
    }
    return false;
}

// ── LES LONGUEURS SONT ÉCRITES POUR UN CARREAU DE DIX PAS ───────────────────
//
// RÉMY, 2 décembre : « faire des carreaux plus grand et un carreau c'est soit
// un pas, soit 10 pas ». Les figures faisaient jusqu'à douze carreaux de côté,
// sur une scène qui en montrait dix-huit : des carreaux de treize pixels, que
// personne ne compte. ELLES SONT MAINTENANT PETITES EN CARREAUX — six pour le
// carré, huit pour le triangle — et c'est ce qui rend les carreaux grands :
// la scène n'en montre plus qu'une douzaine.
//
// ET UN CARREAU NE VAUT PLUS QUE DIX PAS, OU UN. Il valait dix, vingt,
// vingt-cinq, cinquante ou cent selon la figure, et changeait au lancement —
// voir `scratchScene.js`. Le réglage « un carreau vaut » choisit entre les
// deux ; les longueurs ci-dessous sont celles du carreau de dix, et
// `generate` les divise quand le professeur a pris le carreau d'un pas.
//
// UN TEXTE QUI CITE UNE LONGUEUR EST UNE FONCTION : elle reçoit `p`, qui écrit
// « 60 pas » ou « 6 pas » selon le réglage. Un texte figé dirait « 60 pas » à
// l'élève dont le bloc porte un 6.
//
// ET CES TEXTES S'ÉCRIVENT SANS LE DRAPEAU « ⚑ ». Il est sur le bouton et sur
// le bloc jaune, à l'écran ; mais une consigne part aussi sur le papier et dans
// la voix, où ce signe s'imprime « ? » et ne se dit pas. Trouvé par
// tests/caracteresDuPapier.test.mjs : on écrit « Lancer » et « le drapeau ».
//
// ── `marche` EST L'IDENTIFIANT ENREGISTRÉ, ET IL NE BOUGE PAS ───────────────
//
// Les séances de Rémy retiennent les figures cochées par ce numéro. Les douze
// premières gardent donc le leur — « 5 » reste le triangle — et les cinq
// tracés ajoutés le 2 décembre prennent la suite (13 à 17), bien qu'ils se
// JOUENT au début ; les quatre figures sans tourner du 3 décembre, 18 à 21. L'ordre de cette liste est l'ordre de la progression ; le
// numéro affiché à l'élève est la place dans la liste, pas `marche`.
const NIVEAUX = [
    {
        id: 'trait', marche: '1', titre: 'Un seul trait',
        consigne: 'Le bloc est déjà posé. Touche son nombre, choisis la bonne longueur, puis appuie sur « Lancer ».',
        palette: ['avancer'],
        depart: { dir: 90, stylo: true },
        modele: [av(60)],
        // Le bloc est déjà posé : il ne reste que le nombre à trouver.
        amorce: [av(30)],
        aide: [(p) => `Compte les carreaux du trait : il y en a 6. Un carreau vaut ${p(10)}.`,
            (p) => `6 carreaux, c'est ${p(60)}. Touche le nombre dans le bloc pour le changer.`],
        lecon: (p) => `Le chat avance dans la direction où il regarde. « avancer de ${p(60)} » trace un trait de 6 carreaux.`,
        difficulte: 1
    },
    {
        // RÉMY : « faire un peu plus de tracé très basique ». Le premier
        // niveau ne demande que de changer un nombre ; celui-ci, le SEUL geste
        // qui manque encore : tirer une pièce et l'accrocher.
        id: 'tout-droit', marche: '13', titre: 'À toi de poser le bloc',
        consigne: 'Tire le bloc « avancer » et accroche-le sous le bloc jaune, « quand le drapeau est cliqué ». Puis règle son nombre.',
        palette: ['avancer'],
        depart: { dir: 90, stylo: true },
        modele: [av(40)],
        amorce: [],
        aide: ['Attrape le bloc bleu dans la colonne de gauche et lâche-le juste sous le bloc jaune : il s\'accroche tout seul.',
            (p) => `Le trait fait 4 carreaux : ${p(40)}.`],
        lecon: 'Un programme se lit de haut en bas : le chat exécute les blocs accrochés sous le bloc jaune, « quand le drapeau est cliqué », l\'un après l\'autre.',
        difficulte: 1
    },
    {
        id: 'angle-droit', marche: '2', titre: "L'angle droit",
        consigne: "Repasse l'équerre : un trait, un quart de tour, un autre trait. L'angle du programme n'est pas le bon.",
        palette: ['avancer', 'droite'],
        depart: { dir: 90, stylo: true },
        // DEUX LONGUEURS DIFFÉRENTES : avec deux côtés égaux, on recopiait le
        // premier nombre dans le second bloc sans rien compter.
        modele: [av(60), dr(90), av(40)],
        // LE PROGRAMME DÉJÀ POSÉ TOURNE TROP, ET RESTE DANS LA FEUILLE. Il
        // tournait de 45° : le second trait partait vers l'extérieur, et le
        // tout premier « Lancer » d'un débutant envoyait le chat hors du cadre.
        // À 120°, l'erreur se voit aussi bien et le chat reste sous les yeux.
        amorce: [av(60), dr(120), av(40)],
        aide: ['Un quart de tour, c\'est 90 degrés.', 'Le chat tourne SUR PLACE : il ne trace rien pendant qu\'il tourne.'],
        lecon: "Tourner ne trace rien : le chat pivote sur place. Un quart de tour vaut 90°, un demi-tour 180°.",
        difficulte: 1
    },
    {
        id: 'a-gauche', marche: '14', titre: 'Le coin à gauche',
        consigne: 'Cette fois le chat tourne à GAUCHE. Trois blocs à accrocher l\'un sous l\'autre.',
        palette: ['avancer', 'droite', 'gauche'],
        depart: { dir: 90, stylo: true },
        modele: [av(40), ga(90), av(50)],
        amorce: [],
        aide: ['« tourner ↺ » fait pivoter le chat vers SA gauche ; « tourner ↻ », vers sa droite.',
            (p) => `D'abord ${p(40)}, puis un quart de tour à gauche, puis ${p(50)}.`],
        lecon: 'Droite et gauche se lisent DEPUIS LE CHAT : c\'est lui qui tourne, pas la feuille.',
        difficulte: 1
    },
    {
        id: 'zigzag', marche: '15', titre: 'Le zigzag',
        consigne: 'Trois traits et deux virages : un à droite, puis un à gauche.',
        palette: ['avancer', 'droite', 'gauche'],
        depart: { dir: 90, stylo: true },
        modele: [av(40), dr(90), av(30), ga(90), av(40)],
        amorce: [],
        aide: ['Les trois traits mesurent 4, 3 et 4 carreaux.',
            'Après le premier trait le chat tourne à droite ; après le deuxième, à gauche.'],
        lecon: 'Un quart de tour à droite puis un quart de tour à gauche : le chat regarde de nouveau dans sa direction de départ.',
        difficulte: 2
    },
    {
        // RÉMY : « et même des levers de stylos ». Le stylo ne se levait qu'au
        // neuvième niveau, la croix, en même temps que « aller à » et ses deux
        // coordonnées : trois nouveautés d'un coup. Ici il n'y en a qu'une, et
        // le programme est déjà écrit — il reste à y glisser deux blocs.
        id: 'trait-coupe', marche: '16', titre: 'Le trait coupé',
        consigne: 'Le trait a un trou au milieu. Le chat doit LEVER son stylo pour le franchir, puis le reposer.',
        palette: ['avancer', 'leveStylo', 'stylo'],
        depart: { dir: 90, stylo: true },
        modele: [av(30), le(), av(20), po(), av(30)],
        amorce: [av(30), av(20), av(30)],
        aide: ['Glisse « lever le stylo » entre le premier et le deuxième bloc : les autres s\'écartent pour lui faire place.',
            'Stylo levé, le chat avance sans écrire. N\'oublie pas « poser le stylo » avant le dernier trait.'],
        lecon: 'Stylo levé, le chat se déplace sans laisser de trait. Stylo posé, il écrit de nouveau.',
        difficulte: 2
    },
    // ── DESSINER SANS TOURNER ─────────────────────────────────────────────
    //
    // RÉMY, 3 décembre : « Rajoute encore des épreuves juste avec du dessin
    // mais sans tourner (et explique le lever de stylo) ». Le chat va tout
    // droit du début à la fin : il n'y a ni angle ni « tourner » dans la
    // palette. Ce qu'on travaille, c'est COMPTER les carreaux et savoir où le
    // stylo est posé — la moitié du Chat qu'on apprenait jusque-là en même
    // temps que les angles.
    //
    // Chaque figure ajoute UNE idée sur le stylo :
    //   · les pointillés — lever et poser, plusieurs fois de suite ;
    //   · le trait plus loin — le stylo est POSÉ au départ : il faut le lever
    //     AVANT de bouger, sinon le chat trace un bout en trop ;
    //   · le message secret — des traits de longueurs différentes : on compte
    //     chaque morceau, trait ET trou ;
    //   · les pointillés avec une boucle — plus loin dans la liste, après la
    //     boucle du carré : « répéter » n'arrive pas avant d'avoir été mérité.
    {
        id: 'pointilles', marche: '18', titre: 'Les pointillés',
        consigne: 'Trois tirets de 2 carreaux, séparés par des trous de 1 carreau. Le chat va tout droit : il ne tourne jamais.',
        palette: ['avancer', 'leveStylo', 'stylo'],
        depart: { dir: 90, stylo: true },
        modele: [av(20), le(), av(10), po(), av(20), le(), av(10), po(), av(20)],
        amorce: [],
        aide: ['Un tiret : le stylo est posé, le chat avance. Un trou : le stylo est levé, le chat avance quand même.',
            (p) => `Chaque tiret fait 2 carreaux (${p(20)}), chaque trou 1 carreau (${p(10)}).`,
            'Trois tirets et deux trous : le stylo se lève deux fois, et se repose deux fois.'],
        lecon: (p) => `Lever le stylo n'arrête pas le chat : il avance de ${p(10)} sans écrire. On lit le programme comme on lit la ligne : tiret, trou, tiret, trou, tiret.`,
        difficulte: 2
    },
    {
        id: 'plus-loin', marche: '19', titre: 'Le trait plus loin',
        consigne: 'Le trait ne commence pas sous le chat : il commence 3 carreaux plus loin. Attention, au départ, le stylo est POSÉ.',
        palette: ['avancer', 'leveStylo', 'stylo'],
        depart: { dir: 90, stylo: true },
        modele: [le(), av(30), po(), av(40)],
        amorce: [av(30), av(40)],
        aide: ['Lance le programme déjà posé : le chat trace un bout en trop, entre lui et le début du trait.',
            'Le premier bloc doit être « lever le stylo » : le chat ne doit rien écrire pendant les 3 premiers carreaux.',
            (p) => `Puis « poser le stylo » juste avant le dernier « avancer » : le trait fait 4 carreaux, ${p(40)}.`],
        lecon: 'Au départ, le stylo du chat est posé : s\'il avance tout de suite, il écrit. Pour aller quelque part sans écrire, on lève le stylo AVANT de bouger.',
        difficulte: 2
    },
    {
        id: 'message-secret', marche: '20', titre: 'Le message secret',
        consigne: 'Un trait long, un court, un long — comme en morse. Entre deux traits, un trou de 1 carreau.',
        // NEUF CARREAUX DE LONG, ET PAS ONZE : avec des traits de 4, la figure
        // et ses marges débordaient des quatorze carreaux où toutes tiennent
        // (tests/chatGeometre.test.mjs) — et ses carreaux rapetissaient.
        palette: ['avancer', 'leveStylo', 'stylo'],
        depart: { dir: 90, stylo: true },
        modele: [av(30), le(), av(10), po(), av(10), le(), av(10), po(), av(30)],
        amorce: [],
        aide: ['Compte chaque morceau, l\'un après l\'autre : trait, trou, trait, trou, trait.',
            (p) => `Les traits longs font 3 carreaux (${p(30)}), le court 1 carreau (${p(10)}), et chaque trou 1 carreau.`,
            'Cinq morceaux, donc cinq blocs « avancer » — et entre eux, lever ou poser le stylo.'],
        lecon: 'Un trou se programme comme un trait : « avancer ». C\'est le stylo, levé ou posé, qui décide si ça écrit.',
        difficulte: 2
    },
    {
        id: 'deux-traits', marche: '17', titre: 'Deux traits séparés',
        consigne: 'Deux traits l\'un sous l\'autre. Entre les deux, le chat se déplace SANS écrire.',
        palette: ['avancer', 'droite', 'leveStylo', 'stylo'],
        depart: { dir: 90, stylo: true },
        modele: [av(60), le(), dr(90), av(30), dr(90), po(), av(60)],
        amorce: [],
        aide: ['Trace le premier trait, lève le stylo, descends, fais encore un quart de tour… et repose le stylo.',
            (p) => `Les deux traits font 6 carreaux (${p(60)}) ; ils sont séparés de 3 carreaux (${p(30)}).`],
        lecon: 'Pour dessiner des morceaux séparés : lever le stylo, se déplacer, reposer le stylo.',
        difficulte: 2
    },
    {
        id: 'carre-main', marche: '3', titre: 'Le carré, à la main',
        consigne: 'Repasse le carré. Un côté, un quart de tour… quatre fois.',
        palette: ['avancer', 'droite'],
        depart: { dir: 90, stylo: true },
        // Écrit à la main VOLONTAIREMENT : « répéter » n'est pas encore dans la
        // palette. C'est la pénibilité de ces huit blocs qui rend le niveau
        // suivant convaincant.
        modele: [av(60), dr(90), av(60), dr(90), av(60), dr(90), av(60), dr(90)],
        amorce: [],
        aide: ['Quatre côtés, donc quatre fois « avancer » et quatre fois « tourner ».',
            (p) => `Chaque côté fait 6 carreaux — ${p(60)} — et chaque tour 90 degrés.`],
        lecon: 'Un carré a quatre côtés égaux et quatre angles droits. En le parcourant, le chat fait quatre quarts de tour : 4 × 90 = 360°, un tour complet.',
        difficulte: 2
    },
    {
        id: 'carre-boucle', marche: '4', titre: 'Le carré, avec une boucle',
        consigne: 'Le même carré, en écrivant le côté UNE SEULE fois : glisse « avancer » et « tourner » DANS la bouche de « répéter ».',
        palette: ['avancer', 'droite', 'repeter'],
        depart: { dir: 90, stylo: true },
        modele: [rep(4, [av(60), dr(90)])],
        amorce: [],
        // Le tracé seul ne suffit plus : c'est la boucle qu'on enseigne ici.
        exigences: { boucle: true, maxBlocs: 4 },
        aide: ['Mets « avancer » et « tourner » DANS le bloc « répéter » : sa bouche s\'ouvre quand tu approches.',
            'Le carré a 4 côtés identiques : répète 4 fois.'],
        lecon: 'Quand un motif se répète, on ne le réécrit pas : on le met dans « répéter ». Le carré, c’est « avancer, tourner » répété 4 fois.',
        difficulte: 2
    },
    {
        id: 'pointilles-boucle', marche: '21', titre: 'Les pointillés, avec une boucle',
        consigne: 'Les mêmes pointillés qu\'au début, sans tourner — mais le motif « tiret, trou » ne s\'écrit qu\'une fois.',
        palette: ['avancer', 'leveStylo', 'stylo', 'repeter'],
        depart: { dir: 90, stylo: true },
        modele: [rep(3, [av(20), le(), av(10), po()])],
        amorce: [],
        exigences: { boucle: true },
        aide: ['Un tour de boucle = un tiret puis un trou : avancer, lever le stylo, avancer, poser le stylo.',
            (p) => `Le tiret fait ${p(20)}, le trou ${p(10)}. Trois tirets : répète 3 fois.`],
        lecon: 'Le dernier trou ne se voit pas : le chat le parcourt stylo levé, après le dernier tiret. Une boucle peut finir par un déplacement sans trait.',
        difficulte: 2
    },
    {
        id: 'triangle', marche: '5', titre: 'Le triangle équilatéral',
        consigne: 'Trois côtés égaux. De combien le chat doit-il tourner ?',
        palette: ['avancer', 'droite', 'repeter'],
        depart: { dir: 90, stylo: true },
        modele: [polygone(3, 80)],
        amorce: [],
        exigences: { boucle: true },
        aide: ['Le chat fait un tour complet en parcourant la figure : 360°.',
            '360 ÷ 3 = 120. Attention, ce n’est pas l’angle du triangle (60°) mais celui dont le chat TOURNE.'],
        lecon: "En faisant le tour d'une figure, le chat tourne en tout de 360°. Pour un triangle, il tourne 3 fois : 360 ÷ 3 = 120° à chaque coin.",
        difficulte: 3
    },
    {
        id: 'hexagone', marche: '6', titre: "L'hexagone",
        consigne: 'Six côtés égaux. Trouve l’angle sans chercher au hasard.',
        palette: ['avancer', 'droite', 'repeter'],
        depart: { dir: 90, stylo: true },
        modele: [polygone(6, 40)],
        amorce: [],
        exigences: { boucle: true },
        aide: ['Même raisonnement que pour le triangle : 360 ÷ 6.', '360 ÷ 6 = 60 degrés.'],
        lecon: 'La règle vaut pour tous les polygones réguliers : angle de rotation = 360 ÷ nombre de côtés.',
        difficulte: 3
    },
    {
        id: 'octogone', marche: '7', titre: "L'octogone",
        consigne: 'Huit côtés. Applique la règle.',
        palette: ['avancer', 'droite', 'repeter'],
        depart: { dir: 90, stylo: true },
        modele: [polygone(8, 30)],
        amorce: [],
        exigences: { boucle: true },
        aide: ['360 ÷ 8 = 45 degrés.', (p) => `Le premier côté est posé sur une ligne : il fait 3 carreaux, ${p(30)}.`],
        lecon: 'Plus un polygone régulier a de côtés, plus son angle de rotation est petit — et plus il ressemble à un cercle.',
        difficulte: 3
    },
    {
        id: 'escalier', marche: '8', titre: "L'escalier",
        consigne: 'Trois marches. Le motif « monter, avancer » se répète.',
        palette: ['avancer', 'droite', 'gauche', 'repeter'],
        depart: { dir: 0, stylo: true },
        modele: [rep(3, [av(20), dr(90), av(20), ga(90)])],
        amorce: [],
        exigences: { boucle: true },
        aide: ['Une marche = monter, tourner à droite, avancer, tourner à gauche.',
            'Le motif d’une marche se répète 3 fois. Chaque marche fait 2 carreaux de haut et 2 de large.'],
        lecon: 'Un motif peut contenir plusieurs mouvements. Ce qui compte est de repérer ce qui se répète à l’identique.',
        difficulte: 4
    },
    {
        id: 'croix', marche: '9', titre: 'La croix',
        consigne: 'Deux traits qui se croisent. Le chat doit lever son stylo pour se déplacer.',
        palette: ['avancer', 'droite', 'gauche', 'stylo', 'leveStylo', 'allerA'],
        depart: { x: 0, y: 0, dir: 90, stylo: false },
        modele: [va(-40, 0), po(), av(80), le(), va(0, -40), ga(90), po(), av(80)],
        amorce: [],
        aide: ['Lève le stylo pour aller au départ du deuxième trait, puis repose-le.',
            'Sans lever le stylo, le chat relie les deux traits par une ligne en trop.'],
        lecon: 'Stylo levé, le chat se déplace sans écrire. C’est indispensable pour dessiner une figure faite de morceaux séparés.',
        difficulte: 4
    },
    {
        id: 'maison', marche: '10', titre: 'La maison',
        consigne: 'Un carré surmonté d’un toit triangulaire.',
        palette: ['avancer', 'droite', 'gauche', 'repeter', 'stylo', 'leveStylo'],
        depart: { dir: 90, stylo: true },
        // Le carré ramène le chat à son coin haut gauche, tourné vers la
        // droite : le toit part de là, sans lever le stylo.
        modele: [rep(4, [av(50), dr(90)]), ga(60), av(50), dr(120), av(50)],
        amorce: [],
        aide: ['Commence par le carré, puis remonte au coin haut gauche.',
            'Le toit est un triangle équilatéral posé sur le carré : ses angles font 60°.'],
        lecon: 'Une figure composée se construit morceau par morceau. On termine chaque morceau à l’endroit où commence le suivant.',
        difficulte: 5
    },
    {
        id: 'etoile', marche: '11', titre: "L'étoile à cinq branches",
        consigne: 'Cinq côtés, mais le chat tourne BEAUCOUP plus qu’un pentagone.',
        palette: ['avancer', 'droite', 'repeter'],
        depart: { dir: 72, stylo: true },
        modele: [rep(5, [av(80), dr(144)])],
        amorce: [],
        exigences: { boucle: true },
        aide: ['L’étoile se referme après DEUX tours complets : 2 × 360 ÷ 5.',
            '720 ÷ 5 = 144 degrés.'],
        lecon: "L'étoile à 5 branches se ferme après deux tours complets : l'angle vaut 2 × 360 ÷ 5 = 144°. Un pentagone, lui, n'en fait qu'un : 72°.",
        difficulte: 5
    },
    {
        id: 'rosace', marche: '12', titre: 'La rosace',
        consigne: 'Six carrés en éventail : une boucle DANS une boucle.',
        palette: ['avancer', 'droite', 'repeter'],
        depart: { dir: 90, stylo: true },
        modele: [rep(6, [rep(4, [av(30), dr(90)]), dr(60)])],
        amorce: [],
        exigences: { imbrication: 2 },
        aide: ['La boucle intérieure trace un carré ; l’extérieure le fait pivoter.',
            'Six carrés qui se partagent le tour : 360 ÷ 6 = 60° entre deux carrés.'],
        lecon: 'Une boucle peut en contenir une autre. La rosace, c’est « tracer un carré puis pivoter », répété six fois.',
        difficulte: 6
    }
];

// ── LES FIGURES, EN CASES À COCHER ────────────────────────────────────
//
// Rémy : « il y a pas mal de jeux où ce sont des étapes, et il faudrait
// pouvoir faire les check box comme pour le calcul littéral. »
//
// « COMMENCER AU NIVEAU N » N'ÉTAIT PAS UN CHOIX DE FIGURE, c'était une entrée
// dans une boucle : on partait de la figure N et l'on repassait les douze,
// rosace comprise, puis on revenait au trait. Le professeur qui voulait
// travailler l'hexagone et l'octogone n'avait aucun moyen de le dire.
//
// AU-DELÀ DE ONZE MARCHES ON PLIE (voir core/progression.js) : les douze
// figures se lisent donc en trois temps, et l'on ouvre celui qu'on travaille.
const TEMPS = {
    traits: 'Les premiers tracés : traits, coins, stylo levé',
    polygones: 'Les polygones réguliers',
    composees: 'Les figures composées'
};
const LISTE_MARCHES = NIVEAUX.map((n, i) => ({
    // L'identifiant ENREGISTRÉ, pas la place dans la liste : voir `marche`
    // plus haut. Le nom, lui, porte la place — c'est elle que l'élève lit.
    id: n.marche,
    nom: `${i + 1}. ${n.titre}`,
    // Le temps se DÉDUIT de la difficulté déjà déclarée sur chaque figure : une
    // seconde liste écrite à la main finirait par ne plus dire la même chose.
    groupe: n.difficulte <= 2 ? 'traits' : (n.difficulte === 3 ? 'polygones' : 'composees')
}));
/**
 * Le réglage d'avant les cases. `depuis` : « commencer au 5 » voulait dire
 * « le 5 et la suite », pas « le 5 » — voir `marchesCochees`.
 */
const ANCIEN = { cle: 'depart', depuis: true };

/** UNE FIGURE, UNE QUESTION : on ne repasse pas deux fois le même octogone. */
const PAR_FIGURE = 1;

/** Ce que vaut un carreau d'après les réglages : dix pas, ou un. Rien d'autre. */
function carreauDe(params) {
    return String((params || {}).carreau) === '1' ? 1 : 10;
}

/**
 * UNE FIGURE, MISE AU CARREAU CHOISI.
 *
 * Les niveaux sont écrits pour un carreau de dix pas. Au carreau d'un pas, on
 * DIVISE par dix les longueurs, les coordonnées et le départ — une division,
 * et non une multiplication par 0,1 : 70 × 0,1 fait 7,000000000000001, et un
 * bloc afficherait ce nombre-là.
 *
 * La figure fantôme est RETRACÉE à partir du modèle réduit, et non réduite à
 * son tour : c'est le même calcul que celui du programme de l'élève, donc les
 * mêmes nombres au dernier chiffre près.
 */
function aLEchelle(niveau, u) {
    const d = 10 / u;
    const reduire = (script) => (script || []).map(b => ({
        ...b,
        ...(b.type === 'avancer' ? { valeur: b.valeur / d } : {}),
        ...(b.type === 'allerA' ? { valeur: b.valeur / d, valeur2: b.valeur2 / d } : {}),
        ...(b.corps ? { corps: reduire(b.corps) } : {})
    }));
    const base = centrer(niveau).depart;
    const depart = { ...base, x: (base.x || 0) / d, y: (base.y || 0) / d };
    const modele = reduire(niveau.modele);
    const p = (n) => `${n / d} pas`;
    return {
        depart, modele, amorce: reduire(niveau.amorce),
        figure: executer(modele, depart).traces,
        dire: (t) => (typeof t === 'function' ? t(p) : t)
    };
}

export const scratchGenerator = {
    id: 'geo.scratch',
    label: 'Le Chat Géomètre (repasser une figure)',
    skills: [SKILL],
    answerKinds: ['scratch'],
    params: [
        {
            id: 'mode', type: 'select', label: 'Mode', default: 'progression',
            options: [
                { value: 'progression', label: `Progression (${NIVEAUX.length} figures à repasser)` },
                { value: 'libre', label: 'Mode libre (dessiner ce qu’on veut)' }
            ]
        },
        paramMarches({
            marches: LISTE_MARCHES, groupes: TEMPS, mot: 'figure', ancien: ANCIEN
        }),
        {
            // RÉMY, 2 décembre : « un carreau c'est soit un pas, soit 10 pas ».
            // Dix par défaut — ce sont les nombres de Scratch, « avancer de 60
            // pas ». Un : on compte les carreaux et l'on écrit ce qu'on a
            // compté, « avancer de 6 pas », sans le zéro à ajouter.
            id: 'carreau', type: 'select', label: 'Un carreau vaut', papier: false,
            options: [
                { value: '10', label: '10 pas — « avancer de 60 pas » fait 6 carreaux' },
                { value: '1', label: '1 pas — « avancer de 6 pas » fait 6 carreaux' }
            ],
            default: '10'
        },
        {
            id: 'saisie', type: 'select', label: 'Poser les blocs', papier: false,
            options: [
                { value: 'auto', label: 'Selon l’appareil (recommandé)' },
                { value: 'toucher', label: 'Taper pour ajouter' },
                { value: 'glisser', label: 'Glisser-déposer' }
            ],
            default: 'auto'
        }
    ],

    // Une figure, une question — et rien de plus : au-delà, on repasserait la
    // même. Voir core/duree.js.
    conseil: (p) => conseilProgression(
        marchesCochees(p, LISTE_MARCHES, ANCIEN).length, PAR_FIGURE),

    generate(params, ctx) {
        if (params?.mode === 'libre') return atelierLibre(ctx, params);
        // LES FIGURES COCHÉES S'ENCHAÎNENT DANS L'ORDRE : c'est une
        // progression, pas un tirage — voir core/progression.js.
        const marche = String(marcheAuRang(ctx.index ?? 0,
            marchesCochees(params, LISTE_MARCHES, ANCIEN),
            totalDe(ctx, params), params, PAR_FIGURE));
        const rang = Math.max(0, NIVEAUX.findIndex(n => n.marche === marche));
        const niveau = NIVEAUX[rang];
        const u = carreauDe(params);
        const { depart, modele, amorce, figure, dire } = aLEchelle(niveau, u);

        return makeItem({
            seed: ctx.rng.seed, generatorId: 'geo.scratch', skillId: SKILL,
            answerKind: 'scratch',
            prompt: {
                text: `${niveau.titre} — ${dire(niveau.consigne)}`,
                html: `<div class="game-question sc-consigne"><b>${niveau.titre}</b><span>${dire(niveau.consigne)}</span></div>`
            },
            answer: JSON.stringify(modele),
            hints: niveau.aide.map(dire),
            explanation: dire(niveau.lecon),
            difficulty: niveau.difficulte,
            meta: {
                niveau: rang + 1, marche: niveau.marche,
                total: NIVEAUX.length, id: niveau.id, titre: niveau.titre,
                palette: niveau.palette, depart, amorce,
                modele, figure, exigences: niveau.exigences || null,
                // CE QUE « DONNE-MOI LA RÉPONSE » LIT : des mots, pas le
                // programme rangé (voir `programmeEnMots`).
                reponseLisible: programmeEnMots(modele),
                // CE QUE VAUT UN CARREAU, pour la scène, la correction et les
                // nombres proposés dans les blocs : dix pas, ou un.
                carreau: u,
                saisie: params?.saisie || 'auto'
            }
        });
    }
};

/**
 * Le MODE LIBRE : la page blanche.
 *
 * Douze figures imposées apprennent l'angle ; elles n'apprennent pas l'envie.
 * Ici il n'y a rien à repasser, aucune exigence de code, toute la palette et
 * une scène vide : on essaie « répéter 36 fois : avancer 20, tourner 10 » pour
 * voir ce que ça fait. C'est ainsi qu'on découvre le cercle — et c'est
 * exactement l'usage qu'on fait de Scratch en classe entre deux exercices.
 *
 * Aucune correction, donc : le bouton « Valider » cède la place à « J'ai
 * fini », qui clôt la séance sans rien juger.
 */
function atelierLibre(ctx, params) {
    const u = carreauDe(params);
    const d = 10 / u;
    return makeItem({
        seed: ctx.rng.seed, generatorId: 'geo.scratch', skillId: SKILL,
        answerKind: 'scratch',
        prompt: {
            text: 'Mode libre — Dessine ce que tu veux : le chat obéit à ton programme.',
            html: '<div class="game-question sc-consigne"><b>Mode libre</b>'
                + '<span>Dessine ce que tu veux : le chat obéit à ton programme.</span></div>'
        },
        answer: 'libre',
        hints: [`Essaie « répéter 36 fois » avec « avancer de ${10 / d} » et « tourner de 10 » : tu obtiendras un cercle.`,
            'Pour dessiner plusieurs morceaux séparés, lève le stylo, déplace-toi, puis repose-le.'],
        explanation: 'Un programme qui répète un motif en tournant à chaque fois dessine une figure régulière : c’est le principe de toutes les rosaces.',
        difficulty: 1,
        meta: {
            libre: true,
            niveau: 1, total: 1, id: 'libre', titre: 'Mode libre',
            palette: ['avancer', 'droite', 'gauche', 'orienter', 'allerA', 'stylo', 'leveStylo', 'repeter'],
            // LE CHAT PART UN PEU AU-DESSUS DU MILIEU : le cercle du robot
            // (36 petits pas en tournant à droite) se dessine SOUS lui, et il
            // doit tenir dans la scène sans qu'on ait à dézoomer.
            depart: { x: 0, y: 60 / d, dir: 90, stylo: true },
            amorce: [], figure: [], exigences: null,
            carreau: u,
            // Le robot n'a rien à corriger, mais il a quelque chose à MONTRER :
            // le cercle, le programme qui donne envie d'en essayer d'autres.
            modele: [rep(36, [av(10 / d), dr(10)])],
            saisie: params?.saisie || 'auto'
        }
    });
}

export { NIVEAUX as NIVEAUX_SCRATCH, centrer as centrerFigure };
