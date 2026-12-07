// L'ÉPREUVE D'AUTOMATISMES — dix questions, dix thèmes, une copie.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 28 novembre : « On pourrait faire des épreuves à automatismes comme
// c'est demandé. 10 questions de 10 thèmes différents ». Puis, sur la
// proposition : « 1. Tous niveau 2. Propose 10 thèmes et je peux choisir
// 3. oui 4. oui je suis d'accord tapé 5. sur 10 ».
//
// LE CADRE EST CELUI DU BREVET 2026 : la première partie de l'épreuve de
// mathématiques s'appelle « automatismes » — vingt minutes, sans calculatrice,
// et seule la réponse compte. On en reprend la forme, à tous les niveaux.
//
// ── UNE ÉPREUVE N'INVENTE AUCUNE QUESTION ────────────────────────────────
//
// Chaque thème est une poignée d'exercices DU CATALOGUE, déjà regardés, déjà
// gardés par leurs épreuves. On y tire UNE question. Écrire de nouveaux
// énoncés pour l'épreuve donnerait deux versions de chaque notion, qui
// finiraient par ne plus dire la même chose.
//
// ── LE MÊME SUJET POUR TOUTE LA CLASSE ───────────────────────────────────
//
// Rémy veut corriger ensemble au tableau : tout le monde doit avoir les mêmes
// questions. Le sujet tient donc dans une GRAINE posée à la création de
// l'épreuve, et la question du rang i se tire de la graine et de i — jamais
// du hasard de l'élève. Deux élèves, deux appareils : la même copie.
//
// ── CE QUI SE TAPE, ET CE QUI NE SE TAPE PAS ─────────────────────────────
//
// « tapé », a dit Rémy : choisir parmi quatre fait RECONNAÎTRE la réponse sans
// jamais l'écrire. On garde donc les questions dont la réponse est un nombre,
// une fraction (ses deux cases) ou une valeur exacte en π ; on écarte celles
// qui attendent « oui », « non » ou « positif », qui sont des choix déguisés.
//
// Aucun DOM ici : on reçoit des réglages, on rend des questions.

import { makeRng } from './ids.js';
import { reponseLisibleDe } from './reponseLisible.js';
import { getGenerator } from './registry.js';
import { getExerciseById } from '../data/catalog.js';
import { makePath, makeStep } from './path.js';
import { evaluationPolicy, CORRECTIONS } from './policy.js';

/** Les niveaux de l'épreuve, tels que le catalogue les écrit. */
export const NIVEAUX = ['6ème', '5ème', '4ème', '3ème'];
export const NIVEAU_PAR_DEFAUT = '3ème';

/** Vingt minutes : la durée du brevet, et une bonne durée de rituel. */
export const MINUTES_EPREUVE = 20;

/**
 * LES THÈMES. Chacun nomme ce qu'on travaille, les niveaux où il a sa place,
 * et les exercices où l'on tire sa question — un exercice n'est retenu pour un
 * niveau que si le catalogue le range à ce niveau.
 *
 * `defaut` : les niveaux où le thème est coché d'office. Dix par niveau, comme
 * Rémy l'a demandé ; les autres restent proposés, à cocher.
 */
// ── CE QUE CHAQUE NIVEAU A DÉJÀ VU ───────────────────────────────────────
//
// RÉMY, 29 novembre : « il y a des choses un peu chaudes pour le niveau
// 6ème, volume d'un cône ! » MESURÉ (tools/tmp/mesureNiveaux.mjs, 60 tirages
// par thème) : en 6ème, 45 questions de volume sur 60 portaient sur un solide
// d'un niveau au-dessus — prisme, cylindre, pyramide, cône, boule. Et, sans
// étiquette de niveau pour le dire : le produit de deux fractions, la TVA, le
// coefficient multiplicateur, l'aire du disque avec π, la vitesse moyenne.
//
// DEUX COUCHES. D'abord une règle générale : une marche étiquetée « (5ème) »,
// « (4ème) »… n'est jamais tirée au-dessous (`marchesDuNiveau`). Puis cette
// table, pour ce qu'aucune étiquette ne dit : la liste des marches permises
// à un niveau, et `[]` pour un exercice qu'on n'y pose pas. Un exercice ou un
// niveau absent veut dire « tout ce que la règle générale laisse ».
//
// C'EST UNE PROPOSITION, À RELIRE PAR RÉMY : le choix de ce qui est vu en
// sixième est son métier, et cette table est l'endroit unique où il change.
export const PROGRAMME = {
    '6ème': {
        'frac-produit': [], 'frac-division': [], 'mes-vitesse': [], 'mes-disque': [],
        'num-pourcentages': ['part', 'reduction', 'prix-reduit', 'prix-augmente'],
        'geo-angles-manquants': ['0', '1', '2'],
        'don-diagrammes': ['batons-un', 'batons-echelle', 'batons-entre', 'batons-comparer',
            'batons-total', 'batons-record', 'circulaire-part', 'circulaire-effectif']
    },
    '5ème': {
        'num-pourcentages': ['part', 'reduction', 'prix-reduit', 'prix-augmente', 'taxe'],
        'mes-disque': ['perimetre-exact', 'aire-exacte', 'diametre']
    }
};

export const THEMES = [
    { id: 'nombres', nom: 'Écrire les nombres', niveaux: ['6ème', '5ème'], defaut: ['6ème'],
        exercices: ['num-lettres', 'num-decomposition', 'num-zeros'] },
    { id: 'decimaux', nom: 'Décimaux et fractions décimales', niveaux: ['6ème', '5ème'], defaut: ['6ème'],
        exercices: ['num-fraction-decimale', 'num-graduations'] },
    { id: 'calcul', nom: 'Calcul mental', niveaux: ['6ème', '5ème'], defaut: ['6ème', '5ème'],
        exercices: ['calc-mult-missing', 'calc-division'] },
    { id: 'arrondi', nom: 'Arrondir, encadrer', niveaux: ['6ème', '5ème', '4ème'], defaut: ['6ème', '5ème'],
        exercices: ['num-arrondi'] },
    // En 6e, la fraction se LIT sur une droite graduée ; on calcule avec en 5e.
    { id: 'fractions', nom: 'Fractions', niveaux: NIVEAUX, defaut: ['5ème', '4ème', '3ème'],
        exercices: ['frac-graduation', 'frac-add', 'frac-produit', 'frac-division'] },
    { id: 'problemes', nom: 'Petits problèmes d\'argent', niveaux: ['6ème', '5ème'], defaut: [],
        exercices: ['num-argent-problemes', 'num-argent'] },
    { id: 'espace', nom: 'Compter dans l\'espace', niveaux: ['6ème', '5ème'], defaut: [],
        exercices: ['geo-cubes-compter'] },
    { id: 'relatifs', nom: 'Nombres relatifs', niveaux: ['5ème', '4ème', '3ème'], defaut: ['5ème', '4ème'],
        exercices: ['num-relatifs', 'num-relatifs-addition'] },
    { id: 'pourcentages', nom: 'Pourcentages', niveaux: NIVEAUX, defaut: NIVEAUX,
        exercices: ['num-pourcentages'] },
    { id: 'perimetres', nom: 'Périmètres et aires', niveaux: NIVEAUX, defaut: ['6ème', '5ème', '4ème'],
        exercices: ['mes-perimetre', 'mes-perimetre-triangle', 'mes-aires', 'mes-disque'],
        // SANS CALCULATRICE : l'aire d'un disque « arrondie au cm² » demande
        // 3,14 × 144 de tête. On garde la valeur exacte, en π.
        exclure: /arrondi/i },
    { id: 'volumes', nom: 'Volumes', niveaux: NIVEAUX, defaut: NIVEAUX,
        exercices: ['mes-volumes'] },
    { id: 'angles', nom: 'Angles', niveaux: ['6ème', '5ème', '4ème'], defaut: ['6ème', '5ème'],
        exercices: ['geo-angles-manquants'] },
    { id: 'durees', nom: 'Durées, vitesses, grandeurs', niveaux: NIVEAUX, defaut: NIVEAUX,
        exercices: ['mes-duree', 'mes-vitesse', 'mes-grandeurs-composees'] },
    { id: 'donnees', nom: 'Lire et résumer des données', niveaux: NIVEAUX, defaut: NIVEAUX,
        exercices: ['don-diagrammes', 'don-statistiques'] },
    { id: 'probabilites', nom: 'Probabilités', niveaux: ['4ème', '3ème'], defaut: ['4ème', '3ème'],
        exercices: ['don-probabilites'] },
    { id: 'equations', nom: 'Équations et programmes de calcul', niveaux: ['4ème', '3ème'], defaut: ['4ème', '3ème'],
        exercices: ['alg-equations'] },
    // LES LECTURES (un tableau, un graphique) VONT AVEC L'IMAGE ET L'ANTÉCÉDENT :
    // c'est la même question — « quel nombre va avec quel nombre ? » — posée sur
    // un autre support, et le brevet la pose sous les trois formes.
    { id: 'fonctions', nom: 'Fonctions : image et antécédent', niveaux: ['4ème', '3ème'], defaut: ['3ème'],
        exercices: ['alg-fonctions', 'alg-fonction-lectures'] },
    // RÉMY, 2 décembre : « fonction affine, fonctione linéaire, intersection
    // […] et que ca puiise rentrer dans les automatismes ». Deux thèmes de
    // plus, NON proposés d'office : chaque niveau garde ses dix thèmes de
    // départ, et ceux-ci entrent le jour où on les coche — c'est-à-dire le
    // jour où le chapitre est fait.
    { id: 'lineaire-affine', nom: 'Fonctions linéaires et affines', niveaux: ['4ème', '3ème'], defaut: [],
        exercices: ['alg-fonction-lineaire', 'alg-fonction-affine'] },
    { id: 'intersection', nom: 'Deux droites qui se croisent', niveaux: ['3ème'], defaut: [],
        exercices: ['alg-fonction-intersection'] },
    { id: 'pythagore', nom: 'Le théorème de Pythagore', niveaux: ['4ème', '3ème'], defaut: ['4ème', '3ème'],
        exercices: ['geo-pythagore'] },
    { id: 'thales', nom: 'Le théorème de Thalès', niveaux: ['3ème'], defaut: ['3ème'],
        exercices: ['geo-thales'] },
    { id: 'arithmetique', nom: 'Diviseurs, PGCD', niveaux: ['3ème'], defaut: [],
        exercices: ['num-pgcd-ppcm'] }
];

const PAR_ID = new Map(THEMES.map(t => [t.id, t]));
export const themeDe = (id) => PAR_ID.get(id) || null;

/** Les thèmes proposés à un niveau, dans l'ordre de la liste. */
export const themesDuNiveau = (niveau) => THEMES.filter(t => t.niveaux.includes(niveau));

/** Les dix thèmes cochés d'office à un niveau. */
export const themesParDefaut = (niveau) => THEMES.filter(t => t.defaut.includes(niveau)).map(t => t.id);

/** Le réglage qui porte les thèmes d'un niveau, dans le panneau de l'étape. */
export const champDesThemes = (niveau) => `themes${String(niveau).charAt(0)}`;

/**
 * LES THÈMES D'UNE ÉPREUVE, d'où qu'ils viennent : `themes` (la fenêtre de la
 * classe, le sujet papier), puis la liste du niveau (le panneau de l'étape),
 * puis les dix du niveau. TOUJOURS FILTRÉS PAR LE NIVEAU : un thème d'un
 * autre niveau, resté d'un ancien réglage, n'a pas de question tapée là.
 */
export function themesDesParams(p = {}) {
    return casesDesParams(p).map(c => c.theme);
}

/**
 * LES CASES D'UNE ÉPREUVE : un thème ET UNE CLEF par question.
 *
 * LA CLEF FAIT LA QUESTION — même graine, même thème, même clef : même
 * énoncé, à l'écran, sur le papier et à la correction au tableau. Sans clef
 * donnée, c'est le rang, et les sujets d'avant le 30 novembre se retrouvent à
 * l'identique. La fenêtre du professeur en donne (`clefs`) depuis qu'on peut
 * y changer UNE question ou la déplacer : déplacée, elle garde sa clef, donc
 * son énoncé — voir core/compositionAutomatismes.js.
 *
 * Thèmes et clefs se filtrent ENSEMBLE : un thème écarté par le niveau ne
 * doit pas décaler les clefs des suivants.
 */
export function casesDesParams(p = {}) {
    const niveau = NIVEAUX.includes(p.niveau) ? p.niveau : NIVEAU_PAR_DEFAUT;
    const permis = new Set(themesDuNiveau(niveau).map(t => t.id));
    const clefs = Array.isArray(p.clefs) ? p.clefs : [];
    const paires = (l, avecClefs) => (Array.isArray(l) ? l : [])
        .map((theme, i) => ({ theme, clef: avecClefs && clefs[i] != null && clefs[i] !== '' ? String(clefs[i]) : null }))
        .filter(c => permis.has(c.theme));
    const choisies = [paires(p.themes, true), paires(p[champDesThemes(niveau)], false)].find(l => l.length)
        || themesParDefaut(niveau).map(theme => ({ theme, clef: null }));
    return choisies.map((c, i) => ({ theme: c.theme, clef: c.clef ?? String(i) }));
}

/** Le niveau d'une classe (« 4e », « 4ème B », « Quatrième »…) ramené à la liste. */
export function niveauDe(texte) {
    const s = String(texte || '').toLowerCase();
    const m = s.match(/([3-6])\s*(e|è|ème|eme)\b/) || s.match(/^([3-6])/);
    if (m) return `${m[1]}ème`;
    const mots = { sixi: '6ème', cinqui: '5ème', quatri: '4ème', troisi: '3ème' };
    for (const [k, v] of Object.entries(mots)) if (s.includes(k)) return v;
    return NIVEAU_PAR_DEFAUT;
}

/** Les exercices d'un thème qui ont leur place à ce niveau (tous, à défaut). */
export function exercicesDuTheme(theme, niveau) {
    const t = typeof theme === 'string' ? themeDe(theme) : theme;
    if (!t) return [];
    // UN EXERCICE SANS MARCHE PERMISE À CE NIVEAU N'EN EST PAS : voir PROGRAMME.
    const permis = (id) => !niveau || marchesDuNiveau(id, niveau) !== false;
    const ok = t.exercices.filter(id => {
        const e = getExerciseById(id);
        return e && permis(id) && (!niveau || ((e.tags && e.tags.niveaux) || []).includes(niveau));
    });
    return ok.length ? ok : t.exercices.filter(id => getExerciseById(id) && permis(id));
}

/** Le rang d'un niveau écrit dans un nom de marche — « (4ème) » rend 2. */
const niveauDuNom = (nom) => {
    const m = String(nom || '').match(/\((\d)\s*(?:e|ème|ᵉ)\)/);
    return m ? NIVEAUX.indexOf(`${m[1]}ème`) : -1;
};

/**
 * LES MARCHES D'UN EXERCICE QU'ON PEUT POSER À CE NIVEAU.
 *
 * @returns {string[]|null|false} la liste des marches permises ; `null` si
 *   l'exercice n'a pas de marches ou si toutes passent (on ne règle rien) ;
 *   `false` si aucune ne passe — l'exercice n'est pas de ce niveau.
 */
export function marchesDuNiveau(exerciseId, niveau) {
    const exo = getExerciseById(exerciseId);
    const gen = exo && getGenerator(exo.generatorId);
    const p = gen && (gen.params || []).find(x => x.type === 'marches');
    const table = (PROGRAMME[niveau] || {})[exerciseId];
    if (Array.isArray(table) && !table.length) return false;
    if (!p || !Array.isArray(p.marches)) return Array.isArray(table) ? table : null;
    const rang = NIVEAUX.indexOf(niveau);
    const toutes = p.marches.map(m => String(m.id));
    const garde = p.marches.filter(m => niveauDuNom(m.nom) <= rang)
        .map(m => String(m.id))
        .filter(id => !Array.isArray(table) || table.includes(id));
    if (!garde.length) return false;
    return garde.length === toutes.length ? null : garde;
}

/** Combien de cases la question attend : une, ou deux pour une fraction. */
export const casesDe = (item) => {
    const h = (item && item.prompt && item.prompt.html) || '';
    return Math.max(1, (h.match(/data-trou=/g) || []).length);
};

/**
 * UNE RÉPONSE QUI SE TAPE. Un nombre (virgule, signe), une fraction en deux
 * cases, ou une valeur exacte en π. Pas « oui », pas « positif », pas une
 * phrase : ce sont des choix, et l'épreuve est tapée.
 */
export function seTape(item) {
    if (!item || item.answer === undefined || item.answer === null) return false;
    const morceaux = String(item.answer).split('|');
    if (morceaux.length !== casesDe(item)) return false;
    return morceaux.every(m => /^\s*[-−+]?\d+([.,]\d+)?\s*(π)?\s*$/.test(m) || /^\s*[-−]?π\s*$/.test(m));
}

/**
 * LA QUESTION DU RANG i, tirée de la graine du sujet — la même pour tous.
 *
 * On essaie plusieurs sous-graines, et l'on garde la première question qui se
 * tape. Le rang dans la progression de l'exercice est tiré lui aussi : une
 * progression posée au rang 0 reposerait toujours sa première marche.
 *
 * LE QUATRIÈME ARGUMENT EST LA CLEF de la question — son rang, à défaut. Voir
 * `casesDesParams`.
 *
 * @returns {{item, exerciseId, theme}|null}
 */
export function questionDuTheme(themeId, niveau, graine, rang = 0) {
    const t = themeDe(themeId);
    if (!t) return null;
    const exos = exercicesDuTheme(t, niveau);
    const rng = makeRng(`${graine}:${rang}:${themeId}`);
    for (let essai = 0; essai < 40; essai++) {
        const exerciseId = rng.pick(exos);
        const exo = getExerciseById(exerciseId);
        const gen = exo && getGenerator(exo.generatorId);
        if (!gen) continue;
        let item;
        // LA QUESTION SE REJOUE À L'IDENTIQUE DANS SON EXERCICE D'ORIGINE : la
        // graine, le rang et la longueur de série sont gardés (`rejeu`). C'est
        // ce que « M'améliorer » demande à la session — voir `rejeu` dans
        // itemSession.js. Rejouer la graine seule, au rang 0, donnait une autre
        // marche donc une autre question.
        // LES MARCHES DU NIVEAU VOYAGENT AVEC LE REJEU : « M'améliorer »
        // rouvre la question dans son exercice, et sans elles il tirerait dans
        // toutes les marches — donc une autre question.
        const marches = marchesDuNiveau(exerciseId, niveau);
        const params = marches ? { marches } : {};
        const rejeu = { seed: `${graine}:${rang}:${essai}`, index: rng.int(0, 9), total: 10, params };
        try {
            item = gen.generate({ ...(exo.params || {}), ...params }, {
                rng: makeRng(rejeu.seed), index: rejeu.index, total: rejeu.total,
                preferredKind: 'numeric', weakTables: []
            });
        } catch (e) { continue; }
        if (!seTape(item) || renvoieAuxChoix(item)) continue;
        if (t.exclure && t.exclure.test(String(item.prompt && item.prompt.text))) continue;
        return { item, exerciseId, theme: t, rejeu };
    }
    return null;
}

/**
 * UN CHOIX DÉGUISÉ. « Lequel de ces nombres divise 32 ? » se pose parmi des
 * propositions ; tapé, il a plusieurs bonnes réponses — 2, 4, 8 — et une seule
 * serait comptée juste. On l'écarte.
 */
export function renvoieAuxChoix(item) {
    const t = String((item && item.prompt && item.prompt.text) || '');
    return /\b(lequel|laquelle|lesquels|lesquelles|parmi|ces (nombres|valeurs|propositions|réponses))\b/i.test(t);
}

/** Une graine de sujet, lisible et courte. */
export const nouvelleGraine = () => Math.random().toString(36).slice(2, 8);

// ── LA SÉANCE QUE LE PROFESSEUR DONNE À SA CLASSE ────────────────────────

/**
 * UNE ÉPREUVE, PRÊTE À IMPOSER. Une seule étape — la copie —, autant de
 * questions que de thèmes cochés, et la graine qui fait le même sujet pour
 * toute la classe.
 *
 * LE RÉGIME EST CELUI D'UNE INTERROGATION, avec ce qu'a choisi Rémy : une note
 * SUR 10, et la correction de la copie — la bonne réponse sous chaque erreur —
 * une fois la copie rendue. Rien en cours de route : la copie ne le permet pas.
 */
export function faireUneEpreuve({ niveau = NIVEAU_PAR_DEFAUT, themes = null, clefs = null, graine = null, nom = '' } = {}) {
    const n = NIVEAUX.includes(niveau) ? niveau : NIVEAU_PAR_DEFAUT;
    const { choisis, lesClefs } = themesEtClefs(themes, clefs, n);
    const g = graine || nouvelleGraine();
    const pas = makeStep('auto-epreuve', { niveau: n, themes: choisis, graine: g, ...lesClefs }, {
        stepId: 'auto', nbItems: choisis.length, threshold: null, timeLimit: null
    });
    const base = evaluationPolicy();
    const p = makePath(nom || `Automatismes ${n}`, [pas], evaluationPolicy({
        correction: CORRECTIONS.REPONSE,
        grading: { ...base.grading, scale: 10, arrondi: 0.5 }
    }));
    p.automatismes = { niveau: n, themes: choisis, graine: g, ...lesClefs };
    return p;
}

/** Les thèmes demandés (ou les dix du niveau), et leurs clefs s'il y en a — filtrés ensemble. */
function themesEtClefs(themes, clefs, niveau) {
    const paires = (Array.isArray(themes) && themes.length ? themes : themesParDefaut(niveau))
        .map((id, i) => ({ id, clef: Array.isArray(clefs) ? clefs[i] : null }))
        .filter(x => themeDe(x.id));
    return {
        choisis: paires.map(x => x.id),
        lesClefs: Array.isArray(clefs) ? { clefs: paires.map((x, i) => String(x.clef ?? i)) } : {}
    };
}

// ── LE GÉNÉRATEUR ────────────────────────────────────────────────────────

export const automatismesGenerator = {
    id: 'auto.epreuve',
    label: 'Épreuve d\'automatismes',
    skills: ['auto.automatismes'],
    answerKinds: ['text', 'numeric'],
    // Sa durée se lit au chronomètre de la copie — voir FOURCHETTES dans
    // core/dureeParcours.js.
    duree: 'epreuve',
    params: [
        { id: 'niveau', type: 'select', label: 'Niveau', default: NIVEAU_PAR_DEFAUT,
            options: NIVEAUX.map(n => ({ value: n, label: n })) },
        // UNE LISTE DE THÈMES PAR NIVEAU, et seule celle du niveau choisi se
        // montre. VU DANS L'ATELIER : une seule liste, réglée sur la troisième,
        // montrait Pythagore et Thalès cochés sous « Niveau : 6ème » — et le
        // premier réglage touché les enregistrait, c'est-à-dire une épreuve de
        // sixième avec Pythagore. Le niveau change la liste, et ses défauts.
        ...NIVEAUX.map(n => ({
            id: champDesThemes(n), type: 'multiselect', label: 'Les thèmes de l\'épreuve',
            options: themesDuNiveau(n).map(t => ({ value: t.id, label: t.nom })),
            default: themesParDefaut(n),
            visibleSi: (r) => ((r && r.niveau) || NIVEAU_PAR_DEFAUT) === n,
            aide: 'Une question par thème coché, dans cet ordre. Dix, comme au brevet ; '
                + 'on peut en cocher plus ou moins.'
        }))
    ],

    // DANS UN PARCOURS, L'ÉPREUVE GARDE SA FORME — voir `formeImposee` dans
    // core/path.js. Une question par thème ; AUCUN seuil (zéro : on rend sa
    // copie, la note est gardée, et l'on passe à la suite quelle qu'elle
    // soit) ; et UNE graine pour toute la classe, sans quoi le tableau élèves
    // × thèmes comparerait trente sujets différents.
    etapeImposee(params, { graine }) {
        const p = params || {};
        const themes = themesDesParams(p);
        return {
            nbItems: themes.length || 10,
            threshold: 0,
            overrides: p.graine ? {} : { graine }
        };
    },

    generate(params, ctx) {
        const p = params || {};
        const niveau = NIVEAUX.includes(p.niveau) ? p.niveau : NIVEAU_PAR_DEFAUT;
        const cases = casesDesParams(p);
        const rang = ctx.index ?? 0;
        const themeId = cases[rang % cases.length].theme;
        // LA CLEF DONNÉE PAR LE PROFESSEUR, sinon le rang — comme avant.
        const clef = (Array.isArray(p.clefs) && rang < cases.length) ? cases[rang].clef : rang;
        // SANS GRAINE DE SUJET — l'élève qui s'entraîne seul depuis le
        // catalogue —, chaque partie tire son propre sujet.
        const graine = p.graine || (ctx.rng ? `libre-${ctx.rng.int(0, 1e9)}` : nouvelleGraine());
        const q = questionDuTheme(themeId, niveau, graine, clef);
        if (!q) throw new Error(`[automatismes] aucune question tapée pour « ${themeId} » en ${niveau}`);
        const item = q.item;
        return {
            ...item,
            meta: {
                ...(item.meta || {}),
                // TOUT CE QU'IL FAUT POUR LA RETROUVER : le sujet (graine, niveau,
                // rang) pour la correction au tableau, l'exercice d'origine et
                // son `rejeu` pour « M'améliorer ».
                automatisme: { theme: themeId, nom: q.theme.nom, exercice: q.exerciseId, rang, cases: casesDe(item),
                    graine, niveau, rejeu: q.rejeu, clef: String(clef) },
                // UNE CLEF PAR RANG : la session ne doit jamais re-tirer une
                // question du sujet sous prétexte qu'une autre lui ressemble —
                // la copie de l'élève ne serait plus celle du tableau.
                clef: `auto-${rang}`, theme: `auto-${rang}`
            }
        };
    }
};

// ── LE BILAN, THÈME PAR THÈME ────────────────────────────────────────────
//
// Rémy, sur la proposition du tableau élèves × thèmes : « reprends ». Le
// serveur rend, pour chaque élève, ses questions d'automatismes comptées par
// thème, toutes épreuves confondues (`automatismes` dans /teacher/report).
// Ici, on en fait le tableau, et ce que la classe doit reprendre.

/** Le taux en dessous duquel un thème est à reprendre, au-dessus duquel il tient. */
export const SEUIL_FRAGILE = 0.5;
export const SEUIL_ACQUIS = 0.75;
/** Pas de verdict sur moins de questions que cela : deux réponses ne disent rien. */
export const QUESTIONS_MINIMUM = 3;

/**
 * @param {Array} lignes les élèves du bilan : { firstName, automatismes: { epreuves, themes } }
 * @returns {{themes, eleves, classe, aReprendre, tient, epreuves}}
 */
export function bilanDesAutomatismes(lignes = []) {
    const vus = new Set();
    const eleves = lignes.map(l => {
        const a = (l && l.automatismes) || {};
        const cases = (a.themes && !Array.isArray(a.themes)) ? a.themes : {};
        Object.keys(cases).forEach(t => vus.add(t));
        return { prenom: l.firstName || '', epreuves: Number(a.epreuves) || 0, cases };
    });
    // LES COLONNES DANS L'ORDRE DES THÈMES, et non dans l'ordre d'arrivée :
    // d'une semaine à l'autre, « Fractions » reste à la même place.
    const ordre = THEMES.map(t => t.id);
    const themes = [...vus].sort((a, b) => (ordre.indexOf(a) + 1 || 99) - (ordre.indexOf(b) + 1 || 99));
    const classe = {};
    for (const t of themes) {
        let posees = 0, justes = 0;
        for (const e of eleves) {
            const c = e.cases[t];
            if (c) { posees += Number(c.posees) || 0; justes += Number(c.justes) || 0; }
        }
        classe[t] = { posees, justes, taux: posees ? justes / posees : null };
    }
    const fiables = themes.filter(t => classe[t].posees >= QUESTIONS_MINIMUM);
    const aReprendre = fiables.filter(t => classe[t].taux < SEUIL_FRAGILE)
        .sort((a, b) => classe[a].taux - classe[b].taux).slice(0, 3);
    const tient = fiables.filter(t => classe[t].taux >= SEUIL_ACQUIS)
        .sort((a, b) => classe[b].taux - classe[a].taux).slice(0, 3);
    return {
        themes, eleves, classe, aReprendre, tient,
        epreuves: Math.max(0, ...eleves.map(e => e.epreuves))
    };
}

/** La couleur d'une case : 'acquis', 'moyen', 'fragile', ou '' sans verdict. */
export function niveauDuTaux(justes, posees) {
    if (!posees) return '';
    const t = justes / posees;
    return t >= SEUIL_ACQUIS ? 'acquis' : t >= SEUIL_FRAGILE ? 'moyen' : 'fragile';
}

// ── LE SUJET, POUR LE PAPIER ─────────────────────────────────────────────

/**
 * La réponse telle qu'on l'écrit : virgule, vrai signe moins, fraction a/b.
 *
 * DONNE-LUI LA QUESTION, PAS SA SEULE RÉPONSE. Lue seule, toute réponse en
 * deux cases passait pour une fraction : « 228 minutes en heures et minutes »
 * était corrigé « 3/48 », empilé, chez l'élève comme dans le bilan question par
 * question du professeur (balayage de décembre, ligne A6). La question, elle,
 * sait comment se lisent ses cases — une fraction dans son énoncé, ou
 * « {0} h {1} min » — : c'est `reponseLisibleDe`, la même règle que partout.
 * Une valeur seule garde l'ancienne lecture, pour qui n'a que la valeur.
 */
export function reponseLisible(repOuQuestion) {
    if (repOuQuestion && typeof repOuQuestion === 'object' && 'answer' in repOuQuestion) {
        const lu = reponseLisibleDe(repOuQuestion);
        if (lu != null) return lu;
        repOuQuestion = repOuQuestion.answer;
    }
    const m = String(repOuQuestion).split('|').map(x => x.replace('.', ',').replace(/^-/, '−'));
    return m.length === 2 ? `${m[0]}/${m[1]}` : m.join(' ; ');
}

/**
 * LE SUJET ENTIER — les mêmes questions que l'écran pour la même graine.
 * Imprimer et lancer depuis la même fenêtre donnent donc la même épreuve :
 * la classe sans ordinateurs et celle qui en a composent sur le même sujet.
 */
export function sujetDeLEpreuve({ niveau = NIVEAU_PAR_DEFAUT, themes = null, clefs = null, graine } = {}) {
    const n = NIVEAUX.includes(niveau) ? niveau : NIVEAU_PAR_DEFAUT;
    const { choisis, lesClefs } = themesEtClefs(themes, clefs, n);
    const params = { niveau: n, themes: choisis, graine, ...lesClefs };
    return choisis.map((_, i) => {
        const it = automatismesGenerator.generate(params, { index: i });
        return { numero: i + 1, theme: it.meta.automatisme.theme, nom: it.meta.automatisme.nom,
            html: it.prompt.html || '', texte: it.prompt.text, cases: it.meta.automatisme.cases,
            reponse: reponseLisible(it) };
    });
}

// ── LA CORRECTION AU TABLEAU ─────────────────────────────────────────────
//
// Rémy, sur « comment un élève qui se plante peut s'améliorer ? » : « les 4 »
// — dont la correction ensemble, en classe. Toute la classe a composé sur le
// même sujet : on rassemble les copies de la dernière épreuve et l'on dit,
// question par question, combien l'ont réussie. L'énoncé et la réponse se
// régénèrent de la graine — le serveur n'a pas à les garder.

/**
 * @param {Array} lignes les élèves du bilan : { automatismes: { copies: [...] } }
 * @returns {null | {graine, niveau, copies, questions: Array<{rang, theme, nom, texte, html, reponse, justes, posees}>}}
 */
export function correctionDeLaDerniere(lignes = []) {
    const parGraine = new Map();
    for (const l of lignes) {
        const copies = (l && l.automatismes && Array.isArray(l.automatismes.copies)) ? l.automatismes.copies : [];
        for (const c of copies) {
            if (!c || !c.graine) continue;
            const g = parGraine.get(c.graine) || { graine: c.graine, niveau: c.niveau, ts: 0, copies: 0, rangs: new Map() };
            g.ts = Math.max(g.ts, Number(c.ts) || 0);
            g.copies++;
            for (const [r, rep] of Object.entries(c.reponses || {})) {
                if (!rep || !rep.theme) continue;
                // LA CLEF DE LA QUESTION voyage avec la copie : sans elle, une
                // question changée ou déplacée par le professeur serait
                // régénérée d'après son rang — donc une AUTRE question au tableau.
                const q = g.rangs.get(Number(r)) || { theme: rep.theme, clef: rep.clef || null, justes: 0, posees: 0, fausses: new Map() };
                q.posees++;
                if (rep.juste) q.justes++;
                // CE QUI A ÉTÉ RÉPONDU DE FAUX, compté : « 3/11 » quatre fois
                // dit l'erreur à reprendre mieux que « 2 / 6 » (balayage de
                // décembre, ligne F6). Les copies d'avant n'ont pas la réponse.
                else if (rep.donnee !== undefined) {
                    const d = String(rep.donnee);
                    q.fausses.set(d, (q.fausses.get(d) || 0) + 1);
                }
                g.rangs.set(Number(r), q);
            }
            parGraine.set(c.graine, g);
        }
    }
    const derniere = [...parGraine.values()].sort((a, b) => b.ts - a.ts)[0];
    if (!derniere) return null;
    const niveau = NIVEAUX.includes(derniere.niveau) ? derniere.niveau : NIVEAU_PAR_DEFAUT;
    const questions = [...derniere.rangs.entries()].sort((a, b) => a[0] - b[0]).map(([rang, q]) => {
        const sujet = questionDuTheme(q.theme, niveau, derniere.graine, q.clef ?? rang);
        return { rang, theme: q.theme, nom: (themeDe(q.theme) || { nom: q.theme }).nom,
            texte: sujet ? sujet.item.prompt.text : '', html: sujet ? (sujet.item.prompt.html || '') : '',
            reponse: sujet ? reponseLisible(sujet.item) : '', justes: q.justes, posees: q.posees,
            fausses: [...q.fausses.entries()].map(([donnee, n]) => ({ donnee, n }))
                .sort((a, b) => b.n - a.n || a.donnee.localeCompare(b.donnee, 'fr')) };
    });
    return { graine: derniere.graine, niveau, copies: derniere.copies, questions };
}
