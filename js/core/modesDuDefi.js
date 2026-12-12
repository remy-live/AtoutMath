// LES FAÇONS DE COMPTER UN DÉFI — chacune avec sa phrase et son dessin.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 12 décembre, à propos des duels : « On peut choisir le mode et chaque
// mode doit être expliqué par image ». Le déroulant « Comment on compte »
// porte sept façons de jouer ; leur nom seul (« Paliers », « Au progrès »,
// « Duels à la suisse ») ne dit pas ce qui va se passer devant trente élèves,
// et c'est au moment de lancer qu'on a besoin de le savoir.
//
// CE FICHIER NE CONNAÎT PAS LE DOM : il dit QUOI montrer pour chaque valeur du
// déroulant. Une épreuve vérifie ainsi qu'aucune option n'est restée sans
// explication — on ajoutera un huitième mode un jour, et c'est exactement
// l'oubli qu'on ne voit pas en relisant.
//
// LES DESSINS SONT DES SCHÉMAS, PAS DES CAPTURES : un podium, trois médailles,
// un arbre qui se partage. Ils doivent se lire à la taille d'une vignette, en
// thème clair comme en sombre — d'où `currentColor` pour les traits, et une
// seule couleur qui porte le sens par dessin.

const svg = (corps) => `<svg class="dmode-dessin" viewBox="0 0 120 64" role="img" aria-hidden="true"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${corps}</svg>`;

const PODIUM = svg(`<rect x="44" y="14" width="32" height="44" rx="3" fill="#f5c542" stroke="none"/>
    <rect x="10" y="28" width="32" height="30" rx="3" fill="#cfd4e2" stroke="none"/>
    <rect x="78" y="38" width="32" height="20" rx="3" fill="#e2a46b" stroke="none"/>
    <text x="60" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#5b4300" stroke="none">1</text>
    <text x="26" y="50" text-anchor="middle" font-size="14" font-weight="700" fill="#3f4460" stroke="none">2</text>
    <text x="94" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#5a2f0c" stroke="none">3</text>`);

const PROGRES = svg(`<rect x="18" y="34" width="26" height="24" rx="3" fill="#cfd4e2" stroke="none"/>
    <rect x="70" y="12" width="26" height="46" rx="3" fill="#4f9d7a" stroke="none"/>
    <path d="M44 30 C 54 20, 60 18, 66 16"/><path d="M60 12 L 67 16 L 61 22"/>
    <text x="31" y="30" text-anchor="middle" font-size="9" fill="currentColor" stroke="none">record</text>`);

const PALIERS = svg(`<circle cx="24" cy="34" r="13" fill="#e2a46b" stroke="none"/>
    <circle cx="60" cy="28" r="15" fill="#cfd4e2" stroke="none"/>
    <circle cx="96" cy="22" r="17" fill="#f5c542" stroke="none"/>
    <path d="M10 58 H 110" stroke-dasharray="3 4"/>`);

const OBJECTIF = svg(`<circle cx="60" cy="32" r="26"/><circle cx="60" cy="32" r="16"/>
    <circle cx="60" cy="32" r="6" fill="#e2574c" stroke="none"/>
    <path d="M14 58 L 52 38"/><path d="M48 36 L 54 37 L 52 43"/>`);

const EQUIPES = svg(`<circle cx="18" cy="22" r="6" fill="#3b82f6" stroke="none"/><circle cx="34" cy="22" r="6" fill="#3b82f6" stroke="none"/>
    <circle cx="26" cy="38" r="6" fill="#3b82f6" stroke="none"/><circle cx="18" cy="52" r="6" fill="#3b82f6" stroke="none"/>
    <circle cx="34" cy="52" r="6" fill="#3b82f6" stroke="none"/>
    <circle cx="86" cy="22" r="6" fill="#f08a24" stroke="none"/><circle cx="102" cy="22" r="6" fill="#f08a24" stroke="none"/>
    <circle cx="94" cy="38" r="6" fill="#f08a24" stroke="none"/><circle cx="86" cy="52" r="6" fill="#f08a24" stroke="none"/>
    <circle cx="102" cy="52" r="6" fill="#f08a24" stroke="none"/>
    <path d="M60 10 V 58" stroke-dasharray="3 4"/>`);

// À LA SUISSE : trois tours, et à chaque tour on regroupe par victoires — les
// pastilles se rangent sur des lignes « 2 v. », « 1 v. », « 0 v. ».
const SUISSE = svg(`<text x="4" y="16" font-size="9" fill="currentColor" stroke="none">2 v.</text>
    <text x="4" y="36" font-size="9" fill="currentColor" stroke="none">1 v.</text>
    <text x="4" y="56" font-size="9" fill="currentColor" stroke="none">0 v.</text>
    <circle cx="40" cy="13" r="5" fill="#4f46e5" stroke="none"/><circle cx="54" cy="13" r="5" fill="#4f46e5" stroke="none"/>
    <path d="M45 13 H 49"/>
    <circle cx="40" cy="33" r="5" fill="#4f46e5" stroke="none"/><circle cx="54" cy="33" r="5" fill="#4f46e5" stroke="none"/>
    <path d="M45 33 H 49"/><circle cx="76" cy="33" r="5" fill="#4f46e5" stroke="none"/><circle cx="90" cy="33" r="5" fill="#4f46e5" stroke="none"/>
    <path d="M81 33 H 85"/>
    <circle cx="40" cy="53" r="5" fill="#4f46e5" stroke="none"/><circle cx="54" cy="53" r="5" fill="#4f46e5" stroke="none"/>
    <path d="M45 53 H 49"/>`);

// EN ARBRE : une classe, puis deux branches, puis quatre — personne n'en sort.
const ARBRE = svg(`<circle cx="14" cy="32" r="7" fill="#4f46e5" stroke="none"/>
    <path d="M21 32 H 30 V 18 H 40 M30 32 V 46 H 40"/>
    <circle cx="47" cy="18" r="6" fill="#4f9d7a" stroke="none"/><circle cx="47" cy="46" r="6" fill="#4f9d7a" stroke="none"/>
    <path d="M53 18 H 62 V 10 H 72 M62 18 V 26 H 72 M53 46 H 62 V 38 H 72 M62 46 V 54 H 72"/>
    <circle cx="78" cy="10" r="5" fill="#d97706" stroke="none"/><circle cx="78" cy="26" r="5" fill="#d97706" stroke="none"/>
    <circle cx="78" cy="38" r="5" fill="#d97706" stroke="none"/><circle cx="78" cy="54" r="5" fill="#d97706" stroke="none"/>
    <text x="90" y="14" font-size="9" fill="currentColor" stroke="none">1er</text>
    <text x="90" y="58" font-size="9" fill="currentColor" stroke="none">…</text>`);

const objectif = (combien) => ({
    titre: combien ? `Objectif ${combien}` : 'Objectif automatique',
    dit: combien
        ? `Toute la classe ensemble vers ${combien} points : chaque bonne réponse rapproche du but.`
        : 'Toute la classe ensemble vers un but : le record de la classe sur cet exercice, plus un peu.',
    dessin: OBJECTIF
});

/** Chaque valeur du déroulant « Comment on compte ». */
export const MODES_DU_DEFI = {
    '': { titre: 'Classement', dessin: PODIUM,
        dit: 'Tout le monde joue la même minute. Le podium montre les trois premiers ; chacun voit sa place.' },
    progres: { titre: 'Au progrès', dessin: PROGRES,
        dit: 'Chacun joue contre son propre record : le podium récompense ceux qui ont le plus progressé.' },
    paliers: { titre: 'Paliers', dessin: PALIERS,
        dit: 'Aucun classement : bronze, argent, or, trois seuils que toute la classe peut franchir.' },
    auto: objectif(0),
    100: objectif(100),
    200: objectif(200),
    500: objectif(500),
    equipes: { titre: 'Deux équipes', dessin: EQUIPES,
        dit: 'La classe partagée en deux : les points de chacun comptent pour son équipe.' },
    duel: { titre: 'Duels à la suisse', dessin: SUISSE,
        dit: 'Deux par deux. À chaque tour, on affronte quelqu\'un qui a autant de victoires que soi.' },
    arbre: { titre: 'Duels en arbre', dessin: ARBRE,
        dit: 'Au tour 1, des niveaux proches, d\'après les défis passés. Ensuite chaque branche se '
            + 'partage en deux : on affronte quelqu\'un qui a eu le même parcours. Tout le monde joue tous les tours.' }
};

/** L'explication d'une valeur du déroulant ; celle du classement si la valeur est inconnue. */
export function explicationDuMode(valeur) {
    return MODES_DU_DEFI[String(valeur ?? '')] || MODES_DU_DEFI[''];
}
