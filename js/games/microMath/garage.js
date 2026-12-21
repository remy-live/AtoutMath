// MICRO MATH — LE GARAGE : DES VOITURES PAYÉES EN ÉTOILES, OUVERTES PAR LA RÉUSSITE.
//
// Rémy, 21 décembre : les voitures s'achètent « avec les étoiles de l'élève »
// (« Quelle bonne idée »), et « la possibilité de personnaliser si le travail
// est bien réussi ».
//
// LES ÉTOILES DE LA BARRE DU HAUT NE BAISSENT JAMAIS. Elles disent le travail
// fait (la somme des points du journal, `state.score`) ; un achat qui les
// ferait baisser fausserait ce que l'élève, ses parents et le professeur y
// lisent. Le garage tient donc son PROPRE registre — des événements « garage »
// au journal, sans points, synchronisés comme le reste — et calcule ce qui
// reste à dépenser : étoiles gagnées − étoiles dépensées au garage.
//
// UNE VOITURE DEMANDE DES ÉTOILES ET DES COURSES RÉUSSIES. Les étoiles se
// gagnent partout dans le logiciel ; les courses réussies (70 % de bonnes
// voies, ou le seuil de l'étape), seulement en calculant juste dans Micro
// Math. Sans la seconde condition, un élève riche d'étoiles achèterait la
// voiture la plus rapide sans avoir jamais réussi une course.
//
// La peinture s'ouvre à la première course réussie.
//
// Ce module est PUR : il lit une liste d'événements, il ne touche à rien.

/** Les voitures de Rémy, leur prix en étoiles et les courses réussies demandées. */
export const OFFRE_GARAGE = {
    classique: { prix: 0, courses: 0 },
    coccinelle: { prix: 100, courses: 1 },
    pickup: { prix: 200, courses: 2 },
    muscle: { prix: 350, courses: 3 },
    buggy: { prix: 500, courses: 4 },
    formule: { prix: 800, courses: 6 }
};

/** Les teintes de carrosserie, ouvertes par la première course réussie. */
export const TEINTES = [
    { id: 'rouge', couleur: '#e63946', nom: 'Rouge' },
    { id: 'bleu', couleur: '#2563eb', nom: 'Bleu' },
    { id: 'vert', couleur: '#16a34a', nom: 'Vert' },
    { id: 'jaune', couleur: '#facc15', nom: 'Jaune' },
    { id: 'orange', couleur: '#f97316', nom: 'Orange' },
    { id: 'violet', couleur: '#7c3aed', nom: 'Violet' },
    { id: 'rose', couleur: '#ec4899', nom: 'Rose' },
    { id: 'noir', couleur: '#1f2937', nom: 'Noir' }
];
export const COURSES_POUR_PEINDRE = 1;

/** Le type d'événement du journal. Ni points, ni compétence : un registre. */
export const TYPE_GARAGE = 'garage';

/**
 * L'ÉTAT DU GARAGE, d'après les événements du journal et le score.
 *
 * @param {Array<{type:string, payload:Object}>} evenements tout le journal (on n'y lit que « garage »)
 * @param {number} score les étoiles gagnées (state.score)
 */
export function etatDuGarage(evenements, score) {
    const achetees = new Set(['classique']);
    let depense = 0;
    let choisie = 'classique';
    let teinte = null;
    let coursesReussies = 0;
    for (const e of evenements || []) {
        if (!e || e.type !== TYPE_GARAGE) continue;
        const p = e.payload || {};
        if (p.action === 'course' && p.reussi) coursesReussies++;
        else if (p.action === 'achat' && OFFRE_GARAGE[p.vehicule] && !achetees.has(p.vehicule)) {
            achetees.add(p.vehicule);
            // LE PRIX PAYÉ, PAS LE PRIX DU JOUR : si l'offre change un jour,
            // l'élève ne doit ni gagner ni perdre d'étoiles après coup.
            depense += Math.max(0, Number(p.prix) || 0);
        } else if (p.action === 'choix' && achetees.has(p.vehicule)) choisie = p.vehicule;
        else if (p.action === 'peinture') teinte = TEINTES.some((t) => t.id === p.teinte) ? p.teinte : null;
    }
    return {
        gagnees: Math.max(0, score || 0),
        depense,
        disponibles: Math.max(0, (score || 0) - depense),
        achetees,
        choisie,
        teinte,
        coursesReussies,
        peutPeindre: coursesReussies >= COURSES_POUR_PEINDRE
    };
}

/**
 * PEUT-ON ACHETER CETTE VOITURE ? La raison dit à l'élève quoi faire.
 *
 * @returns {{ok:boolean, raison?:'deja'|'courses'|'etoiles'|'inconnue', manque?:number}}
 */
export function peutAcheter(etat, vehicule) {
    const offre = OFFRE_GARAGE[vehicule];
    if (!offre) return { ok: false, raison: 'inconnue' };
    if (etat.achetees.has(vehicule)) return { ok: false, raison: 'deja' };
    if (etat.coursesReussies < offre.courses) return { ok: false, raison: 'courses', manque: offre.courses - etat.coursesReussies };
    if (etat.disponibles < offre.prix) return { ok: false, raison: 'etoiles', manque: offre.prix - etat.disponibles };
    return { ok: true };
}

/** La couleur de carrosserie à poser, ou null (celle de la voiture). */
export function couleurDe(etat) {
    if (!etat.peutPeindre || !etat.teinte) return null;
    const t = TEINTES.find((x) => x.id === etat.teinte);
    return t ? t.couleur : null;
}
