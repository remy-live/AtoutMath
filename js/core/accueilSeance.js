// LA FENÊTRE D'ACCUEIL D'UNE SÉANCE — ce qu'elle dit, sans rien dessiner
// (remarque 235).
//
// RÉMY, 18 décembre : « quand j'impose une séance […] un petit message du genre
// Bonjour Jade et une phrase sympa et ou mathématique et ce qu'il faut revoir
// et les forces mais en très court », puis, devant la maquette : « je ne
// mettrais pas Tu tiens. Je mettrais Tes points forts et À revoir », « cette
// popup fait partie du réglage de la séance et par défaut c'est activé », et
// « je peux rajouter pour la séance un message global ».
//
// CE MODULE NE TOUCHE NI AU DOM NI AU STOCKAGE : il se lit dans une épreuve en
// deux millisecondes. L'écran est dans `ui/accueilSeanceUI.js`.

import { bilanEleve } from './bilan.js';

/** Combien de lignes au plus dans chaque case : « en très court ». */
const AU_PLUS = 2;

/**
 * LE RÉGLAGE DE LA SÉANCE. Rangé sur le parcours (`path.accueil`), HORS de la
 * forme compacte qui calcule son identité : changer le message ne doit pas
 * faire d'une séance une autre, sans quoi son bilan se couperait en deux.
 *
 * ALLUMÉ PAR DÉFAUT, et c'est l'ABSENCE du réglage qui le dit : tous les
 * parcours déjà enregistrés, qui n'en ont pas, l'ont donc allumé.
 * @param {object} path
 * @returns {{actif:boolean, message:string}}
 */
export function accueilDe(path) {
    const a = (path && path.accueil) || {};
    return {
        actif: a.actif !== false,
        message: String(a.message || '').slice(0, 600)
    };
}

/**
 * LA RÉSERVE DE PHRASES : des curiosités vraies, et des encouragements.
 *
 * VRAIES, ET VÉRIFIÉES UNE À UNE — une curiosité fausse dans la bouche du
 * professeur est pire qu'aucune. Pas de fraction écrite à plat : l'écran passe
 * tout par `afficherEnColonnes`, mais on n'en a pas besoin ici.
 */
export const PHRASES = [
    'Un nombre premier n\'a que deux diviseurs : 1 et lui-même. 97 en est un. Saurais-tu en trouver un plus grand ?',
    '1 + 2 + 3 + … + 100 = 5 050. Gauss l\'a trouvé de tête, enfant, en faisant des paires qui valent toutes 101.',
    'Dans n\'importe quel triangle, la somme des trois angles vaut 180°.',
    '111 111 111 × 111 111 111 = 12 345 678 987 654 321. Joli, non ?',
    'Un nombre est divisible par 9 quand la somme de ses chiffres l\'est : 738 → 7 + 3 + 8 = 18.',
    'Si tu doubles le côté d\'un carré, son aire est multipliée par 4.',
    'Un carré est à la fois un rectangle et un losange.',
    'Multiplier par 0,5, c\'est prendre la moitié.',
    'Le chiffre des unités d\'un carré parfait n\'est jamais 2, 3, 7 ni 8.',
    'Une erreur, c\'est une information : elle te montre où regarder.',
    'Prends le temps de lire chaque question jusqu\'au bout.',
    'Chaque bonne réponse d\'aujourd\'hui est un pas de plus.'
];

/**
 * Une phrase de la réserve, jamais la même que la dernière.
 * @param {number} graine   un entier quelconque (le jour, par exemple)
 * @param {number} [derniere]  l'indice de la phrase montrée la fois d'avant
 * @returns {{indice:number, phrase:string}}
 */
export function phraseDuJour(graine, derniere = -1) {
    const n = PHRASES.length;
    let i = ((Math.floor(Math.abs(Number(graine) || 0)) % n) + n) % n;
    if (i === derniere) i = (i + 1) % n;
    return { indice: i, phrase: PHRASES[i] };
}

/**
 * TES POINTS FORTS, À REVOIR — tirés de ses propres résultats.
 *
 * ON NE MONTRE QUE CE QU'ON A MESURÉ, comme les Pages pour les parents :
 * `bilanEleve` ne range dans `forces` et `difficultes` que les notions
 * `fiable`. Une notion vue deux fois rangée dans « À revoir » ferait croire à
 * un élève qu'il échoue là où il n'a encore rien fait.
 *
 * « À REVOIR AUJOURD'HUI » quand la notion fait partie de la séance : l'élève
 * comprend alors pourquoi on la lui donne. Sinon, « À revoir » tout court.
 *
 * @param {Array} evenements   le journal de l'élève
 * @param {string[]} [skillsDeLaSeance]  compétences travaillées par la séance
 * @returns {{forts:string[], revoir:string[], aujourdhui:boolean, assez:boolean}}
 */
export function forcesEtRevoir(evenements, skillsDeLaSeance = []) {
    const b = bilanEleve(evenements || []);
    const dansLaSeance = new Set(skillsDeLaSeance || []);
    const forts = (b.forces || []).slice(0, AU_PLUS).map(c => c.nom);
    const fragiles = (b.difficultes || []);
    // CELLES DE LA SÉANCE PASSENT DEVANT : c'est ce qu'on fait aujourd'hui.
    const choisies = [...fragiles.filter(c => dansLaSeance.has(c.skillId)),
        ...fragiles.filter(c => !dansLaSeance.has(c.skillId))].slice(0, AU_PLUS);
    return {
        forts,
        revoir: choisies.map(c => c.nom),
        aujourdhui: choisies.length > 0 && choisies.every(c => dansLaSeance.has(c.skillId)),
        assez: !!b.assez
    };
}

/**
 * LE CONTENU ENTIER DE LA FENÊTRE, prêt à dessiner.
 * @param {{prenom?:string, path:object, evenements?:Array, skills?:string[], graine?:number, derniere?:number}} o
 */
export function contenuDeLAccueil(o) {
    const a = accueilDe(o.path);
    const prenom = String(o.prenom || '').trim();
    const p = phraseDuJour(o.graine || 0, o.derniere);
    const fr = forcesEtRevoir(o.evenements, o.skills);
    return {
        bonjour: prenom ? `Bonjour ${prenom}` : 'Bonjour',
        phrase: p.phrase, indicePhrase: p.indice,
        forts: fr.forts, revoir: fr.revoir, aujourdhui: fr.aujourdhui,
        message: a.message
    };
}

/** Tout le texte qu'il y a à lire, pour régler le décompte. */
export function texteALire(c) {
    return [c.bonjour, c.phrase, ...c.forts, ...c.revoir, c.message].filter(Boolean).join(' ');
}
