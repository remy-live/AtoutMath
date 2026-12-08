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
// Sans DOM : il se teste sous Node, une fois les générateurs enregistrés.

import { getGenerator } from './registry.js';
import { makeRng } from './ids.js';
import { texteDeChoix } from './apercuChoix.js';
import { questionDepuisItem, signatureDe } from './qcm.js';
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
 * @returns {{question?: object, raison?: string}}
 */
export function tirerUneQuestion(exo, index, graine) {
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
    if (r.question) r.question.origine = { exo: exo.id, index, total: RANGS };
    return r;
}

const memo = new Map();
/** CET EXERCICE DONNE-T-IL DES QUESTIONS DE QCM ? Trois essais, mémorisés. */
export function donneDesQuestions(exo) {
    if (!exo || !exo.generatorId || exo.id === 'qcm-prof' || exo.jeu === true) return false;
    if (!memo.has(exo.id)) {
        let ok = false;
        for (let k = 0; k < 3 && !ok; k++) ok = !!tirerUneQuestion(exo, k * 13, `essai-${exo.id}-${k}`).question;
        memo.set(exo.id, ok);
    }
    return memo.get(exo.id);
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
export function themesDuNiveau(niveau, liste) {
    const chapitres = chapitresDuNiveau(niveau).filter(c => c.niveau === niveau);
    let themes;
    if (chapitres.length) {
        themes = chapitres.map(c => ({ id: c.id, nom: c.nom,
            exercices: exercicesDuChapitre(c.id, liste).filter(donneDesQuestions) }));
    } else {
        const parSous = new Map();
        for (const e of liste) {
            if (!((e.tags || {}).niveaux || []).includes(niveau) || !donneDesQuestions(e)) continue;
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
export function composerUnQcm(exercices, n, graine, deja = new Set()) {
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
            for (let essai = 0; essai < 4; essai++) {
                const index = graineDe(`${graine}|${exo.id}|${tour}|${essai}|rang`) % RANGS;
                const r = tirerUneQuestion(exo, index, `${graine}|${exo.id}|${tour}|${essai}`);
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
    for (let k = 0; k < 10; k++) {
        const r = tirerUneQuestion(exo, Number(o.index) || 0, `${graine}|${k}`);
        if (r.question && signatureDe(r.question) !== sigA) return r.question;
    }
    return null;
}
