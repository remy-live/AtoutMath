// L'ÉNIGME DE LA SALLE DE SCIENCES : douze groupes, douze jeux de nombres.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// D'OÙ ÇA VIENT. Rémy, après l'essai des « problèmes en équipe » : « qqch me
// chagrine, dans la réactivité, les énigmes », puis « ce serait comme un escape
// game » où les élèves notent « les indices au fur et à mesure ». Devant la
// maquette d'une pièce : « fais en un seul, je le testerai avec les élèves ».
//
// UN SEUL JEU, MAIS PAS UN SEUL CODE. Dans une classe, le premier qui trouve
// souffle « 120 » à toute la salle, et il ne reste plus rien à chercher. Chaque
// groupe a donc ses nombres. La question, elle, est la même pour tous : la classe
// corrige ensemble.
//
// LES DOUZE SONT ÉCRITS, PAS TIRÉS AU SORT : le professeur a la liste imprimée
// dans la main pendant l'heure, il faut qu'elle dise vrai. `tests/escape.test.mjs`
// vérifie que chaque code est le seul possible.

// [longueur, largeur, eau, trait rouge] en cm, [litres, minutes] du robinet,
// puis le tiroir : [diviseur, relation entre les deux chiffres].
const GROUPES = [
    [60, 40, 15, 45, 3, 5, 9, 'd=2u'],
    [50, 40, 15, 45, 3, 5, 9, 'u=2d'],
    [80, 30, 15, 45, 2, 3, 9, 'u=d+5'],
    [60, 40, 15, 35, 3, 7, 9, 'd=u+5'],
    [60, 30, 15, 45, 3, 7, 9, 'u=d+1'],
    [80, 40, 15, 45, 3, 4, 9, 'd=u+1'],
    [50, 40, 25, 45, 2, 7, 9, 'd=u+7'],
    [80, 40, 15, 45, 2, 3, 3, 'u=3d'],
    [60, 50, 15, 45, 3, 5, 3, 'd=3u'],
    [80, 40, 15, 45, 3, 5, 4, 'd=2u'],
    [60, 40, 25, 45, 2, 7, 5, 'u=d+3'],
    [80, 40, 25, 45, 2, 7, 5, 'u=d+4']
];
export const NOMBRE_DE_GROUPES = GROUPES.length;
/** La hauteur de l'aquarium. Rien ne la dit à part la règle : elle sert de piège. */
export const HAUT = 50;

/**
 * QUI PEUT LIRE QUOI. Rémy, devant la première version : « quel intérêt d'être en
 * groupe du coup ? » Aucun : un élève seul voyait tout. Ici personne ne peut
 * sortir seul — les deux indices du tiroir sont chez deux élèves différents, et la
 * porte demande ce que lisent les trois.
 *
 * « Comment les élèves communiquent entre eux ? » Par une feuille commune, au
 * milieu de la table : chacun y écrit ce que lui seul peut lire. Les tablettes ne
 * se parlent pas, il n'y a donc ni chat ni serveur.
 *
 * CHACUN A AUSSI UN OBJET INUTILE, sinon « ce que je lis sert forcément » ferait
 * le tri à la place de l'élève.
 */
export const ROLES = {
    1: ['tableau', 'aquarium', 'horloge'],
    2: ['microscope', 'affiche', 'flocons'],
    3: ['porte', 'tiroir', 'robinet', 'squelette']
};
export const lecteurDe = (objet) => Number(Object.keys(ROLES).find((r) => ROLES[r].includes(objet)));

const FOIS = { 2: 'double', 3: 'triple' };

/** « d=2u » → la phrase du microscope, et la règle pour la vérifier. */
function relation(r) {
    const [a, reste] = r.split('=');
    const b = a === 'd' ? 'u' : 'd';
    const nom = { d: 'dizaines', u: 'unités' };
    const plus = reste.includes('+') ? Number(reste.split('+')[1]) : 0;
    const fois = plus ? 1 : Number(reste[0]);
    const phrase = plus
        ? `Le chiffre des <b>${nom[a]}</b> dépasse de <b>${plus}</b> celui des <b>${nom[b]}</b>.`
        : `Le chiffre des <b>${nom[a]}</b> est le <b>${FOIS[fois]}</b> de celui des <b>${nom[b]}</b>.`;
    return { phrase, convient(n) { const v = { d: Math.floor(n / 10), u: n % 10 }; return v[a] === v[b] * fois + plus; } };
}

/** Tous les nombres à deux chiffres que les deux indices laissent possibles. */
export function codesDuTiroir(diviseur, r) {
    const { convient } = relation(r);
    return Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => n % diviseur === 0 && convient(n));
}

/** L'énigme d'un groupe (1 à 12) : ce qu'on lit, ce qu'il faut trouver, les fausses routes. */
export function enigmeDe(groupe) {
    const [L, l, eau, trait, litres, minutes, diviseur, r] = GROUPES[groupe - 1];
    const duree = (hauteur) => L * l * hauteur / 1000 / litres * minutes;
    const ajout = trait - eau;
    const volume = L * l * ajout / 1000;
    return {
        groupe, L, l, eau, trait, litres, minutes, diviseur, ajout, volume,
        relation: relation(r).phrase, r,
        tiroir: String(codesDuTiroir(diviseur, r)[0]),
        porte: String(duree(ajout)),
        // Ce que chaque erreur habituelle donnerait comme code.
        pieges: {
            vide: duree(trait), plein: duree(HAUT), hautDepuisEau: duree(HAUT - eau),
            litres: volume, fois: volume / litres, envers: volume * litres / minutes
        }
    };
}

/**
 * CE QUE RACONTE UN CODE FAUX. On renvoie vers l'objet à mieux regarder, jamais
 * vers le calcul : l'élève garde la découverte pour lui.
 */
export function messageDuCode(e, serrure, code) {
    const n = Number(code);
    if (serrure === 'tiroir') {
        const un = n % e.diviseur === 0;
        const deux = relation(e.r).convient(n);
        if (un !== deux) return 'Ça résiste. Un seul des deux indices est respecté.';
        return 'Ça résiste. Il y a deux indices à trouver pour ce tiroir.';
    }
    const vaut = (v) => Math.abs(v - n) < 1;
    const p = e.pieges;
    if (vaut(p.vide)) return 'La porte résiste. Regarde mieux l\'aquarium : il n\'est pas vide.';
    if (vaut(p.plein) || vaut(p.hautDepuisEau)) return 'La porte résiste. Jusqu\'où le gardien veut-il de l\'eau ?';
    if (vaut(p.litres) || vaut(p.fois) || vaut(p.envers)) return 'La porte résiste. Tu y es presque : on cherche des minutes.';
    // LE CODE DU VOISIN SE RECONNAÎT, et on le dit : sans cette phrase, l'élève
    // qui l'a copié croirait que son propre calcul est faux.
    for (let g = 1; g <= NOMBRE_DE_GROUPES; g++) if (g !== e.groupe && enigmeDe(g).porte === String(n)) return 'Ce code ouvre la porte d\'un autre groupe. Chaque groupe a ses nombres.';
    return 'La porte résiste. Relis tes notes.';
}

/** Les coups de pouce, du plus léger au plus appuyé. Ils ne donnent jamais un code. */
export function coupsDePouce(e, tiroirOuvert) {
    return tiroirOuvert ? [
        'Relis le mot du gardien. Que cherche-t-on, et jusqu\'où va l\'eau ?',
        'L\'aquarium n\'est pas vide. Combien de centimètres d\'eau faut-il ajouter ?',
        `L'eau à ajouter forme un pavé droit : ${e.L} cm, ${e.l} cm, et la hauteur que tu viens de trouver.`,
        'L\'affiche dit combien il y a dans un cube de 10 cm. Combien de cm³ dans ce cube ? Et donc dans 1 litre ?',
        `Combien de fois ${e.litres} litres faut-il verser ? À chaque fois, ${e.minutes} minutes passent.`
    ] : [
        'Pour le tiroir, il y a deux indices : l\'un est écrit à la craie, l\'autre se lit avec un œil fermé.',
        `Écris tous les multiples de ${e.diviseur} qui ont deux chiffres. Lesquels respectent l'indice du microscope ?`,
        'Prends-les un par un : regarde le chiffre des dizaines, puis celui des unités.'
    ];
}
