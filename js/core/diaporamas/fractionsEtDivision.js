// LES DIAPORAMAS DES FRACTIONS ET DE LA DIVISION — lire une fraction, la
// placer sur une droite, comparer deux fractions ; la division, les diviseurs,
// les règles des puissances.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.

import { app, trace, texte, scene, frac, barre, cadreBarre, croix, saut, jeton } from '../diaporamaOutils.js';

// ── LIRE UNE FRACTION ────────────────────────────────────────────────────

function vuesLireFraction() {
    const X = 150, W = 400, Hb = 80;
    const noms = [[2, 'un demi'], [3, 'un tiers'], [4, 'un quart'], [5, 'un cinquième']];
    return [
        {
            titre: 'Des parts égales',
            legende: 'L\'unité est coupée en 4 parts égales.',
            pas: 4,
            svg: scene(cadreBarre(X, 150, W, Hb, 1) + texte(X + W / 2, 130, '1 unité', 'dp-gris')
                + [1, 2, 3].map(i => trace(0.8 + i * 0.5, `M${X + i * W / 4} 140 L${X + i * W / 4} ${150 + Hb + 10}`, 'dp-coupe')).join('')
                + app(3, texte(X + W / 2, 300, '4 parts', 'dp-grand dp-gras')),
                'Une barre coupée en quatre parts égales')
        },
        {
            titre: 'On en prend trois',
            legende: 'Le dénominateur dit en combien on coupe, le numérateur combien on prend.',
            pas: 5,
            svg: scene([0, 1, 2].map(i => app(0.6 + i * 0.5, barre(X, 150, W, Hb, 4, 1, 'dp-bleu', i))).join('') + cadreBarre(X, 150, W, Hb, 4)
                + app(2.4, frac(640, 190, '3', '4', 'dp-formule dp-bleu'))
                + app(3.2, texte(400, 300, 'numérateur : 3', 'dp-gras dp-bleu'))
                + app(3.8, texte(400, 350, 'dénominateur : 4', 'dp-gras')),
                'Trois parts coloriées sur quatre : trois quarts')
        },
        {
            titre: 'Le dénominateur nomme la part',
            legende: 'Plus on coupe en parts nombreuses, plus chaque part est petite.',
            pas: 5,
            svg: scene(noms.map(([n, nom], i) => app(0.6 + i * 0.8,
                barre(250, 50 + i * 86, 360, 50, n, 1) + cadreBarre(250, 50 + i * 86, 360, 50, n)
                + frac(200, 76 + i * 86, '1', String(n), 'dp-bleu') + texte(630, 84 + i * 86, nom, '', 'start'))).join(''),
                'Un demi, un tiers, un quart, un cinquième : des parts de plus en plus petites')
        },
        {
            titre: 'Plus que l\'unité',
            legende: '5/4 : une unité entière et encore un quart.',
            pas: 5,
            svg: scene(app(0.6, barre(110, 150, 280, Hb, 4, 4)) + cadreBarre(110, 150, 280, Hb, 4)
                + app(1.6, barre(420, 150, 280, Hb, 4, 1, 'dp-chaud')) + cadreBarre(420, 150, 280, Hb, 4)
                + app(2.8, frac(250, 320, '5', '4', 'dp-formule') + texte(330, 336, '=', 'dp-formule') + texte(400, 336, '1', 'dp-formule dp-bleu')
                    + texte(460, 336, '+', 'dp-formule') + frac(530, 320, '1', '4', 'dp-formule dp-chaud')),
                'Cinq quarts : une barre entière et un quart d\'une seconde barre')
        }
    ];
}

// ── UNE FRACTION SUR LA DROITE GRADUÉE ───────────────────────────────────

function vuesFractionSurDroite() {
    const Y = 240, x = (v) => 130 + v * 270;
    const base = `<line class="dp-axe" x1="${x(0) - 26}" y1="${Y}" x2="${x(2) + 26}" y2="${Y}"/>`
        + [0, 1, 2].map(v => `<line class="dp-cran" x1="${x(v)}" y1="${Y - 16}" x2="${x(v)}" y2="${Y + 16}"/>` + texte(x(v), Y + 52, String(v), 'dp-gras')).join('');
    const quarts = [1, 2, 3, 5, 6, 7].map(k => `<line class="dp-cran" x1="${x(k / 4)}" y1="${Y - 9}" x2="${x(k / 4)}" y2="${Y + 9}"/>`).join('');
    const sauts = (n, t0, cls) => Array.from({ length: n }, (_, k) => app(t0 + k * 0.5, saut(x(k / 4), x((k + 1) / 4), Y - 16, 34, cls))).join('');
    return [
        {
            titre: 'L\'unité, de 0 à 1',
            legende: 'Sur la droite, l\'unité est l\'écart entre 0 et 1.',
            pas: 4,
            svg: scene(base + app(1, `<path class="dp-tour dp-bleu" d="M${x(0)} ${Y} L${x(1)} ${Y}"/>` + texte(x(0.5), Y - 26, '1 unité', 'dp-gras dp-bleu')),
                'Une droite graduée de zéro à deux ; l\'unité va de zéro à un')
        },
        {
            titre: 'On coupe chaque unité en 4',
            legende: 'Le dénominateur 4 : quatre parts égales dans chaque unité.',
            pas: 5,
            svg: scene(base + [1, 2, 3, 5, 6, 7].map((k, i) => app(0.6 + i * 0.4, `<line class="dp-cran" x1="${x(k / 4)}" y1="${Y - 9}" x2="${x(k / 4)}" y2="${Y + 9}"/>`)).join('')
                + app(3.4, frac(x(0.25), Y - 60, '1', '4', 'dp-bleu')),
                'Chaque unité est partagée en quatre parts égales')
        },
        {
            titre: 'On compte les parts',
            legende: 'Trois parts à partir de zéro : on est à 3/4.',
            pas: 5,
            svg: scene(base + quarts + sauts(3, 0.6, 'dp-bleu')
                + app(2.4, croix(x(0.75), Y) + frac(x(0.75), Y - 84, '3', '4', 'dp-grand dp-rouge')),
                'Trois parts d\'un quart à partir de zéro : trois quarts')
        },
        {
            titre: 'Au-delà de 1',
            legende: 'Cinq parts : 5/4 dépasse 1 d\'un quart.',
            pas: 6,
            svg: scene(base + quarts + sauts(5, 0.6, 'dp-chaud')
                + app(3.6, croix(x(1.25), Y) + frac(x(1.25), Y - 84, '5', '4', 'dp-grand dp-rouge')),
                'Cinq parts d\'un quart : cinq quarts, un peu après un')
        }
    ];
}

// ── COMPARER DEUX FRACTIONS ──────────────────────────────────────────────

function vuesComparerFractions() {
    const X = 250, W = 360, Hb = 54;
    const ligne = (y, haut, bas, cls) => barre(X, y, W, Hb, bas, haut, cls) + cadreBarre(X, y, W, Hb, bas) + frac(190, y + 26, String(haut), String(bas), cls);
    return [
        {
            titre: 'Même dénominateur',
            legende: 'Des parts de même taille : on compare les numérateurs.',
            pas: 4,
            svg: scene(app(0.6, ligne(80, 1, 8, 'dp-bleu')) + app(1.4, ligne(190, 3, 8, 'dp-chaud'))
                + app(2.6, frac(320, 340, '1', '8', 'dp-grand dp-bleu') + texte(400, 352, '&lt;', 'dp-formule dp-vert') + frac(480, 340, '3', '8', 'dp-grand dp-chaud')),
                'Un huitième est plus petit que trois huitièmes')
        },
        {
            titre: 'Même numérateur',
            legende: 'Une part chacun, mais les cinquièmes sont plus petits que les tiers.',
            pas: 4,
            svg: scene(app(0.6, ligne(80, 1, 3, 'dp-bleu')) + app(1.4, ligne(190, 1, 5, 'dp-chaud'))
                + app(2.6, frac(320, 340, '1', '3', 'dp-grand dp-bleu') + texte(400, 352, '&gt;', 'dp-formule dp-vert') + frac(480, 340, '1', '5', 'dp-grand dp-chaud')),
                'Un tiers est plus grand que un cinquième')
        },
        {
            titre: 'Dénominateurs différents',
            legende: 'On met au même dénominateur : 2/3 = 8/12 et 3/4 = 9/12.',
            pas: 6,
            svg: scene(app(0.6, barre(X, 60, W, Hb, 12, 8, 'dp-bleu') + cadreBarre(X, 60, W, Hb, 3) + frac(190, 86, '2', '3', 'dp-bleu')
                + frac(670, 86, '8', '12', 'dp-bleu'))
                + app(1.8, barre(X, 170, W, Hb, 12, 9, 'dp-chaud') + cadreBarre(X, 170, W, Hb, 4) + frac(190, 196, '3', '4', 'dp-chaud')
                    + frac(670, 196, '9', '12', 'dp-chaud'))
                + app(3, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => `<path class="dp-pointille" d="M${X + k * W / 12} 52 L${X + k * W / 12} 232"/>`).join(''))
                + app(4.2, frac(320, 340, '2', '3', 'dp-grand dp-bleu') + texte(400, 352, '&lt;', 'dp-formule dp-vert') + frac(480, 340, '3', '4', 'dp-grand dp-chaud')),
                'Deux tiers, huit douzièmes ; trois quarts, neuf douzièmes : deux tiers est le plus petit')
        },
        {
            titre: 'Par rapport à 1',
            legende: 'Numérateur plus grand que le dénominateur : la fraction dépasse 1.',
            pas: 5,
            svg: scene(frac(200, 200, '3', '4', 'dp-formule dp-bleu') + app(1, texte(300, 216, '&lt;', 'dp-formule dp-vert') + texte(400, 216, '1', 'dp-formule'))
                + app(2.2, texte(500, 216, '&lt;', 'dp-formule dp-vert') + frac(600, 200, '5', '4', 'dp-formule dp-chaud'))
                + app(3.2, texte(200, 330, '3 &lt; 4', 'dp-gras dp-bleu') + texte(600, 330, '5 &gt; 4', 'dp-gras dp-chaud')),
                'Trois quarts est plus petit que un, cinq quarts est plus grand que un')
        }
    ];
}

// ── LA DIVISION ──────────────────────────────────────────────────────────

function vuesDivision() {
    const groupe = (k) => {
        const x0 = 110 + k * 210;
        return `<rect class="dp-cadre dp-bleu" x="${x0}" y="120" width="170" height="64" rx="32"/>`
            + [0, 1, 2, 3].map(i => jeton(x0 + 28 + i * 38, 152)).join('');
    };
    return [
        {
            titre: 'Partager en parts égales',
            legende: '12 jetons en 3 paquets égaux : 4 jetons par paquet.',
            pas: 5,
            svg: scene([0, 1, 2].map(k => app(0.6 + k * 0.8, groupe(k))).join('')
                + app(3.4, texte(400, 300, '12 ÷ 3 = 4', 'dp-formule')),
                'Douze jetons répartis en trois paquets de quatre')
        },
        {
            titre: 'La multiplication à l\'envers',
            legende: 'Une multiplication donne deux divisions.',
            pas: 5,
            svg: scene(texte(400, 120, '3 × 4 = 12', 'dp-formule dp-bleu')
                + app(1.4, texte(250, 260, '12 ÷ 3 = 4', 'dp-grand dp-gras')) + app(2.6, texte(550, 260, '12 ÷ 4 = 3', 'dp-grand dp-gras')),
                'Trois fois quatre égale douze ; douze divisé par trois, quatre ; douze divisé par quatre, trois')
        },
        {
            titre: 'On cherche dans la table',
            legende: '56 ÷ 7 : par combien multiplier 7 pour obtenir 56 ?',
            pas: 5,
            svg: scene(texte(400, 120, '56 ÷ 7 = ?', 'dp-formule')
                + app(1.4, texte(400, 230, '7 × ? = 56', 'dp-formule dp-chaud'))
                + app(2.8, texte(400, 340, '7 × 8 = 56', 'dp-formule dp-vert')),
                'Cinquante-six divisé par sept : sept fois huit égale cinquante-six')
        },
        {
            titre: 'On vérifie par la multiplication',
            legende: '56 ÷ 7 = 8, parce que 8 × 7 = 56.',
            pas: 4,
            svg: scene(texte(400, 150, '56 ÷ 7 = 8', 'dp-formule')
                + app(1.4, `<path class="dp-fleche dp-vert" d="M400 180 L400 240"/><path class="dp-pointe dp-vert" d="M400 252 l-7 -13 l14 0 Z"/>`)
                + app(2.2, texte(400, 320, '8 × 7 = 56', 'dp-formule dp-vert')),
                'Cinquante-six divisé par sept égale huit, car huit fois sept égale cinquante-six')
        }
    ];
}

// ── DIVISEURS, NOMBRES PREMIERS, PGCD ────────────────────────────────────

function vuesDiviseurs() {
    const rangees = (n, parRangee, x0, y0, cls) => Array.from({ length: n }, (_, k) =>
        jeton(x0 + (k % parRangee) * 44, y0 + Math.floor(k / parRangee) * 44, k >= Math.floor(n / parRangee) * parRangee ? 'dp-rouge' : cls, 15)).join('');
    const critere = (y, par, regle, t) => app(t, texte(230, y, par, 'dp-gras dp-bleu', 'end') + texte(260, y, regle, '', 'start'));
    // Une décomposition, facteur par facteur ; `communs` : les rangs partagés par les deux nombres.
    const decompose = (y, n, facteurs, communs) => texte(240, y, `${n} =`, 'dp-formule', 'end')
        + facteurs.map((fa, i) => (i ? texte(235 + i * 110, y, '×', 'dp-formule dp-gris') : '')
            // Un facteur commun est écrit en noir et SOULIGNÉ de vert ; les autres restent gris.
            + (communs.includes(i) ? texte(290 + i * 110, y, fa, 'dp-formule')
                + app(1.4, `<path class="dp-tour dp-vert" d="M${272 + i * 110} ${y + 16} L${308 + i * 110} ${y + 16}"/>`)
                : texte(290 + i * 110, y, fa, 'dp-formule dp-gris'))).join('');
    const branche = (x1, y1, x2, y2) => `<path class="dp-cran" d="M${x1} ${y1} L${x2} ${y2}"/>`;
    return [
        {
            titre: 'Diviseur : la division tombe juste',
            legende: '12 se range par 4 sans reste : 4 est un diviseur de 12, pas 5.',
            pas: 5,
            svg: scene(app(0.6, rangees(12, 4, 150, 110, 'dp-bleu') + texte(216, 290, '12 = 4 × 3', 'dp-gras dp-bleu'))
                + app(2, rangees(12, 5, 460, 110, 'dp-chaud') + texte(548, 290, '12 = 5 × 2 + 2', 'dp-gras dp-rouge')),
                'Douze jetons en rangées de quatre : aucun reste ; en rangées de cinq : il en reste deux')
        },
        {
            titre: 'Les critères de divisibilité',
            legende: 'Sans poser la division, on regarde les chiffres du nombre.',
            pas: 6,
            svg: scene(critere(80, 'par 2', 'finit par 0 2 4 6 8', 0.6) + critere(150, 'par 5', 'finit par 0 ou 5', 1.4)
                + critere(220, 'par 10', 'finit par 0', 2.2) + critere(290, 'par 3', 'somme multiple de 3', 3)
                + critere(360, 'par 9', 'somme multiple de 9', 3.8),
                'Par deux, par cinq, par dix : le dernier chiffre ; par trois et par neuf : la somme des chiffres')
        },
        {
            titre: 'Les nombres premiers',
            legende: 'Un nombre premier a exactement deux diviseurs : 1 et lui-même.',
            pas: 5,
            svg: scene([2, 3, 5, 7, 11, 13, 17, 19].map((p, i) => app(0.6 + i * 0.4,
                `<circle class="dp-pale dp-bleu" cx="${120 + i * 80}" cy="150" r="32"/>` + texte(120 + i * 80, 160, String(p), 'dp-grand dp-gras dp-nu'))).join('')
                + app(4, texte(400, 290, '7 = 1 × 7', 'dp-grand dp-gras') + texte(400, 350, 'et rien d\'autre', 'dp-gris')),
                'Deux, trois, cinq, sept, onze, treize, dix-sept, dix-neuf')
        },
        {
            titre: 'Décomposer en facteurs premiers',
            legende: 'On divise par 2, par 3, par 5… jusqu\'à n\'avoir que des nombres premiers.',
            pas: 6,
            svg: scene(texte(260, 70, '60', 'dp-formule')
                + app(1, branche(250, 84, 190, 124) + branche(270, 84, 330, 124) + texte(180, 160, '2', 'dp-grand dp-gras dp-bleu') + texte(340, 160, '30', 'dp-grand dp-gras'))
                + app(2, branche(330, 174, 280, 214) + branche(350, 174, 400, 214) + texte(270, 250, '2', 'dp-grand dp-gras dp-bleu') + texte(410, 250, '15', 'dp-grand dp-gras'))
                + app(3, branche(400, 264, 350, 304) + branche(420, 264, 470, 304) + texte(340, 340, '3', 'dp-grand dp-gras dp-bleu') + texte(480, 340, '5', 'dp-grand dp-gras dp-bleu'))
                + app(4.4, texte(630, 210, '60 = 2 × 2 × 3 × 5', 'dp-gras')),
                'Soixante égale deux fois trente, deux fois quinze, trois fois cinq')
        },
        {
            titre: 'Le PGCD : les facteurs communs',
            legende: 'Ce que 12 et 18 ont en commun : 2 × 3. Leur PGCD est 6.',
            pas: 5,
            // CHAQUE FACTEUR À SA PLACE, pour colorer ceux que les deux nombres
            // partagent : un 2 et un 3. Des cadres posés sur un texte d'un seul
            // tenant tombaient à côté des chiffres (vu sur la planche).
            svg: scene(decompose(130, '12', ['2', '2', '3'], [0, 2]) + decompose(220, '18', ['2', '3', '3'], [0, 1])
                + app(2.8, texte(400, 340, 'PGCD = 2 × 3 = 6', 'dp-grand dp-gras dp-vert')),
                'Douze égale deux fois deux fois trois, dix-huit égale deux fois trois fois trois : en commun, deux fois trois')
        }
    ];
}

// ── LES RÈGLES DES PUISSANCES ────────────────────────────────────────────

function vuesReglesPuissances() {
    return [
        {
            titre: 'Une puissance est un produit',
            legende: 'L\'exposant compte les facteurs égaux.',
            pas: 4,
            svg: scene(texte(240, 150, '10³', 'dp-formule dp-bleu') + app(1, texte(320, 150, '=', 'dp-formule') + texte(500, 150, '10 × 10 × 10', 'dp-formule'))
                + app(2.2, texte(240, 280, '2⁴', 'dp-formule dp-chaud') + texte(320, 280, '=', 'dp-formule') + texte(500, 280, '2 × 2 × 2 × 2', 'dp-formule')),
                'Dix puissance trois : trois facteurs dix ; deux puissance quatre : quatre facteurs deux')
        },
        {
            titre: 'Multiplier : on ajoute les exposants',
            legende: 'Deux facteurs puis trois facteurs : cinq facteurs en tout.',
            pas: 5,
            svg: scene(texte(400, 100, '10² × 10³', 'dp-formule')
                + app(1.2, texte(310, 210, '10 × 10', 'dp-grand dp-gras dp-bleu', 'end') + texte(330, 210, '×', 'dp-grand') + texte(350, 210, '10 × 10 × 10', 'dp-grand dp-gras dp-chaud', 'start'))
                + app(2.8, texte(400, 330, '10² × 10³ = 10⁵', 'dp-formule dp-vert')),
                'Dix au carré fois dix au cube : dix puissance cinq')
        },
        {
            titre: 'Diviser : on soustrait les exposants',
            legende: 'Deux facteurs du haut se simplifient avec les deux du bas.',
            pas: 5,
            // LA FRACTION EST ÉCRITE EN MORCEAUX : ce qui se simplifie est gris et
            // barré d'un trait ; ce qui reste est en gras. Un seul texte ne
            // laissait pas savoir où poser le trait (vu sur la planche).
            svg: scene(texte(170, 150, '10 × 10', 'dp-grand dp-gris') + texte(345, 150, '× 10 × 10 × 10', 'dp-grand dp-gras')
                + `<line class="dp-trait-frac" x1="105" y1="170" x2="465" y2="170"/>` + texte(285, 212, '10 × 10', 'dp-grand dp-gris')
                + app(1.4, `<path class="dp-coupe" d="M112 138 L228 138 M227 200 L343 200"/>`)
                + app(2.8, texte(520, 172, '=', 'dp-formule') + texte(640, 172, '10³', 'dp-formule dp-vert'))
                + app(3.6, texte(400, 340, '10⁵ ÷ 10² = 10³', 'dp-formule')),
                'Dix puissance cinq divisé par dix au carré : dix au cube')
        },
        {
            titre: 'Puissance de puissance : on multiplie',
            legende: 'Trois fois deux facteurs : six facteurs.',
            pas: 5,
            svg: scene(texte(400, 100, '(10²)³', 'dp-formule')
                + app(1.2, texte(400, 210, '10² × 10² × 10²', 'dp-grand dp-gras dp-bleu'))
                + app(2.6, texte(400, 330, '(10²)³ = 10⁶', 'dp-formule dp-vert')),
                'Dix au carré, le tout au cube : dix puissance six')
        }
    ];
}

export const DIAPORAMAS_FRACTIONS_DIVISION = [
    { id: 'lire-une-fraction', titre: 'Lire une fraction',
        retenir: 'Une fraction décrit un partage en parts égales. Le dénominateur dit en combien de parts on coupe l\'unité ; le numérateur dit combien de parts on prend. 3/4 : trois parts sur quatre.',
        generateurs: ['frac.lire'], vues: vuesLireFraction },
    { id: 'fraction-sur-la-droite', titre: 'Une fraction sur la droite graduée',
        retenir: 'Pour placer une fraction sur une droite graduée, on partage chaque unité en autant de parts égales que l\'indique le dénominateur, puis on compte, à partir de zéro, autant de parts que l\'indique le numérateur.',
        generateurs: ['frac.graduation'], vues: vuesFractionSurDroite },
    { id: 'comparer-fractions', titre: 'Comparer deux fractions',
        retenir: 'Deux fractions de même dénominateur se rangent dans l\'ordre de leurs numérateurs. Si les dénominateurs sont différents, on met d\'abord les fractions au même dénominateur. Une fraction dépasse 1 quand son numérateur est plus grand que son dénominateur.',
        generateurs: ['frac.compare'], vues: vuesComparerFractions },
    { id: 'division', titre: 'La division',
        retenir: 'Diviser, c\'est chercher le nombre qui manque dans une multiplication : 56 ÷ 7 = 8 parce que 7 × 8 = 56. On vérifie une division par la multiplication.',
        generateurs: ['calc.division'], vues: vuesDivision },
    { id: 'diviseurs', titre: 'Diviseurs, nombres premiers, PGCD',
        retenir: 'Un nombre b est un diviseur de a quand la division de a par b tombe juste. Un nombre premier a exactement deux diviseurs : 1 et lui-même. Tout entier supérieur ou égal à 2 se décompose en produit de facteurs premiers ; le produit des facteurs premiers communs à deux nombres est leur PGCD.',
        generateurs: ['num.pgcd-ppcm'], vues: vuesDiviseurs },
    { id: 'regles-puissances', titre: 'Les règles des puissances',
        retenir: 'Une puissance est un produit de facteurs égaux : 10³ = 10 × 10 × 10. Pour multiplier deux puissances d\'un même nombre, on ajoute les exposants ; pour les diviser, on les soustrait ; pour une puissance de puissance, on les multiplie.',
        generateurs: ['num.puissances-calcul'], vues: vuesReglesPuissances }
];
