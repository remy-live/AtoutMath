// L'ENQUÊTE — le noyau : une pièce meublée, des suspects, et UNE seule solution.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// REFAITE LE 13 DÉCEMBRE, sur les photos que Rémy a prises d'un livre de
// grilles de ce genre : « Tu pourrais améliorer notre murdoku ». Puis, devant la
// maquette : « on reconnaît ; pour la difficulté commence plus petit avec moins
// de suspects et améliore les graphismes », et enfin : « fais-en d'autres
// aussi. Les zones ne sont pas forcément carrées ou rectangulaires, donne un
// peu un effet de volume ». Et, dès le premier mot : « Je ne veux rien de
// glauque ». Un objet a disparu au collège ; personne n'est mort.
//
// LE JEU DU COMMERCE EST DÉPOSÉ (ses grilles, ses dessins) : on n'en reprend
// que le MÉCANISME, qui appartient à la famille des grilles de déduction.
//
// ── CE QUI A CHANGÉ PAR RAPPORT À L'ANCIENNE ENQUÊTE ─────────────────────────
//
// L'ancienne parlait de PERSONNES ENTRE ELLES : « Noé est au nord de Léa »,
// « il faut trois pas d'Anaïs à Malik ». C'est du repérage pur, et l'on
// raisonnait sur des flèches. Le livre fait autre chose, et c'est ce qui le
// rend si lisible : chaque suspect a UN indice, et cet indice parle du DÉCOR —
// « sur un banc », « devant une fenêtre », « à côté d'une plante », « dans la
// cuisine ». On regarde le plan, on cherche les bancs, on barre.
//
// LES RÈGLES, telles que l'élève les lit :
//   · une personne par rangée et une par colonne — l'objet compte comme une
//     personne : il occupe la seule case qui reste ;
//   · on ne se tient pas sur un meuble qui « bloque » (un arbre, une table,
//     une étagère) ; on peut être SUR un banc, un pouf, un tapis ;
//   · celui qui était SEUL dans la pièce de l'objet l'a emporté.
//
// ── LA GARANTIE : UNE SOLUTION, ET UN CHEMIN POUR Y ALLER SANS DEVINER ───────
//
// Une grille à deux solutions est pire qu'inutile : l'élève trouve une réponse
// juste et le logiciel la refuse. Le noyau COMPTE donc les solutions, par
// retour arrière (l'ancien moteur énumérait n! × n! placements — 518 400 à
// six —, ce qui ne tenait plus), et ne garde que celles qui valent un.
//
// Il exige davantage : que la grille se résolve PAR DÉDUCTION, avec deux
// gestes seulement — « il ne lui reste qu'une case » et « si elle était ici,
// un autre n'aurait plus de place ». Une grille unique qu'on ne peut finir
// qu'en essayant au hasard apprend à essayer au hasard.

import { makeRng } from './ids.js';

// ─────────────────────────────────────────────────────────── LES MEUBLES ────
//
// `un` porte l'article, parce que la phrase en a besoin deux fois : « sur un
// banc », « à côté d'un banc ». `bloque` dit qu'on ne s'y tient pas. Un meuble
// qui ne bloque pas peut être cité par « sur » ; les autres ne le peuvent pas.
//
// ON DIT « UN BANC » ET NON « LE BANC » : il y en a souvent deux, et c'est
// précisément ce qui fait l'intérêt de l'indice — l'élève doit les trouver
// TOUS, puis éliminer.

export const MEUBLES = {
    arbre: { un: 'un arbre', bloque: true },
    buisson: { un: 'un buisson', bloque: true },
    fontaine: { un: 'une fontaine', bloque: true },
    poteau: { un: 'un poteau', bloque: true },
    plante: { un: 'une plante', bloque: true },
    table: { un: 'une table', bloque: true },
    paillasse: { un: 'une paillasse', bloque: true },
    armoire: { un: 'une armoire', bloque: true },
    carton: { un: 'un carton', bloque: true },
    casier: { un: 'un casier', bloque: true },
    bureau: { un: 'un bureau', bloque: true },
    etagere: { un: 'une étagère', bloque: true },
    four: { un: 'un four', bloque: true },
    frigo: { un: 'un réfrigérateur', bloque: true },
    distributeur: { un: 'une fontaine à eau', bloque: true },
    cage: { un: 'une cage de but', bloque: true },
    piano: { un: 'un piano', bloque: true },
    batterie: { un: 'une batterie', bloque: true },
    babyfoot: { un: 'un baby-foot', bloque: true },
    chevalet: { un: 'un chevalet', bloque: true },
    bac: { un: 'un bac à légumes', bloque: true },
    banc: { un: 'un banc', bloque: false },
    marelle: { un: 'une marelle', bloque: false },
    pouf: { un: 'un pouf', bloque: false },
    chaise: { un: 'une chaise', bloque: false },
    tabouret: { un: 'un tabouret', bloque: false },
    escabeau: { un: 'un escabeau', bloque: false },
    canape: { un: 'un canapé', bloque: false },
    tapis: { un: 'un tapis', bloque: false },
    tapisGym: { un: 'un tapis de gym', bloque: false },
    estrade: { un: "l'estrade", bloque: false },
    lit: { un: 'un lit', bloque: false },
    // LES MEUBLES DES SIX DÉCORS DU 14 DÉCEMBRE (classe de mer, musée, classe
    // de neige, ferme, marché de Noël, salle informatique). Rémy, devant la
    // maquette : « tu peux y aller ».
    parasol: { un: 'un parasol', bloque: true }, serviette: { un: 'une serviette', bloque: false },
    chateau: { un: 'un château de sable', bloque: true }, transat: { un: 'un transat', bloque: false },
    glaciere: { un: 'une glacière', bloque: true }, statue: { un: 'une statue', bloque: true },
    vitrine: { un: 'une vitrine', bloque: true }, maquette: { un: 'une maquette', bloque: true },
    sapin: { un: 'un sapin', bloque: true }, bonhomme: { un: 'un bonhomme de neige', bloque: true },
    luge: { un: 'une luge', bloque: false }, cheminee: { un: 'une cheminée', bloque: true },
    skis: { un: 'un râtelier à skis', bloque: true }, foin: { un: 'une botte de foin', bloque: false },
    tracteur: { un: 'un tracteur', bloque: true }, abreuvoir: { un: 'un abreuvoir', bloque: true },
    poulailler: { un: 'un poulailler', bloque: true }, brouette: { un: 'une brouette', bloque: true },
    stand: { un: 'un stand', bloque: true }, manege: { un: 'un manège', bloque: true },
    brasero: { un: 'un brasero', bloque: true }, ordinateur: { un: 'un ordinateur', bloque: true },
    imprimante: { un: 'une imprimante 3D', bloque: true }, etabli: { un: 'un établi', bloque: true }
};

/** « d'un banc », « d'une plante », « de l'estrade ». */
export function dUn(un) {
    const t = String(un || '');
    if (/^une? /.test(t)) return "d'" + t;
    return 'de ' + t;
}

// ─────────────────────────────────────────────────────────── LES SCÈNES ─────
//
// LES PLANS SONT DESSINÉS À LA MAIN, une lettre par case et par pièce, et ils
// ne sont pas tous rectangulaires : Rémy, « les zones ne sont pas forcément
// carrées ou rectangulaires ». Une cour en L, un hall en T, un foyer qui fait
// le tour d'une salle. Une épreuve garde que chaque pièce est d'un seul tenant.
//
// CE QUI EST TIRÉ AU SORT, c'est la place des suspects, donc les indices :
// une même scène donne des centaines d'enquêtes. Les scènes, elles, sont peu
// nombreuses et soignées — on les reconnaît, comme on reconnaît une page du
// livre.
//
// `dehors` : une pièce à ciel ouvert n'a pas de fenêtre, et son mur est une
// haie. `fenetres` : sur le mur EXTÉRIEUR, du côté indiqué (n, s, e, o).
//
// LA DIFFICULTÉ, C'EST LA TAILLE. Rémy : « commence plus petit avec moins de
// suspects ». Niveau 1 : 4 × 4 et trois suspects. Niveau 2 : 5 × 5 et quatre.
// Niveau 3 : 6 × 6 et cinq.

const m = (type, ...cases) => ({ m: type, cases });

export const SCENES = [
    {
        id: 'recre', niveau: 1, titre: 'La récréation', taille: 4,
        plan: ['CCCP', 'CCCP', 'CHHP', 'CHHP'],
        lieux: { C: 'la cour', P: 'le préau', H: 'le hall' },
        dehors: ['C', 'P'],
        meubles: [m('arbre', [0, 0]), m('banc', [0, 2]), m('fontaine', [1, 1]),
            m('marelle', [2, 0]), m('poteau', [1, 3]), m('banc', [3, 3]),
            m('plante', [2, 2]), m('pouf', [3, 1])],
        fenetres: [{ case: [3, 1], cote: 's' }, { case: [3, 2], cote: 's' }],
        objets: ['le ballon', 'la casquette', 'le sifflet']
    },
    {
        id: 'sciences', niveau: 1, titre: 'La salle de sciences', taille: 4,
        plan: ['SSSR', 'SSSR', 'SSRR', 'CCCC'],
        lieux: { S: 'la salle de sciences', R: 'la réserve', C: 'le couloir' },
        meubles: [m('paillasse', [1, 0], [1, 1]), m('tabouret', [0, 1]),
            m('chaise', [2, 1]), m('armoire', [0, 3]), m('escabeau', [1, 3]),
            m('carton', [2, 2]), m('casier', [3, 3]), m('banc', [3, 1])],
        fenetres: [{ case: [0, 2], cote: 'n' }, { case: [2, 0], cote: 'o' }],
        objets: ['la loupe', 'le carnet', 'la trousse']
    },
    {
        id: 'cdi', niveau: 1, titre: 'Le CDI', taille: 4,
        plan: ['BBCC', 'BCCC', 'BBCC', 'HHHH'],
        lieux: { B: 'le bureau', C: 'le CDI', H: 'le couloir' },
        meubles: [m('bureau', [0, 0]), m('chaise', [0, 1]), m('plante', [2, 1]),
            m('etagere', [0, 3]), m('table', [1, 2]), m('pouf', [2, 3]),
            m('tapis', [0, 2]), m('casier', [3, 3]), m('banc', [3, 0])],
        fenetres: [{ case: [1, 0], cote: 'o' }, { case: [2, 3], cote: 'e' }],
        objets: ['le livre', 'la clé USB', 'le marque-page']
    },
    {
        id: 'cantine', niveau: 2, titre: 'La cantine', taille: 5,
        plan: ['RRRKK', 'RRRKK', 'RRHHH', 'GGGHH', 'GGGVV'],
        lieux: { R: 'le réfectoire', K: 'la cuisine', H: 'le hall', G: 'le gymnase',
            V: 'les vestiaires' },
        meubles: [m('table', [0, 0], [0, 1]), m('chaise', [1, 0]), m('chaise', [0, 2]),
            m('plante', [2, 1]), m('four', [0, 4]), m('tabouret', [1, 3]),
            m('banc', [2, 2]), m('plante', [2, 4]), m('distributeur', [3, 4]),
            m('cage', [3, 0]), m('tapisGym', [4, 1], [4, 2]), m('banc', [4, 4])],
        fenetres: [{ case: [1, 4], cote: 'e' }, { case: [2, 0], cote: 'o' },
            { case: [4, 0], cote: 's' }],
        objets: ['la gourde', 'le plateau', 'la louche']
    },
    {
        id: 'musique', niveau: 2, titre: 'Le club musique', taille: 5,
        plan: ['MMMFF', 'MMMFF', 'MMFFF', 'SSSSF', 'SSSSF'],
        lieux: { M: 'la salle de musique', F: 'le foyer', S: 'la salle de spectacle' },
        meubles: [m('piano', [0, 0], [0, 1]), m('tabouret', [1, 1]), m('batterie', [2, 0]),
            m('chaise', [1, 2]), m('canape', [0, 3], [0, 4]), m('table', [2, 3]),
            m('babyfoot', [1, 4]), m('pouf', [3, 4]), m('plante', [4, 4]),
            m('estrade', [3, 0], [3, 1]), m('chaise', [4, 2]), m('plante', [3, 3])],
        fenetres: [{ case: [1, 0], cote: 'o' }, { case: [0, 2], cote: 'n' },
            { case: [2, 4], cote: 'e' }, { case: [4, 1], cote: 's' }],
        objets: ['la partition', 'la baguette de batterie', 'le micro']
    },
    {
        id: 'jardin', niveau: 2, titre: 'Le jardin du collège', taille: 5,
        plan: ['JJJPP', 'JJJPP', 'JSSSP', 'JSSSP', 'JJJPP'],
        lieux: { J: 'le jardin', S: 'la serre', P: 'le potager' },
        dehors: ['J', 'P'],
        meubles: [m('arbre', [0, 0]), m('banc', [0, 2]), m('buisson', [4, 1]),
            m('banc', [4, 2]), m('marelle', [2, 0]), m('table', [2, 2]),
            m('plante', [3, 1]), m('tabouret', [2, 3]), m('bac', [1, 3]),
            m('bac', [4, 4]), m('banc', [3, 4])],
        fenetres: [],
        objets: ["l'arrosoir", 'le sécateur', 'le chapeau de paille']
    },
    {
        id: 'arts', niveau: 3, titre: 'Le pôle des arts', taille: 6,
        plan: ['CCCMMM', 'CCCMMM', 'CCMMMF', 'AAAFFF', 'AAAFFF', 'AAFFFF'],
        lieux: { C: 'le CDI', M: 'la salle de musique', F: 'le foyer',
            A: "la salle d'arts plastiques" },
        meubles: [m('etagere', [0, 0]), m('pouf', [0, 1]), m('etagere', [0, 2]),
            m('table', [1, 1]), m('chaise', [1, 0]), m('plante', [2, 1]),
            m('piano', [0, 3], [0, 4]), m('batterie', [2, 4]), m('chaise', [2, 3]),
            m('chaise', [1, 5]), m('canape', [4, 3], [4, 4]), m('plante', [5, 5]),
            m('table', [3, 4]), m('babyfoot', [5, 2]), m('chevalet', [4, 1]),
            m('plante', [3, 1]), m('table', [5, 1]), m('tapis', [5, 0]),
            m('tabouret', [3, 2])],
        fenetres: [{ case: [2, 5], cote: 'e' }, { case: [3, 5], cote: 'e' },
            { case: [5, 1], cote: 's' }, { case: [0, 1], cote: 'n' },
            { case: [4, 0], cote: 'o' }],
        objets: ['le trophée', 'le pinceau doré', 'la médaille']
    },
    {
        id: 'gymnase', niveau: 3, titre: 'Le gymnase', taille: 6,
        plan: ['GGGGVV', 'GGGGVV', 'GGGGVV', 'HHGGII', 'HHHHII', 'HHHHII'],
        lieux: { G: 'le gymnase', V: 'les vestiaires', I: "l'infirmerie", H: 'le hall' },
        meubles: [m('banc', [0, 4]), m('casier', [0, 5]), m('casier', [2, 5]),
            m('banc', [2, 4]), m('cage', [0, 0]), m('tapisGym', [2, 0], [2, 1]),
            m('plante', [1, 2]), m('lit', [3, 5], [4, 5]), m('chaise', [5, 4]),
            m('armoire', [3, 4]), m('distributeur', [3, 0]), m('banc', [5, 1]),
            m('plante', [4, 3]), m('cage', [3, 3])],
        fenetres: [{ case: [1, 0], cote: 'o' }, { case: [5, 5], cote: 's' },
            { case: [5, 2], cote: 's' }, { case: [0, 2], cote: 'n' }],
        objets: ['le chronomètre', 'le sifflet', 'le dossard']
    },
    {
        id: 'kermesse', niveau: 3, titre: 'La kermesse', taille: 6,
        plan: ['CCCCPP', 'CCCCPP', 'CCSSSP', 'CCSSSP', 'KKSSSP', 'KKKKPP'],
        lieux: { C: 'la cour', P: 'le préau', S: 'la salle polyvalente', K: 'la cuisine' },
        dehors: ['C', 'P'],
        meubles: [m('arbre', [0, 0]), m('marelle', [1, 2]), m('banc', [0, 3]),
            m('fontaine', [3, 1]), m('buisson', [2, 0]), m('poteau', [1, 4]),
            m('poteau', [4, 5]), m('banc', [2, 5]), m('table', [2, 3]),
            m('chaise', [3, 3]), m('estrade', [4, 2], [4, 3]), m('plante', [2, 4]),
            m('four', [5, 0]), m('tabouret', [4, 1]), m('frigo', [5, 3])],
        fenetres: [{ case: [5, 1], cote: 's' }, { case: [5, 2], cote: 's' },
            { case: [4, 0], cote: 'o' }],
        objets: ['la tirelire', 'le gros lot', 'la coupe']
    },
    // ── LES SIX DÉCORS DU 14 DÉCEMBRE : des sorties et des lieux de l'année,
    // deux par niveau, plutôt que les salles du collège.

  { id: 'plage', niveau: 1, titre: 'La classe de mer', taille: 4,
    plan: ['PPPC', 'PPCC', 'PPPC', 'OOOO'], lieux: { P: 'la plage', C: 'la cabane', O: 'le ponton' }, dehors: ['P', 'O'],
    meubles: [m('parasol', [0, 0]), m('serviette', [0, 2]), m('transat', [1, 1]), m('chateau', [2, 1]),
      m('glaciere', [1, 3]), m('banc', [2, 3]), m('serviette', [3, 1]), m('poteau', [3, 3])],
    fenetres: [{ case: [0, 3], cote: 'e' }], objets: ['la pelle', 'le masque de plongée', 'les jumelles'] },
  { id: 'musee', niveau: 1, titre: 'La sortie au musée', taille: 4,
    plan: ['GGGB', 'GGBB', 'SSSB', 'SSSS'], lieux: { G: 'la grande salle', B: 'la boutique', S: 'la galerie' },
    meubles: [m('statue', [0, 0]), m('banc', [1, 1]), m('vitrine', [0, 2]), m('plante', [1, 3]), m('pouf', [2, 3]),
      m('maquette', [2, 1]), m('banc', [3, 0]), m('tapis', [3, 2])],
    fenetres: [{ case: [0, 1], cote: 'n' }, { case: [3, 3], cote: 's' }], objets: ['le carnet de croquis', "l'audioguide", 'la carte postale'] },
  { id: 'chalet', niveau: 2, titre: 'La classe de neige', taille: 5,
    plan: ['PPPPP', 'PCCCP', 'PCCCP', 'PCCSS', 'PPPSS'], lieux: { P: 'la piste', C: 'le chalet', S: 'le local à skis' }, dehors: ['P'],
    meubles: [m('sapin', [0, 0]), m('luge', [0, 3]), m('bonhomme', [2, 0]), m('banc', [2, 4]), m('luge', [4, 1]), m('sapin', [4, 0]),
      m('cheminee', [1, 2]), m('canape', [2, 1], [2, 2]), m('tapis', [1, 3]), m('chaise', [3, 1]),
      m('skis', [3, 4]), m('banc', [4, 3])],
    fenetres: [{ case: [4, 4], cote: 's' }, { case: [3, 4], cote: 'e' }], objets: ['le bonnet', 'la gourde chaude', 'le forfait'] },
  { id: 'ferme', niveau: 2, titre: 'La ferme pédagogique', taille: 5,
    plan: ['CCCEE', 'CCCEE', 'CCEEE', 'PPPPE', 'PPPPP'], lieux: { C: 'la cour de la ferme', E: "l'étable", P: 'le pré' }, dehors: ['C', 'P'],
    meubles: [m('tracteur', [0, 0], [0, 1]), m('abreuvoir', [1, 2]), m('brouette', [2, 1]), m('foin', [0, 4]), m('poulailler', [1, 3]),
      m('foin', [2, 3]), m('banc', [3, 2]), m('arbre', [4, 0]), m('bac', [4, 3])],
    fenetres: [{ case: [1, 4], cote: 'e' }, { case: [3, 4], cote: 'e' }], objets: ['le panier d\'œufs', 'le seau', 'la casquette'] },
  { id: 'noel', niveau: 3, titre: 'Le marché de Noël', taille: 6,
    plan: ['PPPPPP', 'PPSSSP', 'PPSSSP', 'PPPPLL', 'PPPPLL', 'PPPPPP'], lieux: { P: 'la place', S: 'la salle chauffée', L: 'le coin des lutins' }, dehors: ['P'],
    meubles: [m('stand', [0, 1]), m('stand', [0, 4]), m('banc', [1, 1]), m('sapin', [2, 0]), m('stand', [3, 0]), m('foin', [4, 0]),
      m('brasero', [4, 2]), m('banc', [5, 0]), m('stand', [5, 2]), m('manege', [5, 5]),
      m('table', [1, 2]), m('cheminee', [1, 4]), m('chaise', [2, 4]), m('tapis', [3, 4]), m('plante', [4, 4]), m('pouf', [4, 5])],
    fenetres: [{ case: [3, 5], cote: 'e' }, { case: [4, 5], cote: 'e' }], objets: ['la boule de Noël', 'le bonnet de lutin', 'la tirelire'] },
  { id: 'info', niveau: 3, titre: 'La salle informatique', taille: 6,
    plan: ['IIIIBB', 'IIIIBB', 'IIIABB', 'IAAAAB', 'IAAAAA', 'IAAAAA'], lieux: { I: 'la salle informatique', A: "l'atelier", B: 'le bureau du prof' },
    meubles: [m('ordinateur', [0, 0]), m('chaise', [1, 0]), m('ordinateur', [0, 2]), m('chaise', [1, 2]), m('ordinateur', [2, 1]),
      m('imprimante', [4, 0]), m('tabouret', [5, 0]), m('etabli', [3, 2], [3, 3]), m('tabouret', [4, 3]), m('carton', [4, 1]),
      m('armoire', [5, 5]), m('tapis', [5, 3]), m('bureau', [0, 5]), m('chaise', [1, 5]), m('plante', [2, 4])],
    fenetres: [{ case: [0, 1], cote: 'n' }, { case: [5, 2], cote: 's' }, { case: [2, 5], cote: 'e' }, { case: [3, 5], cote: 'e' }],
    objets: ['la clé USB', 'la souris sans fil', 'le casque audio'] }
];

/** Les scènes d'un niveau. */
export function scenesDuNiveau(niveau) {
    const n = Math.min(3, Math.max(1, Number(niveau) || 1));
    return SCENES.filter(s => s.niveau === n);
}

/** Les prénoms des suspects. Mixtes, courants, et sans homonymie sonore. */
export const PRENOMS = ['Léa', 'Malik', 'Chloé', 'Ismaël', 'Jade', 'Théo', 'Anaïs', 'Noé'];

/**
 * « DE ISMAËL » NE SE DIT PAS. Deux des huit prénoms commencent par une
 * voyelle, et l'élision est la règle que le même élève apprend en français.
 */
export function dePrenom(nom) {
    const t = String(nom || '');
    return /^[aeiouéèêàâîïôöûüäh]/i.test(t) ? "d'" + t : 'de ' + t;
}

/** « du ballon », « de la gourde », « de l'arrosoir », « des clés ». */
export function deL(nom) {
    const t = String(nom || '');
    if (/^les /i.test(t)) return 'des ' + t.slice(4);
    if (/^le /i.test(t)) return 'du ' + t.slice(3);
    return 'de ' + t;
}

// ────────────────────────────────────────────── LA GÉOMÉTRIE DE LA SCÈNE ────

/** La lettre du lieu d'une case. */
export function lieuDe(scene, cell) {
    return scene.plan[cell.r][cell.c];
}

/** Le meuble posé sur une case, ou null. */
export function meubleEn(scene, r, c) {
    return scene.meubles.find(x => x.cases.some(([a, b]) => a === r && b === c)) || null;
}

/** On ne se tient pas sur cette case : un meuble qui bloque l'occupe. */
export function estBloquee(scene, r, c) {
    const x = meubleEn(scene, r, c);
    return !!(x && MEUBLES[x.m].bloque);
}

/** La case a-t-elle une fenêtre ? */
export function aUneFenetre(scene, r, c) {
    return (scene.fenetres || []).some(f => f.case[0] === r && f.case[1] === c);
}

const VOISINS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Un meuble de ce type touche-t-il la case PAR UN CÔTÉ (jamais en diagonale) ? */
export function aCoteDe(scene, r, c, type) {
    return VOISINS.some(([dr, dc]) => {
        const x = meubleEn(scene, r + dr, c + dc);
        return x && x.m === type;
    });
}

// ──────────────────────────────────────────────────────────── LES INDICES ───
//
// Quatre sortes, toutes CONCRÈTES — on les montre du doigt sur le plan :
//
//   sur      « Léa était sur un banc. »          (un meuble qui ne bloque pas)
//   fenetre  « Malik était devant une fenêtre. »
//   cote     « Chloé était à côté d'une plante. » (par un côté)
//   dans     « Noé était dans la cuisine. »
//
// « ÉTAIT » ET NON « EST ASSISE » : un participe s'accorde, et la phrase
// servirait huit prénoms des deux genres. L'imparfait est aussi le temps du
// récit — on reconstitue ce qui s'est passé.
//
// LE TYPE PORTE SON TEST, SA PHRASE, ET SA PHRASE SANS LE PRÉNOM (pour la
// carte, où le prénom est déjà écrit au-dessus, sous le portrait).

const SORTES = {
    sur: {
        teste: (sc, r, c, i) => { const x = meubleEn(sc, r, c); return !!x && x.m === i.m; },
        fin: (sc, i) => `sur ${MEUBLES[i.m].un}`
    },
    fenetre: {
        teste: (sc, r, c) => aUneFenetre(sc, r, c),
        fin: () => 'devant une fenêtre'
    },
    cote: {
        teste: (sc, r, c, i) => {
            const x = meubleEn(sc, r, c);
            return (!x || x.m !== i.m) && aCoteDe(sc, r, c, i.m);
        },
        fin: (sc, i) => `à côté ${dUn(MEUBLES[i.m].un)}`
    },
    dans: {
        teste: (sc, r, c, i) => sc.plan[r][c] === i.lieu,
        fin: (sc, i) => `dans ${sc.lieux[i.lieu]}`
    }
};

export const SORTES_D_INDICES = Object.keys(SORTES);

/** Donne à un indice brut ses capacités : se tester, se dire. */
export function armer(brut, scene) {
    const s = SORTES[brut.type];
    return {
        ...brut,
        teste: (cell) => !!cell && !estBloquee(scene, cell.r, cell.c)
            && s.teste(scene, cell.r, cell.c, brut),
        fin: s.fin(scene, brut),
        dit: (noms) => `${noms[brut.a]} était ${s.fin(scene, brut)}.`
    };
}

/** Les indices VRAIS pour le suspect `a` posé sur cette case. */
function indicesPossibles(scene, a, cell, lieuInterdit) {
    const out = [];
    const { r, c } = cell;
    const x = meubleEn(scene, r, c);
    if (x && !MEUBLES[x.m].bloque) out.push({ type: 'sur', a, m: x.m });
    if (aUneFenetre(scene, r, c)) out.push({ type: 'fenetre', a });
    const vus = new Set();
    for (const [dr, dc] of VOISINS) {
        const y = meubleEn(scene, r + dr, c + dc);
        if (!y || vus.has(y.m) || (x && x.m === y.m)) continue;
        vus.add(y.m);
        out.push({ type: 'cote', a, m: y.m });
    }
    // « DANS LA PIÈCE DE L'OBJET » VENDRAIT LA MÈCHE : celui-là serait le
    // coupable avant même qu'on ait cherché où est l'objet.
    if (scene.plan[r][c] !== lieuInterdit) out.push({ type: 'dans', a, lieu: scene.plan[r][c] });
    return out;
}

// ──────────────────────────────────────────────────────────── LE SOLVEUR ────
//
// Un DOMAINE par suspect : les numéros des cases (r × n + c) que son indice
// lui laisse. Le reste est commun au comptage et à la déduction.

function casesLibres(scene) {
    const n = scene.taille, out = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!estBloquee(scene, r, c)) out.push(r * n + c);
    }
    return out;
}

/** Les domaines de départ : chaque indice, sur les cases où l'on peut se tenir. */
export function domainesDeDepart(scene, indices) {
    const n = scene.taille;
    return indices.map(ind => casesLibres(scene)
        .filter(v => ind.teste({ r: Math.floor(v / n), c: v % n })));
}

/** La case de l'objet quand tous les suspects sont posés : la rangée et la colonne restantes. */
export function caseRestante(n, cases) {
    const rs = new Set(cases.map(v => Math.floor(v / n)));
    const cs = new Set(cases.map(v => v % n));
    if (rs.size !== cases.length || cs.size !== cases.length) return null;
    const r = [...Array(n).keys()].find(x => !rs.has(x));
    const c = [...Array(n).keys()].find(x => !cs.has(x));
    return { r, c };
}

/**
 * COMBIEN DE DISPOSITIONS RESPECTENT TOUT, en s'arrêtant à `assez`.
 *
 * Retour arrière : on pose les suspects dans l'ordre de leur domaine, le plus
 * petit d'abord, on refuse une rangée ou une colonne déjà prise, et l'objet
 * doit trouver sa case libre au bout. Quelques millisecondes à 6 × 6.
 */
export function compterSolutions(scene, domaines, assez = 2) {
    const n = scene.taille;
    const ordre = domaines.map((d, k) => k).sort((a, b) => domaines[a].length - domaines[b].length);
    const lr = new Array(n).fill(false), lc = new Array(n).fill(false);
    const pris = [];
    let total = 0;
    const rec = (i) => {
        if (total >= assez) return;
        if (i === ordre.length) {
            const o = caseRestante(n, pris);
            if (o && !estBloquee(scene, o.r, o.c)) total++;
            return;
        }
        for (const v of domaines[ordre[i]]) {
            const r = Math.floor(v / n), c = v % n;
            if (lr[r] || lc[c]) continue;
            lr[r] = lc[c] = true; pris.push(v);
            rec(i + 1);
            lr[r] = lc[c] = false; pris.pop();
        }
    };
    rec(0);
    return total;
}

/**
 * LA PROPAGATION : un suspect qui n'a plus qu'une case barre sa rangée et sa
 * colonne pour tous les autres, et ainsi de suite. Rend null sur une
 * contradiction — un domaine vide, ou l'objet sans case libre.
 */
export function propager(scene, domaines) {
    const n = scene.taille;
    const D = domaines.map(d => d.slice());
    let change = true;
    while (change) {
        change = false;
        for (let k = 0; k < D.length; k++) {
            if (!D[k].length) return null;
            if (D[k].length !== 1) continue;
            const v = D[k][0], r = Math.floor(v / n), c = v % n;
            for (let j = 0; j < D.length; j++) {
                if (j === k) continue;
                const avant = D[j].length;
                D[j] = D[j].filter(w => Math.floor(w / n) !== r && w % n !== c);
                if (!D[j].length) return null;
                if (D[j].length !== avant) change = true;
            }
        }
    }
    if (D.every(d => d.length === 1)) {
        const o = caseRestante(n, D.map(d => d[0]));
        if (!o || estBloquee(scene, o.r, o.c)) return null;
    }
    return D;
}

/**
 * RÉSOUDRE COMME UN ÉLÈVE : propager, puis éliminer par l'absurde à UN étage
 * (« si Malik était ici, Léa n'aurait plus de case »), et recommencer.
 *
 * Rend l'ordre dans lequel les suspects se trouvent placés, et pour chacun la
 * façon dont on l'a trouvé : 'force' (il ne restait qu'une case) ou 'elimine'
 * (il a fallu barrer par l'absurde). La démonstration suit ce déroulé.
 */
export function resoudreParDeduction(scene, domaines) {
    let D = propager(scene, domaines);
    if (!D) return { ok: false, deroule: [], eliminations: 0 };
    const deroule = [];
    const places = new Set();
    let eliminations = 0, parAbsurde = false;
    const noter = () => {
        D.forEach((d, k) => {
            if (d.length === 1 && !places.has(k)) {
                places.add(k);
                deroule.push({ k, comment: parAbsurde ? 'elimine' : 'force' });
            }
        });
    };
    noter();
    while (places.size < D.length) {
        let progres = false;
        for (let k = 0; k < D.length && !progres; k++) {
            if (D[k].length < 2) continue;
            for (const v of D[k]) {
                const essai = D.map((d, j) => (j === k ? [v] : d));
                if (propager(scene, essai) === null) {
                    D[k] = D[k].filter(w => w !== v);
                    eliminations++;
                    progres = true;
                }
            }
        }
        if (!progres) return { ok: false, deroule, eliminations };
        parAbsurde = true;
        D = propager(scene, D);
        if (!D) return { ok: false, deroule, eliminations };
        noter();
        parAbsurde = false;
    }
    return { ok: true, deroule, eliminations, cases: D.map(d => d[0]) };
}

// ──────────────────────────────────────────────────────── FABRIQUER ─────────

/**
 * UNE ENQUÊTE.
 *
 * On tire une place pour chaque suspect et pour l'objet (une par rangée, une
 * par colonne, jamais sur un meuble qui bloque) ; on n'accepte que si UN SEUL
 * suspect partage la pièce de l'objet — sinon la question finale aurait deux
 * réponses. Puis on cherche, parmi les indices vrais de chacun, une
 * combinaison qui ne laisse qu'une disposition ET qui se résout par déduction.
 *
 * AUX NIVEAUX 2 ET 3, ON EXIGE AU MOINS UNE ÉLIMINATION PAR L'ABSURDE : une
 * grille où chaque suspect se place d'emblée est une lecture, pas une enquête.
 */
export function genererEnquete(options = {}) {
    const rng = options.rng || makeRng(options.seed);
    const niveau = Math.min(3, Math.max(1, Number(options.niveau) || 1));
    const scene = options.scene
        || SCENES.find(s => s.id === options.sceneId)
        || rng.pick(scenesDuNiveau(niveau));
    const n = scene.taille, nb = n - 1;
    const noms = rng.shuffle(PRENOMS).slice(0, nb);
    const objet = rng.pick(scene.objets);
    const libres = casesLibres(scene);
    const exigeAbsurde = scene.niveau >= 2;

    // 1200 ESSAIS ET NON 400 (14 décembre). Le marché de Noël — une grande
    // place dehors, deux petites pièces — échouait 5 fois sur 300 tirages à
    // 400 essais, et un échec JETTE : l'écran de l'élève restait vide. Aucune
    // retouche du mobilier ne faisait mieux (mesuré : 279 à 295 sur 300). À
    // 1200, 300 sur 300, 63 ms en moyenne, 298 au pire ; les autres scènes
    // réussissent bien avant et ne paient rien.
    for (let essai = 0; essai < 1200; essai++) {
        // UNE PLACE PAR RANGÉE ET PAR COLONNE, sur des cases libres.
        const lr = new Set(), lc = new Set(), cible = [];
        for (const v of rng.shuffle(libres)) {
            const r = Math.floor(v / n), c = v % n;
            if (lr.has(r) || lc.has(c)) continue;
            lr.add(r); lc.add(c); cible.push(v);
        }
        if (cible.length < n) continue;
        const cellule = (v) => ({ r: Math.floor(v / n), c: v % n });
        const caseObjet = cellule(cible[nb]);
        const lieuDeLObjet = lieuDe(scene, caseObjet);
        const avec = cible.slice(0, nb).map((v, k) => k)
            .filter(k => lieuDe(scene, cellule(cible[k])) === lieuDeLObjet);
        if (avec.length !== 1) continue;

        const choix = cible.slice(0, nb).map((v, k) => {
            const l = rng.shuffle(indicesPossibles(scene, k, cellule(v), lieuDeLObjet));
            // « DANS » EN DERNIER RECOURS : c'est l'indice le moins visuel, celui
            // qu'on lit sans regarder le plan.
            return l.filter(x => x.type !== 'dans').concat(l.filter(x => x.type === 'dans'))
                .map(x => armer(x, scene));
        });
        if (choix.some(l => !l.length)) continue;

        let trouve = null, budget = 300;
        const rec = (k, pris) => {
            if (trouve || budget <= 0) return;
            if (k === nb) {
                budget--;
                if (pris.filter(x => x.type === 'dans').length > 1) return;
                const D = domainesDeDepart(scene, pris);
                if (compterSolutions(scene, D) !== 1) return;
                const s = resoudreParDeduction(scene, D);
                if (!s.ok || (exigeAbsurde && s.eliminations === 0)) return;
                trouve = { indices: pris.slice(), deroule: s.deroule, eliminations: s.eliminations };
                return;
            }
            for (const ind of choix[k]) { pris.push(ind); rec(k + 1, pris); pris.pop(); }
        };
        rec(0, []);
        if (!trouve) continue;

        return {
            scene, noms, objet,
            solution: cible.slice(0, nb).map(cellule),
            caseObjet, lieuDeLObjet,
            coupable: avec[0],
            indices: trouve.indices,
            deroule: trouve.deroule,
            eliminations: trouve.eliminations
        };
    }
    throw new Error(`aucune enquête n'a pu être fabriquée pour la scène ${scene.id}`);
}

// ───────────────────────────────────────────────────────── CORRIGER ─────────

/**
 * @param {object} e  l'enquête
 * @param {Array<{r:number,c:number}|null>} saisie  une case par suspect
 *
 * LES RÈGLES D'ABORD, LES INDICES ENSUITE : une rangée doublée se voit sans
 * lire un seul indice, et c'est la première chose à dire.
 */
export function verifierSaisie(e, saisie) {
    const reglesCassees = [];
    const n = e.scene.taille;
    const poses = saisie.map((s, k) => ({ s, k })).filter(x => x.s);
    for (let i = 0; i < poses.length; i++) {
        for (let j = i + 1; j < poses.length; j++) {
            const a = poses[i], b = poses[j];
            if (a.s.r === b.s.r) {
                reglesCassees.push(`${e.noms[a.k]} et ${e.noms[b.k]} sont dans la même rangée.`);
            }
            if (a.s.c === b.s.c) {
                reglesCassees.push(`${e.noms[a.k]} et ${e.noms[b.k]} sont dans la même colonne.`);
            }
        }
    }
    for (const { s, k } of poses) {
        if (estBloquee(e.scene, s.r, s.c)) {
            reglesCassees.push(`${e.noms[k]} est posé sur un meuble où l'on ne peut pas se tenir.`);
        }
    }
    const fautes = poses.filter(({ s, k }) => !e.indices[k].teste(s)).map(x => x.k);
    const complet = saisie.every(Boolean);
    let objet = null, objetBloque = false;
    if (complet && !reglesCassees.length) {
        objet = caseRestante(n, saisie.map(s => s.r * n + s.c));
        objetBloque = !objet || estBloquee(e.scene, objet.r, objet.c);
    }
    const juste = complet && !reglesCassees.length && !fautes.length && !objetBloque
        && saisie.every((s, k) => s.r === e.solution[k].r && s.c === e.solution[k].c);
    return { reglesCassees, fautes, complet, juste, objet, objetBloque };
}

/**
 * L'AIDE : LA DÉDUCTION SUIVANTE, PAS LA RÉPONSE. Elle ne donne jamais une case.
 *
 * Rend { texte, degre, personnage, indice } où `degre` vaut :
 *   'regle'    une règle de base est cassée ;
 *   'contredit' quelqu'un est posé là où son indice ne va pas ;
 *   'impasse'  tout est cohérent, mais la suite est bloquée : on nomme qui reprendre ;
 *   'force'    un suspect n'a plus qu'une case possible ;
 *   'elimine'  il faut barrer par l'absurde ;
 *   'fini'     tout le monde est placé.
 */
export function prochaineDeduction(e, saisie) {
    const n = e.scene.taille;
    const v = verifierSaisie(e, saisie);
    if (v.reglesCassees.length) {
        return { texte: v.reglesCassees[0] + ' Une seule personne par rangée et par colonne.',
            degre: 'regle', personnage: null, indice: null };
    }
    if (v.fautes.length) {
        const k = v.fautes[0];
        return { texte: `Relis l'indice ${dePrenom(e.noms[k])} : « ${e.indices[k].dit(e.noms)} » `
            + 'Sa case ne convient pas.', degre: 'contredit', personnage: k, indice: k };
    }
    const justes = saisie.map((s, k) => !!s && s.r === e.solution[k].r && s.c === e.solution[k].c);
    const faux = saisie.findIndex((s, k) => s && !justes[k]);
    if (faux >= 0) {
        return { texte: `Avec ${e.noms[faux]} à cette place, quelqu'un n'aura bientôt plus `
            + `aucune case. Reprends ${e.noms[faux]}.`, degre: 'impasse', personnage: faux, indice: faux };
    }
    if (saisie.every(Boolean)) {
        return { texte: 'Tout le monde est placé : vérifie le plan.', degre: 'fini',
            personnage: null, indice: null };
    }
    const D0 = domainesDeDepart(e.scene, e.indices)
        .map((d, k) => (justes[k] ? [e.solution[k].r * n + e.solution[k].c] : d));
    const D = propager(e.scene, D0) || D0;
    const seul = D.findIndex((d, k) => !saisie[k] && d.length === 1);
    if (seul >= 0) {
        return { texte: `Regarde ${e.noms[seul]} : « ${e.indices[seul].dit(e.noms)} » `
            + 'En barrant les rangées et les colonnes déjà prises, il ne reste qu\'une case possible.',
            degre: 'force', personnage: seul, indice: seul };
    }
    const restants = D.map((d, k) => ({ k, t: d.length })).filter(x => !saisie[x.k])
        .sort((a, b) => a.t - b.t);
    const k = restants[0].k;
    return { texte: `${e.noms[k]} n'a plus que ${D[k].length} cases possibles. Essaie-les une `
        + 'à une dans ta tête : si quelqu\'un d\'autre n\'a plus de place, barre la case.',
        degre: 'elimine', personnage: k, indice: k };
}

/** Les phrases des indices, dans l'ordre des suspects. */
export function phrasesDesIndices(e) {
    return e.indices.map(i => i.dit(e.noms));
}

/**
 * L'histoire, au début. On ne dit PAS où est l'objet : c'est à trouver.
 *
 * AUCUN MOT NE S'ACCORDE AVEC L'OBJET : « La tirelire a disparu ! Il est… »
 * était la première phrase de la première planche. Les objets sont des deux
 * genres, et « l'a emporté(e) » s'accorde aussi ; on dit donc « sa cachette »
 * et « est coupable », qui ne s'accordent avec rien.
 */
export function lHistoire(e) {
    const Objet = e.objet.charAt(0).toUpperCase() + e.objet.slice(1);
    return `${Objet} a disparu ! Sa cachette : la seule case où personne ne se trouvait. `
        + 'Place chaque suspect : la personne qui était seule dans la même pièce que la cachette est coupable.';
}

/** La question finale, une fois l'objet retrouvé. */
export function laQuestion(e) {
    return `On a retrouvé ${e.objet} dans ${e.scene.lieux[e.lieuDeLObjet]}. Qui se trouvait dans cette pièce ?`;
}
