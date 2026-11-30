// LES DIAPORAMAS DES DONNÉES ET DU QUOTIDIEN — lire un diagramme, les
// probabilités, additionner et soustraire de tête, les euros et les centimes.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.

import { app, pose, texte, scene, frac, droite, secteur, saut, jeton } from '../diaporamaOutils.js';

// ── LIRE UN DIAGRAMME ────────────────────────────────────────────────────
//
// ON LIT D'ABORD L'AXE, PAS LA BARRE — c'est la consigne de l'exercice, et
// l'ordre des vues : la graduation, puis la barre, puis ce qui tombe entre
// deux traits. Le circulaire et l'histogramme viennent après.

function vuesDiagramme() {
    const X0 = 150, Y0 = 340, HAUT = 260;
    // DEUX TRAITS, PAS UN CHEMIN : un chemin qui porte la classe de l'axe se
    // REMPLIT — elle ne dit rien du fond —, et les deux axes dessinaient un grand
    // triangle noir par-dessus les barres. Vu sur la planche.
    const DEUX_AXES = `<line class="dp-axe" x1="${X0}" y1="${Y0 - HAUT - 20}" x2="${X0}" y2="${Y0}"/><line class="dp-axe" x1="${X0}" y1="${Y0}" x2="700" y2="${Y0}"/>`;
    // Un repère de diagramme : l'axe vertical gradué, `pas` par trait, `n` traits.
    const axes = (pas, n, cls = '') => {
        let s = DEUX_AXES;
        for (let k = 0; k <= n; k++) {
            const y = Y0 - HAUT * k / n;
            s += `<line class="dp-cran" x1="${X0 - 9}" y1="${y}" x2="${X0}" y2="${y}"/>` + texte(X0 - 18, y + 8, String(k * pas), `dp-petit ${cls}`, 'end');
        }
        return s;
    };
    const baton = (i, v, max, cls, nom) => {
        const x = 220 + i * 120, h = HAUT * v / max;
        return `<rect class="dp-plein ${cls}" x="${x}" y="${Y0 - h}" width="70" height="${h}"/><rect class="dp-forme" x="${x}" y="${Y0 - h}" width="70" height="${h}"/>`
            + (nom ? texte(x + 35, Y0 + 30, nom, 'dp-petit') : '');
    };
    const niveau = (i, v, max, cls = 'dp-hauteur') => `<path class="${cls}" d="M${220 + i * 120} ${Y0 - HAUT * v / max} L${X0} ${Y0 - HAUT * v / max}"/>`;
    const sports = ['foot', 'judo', 'danse', 'natation'];
    const quatre = [10, 15, 5, 20].map((v, i) => baton(i, v, 20, 'dp-bleu', sports[i])).join('');
    const C = [300, 210], R = 140;
    return [
        {
            titre: 'On lit d\'abord l\'axe',
            legende: 'Ici l\'axe va de 5 en 5 : un trait ne vaut pas toujours 1.',
            pas: 5,
            svg: scene(axes(5, 4) + quatre
                + app(1.2, `<rect class="dp-cadre dp-rouge" x="${X0 - 66}" y="${Y0 - HAUT - 22}" width="62" height="${HAUT + 44}" rx="10"/>`)
                + app(2.6, texte(430, 60, 'de 5 en 5', 'dp-grand dp-gras dp-rouge')),
                'Un diagramme en bâtons dont l\'axe vertical est gradué de cinq en cinq')
        },
        {
            titre: 'Du haut de la barre vers l\'axe',
            legende: 'On part du haut de la barre et on rejoint l\'axe : judo, 15.',
            pas: 5,
            svg: scene(axes(5, 4) + quatre + app(1, baton(1, 15, 20, 'dp-chaud', '')) + app(2, niveau(1, 15, 20))
                + app(3.2, `<circle class="dp-cadre dp-rouge" cx="${X0 - 32}" cy="${Y0 - HAUT * 0.75}" r="22"/>`),
                'La barre du judo monte jusqu\'à la graduation quinze')
        },
        {
            titre: 'Entre deux graduations',
            legende: 'À mi-chemin entre 20 et 30, la barre vaut 25.',
            pas: 5,
            svg: scene(axes(10, 4) + baton(0, 30, 40, 'dp-bleu', 'lundi') + baton(1, 25, 40, 'dp-chaud', 'mardi') + baton(2, 10, 40, 'dp-bleu', 'jeudi')
                + app(1.2, niveau(1, 25, 40)) + app(2.4, texte(540, 150, '25', 'dp-formule dp-chaud')),
                'Une barre s\'arrête à mi-chemin entre vingt et trente : elle vaut vingt-cinq')
        },
        {
            titre: 'Le diagramme circulaire',
            legende: 'Le disque entier vaut 100 % : la moitié vaut 50 %, le quart 25 %.',
            pas: 5,
            svg: scene(app(0.4, secteur(C[0], C[1], R, -90, 90, 'dp-bleu')) + app(1.4, secteur(C[0], C[1], R, 90, 180, 'dp-chaud'))
                + app(2.4, secteur(C[0], C[1], R, 180, 270, 'dp-vert'))
                + app(0.4, texte(C[0] + 66, C[1] + 10, '50 %', 'dp-gras dp-nu')) + app(1.4, texte(C[0] - 58, C[1] - 44, '25 %', 'dp-gras dp-nu'))
                + app(2.4, texte(C[0] - 58, C[1] + 64, '25 %', 'dp-gras dp-nu'))
                + app(3.4, texte(620, 190, 'total :', 'dp-grand') + texte(620, 250, '100 %', 'dp-formule')),
                'Un disque partagé en une moitié et deux quarts : cinquante, vingt-cinq et vingt-cinq pour cent')
        },
        {
            titre: 'L\'histogramme',
            legende: 'Chaque barre compte une classe : ici, 8 élèves entre 10 et 15.',
            pas: 5,
            svg: scene(DEUX_AXES
                + [0, 2, 4, 6, 8].map(v => `<line class="dp-cran" x1="${X0 - 9}" y1="${Y0 - HAUT * v / 8}" x2="${X0}" y2="${Y0 - HAUT * v / 8}"/>` + texte(X0 - 18, Y0 - HAUT * v / 8 + 8, String(v), 'dp-petit', 'end')).join('')
                + [3, 6, 8, 4].map((v, i) => `<rect class="dp-plein ${i === 2 ? 'dp-chaud' : 'dp-bleu'}" x="${X0 + 20 + i * 120}" y="${Y0 - HAUT * v / 8}" width="120" height="${HAUT * v / 8}"/><rect class="dp-forme" x="${X0 + 20 + i * 120}" y="${Y0 - HAUT * v / 8}" width="120" height="${HAUT * v / 8}"/>`).join('')
                + [0, 5, 10, 15, 20].map((v, i) => texte(X0 + 20 + i * 120, Y0 + 30, String(v), 'dp-petit')).join('')
                + app(1.4, `<path class="dp-cadre dp-rouge" d="M${X0 + 260} ${Y0 + 42} L${X0 + 380} ${Y0 + 42}"/>`)
                + app(2.6, texte(X0 + 320, Y0 - HAUT - 14, '8 élèves', 'dp-gras dp-chaud')),
                'Un histogramme : les barres se touchent, chacune compte les élèves d\'une classe de notes')
        }
    ];
}

// ── LES PROBABILITÉS ─────────────────────────────────────────────────────

function vuesProbabilites() {
    // Le sac : cinq jetons, trois bleus et deux rouges.
    const places = [[230, 250], [300, 210], [370, 255], [265, 310], [340, 315]];
    const sac = `<path class="dp-forme" d="M190 150 Q150 360 300 370 Q450 360 410 150"/><path class="dp-pointille" d="M190 150 Q300 120 410 150"/>`;
    const jetons = (t0 = null) => places.map((p, i) => {
        const j = jeton(p[0], p[1], i < 3 ? 'dp-bleu' : 'dp-rouge', 24);
        return t0 === null ? j : app(t0 + i * 0.4, j);
    }).join('');
    const C = [280, 210], R = 140;
    const roue = [0, 1, 2, 3, 4, 5, 6, 7].map(k => secteur(C[0], C[1], R, k * 45, k * 45 + 45, [0, 3, 5].includes(k) ? 'dp-vert' : 'dp-gris')).join('');
    return [
        {
            titre: 'De impossible à certain',
            legende: 'Une probabilité est un nombre entre 0 et 1.',
            pas: 5,
            svg: scene(droite(220, 140, 660, { n: 2 }) + texte(140, 270, '0', 'dp-grand dp-gras') + texte(660, 270, '1', 'dp-grand dp-gras')
                + app(1, texte(140, 170, 'impossible', 'dp-gras dp-rouge')) + app(2, texte(660, 170, 'certain', 'dp-gras dp-vert'))
                + app(3, frac(400, 286, '1', '2', 'dp-grand') + texte(400, 170, 'une chance sur deux', 'dp-gras dp-bleu')),
                'Une échelle de zéro, impossible, à un, certain, avec un demi au milieu')
        },
        {
            titre: 'On compte toutes les issues',
            legende: 'Cinq jetons dans le sac : cinq issues, toutes aussi probables.',
            pas: 5,
            svg: scene(sac + jetons(0.6) + app(3, texte(620, 220, '5 issues', 'dp-formule')),
                'Un sac de cinq jetons, trois bleus et deux rouges')
        },
        {
            titre: 'Les cas favorables sur tous les cas',
            legende: 'Trois jetons bleus sur cinq : la probabilité de tirer un bleu.',
            pas: 5,
            svg: scene(sac + jetons() + app(0.8, places.slice(0, 3).map(p => `<circle class="dp-cadre dp-bleu" cx="${p[0]}" cy="${p[1]}" r="31"/>`).join(''))
                + app(2, texte(620, 222, 'P(bleu) =', 'dp-grand dp-gras', 'end') + frac(680, 210, '3', '5', 'dp-formule dp-bleu')),
                'La probabilité de tirer un jeton bleu est trois cinquièmes')
        },
        {
            titre: 'L\'événement contraire',
            legende: 'Ne pas tirer un bleu : ce qui reste pour arriver à 1.',
            pas: 6,
            svg: scene(sac + jetons() + app(0.8, places.slice(3).map(p => `<circle class="dp-cadre dp-rouge" cx="${p[0]}" cy="${p[1]}" r="31"/>`).join(''))
                + app(2, texte(520, 152, '1 −', 'dp-formule', 'end') + frac(580, 140, '3', '5', 'dp-formule dp-bleu'))
                + app(3.4, texte(520, 302, '=', 'dp-formule', 'end') + frac(580, 290, '2', '5', 'dp-formule dp-rouge')),
                'Un moins trois cinquièmes égale deux cinquièmes')
        },
        {
            titre: 'La roue',
            legende: 'Huit secteurs de même taille, trois verts : trois chances sur huit.',
            pas: 5,
            svg: scene(roue + `<circle class="dp-forme" cx="${C[0]}" cy="${C[1]}" r="${R}"/>` + `<path class="dp-pointe dp-rouge" d="M${C[0]} ${C[1] - R + 14} l-14 -34 l28 0 Z"/>`
                + app(1.4, texte(640, 222, 'P(vert) =', 'dp-grand dp-gras', 'end') + frac(700, 210, '3', '8', 'dp-formule dp-vert')),
                'Une roue de huit secteurs égaux dont trois sont verts')
        }
    ];
}

// ── ADDITIONNER ET SOUSTRAIRE DE TÊTE ────────────────────────────────────
//
// LES NOMBRES SONT CEUX DES EXERCICES : « Additions Mystères » additionne
// jusqu'à 10 + 10, « Soustractions Éclair » retire dans les vingt premiers
// nombres. Tout tient donc sur UNE droite de 0 à 20, et le dix y est le relais.

function vuesCalculMental() {
    const X1 = 80, X2 = 720, Y = 250;
    const x = (v) => X1 + (X2 - X1) * v / 20;
    const axe = droite(Y, X1, X2, { n: 20, grands: false }) + [0, 5, 10, 15, 20].map(v => texte(x(v), Y + 44, String(v), v === 10 ? 'dp-gras dp-rouge' : 'dp-petit')).join('')
        + `<line class="dp-cran--fort dp-rouge" x1="${x(10)}" y1="${Y - 16}" x2="${x(10)}" y2="${Y + 16}"/>`;
    const ici = (v, cls) => jeton(x(v), Y, cls, 9);
    const bond = (de, a, cls, mot, haut = 70) => saut(x(de), x(a), Y - 12, haut, cls) + texte((x(de) + x(a)) / 2, Y - haut / 2 - 26, mot, `dp-gras ${cls}`);
    const calcul = (mot, cls = '') => texte(400, 70, mot, `dp-formule ${cls}`);
    return [
        {
            titre: 'Additionner en passant par 10',
            legende: '8 + 5 : on monte d\'abord jusqu\'à 10, puis on ajoute ce qui reste.',
            pas: 6,
            svg: scene(axe + calcul('8 + 5') + ici(8, 'dp-bleu') + app(1, bond(8, 10, 'dp-bleu', '+ 2')) + app(2.4, bond(10, 13, 'dp-chaud', '+ 3'))
                + app(3.6, ici(13, 'dp-vert') + texte(x(13), Y + 84, '13', 'dp-grand dp-gras dp-vert')),
                'Huit plus cinq : deux pour arriver à dix, puis trois, on arrive à treize')
        },
        {
            titre: 'On part du plus grand',
            legende: '3 + 9, c\'est 9 + 3 : on part de 9, le chemin est plus court.',
            pas: 6,
            svg: scene(axe + calcul('3 + 9 = 9 + 3') + ici(9, 'dp-bleu') + app(1, bond(9, 10, 'dp-bleu', '+ 1', 56)) + app(2.4, bond(10, 12, 'dp-chaud', '+ 2', 56))
                + app(3.6, ici(12, 'dp-vert') + texte(x(12), Y + 84, '12', 'dp-grand dp-gras dp-vert')),
                'Trois plus neuf se calcule comme neuf plus trois : un pour arriver à dix, puis deux')
        },
        {
            titre: 'Soustraire en passant par 10',
            legende: '13 − 5 : on descend d\'abord jusqu\'à 10, puis on retire le reste.',
            pas: 6,
            svg: scene(axe + calcul('13 − 5') + ici(13, 'dp-bleu') + app(1, bond(13, 10, 'dp-bleu', '− 3')) + app(2.4, bond(10, 8, 'dp-chaud', '− 2'))
                + app(3.6, ici(8, 'dp-vert') + texte(x(8), Y + 84, '8', 'dp-grand dp-gras dp-vert')),
                'Treize moins cinq : on retire trois pour arriver à dix, puis deux, on arrive à huit')
        },
        {
            titre: 'Soustraire, c\'est chercher l\'écart',
            legende: '12 − 9 : de 9 pour aller à 12, il faut avancer de 3.',
            pas: 5,
            svg: scene(axe + calcul('12 − 9') + ici(9, 'dp-bleu') + ici(12, 'dp-bleu') + app(1.2, bond(9, 12, 'dp-chaud', '+ 3'))
                + app(2.6, texte(400, Y + 110, '12 − 9 = 3', 'dp-grand dp-gras dp-vert')),
                'Douze moins neuf : l\'écart entre neuf et douze est trois')
        }
    ];
}

// ── LES EUROS ET LES CENTIMES ────────────────────────────────────────────
//
// LE ZÉRO QUI TIENT LE RANG EST LE SUJET : 7 centimes s'écrivent 0,07 € et
// 70 centimes 0,70 €. Le tableau de rangs est celui du deuxième indice de
// l'exercice « Compter l'Argent » : on retrouve ici ce qu'on y lira.

function vuesEuros() {
    const piece = (x, y, r, mot, cls) => `<circle class="dp-plein ${cls}" cx="${x}" cy="${y}" r="${r}"/><circle class="dp-forme" cx="${x}" cy="${y}" r="${r}"/>` + texte(x, y + 8, mot, 'dp-gras dp-nu');
    // Le tableau : euros | virgule | dixièmes | centièmes.
    const TX = 420, TY = 130, LC = 100, HC = 90;
    const tableau = (chiffres, t, cls) => {
        const noms = ['euros', 'dixièmes', 'centièmes'];
        let s = '';
        for (let k = 0; k < 3; k++) {
            const cx = TX + k * LC + (k ? 24 : 0);
            s += `<rect class="dp-case" x="${cx}" y="${TY}" width="${LC}" height="${HC}"/>` + texte(cx + LC / 2, TY - 14, noms[k], 'dp-petit')
                + app(t + k * 0.6, texte(cx + LC / 2, TY + 62, chiffres[k], `dp-formule ${k && chiffres[k] !== '0' ? cls : ''}`));
        }
        return s + texte(TX + LC + 12, TY + 70, ',', 'dp-formule');
    };
    return [
        {
            titre: 'Un euro, c\'est cent centimes',
            legende: 'Un centime est un centième d\'euro : 0,01 €.',
            pas: 5,
            svg: scene(piece(200, 200, 70, '1 €', 'dp-chaud') + app(1, texte(330, 214, '=', 'dp-formule')) + app(1.6, texte(530, 214, '100 centimes', 'dp-grand dp-gras'))
                + app(3, piece(200, 340, 30, '1 c', 'dp-gris') + texte(330, 352, '=', 'dp-grand') + texte(530, 352, '0,01 €', 'dp-grand dp-gras dp-bleu')),
                'Une pièce d\'un euro vaut cent centimes ; un centime vaut un centième d\'euro')
        },
        {
            titre: '7 centimes : 0,07 €',
            legende: 'Les centimes vont dans les centièmes ; un zéro garde la place des dixièmes.',
            pas: 6,
            svg: scene(piece(170, 150, 44, '5 c', 'dp-chaud') + piece(130, 260, 34, '1 c', 'dp-gris') + piece(220, 270, 34, '1 c', 'dp-gris')
                + tableau(['0', '0', '7'], 1, 'dp-rouge') + app(3.4, texte(590, 320, '0,07 €', 'dp-formule dp-rouge')),
                'Sept centimes s\'écrivent zéro virgule zéro sept euro')
        },
        {
            titre: '70 centimes : 0,70 €',
            legende: 'Dix centimes font un dixième d\'euro : 70 centimes, sept dixièmes.',
            pas: 6,
            svg: scene(piece(170, 150, 50, '50 c', 'dp-chaud') + piece(170, 280, 44, '20 c', 'dp-chaud')
                + tableau(['0', '7', '0'], 1, 'dp-rouge') + app(3.4, texte(590, 320, '0,70 €', 'dp-formule dp-rouge')),
                'Soixante-dix centimes s\'écrivent zéro virgule soixante-dix euro')
        },
        {
            titre: 'Des euros et des centimes',
            legende: 'Les euros avant la virgule, les centimes après, toujours sur deux chiffres.',
            pas: 6,
            svg: scene(piece(170, 130, 54, '2 €', 'dp-chaud') + piece(120, 260, 40, '20 c', 'dp-chaud') + piece(220, 260, 36, '10 c', 'dp-chaud') + piece(170, 350, 30, '5 c', 'dp-gris')
                + tableau(['2', '3', '5'], 1, 'dp-bleu') + app(3.4, texte(590, 320, '2,35 €', 'dp-formule dp-bleu')),
                'Deux euros et trente-cinq centimes s\'écrivent deux virgule trente-cinq euros')
        }
    ];
}

export const DIAPORAMAS_DONNEES = [
    { id: 'lire-un-diagramme', titre: 'Lire un diagramme',
        retenir: 'On lit d\'abord la graduation de l\'axe : elle ne va pas toujours de 1 en 1. La hauteur d\'une barre se lit sur l\'axe, en face de son sommet. Dans un diagramme circulaire, le disque entier représente le total, soit 100 %.',
        generateurs: ['don.diagrammes'], vues: vuesDiagramme },
    { id: 'probabilites', titre: 'Les probabilités',
        retenir: 'Une probabilité est un nombre entre 0 (impossible) et 1 (certain). Quand toutes les issues ont la même chance, probabilité = nombre de cas favorables ÷ nombre de cas possibles. Un événement et son contraire ont des probabilités dont la somme vaut 1.',
        generateurs: ['don.probabilites'], vues: vuesProbabilites },
    { id: 'calcul-de-tete', titre: 'Additionner et soustraire de tête',
        retenir: 'Pour additionner de tête, on part du plus grand nombre et on passe par 10 : 8 + 5 = 8 + 2 + 3 = 13. Pour soustraire, on redescend en passant par 10, ou bien on cherche l\'écart entre les deux nombres.',
        generateurs: ['calc.addition', 'calc.soustraction', 'calc.mixte'], vues: vuesCalculMental },
    { id: 'euros-centimes', titre: 'Les euros et les centimes',
        retenir: 'Un euro vaut 100 centimes : un centime est un centième d\'euro. Les centimes s\'écrivent après la virgule, sur deux chiffres : 7 centimes = 0,07 € ; 70 centimes = 0,70 € ; 2 euros et 35 centimes = 2,35 €.',
        generateurs: ['num.argent', 'num.argent-problemes'], vues: vuesEuros }
];
