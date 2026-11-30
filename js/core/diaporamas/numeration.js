// LES DIAPORAMAS DE LA NUMÉRATION — la valeur des chiffres, les fractions
// décimales, comparer, lire une droite graduée, l'ordre de grandeur, les
// compléments, le vocabulaire des opérations, pair et impair.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.
//
// TROISIÈME SÉRIE. Rémy, 30 novembre : « Tu fais toutes les autres diaporamas ».
// Chaque notion porte aussi sa règle (`retenir`), pour la page de cours.

import { app, texte, scene, frac, barre, cadreBarre, droite, croix, saut, jeton } from '../diaporamaOutils.js';

// ── LA VALEUR DES CHIFFRES ───────────────────────────────────────────────

function vuesRangs() {
    const X = 100, W = 100, HAUT = 96, BAS = 250;
    const rangs = ['milliers', 'centaines', 'dizaines', 'unités', 'dixièmes', 'centièmes'];
    const chiffres = ['3', '0', '4', '7', '2', '5'];
    const mx = (k) => X + k * W + W / 2;
    const cadre = rangs.map((r, k) => texte(mx(k), 78, r, 'dp-petit dp-gris')).join('')
        + [0, 1, 2, 3, 4, 5, 6].map(k => `<line class="dp-cran" x1="${X + k * W}" y1="${HAUT}" x2="${X + k * W}" y2="${BAS}"/>`).join('')
        // LA VIRGULE EST UN TRAIT ÉPAIS entre les unités et les dixièmes.
        + `<line class="dp-coupe" x1="${X + 4 * W}" y1="${HAUT - 8}" x2="${X + 4 * W}" y2="${BAS + 8}"/>`;
    const nombre = (cls = () => '') => chiffres.map((c, k) => texte(mx(k), 192, c, `dp-formule ${cls(k)}`)).join('');
    const morceaux = ['3 000', '40', '7', '0,2', '0,05'];
    return [
        {
            titre: 'Chaque chiffre a son rang',
            legende: 'Dans 3 047,25, chaque chiffre occupe un rang.',
            pas: 5,
            svg: scene(cadre + chiffres.map((c, k) => app(0.6 + k * 0.5, texte(mx(k), 192, c, 'dp-formule'))).join('')
                + app(4, texte(400, 340, '3 047,25', 'dp-formule dp-gris')),
                'Le nombre trois mille quarante-sept virgule vingt-cinq dans le tableau de numération')
        },
        {
            titre: 'Sa valeur dépend du rang',
            legende: 'Le 4 est le chiffre des dizaines : il vaut 40.',
            pas: 5,
            svg: scene(cadre + nombre((k) => (k === 2 ? 'dp-bleu' : k === 4 ? 'dp-chaud' : 'dp-gris'))
                + app(1, `<rect class="dp-cadre dp-bleu" x="${X + 2 * W + 8}" y="${HAUT + 40}" width="${W - 16}" height="84" rx="12"/>`
                    + texte(mx(2), 310, '4 dizaines = 40', 'dp-gras dp-bleu'))
                + app(2.6, `<rect class="dp-cadre dp-chaud" x="${X + 4 * W + 8}" y="${HAUT + 40}" width="${W - 16}" height="84" rx="12"/>`
                    + texte(mx(4), 370, '2 dixièmes = 0,2', 'dp-gras dp-chaud')),
                'Le quatre vaut quarante, le deux vaut deux dixièmes')
        },
        {
            titre: 'Dix fois plus à chaque rang',
            legende: 'Un rang vers la gauche : dix fois plus grand.',
            pas: 5,
            svg: scene(cadre
                + [3, 2, 1].map((k, i) => app(1 + i, saut(mx(k), mx(k - 1), HAUT + 70, 34, 'dp-chaud')
                    + texte((mx(k) + mx(k - 1)) / 2, HAUT + 32, '× 10', 'dp-petit dp-gras dp-chaud'))).join('')
                + texte(mx(3), 222, '1', 'dp-grand dp-gras') + app(1, texte(mx(2), 222, '10', 'dp-grand dp-gras'))
                + app(2, texte(mx(1), 222, '100', 'dp-grand dp-gras')) + app(3, texte(mx(0), 222, '1 000', 'dp-gras'))
                + app(4, texte(400, 340, '× 10 à chaque rang', 'dp-gris')),
                'Une unité, dix, cent, mille : chaque rang vaut dix fois le précédent')
        },
        {
            titre: 'Décomposer',
            legende: 'Le nombre est la somme des valeurs de ses chiffres.',
            pas: 6,
            svg: scene(texte(400, 110, '3 047,25', 'dp-formule')
                + texte(120, 250, '=', 'dp-formule')
                + morceaux.map((m, i) => app(1 + i * 0.7, texte([210, 340, 430, 530, 660][i], 250, m, `dp-grand dp-gras ${i < 3 ? 'dp-bleu' : 'dp-chaud'}`)
                    + (i < 4 ? texte([286, 388, 476, 590][i], 250, '+', 'dp-grand') : ''))).join(''),
                'Trois mille plus quarante plus sept plus deux dixièmes plus cinq centièmes')
        }
    ];
}

// ── LES FRACTIONS DÉCIMALES ──────────────────────────────────────────────

function vuesFractionsDecimales() {
    const U = 26, X = 110, Y = 80;
    const grille = (n) => {
        let s = '';
        for (let k = 0; k < n; k++) {
            s += `<rect class="dp-plein dp-bleu" x="${X + Math.floor(k / 10) * U}" y="${Y + (k % 10) * U}" width="${U}" height="${U}"/>`;
        }
        let cases = '';
        for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
            cases += `<rect class="dp-case" x="${X + c * U}" y="${Y + r * U}" width="${U}" height="${U}"/>`;
        }
        return s + cases + `<rect class="dp-forme" x="${X}" y="${Y}" width="${10 * U}" height="${10 * U}"/>`;
    };
    return [
        {
            titre: 'Un dixième',
            legende: 'L\'unité coupée en 10 : une part est un dixième, 0,1.',
            pas: 4,
            svg: scene(app(1, barre(150, 130, 500, 70, 10, 1)) + cadreBarre(150, 130, 500, 70, 10)
                + texte(400, 106, '1 unité', 'dp-gris')
                + app(2, frac(330, 300, '1', '10', 'dp-formule dp-bleu') + texte(410, 316, '=', 'dp-formule') + texte(500, 316, '0,1', 'dp-formule dp-bleu')),
                'Une barre coupée en dix parts, une seule coloriée : un dixième')
        },
        {
            titre: 'Un centième',
            legende: 'L\'unité coupée en 100 : une case est un centième, 0,01.',
            pas: 4,
            svg: scene(grille(1)
                + app(1.4, frac(500, 200, '1', '100', 'dp-formule dp-bleu') + texte(590, 216, '=', 'dp-formule') + texte(690, 216, '0,01', 'dp-formule dp-bleu')),
                'Un carré de cent cases, une seule coloriée : un centième')
        },
        {
            titre: '23 centièmes',
            legende: '23/100 = 0,23 : deux dixièmes et trois centièmes.',
            pas: 5,
            svg: scene(grille(23)
                + app(1, frac(480, 150, '23', '100', 'dp-formule dp-bleu') + texte(570, 166, '=', 'dp-formule') + texte(680, 166, '0,23', 'dp-formule dp-bleu'))
                + app(2.6, texte(570, 290, '2 colonnes : 0,2', 'dp-gras') + texte(570, 340, '3 cases : 0,03', 'dp-gras')),
                'Vingt-trois cases coloriées sur cent : deux colonnes entières et trois cases')
        },
        {
            titre: 'Plus grand que 1',
            legende: '127/100, c\'est une unité entière et 27 centièmes : 1,27.',
            pas: 5,
            svg: scene(frac(170, 200, '127', '100', 'dp-formule dp-bleu') + texte(270, 216, '=', 'dp-formule')
                + app(1, texte(340, 216, '1', 'dp-formule dp-chaud') + texte(400, 216, '+', 'dp-formule') + frac(480, 200, '27', '100', 'dp-formule dp-bleu'))
                + app(2.4, texte(580, 216, '=', 'dp-formule') + texte(680, 216, '1,27', 'dp-formule dp-vert')),
                'Cent vingt-sept centièmes : une unité et vingt-sept centièmes')
        }
    ];
}

// ── COMPARER ET ENCADRER DES DÉCIMAUX ────────────────────────────────────

function vuesComparer() {
    const Y = 250;
    const x = (v) => 100 + (v - 3.4) / 0.4 * 600;
    let axe = droite(Y, x(3.4), x(3.8), { grands: false, n: 8 });
    for (const v of [3.4, 3.5, 3.6, 3.7, 3.8]) axe += texte(x(v), Y + 46, String(v).replace('.', ','), 'dp-petit');
    const duel = (y, a, signe, b, cls) => texte(280, y, a, 'dp-formule') + texte(400, y, signe, `dp-formule ${cls}`) + texte(520, y, b, 'dp-formule');
    return [
        {
            titre: 'D\'abord la partie entière',
            legende: '12 est plus grand que 9 : inutile de regarder après la virgule.',
            pas: 4,
            // LA PARTIE ENTIÈRE EN COULEUR, le reste en gris : chaque nombre est
            // écrit en deux morceaux, collés à la virgule.
            svg: scene(texte(290, 190, '12', 'dp-formule dp-bleu', 'end') + texte(291, 190, ',5', 'dp-formule dp-gris', 'start')
                + texte(510, 190, '9', 'dp-formule dp-bleu', 'end') + texte(511, 190, ',87', 'dp-formule dp-gris', 'start')
                + app(1.4, texte(400, 190, '&gt;', 'dp-formule dp-vert'))
                + app(2.4, texte(400, 300, '12 &gt; 9', 'dp-grand dp-gras dp-bleu')),
                'Douze virgule cinq est plus grand que neuf virgule quatre-vingt-sept')
        },
        {
            titre: 'Puis chiffre par chiffre',
            legende: 'Même partie entière : on compare les dixièmes, 4 et 7.',
            pas: 4,
            svg: scene(texte(270, 190, '3,', 'dp-formule dp-gris', 'end') + texte(271, 190, '4', 'dp-formule dp-chaud', 'start')
                + texte(299, 190, '5', 'dp-formule dp-gris', 'start')
                + texte(520, 190, '3,', 'dp-formule dp-gris', 'end') + texte(521, 190, '7', 'dp-formule dp-chaud', 'start')
                + app(2.2, texte(400, 190, '&lt;', 'dp-formule dp-vert'))
                + app(3, texte(400, 300, '4 &lt; 7 (dixièmes)', 'dp-gras dp-chaud')),
                'Trois virgule quarante-cinq est plus petit que trois virgule sept')
        },
        {
            titre: 'Le plus long n\'est pas le plus grand',
            legende: '3,7, c\'est 3,70 : 45 centièmes contre 70 centièmes.',
            pas: 4,
            svg: scene(duel(150, '3,45', '&lt;', '3,7', 'dp-vert')
                + app(1.4, texte(520, 250, '3,70', 'dp-formule dp-chaud') + texte(280, 250, '3,45', 'dp-formule dp-gris'))
                + app(2.6, texte(400, 340, '45 &lt; 70', 'dp-grand dp-gras')),
                'Trois virgule sept s\'écrit aussi trois virgule soixante-dix')
        },
        {
            titre: 'Sur la droite graduée',
            legende: 'Le plus petit est le plus à gauche ; on encadre entre deux repères.',
            pas: 5,
            svg: scene(axe
                + app(1, croix(x(3.45), Y) + texte(x(3.45), Y - 24, '3,45', 'dp-gras dp-rouge'))
                + app(2, jeton(x(3.7), Y, 'dp-bleu', 9) + texte(x(3.7), Y - 24, '3,7', 'dp-gras dp-bleu'))
                + app(3.4, texte(290, 110, '3,4 &lt;', 'dp-grand dp-gras') + texte(400, 110, '3,45', 'dp-grand dp-gras dp-rouge')
                    + texte(510, 110, '&lt; 3,5', 'dp-grand dp-gras')),
                'Sur la droite, trois virgule quarante-cinq est à gauche de trois virgule sept')
        }
    ];
}

// ── LIRE UNE DROITE GRADUÉE ──────────────────────────────────────────────

function vuesDroiteGraduee() {
    const Y = 250, x = (k) => 150 + k * 50;
    const axe = droite(Y, x(0), x(10), { n: 10 }) + texte(x(0), Y + 50, '2', 'dp-gras') + texte(x(10), Y + 50, '3', 'dp-gras');
    const x4 = (k) => 150 + k * 125;
    return [
        {
            titre: 'Deux repères',
            legende: 'On part de deux nombres écrits : ici 2 et 3.',
            pas: 4,
            svg: scene(axe + app(1, `<circle class="dp-cadre dp-bleu" cx="${x(0)}" cy="${Y + 40}" r="22"/><circle class="dp-cadre dp-bleu" cx="${x(10)}" cy="${Y + 40}" r="22"/>`)
                + app(2.2, croix(x(7), Y) + texte(x(7), Y - 26, '?', 'dp-grand dp-gras dp-rouge')),
                'Une droite graduée de deux à trois, avec un point à trouver')
        },
        {
            titre: 'Combien vaut un pas ?',
            legende: 'Dix pas pour aller de 2 à 3 : un pas vaut 0,1.',
            pas: 7,
            svg: scene(axe + Array.from({ length: 10 }, (_, k) => app(0.6 + k * 0.4, saut(x(k), x(k + 1), Y - 14, 34, 'dp-chaud'))).join('')
                + app(5, texte(400, 150, '10 pas', 'dp-gras dp-chaud'))
                + app(5.8, texte(400, 360, '1 ÷ 10 = 0,1', 'dp-grand dp-gras')),
                'Dix pas entre deux et trois : chaque pas vaut un dixième')
        },
        {
            titre: 'On compte les pas',
            legende: 'Sept pas après 2 : 2 + 0,7 = 2,7.',
            pas: 6,
            svg: scene(axe + croix(x(7), Y)
                + Array.from({ length: 7 }, (_, k) => app(0.6 + k * 0.4, saut(x(k), x(k + 1), Y - 14, 34, 'dp-bleu'))).join('')
                + app(3.8, texte(x(3.5), 170, '7 pas', 'dp-gras dp-bleu'))
                + app(4.6, texte(x(7), Y + 50, '2,7', 'dp-gras dp-rouge') + texte(400, 370, '2 + 7 × 0,1 = 2,7', 'dp-grand dp-gras')),
                'Le point est à sept pas de deux : deux virgule sept')
        },
        {
            titre: 'Le pas change d\'une droite à l\'autre',
            legende: 'De 0 à 100 en quatre pas : un pas vaut 25.',
            pas: 6,
            svg: scene(droite(Y, x4(0), x4(4), { n: 4 }) + texte(x4(0), Y + 50, '0', 'dp-gras') + texte(x4(4), Y + 50, '100', 'dp-gras')
                + [0, 1, 2, 3].map(k => app(0.6 + k * 0.5, saut(x4(k), x4(k + 1), Y - 14, 44, 'dp-chaud'))).join('')
                + app(3, texte(400, 130, '100 ÷ 4 = 25', 'dp-grand dp-gras'))
                + app(4.2, croix(x4(3), Y) + texte(x4(3), Y + 50, '75', 'dp-gras dp-rouge')),
                'Une droite de zéro à cent en quatre pas de vingt-cinq : le troisième repère vaut soixante-quinze')
        }
    ];
}

// ── L'ORDRE DE GRANDEUR ──────────────────────────────────────────────────

function vuesOrdreDeGrandeur() {
    return [
        {
            titre: 'Un résultat à contrôler',
            legende: 'Deux réponses proposées : laquelle est plausible ?',
            pas: 4,
            svg: scene(texte(400, 150, '49 × 21', 'dp-formule')
                + app(1.2, texte(250, 290, '1 029 ?', 'dp-formule dp-gris')) + app(2.2, texte(560, 290, '10 290 ?', 'dp-formule dp-gris')),
                'Quarante-neuf fois vingt et un : mille vingt-neuf ou dix mille deux cent quatre-vingt-dix ?')
        },
        {
            titre: 'On arrondit chaque nombre',
            legende: 'On remplace chaque nombre par un voisin facile.',
            pas: 5,
            svg: scene(texte(300, 130, '49', 'dp-formule') + texte(400, 130, '×', 'dp-formule') + texte(500, 130, '21', 'dp-formule')
                + app(1, `<path class="dp-fleche dp-chaud" d="M300 150 L300 220"/><path class="dp-pointe dp-chaud" d="M300 232 l-7 -13 l14 0 Z"/>` + texte(300, 290, '50', 'dp-formule dp-chaud'))
                + app(2.2, `<path class="dp-fleche dp-chaud" d="M500 150 L500 220"/><path class="dp-pointe dp-chaud" d="M500 232 l-7 -13 l14 0 Z"/>` + texte(500, 290, '20', 'dp-formule dp-chaud'))
                + app(3.2, texte(400, 290, '×', 'dp-formule dp-chaud')),
                'Quarante-neuf devient cinquante, vingt et un devient vingt')
        },
        {
            titre: 'On calcule de tête',
            legende: '50 × 20 = 1 000 : le résultat est proche de 1 000.',
            pas: 4,
            svg: scene(texte(400, 150, '50 × 20 = 1 000', 'dp-formule dp-chaud')
                + app(1.6, texte(400, 290, '49 × 21 ≈ 1 000', 'dp-formule')),
                'Cinquante fois vingt, mille : quarante-neuf fois vingt et un vaut environ mille')
        },
        {
            titre: 'On contrôle',
            legende: '1 029 est proche de 1 000 ; 10 290 est dix fois trop grand.',
            pas: 4,
            svg: scene(texte(400, 110, '≈ 1 000', 'dp-grand dp-gras dp-chaud')
                + app(1, texte(250, 250, '1 029', 'dp-formule dp-vert') + texte(250, 310, 'plausible', 'dp-gras dp-vert'))
                + app(2.2, texte(560, 250, '10 290', 'dp-formule dp-gris') + `<path class="dp-coupe" d="M470 236 L650 236"/>` + texte(560, 310, 'dix fois trop', 'dp-gras dp-rouge')),
                'Mille vingt-neuf est plausible, dix mille deux cent quatre-vingt-dix ne l\'est pas')
        }
    ];
}

// ── LES COMPLÉMENTS ──────────────────────────────────────────────────────

function vuesComplements() {
    const C = 70, X = 225, Y = 110;
    const boite = (n) => {
        let s = '';
        for (let k = 0; k < 10; k++) {
            const cx = X + (k % 5) * C + C / 2, cy = Y + Math.floor(k / 5) * C + C / 2;
            s += `<rect class="dp-case" x="${cx - C / 2}" y="${cy - C / 2}" width="${C}" height="${C}"/>`;
            s += k < n ? jeton(cx, cy, 'dp-bleu', 22) : app(1.4 + (k - n) * 0.5, jeton(cx, cy, 'dp-chaud', 22));
        }
        return s + `<rect class="dp-forme" x="${X}" y="${Y}" width="${5 * C}" height="${2 * C}"/>`;
    };
    const Yd = 270, xd = (v) => 120 + (v - 60) * 14;
    return [
        {
            titre: 'Les amis de 10',
            legende: '7 jetons dans la boîte de 10 : il en manque 3.',
            pas: 5,
            svg: scene(boite(7) + app(3.4, texte(400, 330, '7 + 3 = 10', 'dp-formule')),
                'Une boîte de dix cases : sept jetons, et trois qui la complètent')
        },
        {
            titre: 'Toutes les paires',
            legende: 'Cinq paires à savoir par cœur.',
            pas: 5,
            svg: scene([[1, 9], [2, 8], [3, 7], [4, 6], [5, 5]].map(([a, b], i) => app(0.6 + i * 0.7,
                texte(400, 80 + i * 68, `${a} + ${b} = 10`, 'dp-grand dp-gras'))).join(''),
                'Un et neuf, deux et huit, trois et sept, quatre et six, cinq et cinq')
        },
        {
            titre: 'Avec les dizaines',
            legende: 'Les dizaines font comme les unités : 70 + 30 = 100.',
            pas: 4,
            svg: scene(texte(400, 130, '7 + 3 = 10', 'dp-formule dp-gris')
                + app(1.4, texte(400, 250, '70 + 30 = 100', 'dp-formule'))
                + app(2.6, texte(400, 350, '700 + 300 = 1 000', 'dp-grand dp-gras dp-bleu')),
                'Sept plus trois, soixante-dix plus trente, sept cents plus trois cents')
        },
        {
            titre: 'De 64 à 100',
            legende: 'On complète la dizaine, puis on va jusqu\'à 100 : 6 + 30 = 36.',
            pas: 6,
            svg: scene(`<line class="dp-axe" x1="${xd(60) - 20}" y1="${Yd}" x2="${xd(100) + 20}" y2="${Yd}"/>`
                + [64, 70, 100].map(v => `<line class="dp-cran" x1="${xd(v)}" y1="${Yd - 12}" x2="${xd(v)}" y2="${Yd + 12}"/>` + texte(xd(v), Yd + 46, String(v), 'dp-gras')).join('')
                + app(1, croix(xd(64), Yd))
                + app(2, saut(xd(64), xd(70), Yd - 18, 50, 'dp-chaud') + texte(xd(67), Yd - 62, '+ 6', 'dp-gras dp-chaud'))
                + app(3.2, saut(xd(70), xd(100), Yd - 18, 110, 'dp-bleu') + texte(xd(85), Yd - 92, '+ 30', 'dp-gras dp-bleu'))
                + app(4.6, texte(400, 80, '64 + 36 = 100', 'dp-grand dp-gras')),
                'De soixante-quatre, six pour atteindre soixante-dix, puis trente pour atteindre cent')
        }
    ];
}

// ── LE VOCABULAIRE DES OPÉRATIONS ────────────────────────────────────────

function vuesVocabulaire() {
    const carte = (titre, calcul, mots, cls) => ({
        titre,
        legende: mots.phrase,
        pas: 5,
        svg: scene(texte(400, 130, calcul, 'dp-formule')
            + app(1, texte(250, 230, mots.gauche, `dp-gras ${cls}`) + texte(550, 230, mots.droite, `dp-gras ${cls}`))
            + app(2.4, `<rect class="dp-pale ${cls}" x="250" y="280" width="300" height="80" rx="16"/>`
                + texte(400, 332, mots.resultat, `dp-grand dp-gras dp-nu ${cls}`)),
            mots.aria)
    });
    return [
        carte('La somme', '8 + 5 = 13', { gauche: 'un terme', droite: 'un terme', resultat: 'la somme',
            phrase: 'Le résultat d\'une addition est une somme ; 8 et 5 sont ses termes.', aria: 'Huit plus cinq égale treize : treize est la somme' }, 'dp-bleu'),
        carte('La différence', '8 − 5 = 3', { gauche: 'un terme', droite: 'un terme', resultat: 'la différence',
            phrase: 'Le résultat d\'une soustraction est une différence.', aria: 'Huit moins cinq égale trois : trois est la différence' }, 'dp-chaud'),
        carte('Le produit', '8 × 5 = 40', { gauche: 'un facteur', droite: 'un facteur', resultat: 'le produit',
            phrase: 'Le résultat d\'une multiplication est un produit ; 8 et 5 sont ses facteurs.', aria: 'Huit fois cinq égale quarante : quarante est le produit' }, 'dp-vert'),
        carte('Le quotient', '40 ÷ 5 = 8', { gauche: 'le dividende', droite: 'le diviseur', resultat: 'le quotient',
            phrase: 'Le résultat d\'une division est un quotient.', aria: 'Quarante divisé par cinq égale huit : huit est le quotient' }, 'dp-rouge')
    ];
}

// ── PAIR ET IMPAIR ───────────────────────────────────────────────────────

function vuesParite() {
    const paires = (n, y) => {
        let s = '';
        for (let k = 0; k < n; k++) {
            const col = Math.floor(k / 2), cx = 190 + col * 110 + (k % 2) * 46;
            s += app(0.6 + col * 0.5, jeton(cx, y, k === n - 1 && n % 2 ? 'dp-rouge' : 'dp-bleu', 16));
        }
        for (let col = 0; col < Math.floor(n / 2); col++) {
            s += app(0.8 + col * 0.5, `<rect class="dp-cadre dp-bleu" x="${166 + col * 110}" y="${y - 28}" width="94" height="56" rx="28"/>`);
        }
        return s;
    };
    return [
        {
            titre: 'Par paquets de deux',
            legende: '8 jetons se rangent deux par deux : 8 est pair.',
            pas: 5,
            svg: scene(paires(8, 180) + app(3.4, texte(400, 320, '8 = 4 × 2', 'dp-formule')),
                'Huit jetons rangés en quatre paires')
        },
        {
            titre: 'Il en reste un',
            legende: '7 jetons : trois paires, et un jeton tout seul. 7 est impair.',
            pas: 5,
            svg: scene(paires(7, 180) + app(3.4, texte(400, 320, '7 = 3 × 2 + 1', 'dp-formule')),
                'Sept jetons : trois paires et un jeton seul')
        },
        {
            titre: 'On regarde le dernier chiffre',
            legende: 'Pair : il finit par 0, 2, 4, 6 ou 8. Impair : par 1, 3, 5, 7 ou 9.',
            pas: 4,
            svg: scene(app(0.6, `<rect class="dp-pale dp-bleu" x="120" y="100" width="560" height="90" rx="16"/>` + texte(220, 156, 'pair', 'dp-grand dp-gras dp-nu dp-bleu')
                + texte(490, 158, '0  2  4  6  8', 'dp-formule dp-nu'))
                + app(1.8, `<rect class="dp-pale dp-chaud" x="120" y="240" width="560" height="90" rx="16"/>` + texte(220, 296, 'impair', 'dp-grand dp-gras dp-nu dp-chaud')
                    + texte(490, 298, '1  3  5  7  9', 'dp-formule dp-nu')),
                'Les chiffres pairs zéro, deux, quatre, six, huit ; les impairs un, trois, cinq, sept, neuf')
        },
        {
            titre: 'Même pour un grand nombre',
            legende: 'Seul le chiffre des unités compte.',
            pas: 5,
            svg: scene(texte(360, 150, '3 57', 'dp-formule dp-gris', 'end') + texte(366, 150, '4', 'dp-formule dp-bleu', 'start')
                + app(1, texte(560, 150, 'pair', 'dp-grand dp-gras dp-bleu'))
                + app(2, texte(360, 290, '9 02', 'dp-formule dp-gris', 'end') + texte(366, 290, '1', 'dp-formule dp-chaud', 'start'))
                + app(3, texte(560, 290, 'impair', 'dp-grand dp-gras dp-chaud')),
                'Trois mille cinq cent soixante-quatorze est pair, neuf mille vingt et un est impair')
        }
    ];
}

export const DIAPORAMAS_NUMERATION = [
    { id: 'valeur-des-chiffres', titre: 'La valeur des chiffres',
        retenir: 'La valeur d\'un chiffre dépend de son rang dans le nombre. Chaque rang vaut dix fois celui qui est à sa droite : 10 unités font 1 dizaine, 10 dixièmes font 1 unité.',
        generateurs: ['num.lettres', 'num.chiffre-rang', 'num.decomposition', 'num.conversion', 'num.parties', 'num.zeros'], vues: vuesRangs },
    { id: 'fractions-decimales', titre: 'Les fractions décimales',
        retenir: 'Une fraction décimale a pour dénominateur 10, 100, 1 000… Elle s\'écrit aussi avec une virgule : 1/10 = 0,1 ; 1/100 = 0,01 ; 23/100 = 0,23.',
        generateurs: ['num.fraction-decimale'], vues: vuesFractionsDecimales },
    { id: 'comparer-decimaux', titre: 'Comparer des nombres décimaux',
        retenir: 'Pour comparer deux nombres décimaux, on compare d\'abord les parties entières ; si elles sont égales, on compare les dixièmes, puis les centièmes… Le plus long n\'est pas le plus grand : 3,45 est plus petit que 3,7.',
        generateurs: ['num.encadrement', 'num.ranger-le-mot', 'dec.compare'], vues: vuesComparer },
    { id: 'droite-graduee', titre: 'Lire une droite graduée',
        retenir: 'Sur une droite graduée, on cherche d\'abord la valeur d\'un pas : l\'écart entre deux repères connus, divisé par le nombre de pas qui les séparent. Ensuite, on compte les pas.',
        generateurs: ['num.graduations', 'num.graduer-axe', 'num.dessin-gradue', 'num.poser-la-loupe', 'num.lire-au-centieme'], vues: vuesDroiteGraduee },
    { id: 'ordre-de-grandeur', titre: 'L\'ordre de grandeur',
        retenir: 'Un ordre de grandeur est une valeur approchée simple d\'un nombre ou d\'un résultat. On remplace chaque nombre par un voisin facile, puis on calcule de tête : cela sert à contrôler un résultat.',
        generateurs: ['num.ordre-grandeur'], vues: vuesOrdreDeGrandeur },
    { id: 'complements', titre: 'Les compléments à 10 et à 100',
        retenir: 'Deux nombres sont compléments à 10 quand leur somme vaut 10 : 7 et 3, 6 et 4… Pour compléter à 100, on complète d\'abord la dizaine, puis on va jusqu\'à 100.',
        generateurs: ['num.complement'], vues: vuesComplements },
    { id: 'vocabulaire-operations', titre: 'Le vocabulaire des opérations',
        retenir: 'Une somme est le résultat d\'une addition, une différence celui d\'une soustraction : leurs nombres sont des termes. Un produit est le résultat d\'une multiplication : ses nombres sont des facteurs. Un quotient est le résultat d\'une division.',
        generateurs: ['num.vocabulaire'], vues: vuesVocabulaire },
    { id: 'pair-impair', titre: 'Pair ou impair',
        retenir: 'Un nombre pair se partage en deux parts égales : il se termine par 0, 2, 4, 6 ou 8. Les autres sont impairs : ils se terminent par 1, 3, 5, 7 ou 9.',
        generateurs: ['num.parite'], vues: vuesParite }
];
