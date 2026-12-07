import { calculExercises } from './calcul.js';
import { numerationExercises } from './numeration.js';
import { fractionsExercises } from './fractions.js';
import { geometrieExercises } from './geometrie.js';
import { mesuresExercises } from './mesures.js';
import { donneesExercises } from './donnees.js';
import { defisExercises } from './defis.js';
import { secondeExercises } from './seconde.js';
import { getGenerator, getActivity, activiteNotable } from '../core/registry.js';
import { matchSkills } from './skills.js';
import { STATUS } from './status.js';

export const exercices = [
    ...numerationExercises,
    ...calculExercises,
    ...fractionsExercises,
    ...geometrieExercises,
    ...mesuresExercises,
    ...donneesExercises,
    ...defisExercises,
    ...secondeExercises
];

export const domaines = [...new Set(exercices.map(e => e.tags.chemin[0]))].sort();

// L'état de publication est une propriété du contenu, déclarée dans les
// fichiers de données et versionnée avec le code — pas un réglage local : ce
// qu'un élève a le droit de voir ne doit pas dépendre du poste sur lequel il
// travaille.
export { STATUS, STATUS_LABELS, STATUS_CYCLE } from './status.js';

/** Un exercice sans statut déclaré est considéré comme validé. */
export function statusOf(exo) {
    return (exo && exo.status) || STATUS.VALIDE;
}

/**
 * Filtre le catalogue. Fonction pure : c'est elle qui décide ce qui est
 * visible, et elle est testée séparément de l'interface.
 *
 * @param {Array} list
 * @param {Object} opts
 * @param {string} [opts.only]      - ne garder que ce statut ('tout' = pas de filtre)
 * @param {boolean} [opts.teacher]  - le mode professeur voit aussi les exercices en test
 */
export function filterByStatus(list, { only = 'tout', teacher = false } = {}) {
    // UN OUTIL DU PROFESSEUR N'EST PAS UN EXERCICE À PROPOSER À L'ÉLÈVE. Le
    // QCM du professeur (docs/qcm.md) n'a de questions que dans une séance :
    // ouvert seul depuis le catalogue, il n'aurait rien à montrer. Il est
    // VALIDÉ — le statut « test » est une étape de la revue de Rémy, pas une
    // cachette —, et ce drapeau le retire des listes de l'élève, quel que soit
    // le filtre. Une séance qui le contient le trouve toujours :
    // `getExerciseById` cherche dans le catalogue entier.
    if (!teacher) list = list.filter(e => !e.professeurSeul);
    if (only && only !== 'tout') return list.filter(e => statusOf(e) === only);
    // Sans filtre explicite : un brouillon reste caché, et un exercice en
    // test n'est proposé qu'au professeur.
    return list.filter(e => {
        const s = statusOf(e);
        if (s === STATUS.BROUILLON) return false;
        if (s === STATUS.TEST) return teacher;
        return true;
    });
}

export function countByStatus(list) {
    const counts = { [STATUS.VALIDE]: 0, [STATUS.TEST]: 0, [STATUS.BROUILLON]: 0 };
    list.forEach(e => { counts[statusOf(e)]++; });
    return counts;
}

// Anciens identifiants encore présents dans des parcours ou des liens partagés.
const legacyMap = {
    e1: 'calc-add', e2: 'geom-grid', e3: 'calc-prio', e4: 'calc-mult-flash', e5: 'calc-mult-missing'
};

/**
 * Un exercice se RÉVISE-T-IL ?
 *
 * Non pour les jeux de pure logique — sudoku, binairo, démineur. Y « rater une
 * question » n'a pas de sens : il n'y a pas de question, il y a une grille, et
 * la rejouer à l'identique reviendrait à redonner la même grille déjà résolue.
 * Ces jeux entraînent le raisonnement, pas une connaissance qu'on révise à la
 * demande — et leurs entrées noyaient un carnet qui doit se lire en dix
 * secondes.
 */
export function estRevisable(exoOuId) {
    const exo = typeof exoOuId === 'string' ? getExerciseById(exoOuId) : exoOuId;
    return !(exo && exo.sansRevision);
}

// --- « À DEUX » : DEUX QUESTIONS, ET NON UNE ---------------------------------
//
// La marque disait « il faut être deux », et son commentaire le disait aussi :
// « un élève seul qui ouvre un duel se retrouve devant un jeu qu'il ne peut pas
// jouer ». Mais elle était posée sur cinq exercices dont TROIS se jouent très
// bien tout seul : la pipopipette, le Puissance 4 et le Sim sont réglés sur
// « une partie contre l'ordinateur ». Et l'othello, les dames et les échecs,
// qui ont exactement le même réglage, ne la portaient pas. Six jeux identiques,
// trois marqués, trois non.
//
// Parce que la marque répondait à DEUX questions à la fois :
//   · « mon élève est seul devant l'écran — peut-il l'ouvrir ? » ;
//   · « je cherche une activité à faire en binôme — laquelle ? »
// La première interdit, la seconde propose. Elles ne portent pas sur les mêmes
// exercices, et une seule marque ne pouvait pas répondre juste aux deux.
//
// ELLES SE DÉDUISENT TOUTES DEUX, plutôt que de se tenir à la main : la seconde
// se lit dans le réglage `mode` de l'exercice — celui qui offre « une partie à
// deux sur le même écran » se joue à deux, et c'est exactement les six jeux de
// plateau. Une liste écrite dériverait ; une déduction, non.

/**
 * IL FAUT ÊTRE DEUX pour ouvrir celui-là. Un élève seul y est bloqué.
 *
 * Deux façons de l'être : l'exercice ne sait rien faire d'autre (le Duel, les
 * Arpenteurs), ou bien le professeur l'a RÉGLÉ sur « à deux » — auquel cas ce
 * sont les réglages de l'étape qui tranchent, comme partout ailleurs.
 *
 * @param {Object|string} exoOuId
 * @param {Object} [reglages] les `overrides` de l'étape, s'il y en a
 */
export function estADeux(exoOuId, reglages = null) {
    const exo = typeof exoOuId === 'string' ? getExerciseById(exoOuId) : exoOuId;
    if (!exo) return false;
    if (exo.deuxJoueurs) return true;
    return { ...(exo.params || {}), ...(reglages || {}) }.mode === 'deux';
}

/**
 * IL PEUT SE JOUER À DEUX — c'est la question du professeur qui cherche une
 * activité de fin d'heure, et non celle de l'élève seul devant l'écran.
 *
 * Déduit du réglage : l'exercice qui propose « une partie à deux sur le même
 * écran » se joue à deux, qu'il soit réglé ainsi ou non.
 */
export function seJoueAussiADeux(exoOuId) {
    const exo = typeof exoOuId === 'string' ? getExerciseById(exoOuId) : exoOuId;
    if (!exo) return false;
    if (exo.deuxJoueurs) return true;
    return (paramSchemaOf(exo) || []).some(p =>
        p.id === 'mode' && (p.options || []).some(o => o.value === 'deux'));
}

/**
 * CET EXERCICE PEUT-IL RENDRE AUTRE CHOSE QUE 20 ?
 *
 * RÉMY : « est-ce que tous les exercices sont vraiment évaluables ? »
 *
 * Une note compte des questions ratées. Un exercice à générateur en produit
 * toujours — chaque item a une réponse attendue. Une activité, non : mesuré,
 * 28 sur 172 ne peuvent rien rater (voir SANS_NOTE dans `activities/index.js`),
 * et trois autres ne le peuvent que dans un de leurs réglages.
 *
 * On passe donc les RÉGLAGES de l'exercice, et pas seulement son identité :
 * les échecs notent « mat en deux » et ne notent pas une partie. Et ce sont
 * les réglages de L'ÉTAPE qui comptent quand il y en a — c'est là que le
 * professeur a choisi, le catalogue ne donne que le défaut.
 *
 * @param {Object|string} exoOuId
 * @param {Object} [reglages] les `overrides` de l'étape, s'il y en a
 */
export function estNotable(exoOuId, reglages = null) {
    const exo = typeof exoOuId === 'string' ? getExerciseById(exoOuId) : exoOuId;
    if (!exo) return true;
    if (exo.generatorId) return true;
    return activiteNotable(exo.activityId, { ...(exo.params || {}), ...(reglages || {}) });
}

export function getExerciseById(id) {
    return exercices.find(e => e.id === (legacyMap[id] || id)) || null;
}

/**
 * Compétences travaillées par un exercice. Déduites du générateur : le
 * catalogue n'a pas à les recopier, donc elles ne peuvent pas diverger.
 */
export function skillsOf(exo) {
    if (!exo) return [];
    if (exo.skills) return exo.skills.flatMap(matchSkills);
    const gen = exo.generatorId ? getGenerator(exo.generatorId) : null;
    return gen ? gen.resolvedSkills : [];
}

/**
 * Schéma de configuration d'un exercice : paramètres du générateur, puis de
 * l'activité. Un jeu autonome déclare encore son schéma en dur dans le
 * catalogue (`paramSchema`), faute de générateur pour le porter.
 */
export function paramSchemaOf(exo) {
    if (!exo) return [];
    if (exo.paramSchema) return exo.paramSchema;
    const gen = exo.generatorId ? getGenerator(exo.generatorId) : null;
    const act = exo.activityId ? getActivity(exo.activityId) : null;
    return [...((gen && gen.params) || []), ...((act && act.params) || [])];
}

/** Exercices permettant de travailler une compétence donnée. */
/**
 * LES EXERCICES QUI TRAVAILLENT UNE COMPÉTENCE — JAMAIS UN BROUILLON.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * CETTE FONCTION CHERCHAIT DANS LE CATALOGUE NON FILTRÉ, et ses deux seuls
 * appelants sont côté ÉLÈVE : le plan de révision (`ui/profileUI.js`) et la
 * remédiation (`core/remediation.js`, qui compose la « séance conseillée »).
 * Un exercice désactivé pouvait donc être PROPOSÉ à un élève, par la porte de
 * derrière, alors qu'il avait disparu du catalogue par la grande.
 *
 * TROUVÉ EN DÉSACTIVANT LE JARDIN à la demande de Rémy — pas par une relecture :
 * la sonde a montré six exercices sous le filtre « Non validé » là où le
 * catalogue n'en comptait qu'un, et les cinq autres venaient du plan de
 * révision, qui ne passe pas par `filterByStatus`.
 *
 * LE JARDIN N'EN SOUFFRAIT PAS — il porte `sansRevision: true`, « une lettre
 * posée dans un jardin ne se révise pas ». C'est un hasard, et c'est
 * exactement pourquoi on corrige : le prochain exercice qu'on éteindra
 * n'aura pas cette chance.
 *
 * `brouillon` VEUT DIRE INVISIBLE, le fichier des statuts l'écrit mot pour mot :
 * « gardé pour plus tard : invisible sauf filtre explicite ». Une règle posée
 * sur un seul des chemins qui mènent à l'élève ne ferme rien — c'est la leçon
 * de la semaine, payée quatre fois.
 *
 * ON NE TOUCHE PAS À `test` ICI : il veut dire « visible du professeur seul »,
 * et cette fonction n'a pas de quoi savoir qui regarde. Le jour où un exercice
 * passera en test, c'est l'appelant qui devra le dire.
 */
export function exercisesForSkill(skillId) {
    return exercices.filter(e => skillsOf(e).includes(skillId)
        && statusOf(e) !== STATUS.BROUILLON);
}
