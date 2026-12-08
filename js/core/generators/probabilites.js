// LES PROBABILITÉS — niveau quatrième, et deux épreuves en troisième (temps D).
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, progression de quatrième : « Probabilités ». Mesuré avant d'écrire une
// ligne : ZÉRO exercice sur 238. C'est, avec les statistiques, l'un des deux
// chapitres entièrement absents du catalogue, et il les a mis tous les deux en
// tête de sa liste de travail.
//
// ── LA DÉCISION QUI COMMANDE CE FICHIER : AUCUNE FRACTION NE SE SIMPLIFIE ──
//
// La probabilité d'obtenir un nombre pair avec un dé vaut 3/6, et vaut aussi
// 1/2. Les deux écritures sont justes, un professeur accepte les deux — et un
// logiciel doit en choisir UNE. Quel que soit le choix, la moitié des élèves
// qui ont raison seraient comptés faux.
//
// ON NE CHOISIT DONC PAS : on fabrique les situations de telle sorte que la
// fraction soit DÉJÀ irréductible. 3 boules rouges sur 8, c'est 3/8, et il n'y
// a rien à simplifier — la question n'a plus qu'une seule écriture possible.
//
// LE PRIX EST ASSUMÉ, et il faut le dire : l'élève ne rencontre pas ici le
// moment où l'on simplifie une probabilité. Ce moment existe, il appartient au
// chapitre des fractions, et il a ses exercices. Ce qu'on travaille ici est
// autre chose : compter les cas favorables, compter les cas possibles, et ne
// pas les intervertir.
//
// ── ET LE DÉNOMINATEUR NE SE RECOMPTE PAS ──────────────────────────────────
//
// C'est la faute du chapitre : on compte les cas favorables, puis on compte
// les cas possibles EN OUBLIANT ceux qu'on vient de compter. « 3 rouges et 5
// bleues » donne 3/5 au lieu de 3/8. Chaque énoncé dit donc combien il y a de
// boules EN TOUT, et la correction y revient.
//
// Pur : aucune dépendance au DOM, il se teste sous Node.

import { makeItem, finalizeChoices, OUTILS_ICI } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { pgcd } from '../arithmetique.js';
import { enFrancais } from '../statistiques.js';
import { tableauDeuxDesSvg, arbreSvg } from '../figuresProba.js';

const S_VOCABULAIRE = 'don.proba.vocabulaire';
const S_CALCULER = 'don.proba.calculer';
const S_CONTRAIRE = 'don.proba.contraire';
const S_DEUX = 'don.proba.deux-epreuves';

const choisir = (liste, rng) => liste[rng.int(0, liste.length - 1)];

/** Une case à remplir dans l'énoncé — voir `aTrous` dans core/activities/numeric.js. */
const trou = (i) => `<u class="np-trou" data-trou="${i}">&nbsp;?&nbsp;</u>`;

/** La fraction à remplir, numérateur sur dénominateur — jamais à la barre oblique. */
const fractionATrous = () => '<span class="fraction fraction--grande">'
    + `<span class="fraction-num">${trou(0)}</span>`
    + `<span class="fraction-den">${trou(1)}</span></span>`;

/**
 * « 6/36, soit 1/6 » : la fraction telle qu'on l'a comptée, puis sa forme
 * simple quand elle en a une. Les deux sont justes (voir `fractionsEgales`) ;
 * la correction les écrit toutes les deux, pour que celui qui a simplifié
 * s'y retrouve autant que celui qui ne l'a pas fait.
 */
function fractionEtSimple(n, d) {
    const g = pgcd(n, d);
    return g > 1 ? `${n}/${d}, soit ${n / g}/${d / g}` : `${n}/${d}`;
}

// ── LES SITUATIONS ─────────────────────────────────────────────────────────
//
// TROIS FAMILLES, ET ELLES NE SE VALENT PAS. Le sac de boules se compte à la
// main ; la roue se lit sur un dessin qu'on n'a pas, donc son énoncé doit dire
// les secteurs un par un ; le dé a un nombre de faces fixe, ce qui rend le
// dénominateur évident — c'est justement pour cela qu'il ouvre le chapitre.
const SACS = [
    { contenant: 'Un sac', objets: 'boules', un: 'une boule', genre: 'f',
        couleurs: ['rouges', 'bleues', 'vertes', 'jaunes'], singulier: ['rouge', 'bleue', 'verte', 'jaune'] },
    { contenant: 'Une boîte', objets: 'jetons', un: 'un jeton', genre: 'm',
        couleurs: ['noirs', 'blancs', 'gris'], singulier: ['noir', 'blanc', 'gris'] },
    { contenant: 'Une trousse', objets: 'stylos', un: 'un stylo', genre: 'm',
        couleurs: ['bleus', 'verts', 'rouges'], singulier: ['bleu', 'vert', 'rouge'] }
];

// ── LES DESSINS DES DEUX ÉPREUVES (remarque 120) — voir core/figuresProba.js ──

/** Le tableau vide des deux dés, en outil : gratuit, il ne dit que « 36 cases ». */
const OUTIL_TABLEAU = () => ({ id: 'tableau', label: '🎲 Le tableau',
    html: tableauDeuxDesSvg() });

const PF_ = ['Pile', 'Face'];
/** L'arbre d'une pièce puis d'un dé à 6 faces. */
const arbrePieceDe = ({ probas = false, marquer } = {}) => arbreSvg({
    premiers: PF_.map(nom => ({ nom, p: [1, 2] })),
    seconds: () => Array.from({ length: 6 }, (v, k) => ({ nom: String(k + 1), p: [1, 6] })),
    probas, marquer
});

const ROUES = [
    { nom: 'Une roue de loterie', secteurs: 'secteurs', un: 'un secteur', genre: 'm',
        couleurs: ['rouges', 'verts', 'bleus'], singulier: ['rouge', 'vert', 'bleu'] },
    { nom: 'Une cible', secteurs: 'zones', un: 'une zone', genre: 'f',
        couleurs: ['noires', 'blanches', 'grises'], singulier: ['noire', 'blanche', 'grise'] }
];

/**
 * DEUX NOMBRES DONT LA FRACTION NE SE SIMPLIFIE PAS.
 *
 * On tire le total, puis un nombre de cas favorables premier avec lui. La
 * boucle est bornée par construction : pour tout total au-dessus de 2 il
 * existe au moins un entier entre 1 et total − 1 qui lui est premier (le 1
 * lui-même), donc elle trouve toujours — et le `garde` ne sert qu'à ne jamais
 * dépendre de cette démonstration pour que le logiciel réponde.
 */
function casIrreductibles(rng, totalMin = 7, totalMax = 12) {
    const total = rng.int(totalMin, totalMax);
    const possibles = [];
    for (let k = 2; k < total - 1; k++) if (pgcd(k, total) === 1) possibles.push(k);
    // On évite 1 et total − 1 quand on peut : « une seule boule rouge » rend la
    // question presque triviale, et son contraire aussi.
    const favorables = possibles.length ? choisir(possibles, rng) : 1;
    return { total, favorables };
}

// ── LES ILLUSTRATIONS ──────────────────────────────────────────────────────
//
// RÉMY, carnet du 24 octobre : « Je trouve que tu pourrais faire des
// illustrations avec des roues de couleurs, des urnes etc. »
//
// IL REPREND UNE PHRASE QUI ÉTAIT DÉJÀ ÉCRITE ICI, en tête des situations :
// « la roue se lit sur un dessin qu'on n'a pas, donc son énoncé doit dire les
// secteurs un par un ». On avait contourné le manque par des mots ; il
// demande de combler le manque.
//
// ET CE N'EST PAS DE L'ORNEMENT. Un énoncé de probabilité décrit une
// situation matérielle — un sac, une roue — et tout le travail consiste à
// voir les cas possibles D'UN COUP. « 5 boules rouges et 4 bleues » demande
// de se représenter neuf boules ; le dessin les montre, et l'élève compte
// au lieu de reconstruire.
//
// LA COULEUR NE PORTE AUCUNE INFORMATION QUE LE TEXTE NE PORTE PAS. Un élève
// daltonien lit « 5 boules rouges et 4 boules bleues » dans l'énoncé et
// répond exactement comme les autres : le dessin aide, il ne décide pas.
// C'est la même règle que les pièces du pavage (voir `core/teintesPieces.js`),
// et elle se garde en écrivant le compte DANS la phrase, jamais seulement
// dans le dessin.

/**
 * L'ENCRE D'UNE COULEUR NOMMÉE, masculin ou féminin, singulier ou pluriel.
 *
 * On compare un PRÉFIXE et non le mot entier : les situations écrivent
 * « blanches », « verte », « gris », et une table à double entrée pour chaque
 * accord serait sept fois plus longue pour la même chose. Une couleur
 * inconnue rend un gris pâle plutôt que rien : un dessin sans fond se lit
 * encore, un dessin qui jette ne se lit pas.
 */
function encreDe(mot) {
    const m = String(mot || '').toLowerCase();
    if (m.startsWith('roug')) return '#ef4444';
    if (m.startsWith('bleu')) return '#3b82f6';
    if (m.startsWith('vert')) return '#22c55e';
    if (m.startsWith('jaun')) return '#eab308';
    if (m.startsWith('noir')) return '#1f2937';
    if (m.startsWith('blanc')) return '#ffffff';
    if (m.startsWith('gris')) return '#9ca3af';
    return '#cbd5e1';
}

/**
 * LE SAC, ET CE QU'IL Y A DEDANS — « des urnes etc. »
 *
 * LES BOULES SONT RANGÉES, ET C'EST VOULU : quatre par rangée, alignées. Un
 * sac de douze boules jetées au hasard se recompte trois fois avant que
 * l'élève soit sûr de son dénominateur, et c'est justement le dénominateur
 * qui se trompe le plus souvent dans ce chapitre.
 *
 * LE CONTOUR SOMBRE SERT À DEUX CHOSES : il détache les boules blanches du
 * fond blanc — la boîte de jetons en a —, et il tient la figure quand on
 * imprime en noir et blanc.
 */
function sacSvg(favorables, autres, couleurA, couleurB) {
    const total = favorables + autres;
    const parRangee = 4;
    const rangees = Math.ceil(total / parRangee);
    const r = 11, pas = 28;
    const H = 72 + rangees * pas;
    const boules = [];
    for (let k = 0; k < total; k++) {
        const ligne = Math.floor(k / parRangee);
        const dansLaLigne = Math.min(parRangee, total - ligne * parRangee);
        const col = k % parRangee;
        // CHAQUE RANGÉE EST CENTRÉE SUR ELLE-MÊME : la dernière en compte
        // souvent moins, et collée à gauche elle donne l'air d'un sac qui
        // penche.
        const x = 100 - (dansLaLigne - 1) * pas / 2 + col * pas;
        const y = 60 + ligne * pas;
        // LA CLASSE N'EST PAS DÉCORATIVE : c'est par elle qu'on compte les
        // boules sans attraper autre chose. L'épreuve qui les comptait par
        // `<circle` ramassait aussi l'axe de la roue, et celle qui comptait
        // les secteurs par `<path` ramassait la flèche — 12 pour 11.
        boules.push(`<circle class="pb-boule" cx="${x}" cy="${y}" r="${r}" fill="${
            k < favorables ? couleurA : couleurB
        }" stroke="#1f2937" stroke-width="1.5"/>`);
    }
    return `<svg class="pb-sac" viewBox="0 0 200 ${H}" width="100%" role="img"
        aria-label="Un sac contenant ${favorables} et ${autres} objets de deux couleurs.">
        <path d="M 34 26 L 34 ${H - 30} Q 34 ${H - 8} 56 ${H - 8}
            L 144 ${H - 8} Q 166 ${H - 8} 166 ${H - 30} L 166 26"
            fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="26" y1="26" x2="174" y2="26" stroke="currentColor" stroke-width="3"
            stroke-linecap="round"/>
        ${boules.join('')}</svg>`;
}

/**
 * LA ROUE — « des roues de couleurs ».
 *
 * TOUS LES SECTEURS ONT LA MÊME OUVERTURE, et c'est le fond du sujet : la
 * règle « cas favorables sur cas possibles » ne vaut QUE si toutes les issues
 * ont la même chance. L'énoncé le dit en toutes lettres (« TOUS DE MÊME
 * TAILLE ») ; le dessin doit le MONTRER, sinon il contredit la phrase qui le
 * surplombe.
 *
 * LA FLÈCHE EST UN REPÈRE, pas un résultat : elle montre où l'on lit, et elle
 * pointe toujours vers le haut. Une flèche posée sur un secteur coloré
 * laisserait croire que la roue s'est déjà arrêtée.
 */
function roueSvg(favorables, autres, couleurA, couleurB) {
    const total = favorables + autres;
    const R = 62, cx = 80, cy = 80;
    const parts = [];
    for (let k = 0; k < total; k++) {
        // ON PART DU HAUT ET ON TOURNE DANS LE SENS DES AIGUILLES : le
        // premier secteur est alors celui que la flèche désigne, ce qui fait
        // lire le dessin dans le même ordre que la phrase.
        //
        // ET LA ROUE EST TOURNÉE D'UN DEMI-SECTEUR. Vu sur l'image : sans ce
        // décalage, le haut tombe sur la LIMITE entre le premier secteur et le
        // dernier, et la flèche semble désigner un trait plutôt qu'une zone.
        // Une roue de loterie se lit au milieu d'un secteur, pas sur sa coupe.
        const depart = -Math.PI / 2 - Math.PI / total;
        const a1 = depart + (2 * Math.PI * k) / total;
        const a2 = depart + (2 * Math.PI * (k + 1)) / total;
        const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
        const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
        parts.push(`<path class="pb-secteur" d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)}
            A ${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z"
            fill="${k < favorables ? couleurA : couleurB}"
            stroke="#1f2937" stroke-width="1.5" stroke-linejoin="round"/>`);
    }
    return `<svg class="pb-roue" viewBox="0 0 160 164" width="100%" role="img"
        aria-label="Une roue partagée en ${total} secteurs de même taille,
            dont ${favorables} d'une couleur et ${autres} de l'autre.">
        ${parts.join('')}
        <circle cx="${cx}" cy="${cy}" r="6" fill="currentColor"/>
        <path d="M ${cx} 4 L ${cx - 9} 20 L ${cx + 9} 20 Z" fill="currentColor"/></svg>`;
}

// ── LES SEPT MARCHES ───────────────────────────────────────────────────────

export const ETAPES = [
    { id: 'certain', temps: 'A', titre: 'Certain, impossible ou possible ?', skill: S_VOCABULAIRE },
    { id: 'echelle', temps: 'A', titre: 'Est-ce une probabilité ?', skill: S_VOCABULAIRE },
    { id: 'sac', temps: 'B', titre: 'Tirer dans un sac', skill: S_CALCULER },
    { id: 'roue', temps: 'B', titre: 'La roue et ses secteurs', skill: S_CALCULER },
    { id: 'pas-cette-couleur', temps: 'B', titre: 'Ne PAS tirer cette couleur', skill: S_CONTRAIRE },
    { id: 'contraire', temps: 'C', titre: 'La probabilité du contraire', skill: S_CONTRAIRE },
    { id: 'comparer', temps: 'C', titre: 'Où a-t-on le plus de chances ?', skill: S_CALCULER },
    // LA TROISIÈME — voir le temps D, plus bas. « Les Probabilités » de 4e
    // épingle ses sept marches dans le catalogue (`params.marches`) : un
    // élève de quatrième ne voit pas arriver un arbre qu'on ne lui a pas
    // appris. « Probabilités : deux épreuves » épingle les six-ci.
    { id: 'issues', temps: 'D', titre: 'Combien d\'issues ?', skill: S_DEUX },
    { id: 'deux-des', temps: 'D', titre: 'Deux dés : le tableau', skill: S_DEUX },
    { id: 'piece-de', temps: 'D', titre: 'Une pièce, puis un dé : l\'arbre', skill: S_DEUX },
    { id: 'avec-remise', temps: 'D', titre: 'Deux tirages, avec remise', skill: S_DEUX },
    { id: 'sans-remise', temps: 'D', titre: 'Deux tirages, sans remise', skill: S_DEUX },
    { id: 'au-moins-un', temps: 'D', titre: '« Au moins un » : par le contraire', skill: S_DEUX }
];

const TEMPS = {
    A: 'A — ce qu\'une probabilité peut valoir',
    B: 'B — compter les cas',
    C: 'C — raisonner',
    D: 'D — deux épreuves (3e)'
};

/** Une question d'une marche : l'énoncé, la réponse, la correction. */
export function question(etape, rng) {

    // ── TEMPS A : CE QU'UNE PROBABILITÉ PEUT VALOIR ────────────────────────

    if (etape.id === 'certain') {
        // LES TROIS RÉPONSES REVIENNENT À PARTS ÉGALES. Tirées au hasard dans
        // une liste d'énoncés, elles tombaient six fois « possible » d'affilée
        // — et l'élève répond « possible » sans lire, ce qui est exactement
        // l'inverse de ce que la marche travaille.
        const quoi = choisir(['certain', 'impossible', 'possible'], rng);
        const SITUATIONS = {
            certain: [
                { fait: 'On lance un dé à 6 faces', evt: 'obtenir un nombre inférieur à 7' },
                { fait: 'On tire une boule dans un sac qui ne contient que des boules rouges',
                    evt: 'tirer une boule rouge' },
                { fait: 'On choisit un jour de la semaine au hasard',
                    evt: 'tomber sur un jour dont le nom finit par « i »' }
            ],
            impossible: [
                { fait: 'On lance un dé à 6 faces', evt: 'obtenir 8' },
                { fait: 'On tire une boule dans un sac qui ne contient que des boules rouges',
                    evt: 'tirer une boule verte' },
                { fait: 'On choisit un mois de l\'année au hasard', evt: 'tomber sur un mois de 40 jours' }
            ],
            possible: [
                { fait: 'On lance un dé à 6 faces', evt: 'obtenir un nombre pair' },
                { fait: 'On tire une boule dans un sac de 3 rouges et 5 bleues',
                    evt: 'tirer une boule bleue' },
                { fait: 'On choisit une lettre de l\'alphabet au hasard', evt: 'tomber sur une voyelle' }
            ]
        };
        const c = choisir(SITUATIONS[quoi], rng);
        return {
            enonce: `${c.fait}.`,
            question: `L'événement « ${c.evt} » est…`,
            kind: 'choice', reponse: quoi, choix: ['certain', 'impossible', 'possible'],
            pourquoi: quoi === 'certain'
                ? 'Cet événement arrive à TOUS les coups : sa probabilité vaut 1.'
                : quoi === 'impossible'
                    ? 'Cet événement ne peut JAMAIS arriver : sa probabilité vaut 0.'
                    : 'Cet événement arrive parfois, et parfois non : sa probabilité est '
                        + 'strictement entre 0 et 1.',
            aide: 'Trois questions, dans cet ordre : est-ce que ça arrive à tous les coups '
                + '(certain) ? est-ce que ça ne peut jamais arriver (impossible) ? sinon, '
                + 'c\'est possible.'
        };
    }

    if (etape.id === 'echelle') {
        // UNE PROBABILITÉ VIT ENTRE 0 ET 1, BORNES COMPRISES. La faute qu'on
        // attrape ici n'est pas une faute de vocabulaire : c'est un élève qui a
        // divisé les cas possibles par les cas favorables au lieu du contraire,
        // et qui obtient 8/3. Savoir que le résultat est impossible, c'est
        // savoir qu'on s'est trompé — et c'est la seule vérification qu'il
        // puisse faire seul.
        const faux = choisir(['1,4', '2,5', '1,2', '−0,3', '7'], rng);
        const justes = rng.shuffle(['0', '1', '0,25', '0,5', '0,9', '0,08']).slice(0, 3);
        // LES QUATRE VALEURS SONT DANS L'ÉNONCÉ POUR LE PAPIER.
        //
        // VU SUR LE PDF, et invisible à l'écran : « Laquelle de ces valeurs ne
        // peut PAS être une probabilité ? » — et aucune valeur nulle part. Les
        // quatre propositions sont des BOUTONS, et une feuille imprimée n'a pas
        // de boutons. La question n'était pas difficile, elle était sans
        // réponse possible — et elle tombait trois fois sur la même page.
        //
        // C'est la deuxième fois dans la journée : la marche « lequel de ces
        // nombres divise 24 ? » avait exactement le même défaut. Une garde du
        // catalogue le tient maintenant pour tout le dépôt.
        const quatre = [faux, ...justes]
            .sort((x, y) => Number(x.replace(',', '.').replace('−', '-'))
                - Number(y.replace(',', '.').replace('−', '-')));
        return {
            enonce: '',
            question: 'Laquelle de ces valeurs ne peut PAS être une probabilité ?',
            papier: `Parmi ${quatre.slice(0, 3).join(' ; ')} et ${quatre[3]}, `
                + 'laquelle ne peut PAS être une probabilité ?',
            kind: 'choice', reponse: faux, choix: [faux, ...justes],
            pourquoi: `Une probabilité est toujours comprise entre 0 et 1. ${faux} ne l'est `
                + 'pas : ce n\'est donc pas une probabilité. 0 et 1 en sont, eux — ils disent '
                + '« impossible » et « certain ».',
            aide: 'Une probabilité se place entre 0 et 1, bornes COMPRISES. Si un calcul en '
                + 'donne une plus grande que 1, c\'est le calcul qui est faux — souvent les '
                + 'cas possibles et les cas favorables ont été intervertis.'
        };
    }

    // ── TEMPS B : COMPTER LES CAS ──────────────────────────────────────────

    if (etape.id === 'sac' || etape.id === 'pas-cette-couleur') {
        const h = choisir(SACS, rng);
        const { total, favorables } = casIrreductibles(rng);
        const autres = total - favorables;
        const i = rng.int(0, h.couleurs.length - 2);
        const j = i + 1;
        const pasCelle = etape.id === 'pas-cette-couleur';
        const num = pasCelle ? autres : favorables;
        // LE GENRE EST ÉCRIT, ET IL SERT TROIS FOIS DANS LA MÊME QUESTION.
        // Lu sur la sortie : « On en tire UN au hasard » devant des boules, et
        // « c'est tirer L'BOULE jaune » — une élision fabriquée par un
        // remplacement qui ne pouvait pas marcher. Un énoncé mal accordé fait
        // trébucher la lecture au moment précis où l'on demande de compter
        // avec attention.
        const article = h.genre === 'f' ? 'une' : 'un';
        const objet = h.objets.replace(/s$/, '');
        return {
            // LE TOTAL RESTE ÉCRIT — c'est le dénominateur, et la correction y
            // revient —, mais il tient entre parenthèses. Le nom de l'objet ne
            // se répète plus trois fois, et « sans regarder » est passé dans
            // l'aide : ce qui compte, « au hasard », est resté. 169 caractères
            // mesurés, 112 après. Rémy : « les énoncés doivent être plus
            // court, vraiment sans exception ».
            enonce: `${h.contenant} : ${favorables} ${h.objets} ${h.couleurs[i]} et ${
                autres} ${h.couleurs[j]} (${total} en tout). `
                + `On en tire ${article} au hasard.`,
            question: pasCelle
                // « NE PAS tirer DE boule verte » : après une négation, l'article
                // indéfini devient « de ». « ne pas tirer une boule verte » se
                // comprend, mais ne se dit pas.
                ? `Probabilité de NE PAS tirer de ${objet} ${h.singulier[i]} ?`
                : `Probabilité de tirer ${article} ${objet} ${h.singulier[i]} ?`,
            htmlReponse: fractionATrous(),
            // LE DESSIN DE LA SITUATION — « des urnes etc. ». Les favorables
            // d'abord, pour que le dessin se lise dans l'ordre de la phrase.
            figure: sacSvg(favorables, autres, encreDe(h.singulier[i]), encreDe(h.singulier[j])),
            // ET LES MÊMES NOMBRES EN CLAIR, POUR LA FEUILLE.
            //
            // Le dessin ci-dessus est du SVG : il vit à l'écran et nulle part
            // ailleurs. Une fiche se trace en jsPDF, qui ne sait pas lire du
            // SVG — elle a besoin des nombres, pas de l'image. On les range
            // donc à côté, et `ui/fiches/donnees.js` redessine la même chose
            // avec ses outils à lui. C'est la seule façon qu'un élève voie la
            // MÊME situation à l'écran et sur le papier.
            dessin: { forme: 'sac', favorables, autres,
                couleurA: encreDe(h.singulier[i]), couleurB: encreDe(h.singulier[j]) },
            kind: 'numeric', reponse: `${num}|${total}`, cases: 2,
            pourquoi: pasCelle
                ? `Ne pas tirer ${article} ${objet} ${h.singulier[i]}, c'est en tirer ${article} `
                    + `${h.singulier[j]} : ${autres} cas favorables sur ${total} `
                    + `possibles, donc ${autres}/${total}. On aurait aussi pu faire 1 − ${
                        favorables}/${total}.`
                : `${favorables} cas favorables sur ${total} possibles : la probabilité vaut `
                    + `${favorables}/${total}. Le dénominateur est le nombre TOTAL d'objets, `
                    + `pas le nombre d'objets de l'autre couleur.`,
            aide: 'Le numérateur compte les cas FAVORABLES, le dénominateur les cas POSSIBLES '
                + '— c\'est-à-dire TOUT ce qu\'il y a dans le sac, l\'objet cherché compris.'
        };
    }

    if (etape.id === 'roue') {
        const h = choisir(ROUES, rng);
        const { total, favorables } = casIrreductibles(rng, 8, 13);
        const autres = total - favorables;
        const i = rng.int(0, h.couleurs.length - 2);
        const j = i + 1;
        return {
            // « ÉGALES » DEVANT DES ZONES, « ÉGAUX » DEVANT DES SECTEURS. Lu sur
            // la sortie : « Une cible est partagée en 10 zones TOUS DE MÊME
            // TAILLE ». Puis raccourci : « TOUTES DE MÊME TAILLE » portait
            // l'énoncé à 171 caractères, au-delà du plafond de 160 — vu par
            // l'épreuve d'automatismes, qui tire ses rangs plus loin que les six
            // premiers. Le mot reste en capitales : c'est lui qui rend juste la
            // règle « favorables sur possibles ».
            enonce: `${h.nom} est partagée en ${total} ${h.secteurs} ${
                h.genre === 'f' ? 'ÉGALES' : 'ÉGAUX'} : `
                + `${favorables} sont ${h.couleurs[i]} et ${autres} sont ${h.couleurs[j]}. `
                + 'On la fait tourner.',
            question: `Quelle est la probabilité de s'arrêter sur ${h.genre === 'f' ? 'une' : 'un'} ${
                h.secteurs.replace(/s$/, '')} ${h.singulier[i]} ?`,
            htmlReponse: fractionATrous(),
            // LA ROUE, ENFIN DESSINÉE — « des roues de couleurs ». Le
            // commentaire des situations disait « la roue se lit sur un dessin
            // qu'on n'a pas » : elle en a un.
            figure: roueSvg(favorables, autres, encreDe(h.singulier[i]), encreDe(h.singulier[j])),
            dessin: { forme: 'roue', favorables, autres,
                couleurA: encreDe(h.singulier[i]), couleurB: encreDe(h.singulier[j]) },
            kind: 'numeric', reponse: `${favorables}|${total}`, cases: 2,
            pourquoi: `${favorables} ${h.secteurs} favorables sur ${total} : la probabilité vaut `
                + `${favorables}/${total}.`,
            // LE « TOUS DE MÊME TAILLE » N'EST PAS UNE PRÉCAUTION DE STYLE :
            // sans lui, l'énoncé est faux. La règle « cas favorables sur cas
            // possibles » ne vaut QUE si toutes les issues ont la même chance,
            // et une roue à secteurs inégaux n'est pas dans ce cas.
            aide: 'La règle « cas favorables sur cas possibles » ne vaut que si toutes les '
                + 'issues ont la MÊME chance — ici, parce que les secteurs sont tous de même '
                + 'taille. C\'est pour cela que l\'énoncé le précise.'
        };
    }

    // ── TEMPS C : RAISONNER ────────────────────────────────────────────────

    if (etape.id === 'contraire') {
        const p = rng.int(1, 9) / 10;
        const SUJETS = [
            { quoi: 'qu\'il pleuve demain', contraire: 'qu\'il ne pleuve pas demain' },
            { quoi: 'que le train soit à l\'heure', contraire: 'que le train soit en retard' },
            { quoi: 'de gagner une partie', contraire: 'de ne pas gagner la partie' },
            { quoi: 'que l\'ampoule tombe en panne', contraire: 'que l\'ampoule ne tombe pas en panne' }
        ];
        const c = choisir(SUJETS, rng);
        const reste = Math.round((1 - p) * 10) / 10;
        return {
            enonce: `La probabilité ${c.quoi} est de ${enFrancais(p)}.`,
            question: `Quelle est la probabilité ${c.contraire} ?`,
            kind: 'numeric', reponse: reste, decimal: true,
            pourquoi: `Les deux événements sont contraires : leurs probabilités font 1 à elles `
                + `deux. Donc 1 − ${enFrancais(p)} = ${enFrancais(reste)}.`,
            aide: 'Un événement arrive, ou il n\'arrive pas — il n\'y a pas de troisième '
                + 'possibilité. Les deux probabilités font donc 1 ensemble, et celle du '
                + 'contraire vaut 1 MOINS celle de l\'événement.'
        };
    }

    // ── TEMPS D : DEUX ÉPREUVES — LA TROISIÈME ─────────────────────────────
    //
    // Rémy, remarque 100 : « 2? oui » — combler la 3e avant le brevet. Les
    // sept marches au-dessus s'arrêtent à UNE épreuve : un sac, une roue, un
    // dé. Le brevet en demande deux de suite — deux dés, deux tirages, une
    // pièce puis un dé —, et c'était le seul morceau du programme de
    // probabilités que rien ne posait.
    //
    // ICI, UNE FRACTION ÉGALE EST JUSTE — et c'est la règle du haut, pas son
    // contraire. Elle disait : 3/6 et 1/2 sont tous deux justes, et un
    // logiciel qui choisit compte faux la moitié des élèves qui ont raison ;
    // on fabriquait donc des situations déjà irréductibles. Avec deux
    // épreuves on ne le peut plus : « obtenir 7 avec deux dés », c'est 6/36,
    // et aucune situation honnête ne le rend irréductible. On ne choisit
    // donc toujours pas — on accepte les deux (`fractionsEgales`, voir
    // `memeFraction` dans core/items.js), et la correction écrit les deux.

    if (etape.id === 'issues') {
        // L'ARBRE SE COMPTE PAR UNE MULTIPLICATION. La faute : ajouter —
        // « une pièce et un dé, 2 + 6 = 8 issues ». Elle se reconnaît au
        // nombre tapé, et le diagnostic la nomme.
        const PF = ['Pile', 'Face'];
        const DE = (n) => Array.from({ length: n }, (v, k) => String(k + 1));
        const RVB = ['rouge', 'verte', 'bleue'];
        const S = [
            { fait: 'On lance une pièce, puis un dé à 6 faces', a: 2, b: 6,
                exemple: '(Pile ; 1), (Pile ; 2)… (Face ; 6)', noms: [PF, DE(6)] },
            { fait: 'On lance deux dés à 6 faces, l\'un après l\'autre', a: 6, b: 6,
                exemple: '(1 ; 1), (1 ; 2)… (6 ; 6)', tableau: true },
            { fait: 'On lance un dé à 4 faces, puis une pièce', a: 4, b: 2,
                exemple: '(1 ; Pile), (1 ; Face)… (4 ; Face)', noms: [DE(4), PF] },
            { fait: 'On fait tourner une roue de 5 secteurs numérotés, puis on lance une pièce', a: 5, b: 2,
                exemple: '(1 ; Pile)… (5 ; Face)', noms: [DE(5), PF] },
            { fait: 'Un sac contient une boule rouge, une verte et une bleue. On en tire une, '
                + 'on la remet, et on en tire une seconde', a: 3, b: 3,
                exemple: '(rouge ; rouge), (rouge ; verte)… (bleue ; bleue)', noms: [RVB, RVB] }
        ];
        const c = choisir(S, rng);
        const n = c.a * c.b;
        return {
            enonce: `${c.fait}.`,
            question: 'Combien y a-t-il d\'issues possibles ?',
            kind: 'numeric', reponse: n,
            diagnostics: c.a + c.b === n ? [] : [{ value: c.a + c.b,
                why: `${c.a} + ${c.b} : tu as ajouté. Chacune des ${c.a} issues de la première `
                    + `épreuve se combine avec chacune des ${c.b} de la seconde : on multiplie.` }],
            pourquoi: `Chacune des ${c.a} issues de la première épreuve se combine avec chacune des `
                + `${c.b} de la seconde : ${c.a} × ${c.b} = ${n} issues — ${c.exemple}.`,
            aide: c.tableau
                ? 'Fais le tableau : une ligne par face du premier dé, une colonne par face du '
                    + 'second. Chaque case est une issue.'
                : 'Dessine l\'arbre : une branche par issue de la première épreuve, et au bout de '
                    + 'CHACUNE, autant de branches que la seconde a d\'issues.',
            aide2: c.tableau
                ? 'On compte les cases : 6 lignes de 6. Ce n\'est pas une addition.'
                : 'On compte les bouts de branches. Ce n\'est pas une addition.',
            // LE DESSIN DE L'INDICE (remarque 120) : l'arbre lui-même, sans
            // probabilités — les bouts de branches se comptent. Deux dés, c'est
            // 36 bouts : le tableau les range mieux qu'un arbre illisible.
            schemas: [c.tableau
                ? tableauDeuxDesSvg()
                : arbreSvg({ premiers: c.noms[0].map(nom => ({ nom })),
                    seconds: () => c.noms[1].map(nom => ({ nom })) })]
        };
    }

    if (etape.id === 'deux-des') {
        // LA FAUTE CÉLÈBRE : « 11 sommes, de 2 à 12, donc 1/11 ». Les onze
        // sommes n'ont pas la même chance — 7 se fait de six façons, 2 d'une
        // seule —, et c'est le tableau à double entrée qui le montre.
        const evt = choisir(['somme', 'somme', 'somme', 'double'], rng);
        if (evt === 'double') {
            return {
                enonce: 'On lance deux dés à 6 faces.',
                question: 'Quelle est la probabilité d\'obtenir un double (deux fois le même nombre) ?',
                htmlReponse: fractionATrous(),
                kind: 'numeric', reponse: '6|36', cases: 2, fractionsEgales: true,
                diagnostics: [{ value: '6|11',
                    why: 'Il y a 36 couples, pas 11 sommes : (2 ; 5) et (5 ; 2) sont deux issues différentes.' }],
                pourquoi: `Les doubles : (1 ; 1), (2 ; 2)… (6 ; 6), soit 6 cas favorables sur 36 `
                    + `possibles : ${fractionEtSimple(6, 36)}.`,
                aide: 'Fais le tableau à double entrée : 6 lignes pour le premier dé, 6 colonnes '
                    + 'pour le second, 36 cases en tout.',
                aide2: 'Les doubles sont sur la diagonale du tableau.',
                outils: [OUTIL_TABLEAU()],
                schemas: [tableauDeuxDesSvg(), tableauDeuxDesSvg({ marquer: (a, b) => a === b })]
            };
        }
        const s = rng.int(2, 12);
        const couples = [];
        for (let a = 1; a <= 6; a++) if (s - a >= 1 && s - a <= 6) couples.push(`(${a} ; ${s - a})`);
        const k = couples.length;
        return {
            enonce: 'On lance deux dés à 6 faces et on ajoute les deux nombres obtenus.',
            question: `Quelle est la probabilité d'obtenir une somme égale à ${s} ?`,
            htmlReponse: fractionATrous(),
            kind: 'numeric', reponse: `${k}|36`, cases: 2, fractionsEgales: true,
            diagnostics: [{ value: '1|11',
                why: 'Les 11 sommes, de 2 à 12, n\'ont pas toutes la même chance : 7 se fait de '
                    + 'six façons, 2 d\'une seule. On compte les 36 couples, pas les sommes.' }],
            pourquoi: `${k === 1 ? 'Un seul couple donne' : `${k} couples donnent`} ${s} : `
                + `${couples.join(', ')}. ${k} cas favorable${k > 1 ? 's' : ''} sur 36 possibles : `
                + `${fractionEtSimple(k, 36)}.`,
            aide: 'Fais le tableau à double entrée : 6 lignes pour le premier dé, 6 colonnes '
                + 'pour le second, la somme dans chaque case — 36 cases en tout.',
            aide2: 'Les 11 sommes possibles n\'ont pas la même chance : on compte les CASES, '
                + 'pas les sommes.',
            // LE TABLEAU, VIDE À LA DEMANDE, PUIS REMPLI DANS L'INDICE : les
            // 36 sommes d'abord — on y voit que 7 revient six fois et 2 une seule —,
            // puis les cases qui font la somme cherchée.
            outils: [OUTIL_TABLEAU()],
            schemas: [tableauDeuxDesSvg({ sommes: true }),
                tableauDeuxDesSvg({ sommes: true, marquer: (a, b) => a + b === s })]
        };
    }

    if (etape.id === 'piece-de') {
        const FACES = [
            { evt: 'un 6', k: 1, liste: '', ok: (n) => n === 6 },
            { evt: 'un nombre pair', k: 3, liste: '2, 4 ou 6', ok: (n) => n % 2 === 0 },
            { evt: 'un nombre supérieur à 4', k: 2, liste: '5 ou 6', ok: (n) => n > 4 },
            { evt: 'un multiple de 3', k: 2, liste: '3 ou 6', ok: (n) => n % 3 === 0 },
            { evt: 'un nombre inférieur à 3', k: 2, liste: '1 ou 2', ok: (n) => n < 3 }
        ];
        const f = choisir(FACES, rng);
        const cote = choisir(['Pile', 'Face'], rng);
        return {
            enonce: 'On lance une pièce, puis un dé à 6 faces.',
            question: `Quelle est la probabilité d'obtenir ${cote}, puis ${f.evt} ?`,
            htmlReponse: fractionATrous(),
            kind: 'numeric', reponse: `${f.k}|12`, cases: 2, fractionsEgales: true,
            diagnostics: [
                { value: `${f.k}|8`, why: 'Il y a 2 × 6 = 12 issues, pas 2 + 6 = 8.' },
                { value: `${f.k}|6`, why: `C'est la probabilité de ${f.evt} seul. Il faut AUSSI ${cote} : `
                    + 'une chance sur deux de plus à franchir.' }
            ],
            pourquoi: `Sur la branche ${cote} (1/2), puis ${f.evt}${f.liste ? ` — ${f.liste} —` : ''} (${f.k}/6) : `
                + `1/2 × ${f.k}/6 = ${fractionEtSimple(f.k, 12)}. On peut aussi compter : ${f.k} `
                + `issue${f.k > 1 ? 's' : ''} sur les 12 de l'arbre.`,
            aide: 'Dessine l\'arbre : 2 branches pour la pièce, puis 6 au bout de chacune.',
            aide2: 'Sur un chemin de l\'arbre, on MULTIPLIE les probabilités des branches.',
            // L'ARBRE NU À LA DEMANDE, PUIS AVEC SES PROBABILITÉS, PUIS LES
            // CHEMINS CHERCHÉS : chaque indice ajoute une seule chose au dessin.
            outils: [{ id: 'arbre', label: '🌳 L’arbre', html: arbrePieceDe({}) }],
            schemas: [arbrePieceDe({ probas: true }),
                arbrePieceDe({ probas: true, marquer: (i, j) => PF_[i] === cote && f.ok(j + 1) })]
        };
    }

    if (etape.id === 'avec-remise' || etape.id === 'sans-remise') {
        const h = choisir(SACS, rng);
        // PAS `casIrreductibles` ICI : une fraction égale est juste, et il
        // rendait UN seul objet de la couleur quand le total valait 6 — rien
        // n'y est premier avec 6 entre 2 et 4. « Tirer deux rouges sans
        // remise » dans un sac qui n'en a qu'une valait alors 0/30 : une
        // question piège sans l'avoir voulu. Vu par l'épreuve, pas à l'œil.
        const total = rng.int(5, 9);
        const favorables = rng.int(2, total - 2);
        const autres = total - favorables;
        const i = rng.int(0, h.couleurs.length - 2);
        const j = i + 1;
        const remise = etape.id === 'avec-remise';
        const article = h.genre === 'f' ? 'une' : 'un';
        const le = h.genre === 'f' ? 'la' : 'le';
        const objet = h.objets.replace(/s$/, '');
        const num = remise ? favorables * favorables : favorables * (favorables - 1);
        const den = remise ? total * total : total * (total - 1);
        const second = remise ? `${favorables}/${total}` : `${favorables - 1}/${total - 1}`;
        // L'arbre des deux tirages, avec ses probabilités — voir `schemas` plus bas.
        function arbreTirages(chemin) {
            const n2 = remise ? total : total - 1;
            const apres = (premier) => [
                { nom: h.singulier[i], p: [favorables - (!remise && premier === 0 ? 1 : 0), n2] },
                { nom: h.singulier[j], p: [autres - (!remise && premier === 1 ? 1 : 0), n2] }
            ];
            return arbreSvg({
                premiers: [{ nom: h.singulier[i], p: [favorables, total] }, { nom: h.singulier[j], p: [autres, total] }],
                seconds: apres, probas: true,
                marquer: chemin ? (a, b) => a === 0 && b === 0 : undefined
            });
        }
        return {
            enonce: `${h.contenant} : ${favorables} ${h.objets} ${h.couleurs[i]} et ${autres} ${
                h.couleurs[j]} (${total} en tout). On en tire ${article} au hasard, `
                + (remise ? `on ${le} remet, puis on en tire ${article} autre.`
                    : `on ${le} garde, puis on en tire ${article} autre.`),
            question: `Probabilité de tirer deux ${h.objets} ${h.couleurs[i]} ?`,
            htmlReponse: fractionATrous(),
            figure: sacSvg(favorables, autres, encreDe(h.singulier[i]), encreDe(h.singulier[j])),
            dessin: { forme: 'sac', favorables, autres,
                couleurA: encreDe(h.singulier[i]), couleurB: encreDe(h.singulier[j]) },
            kind: 'numeric', reponse: `${num}|${den}`, cases: 2, fractionsEgales: true,
            diagnostics: [
                { value: `${2 * favorables}|${total}`,
                    why: 'Tu as ajouté les deux probabilités. « L\'un PUIS l\'autre », c\'est un '
                        + 'chemin de l\'arbre : on multiplie.' },
                ...(remise ? [] : [{ value: `${favorables * favorables}|${total * total}`,
                    why: `C'est le calcul AVEC remise. Ici ${le} premier reste dehors : au second `
                        + `tirage, il n'y a plus que ${total - 1} ${h.objets}, dont ${favorables - 1} ${
                            h.couleurs[i]}.` }])
            ],
            pourquoi: `Premier tirage : ${favorables}/${total}. `
                + (remise ? `${le === 'la' ? 'La' : 'Le'} ${objet} est remis${h.genre === 'f' ? 'e' : ''} : le sac est le même, `
                    : `Il reste ${total - 1} ${h.objets}, dont ${favorables - 1} ${h.couleurs[i]} : `)
                + `${second}. ${favorables}/${total} × ${second} = ${fractionEtSimple(num, den)}.`,
            aide: 'Dessine l\'arbre des deux tirages, et écris la probabilité sur chaque branche.',
            aide2: remise
                ? 'Avec remise, le sac est le même au second tirage.'
                : 'Sans remise, au second tirage il manque un objet — et c\'était un de la couleur cherchée.',
            // L'ARBRE PONDÉRÉ, celui du tableau noir. Sans remise, les branches
            // du second tirage CHANGENT selon le premier — c'est exactement ce
            // que l'élève ne voit pas, et ce que l'arbre montre.
            schemas: [arbreTirages(false), arbreTirages(true)]
        };
    }

    if (etape.id === 'au-moins-un') {
        // PAR LE CONTRAIRE. « Au moins un 6 en deux lancers » ne vaut pas
        // 1/6 + 1/6 : le double 6 serait compté deux fois. Le chemin court
        // passe par « aucun 6 », qui est un seul chemin de l'arbre.
        const S = [
            { fait: 'On lance deux fois un dé à 6 faces', evt: 'au moins un 6',
                aucun: 'aucun 6', p: [5, 6], faute: '2|6', fauteDit: '1/6 + 1/6 compte deux fois le double 6.',
                branches: ['6', 'pas 6'] },
            { fait: 'On lance deux fois une pièce', evt: 'au moins une fois Pile',
                aucun: 'deux fois Face', p: [1, 2], faute: '2|2', fauteDit: '1/2 + 1/2 = 1 : ce serait certain, et Face-Face est pourtant possible.',
                branches: ['Pile', 'Face'] },
            { fait: 'On lance deux fois un dé à 4 faces', evt: 'au moins un 4',
                aucun: 'aucun 4', p: [3, 4], faute: '2|4', fauteDit: '1/4 + 1/4 compte deux fois le double 4.',
                branches: ['4', 'pas 4'] }
        ];
        const c = choisir(S, rng);
        const [a, b] = c.p;
        const den = b * b;
        const num = den - a * a;
        // L'arbre à deux issues par lancer — voir `schemas` plus bas.
        function arbreContraire(chemin) {
            const branches = () => [{ nom: c.branches[0], p: [b - a, b] }, { nom: c.branches[1], p: [a, b] }];
            return arbreSvg({ premiers: branches(), seconds: branches, probas: true,
                marquer: chemin ? (x, y) => x === 1 && y === 1 : undefined });
        }
        return {
            enonce: `${c.fait}.`,
            question: `Quelle est la probabilité d'obtenir ${c.evt} ?`,
            htmlReponse: fractionATrous(),
            kind: 'numeric', reponse: `${num}|${den}`, cases: 2, fractionsEgales: true,
            diagnostics: [
                { value: c.faute, why: `On ne peut pas ajouter : ${c.fauteDit}` },
                { value: `${a * a}|${den}`, why: `C'est la probabilité de ${c.aucun} — le CONTRAIRE. `
                    + 'Il reste à la retirer de 1.' }
            ],
            pourquoi: `Le contraire de « ${c.evt} », c'est « ${c.aucun} » : ${a}/${b} × ${a}/${b} = `
                + `${a * a}/${den}. Donc 1 − ${a * a}/${den} = ${fractionEtSimple(num, den)}.`,
            aide: `Le contraire de « ${c.evt} » est plus simple : c'est « ${c.aucun} ».`,
            aide2: 'Calcule la probabilité du contraire avec l\'arbre, puis retire-la de 1.',
            // L'ARBRE À DEUX ISSUES PAR LANCER, puis le SEUL chemin du contraire :
            // « au moins un » en couvre trois, « aucun » un seul — c'est pourquoi
            // on passe par lui.
            schemas: [arbreContraire(false), arbreContraire(true)]
        };
    }

    // 'comparer'
    //
    // DEUX SACS, ET LE PIÈGE EST DE COMPARER LES NUMÉRATEURS. « 4 rouges d'un
    // côté, 3 de l'autre, donc le premier » — faux si le premier sac contient
    // vingt boules et le second cinq. C'est la question qui dit à quoi sert le
    // dénominateur.
    const h = choisir(SACS, rng);
    const a = { favorables: rng.int(3, 5), total: 0 };
    const b = { favorables: rng.int(2, 4), total: 0 };
    a.total = a.favorables + rng.int(4, 9);
    b.total = b.favorables + rng.int(1, 3);
    // ON ÉCARTE L'ÉGALITÉ : « les deux pareil » n'est pas proposé, donc elle
    // rendrait la question sans bonne réponse.
    if (a.favorables * b.total === b.favorables * a.total) b.total += 1;
    const gagnant = a.favorables * b.total > b.favorables * a.total ? 'A' : 'B';
    // ET LE PIÈGE EST VRAIMENT TENDU : le sac qui a LE PLUS d'objets de la
    // couleur cherchée n'est pas celui qui donne le plus de chances.
    return {
        enonce: `Sac A : ${a.favorables} ${h.objets} ${h.couleurs[0]} sur ${a.total} ${h.objets}.\n`
            + `Sac B : ${b.favorables} ${h.objets} ${h.couleurs[0]} sur ${b.total} ${h.objets}.`,
        question: `Dans quel sac a-t-on le plus de chances de tirer ${
            h.genre === 'f' ? 'une' : 'un'} ${h.objets.replace(/s$/, '')} ${h.singulier[0]} ?`,
        kind: 'choice', reponse: gagnant, choix: ['A', 'B'],
        pourquoi: `Sac A : ${a.favorables}/${a.total} = ${enFrancais(a.favorables / a.total)}. `
            + `Sac B : ${b.favorables}/${b.total} = ${enFrancais(b.favorables / b.total)}. `
            + `C'est donc le sac ${gagnant}. Le nombre d'${h.objets} de la couleur cherchée ne `
            + 'suffit pas à décider : il faut le rapporter au total.',
        aide: 'ON NE COMPARE PAS LES NUMÉRATEURS. Quatre boules rouges sur vingt, c\'est moins '
            + 'que trois sur cinq. Il faut calculer les deux probabilités, puis les comparer.'
    };
}

const MOT = 'marche';
const LISTE_MARCHES = ETAPES.map((e, i) => ({ id: e.id, nom: `${i + 1}. ${e.titre}`, groupe: e.temps }));
const DIFFICULTE = { A: 1, B: 2, C: 3, D: 3 };

export const probabilitesGenerator = {
    id: 'don.probabilites',
    label: 'Les Probabilités',
    skills: [S_VOCABULAIRE, S_CALCULER, S_CONTRAIRE, S_DEUX],
    answerKinds: ['numeric', 'choice'],
    ecrit: true,
    // DES FRACTIONS SUR LE PAPIER : le rendu les empile, numérateur sur
    // dénominateur. Sans ce drapeau, la feuille écrirait « 3/8 » à la barre
    // oblique, ce qui est l'écriture d'écran et non celle du cahier.
    fractions: true,
    conseil: (p) => conseilProgression(marchesCochees(p, LISTE_MARCHES).length),
    params: [paramMarches({ marches: LISTE_MARCHES, groupes: TEMPS, mot: MOT })],

    generate(params, ctx) {
        const rng = ctx.rng;
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, LISTE_MARCHES),
            totalDe(ctx, params), params);
        const etape = ETAPES.find(e => e.id === id) || ETAPES[0];
        const q = question(etape, rng);
        const choix = q.kind === 'choice'
            ? finalizeChoices(rng, q.choix.map(c => ({
                value: c,
                // LE LIBELLÉ PORTE LA VALEUR, avec sa capitale pour les mots.
                label: /^[A-B]$/.test(c) ? `Sac ${c}` : c.charAt(0).toUpperCase() + c.slice(1),
                correct: c === q.reponse
            })), { count: q.choix.length })
            : null;

        const lignes = q.enonce.split('\n');
        // CHAQUE LIGNE FINIT PAR UN POINT — voir le même commentaire dans
        // `generators/statistiques.js` : sur la feuille, les lignes sont collées
        // bout à bout, et sans point final la dernière se lit comme le début de
        // la question.
        const aPlat = lignes.filter(Boolean)
            .map(l => (/[.!?:]$/.test(l) ? l : `${l}.`)).join(' ');
        return makeItem({
            seed: rng.seed,
            generatorId: 'don.probabilites',
            skillId: etape.skill,
            answerKind: q.kind,
            prompt: {
                text: `${aPlat} ${q.question}`.trim(),
                papier: `${aPlat} ${q.papier || q.question}`.trim(),
                html: '<div class="game-question ap-probleme">'
                    + lignes.filter(Boolean).map(l => `<span class="ap-situation">${l}</span>`).join('')
                    // LE DESSIN ENTRE LA SITUATION ET LA QUESTION, et pas
                    // ailleurs : il illustre ce qui vient d'être décrit, et
                    // c'est en le regardant qu'on lit la question.
                    + (q.figure ? `<span class="pb-figure">${q.figure}</span>` : '')
                    + `<span class="ap-question">${q.question}</span>`
                    // LA BARRE D'OUTILS À CÔTÉ DE LA FRACTION, et non sur une
                    // ligne à elle : au téléphone, elle poussait « Valider » sous
                    // le bord de l'écran (voir `enonceEtOutils`).
                    + (q.htmlReponse ? `<span class="pp-reponse${q.outils ? ' pdx-avec-outil' : ''}">${
                        q.htmlReponse}${q.outils ? OUTILS_ICI : ''}</span>` : '')
                    + '</div>'
            },
            answer: q.reponse,
            // Pas de tuyau sur le corrigé — voir `frac.add` dans `fractions.js`.
            // Une probabilité se répond en deux cases ; sur la feuille c'est une
            // fraction, et « 7|9 » n'en est pas une.
            reponsePapier: String(q.reponse).replace('|', '/'),
            choices: choix,
            // LES FAUTES TAPÉES, RECONNUES — « 1/11 » pour deux dés, les deux
            // branches ajoutées au lieu d'être multipliées. Voir `makeItem`.
            diagnostics: q.diagnostics && q.diagnostics.length ? q.diagnostics : null,
            fractionsEgales: !!q.fractionsEgales,
            hints: [
                q.aide,
                q.aide2 || 'Compte les cas possibles EN ENTIER : c\'est tout ce qui peut sortir, et pas '
                    + 'seulement ce qui n\'est pas la couleur cherchée.'
            ],
            // LES DESSINS DES INDICES — `schemas[i]` va avec `hints[i]`.
            schemas: q.schemas || [],
            explanation: q.pourquoi,
            difficulty: DIFFICULTE[etape.temps] || 2,
            meta: {
                marche: etape.id, temps: etape.temps, titre: etape.titre,
                decimal: !!q.decimal,
                // LE DESSIN VA DANS `meta`, ET NULLE PART AILLEURS : `makeItem`
                // ne garde que les champs qu'il connaît, et un champ posé au
                // premier étage disparaît SANS RIEN DIRE. Payé une fois déjà,
                // sur la réponse en fraction de « Lis la fraction ».
                ...(q.dessin ? { dessin: q.dessin } : {}),
                ...(q.cases ? { cases: q.cases } : {}),
                // L'OUTIL GRATUIT : le tableau ou l'arbre VIDE (activities/outils.js).
                ...(q.outils ? { outils: q.outils } : {})
            }
        });
    }
};

export default probabilitesGenerator;
