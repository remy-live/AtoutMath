// COMPOSER L'ÉPREUVE D'AUTOMATISMES — ce que la classe a vu, et la feuille.
//
// RÉMY, 29 novembre : « Les automatismes, c'est génial mais il y a qqch à
// repenser dans ce que l'on met dedans, j'ai du mal, un drag drop ? et puis il
// y a des choses un peu chaude pour le niveau 6eme, volume d'un cone ! »
// Quatre maquettes lui ont été montrées ; le 30 : « Ok allons-y pour les
// automatismes je te fais confiance ».
//
// CE QUI EST CONSTRUIT, ET POURQUOI CES DEUX-LÀ :
//
//   · D — COCHER CE QUE LA CLASSE A VU, UNE FOIS. Son vrai reproche n'est pas
//     la manière de choisir dix thèmes, c'est d'avoir à refaire le tri à
//     chaque épreuve et d'y trouver ce que la classe n'a pas étudié. La liste
//     des chapitres vus est gardée PAR CLASSE, au serveur, avec la date du
//     jour où on les coche ; l'épreuve ne pioche que là, et se compose seule.
//   · B — LA VRAIE FEUILLE. « Volume d'un cône » ne se voyait pas dans une
//     liste de thèmes : il fallait lancer l'épreuve pour le lire. La fenêtre
//     montre les dix QUESTIONS, et chacune se change, change de thème, monte
//     ou descend.
//
// Ni A (glisser dix thèmes dans dix cases) ni C (doser par domaine) : dans les
// deux, c'est lui qui recompose à chaque fois, et un domaine entier —
// « Grandeurs et mesures » — contient encore le cône.
//
// LA RÈGLE DE COMPOSITION, dite en une phrase à l'écran : six questions sur
// ce qu'on vient de faire, quatre de révision, jamais plus de deux du même
// chapitre tant qu'il y en a d'autres. « Récent » ne se règle pas à la main :
// c'est la date à laquelle le chapitre a été coché. Un chapitre coché
// aujourd'hui pèse lourd six semaines, puis glisse tout seul en révision.
//
// Module pur : pas de DOM, pas de réseau. C'est ui/fenetreAutomatismes.js qui
// peint, et core/espaceProf.js qui garde la liste au serveur.

import { makeRng } from './ids.js';
import {
    NIVEAUX, NIVEAU_PAR_DEFAUT, themesDuNiveau, themesParDefaut, themeDe, questionDuTheme, reponseLisible, casesDe
} from './automatismes.js';

/** Dix questions, comme au brevet. */
export const QUESTIONS = 10;
/** Sur dix, combien portent sur ce qu'on vient de faire. */
export const RECENTES_PAR_DEFAUT = 6;
/** Un chapitre reste « récent » six semaines après le dernier coché. */
export const JOURS_RECENTS = 42;
/** Jamais plus de deux questions d'un même chapitre, tant qu'il y en a d'autres. */
export const PAR_THEME = 2;

const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const niveauSur = (n) => (NIVEAUX.includes(n) ? n : NIVEAU_PAR_DEFAUT);
const enJours = (jour) => Math.round(Date.parse(`${jour}T12:00:00Z`) / 86400000);

/**
 * CE QUE LA CLASSE A VU, NETTOYÉ. On ne garde que des thèmes qui existent et
 * des dates qui en sont : la liste revient du serveur, et un réglage abîmé ne
 * doit jamais empêcher de lancer une épreuve.
 * @returns {{ themes: Object<string,string>, recentes: number }}
 */
export function reglageLu(brut) {
    const b = (brut && typeof brut === 'object') ? brut : {};
    const themes = {};
    for (const [id, jour] of Object.entries((b.themes && typeof b.themes === 'object') ? b.themes : {})) {
        if (themeDe(id) && JOUR.test(String(jour))) themes[id] = String(jour);
    }
    const r = Number(b.recentes);
    return { themes, recentes: Number.isInteger(r) && r >= 0 && r <= QUESTIONS ? r : RECENTES_PAR_DEFAUT };
}

/** Cocher ou décocher un chapitre — on rend un NOUVEAU réglage. */
export function cocher(reglage, id, vu, aujourdhui) {
    const r = reglageLu(reglage);
    if (!themeDe(id)) return r;
    if (vu) { if (!r.themes[id]) r.themes[id] = aujourdhui; } else delete r.themes[id];
    return r;
}

/**
 * LES CHAPITRES VUS À CE NIVEAU, du plus récent au plus ancien. À date égale,
 * l'ordre de la liste — celui où les thèmes sont proposés.
 */
export function vusParRecence(reglage, niveau) {
    const r = reglageLu(reglage);
    return themesDuNiveau(niveauSur(niveau))
        .map((t, rang) => ({ id: t.id, nom: t.nom, depuis: r.themes[t.id] || null, rang }))
        .filter(t => t.depuis)
        .sort((a, b) => (a.depuis < b.depuis ? 1 : a.depuis > b.depuis ? -1 : a.rang - b.rang));
}

/** « vu en novembre », « révision d'octobre » — le mois où le chapitre a été coché. */
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const moisDe = (jour) => (JOUR.test(String(jour)) ? MOIS[Number(String(jour).slice(5, 7)) - 1] : '');
const de = (mois) => (/^[aeiouyéèêh]/i.test(mois) ? `d'${mois}` : `de ${mois}`);
export const direDepuis = (jour, recent) => {
    const m = moisDe(jour);
    if (!m) return recent ? 'proposé' : 'révision';
    return recent ? `vu en ${m}` : `révision ${de(m)}`;
};

/**
 * LES DIX CASES DE L'ÉPREUVE : un thème et une clef par question.
 *
 * LA CLEF fait la question : même graine, même thème, même clef → même
 * question, à l'écran, sur le papier et à la correction au tableau. Une case
 * qu'on déplace garde sa clef, donc sa question ; « Autre question » lui en
 * donne une neuve.
 *
 * @param {object} o
 * @param {object} o.reglage   ce que la classe a vu (voir reglageLu)
 * @param {string} o.niveau
 * @param {string} o.graine    le sujet : il choisit aussi QUELLES révisions
 * @param {string[]} [o.fragiles] les thèmes que la classe rate — révisés d'abord
 * @returns {{ cases: Array<{theme, clef, recent, depuis}>, source: 'vus'|'defaut', recents: number, anciens: number }}
 *   `recents` et `anciens` comptent les CHAPITRES de chaque côté : sans ancien,
 *   le curseur « récent / révisions » n'a rien à doser et l'écran le cache.
 */
export function composer({ reglage, niveau, graine, fragiles = [], n = QUESTIONS } = {}) {
    const niv = niveauSur(niveau);
    const r = reglageLu(reglage);
    const vus = vusParRecence(r, niv);
    // RIEN N'EST COCHÉ : on propose les dix du niveau, comme avant — la fenêtre
    // ne doit jamais s'ouvrir sur une feuille vide. Elle le dit.
    if (!vus.length) {
        const dix = themesParDefaut(niv);
        return { source: 'defaut', recents: 0, anciens: 0,
            cases: dix.map((theme, i) => ({ theme, clef: String(i), recent: false, depuis: null })) };
    }
    const dernier = enJours(vus[0].depuis);
    const recents = vus.filter(t => dernier - enJours(t.depuis) <= JOURS_RECENTS);
    const anciens = vus.filter(t => dernier - enJours(t.depuis) > JOURS_RECENTS);
    // LES RÉVISIONS : d'abord ce que la classe rate, puis les autres dans un
    // ordre tiré du sujet — d'une épreuve à l'autre, toutes finissent par revenir.
    const rng = makeRng(`${graine}:revisions`);
    const melange = anciens.map(t => ({ t, k: rng.int(0, 1e6) })).sort((a, b) => a.k - b.k).map(x => x.t);
    const revisions = [...melange.filter(t => fragiles.includes(t.id)), ...melange.filter(t => !fragiles.includes(t.id))];

    // CE QUI NE TIENT PAS D'UN CÔTÉ PASSE DE L'AUTRE : avec un seul chapitre
    // récent, deux questions sur lui et huit révisions, pas six fois la même
    // notion. Et s'il y a trop peu de chapitres pour dix questions à deux par
    // chapitre, on tourne encore — la feuille fait toujours dix.
    const voulu = anciens.length ? Math.min(r.recentes, PAR_THEME * recents.length) : n;
    const m = Math.min(n - voulu, PAR_THEME * revisions.length);
    const k = n - m;
    const tour = (liste, combien) => Array.from({ length: combien }, (_, i) => liste[i % liste.length]);
    // LES DEUX QUESTIONS D'UN MÊME CHAPITRE SE SUIVENT : la feuille se lit par
    // chapitre, et le professeur voit d'un coup d'œil ce qui est doublé.
    const groupe = (liste, combien) => {
        const tires = tour(liste, combien);
        return liste.flatMap(t => tires.filter(x => x.id === t.id));
    };
    const cases = [
        ...groupe(recents, k).map(t => ({ theme: t.id, recent: true, depuis: t.depuis })),
        ...(m ? groupe(revisions, m) : []).map(t => ({ theme: t.id, recent: false, depuis: t.depuis }))
    ].map((c, i) => ({ ...c, clef: String(i) }));
    return { source: 'vus', recents: recents.length, anciens: anciens.length, cases: sansDoublon(cases, niv, graine) };
}

/** Une clef neuve pour une case : jamais une de celles de la feuille. */
export function clefNeuve(cases, depart = 'x') {
    const prises = new Set(cases.map(c => String(c.clef)));
    for (let i = 0; i < 500; i++) {
        const c = `${depart}${i}`;
        if (!prises.has(c)) return c;
    }
    return `${depart}${cases.length}-${prises.size}`;
}

/**
 * DEUX QUESTIONS D'UN MÊME CHAPITRE NE SONT JAMAIS LA MÊME. Deux clefs
 * différentes tirent presque toujours deux énoncés différents ; « presque »
 * ne suffit pas sur une feuille de dix, où le doublon saute aux yeux.
 */
export function sansDoublon(cases, niveau, graine) {
    const vus = new Set();
    const out = [];
    for (const c of cases) {
        let cas = c;
        for (let essai = 0; essai < 6; essai++) {
            const q = questionDuTheme(cas.theme, niveau, graine, cas.clef);
            const texte = q ? `${cas.theme}|${q.item.prompt.text}|${q.item.answer}` : null;
            if (!texte || !vus.has(texte)) { if (texte) vus.add(texte); break; }
            cas = { ...cas, clef: clefNeuve([...out, ...cases], 'd') };
        }
        out.push(cas);
    }
    return out;
}

/**
 * LA FEUILLE : chaque case avec SA question — l'énoncé, la réponse, le thème.
 * Une case sans question (un thème qui n'a rien de tapé à ce niveau) est
 * rendue avec `manque: true` : l'écran la montre, et refuse de lancer.
 */
export function feuille(cases, niveau, graine) {
    const niv = niveauSur(niveau);
    return cases.map((c, i) => {
        const q = questionDuTheme(c.theme, niv, graine, c.clef);
        const t = themeDe(c.theme);
        return {
            numero: i + 1, theme: c.theme, clef: String(c.clef), nom: t ? t.nom : c.theme,
            recent: !!c.recent, depuis: c.depuis || null, manque: !q,
            html: q ? (q.item.prompt.html || '') : '', texte: q ? q.item.prompt.text : '',
            cases: q ? casesDe(q.item) : 1, reponse: q ? reponseLisible(q.item.answer) : '',
            exercice: q ? q.exerciseId : null
        };
    });
}

// ── LES TROIS GESTES SUR UNE QUESTION ────────────────────────────────────
// Chacun rend une NOUVELLE liste de cases : l'écran repeint à partir d'elle.

/** « Autre question » : même chapitre, autre énoncé. */
export function autreQuestion(cases, i, niveau, graine) {
    if (!cases[i]) return cases;
    const suite = cases.map((c, k) => (k === i ? { ...c, clef: clefNeuve(cases) } : c));
    return sansDoublon(suite, niveauSur(niveau), graine);
}

/** « Changer de thème » : un autre chapitre à cette place. */
export function changerDeTheme(cases, i, theme, niveau, graine, depuis = null) {
    if (!cases[i] || !themeDe(theme)) return cases;
    const suite = cases.map((c, k) => (k === i ? { theme, clef: clefNeuve(cases), recent: false, depuis } : c));
    return sansDoublon(suite, niveauSur(niveau), graine);
}

/** Monter (−1) ou descendre (+1) une question : elle emporte sa clef, donc son énoncé. */
export function deplacer(cases, i, sens) {
    const j = i + sens;
    if (!cases[i] || !cases[j]) return cases;
    const suite = cases.slice();
    [suite[i], suite[j]] = [suite[j], suite[i]];
    return suite;
}

/** Ce qui part dans l'épreuve : les thèmes et leurs clefs, dans l'ordre de la feuille. */
export const sujetDesCases = (cases) => ({ themes: cases.map(c => c.theme), clefs: cases.map(c => String(c.clef)) });
