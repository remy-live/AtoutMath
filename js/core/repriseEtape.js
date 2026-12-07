// CE QUE L'ÉLÈVE AVAIT DÉJÀ FAIT DANS L'ÉTAPE QU'IL REPREND.
//
// Balayage de décembre (docs/audit-2026-12.md, ligne C1), vu au téléphone :
// pastille « 3 / 6 », la croix, aucune fenêtre, et l'étape revenait à
// « 0 / 6 » avec une autre question. Même chose après un rechargement. Pour une
// étape de vingt questions — le réglage par défaut en calcul —, c'est vingt
// minutes perdues parce qu'on a touché la mauvaise croix, ou parce que la
// tablette s'est mise en veille.
//
// LE JOURNAL AVAIT TOUT. Chaque réponse y est écrite à l'instant, avec son run,
// son étape et sa graine ; l'étape commencée y est notée (`step_started`), et
// l'étape finie aussi (`step_completed`, réussie ou non). Il suffit de relire :
// une étape commencée et jamais finie se reprend là où elle en était.
//
// UNE REPRISE SE CHAÎNE. L'élève peut quitter deux fois la même étape : le
// `step_started` d'une reprise porte `reprise`, et l'on remonte jusqu'au
// départ qui n'en était pas une, en gardant les réponses de chaque morceau.
//
// Fonction pure, sans DOM : `tests/repriseEtape.test.mjs` la tient sous Node.

const ATTEMPT = 'attempt';
const STEP_STARTED = 'step_started';
const STEP_COMPLETED = 'step_completed';

/**
 * @param {Array} events      le journal, dans l'ordre
 * @param {string} pathId     le parcours
 * @param {string} stepId     l'étape qu'on ouvre
 * @param {Object} [o]
 * @param {number} [o.maxTries=2]   essais par question (une question ratée au
 *                                  dernier essai est close, donc comptée)
 * @param {number} [o.nbItems]      questions de l'étape : une étape déjà
 *                                  pleine ne se « reprend » pas, elle se refait
 * @returns {null | {resolues: string[], justes: string[], premierCoup: string[],
 *                   parElimination: string[]}}
 */
export function repriseDeLEtape(events, pathId, stepId, { maxTries = 2, nbItems = null } = {}) {
    if (!Array.isArray(events) || !pathId || !stepId) return null;
    let courant = null;
    for (const e of events) {
        const p = (e && e.payload) || {};
        if (e.type === STEP_STARTED && p.pathId === pathId && p.stepId === stepId) {
            if (!courant || !p.reprise) courant = { runs: new Set(), tentatives: [] };
            courant.runs.add(p.runId);
        } else if (e.type === STEP_COMPLETED && p.stepId === stepId && (!p.pathId || p.pathId === pathId)) {
            // FINIE — réussie, ratée, ou validée en partant : la prochaine
            // ouverture est un nouveau départ.
            courant = null;
        } else if (e.type === ATTEMPT && courant && p.stepId === stepId && courant.runs.has(p.runId)) {
            courant.tentatives.push(p);
        }
    }
    if (!courant || !courant.tentatives.length) return null;

    // LA MÊME RÈGLE QUE `onAttempt` DANS LE MENEUR, pour que le compteur repris
    // soit celui que l'élève voyait en partant.
    const resolues = new Set(), justes = new Set(), premierCoup = new Set(), parElimination = new Set();
    for (const a of courant.tentatives) {
        if (a.partiel || a.memoire || !a.itemSeed) continue;
        const essai = Number(a.attemptIndex) || 0;
        const close = a.correct || a.definitif || (essai + 1) >= maxTries;
        if (!close) continue;
        resolues.add(a.itemSeed);
        if (a.correct && !a.parElimination) justes.add(a.itemSeed);
        if (a.correct && a.parElimination) parElimination.add(a.itemSeed);
        if (a.correct && essai === 0) premierCoup.add(a.itemSeed);
    }
    if (!resolues.size) return null;
    if (nbItems && resolues.size >= nbItems) return null;
    return {
        resolues: [...resolues], justes: [...justes],
        premierCoup: [...premierCoup], parElimination: [...parElimination]
    };
}
