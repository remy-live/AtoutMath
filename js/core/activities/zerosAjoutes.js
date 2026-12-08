// LES ZÉROS AJOUTÉS — quand l'élève se trompe, ou qu'il attend.
//
// RÉMY, 8 décembre (remarque 122) : « on pourrait après une erreur ou une
// longue attente rajouter les 0 (en rouge clignotant) ».
//
// Le dessin porte déjà ses zéros, cachés (`nombreAvecZeros`, core/figures.js) :
// « 6,5 » est écrit « 6,5<0> ». Ce module ne fait que décider QUAND ils
// apparaissent — et c'est pourquoi il est séparé des activités : le pavé
// numérique et « Pose la Loupe » n'ont rien en commun que ce moment-là, et
// deux copies du même minuteur finiraient par ne plus attendre la même chose.
//
// ── QUAND ───────────────────────────────────────────────────────────────────
//
//   · APRÈS UNE ERREUR, tout de suite : l'élève vient d'écrire 6,6 entre 6,5
//     et 6,6, il a besoin de voir 6,50 et 6,60 MAINTENANT, avant son second
//     essai.
//   · APRÈS UNE LONGUE ATTENTE, trente secondes sans réponse : compter dix
//     petits traits et écrire trois nombres prend dix à quinze secondes à un
//     élève qui a compris ; à trente, il est bloqué, pas lent.
//
// Ce n'est PAS un indice : il ne coûte rien et ne se demande pas. Les zéros ne
// donnent pas la réponse, ils rendent la question lisible — exactement ce
// qu'un professeur écrit au tableau en passant dans les rangs.
//
// ── POUR CETTE QUESTION-CI SEULEMENT ────────────────────────────────────────
//
// Le minuteur survit à la question (les minuteurs du moteur ne s'effacent qu'à
// la sortie de l'exercice). Il vise donc l'élément de CETTE question, et ne
// fait rien s'il n'est plus dans la page : sans cette garde, l'attente de la
// question 3 montrerait les zéros de la question 4 au bout de cinq secondes.

import { regTimeout } from '../timers.js';

/** Trente secondes sans réponse : voir l'en-tête. */
export const ATTENTE_ZEROS = 30000;

/** La classe qui montre les zéros, posée sur l'élément de la question. */
export const CLASSE_ZEROS = 'ax-zeros-montres';

/**
 * Arme les zéros d'une question.
 *
 * @param {Element|null} racine  l'élément de CETTE question (recréé à la suivante)
 * @param {{attente?: number}} [o]
 * @returns {{ erreur: () => void, montres: () => boolean }}
 */
export function armerLesZeros(racine, { attente = ATTENTE_ZEROS } = {}) {
    const rien = { erreur() {}, montres: () => false };
    // UNE QUESTION SANS ZÉRO À AJOUTER n'arme rien : un axe de 0 à 1 gradué
    // de 0,1 en 0,1 dont la réponse a une décimale n'en a aucun.
    if (!racine || !racine.querySelector('.ax-zero')) return rien;
    const montrer = () => {
        if (!racine.isConnected) return;
        racine.classList.add(CLASSE_ZEROS);
    };
    regTimeout(montrer, attente);
    return { erreur: montrer, montres: () => racine.classList.contains(CLASSE_ZEROS) };
}
