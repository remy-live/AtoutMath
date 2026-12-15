// LES QUESTIONS DE LA LIGUE — fabriquées EXACTEMENT comme celles du défi.
//
// Le serveur ne range que des « specs » {ex, graine, n} (api/lib/ligue.php) ;
// chaque tablette en tire la question avec `questionDuDefi`, la fonction même
// du défi de la classe : `makeRng(graine-n)`, puis `generate(params, {rng,
// index, total})`. Deux tablettes qui reçoivent la même spec affichent donc la
// même question, les mêmes quatre propositions, dans le même ordre — c'est ce
// qui rend un duel juste sans qu'elles se parlent.
//
// UN SEUL ENDROIT pour l'écran de l'élève (ligueUI.js) et celui du professeur
// (le choix des notions) : la règle « cet exercice convient-il à la ligue ? »
// ne doit pas exister en deux exemplaires.

import { questionDuDefi } from './defiUI.js';
import { getExerciseById } from '../data/catalog.js';
import { quatreChoix } from '../core/ligue.js';

/** La question d'une spec, avec ses quatre propositions — ou null. */
export function questionDeLaLigue(spec) {
    const exo = spec && getExerciseById(spec.ex);
    if (!exo) return null;
    const item = questionDuDefi(exo, spec.graine, Number(spec.n) || 0, null);
    if (!item) return null;
    return { item, exo, choix: quatreChoix(item.choices) };
}

/** Le titre d'une notion, tel que le catalogue l'écrit. */
export function titreDeLaNotion(id) {
    const e = getExerciseById(id);
    return (e && e.title) || id || '';
}

/**
 * CET EXERCICE CONVIENT-IL À LA LIGUE ?
 *
 * Il faut un QCM à QUATRE propositions. MESURÉ sur le catalogue (234 exercices
 * à générateur) : 95 ne posent aucune proposition (saisie seule), 14 n'en
 * posent que deux — positif ou négatif, une chance sur deux de gagner en
 * fermant les yeux —, 19 en posent trois, 106 en posent quatre ou plus. Un duel
 * qui se décide à pile ou face ne mesure rien et ne fait rien apprendre : la
 * ligue ne propose que les 106.
 *
 * ON ESSAIE TROIS GRAINES, pas une : certains générateurs changent de forme
 * d'une question à l'autre, et c'est la plus pauvre qui compte.
 */
const memo = new Map();
export function notionConvient(exo) {
    if (!exo || !exo.id || !exo.generatorId) return false;
    if (memo.has(exo.id)) return memo.get(exo.id);
    let ok = true;
    for (let k = 0; k < 3 && ok; k++) {
        const item = questionDuDefi(exo, `ligue-essai-${k}`, k, null);
        const choix = item && Array.isArray(item.choices) ? item.choices : [];
        ok = choix.length >= 4 && choix.some(c => c && c.correct);
    }
    memo.set(exo.id, ok);
    return ok;
}
