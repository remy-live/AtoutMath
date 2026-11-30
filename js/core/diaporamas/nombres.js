// LES DIAPORAMAS DES NOMBRES — fractions égales, somme de fractions, relatifs,
// priorités, pourcentages.
//
// Rémy, une fois les trois premiers validés : « du coup tu n'as pas fait les
// autres diaporama pour les autres exercices ». La forme ne change pas : un
// titre court, un dessin qui se construit, UNE phrase après. Voir
// `core/diaporama.js` pour la règle, `core/diaporamaOutils.js` pour le dessin.
//
// LE MÊME EXEMPLE D'UN BOUT À L'AUTRE D'UNE NOTION : 1/2 et 1/3 pour la somme,
// 2 + 3 × 4 pour les priorités. Changer de nombres à chaque vue, c'est
// demander à l'élève de recommencer à lire au lieu de suivre.

import { app, trace, pose, texte, scene, frac, barre, cadreBarre, droite, croix, fleche } from '../diaporamaOutils.js';

// ── LES FRACTIONS ÉGALES ─────────────────────────────────────────────────

function vuesFractionsEgales() {
    const X = 150, W = 420, Hb = 64;
    const coupes = (y, parts, t) => {
        // Les nouveaux traits de partage, en pointillés : ce sont eux qui
        // « recoupent » chaque part.
        let d = '';
        for (let i = 1; i < parts; i++) d += `M${X + i * W / parts} ${y} L${X + i * W / parts} ${y + Hb} `;
        return pose(t, d, 'dp-pointille');
    };
    return [
        {
            titre: 'Une part sur deux',
            legende: 'La barre est coupée en 2 : on en colorie 1.',
            pas: 3,
            svg: scene(app(1, barre(X, 170, W, Hb, 2, 1)) + cadreBarre(X, 170, W, Hb, 2)
                + app(2, frac(670, 205, '1', '2', 'dp-bleu dp-grand')),
                'Une barre partagée en deux, une part coloriée : un demi')
        },
        {
            titre: 'On recoupe chaque part',
            legende: 'Deux fois plus de parts, deux fois plus de parts coloriées.',
            pas: 4,
            svg: scene(barre(X, 170, W, Hb, 2, 1) + cadreBarre(X, 170, W, Hb, 2)
                + coupes(170, 4, 1)
                + app(2, frac(670, 205, '2', '4', 'dp-bleu dp-grand')),
                'La même barre recoupée en quatre : deux quarts coloriés')
        },
        {
            titre: 'Toujours la même quantité',
            legende: 'Trois écritures, une seule quantité : 1/2 = 2/4 = 3/6.',
            pas: 5,
            svg: scene(
                [[2, 1, 60], [4, 2, 170], [6, 3, 280]].map(([p, n, y], i) =>
                    app(i + 1, barre(X, y, W, Hb, p, n) + cadreBarre(X, y, W, Hb, p)
                        + frac(670, y + 35, String(n), String(p), 'dp-bleu'))).join('')
                + pose(4, `M${X + W / 2} 40 L${X + W / 2} 370`, 'dp-milieu'),
                'Trois barres : un demi, deux quarts et trois sixièmes couvrent la même longueur')
        },
        {
            titre: 'La règle',
            legende: 'On multiplie en haut et en bas par le même nombre.',
            pas: 5,
            svg: scene(
                frac(210, 200, '1', '2', 'dp-formule')
                + app(1, texte(300, 216, '=', 'dp-formule'))
                + app(2, frac(410, 200, '1 × 3', '2 × 3', 'dp-formule dp-rouge'))
                + app(3, texte(520, 216, '=', 'dp-formule'))
                + app(3.6, frac(610, 200, '3', '6', 'dp-formule dp-bleu')),
                'Un demi égale un fois trois sur deux fois trois, soit trois sixièmes')
        }
    ];
}

// ── ADDITIONNER DEUX FRACTIONS ───────────────────────────────────────────

function vuesSommeFractions() {
    const X = 130, W = 420, Hb = 58;
    const coupes = (y, parts, t) => {
        let d = '';
        for (let i = 1; i < parts; i++) d += `M${X + i * W / parts} ${y} L${X + i * W / parts} ${y + Hb} `;
        return pose(t, d, 'dp-pointille');
    };
    return [
        {
            titre: 'Mêmes parts : on ajoute',
            legende: 'Des cinquièmes avec des cinquièmes : on ajoute les numérateurs.',
            pas: 5,
            svg: scene(
                app(1, barre(X, 130, W, Hb, 5, 2))
                + app(2, barre(X, 130, W, Hb, 5, 1, 'dp-chaud', 2))
                + cadreBarre(X, 130, W, Hb, 5)
                + app(1, frac(230, 300, '2', '5', 'dp-bleu dp-grand'))
                + app(2, texte(300, 314, '+', 'dp-grand') + frac(370, 300, '1', '5', 'dp-chaud dp-grand'))
                + app(3.4, texte(440, 314, '=', 'dp-grand') + frac(510, 300, '3', '5', 'dp-grand')),
                'Deux cinquièmes plus un cinquième : trois cinquièmes')
        },
        {
            titre: 'Des parts différentes',
            legende: 'Des moitiés et des tiers : les parts n\'ont pas la même taille.',
            pas: 4,
            svg: scene(
                app(1, barre(X, 90, W, Hb, 2, 1) + cadreBarre(X, 90, W, Hb, 2) + frac(640, 122, '1', '2', 'dp-bleu dp-grand'))
                + app(2, barre(X, 230, W, Hb, 3, 1, 'dp-chaud') + cadreBarre(X, 230, W, Hb, 3) + frac(640, 262, '1', '3', 'dp-chaud dp-grand'))
                + app(3, texte(640, 196, '+', 'dp-grand')),
                'Une barre en deux et une barre en trois : les parts ne sont pas les mêmes')
        },
        {
            titre: 'On recoupe en sixièmes',
            legende: 'Tout en sixièmes : 1/2 = 3/6 et 1/3 = 2/6.',
            pas: 5,
            svg: scene(
                barre(X, 90, W, Hb, 2, 1) + cadreBarre(X, 90, W, Hb, 2)
                + barre(X, 230, W, Hb, 3, 1, 'dp-chaud') + cadreBarre(X, 230, W, Hb, 3)
                + coupes(90, 6, 1) + coupes(230, 6, 2)
                + app(1.6, frac(640, 122, '3', '6', 'dp-bleu dp-grand'))
                + app(2.6, frac(640, 262, '2', '6', 'dp-chaud dp-grand')),
                'Les deux barres recoupées en six : trois sixièmes et deux sixièmes')
        },
        {
            titre: 'Maintenant on peut ajouter',
            legende: 'Mêmes parts : 3/6 + 2/6 = 5/6.',
            pas: 5,
            svg: scene(
                app(1, barre(X, 130, W, Hb, 6, 3))
                + app(2, barre(X, 130, W, Hb, 6, 2, 'dp-chaud', 3))
                + cadreBarre(X, 130, W, Hb, 6)
                + app(1, frac(230, 300, '3', '6', 'dp-bleu dp-grand'))
                + app(2, texte(300, 314, '+', 'dp-grand') + frac(370, 300, '2', '6', 'dp-chaud dp-grand'))
                + app(3.4, texte(440, 314, '=', 'dp-grand') + frac(510, 300, '5', '6', 'dp-grand')),
                'Trois sixièmes plus deux sixièmes : cinq sixièmes')
        }
    ];
}

// ── ADDITIONNER DES RELATIFS ─────────────────────────────────────────────

function vuesRelatifs() {
    const X0 = 400, U = 50, Y = 250;
    const x = (v) => X0 + v * U;
    const axe = () => {
        let s = droite(Y, x(-6), x(6), { grands: false, n: 12 });
        for (let v = -6; v <= 6; v += 2) {
            s += texte(x(v), Y + 44, String(v).replace('-', '−'), v === 0 ? 'dp-gras' : 'dp-petit');
        }
        return s;
    };
    const pas = (de, a, t, cls, dire) => app(t, fleche(x(de), x(a), Y - 46, cls)
        + texte((x(de) + x(a)) / 2, Y - 62, dire, `${cls} dp-gras`));
    return [
        {
            titre: 'De part et d\'autre de zéro',
            legende: 'À gauche de zéro, les négatifs. À droite, les positifs.',
            pas: 4,
            svg: scene(
                app(1, `<rect class="dp-zone dp-bleu" x="${x(-6)}" y="${Y - 40}" width="${6 * U}" height="40"/>` + texte(x(-3), Y - 54, 'négatifs', 'dp-bleu dp-gras'))
                + app(2, `<rect class="dp-zone dp-chaud" x="${x(0)}" y="${Y - 40}" width="${6 * U}" height="40"/>` + texte(x(3), Y - 54, 'positifs', 'dp-chaud dp-gras'))
                + axe(),
                'Une droite graduée de moins six à six, zéro au milieu')
        },
        {
            titre: 'Ajouter un positif : on avance',
            legende: 'Ajouter 5, c\'est faire cinq pas vers la droite.',
            pas: 5,
            svg: scene(axe()
                + app(1, croix(x(-2), Y))
                + pas(-2, 3, 2, 'dp-chaud', '+ 5')
                + app(3, `<circle class="dp-point-arrivee" cx="${x(3)}" cy="${Y}" r="10"/>`)
                + app(3.6, texte(400, 110, '(−2) + 5 = 3', 'dp-grand dp-gras')),
                'On part de moins deux, on avance de cinq : on arrive à trois')
        },
        {
            titre: 'Ajouter un négatif : on recule',
            legende: 'Ajouter −6, c\'est faire six pas vers la gauche.',
            pas: 5,
            svg: scene(axe()
                + app(1, croix(x(4), Y))
                + pas(4, -2, 2, 'dp-bleu', '+ (−6)')
                + app(3, `<circle class="dp-point-arrivee" cx="${x(-2)}" cy="${Y}" r="10"/>`)
                + app(3.6, texte(400, 110, '4 + (−6) = −2', 'dp-grand dp-gras')),
                'On part de quatre, on recule de six : on arrive à moins deux')
        },
        {
            titre: 'Deux négatifs',
            legende: 'Deux reculs s\'ajoutent : on s\'éloigne de zéro.',
            pas: 5,
            svg: scene(axe()
                + app(1, croix(x(-1), Y))
                + pas(-1, -4, 2, 'dp-bleu', '+ (−3)')
                + app(3, `<circle class="dp-point-arrivee" cx="${x(-4)}" cy="${Y}" r="10"/>`)
                + app(3.6, texte(400, 110, '(−1) + (−3) = −4', 'dp-grand dp-gras')),
                'On part de moins un, on recule de trois : on arrive à moins quatre')
        }
    ];
}

// ── LES PRIORITÉS OPÉRATOIRES ────────────────────────────────────────────

function vuesPriorites() {
    // UNE LIGNE DE CALCUL, jeton par jeton, pour pouvoir en ENCADRER un morceau.
    const ligne = (y, jetons, { t = null, cadre = null, cls = '' } = {}) => {
        const pasX = 62, x0 = 400 - (jetons.length - 1) * pasX / 2;
        let s = jetons.map((j, i) => texte(x0 + i * pasX, y, j, `dp-formule ${cls}`)).join('');
        if (cadre) {
            const [a, b, quandCadre] = cadre;
            const boite = `<rect class="dp-cadre dp-vert" x="${x0 + a * pasX - 35}" y="${y - 48}" width="${(b - a) * pasX + 70}" height="64" rx="12"/>`;
            s += quandCadre === null ? boite : app(quandCadre, boite);
        }
        return t === null ? s : app(t, s);
    };
    return [
        {
            titre: 'Par où commencer ?',
            legende: 'Selon l\'ordre, on trouve 20 ou 14. Un seul est juste.',
            pas: 4,
            svg: scene(ligne(130, ['2', '+', '3', '×', '4'])
                + app(1.4, texte(250, 290, '20 ?', 'dp-formule dp-gris'))
                + app(2.4, texte(550, 290, '14 ?', 'dp-formule dp-gris')),
                'Le calcul deux plus trois fois quatre : vingt ou quatorze ?')
        },
        {
            titre: 'La multiplication d\'abord',
            legende: 'Multiplier et diviser passent avant ajouter et soustraire.',
            pas: 5,
            svg: scene(ligne(100, ['2', '+', '3', '×', '4'], { cadre: [2, 4, 1] })
                + ligne(220, ['2', '+', '12'], { t: 2 })
                + ligne(340, ['14'], { t: 3.2, cls: 'dp-vert' }),
                'Trois fois quatre d\'abord : deux plus douze, soit quatorze')
        },
        {
            titre: 'Les parenthèses avant tout',
            legende: 'Ce qui est entre parenthèses se calcule en premier.',
            pas: 5,
            svg: scene(ligne(100, ['(', '2', '+', '3', ')', '×', '4'], { cadre: [0, 4, 1] })
                + ligne(220, ['5', '×', '4'], { t: 2 })
                + ligne(340, ['20'], { t: 3.2, cls: 'dp-vert' }),
                'La parenthèse d\'abord : cinq fois quatre, soit vingt')
        },
        {
            titre: 'Sinon, de gauche à droite',
            legende: 'Même priorité : on calcule de gauche à droite.',
            pas: 5,
            svg: scene(ligne(100, ['10', '−', '4', '+', '3'], { cadre: [0, 2, 1] })
                + ligne(220, ['6', '+', '3'], { t: 2 })
                + ligne(340, ['9'], { t: 3.2, cls: 'dp-vert' }),
                'Dix moins quatre d\'abord : six plus trois, soit neuf')
        }
    ];
}

// ── LES POURCENTAGES ─────────────────────────────────────────────────────

function vuesPourcentages() {
    const U = 26, X = 130, Y = 80;
    const grille = (pleines) => {
        let s = '';
        for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
            s += `<rect class="dp-case" x="${X + c * U}" y="${Y + r * U}" width="${U}" height="${U}"/>`;
        }
        return pleines + s + `<rect class="dp-forme" x="${X}" y="${Y}" width="${10 * U}" height="${10 * U}"/>`;
    };
    const quart = `<rect class="dp-plein dp-bleu" x="${X}" y="${Y}" width="${5 * U}" height="${5 * U}"/>`;
    const repere = (y, parts, mot, pct, t) => app(t,
        barre(250, y, 360, 44, parts, 1) + cadreBarre(250, y, 360, 44, parts)
        + texte(230, y + 31, pct, 'dp-gras dp-bleu', 'end') + texte(630, y + 31, mot, '', 'start'));
    return [
        {
            titre: 'Pour cent : sur 100',
            legende: '25 % : 25 cases coloriées sur 100.',
            pas: 4,
            svg: scene(grille(app(1, quart))
                + app(2, texte(560, 190, '25 %', 'dp-formule dp-bleu'))
                + app(3, frac(560, 280, '25', '100', 'dp-grand')),
                'Un carré de cent cases, vingt-cinq coloriées')
        },
        {
            titre: 'C\'est un quart',
            legende: 'Quatre blocs de 25 cases : 25 %, c\'est le quart.',
            pas: 4,
            svg: scene(grille(quart)
                + trace(1, `M${X + 5 * U} ${Y} L${X + 5 * U} ${Y + 10 * U} M${X} ${Y + 5 * U} L${X + 10 * U} ${Y + 5 * U}`, 'dp-coupe')
                + app(2, texte(520, 216, '25 % =', 'dp-formule') + frac(680, 200, '1', '4', 'dp-formule dp-bleu')),
                'Le carré coupé en quatre blocs égaux, un seul colorié')
        },
        {
            titre: '25 % de 80 €',
            legende: 'Le quart de 80 € : 80 ÷ 4 = 20 €.',
            pas: 5,
            svg: scene(
                texte(400, 96, '80 €', 'dp-grand dp-gras')
                + `<path class="dp-pointille" d="M150 112 L150 130 L650 130 L650 112"/>`
                + app(1, barre(150, 150, 500, 70, 4, 1)) + cadreBarre(150, 150, 500, 70, 4)
                + app(2, [0, 1, 2, 3].map(i => texte(212 + i * 125, 196, '20 €', i === 0 ? 'dp-gras dp-nu' : 'dp-gris')).join(''))
                + app(3.4, texte(400, 320, '80 ÷ 4 = 20', 'dp-formule')),
                'Une barre de quatre-vingts euros coupée en quatre parts de vingt euros')
        },
        {
            titre: 'Trois repères',
            legende: 'La moitié, le quart, le dixième : trois repères à connaître.',
            pas: 4,
            svg: scene(repere(80, 2, 'la moitié', '50 %', 1) + repere(185, 4, 'le quart', '25 %', 2) + repere(290, 10, 'le dixième', '10 %', 3),
                'Cinquante pour cent : la moitié. Vingt-cinq : le quart. Dix : le dixième')
        }
    ];
}

export const DIAPORAMAS_NOMBRES = [
    { id: 'fractions-egales', titre: 'Les fractions égales',
        retenir: 'On ne change pas une fraction en multipliant, ou en divisant, son numérateur et son dénominateur par un même nombre non nul : 1/2 = 3/6.',
        generateurs: ['frac.egalite', 'frac.facteur', 'frac.egales'], vues: vuesFractionsEgales },
    { id: 'somme-fractions', titre: 'Additionner deux fractions',
        retenir: 'Pour additionner deux fractions de même dénominateur, on ajoute les numérateurs et on garde le dénominateur. Si les dénominateurs sont différents, on commence par mettre les fractions au même dénominateur.',
        generateurs: ['frac.add', 'frac.somme-progressive', 'frac.probleme', 'nb.calculFractions'],
        // DES DOUZE BARREAUX DU CALCUL FRACTIONNAIRE, LES TROIS PREMIERS SEULS
        // ADDITIONNENT (même dénominateur, multiple, quelconques). Les autres
        // multiplient, divisent ou mêlent : ils n'ont pas encore leur notion.
        si: { 'nb.calculFractions': (p) => ['1', '2', '3'].includes(String(p.barreau)) },
        vues: vuesSommeFractions },
    { id: 'relatifs-addition', titre: 'Additionner des relatifs',
        retenir: 'Ajouter un nombre positif, c\'est avancer sur la droite graduée ; ajouter un nombre négatif, c\'est reculer. Deux nombres de même signe : on ajoute leurs distances à zéro et on garde le signe. De signes contraires : on soustrait les distances à zéro et on garde le signe du nombre le plus éloigné de zéro.',
        generateurs: ['num.relatifs', 'num.relatifs.addition'], vues: vuesRelatifs },
    { id: 'priorites', titre: 'Les priorités de calcul',
        retenir: 'Dans un calcul, on effectue d\'abord les parenthèses, puis les multiplications et les divisions, enfin les additions et les soustractions. À priorité égale, on calcule de gauche à droite.',
        generateurs: ['calc.priorites', 'num.arbre-calcul'], vues: vuesPriorites },
    { id: 'pourcentages', titre: 'Les pourcentages',
        retenir: 'Un pourcentage est une fraction de dénominateur 100 : 25 % = 25/100 = 1/4. Prendre 50 % d\'une quantité, c\'est en prendre la moitié ; 25 %, le quart ; 10 %, le dixième.',
        generateurs: ['num.pourcentages'], vues: vuesPourcentages }
];
