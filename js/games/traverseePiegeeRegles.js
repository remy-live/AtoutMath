// LA TRAVERSÉE PIÉGÉE — les règles mathématiques, sans écran.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Les banques de règles sont CELLES DE RÉMY (sa page « la_traversée_piégée »,
// jointe le 8 décembre, remarque 113), recopiées dans l'ordre et avec ses
// listes. Elles vivent ici, à part du moteur, pour deux raisons :
//
//   · ELLES SE VÉRIFIENT SANS NAVIGATEUR. tests/traverseePiegee.test.mjs
//     calcule chaque expression de chaque liste et exige que les « bonnes »
//     vérifient la règle et que les « pièges » ne la vérifient pas. C'est ainsi
//     que les erreurs ci-dessous ont été trouvées, et c'est ce qui empêchera
//     la suivante d'entrer.
//   · LE TIRAGE PREND UN GÉNÉRATEUR. Sa page tirait à `Math.random` ; une
//     épreuve a besoin de rejouer le même tirage.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE — Rémy, remarque 115 : « 2. Oui »,
// c'est-à-dire « je corrige toutes les erreurs relevées, selon la convention
// française : “supérieur à” au sens large, et 0 à la fois positif et
// négatif ». Chaque correction est dite à sa ligne :
//
//   1. « −2 − 1 » était un PIÈGE de « Égal à −3 » : il vaut −3.
//   2. « 24 − 8 ÷ 2 » était un PIÈGE de « Résultat = 20 » : il vaut 20.
//   3. « Supérieur à 10 » refusait 10, « 2 × 5 » et « 10,0 » : en France,
//      « supérieur à » est large. La règle dit maintenant « Strictement
//      supérieur à 10 », et les trois pièges — les plus intéressants — restent.
//   4. « 0 n'est ni positif ni négatif » : faux en France, où 0 est l'un et
//      l'autre. Les règles disaient déjà « (< 0) » et « (> 0) » ; elles
//      disent maintenant « strictement », et l'explication ne ment plus.
//   5. « 0 × (−7) » recevait « un nombre pair de facteurs négatifs donne un
//      produit positif » : il n'a qu'un facteur négatif, et il vaut 0.
//   6. « 5 × 4² » recevait « 1 ≤ a < 10 » : sa faute n'est pas a, c'est que
//      4² n'est pas une puissance de 10.
//   7. En 3e, « 1 » recevait « est divisible par un autre entier ». La 5e le
//      traitait déjà à part ; la 3e aussi, maintenant.
//   8. « Diviseur de 84 / 90 » était rangé sous « Nombres rationnels » ; il
//      rejoint les nombres premiers, sous « Premiers & diviseurs ».
//
// LE TEXTE RESTE DU TEXTE. Les fractions s'écrivent « 3/4 » et le moins « - »,
// comme Rémy les a tapés : c'est l'AFFICHAGE qui empile les fractions et pose
// le vrai signe moins (voir `ecrireMoins` ici, et le moteur).

/** Les quatre niveaux, dans l'ordre. */
export const NIVEAUX_TP = { '6e': '6ème', '5e': '5ème', '4e': '4ème', '3e': '3ème' };

/** Les notions de chaque niveau — celles du menu de sa page. */
export const NOTIONS_TP = {
    '6e': [
        { id: 'multiples', label: 'Multiples & tables' },
        { id: 'parite', label: 'Nombres pairs & impairs' },
        { id: 'diviseurs', label: 'Diviseurs' },
        { id: 'fractions', label: 'Fractions & décimaux' },
        { id: 'calculs', label: 'Calculs & comparaisons' }
    ],
    '5e': [
        { id: 'relatifs', label: 'Nombres relatifs' },
        { id: 'fractions5', label: 'Fractions égales & %' },
        { id: 'priorites', label: 'Priorités opératoires' },
        { id: 'premiers5', label: 'Nombres premiers' }
    ],
    '4e': [
        { id: 'produits_relatifs', label: 'Produits de relatifs' },
        { id: 'puissances', label: 'Puissances & scientifique' },
        { id: 'equations4', label: 'Équations du 1er degré' },
        { id: 'carres4', label: 'Carrés parfaits & fractions' }
    ],
    '3e': [
        { id: 'equations3', label: 'Équations x² = a' },
        // Correction 8 : les diviseurs de 84 et 90 viennent ici.
        { id: 'premiers3', label: 'Nombres premiers & diviseurs' },
        { id: 'fonctions', label: 'Images de fonctions' },
        { id: 'identites', label: 'Identités & calcul littéral' },
        { id: 'rationnels', label: 'Nombres rationnels' }
    ]
};

/**
 * LE VRAI SIGNE MOINS, À L'AFFICHAGE. U+2212, comme partout dans le logiciel
 * (voir js/core/maths/formule.js) : le trait d'union est plus court, plus bas,
 * et se lit comme une césure. On ne touche qu'au moins MATHÉMATIQUE — devant
 * un nombre, une lettre, une parenthèse, une racine, ou entre deux espaces —,
 * jamais à un mot composé.
 */
export function ecrireMoins(texte) {
    return String(texte == null ? '' : texte)
        .replace(/(^|[\s(×÷=+<>])-(?=[\d(x√π])/g, '$1−')
        .replace(/ - /g, ' − ');
}

/**
 * Une règle : son libellé, ses deux listes, son explication du piège, et la
 * compétence du logiciel qu'elle travaille.
 */
export function construireRegle(label, valides, pieges, expliquer, competence) {
    return {
        label, valides, pieges, competence,
        explain(expr) { return expliquer(expr); },
        sample(totalRafts, validCount, rng = Math.random) {
            const valids = melanger(valides, rng).slice(0, validCount);
            const traps = melanger(pieges, rng).slice(0, Math.max(0, totalRafts - validCount));
            return melanger([
                ...valids.map(expr => ({ expr, isValid: true })),
                ...traps.map(expr => ({ expr, isValid: false }))
            ], rng);
        }
    };
}

function melanger(arr, rng = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

const auHasard = (arr, rng = Math.random) => arr[Math.floor(rng() * arr.length)];

const R = construireRegle;

/**
 * LES BANQUES. Chaque entrée est une FABRIQUE (elle reçoit le générateur) :
 * certaines tirent un paramètre — la table, l'ensemble —, les autres rendent
 * toujours la même règle.
 */
export const BANQUES_TP = {
    '6e': {
        multiples: [
            (rng) => {
                const k = auHasard([3, 4, 6, 7, 8, 9], rng);
                const valids = [], traps = [];
                for (let n = 10; n <= 89; n++) (n % k === 0 ? valids : traps).push(String(n));
                return R(`Multiple de ${k}`, valids, traps,
                    (expr) => `« ${expr} » n’est pas dans la table de ${k} (le reste de la division par ${k} n’est pas nul).`,
                    'num.arith.decomposition');
            }
        ],
        parite: [
            () => R('Nombre pair',
                ['14', '28', '42', '60', '86', '12 + 8', '5 × 6', '37 + 3', '104'],
                ['13', '27', '35', '51', '79', '12 + 5', '7 × 3', '40 - 3', '91'],
                (expr) => `« ${expr} » est impair (il ne se termine pas par 0, 2, 4, 6 ou 8).`, 'num.parite'),
            () => R('Nombre impair',
                ['15', '23', '37', '49', '61', '85', '14 + 5', '7 × 3', '30 - 3'],
                ['14', '26', '38', '50', '64', '82', '13 + 7', '6 × 4', '42'],
                (expr) => `« ${expr} » est pair (il est divisible par 2).`, 'num.parite')
        ],
        diviseurs: [
            (rng) => {
                const s = auHasard([
                    { n: 24, v: ['1', '2', '3', '4', '6', '8', '12', '24'], t: ['5', '7', '9', '10', '14', '16', '18', '48'] },
                    { n: 36, v: ['1', '2', '3', '4', '6', '9', '12', '18', '36'], t: ['5', '7', '8', '10', '14', '15', '24', '72'] },
                    { n: 48, v: ['1', '2', '3', '4', '6', '8', '12', '16', '24', '48'], t: ['5', '7', '9', '10', '14', '18', '32', '96'] },
                    { n: 60, v: ['1', '2', '3', '4', '5', '6', '10', '12', '15', '20', '30'], t: ['7', '8', '9', '14', '16', '18', '24', '40', '120'] }
                ], rng);
                return R(`Diviseur de ${s.n}`, s.v, s.t,
                    (expr) => `« ${expr} » ne divise pas ${s.n} exactement.`, 'num.arith.decomposition');
            }
        ],
        fractions: [
            (rng) => {
                const s = auHasard([
                    { l: 'Égal à 1/2', v: ['0,5', '2/4', '3/6', '4/8', '5/10', '6/12', '50%', '1 - 1/2'], t: ['1,2', '2/3', '0,05', '3/5', '2/5', '1/3', '4/6', '0,2'] },
                    { l: 'Égal à 3/4', v: ['0,75', '6/8', '9/12', '12/16', '15/20', '75%', '1 - 1/4'], t: ['3,4', '4/3', '0,34', '2/3', '5/6', '6/10', '0,7'] },
                    { l: 'Égal à 1/4', v: ['0,25', '2/8', '3/12', '4/16', '5/20', '25%', '0,5 ÷ 2'], t: ['1,4', '0,4', '4/1', '1/2', '2/5', '0,025', '3/8'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `« ${expr} » n’est pas égal à ${s.l.replace('Égal à ', '')}.`, 'num.decimal.fraction');
            }
        ],
        calculs: [
            () => R('Nombre entier',
                ['7', '12/3', '15/5', '2,0', '18/2', '24/6', '4,5 + 0,5', '10/2', '21/7'],
                ['3,5', '1/2', '7/2', '0,4', '10/4', '5/2', '3,14', '9/2', '1,25'],
                (expr) => `« ${expr} » a une partie décimale non nulle, ce n’est pas un entier.`, 'num.decimal.fraction'),
            // Correction 3 : « strictement », et les trois pièges restent.
            () => R('Strictement supérieur à 10',
                ['10,5', '10,08', '21/2', '3 × 4', '15 - 4', '11', '10,1', '25/2'],
                ['10', '9,99', '19/2', '2 × 5', '10,0', '8,95', '3 × 3', '9,9'],
                (expr) => `« ${expr} » est inférieur ou égal à 10 : il faut strictement plus que 10.`, 'num.dec.compare'),
            (rng) => {
                const s = auHasard([
                    { l: 'Résultat = 24', v: ['3 × 8', '6 × 4', '12 × 2', '30 - 6', '48 ÷ 2', '19 + 5'], t: ['6 × 5', '7 × 4', '9 × 3', '8 × 4', '32 - 6', '50 ÷ 2'] },
                    { l: 'Résultat = 36', v: ['6 × 6', '9 × 4', '12 × 3', '40 - 4', '72 ÷ 2', '27 + 9'], t: ['8 × 4', '7 × 5', '9 × 3', '12 × 4', '42 - 8', '64 ÷ 2'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `Le calcul « ${expr} » ne donne pas ${s.l.replace('Résultat = ', '')}.`, 'num.calc.recherche');
            }
        ]
    },
    '5e': {
        relatifs: [
            // Correction 4 : 0 est à la fois positif et négatif.
            () => R('Strictement négatif (< 0)',
                ['-4', '-7 + 2', '4 - 9', '-2 × 3', '-12 ÷ 4', '-5 - 2', '3 - 8', '-1,5'],
                ['0', '-4 + 7', '8 - 5', '5 - 5', '-2 + 6', '4', '9 - 3', '-1 + 1'],
                (expr) => `« ${expr} » vaut 0 ou plus : il n’est pas strictement négatif.`, 'num.relatifs.somme'),
            () => R('Strictement positif (> 0)',
                ['5', '-3 + 8', '7 - 2', '10 - 6', '-1 + 4', '0,5', '12 - 9', '-2 + 9'],
                ['0', '-5', '3 - 7', '-8 + 3', '-4 - 1', '2 - 2', '-6', '-0,5'],
                (expr) => `« ${expr} » vaut 0 ou moins : il n’est pas strictement positif.`, 'num.relatifs.somme'),
            (rng) => {
                const s = auHasard([
                    { l: 'Égal à -4', v: ['-4', '-7 + 3', '2 - 6', '-1 - 3', '-8 + 4', '5 - 9'], t: ['4', '-7 - 3', '6 - 2', '-2 - 6', '-3 + 1', '0', '-5 + 2'] },
                    // Correction 1 : « -2 - 1 » vaut -3 ; le piège devient « -2 + 1 ».
                    { l: 'Égal à -3', v: ['-3', '-8 + 5', '4 - 7', '-1 - 2', '-9 + 6', '2 - 5'], t: ['3', '-8 - 5', '7 - 4', '-2 + 1', '-4 + 2', '0', '-6 + 2'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `« ${expr} » n’est pas égal à ${s.l.replace('Égal à ', '')}.`, 'num.relatifs.somme');
            }
        ],
        fractions5: [
            (rng) => {
                const s = auHasard([
                    { l: 'Fraction = 2/3', v: ['4/6', '6/9', '8/12', '10/15', '14/21', '20/30'], t: ['3/2', '2,3', '4/9', '3/4', '5/6', '6/8', '12/15'] },
                    { l: 'Fraction = 3/5', v: ['6/10', '9/15', '12/20', '15/25', '0,6', '60%'], t: ['5/3', '3,5', '6/15', '2/3', '3/4', '9/10', '0,35'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `« ${expr} » n’est pas égal à ${s.l.replace('Fraction = ', '')}.`, 'num.frac.equivalentes');
            },
            () => R('Égal à 25%',
                ['1/4', '0,25', '25/100', '5/20', '3/12', '2/8'],
                ['2,5', '1/25', '0,025', '2/5', '1/5', '0,5', '25'],
                (expr) => `« ${expr} » ne vaut pas 25% (soit 0,25 ou 1/4).`, 'num.frac.equivalentes')
        ],
        priorites: [
            (rng) => {
                const s = auHasard([
                    { l: 'Priorités : Résultat = 14', v: ['2 + 3 × 4', '20 - 2 × 3', '2 × (4 + 3)', '18 - 8 ÷ 2', '4 × 3 + 2'], t: ['(2 + 3) × 4', '2 + 3 × 3', '20 - 3 × 3', '2 × 4 + 3', '10 + 2 × 3', '28 ÷ 2 + 1'] },
                    // Correction 2 : « 24 - 8 ÷ 2 » vaut 20 ; le piège devient « 24 - 8 ÷ 4 ».
                    { l: 'Priorités : Résultat = 20', v: ['(2 + 3) × 4', '2 + 3 × 6', '30 - 2 × 5', '4 × (8 - 3)', '16 + 8 ÷ 2'], t: ['2 + 3 × 4', '30 - 3 × 4', '4 × 8 - 3', '2 × 5 + 5', '24 - 8 ÷ 4', '5 × 3 + 2'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `En respectant les priorités (parenthèses puis ×/÷), « ${expr} » ne vaut pas ${s.l.slice(-2)}.`, 'num.prio');
            }
        ],
        premiers5: [
            () => R('Nombre premier',
                ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29', '31'],
                ['1', '4', '9', '15', '21', '25', '27', '33', '35', '39', '49'],
                (expr) => expr === '1'
                    ? '1 n’est pas premier (un nombre premier a exactement deux diviseurs distincts).'
                    : `« ${expr} » a d’autres diviseurs que 1 et lui-même.`, 'num.arith.decomposition')
        ]
    },
    '4e': {
        produits_relatifs: [
            // Correction 5 : un facteur nul a sa propre explication.
            () => R('Produit strictement négatif (< 0)',
                ['(-3) × 4', '5 × (-2)', '(-6) × 3', '(-1) × 7', '(-2) × (-3) × (-4)', '8 × (-0,5)'],
                ['(-3) × (-4)', '(-2) × (-5)', '0 × (-7)', '(-1) × (-1)', '(-2) × 3 × (-4)', '6 × 2'],
                (expr) => (/(^|[^\d,])0 ×/.test(expr)
                    ? `« ${expr} » vaut 0 : un produit dont un facteur est nul est nul, il n’est pas strictement négatif.`
                    : `Le produit « ${expr} » est positif (un nombre pair de facteurs négatifs donne un produit positif).`),
                'num.relatifs.produit')
        ],
        puissances: [
            () => R('Puissance de 2',
                ['1', '2', '4', '8', '16', '32', '64', '2³', '2⁴', '2⁵', '2⁰'],
                ['6', '10', '12', '18', '20', '24', '36', '3²', '10²', '48'],
                (expr) => `« ${expr} » ne peut pas s’écrire sous la forme 2ⁿ avec n entier.`, 'num.puissances.regles'),
            () => R('Égal à 10³',
                ['1 000', '10 × 10²', '10⁵ ÷ 10²', '10⁴ × 10⁻¹', '100 × 10'],
                ['30', '100', '10 000', '0,001', '10⁵', '300', '10² + 10'],
                (expr) => `10³ vaut 1 000 : « ${expr} » n’est pas égal à 1 000.`, 'num.puissances.dix'),
            // Correction 6 : « 5 × 4² » n'est pas de la forme a × 10ⁿ.
            () => R('Écriture scientifique',
                ['3,2 × 10⁴', '7 × 10⁻³', '1,05 × 10²', '9,8 × 10⁵', '4 × 10⁰', '6,1 × 10⁻¹'],
                ['32 × 10³', '0,45 × 10⁴', '10,2 × 10²', '5 × 4²', '12 × 10⁻²', '0,8 × 10³'],
                (expr) => (/× 10/.test(expr)
                    ? 'En écriture scientifique a × 10ⁿ, le nombre a doit vérifier 1 ≤ a < 10.'
                    : `« ${expr} » n’est pas de la forme a × 10ⁿ : la puissance doit être une puissance de 10.`),
                'num.puissances.scientifique')
        ],
        equations4: [
            (rng) => {
                const s = auHasard([
                    { l: 'Solution de 2x + 3 = 11', v: ['4', '8/2', '1 + 3', '16/4'], t: ['-4', '7', '14', '2', '5', '3', '8'] },
                    { l: 'Solution de 3x - 4 = 11', v: ['5', '15/3', '2 + 3', '10/2'], t: ['-5', '7/3', '15', '3', '4', '2', '6'] },
                    { l: 'Solution de 4x + 1 = 9', v: ['2', '8/4', '6/3', '1 + 1'], t: ['-2', '2,5', '8', '4', '3', '1', '10'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `Pour x = ${expr}, l’égalité n’est pas vérifiée.`, 'alg.equation.tester');
            }
        ],
        carres4: [
            () => R('Égal à 3/4',
                ['1/2 + 1/4', '1 - 1/4', '3/2 × 1/2', '(-3)/(-4)', '6/8', '0,75'],
                ['2/3', '3/2', '-3/4', '4/6', '1/2 + 1/2', '3/8', '0,34'],
                (expr) => `« ${expr} » n’est pas égal à 3/4 (0,75).`, 'nb.fractions.calculer'),
            () => R('Carré parfait',
                ['1', '4', '9', '16', '25', '36', '49', '64', '81', '100', '121', '144'],
                ['2', '8', '12', '18', '20', '24', '32', '48', '50', '72', '-9', '-16'],
                (expr) => `« ${expr} » n’est pas le carré d’un nombre entier.`, 'nb.racines.calculer')
        ]
    },
    '3e': {
        equations3: [
            (rng) => {
                const s = auHasard([
                    { l: 'Solution de x² = 36', v: ['6', '-6', '√36', '-√36', '12/2'], t: ['18', '-18', '36', '0', '3', '12', '9'] },
                    { l: 'Solution de x² = 49', v: ['7', '-7', '√49', '-√49', '14/2'], t: ['24,5', '49', '-49', '0', '14', '6', '8'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    () => 'L’équation x² = a admet deux solutions opposées : √a et -√a.', 'alg.equation.tester');
            }
        ],
        premiers3: [
            // Correction 7 : « 1 » a sa propre explication, comme en 5e.
            () => R('Nombre premier',
                ['13', '17', '19', '23', '29', '31', '37', '41', '43', '47', '53', '59', '61', '67', '71', '73', '79', '83', '89', '97'],
                ['1', '21', '27', '33', '39', '49', '51', '57', '63', '69', '77', '81', '87', '91', '93', '95'],
                (expr) => (expr === '1'
                    ? '1 n’est pas premier (un nombre premier a exactement deux diviseurs distincts).'
                    : `Attention, « ${expr} » est divisible par un autre entier (ex. 51 = 3×17, 57 = 3×19, 91 = 7×13).`),
                'num.arith.decomposition'),
            // Correction 8 : venus de « Nombres rationnels ».
            (rng) => {
                const s = auHasard([
                    { l: 'Diviseur de 84', v: ['1', '2', '3', '4', '6', '7', '12', '14', '21', '28', '42', '84'], t: ['5', '8', '9', '16', '18', '24', '32', '36', '48', '168'] },
                    { l: 'Diviseur de 90', v: ['1', '2', '3', '5', '6', '9', '10', '15', '18', '30', '45', '90'], t: ['4', '7', '8', '12', '20', '25', '35', '40', '60', '180'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `« ${expr} » ne divise pas exactement ${s.l.replace('Diviseur de ', '')}.`, 'num.arith.decomposition');
            }
        ],
        fonctions: [
            (rng) => {
                const s = auHasard([
                    { l: 'Image de 3 par f(x) = 2x - 1', v: ['5', '10/2', '2 + 3'], t: ['2', '-1', '7', '6', '4', '3', '8'] },
                    { l: 'Image de 2 par f(x) = x² + 3', v: ['7', '14/2', '4 + 3'], t: ['5', '8', '3', '9', '11', '2', '25'] },
                    { l: 'Image de -2 par f(x) = 3x + 1', v: ['-5', '-10/2', '-6 + 1'], t: ['7', '-7', '5', '-1', '1', '-4', '6'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `« ${expr} » ne correspond pas à l’image calculée en remplaçant x.`, 'alg.fonction.image');
            }
        ],
        identites: [
            (rng) => {
                const s = auHasard([
                    { l: 'Égal à (x + 3)²', v: ['x² + 6x + 9', '9 + 6x + x²', '(x + 3)(x + 3)'], t: ['x² + 9', 'x² + 3x + 9', 'x² + 6x + 6', '2x + 6', 'x² - 6x + 9', 'x² + 9x + 6'] },
                    { l: 'Égal à (x - 4)²', v: ['x² - 8x + 16', '16 - 8x + x²', '(x - 4)(x - 4)'], t: ['x² - 16', 'x² + 16', 'x² - 4x + 16', 'x² - 8x - 16', '2x - 8', 'x² + 8x + 16'] },
                    { l: 'Égal à (x + 5)(x - 5)', v: ['x² - 25', '-25 + x²'], t: ['x² + 25', 'x² - 10', 'x² - 10x - 25', '2x - 25', 'x² - 5', 'x² + 10x - 25'] }
                ], rng);
                return R(s.l, s.v, s.t,
                    (expr) => `« ${expr} » ne correspond pas au développement de l’identité remarquable.`, 'lit.developper.double');
            },
            () => R('Égal à 4x - (2x - 3)',
                ['2x + 3', '3 + 2x', '2x + 6/2'],
                ['2x - 3', '6x - 3', '6x + 3', '2x + 1', 'x + 3', '-2x + 3'],
                () => 'Devant -(2x - 3), le signe « - » change les signes à l’intérieur : 4x - 2x + 3 = 2x + 3.', 'lit.developper.simple')
        ],
        rationnels: [
            () => R('Nombre rationnel',
                ['3/7', '-2,5', '√16', '1/3', '-4', '√25/2', '0,125', '7/9'],
                ['π', '√2', '√3', '√5', '√7', 'π/2', '√10', '√11'],
                (expr) => `« ${expr} » est un nombre irrationnel : il ne peut pas s’écrire comme un quotient de deux entiers.`,
                'nb.ensembles.appartenance')
        ]
    }
};

/**
 * Une règle tirée pour ce niveau et cette notion (« all » : toutes).
 *
 * « TOUTES LES NOTIONS » TIRE UNE FABRIQUE, comme sa page — chaque fabrique a
 * donc le même poids, et une notion qui en a trois revient trois fois plus
 * souvent qu'une notion qui n'en a qu'une. C'est son choix ; il est noté ici
 * pour qu'on ne le prenne pas pour un défaut.
 */
export function tirerUneRegle(niveau, notion = 'all', rng = Math.random) {
    const banque = BANQUES_TP[niveau] || BANQUES_TP['6e'];
    if (notion && notion !== 'all' && banque[notion] && banque[notion].length) {
        return auHasard(banque[notion], rng)(rng);
    }
    return auHasard(Object.values(banque).flat(), rng)(rng);
}

/** Les compétences qu'un niveau peut faire travailler (pour le catalogue). */
export function competencesDuNiveau(niveau) {
    const out = new Set();
    for (const fabriques of Object.values(BANQUES_TP[niveau] || {})) {
        for (const f of fabriques) out.add(f(() => 0).competence);
    }
    return [...out];
}
