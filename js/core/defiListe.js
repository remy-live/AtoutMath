// LA LISTE DES EXERCICES DU DÉFI, RANGÉE.
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer ». Puis « ok pour 1 » — l'idée 1 : ranger la liste.
//
// CE QU'ELLE ÉTAIT : un seul déroulant, les 202 exercices du catalogue par
// ordre alphabétique de TITRE. « Additions Mystères » en tête, « Le Zéro
// Intercalé » à la fin, et entre les deux aucun repère : pour lancer un défi
// sur ce que la classe vient de travailler, il fallait se souvenir du titre
// exact et le chercher à l'initiale. Un défi se lance en dix secondes, debout,
// devant trente élèves — pas le moment de lire deux cents lignes.
//
// CE QU'ELLE EST : trois temps, du plus probable au plus large.
//
//   1. DANS LA SÉANCE EN COURS — les exercices du parcours imposé, dans leur
//      ordre, puis ce que des élèves ont ouvert. C'est neuf fois sur dix ce
//      qu'on veut défier : ce qu'on vient de faire.
//   2. DERNIERS DÉFIS LANCÉS — le défi « ça cartonne » parce qu'on le REJOUE :
//      battre le record de la semaine dernière. Le serveur sait lesquels.
//   3. TOUT LE RESTE, PAR THÈME — dans l'ordre des thèmes du catalogue, et
//      filtré par défaut sur le NIVEAU DE LA CLASSE : une sixième n'a pas à
//      faire défiler les racines carrées. « Tous les niveaux » reste à un clic.
//
// UN EXERCICE PEUT PARAÎTRE DEUX FOIS — en haut parce qu'il est dans la séance,
// et à sa place dans son thème. C'est voulu : on le trouve où on le cherche.
// La liste par thème est COMPLÈTE ; les deux premiers groupes sont des
// raccourcis, pas un tri.
//
// CE FICHIER NE DESSINE RIEN : il range. Le déroulant est écrit dans
// `ui/espaceClasses.js`, et une épreuve range ici sans navigateur.

import { TAGS } from '../data/tags.js';

/** Les niveaux, dans l'ordre de la scolarité, et leur écriture courte. */
const NIVEAUX = Object.values(TAGS.NIVEAU);
const COURT = { 'CM2': 'CM2', '6ème': '6e', '5ème': '5e', '4ème': '4e', '3ème': '3e', '2nde': '2de' };

/** Combien de défis récents on rappelle : au-delà, ce n'est plus un raccourci. */
export const RECENTS_MONTRES = 6;

/**
 * Le niveau d'une classe (« 6e B », « 4ème », « Quatrième », « Seconde 3 »…)
 * ramené à un niveau du catalogue — ou '' quand on ne sait pas.
 *
 * '' ET NON UN NIVEAU PAR DÉFAUT : une classe sans niveau (« Club maths »,
 * « Groupe de besoin ») doit voir TOUT, pas les exercices de sixième parce
 * qu'il fallait bien choisir.
 */
export function niveauDeLaClasse(texte) {
    const s = String(texte || '').toLowerCase();
    if (/\bcm2\b/.test(s)) return 'CM2';
    if (/\b(2de|2nde|seconde)\b/.test(s)) return '2nde';
    const m = s.match(/([3-6])\s*(e|è|ème|eme)\b/) || s.match(/^\s*([3-6])/);
    if (m) return `${m[1]}ème`;
    const mots = { sixi: '6ème', cinqui: '5ème', quatri: '4ème', troisi: '3ème' };
    for (const [k, v] of Object.entries(mots)) if (s.includes(k)) return v;
    return '';
}

/** « 6e–5e » : les niveaux d'un exercice, du premier au dernier. */
export function niveauxCourts(exo) {
    const les = ((exo && exo.tags && exo.tags.niveaux) || [])
        .filter(n => NIVEAUX.includes(n))
        .sort((a, b) => NIVEAUX.indexOf(a) - NIVEAUX.indexOf(b));
    if (!les.length) return '';
    const a = COURT[les[0]] || les[0], b = COURT[les[les.length - 1]] || les[les.length - 1];
    return a === b ? a : `${a}–${b}`;
}

/**
 * RANGE LES EXERCICES DU DÉFI.
 *
 * @param {Array} exercices  le catalogue (seuls ceux qui ont un générateur comptent)
 * @param {object} [o]
 * @param {Array<{id:string, titre?:string}>} [o.sousLaMain]  la séance en cours, dans l'ordre
 * @param {string[]} [o.recents]   les derniers exercices défiés, du plus récent au plus ancien
 * @param {string} [o.niveau]      '6ème'… pour ne garder que ce niveau dans les thèmes ; '' pour tout
 * @returns {Array<{titre:string, cle:string, exercices:Array<{id:string, titre:string, niveaux:string}>}>}
 */
export function rangerLesExercicesDuDefi(exercices, o = {}) {
    const possibles = (exercices || []).filter(e => e && e.id && e.generatorId);
    const parId = new Map(possibles.map(e => [e.id, e]));
    const ligne = (e, titre) => ({ id: e.id, titre: titre || e.title || e.id, niveaux: niveauxCourts(e) });
    const groupes = [];

    // 1. La séance en cours, dans SON ordre.
    const vus = new Set();
    const sousLaMain = [];
    for (const x of o.sousLaMain || []) {
        const e = x && parId.get(x.id);
        if (!e || vus.has(e.id)) continue;
        vus.add(e.id);
        sousLaMain.push(ligne(e, x.titre));
    }
    if (sousLaMain.length) groupes.push({ cle: 'seance', titre: 'Dans la séance en cours', exercices: sousLaMain });

    // 2. Les derniers défis — sans redire ceux de la séance, qui sont juste au-dessus.
    const recents = [];
    for (const id of o.recents || []) {
        const e = parId.get(String(id).replace(/^duel:/, ''));
        if (!e || vus.has(e.id)) continue;
        vus.add(e.id);
        recents.push(ligne(e));
        if (recents.length >= RECENTS_MONTRES) break;
    }
    if (recents.length) groupes.push({ cle: 'recents', titre: 'Derniers défis lancés', exercices: recents });

    // 3. Tout le catalogue, par thème, dans l'ordre des thèmes.
    const domaines = Object.values(TAGS.DOMAINE), sous = Object.values(TAGS.SOUS_DOMAINE);
    const rangDe = (liste, v) => { const i = liste.indexOf(v); return i < 0 ? liste.length : i; };
    const niveau = NIVEAUX.includes(o.niveau) ? o.niveau : '';
    const parTheme = new Map();
    for (const e of possibles) {
        const les = (e.tags && e.tags.niveaux) || [];
        // Un exercice sans niveau déclaré vaut pour tous : on ne le cache jamais.
        if (niveau && les.length && !les.includes(niveau)) continue;
        const chemin = (e.tags && e.tags.chemin) || [];
        const cle = `${chemin[0] || ''}›${chemin[1] || ''}`;
        if (!parTheme.has(cle)) parTheme.set(cle, { domaine: chemin[0] || '', theme: chemin[1] || '', exercices: [] });
        parTheme.get(cle).exercices.push(e);
    }
    const premierNiveau = (e) => Math.min(NIVEAUX.length, ...((e.tags && e.tags.niveaux) || []).map(n => rangDe(NIVEAUX, n)));
    [...parTheme.values()]
        .sort((a, b) => rangDe(domaines, a.domaine) - rangDe(domaines, b.domaine)
            || rangDe(sous, a.theme) - rangDe(sous, b.theme))
        .forEach(t => groupes.push({
            cle: `theme:${t.domaine}›${t.theme}`,
            titre: [t.domaine, t.theme].filter(Boolean).join(' › ') || 'Autres',
            // DANS UN THÈME : du plus jeune au plus âgé, puis par titre. C'est
            // l'ordre dans lequel on rencontre la notion.
            exercices: t.exercices
                .sort((a, b) => premierNiveau(a) - premierNiveau(b)
                    || (a.title || '').localeCompare(b.title || '', 'fr'))
                .map(e => ligne(e))
        }));
    return groupes;
}

/** Les niveaux proposés au filtre, dans l'ordre : ceux que le catalogue emploie vraiment. */
export function niveauxDuDefi(exercices) {
    const employes = new Set((exercices || []).filter(e => e && e.generatorId)
        .flatMap(e => (e.tags && e.tags.niveaux) || []));
    return NIVEAUX.filter(n => employes.has(n)).map(n => ({ valeur: n, court: COURT[n] || n }));
}
