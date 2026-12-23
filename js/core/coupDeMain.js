// « UN COUP DE MAIN » APRÈS UNE ÉTAPE RATÉE — remarque 254.
//
// RÉMY, 23 décembre, sur les idées pour les parcours donnés par un code :
// « Oui 1 et 2 ». La seconde disait : « Une vraie aide quand il rate une étape.
// On lui proposerait d'abord le cours en images, puis trois questions plus
// faciles, et enfin de refaire l'étape. Seul chez lui, c'est là qu'il
// abandonne. »
//
// CE MODULE NE DIT QU'UNE CHOSE : ce que « plus facile » veut dire pour CET
// exercice, avec SES réglages. Les écrans sont dans `core/runner.js`.
//
// ON NE DEVINE PAS : chaque recul s'appuie sur un réglage que l'exercice
// déclare déjà. Et quand il n'y a rien à baisser, on le dit (`plusFacile:
// false`) — l'écran annonce alors « pour t'échauffer », pas « plus faciles ».

import { zoneDeMarche, marchesCochees } from './progression.js';

/** Combien de questions : assez pour reprendre confiance, pas une étape de plus. */
export const QUESTIONS_DU_COUP = 3;

/**
 * Une liste de marches est-elle un ESCALIER ? « La marche 5 » suppose la 4 ;
 * « la famille des triangles » ne suppose pas « celle des carrés », et reculer
 * d'une famille, c'est changer de sujet.
 */
const EN_ESCALIER = /marche|niveau|étape|etape|palier|barreau|figure/i;

/**
 * LA MARCHE D'EN DESSOUS de la plus basse des questions ratées.
 *
 * Dans la liste ENTIÈRE de l'exercice, et non dans les seules cochées : Rémy
 * coche « 4 et 6 », et l'élève qui bute sur la 4 a besoin de la 3. Du même
 * groupe, quand il y en a (« additionner » ne mène pas à « multiplier »), et
 * jamais une marche facultative, qui est un jeu à part.
 */
function marcheDEnDessous(param, params, places) {
    const tout = param.marches || [];
    const cochees = marchesCochees(params, tout, param.ancien || {});
    if (!cochees.length) return null;
    const rates = (places || []).map((p) => {
        const z = Array.isArray(p) ? zoneDeMarche(param, params, p[0] + 1, p[1]) : null;
        return z ? z.id : null;
    }).filter(id => id !== null);
    const rangs = (rates.length ? rates : [cochees[0].id])
        .map(id => tout.findIndex(m => m.id === String(id))).filter(i => i >= 0);
    if (!rangs.length) return null;
    const bas = Math.min(...rangs);
    if (EN_ESCALIER.test(param.mot || 'marche')) {
        for (let i = bas - 1; i >= 0; i--) {
            if (tout[i].facultative) continue;
            if ((tout[i].groupe || null) !== (tout[bas].groupe || null)) break;
            return { id: tout[i].id, plusBas: true };
        }
    }
    return { id: tout[bas].id, plusBas: false };
}

/**
 * LES RÉGLAGES DES TROIS QUESTIONS.
 *
 * @param {Array}  schema  le `paramSchemaOf` de l'exercice
 * @param {object} params  les réglages de l'étape ratée
 * @param {Array}  places  où sont tombées les questions ratées : `[rang, total]`
 * @returns {{params:object, plusFacile:boolean}}
 */
export function reglagesPlusFaciles(schema, params = {}, places = []) {
    const out = { ...params };
    let plusFacile = false;
    const champ = (id) => (schema || []).find(p => p && p.id === id);

    // LE TEMPS N'EST PAS UNE AIDE : on reprend confiance sans montre.
    delete out.timeLimit;

    // 1 · LA MARCHE.
    const marches = (schema || []).find(p => p && p.type === 'marches');
    if (marches) {
        const m = marcheDEnDessous(marches, params, places);
        if (m) {
            out.marches = [m.id];
            delete out.repartitionMarches;
            if (m.plusBas) plusFacile = true;
        }
    }

    // 2 · LES NOMBRES : « jusqu'à 100 » devient « jusqu'à 50 ».
    const max = champ('max');
    const actuel = Number(params.max ?? (max && max.default));
    if (max && max.type === 'number' && Number.isFinite(actuel)) {
        const moitie = Math.max(Number(max.min) || 1, Math.ceil(actuel / 2));
        if (moitie < actuel) { out.max = moitie; plusFacile = true; }
    }

    // 3 · LA DIFFICULTÉ, quand l'exercice en a une : le cran d'avant.
    for (const id of ['difficulte', 'niveau', 'max']) {
        const p = champ(id);
        if (!p || p.type !== 'select' || !Array.isArray(p.options)) continue;
        const valeurs = p.options.map(o => (o && typeof o === 'object' ? o.value : o));
        const i = valeurs.findIndex(v => String(v) === String(params[id] ?? p.default));
        // UN MENU DE NOMBRES N'EST UN ESCALIER QUE S'IL MONTE.
        const monte = id !== 'max' || valeurs.every((v, k) => !k || Number(v) > Number(valeurs[k - 1]));
        if (i > 0 && monte) { out[id] = valeurs[i - 1]; plusFacile = true; }
    }

    // 4 · LA FORME DE LA RÉPONSE : deux propositions, sans clavier. La frise
    // écrite par le professeur l'emporterait : on la retire pour ces trois-là.
    if (champ('aide') && champ('aide').type === 'select' && champ('repartition')) {
        if (params.aide !== 'deux') plusFacile = true;
        out.aide = 'deux';
        out.repartition = 'auto';
        ['frise', 'frisesMarches', 'propositions', 'saisie', 'clavier'].forEach(k => delete out[k]);
    }
    return { params: out, plusFacile };
}

/**
 * L'ÉTAPE DU COUP DE MAIN, prête pour le meneur (hydratée comme les autres).
 *
 * ELLE NE VAUT RIEN, ET C'EST VOULU : ni seuil, ni poids, ni chronomètre, un
 * identifiant à elle. Le meneur la joue sans trace — ni la note, ni le bilan,
 * ni l'écran du professeur ne comptent ces trois questions.
 */
export function etapeDuCoup(step, schema, places) {
    const { params, plusFacile } = reglagesPlusFaciles(schema, step.params, places);
    return {
        ...step, stepId: `${step.stepId}#coup`, params, overrides: params,
        nbItems: QUESTIONS_DU_COUP, threshold: 0, weight: 0, timeLimit: null,
        forceSeed: null, rejeu: null, bonus: false, facultatif: false, verrou: null,
        title: step.title, plusFacile
    };
}

/** Le mot qui va avec, sur les boutons et les écrans. */
export const direLesQuestions = (plusFacile) => (plusFacile
    ? `${QUESTIONS_DU_COUP} questions plus faciles` : `${QUESTIONS_DU_COUP} questions pour t'échauffer`);
