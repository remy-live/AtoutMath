// CINQ PROBLÈMES TYPE BREVET, DÉJÀ DÉCOUPÉS EN CARTES.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// D'OÙ ÇA VIENT. La partie « résolution de problèmes » vaut 14 points sur 20 au
// brevet, et le logiciel n'avait aucun problème à questions enchaînées. Rémy :
// « Je partage ton avis sur les problèmes en résolution », puis, sur le jeu
// d'équipe : « C'est une super idée mais j'aimerai que tu me le fasses à part
// pour voir ». D'où ce dossier, que rien dans le logiciel n'appelle.
//
// CE QU'EST UN PROBLÈME, ICI :
//   · `tirer(r)`      des nombres, toujours « propres » (deux décimales au plus) ;
//   · `cartes(d)`     les informations. `q` dit à quelle question la carte sert
//                     pour la première fois ; SANS `q`, elle ne sert à rien —
//                     trier est la moitié du travail ;
//   · `questions(d)`  quatre questions qui s'enchaînent. `calc` est le calcul du
//                     corrigé, `v` la réponse, `pieges` les fausses routes
//                     habituelles avec ce qu'on en dit à l'équipe.
//
// `k` est la NATURE de l'information (« une longueur »). Les boutons « Qui a… ? »
// ne disent que ça : demander « Qui a la hauteur des murs ? » soufflerait
// laquelle il faut chercher.

import { valeur, fr, euros, unDe } from './calcul.js?e=1';

const deuxDecimales = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
const rond = (n) => Math.round(n * 100) / 100;

/** On retire jusqu'à ce que les nombres conviennent — jamais plus de 400 fois. */
function tirerTantQue(r, faire, convient) {
    let d;
    for (let i = 0; i < 400; i++) {
        d = faire(r);
        if (convient(d)) return d;
    }
    return d;
}

const chambre = {
    id: 'chambre', titre: 'La chambre à repeindre', theme: 'Aires, pourcentage, prix',
    intro: 'Zoé veut repeindre les murs de sa chambre.',
    fin: (d) => `La chambre est repeinte pour ${euros(d.total)} €.`,
    tirer: (r) => tirerTantQue(r, () => {
        const d = {
            L: unDe(r, [4, 5, 6]), l: unDe(r, [3, 4]), h: 2.5,
            porte: 2, fen: unDe(r, [1, 1.5, 2, 3]), couvre: unDe(r, [10, 12, 14, 15]),
            prix: unDe(r, [20, 24, 28, 30, 32, 36]), remise: unDe(r, [10, 20, 25])
        };
        d.murs = 2 * (d.L + d.l) * d.h;
        d.net = d.murs - d.porte - d.fen;
        d.pots = Math.ceil(d.net / d.couvre);
        d.total = rond(d.pots * d.prix * (1 - d.remise / 100));
        return d;
        // LE NOMBRE DE POTS NE TOMBE JAMAIS JUSTE : arrondir au-dessus est ce que
        // la question 3 travaille. Et jamais à un cheveu, sinon l'arrondi à deux
        // décimales affiché par la calculette dirait déjà la réponse.
    }, (d) => d.L !== d.l && d.pots >= 2 && d.pots <= 5
        && d.net % d.couvre > 0.5 && d.couvre - (d.net % d.couvre) > 0.5
        && deuxDecimales(d.total)),
    cartes: (d) => [
        { id: 'sol', q: 0, t: 'La chambre mesure', n: `${fr(d.L)} m sur ${fr(d.l)} m`, k: 'une longueur' },
        { id: 'haut', q: 0, t: 'Les murs sont hauts de', n: '2,50 m', k: 'une longueur' },
        { id: 'porte', q: 1, t: 'La porte mesure', n: `${fr(d.porte)} m²`, k: 'une aire' },
        { id: 'fen', q: 1, t: 'La fenêtre mesure', n: `${fr(d.fen)} m²`, k: 'une aire' },
        { id: 'couvre', q: 2, t: 'Un pot couvre', n: `${fr(d.couvre)} m²`, k: 'une aire' },
        { id: 'prix', q: 3, t: 'Un pot coûte', n: `${fr(d.prix)} €`, k: 'un prix' },
        { id: 'remise', q: 3, t: 'À la caisse, remise de', n: `${d.remise} %`, k: 'un pourcentage' },
        { id: 'lit', t: 'Le lit est large de', n: '90 cm', k: 'une longueur' },
        { id: 'seche', t: 'La peinture sèche en', n: '6 heures', k: 'une durée' },
        { id: 'tapis', t: 'Le tapis mesure', n: '3 m²', k: 'une aire' }
    ],
    questions: (d) => [
        {
            t: 'Quelle est l\'aire totale des quatre murs, porte et fenêtre comprises ?',
            u: 'm²', v: d.murs, nom: 'Les quatre murs', calc: `2×(${fr(d.L)}+${fr(d.l)})×2,5`,
            aide: 'Dépliez les quatre murs côte à côte : quel grand rectangle obtenez-vous ?',
            pieges: [
                { c: `${fr(d.L)}×${fr(d.l)}×2,5`, m: 'Ça, c\'est un volume. On cherche l\'aire de quatre rectangles.' },
                { c: `${fr(d.L)}×${fr(d.l)}`, m: 'Ça, c\'est l\'aire du sol.' },
                { c: `(${fr(d.L)}+${fr(d.l)})×2,5`, m: 'Il y a quatre murs, vous n\'en avez compté que deux.' }
            ]
        },
        {
            t: 'On ne peint ni la porte ni la fenêtre. Quelle aire faut-il peindre ?',
            u: 'm²', v: d.net, nom: 'À peindre', calc: `${fr(d.murs)}−${fr(d.porte)}−${fr(d.fen)}`,
            aide: 'Partez de l\'aire des quatre murs et enlevez ce qu\'on ne peint pas.',
            pieges: [
                { c: `${fr(d.murs)}−${fr(d.porte)}`, m: 'Et la fenêtre ?' },
                { c: `${fr(d.murs)}−${fr(d.fen)}`, m: 'Et la porte ?' }
            ]
        },
        {
            t: 'Une seule couche suffit. Combien de pots faut-il acheter ?',
            u: 'pots', v: d.pots, nom: 'À acheter', calc: `${fr(d.net)}÷${fr(d.couvre)}`, arrondi: 'au-dessus',
            aide: 'Combien de fois l\'aire d\'un pot rentre-t-elle dans l\'aire à peindre ?',
            pieges: [
                { c: `${fr(d.net)}÷${fr(d.couvre)}`, m: 'On n\'achète pas un morceau de pot.' },
                { v: d.pots - 1, m: `Avec ${d.pots - 1} pot${d.pots > 2 ? 's' : ''}, il manquera de la peinture.` }
            ]
        },
        {
            t: 'Combien paiera Zoé, une fois la remise déduite ?',
            u: '€', v: d.total, nom: 'À payer', calc: `${d.pots}×${fr(d.prix)}×(1−${d.remise}÷100)`,
            aide: `Enlever ${d.remise} %, c'est garder ${100 - d.remise} %.`,
            pieges: [
                { c: `${d.pots}×${fr(d.prix)}`, m: 'Vous avez oublié la remise.' },
                { c: `${d.pots}×${fr(d.prix)}×${d.remise}÷100`, m: 'Ça, c\'est le montant de la remise, pas ce qu\'elle paie.' },
                { c: `${d.pots}×${fr(d.prix)}−${d.remise}`, m: `La remise est de ${d.remise} %, pas de ${d.remise} €.` }
            ]
        }
    ]
};

const piscine = {
    id: 'piscine', titre: 'La carte de piscine', theme: 'Comparer deux tarifs',
    intro: 'Maya hésite : payer chaque séance, ou acheter la carte de l\'année ?',
    fin: (d) => `La carte vaut le coup dès ${d.seuil} séances.`,
    tirer: (r) => tirerTantQue(r, () => {
        const a = unDe(r, [6, 7, 8, 9]);
        const b = a - unDe(r, [2, 3, 4]);
        const d = { a, b, carte: unDe(r, [20, 22, 25, 26, 28, 30, 32, 35, 38]), n: unDe(r, [6, 8, 10, 12]) };
        d.sans = d.a * d.n;
        d.avec = d.carte + d.b * d.n;
        d.seuil = Math.ceil(d.carte / (d.a - d.b));
        d.max = unDe(r, [9, 11, 13, 14, 15]);
        // Un budget qui ne tombe pas juste : il restera quelques euros.
        d.budget = d.carte + d.b * d.max + unDe(r, [1, 2]);
        return d;
    }, (d) => d.b >= 3 && d.carte % (d.a - d.b) !== 0 && d.seuil >= 6 && d.seuil <= 14
        && d.seuil !== d.n && d.max !== d.seuil),
    cartes: (d) => [
        { id: 'sans', q: 0, t: 'Sans carte, une séance coûte', n: `${d.a} €`, k: 'un prix' },
        { id: 'nb', q: 0, t: 'Maya pense faire', n: `${d.n} séances`, k: 'un nombre de séances' },
        { id: 'carte', q: 1, t: 'La carte de l\'année coûte', n: `${d.carte} €`, k: 'un prix' },
        { id: 'avec', q: 1, t: 'Avec la carte, une séance coûte', n: `${d.b} €`, k: 'un prix' },
        { id: 'budget', q: 3, t: 'Dans l\'année, Maya peut dépenser', n: `${d.budget} €`, k: 'un budget' },
        { id: 'bassin', t: 'Le bassin est long de', n: '25 m', k: 'une longueur' },
        { id: 'bonnet', t: 'Un bonnet coûte', n: '4 €', k: 'un prix' },
        { id: 'heure', t: 'Une séance dure', n: '45 minutes', k: 'une durée' }
    ],
    questions: (d) => [
        {
            t: 'Sans la carte, combien coûteraient toutes les séances de Maya ?',
            u: '€', v: d.sans, nom: `${d.n} séances sans carte`, calc: `${d.n}×${d.a}`,
            aide: 'Combien de séances, et à quel prix chacune ?', pieges: []
        },
        {
            t: 'Et avec la carte, combien paierait-elle en tout ?',
            u: '€', v: d.avec, nom: `${d.n} séances avec la carte`, calc: `${d.carte}+${d.n}×${d.b}`,
            aide: 'Il y a deux choses à payer : la carte, puis les séances.',
            pieges: [
                { c: `${d.n}×${d.b}`, m: 'Et l\'achat de la carte ?' },
                { c: `(${d.carte}+${d.b})×${d.n}`, m: 'La carte ne se paie qu\'une fois.' }
            ]
        },
        {
            t: 'À partir de combien de séances la carte devient-elle moins chère ?',
            u: 'séances', v: d.seuil, nom: 'La carte vaut le coup dès', calc: `${d.carte}÷(${d.a}−${d.b})`, arrondi: 'au-dessus',
            aide: 'À chaque séance, combien la carte fait-elle gagner ? Combien de séances pour rembourser la carte ?',
            pieges: [
                { c: `${d.carte}÷(${d.a}−${d.b})`, m: 'On ne fait pas un morceau de séance.' },
                { v: d.seuil - 1, m: `À ${d.seuil - 1} séances, la carte revient encore plus cher.` },
                { c: `${d.carte}÷${d.a}`, m: 'Avec la carte aussi, chaque séance se paie.' }
            ]
        },
        {
            t: 'Avec la carte et tout son budget, combien de séances peut-elle faire au maximum ?',
            u: 'séances', v: d.max, nom: 'Au maximum', calc: `(${d.budget}−${d.carte})÷${d.b}`, arrondi: 'au-dessous',
            aide: 'Que lui reste-t-il pour les séances, une fois la carte payée ?',
            pieges: [
                { c: `(${d.budget}−${d.carte})÷${d.b}`, m: 'On ne fait pas un morceau de séance.' },
                { v: Math.floor(d.budget / d.b), m: 'Il faut d\'abord payer la carte.' },
                { c: `${d.budget}÷${d.b}`, m: 'Il faut d\'abord payer la carte.' },
                { v: d.max + 1, m: 'Il lui manquerait quelques euros.' }
            ]
        }
    ]
};

const trajet = {
    id: 'trajet', titre: 'La route du lac', theme: 'Vitesse, durée, consommation',
    intro: 'La famille de Sami part au lac : d\'abord l\'autoroute, puis une petite route.',
    fin: (d) => `Arrivés au lac : ${fr(d.duree)} minutes et ${euros(d.cout)} € d'essence.`,
    tirer: (r) => tirerTantQue(r, () => {
        const [v1, d1] = unDe(r, [[120, 140], [120, 160], [120, 180], [120, 200], [110, 165], [110, 220], [130, 195], [100, 150]]);
        const [v2, d2] = unDe(r, [[60, 30], [60, 40], [60, 45], [80, 20], [80, 40], [80, 60], [50, 25], [50, 40]]);
        const d = { v1, d1, v2, d2, pause: unDe(r, [15, 20, 25, 30]), conso: unDe(r, [5, 6, 8]), litre: unDe(r, [1.7, 1.8, 1.9]) };
        d.t1 = rond(d1 / v1 * 60);
        d.t2 = rond(d2 / v2 * 60);
        d.duree = d.t1 + d.t2 + d.pause;
        d.essence = rond((d1 + d2) * d.conso / 100);
        d.cout = rond(d.essence * d.litre);
        return d;
    }, (d) => Number.isInteger(d.t1) && Number.isInteger(d.t2)
        && deuxDecimales((d.d1 + d.d2) * d.conso / 100) && deuxDecimales(d.essence * d.litre)),
    cartes: (d) => [
        { id: 'd1', q: 0, t: 'L\'autoroute est longue de', n: `${d.d1} km`, k: 'une distance' },
        { id: 'v1', q: 0, t: 'Sur l\'autoroute, ils roulent à', n: `${d.v1} km/h`, k: 'une vitesse' },
        { id: 'd2', q: 1, t: 'La petite route est longue de', n: `${d.d2} km`, k: 'une distance' },
        { id: 'v2', q: 1, t: 'Sur la petite route, ils roulent à', n: `${d.v2} km/h`, k: 'une vitesse' },
        { id: 'pause', q: 1, t: 'Ils font une pause de', n: `${d.pause} minutes`, k: 'une durée' },
        { id: 'conso', q: 2, t: 'Pour 100 km, la voiture consomme', n: `${d.conso} L`, k: 'une contenance' },
        { id: 'litre', q: 3, t: 'Un litre d\'essence coûte', n: `${euros(d.litre)} €`, k: 'un prix' },
        { id: 'reserv', t: 'Le réservoir contient', n: '50 L', k: 'une contenance' },
        { id: 'lac', t: 'Le tour du lac est long de', n: '7 km', k: 'une distance' },
        { id: 'film', t: 'Dans la voiture, le film dure', n: '95 minutes', k: 'une durée' }
    ],
    questions: (d) => [
        {
            t: 'Combien de minutes passent-ils sur l\'autoroute ?',
            u: 'min', v: d.t1, nom: 'Sur l\'autoroute', calc: `${d.d1}÷${d.v1}×60`,
            aide: `${d.v1} km/h, c'est ${d.v1} km en 60 minutes.`,
            pieges: [
                { c: `${d.d1}÷${d.v1}`, m: 'Ça, c\'est en heures. On demande des minutes.' },
                { c: `${d.v1}÷${d.d1}×60`, m: 'La division est à l\'envers : c\'est la distance qu\'on partage.' }
            ]
        },
        {
            t: 'Combien de minutes dure le voyage en tout, pause comprise ?',
            u: 'min', v: d.duree, nom: 'Le voyage', calc: `${fr(d.t1)}+${d.d2}÷${d.v2}×60+${d.pause}`,
            aide: 'Trois morceaux à ajouter : l\'autoroute, la petite route et la pause.',
            pieges: [
                { c: `${fr(d.t1)}+${d.d2}÷${d.v2}×60`, m: 'Et la pause ?' },
                { c: `${fr(d.t1)}+${d.pause}`, m: 'Et la petite route ?' },
                { c: `${fr(d.t1)}+${d.d2}+${d.pause}`, m: `${d.d2}, ce sont des kilomètres, pas des minutes.` }
            ]
        },
        {
            t: 'Combien de litres d\'essence faut-il pour tout le trajet ?',
            u: 'L', v: d.essence, nom: 'L\'essence', calc: `(${d.d1}+${d.d2})×${d.conso}÷100`,
            aide: 'Combien de kilomètres en tout ? Et combien de fois 100 km ?',
            pieges: [
                { c: `${d.d1}×${d.conso}÷100`, m: 'Vous avez oublié la petite route.' },
                { c: `(${d.d1}+${d.d2})×${d.conso}`, m: `${d.conso} L, c'est pour 100 km, pas pour 1 km.` },
                { c: `(${d.d1}+${d.d2})÷${d.conso}`, m: 'Vérifiez l\'opération : plus on roule, plus on consomme.' }
            ]
        },
        {
            t: 'Combien coûtera l\'essence ?',
            u: '€', v: d.cout, nom: 'Le prix de l\'essence', calc: `${fr(d.essence)}×${fr(d.litre)}`,
            aide: 'Vous connaissez le nombre de litres. Que vaut un litre ?',
            pieges: [{ c: `50×${fr(d.litre)}`, m: 'Ça, c\'est le prix d\'un plein. Ils n\'en consomment pas autant.' }]
        }
    ]
};

const cuve = {
    id: 'cuve', titre: 'La cuve du jardin', theme: 'Volume, litres, débit',
    intro: 'Le jardin du collège a une cuve d\'eau en forme de pavé droit. On ne la remplit pas jusqu\'en haut.',
    fin: (d) => `L'eau est au bon niveau en ${fr(d.minutes)} minutes.`,
    tirer: (r) => tirerTantQue(r, () => {
        const d = {
            L: unDe(r, [2, 2.5, 3]), l: unDe(r, [1, 1.5, 2]), e: unDe(r, [0.8, 1, 1.2, 1.5]),
            ra: unDe(r, [12, 15, 18, 20, 24]), rb: unDe(r, [16, 20, 25, 30, 36]), prix: unDe(r, [3.5, 4, 4.5, 5])
        };
        d.vol = rond(d.L * d.l * d.e);
        d.litres = Math.round(d.vol * 1000);
        d.minutes = d.litres / (d.ra + d.rb);
        d.cout = rond(d.vol * d.prix);
        return d;
    }, (d) => d.L !== d.l && deuxDecimales(d.L * d.l * d.e) && Number.isInteger(d.minutes)
        && d.minutes >= 40 && d.minutes <= 240 && d.ra !== d.rb && deuxDecimales(d.vol * d.prix)),
    cartes: (d) => [
        { id: 'fond', q: 0, t: 'Le fond de la cuve mesure', n: `${fr(d.L)} m sur ${fr(d.l)} m`, k: 'une longueur' },
        { id: 'eau', q: 0, t: 'On veut de l\'eau jusqu\'à', n: `${euros(d.e)} m`, k: 'une longueur' },
        { id: 'ra', q: 2, t: 'Le robinet bleu verse', n: `${d.ra} L par minute`, k: 'un débit' },
        { id: 'rb', q: 2, t: 'Le robinet rouge verse', n: `${d.rb} L par minute`, k: 'un débit' },
        { id: 'prix', q: 3, t: '1 m³ d\'eau coûte', n: `${euros(d.prix)} €`, k: 'un prix' },
        { id: 'haut', t: 'La cuve est haute de', n: '1,80 m', k: 'une longueur' },
        { id: 'poids', t: 'Vide, la cuve pèse', n: '120 kg', k: 'une masse' },
        { id: 'tuyau', t: 'Le tuyau coûte', n: '18 €', k: 'un prix' }
    ],
    questions: (d) => [
        {
            t: 'Quel volume d\'eau faut-il, en m³ ?',
            u: 'm³', v: d.vol, nom: 'Le volume d\'eau', calc: `${fr(d.L)}×${fr(d.l)}×${fr(d.e)}`,
            aide: 'L\'eau forme un pavé droit : longueur, largeur, hauteur de l\'EAU.',
            pieges: [
                { c: `${fr(d.L)}×${fr(d.l)}×1,8`, m: 'On ne remplit pas la cuve jusqu\'en haut.' },
                { c: `${fr(d.L)}×${fr(d.l)}`, m: 'Ça, c\'est l\'aire du fond.' },
                { c: `${fr(d.L)}+${fr(d.l)}+${fr(d.e)}`, m: 'Un volume se multiplie, il ne s\'additionne pas.' }
            ]
        },
        {
            t: 'Combien de litres d\'eau cela fait-il ?',
            u: 'L', v: d.litres, nom: 'En litres', calc: `${fr(d.vol)}×1000`,
            aide: 'Un cube de 1 m de côté contient 1 000 litres.',
            pieges: [
                { c: `${fr(d.vol)}×100`, m: 'Dans 1 m³, il y a plus de 100 litres.' },
                { c: `${fr(d.vol)}×10`, m: 'Dans 1 m³, il y a bien plus de 10 litres.' }
            ]
        },
        {
            t: 'Les deux robinets coulent ensemble. En combien de minutes l\'eau est-elle au bon niveau ?',
            u: 'min', v: d.minutes, nom: 'Le remplissage', calc: `${d.litres}÷(${d.ra}+${d.rb})`,
            aide: 'En une minute, combien de litres arrivent en tout ?',
            pieges: [
                { c: `${d.litres}÷${d.ra}`, m: 'Les deux robinets coulent en même temps.' },
                { c: `${d.litres}÷${d.rb}`, m: 'Les deux robinets coulent en même temps.' },
                { c: `${d.litres}÷${d.ra}+${d.litres}÷${d.rb}`, m: 'À deux robinets, on va plus vite, pas moins vite.' }
            ]
        },
        {
            t: 'Combien coûte cette eau ?',
            u: '€', v: d.cout, nom: 'Le prix de l\'eau', calc: `${fr(d.vol)}×${fr(d.prix)}`,
            aide: 'Le prix est donné pour 1 m³. Combien de m³ avez-vous ?',
            pieges: [
                { c: `${d.litres}×${fr(d.prix)}`, m: 'Le prix est celui de 1 m³, pas celui de 1 litre.' },
                { c: `${fr(d.vol)}×${fr(d.prix)}+18`, m: 'On demande le prix de l\'eau, pas celui du tuyau.' }
            ]
        }
    ]
};

const DUREES = [1, 2, 3, 5];
const ecrans = {
    id: 'ecrans', titre: 'L\'enquête sur les écrans', theme: 'Moyenne et pourcentages',
    intro: 'Des élèves ont noté leur temps d\'écran par jour. Chacun de vous a un bout de l\'enquête.',
    fin: (d) => `En moyenne, ${fr(d.moy)} h d'écran par jour.`,
    tirer: (r) => tirerTantQue(r, () => {
        const N = unDe(r, [20, 25]);
        const e = [unDe(r, [4, 5, 6, 7]), unDe(r, [6, 7, 8, 9]), unDe(r, [3, 4, 5, 6])];
        e.push(N - e[0] - e[1] - e[2]);
        const d = { N, e, college: unDe(r, [300, 400, 500, 600]) };
        d.heures = e.reduce((s, x, i) => s + x * DUREES[i], 0);
        d.moy = rond(d.heures / N);
        d.trop = e[2] + e[3];
        d.pct = rond(d.trop / N * 100);
        d.nbCollege = d.college * d.pct / 100;
        return d;
    }, (d) => d.e[3] >= 1 && d.e[3] <= 5 && new Set(d.e).size === 4
        && d.pct !== 50 && Number.isInteger(d.nbCollege) && d.moy !== 2.75),
    cartes: (d) => [
        ...DUREES.map((h, i) => ({ id: `h${h}`, q: 0, t: `${h} heure${h > 1 ? 's' : ''} par jour, c'est`, n: `${d.e[i]} élève${d.e[i] > 1 ? 's' : ''}`, k: 'un nombre d\'élèves' })),
        { id: 'limite', q: 2, t: 'Le médecin conseille de ne pas dépasser', n: '2 h par jour', k: 'une durée' },
        { id: 'college', q: 3, t: 'Dans tout le collège, il y a', n: `${d.college} élèves`, k: 'un nombre d\'élèves' },
        { id: 'jours', t: 'L\'enquête a duré', n: '3 jours', k: 'une durée' },
        { id: 'age', t: 'Le plus jeune a', n: '11 ans', k: 'un âge' },
        { id: 'episode', t: 'Un épisode dure', n: '40 minutes', k: 'une durée' }
    ],
    questions: (d) => {
        const total = DUREES.map((h, i) => `${d.e[i]}×${h}`).join('+');
        return [
            {
                t: 'Combien d\'élèves ont répondu à l\'enquête ?',
                u: 'élèves', v: d.N, nom: 'Ont répondu', calc: d.e.join('+'),
                aide: 'Il faut les quatre morceaux de l\'enquête. Les avez-vous tous ?',
                pieges: [
                    { c: d.e.slice(0, 3).join('+'), m: 'Il manque un morceau de l\'enquête.' },
                    { c: DUREES.join('+'), m: 'Vous avez ajouté des heures. On compte des élèves.' }
                ]
            },
            {
                t: 'Quel est leur temps d\'écran moyen, en heures par jour ?',
                u: 'h', v: d.moy, nom: 'En moyenne', calc: `(${total})÷${d.N}`,
                aide: 'Combien d\'heures en ajoutant tous les élèves ? Puis on partage entre eux.',
                pieges: [
                    { c: `(${DUREES.join('+')})÷4`, m: 'Il n\'y a pas le même nombre d\'élèves à chaque durée.' },
                    { c: total, m: 'Ça, c\'est le total des heures. Il reste à partager.' }
                ]
            },
            {
                t: 'Quel pourcentage de ces élèves dépasse la durée conseillée ?',
                u: '%', v: d.pct, nom: 'Dépassent', calc: `(${d.e[2]}+${d.e[3]})÷${d.N}×100`,
                aide: 'Qui dépasse vraiment ? À la limite pile, on ne la dépasse pas.',
                pieges: [
                    { c: `(${d.e[1]}+${d.e[2]}+${d.e[3]})÷${d.N}×100`, m: 'À 2 heures pile, on ne dépasse pas.' },
                    { c: `${d.e[2]}+${d.e[3]}`, m: 'Ça, c\'est un nombre d\'élèves. On veut un pourcentage.' },
                    { c: `(${d.e[2]}+${d.e[3]})÷${d.N}`, m: 'Il reste à en faire un pourcentage.' },
                    { c: `${d.e[3]}÷${d.N}×100`, m: '3 heures, c\'est déjà trop.' }
                ]
            },
            {
                t: 'Si tout le collège faisait pareil, combien d\'élèves dépasseraient cette durée ?',
                u: 'élèves', v: d.nbCollege, nom: 'Dans le collège', calc: `${d.college}×${fr(d.pct)}÷100`,
                aide: 'Prenez le même pourcentage, mais de tout le collège.',
                pieges: [
                    { c: `${d.college}÷${fr(d.pct)}`, m: 'Prendre un pourcentage, ce n\'est pas diviser par lui.' },
                    { c: `${d.college}−${fr(d.pct)}`, m: `${fr(d.pct)}, c'est un pourcentage, pas un nombre d'élèves.` }
                ]
            }
        ];
    }
};

export const PROBLEMES = [chambre, piscine, trajet, cuve, ecrans];
export const problemeDe = (id) => PROBLEMES.find((p) => p.id === id) || PROBLEMES[0];
export { DUREES };

/**
 * DES NOMBRES OÙ UN RAISONNEMENT FAUX NE TOMBE PAS SUR LA BONNE RÉPONSE.
 *
 * Mesuré sur 2 000 tirages : une chambre de 6 m sur 3 m a 45 m² de murs, et son
 * VOLUME fait 45 aussi. L'équipe qui multipliait tout avait juste, et repartait
 * avec l'idée fausse confirmée. On retire donc tant qu'un des pièges du problème
 * donne la même valeur que le corrigé.
 */
export function tirerLesNombres(probleme, r) {
    let d;
    for (let i = 0; i < 200; i++) {
        d = probleme.tirer(r);
        const trompeur = probleme.questions(d).some((q) => q.pieges
            .some((p) => Math.abs((p.c !== undefined ? valeur(p.c) : p.v) - q.v) < 0.0051));
        if (!trompeur) return d;
    }
    return d;
}
