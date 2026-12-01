// LES RÉGLAGES QU'ON NE RÈGLE QU'UNE FOIS SE RANGENT.
//
// Rémy, devant le panneau d'une fiche : « tu trouves pas que c'est indigeste,
// qu'il y a tellement d'options ». Quinze réglages avant même de voir la
// feuille, oui.
//
// Ils ne se valent pourtant pas. Certains se décident POUR CETTE FICHE-LÀ —
// est-ce une interrogation, quel titre, avec ou sans corrigé — et l'on y
// revient à chaque fois. Les autres sont des habitudes de maison : le format
// du papier, la couleur de l'imprimante, les cases de l'en-tête, la façon de
// numéroter. On les règle une fois en septembre et on n'y touche plus de
// l'année. Les mettre au même niveau, c'est faire payer à chaque fiche le prix
// d'un choix déjà fait.
//
// D'où ce repli : les premiers restent en vue, les seconds attendent derrière
// un titre qu'on ouvre quand on en a besoin — ET QUI SE SOUVIENT. Un
// professeur qui aime tout voir ouvre une fois ; le panneau restera ouvert.
//
// C'est un `<details>` du navigateur, pas un accordéon fait à la main : il
// s'ouvre au clavier, il s'annonce aux lecteurs d'écran, et il fonctionne même
// si ce fichier n'est jamais chargé.

const PREFIXE = 'mathbox-repli-';

/**
 * Retient l'état d'un repli d'une session à l'autre.
 *
 * @param {HTMLDetailsElement} details - le bloc repliable
 * @param {string} cle - son nom, unique dans l'application
 * @param {boolean} [ouvertParDefaut] - à la toute première ouverture
 */
export function retenirRepli(details, cle, ouvertParDefaut = false) {
    if (!details) return;
    let memoire = null;
    try { memoire = window.localStorage.getItem(PREFIXE + cle); } catch (e) { memoire = null; }
    details.open = memoire === null ? !!ouvertParDefaut : memoire === '1';
    details.addEventListener('toggle', () => {
        try { window.localStorage.setItem(PREFIXE + cle, details.open ? '1' : '0'); } catch (e) { /* privé */ }
    });
}

/**
 * LES FENÊTRES D'IMPRESSION SONT-ELLES EN DEUX COLONNES ?
 *
 * La même condition que la feuille de style (`css/modules.css`, « LES FICHES,
 * EN DEUX COLONNES ») : assez large pour une colonne de réglages ET une feuille
 * de 700 px, assez haute pour qu'une colonne vaille mieux qu'un bandeau.
 *
 * Elle vit ici, une fois, pour les trois fenêtres — la fiche du parcours, la
 * fiche d'exercices, la fiche à imprimer. Rémy : « Oui je pense qu il faut
 * absolument de la cohérence ».
 */
export const EN_COLONNE = '(min-width: 1180px) and (min-height: 620px)';

/**
 * EN COLONNE, LES RÉGLAGES SONT TOUJOURS LÀ : il n'y a plus de repli à ouvrir,
 * la colonne défile. Le repli garde son rôle sur un écran étroit, et dans une
 * fenêtre DÉTACHÉE — petite, flottante —, où il rend sa place à la feuille.
 *
 * À appeler APRÈS la mémoire du repli (`retenirRepli`), qui vient de le
 * remettre comme on l'avait laissé, et après avoir décidé si la fenêtre se
 * détache.
 */
export function deplierSiEnColonne(fenetre, details) {
    const large = (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
        ? window.matchMedia(EN_COLONNE) : null;
    if (!fenetre || !details || !large) return;
    const enColonne = () => large.matches && !fenetre.classList.contains('flot-detache');
    if (enColonne()) details.open = true;
    // UNE SEULE ÉCOUTE par fenêtre : elle est créée une fois et rouverte cent.
    if (fenetre.dataset.colonneEcoutee) return;
    fenetre.dataset.colonneEcoutee = '1';
    // Une fenêtre qu'on élargit passe en colonne ; on l'y ouvre.
    large.addEventListener('change', () => { if (enColonne()) details.open = true; });
}
