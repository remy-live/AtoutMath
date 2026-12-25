// LES PROBLÈMES À QUESTIONS ENCHAÎNÉES — sept histoires, quatre questions chacune.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// D'OÙ ÇA VIENT. À « comment améliorer le logiciel », la mesure répondait : sur
// 346 exercices, huit portaient sur des problèmes, et aucun n'enchaînait ses
// questions comme au brevet. Rémy : « propose des exercices pour le 2 », puis,
// sur les sept proposés, « 1 oui ». Les cinq premiers viennent du jeu en équipe
// (`equipe/js/problemes.js`), réécrits pour un élève seul ; les deux derniers
// sont neufs, pour Thalès et le calcul littéral.
//
// CE QU'EST UN PROBLÈME, ICI :
//   · `tirer(rng)`    des nombres propres, retirés tant qu'ils ne le sont pas ;
//   · `enonce(d)`     l'histoire, en phrases courtes. ELLE CONTIENT DES DONNÉES
//                     QUI NE SERVENT À RIEN : trier est la moitié du travail, et
//                     un énoncé où tout sert se résout en combinant tout ;
//   · `questions(d)`  quatre questions, chacune bâtie sur la précédente.
//
// UNE QUESTION PORTE : `t` ce qu'on demande, `u` l'unité, `v` la réponse, `nom`
// la ligne qu'elle laisse dans « Ce que tu sais déjà », `calc` le calcul du
// corrigé, `phrase` la réponse rédigée, `aides` les indices (le premier ne donne
// jamais l'opération), `pieges` les fausses routes et ce qu'on en dit.
//
// UNE ERREUR AU DÉBUT NE GÂCHE PAS LA SUITE. C'est la règle qu'on a promise à
// Rémy : après la correction, la question suivante repart du BON résultat. Au
// brevet non plus, on ne perd pas quatre fois les points de la première erreur.
//
// Tout ce fichier est pur : aucune dépendance au DOM, il se teste sous Node.

export const PAR_PROBLEME = 4;

const rond = (n) => Math.round(n * 100) / 100;
const deuxDecimales = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

/** Un nombre à la française, deux décimales au plus : 2,58 et 3 600. */
export function fr(n) {
    const [ent, dec] = String(Math.abs(rond(n))).split('.');
    return (n < 0 ? '−' : '') + ent.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (dec ? ',' + dec : '');
}

/** Un prix garde ses centimes : 24,30 et non 24,3 ; mais 24 reste 24. */
export function euros(n) {
    const r = rond(n);
    return Number.isInteger(r) ? fr(r) : fr(Math.trunc(r)) + ',' + r.toFixed(2).split('.')[1];
}

/** Une valeur et son unité, collées par une espace qui ne se coupe pas. */
export const avecUnite = (v, u) => `${u === '€' ? euros(v) : fr(v)}${u ? '\u00a0' + u : ''}`;

/** On retire jusqu'à ce que les nombres conviennent — jamais plus de 400 fois. */
function tirerTantQue(faire, convient) {
    let d;
    for (let i = 0; i < 400; i++) {
        d = faire();
        if (convient(d)) return d;
    }
    return d;
}

// ── 1. LA CHAMBRE À REPEINDRE ──────────────────────────────────────────────

const chambre = {
    id: 'chambre', titre: 'La chambre à repeindre', niveau: '4ème', theme: 'aires, pourcentage, prix',
    tirer: (r) => tirerTantQue(() => {
        const d = {
            L: r.pick([4, 5, 6]), l: r.pick([3, 4]), h: 2.5, porte: 2,
            fen: r.pick([1, 1.5, 2, 3]), couvre: r.pick([10, 12, 14, 15]),
            prix: r.pick([20, 24, 28, 30, 32, 36]), remise: r.pick([10, 20, 25])
        };
        d.murs = 2 * (d.L + d.l) * d.h;
        d.net = d.murs - d.porte - d.fen;
        d.pots = Math.ceil(d.net / d.couvre);
        d.total = rond(d.pots * d.prix * (1 - d.remise / 100));
        return d;
        // LE NOMBRE DE POTS NE TOMBE JAMAIS JUSTE : arrondir au-dessus est ce que
        // la question 3 travaille.
    }, (d) => d.L !== d.l && d.pots >= 2 && d.pots <= 5
        && d.net % d.couvre > 0.5 && d.couvre - (d.net % d.couvre) > 0.5
        && deuxDecimales(d.pots * d.prix * (1 - d.remise / 100))),
    enonce: (d) => [
        'Zoé repeint les quatre murs de sa chambre, en une seule couche.',
        `La chambre mesure ${fr(d.L)} m sur ${fr(d.l)} m, et les murs sont hauts de 2,50 m.`,
        `La porte mesure ${fr(d.porte)} m², la fenêtre ${fr(d.fen)} m² et le tapis 3 m². La peinture sèche en 6 heures.`,
        `Un pot couvre ${fr(d.couvre)} m² et coûte ${fr(d.prix)} €. À la caisse, il y a ${d.remise} % de remise.`
    ],
    questions: (d) => [
        {
            t: 'Quelle est l\'aire totale des quatre murs, porte et fenêtre comprises ?',
            u: 'm²', v: d.murs, nom: 'Les quatre murs', skill: 'mes.aire.rectangle',
            calc: `2 × (${fr(d.L)} + ${fr(d.l)}) × 2,5`, phrase: `Les quatre murs mesurent ${fr(d.murs)} m².`,
            aides: ['Déplie les quatre murs côte à côte : quel grand rectangle obtiens-tu ?',
                `Ce rectangle est haut de 2,50 m, et long comme le tour de la chambre : 2 × (${fr(d.L)} + ${fr(d.l)}).`],
            pieges: [
                { v: d.L * d.l * 2.5, m: 'Ça, c\'est un volume. On cherche l\'aire de quatre rectangles.' },
                { v: d.L * d.l, m: 'Ça, c\'est l\'aire du sol.' },
                { v: (d.L + d.l) * 2.5, m: 'Il y a quatre murs, tu n\'en as compté que deux.' }
            ]
        },
        {
            t: 'On ne peint ni la porte ni la fenêtre. Quelle aire faut-il peindre ?',
            u: 'm²', v: d.net, nom: 'À peindre', skill: 'num.probleme.enchaine',
            calc: `${fr(d.murs)} − ${fr(d.porte)} − ${fr(d.fen)}`, phrase: `Il faut peindre ${fr(d.net)} m².`,
            aides: ['Pars de l\'aire des quatre murs, et enlève ce qu\'on ne peint pas.',
                `Pose le calcul : ${fr(d.murs)} − ${fr(d.porte)} − ${fr(d.fen)}.`],
            pieges: [
                { v: d.murs - d.porte, m: 'Et la fenêtre ?' },
                { v: d.murs - d.fen, m: 'Et la porte ?' },
                { v: d.murs - d.porte - d.fen - 3, m: 'Le tapis est par terre : il ne gêne pas les murs.' },
                { v: d.murs + d.porte + d.fen, m: 'On enlève la porte et la fenêtre, on ne les ajoute pas.' }
            ]
        },
        {
            t: 'Combien de pots Zoé doit-elle acheter ?',
            u: 'pots', v: d.pots, nom: 'À acheter', skill: 'num.probleme.division',
            calc: `${fr(d.net)} ÷ ${fr(d.couvre)} ≈ ${fr(d.net / d.couvre)}`,
            phrase: `Il faut ${d.pots} pots : avec ${d.pots - 1}, il manquerait de la peinture.`,
            aides: ['Combien de fois l\'aire d\'un pot rentre-t-elle dans l\'aire à peindre ?',
                `${fr(d.net)} ÷ ${fr(d.couvre)} ne tombe pas juste. Et on n'achète que des pots entiers.`],
            pieges: [
                { v: rond(d.net / d.couvre), m: 'On n\'achète pas un morceau de pot.' },
                { v: d.pots - 1, m: `Avec ${d.pots - 1} pot${d.pots > 2 ? 's' : ''}, il manquera de la peinture.` },
                { v: d.pots + 1, m: 'C\'est un pot de trop.' }
            ]
        },
        {
            t: 'Combien paiera-t-elle, une fois la remise déduite ?',
            u: '€', v: d.total, nom: 'À payer', skill: 'num.pourcentage.variation',
            calc: `${d.pots} × ${fr(d.prix)} × ${fr(1 - d.remise / 100)}`, phrase: `Zoé paiera ${euros(d.total)} €.`,
            aides: [`Combien coûtent les ${d.pots} pots, avant la remise ?`,
                `Enlever ${d.remise} %, c'est garder ${100 - d.remise} % : on multiplie par ${fr(1 - d.remise / 100)}.`],
            pieges: [
                { v: d.pots * d.prix, m: 'Tu as oublié la remise.' },
                { v: d.pots * d.prix * d.remise / 100, m: 'Ça, c\'est le montant de la remise, pas ce qu\'elle paie.' },
                { v: d.pots * d.prix - d.remise, m: `La remise est de ${d.remise} %, pas de ${d.remise} €.` },
                { v: d.prix * (1 - d.remise / 100), m: 'Ça, c\'est le prix d\'un seul pot.' }
            ]
        }
    ]
};

// ── 2. LA CUVE DU JARDIN ───────────────────────────────────────────────────

const cuve = {
    id: 'cuve', titre: 'La cuve du jardin', niveau: '4ème', theme: 'volume, litres, débit',
    tirer: (r) => tirerTantQue(() => {
        const d = {
            L: r.pick([2, 2.5, 3]), l: r.pick([1, 1.5, 2]), e: r.pick([0.8, 1, 1.2, 1.5]),
            ra: r.pick([12, 15, 18, 20, 24]), rb: r.pick([16, 20, 25, 30, 36]), prix: r.pick([3.5, 4, 4.5, 5])
        };
        d.vol = rond(d.L * d.l * d.e);
        d.litres = Math.round(d.vol * 1000);
        d.minutes = d.litres / (d.ra + d.rb);
        d.cout = rond(d.vol * d.prix);
        return d;
    }, (d) => d.L !== d.l && deuxDecimales(d.L * d.l * d.e) && Number.isInteger(d.minutes)
        && d.minutes >= 40 && d.minutes <= 240 && d.ra !== d.rb && deuxDecimales(d.vol * d.prix)),
    enonce: (d) => [
        'Au jardin du collège, une cuve a la forme d\'un pavé droit. Elle est haute de 1,80 m et pèse 120 kg à vide.',
        `Son fond mesure ${fr(d.L)} m sur ${fr(d.l)} m. On veut de l'eau jusqu'à ${euros(d.e)} m de haut, pas plus.`,
        `Le robinet bleu verse ${d.ra} L par minute, le rouge ${d.rb} L par minute.`,
        `L'eau coûte ${euros(d.prix)} € le m³. Le tuyau a coûté 18 €.`
    ],
    questions: (d) => [
        {
            t: 'Quel volume d\'eau faut-il, en m³ ?',
            u: 'm³', v: d.vol, nom: 'Le volume d\'eau', skill: 'mes.volume.pave',
            calc: `${fr(d.L)} × ${fr(d.l)} × ${fr(d.e)}`, phrase: `Il faut ${fr(d.vol)} m³ d'eau.`,
            aides: ['L\'eau forme elle aussi un pavé droit. Quelles sont ses trois dimensions ?',
                'Longueur × largeur × hauteur de l\'EAU — pas celle de la cuve.'],
            pieges: [
                { v: d.L * d.l * 1.8, m: 'On ne remplit pas la cuve jusqu\'en haut.' },
                { v: d.L * d.l, m: 'Ça, c\'est l\'aire du fond.' },
                { v: d.L + d.l + d.e, m: 'Un volume se multiplie, il ne s\'additionne pas.' }
            ]
        },
        {
            t: 'Combien de litres d\'eau cela fait-il ?',
            u: 'L', v: d.litres, nom: 'En litres', skill: 'mes.volume.contenance',
            calc: `${fr(d.vol)} × 1 000`, phrase: `Cela fait ${fr(d.litres)} litres.`,
            aides: ['Imagine un cube de 1 m de côté : combien de litres contient-il ?', '1 m³ = 1 000 L.'],
            pieges: [
                { v: d.vol * 100, m: 'Dans 1 m³, il y a plus de 100 litres.' },
                { v: d.vol * 10, m: 'Dans 1 m³, il y a bien plus de 10 litres.' },
                { v: d.vol, m: 'Le nombre change : dans 1 m³, il y a beaucoup de litres.' }
            ]
        },
        {
            t: 'On ouvre les deux robinets ensemble. En combien de minutes l\'eau arrive-t-elle au bon niveau ?',
            u: 'min', v: d.minutes, nom: 'Le remplissage', skill: 'mes.grandeurs.composees',
            calc: `${fr(d.litres)} ÷ (${d.ra} + ${d.rb})`, phrase: `L'eau est au bon niveau en ${fr(d.minutes)} minutes.`,
            aides: ['En UNE minute, combien de litres arrivent en tout ?',
                `En une minute, il arrive ${d.ra} + ${d.rb} = ${d.ra + d.rb} litres.`],
            pieges: [
                { v: rond(d.litres / d.ra), m: 'Les deux robinets coulent en même temps.' },
                { v: rond(d.litres / d.rb), m: 'Les deux robinets coulent en même temps.' },
                { v: rond(d.litres / d.ra + d.litres / d.rb), m: 'À deux robinets, on va plus vite, pas moins vite.' }
            ]
        },
        {
            t: 'Combien coûte cette eau ?',
            u: '€', v: d.cout, nom: 'Le prix de l\'eau', skill: 'num.probleme.proportion',
            calc: `${fr(d.vol)} × ${euros(d.prix)}`, phrase: `Cette eau coûte ${euros(d.cout)} €.`,
            aides: ['Le prix est donné pour 1 m³. Combien de m³ as-tu ?', `${fr(d.vol)} m³ à ${euros(d.prix)} € chacun.`],
            pieges: [
                { v: d.litres * d.prix, m: 'Le prix est celui de 1 m³, pas celui de 1 litre.' },
                { v: d.vol * d.prix + 18, m: 'On demande le prix de l\'eau, pas celui du tuyau.' }
            ]
        }
    ]
};

// ── 3. LA ROUTE DU LAC ─────────────────────────────────────────────────────

const trajet = {
    id: 'trajet', titre: 'La route du lac', niveau: '4ème', theme: 'vitesse, durée, consommation',
    tirer: (r) => tirerTantQue(() => {
        const [v1, d1] = r.pick([[120, 140], [120, 160], [120, 180], [120, 200], [110, 165], [110, 220], [130, 195], [100, 150]]);
        const [v2, d2] = r.pick([[60, 30], [60, 40], [60, 45], [80, 20], [80, 40], [80, 60], [50, 25], [50, 40]]);
        const d = { v1, d1, v2, d2, pause: r.pick([15, 20, 25, 30]), conso: r.pick([5, 6, 8]), litre: r.pick([1.7, 1.8, 1.9]) };
        d.t1 = rond(d1 / v1 * 60);
        d.t2 = rond(d2 / v2 * 60);
        d.duree = d.t1 + d.t2 + d.pause;
        d.essence = rond((d1 + d2) * d.conso / 100);
        d.cout = rond(d.essence * d.litre);
        return d;
    }, (d) => Number.isInteger(d.t1) && Number.isInteger(d.t2)
        && deuxDecimales((d.d1 + d.d2) * d.conso / 100) && deuxDecimales(d.essence * d.litre)),
    enonce: (d) => [
        'La famille de Sami part au lac. Dans la voiture, le film dure 95 minutes.',
        `D'abord ${d.d1} km d'autoroute, à ${d.v1} km/h. Puis une pause de ${d.pause} minutes.`,
        `Enfin ${d.d2} km de petite route, à ${d.v2} km/h.`,
        `La voiture consomme ${d.conso} L pour 100 km, et son réservoir contient 50 L. Un litre coûte ${euros(d.litre)} €.`
    ],
    questions: (d) => [
        {
            t: 'Combien de minutes passent-ils sur l\'autoroute ?',
            u: 'min', v: d.t1, nom: 'Sur l\'autoroute', skill: 'mes.vitesse',
            calc: `${d.d1} ÷ ${d.v1} × 60`, phrase: `Ils passent ${fr(d.t1)} minutes sur l'autoroute.`,
            aides: [`${d.v1} km/h : que veut dire ce nombre ?`, `En 60 minutes, ils font ${d.v1} km. Combien pour ${d.d1} km ?`],
            pieges: [
                { v: rond(d.d1 / d.v1), m: 'Ça, c\'est en heures. On demande des minutes.' },
                { v: rond(d.v1 / d.d1 * 60), m: 'La division est à l\'envers : c\'est la distance qu\'on partage.' }
            ]
        },
        {
            t: 'Combien de minutes dure le voyage en tout, pause comprise ?',
            u: 'min', v: d.duree, nom: 'Le voyage', skill: 'mes.duree.calcul',
            calc: `${fr(d.t1)} + ${d.pause} + ${d.d2} ÷ ${d.v2} × 60`, phrase: `Le voyage dure ${fr(d.duree)} minutes.`,
            aides: ['Trois morceaux à ajouter : l\'autoroute, la pause et la petite route.',
                `La petite route : ${d.d2} ÷ ${d.v2} × 60 = ${fr(d.t2)} minutes.`],
            pieges: [
                { v: d.t1 + d.t2, m: 'Et la pause ?' },
                { v: d.t1 + d.pause, m: 'Et la petite route ?' },
                { v: d.t1 + d.d2 + d.pause, m: `${d.d2}, ce sont des kilomètres, pas des minutes.` }
            ]
        },
        {
            t: 'Combien de litres d\'essence faut-il pour tout le trajet ?',
            u: 'L', v: d.essence, nom: 'L\'essence', skill: 'num.probleme.proportion',
            calc: `(${d.d1} + ${d.d2}) × ${d.conso} ÷ 100`, phrase: `Il faut ${fr(d.essence)} litres d'essence.`,
            aides: ['Combien de kilomètres font-ils en tout ?', `${d.d1 + d.d2} km : combien de fois 100 km ?`],
            pieges: [
                { v: rond(d.d1 * d.conso / 100), m: 'Tu as oublié la petite route.' },
                { v: (d.d1 + d.d2) * d.conso, m: `${d.conso} L, c'est pour 100 km, pas pour 1 km.` },
                { v: rond((d.d1 + d.d2) / d.conso), m: 'Plus on roule, plus on consomme : ce n\'est pas une division par la consommation.' }
            ]
        },
        {
            t: 'Combien coûtera l\'essence ?',
            u: '€', v: d.cout, nom: 'Le prix de l\'essence', skill: 'num.probleme.proportion',
            calc: `${fr(d.essence)} × ${euros(d.litre)}`, phrase: `L'essence coûtera ${euros(d.cout)} €.`,
            aides: ['Tu connais le nombre de litres. Que vaut un litre ?', `${fr(d.essence)} litres à ${euros(d.litre)} € chacun.`],
            pieges: [
                { v: rond(50 * d.litre), m: 'Ça, c\'est le prix d\'un plein. Ils n\'en consomment pas autant.' },
                { v: rond((d.d1 + d.d2) * d.litre), m: 'Ça, c\'est le prix si chaque kilomètre coûtait un litre.' }
            ]
        }
    ]
};

// ── 4. L'ENQUÊTE SUR LES ÉCRANS ────────────────────────────────────────────

const DUREES = [1, 2, 3, 5];
const ecrans = {
    id: 'ecrans', titre: 'L\'enquête sur les écrans', niveau: '4ème', theme: 'moyenne et pourcentages',
    tirer: (r) => tirerTantQue(() => {
        const N = r.pick([20, 25]);
        const e = [r.pick([4, 5, 6, 7]), r.pick([6, 7, 8, 9]), r.pick([3, 4, 5, 6])];
        e.push(N - e[0] - e[1] - e[2]);
        const d = { N, e, college: r.pick([300, 400, 500, 600]) };
        d.heures = e.reduce((s, x, i) => s + x * DUREES[i], 0);
        d.moy = rond(d.heures / N);
        d.trop = e[2] + e[3];
        d.pct = rond(d.trop / N * 100);
        d.nbCollege = rond(d.college * d.pct / 100);
        return d;
    }, (d) => d.e[3] >= 1 && d.e[3] <= 5 && new Set(d.e).size === 4
        && d.pct !== 50 && Number.isInteger(d.nbCollege) && d.moy !== 2.75),
    enonce: (d) => [
        'Pendant 3 jours, des élèves ont noté leur temps d\'écran. Le plus jeune a 11 ans.',
        `${DUREES.map((h, i) => `${d.e[i]}\u00a0élève${d.e[i] > 1 ? 's' : ''}\u00a0: ${h}\u00a0h par jour`).join('\u00a0; ')}.`,
        'Le médecin conseille de ne pas dépasser 2 h par jour.',
        `Dans tout le collège, il y a ${d.college} élèves. Un épisode de série dure 40 minutes.`
    ],
    questions: (d) => {
        const total = DUREES.map((h, i) => `${d.e[i]} × ${h}`).join(' + ');
        return [
            {
                t: 'Combien d\'élèves ont répondu à l\'enquête ?',
                u: 'élèves', v: d.N, nom: 'Ont répondu', skill: 'don.stat.lire',
                calc: d.e.join(' + '), phrase: `${d.N} élèves ont répondu.`,
                aides: ['Qu\'est-ce qui compte des élèves, et qu\'est-ce qui compte des heures ?', 'Ajoute les quatre groupes d\'élèves.'],
                pieges: [
                    { v: d.e[0] + d.e[1] + d.e[2], m: 'Il manque un groupe d\'élèves.' },
                    { v: 11, m: 'Tu as ajouté des heures. On compte des élèves.' },
                    { v: d.college, m: 'Ça, c\'est tout le collège. Combien ont répondu ?' },
                    { v: 4, m: 'Ça, c\'est le nombre de groupes.' }
                ]
            },
            {
                t: 'Quel est leur temps d\'écran moyen, en heures par jour ?',
                u: 'h', v: d.moy, nom: 'En moyenne', skill: 'don.stat.moyenne',
                calc: `(${total}) ÷ ${d.N}`, phrase: `En moyenne, ils passent ${fr(d.moy)} h par jour devant un écran.`,
                aides: ['Combien d\'heures en tout, en ajoutant tous les élèves ?', `${total} = ${d.heures} heures, à partager entre ${d.N} élèves.`],
                pieges: [
                    { v: 2.75, m: 'Il n\'y a pas le même nombre d\'élèves à chaque durée.' },
                    { v: d.heures, m: 'Ça, c\'est le total des heures. Il reste à partager.' },
                    { v: rond(d.heures / 4), m: 'On partage entre les élèves, pas entre les quatre groupes.' }
                ]
            },
            {
                t: 'Quel pourcentage de ces élèves dépasse la durée conseillée ?',
                u: '%', v: d.pct, nom: 'Dépassent', skill: 'don.stat.frequence',
                calc: `(${d.e[2]} + ${d.e[3]}) ÷ ${d.N} × 100`, phrase: `${fr(d.pct)} % de ces élèves dépassent la durée conseillée.`,
                aides: ['Qui dépasse vraiment ? À 2 h pile, on ne dépasse pas.', `${d.trop} élèves sur ${d.N} : combien sur 100 ?`],
                pieges: [
                    { v: rond((d.e[1] + d.trop) / d.N * 100), m: 'À 2 heures pile, on ne dépasse pas.' },
                    { v: d.trop, m: 'Ça, c\'est un nombre d\'élèves. On veut un pourcentage.' },
                    { v: rond(d.trop / d.N), m: 'Il reste à en faire un pourcentage.' },
                    { v: rond(d.e[3] / d.N * 100), m: '3 heures, c\'est déjà trop.' }
                ]
            },
            {
                t: 'Si tout le collège faisait pareil, combien d\'élèves dépasseraient cette durée ?',
                u: 'élèves', v: d.nbCollege, nom: 'Dans le collège', skill: 'num.pourcentage.part',
                calc: `${d.college} × ${fr(d.pct)} ÷ 100`, phrase: `${fr(d.nbCollege)} élèves du collège dépasseraient cette durée.`,
                aides: ['Prends le même pourcentage, mais de tout le collège.', `${fr(d.pct)} % de ${d.college}.`],
                pieges: [
                    { v: rond(d.college / d.pct), m: 'Prendre un pourcentage, ce n\'est pas diviser par lui.' },
                    { v: d.college - d.pct, m: `${fr(d.pct)}, c'est un pourcentage, pas un nombre d'élèves.` },
                    { v: d.college - d.nbCollege, m: 'Ça, ce sont les élèves qui ne dépassent pas.' }
                ]
            }
        ];
    }
};

// ── 5. LA CARTE DE PISCINE ─────────────────────────────────────────────────

const piscine = {
    id: 'piscine', titre: 'La carte de piscine', niveau: '3ème', theme: 'comparer deux tarifs',
    tirer: (r) => tirerTantQue(() => {
        const a = r.pick([6, 7, 8, 9]);
        const b = a - r.pick([2, 3, 4]);
        const d = { a, b, carte: r.pick([20, 22, 25, 26, 28, 30, 32, 35, 38]), n: r.pick([6, 8, 10, 12]) };
        d.sans = d.a * d.n;
        d.avec = d.carte + d.b * d.n;
        d.seuil = Math.ceil(d.carte / (d.a - d.b));
        d.max = r.pick([9, 11, 13, 14, 15]);
        // Un budget qui ne tombe pas juste : il restera quelques euros.
        d.budget = d.carte + d.b * d.max + r.pick([1, 2]);
        return d;
    }, (d) => d.b >= 3 && d.carte % (d.a - d.b) !== 0 && d.seuil >= 6 && d.seuil <= 14
        && d.seuil !== d.n && d.max !== d.seuil),
    enonce: (d) => [
        `Maya veut nager toute l'année. Le bassin est long de 25 m, et une séance dure 45 minutes.`,
        `Sans carte, une séance coûte ${d.a} €. Avec la carte, une séance ne coûte que ${d.b} €, mais la carte coûte ${d.carte} €.`,
        `Maya pense faire ${d.n} séances. Un bonnet coûte 4 €.`,
        `Sa grand-mère lui donne ${d.budget} € pour l'année.`
    ],
    questions: (d) => [
        {
            t: `Sans la carte, combien coûteraient les ${d.n} séances ?`,
            u: '€', v: d.sans, nom: `${d.n} séances sans carte`, skill: 'num.probleme.multiplication',
            calc: `${d.n} × ${d.a}`, phrase: `Sans la carte, elle paierait ${d.sans} €.`,
            aides: ['Combien de séances, et à quel prix chacune ?', `${d.n} séances à ${d.a} € chacune.`],
            pieges: [
                { v: d.n * d.b, m: 'Ça, c\'est le prix des séances avec la carte.' },
                { v: d.n + d.a, m: `On paie ${d.a} € à CHAQUE séance.` },
                { v: d.n * d.a + 4, m: 'On ne parle pas du bonnet.' }
            ]
        },
        {
            t: `Et avec la carte, combien paierait-elle en tout pour ${d.n} séances ?`,
            u: '€', v: d.avec, nom: `${d.n} séances avec la carte`, skill: 'num.probleme.etapes',
            calc: `${d.carte} + ${d.n} × ${d.b}`, phrase: `Avec la carte, elle paierait ${d.avec} €.`,
            aides: ['Il y a deux choses à payer.', `La carte (${d.carte} €), une seule fois, puis ${d.n} séances à ${d.b} €.`],
            pieges: [
                { v: d.n * d.b, m: 'Et l\'achat de la carte ?' },
                { v: (d.carte + d.b) * d.n, m: 'La carte ne se paie qu\'une fois.' },
                { v: d.carte + d.b, m: `Ça, c'est le prix pour une seule séance.` }
            ]
        },
        {
            t: 'À partir de combien de séances la carte devient-elle moins chère ?',
            u: 'séances', v: d.seuil, nom: 'La carte vaut le coup dès', skill: 'alg.fonction.affine',
            calc: `${d.carte} ÷ (${d.a} − ${d.b}) ≈ ${fr(d.carte / (d.a - d.b))}`,
            phrase: `La carte devient moins chère à partir de ${d.seuil} séances.`,
            aides: ['À chaque séance, combien la carte fait-elle gagner ?',
                `Elle fait gagner ${d.a - d.b} € par séance. Combien de séances pour rembourser ${d.carte} € ?`],
            pieges: [
                { v: rond(d.carte / (d.a - d.b)), m: 'On ne fait pas un morceau de séance.' },
                { v: d.seuil - 1, m: `À ${d.seuil - 1} séances, la carte revient encore plus cher.` },
                { v: rond(d.carte / d.a), m: 'Avec la carte aussi, chaque séance se paie.' },
                { v: Math.ceil(d.carte / d.a), m: 'Avec la carte aussi, chaque séance se paie.' }
            ]
        },
        {
            t: `Avec la carte et ses ${d.budget} €, combien de séances peut-elle faire au maximum ?`,
            u: 'séances', v: d.max, nom: 'Au maximum', skill: 'alg.equation.resoudre',
            calc: `(${d.budget} − ${d.carte}) ÷ ${d.b} ≈ ${fr((d.budget - d.carte) / d.b)}`,
            phrase: `Elle peut faire ${d.max} séances au maximum.`,
            aides: ['Que lui reste-t-il pour les séances, une fois la carte payée ?',
                `Il lui reste ${d.budget} − ${d.carte} = ${d.budget - d.carte} €. Et on ne fait que des séances entières.`],
            pieges: [
                { v: rond((d.budget - d.carte) / d.b), m: 'On ne fait pas un morceau de séance.' },
                { v: Math.floor(d.budget / d.b), m: 'Il faut d\'abord payer la carte.' },
                { v: d.max + 1, m: 'Il lui manquerait quelques euros.' },
                { v: Math.floor(d.budget / d.a), m: 'Ça, c\'est sans la carte.' }
            ]
        }
    ]
};

// ── 6. L'ARBRE DU VOISIN ───────────────────────────────────────────────────

/** Le tronc : un cylindre de rayon `ray` et de hauteur `h`, au centième. */
const tronc = (ray, h) => Math.PI * ray * ray * h;
const arbre = {
    id: 'arbre', titre: 'L\'arbre du voisin', niveau: '3ème', theme: 'Thalès, décision, volume, prix',
    tirer: (r) => tirerTantQue(() => {
        const [bat, ombreBat] = r.pick([[1.2, 1.5], [1.2, 1.6], [1.5, 2], [1.5, 2.5], [1, 1.25], [1.6, 2]]);
        const ombre = r.pick([12, 15, 16, 18, 20, 24, 25]);
        const d = { bat, ombreBat, ombre, ray: r.pick([0.2, 0.25, 0.3]), coupe: r.pick([6, 7, 8, 9, 10]), prix: r.pick([60, 70, 80, 90]) };
        d.haut = rond(ombre * bat / ombreBat);
        d.ecart = r.pick([-2, -1, 1, 2]);
        d.maison = d.haut + d.ecart;
        d.vol = rond(tronc(d.ray, d.coupe));
        d.gain = Math.round(d.vol * d.prix);
        d.exact = tronc(d.ray, d.coupe) * d.prix;
        return d;
        // LE PRIX SE LIT PAREIL AVEC LE VOLUME ARRONDI ET AVEC LE VOLUME EXACT :
        // sans cela, un élève qui garde sa calculatrice allumée aurait eu faux.
    }, (d) => Number.isInteger(d.haut) && d.haut >= 9 && d.haut <= 20 && d.coupe <= d.haut - 2
        && Math.round(d.exact) === d.gain && Math.abs(d.exact % 1 - 0.5) > 0.12
        && d.maison !== d.ombre && Math.abs(tronc(d.ray, d.coupe) * 100 % 1 - 0.5) > 0.1),
    enonce: (d) => [
        `Un bâton de ${euros(d.bat)} m, planté bien droit, a une ombre de ${euros(d.ombreBat)} m.`,
        `Au même moment, l'ombre du grand arbre mesure ${d.ombre} m. L'arbre a 40 ans.`,
        `La maison est à ${d.maison} m du pied de l'arbre.`,
        `Pour finir, on coupe le tronc à ${d.coupe} m. C'est presque un cylindre de ${fr(d.ray * 100)} cm de rayon. Le bois se vend ${d.prix} € le m³.`
    ],
    questions: (d) => {
        const oui = d.haut > d.maison;
        return [
            {
                t: 'Quelle est la hauteur de l\'arbre ?',
                u: 'm', v: d.haut, nom: 'La hauteur de l\'arbre', skill: 'geo.thales',
                calc: `${d.ombre} × ${euros(d.bat)} ÷ ${euros(d.ombreBat)}`, phrase: `L'arbre mesure ${fr(d.haut)} m.`,
                aides: ['Au même moment, le soleil allonge toutes les ombres de la même façon.',
                    `Fais un tableau : ${euros(d.bat)} m de bâton pour ${euros(d.ombreBat)} m d'ombre ; combien de mètres d'arbre pour ${d.ombre} m d'ombre ?`],
                pieges: [
                    { v: rond(d.ombre * d.ombreBat / d.bat), m: 'L\'ombre est plus longue que l\'objet, ici : l\'arbre est plus petit que son ombre.' },
                    { v: rond(d.ombre - (d.ombreBat - d.bat)), m: 'L\'écart grandit avec la taille : on multiplie, on n\'ajoute pas.' },
                    { v: d.ombre, m: 'Ça, c\'est son ombre.' }
                ]
            },
            {
                t: 'S\'il tombe du côté de la maison, la touche-t-il ?',
                choix: [
                    { v: oui ? 'oui' : 'non', label: oui ? `Oui : ${fr(d.haut)} m, c'est plus que ${d.maison} m` : `Non : ${fr(d.haut)} m, c'est moins que ${d.maison} m`, juste: true },
                    { v: oui ? 'non' : 'oui', label: oui ? `Non : la maison est à ${d.maison} m` : `Oui : la maison n'est qu'à ${d.maison} m`,
                        m: 'Compare la hauteur de l\'arbre et la distance de la maison.' },
                    { v: 'ombre', label: `Oui : son ombre mesure ${d.ombre} m`, m: 'C\'est l\'arbre qui tombe, pas son ombre.' },
                    { v: 'age', label: 'On ne peut pas savoir', m: 'Tu connais la hauteur de l\'arbre et la distance de la maison : cela suffit.' }
                ],
                v: oui ? 'oui' : 'non', u: '', nom: 'S\'il tombe',
                dit: oui ? 'il touche la maison' : 'il ne touche pas la maison', skill: 'num.probleme.enchaine',
                calc: `${fr(d.haut)} ${oui ? '>' : '<'} ${d.maison}`,
                phrase: oui ? `L'arbre mesure ${fr(d.haut)} m et la maison est à ${d.maison} m : il la touche.`
                    : `L'arbre mesure ${fr(d.haut)} m et la maison est à ${d.maison} m : il ne la touche pas.`,
                aides: ['Couché par terre, l\'arbre est aussi long qu\'il était haut.',
                    `Compare ${fr(d.haut)} m et ${d.maison} m.`],
                pieges: []
            },
            {
                t: 'Quel est le volume de ce tronc, en m³ ? Arrondis au centième.',
                u: 'm³', v: d.vol, nom: 'Le volume du tronc', skill: 'mes.volume.prisme',
                calc: `π × ${fr(d.ray)} × ${fr(d.ray)} × ${d.coupe}`, phrase: `Le tronc a un volume d'environ ${fr(d.vol)} m³.`,
                aides: ['Volume d\'un cylindre : π × rayon × rayon × hauteur. Attention aux unités !',
                    `${fr(d.ray * 100)} cm, c'est ${fr(d.ray)} m. Et la hauteur est celle du tronc coupé : ${d.coupe} m.`],
                pieges: [
                    { v: Math.floor(tronc(d.ray, d.coupe) * 100) / 100, m: 'Regarde le chiffre d\'après : il faut arrondir au-dessus.' },
                    { v: rond(2 * Math.PI * d.ray * d.coupe), m: 'Le rayon se multiplie par lui-même, pas par 2.' },
                    { v: rond(tronc(d.ray, d.haut)), m: `On a coupé le tronc à ${d.coupe} m.` },
                    { v: rond(d.ray * d.ray * d.coupe), m: 'Tu as oublié π.' },
                    { v: rond(tronc(2 * d.ray, d.coupe)), m: 'Tu as pris le diamètre au lieu du rayon.' }
                ]
            },
            {
                t: 'Combien rapporte la vente du bois ? Arrondis à l\'euro.',
                u: '€', v: d.gain, nom: 'La vente du bois', skill: 'num.probleme.proportion',
                calc: `${fr(d.vol)} × ${d.prix}`, phrase: `La vente rapporte environ ${d.gain} €.`,
                aides: ['Le prix est donné pour 1 m³. Combien de m³ as-tu ?', `${fr(d.vol)} m³ à ${d.prix} € chacun.`],
                pieges: [
                    { v: rond(d.vol * d.prix), m: 'On demande un nombre entier d\'euros.' },
                    { v: d.coupe * d.prix, m: 'Le prix est celui de 1 m³, pas celui de 1 m de tronc.' },
                    { v: Math.floor(d.vol * d.prix), m: 'Regarde le chiffre d\'après la virgule : il faut arrondir au-dessus.' }
                ]
            }
        ];
    }
};

// ── 7. LE PROGRAMME DE CALCUL ──────────────────────────────────────────────

/** ax + b, écrit comme au cahier. */
export const affine = (a, b) => `${a === 1 ? '' : a === -1 ? '−' : fr(a)}x ${b < 0 ? '−' : '+'} ${fr(Math.abs(b))}`;
const programme = {
    id: 'programme', titre: 'Le programme de calcul', niveau: '3ème', theme: 'tester, écrire avec x, développer, remonter',
    tirer: (r) => tirerTantQue(() => {
        const d = { m: r.pick([2, 3, 4, 5]), p: r.pick([3, 4, 5, 6, 7, 8]), k: r.pick([2, 3, 4]),
            x1: r.pick([3, 4, 5, 6]), x2: r.pick([-2, -3, -4]), s: r.pick([4, 5, 6, 7, 8, 10]) };
        d.f = (x) => d.k * (d.m * x + d.p);
        d.a = d.k * d.m;
        d.b = d.k * d.p;
        d.r1 = d.f(d.x1);
        d.r2 = d.f(d.x2);
        d.but = d.f(d.s);
        return d;
    }, (d) => d.m !== d.k && d.m !== d.p && d.k !== d.p && d.s !== d.x1 && d.r2 < 0
        // « En choisissant −2, on obtient −2 » : l'élève qui recopie aurait juste.
        && d.r2 !== d.x2 && d.r1 !== d.x1),
    enonce: (d) => [
        'Voici un programme de calcul :',
        '• Choisis un nombre.',
        `• Multiplie-le par ${d.m}.`,
        `• Ajoute ${d.p}.`,
        `• Multiplie le résultat par ${d.k}.`
    ],
    questions: (d) => [
        {
            t: `Quel résultat obtient-on en choisissant ${d.x1} ?`,
            u: '', v: d.r1, nom: `En partant de ${d.x1}`, skill: 'alg.equation.programme', signe: true,
            calc: `(${d.x1} × ${d.m} + ${d.p}) × ${d.k}`, phrase: `En choisissant ${d.x1}, on obtient ${d.r1}.`,
            aides: ['Suis le programme, une ligne à la fois.', `${d.x1} × ${d.m} = ${d.x1 * d.m}. Et ensuite ?`],
            pieges: [
                { v: d.x1 * d.m + d.p * d.k, m: `Le « × ${d.k} » s'applique à TOUT le résultat, pas seulement au ${d.p}.` },
                { v: d.x1 * d.m + d.p, m: 'Il manque la dernière ligne du programme.' },
                { v: (d.x1 + d.p) * d.m * d.k, m: 'Suis bien l\'ordre des lignes.' }
            ]
        },
        {
            t: `Et en choisissant ${fr(d.x2)} ?`,
            u: '', v: d.r2, nom: `En partant de ${fr(d.x2)}`, skill: 'alg.equation.programme', signe: true,
            calc: `(${fr(d.x2)} × ${d.m} + ${d.p}) × ${d.k}`, phrase: `En choisissant ${fr(d.x2)}, on obtient ${fr(d.r2)}.`,
            aides: ['Le même chemin, avec un nombre négatif.', `${fr(d.x2)} × ${d.m} = ${fr(d.x2 * d.m)}. Puis on ajoute ${d.p}.`],
            pieges: [
                { v: d.f(-d.x2), m: `Tu as pris ${fr(-d.x2)} : le signe a disparu.` },
                { v: (d.x2 * d.m - d.p) * d.k, m: `On AJOUTE ${d.p} : on remonte vers zéro.` },
                { v: -d.r2, m: 'Le nombre est bon, mais regarde le signe.' }
            ]
        },
        {
            t: 'On choisit un nombre x. Quelle expression donne le résultat, développée et réduite ?',
            choix: [
                { v: 'juste', label: affine(d.a, d.b), juste: true },
                { v: 'oubli', label: affine(d.a, d.p), m: `Le « × ${d.k} » multiplie AUSSI le ${d.p}.` },
                { v: 'premier', label: affine(d.m, d.b), m: `Le « × ${d.k} » multiplie AUSSI le ${d.m}x.` },
                { v: 'somme', label: `${fr(d.a + d.b)}x`, m: `On ne peut pas ajouter ${d.a}x et ${d.b} : l'un a des x, l'autre non.` }
            ],
            v: 'juste', u: '', nom: 'En partant de x', dit: affine(d.a, d.b), skill: 'num.litteral.reduire',
            calc: `${d.k} × (${affine(d.m, d.p)})`, phrase: `En partant de x, on obtient ${d.k}(${affine(d.m, d.p)}) = ${affine(d.a, d.b)}.`,
            aides: ['Écris le programme avec x à la place du nombre, ligne par ligne.',
                `Avant la dernière ligne, on a ${affine(d.m, d.p)}. On multiplie TOUT par ${d.k}.`],
            pieges: []
        },
        {
            t: `Quel nombre faut-il choisir pour obtenir ${d.but} ?`,
            u: '', v: d.s, nom: `Pour obtenir ${d.but}`, skill: 'alg.equation.resoudre', signe: true,
            calc: `(${d.but} − ${d.b}) ÷ ${d.a}`, phrase: `Il faut choisir ${d.s}.`,
            aides: [`Tu cherches x tel que ${affine(d.a, d.b)} = ${d.but}.`,
                `Enlève ${d.b} des deux côtés : ${d.a}x = ${d.but - d.b}.`],
            pieges: [
                { v: d.f(d.but), m: `Tu as appliqué le programme à ${d.but}. On cherche le nombre du DÉPART.` },
                { v: rond(d.but / d.a), m: `Tu as oublié d'enlever ${d.b}.` },
                { v: d.but - d.b, m: `Il reste à diviser par ${d.a}.` },
                { v: rond((d.but + d.b) / d.a), m: `Pour défaire « + ${d.b} », on enlève ${d.b}.` }
            ]
        }
    ]
};

/** Dans l'ordre où on les donne : les quatre de 4ᵉ, puis les trois de 3ᵉ. */
export const PROBLEMES = [chambre, cuve, trajet, ecrans, piscine, arbre, programme];
export const problemeDe = (id) => PROBLEMES.find((p) => p.id === id) || null;

/**
 * DES NOMBRES OÙ UN RAISONNEMENT FAUX NE TOMBE PAS SUR LA BONNE RÉPONSE.
 *
 * Mesuré sur le jeu en équipe : une chambre de 6 m sur 3 m a 45 m² de murs, et
 * son VOLUME fait 45 aussi. L'élève qui multipliait tout avait juste, et
 * repartait avec l'idée fausse confirmée. On retire donc tant qu'un piège donne
 * la valeur du corrigé.
 */
export function tirerLesNombres(probleme, rng) {
    let d;
    for (let i = 0; i < 300; i++) {
        d = probleme.tirer(rng);
        const trompeur = probleme.questions(d).some((q) => q.pieges.some((p) =>
            Math.abs(p.v - q.v) < 0.0051));
        if (!trompeur) return d;
    }
    return d;
}

/** Ce qu'on a trouvé avant la question `k`, tel qu'on l'écrit : le nom, la valeur. */
export const dejaTrouve = (questions, k) => questions.slice(0, k)
    .map((q) => ({ nom: q.nom, vaut: q.dit || avecUnite(q.v, q.u) }));
