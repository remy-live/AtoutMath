// PRISMA 6ÈME — LES RÈGLES QUI NE DESSINENT RIEN.
//
// Les réglages du professeur, les verrous qu'ils posent, et la compétence de
// chaque réponse. À part de games/prisma.js parce que celui-ci hérite de
// BaseGame, qui touche au document dès l'import : ici, rien ne dépend du
// navigateur, et tests/prisma.test.mjs lit ces règles directement.

/** Les sept chapitres de la campagne, tels que l'écran des niveaux les nomme. */
export const CHAPITRES_PRISMA = {
    all: 'Tous les chapitres',
    1: 'Ch.1 Divisibilité', 2: 'Ch.2 ×10 / ×100', 3: 'Ch.3 Fractions', 4: 'Ch.4 Encadrer',
    5: 'Ch.5 Cycles', 6: 'Ch.6 Maîtrise', 7: 'Ch.7 Chemins & Limite'
};
export const THEMES_PRISMA = { all: 'Tout mélangé', div: 'Divisibilité', dec: 'Décimaux', frac: 'Fractions & %' };
export const DIFFICULTES_PRISMA = { 1: 'Apprenti', 2: 'Architecte', 3: 'Archimède' };

/**
 * CE QUI EST COCHÉ, parmi les clés d'une table — remarque 145. Une liste vient
 * des cases ; un mot, de l'ancien menu. Rend `null` quand tout l'est (ou rien) :
 * c'est « Tous les chapitres », « Tout mélangé ».
 */
export function coches(table, v) {
    const tous = Object.keys(table).filter(k => k !== 'all');
    const voulus = (Array.isArray(v) ? v : [v]).map(String);
    const garde = tous.filter(k => voulus.includes(k));
    return garde.length && garde.length < tous.length ? garde : null;
}
export const chapitresCoches = (v) => coches(CHAPITRES_PRISMA, v);
export const themesCoches = (v) => coches(THEMES_PRISMA, v);

export const reglage = (table, v, defaut) => (Object.prototype.hasOwnProperty.call(table, String(v)) ? String(v) : defaut);

/**
 * LA PRÉSENTATION DES PROPOSITIONS ET LEUR NOMBRE — remarque 144. Rémy : « il
 * faudrait pour prima que je puisse définir le nombre de possibilités le
 * nombre de gems dans les paramètres », « et aussi le mode (pont calcul, arc
 * celeste...) avec un apercu ».
 *
 * Les clés sont celles du jeu (`data-style`, `data-count` de ses boutons) :
 * on règle PAR SES BOUTONS, comme le départ. « choix » laisse l'élève décider,
 * et c'est la valeur d'une séance d'avant cette remarque. Les libellés et les
 * aperçus sont recopiés dans `js/data/calcul.js` (un fichier de données ne
 * charge rien de `js/games/`) ; `tests/prisma.test.mjs` compare les deux.
 */
export const STYLES_PRISMA = {
    choix: 'L\'élève choisit',
    linked3d: 'Rayons 3D', constellation: 'Constellation', bridges: 'Ponts Calcul',
    prism: 'Prisme', arc: 'Arc Céleste', scale: 'Droite 6ème',
    astrolabe: 'Astrolabe', gems3d: 'Gemmes 3D', target: 'Rosace Cible'
};
export const NOMBRES_PRISMA = {
    choix: 'L\'élève choisit', prog: 'Progressif', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6'
};

/**
 * LES VERROUS DU PROFESSEUR. Dans une séance réglée sur « Ch.3 Fractions »,
 * l'élève ne voit que les niveaux du chapitre 3 : un élève qui part en
 * divisibilité ne fait pas le travail donné. Même règle que les tables de
 * Star Multi. Sur « L'élève choisit », rien n'est verrouillé.
 */
export function verrousPrisma(params = {}) {
    const depart = reglage({ menu: 1, campagne: 1, infini: 1 }, params.depart, 'menu');
    const regles = [];
    if (depart === 'campagne') {
        regles.push('#btn-open-endless { display: none !important; }');
        // On ne montre que les filtres des chapitres cochés : le chapitre 3 et le
        // 5, sans le reste. Tous cochés : rien de caché.
        const chaps = chapitresCoches(params.chapitre);
        if (chaps) regles.push(`.chap-filter-btn${chaps.map(c => `:not([data-chap="${c}"])`).join('')} { display: none !important; }`);
    } else if (depart === 'infini') {
        regles.push('#btn-open-campaign { display: none !important; }');
        // Les thèmes cochés seuls restent visibles ; tous cochés, c'est le
        // bouton « Tout le programme », comme avant.
        const themes = themesCoches(params.theme) || ['all'];
        const diff = reglage(DIFFICULTES_PRISMA, params.difficulte, '1');
        regles.push(`.endless-theme-btn${themes.map(t => `:not([data-theme="${t}"])`).join('')} { display: none !important; }`);
        regles.push(`.endless-diff-btn:not([data-diff="${diff}"]) { display: none !important; }`);
    }
    // UNE PRÉSENTATION OU UN NOMBRE IMPOSÉ NE SE CHANGE PLUS EN JEU : on
    // retire ses sélecteurs (l'accueil, le petit sélecteur du calcul), et les
    // boutons du bandeau, qui disent ce qui est réglé, ne répondent plus.
    const inerte = '{ pointer-events: none !important; cursor: default !important; text-decoration: none !important; }';
    if (reglage(STYLES_PRISMA, params.presentation, 'choix') !== 'choix') {
        regles.push('#menu-style-selector, #live-style-switcher { display: none !important; }');
        regles.push('div:has(> #menu-style-selector) { display: none !important; }');
        regles.push(`#hud-style-cycle-btn, #hud-endless-style-btn ${inerte}`);
    }
    if (reglage(NOMBRES_PRISMA, params.propositions, 'choix') !== 'choix') {
        regles.push('#menu-count-selector, #live-count-switcher { display: none !important; }');
        regles.push('div:has(> #menu-count-selector) { display: none !important; }');
        regles.push(`#hud-count-cycle-btn, #hud-endless-count-btn ${inerte}`);
    }
    return regles.join('\n');
}

const PUISSANCES_DE_DIX = new Set([10, 100, 1000, 0.1, 0.01, 0.001]);

/**
 * LA COMPÉTENCE D'UNE RÉPONSE, LUE SUR LA TUILE QUI L'A POSÉE.
 *
 * Un « 1,25 + 3/4 » et un « 4,7 × 100 » ne disent pas la même chose d'un
 * élève : le premier est l'écriture décimale d'une fraction, le second le
 * déplacement de la virgule. Le carnet les range donc chacun à sa place —
 * les mêmes que le reste du catalogue de sixième :
 *
 *   · un pont PAIR / IMPAIR             → num.parite
 *   · un pont DIV. 3, 4, 5, 9           → num.arith.decomposition, comme
 *     l'exercice des critères de divisibilité (data/numeration.js) ;
 *   · un pont ENTIER / DÉCIMAL          → num.decimal.parties
 *   · un pont « 3,6 < x < 3,7 »         → num.dec.encadrer
 *   · un pont « < 10 », « > 80 »        → num.dec.compare
 *   · une tuile « × 3/4 »               → num.probleme.fraction (les 3/4 d'un nombre)
 *   · une tuile « + 1/2 »               → num.decimal.fraction
 *   · × ou ÷ par 10, 100, 1000, 0,1…    → num.dec.puissances10
 *   · les autres ×, ÷, +, −, %          → leur opération.
 */
export function competencePrisma(r = {}) {
    const t = r.tuile || {};
    if (r.quoi === 'pont' || t.type === 'bridge') {
        const c = String(t.cond || '');
        if (c === 'PAIR' || c === 'IMPAIR') return 'num.parite';
        if (c.startsWith('DIV')) return 'num.arith.decomposition';
        if (c === 'ENTIER' || c === 'DÉCIMAL') return 'num.decimal.parties';
        if (/<.*x.*</.test(c)) return 'num.dec.encadrer';
        if (/^[<>]/.test(c.trim())) return 'num.dec.compare';
        return null;
    }
    if (t.num !== undefined && t.den !== undefined) return 'num.probleme.fraction';
    const fraction = typeof t.dispVal === 'string' && t.dispVal.includes('/');
    if (fraction) return t.op === '×' ? 'num.probleme.fraction' : 'num.decimal.fraction';
    const v = Number(t.val);
    if (t.op === '×' || t.op === '÷') {
        if (PUISSANCES_DE_DIX.has(v)) return 'num.dec.puissances10';
        return t.op === '×' ? 'num.mult.sens' : 'num.div.quotient';
    }
    if (t.op === '+') return 'num.add.entiers';
    if (t.op === '-') return 'num.sub.entiers';
    if (t.op === '+%' || t.op === '-%') return 'num.pourcentage.part';
    return null;
}

/** Les quatre premiers chapitres ont un sujet, et leur nom le dit. */
export const COMPETENCE_DU_CHAPITRE = {
    1: 'num.arith.decomposition', 2: 'num.dec.puissances10', 3: 'num.decimal.fraction', 4: 'num.dec.encadrer'
};

/**
 * LA COMPÉTENCE D'UN PORTAIL : CE QUE LE NIVEAU ENSEIGNE, PAS CE QU'IL FAIT
 * CALCULER LE PLUS.
 *
 * La première version prenait la compétence la plus fréquente parmi les
 * calculs du niveau. MESURÉ dans tools/sondePrisma.mjs : « Le Sentier
 * Impair » rangeait son portail en ADDITION — un « + 2 » et un pont IMPAIR
 * font égalité, et l'addition arrivait la première. Or le niveau existe pour
 * le pont : ajouter 2 n'est que le moyen d'y arriver.
 *
 *   · chapitres 1 à 4 : leur sujet. Au chapitre 1, un niveau dont tous les
 *     ponts sont PAIR ou IMPAIR travaille la parité, les autres les critères
 *     de divisibilité ;
 *   · chapitres 5 à 7 et défi infini, qui mêlent tout : la compétence la plus
 *     travaillée dans le niveau (« comptes » : compétence → nombre de calculs).
 */
export function competenceDuPortail(niveau, comptes = new Map()) {
    const chap = niveau ? Number(niveau.chapter) : 0;
    if (chap === 1) {
        const conds = (niveau.tiles || []).filter((t) => t.type === 'bridge').map((t) => t.cond);
        if (conds.length && conds.every((c) => c === 'PAIR' || c === 'IMPAIR')) return 'num.parite';
    }
    if (COMPETENCE_DU_CHAPITRE[chap]) return COMPETENCE_DU_CHAPITRE[chap];
    let choisie = null, plus = 0;
    comptes.forEach((n, c) => { if (n > plus) { plus = n; choisie = c; } });
    return choisie;
}

/**
 * LE CADRAGE DE LA CAMÉRA, SELON LA FORME DE L'ÉCRAN.
 *
 * Rémy, remarque 94 : « Oui carrément » — alléger PRISMA au téléphone.
 *
 * Sa caméra a un angle VERTICAL fixe de 44°, réglé pour un écran en
 * paysage. En portrait, l'angle horizontal s'effondre : MESURÉ à 390 px,
 * 22° de large, deux ou trois dalles visibles, jamais le portail. On garde
 * ses 44° en paysage — l'ordinateur et la tablette couchée ne changent pas.
 * En portrait, deux gestes, dans cet ordre :
 *
 *   · OUVRIR l'angle vertical, mais pas au-delà de 60° : plus large, l'image
 *     se déforme comme dans un judas de porte (essayé à 70° : les dalles du
 *     bas s'étirent) ;
 *   · RECULER la caméra jusqu'à voir environ 5,2 unités de part et d'autre
 *     du gardien — quatre à cinq dalles de large —, sans dépasser une fois et
 *     demie sa distance d'origine.
 *
 * Reculer éloigne les gemmes qui tournent autour du gardien : leur cercle
 * rétrécit à l'écran quand leurs étiquettes gardent leur taille. C'est
 * pourquoi le téléphone présente les propositions en Astrolabe (voir
 * games/prisma.js, « presentationDuTelephone »).
 *
 * @returns {{fov: number, recul: number}} l'angle vertical en degrés, et le
 *          facteur par lequel la distance de la caméra est multipliée.
 */
export const FOV_PAYSAGE = 44;
const DISTANCE_DU_JEU = 12.4;            // celle que le jeu prend en suivant le gardien
const DEMI_LARGEUR_VOULUE = 5.2;         // en unités de la scène — une dalle mesure 2,25
const FOV_MAXI = 60;
const RECUL_MAXI = 1.5;
export function cadragePrisma(largeur, hauteur) {
    const w = Math.max(1, Number(largeur) || 1), h = Math.max(1, Number(hauteur) || 1);
    const a = w / h;
    if (a >= 1) return { fov: FOV_PAYSAGE, recul: 1 };
    const rad = (d) => (d * Math.PI) / 180;
    // L'angle vertical qui donnerait la largeur voulue sans reculer…
    const voulu = (2 * Math.atan(DEMI_LARGEUR_VOULUE / DISTANCE_DU_JEU / a) * 180) / Math.PI;
    const fov = Math.round(Math.min(FOV_MAXI, Math.max(FOV_PAYSAGE, voulu)) * 10) / 10;
    // … et ce qui manque encore, on le prend en reculant.
    const demiLargeur = DISTANCE_DU_JEU * Math.tan(rad(fov / 2)) * a;
    const recul = Math.min(RECUL_MAXI, Math.max(1, DEMI_LARGEUR_VOULUE / demiLargeur));
    return { fov, recul: Math.round(recul * 100) / 100 };
}
