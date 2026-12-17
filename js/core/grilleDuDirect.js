// LA GRILLE DU DIRECT — une ligne par élève, une colonne par étape. Sans écran.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 11 décembre : « pour le direct avoir la possibilité d'un tableau où je
// vois tous les élèves les uns en dessous des autres et leurs progressions
// d'exercices et je débloque facilement ou j'envoie à un exercice ». Puis :
// « et du coup sur ce direct, avoir l'élève qui clignote si ça fait trop
// longtemps qu'il est sur l'exercice ».
//
// CE QUE LA GRILLE AJOUTE AU DIRECT. La ligne d'un élève ne montrait que
// l'exercice en cours ; ses étapes n'étaient que dans sa fiche, un élève à la
// fois. La question « où en est la CLASSE dans la séance ? » demandait d'ouvrir
// trente fiches. Les cases viennent du serveur (`avancement.cases`, une par
// étape du plan, voir `casesDuRun` dans core/avancement.js) : ce module ne fait
// que les ranger et juger le temps.
//
// ── LE SEUIL RELATIF ──────────────────────────────────────────────────────
//
// Rémy, à qui l'on a proposé de comparer l'élève à la classe plutôt qu'à un
// nombre de minutes : « oui bonne idée pour le seuil relatif ».
//
// Un seuil fixe se trompe dans les deux sens : huit minutes, c'est énorme sur un
// calcul mental et normal sur un problème. On compare donc chaque élève à ceux
// qui ont FINI la même étape : il clignote quand il y est depuis DEUX FOIS la
// médiane de leurs durées. Jamais avant cinq minutes — une classe très rapide
// ferait clignoter un élève simplement normal —, et huit minutes tant que
// personne n'a fini l'étape, puisqu'il n'y a rien à quoi comparer.
//
// LA MÉDIANE ET NON LA MOYENNE : un élève parti dix minutes aux toilettes
// doublerait une moyenne, et le seuil cesserait de rien signaler.

/** Jamais avant cinq minutes. */
export const PLANCHER_S = 5 * 60;
/** Tant que personne n'a fini l'étape. */
export const SANS_REFERENCE_S = 8 * 60;
/** Deux fois plus longtemps que la moitié de la classe. */
export const FACTEUR = 2;

/** La clef d'une colonne : son identifiant d'étape, son rang à défaut. */
export const cleDeCase = (c) => (c && c.stepId) || ('rang-' + (c ? c.rang : '?'));

export function mediane(liste) {
    const l = (liste || []).filter(x => Number.isFinite(x)).sort((a, b) => a - b);
    if (!l.length) return null;
    const m = Math.floor(l.length / 2);
    return l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2;
}

const casesDe = (e) => (e && e.avancement && Array.isArray(e.avancement.cases))
    ? e.avancement.cases : [];
const parcoursDe = (e) => (e && e.avancement && e.avancement.pathId) || null;

/**
 * LES COLONNES : celles de la séance que la classe fait.
 *
 * LA SÉANCE IMPOSÉE D'ABORD, si quelqu'un la fait ; sinon celle que la
 * majorité a ouverte. Un élève qui travaille AUTRE CHOSE n'a pas de case dans
 * ces colonnes : il est rendu à part (`ailleurs`), avec ce qu'il fait — le
 * ranger dans des colonnes qui ne sont pas les siennes mentirait sur lui.
 *
 * @returns {{pathId, pathName, colonnes: Array, sur: Array, ailleurs: Array}}
 */
export function colonnesDeLaGrille(eleves, imposePathId = null) {
    const liste = eleves || [];
    const avecCases = liste.filter(e => parcoursDe(e) && casesDe(e).length);
    let pathId = null;
    if (imposePathId && avecCases.some(e => parcoursDe(e) === imposePathId)) {
        pathId = imposePathId;
    } else {
        const compte = new Map();
        avecCases.forEach(e => compte.set(parcoursDe(e), (compte.get(parcoursDe(e)) || 0) + 1));
        let mieux = 0;
        compte.forEach((n, id) => { if (n > mieux) { mieux = n; pathId = id; } });
    }
    if (!pathId) return { pathId: null, pathName: '', colonnes: [], sur: [], ailleurs: liste };
    // LE PLAN LE PLUS LONG : une séance modifiée en cours d'heure peut avoir
    // une étape de plus chez ceux qui l'ont ouverte après.
    const modele = avecCases.filter(e => parcoursDe(e) === pathId)
        .reduce((m, e) => (casesDe(e).length > casesDe(m).length ? e : m));
    const colonnes = casesDe(modele).map(c => ({
        cle: cleDeCase(c), rang: c.rang, stepId: c.stepId || null,
        titre: c.titre || '', exerciseId: c.exerciseId || null
    }));
    return {
        pathId,
        pathName: (modele.avancement && modele.avancement.pathName) || '',
        colonnes,
        // CEUX QUI N'ONT RIEN OUVERT SONT SUR LA SÉANCE : leur ligne est vide,
        // et c'est justement ce qu'il faut voir.
        sur: liste.filter(e => parcoursDe(e) === pathId || !e.avancement),
        ailleurs: liste.filter(e => e.avancement && parcoursDe(e) !== pathId)
    };
}

/** La case d'un élève dans une colonne, ou `null`. */
export function caseDe(eleve, colonne) {
    return casesDe(eleve).find(c => cleDeCase(c) === colonne.cle) || null;
}

const close = (c) => !!c && (c.etat === 'reussie' || c.etat === 'ratee');

/**
 * LE SEUIL DE CHAQUE COLONNE, en secondes.
 *
 * @returns {Map<string, {seuil:number, reference:number}>} `reference` = le
 *   nombre de durées qui ont servi (0 : seuil par défaut).
 */
export function seuilsDesEtapes(eleves, colonnes) {
    const out = new Map();
    for (const col of colonnes || []) {
        const durees = (eleves || []).map(e => caseDe(e, col))
            .filter(c => close(c) && Number.isFinite(c.secondes)).map(c => c.secondes);
        const m = mediane(durees);
        out.set(col.cle, m === null
            ? { seuil: SANS_REFERENCE_S, reference: 0 }
            : { seuil: Math.max(PLANCHER_S, Math.round(FACTEUR * m)), reference: durees.length });
    }
    return out;
}

/**
 * EST-CE QU'IL CLIGNOTE ?
 *
 * SEULEMENT S'IL EST LÀ ET QU'IL TRAVAILLE. On lit l'état de la vigilance, et
 * non l'horloge seule : un élève parti n'est pas en retard, une classe en
 * pause ne fait clignoter personne (le professeur parle au tableau), un élève
 * qui a fini n'a plus d'étape.
 *
 * UN CLIC DIT « JE L'AI VU ». Le clignotement s'arrête, et ne reprend que si
 * l'élève reste ENCORE autant de temps (`vu.secondes + seuil`). Sans cela, il
 * clignoterait sous les yeux du professeur penché sur sa copie — ou l'on
 * cesserait de regarder la grille.
 *
 * @param {object} cas            la case en cours de l'élève
 * @param {number} seuil          celui de sa colonne
 * @param {string} etatVigilance  `vigilanceDe(...).etat`
 * @param {{cle, secondes}|null} vu  le dernier « je l'ai vu » pour cet élève
 */
export function clignote(cas, seuil, etatVigilance, vu = null) {
    if (!cas || cas.etat !== 'en-cours' || !Number.isFinite(cas.secondes)) return false;
    if (!['ok', 'ralenti', 'bloque'].includes(etatVigilance)) return false;
    if (cas.secondes <= seuil) return false;
    if (vu && vu.cle === cleDeCase(cas) && cas.secondes <= (Number(vu.secondes) || 0) + seuil) return false;
    return true;
}

/** « 4 sur 7 » : combien ont refermé l'étape, parmi ceux de la séance. */
export function finisDeLaColonne(eleves, colonne) {
    const n = (eleves || []).filter(e => close(caseDe(e, colonne))).length;
    return { finis: n, sur: (eleves || []).length };
}

/** « 7 min », « 45 s », « 1 h 05 ». */
export function direSecondes(s) {
    if (!Number.isFinite(s)) return '';
    if (s < 60) return `${Math.round(s)} s`;
    const m = Math.round(s / 60);
    if (m < 60) return `${m} min`;
    return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

/**
 * L'ÉTAPE OÙ EST LA CLASSE : celle où le plus d'élèves sont en train de
 * travailler. Sans personne en cours, la première que tous n'ont pas finie ;
 * tout fini, la dernière. Rend un indice dans `colonnes`.
 */
export function etapeDeLaClasse(eleves, colonnes) {
    const n = (colonnes || []).length;
    if (!n) return 0;
    let mieux = -1, plus = 0;
    colonnes.forEach((col, i) => {
        const k = (eleves || []).filter(e => { const c = caseDe(e, col); return c && c.etat === 'en-cours'; }).length;
        if (k > plus) { plus = k; mieux = i; }
    });
    if (mieux >= 0) return mieux;
    const pasFinie = colonnes.findIndex(col => finisDeLaColonne(eleves, col).finis < (eleves || []).length);
    return pasFinie >= 0 ? pasFinie : n - 1;
}

/**
 * LA GRILLE RÉDUITE DE LA TABLETTE. Trente élèves sur douze étapes font 360
 * cases ; sur 768 px, elles font 30 px et ne disent plus rien. On n'en montre
 * que `largeur` (trois : l'étape de la classe et ses deux voisines), et
 * `decalage` — les flèches « ‹ › » — la fait glisser. Rend { debut, fin }
 * (fin exclue), toujours dans [0, n], et toujours `largeur` colonnes quand il
 * y en a assez.
 */
export function fenetreDeLaGrille(n, centre, largeur = 3, decalage = 0) {
    if (n <= largeur) return { debut: 0, fin: n };
    let debut = centre - Math.floor((largeur - 1) / 2) + (Number(decalage) || 0);
    debut = Math.max(0, Math.min(n - largeur, debut));
    return { debut, fin: debut + largeur };
}
