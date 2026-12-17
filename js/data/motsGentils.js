// LE BONJOUR, ET UNE PHRASE GENTILLE.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 126) : « Ce serait bien que le logiciel note
// Bonjour Rémy (ou le prénom de l'élève) un peu comme ce que tu fais quand
// j'ouvre ton logiciel et une phrase gentille et motivante ».
//
// UNE PHRASE PAR JOUR, PAS PAR AFFICHAGE. L'écran du parcours se redessine à
// chaque retour d'exercice ; une phrase qui changerait à chaque fois deviendrait
// un clignotement qu'on ne lit plus. Elle change le lendemain, et deux élèves
// assis côte à côte n'ont pas la même (le prénom entre dans le tirage).
//
// DES PHRASES QUI NE MENTENT PAS. Elles ne disent pas « bravo » à quelqu'un qui
// n'a encore rien fait, ni « tu es le meilleur » : elles parlent de l'effort et
// du chemin, ce qui est vrai pour tous les élèves de la classe, celui qui peine
// compris. Le professeur, lui, est vouvoyé — comme partout dans son espace.

/** Pour l'élève : tutoyé, court, sur l'effort et le chemin. */
export const PHRASES_ELEVE = [
    'Chaque étape réussie est un pas de plus : aujourd’hui, tu vas plus loin qu’hier.',
    'Une erreur, c’est une information. Tu as le droit d’en faire, c’est comme ça qu’on apprend.',
    'Prends ton temps pour lire la question : c’est la moitié de la réponse.',
    'Tu n’as pas besoin d’aller vite. Tu as besoin d’avancer.',
    'Ce qui est difficile aujourd’hui sera facile dans quelques semaines.',
    'Quand ça bloque, relis, essaie, recommence : c’est exactement ce que font les mathématiciens.',
    'Un petit pas chaque jour, et l’on finit par traverser des montagnes.',
    'Ton cerveau grandit à chaque fois que tu cherches, même quand tu te trompes.',
    'Pose ton calcul au brouillon : ce qui est écrit ne s’oublie pas.',
    'Tu as déjà réussi des choses qui te semblaient impossibles avant.',
    'Concentre-toi sur la question d’aujourd’hui : c’est la seule qui compte maintenant.',
    'Demander de l’aide, ce n’est pas abandonner, c’est avancer plus intelligemment.',
    'Chaque bonne réponse, tu l’as trouvée toi-même. Personne ne peut te la reprendre.',
    'Les mathématiques, ça s’apprend : personne ne naît en sachant faire une division.',
    'Respire, lis, réfléchis : tu as tout ce qu’il faut pour réussir.',
    'Le plus dur, c’est de commencer. La suite vient toute seule.',
    'Vérifie ton résultat : un bon mathématicien se relit toujours.',
    'Tu progresses même quand tu ne le vois pas encore.',
    'Fais de ton mieux, pas de la perfection.',
    'Aujourd’hui est une bonne journée pour apprendre quelque chose de nouveau.',
    'Si une étape résiste, c’est qu’elle a quelque chose à t’apprendre.',
    'Garde ta curiosité : c’est elle qui fait aimer les maths.',
    'Une question à la fois, et tout devient plus simple.',
    'Tu peux être fier de chaque effort, pas seulement des bonnes réponses.',
    'Ce que tu travailles aujourd’hui, tu le sauras pour longtemps.',
    'Faire un schéma aide souvent à voir la réponse.',
    'Il n’y a pas de question bête : il n’y a que des questions qu’on n’ose pas poser.',
    'Ton professeur a préparé cette séance pour toi : à toi de jouer !',
    'Lis l’énoncé jusqu’au bout avant de te lancer : il cache souvent un indice.',
    'Chaque séance terminée est une victoire.'
];

/** Pour le professeur : vouvoyé, sur la classe et le métier. */
export const PHRASES_PROF = [
    'Vos séances sont prêtes à faire avancer chaque élève à son rythme.',
    'Une bonne séance commence par une bonne question : vous l’avez déjà préparée.',
    'Chaque exercice donné aujourd’hui est un pas de plus pour vos élèves.',
    'Les erreurs de vos élèves sont précieuses : le carnet les garde pour vous.',
    'Un regard sur le direct suffit pour voir qui a besoin de vous.',
    'Vos élèves apprennent mieux quand ils savent où ils vont : la carte le leur montre.',
    'Belle journée de classe à vous !',
    'Ce que vous semez aujourd’hui, vos élèves le récolteront au brevet.',
    'Une séance courte et bien choisie vaut mieux qu’une longue.',
    'Prenez le temps qu’il faut : le logiciel garde tout.'
];

/** Un petit nombre tiré d'un texte — le même texte donne toujours le même. */
function empreinte(texte) {
    let h = 0;
    for (const c of String(texte || '')) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return h;
}

/** Le rang du jour dans l'année, pour qu'une phrase tienne toute la journée. */
function jourDeLAnnee(d) {
    const debut = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - debut) / 86400000);
}

/**
 * LE PRÉNOM SEUL, sans nom de famille ni initiale : « Rémy Martin » → « Rémy »,
 * « Tom B. » → « Tom ». Un nom générique (« Élève », « Professeur ») ne se
 * dit pas : « Bonjour Élève ! » serait pire que « Bonjour ! ».
 */
export function prenomSeul(nom) {
    return sansGenerique(String(nom || '').trim().split(/\s+/)[0] || '');
}

/**
 * LE NOM DU PROFESSEUR, DIT SANS CRIER (remarque 224).
 *
 * Le nom du compte s'écrit souvent comme une liste d'appel : « DUPONT » ou
 * « DUPONT Marie ». Rémy lisait « Bonjour DEVODDERE ! » en capitales, ce qui
 * sonne comme un appel au tableau. On prend le mot qui n'est PAS en capitales
 * — le prénom — quand il y en a un ; sinon le nom, en minuscules avec sa
 * majuscule : « Bonjour Dupont ! ».
 */
export function prenomDuProf(nom) {
    const mots = String(nom || '').trim().split(/\s+/).filter(Boolean);
    const prenom = mots.find(m => m !== m.toUpperCase()) || mots[0] || '';
    const dit = prenom === prenom.toUpperCase()
        ? prenom.toLowerCase().replace(/(^|[-'’])(\p{L})/gu, (t, sep, l) => sep + l.toUpperCase())
        : prenom;
    return sansGenerique(dit);
}

function sansGenerique(p) {
    if (!p || /^(élève|eleve|professeur|prof)$/i.test(p)) return '';
    return p;
}

/**
 * LE PRÉNOM D'UN ÉLÈVE INSCRIT AU REGISTRE DE LA CLASSE.
 *
 * Le registre s'écrit « NOM Prénom », l'ordre de l'appel (core/collerListe.js) :
 * « Bernard Tom » → « Tom ». MESURÉ (tools/parcoursEnLacets.mjs) : prendre le
 * premier mot faisait dire « Bonjour Bernard ! » à Tom, pendant que la pastille
 * du haut disait « Tom » — elle prenait le dernier mot depuis le début.
 *
 * QUAND LE NOM DE FAMILLE EST EN CAPITALES, ce sont tous les mots qui ne le
 * sont pas : « DE LA FONTAINE Jean » → « Jean », « DUPONT Marie Claire » →
 * « Marie Claire » (le dernier mot n'en aurait gardé que la moitié). Sinon, le
 * dernier mot. La pastille du haut (app.js) emprunte cette règle : deux règles
 * pour un prénom, c'est deux occasions de dire deux noms différents au même
 * élève.
 */
export function prenomDuRegistre(nom) {
    const mots = String(nom || '').trim().split(/\s+/).filter(Boolean);
    if (!mots.length) return '';
    const enCapitales = (m) => m.length > 1 && /\p{Lu}/u.test(m) && m === m.toLocaleUpperCase('fr');
    const autres = mots.filter(m => !enCapitales(m));
    if (autres.length && autres.length < mots.length) return sansGenerique(autres.join(' '));
    return sansGenerique(mots[mots.length - 1]);
}

/**
 * LE PRÉNOM À DIRE À L'ÉLÈVE DE CE PROFIL, ou '' quand on ne le connaît pas.
 *
 * Rattaché à sa classe, c'est le registre qui le dit. Sur un profil de la
 * maison, c'est le nom qu'on lui a donné — sauf « Mon profil », le nom de
 * départ (core/profile.js) que personne ne change sur l'ordinateur de la salle :
 * « Bonjour Mon ! » serait pire que « Bonjour ! ».
 */
export function prenomDeLEleve(profil) {
    if (!profil) return '';
    const inscrit = profil.remote && profil.remote.firstName;
    if (inscrit) return prenomDuRegistre(inscrit);
    const nom = String(profil.name || '').trim();
    return nom === 'Mon profil' ? '' : prenomSeul(nom);
}

/**
 * LA SALUTATION DU JOUR.
 *
 * @param {object} o
 * @param {string} [o.nom]   le nom tel que le logiciel le connaît (« Prénom Nom »)
 * @param {string} [o.prenom] le prénom, quand il est déjà connu
 * @param {'eleve'|'prof'} [o.pour]
 * @param {Date} [o.quand]
 * @returns {{ salut: string, phrase: string }}
 */
export function salutation({ nom = '', prenom: connu, pour = 'eleve', quand = new Date() } = {}) {
    // `prenom` quand on le sait déjà (prenomDeLEleve) ; sinon on le tire de `nom`.
    const prenom = connu !== undefined ? sansGenerique(String(connu).trim())
        : (pour === 'prof' ? prenomDuProf(nom) : prenomSeul(nom));
    // « BONSOIR » À PARTIR DE 18 HEURES : l'élève qui révise le soir chez lui
    // n'est pas accueilli comme le matin en classe.
    const mot = quand.getHours() >= 18 ? 'Bonsoir' : 'Bonjour';
    const liste = pour === 'prof' ? PHRASES_PROF : PHRASES_ELEVE;
    const rang = (jourDeLAnnee(quand) + empreinte(prenom)) % liste.length;
    return { salut: prenom ? `${mot} ${prenom} !` : `${mot} !`, phrase: liste[rang] };
}
