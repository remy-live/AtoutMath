// UN MOT DU PROFESSEUR, ENTRE DEUX EXERCICES.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « dans le parcours ce qui serait sympa c'est de pouvoir caler un
// message entre les exercices, pour expliquer un peu. »
//
// C'est ce qu'il fait à l'oral en classe — « attention, maintenant on change de
// méthode » — et que personne ne dit à l'élève qui travaille seul chez lui.
//
// ── CE MODULE NE FAIT QU'UNE CHOSE : LE TEXTE ───────────────────────────────
//
// Il transforme ce que Rémy tape en HTML affichable, et il le fait SANS
// NAVIGATEUR, pour qu'on puisse l'éprouver. C'est le seul endroit du logiciel
// où du texte écrit par un professeur devient du HTML : s'il laisse passer une
// balise, elle s'exécute chez trente élèves. Il est donc écrit dans cet ordre —
// on échappe TOUT d'abord, on reconnaît la mise en forme ENSUITE.
//
// ── LA MISE EN FORME S'ARRÊTE À TROIS CHOSES, ET C'EST UNE DÉCISION ─────────
//
// Les retours à la ligne, les paragraphes, et `*un mot entre étoiles*` qui
// devient gras. Rien d'autre : ni barre d'outils, ni couleurs, ni listes.
//
// POURQUOI SI PEU. Rémy, sur le choix de la mise en forme : « du texte, des
// retours à la ligne, du gras ». Un éditeur plus riche ne coûte pas cher à
// écrire — il coûte cher à VIVRE : on passe ses soirées à mettre en forme du
// texte au lieu de préparer des exercices. Le jour où les formules
// mathématiques seront vraiment nécessaires, elles viendront par la porte du
// moteur d'énoncés, pas par une syntaxe de plus ici.

/** Le texte le plus long qu'on accepte. Au-delà, ce n'est plus un mot : c'est un cours. */
export const LONGUEUR_MAX = 1200;

/** Et le titre tient sur une ligne. */
export const TITRE_MAX = 60;

// ── L'INVITE DU CHAMP, ET L'ASTUCE QUI NE S'ÉCRIT QU'UNE FOIS ─────────────
//
// RÉMY : « pour l'aide pour le parcours de prof, dès que je glisse le texte,
// l'aide réapparait, ne la fait apparaitre qu'une fois. »
//
// Le bloc d'un mot s'ouvre vide, et son invite enseignait la mise en forme :
// « Une ligne vide fait un paragraphe, *un mot entre étoiles* s'affiche en
// gras. » C'est juste la première fois. À la troisième, c'est la MÊME phrase
// trois fois l'une sous l'autre — et comme elle est longue, elle prend dans la
// colonne plus de place que les mots eux-mêmes.
//
// (Ce n'est pas le bandeau « Ce que font les icônes de la barre » : celui-là
// porte « J'ai compris » et ne revient pas. Mesuré au navigateur — congé
// donné, page rechargée, mot glissé à la souris puis ajouté au clic : absent
// les quatre fois.)
//
// UNE SEULE, ET C'EST CELLE DU PREMIER MOT. Aucune mémoire rangée sur
// l'appareil : un champ déjà rempli ne montre pas d'invite, donc le professeur
// qui rouvre un parcours écrit n'en voit aucune, et celui qui commence en voit
// une. La règle se lit dans la page ; elle ne dépend pas d'un état qu'on ne
// peut plus inspecter — c'est la leçon du bandeau, qu'on ne pouvait rappeler
// que par la poubelle de la barre de debug.
//
// ET LA DÉCISION EST ICI, PAS DANS `builder.js` : la vue pose du balisage, le
// noyau décide. C'est aussi ce qui la rend mesurable sous Node — `builder.js`
// ne s'importe pas sans `document`.

/** L'invite longue : elle enseigne la mise en forme. */
export const ASTUCE_MOT = 'Ce que l’élève lira ici. Une ligne vide fait un '
    + 'paragraphe, *un mot entre étoiles* s’affiche en gras.';

/** Et l'invite courte, pour tous les autres. */
export const INVITE_MOT = 'Ce que l’élève lira ici.';

/**
 * L'invite du champ d'un mot : l'astuce pour le premier, la phrase courte
 * ensuite.
 *
 * @param {object} step  l'étape qu'on dessine
 * @param {Array}  steps toutes les étapes du parcours, dans l'ordre
 * @param {(s:object)=>boolean} estUnMot  comment on reconnaît un mot
 */
export function inviteDuMot(step, steps, estUnMot) {
    const premier = (steps || []).find(estUnMot);
    return premier && premier.stepId === step.stepId ? ASTUCE_MOT : INVITE_MOT;
}

import { afficherEnColonnes } from './maths/fractionColonne.js';


/**
 * LE TEXTE, NETTOYÉ MAIS PAS CORRIGÉ.
 *
 * On enlève les blancs des deux bouts, on ramène les fins de ligne de Windows
 * et des vieux Mac à `\n`, et l'on borne la longueur. On ne touche à rien
 * d'autre : ce que Rémy a écrit est ce que l'élève lit.
 */
export function texteNettoye(brut) {
    return String(brut == null ? '' : brut)
        .replace(/\r\n?/g, '\n')
        .trim()
        .slice(0, LONGUEUR_MAX);
}

/** Le titre : une ligne, sans retour à la ligne possible. */
export function titreNettoye(brut) {
    return String(brut == null ? '' : brut)
        .replace(/[\r\n]+/g, ' ')
        .trim()
        .slice(0, TITRE_MAX);
}

/**
 * CE MOT EST-IL VIDE — c'est-à-dire : n'a-t-il RIEN à montrer ?
 *
 * MESURÉ DANS LA SÉANCE DE RÉMY. Sa séance « Relatifs » portait trois mots, et
 * le dernier avait titre et texte vides : `{ titre: '', texte: '' }`. À
 * l'exécution, c'était une étape de plus dans le fil, un écran avec une bulle
 * de bande dessinée, aucun texte, et un bouton « J'ai compris » sous le vide.
 * L'élève aurait cherché ce qu'il devait comprendre.
 *
 * ON NE L'EFFACE PAS DE L'ATELIER POUR AUTANT : c'est peut-être un mot que
 * Rémy allait écrire. Il est écarté à l'HYDRATATION, là où le parcours devient
 * ce que l'élève traverse — voir `hydratePath`.
 */
export function motVide(message) {
    const m = message || {};
    return !titreNettoye(m.titre) && !texteNettoye(m.texte);
}

/**
 * CE QU'ON MONTRE DANS UNE LISTE quand il n'y a pas de titre.
 *
 * L'atelier et le fil de la séance ont besoin d'un nom pour chaque étape. Sans
 * cela, Rémy verrait « Message » trois fois dans sa liste et ne saurait pas
 * lequel il ouvre.
 */
export function apercuDuMessage(message, combien = 48) {
    const m = message || {};
    const titre = titreNettoye(m.titre);
    if (titre) return titre;
    const texte = texteNettoye(m.texte).replace(/\s+/g, ' ');
    if (!texte) return 'Message';
    return texte.length <= combien ? texte : texte.slice(0, combien - 1).trimEnd() + '…';
}

/**
 * LE TEXTE EN HTML — échappé d'abord, mis en forme ensuite.
 *
 * ── CE QUE LA SYNTAXE RECONNAÎT ────────────────────────────────────────────
 *
 *   · une ligne vide sépare deux paragraphes ;
 *   · un simple retour à la ligne reste un retour à la ligne ;
 *   · `*gras*` met en gras ce qui est entre les étoiles.
 *
 * ── TROIS DÉCISIONS QUI SE SONT PRISES EN L'ÉCRIVANT ───────────────────────
 *
 * UNE ÉTOILE SEULE RESTE UNE ÉTOILE. « 3 * 4 » doit s'afficher « 3 * 4 », et
 * non ouvrir un gras qui ne se referme jamais. On n'ouvre donc le gras que si
 * l'étoile est COLLÉE au mot qu'elle commence, et qu'une autre le referme sur
 * la même ligne.
 *
 * ON NE TRAVERSE PAS UNE LIGNE VIDE. Sans cela, une étoile oubliée en haut du
 * message mettrait en gras tout ce qui suit, jusqu'à la fin.
 *
 * L'ÉCHAPPEMENT EST FAIT AVANT, donc la mise en forme travaille sur un texte
 * où `<b>` est déjà `&lt;b&gt;` : les seules balises de la sortie sont celles
 * que ce module écrit lui-même. C'est l'ordre qui garantit cela, pas une liste
 * de choses interdites — une liste s'oublie, un ordre se lit.
 *
 * @param {string} brut  ce que le professeur a tapé
 * @returns {string} du HTML, sûr à insérer
 */
export function messageEnHtml(brut) {
    const texte = texteNettoye(brut);
    if (!texte) return '';
    return texte
        .split(/\n{2,}/)
        .map((paragraphe) => {
            const lignes = paragraphe.split('\n')
                // LES FRACTIONS EN COLONNES (remarque 235) : « 3/4 » tapé dans un
                // mot s'affichait à plat chez l'élève. `afficherEnColonnes`
                // échappe le reste — les cinq caractères, comme `echapper` —
                // et laisse « et/ou » et les dates tranquilles (mesuré).
                .map(ligneEnHtml)
                .join('<br>');
            return `<p>${lignes}</p>`;
        })
        .join('');
}

/**
 * LES GUILLEMETS AUSSI, comme le faisait `echapper` : `afficherEnColonnes`
 * échappe `& < >` mais laisse `" '`. Toute balise de sa sortie est la sienne —
 * un `<` du professeur y est déjà devenu `&lt;` — on échappe donc les deux
 * signes partout SAUF dans ces balises, dont les attributs en ont besoin.
 */
/**
 * UNE LIGNE : le gras d'abord, les fractions ensuite, DANS chaque morceau.
 * Dans l'autre ordre, « *3/4* » restait à plat — les étoiles collées à la
 * fraction empêchaient de la reconnaître (mesuré).
 */
function ligneEnHtml(ligne) {
    return ligne.split(/(\*[^\s*][^*]*?\*)/).map((morceau) => {
        const enGras = /^\*[^\s*][^*]*?\*$/.test(morceau);
        const html = guillemets(afficherEnColonnes(enGras ? morceau.slice(1, -1) : morceau));
        return enGras ? `<b>${html}</b>` : html;
    }).join('');
}

function guillemets(html) {
    return html.replace(/(<[^>]*>)|"|'/g, (m, balise) => balise || (m === '"' ? '&quot;' : '&#39;'));
}

