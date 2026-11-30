// LES DIAPORAMAS DU CALCUL — la multiplication, le détour par le nombre rond,
// la division euclidienne, le produit et le quotient de fractions, le produit
// de relatifs, les puissances de 10, la distributivité.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.
//
// DEUXIÈME SÉRIE DU 30 NOVEMBRE. Rémy : « du coup tu n'as pas fait les autres
// diaporama pour les autres exercices ». Les notions sont prises dans l'ordre
// du nombre d'exercices qu'elles servent.

import { app, trace, pose, texte, scene, frac, droite, croix, saut, jeton, puissance } from '../diaporamaOutils.js';

// ── LA MULTIPLICATION ────────────────────────────────────────────────────
//
// UN RECTANGLE DE POINTS : c'est l'image qui explique à la fois « trois fois
// quatre », « quatre fois trois », et le découpage d'une table oubliée.

function vuesMultiplication() {
    const X = 150, Y = 120, P = 62;
    const point = (r, c, cls) => jeton(X + c * P, Y + r * P, cls);
    const rangee = (r, cls = 'dp-bleu') => [0, 1, 2, 3].map(c => point(r, c, cls)).join('');
    const tout = [0, 1, 2].map(r => rangee(r)).join('');
    // La table de 7 × 6, en carreaux, coupée en 5 et 2.
    const C = 40, GX = 90, GY = 80;
    const table = (de, a, cls) => `<rect class="dp-plein ${cls}" x="${GX + de * C}" y="${GY}" width="${(a - de) * C}" height="${6 * C}"/>`;
    let carreaux = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
        carreaux += `<rect class="dp-case" x="${GX + c * C}" y="${GY + r * C}" width="${C}" height="${C}"/>`;
    }
    return [
        {
            titre: 'Des rangées égales',
            legende: 'Trois rangées de 4 points : 4 + 4 + 4.',
            pas: 6,
            svg: scene([0, 1, 2].map(r => app(1 + r, rangee(r) + texte(X + 4 * P, Y + r * P + 9, '4', 'dp-gras dp-bleu'))).join('')
                + app(4.4, texte(600, 200, '4 + 4 + 4 = 12', 'dp-grand dp-gras')),
                'Trois rangées de quatre points, soit douze points')
        },
        {
            titre: 'Une multiplication',
            legende: 'Trois fois quatre : 3 × 4 = 12.',
            pas: 5,
            svg: scene(tout
                + app(1, pose(0, `M${X - 44} ${Y - 16} L${X - 54} ${Y - 16} L${X - 54} ${Y + 2 * P + 16} L${X - 44} ${Y + 2 * P + 16}`, 'dp-pointille')
                    + texte(X - 74, Y + P + 9, '3', 'dp-gras dp-chaud'))
                + app(2, pose(0, `M${X - 16} ${Y - 40} L${X - 16} ${Y - 50} L${X + 3 * P + 16} ${Y - 50} L${X + 3 * P + 16} ${Y - 40}`, 'dp-pointille')
                    + texte(X + 1.5 * P, Y - 62, '4', 'dp-gras dp-bleu'))
                + app(3.4, texte(600, 200, '3 × 4 = 12', 'dp-formule')),
                'Trois rangées, quatre colonnes : trois fois quatre égale douze')
        },
        {
            titre: 'Dans l\'autre sens',
            legende: 'Lu par colonnes, 4 × 3 : le même nombre de points.',
            pas: 6,
            svg: scene(tout
                + [0, 1, 2, 3].map(c => app(1 + c * 0.7, `<rect class="dp-cadre dp-chaud" x="${X + c * P - 22}" y="${Y - 24}" width="44" height="${2 * P + 48}" rx="20"/>`)).join('')
                + app(4.4, texte(600, 170, '4 × 3 = 12', 'dp-formule'))
                + app(5.2, texte(600, 250, '3 × 4 = 4 × 3', 'dp-gris')),
                'Les mêmes points lus colonne par colonne : quatre fois trois')
        },
        {
            titre: 'Couper pour calculer',
            legende: 'Une table oubliée ? On coupe : 7 × 6 = 30 + 12 = 42.',
            pas: 6,
            svg: scene(app(1, table(0, 5, 'dp-bleu')) + app(2.2, table(5, 7, 'dp-chaud')) + carreaux
                + `<rect class="dp-forme" x="${GX}" y="${GY}" width="${7 * C}" height="${6 * C}"/>`
                + trace(0.4, `M${GX + 5 * C} ${GY - 14} L${GX + 5 * C} ${GY + 6 * C + 14}`, 'dp-coupe')
                + app(1, texte(590, 140, '5 × 6 = 30', 'dp-grand dp-gras dp-bleu'))
                + app(2.2, texte(590, 210, '2 × 6 = 12', 'dp-grand dp-gras dp-chaud'))
                + app(3.6, texte(590, 320, '7 × 6 = 42', 'dp-formule')),
                'Sept fois six coupé en cinq fois six et deux fois six : trente plus douze')
        }
    ];
}

// ── LE DÉTOUR PAR LE NOMBRE ROND ─────────────────────────────────────────

function vuesDetour() {
    const Y = 285, U = 50;
    // Une portion de droite, de `de` à `de + 12`, avec ses nombres utiles.
    const portion = (de, dits) => {
        const x = (v) => 100 + (v - de) * U;
        let s = droite(Y, x(de), x(de + 12), { grands: false, n: 12 });
        for (const v of dits) s += texte(x(v), Y + 46, String(v), 'dp-gras');
        return { s, x };
    };
    const plus = portion(36, [37, 46, 47]);
    const moins = portion(42, [43, 44, 53]);
    const regle = (y, court, long, t) => app(t, texte(330, y, court, 'dp-grand dp-gras', 'end')
        + texte(390, y, '→', 'dp-grand dp-gris') + texte(450, y, long, 'dp-grand dp-gras dp-chaud', 'start'));
    return [
        {
            titre: 'Ajouter 9, c\'est presque ajouter 10',
            legende: '9, c\'est 10 moins 1 : on passe par le nombre rond.',
            pas: 4,
            svg: scene(texte(400, 160, '37 + 9 = ?', 'dp-formule')
                + app(1.6, texte(400, 280, '9 = 10 − 1', 'dp-grand dp-gras dp-chaud')),
                'Trente-sept plus neuf : neuf, c\'est dix moins un')
        },
        {
            titre: 'Plus 10, puis moins 1',
            legende: 'On ajoute 10, puis on retire le 1 de trop.',
            pas: 6,
            svg: scene(plus.s
                + app(1, croix(plus.x(37), Y))
                + app(2, saut(plus.x(37), plus.x(47), Y - 20, 170, 'dp-chaud') + texte(plus.x(42), Y - 118, '+ 10', 'dp-gras dp-chaud'))
                + app(3.4, saut(plus.x(47), plus.x(46), Y - 20, 70, 'dp-bleu') + texte(plus.x(47) + 22, Y - 58, '− 1', 'dp-gras dp-bleu', 'start'))
                + app(4.4, `<circle class="dp-point-arrivee" cx="${plus.x(46)}" cy="${Y}" r="10"/>`)
                + app(5, texte(400, 70, '37 + 10 − 1 = 46', 'dp-grand dp-gras')),
                'De trente-sept, un saut de dix jusqu\'à quarante-sept, puis un pas en arrière : quarante-six')
        },
        {
            titre: 'Pour retirer 9',
            legende: 'On retire 10, puis on rend le 1 de trop.',
            pas: 6,
            svg: scene(moins.s
                + app(1, croix(moins.x(53), Y))
                + app(2, saut(moins.x(53), moins.x(43), Y - 20, 170, 'dp-bleu') + texte(moins.x(48), Y - 118, '− 10', 'dp-gras dp-bleu'))
                + app(3.4, saut(moins.x(43), moins.x(44), Y - 20, 70, 'dp-chaud') + texte(moins.x(43) - 22, Y - 58, '+ 1', 'dp-gras dp-chaud', 'end'))
                + app(4.4, `<circle class="dp-point-arrivee" cx="${moins.x(44)}" cy="${Y}" r="10"/>`)
                + app(5, texte(400, 70, '53 − 10 + 1 = 44', 'dp-grand dp-gras')),
                'De cinquante-trois, un saut de dix en arrière jusqu\'à quarante-trois, puis un pas en avant : quarante-quatre')
        },
        {
            titre: 'Le même détour, partout',
            legende: 'Le même détour marche avec 19, 29, 99…',
            pas: 5,
            svg: scene(regle(100, '+ 9', '+ 10 − 1', 0.6) + regle(180, '+ 19', '+ 20 − 1', 1.6)
                + regle(260, '+ 99', '+ 100 − 1', 2.6) + regle(340, '− 9', '− 10 + 1', 3.6),
                'Plus neuf, plus dix-neuf, plus quatre-vingt-dix-neuf, moins neuf : chaque fois le nombre rond voisin')
        }
    ];
}

// ── LA DIVISION EUCLIDIENNE ──────────────────────────────────────────────

function vuesEuclidienne() {
    const terme = (x, mot, nom, cls) => texte(x, 170, mot, `dp-formule ${cls}`) + (nom ? texte(x, 240, nom, `dp-petit dp-gras ${cls}`) : '');
    const paquet = (k) => {
        const x0 = 50 + k * 205;
        return `<rect class="dp-cadre dp-bleu" x="${x0}" y="150" width="190" height="64" rx="32"/>`
            + [0, 1, 2, 3, 4].map(i => jeton(x0 + 27 + i * 34, 182)).join('')
            + texte(x0 + 95, 256, '5', 'dp-gras dp-bleu');
    };
    return [
        {
            titre: 'Des jetons à ranger',
            legende: '17 jetons à ranger par paquets de 5.',
            pas: 4,
            svg: scene(app(1, Array.from({ length: 17 }, (_, i) => jeton(190 + (i % 9) * 52, 150 + Math.floor(i / 9) * 60)).join(''))
                + app(2.4, texte(400, 320, '17 ÷ 5 = ?', 'dp-formule')),
                'Dix-sept jetons')
        },
        {
            titre: 'Trois paquets, et un reste',
            legende: 'On fait 3 paquets de 5 ; il reste 2 jetons.',
            pas: 6,
            svg: scene([0, 1, 2].map(k => app(1 + k, paquet(k))).join('')
                + app(4.2, jeton(690, 182, 'dp-rouge') + jeton(730, 182, 'dp-rouge') + texte(710, 256, 'reste 2', 'dp-gras dp-rouge')),
                'Trois paquets de cinq jetons, et deux jetons qui restent')
        },
        {
            titre: 'L\'égalité',
            legende: 'Dividende = diviseur × quotient + reste.',
            pas: 6,
            svg: scene(terme(170, '17', 'dividende', '') + texte(255, 170, '=', 'dp-formule')
                + app(1, terme(340, '5', 'diviseur', 'dp-bleu')) + app(2, texte(410, 170, '×', 'dp-formule') + terme(480, '3', 'quotient', 'dp-chaud'))
                + app(3.2, texte(555, 170, '+', 'dp-formule') + terme(630, '2', 'reste', 'dp-rouge')),
                'Dix-sept égale cinq fois trois plus deux')
        },
        {
            titre: 'Le reste est petit',
            legende: 'Le reste est toujours plus petit que le diviseur.',
            pas: 5,
            svg: scene(app(0.6, texte(330, 120, '17 = 5 × 2 + 7', 'dp-grand dp-gris') + texte(590, 120, '7 > 5', 'dp-grand dp-gras dp-rouge'))
                + app(1.8, `<path class="dp-coupe" d="M190 110 L470 110"/>`)
                + app(3, texte(330, 270, '17 = 5 × 3 + 2', 'dp-grand dp-gras') + texte(590, 270, '2 &lt; 5', 'dp-grand dp-gras dp-vert')),
                'Avec un reste de sept on peut encore faire un paquet ; avec un reste de deux, non')
        }
    ];
}

// ── MULTIPLIER DEUX FRACTIONS ────────────────────────────────────────────
//
// LE CARRÉ UNITÉ : on en colorie les trois quarts, puis on garde la moitié de
// ce qui est colorié. Trois parts sur huit — la règle se LIT sur le dessin.

function vuesProduitFractions() {
    const X = 110, Y = 70, S = 280, c = S / 4, r = S / 2;
    const cadre = (coupe) => `<rect class="dp-forme" x="${X}" y="${Y}" width="${S}" height="${S}"/>`
        + [1, 2, 3].map(i => `<line class="dp-cran" x1="${X + i * c}" y1="${Y}" x2="${X + i * c}" y2="${Y + S}"/>`).join('')
        + (coupe ? `<line class="dp-cran" x1="${X}" y1="${Y + r}" x2="${X + S}" y2="${Y + r}"/>` : '');
    const garde = `<rect class="dp-plein dp-chaud" x="${X}" y="${Y}" width="${3 * c}" height="${r}"/>`;
    const lache = `<rect class="dp-pale dp-bleu" x="${X}" y="${Y + r}" width="${3 * c}" height="${r}"/>`;
    return [
        {
            titre: 'Les trois quarts',
            legende: 'Le carré est coupé en 4 : on en colorie 3.',
            pas: 4,
            svg: scene(app(1, `<rect class="dp-plein dp-bleu" x="${X}" y="${Y}" width="${3 * c}" height="${S}"/>`) + cadre(false)
                + app(2.2, frac(590, 200, '3', '4', 'dp-formule dp-bleu')),
                'Un carré coupé en quatre bandes, trois coloriées')
        },
        {
            titre: 'La moitié des trois quarts',
            legende: 'On garde la moitié de ce qui est colorié.',
            pas: 5,
            svg: scene(lache + app(1.6, garde) + cadre(false)
                + trace(0.6, `M${X - 16} ${Y + r} L${X + S + 16} ${Y + r}`, 'dp-coupe')
                + app(2.6, frac(520, 200, '1', '2', 'dp-formule dp-chaud') + texte(590, 216, '×', 'dp-formule') + frac(660, 200, '3', '4', 'dp-formule dp-bleu')),
                'Le carré coupé aussi en deux dans l\'autre sens : on garde la moitié des trois quarts')
        },
        {
            titre: 'On compte les parts',
            legende: '3 parts gardées sur 8 : 1/2 × 3/4 = 3/8.',
            pas: 5,
            svg: scene(lache + garde + cadre(true)
                + app(1, [0, 1, 2].map(i => texte(X + i * c + c / 2, Y + r / 2 + 12, String(i + 1), 'dp-grand dp-gras dp-nu')).join(''))
                + app(2.6, frac(590, 200, '3', '8', 'dp-formule')),
                'Huit parts égales, trois gardées : trois huitièmes')
        },
        {
            titre: 'La règle',
            legende: 'Les numérateurs entre eux, les dénominateurs entre eux.',
            pas: 5,
            svg: scene(frac(130, 200, '1', '2', 'dp-formule dp-chaud') + texte(200, 216, '×', 'dp-formule') + frac(270, 200, '3', '4', 'dp-formule dp-bleu')
                + app(1, texte(350, 216, '=', 'dp-formule'))
                + app(2, frac(460, 200, '1 × 3', '2 × 4', 'dp-formule dp-rouge'))
                + app(3, texte(575, 216, '=', 'dp-formule'))
                + app(3.6, frac(660, 200, '3', '8', 'dp-formule')),
                'Un demi fois trois quarts : un fois trois sur deux fois quatre, soit trois huitièmes')
        }
    ];
}

// ── DIVISER PAR UNE FRACTION ─────────────────────────────────────────────

function vuesDivisionFractions() {
    const W = 260, Hb = 70, Y = 110;
    const unite = (k, coupee) => {
        const x = 120 + k * 300;
        return `<rect class="dp-plein dp-bleu" x="${x}" y="${Y}" width="${W}" height="${Hb}"/>`
            + `<rect class="dp-forme" x="${x}" y="${Y}" width="${W}" height="${Hb}"/>`
            + (coupee ? [1, 2, 3].map(i => `<line class="dp-cran" x1="${x + i * W / 4}" y1="${Y}" x2="${x + i * W / 4}" y2="${Y + Hb}"/>`).join('') : '');
    };
    const numero = (n) => texte(120 + Math.floor(n / 4) * 300 + (n % 4) * W / 4 + W / 8, Y + 45, String(n + 1), 'dp-gras dp-nu');
    return [
        {
            titre: 'Combien de quarts dans 2 ?',
            legende: '2 ÷ 1/4 : combien de quarts tiennent dans 2 unités ?',
            pas: 4,
            svg: scene(unite(0, false) + unite(1, false)
                + texte(250, Y - 18, '1', 'dp-gras') + texte(550, Y - 18, '1', 'dp-gras')
                + app(1.6, texte(300, 316, '2 ÷', 'dp-formule') + frac(400, 300, '1', '4', 'dp-formule dp-chaud') + texte(500, 316, '= ?', 'dp-formule')),
                'Deux barres entières : deux unités')
        },
        {
            titre: 'On coupe chaque unité en quarts',
            legende: 'Quatre quarts par unité : 8 quarts en tout.',
            pas: 6,
            svg: scene(unite(0, true) + unite(1, true)
                + Array.from({ length: 8 }, (_, n) => app(1 + n * 0.4, numero(n))).join('')
                + app(4.6, texte(400, 300, '8 quarts', 'dp-formule')),
                'Chaque unité coupée en quatre : huit quarts, numérotés de un à huit')
        },
        {
            titre: 'Multiplier par l\'inverse',
            legende: 'Diviser par 1/4, c\'est multiplier par 4.',
            pas: 5,
            svg: scene(texte(150, 216, '2 ÷', 'dp-formule') + frac(240, 200, '1', '4', 'dp-formule dp-chaud')
                + app(1, texte(320, 216, '=', 'dp-formule'))
                + app(2, texte(440, 216, '2 × 4', 'dp-formule dp-rouge'))
                + app(3, texte(560, 216, '=', 'dp-formule'))
                + app(3.6, texte(630, 216, '8', 'dp-formule dp-vert')),
                'Deux divisé par un quart égale deux fois quatre, soit huit')
        },
        {
            titre: 'L\'inverse d\'une fraction',
            legende: 'L\'inverse de 3/4 est 4/3 : on échange le haut et le bas.',
            pas: 5,
            svg: scene(frac(260, 150, '3', '4', 'dp-formule dp-bleu')
                + app(1, saut(310, 490, 120, 70, 'dp-gris') + texte(400, 70, 'inverse', 'dp-gris'))
                + app(1.8, frac(540, 150, '4', '3', 'dp-formule dp-chaud'))
                + app(3, texte(215, 344, '÷', 'dp-grand dp-gras') + frac(265, 332, '3', '4', 'dp-grand dp-bleu')
                    + texte(400, 344, 'revient à', 'dp-gris')
                    + texte(535, 344, '×', 'dp-grand dp-gras') + frac(585, 332, '4', '3', 'dp-grand dp-chaud')),
                'Trois quarts et son inverse quatre tiers : diviser par l\'un revient à multiplier par l\'autre')
        }
    ];
}

// ── MULTIPLIER DES RELATIFS ──────────────────────────────────────────────

function vuesProduitRelatifs() {
    const Y = 285, U = 70;
    const x = (v) => 620 + v * U;
    let axe = droite(Y, x(-7), x(1), { grands: false, n: 8 });
    for (const v of [-6, -4, -2, 0]) axe += texte(x(v), Y + 46, String(v).replace('-', '−'), v === 0 ? 'dp-gras' : '');
    const lignes = [['3 × (−2)', '−6'], ['2 × (−2)', '−4'], ['1 × (−2)', '−2'], ['0 × (−2)', '0'], ['(−1) × (−2)', '2']];
    // D'une ligne à la suivante : un petit arc qui descend, à droite des résultats.
    const descend = (y) => `<path class="dp-saut dp-chaud" d="M505 ${y} Q540 ${y + 32} 507 ${y + 58}"/>`
        + `<path class="dp-pointe dp-chaud" d="M500 ${y + 66} l15 -3 l-9 -12 Z"/>`;
    const tuile = (cx, cy, mot, cls) => `<rect class="dp-pale ${cls}" x="${cx - 150}" y="${cy - 48}" width="300" height="80" rx="16"/>`
        + texte(cx, cy + 4, mot, `dp-grand dp-gras dp-nu ${cls}`);
    return [
        {
            titre: 'Trois fois (−2)',
            legende: 'Trois reculs de 2 : on arrive à −6.',
            pas: 6,
            svg: scene(axe + app(0.6, croix(x(0), Y))
                + [0, 1, 2].map(k => app(1.4 + k, saut(x(-2 * k), x(-2 * k - 2), Y - 20, 120, 'dp-bleu')
                    + texte(x(-2 * k - 1), Y - 96, '−2', 'dp-gras dp-bleu'))).join('')
                + app(4.4, `<circle class="dp-point-arrivee" cx="${x(-6)}" cy="${Y}" r="10"/>`)
                + app(5, texte(400, 80, '3 × (−2) = −6', 'dp-grand dp-gras')),
                'Depuis zéro, trois sauts de deux vers la gauche : on arrive à moins six')
        },
        {
            titre: 'La suite continue',
            legende: 'Chaque ligne gagne 2 : après zéro, le produit devient positif.',
            pas: 7,
            svg: scene(lignes.map(([g, d], i) => app(0.6 + i, texte(400, 70 + i * 72, `${g} =`, 'dp-grand', 'end')
                + texte(420, 70 + i * 72, d, `dp-grand dp-gras ${i === 4 ? 'dp-vert' : ''}`, 'start'))).join('')
                + [0, 1, 2, 3].map(i => app(1.2 + i, descend(62 + i * 72)
                    + texte(548, 104 + i * 72, '+ 2', 'dp-petit dp-gras dp-chaud', 'start'))).join(''),
                'De trois fois moins deux à moins un fois moins deux : les résultats montent de deux en deux, jusqu\'à plus deux')
        },
        {
            titre: 'La règle des signes',
            legende: 'Même signe : produit positif. Signes contraires : produit négatif.',
            pas: 5,
            svg: scene(app(0.6, tuile(220, 130, '+ × + → +', 'dp-vert')) + app(1.4, tuile(580, 130, '− × − → +', 'dp-vert'))
                + app(2.4, tuile(220, 290, '+ × − → −', 'dp-rouge')) + app(3.2, tuile(580, 290, '− × + → −', 'dp-rouge')),
                'Plus par plus et moins par moins donnent plus ; plus par moins et moins par plus donnent moins')
        },
        {
            titre: 'Compter les signes moins',
            legende: 'Un nombre impair de signes moins : le produit est négatif.',
            pas: 5,
            svg: scene(texte(400, 140, '(−2) × (−3) × (−1)', 'dp-formule')
                + app(1.4, texte(400, 230, '3 signes moins', 'dp-grand dp-gras dp-rouge'))
                + app(2.8, texte(400, 340, '= −6', 'dp-formule dp-rouge')),
                'Moins deux fois moins trois fois moins un : trois signes moins, le produit vaut moins six')
        }
    ];
}

// ── LES PUISSANCES DE 10 ─────────────────────────────────────────────────

function vuesPuissances10() {
    const egal = (y, g, d, t, cls = 'dp-chaud') => app(t, texte(372, y, g, 'dp-formule', 'end') + texte(400, y, '=', 'dp-formule')
        + texte(428, y, d, `dp-formule ${cls}`, 'start'));
    // Le tableau de numération, cinq rangs : des milliers aux dixièmes.
    const CX = 175, CW = 90;
    const rangs = ['milliers', 'centaines', 'dizaines', 'unités', 'dixièmes'];
    const milieu = (k) => CX + k * CW + CW / 2;
    const tableau = rangs.map((r, k) => texte(milieu(k), 60, r, 'dp-petit dp-gris')).join('')
        + [0, 1, 2, 3, 4, 5].map(k => `<line class="dp-cran" x1="${CX + k * CW}" y1="76" x2="${CX + k * CW}" y2="306"/>`).join('');
    const chiffre = (k, y, mot, cls) => texte(milieu(k), y, mot, `dp-formule ${cls}`);
    return [
        {
            titre: 'L\'exposant compte les zéros',
            legende: '10³ = 1 000 : l\'exposant compte les zéros.',
            pas: 5,
            svg: scene(egal(90, '10', '10¹', 0.6) + egal(175, '100', '10²', 1.4) + egal(260, '1 000', '10³', 2.2) + egal(345, '1 000 000', '10⁶', 3.2),
                'Dix, cent, mille, un million : dix puissance un, deux, trois, six')
        },
        {
            titre: 'Vers les petits nombres',
            legende: '0,01 : le 1 est au deuxième rang après la virgule, l\'exposant est −2.',
            pas: 5,
            svg: scene(egal(110, '0,1', puissance('10', '−1'), 0.6, 'dp-bleu') + egal(215, '0,01', puissance('10', '−2'), 1.6, 'dp-bleu')
                + egal(320, '0,001', puissance('10', '−3'), 2.6, 'dp-bleu'),
                'Un dixième, un centième, un millième : dix puissance moins un, moins deux, moins trois')
        },
        {
            titre: 'Multiplier par 10³',
            legende: 'Multiplier par 10³ : chaque chiffre monte de trois rangs.',
            pas: 7,
            svg: scene(tableau
                + chiffre(3, 150, '2', 'dp-gris') + chiffre(4, 150, '5', 'dp-gris') + texte(CX + 4 * CW, 152, ',', 'dp-formule dp-gris')
                + [0, 1, 2].map(i => app(1 + i * 0.7, saut(milieu(3 - i), milieu(2 - i), 100, 36, 'dp-chaud'))).join('')
                + app(3.4, chiffre(0, 270, '2', 'dp-bleu') + chiffre(1, 270, '5', 'dp-bleu'))
                + app(4.2, chiffre(2, 270, '0', 'dp-bleu') + chiffre(3, 270, '0', 'dp-bleu'))
                + app(5.4, texte(400, 380, '2,5 × 10³ = 2 500', 'dp-grand dp-gras')),
                'Dans le tableau de numération, le deux et le cinq montent de trois rangs : deux mille cinq cents')
        },
        {
            titre: 'L\'écriture scientifique',
            legende: 'Un seul chiffre non nul avant la virgule, puis une puissance de 10.',
            pas: 5,
            svg: scene(texte(230, 150, '2 500 =', 'dp-formule')
                + app(1, texte(420, 150, '2,5', 'dp-formule dp-bleu') + texte(420, 210, 'entre 1 et 10', 'dp-petit dp-gras dp-bleu'))
                + app(2.2, texte(600, 150, '× 10³', 'dp-formule dp-chaud') + texte(610, 210, 'puissance de 10', 'dp-petit dp-gras dp-chaud'))
                + app(3.6, texte(400, 330, puissance('0,004 = 4 × 10', '−3'), 'dp-grand dp-gris')),
                'Deux mille cinq cents égale deux virgule cinq fois dix puissance trois')
        }
    ];
}

// ── LA DISTRIBUTIVITÉ ────────────────────────────────────────────────────
//
// UN RECTANGLE COUPÉ : l'aire du tout est la somme des aires des morceaux.
// D'abord avec des nombres (4 × 13), puis avec des lettres, puis à deux
// sommes ; la dernière vue le relit à l'envers — c'est factoriser.

function vuesDistributivite() {
    const X = 170, Y = 110, U = 34, Ht = 4 * U;
    const bleu = `<rect class="dp-plein dp-bleu" x="${X}" y="${Y}" width="${10 * U}" height="${Ht}"/>`;
    const chaud = `<rect class="dp-plein dp-chaud" x="${X + 10 * U}" y="${Y}" width="${3 * U}" height="${Ht}"/>`;
    const tour = `<rect class="dp-forme" x="${X}" y="${Y}" width="${13 * U}" height="${Ht}"/>`
        + `<line class="dp-cran" x1="${X + 10 * U}" y1="${Y}" x2="${X + 10 * U}" y2="${Y + Ht}"/>`;
    const cotes = (h, g, d) => texte(X - 22, Y + Ht / 2 + 9, h, 'dp-gras', 'end')
        + texte(X + 5 * U, Y - 16, g, 'dp-gras dp-bleu') + texte(X + 11.5 * U, Y - 16, d, 'dp-gras dp-chaud');
    // Le rectangle à deux sommes : (a + b) de haut, (c + d) de large.
    const DX = 130, DY = 60, w1 = 190, w2 = 120, h1 = 120, h2 = 80;
    const piece = (x, y, w, h, mot, cls, t) => app(t, `<rect class="dp-plein ${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`
        + texte(x + w / 2, y + h / 2 + 9, mot, 'dp-gras dp-nu'));
    return [
        {
            titre: 'Un rectangle coupé en deux',
            legende: '4 × 13 : un rectangle de 4 sur 13, coupé en 10 et 3.',
            pas: 5,
            svg: scene(app(1.6, bleu) + app(2.4, chaud) + tour
                + trace(0.6, `M${X + 10 * U} ${Y - 14} L${X + 10 * U} ${Y + Ht + 14}`, 'dp-coupe')
                + cotes('4', '10', '3')
                + app(3.4, texte(400, 340, '13 = 10 + 3', 'dp-grand dp-gras')),
                'Un rectangle de quatre sur treize, coupé en un morceau de dix et un morceau de trois')
        },
        {
            titre: 'Chaque morceau',
            legende: 'On multiplie chaque morceau, puis on ajoute.',
            pas: 5,
            svg: scene(bleu + chaud + tour + cotes('4', '10', '3')
                + app(1, texte(X + 5 * U, Y + Ht / 2 + 12, '4 × 10 = 40', 'dp-grand dp-gras dp-nu'))
                + app(2, texte(X + 11.5 * U, Y + Ht / 2 + 12, '12', 'dp-grand dp-gras dp-nu'))
                + app(3.4, texte(330, 340, '4 × 13', 'dp-grand dp-gras', 'end') + texte(342, 340, '= 40 + 12 = 52', 'dp-grand dp-gras', 'start')),
                'Quatre fois dix, quarante ; quatre fois trois, douze ; en tout cinquante-deux')
        },
        {
            titre: 'Avec des lettres',
            legende: 'Le facteur k multiplie chaque terme de la somme.',
            pas: 5,
            svg: scene(bleu + chaud + tour + cotes('k', 'a', 'b')
                + app(1, texte(X + 5 * U, Y + Ht / 2 + 12, 'k × a', 'dp-grand dp-gras dp-nu'))
                + app(2, texte(X + 11.5 * U, Y + Ht / 2 + 12, 'k × b', 'dp-gras dp-nu'))
                + app(3.4, texte(350, 340, 'k × (a + b)', 'dp-grand dp-gras', 'end') + texte(362, 340, '= k × a + k × b', 'dp-grand dp-gras', 'start')),
                'Un rectangle de hauteur k coupé en largeurs a et b : k fois a plus k fois b')
        },
        {
            titre: 'Deux sommes',
            legende: 'Deux sommes : quatre rectangles, donc quatre produits.',
            pas: 7,
            svg: scene(piece(DX, DY, w1, h1, 'a × c', 'dp-bleu', 1) + piece(DX + w1, DY, w2, h1, 'a × d', 'dp-chaud', 1.8)
                + piece(DX, DY + h1, w1, h2, 'b × c', 'dp-vert', 2.6) + piece(DX + w1, DY + h1, w2, h2, 'b × d', 'dp-rouge', 3.4)
                + `<rect class="dp-forme" x="${DX}" y="${DY}" width="${w1 + w2}" height="${h1 + h2}"/>`
                + `<line class="dp-cran" x1="${DX + w1}" y1="${DY}" x2="${DX + w1}" y2="${DY + h1 + h2}"/><line class="dp-cran" x1="${DX}" y1="${DY + h1}" x2="${DX + w1 + w2}" y2="${DY + h1}"/>`
                + texte(DX - 20, DY + h1 / 2 + 9, 'a', 'dp-gras', 'end') + texte(DX - 20, DY + h1 + h2 / 2 + 9, 'b', 'dp-gras', 'end')
                + texte(DX + w1 / 2, DY - 16, 'c', 'dp-gras') + texte(DX + w1 + w2 / 2, DY - 16, 'd', 'dp-gras')
                + app(4.6, texte(610, 150, '(a + b)(c + d)', 'dp-grand dp-gras'))
                + app(5.4, texte(610, 210, '= ac + ad + bc + bd', 'dp-gras')),
                'Un rectangle de côtés a plus b et c plus d, coupé en quatre morceaux')
        },
        {
            titre: 'Dans l\'autre sens : factoriser',
            legende: 'Le côté commun k se met en facteur : c\'est factoriser.',
            pas: 5,
            svg: scene(bleu + chaud + tour + cotes('k', 'a', 'b')
                + texte(X + 5 * U, Y + Ht / 2 + 12, 'k × a', 'dp-grand dp-gras dp-nu') + texte(X + 11.5 * U, Y + Ht / 2 + 12, 'k × b', 'dp-gras dp-nu')
                + trace(1, `M${X} ${Y} L${X} ${Y + Ht}`, 'dp-tour dp-rouge')
                + app(2.4, texte(400, 340, 'k × a + k × b', 'dp-grand dp-gras', 'end') + texte(412, 340, '= k × (a + b)', 'dp-grand dp-gras dp-rouge', 'start')),
                'Les deux morceaux ont le côté k en commun : k fois a plus k fois b égale k fois la somme')
        }
    ];
}

export const DIAPORAMAS_CALCULS = [
    { id: 'multiplication', titre: 'La multiplication',
        retenir: 'Multiplier, c\'est ajouter plusieurs fois le même nombre : 3 × 4 = 4 + 4 + 4. On peut échanger les deux facteurs, 3 × 4 = 4 × 3, et décomposer un facteur pour calculer : 7 × 6 = 5 × 6 + 2 × 6.',
        generateurs: ['calc.mult.fact', 'calc.mult.missing'], vues: vuesMultiplication },
    { id: 'detour', titre: 'Le détour par le nombre rond',
        retenir: 'Pour ajouter 9, on ajoute 10 puis on retire 1. Pour retirer 9, on retire 10 puis on rend 1. Le même détour par le nombre rond marche avec 19, 29, 99…',
        generateurs: ['calc.detour'], vues: vuesDetour },
    { id: 'division-euclidienne', titre: 'La division euclidienne',
        retenir: 'Diviser a par b, c\'est chercher combien de fois b tient dans a, et ce qui reste : dividende = diviseur × quotient + reste. Le reste est toujours plus petit que le diviseur.',
        generateurs: ['num.euclidienne'], vues: vuesEuclidienne },
    { id: 'produit-fractions', titre: 'Multiplier deux fractions',
        retenir: 'Pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux : 1/2 × 3/4 = 3/8.',
        generateurs: ['frac.produit', 'frac.produit-pose', 'nb.calculFractions'],
        // Barreaux 4 à 6 du calcul fractionnaire : fraction × entier, fraction
        // × fraction, plusieurs facteurs.
        si: { 'nb.calculFractions': (p) => ['4', '5', '6'].includes(String(p.barreau)) },
        vues: vuesProduitFractions },
    { id: 'division-fractions', titre: 'Diviser par une fraction',
        retenir: 'Diviser par une fraction, c\'est multiplier par son inverse. L\'inverse de 3/4 est 4/3 : on échange le numérateur et le dénominateur.',
        generateurs: ['frac.division', 'nb.calculFractions'],
        si: { 'nb.calculFractions': (p) => ['7', '8'].includes(String(p.barreau)) },
        vues: vuesDivisionFractions },
    { id: 'relatifs-produit', titre: 'Multiplier des relatifs',
        retenir: 'Le produit de deux nombres de même signe est positif ; le produit de deux nombres de signes contraires est négatif. Avec plusieurs facteurs, on compte les signes moins : un nombre pair donne un produit positif, un nombre impair un produit négatif.',
        generateurs: ['num.relatifs.produit', 'num.relatifs.melange'], vues: vuesProduitRelatifs },
    { id: 'puissances-10', titre: 'Les puissances de 10',
        retenir: 'L\'exposant d\'une puissance de 10 compte les zéros : 10³ = 1 000. Un exposant négatif compte les rangs après la virgule : 0,001 est 10 exposant −3. En écriture scientifique, un nombre s\'écrit a × 10ⁿ avec un seul chiffre non nul avant la virgule.',
        generateurs: ['num.puissances-reconnaitre', 'num.puissances-transformer', 'num.puissances-produit',
            'num.puissances-deux-temps', 'num.puissances-prefixes'], vues: vuesPuissances10 },
    { id: 'distributivite', titre: 'La distributivité',
        retenir: 'Multiplier une somme par un nombre, c\'est multiplier chaque terme par ce nombre : k × (a + b) = k × a + k × b. Lue de droite à gauche, cette égalité factorise.',
        generateurs: ['lit.developpement', 'lit.factorisation'], vues: vuesDistributivite }
];
