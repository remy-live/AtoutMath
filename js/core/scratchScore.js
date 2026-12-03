// Notation d'un tracé : est-ce que le chat a bien repassé la figure ?
//
// On ne compare PAS les scripts. Un carré obtenu par quatre répétitions et un
// carré obtenu par huit blocs à la main sont le même carré : c'est la
// géométrie qu'on évalue. Le niveau peut ajouter une exigence sur le code
// (« utilise une boucle »), mais c'est une condition supplémentaire, pas le
// critère principal.
//
// Deux mesures complémentaires, et il faut les deux :
//   - COUVERTURE : quelle part de la figure a été repassée ? Sans elle, on
//     validerait un élève qui ne trace qu'un seul côté du carré.
//   - PROPRETÉ : quelle part du tracé tombe SUR la figure ? Sans elle, on
//     validerait un élève qui gribouille toute la page — la figure serait
//     couverte, techniquement.

/**
 * À QUELLE DISTANCE UN POINT EST ENCORE « SUR LE TRAIT » — en part de carreau.
 *
 * ELLE VALAIT DOUZE PAS, C'EST-À-DIRE PLUS D'UN CARREAU, et c'est ce que Rémy
 * demandait de vérifier (2 décembre : « vérifié que c'est bon »). MESURÉ sur
 * les douze figures, en allongeant ou en raccourcissant TOUS les côtés d'un
 * carreau : neuf figures sur douze acceptaient le tracé. Un carré de neuf
 * carreaux, ou de onze, était « juste » pour un carré de dix ; un trait de onze
 * pour un trait de douze. Or tout l'exercice est de COMPTER les carreaux.
 *
 * La tolérance se dit donc en carreaux, et elle est petite : deux dixièmes. Ce
 * qu'elle absorbe, c'est l'arrondi d'un polygone qui tourne, pas une erreur de
 * comptage.
 */
export const TOLERANCE_EN_CARREAUX = 0.2;
/**
 * COMBIEN DE TRAIT PEUT MANQUER, OU DÉPASSER, EN TOUT — en part de carreau.
 *
 * UNE LONGUEUR, ET NON UN POURCENTAGE. Les deux taux d'avant (95 % de la
 * figure couverte, 90 % du tracé dessus) laissaient passer d'autant plus
 * d'erreur que la figure était longue : sur une rosace de 96 carreaux de
 * trait, dix pour cent font neuf carreaux et demi. Une erreur d'un carreau est
 * une erreur d'un carreau, sur un trait comme sur une rosace.
 */
export const ECART_ADMIS_EN_CARREAUX = 0.15;
/** L'ancienne tolérance, gardée pour qui l'emploie encore par son nom. */
export const TOLERANCE = TOLERANCE_EN_CARREAUX * 10;

/** Découpe une polyligne en points espacés d'au plus `pas` pixels. */
export function echantillonner(polyligne, pas = 6) {
    const pts = [];
    for (let i = 0; i < polyligne.length - 1; i++) {
        const a = polyligne[i], b = polyligne[i + 1];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        const n = Math.max(1, Math.ceil(d / pas));
        for (let k = 0; k < n; k++) {
            pts.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n });
        }
    }
    const dernier = polyligne[polyligne.length - 1];
    if (dernier) pts.push({ x: dernier.x, y: dernier.y });
    return pts;
}

/** Distance d'un point au segment [a, b]. */
export function distancePointSegment(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const long2 = dx * dx + dy * dy;
    if (long2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / long2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Distance d'un point au plus proche segment d'un ensemble de polylignes. */
export function distanceAuxTraits(p, polylignes) {
    let min = Infinity;
    for (const ligne of polylignes) {
        for (let i = 0; i < ligne.length - 1; i++) {
            const d = distancePointSegment(p, ligne[i], ligne[i + 1]);
            if (d < min) min = d;
            if (min === 0) return 0;
        }
    }
    return min;
}

/**
 * Compare le tracé de l'élève à la figure demandée.
 *
 * @param {Array<Array<{x,y}>>} trace   ce que le chat a dessiné
 * @param {Array<Array<{x,y}>>} figure  la figure fantôme à repasser
 * @param {Object} [opts] `{ carreau }` : ce que vaut un carreau, en pas (10 par
 *        défaut, ou 1). Tout se mesure à cette aune.
 * @returns {{ couverture:number, proprete:number, reussi:boolean,
 *             manquants:Array, bavures:Array }} taux entre 0 et 1
 */
export function comparerTrace(trace, figure, opts = {}) {
    const carreau = Number(opts.carreau) > 0 ? Number(opts.carreau) : 10;
    const tol = opts.tolerance ?? TOLERANCE_EN_CARREAUX * carreau;
    // On échantillonne au dixième de carreau : c'est le grain de la mesure.
    const grain = carreau / 10;
    const admis = (opts.ecartAdmis ?? ECART_ADMIS_EN_CARREAUX) * carreau;

    const utiles = (trace || []).filter(t => t && t.length > 1);
    const cibles = (figure || []).filter(t => t && t.length > 1);
    if (!cibles.length) return { couverture: 0, proprete: 0, reussi: false, manquants: [], bavures: [], manque: 0, enTrop: 0 };

    // Couverture : chaque point de la figure a-t-il été repassé ?
    const ptsFigure = cibles.flatMap(l => echantillonner(l, grain));
    const manquants = ptsFigure.filter(p => distanceAuxTraits(p, utiles) > tol);
    const couverture = 1 - manquants.length / ptsFigure.length;

    // Propreté : chaque point tracé tombe-t-il sur la figure ?
    const ptsTrace = utiles.flatMap(l => echantillonner(l, grain));
    const bavures = ptsTrace.filter(p => distanceAuxTraits(p, cibles) > tol);
    // Rien de tracé : le tracé est « propre » au sens strict, mais annoncer
    // 100 % de propreté pour une page blanche n'aurait aucun sens.
    const proprete = ptsTrace.length ? 1 - bavures.length / ptsTrace.length : 0;

    // CE QUI MANQUE ET CE QUI DÉPASSE, EN CARREAUX : c'est là-dessus qu'on
    // juge. Les deux taux restent, pour DIRE à l'élève où il en est ; ils ne
    // décident plus.
    const manque = manquants.length * grain / carreau;
    const enTrop = bavures.length * grain / carreau;

    return {
        couverture, proprete, manque, enTrop,
        reussi: ptsTrace.length > 0 && manque * carreau <= admis && enTrop * carreau <= admis,
        manquants, bavures,
        // Encombrement des deux tracés : c'est ce qui distingue « il manque un
        // côté » de « la figure est juste, mais trop petite ».
        boite: encombrement(ptsTrace), boiteCible: encombrement(ptsFigure)
    };
}

function encombrement(pts) {
    if (!pts.length) return null;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    return {
        w: Math.max(...xs) - Math.min(...xs),
        h: Math.max(...ys) - Math.min(...ys)
    };
}

/** Rapport de taille entre le tracé et la figure, ou null si indécidable. */
function facteurTaille(r) {
    const a = r.boite, b = r.boiteCible;
    if (!a || !b) return null;
    const ref = Math.max(b.w, b.h), obt = Math.max(a.w, a.h);
    if (!ref || !obt) return null;
    // La forme doit être SEMBLABLE : mêmes proportions, sinon ce n'est pas un
    // problème d'échelle mais de figure.
    //
    // ON COMPARE LE PETIT CÔTÉ, MIS À L'ÉCHELLE DU GRAND — et non le quotient
    // largeur ÷ hauteur, qui n'existe pas pour un trait : sa hauteur est nulle.
    // MESURÉ sur la première figure : un trait de 3 carreaux pour 6 recevait
    // « il manque un ou plusieurs côtés », parce que 30 ÷ 1 et 60 ÷ 1 passaient
    // pour deux formes différentes. C'est le même trait, deux fois trop court.
    const f = obt / ref;
    const grandEnLargeurA = a.w >= a.h, grandEnLargeurB = b.w >= b.h;
    const petitA = Math.min(a.w, a.h), petitB = Math.min(b.w, b.h);
    // Une figure couchée n'est pas la même figure debout — sauf si elle est
    // presque carrée, où le « grand côté » ne veut plus rien dire.
    if (grandEnLargeurA !== grandEnLargeurB && petitB < 0.8 * ref) return null;
    if (Math.abs(petitA - f * petitB) > 0.28 * obt) return null;
    return f;
}

/**
 * Traduit une comparaison ratée en phrase utile.
 *
 * Un « faux » sec n'apprend rien : ce qu'il faut dire à l'élève, c'est CE QUI
 * manque. On regarde d'abord la page blanche, puis l'oubli du stylo, puis les
 * deux taux — dans cet ordre, parce que c'est l'ordre des causes les plus
 * fréquentes.
 */
export function diagnostiquer(resultat, contexte = {}) {
    const { couverture, proprete } = resultat;
    if (contexte.rienTrace) {
        return contexte.styloOublie
            ? "Le chat s'est bien déplacé, mais son stylo était levé : il n'a rien écrit. Pose le stylo avant de le faire avancer."
            : "Le chat n'a rien tracé. Fais-le avancer, stylo posé.";
    }
    // LE CHEMIN EST BON, MAIS D'UN SEUL TRAIT LÀ OÙ IL EN FALLAIT PLUSIEURS.
    // C'est l'erreur des figures à stylo levé — le trait coupé, les deux
    // traits, la croix — et aucun des deux taux ne sait la nommer : la figure
    // est couverte, et ce qui dépasse est exactement le morceau qu'il ne
    // fallait pas écrire. « Le chat déborde un peu » enverrait vérifier une
    // longueur qui est juste.
    if (contexte.traitsVoulus > 1 && contexte.traits < contexte.traitsVoulus && couverture >= 0.9) {
        return "Le chemin est bon, mais ton trait relie des morceaux qui doivent rester séparés. Lève le stylo avant de franchir le vide, puis repose-le.";
    }
    // TOUTE LA FIGURE EST REPASSÉE, ET IL Y A DU TRAIT EN TROP — sur une
    // figure où le stylo se lève. C'est « Le trait plus loin » (3 décembre) :
    // le chat part stylo posé et trace un bout entre lui et le début du trait.
    // La taille se mesurait alors sur l'encombrement, et l'écran disait « trop
    // GRANDE : raccourcis les côtés » à qui avait le bon trait, au bon endroit,
    // de la bonne longueur. On nomme les deux causes possibles, et pas une
    // troisième qui n'existe pas.
    if (contexte.stylo && couverture >= 0.95 && (resultat.enTrop || 0) >= 0.5) {
        return "Ton chat repasse toute la figure, mais il écrit aussi là où il ne faut pas : un trait trop long, ou un endroit où le stylo aurait dû être levé.";
    }
    // Même forme, mauvaise taille : le cas le plus fréquent, et celui qu'un
    // « il manque presque tout le tracé » désignait le plus mal — l'élève a
    // parfaitement compris la figure, il s'est trompé sur la longueur d'un côté.
    const f = facteurTaille(resultat);
    // SEPT POUR CENT, ET NON VINGT : un carré de cinq carreaux pour six est
    // trop petit de dix-sept pour cent, et l'ancien seuil le laissait filer
    // vers « il manque un ou plusieurs côtés » — ce qui est faux, ils y sont
    // tous. C'est l'erreur de comptage, et il faut la nommer.
    if (f && (f < 0.93 || f > 1.07)) {
        return f < 1
            ? `Ta figure a la bonne forme, mais elle est trop PETITE : allonge les côtés. Compte les carreaux.`
            : `Ta figure a la bonne forme, mais elle est trop GRANDE : raccourcis les côtés. Compte les carreaux.`;
    }
    if (couverture < 0.35) {
        return "Il manque presque tout le tracé : le chat ne fait qu'un bout du chemin. Regarde combien de côtés a la figure.";
    }
    if (couverture < seuilProche(resultat) && proprete >= 0.85) {
        const part = Math.round(couverture * 100);
        // PRESQUE TOUT Y EST : ce n'est pas un côté oublié, c'est un côté trop
        // court. Dire « il manque un côté » à qui les a tous tracés l'envoie
        // chercher au mauvais endroit.
        return couverture >= 0.8
            ? `Tu as repassé ${part} % de la figure : le chemin est bon, mais un côté est trop court. Compte ses carreaux.`
            : `Tu as repassé ${part} % de la figure : le chemin est bon, mais il s'arrête trop tôt. Il manque un ou plusieurs côtés.`;
    }
    if (proprete < 0.6) {
        return "Le chat sort beaucoup du tracé : ses angles ne sont pas les bons. Vérifie de combien de degrés il tourne.";
    }
    if (proprete < 0.9) {
        return "Presque ! Le chat déborde un peu : c'est la longueur d'un côté ou un angle qui n'est pas tout à fait juste.";
    }
    // TOUT PRÈS : il ne reste qu'un écart de moins d'un carreau, d'un côté ou
    // de l'autre. On dit lequel.
    if ((resultat.enTrop || 0) > (resultat.manque || 0)) {
        return "Presque ! Le chat va un peu trop loin : un côté est trop long. Compte ses carreaux.";
    }
    return "Presque ! Il manque un petit bout : un côté est trop court. Compte ses carreaux.";
}

function seuilProche(r) { return r.seuilCouverture ?? 0.95; }

/**
 * Vérifie les exigences de code d'un niveau (« utilise une boucle », « pas
 * plus de 6 blocs »). Renvoie la première exigence non tenue, ou null.
 */
export function verifierExigences(script, exigences, outils) {
    if (!exigences) return null;
    if (exigences.boucle && !outils.contientBoucle(script)) {
        return "Le tracé est juste, mais on te demande d'utiliser une boucle « répéter » : écris le côté UNE fois, et répète.";
    }
    if (exigences.imbrication && outils.profondeurBoucles(script) < exigences.imbrication) {
        return `Le tracé est juste, mais il faut ${exigences.imbrication} boucles imbriquées : une boucle qui répète une autre boucle.`;
    }
    if (exigences.maxBlocs && outils.compterBlocs(script) > exigences.maxBlocs) {
        return `Le tracé est juste, mais il te faut ${outils.compterBlocs(script)} blocs alors que ${exigences.maxBlocs} suffisent. Cherche ce qui se répète.`;
    }
    return null;
}
