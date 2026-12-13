// BOMBER-MATH — les règles, l'arène et la mise en caisse, sans écran.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Les banques sont CELLES DE RÉMY (sa page « bomber_math_jeu_d_arcade_ducatif »,
// jointe le 8 décembre, remarque 113), recopiées dans l'ordre et avec ses
// listes. Elles vivent ici, à part du moteur, comme celles de la Traversée :
//
//   · ELLES SE VÉRIFIENT SANS NAVIGATEUR. tests/bomberMath.test.mjs calcule
//     chaque caisse de chaque liste et exige que les « bonnes » vérifient la
//     règle et que les « pièges » ne la vérifient pas ;
//   · LE TIRAGE PREND UN GÉNÉRATEUR, pour qu'une épreuve rejoue le même ;
//   · L'ARÈNE AUSSI se construit ici (`poserLesCaisses`), parce qu'il faut
//     pouvoir la vérifier des centaines de fois (voir plus bas).
//
// CE QUI A CHANGÉ DANS SES LISTES — Rémy, remarque 115 : « 2. Oui »,
// c'est-à-dire « je corrige toutes les erreurs relevées, selon la convention
// française : “supérieur à” au sens large, et 0 à la fois positif et
// négatif ». Ses calculs étaient tous bien classés ; ce sont ses LIBELLÉS
// qui disaient autre chose que ses listes :
//
//   1. « Multiples de 4 (ou table de 4) » contenait 44 et 48 ; « table de 7 »,
//      77 et 84 ; « table de 9 », 99. Une table s'arrête à 10 fois : les
//      règles disent maintenant « Multiples de … », et ses listes restent.
//   2. « Décimaux supérieurs à 0,5 » refusait 0,5 : en France, « supérieur
//      à » est large. La règle dit « strictement », et le piège 0,5 — le plus
//      intéressant de la liste — reste.
//   3. « Sommes positives (> 0) » refusait « (−5) + (+5) », et « Sommes
//      négatives (< 0) » « (−4) + (+4) » : ces sommes valent 0, qui est
//      positif ET négatif. Les règles disent « strictement », et ces deux
//      pièges restent.
//   4. « Développements égaux à (x + 3)² » rangeait « (x + 3)(x + 3) » et
//      « x(x + 6) + 9 » parmi les bonnes caisses : elles sont bien ÉGALES à
//      (x + 3)², mais ce ne sont pas des développements. La règle dit
//      « Expressions égales à (x + 3)² », comme celle de 4e dit déjà
//      « Expressions égales à 3x + 6 » : toutes ses caisses restent justes.
//
// LE TEXTE RESTE DU TEXTE, tel que Rémy l'a tapé (« - » et « / ») : c'est
// l'AFFICHAGE qui pose le vrai signe moins (`ecrireMoins`) et qui empilerait
// une fraction (le moteur). Aucune de ses caisses ne porte de fraction ; le
// « ÷ » est un signe d'opération, et il reste.

import { ecrireMoins } from './traverseePiegeeRegles.js';

export { ecrireMoins };

/** Les quatre niveaux, dans l'ordre. */
export const NIVEAUX_BM = { '6e': '6ème', '5e': '5ème', '4e': '4ème', '3e': '3ème' };

/** Ce qu'annonce le bouton de chaque niveau, sur l'accueil du jeu. */
export const RESUMES_BM = {
    '6e': 'Multiples, décimaux',
    '5e': 'Premiers, relatifs',
    '4e': 'Carrés, puissances',
    '3e': 'Racines, fonctions'
};

/**
 * UN PIÈGE DÉTRUIT COÛTE DES POINTS. Sa page ne lui faisait rien perdre — un
 * monstre de plus et le combo remis à 1 —, si bien qu'on pouvait tout faire
 * sauter sans lire. Proposition 4 de la remarque 113, que Rémy n'a pas
 * contredite : « Dans Bomber, un piège détruit coûte aussi des points. »
 * Cent, c'est ce que rapporte une bonne caisse sans combo : se tromper
 * efface exactement une bonne réponse.
 */
export const PENALITE_PIEGE = 100;

const R = (regle, valides, pieges, competence) => ({ regle, valides, pieges, competence });

/** Les banques de sa page, avec les quatre libellés corrigés (voir en tête). */
export const BANQUES_BM = {
    '6e': [
        // 1. « (ou table de 4) » retiré : 44 et 48 ne sont pas dans la table.
        R('Multiples de 4',
            ['4', '8', '12', '16', '20', '24', '28', '32', '36', '40', '44', '48'],
            ['6', '10', '14', '18', '22', '26', '30', '34', '38', '42', '46', '50'],
            'num.arith.decomposition'),
        R('Multiples de 6',
            ['6', '12', '18', '24', '30', '36', '42', '48', '54', '60', '66', '72'],
            ['8', '9', '14', '15', '16', '20', '21', '27', '28', '32', '40', '45'],
            'num.arith.decomposition'),
        // 1. Sa page disait « Nombres dans la table de 7 (multiples de 7) ».
        R('Multiples de 7',
            ['7', '14', '21', '28', '35', '42', '49', '56', '63', '70', '77', '84'],
            ['12', '16', '18', '24', '27', '32', '36', '45', '48', '54', '64', '72'],
            'num.arith.decomposition'),
        R('Multiples de 9',
            ['9', '18', '27', '36', '45', '54', '63', '72', '81', '90', '99'],
            ['12', '16', '24', '28', '32', '39', '42', '48', '56', '64', '75'],
            'num.arith.decomposition'),
        R('Diviseurs de 24',
            ['1', '2', '3', '4', '6', '8', '12', '24'],
            ['5', '7', '9', '10', '14', '16', '18', '20', '36', '48'],
            'num.arith.decomposition'),
        R('Diviseurs de 36',
            ['1', '2', '3', '4', '6', '9', '12', '18', '36'],
            ['5', '7', '8', '10', '14', '15', '16', '24', '27', '72'],
            'num.arith.decomposition'),
        // 2. « supérieurs à 0,5 » refusait 0,5.
        R('Décimaux strictement supérieurs à 0,5',
            ['0,6', '0,75', '0,51', '0,8', '0,95', '1,05', '0,55', '0,7', '1,2', '0,62'],
            ['0,4', '0,25', '0,49', '0,09', '0,5', '0,35', '0,18', '0,45', '0,05', '0,3'],
            'num.dec.compare'),
        R('Calculs égaux à 10',
            ['2,5 × 4', '17 - 7', '20 ÷ 2', '6,4 + 3,6', '0,1 × 100', '13,5 - 3,5', '50 ÷ 5', '2 × 5'],
            ['2,5 × 3', '18 - 7', '25 ÷ 2', '6,4 + 4,6', '0,01 × 100', '14 - 5', '40 ÷ 5', '3 × 4'],
            'num.calc.recherche'),
        R('Nombres pairs',
            ['14', '28', '42', '56', '70', '84', '96', '102', '118', '200'],
            ['13', '27', '35', '49', '61', '73', '85', '91', '107', '115'],
            'num.parite')
    ],

    '5e': [
        R('Nombres premiers',
            ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29', '31'],
            ['1', '4', '9', '15', '21', '25', '27', '33', '35', '39', '49'],
            'num.arith.decomposition'),
        // 3. « (−5) + (+5) » vaut 0, positif au sens français : « strictement ».
        R('Sommes strictement positives',
            ['(-3) + (+8)', '(+7) + (-4)', '(-5) + (+9)', '(-2) + (+6)', '(+10) + (-7)', '(-1) + (+4)', '(-8) + (+12)', '(+5) + (-2)'],
            ['(-8) + (+3)', '(+4) + (-7)', '(-9) + (+5)', '(-6) + (+2)', '(-4) + (-3)', '(+3) + (-8)', '(-5) + (+5)', '(-7) + (+1)'],
            'num.relatifs.somme'),
        // 3. « (−4) + (+4) » vaut 0, négatif au sens français : « strictement ».
        R('Sommes strictement négatives',
            ['(-7) + (+2)', '(+3) + (-9)', '(-4) + (-5)', '(-8) + (+6)', '(+1) + (-6)', '(-10) + (+4)', '(-3) + (-2)', '(+5) + (-8)'],
            ['(-2) + (+7)', '(+9) + (-3)', '(-5) + (+8)', '(-4) + (+4)', '(+6) + (-1)', '(-3) + (+9)', '(+7) + (-2)', '(-1) + (+5)'],
            'num.relatifs.somme'),
        R('Nombres supérieurs à -3',
            ['-2', '-1', '0', '+1', '-2,5', '-0,5', '+4', '-1,8', '+2,5'],
            ['-4', '-5', '-3,5', '-10', '-7', '-3,1', '-8', '-6,2', '-12'],
            'num.relatifs.sens'),
        R('Calculs égaux à 12 (priorités)',
            ['2 + 5 × 2', '20 - 4 × 2', '3 × (2 + 2)', '18 - 12 ÷ 2', '2 × 4 + 4', '30 ÷ 3 + 2', '(10 - 4) × 2', '4 + 16 ÷ 2'],
            ['(2 + 5) × 2', '(20 - 4) × 2', '3 × 2 + 2', '(18 - 12) ÷ 2', '2 × (4 + 4)', '30 ÷ (3 + 2)', '10 - 4 × 2', '(4 + 16) ÷ 2'],
            'num.prio'),
        R('Nombres divisibles par 3',
            ['123', '456', '78', '111', '234', '501', '81', '147', '312'],
            ['124', '457', '79', '112', '235', '502', '82', '148', '313'],
            'num.arith.decomposition')
    ],

    '4e': [
        R('Produits ou quotients positifs',
            ['(-3) × (-4)', '(-12) ÷ (-3)', '(+5) × (+2)', '(-6) × (-2)', '(-20) ÷ (-4)', '(-1) × (-9)', '(+18) ÷ (+6)', '(-7) × (-3)'],
            ['(-3) × (+4)', '(+12) ÷ (-3)', '(-5) × (+2)', '(+6) × (-2)', '(-20) ÷ (+4)', '(+1) × (-9)', '(-18) ÷ (+6)', '(+7) × (-3)'],
            'num.relatifs.produit'),
        R('Produits ou quotients négatifs',
            ['(-4) × (+5)', '(+15) ÷ (-3)', '(-8) × (+2)', '(+9) × (-3)', '(-24) ÷ (+6)', '(+7) × (-4)', '(-14) ÷ (+2)', '(-6) × (+3)'],
            ['(-4) × (-5)', '(-15) ÷ (-3)', '(+8) × (+2)', '(-9) × (-3)', '(-24) ÷ (-6)', '(-7) × (-4)', '(-14) ÷ (-2)', '(-6) × (-3)'],
            'num.relatifs.produit'),
        R('Carrés parfaits',
            ['1', '4', '9', '16', '25', '36', '49', '64', '81', '100'],
            ['2', '8', '12', '18', '20', '32', '45', '50', '72', '90'],
            'num.puissances.regles'),
        R('Puissances strictement positives',
            ['(-2)⁴', '4²', '(-3)²', '5³', '(-1)⁶', '2⁵', '(-4)²', '10³'],
            ['-2⁴', '(-2)³', '-3²', '(-5)³', '-1⁶', '(-2)⁵', '-4²', '(-10)³'],
            'num.puissances.regles'),
        R('Expressions égales à 3x + 6',
            ['3(x + 2)', '5x + 6 - 2x', '2(x + 3) + x', '4x + 6 - x', '3x + 2 × 3', '6 + 3x', 'x + 2x + 6', '3(2 + x)'],
            ['3(x + 6)', '3x + 2', '3(x + 3)', '5x + 6 + 2x', '3x × 6', '9x', '2(x + 3)', '3x + 5'],
            'num.litteral.reduire'),
        R('Calculs égaux à -8',
            ['(-2)³', '-2³', '(-4) × (+2)', '(-16) ÷ (+2)', '-5 - 3', '-10 + 2', '2 × (-4)', '(-24) ÷ (+3)'],
            ['(-2)²', '(-4) × (-2)', '(-16) ÷ (-2)', '-5 + 3', '-10 - 2', '(-2) × (-4)', '2³', '8'],
            'num.prio.relatifs')
    ],

    '3e': [
        R('Racines carrées entières',
            ['√4', '√9', '√16', '√25', '√36', '√49', '√64', '√81', '√100', '√121', '√144'],
            ['√2', '√8', '√12', '√18', '√20', '√32', '√45', '√50', '√72', '√90', '√125'],
            'nb.racines.calculer'),
        R('Images > 0 par f(x) = x² - 9',
            ['f(4)', 'f(-4)', 'f(5)', 'f(-5)', 'f(6)', 'f(10)', 'f(-7)', 'f(8)'],
            ['f(0)', 'f(2)', 'f(-2)', 'f(3)', 'f(-3)', 'f(1)', 'f(-1)', 'f(2,5)'],
            'alg.fonction.image'),
        R('Solutions de (x - 3)(x + 2) = 0',
            ['3', '-2', '+3', '6 ÷ 2', '-6 ÷ 3', '1 + 2', '1 - 3', '9 ÷ 3'],
            ['-3', '2', '+2', '0', '6', '-6', '1', '-1'],
            'alg.equation.tester'),
        // 4. Sa page disait « Développements égaux à (x + 3)² ».
        R('Expressions égales à (x + 3)²',
            ['x² + 6x + 9', 'x² + 9 + 6x', 'x(x + 6) + 9', 'x² + 3x + 3x + 9', '(x + 3)(x + 3)', '9 + 6x + x²'],
            ['x² + 9', 'x² + 3x + 9', 'x² + 6x + 6', 'x² - 6x + 9', '2x + 6', 'x² + 6x + 3'],
            'lit.developper.double'),
        R('Écritures scientifiques',
            ['3,2 × 10⁴', '1,5 × 10⁻³', '9,8 × 10²', '4 × 10⁵', '7,05 × 10⁻¹', '2,1 × 10⁶', '8,9 × 10⁻²', '5 × 10³'],
            ['32 × 10³', '0,5 × 10⁴', '12,4 × 10²', '0,8 × 10⁻²', '10 × 10³', '45 × 10⁻⁴', '0,15 × 10⁵', '15 × 10²'],
            'num.puissances.scientifique'),
        R('Nombres premiers (jusqu\'à 97)',
            ['37', '41', '43', '47', '53', '59', '61', '67', '71', '73', '79', '83', '89', '97'],
            ['39', '49', '51', '57', '63', '69', '77', '81', '87', '91', '93', '95'],
            'num.arith.decomposition')
    ]
};

export function melanger(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/**
 * Une règle tirée pour ce niveau, jamais deux fois de suite la même — comme
 * sa page. Rend l'indice tiré, pour le prochain tirage.
 */
export function tirerUneRegle(niveau, precedent = -1, rng = Math.random) {
    const banque = BANQUES_BM[niveau] || BANQUES_BM['6e'];
    let i = Math.floor(rng() * banque.length);
    if (banque.length > 1 && i === precedent) i = (i + 1) % banque.length;
    return { indice: i, regle: banque[i] };
}

/** Les compétences qu'un niveau peut faire travailler. */
export function competencesDuNiveau(niveau) {
    return [...new Set((BANQUES_BM[niveau] || []).map((r) => r.competence))];
}

// ── L'ARÈNE ───────────────────────────────────────────────────────────────

export const COLS = 13;
export const ROWS = 11;
export const VIDE = 0;
export const MUR = 1;      // pilier métallique, indestructible
export const CAISSE = 2;   // caisse destructible
/** La portée de flamme de départ — celle de sa page. */
export const PORTEE_DE_DEPART = 2;
/** La portée la plus longue qu'un bonus « flamme » puisse donner (sa page : 6). */
export const PORTEE_MAX = 6;

/** Sa grille de 13 × 11 : un mur tout autour, un pilier sur chaque case paire. */
export function grilleVide() {
    const g = [];
    for (let r = 0; r < ROWS; r++) {
        const ligne = [];
        for (let c = 0; c < COLS; c++) {
            const bord = r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1;
            ligne.push(bord || (r % 2 === 0 && c % 2 === 0) ? MUR : VIDE);
        }
        g.push(ligne);
    }
    return g;
}

/** Combien de bonnes caisses et de pièges à ce stage — les nombres de sa page. */
export function nombresDuStage(stage) {
    const boss = stage % 3 === 0;
    return {
        boss,
        bonnes: boss ? 6 : Math.min(7 + Math.floor(stage * 0.6), 11),
        pieges: boss ? 5 : Math.min(6 + Math.floor(stage * 0.7), 11)
    };
}

const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Les cases qu'une bombe posée en (c, r) atteint, et les caisses qu'elle détruit. */
export function souffle(grille, c, r, portee) {
    const cases = [[c, r]];
    const caisses = [];
    for (const [dc, dr] of DIRECTIONS) {
        for (let pas = 1; pas <= portee; pas++) {
            const nc = c + dc * pas, nr = r + dr * pas;
            if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) break;
            const t = grille[nr][nc];
            if (t === MUR) break;
            cases.push([nc, nr]);
            if (t === CAISSE) { caisses.push([nc, nr]); break; }
        }
    }
    return { cases, caisses };
}

/** Les cases vides atteignables à pied depuis (c, r). */
function atteignables(grille, c, r) {
    const vu = new Set([`${c},${r}`]);
    const file = [[c, r]];
    while (file.length) {
        const [x, y] = file.shift();
        for (const [dc, dr] of DIRECTIONS) {
            const nx = x + dc, ny = y + dr, k = `${nx},${ny}`;
            if (vu.has(k) || !grille[ny] || grille[ny][nx] !== VIDE) continue;
            vu.add(k);
            file.push([nx, ny]);
        }
    }
    return vu;
}

/**
 * L'ARÈNE SE GAGNE-T-ELLE SANS DÉTRUIRE UN SEUL PIÈGE ?
 *
 * Puisqu'un piège coûte maintenant des points, il ne faut pas que l'arène en
 * IMPOSE un : dans sa page, une caisse piège posée dans un couloir pouvait
 * être la seule porte vers une bonne caisse, et la flamme s'arrête sur la
 * première caisse qu'elle rencontre. L'élève qui a bien lu aurait payé quand
 * même.
 *
 * On joue donc l'arène, prudemment : depuis une case où l'élève peut se
 * rendre, une bombe dont le souffle n'atteint que de bonnes caisses (au moins
 * une), et dont il peut s'abriter ; on la fait sauter, et l'on recommence. Si
 * toutes les bonnes caisses tombent ainsi, l'arène se gagne sans piège.
 *
 * ET À TOUTE PORTÉE : un bonus « flamme » allonge le souffle, et une bombe qui
 * n'atteignait qu'une bonne caisse peut alors atteindre un piège derrière un
 * coin. L'arène est donc jouée à la portée de départ ET à la portée maximale.
 */
export function seGagneSansPiege(grille0, caisses0, portee = PORTEE_DE_DEPART, depart = [1, 1]) {
    const grille = grille0.map((l) => l.slice());
    const caisses = new Map(caisses0);
    let restantes = [...caisses.values()].filter((v) => v).length;
    while (restantes > 0) {
        const zone = atteignables(grille, depart[0], depart[1]);
        let posee = null;
        for (const k of zone) {
            const [c, r] = k.split(',').map(Number);
            const s = souffle(grille, c, r, portee);
            if (!s.caisses.length || !s.caisses.every(([x, y]) => caisses.get(`${x},${y}`) === true)) continue;
            // Un abri : une case atteignable hors du souffle.
            const touchees = new Set(s.cases.map(([x, y]) => `${x},${y}`));
            let abri = false;
            for (const a of zone) if (!touchees.has(a)) { abri = true; break; }
            if (!abri) continue;
            posee = s;
            break;
        }
        if (!posee) return false;
        for (const [x, y] of posee.caisses) {
            grille[y][x] = VIDE;
            caisses.delete(`${x},${y}`);
            restantes--;
        }
    }
    return true;
}

/**
 * LES CAISSES D'UN STAGE, posées comme sa page les posait — mêmes nombres,
 * même coin de départ protégé, même clairière au centre pour le boss — et
 * TIRÉES DE NOUVEAU tant que l'arène ne se gagne pas sans piège (voir
 * `seGagneSansPiege`). Rend la grille, les caisses, et les cases vides
 * restantes dans l'ordre du tirage (sa page y plaçait les monstres).
 *
 * MESURÉ sur 3 240 arènes tirées comme dans sa page (un seul tirage) : 30 %
 * imposaient un piège à la portée de départ, 54 % à la portée maximale.
 * Tirer de nouveau en demande 2 en médiane. MAIS AU STAGE 8, 22 caisses sur
 * 76 cases : deux règles sur 27 n'ont trouvé aucune arène gagnable en
 * soixante tirages. Après `TIRAGES_AU_HASARD` essais, les bonnes caisses sont
 * donc posées d'abord, puis les pièges UN À UN, chacun refusé là où il
 * barrerait le chemin — et posé sur la case suivante du tirage.
 */
export const TIRAGES_AU_HASARD = 20;

export function poserLesCaisses(regle, stage, rng = Math.random, essaisMax = TIRAGES_AU_HASARD) {
    const { boss, bonnes, pieges } = nombresDuStage(stage);
    const gagnable = (grille, caisses) => {
        const carte = new Map(caisses.map((k) => [`${k.c},${k.r}`, k.valide]));
        return seGagneSansPiege(grille, carte, PORTEE_DE_DEPART) && seGagneSansPiege(grille, carte, PORTEE_MAX);
    };
    const preparer = () => {
        const grille = grilleVide();
        const libres = [];
        for (let r = 1; r < ROWS - 1; r++) {
            for (let c = 1; c < COLS - 1; c++) {
                if (grille[r][c] !== VIDE) continue;
                if ((c === 1 && r === 1) || (c === 2 && r === 1) || (c === 1 && r === 2)) continue;
                if (boss && c >= 5 && c <= 7 && r >= 4 && r <= 6) continue;
                libres.push({ c, r });
            }
        }
        return {
            grille,
            cases: melanger(libres, rng),
            valides: melanger(regle.valides, rng).slice(0, bonnes),
            faux: melanger(regle.pieges, rng).slice(0, pieges)
        };
    };
    for (let essai = 1; essai <= essaisMax; essai++) {
        const { grille, cases, valides, faux } = preparer();
        const caisses = [];
        let i = 0;
        for (const ch of [...valides.map((texte) => ({ texte, valide: true })), ...faux.map((texte) => ({ texte, valide: false }))]) {
            if (i >= cases.length) break;
            const { c, r } = cases[i++];
            grille[r][c] = CAISSE;
            caisses.push({ c, r, ...ch });
        }
        if (gagnable(grille, caisses)) return { grille, caisses, restantes: cases.slice(i), essais: essai, gagnable: true };
    }
    // LE REPLI : les bonnes d'abord, puis chaque piège là où il ne barre rien.
    const { grille, cases, valides, faux } = preparer();
    const caisses = [];
    const reste = [];
    let i = 0;
    for (const texte of valides) {
        const { c, r } = cases[i++];
        grille[r][c] = CAISSE;
        caisses.push({ c, r, texte, valide: true });
    }
    let aPoser = faux.slice();
    for (; i < cases.length; i++) {
        const { c, r } = cases[i];
        if (!aPoser.length) { reste.push(cases[i]); continue; }
        grille[r][c] = CAISSE;
        caisses.push({ c, r, texte: aPoser[0], valide: false });
        if (gagnable(grille, caisses)) { aPoser = aPoser.slice(1); continue; }
        grille[r][c] = VIDE;
        caisses.pop();
        reste.push(cases[i]);
    }
    return { grille, caisses, restantes: reste, essais: essaisMax + 1, gagnable: gagnable(grille, caisses) };
}

// ── LA MISE EN CAISSE ─────────────────────────────────────────────────────

/**
 * OÙ UN CALCUL PEUT SE COUPER : devant un signe d'opération, hors de toute
 * parenthèse (« 2 + 5 × 2 » → « 2 », « + 5 », « × 2 »), et entre deux
 * parenthèses qui se multiplient (« (x + 3)(x + 3) »). Jamais au milieu
 * d'un nombre, ni dans une parenthèse. Chaque morceau dit s'il se COLLE au
 * précédent (sans espace) quand ils restent sur la même ligne.
 *
 * @returns {Array<{texte: string, colle: boolean}>}
 */
export function morceauxCoupables(texte) {
    const s = String(texte);
    const morceaux = [];
    let debut = 0, prof = 0, colle = false;
    const couper = (fin, suivantColle) => {
        const t = s.slice(debut, fin).trim();
        if (t) morceaux.push({ texte: t, colle });
        colle = suivantColle;
    };
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '(') {
            if (prof === 0 && i > 0 && s[i - 1] === ')') { couper(i, true); debut = i; }
            prof++;
        } else if (ch === ')') prof = Math.max(0, prof - 1);
        else if (ch === ' ' && prof === 0 && '+-−×÷='.includes(s[i + 1] || '') && s[i + 2] === ' ') {
            couper(i, false);
            debut = i + 1;
        }
    }
    couper(s.length, false);
    return morceaux;
}

/** Des morceaux remis sur une ligne, collés ou espacés comme dans le calcul. */
export const joindreMorceaux = (morceaux) =>
    morceaux.map((m, i) => (i === 0 || m.colle ? '' : ' ') + m.texte).join('');

/**
 * UN CALCUL SUR UNE CAISSE, EN UNE, DEUX OU TROIS LIGNES. Sa page écrivait
 * tout sur une ligne et baissait la police jusqu'à 7 px — puis laissait
 * déborder : MESURÉ sur sa page, « (−8) + (+12) » en 8 px au poste (cases de
 * 64 px), et en 7 px au téléphone, à cheval sur la caisse voisine.
 *
 * On essaie chaque façon de couper (`morceauxCoupables`) et l'on garde celle
 * qui laisse la plus GRANDE police, à largeur et hauteur de caisse données.
 * `mesurer(texte)` rend la largeur du texte pour une police de 1 px (le
 * moteur la lit sur son canevas ; une épreuve peut en donner une approchée).
 */
export function disposerSurLaCaisse(texte, { largeur, hauteur, mesurer, tailleMax = 40, interligne = 1.06, lignesMax = 3 }) {
    const morceaux = morceauxCoupables(texte);
    let meilleur = { lignes: [String(texte)], taille: 0 };
    const essayer = (lignes) => {
        const large = Math.max(...lignes.map((l) => mesurer(l)));
        const taille = Math.min(tailleMax, large > 0 ? largeur / large : tailleMax, hauteur / (lignes.length * interligne));
        // À taille égale, moins de lignes : un calcul se lit mieux d'un trait.
        if (taille > meilleur.taille + 0.25) meilleur = { lignes, taille };
    };
    const n = morceaux.length;
    for (let nb = 1; nb <= Math.min(lignesMax, n); nb++) {
        // Toutes les façons de poser nb − 1 coupures entre n morceaux.
        const coupures = (reste, depuis) => {
            if (reste === 0) return [[]];
            const out = [];
            for (let k = depuis; k <= n - reste; k++) for (const suite of coupures(reste - 1, k + 1)) out.push([k, ...suite]);
            return out;
        };
        for (const cps of coupures(nb - 1, 1)) {
            const bornes = [0, ...cps, n];
            const lignes = [];
            for (let b = 0; b < bornes.length - 1; b++) lignes.push(joindreMorceaux(morceaux.slice(bornes[b], bornes[b + 1])));
            essayer(lignes);
        }
    }
    return meilleur;
}

// ── LE HÉROS ET SA BOMBE ─────────────────────────────────────────────────────
//
// Rémy, 13 décembre : « quand on met une bombe et qu'on se déplace, ça
// bloque ». La bombe posée sous le héros le laisse sortir ; elle devient
// solide quand il l'a QUITTÉE. Le moteur la déclarait quittée dès que son
// centre s'était éloigné de 0,72 case — mais un héros de rayon 0,34 touche
// encore la case jusqu'à 0,84. Entre les deux, la bombe était solide ET sous
// lui : chaque pas le faisait « entrer » dedans, tous étaient refusés, et il
// restait figé jusqu'à l'explosion. On demande donc ce qu'on veut savoir : le
// cercle du héros touche-t-il encore la case ?

/** Le cercle (px, py, rayon) touche-t-il la case [c, c+1] × [r, r+1] ? */
export function chevaucheLaCase(px, py, rayon, c, r) {
    const x = Math.max(c, Math.min(px, c + 1));
    const y = Math.max(r, Math.min(py, r + 1));
    return (px - x) ** 2 + (py - y) ** 2 < rayon * rayon;
}

/**
 * LE PAS VERS LE DOIGT. Rémy : « ce serait bien que ça suive aussi le doigt ».
 *
 * L'arène est un quadrillage de couloirs : on avance sur UN axe à la fois, le
 * plus long d'abord ; le second sert de secours quand le premier est bouché
 * (`moteur` le demande). Sous `mort`, le doigt est sur le héros : on ne bouge
 * pas — sans quoi il tremblerait autour du point visé.
 */
export function pasVersLeDoigt(px, py, cx, cy, mort = 0.2) {
    const dx = cx - px, dy = cy - py;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    const surX = { vx: Math.sign(dx), vy: 0 }, surY = { vx: 0, vy: Math.sign(dy) };
    if (ax < mort && ay < mort) return { premier: null, second: null };
    if (ax >= ay) return { premier: surX, second: ay >= mort ? surY : null };
    return { premier: surY, second: ax >= mort ? surX : null };
}
