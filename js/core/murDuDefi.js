// LE MUR DE LA CLASSE — le plan du mur, sans écran.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer, ou penser encore à un autres système. » Puis « ok pour
// 1,2,3,4,5 ». Ceci est la 5 : le défi coopératif qu'on VOIT au tableau.
//
// CHAQUE POINT DE LA CLASSE POSE UNE BRIQUE. Le mur à construire est dessiné
// d'avance, en creux — c'est l'objectif, ou à défaut le record de la classe
// sur ce défi — et la classe le remplit. Ce qui dépasse se pose au-dessus, en
// or : on ne s'arrête pas d'être fier parce qu'on a fini.
//
// ── POURQUOI UN MUR ET PAS UNE BARRE ──────────────────────────────────────
//
// La barre existe, sur chaque ardoise. Projetée, elle ne dit rien de plus —
// et une barre à 214/300 ne montre pas que « ça, c'est nous qui l'avons
// fait ». Un mur se COMPTE : on voit la rangée qui se termine, on voit qu'il
// en reste deux. Et il n'y a aucun prénom dessus, par construction.
//
// ── CE FICHIER NE DESSINE RIEN ────────────────────────────────────────────
//
// Il décide : combien vaut une brique, combien il y a de rangées, lesquelles
// sont posées, où l'on en est du temps, et ce qu'on dit à la fin. L'écran est
// `ui/murDuDefiUI.js`, et une épreuve garde ceci sans navigateur.

/**
 * BRIQUES PAR RANGÉE : VINGT, OU DIX QUAND LE MUR EST PETIT.
 *
 * Vingt, pour qu'une rangée se termine souvent. Mais un mur de cent briques en
 * rangées de vingt n'en fait que cinq : REGARDÉ sur un écran de 1366 × 768
 * (tools/murDuDefi.mjs), il occupait le quart du bas et laissait le reste noir.
 * En rangées de dix, le même mur monte jusqu'en haut, et chaque brique est deux
 * fois plus grande — c'est celle-là qu'on compte du fond de la salle.
 */
export const RANG_LARGE = 20;
export const RANG_ETROIT = 10;
/** Rangées au plus. Douze rangées de vingt se lisent du fond d'une salle ; trente non. */
export const RANGS_MAXI = 12;
/** Rangées au moins : un mur d'une rangée n'est pas un mur. */
export const RANGS_MINI = 4;
/** Ce que peut valoir une brique. Des nombres ronds, qu'on peut dire à voix haute. */
const VALEURS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

const entier = (v) => Math.max(0, Math.round(Number(v) || 0));

/**
 * LE PLAN DU MUR.
 *
 * LA CIBLE EST L'OBJECTIF, OU À DÉFAUT LE RECORD. Sans l'un ni l'autre — le
 * premier défi sur un exercice — le mur n'a pas de forme à remplir : il monte,
 * et c'est lui qui deviendra le record à dépasser la prochaine fois.
 *
 * UNE BRIQUE VAUT UN NOMBRE ROND DE POINTS, le plus petit qui fasse tenir le
 * mur en douze rangées. Un défi de calcul à trois cents points : deux points
 * la brique. Un défi d'estimation à huit mille : cinquante. On le DIT sur
 * l'écran — une brique dont on ne connaît pas la valeur ne se compte pas.
 *
 * @param {{total?:number, but?:number, record?:number}} m
 * @returns {{cible:number, nature:''|'objectif'|'record', parBrique:number,
 *            parRang:number, aPoser:number, posees:number, bonus:number,
 *            rangs:number, atteint:boolean}}
 */
export function planDuMur(m = {}) {
    const total = entier(m.total);
    const but = entier(m.but);
    const record = entier(m.record);
    const cible = but > 0 ? but : record;
    const nature = but > 0 ? 'objectif' : (record > 0 ? 'record' : '');
    const places = RANG_LARGE * RANGS_MAXI;
    // IL FAUT DE LA PLACE AU-DESSUS DE LA CIBLE : une classe qui dépasse son
    // objectif de dix pour cent doit le VOIR dépasser, pas buter au plafond.
    const besoin = Math.max(total, cible > 0 ? Math.ceil(cible * 1.2) : total, 1);
    const parBrique = VALEURS.find(v => Math.ceil(besoin / v) <= places) || VALEURS[VALEURS.length - 1];
    // DIX PAR RANGÉE TANT QUE TOUT Y TIENT — la place au-dessus de la cible
    // comprise : on ne change pas la largeur du mur au milieu d'un défi parce
    // que la classe a dépassé son objectif.
    const parRang = Math.ceil(besoin / parBrique) <= RANG_ETROIT * RANGS_MAXI ? RANG_ETROIT : RANG_LARGE;
    // LA CIBLE ARRONDIE VERS LE HAUT : la dernière brique du mur ne se pose
    // que quand l'objectif est vraiment atteint, jamais un point avant.
    const aPoser = cible > 0 ? Math.min(places, Math.ceil(cible / parBrique)) : 0;
    // LES BRIQUES POSÉES, ARRONDIES VERS LE BAS : une brique à moitié gagnée
    // n'est pas posée. Sauf quand la cible est atteinte : là, le mur est fini
    // — 301 points sur 301, à deux points la brique, font 150 briques et
    // demie, et c'est bien la 151e qu'on pose.
    //
    // L'INVERSE N'A PAS BESOIN DE GARDE, et celle que j'avais écrite ne
    // gardait rien (tools/epreuveTombe.mjs l'a dit) : sous la cible, l'arrondi
    // vers le bas des briques posées reste toujours sous l'arrondi vers le
    // haut des briques à poser.
    const atteint = cible > 0 && total >= cible;
    let posees = Math.min(places, Math.floor(total / parBrique));
    if (atteint) posees = Math.max(posees, aPoser);
    const bonus = aPoser ? Math.max(0, posees - aPoser) : 0;
    // LES RANGÉES SONT RÉSERVÉES D'AVANCE, jusqu'à 120 % de la cible : c'est
    // la place qu'on a gardée pour ce qui dépasse. La première écriture
    // ajoutait « une rangée de plus » au fil de l'eau — à 48 briques sur un
    // objectif de 40, le mur passait de cinq à six rangées et se rebâtissait
    // en entier sous les yeux de la classe (tests/murDuDefi.test.mjs).
    const reserve = aPoser ? Math.ceil(Math.ceil(cible * 1.2) / parBrique) : 0;
    const rangs = Math.max(RANGS_MINI, Math.min(RANGS_MAXI,
        Math.ceil(Math.max(reserve, posees) / parRang)));
    return { cible, nature, parBrique, parRang, aPoser, posees, bonus, rangs, atteint };
}

/**
 * L'ÉTAT DE CHAQUE BRIQUE, rangée par rangée, DU BAS VERS LE HAUT.
 *
 *   'posee'  — une brique de la classe, dans le mur à construire
 *   'bonus'  — une brique au-dessus de la cible
 *   'creux'  — une place du mur à construire, encore vide
 *   ''       — rien : au-dessus de la cible, et personne n'y est encore
 *
 * @returns {string[][]} `rangs[0]` est la rangée du BAS
 */
export function briquesDuMur(plan) {
    const rangs = [];
    for (let r = 0; r < plan.rangs; r++) {
        const rang = [];
        for (let c = 0; c < plan.parRang; c++) {
            const i = r * plan.parRang + c;
            if (i < plan.posees) rang.push(plan.aPoser && i >= plan.aPoser ? 'bonus' : 'posee');
            else rang.push(i < plan.aPoser ? 'creux' : '');
        }
        rangs.push(rang);
    }
    return rangs;
}

/**
 * OÙ L'ON EN EST DU TEMPS — lu sur l'horloge du SERVEUR, comme sur les ardoises.
 *
 * `ici` est l'heure du serveur, en secondes : celle que le serveur a rendue,
 * avancée du temps écoulé depuis sur ce poste. Un mur qui compterait sur
 * l'horloge du vidéoprojecteur finirait trois secondes avant les ardoises.
 *
 * @returns {{phase:'attente'|'annonce'|'jeu'|'pause'|'fini', reste:number,
 *            manche:number, manches:number}}
 */
export function phaseDuMur(defi, ici) {
    if (!defi || !defi.fin || !defi.debut) return { phase: 'attente', reste: 0, manche: 0, manches: 0 };
    const manches = Math.max(1, entier(defi.manches) || 1);
    if (ici < defi.debut) return { phase: 'annonce', reste: Math.ceil(defi.debut - ici), manche: 1, manches };
    if (ici >= defi.fin) return { phase: 'fini', reste: 0, manche: manches, manches };
    const pause = manches > 1 ? entier(defi.pause) : 0;
    const duree = Math.max(1, entier(defi.duree) || (defi.fin - defi.debut));
    const cycle = duree + pause;
    const ecoule = ici - defi.debut;
    const manche = Math.min(manches, Math.floor(ecoule / cycle) + 1);
    const dansLeCycle = ecoule - (manche - 1) * cycle;
    if (manche < manches && dansLeCycle >= duree) {
        return { phase: 'pause', reste: Math.ceil(cycle - dansLeCycle), manche, manches };
    }
    return { phase: 'jeu', reste: Math.max(0, Math.ceil(duree - dansLeCycle)), manche, manches };
}

/** « 1:05 » au-delà de la minute, « 42 » en dessous : ce qu'on lit du fond de la salle. */
export function ecrireLeTemps(secondes) {
    const s = entier(secondes);
    return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
}

/**
 * CE QU'ON DIT SOUS LE MUR — une phrase, et elle change avec le moment.
 *
 * PENDANT : ce qui manque. C'est la seule question que la classe se pose.
 * À LA FIN : ce qu'on a fait, jamais « perdu » — un but manqué reste un mur
 * que la classe a monté à trente, et le nombre qui manque est une raison de
 * recommencer.
 */
export function phraseDuMur(m, plan, phase) {
    const total = entier(m && m.total);
    const pts = (n) => `${n} point${n > 1 ? 's' : ''}`;
    const fini = phase === 'fini';
    if (plan.nature === 'objectif') {
        if (plan.atteint) return fini ? `Objectif atteint : ${total} sur ${plan.cible}. Bravo à toute la classe.`
            : `Objectif atteint ! ${pts(total - plan.cible)} au-dessus — on continue.`;
        return fini ? `${total} sur ${plan.cible} : il manquait ${pts(plan.cible - total)}.`
            : `Encore ${pts(plan.cible - total)} pour finir le mur.`;
    }
    if (plan.nature === 'record') {
        if (total > plan.cible) return fini ? `Nouveau record de la classe : ${total} — l'ancien était à ${plan.cible}.`
            : `Record battu ! ${total} — l'ancien était à ${plan.cible}.`;
        if (total === plan.cible) return fini ? `Record égalé : ${total}.` : `Record égalé : ${total}. Encore un point !`;
        return fini ? `${total} points — le record de la classe reste à ${plan.cible}.`
            : `Encore ${pts(plan.cible - total + 1)} pour battre le record (${plan.cible}).`;
    }
    if (fini) return total > 0 ? `Premier défi sur cet exercice : le record de la classe est posé à ${total}.`
        : 'Personne n\'a marqué.';
    return 'Premier défi sur cet exercice : ce mur sera le record à battre.';
}
