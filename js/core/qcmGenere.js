// GÉNÉRER UN QCM — le logiciel compose, le professeur relit.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 103 : « Le logiciel pourrait même générer de questions
// non ? », puis « 1,2,3 » sur les trois pistes. La première : un QCM entier
// en un geste — un niveau, des thèmes, un nombre de questions.
//
// LE LOGICIEL NE FABRIQUE RIEN QU'IL N'AIT DÉJÀ : il tire des questions des
// exercices du catalogue, avec leurs leurres et leurs « pourquoi », et les FIGE
// (voir `questionDepuisItem`, core/qcm.js). Ce sont donc des questions qu'on a
// déjà vues tourner chez les élèves, pas des questions inventées.
//
// LES THÈMES SONT CEUX DU PROFESSEUR quand il en a : ses chapitres (data/
// chapitres.js) en 6e, 5e et 4e. Ailleurs — la 3e, la 2nde —, les
// sous-domaines du catalogue, faute de mieux.
//
// CHAQUE QUESTION GARDE SON ORIGINE — l'exercice, et le rang auquel elle a
// été tirée. C'est ce qui permet au sujet B imprimé de reprendre la MÊME
// question avec d'autres nombres (piste 3, voir `autreVersion`).
//
// LE MÊME NOMBRE DE PROPOSITIONS PARTOUT (remarques 105 et 106) : chaque
// fonction qui tire prend les réglages du QCM (`{ propositions, plusieurs }`)
// et ne rend que des questions qui s'y plient — voir `auNombreDePropositions`.
// Sans réglages, elle rend la question comme l'exercice la donne.
//
// Sans DOM : il se teste sous Node, une fois les générateurs enregistrés.

import { getGenerator } from './registry.js';
import { makeRng } from './ids.js';
import { texteDeChoix } from './apercuChoix.js';
import { questionDepuisItem, signatureDe, auNombreDePropositions, plusieursBonnes } from './qcm.js';
import { lireLeCalcul } from './qcmLeurres.js';
import { chapitresDuNiveau, exercicesDuChapitre } from './chapitres.js';

/** Le nombre de rangs d'où l'on tire : de quoi parcourir toutes les marches d'un exercice. */
export const RANGS = 40;

/** Une graine entière tirée d'un texte (FNV-1a). */
function graineDe(texte) {
    let h = 2166136261;
    for (const c of String(texte)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
}

/**
 * TIRER UNE QUESTION D'UN EXERCICE, au rang `index`, avec la graine `graine`.
 * Le rang choisit la MARCHE (`marcheAuRang`), la graine choisit les nombres :
 * même rang, autre graine, c'est la même question avec d'autres nombres.
 *
 * @param {{propositions: number, plusieurs: boolean}|null} reglages  ceux du QCM
 * @returns {{question?: object, raison?: string}}
 */
export function tirerUneQuestion(exo, index, graine, reglages = null) {
    const gen = exo && exo.generatorId ? getGenerator(exo.generatorId) : null;
    if (!gen) return { raison: 'saisie' };
    let item;
    try {
        item = gen.generate({ ...(exo.params || {}), reponse: 'choix' },
            { rng: makeRng(String(graine)), index, total: RANGS });
    } catch (e) {
        return { raison: 'saisie' };
    }
    const r = questionDepuisItem(item, texteDeChoix);
    if (!r.question) return r;
    if (reglages) {
        const q = auNombreDePropositions(r.question, reglages.propositions,
            { plusieurs: reglages.plusieurs, lu: lireLeCalcul(r.question.texte) });
        if (!q) return { raison: !reglages.plusieurs && plusieursBonnes(r.question) ? 'plusieurs' : 'propositions' };
        r.question = q;
    }
    r.question.origine = { exo: exo.id, index, total: RANGS };
    return r;
}

/** La clé des réglages qui comptent pour tirer : deux QCM aux mêmes réglages tirent pareil. */
const cleDe = (reglages) => (reglages ? `${reglages.propositions}|${reglages.plusieurs ? 1 : 0}` : 'brut');

const memo = new Map();
/**
 * CET EXERCICE DONNE-T-IL DES QUESTIONS DE QCM, AUX RÉGLAGES DE CE QCM ?
 * Mémorisé. SIX ESSAIS, À DES RANGS ÉCARTÉS, et non plus trois : seize
 * exercices donnent tantôt 2, tantôt 4 propositions selon la marche, et trois
 * essais au même bout de l'échelle disaient « rien » d'un exercice qui en
 * donne à moitié.
 */
export function donneDesQuestions(exo, reglages = null) {
    // ELLE SERT DE FILTRE (`liste.filter(donneDesQuestions)`) : le rang que
    // `filter` passe en second n'est pas un réglage. Tombé sur l'épreuve des
    // thèmes, où le rang 1 se lisait « un QCM à undefined propositions ».
    if (!reglages || typeof reglages !== 'object') reglages = null;
    if (!exo || !exo.generatorId || exo.id === 'qcm-prof' || exo.jeu === true) return false;
    const cle = `${exo.id}|${cleDe(reglages)}`;
    if (!memo.has(cle)) {
        let ok = false;
        for (let k = 0; k < 6 && !ok; k++) ok = !!tirerUneQuestion(exo, (k * 7) % RANGS, `essai-${exo.id}-${k}`, reglages).question;
        memo.set(cle, ok);
    }
    return memo.get(cle);
}

/**
 * LES THÈMES D'UN NIVEAU, avec les exercices qui donnent des questions.
 * Les chapitres de Rémy quand le niveau en a ; les sous-domaines sinon. Un
 * thème sans exercice utilisable n'est pas montré : le cocher ne donnerait
 * rien.
 *
 * @param {string} niveau  « 6ème », « 3ème »… (TAGS.NIVEAU)
 * @param {Array} liste    les exercices visibles du professeur
 */
export function themesDuNiveau(niveau, liste, reglages = null) {
    const chapitres = chapitresDuNiveau(niveau).filter(c => c.niveau === niveau);
    let themes;
    if (chapitres.length) {
        themes = chapitres.map(c => ({ id: c.id, nom: c.nom,
            exercices: exercicesDuChapitre(c.id, liste).filter(e => donneDesQuestions(e, reglages)) }));
    } else {
        const parSous = new Map();
        for (const e of liste) {
            if (!((e.tags || {}).niveaux || []).includes(niveau) || !donneDesQuestions(e, reglages)) continue;
            const nom = ((e.tags || {}).chemin || [])[1] || ((e.tags || {}).chemin || [])[0] || 'Autres';
            if (!parSous.has(nom)) parSous.set(nom, []);
            parSous.get(nom).push(e);
        }
        themes = [...parSous].map(([nom, exercices]) => ({ id: `sd-${nom}`, nom, exercices }))
            .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    }
    return themes.filter(t => t.exercices.length);
}

/**
 * COMPOSER UN QCM DE `n` QUESTIONS, en alternant les exercices : un tour de
 * table où chaque exercice donne une question, puis un autre tour, jusqu'au
 * compte. Un QCM de dix questions sur cinq exercices en prend deux à chacun —
 * et non dix au premier venu. Pas deux fois la même question, ni une qui est
 * déjà dans le QCM (`deja`, des signatures).
 *
 * @returns {{questions: object[], parExercice: Map<string, number>}}
 */
export function composerUnQcm(exercices, n, graine, deja = new Set(), reglages = null) {
    const vus = new Set(deja);
    const questions = [];
    const parExercice = new Map();
    // L'ORDRE DES EXERCICES EST TIRÉ AUSSI : avec douze exercices et cinq
    // questions, ce ne sont pas toujours les cinq premiers du catalogue.
    const ordre = exercices.slice().sort((a, b) => graineDe(`${graine}|${a.id}`) - graineDe(`${graine}|${b.id}`));
    for (let tour = 0; tour < 12 && questions.length < n; tour++) {
        let ajout = false;
        for (const exo of ordre) {
            if (questions.length >= n) break;
            // LE RANG EST TIRÉ, pour parcourir les marches de l'exercice : au
            // rang 0, tous donneraient leur question la plus facile.
            // SIX ESSAIS : une marche sur deux d'un exercice peut ne rien
            // donner aux réglages du QCM (des Oui / Non, quand il en faut 4).
            for (let essai = 0; essai < 6; essai++) {
                const index = graineDe(`${graine}|${exo.id}|${tour}|${essai}|rang`) % RANGS;
                const r = tirerUneQuestion(exo, index, `${graine}|${exo.id}|${tour}|${essai}`, reglages);
                if (!r.question) continue;
                const sig = signatureDe(r.question);
                if (vus.has(sig)) continue;
                vus.add(sig);
                questions.push(r.question);
                parExercice.set(exo.title, (parExercice.get(exo.title) || 0) + 1);
                ajout = true;
                break;
            }
        }
        if (!ajout) break;
    }
    return { questions, parExercice };
}

/**
 * LA MÊME QUESTION, AVEC D'AUTRES NOMBRES — pour le sujet B (piste 3).
 *
 * On retire l'exercice au MÊME rang (donc la même marche) avec une autre
 * graine. On refuse la version qui aurait la même signature (mêmes nombres
 * par hasard), et l'on renonce après dix essais : la question reste alors
 * celle du sujet A, mélangée.
 *
 * LA VERSION B A LE MÊME NOMBRE DE PROPOSITIONS que la question du sujet A,
 * et pas plus de bonnes réponses permises : un sujet B à trois propositions
 * quand le A en a quatre serait le défaut de la remarque 105 entre deux
 * voisins de table.
 *
 * @param {object} question     une question qui porte `origine`
 * @param {Function} exoDe      id → exercice du catalogue
 * @param {string} graine
 */
export function autreVersion(question, exoDe, graine) {
    const o = question && question.origine;
    if (!o || !o.exo) return null;
    const exo = exoDe(o.exo);
    if (!exo) return null;
    const sigA = signatureDe(question);
    const memes = { propositions: (question.propositions || []).length, plusieurs: plusieursBonnes(question) };
    for (let k = 0; k < 10; k++) {
        const r = tirerUneQuestion(exo, Number(o.index) || 0, `${graine}|${k}`, memes);
        if (r.question && signatureDe(r.question) !== sigA) return r.question;
    }
    return null;
}
