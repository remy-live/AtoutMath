// LE DESSIN DES BOUTONS DE RÉPONSE — remarque 139.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, après trois tours de maquettes (remarques 137 et 138) : « par défaut
// je suis ton conseil mais on pourrait mettre le réglage dans le mode prof au
// final ».
//
// CE QUE CE MODULE FAIT, ET RIEN D'AUTRE : il pose `data-boutons` sur la racine
// de la page. Tout le dessin vit dans `css/games.css`, à côté des bulles, des
// boutons de liste et des cartes qu'il habille — un dessin qu'on lit loin de
// ce qu'il dessine est un dessin qu'on oublie en retouchant l'autre.
//
// ── POURQUOI LE CONSEIL EST AUSSI CE QU'ON VOIT QUAND ON NE SAIT RIEN ──────
//
// `reglageSite` rend `null` hors ligne ou avant la première réponse du serveur.
// Le dessin conseillé est le dessin PAR DÉFAUT, donc c'est lui qu'on montre
// tant qu'on ne sait pas — et la feuille de style le montre aussi quand
// l'attribut manque tout à fait (une page qui n'a pas chargé ce module).

import { reglageSite } from '../core/reglagesSite.js';

/**
 * LES DESSINS PROPOSÉS AU PROFESSEUR, dans l'ordre du menu.
 *
 * La valeur vide est le conseil : c'est ce que le serveur range quand personne
 * n'a rien choisi, et ce qu'il range quand on lui envoie un nom qu'il ne
 * connaît pas. CETTE LISTE A UNE JUMELLE dans `api/index.php`
 * (`handleTeacherReglages`), et `tests/boutonsReponse.test.mjs` compare les
 * deux : onze décors ajoutés d'un seul côté ont déjà disparu sans un mot.
 */
export const DESSINS_BOUTONS = [
    {
        valeur: '',
        attribut: 'conseil',
        mot: 'Cases à coins légers (conseillé)',
        dit: 'Une seule couleur, un texte foncé qu\'on lit sans effort, une bonne réponse pleine '
            + 'de vert, une erreur en pointillés rouges qui reste visible pendant qu\'on cherche.'
    },
    {
        valeur: 'encre',
        attribut: 'encre',
        mot: 'Bulles d\'encre, bien rondes',
        dit: 'Le même dessin, en ronds et en pilules : plus doux, un peu plus de place prise.'
    },
    {
        valeur: 'classique',
        attribut: 'classique',
        mot: 'Bulles pleines (le dessin d\'avant)',
        dit: 'Les bulles colorées d\'avant la remarque 139, avec le texte blanc. La correction '
            + 'y est désormais visible sur la bulle elle-même.'
    }
];

/** La valeur de l'attribut pour ce que le site a choisi (`conseil` à défaut). */
export function dessinDesBoutons(reglage = reglageSite('boutonsReponse')) {
    const d = DESSINS_BOUTONS.find(x => x.valeur === (reglage || ''));
    return d ? d.attribut : 'conseil';
}

/**
 * Pose le dessin sur la page. Appelable autant de fois qu'on veut : les
 * réglages du site arrivent APRÈS le premier dessin, et c'est normal — on
 * dessine avec ce qu'on sait, puis on corrige.
 */
export function appliquerBoutonsReponse(reglage) {
    if (typeof document === 'undefined' || !document.documentElement) return null;
    const attribut = dessinDesBoutons(reglage === undefined ? reglageSite('boutonsReponse') : reglage);
    document.documentElement.dataset.boutons = attribut;
    return attribut;
}
