// CE QUE L'APPLICATION SAIT DEMANDER AU SERVEUR, CÔTÉ PROFESSEUR.
//
// Rémy : « je ne peux rien configurer », « je n'ai rien pour gérer les élèves »,
// « fais moi qqch de classe, de beau, de simple ».
//
// Ce module ne dessine rien. Il ne fait qu'une chose, et il la fait pour tout
// l'espace professeur : parler au serveur, et rendre une réponse qu'on peut
// afficher sans réfléchir. Les écrans, eux, n'ont pas à savoir qu'il existe un
// jeton, un code d'erreur HTTP ou un délai d'attente.
//
// UNE SEULE FAÇON D'ÉCHOUER, ET ELLE EST EN FRANÇAIS. Chaque appel rend soit ce
// qu'on a demandé, soit un objet `{ erreur }` dont le texte est une phrase que
// le professeur peut lire. C'est ce qui manquait le plus : l'écran disait
// « identifiez-vous » pour quatre pannes différentes, et Rémy — qui venait
// justement de s'identifier — n'avait aucun moyen de comprendre.

import { jetonProf, oublierProf } from './verrouProf.js';
import { adresseApiDeduite } from './portail.js';

/** Combien de temps on attend le serveur avant de rendre la main. */
const PATIENCE = 12000;

/**
 * UN APPEL AU SERVEUR, AVEC LE JETON DU PROFESSEUR.
 *
 * @param {string} route  par ex. `/teacher/roster`
 * @param {object} corps  ce qu'on envoie
 * @returns {Promise<object>} la réponse, ou `{ erreur: 'phrase en français' }`
 */
export async function auServeur(route, corps = {}) {
    const j = jetonProf();
    if (!j || !j.token) {
        return { erreur: "Vous n'êtes pas identifié. Repassez en mode élève puis en mode "
            + 'professeur pour retaper votre mot de passe.' };
    }
    let r;
    try {
        r = await fetch(adresseApiDeduite() + route, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + j.token },
            body: JSON.stringify(corps),
            signal: AbortSignal.timeout(PATIENCE)
        });
    } catch (e) {
        return { erreur: 'Le serveur ne répond pas. Vos classes sont intactes — '
            + 'on ne les voit simplement pas d\'ici pour l\'instant.' };
    }

    let data = null;
    try { data = await r.json(); } catch (e) { data = null; }

    // DEUX REFUS QUI SE RESSEMBLENT, ET QU'IL NE FAUT SURTOUT PAS CONFONDRE.
    //
    // Le serveur distingue « jeton manquant » de « jeton invalide », et cette
    // nuance-là vaut une semaine de tâtonnements.
    //
    //   · `bad_token` — le jeton est arrivé et ne vaut rien. C'est le cas après
    //     une réinstallation, qui change le secret de signature : on l'oublie,
    //     et l'on demande de se reconnecter. C'est juste ;
    //   · `no_token` — le serveur n'a RIEN REÇU, alors qu'on vient de l'envoyer.
    //     Le jeton est donc bon : il s'est perdu EN ROUTE. C'est ce que fait
    //     Apache par défaut quand PHP tourne en CGI ou php-fpm — il garde
    //     l'en-tête `Authorization` pour son propre système d'authentification.
    //
    // ON NE JETTE PLUS UN JETON QUI N'A RIEN FAIT. Le confondre avec l'autre
    // cas envoyait Rémy retaper son mot de passe à chaque écran, pour rien : la
    // connexion réussissait (le mot de passe voyage dans le CORPS de la
    // requête), et l'appel suivant échouait encore. Une boucle sans issue, et
    // rien à l'écran pour la comprendre.
    if (r.status === 401 || r.status === 403) {
        const pourquoi = data && data.error;
        if (pourquoi === 'no_token') {
            return { erreur: "Le serveur n'a pas reçu votre identification, alors qu'elle a "
                + 'bien été envoyée : elle se perd entre Apache et PHP. Votre mot de passe '
                + "n'y est pour rien — inutile de le retaper. Ouvrez la page de Santé : la "
                + "ligne « L'en-tête d'autorisation » le dit et explique quoi faire." };
        }
        oublierProf();
        return { erreur: 'Votre connexion a expiré — cela arrive après une réinstallation '
            + 'du site. Repassez en mode élève puis en mode professeur.' };
    }
    if (!r.ok) {
        // Le serveur explique lui-même ce qu'il refuse, et il le fait en
        // français : on n'a rien de mieux à écrire par-dessus.
        return { erreur: (data && data.message) || 'Le serveur a refusé (code ' + r.status + ').' };
    }
    return data || {};
}

/**
 * ENVOYER UN FICHIER, AVEC SA PROGRESSION. `fetch` ne dit pas où en est un envoi,
 * et dix mégaoctets par le wifi d'un collège durent : sans barre, on reclique.
 * Même contrat que `auServeur` : la réponse, ou `{ erreur }` en français.
 */
export function envoyerUnFichier(route, formulaire, progres = () => {}) {
    const j = jetonProf();
    if (!j || !j.token) return Promise.resolve({ erreur: "Vous n'êtes pas identifié." });
    return new Promise(rendre => {
        const x = new XMLHttpRequest();
        x.open('POST', adresseApiDeduite() + route);
        x.setRequestHeader('Authorization', 'Bearer ' + j.token);
        x.upload.onprogress = (e) => { if (e.lengthComputable) progres(e.loaded / e.total); };
        x.onerror = () => rendre({ erreur: 'L\'envoi a été coupé. Vérifiez la connexion, puis réessayez.' });
        x.onload = () => {
            let d = null;
            try { d = JSON.parse(x.responseText); } catch (e) { d = null; }
            if (x.status >= 200 && x.status < 300 && d) return rendre(d);
            rendre({ erreur: (d && d.message) || (x.status === 413
                ? 'Fichier trop lourd pour cet hébergement.' : 'Le serveur a refusé (code ' + x.status + ').') });
        };
        x.send(formulaire);
    });
}

/**
 * LA LISTE DES CLASSES A CHANGÉ — que ceux qui la gardent en mémoire l'oublient.
 *
 * `donnerSeance.js` garde la liste quinze secondes pour ne pas la redemander à
 * chaque ouverture du panneau. Ce cache était vidé à la SUPPRESSION d'une
 * classe, et nulle part ailleurs : une classe qu'on venait de créer n'existait
 * pas encore pour le panneau « À qui ce parcours est donné », et rien ne
 * disait pourquoi. On annonce donc le changement, et c'est à ceux qui gardent
 * une copie d'écouter — le noyau n'a pas à connaître leurs caches.
 */
function laListeABouge() {
    if (typeof document !== 'undefined') {
        document.dispatchEvent(new CustomEvent('classes_updated'));
    }
}

/** Les classes du professeur. Rend un tableau, ou `{ erreur }`. */
export async function mesClasses() {
    const d = await auServeur('/teacher/classes', { action: 'list' });
    if (d.erreur) return d;
    return Array.isArray(d.classes) ? d.classes : { erreur: 'Réponse inattendue du serveur.' };
}

/**
 * Les classes où il y a quelqu'un en ce moment, la plus peuplée d'abord :
 * `[{ classId, nom, enLigne }]`, ou `{ erreur }`. C'est ce qui allume « Le
 * direct » dans la barre du haut (js/ui/builder.js).
 */
export async function elevesEnLigne() {
    const d = await auServeur('/teacher/en-ligne', {});
    if (d.erreur) return d;
    return Array.isArray(d.classes) ? d.classes : { erreur: 'Réponse inattendue du serveur.' };
}

/**
 * Ce que dit « Le direct » de la barre du haut : la classe la plus peuplée,
 * son nombre d'élèves en ligne, et « +1 » s'il y en a une autre. `null` quand
 * personne n'est là — le bouton se cache.
 */
export function libelleDuDirect(classes) {
    if (!Array.isArray(classes) || !classes.length) return null;
    const c = classes[0];
    const autres = classes.length - 1;
    return {
        classId: c.classId,
        classe: c.nom,
        nb: c.enLigne + (autres ? ' +' + autres : ''),
        aria: 'Ouvrir le direct de ' + c.nom + ' : ' + c.enLigne
            + (c.enLigne > 1 ? ' élèves en ligne' : ' élève en ligne')
            + (autres ? ', et ' + autres + (autres > 1 ? ' autres classes' : ' autre classe') : ''),
    };
}

/** Créer une classe. Rend la classe créée, ou `{ erreur }`. */
export async function creerClasse(nom, niveau = '') {
    const d = await auServeur('/teacher/classes',
        { action: 'create', name: nom, level: niveau || null });
    if (d.erreur) return d;
    // Le serveur rend expressément celle qu'il vient de créer : la chercher en
    // tête d'une liste triée à la seconde ouvrait parfois la mauvaise.
    laListeABouge();
    return d.creee || { erreur: 'La classe a peut-être été créée : rechargez pour voir.' };
}

export const listeDeClasse = (classId) => auServeur('/teacher/roster', { classId, action: 'list' });

/**
 * LES RÉGLAGES DU SITE — ceux qui valent pour tout le monde.
 *
 * Rémy : « le mode libre, mets-le en bouton dans ma zone prof ». Sans argument
 * on lit ; avec, on écrit. La route rend l'état APRÈS écriture, ce qui évite
 * de deviner : c'est le serveur qui dit où l'on en est, pas le bouton.
 */
export const reglagesDuSite = (changements = {}) =>
    auServeur('/teacher/reglages', changements);

/**
 * CE QUE LES ÉLÈVES ONT SIGNALÉ — toutes classes confondues.
 *
 * Rémy : « un bouton désactivable ou non qui permet à l'élève d'envoyer un bug
 * et de prendre une photo d'écran ».
 *
 * PAS DE `classId`, ET C'EST LE FOND DU SUJET. Un signalement parle du
 * LOGICIEL, pas d'une classe : « le clavier recouvre l'énoncé » arrive des 5eB
 * comme des 4eA. Obliger à regarder classe par classe, ce serait faire faire à
 * Rémy le tri que la machine fait en une requête.
 *
 * LA PHOTO N'EST PAS DANS LA LISTE : quatre cents kilo-octets par signalement,
 * pour un écran qui en ouvrira peut-être une. On la demande quand on la
 * regarde, et pas avant.
 */
/**
 * LE JOURNAL DES CONNEXIONS D'UNE CLASSE — les deux cents dernières.
 *
 * Rémy : « J'aimerai aussi que tu enregistres les connexions que je puisse
 * suivre ce qu'ils font ».
 */
export const lesConnexions = (classId) =>
    auServeur('/teacher/connexions', { classId });

export const lesSignalements = () => auServeur('/teacher/signalements', { action: 'list' });
export const photoDuSignalement = (id) => auServeur('/teacher/signalements', { action: 'photo', id });
export const classerSignalement = (id, traite) =>
    auServeur('/teacher/signalements', { action: 'traite', id, traite });
export const effacerSignalement = (id) =>
    auServeur('/teacher/signalements', { action: 'supprimer', id });
export const apercuDeListe = (classId, texte, codeCommun) =>
    auServeur('/teacher/roster', { classId, action: 'apercu', texte, codeCommun });
export const importerListe = (classId, liste) =>
    auServeur('/teacher/roster', { classId, action: 'importer', liste });
// LE CODE PEUT MAINTENANT ÊTRE CHOISI. Sans deuxième argument, on tire au
// hasard comme avant — tous les appels existants gardent leur sens.
export const nouveauCode = (classId, studentId, codeChoisi = '') =>
    auServeur('/teacher/roster', { classId, action: 'code', studentId, codeChoisi });
// RENOMMER UN ÉLÈVE. Rémy : « il faut que ce soit simple de le renommer ».
export const renommerLEleve = (classId, studentId, pseudo) =>
    auServeur('/teacher/roster', { classId, action: 'pseudo', studentId, pseudo });
// CORRIGER LE PRÉNOM. Rémy : « changer le nom et le mdp avec un double clic ».
// C'était le seul des trois champs de la ligne que rien ne changeait.
export const corrigerLePrenom = (classId, studentId, prenom) =>
    auServeur('/teacher/roster', { classId, action: 'prenom', studentId, prenom });
export const refaireLesCodes = (classId, codeCommun = '') =>
    auServeur('/teacher/roster', { classId, action: 'codes', codeCommun });
export const retirerEleve = (classId, studentId) =>
    auServeur('/teacher/roster', { classId, action: 'retirer', studentId });
export const ecarterEleve = (classId, studentId, blocked) =>
    auServeur('/teacher/roster', { classId, action: 'bloquer', studentId, blocked });

/**
 * RENDRE SON PROFIL À UN SEUL ÉLÈVE, pendant la séance en cours.
 *
 * Rémy : « il ne peut accéder à son profil que si je l'y autorise ». Celui qui
 * a fini en avance, celui à qui l'on demande de relire son carnet d'erreurs —
 * donc un geste NOMINATIF, pris dans Le direct où la liste est déjà sous les
 * yeux. Il ne survit pas au changement de séance : une autorisation est donnée
 * pour une heure, pas pour l'année.
 */
export const ouvrirLeProfil = (classId, studentId, ouvert) =>
    auServeur('/teacher/roster',
        { classId, action: 'profil', studentId, ouvert: !!ouvert });

/**
 * LE TEMPS MAJORÉ D'UN ÉLÈVE (remarque 107) : '', 'tiers', 'moitie',
 * 'double' ou 'sans'. Il allonge le chrono des QCM qui en ont un ; le serveur
 * fait le calcul et n'envoie à l'élève que ses secondes.
 */
export const tempsMajore = (classId, studentId, temps) =>
    auServeur('/teacher/roster', { classId, action: 'temps', studentId, temps: String(temps || '') });

/** Et à toute la classe d'un coup — le geste de fin d'heure. */
export const ouvrirLesProfils = (classId, ouvert) =>
    auServeur('/teacher/class', { classId, action: 'profils', ouvert: !!ouvert });

/**
 * QUAND LE PROFIL REVIENT TOUT SEUL (remarque 116) : `true` = au bout d'une
 * heure à partir du moment où l'élève commence, s'il a fini une étape ;
 * `false` = dès sa première étape finie. Un réglage de CLASSE, qui ne
 * s'efface pas quand la séance change.
 */
export const reglerLeRetourDuProfil = (classId, uneHeure) =>
    auServeur('/teacher/class', { classId, action: 'profilHeure', uneHeure: !!uneHeure });

// L'ÉLÈVE TEST EST MIS À PART DÈS LA RÉCEPTION (remarque 227) : tout ce que
// le direct calcule — en ligne, grille, alarmes, qui a fini, erreur fréquente —
// lit `eleves`, qui ne le contient plus. Seules les rangées le rajoutent à la
// fin, marqué « test » (`eleveTest`).
export const leDirect = (classId) => auServeur('/teacher/live', { classId }).then((d) => {
    if (d && Array.isArray(d.eleves)) {
        d.eleveTest = d.eleves.find(e => e && e.test) || null;
        d.eleves = d.eleves.filter(e => !(e && e.test));
    }
    return d;
});
/**
 * LA DURÉE D'UNE QUESTION CHEZ SES ÉLÈVES, exercice par exercice — remarque
 * 163. `{ mesures: { exoId: { medianeMs, nombre } } }`, voir `handleTeacherDurees`.
 */
export const dureesDesClasses = () => auServeur('/teacher/durees', {});

/**
 * LES SÉANCES D'UNE CLASSE — celles qu'on lui a données, de la plus récente
 * à la plus ancienne.
 *
 * Rémy : « quand je clique sur une classe, il faut pouvoir voir la liste des
 * séances attitrées ». L'information était en base depuis le début ; il
 * manquait la porte pour la lire.
 */
export const seancesDeLaClasse = (classId) =>
    auServeur('/teacher/assign', { classId, action: 'list' });

export const renommerClasse = (classId, name, level) =>
    auServeur('/teacher/class', { classId, action: 'rename', name, level })
        .then(r => { laListeABouge(); return r; });
/**
 * FERMER LE CATALOGUE — ce geste s'appelait « mettre en pause », et ce n'en
 * était pas une.
 *
 * RÉMY : « je n'ai pas réussi à mettre toute la classe en pause ». Il avait ce
 * bouton sous les yeux, portant exactement ces mots, et il ne faisait pas cela :
 * il cache le CATALOGUE, ce qui ne se voit pas chez l'élève qui travaille déjà.
 * Le nom disait la chose voisine, donc personne ne cherchait ailleurs.
 */
export const fermerLeCatalogue = (classId, ferme) =>
    auServeur('/teacher/class', { classId, action: 'lock', locked: ferme });

/**
 * CE QUE LA CLASSE A DÉJÀ VU, pour l'épreuve d'automatismes.
 *
 * Rémy : « Ok allons-y pour les automatismes je te fais confiance ». Le
 * professeur coche un chapitre une fois ; la liste est gardée pour la classe.
 * Voir core/compositionAutomatismes.js pour sa forme.
 */
export const garderLesAutomatismes = (classId, reglage) =>
    auServeur('/teacher/class', { classId, action: 'automatismes', reglage });

/**
 * TOUT OUVRIR À LA CLASSE, POUR QUELQUES MINUTES — zéro referme tout de suite.
 *
 * Rémy : « quand on est en direct, les élèves font leur exercice et j'aimerais
 * par exemple 10 minutes avant la fin ouvrir tous les exercices ». Le serveur
 * range l'heure de fin : la porte se referme seule.
 */
export const toutOuvrir = (classId, minutes) =>
    auServeur('/teacher/class', { classId, action: 'toutOuvrir', minutes });

/**
 * METTRE TOUTE LA CLASSE EN PAUSE, MAINTENANT — le vrai geste.
 *
 * L'écran de chaque élève se couvre d'un voile qui porte le mot du professeur,
 * et SON TRAVAIL RESTE DESSOUS : quand on rend la main, il retrouve sa question
 * là où elle était. Un mot vide prend le défaut du serveur.
 */
export const mettreLaClasseEnPause = (classId, mot = '') =>
    auServeur('/teacher/class', { classId, action: 'pause', on: true, mot });

export const rendreLaMain = (classId) =>
    auServeur('/teacher/class', { classId, action: 'pause', on: false });
export const poserConsigne = (classId, notice) =>
    auServeur('/teacher/class', { classId, action: 'notice', notice });
export const viderClasse = (classId, confirmation) =>
    auServeur('/teacher/class', { classId, action: 'empty', confirmation });
export const supprimerClasse = (classId, confirmation) =>
    auServeur('/teacher/class', { classId, action: 'delete', confirmation })
        .then(r => { laListeABouge(); return r; });

/**
 * IMPOSER UNE SÉANCE À LA CLASSE, ou rendre le choix.
 *
 * Rémy : « lorsque les élèves se connectent, j'impose la séance, comme cela ils
 * n'ont rien à lancer ». Un identifiant vide lève l'imposition.
 */
/**
 * PROGRAMMER LA MISE EN DIRECT À UNE HEURE (remarque 222) — `des` en secondes.
 * Un identifiant vide annule la programmation.
 */
/**
 * L'ÉLÈVE TEST DE LA CLASSE (remarque 227) : son billet — identifiant et code,
 * refait à chaque demande —, ou sa remise à zéro (il repart de rien).
 */
export const billetDeLEleveTest = (classId) =>
    auServeur('/teacher/class', { classId, action: 'eleveTest', quoi: 'billet' });
export const remettreLEleveTest = (classId) =>
    auServeur('/teacher/class', { classId, action: 'eleveTest', quoi: 'remettre' });

export const programmerLaSeance = (classId, pathId, des, pleinEcran = false) =>
    auServeur('/teacher/class',
        { classId, action: 'programmer', pathId: pathId || '', des, pleinEcran: !!pleinEcran });

export const imposerLaSeance = (classId, pathId, pleinEcran = false) =>
    auServeur('/teacher/class',
        { classId, action: 'imposer', pathId: pathId || '', pleinEcran: !!pleinEcran });

/**
 * POSER (OU RETIRER) L'ÉCHÉANCE D'UN DEVOIR À LA MAISON.
 *
 * RÉMY, 18 novembre : « une séance qui s'ouvre et se ferme toute seule à une
 * date ». La date voyage dans `assignments.due_at` — la colonne existait
 * depuis le premier jour et n'avait jamais servi ; voir `core/devoir.js`, qui
 * dit pourquoi elle veut dire « à rendre » et pas « s'ouvre le ».
 *
 * ON RÉEMPLOIE `/teacher/assign`, QUI MET À JOUR L'EXISTANTE. Une route de
 * plus pour écrire une colonne de la même ligne serait une seconde porte sur
 * la même pièce — et c'est là que les deux finissent par ne plus dire la même
 * chose. Le serveur distingue la clef ABSENTE (il garde la date) de la clef à
 * `null` (il l'efface) : c'est ce qui permet au panneau des classes de
 * redonner une séance sans lui faire perdre son échéance.
 *
 * @param {string} classId
 * @param {string} pathId
 * @param {?number} rendreLe  l'instant (ms), ou null pour retirer la date
 */
export const poserLEcheance = (classId, pathId, rendreLe) =>
    auServeur('/teacher/assign', {
        classId, pathId,
        // LE SERVEUR RANGE DU TEXTE UTC, et l'élève le relit avec un « Z » :
        // voir `parcoursServeur.js`. Une date écrite dans le fuseau du
        // professeur ferait tomber le devoir une heure trop tôt ou trop tard,
        // et personne ne saurait pourquoi.
        dueAt: rendreLe
            ? new Date(rendreLe).toISOString().slice(0, 19).replace('T', ' ')
            : null
    });

/**
 * LE COMPTE À REBOURS, ET CE QU'IL FAIT À ZÉRO.
 *
 * `aZero` vaut 'terminer' (la séance est finie) ou 'pause' (on reprend la
 * parole). Zéro minute l'arrête.
 *
 * ON NE DIT PLUS « on ramasse les copies », ici non plus. Rémy : « ce sont pas
 * des copies lol ». La métaphore était dans ce commentaire avant d'être à
 * l'écran de l'élève — c'est généralement dans cet ordre que ça se passe.
 */
export const lancerLeChrono = (classId, minutes, aZero = 'terminer') =>
    auServeur('/teacher/class', { classId, action: 'chrono', minutes, aZero });

export const arreterLeChrono = (classId) =>
    auServeur('/teacher/class', { classId, action: 'chrono', minutes: 0 });

/** « +1 min », « −1 min » : l'instant de fin se déplace, le compte ne repart pas de zéro. */
export const allongerLeChrono = (classId, secondes) =>
    auServeur('/teacher/class', { classId, action: 'chrono', ajouter: secondes });

/**
 * OUVRIR OU FERMER LE BAC À SABLE de ceux qui ont fini.
 *
 * Rémy : « un élève qui a fini peut avoir une zone bac à sable avec des jeux ».
 * Il est ouvert par défaut ; ce geste sert à le fermer, pour les heures où
 * celui qui a fini doit relire ou aider son voisin.
 */
export const reglerLeBac = (classId, ferme, minutes = null, jeux = null) =>
    auServeur('/teacher/class', {
        classId, action: 'bac', ferme: !!ferme,
        // ET COMBIEN DE TEMPS IL DURE. Rémy : « un temps, réglé par vous ».
        // `null` ne touche pas à la durée — ouvrir et fermer le bac ne doit pas
        // effacer le quart d'heure qu'on avait posé.
        ...(minutes === null ? {} : { minutes: Math.max(0, Math.min(120, Number(minutes) || 0)) }),
        // ET CE QU'IL Y A DEDANS. Rémy : « pour le bac à sable j'aimerai quand
        // même bien pouvoir éditer le contenu ».
        //
        // MÊME RÈGLE QUE POUR LA DURÉE, et elle compte double ici : `null` ne
        // touche pas au contenu, si bien que fermer le bac à 10 h n'efface pas
        // les jeux choisis à 8 h. Un TABLEAU VIDE, lui, est une demande — « je
        // n'en veux aucun » — et il est transmis tel quel jusqu'à la colonne.
        ...(jeux === null ? {} : { jeux: (Array.isArray(jeux) ? jeux : []).map(String) })
    });

export const envoyerUnMot = (classId, body, studentId = '') =>
    auServeur('/teacher/message', { classId, body, studentId });

/**
 * SOUFFLER UN INDICE À UN ÉLÈVE — et à un seul.
 *
 * Rémy : « la possibilité de […] envoyer un indice ».
 *
 * `studentId` n'a pas de valeur par défaut, contrairement au mot, et c'est
 * délibéré : un indice envoyé à toute la classe est une réponse donnée à
 * vingt-cinq élèves qui n'en avaient pas besoin. Le serveur le refuse aussi —
 * on ne compte pas sur l'écran pour tenir une règle.
 */
export const soufflerUnIndice = (classId, body, studentId) =>
    auServeur('/teacher/message', { classId, body, studentId, genre: 'indice' });
export const lesMots = (classId) => auServeur('/teacher/message', { classId, action: 'list' });

export const creerUnProfesseur = (displayName, email, password) =>
    auServeur('/teacher/signup', { action: 'create', displayName, email, password });
export const lesProfesseurs = () => auServeur('/teacher/signup', { action: 'list' });
/**
 * @param {string} teacherId
 * @param {'reprendre'|'effacer'} classes  ce qu'on fait de ses classes
 * @param {string} confirmation            'EFFACER', exigé pour `effacer`
 */
export const retirerUnProfesseur = (teacherId, classes = 'reprendre', confirmation = '') =>
    auServeur('/teacher/signup', { action: 'remove', teacherId, classes, confirmation });

/**
 * FERMER LA CLASSE EN DEHORS D'UNE SÉANCE IMPOSÉE, AVEC SON MOT.
 *
 * RÉMY : « j'aimerai aussi le fait de bloquer les élèves chez eux. C'est à dire
 * que juste la séance imposée fonctionne mais par contre si il se connecte, on
 * leur dit que pour l'instant ce n'est disponible qu'au collège (je peux mettre
 * le message de mon choix) ».
 *
 * LES DEUX ENSEMBLE, EN UN SEUL ALLER-RETOUR : fermer d'abord et écrire ensuite
 * laisserait une minute où l'élève voit une porte close sans savoir pourquoi.
 */
/**
 * @param {Array<string>} [exos] les exercices laissés libres MALGRÉ la porte
 *   fermée. Rémy : « je peux laisser libre qqs exercices que j'aurais défini ».
 *   LAISSER CE PARAMÈTRE DE CÔTÉ VEUT DIRE « NE TOUCHE PAS À LA LISTE », et le
 *   serveur l'entend ainsi : sans cela, réenregistrer le message depuis l'autre
 *   écran effacerait les exercices choisis.
 */
export const fermerHorsSeance = (classId, ferme, mot = '', exos = undefined) =>
    auServeur('/teacher/class', { classId, action: 'maison', ferme: !!ferme, mot,
        ...(exos === undefined ? {} : { exos }) });

/**
 * LANCER LE DÉFI CHRONOMÉTRÉ DE LA CLASSE.
 *
 * RÉMY : « je lance le défi. Et là tous les élèves reçoivent des calculs ».
 *
 * ON N'ENVOIE PAS LA GRAINE NI LES INSTANTS : c'est le serveur qui les écrit,
 * et c'est toute la différence entre une minute et trente minutes différentes.
 * `secondes = 0` arrête le défi en cours.
 */
/**
 * LANCER UN DÉFI — et `secondes` est la durée d'UNE MANCHE.
 *
 * RÉMY, après l'avoir lancé en classe : « Le défi ca cartonne, des idées dans
 * ce style ». D'où les manches : « 3 × 40 s » se lit tout seul, « deux minutes
 * coupées en trois » non. Le serveur compte les pauses dans la fin.
 *
 * `memeGraine` REJOUE LA MÊME SÉRIE — mêmes questions, même ordre — pour que la
 * classe batte le score qu'elle vient de faire. Une série neuve ne se
 * comparerait à rien.
 *
 * ── COMMENT ON COMPTE : `but` ET `equipes` ────────────────────────────────
 *
 * `but` est un nombre de points à atteindre ENSEMBLE, ou la chaîne `'auto'`
 * pour que LE SERVEUR le calcule. On lui laisse, et ce n'est pas de la
 * paresse : lui seul connaît le record de la classe sur cet exercice et le
 * nombre d'élèves — Rémy, avec trente élèves devant lui, n'a pas trois
 * secondes pour faire le calcul, et un but tiré au hasard est soit gagné en
 * vingt secondes, soit hors de portée. Voir `butDuDefi` au serveur.
 *
 * `equipes` partage la classe en deux. Rien à régler : le serveur prend une
 * ligne sur deux dans l'ordre des identifiants (voir `equipeDeLEleve`).
 */
export const lancerLeDefi = (classId, exo, secondes, mode = 'qcm', opts = {}) =>
    auServeur('/teacher/class', {
        classId, action: 'defi', exo, secondes, mode,
        manches: opts.manches || 1,
        memeGraine: !!opts.memeGraine,
        but: opts.but === undefined ? 0 : opts.but,
        equipes: !!opts.equipes,
        // CE QUE COÛTE UNE FAUTE, en bonnes réponses — voir `defi_malus` au
        // serveur. Absent veut dire « le défaut », et non « sans pénalité » :
        // un écran qui n'a pas encore la mise à jour ne doit pas ramener en
        // silence le barème qu'on vient de corriger.
        ...(opts.malus === undefined ? {} : { malus: opts.malus }),
        // LES RÉGLAGES DE L'EXERCICE POUR CE DÉFI — la marche choisie, le plus
        // souvent. Rémy : « quand ce sont des exercices à pas, je ne peux
        // choisir le pas ». Vide veut dire « ceux de l'exercice ».
        ...(opts.params ? { params: opts.params } : {}),
        // LE DUEL : un tournoi à la suisse, joué en défis — voir api/lib/duel.php.
        // `manches` y devient le nombre de tours.
        ...(opts.duel ? { duel: true } : {}),
        // SA FORME : 'arbre' (l'arbre qui se partage), sinon à la suisse.
        ...(opts.duel && opts.forme === 'arbre' ? { forme: 'arbre' } : {}),
        // SUR QUOI ON CLASSE, quand ce n'est pas le score : 'progres' (chacun
        // contre son record) ou 'paliers' (bronze, argent, or — et aucun
        // classement). Rémy, 2 décembre : « mieux classer ». `or` est le seuil
        // de l'or en points, ou 'auto' pour que le serveur le règle sur ce
        // qu'un quart de la classe a déjà fait (voir `orDuDefi`).
        ...(opts.classement ? { classement: opts.classement } : {}),
        ...(opts.classement === 'paliers' ? { or: opts.or === undefined ? 'auto' : opts.or } : {})
    });

/**
 * LANCER UN JEU DE CLASSE À LA VRAIE CLASSE.
 *
 * RÉMY : « Fais tout ». Les quatre jeux ne se jouaient qu'en démonstration,
 * contre des pions de l'ordinateur ; ceci est le geste qui les donne aux trente.
 *
 * ON N'ENVOIE NI LA GRAINE NI LES INSTANTS, exactement comme pour le défi, et
 * pour la même raison : le serveur les écrit, et c'est toute la différence
 * entre un terrain commun et trente terrains différents. `secondes = 0`
 * arrête la partie en cours.
 *
 * `reglages` EST RECOPIÉ TEL QUEL VERS LES TRENTE ARDOISES — l'opération, le
 * style, les tables, les prénoms, la pénalité, le nombre de joueurs. Le serveur
 * ne le lit pas : il n'a aucune règle à appliquer, il transporte.
 */
export const lancerUnJeuDeClasse = (classId, jeu, secondes, reglages = {}) =>
    auServeur('/teacher/class', { classId, action: 'jeu', jeu, secondes, reglages });

/**
 * LE MONDE DE LA PARTIE, VU PAR LE PROFESSEUR. Rémy : « il faut que je puisse
 * voir la partie ». Le même monde que celui des ardoises (positions, prises,
 * scores, prénoms), sans pion à soi : le professeur regarde, il ne joue pas.
 */
export const voirLeJeuDeClasse = (classId) =>
    auServeur('/teacher/class', { classId, action: 'jeuVoir' });
/**
 * LE PROFESSEUR INTERVIENT DANS LA PARTIE : un bonus sur une case
 * (`{ genre: 'bonus', x, y }`) ou une question éclair à toute la classe
 * (`{ genre: 'eclair', texte, reponse }`). Rémy : « un jeu où je vois les
 * joueurs et où je peux intervenir, déposer des bonus, poser des questions ».
 */
export const intervenirDansLeJeu = (classId, coup) =>
    auServeur('/teacher/class', { classId, action: 'jeuIntervenir', ...coup });

/**
 * LA LIGUE DE LA CLASSE (api/lib/ligue.php). Rémy : « je sens que les élèves
 * adorent s'affronter ». Sans `changements`, on LIT les réglages ; avec
 * `{ active }` ou `{ notions }`, on les écrit — une case cochée est gardée tout
 * de suite, comme pour les automatismes : pas de bouton « Enregistrer » à oublier.
 */
export const reglerLaLigue = (classId, changements = {}) =>
    auServeur('/teacher/class', { classId, action: 'ligueReglages', ...changements });
/** Le mur à projeter : une colonne par division, et ce qui s'est passé aujourd'hui. */
export const murDeLaLigue = (classId) =>
    auServeur('/teacher/class', { classId, action: 'ligueMur' });
/**
 * LA MANCHE : `quoi` vaut 'lancer', 'terminer', ou rien pour LIRE
 * l'avancement. Rend `{ manche, enLigne, dit }` — `dit` porte un refus
 * (personne en ligne, une manche déjà en cours), à montrer tel quel.
 */
export const mancheDeLaLigue = (classId, quoi = '', imposer = false) =>
    auServeur('/teacher/class', { classId, action: 'ligueManche', quoi, imposer });

/** Les réglages d'exercice d'une classe : saut autorisé, exercice retiré. */
export const lesReglages = (classId) =>
    auServeur('/teacher/override', { classId, action: 'list' });
/**
 * LE SAUT S'ÉTEINT AVEC LA SÉANCE, ET C'EST LE SERVEUR QUI L'ÉCRIT.
 *
 * RÉMY : « est ce possible si sur un parcours, j'ai autorisé à passer
 * l'exercice, sur un autre parcours, cette même exercice peut se passer aussi,
 * j'ai l'impression que c'est ce qui est arrivé d'une séance sur l'autre ? »
 * C'était mesuré : oui. Puis : « attache le à la séance, pour le parcours on a
 * déjà des sauts optionnels ».
 *
 * RIEN À ENVOYER D'ICI : le serveur connaît la séance imposée de cette classe
 * et son échéance, et il les écrit lui-même sur la ligne. L'écran qui clique
 * n'a pas à les lui dire — il les lirait moins bien que lui.
 */
export const reglerUnExercice = (classId, exerciseId, mode, studentId = '') =>
    auServeur('/teacher/override', { classId, action: 'add', exerciseId, mode, studentId });
/**
 * ENVOYER UN OU DES ÉLÈVES À UNE ÉTAPE — remarque 162. Ils y passent tout de
 * suite ; `stepId` désigne l'étape (un même exercice peut y figurer deux fois).
 */
export const envoyerALEtape = (classId, stepId, eleves = []) =>
    auServeur('/teacher/override', { classId, action: 'add', exerciseId: stepId, mode: 'aller',
        studentIds: eleves });
/**
 * LE MÊME RÉGLAGE, POUR UNE LISTE D'ÉLÈVES — ceux qui sont en ligne. Rémy : « je
 * travaille par demi groupe, du coup je peux faire passer un exercice mais
 * celui ci devient alors passant pour le deuxième groupe ».
 */
export const reglerPourDesEleves = (classId, exerciseId, mode, eleves = []) =>
    auServeur('/teacher/override', { classId, action: 'add', exerciseId, mode, studentIds: eleves });
export const annulerUnReglage = (classId, overrideId) =>
    auServeur('/teacher/override', { classId, action: 'cancel', overrideId });

/**
 * ACCORDER LA CALCULATRICE, EN PLEINE HEURE.
 *
 * RÉMY : « pourrait-on autoriser dans les options l'utilisation de la
 * calculatrice ou le permettre en direct à un groupe ou aux élèves (on pourrait
 * sélectionner dans le direct) », puis : « les deux au choix mais on pourrait le
 * donner que pour certains élèves ».
 *
 * `exerciseId` vaut `'*'` pour TOUTE LA SÉANCE, ou l'identifiant d'un exercice
 * pour celui-là seulement. `eleves` vide veut dire toute la classe.
 *
 * UN SEUL ALLER-RETOUR POUR PLUSIEURS ÉLÈVES : cocher quatre noms puis attendre
 * quatre réponses, c'est quatre occasions qu'une seule échoue sans que le
 * professeur sache laquelle.
 */
export const accorderLaCalculatrice = (classId, exerciseId = '*', eleves = []) =>
    auServeur('/teacher/override', {
        classId, action: 'add', mode: 'calculatrice',
        exerciseId: exerciseId || '*', studentIds: eleves
    });

/** La retirer partout dans cette classe — un geste, pas une ligne à retrouver. */
export const retirerLaCalculatrice = (classId) =>
    auServeur('/teacher/override', { classId, action: 'cancel', mode: 'calculatrice' });

/**
 * EST-IL LÀ EN CE MOMENT ?
 *
 * Quatre-vingt-dix secondes, la même valeur que la page d'administration : la
 * synchronisation d'un élève au travail passe toutes les trente secondes, donc
 * trois passages manqués. En dessous, la pastille clignote pour rien ; au-delà,
 * elle reste verte devant une classe partie en récréation.
 *
 * ON COMPARE À L'HEURE DU SERVEUR, pas à celle du navigateur. Une tablette
 * réglée avec dix minutes d'avance déclarerait toute la classe absente.
 */
export const EN_LIGNE_SECONDES = 90;

export function estEnLigne(vu, maintenant) {
    if (!vu || !maintenant) return false;
    return (maintenant - vu) <= EN_LIGNE_SECONDES;
}

/**
 * « vu il y a douze minutes » — et non un horodatage.
 *
 * Le professeur ne veut pas savoir qu'il était là à 14 h 03 : il veut savoir
 * s'il vient de partir ou s'il n'est jamais venu.
 */
export function depuis(vu, maintenant) {
    if (!vu) return 'jamais venu';
    const s = Math.max(0, maintenant - vu);
    if (s < EN_LIGNE_SECONDES) return 'en ligne';
    if (s < 3600) return 'il y a ' + Math.round(s / 60) + ' min';
    if (s < 86400) return 'il y a ' + Math.round(s / 3600) + ' h';
    const j = Math.round(s / 86400);
    return j === 1 ? 'hier' : 'il y a ' + j + ' jours';
}
