// Notation : fonction pure (run, policy) -> bilan.
//
// Rien de tout cela n'est stocké. La note est recalculée à partir des
// tentatives du journal, ce qui a trois conséquences utiles :
//  - modifier un barème régénère les notes des runs passés, sans migration ;
//  - le serveur PHP recalcule la même note à partir des mêmes événements et
//    n'a donc jamais à faire confiance à une note envoyée par le navigateur ;
//  - la fonction se teste sans navigateur (voir tests/grading.test.mjs).
//
// Le bilan par compétence est volontairement mis au même niveau que la note :
// dans un outil didactique, « 12/20 » dit moins que « tables de 7 et 8 non
// acquises, priorités acquises ».

import { resolvePolicy, MODES } from './policy.js';
import { LEVELS, levelFor } from './mastery.js';
import { skillLabel } from '../data/skills.js';

/**
 * Au-delà de cinq minutes sur une seule question, ce n'est plus du travail :
 * c'est un onglet resté ouvert. On plafonne pour que le temps de séance reste
 * une information et non le reflet des allées et venues de l'élève.
 */
export const PAUSE_MAX_MS = 5 * 60 * 1000;

/**
 * @param {Object} run - sortie de projections.computeRuns()
 * @param {Object} [policyOverride]
 * @returns {Object} bilan complet
 */
export function gradeRun(run, policyOverride = null) {
    const policy = resolvePolicy(policyOverride || (run && run.policy) || null);
    const attempts = (run && run.attempts) || [];
    const grading = policy.grading;
    const rule = (grading && grading.rule) || 'firstTry';

    // Une question = un itemSeed (ou, à défaut, son énoncé). Plusieurs
    // tentatives sur le même item ne comptent que pour une question.
    const items = new Map();
    for (const a of attempts) {
        // UNE QUESTION DE QCM NEUTRALISÉE SORT DU BARÈME (remarque 101, lot 3) :
        // ni juste ni fausse, elle n'existe plus pour la note. Le serveur fait
        // de même en rejugeant (`rejugeurQcm`, api/index.php).
        if (a.qcm && a.qcm.neutralisee) continue;
        const key = a.itemSeed || `${a.stepId || ''}|${a.questionText || ''}`;
        if (!items.has(key)) {
            items.set(key, {
                key, stepId: a.stepId || null, skillId: a.skillId || null,
                itemSeed: a.itemSeed || null, exerciseId: a.exerciseId || null,
                // UNE QUESTION D'AUTOMATISMES SAIT D'OÙ ELLE VIENT : son
                // exercice d'origine et son rejeu. C'est là qu'on la retravaille.
                origine: (a.automatisme && a.automatisme.exercice)
                    ? { exerciseId: a.automatisme.exercice, rejeu: a.automatisme.rejeu || null } : null,
                // SA PLACE DANS LA SÉRIE, [rang, total] : il en faut une pour
                // reposer la même question quand l'exercice a des marches.
                place: Array.isArray(a.place) ? a.place : null,
                questionText: a.questionText || '', expected: a.expected,
                tries: 0, hintsUsed: 0, solved: false, firstTry: false,
                msElapsed: 0, given: a.given, misconception: null,
                // Une question ne devient « morceau » que si TOUTES ses
                // tentatives le sont : la première décide, une suivante qui ne
                // le serait pas la fait redevenir une vraie question.
                partiel: true
            });
        }
        const it = items.get(key);
        if (!a.partiel) it.partiel = false;
        // UNE QUESTION DE QCM DU PROFESSEUR porte le crédit que le SERVEUR a
        // donné en corrigeant la copie : partiel s'il y a plusieurs bonnes
        // réponses, négatif si les fautes coûtent. Le serveur, lui, le rejuge
        // sur la copie qu'il a gardée (api/lib/grading.php, docs/qcm.md).
        if (a.qcm && a.qcm.id) {
            it.qcm = { id: String(a.qcm.id), rang: Number(a.qcm.rang) || 0 };
            it.creditDit = Number.isFinite(Number(a.credit)) ? Number(a.credit) : (a.correct ? 1 : 0);
        }
        it.tries++;
        it.hintsUsed = Math.max(it.hintsUsed, a.hintsUsed || 0);
        // `msElapsed` est un INTERVALLE — le temps écoulé depuis la tentative
        // précédente — et les intervalles s'additionnent. Il est en plus borné
        // : un onglet laissé ouvert pendant la récréation ne doit pas gonfler
        // le temps de la séance de vingt minutes de rien du tout.
        it.msElapsed += Math.min(Math.max(0, a.msElapsed || 0), PAUSE_MAX_MS);
        if (a.correct) {
            it.solved = true;
            if ((a.attemptIndex || 0) === 0) it.firstTry = true;
        } else {
            it.given = a.given;
            if (a.misconception) it.misconception = a.misconception;
        }
    }
    // --- CE QUI EST UNE QUESTION, ET CE QUI N'EN EST QU'UN MORCEAU -----------
    //
    // RÉMY : « comment juges-tu un exercice comme l'organigramme des
    // quadrilatères en mode évaluation ? »
    //
    // `partiel` veut dire, depuis toujours : « cette tentative compte aux
    // statistiques et au carnet d'erreurs, mais ce n'est pas une question de la
    // série » — un chiffre posé dans une multiplication, un codage de
    // l'organigramme. `runner.js` l'écartait bien de son compteur. LE BARÈME,
    // LUI, NE LE SAVAIT PAS : l'élève lisait « 1 organigramme » en haut et sa
    // note se calculait sur les onze morceaux qu'il avait traversés — un
    // nombre qui changeait avec ses erreurs, puisqu'un morceau non tenté ne
    // produit aucune tentative.
    //
    // La note compte donc les QUESTIONS. Les morceaux, eux, restent entiers là
    // où ils valent quelque chose : le bilan par compétence et le carnet
    // d'erreurs, qui n'ont que faire d'un découpage en questions et pour
    // lesquels « il a raté le codage du losange » est précisément ce qu'on
    // veut savoir.
    const tousLesItems = [...items.values()];

    // UN JEU DE RÉCOMPENSE NE SE NOTE PAS — ET NE SE COMPTE PAS NON PLUS.
    // L'étape bonus était écartée de la note mais restait dans le total :
    // l'élève lisait « 5 questions » au-dessus d'une note calculée sur 2
    // (balayage de décembre, ligne B1). Le plan de départ le dit aussi, pour
    // un jeu commencé mais pas fini.
    const plan = (run && Array.isArray(run.plan)) ? run.plan : [];
    const estBonus = (stepId) => (run.steps || []).some(s => s.stepId === stepId && s.bonus)
        || plan.some(e => e.stepId === stepId && e.bonus);
    const itemList = tousLesItems.filter(it => !it.partiel && !estBonus(it.stepId));

    // --- LES QUESTIONS QUE LA SONNERIE A EMPÊCHÉ DE POSER -------------------
    //
    // RÉMY, à la question « une question prévue et jamais posée compte-t-elle
    // 0 ? » : « oui ». Une interrogation de vingt questions arrêtée après deux
    // justes donnait 20/20 (balayage de décembre, ligne B3) : la note se
    // calculait sur ce qui avait été fait, pas sur ce qui était demandé.
    //
    // EN ÉVALUATION SEULEMENT : un entraînement n'a pas de note à défendre.
    // Et seulement d'après un plan qui dit QUELLES étapes comptent (`compte`) :
    // les runs écrits avant ce champ gardent leur note, plutôt que de compter
    // à zéro un jeu bonus ou un mot du professeur.
    if (policy.mode === MODES.EVALUATION) {
        for (const e of plan) {
            if (e.compte !== true) continue;
            const posees = itemList.filter(it => (it.stepId || '_') === e.stepId).length;
            for (let i = posees; i < (Number(e.questions) || 0); i++) {
                itemList.push({
                    key: `${e.stepId}#jamais${i}`, stepId: e.stepId, skillId: null,
                    questionText: '', tries: 0, hintsUsed: 0, solved: false, firstTry: false,
                    msElapsed: 0, partiel: false, jamaisPosee: true
                });
            }
        }
    }

    // --- Crédit par question, selon la règle du barème ---
    const creditOf = (it) => {
        if (it.qcm) return it.creditDit;
        if (!it.solved) return 0;
        switch (rule) {
            case 'ratio':
                return 1; // résolue = acquise, quel que soit le nombre d'essais
            case 'ponderee': {
                const pen = grading.penalties || {};
                const retry = Math.max(0, (it.tries - 1)) * (pen.retry || 0);
                const hint = (it.hintsUsed || 0) * (pen.hint || 0);
                return Math.max(0, 1 - retry - hint);
            }
            case 'firstTry':
            default:
                return it.firstTry && it.hintsUsed === 0 ? 1 : 0;
        }
    };

    // --- Agrégation par étape, avec pondération ---
    // Le poids d'une étape vient du barème s'il est déclaré, sinon de l'étape
    // elle-même, sinon 1 (toutes les étapes comptent pareil).
    const declaredWeights = (grading && grading.stepWeights) || {};

    const parEtape = [];
    const byStep = new Map();
    for (const it of itemList) {
        const sid = it.stepId || '_';
        if (!byStep.has(sid)) byStep.set(sid, []);
        byStep.get(sid).push(it);
    }
    for (const [stepId, list] of byStep) {
        const credit = list.reduce((s, it) => s + creditOf(it), 0);
        const stepInfo = (run.steps || []).find(s => s.stepId === stepId);
        const prevue = plan.find(e => e.stepId === stepId);
        // UN JEU DE RÉCOMPENSE NE SE NOTE PAS. Il est là pour être joué, et
        // les points qu'on y marque n'ont rien à voir avec ce qu'on a compris :
        // les compter reviendrait à noter le plaisir. (Il est déjà hors de
        // `itemList` ; la ligne reste pour les runs d'avant le plan.)
        if (stepInfo && stepInfo.bonus) continue;
        parEtape.push({
            stepId,
            title: (stepInfo && stepInfo.title) || (prevue && prevue.titre) || '',
            weight: declaredWeights[stepId] || (stepInfo && stepInfo.weight) || 1,
            questions: list.length,
            reussies: list.filter(it => it.solved).length,
            premierEssai: list.filter(it => it.firstTry).length,
            credit,
            ratio: list.length ? credit / list.length : 0
        });
    }

    const totalWeight = parEtape.reduce((s, e) => s + e.weight, 0) || 1;
    const ratioPondere = parEtape.reduce((s, e) => s + e.weight * e.ratio, 0) / totalWeight;

    // --- Bilan par compétence ---
    const bySkill = new Map();
    for (const it of tousLesItems) {
        if (!it.skillId) continue;
        if (!bySkill.has(it.skillId)) {
            bySkill.set(it.skillId, { skillId: it.skillId, label: skillLabel(it.skillId), questions: 0, credit: 0, reussies: 0, premierEssai: 0 });
        }
        const s = bySkill.get(it.skillId);
        s.questions++;
        s.credit += creditOf(it);
        if (it.solved) s.reussies++;
        if (it.firstTry) s.premierEssai++;
    }
    const parCompetence = [...bySkill.values()].map(s => {
        const taux = s.questions ? s.credit / s.questions : 0;
        return { ...s, taux, niveau: levelFor(taux) };
    }).sort((a, b) => a.taux - b.taux);

    // --- Note ---
    //
    // TROIS RÉGIMES, et ils ne se ressemblent pas (voir NOTES dans policy.js) :
    // la note s'affiche, ou bien elle est calculée pour le professeur SANS être
    // montrée à l'élève, ou bien on ne note pas du tout. Rémy : « à la fin on a
    // une option pour donner la note ou non ».
    //
    // Le calcul se fait dans les deux premiers cas — un bilan de classe sans
    // note serait inutilisable —, et c'est `noteCachee` qui dit à l'interface
    // de la taire. Ne pas la calculer du tout serait perdre l'information sans
    // rien gagner.
    const regimeNote = (grading && grading.note) || 'affichee';
    let note = null, sur = null;
    if (grading && grading.scale && regimeNote !== 'aucune') {
        sur = grading.scale;
        const brut = ratioPondere * sur;
        const pas = grading.arrondi || 0.5;
        note = Math.round(brut / pas) * pas;
        note = Math.max(0, Math.min(sur, Number(note.toFixed(2))));
    }

    const totalQuestions = itemList.length;
    const totalReussies = itemList.filter(it => it.solved).length;
    const tempsTotal = Math.round(itemList.reduce((s, it) => s + it.msElapsed, 0) / 1000);
    const jamaisPosees = itemList.filter(it => it.jamaisPosee).length;

    return {
        // Détail du calcul, pour pouvoir montrer à l'élève (et au professeur)
        // d'où sort la note plutôt que de la présenter comme un verdict.
        calcul: buildCalcul({ grading, rule, parEtape, totalWeight, ratioPondere, note, sur }),
        // Le professeur décide si l'élève voit le détail (activé par défaut :
        // une note dont on ignore l'origine n'apprend rien).
        // Et le détail du calcul suit la note : montrer d'où sort un nombre
        // qu'on ne montre pas n'aurait pas de sens.
        afficherCalcul: !!grading && grading.showCalculation !== false && regimeNote === 'affichee',
        runId: run ? run.runId : null,
        // QUAND IL A FINI, et non quand on rouvre le bilan : le résultat montré
        // au professeur porte cette date (core/resultat.js).
        finiLe: (run && run.finishedAt) || null,
        pathId: run ? run.pathId : null,
        pathName: run ? run.pathName : '',
        mode: policy.mode,
        note, sur,
        // L'élève ne verra pas cette note : elle n'est là que pour le
        // professeur et le bilan de classe.
        noteCachee: regimeNote === 'enregistree',
        regle: (grading && grading.rule) || null,
        ratio: totalQuestions ? totalReussies / totalQuestions : 0,
        ratioPondere,
        totalQuestions,
        totalReussies,
        premierEssai: itemList.filter(it => it.firstTry).length,
        aidesUtilisees: itemList.reduce((s, it) => s + it.hintsUsed, 0),
        tempsTotal,
        // Combien de questions la sonnerie a empêché de poser : comptées 0,
        // et dites, pour que la note s'explique.
        jamaisPosees,
        tempsMoyenParQuestion: (totalQuestions - jamaisPosees)
            ? Math.round(tempsTotal / (totalQuestions - jamaisPosees)) : 0,
        parEtape,
        parCompetence,
        // Les questions ratées, avec leur diagnostic : c'est la partie que
        // le professeur lit en premier.
        //
        // ELLE PREND LES MORCEAUX AUSSI, et c'est là qu'ils valent le plus :
        // « il a raté le codage du losange » ou « il s'est trompé de retenue à
        // la dizaine » est exactement ce qu'on veut lire. La note les écarte
        // parce qu'elle compte des questions ; le carnet les garde parce qu'il
        // cherche l'erreur, pas le compte. C'est ce que `partiel` promet depuis
        // le début : « aux statistiques et au carnet d'erreurs ».
        aRetravailler: tousLesItems
            .filter(it => !it.solved || !it.firstTry)
            .map(it => ({
                questionText: it.questionText,
                attendu: it.expected,
                donne: it.given,
                skillId: it.skillId,
                skillLabel: it.skillId ? skillLabel(it.skillId) : '',
                diagnostic: it.misconception,
                essais: it.tries,
                resolue: it.solved,
                // De quoi régénérer exactement la question pour la rejouer.
                seed: it.itemSeed,
                exerciseId: it.exerciseId,
                // L'ÉTAPE D'OÙ ELLE VIENT : c'est elle qui porte les réglages
                // du professeur (voir `avecLesReglages`, core/amelioration.js).
                stepId: it.stepId,
                place: it.place,
                origine: it.origine || null
            }))
    };
}

const REGLE_LABELS = {
    firstTry: 'Une question rapporte 1 point si elle est réussie du premier coup, sans indice. Sinon 0.',
    ratio: 'Une question rapporte 1 point dès qu\'elle est résolue, quel que soit le nombre d\'essais.',
    ponderee: 'Une question rapporte 1 point, diminué à chaque essai supplémentaire et à chaque indice utilisé.'
};

/**
 * Construit le détail du calcul de la note, étape par étape.
 * Séparé de gradeRun pour rester lisible, et pur comme le reste.
 */
function buildCalcul({ grading, rule, parEtape, totalWeight, ratioPondere, note, sur }) {
    if (!grading || !grading.scale) return null;

    const lignes = parEtape.map(e => ({
        stepId: e.stepId,
        titre: e.title || 'Activité',
        questions: e.questions,
        credit: arrondi2(e.credit),
        ratio: arrondi2(e.ratio),
        poids: e.weight,
        contribution: arrondi2(e.weight * e.ratio)
    }));

    const sommeContributions = arrondi2(lignes.reduce((s, l) => s + l.contribution, 0));
    const pondere = arrondi2(ratioPondere);

    return {
        regle: rule,
        regleLabel: REGLE_LABELS[rule] || REGLE_LABELS.firstTry,
        penalites: rule === 'ponderee' ? (grading.penalties || {}) : null,
        lignes,
        totalPoids: totalWeight,
        sommeContributions,
        ratioPondere: pondere,
        pourcentage: Math.round(pondere * 100),
        sur,
        arrondi: grading.arrondi || 0.5,
        note,
        // Écrit tel qu'on l'écrirait au tableau.
        formule: `(${sommeContributions} ÷ ${totalWeight}) × ${sur} = ${arrondi2(pondere * sur)}`,
        formuleArrondie: `arrondi au ${formatPas(grading.arrondi || 0.5)} → ${note}/${sur}`,
        pluriEtapes: lignes.length > 1
    };
}

function arrondi2(n) {
    return Math.round(n * 100) / 100;
}

function formatPas(pas) {
    if (pas === 0.5) return 'demi-point';
    if (pas === 1) return 'point entier';
    if (pas === 0.25) return 'quart de point';
    return `${pas} point`;
}

/** Appréciation textuelle, pour l'élève comme pour le bulletin. */
export function appreciation(bilan) {
    const r = bilan.ratioPondere;
    if (r >= 0.9) return 'Maîtrise solide. Tu peux passer à la suite.';
    if (r >= 0.7) return 'Objectif atteint. Quelques points restent à consolider.';
    if (r >= 0.5) return 'En cours d\'acquisition : reprends les questions ratées.';
    return 'Notion à retravailler. Refais les exercices d\'entraînement avant l\'évaluation.';
}

// ── CE QUI A ÉTÉ BIEN, ET CE QUI RESTE À RETRAVAILLER ───────────────────────
//
// RÉMY : « est ce que dans le bilan pour l'élève à la fin de l'épreuve, tu
// pourrais en une phrase lui dire ce qui a été bien et ce qui doit être
// retravaillé ».
//
// `appreciation` ci-dessus dit le NIVEAU — « Objectif atteint », « En cours
// d'acquisition » —, et c'est une information juste mais sans adresse : elle
// serait la même pour un élève qui tient les priorités et bute sur les signes
// que pour celui qui fait exactement l'inverse. Le bilan par compétence, lui,
// porte le détail — mais sous forme de quatre barres colorées qu'un élève de
// cinquième ne lit pas en sortant d'une évaluation.
//
// LA PHRASE NOMME DONC LES NOTIONS. C'est tout ce qu'elle fait de plus, et
// c'est tout ce qui manquait.
//
// ── TROIS REFUS, ET CHACUN ÉVITE UN MENSONGE ────────────────────────────────
//
// UNE QUESTION N'EST PAS UNE PREUVE. Une compétence vue une seule fois ne dit
// rien : juste du premier coup par chance, ou ratée sur une étourderie. On en
// exige deux avant de prononcer un verdict sur elle.
//
// ON NE FÉLICITE PAS À MOITIÉ. « C'est acquis » se dit à partir de 80 %, pas
// du meilleur score de la liste : sur un bilan entièrement raté, nommer « le
// moins mauvais » comme une réussite est le genre d'encouragement qui apprend
// à ne pas croire l'écran.
//
// ET QUAND IL N'Y A RIEN DE NET À DIRE, ON NE DIT RIEN. Un bilan où tout est
// entre 50 et 80 % n'a ni réussite franche ni trou franc : la phrase rend ''
// et l'appréciation globale suffit. Une phrase qui parle toujours finit par ne
// plus rien vouloir dire.
//
// ── POURQUOI CETTE FORME ────────────────────────────────────────────────────
//
// « Additionner des entiers : c'est acquis. » — la notion d'abord, le verdict
// après les deux points. Les intitulés de compétences n'ont ni genre ni
// nombre prévisibles (« Sudoku », « Sens de la multiplication », « Diviser
// (quotient exact) ») : toute tournure qui les accorde finit par écrire
// « Sudoku sont acquises ». Celle-ci n'accorde rien.

/** Il en faut deux pour qu'une compétence ait dit quelque chose. */
const ASSEZ_DE_QUESTIONS = 2;
/** Au-dessus, c'est acquis. En dessous de l'autre, c'est à reprendre. */
const ACQUIS = 0.8;
const A_REPRENDRE = 0.5;
/** Deux notions au plus de chaque côté : au-delà, ce n'est plus une phrase. */
const AU_PLUS = 2;

/**
 * UNE PHRASE QUI NOMME, ou rien.
 *
 * @param {Object} bilan celui de `gradeRun`
 * @returns {string} la phrase, ou '' quand il n'y a rien de net à dire
 */
export function ceQuiVaEtCeQuiReste(bilan) {
    const liste = ((bilan && bilan.parCompetence) || [])
        .filter(c => c && c.label && Number(c.questions) >= ASSEZ_DE_QUESTIONS);
    if (!liste.length) return '';

    const bien = liste.filter(c => c.taux >= ACQUIS)
        .sort((a, b) => b.taux - a.taux).slice(0, AU_PLUS);
    const reste = liste.filter(c => c.taux < A_REPRENDRE)
        .sort((a, b) => a.taux - b.taux).slice(0, AU_PLUS);

    // PAS DE SORTIE ANTICIPÉE ICI, et c'est `epreuveTombe.mjs` qui l'a dit :
    // j'avais écrit « si rien des deux côtés, rendre '' », et l'épreuve passait
    // AVEC ET SANS cette ligne. Elle ne gardait rien — `bouts.join(' ')` rend
    // déjà la chaîne vide quand `bouts` est vide. Une ligne qui rassure sans
    // rien faire est pire qu'absente : la prochaine main la croira utile.
    const nommer = (cs) => cs.map(c => c.label).join(' et ');
    const bouts = [];
    if (bien.length) bouts.push(`${nommer(bien)} : c'est acquis.`);
    if (reste.length) bouts.push(`${nommer(reste)} : à retravailler.`);
    return bouts.join(' ');
}

/** Niveau global de compétence (NA / EC / A / E) pour un bilan. */
export function niveauGlobal(bilan) {
    return levelFor(bilan.ratioPondere) || LEVELS.NA;
}

/**
 * LE BARÈME, ÉTAPE PAR ÉTAPE — annoncé AVANT de composer.
 *
 * Rémy : « dans la carte parcours, on voit le barème de chaque exercice ».
 * C'est le pendant nécessaire de la note : on ne peut pas noter sans dire sur
 * quoi. Un élève qui sait qu'une étape pèse six points sur vingt sait où passer
 * son temps — et c'est une compétence de devoir, pas une faveur.
 *
 * Le poids d'une étape est celui que le professeur lui a donné (`weight`,
 * 1 par défaut) ; les points en découlent par simple proportion. Les jeux de
 * récompense sont hors barème, comme ils sont hors note.
 *
 * @param {Array} steps   - étapes hydratées du parcours
 * @param {Object} policy - politique du parcours
 * @returns {Map<string, number>|null} stepId → points, ou null si non noté
 */
export function baremeParEtape(steps, policy) {
    const p = resolvePolicy(policy);
    const g = p.grading;
    if (!g || !g.scale || (g.note || 'affichee') === 'aucune') return null;
    const comptees = (steps || []).filter(s => !s.bonus);
    const total = comptees.reduce((s, e) => s + (e.weight || 1), 0);
    if (!total) return null;
    const bareme = new Map();
    comptees.forEach(e => {
        const pts = (g.scale * (e.weight || 1)) / total;
        // Au dixième de point : « 6,7 / 20 » se lit, « 6,666666 » non.
        bareme.set(e.stepId, Math.round(pts * 10) / 10);
    });
    return bareme;
}

/** « 6,5 pts » — l'écriture française, et le pluriel qui va avec. */
export function direBareme(points) {
    const n = String(Math.round(points * 10) / 10).replace('.', ',');
    return `${n} pt${points >= 2 ? 's' : ''}`;
}
