// LE PARCOURS DE RÉVISION D'UN BILAN — « M'améliorer », et rien d'autre.
//
// RÉMY : « à la fin d'un parcours, lors du bilan envoyé à l'élève, il faut
// qu'il ait sur son écran un bouton M'améliorer où tu crées un parcours de
// révision, est ce clair ? » — oui.
//
// POURQUOI UN MODULE À PART DE `remediation.js`, QUI PORTE DÉJÀ LES TROIS
// AUTRES PORTES DE RÉVISION. Deux raisons, et la seconde a décidé :
//
//   · `remediation.js` importe `core/state.js`, qui a besoin d'un `document` :
//     il ne s'importe donc PAS dans node, et aucune épreuve ne pouvait lire
//     cette règle. Mesuré en le chargeant à la main depuis node : « document is
//     not defined ». Ici, rien que le catalogue et `makeStep` ;
//   · et le BILAN de l'élève n'a plus à charger tout le modèle de maîtrise
//     pour savoir s'il doit afficher un bouton.
//
// `remediation.js` s'en sert et garde le lancement, qui monte un meneur.

import { makeStep } from './path.js';
import { exercisesForSkill, getExerciseById } from '../data/catalog.js';
// `generateurDeFiche` : pour savoir si un exercice sait s'écrire sur une
// feuille. Voir `exercicePourLaFeuille`.
import { aUneFichePapier, generateurDeFiche } from './registry.js';
import { MAX_NOTIONS, phraseDeReprise } from './reprise.js';

// COMBIEN D'ÉTAPES AU PLUS DANS UN PARCOURS DE RÉVISION. Huit questions ratées
// font huit étapes de deux questions : c'est déjà un quart d'heure, et au-delà
// l'élève ne révise plus, il recommence sa séance.
const AU_PLUS_DETAPES = 8;
// LE SEUIL D'UNE COMPÉTENCE À CONSOLIDER — le même que `ACQUIS` dans
// core/grading.js, qui décide déjà du mot « c'est acquis » sous la note. Deux
// seuils différents pour la même idée feraient dire au bilan « c'est acquis »
// au-dessus d'un bouton qui propose de le retravailler.
const A_CONSOLIDER = 0.8;
// Et sous ce nombre de questions, un taux ne veut rien dire : une compétence
// vue une seule fois n'est ni acquise ni perdue.
const ASSEZ_DE_QUESTIONS = 2;

/**
 * LE BILAN REPART AVEC LES RÉGLAGES DU PROFESSEUR — remarque 253.
 *
 * MESURÉ sur un parcours ouvert par un lien, « Additions Mystères » avec des
 * nombres choisis par le professeur : l'élève ratait trois questions, et
 * « M'améliorer » lui ouvrait l'exercice du CATALOGUE, sans aucun réglage. Rémy passe son temps à choisir
 * des marches et des nombres ; la révision les jetait.
 *
 * Le journal ne garde pas les réglages (il voyage jusqu'au serveur, et il
 * doit rester léger). Le parcours, lui, les a : on les lui prend, étape par
 * étape, au moment où le bilan s'affiche.
 *
 * @param {object} bilan tel que `gradeRun` le rend
 * @param {Array}  steps les étapes du parcours, `overrides` compris
 */
export function avecLesReglages(bilan, steps) {
    if (!bilan) return bilan;
    const reglages = {};
    for (const s of (steps || [])) {
        if (s && s.stepId && s.overrides && Object.keys(s.overrides).length) {
            reglages[s.stepId] = s.overrides;
        }
    }
    bilan.reglages = reglages;
    return bilan;
}

/**
 * OÙ UNE QUESTION SE RETRAVAILLE : l'exercice, ses réglages, son rejeu.
 *
 * UNE QUESTION D'AUTOMATISMES SE RETRAVAILLE DANS SON EXERCICE D'ORIGINE.
 * Mesuré (`tools/tmp/essaiAmeliorer.mjs`) : sans cela, la révision d'une
 * épreuve ouvrait une NOUVELLE mini-épreuve au hasard, de niveau 3e par
 * défaut — pour « … × 3 = 15 » raté en 6e, autre chose que « Facteur
 * Manquant ». On y rejoue la question exacte (`rejeu` : sa graine, son rang, sa
 * série), puis une semblable, avec les indices et le robot de l'exercice.
 *
 * TOUTES LES AUTRES se retravaillent avec les réglages de leur étape, au rang
 * où elles avaient été posées : un exercice à marches repose sinon une question
 * de la première.
 */
function lieuDe(q, bilan) {
    const origine = q.origine && q.origine.exerciseId && getExerciseById(q.origine.exerciseId) ? q.origine : null;
    if (origine) {
        const r = origine.rejeu || null;
        return {
            exerciseId: origine.exerciseId, reglages: (r && r.params) || {},
            seed: (r && r.seed) || q.seed || null,
            rejeu: r ? { index: r.index, total: r.total, preferredKind: 'numeric' } : null
        };
    }
    const exerciseId = exerciseForQuestion(q);
    // LES RÉGLAGES D'UNE ÉTAPE NE VONT QU'À SON EXERCICE : si l'exercice a
    // disparu et qu'on en prend un autre, les siens ne veulent rien dire.
    const memeExo = exerciseId && exerciseId === q.exerciseId;
    const p = memeExo && Array.isArray(q.place) ? q.place : null;
    return {
        exerciseId,
        reglages: (memeExo && bilan && bilan.reglages && bilan.reglages[q.stepId]) || {},
        seed: q.seed || null,
        rejeu: p ? { index: p[0], total: p[1] || null, suite: true } : null
    };
}

/**
 * LES ÉTAPES D'UN PARCOURS DE RÉVISION, TIRÉES D'UN BILAN.
 *
 * ── LA DEMANDE DE RÉMY, MOT POUR MOT ───────────────────────────────────────
 *
 * « à la fin d'un parcours, lors du bilan envoyé à l'élève, il faut qu'il ait
 * sur son écran un bouton M'améliorer où tu crées un parcours de révision, est
 * ce clair ? » — oui.
 *
 * ── DEUX SOURCES, ET IL FAUT LES DEUX ──────────────────────────────────────
 *
 * LES QUESTIONS RATÉES D'ABORD, à l'identique puis en variante : c'est la règle
 * de ce module depuis le début, et c'est la plus précise qu'on ait — on ne
 * révise pas « les fractions », on révise CETTE question-là, celle qu'on vient
 * de manquer.
 *
 * PUIS LES COMPÉTENCES QUI N'ONT PAS TENU, et c'est ce qui manquait. Un élève
 * peut finir une séance sans AUCUNE question définitivement ratée — il les a
 * toutes rattrapées au second essai — et sortir avec une compétence à 60 %. Le
 * bouton lui aurait répondu « rien à réviser », ce qui est faux et décourage
 * exactement celui qui venait demander. On prend alors les plus basses, un
 * exercice chacune, cinq questions : de quoi reprendre, pas de quoi refaire la
 * séance.
 *
 * ON NE PREND PAS DEUX FOIS LE MÊME EXERCICE : l'élève qui a raté deux
 * questions de la Pizzeria n'a pas besoin de deux étapes de Pizzeria — la
 * première porte déjà sa graine, et la seconde ne dirait que « encore ».
 *
 * @param {object} bilan tel que `gradeRun` le rend
 * @returns {Array} les étapes, dans l'ordre où l'élève les traversera
 */
export function etapesDAmelioration(bilan) {
    const steps = [];
    const vus = new Set();

    // ON RESTE DANS LES EXERCICES DE LA SÉANCE, et c'est une correction que la
    // sonde a imposée : la première version appelait `firstExerciseForSkill`
    // pour une compétence faible, et le parcours de révision d'une séance de
    // « la règle du signe » s'ouvrait sur « Priorités et relatifs » — un
    // exercice que Rémy n'avait pas mis dans sa séance, et qui demande plus
    // que ce qu'il venait de travailler. Le bilan sait sur quel exercice chaque
    // compétence a été vue : on le lui demande, et le catalogue ne sert plus
    // qu'en dernier recours.
    const parCompetenceVue = lieuxParCompetence(bilan);

    const parExo = new Map();
    const rejouer = (q) => {
        const lieu = lieuDe(q, bilan);
        if (!lieu.exerciseId || vus.has(lieu.exerciseId)) return;
        vus.add(lieu.exerciseId);
        parExo.set(lieu.exerciseId, steps.length);
        steps.push(makeStep(lieu.exerciseId, lieu.reglages, {
            nbItems: 2,        // la question ratée, puis une similaire
            threshold: 2,
            forceSeed: lieu.seed,
            rejeu: lieu.rejeu,
            titre: q.skillLabel || ''
        }));
    };
    for (const q of ((bilan && bilan.aRetravailler) || []).filter(x => x && !x.resolue)) {
        if (steps.length >= AU_PLUS_DETAPES) break;
        rejouer(q);
    }

    const faibles = ((bilan && bilan.parCompetence) || [])
        .filter(c => c && c.skillId && Number(c.questions) >= ASSEZ_DE_QUESTIONS
            && Number(c.taux) < A_CONSOLIDER)
        .slice()
        .sort((a, b) => a.taux - b.taux);
    for (const c of faibles) {
        if (steps.length >= AU_PLUS_DETAPES) break;
        const lieu = parCompetenceVue.get(c.skillId);
        const exoId = lieu ? lieu.exerciseId : firstExerciseForSkill(c.skillId);
        if (!exoId) continue;
        // L'EXERCICE Y EST DÉJÀ ? ON RALLONGE SON ÉTAPE PLUTÔT QUE D'EN AJOUTER
        // UNE SECONDE. Deux questions suffisent à vérifier qu'une question
        // ratée est comprise ; elles ne suffisent pas pour une compétence à
        // 60 %, et deux étapes du même exercice à la suite ne diraient que
        // « encore ».
        if (vus.has(exoId)) {
            const i = parExo.get(exoId);
            if (i !== undefined && steps[i].nbItems < 4) {
                steps[i].nbItems = 4;
                steps[i].threshold = 3;
            }
            continue;
        }
        vus.add(exoId);
        steps.push(makeStep(exoId, lieu ? lieu.reglages : {}, { nbItems: 5, threshold: 4, titre: c.label || '' }));
    }

    // ENFIN, LES QUESTIONS RATTRAPÉES AU SECOND ESSAI — remarque 253.
    //
    // MESURÉ : à 8 sur 10 du premier coup, le bilan écrivait « Quelques points
    // restent à consolider » et ne proposait RIEN pour le faire. On rejoue
    // alors les questions rattrapées : celles d'une compétence restée sous le
    // seuil, et toutes quand il n'y a rien d'autre. Un sans-faute ne propose
    // toujours rien.
    const rienDAutre = !steps.length;
    const sousLeSeuil = new Set(competencesATravailler(bilan).map(c => c.skillId));
    for (const q of ((bilan && bilan.aRetravailler) || []).filter(x => x && x.resolue)) {
        if (steps.length >= AU_PLUS_DETAPES) break;
        if (rienDAutre || sousLeSeuil.has(q.skillId)) rejouer(q);
    }
    return steps;
}

/** L'exercice où chaque compétence a été vue, avec ses réglages. */
function lieuxParCompetence(bilan) {
    const lieux = new Map();
    for (const q of ((bilan && bilan.aRetravailler) || [])) {
        if (!q || !q.skillId || lieux.has(q.skillId)) continue;
        // L'exercice OÙ ELLE A ÉTÉ VUE est, pour une question d'automatismes,
        // son exercice d'origine — pas l'épreuve, qui les porte toutes.
        const vu = (q.origine && q.origine.exerciseId) || q.exerciseId;
        if (vu && getExerciseById(vu)) lieux.set(q.skillId, lieuDe(q, bilan));
    }
    return lieux;
}

/**
 * CE QUI EST SU, ET CE QUI EST À TRAVAILLER — les deux listes du bilan.
 *
 * RÉMY : « l'élève peut quand même avoir un bilan, ses points forts, faibles
 * et même un poly pour travailler ou à nouveau des exercices pour qu'il puisse
 * s'améliorer ». Les trois — la liste affichée, « M'améliorer » et la feuille —
 * prennent le MÊME seuil : ce que l'écran dit « à travailler » est exactement
 * ce que les deux boutons font travailler.
 */
export const competencesATravailler = (bilan) => ((bilan && bilan.parCompetence) || [])
    .filter(c => c && c.skillId && Number(c.taux) < A_CONSOLIDER)
    .slice().sort((a, b) => (a.taux - b.taux) || (b.questions - a.questions));

export const competencesSues = (bilan) => ((bilan && bilan.parCompetence) || [])
    .filter(c => c && Number(c.taux) >= A_CONSOLIDER)
    .slice().sort((a, b) => (b.taux - a.taux) || (b.questions - a.questions));

/** L'exercice d'une compétence travaillée, tel que la séance l'avait réglé. */
export function exerciceVu(bilan, skillId) {
    const lieu = lieuxParCompetence(bilan).get(skillId);
    const exo = lieu && getExerciseById(lieu.exerciseId);
    return exo ? { ...exo, params: { ...(exo.params || {}), ...lieu.reglages } } : null;
}

// COMBIEN DE QUESTIONS PAR NOTION SUR LA FEUILLE DE L'ÉLÈVE, selon qu'il y a
// une, deux ou trois notions : de quoi remplir une page sans la dépasser. À huit
// calculs pour une seule notion, elle était aux trois quarts blanche — regardé.
// Un exercice à DESSINS (un repère, une figure) prend plus de place.
const QUESTIONS_ECRITES = [0, 15, 9, 6];
const DESSINS = [0, 4, 3, 2];
const combienDe = (exerciseId, notions) => {
    const g = generateurDeFiche(getExerciseById(exerciseId));
    return (g && g.ecrit ? QUESTIONS_ECRITES : DESSINS)[notions];
};

/**
 * LA FEUILLE À IMPRIMER D'UN ÉLÈVE, TIRÉE DE SON BILAN — remarque 253.
 *
 * C'EST LA FEUILLE DE REPRISE DU PROFESSEUR (core/reprise.js), pour un seul
 * élève et sans serveur : le bilan est sur l'appareil, la feuille aussi. Un
 * élève venu par un code, sans compte, y a donc droit comme les autres.
 *
 * AVEC L'EXERCICE DE LA SÉANCE ET SES RÉGLAGES quand il sait s'imprimer ;
 * sinon, un exercice de la même notion qui sait le faire. Une notion sans
 * exercice imprimable sort de la feuille, et de ce qu'elle annonce.
 *
 * @returns {object|null} `null` quand il n'y a rien à imprimer : pas de bouton.
 */
export function feuillePourSAmeliorer(bilan) {
    const lieux = lieuxParCompetence(bilan);
    let liste = competencesATravailler(bilan);
    // RIEN SOUS LE SEUIL, mais des questions rattrapées : leurs notions.
    if (!liste.length) {
        const vues = new Set(((bilan && bilan.aRetravailler) || []).map(q => q && q.skillId));
        liste = ((bilan && bilan.parCompetence) || []).filter(c => c && vues.has(c.skillId));
    }
    const pris = new Set();
    const notions = [];
    for (const c of liste) {
        const lieu = lieux.get(c.skillId);
        let exerciseId = null, reglages = {};
        if (lieu && aUneFichePapier(getExerciseById(lieu.exerciseId)) && !pris.has(lieu.exerciseId)) {
            ({ exerciseId, reglages } = lieu);
        } else {
            const autre = exercicePourLaFeuille(c.skillId);
            if (autre && !pris.has(autre)) exerciseId = autre;
        }
        if (!exerciseId) continue;
        pris.add(exerciseId);
        notions.push({ skillId: c.skillId, nom: c.label, taux: c.taux, exerciseId, reglages });
    }
    if (!notions.length) return null;
    const gardees = notions.slice(0, MAX_NOTIONS);
    const autres = liste.length - gardees.length;
    // CE QU'ON SAIT DU RESTE : rien, si aucune autre notion n'a tenu.
    const resteAcquis = competencesSues(bilan).length > 0;
    return {
        nom: 'Ma feuille pour m\'améliorer',
        titreCorrige: 'Corrigé — à regarder après avoir cherché',
        eleveId: null, eleve: '', cours: true, pagesMax: 2, autres, resteAcquis,
        notions: gardees,
        erreur: erreurDuBilan(bilan, gardees),
        phrase: phraseDeReprise(gardees, { autres, resteAcquis }),
        steps: gardees.map(n => ({
            exerciseId: n.exerciseId, overrides: n.reglages, notion: n.nom,
            nbItems: combienDe(n.exerciseId, gardees.length)
        }))
    };
}

/** LA question à rappeler sur la feuille : la première ratée d'une notion reprise. */
function erreurDuBilan(bilan, notions) {
    const de = new Set(notions.map(n => n.skillId));
    const q = ((bilan && bilan.aRetravailler) || [])
        .find(x => x && de.has(x.skillId) && x.questionText && x.donne != null && x.attendu != null);
    return q ? { skillId: q.skillId, question: q.questionText, donne: q.donne, attendu: q.attendu,
        fois: 1, meprise: q.diagnostic || '' } : null;
}

/**
 * Y A-T-IL QUELQUE CHOSE À AMÉLIORER ? — ce qui décide si le bouton paraît.
 *
 * UN « M'AMÉLIORER » SOUS UN BILAN PARFAIT NE DIT PAS « bravo », il dit « ce
 * n'était pas encore assez ». C'est le même raisonnement que `peutRefaire` dans
 * core/runner.js, et il vaut ici pour la même raison.
 */
export function ilYAQuoiAmeliorer(bilan) {
    return etapesDAmelioration(bilan).length;
}

// --- Quel exercice pour quoi ------------------------------------------------
//
// CES DEUX-LÀ VIVENT ICI PARCE QU'ILS NE DEMANDENT QUE LE CATALOGUE, et qu'ils
// servent des deux côtés. Ils étaient dans `remediation.js` ; les RECOPIER
// aurait été la quatrième occurrence d'une règle écrite deux fois dans ce dépôt
// — voir `docs/frictions.md`. On les déplace, et `remediation.js` les importe.

export function firstExerciseForSkill(skillId) {
    if (!skillId) return null;
    const list = exercisesForSkill(skillId).filter(e => !e.professeurSeul);
    if (!list.length) return null;
    // On privilégie un exercice non chronométré : en remédiation, la pression
    // temporelle nuit à la compréhension.
    const calm = list.find(e => !(e.params && e.params.timeLimit));
    return (calm || list[0]).id;
}

/**
 * L'EXERCICE QUI TRAVAILLE CETTE NOTION **ET QUI SAIT S'IMPRIMER**.
 *
 * `firstExerciseForSkill` rend le premier venu, et c'est le bon choix à
 * l'écran. Sur une FEUILLE, il se trompe une fois sur deux : MESURÉ sur la
 * fiche de reprise de Louis, « Aire d'un rectangle » donnait `calc-arpenteurs`
 * — un jeu d'écran, sans version papier. La feuille annonçait deux notions en
 * tête et n'en portait qu'une : l'élève lisait qu'il devait reprendre l'aire,
 * et ne trouvait nulle part où le faire.
 *
 * DEUX FAÇONS DE S'IMPRIMER, dans cet ordre : un générateur ÉCRIT (des
 * questions en lignes), ou un `printable` (un dessin, une grille). On préfère
 * l'écrit — il tient en moins de place, donc trois notions entrent sur une
 * page — et l'on prend la grille quand c'est tout ce qu'il y a : `mes-aire`
 * est une grille, et c'est une bonne feuille d'aire.
 *
 * Rend `null` quand aucun exercice de cette notion ne s'imprime. L'appelant
 * doit alors retirer la notion de ce qu'il annonce — et non imprimer un trou.
 */
export function exercicePourLaFeuille(skillId) {
    if (!skillId) return null;
    const list = exercisesForSkill(skillId) || [];
    if (!list.length) return null;
    const calmes = list.filter(e => !(e.params && e.params.timeLimit));
    const ou = calmes.length ? calmes : list;
    const ecrit = ou.find(e => {
        const g = generateurDeFiche(e);
        return g && g.ecrit;
    });
    if (ecrit) return ecrit.id;
    const grille = ou.find(e => e.printable);
    return grille ? grille.id : null;
}

export function exerciseForQuestion(q) {
    // LE QCM DU PROFESSEUR NE SE REJOUE PAS ICI : ses questions vivent dans sa
    // séance, corrigées au serveur. Rouvert seul, il n'aurait rien à poser.
    const exo = q.exerciseId && getExerciseById(q.exerciseId);
    if (exo && !exo.professeurSeul) return q.exerciseId;
    return firstExerciseForSkill(q.skillId);
}
