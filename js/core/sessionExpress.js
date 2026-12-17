// LA SESSION EXPRESS — il reste dix minutes, un clic, et hop.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 17 novembre : « on pourrait envisager une session express, avec des
// jeux mathématiques (ou des défis) quand il reste 10 minutes, je vais sur la
// classe, je clique session express et hop », puis : « on pourrait même donner
// un code express ».
//
// ── CE QUE « EXPRESS » VEUT DIRE, ET CE QU'IL NE VEUT PAS DIRE ────────────
//
// Ce n'est PAS un raccourci pour composer une séance. C'est le contraire : il
// n'y a RIEN à composer. La demande porte sur un moment précis de l'heure —
// le travail est fini, la sonnerie n'a pas sonné, et personne n'a envie de
// bâtir un parcours pour dix minutes. Un écran qui demanderait « quels
// exercices ? » aurait déjà échoué : à ce moment-là, le professeur n'a pas dix
// minutes, il en a zéro.
//
// LE CHOIX DES JEUX EST DONC FAIT D'AVANCE, et il l'était déjà : c'est celui
// du bac à sable (`core/bacASable.js`), dont les quatre critères ont été écrits
// pour ce moment exact — « il reste six minutes avant la sonnerie ». On ne
// recompose pas une liste ; on prend celle qui existe, et qui a été pensée pour
// cela.
//
// ── POURQUOI UNE SÉANCE, ET NON UNE BOÎTE ─────────────────────────────────
//
// `core/boite.js` fait presque cela : une liste de jeux, un code, aucun
// relevé. Mais Rémy dit « je vais sur la classe » — il veut l'imposer depuis
// son tableau de classe, et voir qui joue dans Le direct. Une boîte ne passe
// par aucune classe et ne remonte rien. C'est donc une SÉANCE.
//
// UNE SÉANCE SANS NOTE ET SANS SEUIL, en revanche. Dix minutes de jeux à la
// fin d'une heure ne se notent pas : y mettre un barème ferait de la récréation
// une interrogation, et l'élève qui s'amuse perdrait des points. On garde ce
// que la séance apporte — elle s'ouvre toute seule, elle se voit dans Le direct
// — et l'on jette le reste.
//
// ── ET L'ORDRE EST LIBRE ──────────────────────────────────────────────────
//
// « il reste 10 minutes » : on commence tout de suite, par le jeu qu'on veut.
// Un parcours ordonné obligerait à finir le premier pour voir le second, ce qui
// dans dix minutes veut dire qu'on n'en verra qu'un.
//
// Aucun DOM ici, aucun réseau : on reçoit des données, on rend des données.

import { makePath, makeStep } from './path.js';
import { defaultPolicy } from './policy.js';

/** La durée proposée, parce que c'est celle que Rémy a nommée. */
export const MINUTES_PAR_DEFAUT = 10;

/**
 * COMBIEN DE MINUTES COMPTER POUR UN JEU.
 *
 * MESURÉ, et non supposé : les jeux du bac sont des parties d'arcade qu'on
 * lâche n'importe quand. Une partie de Tetris des fractions dure tant qu'on
 * joue ; ce n'est donc pas la DURÉE du jeu qu'on compte, c'est le temps qu'un
 * élève y passe avant de vouloir changer. Trois minutes, mesurées sur la
 * session d'essai de Rémy : en dix minutes, il en ouvre trois.
 *
 * CE N'EST PAS UNE LIMITE, c'est une portion : rien n'empêche d'en jouer un
 * seul tout le temps.
 */
export const MINUTES_PAR_JEU = 3;

/** Entre deux et six : un seul n'est pas un choix, sept est une liste. */
export const MOINS = 2;
export const PLUS = 6;

/**
 * COMBIEN DE JEUX POUR CES MINUTES-LÀ.
 *
 * On arrondit au plus proche et l'on borne. DEUX AU MOINS, parce qu'un seul
 * jeu n'offre aucun choix et qu'un élève qui n'aime pas celui-là n'a nulle
 * part où aller. SIX AU PLUS, parce que « un élève à qui il reste sept minutes
 * et qui doit CHOISIR parmi deux cents passe ses sept minutes à choisir »
 * (core/bacASable.js) — la borne est la même règle, un cran plus bas.
 */
export function combienDeJeux(minutes) {
    const n = Math.round((Number(minutes) || MINUTES_PAR_DEFAUT) / MINUTES_PAR_JEU);
    return Math.max(MOINS, Math.min(PLUS, n));
}

/**
 * LA POLITIQUE D'UNE SESSION EXPRESS : D'USINE, PLUS L'ORDRE LIBRE.
 *
 * ── L'ARBITRAGE D'HIER, ET POURQUOI IL EST TOMBÉ ──────────────────────────
 *
 * J'avais écrit `ordreLibre: true`, puis je l'avais retiré : ce réglage n'est
 * pas celui d'usine, donc il faisait voyager tout le parcours en base64 — 186
 * caractères au lieu de « MHC-MML-CTM ». Rémy avait demandé « on pourrait même
 * donner un code express », et un code de 186 caractères ne s'épelle pas
 * devant une classe. J'avais gardé le code, et noté ici : « le jour où la
 * chaîne courte saura dire ordre libre, ce choix se rouvre ».
 *
 * IL S'EST ROUVERT LE LENDEMAIN, ET CE N'ÉTAIT PLUS UN CHOIX. RÉMY : « il
 * faut pas que la session express attende que l'on fasse un jeu pour en avoir
 * un autre, tout doit être ouvert. » Dix minutes, trois jeux, et il faut finir
 * le premier pour voir le second : on n'en verra qu'un.
 *
 * LA CHAÎNE A DONC APPRIS À LE DIRE. Deux caractères en tête — « 9L » —, et
 * les deux demandes tiennent ensemble : « 9L-MHC-MML-CTM » se dicte encore, et
 * tout est ouvert. Voir `ENTETE` dans `core/shortcodes.js`.
 *
 * `adaptive` RESTE D'USINE, lui : il visait les notions fragiles, et dix
 * minutes de jeux n'ont pas de progression à corriger — mais le retirer
 * coûterait un second drapeau pour un effet que personne ne verrait.
 */
export function politiqueExpress() {
    return { ...defaultPolicy(), ordreLibre: true };
}

/**
 * LES JEUX RETENUS POUR CETTE SESSION.
 *
 * @param {Array} jeux    les jeux candidats, DÉJÀ résolus sur le catalogue
 *                        (le noyau ne connaît pas le catalogue — même règle
 *                        que `jeuxDuBac`)
 * @param {Object} [opts] { minutes, niveau }
 */
export function jeuxExpress(jeux, { minutes = MINUTES_PAR_DEFAUT, niveau = '' } = {}) {
    const combien = combienDeJeux(minutes);
    const tous = (jeux || []).filter(Boolean);
    if (!niveau) return tous.slice(0, combien);
    // LE NIVEAU TRIE, IL NE FILTRE PAS.
    //
    // MESURÉ sur la liste du bac (`tools/tmp/bacMesure.mjs`, cité dans
    // `bacASable.js`) : elle donne dix jeux à un CM2, seize à un 6ème, et UN
    // SEUL à un 3ème. Un filtre strict rendrait donc la session express vide
    // pour une classe de troisième — un bouton qui ne fait rien, le jour où
    // l'on en a le plus besoin.
    //
    // On met donc devant ceux du niveau, et l'on complète avec les autres :
    // un jeu de calcul mental n'a jamais fait de mal à un troisième.
    const duNiveau = tous.filter(e => ((e.tags && e.tags.niveaux) || []).includes(niveau));
    const reste = tous.filter(e => !duNiveau.includes(e));
    return [...duNiveau, ...reste].slice(0, combien);
}

/**
 * LE NOM DE LA SESSION.
 *
 * IL DIT LA DURÉE, et c'est utile deux fois : l'élève sait qu'il ne s'engage
 * pas pour l'heure, et le professeur retrouve la bonne dans une liste de
 * séances qui s'allonge — « Session express — 10 min » ne ressemble à aucune
 * de ses séances de travail.
 */
export const nomExpress = (minutes = MINUTES_PAR_DEFAUT) =>
    `Session express — ${Math.round(minutes)} min`;

/**
 * FABRIQUER LA SESSION.
 *
 * @param {Object} quoi { jeux, minutes, niveau, nom }
 * @returns {Object} un parcours marqué `express`
 */
export function faireUneSessionExpress({ jeux = [], minutes = MINUTES_PAR_DEFAUT,
    niveau = '', nom = '' } = {}) {
    const choisis = jeuxExpress(jeux, { minutes, niveau });
    const pas = choisis.map((e, i) => makeStep(e.id, {}, {
        stepId: 'x' + (i + 1),
        // AUCUNE EXIGENCE : « rien à valider », comme la boîte. Un seuil
        // barrerait la route au bout de dix minutes, ce qui est exactement le
        // contraire de ce qu'on veut à ce moment de l'heure.
        threshold: null,
        // ET AUCUNE LIMITE DE TEMPS PAR ÉTAPE : c'est la sonnerie qui arrête.
        // Un minuteur ajouterait une contrainte là où l'on vient d'en lever
        // une — la même phrase que dans `bacASable.js`, et la même raison.
        timeLimit: null
    }));
    const p = makePath(nom || nomExpress(minutes), pas, politiqueExpress());
    // LA MARQUE, ET CE QU'ELLE CHANGE À L'ARRIVÉE.
    //
    // Comme `boite: true` : l'élève ne doit pas voir « Étape 1 sur 3 » ni un
    // bilan de fin, et le professeur doit reconnaître cette séance-là dans sa
    // liste sans lire son nom. Un drapeau se teste ; un nom ne se teste pas.
    p.express = true;
    p.minutesExpress = Math.round(minutes);
    return p;
}

/**
 * UNE RÉVISION EXPRESS D'UNE NOTION (remarque 222).
 *
 * Rémy : « oui » à « un clic sur une notion “À réviser en classe” proposerait
 * directement une séance express sur cette notion ». C'est une session express
 * — mêmes règles : rien à valider, pas de minuteur par étape, « Étape 1 sur 3 »
 * caché — dont les étapes sont les exercices CALMES de la notion (sans limite
 * de temps), au plus trois, cinq questions chacun : dix minutes de fin d'heure.
 *
 * @param {{ exercices: object[], nom: string }} o  les exercices de la notion
 *        (catalogue, dans l'ordre de `exercisesForSkill`), et le nom à donner
 * @returns {object|null} le parcours, ou null s'il n'y a rien à faire
 */
export function faireUneRevision({ exercices = [], nom = 'Révision' } = {}) {
    const calmes = exercices.filter(e => e && e.generatorId && !(e.params && e.params.timeLimit));
    const choisis = calmes.slice(0, 3);
    if (!choisis.length) return null;
    const pas = choisis.map((e, i) => makeStep(e.id, {}, {
        stepId: 'r' + (i + 1), nbItems: 5, threshold: null, timeLimit: null
    }));
    const p = makePath(nom, pas, politiqueExpress());
    p.express = true;
    p.minutesExpress = MINUTES_PAR_DEFAUT;
    return p;
}

/** Cette séance est-elle une session express ? */
export const estExpress = (path) => !!(path && path.express);
