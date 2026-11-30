// LE DIAPORAMA DE NOTION — quelques images qui bougent, presque pas de mots.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 30 novembre : « pour les exercices, rajouter une sorte de diaporama
// animé qui présente la notion. Il faut éviter trop de textes mais faire
// quelque chose de joli, sobre et qui explique. Tu me le fais pour
// quelques-uns et je valide. »
//
// TROIS NOTIONS POUR COMMENCER, à valider : arrondir, l'aire du triangle, la
// racine carrée. Chacune tient en quatre ou cinq VUES. Une vue, c'est :
//
//   · un TITRE de quelques mots ;
//   · un DESSIN qui se construit sous les yeux — chaque morceau porte son
//     instant (`t`), et la feuille de style le fait entrer à cet instant ;
//   · UNE phrase, qui n'arrive qu'une fois le dessin fini. On regarde d'abord,
//     on lit ensuite : c'est l'ordre dans lequel on comprend.
//
// LA RÈGLE DU « PEU DE TEXTE » EST GARDÉE PAR UNE ÉPREUVE (`diaporama.test.mjs`) :
// un titre de 40 signes au plus, une phrase de 90. Au-delà, ce n'est plus une
// image qu'on commente, c'est une leçon qu'on illustre — et la leçon existe
// déjà, dans l'onglet d'à côté.
//
// Aucun DOM ici : des chaînes SVG. L'écran qui les fait défiler est
// `ui/diaporamaUI.js`. Les couleurs sont des classes (`dp-bleu`, `dp-chaud`…)
// que la feuille de style relie aux jetons du thème : le diaporama suit le
// mode sombre et la roue d'affichage sans rien savoir d'eux.

import { PAS, L, app, trace, pose, texte, scene, quand, droite, croix, fleche } from './diaporamaOutils.js';
import { DIAPORAMAS_NOMBRES } from './diaporamas/nombres.js';
import { DIAPORAMAS_MESURES } from './diaporamas/mesures.js';
import { DIAPORAMAS_GEOMETRIE } from './diaporamas/geometrie.js';
import { DIAPORAMAS_CALCULS } from './diaporamas/calculs.js';
import { DIAPORAMAS_ESPACE } from './diaporamas/espace.js';
import { DIAPORAMAS_NUMERATION } from './diaporamas/numeration.js';
import { DIAPORAMAS_FRACTIONS_DIVISION } from './diaporamas/fractionsEtDivision.js';
import { DIAPORAMAS_ALGEBRE } from './diaporamas/algebre.js';
import { DIAPORAMAS_GRANDEURS } from './diaporamas/grandeurs.js';
import { DIAPORAMAS_FIGURES } from './diaporamas/figures.js';
import { DIAPORAMAS_DONNEES } from './diaporamas/donnees.js';

export { PAS };

// ── ARRONDIR ─────────────────────────────────────────────────────────────

function vuesArrondi() {
    const X1 = 100, X2 = 700;
    const x = (v, de, a) => X1 + (X2 - X1) * (v - de) / (a - de);
    return [
        {
            titre: 'Entre deux voisins',
            legende: '2,52 est entre 2,5 et 2,6.',
            pas: 4,
            svg: scene(
                droite(210, X1, X2)
                + texte(X1, 268, '2') + texte(X2, 268, '3')
                + app(1, croix(x(2.52, 2, 3), 210) + texte(x(2.52, 2, 3), 178, '2,52', 'dp-rouge dp-gras'))
                + app(2, `<line class="dp-cran dp-cran--fort dp-bleu" x1="${x(2.5, 2, 3)}" y1="192" x2="${x(2.5, 2, 3)}" y2="228"/>`
                    + texte(x(2.5, 2, 3) - 14, 268, '2,5', 'dp-bleu dp-gras'))
                + app(3, `<line class="dp-cran dp-cran--fort dp-chaud" x1="${x(2.6, 2, 3)}" y1="192" x2="${x(2.6, 2, 3)}" y2="228"/>`
                    + texte(x(2.6, 2, 3) + 14, 268, '2,6', 'dp-chaud dp-gras')),
                '2,52 placé sur une droite graduée, entre 2,5 et 2,6')
        },
        {
            titre: 'On regarde de plus près',
            legende: 'Entre 2,5 et 2,6 : dix centièmes.',
            pas: 5,
            svg: scene(
                droite(90, 200, 600)
                + texte(200, 62, '2', 'dp-petit') + texte(600, 62, '3', 'dp-petit')
                + croix(200 + 400 * 0.52, 90)
                + pose(1, `M${200 + 400 * 0.5} 106 L${X1} 250 M${200 + 400 * 0.6} 106 L${X2} 250`, 'dp-loupe')
                + app(2, droite(290, X1, X2)
                    + texte(X1, 350, '2,5', 'dp-bleu dp-gras') + texte(X2, 350, '2,6', 'dp-chaud dp-gras'))
                + app(3, croix(x(2.52, 2.5, 2.6), 290) + texte(x(2.52, 2.5, 2.6), 258, '2,52', 'dp-rouge dp-gras')),
                'Le morceau entre 2,5 et 2,6, agrandi')
        },
        {
            titre: 'Le plus proche gagne',
            legende: '2,52 arrondi au dixième : 2,5.',
            pas: 5,
            svg: scene(
                droite(250, X1, X2)
                + texte(X1, 312, '2,5', 'dp-bleu dp-gras') + texte(X2, 312, '2,6', 'dp-chaud dp-gras')
                + croix(x(2.52, 2.5, 2.6), 250) + texte(x(2.52, 2.5, 2.6), 296, '2,52', 'dp-rouge dp-gras')
                + app(1, fleche(x(2.52, 2.5, 2.6), X1, 190, 'dp-vert') + texte((X1 + x(2.52, 2.5, 2.6)) / 2, 174, '0,02', 'dp-vert dp-gras'))
                + app(2, fleche(x(2.52, 2.5, 2.6), X2, 190, 'dp-gris') + texte((X2 + x(2.52, 2.5, 2.6)) / 2, 174, '0,08', 'dp-gris'))
                + app(3, `<rect class="dp-cadre dp-vert" x="${X1 - 50}" y="278" width="100" height="50" rx="14"/>`),
                'Deux flèches : 0,02 jusqu\'à 2,5 et 0,08 jusqu\'à 2,6')
        },
        {
            titre: 'La frontière : le milieu',
            legende: 'Avant le milieu, on descend. Après, on monte.',
            pas: 5,
            svg: scene(
                app(2, `<rect class="dp-zone dp-bleu" x="${X1}" y="180" width="${(X2 - X1) / 2}" height="70"/>`
                    + texte(X1 + (X2 - X1) / 4, 160, '→ 2,5', 'dp-bleu dp-gras'))
                + app(3, `<rect class="dp-zone dp-chaud" x="${(X1 + X2) / 2}" y="180" width="${(X2 - X1) / 2}" height="70"/>`
                    + texte(X1 + 3 * (X2 - X1) / 4, 160, '→ 2,6', 'dp-chaud dp-gras'))
                + droite(250, X1, X2)
                + texte(X1, 312, '2,5', 'dp-bleu dp-gras') + texte(X2, 312, '2,6', 'dp-chaud dp-gras')
                + pose(1, `M${(X1 + X2) / 2} 150 L${(X1 + X2) / 2} 285`, 'dp-milieu')
                + app(1, texte((X1 + X2) / 2, 312, '2,55', 'dp-gras')),
                'Le milieu 2,55 partage le morceau en deux zones')
        },
        {
            titre: 'Et pile au milieu ?',
            legende: 'À 2,55, on prend celui du dessus : 2,6.',
            pas: 4,
            svg: scene(
                droite(250, X1, X2)
                + texte(X1, 312, '2,5', 'dp-bleu dp-gras') + texte(X2, 312, '2,6', 'dp-chaud dp-gras')
                + `<path class="dp-milieu" d="M${(X1 + X2) / 2} 170 L${(X1 + X2) / 2} 285"/>`
                + app(1, croix((X1 + X2) / 2, 250) + texte((X1 + X2) / 2, 312, '2,55', 'dp-rouge dp-gras'))
                + app(2, fleche((X1 + X2) / 2, X2, 190, 'dp-chaud'))
                + app(3, `<rect class="dp-cadre dp-chaud" x="${X2 - 50}" y="278" width="100" height="50" rx="14"/>`),
                '2,55 est au milieu : on arrondit à 2,6')
        }
    ];
}

// ── L'AIRE DU TRIANGLE ───────────────────────────────────────────────────

function vuesTriangle() {
    const U = 60, X0 = 220, Y0 = 80;          // un rectangle de 6 sur 4
    const W = 6 * U, Ht = 4 * U;
    const grille = (t0) => {
        let s = '';
        for (let r = 0; r < 4; r++) {
            let rang = '';
            for (let c = 0; c < 6; c++) rang += `<rect class="dp-case" x="${X0 + c * U}" y="${Y0 + r * U}" width="${U}" height="${U}"/>`;
            s += t0 === null ? rang : app(t0 + r, rang);
        }
        return s;
    };
    const cadre = `<rect class="dp-forme" x="${X0}" y="${Y0}" width="${W}" height="${Ht}"/>`;
    const cotes = texte(X0 + W / 2, Y0 + Ht + 38, '6') + texte(X0 - 26, Y0 + Ht / 2 + 8, '4');
    const bas = `M${X0} ${Y0 + Ht} L${X0 + W} ${Y0 + Ht} L${X0} ${Y0} Z`;
    const haut = `M${X0} ${Y0} L${X0 + W} ${Y0} L${X0 + W} ${Y0 + Ht} Z`;
    // LE TRIANGLE QUELCONQUE : base 6, hauteur 4, sommet à 2 du bord gauche.
    const S = X0 + 2 * U;
    return [
        {
            titre: 'On part du rectangle',
            legende: 'Aire du rectangle : 6 × 4 = 24 carreaux.',
            pas: 6,
            svg: scene(grille(1) + cadre + cotes + app(5, texte(X0 + W + 110, Y0 + Ht / 2 + 10, '6 × 4 = 24', 'dp-gras dp-grand')),
                'Un rectangle de 6 sur 4, soit 24 carreaux')
        },
        {
            titre: 'Coupé en deux',
            legende: 'La diagonale fait deux triangles identiques.',
            pas: 4,
            svg: scene(grille(null) + cadre + cotes
                + app(2, `<path class="dp-plein dp-bleu" d="${bas}"/>`)
                + app(3, `<path class="dp-plein dp-chaud" d="${haut}"/>`)
                + trace(1, `M${X0} ${Y0} L${X0 + W} ${Y0 + Ht}`, 'dp-coupe'),
                'La diagonale partage le rectangle en deux triangles')
        },
        {
            titre: 'La moitié',
            legende: 'Le triangle : la moitié du rectangle.',
            pas: 4,
            svg: scene(grille(null) + cadre + cotes
                + `<path class="dp-plein dp-bleu" d="${bas}"/>`
                + `<path class="dp-plein dp-chaud dp-part" d="${haut}" ${quand(1)}/>`
                + `<path class="dp-coupe" d="M${X0} ${Y0} L${X0 + W} ${Y0 + Ht}"/>`
                + app(2, texte(X0 + W + 110, Y0 + Ht / 2 + 10, '24 ÷ 2 = 12', 'dp-gras dp-grand dp-bleu')),
                'On garde un seul triangle : 24 divisé par 2, soit 12')
        },
        {
            titre: 'N\'importe quel triangle',
            legende: 'Toujours : base × hauteur ÷ 2.',
            pas: 6,
            svg: scene(
                pose(1, `M${X0} ${Y0} L${X0 + W} ${Y0} L${X0 + W} ${Y0 + Ht} L${X0} ${Y0 + Ht} Z`, 'dp-pointille')
                + app(3, `<path class="dp-plein dp-bleu dp-pale" d="M${X0} ${Y0} L${S} ${Y0} L${X0} ${Y0 + Ht} Z"/>`
                    + `<path class="dp-plein dp-bleu" d="M${S} ${Y0} L${S} ${Y0 + Ht} L${X0} ${Y0 + Ht} Z"/>`)
                + app(4, `<path class="dp-plein dp-chaud dp-pale" d="M${S} ${Y0} L${X0 + W} ${Y0} L${X0 + W} ${Y0 + Ht} Z"/>`
                    + `<path class="dp-plein dp-chaud" d="M${S} ${Y0} L${X0 + W} ${Y0 + Ht} L${S} ${Y0 + Ht} Z"/>`)
                + `<path class="dp-forme dp-forme--fort" d="M${X0} ${Y0 + Ht} L${X0 + W} ${Y0 + Ht} L${S} ${Y0} Z"/>`
                + pose(2, `M${S} ${Y0} L${S} ${Y0 + Ht}`, 'dp-hauteur')
                + texte(X0 + W / 2, Y0 + Ht + 38, 'base')
                + app(2, texte(S + 12, Y0 + Ht / 2 + 8, 'hauteur', 'dp-petit', 'start'))
                + app(5, texte(X0 + W + 20, Y0 + Ht / 2 - 6, 'base × hauteur', 'dp-gras', 'start')
                    + `<line class="dp-axe" x1="${X0 + W + 20}" y1="${Y0 + Ht / 2 + 8}" x2="${X0 + W + 196}" y2="${Y0 + Ht / 2 + 8}"/>`
                    + texte(X0 + W + 108, Y0 + Ht / 2 + 40, '2', 'dp-gras')),
                'Un triangle quelconque occupe la moitié du rectangle qui l\'entoure')
        }
    ];
}

// ── LA RACINE CARRÉE ─────────────────────────────────────────────────────

function vuesRacine() {
    const U = 40, X0 = 160, Y0 = 70;
    const carre = (n, t0) => {
        let s = '';
        for (let r = 0; r < n; r++) {
            let rang = '';
            for (let c = 0; c < n; c++) rang += `<rect class="dp-case" x="${X0 + c * U}" y="${Y0 + r * U}" width="${U}" height="${U}"/>`;
            s += t0 === null ? rang : app(t0 + r * 0.5, rang);
        }
        return s + `<rect class="dp-forme" x="${X0}" y="${Y0}" width="${n * U}" height="${n * U}"/>`;
    };
    const petits = () => {
        // « √49 = 7 » EN ENTIER, et non « √ = 7 » : vu sur la photo, le
        // raccourci n'était pas une écriture. Les carrés s'écartent pour que
        // chaque égalité tienne sous le sien.
        let s = '', x = 46;
        const u = 12;
        for (let n = 1; n <= 7; n++) {
            const c = n * u;
            s += app(n * 0.8, `<rect class="dp-plein ${n % 2 ? 'dp-bleu' : 'dp-chaud'}" x="${x}" y="${250 - c}" width="${c}" height="${c}"/>`
                + `<rect class="dp-forme" x="${x}" y="${250 - c}" width="${c}" height="${c}"/>`
                + texte(x + c / 2, 290, String(n * n), 'dp-gras')
                + texte(x + c / 2, 330, `√${n * n} = ${n}`, 'dp-petit dp-gris'));
            x += c + 62;
        }
        return s;
    };
    const ligne = (t, y, mot, cls = '') => app(t, texte(L / 2, y, mot, `dp-formule ${cls}`));
    return [
        {
            titre: 'Du côté à l\'aire',
            legende: 'Un carré de côté 6 a pour aire 36.',
            pas: 6,
            svg: scene(carre(6, 1) + texte(X0 + 3 * U, Y0 + 6 * U + 38, '6') + texte(X0 - 24, Y0 + 3 * U + 8, '6')
                + app(4.5, texte(580, Y0 + 3 * U + 10, '6 × 6 = 36', 'dp-gras dp-grand')),
                'Un carré de côté 6 : 36 carreaux')
        },
        {
            titre: 'Le chemin inverse',
            legende: '√36 : le côté du carré d\'aire 36.',
            pas: 5,
            svg: scene(carre(6, null) + texte(X0 + 3 * U, Y0 + 3 * U + 12, 'aire 36', 'dp-gras dp-grand dp-surcase')
                + `<text x="${X0 + 3 * U}" y="${Y0 + 6 * U + 38}" text-anchor="middle" class="dp-txt dp-rouge dp-gras dp-sort" ${quand(2)}>?</text>`
                + app(2.6, texte(X0 + 3 * U, Y0 + 6 * U + 38, '6', 'dp-rouge dp-gras'))
                + app(3.4, texte(580, Y0 + 3 * U + 10, '√36 = 6', 'dp-gras dp-grand dp-rouge')),
                'On connaît l\'aire, 36 : on cherche le côté, 6')
        },
        {
            titre: 'Les carrés parfaits',
            legende: 'À savoir par cœur : 1, 4, 9, 16, 25, 36, 49…',
            pas: 8,
            svg: scene(petits(), 'Sept carrés de côté 1 à 7, d\'aire 1, 4, 9, 16, 25, 36 et 49')
        },
        {
            titre: 'Quand ça ne tombe pas juste',
            legende: 'On cherche le plus grand carré caché : ici, 36.',
            pas: 6,
            svg: scene(
                ligne(0.5, 90, '√72')
                + ligne(1.8, 170, '= √(<tspan class="dp-rouge">36</tspan> × 2)')
                + ligne(3, 250, '= <tspan class="dp-rouge">√36</tspan> × √2')
                + ligne(4.2, 330, '= <tspan class="dp-rouge">6</tspan>√2', 'dp-gras'),
                'Racine de 72 égale racine de 36 fois 2, soit 6 racine de 2')
        }
    ];
}

// ── LE CATALOGUE DES DIAPORAMAS ──────────────────────────────────────────
//
// RANGÉS PAR GÉNÉRATEUR, et non par exercice : tous les exercices qui tirent
// leurs questions du même générateur travaillent la même notion, et un
// exercice ajouté demain la reçoit sans qu'on y pense.

// CHAQUE NOTION PORTE SA RÈGLE : `retenir`. Rémy, sur le polycopié : « je veux
// juste des parties cours bien illustrés ». Un diaporama MONTRE, il ne formule
// pas ; la page de cours imprimée (ui/polycopieNotions.js) pose cette règle
// dans son encadré « À retenir », au-dessus des étapes illustrées.
export const DIAPORAMAS = [
    { id: 'arrondir', titre: 'Arrondir un nombre',
        retenir: 'Arrondir un nombre, c\'est le remplacer par la graduation la plus proche. On regarde le chiffre qui suit le rang demandé : de 0 à 4 on garde, de 5 à 9 on passe à la graduation du dessus.',
        generateurs: ['num.arrondi', 'num.arrondi-droite'], vues: vuesArrondi },
    { id: 'aire-triangle', titre: 'L\'aire du triangle',
        retenir: 'Un triangle occupe la moitié du rectangle qui l\'entoure : aire = (base × hauteur) ÷ 2. La hauteur est perpendiculaire à la base.',
        generateurs: ['mes.aires'], vues: vuesTriangle },
    { id: 'racine-carree', titre: 'La racine carrée',
        retenir: '√a est le nombre positif dont le carré vaut a : √49 = 7 car 7 × 7 = 49. Pour simplifier une racine, on fait apparaître le plus grand carré parfait : √72 = √36 × √2 = 6√2.',
        generateurs: ['nb.racines'], vues: vuesRacine },
    // LA SÉRIE DU 30 NOVEMBRE, une fois la forme validée — par familles.
    ...DIAPORAMAS_NOMBRES, ...DIAPORAMAS_MESURES, ...DIAPORAMAS_GEOMETRIE,
    // LA DEUXIÈME SÉRIE, le même jour : le calcul, l'espace, les données.
    ...DIAPORAMAS_CALCULS, ...DIAPORAMAS_ESPACE,
    // LA TROISIÈME SÉRIE — Rémy : « Tu fais toutes les autres diaporamas ».
    ...DIAPORAMAS_NUMERATION, ...DIAPORAMAS_FRACTIONS_DIVISION,
    // LA FIN DE LA TROISIÈME SÉRIE. « transformations » vient APRÈS
    // « symetrie-axiale » : le filtre de la seconde gagne quand l'exercice ne
    // demande que des symétries axiales, et la première sert tout le reste.
    ...DIAPORAMAS_ALGEBRE, ...DIAPORAMAS_GRANDEURS, ...DIAPORAMAS_FIGURES, ...DIAPORAMAS_DONNEES
];

/**
 * LA NOTION D'UN EXERCICE, ou rien.
 *
 * UN GÉNÉRATEUR NE FAIT PAS TOUJOURS UNE SEULE NOTION. Mesuré le 30 novembre,
 * en listant les exercices servis par chaque diaporama : « nb.calculFractions »
 * porte douze barreaux, et « 5. Fraction × fraction » recevait le diaporama de
 * l'ADDITION — une image juste posée sous la mauvaise question, donc fausse.
 * Un diaporama peut donc dire, générateur par générateur, à quels réglages il
 * convient (« si ») ; sans cela il convient à tous.
 */
function notionDe(exo) {
    const g = exo && exo.generatorId;
    if (!g) return null;
    return DIAPORAMAS.find(x => x.generateurs.includes(g)
        && (!x.si || !x.si[g] || x.si[g](exo.params || {}))) || null;
}

/** Cet exercice a-t-il sa notion en images ? (l'onglet de l'aide le demande) */
export const aUnDiaporama = (exo) => !!notionDe(exo);

/** Le diaporama d'un exercice, ou null. Les vues sont dessinées à la demande. */
export function diaporamaPour(exo) {
    const d = notionDe(exo);
    return d ? { id: d.id, titre: d.titre, retenir: d.retenir || '', vues: d.vues() } : null;
}

export const diaporamaDe = (id) => {
    const d = DIAPORAMAS.find(x => x.id === id);
    return d ? { id: d.id, titre: d.titre, retenir: d.retenir || '', vues: d.vues() } : null;
};
