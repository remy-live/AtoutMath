// MES CLASSES — l'espace du professeur, dans l'application.
//
// Rémy : « honnêtement j'ai dû chercher où étaient mes classes […] le "Mes
// classes" de la zone professeur est tellement nul, il faut un vrai espace et
// là dans cet espace, je ne peux rien configurer », puis « Pour la zone gestion
// de mes classes, fais moi qqch de classe, de beau, de simple ».
//
// ── CE QU'ON A CHOISI, ET POURQUOI
//
// DEUX ÉCRANS, PAS DIX. Le premier montre les classes, le second montre UNE
// classe. On n'y descend jamais plus bas : un troisième niveau, c'est déjà se
// perdre. Dans la classe, trois onglets qui répondent aux trois questions qu'un
// professeur se pose vraiment — qui travaille en ce moment (Le direct), qui est
// dans ma classe et avec quel billet (La liste), et qu'est-ce que je leur dis
// (La séance).
//
// LE CODE DE CLASSE EST GROS. C'est ce qu'on dicte à trente élèves debout
// devant un tableau ; il n'a rien à faire en petites capitales grises. Il se
// copie d'un clic, parce qu'on le colle aussi dans un cahier de textes.
//
// LA PASTILLE VERTE DIT LA VÉRITÉ. « En ligne » se décide en comparant l'heure
// du serveur à la dernière venue — jamais l'horloge de la tablette, qui peut
// avoir dix minutes d'avance et faire disparaître la classe entière.
//
// ON NE DEMANDE JAMAIS DE CONFIRMATION POUR RIEN, et l'on en demande une
// écrite pour ce qui ne se défait pas. Vider une classe et la supprimer
// réclament le mot EFFACER, comme dans les pages d'administration : une fenêtre
// « êtes-vous sûr ? » se clique sans lire.
//
// ── CE QU'ON N'A PAS FAIT
//
// PAS DE TABLEAU DE BORD. On aurait pu ouvrir sur des courbes ; le professeur
// qui ouvre cet écran a trente élèves devant lui et vingt secondes. Les bilans
// existent, ils sont ailleurs, et c'est très bien.

import { showToast, showConfirm, showModal } from './modal.js';
import { chercher } from '../core/recherche.js';
import { ficheDe } from './rechercheUI.js';
import { makeStep } from '../core/path.js';
import { PAR_DEFAUT as BAC_PAR_DEFAUT, jeuxDuBac } from '../core/bacASable.js';
import { faireUneSessionExpress, faireUneRevision, MINUTES_PAR_DEFAUT } from '../core/sessionExpress.js';
import {
    faireUneEpreuve, niveauDe, MINUTES_EPREUVE,
    bilanDesAutomatismes, niveauDuTaux, themeDe, correctionDeLaDerniere
} from '../core/automatismes.js';
import { ouvrirLaFenetreDAutomatismes } from './fenetreAutomatismes.js';
import { Shortcodes } from '../core/shortcodes.js';
// LE DEVOIR À LA MAISON — ses dates, ses mots, et le tableau de qui l'a rendu.
// Tout ce qui se dit et se calcule est dans `core/devoir.js` ; cet écran ne
// fait que l'afficher et envoyer la date au serveur.
import { propositionsDe, direAuProf, direLeTableau, echeanceTenable, dateDite }
    from '../core/devoir.js';
import { isGame } from '../core/gameAccess.js';
import { estADeux } from '../data/catalog.js';
import { monterUnParcours, ramenerLaBibliotheque,
    donnerAuServeur } from '../core/parcoursServeur.js';
import { cheminDeLEntree } from '../core/entreeParcours.js';
// LE CATALOGUE SE COMPTE, IL NE SE RECOPIE PAS. Deux phrases de cet écran
// annonçaient « 172 exercices » ; le catalogue en contient 178 depuis qu'on y
// a mis la Seconde. Un nombre écrit à la main est un nombre qui devient faux
// le jour où l'on ajoute quelque chose — et personne ne s'en aperçoit, parce
// qu'aucun test ne lit une phrase.
import { exercices as catalogueComplet } from '../data/catalog.js';
import { rangerLesExercicesDuDefi, niveauDeLaClasse, niveauxDuDefi } from '../core/defiListe.js';
import { MEDAILLES, ecrireLEcart, paliersSurs } from '../core/defiClassement.js';
import { demander, demanderTexte, choisirIndice } from './demander.js';
import { etatDuCodeDeClasse, motApresCopie } from '../core/codeDeClasse.js';
import { choisirLesColonnes } from './collerListeUI.js';
import { htmlDesBillets, csvDesBillets, nomDuFichierCsv, brancherLesBoutons } from './billets.js';
import { oublierLesClasses } from './donnerSeance.js';
import { nomDuProf } from '../core/verrouProf.js';
import { salutation } from '../data/motsGentils.js';
import {
    mesClasses, creerClasse, listeDeClasse, apercuDeListe, importerListe,
    nouveauCode, refaireLesCodes, retirerEleve, ecarterEleve, renommerLEleve,
    corrigerLePrenom, leDirect,
    renommerClasse, fermerLeCatalogue, garderLesAutomatismes, toutOuvrir, mettreLaClasseEnPause, rendreLaMain,
    poserConsigne, viderClasse, supprimerClasse,
    seancesDeLaClasse,
    envoyerUnMot, soufflerUnIndice, reglerLeBac,
    creerUnProfesseur, lesProfesseurs, retirerUnProfesseur,
    lesReglages, reglerUnExercice, reglerPourDesEleves, annulerUnReglage, estEnLigne, depuis, fermerHorsSeance,
    lesConnexions,
    accorderLaCalculatrice, retirerLaCalculatrice,
    imposerLaSeance, lancerLeChrono, arreterLeChrono, allongerLeChrono, lancerLeDefi, lancerUnJeuDeClasse,
    ouvrirLeProfil, ouvrirLesProfils, reglerLeRetourDuProfil, tempsMajore,
    auServeur, reglagesDuSite,
    lesSignalements, photoDuSignalement, classerSignalement, effacerSignalement,
    envoyerALEtape
} from '../core/espaceProf.js';
import { colonnesDeLaGrille, seuilsDesEtapes, clignote, caseDe, finisDeLaColonne,
    cleDeCase, direSecondes, etapeDeLaClasse, fenetreDeLaGrille } from '../core/grilleDuDirect.js';
import { cliqueAuHasard, direLesHasards } from '../core/clicsAuHasard.js';
import { direLesSorties } from '../core/sortiesDePage.js';
import { direQuand } from '../core/direQuand.js';

/**
 * LE DIRECT PROGRAMMÉ D'UNE CLASSE, s'il est encore à venir (remarque 226).
 *
 * Rémy : « ce serait bien que dans le direct, si un direct est planifié, on
 * puisse le voir ». Deux formes arrivent : la fiche de la classe porte
 * `programme` ; la liste des classes, ses colonnes (`seance_programmee`,
 * `programme_des`). `null` quand rien n'est programmé, ou que l'heure est passée.
 */
function programmeDe(c) {
    if (!c) return null;
    const p = c.programme || (c.seance_programmee
        ? { nom: c.seance_programmee, des: Number(c.programme_des) || 0 } : null);
    if (!p || !p.des || p.des * 1000 <= Date.now()) return null;
    return p;
}
const direLeProgramme = (p) => `⏰ « ${esc(p.nom)} » se mettra en direct ${esc(direQuand(p.des))}`;

/**
 * « ↗ 3 SORTIES », À CÔTÉ DU PRÉNOM — remarque 225, quand « Mode & barème »
 * l'a demandé. La marque dit le nombre ; la bulle, la durée et la réserve :
 * un indice, pas une preuve.
 */
function marqueSorties(e) {
    const av = e && e.avancement;
    const dit = av && direLesSorties(av.sorties, av.horsPage);
    return dit ? `<span class="ec-sorties" title="${esc(dit)} pendant cette séance. Un indice, pas une preuve : une notification ou une tablette en veille comptent aussi.">↗ ${
        Number(av.sorties)} sortie${Number(av.sorties) > 1 ? 's' : ''}</span>` : '';
}

/**
 * « CLIQUE AU HASARD », À CÔTÉ DU PRÉNOM — remarque 165.
 *
 * Rémy : « 3. Très bien » à l'idée d'être prévenu. La marque reste dix minutes
 * après la dernière pause de lecture ; l'infobulle dit combien il y en a eu.
 */
function marqueHasard(e, maintenant) {
    const h = cliqueAuHasard(e, maintenant);
    return h ? `<span class="ec-hasard" title="${h.pauses} pause${h.pauses > 1 ? 's' : ''} de lecture imposée${
        h.pauses > 1 ? 's' : ''} : il répondait faux en moins de 2 s, trois fois de suite">clique au hasard</span>` : '';
}
import { noterReglagesSite } from '../core/reglagesSite.js';
// LES DÉCORS VIENNENT DE LÀ OÙ ILS SONT DÉCLARÉS, pas d'une copie : la liste
// du professeur et les boutons de l'élève doivent montrer les mêmes.
import { adresseAdmin } from './classesServeur.js';
import { adresseDuPoste } from './posteEleve.js';
import { versionLisible } from '../core/versionDuSite.js';
import { copieDEssai } from '../core/copieDEssai.js';
import { getExerciseById, skillsOf, exercisesForSkill } from '../data/catalog.js';
// LA LISTE DES MARCHES D'UN EXERCICE SE LIT SUR SON GÉNÉRATEUR — voir
// `marchesPourLeDefi`, qui dit pourquoi.
import { getGenerator } from '../core/registry.js';
import { explicationDuMode } from '../core/modesDuDefi.js';
import { arbreHtml } from './arbreDuelUI.js';
import { state } from '../core/state.js';
import { getSkill } from '../data/skills.js';
import { indicesProposes } from '../core/indice.js';
import { enBref, avancementDeClasse, depuisCombien } from '../core/avancement.js';
// CE QU'UNE TUILE DU MUR DIT — au noyau, pour s'éprouver dans les cinq états.
import { anneauSvg, quoiEtOu } from '../core/murDeClasse.js';
import { lesAlarmes, trierPourLeMur, direLesAlarmes, vigilanceDe,
    ORDRES_DU_DIRECT, trieurDuDirect } from '../core/vigilance.js';

/**
 * DANS QUEL ORDRE ON RANGE LES ÉLÈVES DU DIRECT.
 *
 * RÉMY : « pour le direct ce serait bien de pouvoir faire le tri au nom et pas
 * à celui qui est connecté ».
 *
 * IL EST GARDÉ D'UNE FOIS SUR L'AUTRE, dans le stockage du navigateur : c'est
 * une habitude de travail, pas un geste. Un professeur qui range par nom le
 * range par nom tous les jours, et le lui redemander à chaque ouverture de la
 * classe serait le lui refuser.
 *
 * ── LE DÉFAUT EST « PAR NOM », ET C'EST RÉMY QUI L'A TRANCHÉ ──────────────
 *
 * J'avais d'abord gardé « urgence » par défaut, en me disant qu'on n'impose
 * pas un changement d'habitude à ceux qui n'ont rien demandé. Il a répondu, en
 * classe, le lendemain : « le tri n'arrête pas de changer sur le mur c'est
 * compliqué de s'y retrouver il faudrait qqch de fixe ».
 *
 * L'habitude n'était donc pas un confort, c'était la gêne. Dans l'ordre
 * d'urgence, un élève change de place dès qu'il se connecte, qu'il répond,
 * qu'il finit ou qu'il se taise — c'est-à-dire tout le temps, et le mur se
 * rafraîchit tout seul toutes les quelques secondes. On cherche Maëlle, on
 * la voit, on tend le doigt, elle a bougé.
 *
 * ON NE PERD RIEN DE L'URGENCE EN FAISANT CELA, et c'est ce qui rend le
 * changement acceptable : la BANDE D'ALARME, en haut du mur, NOMME les élèves
 * arrêtés ou ralentis (voir `direLesAlarmes`). C'était d'ailleurs la raison
 * d'être de l'ordre par urgence — qu'un élève arrêté dont le nom commence par
 * V ne se retrouve pas hors de l'écran —, et la bande la tient mieux que le
 * tri, puisqu'elle dit le prénom au lieu de déplacer une vignette.
 *
 * L'ordre par urgence reste, à un clic : il répond à « chez qui dois-je
 * aller ? », quand on ne cherche personne en particulier.
 */
const CLEF_ORDRE = 'atoutmath.direct.ordre';
const ORDRE_PAR_DEFAUT = 'nom';
let ordreDuDirect = (() => {
    // UN STOCKAGE QUI REFUSE NE DOIT PAS EMPÊCHER LA CLASSE DE S'OUVRIR : en
    // navigation privée, `localStorage` peut jeter à la simple lecture.
    try { return localStorage.getItem(CLEF_ORDRE) || ORDRE_PAR_DEFAUT; }
    catch (e) { return ORDRE_PAR_DEFAUT; }
})();

/**
 * ET L'ORDRE DU BILAN, QUI N'EST PAS LE MÊME RÉGLAGE.
 *
 * RÉMY : « dans le bilan pouvoir trier par nom ».
 *
 * DEUX CLEFS, ET NON UNE : le mur se range par nom parce qu'il BOUGE sous le
 * doigt, le bilan se range par urgence parce qu'il ne bouge pas et qu'on le lit
 * pour décider. Partager le réglage obligerait à choisir entre les deux, et
 * c'est exactement ce qu'on vient de refuser de faire. Le défaut du bilan reste
 * donc l'urgence (voir `ORDRES_DU_BILAN`), et ce qu'on clique ici se garde ici.
 */
const CLEF_ORDRE_BILAN = 'atoutmath.bilan.ordre';
let ordreDesBilans = (() => {
    try { return localStorage.getItem(CLEF_ORDRE_BILAN) || 'geste'; }
    catch (e) { return 'geste'; }
})();

/**
 * EN LIGNES OU EN TUILES — ET CE CHOIX SE GARDE.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, 18 novembre, devant trois maquettes : « mets la maquette en réglage
 * j'aime bien le C ».
 *
 * DEUX DEMANDES DANS UNE PHRASE, et la seconde pèse le plus. « J'aime bien le
 * C » : les tuiles, qu'on lit debout au fond de la salle. « EN RÉGLAGE » : pas
 * à la place des lignes — à côté, et **le choix doit tenir**.
 *
 * L'interrupteur existait déjà ; le choix, lui, mourait au premier
 * rechargement. MESURÉ avant d'y toucher : on passe en tuiles, on recharge la
 * page, on rouvre la classe — et l'on est revenu en lignes. Un interrupteur
 * qu'il faut recliquer à chaque fois n'est pas un réglage, c'est un geste de
 * plus, vingt fois par semaine.
 *
 * TROISIÈME CLEF, ET NON UNE DE PLUS PARTAGÉE : l'ordre des rangs, l'ordre des
 * bilans et la forme du direct répondent à trois questions différentes, et les
 * fondre obligerait à choisir entre elles. La raison est écrite au-dessus, pour
 * `CLEF_ORDRE_BILAN`, et elle vaut mot pour mot ici.
 */
const CLEF_FORME = 'atoutmath.direct.forme';
// « AUTO » : LA GRILLE DÈS QU'IL Y A UNE SÉANCE, LES LIGNES SINON (remarque
// 214). La maquette retenue du direct est une grille ; sans séance, elle
// n'aurait aucune colonne à montrer. Un choix fait dans « Montrer » est retenu
// et passe devant.
const FORME_PAR_DEFAUT = 'auto';
const formeRetenue = () => {
    // UN STOCKAGE QUI REFUSE NE DOIT PAS EMPÊCHER LA CLASSE DE S'OUVRIR : en
    // navigation privée, `localStorage` peut jeter à la simple lecture.
    try {
        const v = localStorage.getItem(CLEF_FORME);
        return (v === 'tuiles' || v === 'lignes' || v === 'grille') ? v : FORME_PAR_DEFAUT;
    } catch (e) { return FORME_PAR_DEFAUT; }
};
import { enMinutes } from './leMoment.js';
import { ficheDeLEleve, gestesPossibles, pourquoiDebloquer, exerciceCourant } from '../core/ficheEleve.js';
import { notionsAReprendre, notionsComprises, resumeDeClasse, resumeDuBilan, enHeures,
    ORDRES_DU_BILAN, trieurDuBilan, elevesPourLesFeuilles,
    SEUIL_DU_SERVEUR } from '../core/bilanClasse.js';
import { tableauDesExercices, phraseDuTableau } from '../core/tableauDesExercices.js';
// LE CONSEIL PAR ÉLÈVE vient du noyau : c'est lui qui porte l'ordre des
// priorités, et il se vérifie sous Node. Rémy : « une conseil pour chaque élève ».
import { conseilDuRapport, nomCompetence } from '../core/bilan.js';
import { levelFor } from '../core/mastery.js';
import { detailDeLEleve } from '../core/detailDeLEleve.js';
import { getSkill as laCompetence } from '../data/skills.js';
// L'ANGLE À ESTIMER SE DESSINE ICI AUSSI, et c'est le MÊME dessin que celui de
// l'exercice et du défi : un seul vit dans le noyau, exprès (voir
// `core/anglesDessin.js`). `compteEnPoints` vient du défi parce que le défi
// tire déjà les questions, et qu'une seconde façon de les tirer dériverait.
import { VUE, dessinDeLAngle, estUneEstimation } from '../core/anglesDessin.js';
import { compteEnPoints } from './defiUI.js';
import { direLaListe, ouvrirLesResultats, resultatsRecus, scannerDesResultats } from './resultatsRecus.js';
// LA LIGUE DE LA CLASSE : son onglet du direct monte son propre panneau.
import { monterLaLigueProf, titreDeLOnglet } from './ligueProfUI.js';

import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import { suiviDuJeu, JEUX_SUIVIS, direQuiMene, direLeResultat } from '../core/suiviDuJeu.js';
import { PAGES as PAGES_DU_MOT } from '../core/motSecret/liste.js';
/**
 * LE NOM DE L'EXERCICE, PAS SON IDENTIFIANT.
 *
 * Le serveur ne connaît que `calc-add` : il n'a pas le catalogue, et il n'a pas
 * à l'avoir. L'application, elle, l'a — c'est donc ici qu'on traduit. Un
 * professeur qui regarde ses rangs veut lire « Additions posées », pas un nom
 * de variable ; et si l'exercice a disparu du catalogue depuis, l'identifiant
 * brut vaut mieux que rien.
 */
function nomDExercice(id) {
    if (!id) return '';
    const exo = getExerciseById(id);
    return (exo && exo.title) || id;
}

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// --- L'état de l'écran, et rien d'autre -------------------------------------
//
// Tout tient dans cet objet : ce qu'on regarde, et ce que le serveur a répondu
// la dernière fois. Aucun état caché dans le DOM — c'est ce qui permet de tout
// redessiner sans se demander ce qu'on va perdre.
let vue = null;

/**
 * PRÉVENIR QUAND L'ÉLÈVE N'EST PAS LÀ.
 *
 * Rémy : « L'indice envoyé ne semble pas passer ». Il passait — le harnais de
 * bout en bout le vérifie à chaque essai, et il arrive en une seconde. Mais sa
 * capture disait « 0 en ligne sur 30 » et « il y a 2 h » : l'indice était bien
 * parti, il dormait sur le serveur, et personne n'était devant l'écran pour le
 * recevoir.
 *
 * RIEN NE LE LUI DISAIT, et c'est le vrai défaut. « Indice soufflé à Alicia »
 * laisse croire qu'elle l'a sous les yeux. Un message qui part vers quelqu'un
 * d'absent n'est pas une panne — c'est un message en attente, et il faut le
 * dire, sinon on croit que la fonction est cassée et on cesse de s'en servir.
 */
function direSiHorsLigne(eleveId, prenom, quoi) {
    const d = vue.direct;
    if (!d || !Array.isArray(d.eleves)) return;
    const e = d.eleves.find(x => x.id === eleveId);
    if (!e || estEnLigne(e.vu, d.maintenant)) return;
    showToast(`${quoi} est parti, mais ${prenom || 'cet élève'} n'est pas en ligne `
        + `(${depuis(e.vu, d.maintenant)}). Il le verra en se reconnectant.`, 'info');
}

/** Le minuteur du direct. On l'arrête en quittant : sinon il tourne pour rien. */
let battement = null;

function arreterLeBattement() {
    if (battement) { clearInterval(battement); battement = null; }
    // Le tic-tac du décompte part avec le battement : il n'a rien à faire sur
    // un écran qu'on vient de quitter, et il chercherait un élément disparu.
    arreterLeTicTac();
}

// --- Point d'entrée ---------------------------------------------------------

/**
 * REFERMER LA PIÈCE — appelé par la croix, par Échap, et par la porte
 * « Préparer ». Le battement du direct s'arrête ici et nulle part ailleurs :
 * une requête toutes les dix secondes qui survit à la sortie d'écran est
 * exactement le genre de chose qu'on ne remarque jamais.
 */
// PASSER EN ÉLÈVE FERME LA PIÈCE DU PROFESSEUR. Rémy, depuis « Mes classes »
// sur sa tablette : « je pense qu'il y a un bug lorsque je passe du mode prof
// au mode élève » — l'accueil de l'élève s'affichait SOUS les cartes de ses
// classes, codes compris. La bascule annonce `role_change` ; personne ici ne
// l'écoutait, et la zone restait ouverte, `classe-ouverte` posé sur la page.
document.addEventListener('role_change', (e) => {
    if (e.detail && e.detail.professeur === false) fermerEspaceClasses();
});

export function fermerEspaceClasses() {
    arreterLeBattement();
    document.dispatchEvent(new CustomEvent('classe_fermee'));
    const zone = document.getElementById('zone-classe');
    if (zone) { zone.hidden = true; zone.innerHTML = ''; }
    document.body.classList.remove('classe-ouverte');
}

export async function ouvrirEspaceClasses({ classeId = null, rienEnDirect = false } = {}) {
    vue = { ou: 'classes', classes: null, erreur: '', classe: null, onglet: 'direct',
        // EN LIGNES OU EN TUILES : l'ancien « Le mur » est devenu une forme
        // de ce même écran. Rémy : « j'ai l'impression le direct et le mur
        // font la même chose mais présenté différement ».
        //
        // ON RELIT LE RÉGLAGE À CHAQUE OUVERTURE, et non une fois au
        // chargement du module : Rémy peut avoir basculé depuis un autre
        // onglet de son navigateur, et c'est le même professeur.
        formeDuDirect: formeRetenue(),
            liste: null, direct: null, apercu: null, profs: null, reglages: null,
            // Ce que les élèves ont signalé — `null` tant qu'on n'est pas allé
            // voir, ce qui n'est pas « aucun signalement ».
            signalements: null,
            // Les réglages du SITE — `null` tant que le serveur n'a pas répondu,
            // ce qui n'est pas la même chose que « tout est éteint ».
            reglagesSite: null,
        // L'élève dont la fiche est dépliée dans Le direct — un seul à la fois.
        fiche: null,
        // LE DÉTAIL PAR EXERCICE, fermé en arrivant : le bilan est bien « car
        // concis », et trente lignes de plus sous les yeux de qui ne les
        // cherche pas le défont. La séance choisie est `null` tant qu'on n'a
        // rien cliqué, ce qui veut dire « la dernière donnée », et non « aucune ».
        // L'ONGLET DE BILAN QU'ON LIT : d'ensemble, par séance, ou les
        // conseils. Rémy : « pour les bilans, propose des onglets ».
        sousBilan: 'ensemble',
        // ET L'OUTIL DE L'HEURE OUVERT DANS LE DIRECT. `null` = aucun, et
        // c'est le départ : la barre fait alors deux lignes au-dessus de la
        // liste des élèves, qui est ce qu'on vient regarder.
        outil: null,
        // L'ÉLÈVE DONT LA FICHE EST DÉPLIÉE DANS « Les élèves ». Un seul à la
        // fois : trois fiches ouvertes et la liste ne tient plus à l'écran.
        eleveOuvert: null,
        seanceDetail: null,
        // Et celui dont la ligne est dépliée dans Les bilans. Les deux écrans
        // ne se partagent pas ce souvenir : on n'y cherche pas la même chose.
        bilanOuvert: null,
        // LES ÉLÈVES COCHÉS dans Le direct. Un ensemble, pas une liste : on y
        // entre et l'on en sort par le même geste, trente fois dans l'heure.
        // Il survit au battement de dix secondes (les cases sont redessinées
        // d'après lui) mais pas au changement de classe.
        choisis: new Set(),
            bilans: null, seances: null,
        // LE JOURNAL DES CONNEXIONS — `null` tant qu'on n'est pas allé le voir,
        // ce qui n'est pas « aucune connexion ».
        connexions: null, occupe: false };

    // UNE PIÈCE, PAS UNE FENÊTRE.
    //
    // Rémy : « tu es toujours sur des popup, tu n'avais pas dit que tu
    // travaillais en onglet ? ». C'était juste : la porte portait un nom, mais
    // elle ouvrait encore une fenêtre par-dessus l'atelier.
    //
    // Une fenêtre est faite pour UNE décision courte : on la lit, on tranche,
    // elle disparaît. Cet écran-ci a trois onglets, trente élèves et un direct
    // qui bat toutes les dix secondes — on y passe l'heure. Il prend donc la
    // place de l'atelier au lieu de se poser dessus : pas de voile gris, la
    // barre du haut reste atteignable, et l'on revient par la porte
    // « Préparer », au même endroit que l'aller.
    const zone = document.getElementById('zone-classe');
    if (!zone) return;
    zone.innerHTML = '<div id="ec-racine" class="ec"></div>';
    zone.hidden = false;
    // L'EN-TÊTE SE REPLIE QUAND ON DÉFILE (remarque 222). Rémy : « oui » à
    // « l'en-tête de classe prend 150 px au téléphone : le replier en une
    // ligne quand on fait défiler ». MESURÉ à 390 px : 117 px d'en-tête, qui
    // partaient avec le contenu — et les onglets avec eux. L'état replié est
    // posé sur la ZONE, qui ne se redessine pas : l'en-tête, lui, se refait à
    // chaque battement du direct, et perdrait une classe posée sur lui.
    if (!zone.dataset.defile) {
        zone.dataset.defile = '1';
        zone.addEventListener('scroll', () => {
            const replie = zone.scrollTop > 40;
            if (replie === zone.classList.contains('ec-defile')) return;
            zone.classList.toggle('ec-defile', replie);
            // L'ONGLET OUVERT RESTE EN VUE dans la ligne repliée, qui défile de
            // côté — MESURÉ à 390 px : « Les bilans » était coupé au bord.
            const nav = zone.querySelector('.ec-onglets');
            const actif = nav && nav.querySelector('.ec-onglet--actif');
            if (replie && nav && actif) nav.scrollLeft = Math.max(0, actif.offsetLeft - nav.offsetLeft - 8);
        }, { passive: true });
    }
    zone.classList.remove('ec-defile');
    document.body.classList.add('classe-ouverte');
    document.dispatchEvent(new CustomEvent('classe_ouverte'));

    const partir = () => fermerEspaceClasses();
    // LA PORTE « PRÉPARER » FERME CETTE PIÈCE, et elle le demande par un
    // ÉVÉNEMENT plutôt qu'en important ce module.
    //
    // Elle l'importait, et la fermeture ne se faisait pas : le module se
    // charge à la demande, et le clic partait avant qu'il ne soit là. Mesuré —
    // la fonction appelée à la main refermait parfaitement, le même clic ne
    // refermait rien. Un événement part tout de suite, et n'existe que tant que
    // la pièce est ouverte : quand elle est fermée, personne n'écoute, et c'est
    // exactement ce qu'on veut.
    document.addEventListener('fermer_la_classe', partir, { once: true });
    const racine = zone.querySelector('#ec-racine');
    const redessiner = () => redessinerSurPlace(racine, () => { racine.innerHTML = ecranHtml(); });

    racine.addEventListener('click', (e) => {
        if (e.target.closest('[data-fermer]')) { partir(); return; }
        brancher(e, redessiner);
    });
    // DOUBLE-CLIC SUR CE QU'ON LIT.
    //
    // RÉMY : « il faudrait aussi pouvoir changer le nom et le mdp avec un
    // double clic, ce serait bien mieux ». Il a raison : viser un petit bouton
    // à l'autre bout de la ligne pour changer une valeur qu'on a sous les yeux
    // est un détour, et la liste d'une classe de trente en est pleine.
    //
    // ZÉRO DUPLICATION, ET C'EST TOUT LE SOIN DE CET ÉCOUTEUR. Les fenêtres de
    // l'identifiant et du code existent déjà, avec leurs textes, leurs
    // pré-remplissages et leurs pièges (le tirage qu'il faut renouveler, le
    // refus « déjà pris » qui remonte du serveur). On ne les réécrit pas : on
    // CLIQUE le bouton de la ligne, et tout le reste suit. Le jour où l'une de
    // ces fenêtres change, le double-clic change avec elle.
    //
    // Le prénom, lui, n'a pas de bouton — la ligne en a déjà six. On fabrique
    // donc un porteur de crochet à la volée et on le donne au répartiteur. Il
    // n'entre jamais dans la page : aucun clic réel ne peut l'atteindre, et le
    // prénom ne s'ouvre donc QUE sur un double-clic.
    //
    // LES BOUTONS RESTENT. Un double-clic n'existe pas vraiment au doigt — un
    // double-tap déclenche souvent le zoom du navigateur — et cette liste se
    // consulte aussi sur téléphone. C'est un raccourci pour la souris, pas un
    // remplacement.
    racine.addEventListener('dblclick', (e) => {
        const cellule = e.target.closest('[data-editer]');
        if (cellule) modifierDansLaCellule(cellule, redessiner);
    });

    // UNE LISTE DÉROULANTE NE SE CLIQUE PAS, ELLE CHANGE.
    //
    // Il y a d'autres `<select>` dans cette pièce — le quoi du chrono, l'où de
    // la calculatrice —, mais aucun n'agit de lui-même : on les LIT quand on
    // clique le bouton d'à côté. Le choix de la séance du tableau croisé est le
    // premier qui doit agir tout seul, et un clic sur un `<select>` arrive
    // AVANT que sa valeur ne change : branché sur le clic délégué, le tableau
    // se redessinerait avec l'ancienne séance. On écoute donc « change », et
    // seulement pour lui.
    // LA FENÊTRE CHANGE DE TAILLE : la hauteur qu'on voit aussi. L'écoute se
    // retire d'elle-même dès que l'écran des classes n'est plus dans la page.
    const surTaille = () => {
        if (!racine.isConnected) { window.removeEventListener('resize', surTaille); return; }
        mesurerLaVue(racine);
    };
    window.addEventListener('resize', surTaille);

    // UNE BULLE DE RÉGLAGE SE FERME QUAND ON CLIQUE AILLEURS (remarque 219),
    // comme toute bulle : sinon elle resterait ouverte par-dessus la liste.
    // LE MENU « EXPORTER ▾ » AUSSI (remarque 220) — et il se ferme sur un
    // choix : on a choisi, le menu n'a plus rien à dire.
    document.addEventListener('click', (e) => {
        document.querySelectorAll('.ec-reglage[open], .ec-exporter[open]').forEach(d => {
            if (!d.contains(e.target)) d.open = false;
        });
        const choix = e.target.closest && e.target.closest('.ec-exporter-choix');
        if (choix) { const d = choix.closest('.ec-exporter'); if (d) d.open = false; }
    });
    racine.addEventListener('change', (e) => {
        // CE QU'IL RÈGLE POUR LE DÉFI SE RETIENT, avant toute autre branche :
        // voir `retenirLeDefi`.
        retenirLeDefi(e.target);
        retenirLaCourse(e.target);
        // LE TEMPS MAJORÉ D'UN ÉLÈVE (remarque 107), AU POUR-CENT PRÈS
        // (remarque 108 : « qu'on puisse le régler finement ») : un nombre de
        // 0 à 300, et « sans chrono » à part. On croit le serveur : la liste
        // revient de lui, et le champ montre ce qu'il a écrit.
        const champTemps = e.target.closest('[data-temps-majore], [data-temps-sans]');
        if (champTemps) {
            const groupe = champTemps.closest('.ec-temps-majore');
            const nombre = groupe.querySelector('[data-temps-majore]');
            const sans = groupe.querySelector('[data-temps-sans]');
            const sid = nombre.dataset.tempsMajore;
            const pc = Math.max(0, Math.min(300, Math.round(Number(nombre.value)) || 0));
            nombre.value = String(pc);
            nombre.disabled = sans.checked;
            const code = sans.checked ? 'sans' : pc ? String(pc) : '';
            tempsMajore(vue.classe && vue.classe.id, sid, code).then((r) => {
                if (r.erreur) { showToast(r.erreur, 'error'); return; }
                if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
                showToast(code === 'sans' ? 'Sans chrono : ses QCM chronométrés ne le presseront pas.'
                    : code ? `Temps majoré : + ${pc} % sur chaque question chronométrée.`
                        : 'Il revient au temps de tous.', 'success');
            });
            return;
        }
        // QUAND LE PROFIL REVIENT TOUT SEUL (remarque 116) — un réglage de
        // classe, qui ne touche pas à la séance en cours : voir l'action
        // `profilHeure` dans api/index.php. On croit le serveur, comme pour
        // le décor juste en dessous.
        const regleProfil = e.target.closest('[data-profil-heure]');
        if (regleProfil) {
            const voulu = regleProfil.value === '1';
            reglerLeRetourDuProfil(vue.classe && vue.classe.id, voulu).then((r) => {
                if (r.erreur) { showToast(r.erreur, 'error'); return; }
                if (vue.liste && vue.liste.classe) vue.liste.classe.impose_profil_une_heure = !!r.uneHeure;
                const etat = document.querySelector('[data-etat-profil]');
                if (etat) etat.textContent = r.uneHeure ? '1 h, puis dès une étape finie' : 'jusqu\'à une étape finie';
                showToast(r.dit || 'Réglage enregistré.', 'success');
            });
            return;
        }
        // LES RÉGLAGES PAR DÉFAUT (décor, écran de l'élève, boutons de réponse)
        // ne s'écrivent plus d'ici : ils ont leur fenêtre (remarque 140), et le
        // bouton `[data-reglages-defaut]` de « Mes classes » l'ouvre.
        // ── LE PAS SUIT L'EXERCICE DU DÉFI ───────────────────────────────
        //
        // RÉMY : « pour le défi, quand ce sont des exercices à pas, je ne peux
        // choisir le pas ». Changer d'exercice change la liste des marches —
        // et souvent la fait disparaître.
        //
        // ON NE REDESSINE PAS LA BARRE POUR AUTANT : elle porte six autres
        // réglages que le professeur vient peut-être de poser, et les refaire
        // les remettrait tous au défaut au pire moment. On remplit ce seul
        // déroulant.
        // LE NIVEAU CHANGE : on refait la liste des exercices, et elle seule.
        // Le choix déjà fait est gardé s'il est encore dans la liste — passer
        // de « 6e » à « tous les niveaux » ne doit pas changer d'exercice.
        const niveauDefi = e.target.closest('[data-defi-niveau]');
        if (niveauDefi) {
            const zone = niveauDefi.closest('.ec-pilote') || document;
            const liste = zone.querySelector('[data-defi-exo]');
            if (liste) {
                const avant = liste.value;
                liste.innerHTML = exercicesPourLeDefi((vue.liste && vue.liste.classe) || {});
                if ([...liste.options].some(o => o.value === avant)) liste.value = avant;
                const champ = zone.querySelector('[data-defi-marche]');
                if (champ) {
                    const options = marchesPourLeDefi(liste.value);
                    champ.innerHTML = options;
                    champ.hidden = !options;
                }
                retenirLeDefi(liste);
            }
            return;
        }
        // LE SEUIL DE L'OR SUIT LA FAÇON DE COMPTER : il ne paraît qu'aux paliers.
        const compteDefi = e.target.closest('[data-defi-ensemble]');
        if (compteDefi) {
            const or = (compteDefi.closest('.ec-pilote') || document).querySelector('[data-defi-or]');
            if (or) or.hidden = compteDefi.value !== 'paliers';
            poserLExplication(compteDefi);
            return;
        }
        const exoDefi = e.target.closest('[data-defi-exo]');
        if (exoDefi) {
            const zone = exoDefi.closest('.ec-pilote') || document;
            const champ = zone.querySelector('[data-defi-marche]');
            if (champ) {
                const options = marchesPourLeDefi(exoDefi.value);
                champ.innerHTML = options;
                champ.hidden = !options;
            }
            return;
        }
        const sel = e.target.closest('[data-seance-detail]');
        if (!sel) return;
        vue.seanceDetail = sel.value || null;
        redessiner();
    });
    // ENTRÉE VALIDE LE CHAMP OÙ L'ON EST. Taper une consigne puis chercher le
    // bouton à la souris, c'est une marche pour rien — et c'est la marche qu'on
    // fait vingt fois par heure pendant une séance.
    racine.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' || !e.target.dataset.valideSurEntree) return;
        e.preventDefault();
        const b = racine.querySelector('[' + e.target.dataset.valideSurEntree + ']');
        if (b) b.click();
    });
    // Échap ferme, comme partout ailleurs.
    racine.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') partir();
    });

    redessiner();

    const liste = await mesClasses();
    if (liste.erreur) vue.erreur = liste.erreur;
    else vue.classes = liste;
    redessiner();

    // VENU PAR « LE DIRECT » DE LA BARRE DU HAUT : on entre dans la classe,
    // sur son direct. On CLIQUE sa carte plutôt que de recopier ce que fait
    // ce clic (séances, battement, rafraîchissement) : deux chemins pour
    // ouvrir une classe finiraient par ne plus ouvrir la même chose.
    if (rienEnDirect && !vue.erreur) { vue.ou = 'rien'; redessiner(); }
    if (classeId) {
        const carte = [...document.querySelectorAll('#ec-racine [data-ouvrir]')]
            .find(el => el.dataset.ouvrir === classeId);
        if (carte) carte.click();
    }

    // LES RÉGLAGES DU SITE, APRÈS LES CLASSES. Ce sont les classes qu'on vient
    // voir ; le mode libre est en bas de l'écran, et rien ne presse. Une seule
    // requête, et l'interrupteur cesse d'annoncer « On regarde… ».
    const r = await reglagesDuSite();
    if (!r.erreur && r.reglages) {
        vue.reglagesSite = r.reglages;
        // Le reste de l'application l'apprend aussi : la porte d'entrée, la
        // barre du haut. C'est le même réglage pour tout le monde.
        noterReglagesSite(r.reglages);
        redessiner();
    }

    // Il n'y a plus de fenêtre à rendre : la pièce est une section de la page.
    return { fermer: partir };
}

// --- Le dessin --------------------------------------------------------------

/**
 * « EN DIRECT », QUAND RIEN NE L'EST (remarque 213).
 *
 * Rémy : « dans le direct quand rien n'est en direct, on explique qu'il faut
 * passer dans mes classes, mettre une séance en direct. Là c'est compliqué je
 * trouve ». On le dit en une phrase, et l'on donne le geste : un bouton par
 * classe, qui ouvre directement ses séances.
 */
function rienEnDirectHtml() {
    const classes = vue.classes || [];
    const boutons = classes.map(c => `<button type="button" class="ec-rien-classe"
            data-ouvrir="${esc(c.id)}" data-vers="seances">
            <b>${esc(c.name)}</b><span>${c.seance_imposee
                ? `en cours : ${esc(c.seance_imposee)}`
                : (programmeDe(c) ? direLeProgramme(programmeDe(c)) : 'mettre une séance en direct →')}</span></button>`).join('');
    return `<section class="ec-rien">
        <h1 class="ec-rien-titre">Rien en direct pour l'instant</h1>
        <p class="ec-rien-dit">Personne n'est connecté. Pour lancer une séance : choisissez la classe,
            puis, dans <b>Les séances</b>, appuyez sur <b>mettre en cours</b>. Dès qu'un élève se connecte,
            « En direct » passe au vert.</p>
        ${classes.length
            ? `<div class="ec-rien-classes">${boutons}</div>`
            : '<p class="ec-rien-dit">Vous n\'avez pas encore de classe : créez-la dans <b>Mes classes</b>.</p>'}
    </section>`;
}

function ecranHtml() {
    if (vue.ou === 'signalements') return signalementsHtml();
    if (vue.ou === 'profs') return profsHtml();
    if (vue.ou === 'classe' && vue.classe) return classeHtml();
    if (vue.ou === 'rien') return rienEnDirectHtml();
    return classesHtml();
}

/**
 * LES PROFESSEURS DU SERVEUR.
 *
 * Rémy : « que je puisse créer un professeur ».
 *
 * ON MONTRE LA LISTE, ET PAS SEULEMENT LE BOUTON QUI AJOUTE. Une porte qui
 * s'ouvre doit pouvoir se refermer : créer un collègue était possible et le
 * défaire ne l'était pas — la seule issue passait par la ligne de commande,
 * qu'un hébergement mutualisé n'offre pas. Une adresse mal tapée restait donc
 * là pour toujours, avec le droit d'en créer d'autres.
 */
function profsHtml() {
    const liste = vue.profs;
    const jeSuisLeFondateur = !!vue.fondateur;
    let corps;
    if (!liste) {
        corps = '<div class="ec-vide">On regarde…</div>';
    } else {
        corps = `<div class="ec-table-cadre"><table class="ec-table">
            <thead><tr><th>Professeur</th><th>Adresse</th><th>Classes</th><th></th></tr></thead>
            <tbody>${liste.map(t => `
            <tr>
                <td><b>${esc(t.nom)}</b>${t.moi ? ' <span class="ec-note">(vous)</span>' : ''}</td>
                <td><code>${esc(t.email)}</code></td>
                <td class="ec-note">${t.classes || 0}</td>
                <td class="ec-actions">${(t.moi || !jeSuisLeFondateur) ? ''
                    : `<button type="button" class="ec-mini ec-mini--rouge"
                               data-retirer-prof="${esc(t.id)}" data-nom="${esc(t.nom)}"
                               data-classes="${t.classes || 0}">retirer</button>`}</td>
            </tr>`).join('')}</tbody>
        </table></div>`;
    }
    return enTeteHtml('Les professeurs', 'Ceux qui peuvent ouvrir ce serveur', true) + messageHtml()
        + `<div class="ec-corps">
            ${jeSuisLeFondateur ? `<div class="ec-outils">
                <button type="button" class="ec-bouton" data-nouveau-prof>+ Ajouter un professeur</button>
            </div>` : ''}
            ${corps}
            <p class="ec-note ec-note--bloc">Chacun ne voit que SES classes : il ne peut ni lire
               ni modifier les vôtres.
               ${jeSuisLeFondateur
                    ? 'Retirer quelqu\'un vous laisse le choix — reprendre ses classes, ou les '
                      + 'effacer avec leurs élèves.'
                    : 'Ajouter ou retirer un compte revient au professeur qui a installé le '
                      + 'site : ces gestes-là touchent au serveur entier, pas à une classe.'}</p>
        </div>`;
}

/**
 * CE QUE LES ÉLÈVES ONT SIGNALÉ.
 *
 * Rémy : « un bouton désactivable ou non qui permet à l'élève d'envoyer un bug
 * et de prendre une photo d'écran ».
 *
 * L'ÉCRAN NE MONTRE PAS D'ABORD LA PHOTO, IL MONTRE LE CONTEXTE. Une image dit
 * à quoi ressemblait l'écran ; la GRAINE le rejoue. Le bouton « Sa question,
 * chez moi » est le MÊME que celui du direct — mêmes attributs, même geste, même
 * code derrière : ce qui vaut pour l'élève qu'on regarde travailler vaut pour
 * celui qui vient de dire que ça ne marche pas.
 *
 * LA PHOTO SE DEMANDE, ELLE NE VIENT PAS TOUTE SEULE. Quatre cents kilo-octets
 * par signalement, sur le wifi d'un collège : la liste serait illisible avant
 * d'être lisible. Un bouton, une photo, celle qu'on veut voir.
 *
 * TRAITÉ NE VEUT PAS DIRE EFFACÉ, et les deux boutons existent séparément. Un
 * défaut corrigé se classe — il sort du haut de la liste sans disparaître, parce
 * que le même défaut signalé trois fois par trois élèves dit quelque chose qu'un
 * seul signalement ne dit pas.
 */
function signalementsHtml() {
    const liste = vue.signalements;
    let corps;
    if (!liste) {
        corps = '<div class="ec-vide">On regarde…</div>';
    } else if (!liste.length) {
        corps = `<div class="ec-vide">Aucun signalement.
            ${vue.reglagesSite && vue.reglagesSite.signalement === true
                ? 'Le bouton est allumé chez vos élèves : ils peuvent en envoyer.'
                : '<b>Le bouton est éteint</b> : vos élèves n\'en ont pas.'}</div>`;
    } else {
        corps = liste.map(carteSignalementHtml).join('');
    }
    const ouverts = liste ? liste.filter(s => !s.traite).length : 0;
    return enTeteHtml('Ce que les élèves signalent',
        liste === null ? 'On regarde…'
            : (ouverts ? `${ouverts} à regarder` : 'Rien en attente'), true)
        + messageHtml()
        + `<div class="ec-corps"><div class="ec-signalements">${corps}</div></div>`;
}

function carteSignalementHtml(s) {
    const c = s.contexte || {};
    const ec = c.ecran || {};
    const exo = ec.exerciseId ? getExerciseById(ec.exerciseId) : null;
    // LES FAITS SUR UNE LIGNE, dans l'ordre où l'on s'en sert : l'exercice
    // d'abord (« lequel ? »), puis ce qui explique souvent le défaut — le thème
    // et la largeur de l'écran —, puis la version, qui dit si l'on cherche dans
    // du code qui existe encore.
    const faits = [];
    if (exo) faits.push(esc(exo.title));
    else if (ec.exerciseId) faits.push(esc(ec.exerciseId) + ' (hors catalogue)');
    if (c.theme && c.theme !== 'clair') faits.push('thème ' + esc(c.theme));
    if (c.largeur) faits.push(`${c.largeur}×${c.hauteur || '?'}`);
    if (c.version) faits.push(esc(c.version));
    if (!ec.graine) faits.push('sans graine');

    return `
    <article class="ec-signal${s.traite ? ' ec-signal--traite' : ''}" data-signal="${esc(s.id)}">
        <div class="ec-signal-tete">
            <b class="ec-signal-qui">${esc(s.qui || 'Un élève')}</b>
            <span class="ec-note">${esc(s.classe || '')} · ${esc(quandLisible(s.quand))}</span>
            ${s.traite ? '<span class="ec-signal-marque">classé</span>' : ''}
        </div>
        <p class="ec-signal-dit">${esc(s.corps)}</p>
        ${faits.length ? `<p class="ec-signal-faits">${faits.join(' · ')}</p>` : ''}
        ${ec.question ? `<p class="ec-signal-question">${esc(ec.question)}</p>` : ''}
        ${Array.isArray(c.erreurs) && c.erreurs.length
            ? `<pre class="ec-signal-erreurs">${esc(c.erreurs.join('\n'))}</pre>` : ''}
        <div class="ec-signal-photo" data-photo-de="${esc(s.id)}" hidden></div>
        <div class="ec-signal-gestes">
            <!-- LE MÊME BOUTON QUE DANS LE DIRECT, aux mêmes attributs près :
                 c'est la branche voirExo qui le traite, et elle sait déjà
                 rouvrir une question exacte avec les réglages de l'élève. -->
            <button type="button" class="ec-bouton ec-bouton--doux"
                    data-voir-exo="${esc(ec.exerciseId || '')}"
                    data-prenom="${esc(s.qui || '')}" data-graine="${esc(ec.graine || '')}"
                    data-reglages="${esc(ec.reglages ? JSON.stringify(ec.reglages) : '')}"
                    ${ec.exerciseId ? '' : 'disabled'}
                    title="${ec.graine
                        ? 'SA question, celle-là précisément, avec SES réglages. Rien n\'est enregistré.'
                        : 'Son exercice, avec ses réglages. Il n\'a pas dit quelle question : ce sera le même travail, pas forcément la même.'}"
                    >${ec.graine ? 'Sa question, chez moi' : 'Son exercice, chez moi'}</button>
            ${s.photo ? `<button type="button" class="ec-bouton ec-bouton--doux"
                    data-voir-photo="${esc(s.id)}">Voir sa photo</button>` : ''}
            <button type="button" class="ec-bouton" data-classer="${esc(s.id)}"
                    data-vers="${s.traite ? '0' : '1'}"
                    >${s.traite ? 'Le rouvrir' : 'C\'est réglé'}</button>
            <button type="button" class="ec-mini ec-mini--rouge" data-effacer-signal="${esc(s.id)}"
                    >effacer</button>
        </div>
    </article>`;
}

/** L'en-tête, commun aux deux écrans : qui l'on est, et par où l'on revient. */
function enTeteHtml(titre, sous, retour = false) {
    return `
    <header class="ec-tete">
        <div class="ec-tete-gauche">
            ${retour ? '<button type="button" class="ec-retour" data-retour '
                + 'aria-label="Revenir à mes classes">←</button>' : ''}
            <div>
                <h1 class="ec-titre">${esc(titre)}</h1>
                <p class="ec-sous">${sous}</p>
            </div>
        </div>
        <div class="ec-tete-droite">
            <span class="ec-qui">${esc(nomDuProf() || 'Professeur')}</span>
            <button type="button" class="ec-fermer" data-fermer
                    aria-label="Fermer">&times;</button>
        </div>
    </header>`;
}

/**
 * « BONJOUR RÉMY ! » ET UNE PHRASE (remarque 126) — en tête de « Mes classes »,
 * l'écran par où il commence sa journée de classe. Vouvoyé, comme tout son
 * espace ; la phrase change chaque jour (voir data/motsGentils.js).
 */
function bonjourDuProfHtml() {
    const { salut, phrase } = salutation({ nom: nomDuProf(), pour: 'prof' });
    return `<div class="bonjour-prof"><b class="bonjour-prof-salut">${esc(salut)}</b>
        <span class="bonjour-prof-phrase">${esc(phrase)}</span></div>`;
}

function messageHtml() {
    if (!vue.erreur) return '';
    return `<div class="ec-alerte">${esc(vue.erreur)}</div>`;
}

// ---------------------------------------------------------------- Écran 1 ---

function classesHtml() {
    const n = Array.isArray(vue.classes) ? vue.classes.length : 0;
    // ON NE DIT PAS « AUCUNE CLASSE » QUAND ON N'A PAS PU REGARDER.
    //
    // C'est la différence entre « je sais qu'il n'y en a pas » et « je ne sais
    // pas », et les confondre coûte cher : l'écran proposait « Créez votre
    // première classe » à un professeur qui en a deux mais dont la requête
    // venait d'échouer. Il en aurait créé une en double, avec un code de plus à
    // dicter, sans jamais comprendre pourquoi.
    const raté = vue.erreur && vue.classes === null;
    const sous = raté
        ? 'On n\'a pas pu lire vos classes'
        : (vue.classes === null
            ? 'On regarde…'
            : (n ? `${n} classe${n > 1 ? 's' : ''} sur ce serveur`
                 : 'Aucune classe pour l\'instant'));

    let corps;
    if (raté) {
        corps = `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Vos classes sont intactes.</p>
            <p>C'est la lecture qui a échoué, pas elles. Rien n'a été perdu, et
               il n'y a rien à recréer.</p>
            <button type="button" class="ec-bouton ec-bouton--grand" data-reessayer>
                Réessayer
            </button>
        </div>`;
    } else if (vue.classes === null) {
        corps = '<div class="ec-vide">On regarde ce que le serveur a…</div>';
    } else if (!n) {
        // L'ÉCRAN VIDE EST UNE INVITATION, PAS UN CONSTAT. C'est le premier
        // écran que Rémy verra à la rentrée prochaine : il doit dire quoi faire.
        corps = `
        <div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Créez votre première classe.</p>
            <p>Vous obtiendrez un <b>code à dicter</b> — vos élèves entrent avec lui,
               sans compte à créer — et une liste où <b>coller vos élèves</b>
               depuis Pronote ou un tableur.</p>
            <button type="button" class="ec-bouton ec-bouton--grand" data-nouvelle-classe>
                Créer une classe
            </button>
        </div>`;
    } else {
        corps = `<div class="ec-grille">
            ${[...vue.classes].sort(ordreDesCartes).map(carteClasseHtml).join('')}
            <button type="button" class="ec-carte ec-carte--ajout" data-nouvelle-classe>
                <span class="ec-plus">+</span>
                <span>Nouvelle classe</span>
            </button>
        </div>`;
    }

    return enTeteHtml('Mes classes', esc(sous)) + bonjourDuProfHtml() + messageHtml() + corps
        + sansCompteHtml() + modeLibreHtml() + piedHtml();
}

/**
 * LES ÉLÈVES SANS COMPTE — remarque 254. Un parcours donné par un lien ne
 * remonte rien ; l'élève montre un QR code, et c'est ici qu'on le scanne.
 *
 * SOUS LES CLASSES, ET MÊME QUAND LE SERVEUR NE RÉPOND PAS : ces résultats ne
 * passent pas par lui, ils sont sur cet appareil.
 */
function sansCompteHtml() {
    const n = resultatsRecus().length;
    return `
    <section class="ec-bloc ec-bloc--site">
        <h3 class="ec-h3">Les élèves sans compte</h3>
        <p class="ec-note ec-note--bloc">Un parcours ouvert par un lien ne vous envoie rien. À la fin,
           l'élève touche « Mon résultat » et vous montre un QR code : scannez-le pour voir son score,
           ses points forts et ce qu'il doit travailler.</p>
        <div class="resq-prof-actions">
            <button type="button" class="ec-bouton" data-resultats-scanner>📷 Scanner des résultats</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-resultats-liste>${direLaListe(n)}</button>
        </div>
    </section>`;
}

/**
 * OÙ EN EST LA CLASSE, SUR SA CARTE (refonte 4, remarque 212).
 *
 * Rémy : « Je ne mettrai pas mon emploi du temps ». La carte ne devine donc pas
 * quelle classe est « la prochaine » : elle dit ce qui est — qui est en ligne,
 * la séance imposée, sinon la dernière donnée et sa date. Le serveur l'envoie
 * avec la liste (`seance_imposee`, `seance_derniere`, `en_ligne`).
 */
function seanceDeLaCarteHtml(c) {
    const n = Number(c.en_ligne) || 0;
    // « ● EN DIRECT », LE SIGNE DE PARTOUT AILLEURS (remarque 224). Rémy lisait
    // « Séance en cours » en noir sur 6E et 6B, sans le vert que porte la même
    // séance dans la classe et dans la barre du haut.
    const direct = c.seance_imposee
        ? `<span class="ec-carte-direct">● En direct${n ? ` · ${n} en ligne` : ''}</span>`
        : (n ? `<span class="ec-carte-direct">● ${n} en ligne</span>` : '');
    let seance;
    if (c.seance_imposee) {
        seance = `<span><b>${esc(c.seance_imposee)}</b></span>`;
    } else if (programmeDe(c)) {
        seance = `<span class="dir-programme">${direLeProgramme(programmeDe(c))}</span>`;
    } else if (c.seance_derniere) {
        const le = c.seance_derniere_le
            ? new Date(c.seance_derniere_le * 1000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';
        seance = `<span class="ec-note">Dernière séance : <b>${esc(c.seance_derniere)}</b>${le ? ` · ${esc(le)}` : ''}</span>`;
    } else {
        seance = '<span class="ec-note">Aucune séance donnée pour l\'instant</span>';
    }
    return `<div class="ec-carte-seance">${direct}${seance}</div>`;
}

/**
 * L'ORDRE DES CARTES (remarque 224) : les classes en direct d'abord, puis par
 * nom, les nombres lus comme des nombres — 4A, 4C, 6A, 6B, 6E, puis « Famille ».
 * Rémy les voyait dans l'ordre de leur création, qui ne dit rien à personne.
 */
export function ordreDesCartes(a, b) {
    const da = a.seance_imposee ? 0 : 1, db = b.seance_imposee ? 0 : 1;
    if (da !== db) return da - db;
    return String(a.name || '').localeCompare(String(b.name || ''), 'fr', { numeric: true, sensitivity: 'base' });
}

function carteClasseHtml(c) {
    const n = Number(c.student_count) || 0;
    // `vue.reglagesSite` vaut `null` tant que le serveur n'a pas répondu, et la
    // règle le distingue de « fermée » : on ne clignote pas un avertissement.
    const porte = etatDuCodeDeClasse(vue.reglagesSite ? vue.reglagesSite.inscriptionLibre : null);
    return `
    <div class="ec-carte" data-ouvrir="${esc(c.id)}" role="button" tabindex="0">
        <div class="ec-carte-haut">
            <b class="ec-carte-nom">${esc(c.name)}</b>
            ${c.level ? `<span class="ec-niveau">${esc(c.level)}</span>` : ''}
        </div>
        ${seanceDeLaCarteHtml(c)}
        <!-- LE CODE PORTE SON ÉTAT, ET LE GESTE QUI L'OUVRE EST À CÔTÉ.
             Mesuré deux fois : ce code s'affichait en gros, avec son bouton de
             copie, alors que le champ pour le taper n'existe chez l'élève que si
             l'inscription libre est allumée — et elle est fermée par défaut. Le
             professeur dictait un code que personne ne pouvait écrire, et la
             réponse était un interrupteur dans un AUTRE écran. Voir
             js/core/codeDeClasse.js, qui tient la règle. -->
        <div class="ec-carte-code${porte.ouvert === false ? ' ec-carte-code--ferme' : ''}">
            <!-- LE CODE NE SE CLIQUE PLUS.

                 RÉMY : « Pour les classes, le code ne me sert pas, ne le rend
                 pas cliquables ». C'était un bouton de COPIE, posé au milieu
                 d'une carte qui s'ouvre au clic : viser la classe et tomber
                 sur le code ne faisait rien d'utile, et il fallait recliquer
                 à côté. Un geste que personne n'utilise, placé exactement là
                 où l'on vise autre chose, coûte plus qu'il ne rend.

                 IL RESTE AFFICHÉ, et en gros : on le DICTE encore, et il
                 porte l'état de la porte d'inscription. Simplement, il est
                 redevenu du texte. -->
            <span class="ec-code-eti">${esc(porte.etiquette)}</span>
            <span class="ec-code" title="${esc(porte.dit)}">${esc(c.join_code)}</span>
            ${porte.quoiFaire ? `<button type="button" class="ec-code-ouvrir"
                    data-inscription-libre="0"
                    title="${esc(porte.dit)}">${esc(porte.quoiFaire)}</button>` : ''}
        </div>
        <div class="ec-carte-bas">
            <span class="ec-eff">${n} élève${n > 1 ? 's' : ''}</span>
            ${Number(c.locked) ? `<span class="ec-pastille ec-pastille--pause"
                title="Classe en pause : vos élèves voient un écran d'attente et ne peuvent pas répondre. Ouvrez la classe pour la relancer.">⏸ en pause</span>` : ''}
            ${c.notice ? '<span class="ec-pastille ec-pastille--mot">consigne</span>' : ''}
            <!-- LA PORTE DE LA MAISON, SUR LA CARTE — voir brancher(), qui dit
                 pourquoi elle est ici en plus d'être dans Le direct. Le libellé
                 porte l'ÉTAT, pas l'action : « Maison ouverte » se lit d'un
                 coup d'œil sur six cartes, « Fermer la maison » demande de
                 déduire l'état de ce qu'on propose. -->
            <button type="button" class="ec-maison-btn${Number(c.hors_seance)
                    ? ' ec-maison-btn--ferme' : ' ec-maison-btn--ouverte'}"
                    data-maison-classe="${esc(c.id)}"
                    data-ferme="${Number(c.hors_seance) ? '1' : '0'}"
                    data-mot="${esc(c.hors_seance_mot || '')}"
                    title="${Number(c.hors_seance)
                        ? 'Fermé : hors de la séance en cours, l\'élève ne lit que votre message. Cliquer pour rouvrir.'
                        : 'Ouvert : vos élèves peuvent travailler chez eux. Cliquer pour fermer.'}"
                    >${Number(c.hors_seance) ? '🔒 Maison fermée' : '🏠 Maison ouverte'}</button>
            <!-- SUPPRIMER DEPUIS LA LISTE, LÀ OÙ ON LES VOIT TOUTES.
                 Rémy : « il faudrait pouvoir supprimer les classes ». Le geste
                 existait — au fond de l'onglet « La séance », À L'INTÉRIEUR de
                 la classe. C'est le bon endroit pour supprimer CELLE qu'on
                 regarde, et le mauvais pour faire le ménage : ranger ses
                 classes, c'est les voir toutes en même temps, et il fallait
                 entrer dans chacune puis en ressortir.

                 IL RESTE DISCRET, ET IL DEMANDE LE MÊME MOT ÉCRIT. Une croix
                 sur une carte qu'on clique pour ENTRER est un piège à
                 fausse manœuvre : elle est petite, à l'écart, et elle passe
                 par la même confirmation qu'ailleurs — écrire EFFACER. -->
            <button type="button" class="ec-carte-jeter" data-supprimer-carte="${esc(c.id)}"
                    data-nom="${esc(c.name)}" title="Supprimer cette classe"
                    aria-label="Supprimer la classe ${esc(c.name)}">✕</button>
        </div>
    </div>`;
}

/**
 * LE MODE LIBRE — un réglage du SITE, pas d'une classe.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Rémy : « le mode libre, mets-le en bouton dans ma zone prof (qui est admin
 * aussi du coup) ».
 *
 * CE QU'IL FAIT, ET CE QU'IL NE FAIT PAS. Allumé, le catalogue s'ouvre aux
 * élèves : une quatrième porte « Explorer les exercices » sur l'écran d'accueil,
 * l'onglet « Exercices », tout le catalogue. Éteint, l'élève ne voit que ce
 * qu'on lui a donné.
 *
 * IL NE PASSE PAS PAR-DESSUS LE VERROU D'UNE CLASSE. Une classe verrouillée
 * reste verrouillée, mode libre ou non — c'est le réglage le plus précis qui
 * gagne, et c'est celui du professeur devant sa classe.
 *
 * POURQUOI ICI ET PAS DANS UNE CLASSE. Parce qu'il ne concerne pas une classe :
 * il concerne le site. Le poser dans l'écran d'une classe laisserait croire
 * qu'on l'allume pour les 5eB seulement.
 */
function modeLibreHtml() {
    const actif = !!vue.reglagesSite && vue.reglagesSite.modeLibre === true;
    const su = vue.reglagesSite === null;
    return `
    <section class="ec-bloc ec-bloc--site">
        <h3 class="ec-h3">Le catalogue en libre accès</h3>
        <p class="ec-note ec-note--bloc">Allumé, les élèves peuvent explorer les
           ${catalogueComplet.length} exercices en dehors de ce que vous leur
           donnez. Une classe verrouillée le reste : ce réglage-ci ne passe pas
           par-dessus.</p>
        <button type="button" class="reglage-interrupteur${actif ? ' reglage-interrupteur--actif' : ''}"
                data-mode-libre="${actif ? '1' : '0'}" aria-pressed="${actif}"
                ${su ? 'disabled' : ''}>
            <span class="reglage-interrupteur-piste" aria-hidden="true"><span></span></span>
            <span class="reglage-interrupteur-mot">${su ? 'On regarde…'
                : (actif ? 'Ouvert aux élèves' : 'Réservé à ce que vous donnez')}</span>
        </button>
    </section>
    ${inscriptionHtml()}`;
}

/**
 * L'INSCRIPTION LIBRE — la porte « Rejoindre ma classe ».
 *
 * RÉMY, en la découvrant : « à quoi sert rejoindre ma classe ? »… puis « je
 * pense qu'il faut le fermer, mais permettre la réouverture dans Mes classes,
 * au même niveau que le catalogue en libre accès ».
 *
 * AU MÊME NIVEAU, DONC : même écran, même interrupteur, un seul endroit à
 * regarder pour savoir ce qui est ouvert. Les deux réglages ne font pourtant
 * pas la même chose, et l'écran doit le dire — l'un ouvre un CATALOGUE, l'autre
 * CRÉE DES ÉLÈVES. C'est pour cela que celui-ci est fermé par défaut et que
 * l'autre ne l'est pas.
 */
function inscriptionHtml() {
    const actif = !!vue.reglagesSite && vue.reglagesSite.inscriptionLibre === true;
    const su = vue.reglagesSite === null;
    return `
    <section class="ec-bloc ec-bloc--site">
        <h3 class="ec-h3">L'inscription libre</h3>
        <p class="ec-note ec-note--bloc">Allumée, un élève peut entrer avec le code de la
           classe en tapant son prénom — pratique quand vous n'avez pas importé de liste.
           Éteinte, seuls les billets ouvrent la porte. <b>Gardez-la éteinte si votre liste
           vient de Pronote</b> : un prénom tapé de travers crée un second élève, vierge,
           à côté du vrai.</p>
        <button type="button" class="reglage-interrupteur${actif ? ' reglage-interrupteur--actif' : ''}"
                data-inscription-libre="${actif ? '1' : '0'}" aria-pressed="${actif}"
                ${su ? 'disabled' : ''}>
            <span class="reglage-interrupteur-piste" aria-hidden="true"><span></span></span>
            <span class="reglage-interrupteur-mot">${su ? 'On regarde…'
                : (actif ? 'Chacun peut s\'inscrire' : 'Billet obligatoire')}</span>
        </button>
    </section>
    ${signalementReglageHtml()}
    ${reglagesParDefautRenvoiHtml()}`;
}

/**
 * LE SIGNALEMENT DE PROBLÈMES — le troisième interrupteur du site.
 *
 * Rémy : « penses-tu qu'il serait possible d'ajouter un bouton désactivable ou
 * non qui permet à l'élève d'envoyer un bug et de prendre une photo d'écran ? »
 *
 * ÉTEINT PAR DÉFAUT, comme l'inscription libre et pour une raison voisine : ce
 * bouton ouvre un canal qui remonte jusqu'à vous, et c'est à vous de décider
 * quand. Une classe d'évaluation, une séance où l'on veut le silence, un jour
 * où l'on n'a pas le temps de lire : on l'éteint, et il n'existe plus.
 *
 * ET LA PORTE VERS LA LISTE EST ICI, AU MÊME ENDROIT QUE L'INTERRUPTEUR. Une
 * fonction qu'on allume dans un écran et qu'on lit dans un autre est une
 * fonction qu'on allume et qu'on oublie.
 */
function signalementReglageHtml() {
    const actif = !!vue.reglagesSite && vue.reglagesSite.signalement === true;
    const su = vue.reglagesSite === null;
    return `
    <section class="ec-bloc ec-bloc--site">
        <h3 class="ec-h3">Signaler un problème</h3>
        <!-- RACCOURCIE (remarque 140, « des gros blocs illisibles ») : 392 signes
             relevés à l'écran, la plus longue note de « Mes classes ». Le pourquoi
             de la photo prise par l'élève reste dans le code, pas à l'écran. -->
        <p class="ec-note ec-note--bloc">Allumé, l'élève a un bouton dans chaque exercice pour
           vous dire ce qui ne marche pas. <b>L'exercice, la question et la taille de son écran
           partent avec</b> : vous rouvrez sa question d'un clic. Il peut joindre une photo de
           son écran, qu'il prend lui-même avec son téléphone.</p>
        <button type="button" class="reglage-interrupteur${actif ? ' reglage-interrupteur--actif' : ''}"
                data-signalement="${actif ? '1' : '0'}" aria-pressed="${actif}"
                ${su ? 'disabled' : ''}>
            <span class="reglage-interrupteur-piste" aria-hidden="true"><span></span></span>
            <span class="reglage-interrupteur-mot">${su ? 'On regarde…'
                : (actif ? 'Les élèves peuvent signaler' : 'Aucun bouton chez les élèves')}</span>
        </button>
        <p class="ec-note ec-note--bloc">
            <button type="button" class="ec-lien" data-signalements>Voir ce qui a été signalé</button>
        </p>
    </section>`;
}

/**
 * LES RÉGLAGES PAR DÉFAUT ONT LEUR FENÊTRE — remarque 140.
 *
 * Rémy : « J'aurais mis aussi les réglages par défaut dans réglage sur la
 * fenetre professeur ». Le décor du moment, l'écran de l'élève et les boutons
 * de réponse vivaient ici, sous les cartes des classes ; ils sont dans
 * Préparer → Réglages → « Réglages par défaut » (`reglagesParDefaut.js`).
 *
 * UN BOUTON RESTE ICI, et il ouvre LA MÊME fenêtre : qui a pris l'habitude de
 * les chercher dans « Mes classes » doit les y trouver encore — mais une seule
 * fenêtre les écrit, donc une seule façon de les écrire.
 */
function reglagesParDefautRenvoiHtml() {
    return `
    <section class="ec-bloc ec-bloc--site">
        <h3 class="ec-h3">Les réglages par défaut</h3>
        <p class="ec-note ec-note--bloc">Le décor du moment, l'écran de l'élève et le dessin
           des boutons de réponse ont leur fenêtre, aussi dans Préparer → Réglages.</p>
        <button type="button" class="ec-bouton" data-reglages-defaut>Ouvrir les réglages par défaut</button>
    </section>`;
}

/** Le pied de page : les deux chemins qu'on ne veut pas cacher. */
function piedHtml() {
    return `
    <footer class="ec-pied">
        <button type="button" class="ec-lien" data-profs>Les professeurs</button>
        <span class="ec-pied-sep">·</span>
        <!-- LES PAGES D'ADMINISTRATION EXISTENT TOUJOURS, et c'est voulu :
             elles marchent sans JavaScript, sur le poste de l'établissement,
             dans un navigateur inconnu. On donne le chemin, on ne le cache
             pas — mais on n'y envoie plus personne pour les gestes courants. -->
        <a class="ec-lien" href="${esc(adresseAdmin())}index.php" target="_blank" rel="noopener">
            Santé du site &amp; sauvegardes
        </a>
        <!-- LE NUMÉRO DE VERSION, ENFIN VISIBLE. Il manquait, et son absence a
             coûté une demi-journée : Rémy regardait un écran, je lui décrivais un
             bouton, et personne ne pouvait dire que son serveur servait encore
             la version d'avant. Il est ici parce que c'est ici qu'on en a
             besoin — sur l'écran du professeur, au moment où quelque chose ne
             ressemble pas à ce qu'on lui a décrit. -->
        <span class="ec-pied-version" title="La version que ce navigateur a reçue du serveur"
              >${esc(versionLisible())}${copieDEssai() ? ' · copie d\'essai' : ''}</span>
    </footer>`;
}

// ---------------------------------------------------------------- Écran 2 ---

function classeHtml() {
    const c = vue.classe;
    const eleves = (vue.liste && vue.liste.eleves) || [];
    const info = (vue.liste && vue.liste.classe) || c;
    // MÊME VÉRITÉ DANS LES DEUX ÉCRANS. Le code reparaît ici, en petit, sous le
    // nom de la classe : s'il n'y portait pas son état, il suffirait d'entrer
    // dans la classe pour retrouver la promesse qu'on vient de retirer.
    const porte = etatDuCodeDeClasse(vue.reglagesSite ? vue.reglagesSite.inscriptionLibre : null);
    const sous = `<code class="ec-code ec-code--petit${porte.ouvert === false ? ' ec-code--ferme' : ''}"
            title="${esc(porte.dit)}">${esc(c.join_code || info.joinCode || '')}</code>`
        + (porte.ouvert === false
            ? '<span class="ec-sous-sep">\u00b7</span><span class="ec-ferme-mot">porte ferm\u00e9e</span>'
            : '')
        + `<span class="ec-sous-sep">·</span>${eleves.length} élève${eleves.length > 1 ? 's' : ''}`
        + (info.locked ? '<span class="ec-sous-sep">·</span><b>en pause</b>' : '')
        // LA PORTE DE LA MAISON SE LIT SOUS LE NOM DE LA CLASSE.
        //
        // RÉMY : « je ne sais pas comment on fait pour que les élèves ne se
        // connectent pas à la maison ». Le réglage existait — et il l'avait
        // demandé —, mais rien ne disait, en entrant dans la classe, s'il
        // était mis. Un réglage qui agit sur trente élèves et qu'on ne voit
        // qu'en dépliant un onglet se reclique à l'aveugle.
        + (info.hors_seance
            ? '<span class="ec-sous-sep">·</span><b>maison fermée</b>' : '');

    // LES ONGLETS SONT RANGÉS PAR MOMENT, ET LE DERNIER EST À PART.
    //
    // RÉMY : « Je trouve que la partie classe avec direct séance et autre est
    // fouillis ». Quatre portes de même poids, pour quatre usages qui n'ont
    // rien à voir : on ouvre « Le direct » en classe, « Les séances » avant,
    // « Les bilans » après — et « Les élèves » trois fois dans l'année.
    //
    // CELUI-LÀ PART DONC À DROITE, en plus petit : il ne se dispute plus l'oeil
    // avec les trois qu'on ouvre vraiment, et il reste à un clic.
    const onglet = (cle, texte, apart) => `<button type="button"
        class="ec-onglet${vue.onglet === cle ? ' ec-onglet--actif' : ''}${
            apart ? ' ec-onglet--apart' : ''}"
        data-onglet="${cle}">${texte}</button>`;

    let corps = '';
    if (vue.onglet === 'liste') corps = listeHtml();
    else if (vue.onglet === 'bilans') corps = bilansHtml();
    else if (vue.onglet === 'seances') corps = seancesHtml();
    else corps = directHtml();

    // L'EN-TÊTE DE LA CLASSE SUR UNE LIGNE (remarque 214). Rémy, capture du
    // direct : « parce que même là, il y a des doublons ». Son nom et la croix
    // redisaient la barre du haut, et quatre rangées passaient avant le premier
    // élève. La maquette retenue : « 4C · Les séances · Les bilans · Les
    // élèves », une ligne.
    return `<header class="ec-tete clt-ligne">
        <button type="button" class="ec-retour" data-retour aria-label="Revenir à mes classes">←</button>
        <h1 class="ec-titre clt-nom">${esc(info.name || c.name)}</h1>
        <p class="ec-sous clt-sous">${sous}</p>` + messageHtml() + `
    <!-- VOIR COMME UN ELEVE DE LA CLASSE (remarque 227) : l'eleve test,
         en ecran flottant, en plein ecran ou dans une fenetre. -->
    <details class="ec-voir-eleve">
        <summary title="Ouvrir l'espace de l'élève test de cette classe : ce que voit un élève, avec les vrais réglages de la classe.">👁 Voir comme un élève</summary>
        <div class="ec-voir-eleve-menu" role="menu">
            <button type="button" role="menuitem" data-eleve-test="flottant">🪟 Écran flottant <small>se déplace, se redimensionne, reste à l'écran</small></button>
            <button type="button" role="menuitem" data-eleve-test="plein">⤢ Plein écran ici</button>
            <button type="button" role="menuitem" data-eleve-test="fenetre">↗ Dans une nouvelle fenêtre</button>
            <button type="button" role="menuitem" data-eleve-test="remettre">↺ Remettre l'élève test à zéro</button>
        </div>
    </details>
    <nav class="ec-onglets">
        ${onglet('direct', 'Le direct')}
        ${onglet('seances', 'Les séances')}
        ${onglet('bilans', 'Les bilans')}
        ${onglet('liste', 'Les élèves', true)}
    </nav>
    </header>
    <!-- CE QUE CHAQUE ÉCRAN EST, ÉCRIT SOUS SON ONGLET.
         RÉMY : « J'ai du mal à voir la différence avec les murs et le
         direct ». Les deux montrent la même classe à la même seconde, et
         rien ne disait pour quoi faire. Ce sont deux POSTURES : le direct
         se lit assis, une ligne par élève, avec les commandes sous la
         main ; le mur se lit debout, du fond de la salle, et ne règle
         rien. Une ligne sous l'onglet coûte moins qu'un écran de plus. -->
    ${vue.onglet === 'direct' ? '' : `<p class="ec-onglet-dit">${esc(DIT_ONGLET[vue.onglet] || DIT_ONGLET.direct)}</p>`}
    <div class="ec-corps">${corps}</div>`;
}

/**
 * CE QUE CHAQUE ÉCRAN EST — une phrase, sous son onglet.
 *
 * Elles disent une POSTURE, pas une liste de boutons : c'est ce qui manquait à
 * Rémy entre le direct et le mur, qui montrent pourtant la même classe.
 */
//
// LE MOMENT EN TÊTE, MAIS PLUS EN CAPITALES (remarque 140) : « TROIS FOIS PAR
// AN » se lisait plus mal qu'en minuscules, et Rémy parle de blocs qui crient.
const DIT_ONGLET = {
    direct: 'Pendant l\'heure — qui travaille, où il en est, et les commandes de '
        + 'la classe. En lignes pour le détail, en tuiles pour lire du fond de la salle.',
    seances: 'Avant l\'heure — ce que vous donnez à cette classe.',
    bilans: 'Après — ce que la classe a travaillé, et ce qu\'il faudrait reprendre.',
    liste: 'Trois fois par an — les prénoms, les identifiants et les codes, et '
        + 'c\'est ici qu\'on ajoute un élève.'
};

// --- Onglet « Le direct » ---------------------------------------------------

function directHtml() {
    if (!vue.direct) return '<div class="ec-vide">On regarde qui travaille…</div>';
    const { eleves, maintenant } = vue.direct;
    // EN LIGNES OU EN TUILES — c'est l'ancien « Le mur », devenu une forme de
    // ce même écran. Voir l'interrupteur, plus bas.
    const enTuiles = vue.formeDuDirect === 'tuiles';
    // AU TÉLÉPHONE, « AUTO » VEUT DIRE LES LIGNES : la maquette validée n'y met
    // pas de grille (une carte par élève, un signe). « Montrer » la rend.
    const auTelephone = typeof document !== 'undefined' && document.body.classList.contains('mobile-view');
    const enGrille = vue.formeDuDirect === 'grille' || (vue.formeDuDirect === 'auto' && !auTelephone
        && colonnesDeLaGrille(eleves, ((vue.liste && vue.liste.classe) || {}).impose_path_id || null).colonnes.length > 0);
    if (!eleves.length) {
        // LA CONSIGNE SUIT L'ÉTAT DE LA PORTE. « Dictez le code de classe »
        // sous un en-tête qui dit « porte fermée » — l'état PAR DÉFAUT — ne peut
        // pas marcher : le portail n'a aucun champ pour un code de classe, et le
        // serveur répond « Cette classe ne s'ouvre qu'avec le billet donné par
        // ton professeur » (balayage de décembre, ligne D8). Porte fermée, on
        // parle des billets ; ouverte, du code.
        const porte = etatDuCodeDeClasse(vue.reglagesSite ? vue.reglagesSite.inscriptionLibre : null);
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Personne dans cette classe pour l'instant.</p>
            <p>${porte.ouvert === false
                ? 'Collez votre liste dans l\'onglet <b>Les élèves</b>, puis imprimez les billets : '
                    + 'chaque élève entre avec le sien.'
                : 'Dictez le code de classe, ou collez votre liste dans l\'onglet <b>Les élèves</b>.'}</p>
        </div>`;
    }
    const enLigne = eleves.filter(e => estEnLigne(e.vu, maintenant)).length;

    // L'AVANCEMENT DE LA CLASSE, EN UNE LIGNE ET TROIS NOMBRES.
    //
    // Rémy : « il faut que la séance soit facilement visible l'avancement ». La
    // question qu'il se pose en fin d'exercice est « est-ce que je peux passer
    // à la suite ? », et elle se tranche sur un seul chiffre : combien n'ont
    // pas commencé. Trente barres individuelles ne la répondent pas — il faut
    // les lire une à une, et c'est justement ce qu'on n'a pas le temps de
    // faire debout au fond de la salle.
    const cl = avancementDeClasse(eleves.map(e => e.avancement || null));
    const pourcent = Math.round(cl.fraction * 100);
    // CE QU'ILS FONT N'EST PAS CE QUE J'AI IMPOSÉ, ET IL FAUT LE DIRE.
    //
    // Rémy : « Dans la classe, on ne voit que le parcours découverte ». C'était
    // exact et trompeur à la fois : ce titre est le nom du parcours que les
    // élèves ont RÉELLEMENT ouvert — leur dernier travail —, pas celui qu'on
    // leur a donné. Tant qu'aucune séance n'est imposée, chacun choisit dans sa
    // liste, et le direct montre ce que fait la majorité. On nomme donc les
    // deux, séparément, plutôt que de laisser croire que c'est la même chose.
    const fait = (eleves.find(e => e.avancement && e.avancement.pathName) || {}).avancement;
    const info = (vue.liste && vue.liste.classe) || {};
    const imposee = info.impose_path_id
        && (vue.seances && (vue.seances.seances || []).find(s => s.pathId === info.impose_path_id));

    // TROIS ZONES, ET C'EST LE BATTEMENT QUI L'EXIGE.
    //
    // Le battement de dix secondes réécrivait TOUT le direct, barre de pilotage
    // comprise. Or cette barre porte des champs qu'on est en train de remplir :
    // le mot à la classe, le mot au tableau, le nombre de minutes, et un
    // `<details>` qu'on vient d'ouvrir. Écrire « Prenez le cahier rouge » prend
    // plus de dix secondes : le texte disparaissait sous les doigts du
    // professeur, et le repli se refermait avec.
    //
    // On sépare donc ce qui change TOUT SEUL — l'alarme, les compteurs, les
    // rangs — de ce que le professeur MANIPULE. Le battement ne touche plus
    // qu'au premier.
    // ── UNE SEULE LIGNE D'EN-TÊTE, ET NON QUATRE ÉTAGES ────────────────────
    //
    // RÉMY : « Je trouve que la partie classe avec direct séance et autre est
    // fouillis ». MESURÉ avant d'en juger : au-dessus du premier élève se
    // suivaient « 0 en ligne sur 6 », « Aucune séance imposée… », une carte
    // « La séance » avec sa jauge VIDE et ses trois pastilles, la barre de
    // pilotage, puis la rangée « Ranger / Montrer ». Quatre bandeaux pour
    // trois informations, et l'élève numéro un sous la ligne de flottaison —
    // alors que c'est LUI qu'on vient voir.
    //
    // QUI EST LÀ, ET SUR QUOI : les deux tiennent sur une ligne. L'échéance de
    // la séance passe en infobulle — on la lit une fois en l'imposant, pas
    // trente fois dans l'heure.
    // ── UNE LIGNE DE RÉSUMÉ, SOUS LE BANDEAU ──────────────────────────────
    //
    // Qui est là, où en est la classe, et qui il faut aller voir. Le nom de la
    // séance est monté dans le bandeau (refonte 2) ; il ne se répète ici que
    // quand ce qu'ils FONT n'est pas ce qu'on a imposé. Rémy : « Dans la
    // classe, on ne voit que le parcours découverte ».
    const seance = nomDeLaSeanceEnCours(info);
    const quoiFait = fait ? fait.pathName : '';
    const aDire = !!info.impose_path_id || (cl.finis + cl.enCours) > 0;
    const resume = `<div class="dir-resume">
        <span class="dir-resume-qui"><b>${enLigne} en ligne</b> <span class="ec-note">sur ${eleves.length}</span></span>
        ${aDire ? `<span class="ec-classe-chiffres">
                <span class="ec-pastille ec-pastille--fini">${cl.finis} ${cl.finis > 1 ? 'ont fini' : 'a fini'}</span>
                <span class="ec-pastille ec-pastille--cours">${cl.enCours} en cours</span>
                <span class="ec-pastille${cl.pasCommence ? ' ec-pastille--rien' : ''}">${cl.pasCommence} pas commencé</span>
            </span>
            <span class="ec-jauge dir-jauge" title="${pourcent} % du travail de la classe"><i style="width:${pourcent}%"></i></span>` : ''}
        ${seance && quoiFait && quoiFait !== seance
            ? `<span class="ec-note">Ils font : <b>${esc(quoiFait)}</b></span>` : ''}
    </div>`;

    // ── RANGER ET MONTRER : DEUX MENUS, ET NON SEPT BOUTONS ──────────────
    //
    // On choisit une fois par heure comment ranger la liste ; les sept
    // boutons restaient pourtant affichés au-dessus du premier élève. Chaque
    // menu dit son choix en cours, et garde ses crochets
    // (`data-ordre-direct`, `data-forme-direct`).
    const ordreActuel = ORDRES_DU_DIRECT.find(o => o.cle === ordreDuDirect) || ORDRES_DU_DIRECT[0];
    const formes = [
        { cle: 'lignes', mot: '≡ en lignes', dit: 'Une ligne par élève : le détail, assis' },
        { cle: 'tuiles', mot: '▦ en tuiles', dit: 'Des tuiles de couleur, lisibles du fond de la salle' },
        { cle: 'grille', mot: '⊞ en grille', dit: 'Une ligne par élève, une colonne par étape' }
    ];
    const formeActuelle = enGrille ? formes[2] : (enTuiles ? formes[1] : formes[0]);
    const reglage = `<div class="ec-ordre dir-ranger" role="group" aria-label="Ranger et montrer les élèves">
        <span class="dir-menu-hote">
            <button type="button" class="dir-choix" data-dir-menu aria-haspopup="menu" aria-expanded="false"
                >Ranger : <b data-dir-libelle-ordre>${esc(ordreActuel.mot)}</b> ▾</button>
            <div class="dir-menu" role="menu" hidden>${ORDRES_DU_DIRECT.map(o => `<button type="button"
                role="menuitemradio" class="ec-ordre-btn${o.cle === ordreDuDirect ? ' ec-ordre-btn--actif' : ''}"
                data-ordre-direct="${esc(o.cle)}" aria-checked="${o.cle === ordreDuDirect ? 'true' : 'false'}"
                aria-pressed="${o.cle === ordreDuDirect ? 'true' : 'false'}">${esc(o.mot)}</button>`).join('')}</div>
        </span>
        <span class="dir-menu-hote">
            <button type="button" class="dir-choix" data-dir-menu aria-haspopup="menu" aria-expanded="false"
                >Montrer : <b>${esc(formeActuelle.mot)}</b> ▾</button>
            <div class="dir-menu" role="menu" hidden>${formes.map(f => `<button type="button"
                role="menuitemradio" class="ec-ordre-btn${f === formeActuelle ? ' ec-ordre-btn--actif' : ''}"
                data-forme-direct="${f.cle}" aria-checked="${f === formeActuelle ? 'true' : 'false'}"
                aria-pressed="${f === formeActuelle ? 'true' : 'false'}" title="${esc(f.dit)}">${esc(f.mot)}</button>`).join('')}</div>
        </span>
    </div>`;

    // LA COLONNE DE DROITE N'EXISTE QUE QUAND UN PANNEAU EST OUVERT : les jeux
    // de classe y gardent leurs 400 px (Rémy, v1289 : « sur grand écran la
    // partie droite est trop petite »), et sans panneau la liste prend toute
    // la largeur.
    const pilote = barrePiloteHtml();
    const avecPanneau = pilote.includes('class="ec-pilote-panneau"');
    // PENDANT UN JEU, LE SUIVI PREND LA PLACE DE LA LISTE (remarque 231). Il
    // garde le nom `.ec-rangs` : le battement le recopie ainsi toutes les dix
    // secondes, comme il recopie la liste, sans redessiner le bandeau.
    //
    // ET LE PANNEAU DES JEUX N'EST PLUS UNE COLONNE ÉTROITE À DROITE : il
    // prend toute la largeur, sous le suivi pendant une partie (on règle et
    // l'on arrête en dessous de ce qu'on regarde), seul avant la partie.
    const scene = sceneDuDirect();
    if (scene !== 'eleves') {
        return `<div class="ec-direct dir dir--scene-jeu">
        ${pilote}
        <div class="ec-direct-haut">${alarmeHtml(eleves, maintenant)}</div>
        <div class="ec-rangs ec-rangs--jeu">${scene === 'jeu' ? suiviHtml() : scene === 'fin' ? finDeJeuHtml()
            : scene === 'chrono' ? chronoEnGrandHtml() : scene === 'outil' ? tableauEnGrandHtml(info) : ''}</div>
        </div>`;
    }
    return `<div class="ec-direct dir${enTuiles ? ' ec-direct--tuiles' : ''}${avecPanneau ? ' dir--panneau' : ''}">
    ${pilote}
    <div class="ec-direct-haut">${resume}${alarmeHtml(eleves, maintenant)}${erreurFrequenteHtml(vue.direct.erreurFrequente)}</div>
    ${reglage}
    ${enGrille ? grilleHtml(eleves, maintenant, info.impose_path_id || null) : enTuiles ? murHtml() : `<div class="ec-rangs">
        ${trieurDuDirect(ordreDuDirect)(eleves, maintenant, { enPause: classeEnPause() })
            .map(v => rangHtml(v.eleve, maintenant)).join('')}${rangDeLEleveTest(maintenant)}
    </div>`}
    ${barreDesChoisisHtml()}
    </div>`;
}

/**
 * L'ERREUR QUE TROIS ÉLÈVES AU MOINS FONT EN CE MOMENT (remarque 209).
 *
 * Le serveur la choisit (api/lib/erreursDeLHeure.php) ; on la montre avec un
 * exemple réel — la question d'un élève et ce qu'il a répondu —, plus parlant
 * qu'un nom d'erreur. Rémy : seuil à trois élèves, « Ok ».
 *
 * « 📺 AU TABLEAU » la projette en grand, avec la bonne réponse : c'est le
 * moment d'arrêter la classe deux minutes et de l'expliquer.
 */
function erreurFrequenteHtml(ef) {
    if (!ef || !ef.exemple || !(ef.eleves >= 3)) return '';
    const x = ef.exemple;
    return `<div class="dir-erreur" role="status">
        <b class="dir-erreur-titre">Erreur fréquente</b>
        <span class="dir-erreur-n">${Number(ef.eleves)} élèves</span>
        <span class="dir-erreur-ex">${afficherEnColonnes(x.question)} → <b>${afficherEnColonnes(x.donne)}</b></span>
        <span class="ec-note">${esc(nomDExercice(ef.exerciseId) || '')}</span>
        <button type="button" class="dir-choix" data-erreur-tableau>📺 Au tableau</button>
    </div>`;
}

/**
 * LES ÉLÈVES COCHÉS ONT LEURS GESTES EN BAS DE L'ÉCRAN.
 *
 * RÉMY : « on coche le ou les élèves et on fait l'action ». La barre n'existe
 * que s'il y a quelqu'un de coché, et dit combien ; elle se met à jour au
 * moment où l'on coche, sans redessiner la liste (`majBarreDesChoisis`).
 */
function barreDesChoisisHtml() {
    const n = elevesChoisis().length;
    return `<div class="dir-choisis" role="region" aria-label="Les élèves cochés"${n ? '' : ' hidden'}>
        <b class="dir-choisis-n" data-dir-choisis-n>${n} coché${n > 1 ? 's' : ''}</b>
        <button type="button" class="dir-geste" data-choisis-mot>✉ Un mot</button>
        <button type="button" class="dir-geste" data-outil="calc">🧮 Calculatrice</button>
        <button type="button" class="dir-geste" data-forme-direct="grille"
            title="En grille, une colonne d'étape agit sur les élèves cochés">→ Envoyer à une étape</button>
        <button type="button" class="dir-geste dir-geste--doux" data-choisis-rien>Tout décocher</button>
    </div>`;
}

function majBarreDesChoisis() {
    const barre = document.querySelector('.dir-choisis');
    if (!barre) return;
    const n = elevesChoisis().length;
    barre.hidden = !n;
    const t = barre.querySelector('[data-dir-choisis-n]');
    if (t) t.textContent = `${n} coché${n > 1 ? 's' : ''}`;
}

/**
 * LA BARRE D'UN ÉLÈVE, ET CE QU'ELLE DIT EN PLUS DE SE REMPLIR.
 *
 * Une barre seule ne distingue pas l'élève qui avance lentement de celui qui
 * est bloqué depuis dix minutes — et c'est POURTANT LA SEULE DIFFÉRENCE QUI
 * COMPTE : le premier n'a besoin de personne, le second attend qu'on vienne.
 * On écrit donc à côté depuis combien de temps il n'a plus répondu.
 *
 * (L'alarme proprement dite — celle qui va CHERCHER le professeur au lieu
 * d'attendre qu'il lise — reste à faire. Ici on ne fait que le dire.)
 */
function avanceHtml(av, quand, maintenant, ici = true) {
    if (!av) return '<span class="ec-note ec-pasparti">Pas commencé</span>';
    const p = Math.round((av.fraction || 0) * 100);
    const classe = av.etat === 'fini' ? ' ec-jauge--fini'
        : (av.etat === 'abandonne' ? ' ec-jauge--arrete' : '');

    // DEPUIS QUAND N'A-T-IL PLUS RÉPONDU. `quand` est l'instant du dernier
    // événement portant un exercice — c'est-à-dire de la dernière réponse.
    // On ne l'écrit que passé une minute et sur un travail en cours : sur un
    // parcours terminé, « il y a 6 min » désignerait la dernière question d'un
    // devoir rendu, ce qui n'inquiète personne et encombre la ligne.
    const silence = (quand && maintenant && av.etat === 'en-cours')
        ? Math.max(0, maintenant - Math.round(quand / 1000)) : 0;
    // PAS SUR UN ÉLÈVE QUI N'EST PAS LÀ : « il y a 2 jours » à gauche et « rien
    // depuis 40 h » à droite disaient deux fois la même absence (Rémy :
    // « il y a des doublons »).
    const muet = silence >= 60 && ici
        ? ` <span class="ec-silence">· rien depuis ${esc(depuisCombien(silence))}</span>` : '';

    return `<div class="ec-avance">
        <div class="ec-jauge ec-jauge--mince${classe}"><i style="width:${p}%"></i></div>
        <span class="ec-avance-mot">${esc(enBref(av))}${muet}</span>
    </div>`;
}

/**
 * LA LIGNE D'UN ÉLÈVE — ET CE QU'ELLE CACHE.
 *
 * Rémy : « il faut aussi pouvoir cliquer sur l'élève, voir où il en est,
 * débloquer un exercice, envoyer un message ».
 *
 * LA FICHE SE DÉPLIE SOUS LA LIGNE, ELLE NE RECOUVRE RIEN. Cet écran se lit
 * debout, au fond de la salle. Si ouvrir la fiche d'un élève faisait perdre les
 * vingt-neuf autres, on ne l'ouvrirait pas pendant le cours — et un geste qu'on
 * n'ose pas faire en classe n'existe pas.
 *
 * UNE SEULE FICHE À LA FOIS, pour la même raison : trois fiches ouvertes, et la
 * liste des élèves ne tient plus à l'écran.
 */
/** La rangée de l'élève test, à la fin du direct en lignes (remarque 227). */
function rangDeLEleveTest(maintenant) {
    const t = vue.direct && vue.direct.eleveTest;
    return t ? rangHtml(t, maintenant) : '';
}

/** « test », à côté du prénom de l'élève test — partout où il apparaît. */
const marqueTest = (e) => (e && e.test
    ? '<span class="ec-test" title="L\'élève test de la classe : il voit ce que voit la classe, et ne compte dans aucun chiffre.">test</span>' : '');

function rangHtml(e, maintenant) {
    const ici = estEnLigne(e.vu, maintenant);
    const v = vigilanceDe(e, maintenant, { enPause: classeEnPause() });
    const ouverte = vue.fiche === e.id;
    // LE SCORE S'ÉCRIT TOUJOURS, VIDE QUAND IL N'Y EN A PAS.
    //
    // La ligne est une grille ; une cellule qui n'apparaît que parfois décale
    // tout ce qui la suit. MESURÉ sur une classe de trente : les lignes avec
    // score faisaient 129 px, celles sans 64 px, l'une sous l'autre — et les
    // deux boutons passaient à la ligne suivante, à cinq cents pixels du nom.
    // Le compte d'enfants doit être CONSTANT, sans quoi le prochain qui ajoute
    // quelque chose à cette ligne repose le même piège (voir `.ec-rang` dans
    // css/ui.css : c'est la deuxième fois).
    //
    // ET IL DIT CE QU'IL COMPTE : des ESSAIS. « 6 / 9 » se lisait comme six
    // questions sur neuf, à côté d'un bilan qui disait 3 sur 6 du premier coup
    // pour le même travail (balayage de décembre, ligne B4). Rémy : « ok »
    // pour « 6 justes sur 9 essais ».
    // UN SIGNE DEVANT LE SCORE, comme dans les cases de la grille : ✓ a fini,
    // ⏱ bien plus long que les autres, … en cours. La couleur seule ne parle
    // pas à tout le monde, et au téléphone il n'y a plus de grille pour le
    // dire (maquette « Le direct au téléphone », Rémy : « super »).
    const av = e.avancement;
    const signe = !av ? '' : (av.etat === 'fini' ? '✓'
        : (v.etat === 'bloque' || v.etat === 'ralenti' ? '⏱' : (av.etat === 'en-cours' ? '…' : '')));
    const leSigne = signe ? `<i class="ec-signe" aria-hidden="true">${signe}</i>` : '';
    const score = e.total
        ? `<span class="ec-score${e.justes / e.total >= 0.7 ? ' ec-score--bien' : ''}">${leSigne}${e.justes} juste${
            e.justes > 1 ? 's' : ''} sur ${e.total} essai${e.total > 1 ? 's' : ''}</span>`
        : (leSigne ? `<span class="ec-score">${leSigne}</span>`
            : '<span class="ec-score ec-score--vide" aria-hidden="true"></span>');
    return `
    <div class="ec-rang-hote${ouverte ? ' ec-rang-hote--ouverte' : ''}">
    <div class="ec-rang ec-rang--cliquable${ici ? ' ec-rang--ici' : ''}${e.ecarte ? ' ec-rang--ecarte' : ''}${
        v.etat === 'bloque' ? ' ec-rang--bloque' : (v.etat === 'ralenti' ? ' ec-rang--ralenti' : '')}"
        data-fiche="${esc(e.id)}" role="button" tabindex="0"
        aria-expanded="${ouverte ? 'true' : 'false'}"
        title="Voir o\u00f9 en est ${esc(e.prenom)}">
        <!-- LA CASE NE FAIT PAS PARTIE DU BOUTON : cliquer la ligne ouvre la
             fiche, cocher la case choisit l'élève. Les deux gestes sont à deux
             centimètres l'un de l'autre, et le second ne doit pas déclencher le
             premier — voir data-choix dans les gestes. -->
        <!-- LA ZONE QU'ON VISE N'EST PAS LE DESSIN.
             MESURÉ au doigt : la case faisait 17 px de large pour 44 de haut —
             la hauteur donnée par la règle des champs, la largeur oubliée —,
             trente fois par écran, et c'est le geste qui désigne qui reçoit la
             calculatrice. C'est donc l'ENVELOPPE qui fait 44 sur 44 et qui porte
             le geste ; la case ne reçoit plus le doigt — pointer-events none —
             pour qu'un seul événement parte, jamais deux. Elle reste
             atteignable au clavier, et l'espace la coche comme avant. -->
        <span class="ec-choix" data-choix="${esc(e.id)}" title="Choisir ${esc(e.prenom)}">
            <input type="checkbox" aria-label="Choisir ${esc(e.prenom)}"
                   ${(vue.choisis && vue.choisis.has(e.id)) ? 'checked' : ''}>
        </span>
        <span class="ec-point${ici ? ' ec-point--vert' : ''}"></span>
        <div class="ec-rang-qui">
            <b>${esc(e.prenom)}</b>
            <!-- « A FINI », ÉCRIT À CÔTÉ DU NOM.
                 Rémy : « tu peux aussi écrire dans le direct au nom de l eleve
                 quand il a fini ». L information existait — « Terminé — 18 / 24
                 justes » — mais dans la colonne d avancement, à droite, sous une
                 jauge pleine. Or la question qu on se pose en marchant dans les
                 rangs est « qui a fini ? », et on la pose aux NOMS. Elle se lit
                 donc là où l oeil arrive. (Pas de guillemet oblique ici : ce
                 commentaire est DANS un gabarit.) -->
            ${aFini(e) ? '<span class="ec-fini">a fini</span>' : ''}
            ${marqueHasard(e, maintenant)}${marqueSorties(e)}${marqueTest(e)}
            <span class="ec-rang-quand">${esc(depuis(e.vu, maintenant))}</span>
        </div>
        <div class="ec-rang-quoi">
            ${exerciceCourant(e) ? `<span class="ec-exo">${esc(nomDExercice(exerciceCourant(e)))}</span>`
                    : '<span class="ec-note">—</span>'}
            ${avanceHtml(e.avancement, e.quand, maintenant, ici)}
        </div>
        ${score}
        <!-- PLUS DE « mot » NI D'« indice » SUR CHAQUE LIGNE : ils sont dans la
             fiche, qu'un clic sur la ligne ouvre. Rémy : « on fait disparaitre
             les doublons ». La cellule reste, pour que la grille de la ligne
             garde son compte de colonnes (voir .ec-rang dans css/ui.css). -->
        <span class="ec-rang-gestes" aria-hidden="true"><span class="dir-chevron">${ouverte ? '⌃' : '›'}</span>
        </span>
    </div>
    ${ouverte ? ficheHtml(e, maintenant) : ''}
    </div>`;
}

/**
 * LA FICHE : où il en est, ce qu'il a fait, et ce qu'on peut faire pour lui.
 *
 * Ce n'est PAS son bilan. Le bilan répond à « qu'est-ce que je reprends
 * lundi » et se lit assis ; celle-ci répond à « qu'est-ce que je fais pour lui,
 * là » et se lit debout, en dix secondes. Tout ce qui ne sert pas cette
 * décision-là encombre — voir `js/core/ficheEleve.js`.
 */
/**
 * CE QUE CET ÉLÈVE-CI A DÉJÀ REÇU, pour toute la séance.
 *
 * ON COMPARE LES IDENTIFIANTS, PAS LES PRÉNOMS. Il y a deux Lucas dans la
 * classe de Rémy : un prénom ne désigne personne, et le réglage se serait
 * affiché sur la fiche de l'autre.
 *
 * Rend la ligne de réglage (elle porte son identifiant, donc de quoi la
 * retirer), ou `null`.
 */
function reglageDeLEleve(eleveId, mode) {
    return (vue.reglages || []).find(x => x.mode === mode
        && x.exerciseId === '*' && x.pourId === eleveId) || null;
}

function ficheHtml(e, maintenant) {
    const f = ficheDeLEleve(e, maintenant, { enPause: classeEnPause() });
    const g = gestesPossibles(f);
    const pourquoi = pourquoiDebloquer(f);
    const saCalc = reglageDeLEleve(e.id, 'calculatrice');
    const sonSaut = reglageDeLEleve(e.id, 'saut');

    const cases = f.etapes.map(x => `<span class="ec-fiche-pas ec-fiche-pas--${x.etat}"
        title="\u00c9tape ${x.rang}${x.titre ? ' \u2014 ' + esc(x.titre) : ''} : ${MOT_ETAPE[x.etat]}"
        >${x.rang}</span>`).join('');

    // AU TÉLÉPHONE, LA FICHE MONTE DU BAS (maquette « Le direct au téléphone »,
    // validée par Rémy : « super pour téléphone »). Le fond assombri et la
    // croix ne se montrent qu'à cette largeur (css/ui.css) ; ils portent le
    // même `data-fiche` que la ligne, qui ouvre et referme.
    return `
    <button type="button" class="ec-fiche-fond" data-fiche="${esc(e.id)}" aria-label="Fermer la fiche de ${esc(e.prenom)}"></button>
    <div class="ec-fiche" data-fiche-de="${esc(e.id)}">
        <div class="ec-fiche-tel">
            <b>${esc(e.prenom)}</b>
            <button type="button" class="ec-fiche-fermer" data-fiche="${esc(e.id)}" aria-label="Fermer">×</button>
        </div>
        <div class="ec-fiche-haut">
            <div>
                <p class="ec-fiche-ou">${esc(f.ou)}</p>
                ${f.parcours ? `<p class="ec-note">dans <b>${esc(f.parcours)}</b></p>` : ''}
            </div>
            ${f.silenceDit ? `<span class="ec-fiche-silence${f.trop ? ' ec-fiche-silence--trop' : ''}"
                >rien depuis ${esc(f.silenceDit)}</span>` : ''}
        </div>

        ${cases ? `<div class="ec-fiche-pas-rangee" role="list"
                        aria-label="Les \u00e9tapes de son parcours">${cases}</div>` : ''}
        ${f.question ? `<p class="ec-fiche-question">${esc(f.question)}</p>` : ''}
        ${f.sousLesYeux ? `<p class="ec-fiche-yeux"><span>Sous ses yeux</span>${
            esc(f.sousLesYeux)}</p>` : ''}

        ${pourquoi ? `<p class="ec-fiche-conseil">${esc(pourquoi)}</p>` : ''}

        <div class="ec-fiche-gestes">
            <button type="button" class="ec-bouton ec-bouton--doux" data-mot-eleve="${esc(e.id)}"
                    data-prenom="${esc(e.prenom)}"${g.mot ? '' : ' disabled'}>Lui \u00e9crire</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-indice-eleve="${esc(e.id)}"
                    data-prenom="${esc(e.prenom)}" data-exo="${esc(exerciceCourant(e) || '')}"${
                    g.indice ? '' : ' disabled'}>Coup de pouce</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-voir-exo="${esc(exerciceCourant(e) || '')}"
                    data-prenom="${esc(e.prenom)}" data-graine="${esc(f.graine || '')}"
                    data-reglages="${esc(f.reglages ? JSON.stringify(f.reglages) : '')}"${
                    g.indice ? '' : ' disabled'}
                    title="${f.graine
                        ? 'SA question, celle-là précisément, ouverte chez vous avec SES réglages. Rien n\'est enregistré. Pour être lui et non plus le regarder, c\'est « Ouvrir son poste », dans Les élèves.'
                        : 'Son étape, avec SES réglages. Il n\'a pas encore dit quelle question il a sous les yeux : ce sera le même travail, pas forcément la même question. Pour voir ce qu\'il a sous les yeux, c\'est « Ouvrir son poste », dans Les élèves.'}"
                    >${f.graine ? 'Sa question, chez moi' : 'Son exercice, chez moi'}</button>
            <button type="button" class="ec-bouton" data-saut-eleve="${esc(e.id)}"
                    data-exo="${esc(exerciceCourant(e) || '')}" data-prenom="${esc(e.prenom)}"${
                    g.debloquer ? '' : ' disabled'}
                    title="${g.debloquer
                        ? 'Il pourra passer cet exercice. L\'\u00e9tape ne comptera ni pour ni contre lui.'
                        : 'Il faut qu\'il soit sur un exercice.'}"
                    >Laisse tomber celui-l\u00e0</button>
            <!-- ── LES DEUX GESTES QUI NE VALENT QUE POUR LUI ───────────────

                 RÉMY : « dans le direct quand je clique sur un élève ce serait
                 cool de pouvoir lui donner la calculatrice (juste à lui du
                 coup) », puis « il faudrait aussi pouvoir mais seulement pour
                 le direct permettre de débloquer tous les exercices (et aussi
                 au cas par cas pour l'élève) quand on clique dessus ».

                 LES DEUX EXISTAIENT, MAIS PAS ICI. La calculatrice se donnait
                 depuis la barre de pilotage, aux élèves COCHÉS dans la liste —
                 et sans coche, elle allait à toute la classe. Rémy, le
                 lendemain : « la calculatrice s'est mises à toute la classe
                 pour toute la séance ». Cliquer sur un élève pour ouvrir sa
                 fiche n'est pas le cocher, et rien ne le disait au moment du
                 geste. Le réglage le plus large était le défaut silencieux.

                 ICI, IL N'Y A AUCUN DOUTE SUR LE DESTINATAIRE : on vient de
                 cliquer sur LUI, son prénom est en haut de la fiche, et le
                 bouton le nomme. C'est la même correction que « Laisse tomber
                 celui-là », qui a rejoint cette fiche pour la même raison.

                 POUR LA SÉANCE EN COURS — Rémy, interrogé : « Pour la séance
                 en cours ». C'est ce que veut dire l'exercice étoile.

                 (PAS D'ACCENT GRAVE ICI, et cette fois il n'a RIEN cassé de
                 visible : « l'exercice <accent>*<accent> » a fermé le gabarit,
                 multiplié deux chaînes vides, et rendu NaN — la fiche de
                 l'élève s'affichait « NaN » et node --check ne disait rien,
                 parce que la syntaxe, elle, tenait. Voir docs/frictions.md.) -->
            <button type="button" class="ec-bouton ec-bouton--doux"
                    data-calc-eleve="${esc(e.id)}" data-prenom="${esc(e.prenom)}"
                    data-deja="${saCalc ? esc(saCalc.id) : ''}"
                    title="${saCalc
                        ? 'Il l\'a pour toute la séance. Appuyer la lui retire.'
                        : 'À lui seul, et pour toute la séance.'}"
                    >🧮 ${saCalc ? 'Lui retirer la calculatrice' : 'Lui donner la calculatrice'}</button>
            <button type="button" class="ec-bouton ec-bouton--doux"
                    data-saut-tout="${esc(e.id)}" data-prenom="${esc(e.prenom)}"
                    data-deja="${sonSaut ? esc(sonSaut.id) : ''}"
                    title="${sonSaut
                        ? 'Il peut passer n\'importe quel exercice. Appuyer le lui retire.'
                        : 'Il pourra passer n\'importe quel exercice de la séance. Aucune étape sautée ne comptera contre lui.'}"
                    >🔓 ${sonSaut ? 'Refermer son parcours' : 'Tout lui débloquer'}</button>
            ${ecranDeSeanceActif() ? `<button type="button" class="ec-bouton ec-bouton--doux"
                    data-profil-eleve="${esc(e.id)}" data-ouvert="${e.profilOuvert ? '0' : '1'}"
                    data-prenom="${esc(e.prenom)}"
                    title="${e.profilOuvert
                        ? 'Refermer son profil'
                        : 'Lui rendre son profil sans attendre qu\'il ait fini une étape'}"
                    >👤 ${e.profilOuvert ? 'Refermer son profil' : 'Lui rendre son profil'}</button>` : ''}
            ${g.rouvrir ? `<button type="button" class="ec-bouton" data-ecarter="${esc(e.id)}"
                    data-etat="1" data-prenom="${esc(e.prenom)}">Lui rendre l'acc\u00e8s</button>` : ''}
        </div>
    </div>`;
}

const MOT_ETAPE = {
    reussie: 'r\u00e9ussie', ratee: 'rat\u00e9e', 'en-cours': 'en cours', 'a-venir': 'pas encore'
};

/**
 * LA CLASSE EST-ELLE EN PAUSE ?
 *
 * C'est la question qui décide si l'alarme d'inactivité a le droit de sonner.
 * Quand Rémy met la classe en pause pour expliquer au tableau, personne ne
 * répond — c'est le but, et trente alarmes à ce moment-là feraient éteindre la
 * fonction le jour même.
 */
/**
 * JUSQU'À QUAND LA SÉANCE EN COURS S'IMPOSE — dit, et non deviné.
 *
 * Rémy : « si je ne clos pas une séance, à la maison l'élève aura toujours la
 * séance en cours non ? » Elle s'éteint maintenant à la fin de la journée
 * (voir `finDeLaJourneeScolaire` côté serveur) — encore faut-il le DIRE. Une
 * règle qui agit sans s'annoncer se découvre le jour où elle surprend.
 *
 * ON ÉCRIT « ce soir » OU « demain matin », jamais une heure. « jusqu'à 03:00 »
 * fait calculer ; « jusqu'à demain matin » se comprend sans rien faire, et
 * c'est vrai pour les deux seuls moments où l'on pose une séance.
 */
function jusquaDit() {
    const info = (vue.liste && vue.liste.classe) || {};
    const t = Number(info.impose_jusqu_a) || 0;
    if (!t) return 'jusqu\'à ce que vous la retiriez';
    const fin = new Date(t * 1000);
    const nuit = new Date(fin);
    nuit.setHours(0, 0, 0, 0);
    // L'échéance tombe à 3 h : si c'est la nuit prochaine, on est encore « ce
    // soir » ; sinon, l'élève la garde toute la soirée et elle s'arrête au matin.
    const memeJour = nuit.getTime() <= Date.now();
    return memeJour ? 'jusqu\'à tout à l\'heure' : 'jusqu\'à demain matin';
}

/**
 * L'ÉCRAN DE SÉANCE TOURNE-T-IL EN CE MOMENT DANS CETTE CLASSE ?
 *
 * DEUX CONDITIONS, ET LES DEUX COMPTENT. La case cochée ne ferme rien tant
 * qu'aucune séance n'est imposée — c'est même tout l'intérêt d'un réglage qu'on
 * pose AVANT l'heure. Un bouton « profil » affiché hors séance ne ferait donc
 * rien, se cliquerait quand même, et se signalerait comme cassé.
 */
function ecranDeSeanceActif() {
    const info = (vue.liste && vue.liste.classe) || {};
    return !!(info.impose_path_id && info.impose_ecran_seance);
}

/** Le bac à sable est-il fermé pour cette classe ? (Ouvert par défaut.) */
/**
 * CET ÉLÈVE A-T-IL FINI SA SÉANCE ?
 *
 * Une seule lecture, au même endroit pour la ligne et pour la tuile : deux
 * façons de répondre à la même question finiraient par se contredire, et l'on
 * verrait « a fini » à gauche et « étape 3 sur 4 » à droite.
 */
function aFini(e) {
    return !!(e && e.avancement && e.avancement.etat === 'fini');
}

function bacDeLaClasse() {
    const info = (vue.liste && vue.liste.classe) || {};
    return !!info.bac_ferme;
}

/** Combien de minutes dure le bac chez cette classe. 0 = sans limite. */
function minutesDuBac() {
    const info = (vue.liste && vue.liste.classe) || {};
    return Number(info.bac_minutes) || 0;
}

/**
 * LES JEUX QUE LE PROFESSEUR A MIS DANS LE BAC — `null` s'il n'y a pas touché.
 *
 * La colonne vaut NULL (jamais réglé), la chaîne vide (tout retiré), ou une
 * liste. Les trois états sont différents, et c'est pour cela qu'on ne les
 * écrase pas en un tableau par commodité.
 */
function jeuxDuBacDeLaClasse() {
    const info = (vue.liste && vue.liste.classe) || {};
    const brut = info.bac_jeux;
    if (brut === null || brut === undefined) return null;
    if (Array.isArray(brut)) return brut;
    const s = String(brut);
    return s === '' ? [] : s.split(',').filter(Boolean);
}

/** Ce qu'on écrit à côté du bouton : l'état, en français. */
function direLesJeuxDuBac() {
    const l = jeuxDuBacDeLaClasse();
    if (l === null) return 'au choix du logiciel';
    if (!l.length) return 'aucun jeu';
    return l.length === 1 ? '1 jeu choisi' : `${l.length} jeux choisis`;
}

function classeEnPause() {
    const ch = vue.direct && vue.direct.chrono;
    const info = (vue.liste && vue.liste.classe) || vue.classe || {};
    if (info.locked) return true;
    if (!ch || ch.aZero !== 'pause') return false;
    // LA MÊME HORLOGE QUE LE RESTE DU CADRE. Celle-ci lisait l'heure du dernier
    // battement, c'est-à-dire jusqu'à dix secondes en arrière : la classe
    // passait en pause jusqu'à dix secondes après le zéro que ses élèves
    // voyaient. Un seul compte à rebours dans la salle, donc une seule horloge.
    return !!ch.finAt && resteDuChrono(ch) === 0;
}

/**
 * LA BANDE D'ALARME — elle VA CHERCHER le professeur.
 *
 * Rémy : « un système "d'alarme si un élève est inactif" ».
 *
 * ELLE NOMME LES ÉLÈVES, et c'est tout ce qui la distingue d'un compteur.
 * « 3 élèves sont arrêtés » oblige à chercher lesquels dans trente lignes —
 * et pendant qu'on cherche, on ne va voir personne. Les règles qui décident
 * QUI apparaît ici (et surtout qui n'y apparaît pas) sont dans
 * js/core/vigilance.js, avec leurs raisons.
 */
/**
 * LE PRÉNOM DE L'ALARME MÈNE À L'ÉLÈVE.
 *
 * La bande nommait les élèves arrêtés — c'est tout son mérite, « 3 élèves sont
 * arrêtés » obligerait à chercher lesquels — mais elle n'y menait pas. Le
 * professeur lisait « Maryam n'a plus rien fait depuis 13 min », puis
 * redescendait la chercher lui-même dans trente lignes, à la main, pendant que
 * la classe travaille.
 *
 * ON NE TOUCHE PAS À LA PHRASE. `direLesAlarmes` décide de ce qui se dit et de
 * comment — deux états qu'on ne mélange pas, le pluriel, les minutes — et c'est
 * éprouvé. On se contente de rendre cliquables les prénoms qu'elle a écrits.
 *
 * LES BORNES DE MOT SONT INDISPENSABLES : sans elles, « Léa » transformerait
 * aussi les trois premières lettres de « Léana », et le professeur qui vise
 * l'une ouvrirait la fiche de l'autre.
 */
function prenomsCliquables(phrase, alarmes) {
    let out = phrase;
    // Du plus long au plus court : « Marie-Claire » avant « Marie », sinon le
    // court découpe le long et le reste ne se retrouve plus.
    [...alarmes]
        .sort((a, b) => String(b.eleve.prenom || '').length - String(a.eleve.prenom || '').length)
        .forEach(a => {
            const nom = esc(String(a.eleve.prenom || '').trim());
            if (!nom) return;
            const motif = new RegExp(`(^|[^\\p{L}\\p{N}-])(${nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\p{L}\\p{N}-])`, 'u');
            out = out.replace(motif, (tout, avant, trouve) =>
                `${avant}<button type="button" class="ec-alarme-qui" data-fiche="${esc(a.eleve.id)}">${trouve}</button>`);
        });
    return out;
}

function alarmeHtml(eleves, maintenant) {
    const alarmes = lesAlarmes(eleves, maintenant, { enPause: classeEnPause() });
    // CEUX QUI CLIQUENT AU HASARD (remarque 165) : une phrase à part, comme
    // bloqués et lents — ce n'est pas le même geste à faire.
    const hasard = direLesHasards(eleves, maintenant);
    if (!alarmes.length && !hasard) return '';
    const dur = alarmes.some(a => a.etat === 'bloque');
    const quiHasard = (eleves || []).filter(e => cliqueAuHasard(e, maintenant)).map(e => ({ eleve: e }));
    return `<div class="ec-alarme${dur ? ' ec-alarme--dur' : ''}" role="status">
        <span class="ec-alarme-oeil" aria-hidden="true">${dur ? '!' : '·'}</span>
        <b class="ec-alarme-titre">À regarder</b>
        <span class="ec-alarme-mot">${alarmes.length ? prenomsCliquables(esc(direLesAlarmes(alarmes)), alarmes) : ''}${
            hasard ? `${alarmes.length ? ' ' : ''}${prenomsCliquables(esc(hasard), quiHasard)}` : ''}</span>
    </div>`;
}

// --- Onglet « Le mur » ------------------------------------------------------

/**
 * LA GRILLE DU DIRECT — remarque 162.
 *
 * RÉMY : « pour le direct avoir la possibilité d'un tableau où je vois tous les
 * élèves les uns en dessous des autres et leurs progressions d'exercices et je
 * débloque facilement ou j'envoie à un exercice ». Puis : « avoir l'élève qui
 * clignote si ça fait trop longtemps qu'il est sur l'exercice ».
 *
 * UNE LIGNE PAR ÉLÈVE, UNE COLONNE PAR ÉTAPE. Les cases viennent du serveur
 * (`avancement.cases`) ; le rangement et le jugement du temps vivent dans
 * `core/grilleDuDirect.js`, qui s'éprouve sous Node.
 *
 * CE QU'ON OUVRE SE DÉPLIE SOUS LA LIGNE, comme la fiche — jamais une bulle
 * flottante : dans un tableau qui défile de côté, une bulle se coupait au bord
 * (vu sur la maquette), et au doigt elle cachait la ligne d'en dessous. Une
 * seule chose dépliée à la fois, pour que trente lignes tiennent encore.
 *
 * LE BATTEMENT REDESSINE LA GRILLE ENTIÈRE toutes les dix secondes : ce qui est
 * déplié est donc dans `vue` (`grilleOuverte`), pas dans le DOM.
 */
function grilleHtml(eleves, maintenant, imposePathId) {
    const g = colonnesDeLaGrille(eleves, imposePathId);
    if (!g.colonnes.length) {
        return `<div class="grd-cadre"><p class="ec-vide">La grille montre une séance, étape par étape :
            personne n'en a encore ouvert une. Imposez-en une dans <b>Les séances</b>, ou attendez
            qu'ils commencent.</p></div>`;
    }
    const seuils = seuilsDesEtapes(g.sur, g.colonnes);
    const enPause = classeEnPause();
    const vus = vue.vusGrille || {};
    const ouvert = vue.grilleOuverte || null;
    const choisis = vue.choisis ? [...vue.choisis] : [];

    // SUR TABLETTE ET TÉLÉPHONE, TROIS ÉTAPES SEULEMENT : celle où en est la
    // classe et ses deux voisines, et « ‹ › » pour glisser. Trente élèves sur
    // douze étapes faisaient 360 cases de 30 px qui ne disaient plus rien ;
    // Rémy, devant cette critique : « je suis d'accord ». Au poste, tout.
    const total = g.colonnes.length;
    const etroit = typeof window !== 'undefined' && window.innerWidth < 1024;
    let fen = { debut: 0, fin: total };
    // UNE AUTRE SÉANCE, ET LA FENÊTRE SUIT DE NOUVEAU LA CLASSE.
    if (vue.grilleDebutPour !== g.pathId) { vue.grilleDebut = null; vue.grilleDebutPour = g.pathId; }
    if (etroit && total > 3) {
        fen = Number.isFinite(vue.grilleDebut)
            ? fenetreDeLaGrille(total, vue.grilleDebut + 1)
            : fenetreDeLaGrille(total, etapeDeLaClasse(g.sur, g.colonnes));
        vue.grilleDebutVu = fen.debut;
    }
    const reduite = fen.fin - fen.debut < total;
    const colonnes = g.colonnes.slice(fen.debut, fen.fin);
    const n = colonnes.length;

    const tete = colonnes.map(c => {
        const nom = c.titre || nomDExercice(c.exerciseId) || `Étape ${c.rang}`;
        const actif = ouvert && ouvert.col === c.cle;
        return `<th scope="col"><button type="button" class="grd-col${actif ? ' grd-col--ouverte' : ''}"
            data-grd-col="${esc(c.cle)}" aria-expanded="${actif ? 'true' : 'false'}"
            title="${esc(nom)} — agir sur toute la colonne"><b>${c.rang}</b><small>${esc(nom)}</small></button></th>`;
    }).join('');

    // LA COLONNE OUVERTE : ses gestes, pour les élèves cochés ou la classe.
    let bulleCol = '';
    if (ouvert && ouvert.col) {
        const c = g.colonnes.find(x => x.cle === ouvert.col);
        if (c) {
            const nom = c.titre || nomDExercice(c.exerciseId) || `Étape ${c.rang}`;
            const coches = choisis.length;
            bulleCol = `<tr class="grd-depli"><td colspan="${n + 1}"><div class="grd-bulle">
                <p class="grd-bulle-titre">Étape ${c.rang} · ${esc(nom)}</p>
                <div class="grd-bulle-gestes">
                ${c.stepId ? `<button type="button" class="ec-bouton" data-grd-envoyer="${esc(choisis.join(','))}"
                    data-etape="${esc(c.stepId)}" data-rang="${c.rang}"${coches ? '' : ' disabled'}
                    title="${coches ? '' : 'Cochez d\'abord des élèves, à gauche de leur prénom.'}"
                    >Y envoyer ${coches ? (coches > 1 ? `les ${coches} élèves cochés` : 'l\'élève coché') : 'les élèves cochés'}</button>` : ''}
                ${c.exerciseId ? `<button type="button" class="ec-bouton ec-bouton--doux"
                    data-grd-debloquer-classe="${esc(c.exerciseId)}"
                    title="Les élèves en ligne pourront passer cette étape — pas les absents (l'autre demi-groupe). Elle ne comptera ni pour ni contre eux."
                    >La débloquer pour les élèves en ligne</button>` : ''}
                <button type="button" class="ec-bouton ec-bouton--doux" data-grd-fermer>Fermer</button>
                </div></div></td></tr>`;
        }
    }

    const ligne = (e) => {
        const v = vigilanceDe(e, maintenant, { enPause });
        const ici = estEnLigne(e.vu, maintenant);
        let alerte = false;
        const cases = colonnes.map(col => {
            const c = caseDe(e, col);
            const etat = c ? c.etat : 'a-venir';
            const seuil = (seuils.get(col.cle) || {}).seuil;
            const vite = c && clignote(c, seuil, v.etat, vus[e.id] || null);
            if (vite) alerte = true;
            // UN SIGNE DANS CHAQUE CASE, PAS SEULEMENT UNE COULEUR : un garçon
            // sur douze distingue mal le rouge du vert. ✓ finie, ✗ à revoir,
            // … en cours, ⏱ bien plus long que la classe, · pas encore.
            const signe = vite ? '⏱' : ({ 'reussie': '✓', 'ratee': '✗', 'en-cours': '…' }[etat] || '');
            const score = c && c.justes !== null && c.questions
                ? `<span>${signe ? `<i class="grd-signe" aria-hidden="true">${signe}</i>` : ''}${c.justes}/${c.questions}</span>`
                : (signe || '·');
            const temps = etat === 'en-cours' && Number.isFinite(c.secondes)
                ? `<small>${esc(direSecondes(c.secondes))}</small>` : '';
            const nom = col.titre || nomDExercice(col.exerciseId) || `Étape ${col.rang}`;
            const dit = { 'reussie': 'finie', 'ratee': 'finie, à revoir', 'en-cours': 'en cours',
                'a-venir': 'pas encore' }[etat] || etat;
            const actif = ouvert && ouvert.eleve === e.id && ouvert.cle === col.cle;
            return `<td><button type="button" class="grd-case grd-case--${etat}${vite ? ' grd-case--clignote' : ''}${
                actif ? ' grd-case--ouverte' : ''}" data-grd-case="${esc(e.id)}" data-grd-cle="${esc(col.cle)}"
                aria-expanded="${actif ? 'true' : 'false'}"
                title="${esc(e.prenom)} · étape ${col.rang}, ${esc(nom)} : ${esc(dit)}${
                    c && c.questions ? ` — ${c.justes} juste${c.justes > 1 ? 's' : ''} sur ${c.questions}` : ''}${
                    c && Number.isFinite(c.secondes) ? `, ${direSecondes(c.secondes)}` : ''}${
                    vite ? ' — nettement plus long que la classe' : ''}"
                >${score}${temps}</button></td>`;
        }).join('');
        const coche = vue.choisis && vue.choisis.has(e.id);
        const html = `<tr class="grd-ligne${ici ? '' : ' grd-ligne--absent'}">
            <th scope="row" class="grd-nom${alerte ? ' grd-nom--clignote' : ''}">
                <span class="ec-choix" data-choix="${esc(e.id)}" title="Choisir ${esc(e.prenom)}">
                    <input type="checkbox" aria-label="Choisir ${esc(e.prenom)}" ${coche ? 'checked' : ''}></span>
                <span class="ec-point${ici ? ' ec-point--vert' : ''}"></span>
                <button type="button" class="grd-prenom" data-fiche="${esc(e.id)}"
                    aria-expanded="${vue.fiche === e.id ? 'true' : 'false'}"
                    title="Voir où en est ${esc(e.prenom)}">${esc(e.prenom)}</button>
                ${marqueHasard(e, maintenant)}${marqueSorties(e)}${marqueTest(e)}
            </th>${cases}</tr>`;
        return html + bulleDeCase(e, g, maintenant, n) + (vue.fiche === e.id
            ? `<tr class="grd-depli"><td colspan="${n + 1}">${ficheHtml(e, maintenant)}</td></tr>` : '');
    };

    const rangs = trieurDuDirect(ordreDuDirect)(g.sur, maintenant, { enPause })
        .map(x => ligne(x.eleve)).join('')
        // L'ÉLÈVE TEST, À LA FIN ET MARQUÉ (remarque 227).
        + (vue.direct && vue.direct.eleveTest ? ligne(vue.direct.eleveTest) : '');
    const ailleurs = g.ailleurs.map(e => `<tr class="grd-ligne grd-ligne--ailleurs">
        <th scope="row" class="grd-nom"><span class="ec-point${estEnLigne(e.vu, maintenant) ? ' ec-point--vert' : ''}"></span>
            <button type="button" class="grd-prenom" data-fiche="${esc(e.id)}">${esc(e.prenom)}</button></th>
        <td colspan="${n}" class="grd-ailleurs">travaille sur « ${esc((e.avancement && e.avancement.pathName) || 'autre chose')} »</td></tr>`
        + (vue.fiche === e.id ? `<tr class="grd-depli"><td colspan="${n + 1}">${ficheHtml(e, maintenant)}</td></tr>` : '')).join('');
    const pied = colonnes.map(c => {
        const f = finisDeLaColonne(g.sur, c);
        return `<td>${f.finis}/${f.sur}</td>`;
    }).join('');

    const glisser = reduite ? `<div class="grd-glisse">
        <button type="button" class="ec-bouton ec-bouton--doux" data-grd-glisser="-1"
            ${fen.debut > 0 ? '' : 'disabled'} aria-label="Étapes précédentes">‹</button>
        <span>Étapes ${fen.debut + 1} à ${fen.fin} sur ${total}</span>
        <button type="button" class="ec-bouton ec-bouton--doux" data-grd-glisser="1"
            ${fen.fin < total ? '' : 'disabled'} aria-label="Étapes suivantes">›</button>
    </div>` : '';
    return `<div class="grd-cadre${reduite ? ' grd-cadre--reduite' : ''}">${glisser}
    <div class="grd-defile">
    <table class="grd-table">
        <thead><tr><th scope="col" class="grd-nom grd-nom--tete">${esc(g.pathName || 'La séance')}</th>${tete}</tr></thead>
        <tbody>${bulleCol}${rangs}${ailleurs}</tbody>
        <tfoot><tr><th scope="row" class="grd-nom">Ont fini l'étape</th>${pied}</tr></tfoot>
    </table>
    </div>
    <p class="grd-legende">
        <span><i class="grd-case grd-case--reussie">✓7/8</i>finie</span>
        <span><i class="grd-case grd-case--ratee">✗4/8</i>finie, à revoir</span>
        <span><i class="grd-case grd-case--en-cours">…3/8</i>en cours</span>
        <span><i class="grd-case grd-case--en-cours grd-case--clignote">⏱3/8</i>bien plus long que la classe</span>
        <span><i class="grd-case grd-case--a-venir">·</i>pas encore</span>
    </p>
    </div>`;
}

/**
 * CE QU'ON PEUT FAIRE SUR UNE CASE — dépliée sous la ligne de l'élève.
 *
 * LES GESTES EXISTANTS, AUX MÊMES ATTRIBUTS : « Laisse tomber celui-là » est le
 * `data-saut-eleve` de la fiche, le coup de pouce est son `data-indice-eleve`.
 * Un seul chemin par geste, quel que soit l'endroit d'où on le lance.
 */
function bulleDeCase(e, g, maintenant, n) {
    const o = vue.grilleOuverte;
    if (!o || o.eleve !== e.id || !o.cle) return '';
    const col = g.colonnes.find(c => c.cle === o.cle);
    if (!col) return '';
    const c = caseDe(e, col);
    const etat = c ? c.etat : 'a-venir';
    const nom = col.titre || nomDExercice(col.exerciseId) || `Étape ${col.rang}`;
    const f = ficheDeLEleve(e, maintenant, { enPause: classeEnPause() });
    const ici = etat === 'en-cours';
    const dit = ici
        ? `Dessus depuis ${direSecondes(c.secondes) || 'peu'}${c.questions ? `, ${c.justes} juste${c.justes > 1 ? 's' : ''} sur ${c.questions}` : ''}.`
        : etat === 'reussie' || etat === 'ratee'
            ? `Finie${c.questions ? ` : ${c.justes} juste${c.justes > 1 ? 's' : ''} sur ${c.questions}` : ''}${
                Number.isFinite(c.secondes) ? `, en ${direSecondes(c.secondes)}` : ''}.`
            : 'Pas encore commencée.';
    return `<tr class="grd-depli"><td colspan="${n + 1}"><div class="grd-bulle">
        <p class="grd-bulle-titre">${esc(e.prenom)} · étape ${col.rang}, ${esc(nom)}</p>
        <p class="ec-note">${esc(dit)}</p>
        <div class="grd-bulle-gestes">
        ${ici ? `<button type="button" class="ec-bouton ec-bouton--doux" data-voir-exo="${esc(col.exerciseId || '')}"
                data-prenom="${esc(e.prenom)}" data-graine="${esc(f.graine || '')}"
                data-reglages="${esc(f.reglages ? JSON.stringify(f.reglages) : '')}"
                >${f.graine ? 'Sa question, chez moi' : 'Son exercice, chez moi'}</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-indice-eleve="${esc(e.id)}"
                data-prenom="${esc(e.prenom)}" data-exo="${esc(col.exerciseId || '')}">Coup de pouce</button>` : ''}
        ${col.exerciseId && etat !== 'reussie' ? `<button type="button" class="ec-bouton ec-bouton--doux"
                data-saut-eleve="${esc(e.id)}" data-exo="${esc(col.exerciseId)}" data-prenom="${esc(e.prenom)}"
                title="Il pourra passer cette étape. Elle ne comptera ni pour ni contre lui."
                >Lui débloquer cette étape</button>` : ''}
        ${col.stepId && !ici ? `<button type="button" class="ec-bouton" data-grd-envoyer="${esc(e.id)}"
                data-etape="${esc(col.stepId)}" data-rang="${col.rang}" data-prenom="${esc(e.prenom)}"
                title="Il y passe tout de suite. L'étape qu'il quitte reste à faire ; s'il refait une étape finie, on garde son meilleur score."
                >L'envoyer ici</button>` : ''}
        <button type="button" class="ec-bouton ec-bouton--doux" data-grd-fermer>Fermer</button>
        </div></div></td></tr>`;
}

/**
 * LE MUR — toute la classe d'un seul regard.
 *
 * Rémy : « La possibilité d'avoir une zone où regarder les écrans des élèves ».
 *
 * CE MUR NE MONTRE PAS LES ÉCRANS, ET IL FAUT LE DIRE. Recopier trente écrans
 * en direct demanderait un serveur qui n'existe pas ici — l'hébergement
 * mutualisé de Rémy sert des pages PHP, il ne relaie pas trente flux — et
 * poserait une question de vie privée qu'on ne règle pas en passant. Pour voir
 * l'écran d'UN élève, il y a « Ouvrir son poste », dans l'onglet Les élèves :
 * une seconde fenêtre qui se comporte comme son poste.
 *
 * CE QUE LE MUR MONTRE, C'EST L'ÉTAT DE TRENTE ÉLÈVES EN MÊME TEMPS — et c'est
 * ce qu'on cherche vraiment en balayant une salle du regard : qui avance, qui
 * s'est arrêté, qui a fini. Le direct répond à la même question en lignes ; le
 * mur y répond en tuiles, ce qui tient sur un écran à trente et se lit sans
 * lire.
 *
 * ET L'ORDRE N'EST PAS ALPHABÉTIQUE. On ne cherche pas un nom sur un mur, on
 * cherche ce qui ne va pas : les ennuis passent devant.
 */
function murHtml() {
    if (!vue.direct) return '<div class="ec-vide">On regarde la classe…</div>';
    const { eleves, maintenant } = vue.direct;
    if (!eleves.length) {
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Personne dans cette classe pour l'instant.</p>
        </div>`;
    }
    const enPause = classeEnPause();
    const rangee = trierPourLeMur(eleves, maintenant, { enPause });

    return alarmeHtml(eleves, maintenant)
        + (enPause ? '<p class="ec-note ec-mur-pause">La classe est en pause : '
            + 'personne ne répond, et c\'est normal.</p>' : '')
        + `<div class="ec-mur">${rangee.map(v => tuileHtml(v)).join('')}</div>`
        + `<p class="ec-mur-legende">
            <span><i class="ec-pastel ec-pastel--bloque"></i>arrêté</span>
            <span><i class="ec-pastel ec-pastel--ralenti"></i>ralentit</span>
            <span><i class="ec-pastel ec-pastel--ok"></i>travaille</span>
            <span><i class="ec-pastel ec-pastel--fini"></i>a fini</span>
            <span><i class="ec-pastel ec-pastel--parti"></i>hors ligne</span>
           </p>`;
}

/**
 * LA TUILE — tout ce qu'elle DIT vit dans `core/murDeClasse.js`.
 *
 * RÉMY, 18 novembre, devant la maquette C : « j'aime bien le C ».
 *
 * L'anneau et les deux fragments sous le nom sont au noyau, et non ici, parce
 * qu'ils doivent s'éprouver DANS LES CINQ ÉTATS — travaille, ralentit,
 * bloqué, a fini, parti. Une sonde ne voit que l'état que la classe d'essai
 * lui montre, et la classe d'essai est celle où personne ne travaille : tous
 * les anneaux à zéro, tous les élèves hors ligne. Voir le long commentaire en
 * tête de `core/murDeClasse.js` : la leçon a coûté une heure.
 */
function tuileHtml(v) {
    const e = v.eleve;
    const av = e.avancement || null;
    const p = Math.round((av && av.fraction ? av.fraction : 0) * 100);
    const { quoi, ou } = quoiEtOu(v, av, depuisCombien);
    // L'INFOBULLE GARDE LA PHRASE ENTIÈRE : la tuile coupe pour se lire de
    // loin, et le détail reste à un survol pour qui est assis devant.
    const mot = v.etat === 'bloque' || v.etat === 'ralenti'
        ? 'rien depuis ' + depuisCombien(v.silence)
        : (v.etat === 'parti' ? 'hors ligne'
            : (v.etat === 'pas-commence' ? 'pas commencé' : enBref(av)));
    return `<div class="ec-tuile ec-tuile--${esc(v.etat)}" title="${esc(e.prenom)} — ${esc(v.pourquoi || mot)}">
        ${anneauSvg(p)}
        <div class="ec-tuile-qui">${esc(e.prenom)}</div>
        ${quoi ? `<div class="ec-tuile-quoi">${esc(quoi)}</div>` : ''}
        <div class="ec-tuile-mot">${esc(ou)}</div>
        <div class="ec-tuile-actions">
            <button type="button" class="ec-mini" data-mot-eleve="${esc(e.id)}"
                    data-prenom="${esc(e.prenom)}" title="Lui écrire un mot">mot</button>
            <button type="button" class="ec-mini ec-mini--indice" data-indice-eleve="${esc(e.id)}"
                    data-prenom="${esc(e.prenom)}" data-exo="${esc(exerciceCourant(e) || '')}"
                    title="Lui souffler un coup de pouce">indice</button>
        </div>
    </div>`;
}

// --- Onglet « Les séances » -------------------------------------------------
//
// Rémy : « quand je clique sur une classe, il faut pouvoir voir la liste des
// séances attitrées, je trouve que c'est un peu confus », puis : « il y a deux
// choses, la classe (liste + paramètres), la liste des séances attitrées et la
// séance en cours. On organise au mieux ».
//
// IL A NOMMÉ TROIS CHOSES, ET L'ÉCRAN N'EN DISTINGUAIT AUCUNE.
//
// Un onglet « La séance » mélangeait ce qui se passe MAINTENANT — la séance
// imposée, le compte à rebours, le mot au tableau — avec les réglages de la
// classe elle-même : la renommer, la mettre en pause, la vider, la supprimer.
// Et la liste de ce qu'on avait DÉJÀ donné à cette classe n'existait nulle
// part, alors que l'information dormait en base depuis le début.
//
// Les onglets répondent maintenant chacun à une question :
//   · Le direct / Le mur — qui travaille en ce moment ?
//   · En cours           — qu'est-ce que je pilote maintenant ?
//   · Les séances        — qu'est-ce que je leur ai donné ?     ← celui-ci
//   · La classe          — qui est dedans, et comment elle marche ?
//   · Les bilans         — qu'est-ce que je reprends lundi ?

/**
 * LE BOUTON DE LA SESSION EXPRESS, écrit UNE fois pour les deux états.
 *
 * RÉMY : « je vais sur la classe, je clique session express et hop ».
 *
 * IL PARAÎT DANS LES TROIS CAS de cet écran — aucune séance donnée, une séance
 * en cours, aucune séance imposée. La raison est la même partout : la session
 * express se décide à trois minutes de la sonnerie, et ce qui demande de
 * chercher ne se fait pas.
 *
 * DEUX COPIES DIVERGERAIENT, et l'une des deux cesserait d'être branchée sans
 * que rien ne rougisse — c'est le défaut que la sonde vient d'attraper sur
 * l'écran « aucune séance donnée », qui sortait avant le bandeau.
 */
// CHAQUE EXPLICATION SOUS SON BOUTON. Les trois boutons et les deux phrases
// étaient cinq enfants à plat d'une rangée qui passe à la ligne : « 10 minutes
// de jeux de maths, en un clic » tombait à droite de « Aperçu » et se lisait
// comme SA légende, et au téléphone les trois boutons sortaient en dents de
// scie (balayage de décembre, ligne E7). Chaque lanceur est maintenant UN bloc
// — ses boutons, puis sa phrase dessous —, et les deux blocs se rangent côte
// à côte quand la place le permet, l'un sous l'autre sinon.
function boutonExpressHtml() {
    // LES EXPLICATIONS PASSENT DANS L'INFO-BULLE (remarque 218). Rémy : « je
    // trouve que les séances c'est hyper chargé. Il y a bcp de texte ». Elles
    // restent écrites, au survol et au lecteur d'écran — chacune sur SON
    // bouton (E7) —, mais plus en paragraphe sous chaque bouton.
    return `<div class="ec-lanceurs">
        <div class="ec-lanceur">
            <div class="ec-lanceur-boutons">
                <button type="button" class="ec-bouton ec-bouton--express"
                    data-session-express="${MINUTES_PAR_DEFAUT}"
                    title="${MINUTES_PAR_DEFAUT} minutes de jeux de maths, en un clic — avec son code à dicter.">⚡ Session express</button>
                <button type="button" class="ec-bouton ec-bouton--doux"
                    data-express-apercu="${MINUTES_PAR_DEFAUT}"
                    title="Voir les jeux de la session, et l'essayer comme un élève, avant de la lancer">Voir ses jeux</button>
            </div>
        </div>
        <div class="ec-lanceur">
            <div class="ec-lanceur-boutons">
                <button type="button" class="ec-bouton ec-bouton--express"
                    data-epreuve-auto="1"
                    title="Dix questions tirées de ce que la classe a déjà vu, ${MINUTES_EPREUVE} minutes, sans calculatrice, notée sur 10 — le même sujet pour toute la classe. On voit le sujet, et on peut l'essayer, avant de lancer.">📝 Épreuve d'automatismes</button>
            </div>
        </div>
    </div>`;
}

/**
 * LA SESSION EXPRESS DE CETTE CLASSE — une seule fabrique, pour l'aperçu et
 * pour le lancement. Deux copies auraient fini par montrer une liste et en
 * lancer une autre.
 *
 * LE NIVEAU DE LA CLASSE TRIE LES JEUX, il ne les filtre pas — voir
 * `jeuxExpress`. Une classe sans niveau renseigné reçoit la liste telle
 * quelle, ce qui est le bon repli : on ne refuse pas de jouer parce qu'une
 * case est vide.
 */
/**
 * LE NIVEAU D'UNE CLASSE — et, quand il n'est pas renseigné, celui que dit son
 * nom. Une classe « 5e B » créée par l'écran n'avait PAS de niveau : l'épreuve
 * d'automatismes lui proposait d'office un sujet de troisième (cône, masse
 * volumique), et aucun écran ne permettait de le corriger (balayage de
 * décembre, ligne D1). Le nom le disait pourtant. Une classe dont le nom ne
 * dit rien (« Club maths ») reste sans niveau, et voit tout.
 */
function niveauDeLInfo(info) {
    const niveau = (info && info.level) || (vue.classe && vue.classe.level) || '';
    if (niveau) return niveau;
    return niveauDeLaClasse((info && info.name) || (vue.classe && vue.classe.name) || '');
}

/**
 * UNE SÉANCE EXPRESS SUR UNE NOTION, DONNÉE ET MISE EN DIRECT (remarque 222).
 * Le même chemin que « ⚡ Session express » : au serveur, puis imposée.
 */
async function reviserLaNotion(skillId) {
    const c = laCompetence(skillId);
    const seance = faireUneRevision({
        exercices: exercisesForSkill(skillId) || [],
        nom: `Révision — ${c ? c.label : skillId}`
    });
    if (!seance) {
        showToast('Aucun exercice sans chronomètre ne travaille cette notion : préparez la séance dans « Préparer ».', 'info');
        return;
    }
    // LES DEUX APPELS SONT FAITS ICI, et non par `fait` : ce dernier est
    // déclaré plus bas dans le gestionnaire de clics, que la branche du
    // Résumé quitte avant — MESURÉ, « fait is not defined » au clic.
    const ecran = !!(document.querySelector('[data-ecran-seance]') || {}).checked;
    const r = await donnerAuServeur(seance, vue.classe.id);
    if (r && r.erreur) { showToast(r.erreur, 'error'); return; }
    const i = await imposerLaSeance(vue.classe.id, seance.id, ecran);
    if (i && i.erreur) { showToast(i.erreur, 'error'); return; }
    if (vue.liste && vue.liste.classe) {
        vue.liste.classe.impose_path_id = seance.id;
        vue.liste.classe.impose_ecran_seance = ecran;
    }
    showToast(`« ${seance.name} » est en direct : ${seance.steps.length} exercice${seance.steps.length > 1 ? 's' : ''}.`, 'success');
}

function sessionExpressDeLaClasse(minutes) {
    const niveau = niveauDeLInfo((vue.liste && vue.liste.classe) || vue.classe);
    return faireUneSessionExpress({ jeux: jeuxDuBac(getExerciseById), minutes, niveau });
}

/**
 * VOIR UNE SÉANCE COMME UN ÉLÈVE, SANS LA DONNER À PERSONNE.
 *
 * RÉMY : « on pourrait avoir des apercus pour automatisme et session
 * express ». Les deux se lancent chez toute la classe ; on veut les regarder
 * avant.
 *
 * `sansTrace` : RIEN N'EST ENREGISTRÉ, rien ne part au serveur — le professeur
 * qui regarde ne doit pas apparaître dans son propre direct, ni rendre une
 * copie d'automatismes à sa propre classe.
 *
 * ET PAS `essai`, qui est le réglage de « voir la question de l'élève » plus
 * bas : un essai de professeur SAUTE la carte de la séance et montre ses
 * commandes à lui (voir `avecCarte` dans core/runner.js). Mesuré par la sonde :
 * avec `essai`, l'aperçu de la session express s'ouvrait dans le premier jeu,
 * sans la carte où l'élève choisit le sien — c'est-à-dire sans ce qu'on venait
 * voir. « Comme un élève » veut dire son écran, pas le nôtre sans écriture.
 *
 * @param {object} seance  le parcours à jouer
 * @param {Function} [retour] appelé quand on quitte l'aperçu
 */
async function voirCommeUnEleve(seance, retour) {
    const { Runner } = await import('../core/runner.js');
    // ON ÉCOUTE LE FAIT, PAS LE CHEMIN. La croix rouge (`#btn-close-game`)
    // n'appelle pas `exit()` : elle abandonne le meneur et cache la couche de
    // jeu elle-même — le piège qu'ont déjà payé la boîte à jeux et l'écran de
    // séance (voir `remettreLeVoileALaFin` dans ui/seanceDistanteUI.js). Avec
    // `onExit` seul, mesuré par la sonde, on quittait l'aperçu par la croix et
    // l'on ne revenait nulle part. On regarde donc la couche disparaître, et
    // l'on revient UNE fois, quelle que soit la porte.
    const gl = document.getElementById('game-layer');
    let revenu = false;
    let obs = null;
    const revenir = () => {
        if (revenu) return;
        revenu = true;
        if (obs) obs.disconnect();
        if (retour) retour();
    };
    new Runner({
        path: seance, deviceMode: 'none', sansTrace: true,
        onExit: () => {
            import('./navigation.js').then(m => m.setTopNavMode('path'));
            revenir();
        }
    }).start();
    if (gl) {
        obs = new MutationObserver(() => {
            if (getComputedStyle(gl).display === 'none') revenir();
        });
        obs.observe(gl, { attributes: true, attributeFilter: ['style', 'class'] });
    }
}

function seancesHtml() {
    if (vue.seances === null) return '<div class="ec-vide">On regarde ce qui a été donné…</div>';
    if (vue.seances.erreur) return `<div class="ec-vide">${esc(vue.seances.erreur)}</div>`;

    const liste = vue.seances.seances || [];
    if (!liste.length) {
        // ET LE BOUTON EXPRESS EST LÀ AUSSI — c'est même ici qu'il sert le plus.
        //
        // MESURÉ PAR LA SONDE, qui a refusé de trouver le crochet : cet écran
        // sort AVANT le bandeau, donc une classe sans aucune séance donnée
        // n'avait pas le bouton. Or c'est exactement la classe du début
        // d'année, celle du collègue, celle où l'on n'a rien préparé — et donc
        // celle où « dix minutes de jeux en un clic » est la seule chose qu'on
        // puisse faire.
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Aucune séance donnée à cette classe.</p>
            <p>Ouvrez un parcours dans <b>Préparer</b>, et cochez cette classe
               dans le panneau <b>À qui ce parcours est donné</b>.</p>
            ${boutonExpressHtml()}
        </div>`;
    }
    const impose = (vue.liste && vue.liste.classe && vue.liste.classe.impose_path_id) || null;

    // CE QUE CET ÉCRAN DOIT DIRE AVANT TOUT AUTRE CHOSE.
    //
    // Rémy : « Comment sait-on qu'une classe fait un parcours ? […] est-ce
    // qu'un élève a accès à tous les parcours que je définis pour la classe, et
    // du coup le parcours actuel c'est lequel ? »
    //
    // LA RÉPONSE EST OUI, ET C'EST ELLE QUI CRÉE LE FLOU. Un élève reçoit
    // TOUTES les séances données à sa classe et les voit dans sa liste ; il
    // choisit. Sauf si l'une est IMPOSÉE : celle-là s'ouvre toute seule, et
    // c'est elle « la séance en cours ».
    //
    // Sans cette phrase en tête de liste, on ne peut pas deviner la règle — et
    // sans un bouton sur chaque ligne, on ne peut pas la changer là où on la
    // lit. Le menu déroulant existait, au fond d'un autre onglet.
    const enCours = liste.find(s => s.pathId === impose);
    // L'ÉCRAN DE SÉANCE EST UN RÉGLAGE DE LA SÉANCE IMPOSÉE, ET IL SE COCHE ICI.
    //
    // Rémy : « est ce que lorsque j'impose une séance […] je peux forcer le
    // plein écran ? », puis « oui si la séance est imposée et laisse le
    // bouton », puis « après peut être vaut il mieux le mettre en paramètre ».
    // Et enfin, le 17 novembre : « une popup (en option chèck de base) […] et
    // il ne peut accéder à son profil que si je l'y autorise ou qu'il a fini
    // la séance ».
    //
    // UNE SEULE CASE POUR TROIS CHOSES, parce qu'il a demandé un interrupteur
    // et non un menu : l'écran de départ que l'élève valide, le plein écran que
    // son clic obtient, et son profil fermé le temps de s'y mettre. Les séparer
    // donnerait trois cases à régler avant chaque heure, et l'on en oublierait
    // toujours une.
    //
    // LA CASE EST LÀ MÊME QUAND RIEN N'EST IMPOSÉ, et c'est délibéré : sans
    // cela, il faudrait imposer d'abord, puis cocher — et les élèves déjà
    // entrés dans l'intervalle n'auraient pas l'écran de séance, tandis que les
    // suivants l'auraient. On la coche AVANT, elle part avec l'imposition.
    // Cochée pendant qu'une séance est déjà en cours, elle se réapplique
    // aussitôt plutôt que d'attendre : un réglage qui ne fait rien quand on y
    // touche ressemble à un réglage cassé.
    //
    // ET ELLE EST COCHÉE DE BASE — « en option chèck de base ». C'est le défaut
    // de la colonne (`impose_ecran_seance INTEGER NOT NULL DEFAULT 1`), et non
    // une astuce d'affichage : une case qui s'afficherait cochée sans que la
    // base le soit mentirait au premier élève entré avant le premier clic.
    const ecranSeance = !!(vue.liste && vue.liste.classe
        && vue.liste.classe.impose_ecran_seance);
    // LES PROFILS SONT-ILS DÉJÀ RENDUS À TOUTE LA CLASSE ? Le bouton doit dire
    // ce qu'il FERA, pas poser la même question à chaque clic.
    const profilsOuverts = !!(vue.liste && vue.liste.classe
        && vue.liste.classe.impose_profil_ouvert);
    // ── QUAND LE PROFIL REVIENT TOUT SEUL (remarque 116) ────────────────────
    //
    // Rémy : « Je vois bien qu'il faut le mettre en option. Quand une séance
    // est lancée et que l'élève la commence, on peut se dire que ça va durer
    // une heure et du coup après, on fait le 1 ». UN MENU ET NON UNE CASE : les
    // deux choix sont deux règles, et une case « une heure » décochée ne dirait
    // pas ce qui la remplace.
    //
    // « UNE HEURE » QUAND LE SERVEUR NE DIT RIEN, parce que c'est le défaut de
    // la colonne : un menu qui montrerait l'autre choix mentirait au premier
    // élève entré avant le premier clic — la leçon de la case juste au-dessus.
    const uneHeure = !(vue.liste && vue.liste.classe
        && vue.liste.classe.impose_profil_une_heure === false);
    // LES RÉGLAGES DE LA SÉANCE, EN PHRASES TOUJOURS VISIBLES (remarque 219).
    // Rémy, devant la v1448 et son « Réglages ▾ » qui repoussait tout le bloc :
    // « c'est pas clair et la mise en page se casse, fais mieux en maquette
    // d'abord » — puis « oui » à la maquette v2. Chaque réglage dit son état
    // sur sa pastille ; un clic ouvre une bulle PAR-DESSUS, qui ne décale rien.
    const bulle = (cle, etiquette, corps) => `<details class="ec-reglage" data-reglage="${cle}">
            <summary class="ec-reglage-pastille">${etiquette} ▾</summary>
            <div class="ec-reglage-bulle">${corps}</div></details>`;
    const caseEcran = bulle('ecran',
        `Plein écran chez les élèves : <b data-etat-ecran>${ecranSeance ? 'oui' : 'non'}</b>`,
        `<label class="ec-encours-ecran">
            <input type="checkbox" data-ecran-seance${ecranSeance ? ' checked' : ''}>
            <span>Écran de séance chez les élèves</span>
        </label>
        <p class="ec-note">Un écran de départ à valider, puis le plein écran. Son profil est fermé le temps de s'y mettre.
            Safari sur iPad n'a pas de plein écran.</p>`)
        + bulle('profil',
        `Profil fermé : <b data-etat-profil>${uneHeure ? '1 h, puis dès une étape finie' : 'jusqu\'à une étape finie'}</b>`,
        `<b class="ec-reglage-titre">Quand l'élève retrouve-t-il son profil ?</b>
        <label class="ec-reglage-choix"><input type="radio" name="profil-heure" value="1" data-profil-heure${uneHeure ? ' checked' : ''}>
            <span><b>Après 1 h, s'il a fini une étape</b><br><span class="ec-note">L'heure part du moment où il commence.</span></span></label>
        <label class="ec-reglage-choix"><input type="radio" name="profil-heure" value="0" data-profil-heure${uneHeure ? '' : ' checked'}>
            <span><b>Dès qu'il a fini une étape</b></span></label>
        <p class="ec-note">Finir toute la séance le rend toujours. Pour tous d'un coup : « Rendre les profils à tous ».</p>`);
    // ── RENDRE LES PROFILS À TOUTE LA CLASSE ────────────────────────────────
    //
    // Rémy : « il ne peut accéder à son profil que si je l'y autorise ». C'est
    // le geste de FIN D'HEURE — on rend la main aux trente —, donc un bouton et
    // non trente clics. L'autre portée, nominative, est dans Le direct, à côté
    // du nom de celui qui a fini en avance.
    //
    // IL NE S'AFFICHE QUE QUAND IL PEUT SERVIR : sans séance imposée ou sans la
    // case cochée, aucun profil n'est fermé, et un bouton qui ne fait rien se
    // clique quand même puis se signale comme cassé.
    const boutonProfils = (enCours && ecranSeance)
        ? `<button type="button" class="ec-reglage-pastille"
                   data-profils-classe="${profilsOuverts ? '0' : '1'}">${
            profilsOuverts ? '🔒 Refermer les profils' : '🔓 Rendre les profils à tous'
        }</button>`
        : '';
;
    // ── LA SESSION EXPRESS ─────────────────────────────────────────────
    //
    // RÉMY : « on pourrait envisager une session express, avec des jeux
    // mathématiques (ou des défis) quand il reste 10 minutes, je vais sur la
    // classe, je clique session express et hop ».
    //
    // LE BOUTON EST ICI, ET NULLE PART AILLEURS. « je vais sur la classe » :
    // c'est cet écran-là, celui où il met déjà une séance en cours. Le poser
    // dans l'atelier de parcours demanderait d'en sortir pour revenir ; à
    // trois minutes de la sonnerie, c'est le même que de ne pas l'avoir.
    //
    // ET IL EST VISIBLE DANS LES DEUX ÉTATS — séance en cours ou non. Une
    // séance express s'impose PAR-DESSUS celle du jour, et c'est précisément
    // le cas d'usage : le travail est fini, il reste dix minutes.
    const boutonExpress = boutonExpressHtml();
    // TOUTES LES SÉANCES SUR UNE LIGNE, SAUF CELLE EN COURS.
    //
    // Rémy, 7 décembre, en deux temps : « les séances déjà faite […] il faut
    // les signaler et peut etre les présenter en une ligne », puis, devant
    // deux cartes encore dépliées au-dessus de la liste : « même les séances
    // non faites, replie les ». Celle qui est EN COURS garde sa carte : c'est
    // la séance de l'heure, et c'est sur elle qu'on règle — le bandeau du haut
    // la nomme déjà. Les autres se lisent en lignes, à faire puis faites.
    const enCoursCarte = liste.filter(s => s.pathId === impose && !s.pour);  // dans le bloc du haut, sous « Modifier cette séance »
    const faites = liste.filter(s => estFaite(s) && !enCoursCarte.includes(s));
    const aFaire = liste.filter(s => !faites.includes(s) && !enCoursCarte.includes(s));
    // LE BLOC v2 (remarque 219) : la séance et ses deux gestes sur une ligne,
    // puis, sous un filet, les réglages en pastilles. Sa carte (échéance,
    // exercices) s'ouvre par « Modifier », comme celle des autres séances.
    return `
        <div class="ec-encours${enCours ? ' ec-encours--direct' : ' ec-encours--aucune'}">
            <div class="ec-encours-ligne">
                ${enCours
                    ? `<div class="ec-encours-tete"><span class="ec-encours-pastille">● En direct</span>
                           <b>${esc(enCours.nom)}</b>
                           <span class="ec-encours-dit">${enCours.etapes} étape${enCours.etapes > 1 ? 's' : ''} · s'ouvre toute seule chez les élèves ${esc(jusquaDit())}</span></div>
                       <button type="button" class="ec-bouton ec-encours-ouvrir" data-onglet="direct">Ouvrir le direct</button>
                       <button type="button" class="ec-bouton ec-bouton--doux ec-encours-arreter" data-imposer-rien
                           title="Plus aucune séance ne s'ouvre toute seule : chacun choisit.">⏹ Arrêter</button>`
                    : `<div class="ec-encours-tete"><b>Aucune séance en direct</b>${programmeDe(vue.liste && vue.liste.classe)
                        ? `<span class="ec-encours-dit dir-programme">${direLeProgramme(programmeDe(vue.liste.classe))}</span>` : ''}
                           <span class="ec-encours-dit">Choisissez-en une ci-dessous : « ▶ Mettre en direct » l'ouvre toute seule chez les élèves.</span></div>`}
            </div>
            <div class="ec-encours-reglages">${caseEcran}${boutonProfils}${enCours
                ? `<details class="ec-encours-gerer"><summary>Modifier cette séance</summary>${carteDeSeance(enCours, impose)}</details>` : ''}</div>
        </div>
        <div class="ec-lanceurs-ligne"><span class="ec-lanceurs-dit">En fin d'heure :</span>${boutonExpress}</div>
        ${aFaire.length ? `<h3 class="ec-h3 ec-faites-titre" data-seances-a-faire>${enCours ? 'Les autres séances' : 'Les séances'} de la classe
            <span class="ec-faites-compte">${aFaire.length}</span></h3>
        <ul class="ec-faites">${aFaire.map(s => ligneDeSeance(s, impose)).join('')}</ul>` : ''}
        ${faites.length ? `<details class="ec-faites-repli"><summary class="ec-h3 ec-faites-titre" data-seances-faites>Déjà faites par la classe
            <span class="ec-faites-compte">${faites.length}</span></summary>
        <ul class="ec-faites">${faites.map(s => ligneDeSeance(s, impose)).join('')}</ul></details>` : ''}`;
}

/**
 * DÉJÀ FAITE : au moins un élève y a clos une étape.
 *
 * RÉMY, 7 décembre : « les séances déjà faite (donc faite au moins par un
 * élève) dans la rubrique les séances dans une classe, il faut les signaler et
 * peut etre les présenter en une ligne non ? ». Le compte vient du serveur
 * (`quiAFaitLaSeance`, api/lib/eleves.php), qui sait ce que chaque élève a
 * fait ; l'écran ne fait que le lire.
 */
const estFaite = (s) => !!(s && s.faite && s.faite.eleves > 0);

/** « faite par 24 / 28 », « terminée par 20 » : ce qui a été fait, en chiffres. */
function pastilleFaite(s) {
    if (!estFaite(s)) return '';
    const f = s.faite;
    const sur = s.pour ? '' : ` / ${f.combien}`;
    return `<span class="ec-pastille ec-pastille--faite" title="${esc(
        `${f.eleves} élève${f.eleves > 1 ? 's y ont' : ' y a'} terminé au moins une étape, ${
            f.finis} l’${f.finis > 1 ? 'ont' : 'a'} finie`)}">faite par ${f.eleves}${sur}${
        f.finis && f.finis < f.eleves ? ` · ${f.finis} jusqu’au bout` : ''}</span>`;
}

/**
 * LA LIGNE D'UNE SÉANCE — son nom, qui l'a faite, son échéance, quand ; et
 * ses réglages repliés. Une séance déjà faite a en plus « bilan ».
 *
 * D'ABORD POUR LES SÉANCES FAITES, PUIS POUR TOUTES — « même les séances non
 * faites, replie les ».
 *
 * REPLIÉE, PAS RETIRÉE : on peut toujours la remettre en cours, lui poser une
 * échéance, la compléter — ce sont les gestes de la carte, rangés dans le
 * `<details>`. Ce qui change, c'est qu'elle ne prend plus la place d'une séance
 * à faire.
 *
 * « BILAN » EMMÈNE AU TABLEAU DE CETTE SÉANCE-LÀ, et c'est l'autre moitié de
 * la remarque : « je n'ai eu aucun bilan ». Le bilan existait, à trois clics et
 * un menu déroulant de là ; il est maintenant sur la ligne.
 *
 * « METTRE EN COURS » Y EST AUSSI, COMME « BILAN ». Le bandeau dit « cliquez
 * mettre en cours », et le bouton n'était que dans le repli « gérer » : six
 * clics de « Donné à 5e B » à la séance imposée (balayage de décembre, ligne
 * D3). Le repli voulu par Rémy reste ; le geste du jour en sort, et la séance
 * imposée porte « en cours » sur sa ligne.
 */
function ligneDeSeance(s, impose) {
    return `<li class="ec-faite${estFaite(s) ? '' : ' ec-faite--a-faire'}">
        <details class="ec-faite-plis">
            <summary class="ec-faite-ligne">
                <b class="ec-faite-nom">${esc(s.nom)}</b>
                ${s.pour ? `<span class="ec-pastille ec-pastille--nomme">à ${esc(s.pour)}</span>` : ''}
                ${s.pathId === impose ? '<span class="ec-pastille ec-pastille--impose">en cours</span>' : ''}
                ${pastilleFaite(s)}
                ${s.pourLe ? `<span class="ec-devoir-quand">${esc(direAuProf(instantDe(s.pourLe)))}</span>` : ''}
                <span class="ec-faite-quand">${esc(quandLisible(s.donneeLe))}</span>
                <span class="ec-faite-gerer" aria-hidden="true">Modifier</span>
            </summary>
            ${carteDeSeance(s, impose)}
        </details>
        ${!s.pour && s.pathId !== impose ? `<button type="button" class="ec-mini ec-faite-bilan ec-faite-direct"
                data-mettre-en-cours="${esc(s.pathId)}" data-nom="${esc(s.nom)}"
                title="Ouvrir cette séance-là toute seule chez les élèves — même maison fermée">▶ Mettre en direct</button>` : ''}
        ${estFaite(s) && (s.exercices || []).length ? `<button type="button" class="ec-mini ec-faite-bilan"
                data-onglet="bilans" data-voir-seance="${esc(s.pathId)}"
                title="Le tableau élèves × exercices de cette séance">bilan</button>` : ''}
    </li>`;
}

/** LA CARTE D'UNE SÉANCE, telle qu'elle était dans la liste — gestes compris. */
function carteDeSeance(s, impose) {
    return `
            <div class="ec-seance${s.pathId === impose ? ' ec-seance--imposee' : ''}">
                <div class="ec-seance-haut">
                    <b>${esc(s.nom)}</b>
                    ${s.pour
                        // À QUI, QUAND CE N'EST PAS TOUTE LA CLASSE. Rémy peut
                        // maintenant donner à quelques élèves ; laisser la ligne
                        // muette ferait croire que les trente l'ont reçu, et
                        // c'est sur cette liste qu'il décide de ce qu'il rend.
                        ? `<span class="ec-pastille ec-pastille--nomme">à ${esc(s.pour)}</span>`
                        : ''}
                    ${s.pour ? ''
                        : (s.pathId === impose
                            ? '<span class="ec-pastille ec-pastille--impose">en cours</span>'
                            : `<button type="button" class="ec-mini" data-mettre-en-cours="${esc(s.pathId)}"
                                       data-nom="${esc(s.nom)}">mettre en cours</button>`)}
                    ${pastilleFaite(s)}
                    <span class="ec-seance-quand">${esc(quandLisible(s.donneeLe))}</span>
                </div>
                <div class="ec-seance-bas">
                    <span>${s.etapes} étape${s.etapes > 1 ? 's' : ''}</span>
                    <span class="ec-sous-sep">·</span>
                    <span>${s.questions} question${s.questions > 1 ? 's' : ''}</span>
                    <span class="ec-sous-sep">·</span>
                    <span>${esc(MODES[s.mode] || s.mode)}</span>
                    ${s.pourLe ? `<span class="ec-sous-sep">·</span>
                        <span class="ec-devoir-quand">${esc(direAuProf(instantDe(s.pourLe)))}</span>` : ''}
                </div>
                <!-- ── LE DEVOIR À LA MAISON, SUR LA LIGNE DE SA SÉANCE ──────

                     RÉMY, 18 novembre : « une séance qui s'ouvre et se ferme
                     toute seule à une date, et le tableau de qui l'a faite ».

                     ICI ET PAS DANS UN ÉCRAN DE PLUS : la question « qui ne
                     l'a pas fait ? » se pose en regardant la liste des
                     séances, et elle appelle un geste — relancer. Un écran
                     « Devoirs » séparé obligerait à savoir d'avance qu'on
                     cherche un devoir, alors qu'on cherche une séance. -->
                ${s.pour ? '' : `
                <div class="ec-seance-devoir">
                    <button type="button" class="ec-mini" data-echeance="${esc(s.pathId)}"
                            data-nom="${esc(s.nom)}"
                            data-echeance-deja="${s.pourLe ? esc(String(instantDe(s.pourLe))) : ''}"
                            title="La séance se ferme toute seule à cette date. Ce qui arrive après ne compte plus pour la note, mais l'élève peut continuer à s'entraîner."
                            >${s.pourLe ? 'changer l’échéance' : 'à rendre pour…'}</button>
                    ${s.rendus ? `<span class="ec-devoir-compte${
        s.rendus.rendus === s.rendus.combien ? ' ec-devoir-compte--plein' : ''}">${
        esc(direLeTableau(s.rendus))}</span>
                        ${s.rendus.commences ? `<span class="ec-note">${s.rendus.commences}
                            l’${s.rendus.commences > 1 ? 'ont' : 'a'} commencé sans finir.</span>` : ''}`
        : ''}
                </div>`}
                <!-- COMPLÉTER ET ALLÉGER, LÀ OÙ ON REGARDE SA CLASSE.

                     Rémy : « il faut vraiment que pour la séance ce soit
                     facile d'ajouter et d'enlever un exercice et surtout que
                     ça s'actualise chez un élève. »

                     LES DEUX GESTES N'EMPRUNTENT PAS LE MÊME CHEMIN, et c'est
                     voulu — c'est l'asymétrie expliquée dans
                     « complementDeSeance » :

                       · AJOUTER écrit dans le PARCOURS. L'étape arrive chez
                         tous les élèves, même ceux qui ont commencé, et leur
                         avancement est gardé. C'est permanent : la séance a
                         vraiment un exercice de plus.
                       · RETIRER passe par la DISPENSE, qui ne touche pas au
                         parcours. L'exercice disparaît pour la classe, le
                         travail déjà fait dessus reste au bilan, et le réglage
                         s'annule d'un clic. Réécrire le parcours ferait mentir
                         le bilan de ceux qui l'avaient déjà fait.

                     SEULEMENT SUR LES SÉANCES DE CLASSE. Une séance donnée à
                     un élève nommé (« s.pour ») se rattrape, elle ne se
                     complète pas : changer son parcours changerait aussi celui
                     de la classe, qui le partage. -->
                ${s.pour ? '' : `
                <div class="ec-seance-gestes">
                    <button type="button" class="ec-mini" data-seance-ajouter="${esc(s.pathId)}"
                            data-nom="${esc(s.nom)}"
                            title="Un exercice de plus, à la fin. Il arrive chez tous vos élèves, même ceux qui ont déjà commencé — ce qu'ils ont fait est gardé."
                            >+ un exercice</button>
                    ${s.exercices && s.exercices.length ? `
                    <button type="button" class="ec-mini ec-mini--rouge" data-seance-retirer="${esc(s.pathId)}"
                            data-exos="${esc((s.exercices || []).join(','))}"
                            title="L'exercice disparaît pour toute la classe, tout de suite, même chez celui qui est dessus. Le travail déjà fait reste au bilan et le réglage s'annule."
                            >retirer un exercice</button>` : ''}
                </div>`}
            </div>`;
}


const MODES = {
    entrainement: 'entraînement', evaluation: 'évaluation',
    apprentissage: 'apprentissage', revision: 'révision'
};

/**
 * « hier », « il y a 3 jours », « le 12 septembre ».
 *
 * Le professeur ne cherche pas un horodatage : il cherche « c'est celle de la
 * semaine dernière ». Au-delà d'une semaine, la date exacte redevient plus
 * parlante que le compte des jours.
 */
/**
 * L'INSTANT D'UNE DATE DU SERVEUR, en millisecondes.
 *
 * LE SERVEUR RANGE DE L'UTC SANS LE DIRE — « 2026-11-22 19:00:00 ». Relue sans
 * le « Z », cette chaîne est comprise comme une heure LOCALE : une échéance
 * posée pour dimanche 20 h s'affichait 21 h en hiver et 22 h en été, et le
 * devoir se fermait une heure plus tôt que ce qu'avait lu l'élève. C'est la
 * même conversion que `parcoursServeur.js` fait de son côté.
 */
const instantDe = (quand) => {
    if (!quand) return null;
    const t = Date.parse(String(quand).replace(' ', 'T') + 'Z');
    return Number.isNaN(t) ? null : t;
};

function quandLisible(quand) {
    if (!quand) return '';
    const t = new Date(String(quand).replace(' ', 'T'));
    if (isNaN(t)) return String(quand);
    const jours = Math.floor((Date.now() - t.getTime()) / 86400000);
    if (jours <= 0) return 'aujourd\'hui';
    if (jours === 1) return 'hier';
    if (jours < 7) return `il y a ${jours} jours`;
    return 'le ' + t.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

// --- Onglet « Les bilans » --------------------------------------------------
//
// LA ROUTE EXISTAIT, LA PORTE N'EXISTAIT PAS.
//
// `/teacher/report` rend depuis longtemps, pour chaque élève, ses questions, sa
// réussite, son temps, ses erreurs ouvertes et ses compétences faibles. AUCUN
// ÉCRAN DE L'APPLICATION NE L'APPELAIT : on ne pouvait le lire qu'en passant
// par les pages d'administration, c'est-à-dire en sortant de l'application —
// et Rémy avait dit ce qu'il en pensait, « j'aimerai ne pas passer par admin ».
//
// MAIS BRANCHER LA ROUTE NE SUFFISAIT PAS. Trente lignes de chiffres sont la
// MATIÈRE d'un bilan ; le bilan, c'est la phrase qu'on en tire. La question
// qu'un professeur se pose en rentrant chez lui n'est pas « quel est le taux de
// Léo » — il était là, il le sait. C'est « qu'est-ce que je reprends lundi, et
// avec qui ». Ce qui suit répond à celle-là d'abord, et donne le tableau
// ensuite.

/**
 * LES BILANS, EN TROIS ONGLETS.
 *
 * RÉMY : « Et pour les bilans, propose des onglets, fais le au parcours, de
 * manière globale, une conseil pour chaque élève. »
 *
 * ── CE QUE CHACUN RÉPOND, ET POURQUOI ILS NE TIENNENT PAS SUR UN ÉCRAN ────
 *
 *   D'ENSEMBLE  où en est la classe sur le TERME : le taux, ce qu'il faut
 *               reprendre, ce qui est acquis, et le tableau des élèves.
 *   PAR SÉANCE  ce qu'a donné UNE séance, exercice par exercice. C'est le
 *               seul qui dise si un exercice a résisté à toute la classe —
 *               un taux global ne peut pas le dire. Il existait déjà, mais
 *               derrière un interrupteur replié que personne n'ouvrait.
 *   CONSEILS    une phrase par élève, à recopier sur le cahier de textes.
 *
 * LES TROIS LISTES SONT LONGUES : empilées, le tableau de la classe commençait
 * à deux écrans du haut, et les conseils n'existaient pas faute de place.
 */
const SOUS_BILANS = [
    ['ensemble', 'D\'ensemble'],
    ['seance', 'Par séance'],
    // AUTOMATISMES — RÉMY : « des épreuves à automatismes comme c'est
    // demandé », puis « reprends » sur le tableau élèves × thèmes. Une épreuve
    // seule dit une note ; la suite des épreuves dit QUEL THÈME reprendre.
    ['automatismes', 'Automatismes'],
    // QCM — les QCM du professeur (docs/qcm.md), proposition par proposition.
    ['qcm', 'QCM'],
    ['conseils', 'Conseils'],
    // CONNEXIONS — RÉMY : « J'aimerai aussi que tu enregistres les connexions
    // que je puisse suivre ce qu'ils font ». Il est dans les bilans parce que
    // c'est la posture APRÈS : on vient y regarder ce qui s'est passé, et non
    // régler quoi que ce soit.
    ['connexions', 'Connexions']
];

function bilansHtml() {
    if (!vue.bilans) return '<div class="ec-vide">On rassemble les bilans…</div>';
    if (vue.bilans.erreur) return `<div class="ec-vide">${esc(vue.bilans.erreur)}</div>`;

    const lignes = vue.bilans.students || [];
    if (!lignes.length) {
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Aucun élève dans cette classe.</p></div>`;
    }
    const quel = vue.sousBilan || 'ensemble';
    // « ✦ RÉSUMÉ » EN TÊTE, AVANT LES ONGLETS (remarque 218). Rémy : « rajoute
    // un bouton résumé qui dit ce qu'il faut réviser et ce qui est bien ».
    const barre = `<div class="ec-bilan-tete">
        <button type="button" class="ec-bouton ec-bilan-resume-ouvrir" data-bilan-resume
            title="Ce qu'il faut réviser, ce qui est bien, et qui suivre de près — en une fenêtre">✦ Résumé</button>
        <nav class="ec-sous-onglets" role="tablist" aria-label="Le bilan à lire">
        ${SOUS_BILANS.map(([cle, mot]) => `<button type="button" role="tab"
            class="ec-sous-onglet${quel === cle ? ' ec-sous-onglet--actif' : ''}"
            aria-selected="${quel === cle ? 'true' : 'false'}"
            data-sous-bilan="${cle}">${esc(mot)}</button>`).join('')}
        </nav>${barreDuBilanHtml(quel)}</div>`;

    if (quel === 'seance') return barre + detailParExerciceHtml(lignes);
    if (quel === 'automatismes') return barre + automatismesHtml(lignes);
    if (quel === 'qcm') return barre + qcmBilanHtml();
    if (quel === 'conseils') return barre + conseilsHtml(lignes);
    if (quel === 'connexions') return barre + connexionsHtml();

    const r = resumeDeClasse(lignes);
    const notions = notionsAReprendre(lignes);
    return barre
        + resumeHtml(r)
        + reprendreHtml(notions, r.eleves)
        + comprisHtml(notionsComprises(lignes), r.eleves)
        + tableauBilanHtml(lignes);
}

/**
 * LA FENÊTRE « RÉSUMÉ » — maquette « Séances et bilans allégés » (remarque
 * 218). Quatre réponses courtes : à réviser en classe, avec quelques-uns, ce
 * qui est bien, qui suivre de près. Les prénoms ne sont écrits que là où l'on
 * agit sur des personnes — « à suivre » ; ailleurs, un nombre.
 */
function resumeDuBilanHtml(lignes) {
    const r = resumeDuBilan(lignes);
    const nom = (n) => { const c = laCompetence(n.skillId); return esc(c ? c.label : n.skillId); };
    const part = (n) => Math.round(100 * n.combien / Math.max(1, r.actifs));
    const conseil = (n) => part(n) >= 50 ? 'Plus de la moitié : à reprendre au tableau.'
        : 'Une bonne part de la classe : un rappel et un exercice court.';
    const vide = (t) => `<p class="ec-note">${t}</p>`;
    const qui = (l) => l.slice(0, 6).map(esc).join(', ') + (l.length > 6 ? ` et ${l.length - 6} autres` : '');
    if (!r.actifs) return vide('Personne n\'a encore travaillé : il n\'y a rien à résumer.');
    return `<div class="bres">
        <div class="bres-cols">
            <section class="bres-bloc bres-bloc--reviser">
                <h3>À réviser en classe</h3>
                ${r.enClasse.length ? r.enClasse.map(n => `<p><b>${nom(n)}</b> — ${n.combien} élève${n.combien > 1 ? 's' : ''} sur ${r.actifs}<br>
                    <span class="ec-note">${conseil(n)}</span>
                    <button type="button" class="ec-bouton ec-bouton--doux bres-reviser" data-bres-reviser="${esc(n.skillId)}"
                        title="Une séance express sur cette notion — trois exercices, cinq questions chacun — mise en direct tout de suite.">⚡ La réviser maintenant</button></p>`).join('')
                    : vide('Aucune notion ne touche une grande part de la classe.')}
                ${r.quelquesUns.length ? `<h4>Avec quelques-uns seulement</h4>
                    ${r.quelquesUns.map(n => `<p>${nom(n)} — ${n.combien} élève${n.combien > 1 ? 's' : ''}</p>`).join('')}` : ''}
            </section>
            <section class="bres-bloc bres-bloc--bien">
                <h3>Ce qui est bien</h3>
                ${r.bien.length ? r.bien.map(n => `<p><b>${nom(n)}</b> — ${n.combien} élève${n.combien > 1 ? 's' : ''} l'ont acquise${
                    n.fragilePour ? `, encore fragile pour ${n.fragilePour}` : ''}</p>`).join('')
                    : vide('Pas encore assez de travail enregistré pour dire ce qui est acquis.')}
            </section>
        </div>
        ${r.faibles.length || r.jamais.length ? `<section class="bres-bloc bres-bloc--suivre">
            <h3>À suivre de près</h3>
            ${r.faibles.length ? `<p><b>${qui(r.faibles)}</b> : sous 50 % de réussite.</p>` : ''}
            ${r.jamais.length ? `<p><b>${qui(r.jamais)}</b> : ${r.jamais.length > 1 ? 'ne sont jamais venus' : 'n\'est jamais venu'}.</p>` : ''}
        </section>` : ''}
        <div class="bres-gestes">
            <button type="button" class="ec-bouton" data-bres="data-bilan-pdf">🖨 Imprimer le bilan</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-bres="data-feuilles-reprise">Fiches de reprise…</button>
        </div>
    </div>`;
}

/**
 * LES QCM DE LA CLASSE, PROPOSITION PAR PROPOSITION.
 *
 * L'étude du QCM (docs/audit-2026-12.md, partie H) : « A 3 · B 17 ✓ · C 6 »,
 * et sous la proposition fausse la plus choisie, ce qu'elle veut dire —
 * « 6 élèves ont choisi C : tu as additionné les dénominateurs ». C'est ce
 * qu'on reprend au tableau ; un taux de réussite ne le dit pas. Les questions
 * réussies par moins de la moitié de la classe sont nommées en tête.
 */
function qcmBilanHtml() {
    if (!vue.bilanQcm) return '<div class="ec-vide">On compte les copies…</div>';
    if (vue.bilanQcm.erreur) return `<div class="ec-vide">${esc(vue.bilanQcm.erreur)}</div>`;
    const qcms = vue.bilanQcm.qcms || [];
    // UN QCM FAIT SUR FEUILLE n'a aucune copie en ligne, donc aucun bloc
    // ci-dessous : la porte de la saisie des grilles est donc AU-DESSUS, et
    // toujours là (remarques 109 et 110).
    const papier = `<p class="ec-note ec-note--bloc">Un QCM fait sur feuille ?
        <button type="button" class="ec-bouton ec-bouton--doux" data-qcm-papier="">Saisir des grilles papier</button></p>`;
    if (!qcms.length) {
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Aucune copie de QCM rendue dans cette classe.</p>
            <p class="ec-note">Ajoutez « QCM du Professeur » à une séance, dans Préparer : chaque copie
                rendue arrive ici, proposition par proposition.</p>${papier}</div>`;
    }
    const fr = (x) => String(x ?? '—').replace('.', ',');
    const lettre = (k) => String.fromCharCode(65 + k);
    return papier + qcms.map(q => {
        // UNE QUESTION NEUTRALISÉE N'EST PAS « À REPRENDRE » : on l'a retirée
        // parce qu'elle était mal posée, pas parce que la notion manque.
        const dabord = q.questions.filter(x => x.copies && !x.neutralisee && x.reussite < 0.5)
            .sort((a, b) => a.reussite - b.reussite).slice(0, 3);
        const neutres = q.questions.filter(x => x.neutralisee).length;
        return `<section class="ec-bloc" data-qcm-bilan>
        <h3 class="ec-h3">${esc(q.titre)}</h3>
        <p class="ec-note ec-note--bloc">${q.copies} copie${q.copies > 1 ? 's' : ''} rendue${q.copies > 1 ? 's' : ''}
            — moyenne ${fr(q.moyenne)} / ${fr(q.total)}${neutres ? ` (${neutres} question${neutres > 1 ? 's' : ''} neutralisée${neutres > 1 ? 's' : ''})` : ''}.
            ${dabord.length ? `À reprendre d'abord : ${dabord.map(x => `<b>question ${x.rang + 1}</b>`).join(', ')}.` : ''}</p>
        <div class="ec-qcm-gestes">
            <button type="button" class="ec-bouton ec-bouton--doux" data-qcm-pronote="${esc(q.id)}">Notes pour Pronote</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-qcm-reprise="${esc(q.id)}">Refaire pour ceux qui ont raté</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-qcm-papier="${esc(q.id)}">Saisir des grilles papier</button>
        </div>
        <ol class="ec-auto-questions">${q.questions.map(x => {
            // LE TAUX RÉEL, et non un compte arrondi : une question réussie à
            // moitié (note partielle) n'est pas une question réussie — arrondie,
            // elle sortait en vert (vu sur le bilan d'une seule copie).
            const fausses = x.propositions.filter(p => !p.juste && p.n > 0).sort((a, b) => b.n - a.n);
            const pire = fausses[0];
            const kPire = pire ? x.propositions.indexOf(pire) : -1;
            // UNE QUESTION NEUTRALISÉE garde sa répartition — c'est elle qui
            // a montré qu'elle était mal posée —, mais elle se dit hors barème.
            return `<li class="ec-auto-question ec-auto-question--${x.neutralisee ? 'neutre'
                : niveauDuTaux(Math.round((x.reussite || 0) * 100), x.copies ? 100 : 0)}" value="${x.rang + 1}">
                <div class="ec-auto-q-texte">${afficherEnColonnes(x.texte)}${x.neutralisee
                    ? ' <span class="ec-qcm-neutre">neutralisée — hors barème</span>' : ''}</div>
                <p class="ec-qcm-repartition">${x.propositions.map((p, k) => `<span class="ec-qcm-choix${p.juste ? ' ec-qcm-choix--juste' : ''}">${
                    lettre(k)}&nbsp;${p.n}${p.juste ? '&nbsp;✓' : ''}</span>`).join(' · ')}${
                    x.vides ? ` · <span class="ec-qcm-choix">sans réponse&nbsp;${x.vides}</span>` : ''}${
                    x.nsp ? ` · <span class="ec-qcm-choix">je ne sais pas&nbsp;${x.nsp}</span>` : ''}</p>
                ${pire ? `<p class="ec-auto-fausses">${pire.n} élève${pire.n > 1 ? 's ont' : ' a'} choisi ${lettre(kPire)}
                    (${afficherEnColonnes(pire.texte)})${pire.pourquoi ? ` : ${afficherEnColonnes(pire.pourquoi)}` : ''}.</p>` : ''}
                <button type="button" class="ec-lien ec-qcm-neutraliser" data-qcm-neutre="${esc(q.id)}|${x.rang}|${x.neutralisee ? 0 : 1}">${
                    x.neutralisee ? 'Remettre dans la note' : 'Neutraliser cette question'}</button>
            </li>`;
        }).join('')}</ol>
    </section>`;
    }).join('');
}

/**
 * CE QUI A ÉTÉ RÉPONDU DE FAUX À UNE QUESTION, les plus fréquentes d'abord.
 *
 * « 0 / 1 » disait qu'une question était ratée, jamais comment (balayage de
 * décembre, ligne F6). Au tableau, c'est la réponse fausse la plus donnée qui
 * dit l'erreur à reprendre : « 3/11 » quatre fois, c'est « on a additionné
 * les dénominateurs ». Quatre au plus ; une réponse laissée vide se dit.
 */
function reponsesFaussesHtml(fausses) {
    if (!Array.isArray(fausses) || !fausses.length) return '';
    const montrees = fausses.slice(0, 4).map(f => `${f.donnee === ''
        ? 'laissée vide' : `« ${afficherEnColonnes(f.donnee)} »`}${f.n > 1 ? ` × ${f.n}` : ''}`);
    const reste = fausses.slice(4).reduce((t, f) => t + f.n, 0);
    return `<p class="ec-auto-fausses">Réponses fausses données : ${montrees.join(' · ')}${
        reste ? ` · et ${reste} autre${reste > 1 ? 's' : ''}` : ''}.</p>`;
}

/**
 * LA DERNIÈRE ÉPREUVE, QUESTION PAR QUESTION — pour corriger au tableau.
 *
 * Rémy : « Comment un élève qui se plante à une question peut s'améliorer ? »,
 * puis « les 4 ». Toute la classe a composé sur le même sujet : on dit, pour
 * chaque question, combien l'ont réussie, et l'on nomme celles à corriger
 * D'ABORD — moins de la moitié de justes. La question se déplie, figure
 * comprise, pour la projeter.
 */
function correctionAuTableauHtml(lignes) {
    const c = correctionDeLaDerniere(lignes);
    if (!c || !c.questions.length) return '';
    const taux = (q) => (q.posees ? q.justes / q.posees : 1);
    // TROIS AU PLUS, les plus ratées : regardé, une épreuve toute ratée
    // énumérait les dix questions, ce qui ne dit plus par où commencer.
    const dabord = c.questions.filter(q => q.posees && taux(q) < 0.5)
        .sort((a, b) => taux(a) - taux(b) || a.rang - b.rang).slice(0, 3);
    return `<section class="ec-bloc" data-auto-correction>
        <h3 class="ec-h3">La dernière épreuve, question par question</h3>
        <p class="ec-note ec-note--bloc">Automatismes ${esc(c.niveau)} — ${c.copies} copie${c.copies > 1 ? 's' : ''} rendue${c.copies > 1 ? 's' : ''}.
            ${dabord.length ? `À corriger d'abord au tableau : ${dabord.map(q => `<b>question ${q.rang + 1}</b>`).join(', ')}.`
        : 'Aucune question n\'a été ratée par la moitié de la classe.'}</p>
        <ol class="ec-auto-questions">${c.questions.map(q => `
            <li class="ec-auto-question ec-auto-question--${niveauDuTaux(q.justes, q.posees)}" value="${q.rang + 1}">
                <details>
                    <summary><span class="ec-auto-q-nom">${esc(q.nom)}</span>
                        <span class="ec-auto-q-texte">${esc(q.texte)}</span>
                        <span class="ec-auto-q-score">${q.justes}&nbsp;/&nbsp;${q.posees}</span></summary>
                    <div class="ec-auto-q-corps">${q.html}<p>Réponse : <b>${afficherEnColonnes(q.reponse)}</b></p>${
                        reponsesFaussesHtml(q.fausses)}</div>
                </details>
            </li>`).join('')}</ol>
    </section>`;
}

/**
 * LES AUTOMATISMES, ÉLÈVE PAR ÉLÈVE ET THÈME PAR THÈME.
 *
 * UNE CASE DIT « 2 / 3 » ET NON « 67 % » : sur trois questions, un
 * pourcentage fait croire à une mesure fine. La couleur porte le verdict,
 * le nombre dit sur combien il repose. La dernière ligne est la classe, et
 * c'est elle qui décide de la prochaine séance : en tête, les thèmes à
 * reprendre, puis ceux qui tiennent.
 */
function automatismesHtml(lignes) {
    const b = bilanDesAutomatismes(lignes);
    if (!b.themes.length) {
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Aucune épreuve d'automatismes rendue pour l'instant.</p>
            <p class="ec-note">Lancez-en une depuis « Les séances » : le tableau élèves × thèmes
                se remplit à chaque copie rendue, d'une épreuve à l'autre.</p></div>`;
    }
    const nom = (t) => (themeDe(t) || { nom: t }).nom;
    const pct = (c) => (c && c.posees ? Math.round((c.justes / c.posees) * 100) : null);
    const liste = (ids) => ids.map(t => `<b>${esc(nom(t))}</b> (${pct(b.classe[t])} %)`).join(', ');
    const tete = `<p class="ec-note ec-note--bloc">${b.epreuves} épreuve${b.epreuves > 1 ? 's' : ''}
            au plus par élève, toutes comptées ensemble.
            ${b.aReprendre.length ? `<br>À reprendre en classe : ${liste(b.aReprendre)}.` : ''}
            ${b.tient.length ? `<br>Ce qui tient : ${liste(b.tient)}.` : ''}</p>`;
    const cellule = (c) => {
        if (!c || !c.posees) return '<td class="ec-auto-case">—</td>';
        return `<td class="ec-auto-case ec-auto-case--${niveauDuTaux(c.justes, c.posees)}">${c.justes}&nbsp;/&nbsp;${c.posees}</td>`;
    };
    return correctionAuTableauHtml(lignes) + `<section class="ec-bloc">
        <h3 class="ec-h3">Automatismes, thème par thème</h3>
        ${tete}
        <div class="ec-table-cadre"><table class="ec-table ec-table--auto" data-auto-tableau>
            <thead><tr><th scope="col">Élève</th><th scope="col">Épreuves</th>
                ${b.themes.map(t => `<th scope="col" class="ec-auto-th">${esc(nom(t))}</th>`).join('')}</tr></thead>
            <tbody>${b.eleves.map(e => `<tr><th scope="row">${esc(e.prenom)}</th><td>${e.epreuves || '—'}</td>
                ${b.themes.map(t => cellule(e.cases[t])).join('')}</tr>`).join('')}</tbody>
            <tfoot><tr><th scope="row">La classe</th><td></td>
                ${b.themes.map(t => cellule(b.classe[t])).join('')}</tr></tfoot>
        </table></div>
    </section>`;
}

/**
 * LE JOURNAL DES CONNEXIONS — qui est entré, quand, et D'OÙ.
 *
 * RÉMY : « J'aimerai aussi que tu enregistres les connexions que je puisse
 * suivre ce qu'ils font », et la raison, dite la veille : « pour le moment je
 * veux suivre ce qu'ils font et voir le debug ».
 *
 * LE CONTEXTE EST LA COLONNE QUI COMPTE, et c'est pour cela qu'il est en
 * couleur. Savoir que Tom s'est connecté à 21 h 40 ne vaut que si l'on sait
 * qu'il n'y avait pas cours. Le serveur le tranche au moment où il ouvre — il
 * est le seul à savoir si une séance était imposée et si la porte était
 * fermée —, l'écran ne fait que le nommer.
 *
 * UNE LIGNE PAR IDENTIFICATION, jamais par battement : voir la table
 * `connexions` dans api/lib/schema.php, qui dit pourquoi, et pourquoi l'on n'y
 * range aucune adresse réseau.
 */
const MOTS_DE_CONTEXTE = {
    seance: ['en classe', 'ec-cnx--seance'],
    maison: ['à la maison', 'ec-cnx--maison'],
    libre: ['hors séance', 'ec-cnx--libre']
};

function connexionsHtml() {
    if (!vue.connexions) return '<div class="ec-vide">On relit les connexions…</div>';
    if (vue.connexions.erreur) return `<div class="ec-vide">${esc(vue.connexions.erreur)}</div>`;
    const lignes = vue.connexions.connexions || [];
    if (!lignes.length) {
        return `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">Aucune connexion enregistrée.</p>
            <p>Le journal commence à la mise à jour : les entrées d'avant n'y sont pas.</p>
        </div>`;
    }
    // RANGÉES PAR JOUR, parce que c'est ainsi qu'on les lit — « hier soir,
    // combien ? ». Deux cents lignes à la file ne répondent à rien.
    const parJour = new Map();
    for (const l of lignes) {
        const d = new Date(l.quand);
        const jour = Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR',
            { weekday: 'long', day: 'numeric', month: 'long' });
        if (!parJour.has(jour)) parJour.set(jour, []);
        parJour.get(jour).push({ ...l, d });
    }
    const jours = [...parJour.entries()].map(([jour, liste]) => {
        const maison = liste.filter(x => x.contexte === 'maison').length;
        return `<div class="ec-cnx-jour">
            <h4 class="ec-cnx-titre">${esc(jour || 'À une date inconnue')}
                <span class="ec-note">${liste.length} connexion${liste.length > 1 ? 's' : ''}${
                    maison ? ` · ${maison} à la maison` : ''}</span></h4>
            <ul class="ec-cnx-liste">${liste.map(x => {
            const [mot, classe] = MOTS_DE_CONTEXTE[x.contexte] || MOTS_DE_CONTEXTE.libre;
            const h = Number.isNaN(x.d.getTime()) ? ''
                : x.d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            return `<li class="ec-cnx"><span class="ec-cnx-h">${esc(h)}</span>
                <b>${esc(x.prenom || '?')}</b>
                <span class="ec-cnx-ou ${classe}">${esc(mot)}</span></li>`;
        }).join('')}</ul>
        </div>`;
    }).join('');
    return `<section class="ec-bloc">
        <p class="ec-note ec-note--bloc">Une ligne à chaque fois qu'un élève
           <b>s'identifie</b> — pas à chaque page qu'il ouvre. « À la maison »
           veut dire&nbsp;: la porte était fermée et il est quand même venu.</p>
        ${jours}
    </section>`;
}

/**
 * UNE PHRASE PAR ÉLÈVE — celle qu'on recopie sur le cahier de textes.
 *
 * RÉMY : « une conseil pour chaque élève ».
 *
 * LA PHRASE EST CALCULÉE DANS LE NOYAU (`conseilDuRapport`), pas ici : c'est
 * elle qui porte l'ordre des priorités — jamais venu, rien fait, erreur jamais
 * reprise, trop peu de questions, notions fragiles — et elle se vérifie sous
 * Node, ligne par ligne.
 *
 * RANGÉS PAR URGENCE, et non par ordre alphabétique : la question qu'on pose à
 * cet écran est « avec qui dois-je reprendre quelque chose ? », et vingt-six
 * noms dans l'ordre du registre ne la répondent pas.
 */
function conseilsHtml(lignes) {
    // LE RANG VIENT AVEC LA PHRASE, et ne se redérive pas ici : deux échelles
    // à tenir d'accord divergent, et la première fois qu'elles l'ont fait,
    // « trop peu de questions » s'affichait en VERT.
    const rangs = lignes.map(l => ({ ...conseilDuRapport(l), eleve: l }))
        .sort((a, b) => a.rang - b.rang
            || (a.eleve.firstName || '').localeCompare(b.eleve.firstName || '', 'fr'));
    return `<section class="ec-bloc">
        <p class="ec-note ec-note--bloc">Une phrase par élève, rangée par urgence —
           celle qu'on recopie sur le cahier de textes. Elle nomme la notion, jamais
           l'élève.</p>
        <div class="ec-conseils">
            ${rangs.map(c => `<div class="ec-conseil ec-conseil--${c.rang}">
                <b>${esc(c.eleve.firstName || '?')}</b>
                <span>${esc(c.phrase)}</span>
            </div>`).join('')}
        </div>
    </section>`;
}

function resumeHtml(r) {
    // « 0 % » se lit comme « tout est faux » ; quand personne n'a rien fait, il
    // n'y a rien à dire, et c'est cela qu'on écrit.
    const taux = r.reussite === null ? '—' : Math.round(r.reussite * 100) + ' %';
    return `<div class="ec-bilan-resume">
        ${chiffre(taux, 'de réussite', r.reussite !== null && r.reussite >= 0.7 ? 'bien' : '')}
        ${chiffre(r.questions, r.questions > 1 ? 'questions' : 'question')}
        ${chiffre(enHeures(r.secondes), 'de travail')}
        ${chiffre(r.actifs + ' / ' + r.eleves, 'ont travaillé',
            r.actifs < r.eleves ? 'alerte' : '')}
        ${r.jamaisVenus ? chiffre(r.jamaisVenus, r.jamaisVenus > 1
            ? 'ne sont jamais venus' : 'n\'est jamais venu', 'alerte') : ''}
    </div>`;
}

const chiffre = (v, quoi, ton = '') => `<div class="ec-chiffre${ton ? ' ec-chiffre--' + ton : ''}">
    <b>${esc(String(v))}</b><span>${esc(quoi)}</span></div>`;

/**
 * IMPRIMER CE BILAN — et « ce » bilan veut dire celui qu'on a sous les yeux.
 *
 * RÉMY : « permettre d'imprimer un pdf que tu génères ».
 *
 * LE PAPIER REPREND L'ÉCRAN TEL QU'IL EST : l'ordre qu'on vient de choisir, et
 * le tableau croisé si la bascule du détail est ouverte. Un PDF qui reclasse
 * les élèves ou qui ajoute un tableau qu'on n'avait pas demandé oblige à
 * relire la feuille pour y retrouver ce qu'on venait d'y chercher.
 *
 * ET IL EXISTAIT DÉJÀ UN AUTRE PDF, celui du bilan de SÉANCE (« Donner à une
 * classe »). Ils ne disent pas la même chose — une heure, contre un terme — et
 * ne se remplacent pas ; ils partagent la mécanique du papier, rien d'autre.
 */
function barreDuBilanHtml(quel = 'ensemble') {
    // LES DEUX FEUILLES QU'ON TIRE DU BILAN SONT ICI, à côté de l'impression du
    // bilan lui-même. RÉMY, 4 novembre : « ah oui mais du coup on n'a pas fait
    // la page parent ». Elle existait — sur l'écran des classes LOCALES, celui
    // que cet espace remplace dès que le serveur répond. Ses classes à lui sont
    // ici, donc les boutons devaient y être aussi : un document derrière un
    // bouton que le professeur n'a pas sous les yeux est un document que
    // personne n'aura jamais.
    //
    // ET LES TROIS SONT VOISINS PARCE QUE C'EST LE MÊME MOMENT : on vient de
    // lire qui décroche et sur quoi, et le geste suivant est de donner quelque
    // chose à refaire, ou un mot à porter à la maison.
    //
    // PUIS SOUS UN SEUL « EXPORTER ▾ », À DROITE DES ONGLETS (maquette « Séances
    // et bilans allégés », remarque 220). Rémy : « oui ». Quatre boutons gris
    // au milieu du bilan se lisaient avant les chiffres ; ils sont là quand on
    // les cherche, dans TOUS les onglets — les quatre gestes lisent la classe
    // (`vue.bilans`), pas l'écran. Mêmes crochets : le « Résumé » les clique.
    //
    // ET LE MENU COMMENCE PAR CE QUE L'ONGLET OUVERT SAIT EXPORTER (remarque
    // 222). Rémy : « oui » à « depuis “QCM”, “Imprimer ce bilan” pourrait
    // imprimer le bilan du QCM ». En tête, ce qu'on regarde : les notes Pronote
    // de chaque QCM, le tableau des automatismes ou des connexions, le bilan de
    // la séance ouverte ; dessous, « Toute la classe », les quatre de toujours.
    const propre = exportsDeLOnglet(quel);
    return `<details class="ec-exporter">
        <summary class="ec-exporter-bouton">Exporter ▾</summary>
        <div class="ec-exporter-menu" role="menu">
        ${propre ? `${propre}<span class="ec-exporter-titre">Toute la classe</span>` : ''}
        <button type="button" class="ec-exporter-choix" role="menuitem" data-bilan-pdf
            title="Une feuille A4 : ce qu'il faut reprendre, ce qui est compris, le tableau de la classe — et le détail par exercice si vous l'avez ouvert."
            >🖨 Imprimer ce bilan</button>
        <button type="button" class="ec-exporter-choix" role="menuitem" data-bilan-csv
            title="Le tableau élève par élève, pour un tableur : des nombres qu'on peut trier et moyenner. S'ouvre d'un double-clic dans Excel ou LibreOffice."
            >📊 Tableur (CSV)</button>
        <button type="button" class="ec-exporter-choix" role="menuitem" data-feuilles-reprise
            title="Une feuille par élève, toutes différentes : ses trois notions les plus fragiles, avec des nombres neufs. Vos corrigés à la fin."
            >📝 Fiches de reprise…</button>
        <button type="button" class="ec-exporter-choix" role="menuitem" data-feuilles-parents
            title="Une A4 par élève à donner en main : ce qui est acquis, ce qui reste, et une chose à faire à la maison en cinq minutes. Ni note, ni moyenne, ni rang."
            >👪 Pages pour les parents…</button>
        </div></details>`;
}

/**
 * CE QUE L'ONGLET OUVERT SAIT EXPORTER, en tête du menu — ou rien.
 *
 * LES QCM : le geste « Notes pour Pronote » de chacun, le même bouton que dans
 * l'onglet (`data-qcm-pronote`). LES AUTOMATISMES ET LES CONNEXIONS : leur
 * tableau, tel qu'il est à l'écran, en CSV (`data-bilan-csv-onglet`). LA
 * SÉANCE : l'impression du bilan, qui emporte déjà le détail de la séance
 * ouverte (voir `d.bilanPdf`) — on le dit.
 */
function exportsDeLOnglet(quel) {
    const choix = (attr, mot, titre = '') => `<button type="button" class="ec-exporter-choix" role="menuitem" ${attr}${
        titre ? ` title="${esc(titre)}"` : ''}>${mot}</button>`;
    if (quel === 'qcm') {
        const qcms = (vue.bilanQcm && vue.bilanQcm.qcms) || [];
        return qcms.map(q => choix(`data-qcm-pronote="${esc(q.id)}"`, `📊 Notes pour Pronote — ${esc(q.titre)}`)).join('');
    }
    // SEULEMENT QUAND IL Y A QUELQUE CHOSE À EXPORTER : une entrée qui répond
    // « rien à exporter » est une entrée de trop.
    if (quel === 'automatismes') {
        if (!bilanDesAutomatismes((vue.bilans && vue.bilans.students) || []).themes.length) return '';
        return choix('data-bilan-csv-onglet="automatismes"', '📊 Ce tableau des automatismes (CSV)',
            'Le tableau élèves × thèmes, tel qu\'il est à l\'écran, pour un tableur.');
    }
    if (quel === 'connexions') {
        if (!((vue.connexions && vue.connexions.connexions) || []).length) return '';
        return choix('data-bilan-csv-onglet="connexions"', '📊 Ce journal des connexions (CSV)',
            'Les connexions, jour par jour, telles qu\'elles sont à l\'écran, pour un tableur.');
    }
    if (quel === 'seance') {
        return choix('data-bilan-pdf', '🖨 Imprimer le bilan de cette séance',
            'La feuille du bilan, avec le tableau de la séance ouverte.');
    }
    return '';
}

/**
 * CE QU'IL FAUT REPRENDRE — le retournement du tableau.
 *
 * Une notion faible chez douze élèves appelle une leçon ; la même chez un seul
 * appelle un accompagnement. Ce ne sont pas les mêmes lundis, et c'est pour
 * cela qu'on range par nombre d'élèves et qu'on écrit ce nombre.
 */
function reprendreHtml(notions, combienDElevesEnTout) {
    if (!notions.length) {
        return '<p class="ec-note ec-note--bloc">Rien ne ressort comme fragile pour l\'instant — '
            + 'il faut un peu de travail enregistré avant que ce bilan dise quelque chose.</p>';
    }
    return `<section class="ec-bloc ec-bloc--reprendre">
        <h3 class="ec-h3">À reprendre</h3>
        <p class="ec-note ec-note--bloc">Les notions fragiles, de la plus partagée à la
           plus isolée. Ce qui touche la moitié de la classe se reprend au tableau ;
           ce qui touche deux élèves se reprend avec eux.</p>
        ${notions.slice(0, 8).map(n => {
            const c = laCompetence(n.skillId);
            const part = Math.round(100 * n.combien / Math.max(1, combienDElevesEnTout));
            return `<div class="ec-reprendre">
                <div class="ec-reprendre-haut">
                    <b>${esc(c ? c.label : n.skillId)}</b>
                    <span class="ec-reprendre-combien${part >= 40 ? ' ec-reprendre-combien--fort' : ''}"
                        >${n.combien} élève${n.combien > 1 ? 's' : ''}</span>
                </div>
                <div class="ec-jauge ec-jauge--mince"><i style="width:${part}%"></i></div>
                <div class="ec-reprendre-qui">${
                    n.eleves.slice(0, 8).map(e => esc(e.firstName)).join(', ')
                    + (n.eleves.length > 8 ? ` et ${n.eleves.length - 8} autres` : '')}</div>
            </div>`;
        }).join('')}
    </section>`;
}

/**
 * CE QUI EST COMPRIS — et pourquoi ça n'est pas la même liste à l'envers.
 *
 * RÉMY : « au début du bilan, mettre ce qu'il faut revoir ET CE QUI A ÉTÉ
 * COMPRIS pour la classe ».
 *
 * L'ÉCRAN NE DISAIT QUE LA MOITIÉ SOMBRE, et pour une raison matérielle : la
 * route n'envoyait que les notions fragiles. Elle envoie maintenant les deux.
 *
 * ON NE L'AFFICHE PAS QUAND IL N'Y A RIEN. Un bloc « Ce qui est compris » vide
 * en tête de bilan est plus décourageant que son absence — et la phrase de
 * `reprendreHtml` dit déjà, le cas échéant, qu'il n'y a pas encore assez de
 * travail enregistré pour conclure quoi que ce soit.
 *
 * LE PARTAGE ENTRE LES DEUX LISTES EST DÉCIDÉ AILLEURS (`notionsComprises`),
 * là où ça se mesure sans navigateur : une notion n'arrive ici que si plus
 * d'élèves l'ont acquise qu'ils ne l'ont fragile.
 */
function comprisHtml(notions, combienDElevesEnTout) {
    if (!notions.length) return '';
    return `<section class="ec-bloc ec-bloc--compris">
        <h3 class="ec-h3">Ce qui est compris</h3>
        <p class="ec-note ec-note--bloc">Ce qu'on peut rayer de lundi. Une notion n'est ici
           que si plus d'élèves l'ont acquise qu'ils ne l'ont fragile ; les autres sont
           juste au-dessus.</p>
        ${notions.slice(0, 8).map(n => {
            const c = laCompetence(n.skillId);
            const part = Math.round(100 * n.combien / Math.max(1, combienDElevesEnTout));
            return `<div class="ec-reprendre">
                <div class="ec-reprendre-haut">
                    <b>${esc(c ? c.label : n.skillId)}</b>
                    <span class="ec-reprendre-combien ec-reprendre-combien--bien"
                        >${n.combien} élève${n.combien > 1 ? 's' : ''}</span>
                </div>
                <div class="ec-jauge ec-jauge--mince ec-jauge--bien"><i style="width:${part}%"></i></div>
                <div class="ec-reprendre-qui">${
                    n.eleves.slice(0, 8).map(e => esc(e.firstName)).join(', ')
                    + (n.eleves.length > 8 ? ` et ${n.eleves.length - 8} autres` : '')
                    + (n.fragilePour
                        // ON NE CACHE PAS CEUX POUR QUI ÇA NE TIENT PAS ENCORE.
                        // Sans cette fin de ligne, « Les relatifs : 18 élèves »
                        // se lit « la classe sait », et l'on raye une leçon dont
                        // sept élèves ont encore besoin.
                        ? ` — encore fragile pour ${n.fragilePour}` : '')}</div>
            </div>`;
        }).join('')}
    </section>`;
}

/**
 * LE DÉPLIAGE D'UN ÉLÈVE : ce qui est fragile, et ce qu'il a eu.
 *
 * Il tient dans une SEULE cellule qui traverse les six colonnes : une ligne de
 * tableau ne peut rien porter d'autre, et c'est tant mieux — le dépliage ne se
 * confond pas avec une ligne d'élève.
 *
 * CE QU'IL DIT EST DÉCIDÉ AILLEURS (`core/detailDeLEleve.js`), là où ça se
 * mesure sans navigateur : combien de notions fragiles, dans quel ordre, et
 * quelle phrase quand il n'y a rien — ce qui est le cas le plus fréquent la
 * première semaine.
 */
function detailHtml(l) {
    const d = detailDeLEleve(l);
    const fragiles = d.fragiles.length ? `
        <div class="ec-detail-bloc">
            <h4 class="ec-detail-titre">Ce qui est fragile</h4>
            ${d.fragiles.map(f => `<div class="ec-detail-notion">
                <b>${esc(f.label)}</b>
                <span class="ec-jauge ec-jauge--mince"><i style="width:${f.pourcent}%"></i></span>
                <span class="ec-note">${f.pourcent} %</span>
            </div>`).join('')}
        </div>` : '';
    const notes = d.notes.length ? `
        <div class="ec-detail-bloc">
            <h4 class="ec-detail-titre">Ses séances notées</h4>
            ${d.notes.map(n => `<div class="ec-detail-note">
                <span>${esc(n.seance)}</span>
                <b>${esc(String(n.note))} / ${esc(String(n.sur))}</b>
            </div>`).join('')}
        </div>` : '';
    return `<tr class="ec-tr-detail"><td colspan="6">
        <p class="ec-note ec-note--bloc">${esc(d.phrase)}</p>
        ${fragiles}${notes}
    </td></tr>`;
}

/**
 * LES SÉANCES QUI PEUVENT FAIRE DES COLONNES.
 *
 * DÉDOUBLONNÉES PAR PARCOURS : une même séance donnée à la classe PUIS à trois
 * élèves nommés paraît deux fois dans la liste des séances — deux
 * « assignments », un seul parcours. Deux fois la même ligne dans un menu de
 * choix fait douter qu'on ait cliqué la bonne.
 *
 * ET SEULEMENT CELLES QUI ONT DES EXERCICES : une séance faite de jeux ou de
 * cartes n'a pas de colonnes à donner, et la proposer ne mènerait qu'à un
 * tableau vide.
 */
function seancesPourLeDetail() {
    const vues = new Set();
    const out = [];
    for (const s of (vue.seances && vue.seances.seances) || []) {
        if (!s || !s.pathId || vues.has(s.pathId)) continue;
        if (!((s.exercices || []).length)) continue;
        vues.add(s.pathId);
        out.push(s);
    }
    return out;
}

/** La séance dont on regarde le détail — la dernière donnée, à défaut de choix. */
function seanceDuDetail() {
    const seances = seancesPourLeDetail();
    return seances.find(s => s.pathId === vue.seanceDetail) || seances[0] || null;
}

/**
 * LE DÉTAIL, EXERCICE PAR EXERCICE — le tableau à double entrée.
 *
 * RÉMY : « permettre aussi d'avoir le détail avec un tableau des exercices
 * (double entrée donc) et leur détail de réussite par exercice », et quand je
 * lui ai demandé ce qui devait faire les colonnes : « pour le 4 colonne séance
 * choisie ». Puis : « juste un switch de détail ».
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * POURQUOI UNE BASCULE, ET NON UN TABLEAU DE PLUS.
 *
 * C'est lui qui l'a dit le premier, de l'autre tableau : « le bilan que tu
 * proposes est bien CAR CONCIS ». Trente lignes et huit colonnes de plus sous
 * le bilan le rendraient illisible pour tous les jours où l'on ne cherche pas
 * ça. Fermée, la bascule ne coûte qu'une ligne ; ouverte, elle donne tout.
 *
 * CE QUE LE TABLEAU CROISÉ DIT ET QUE LE BILAN NE DIT PAS : la COLONNE. « Léo :
 * 62 % » ne distingue pas l'élève faible partout de celui qui s'est écroulé sur
 * un seul exercice ; et une colonne rouge pour vingt-six élèves n'est pas
 * vingt-six élèves en difficulté — c'est un exercice à reprendre au tableau.
 *
 * CE QUI SE CALCULE EST AILLEURS (`core/tableauDesExercices.js`), là où ça se
 * mesure sans navigateur : les colonnes, les cases, le pied de colonne et la
 * phrase. Ici, on ne fait que poser le HTML.
 */
function detailParExerciceHtml(lignes) {
    // L'INTERRUPTEUR A DISPARU AVEC L'ONGLET QUI LE REMPLACE.
    //
    // Ce tableau vivait derrière un interrupteur replié, en bas d'une page de
    // deux écrans : pour le voir il fallait savoir qu'il existait. Rémy :
    // « propose des onglets, fais le au parcours ». Un onglet EST la bascule,
    // et il dit en plus ce qu'il y a derrière.
    const bascule = '<p class="ec-note ec-note--bloc">Vos élèves en lignes, les '
        + 'exercices d\'une séance en colonnes. C\'est ce qui dit si UN exercice a '
        + 'résisté à toute la classe — ce qu\'un taux global ne peut pas dire.</p>';

    const seances = seancesPourLeDetail();
    if (!seances.length) {
        return `<section class="ec-bloc">${bascule}
            <p class="ec-note ec-note--bloc">Aucune séance d'exercices n'a encore été
               donnée à cette classe : il n'y a pas de colonnes à mettre. Ouvrez un
               parcours dans <b>Préparer</b> et donnez-le à cette classe.</p></section>`;
    }

    const choisie = seanceDuDetail();
    const t = tableauDesExercices(lignes, choisie, trieurDuBilan(ordreDesBilans));
    const phrase = phraseDuTableau(t);

    const choix = `<label class="ec-choix-seance">
        <span class="ec-note">La séance</span>
        <select data-seance-detail class="ec-champ ec-champ--ou">
            ${seances.map(s => `<option value="${esc(s.pathId)}"${
                s.pathId === choisie.pathId ? ' selected' : ''}>${esc(s.nom)}${
                s.pour ? ' (à ' + esc(s.pour) + ')' : ''}</option>`).join('')}
        </select>
    </label>`;

    const colonnes = t.exercices.map(ex => nomDExercice(ex));
    // UNE COLONNE RETIRÉE SE DIT — voir `colonnesRetirees` : la séance a été
    // modifiée après coup, et le travail fait sur l'ancien exercice reste là.
    const retiree = new Set(t.retirees || []);
    const entete = `<tr><th>Élève</th>${colonnes.map((nom, i) => {
        const ancienne = retiree.has(t.exercices[i]);
        return `<th class="ec-th-exo${ancienne ? ' ec-th-exo--retire' : ''}" title="${esc(nom)}${
            ancienne ? ' — n’est plus dans la séance' : ''}">${esc(abreger(nom))}${
            ancienne ? '<span class="ec-th-retire">retiré</span>' : ''}</th>`;
    }).join('')}
        <th class="ec-th-exo">Sa séance</th></tr>`;

    const corps = t.rangs.map(r => `<tr class="ec-tr-bilan${
        r.commences ? '' : ' ec-tr-rien'}">
        <td><b>${esc(r.firstName)}</b></td>
        ${r.cases.map((c, i) => caseHtml(c, r.firstName, colonnes[i])).join('')}
        <td class="ec-td-total">${r.taux === null ? '—'
            : Math.round(r.taux * 100) + ' %'}<span class="ec-note">${
            r.commences} / ${t.exercices.length}</span></td>
    </tr>`).join('');

    // LE PIED DE TABLEAU EST LA MOITIÉ UTILE. On balaye les cases pour UN élève ;
    // on lit le pied pour décider de l'heure suivante.
    const pied = `<tr class="ec-tr-pied">
        <td><b>La classe</b></td>
        ${t.pieds.map(p => `<td class="${classeDeCase(p.taux)}"
            title="${p.eleves} élève${p.eleves > 1 ? 's' : ''} ${
                p.eleves > 1 ? 'ont' : 'a'} atteint cet exercice"
            >${p.taux === null ? '—' : Math.round(p.taux * 100) + ' %'}<span class="ec-note"
            >${p.eleves} él.</span></td>`).join('')}
        <td></td>
    </tr>`;

    return `<section class="ec-bloc">${bascule}
        ${choix}
        <p class="ec-note ec-note--bloc">Réussite <b>du premier coup</b> : une question
           trouvée au deuxième essai ne compte pas comme juste, elle compte comme
           rattrapée. Une case <b>vide</b> veut dire que cet élève n'a pas atteint cet
           exercice — ce qui n'est pas « il a tout raté ».</p>
        ${phrase ? `<p class="ec-phrase-tableau">${esc(phrase)}</p>` : ''}
        ${(t.retirees || []).length ? `<p class="ec-note ec-note--bloc" data-colonnes-retirees>Cette séance a été
           modifiée après coup : ${t.retirees.length === 1 ? 'la dernière colonne est un exercice'
            : `les ${t.retirees.length} dernières colonnes sont des exercices`} qui n’y
           ${t.retirees.length === 1 ? 'est' : 'sont'} plus, mais que des élèves ont faits avant.</p>` : ''}
        <div class="ec-table-cadre"><table class="ec-table ec-table--croise">
            <thead>${entete}</thead>
            <tbody>${corps}</tbody>
            <tfoot>${pied}</tfoot>
        </table></div>
    </section>`;
}

/**
 * LE NOM D'UNE COLONNE TIENT EN DIX-HUIT MILLIMÈTRES, ou il ne tient pas.
 *
 * « Additions posées » tient ; « Lire et placer des coordonnées » non. On coupe
 * donc, et le nom entier reste dans l'infobulle — contrairement au PDF, qui
 * écrit les noms en biais et n'a pas d'infobulle à offrir.
 */
function abreger(nom, max = 16) {
    const t = String(nom || '');
    return t.length <= max ? t : t.slice(0, max - 1) + '…';
}

/**
 * LA COULEUR D'UNE CASE suit l'échelle de maîtrise de toute l'application —
 * NA, EC, A, E. Inventer une seconde échelle pour ce tableau ferait qu'un même
 * élève serait « acquis » ici et « en cours » ailleurs, pour la même réussite.
 */
function classeDeCase(taux) {
    if (taux === null || taux === undefined) return 'ec-case ec-case--vide';
    return 'ec-case ec-case--' + levelFor(taux).key.toLowerCase();
}

/**
 * UNE CASE, ET CE QU'ELLE DIT EN PASSANT DESSUS.
 *
 * LES TROIS NOMBRES SONT DANS L'INFOBULLE, PAS DANS LA CASE. « 9/12 · 2 rat. »
 * dans dix-huit millimètres est illisible, et le tableau n'est utile que si on
 * le BALAYE : un pourcentage et une teinte se lisent d'un coup d'œil, le détail
 * s'obtient en s'arrêtant sur la case.
 */
function caseHtml(c, prenom, nomExo) {
    if (c.vide) {
        return `<td class="ec-case ec-case--vide"
            title="${esc(prenom)} n'a pas atteint « ${esc(nomExo)} »"></td>`;
    }
    const quoi = `${esc(prenom)} — ${esc(nomExo)} : ${c.posees} question${
        c.posees > 1 ? 's' : ''}, ${c.justes} du premier coup`
        + (c.reprises ? `, ${c.reprises} rattrapée${c.reprises > 1 ? 's' : ''}` : '');
    return `<td class="${classeDeCase(c.taux)}" title="${quoi}"
        >${Math.round(c.taux * 100)} %<span class="ec-note">${c.justes}/${c.posees}</span></td>`;
}

function tableauBilanHtml(lignes) {
    const parNom = ordreDesBilans === 'nom';
    return `<section class="ec-bloc">
        <h3 class="ec-h3">Élève par élève</h3>
        <!-- LA PHRASE SUIT L'ORDRE, SINON ELLE MENT.

             « Rangés par ce qui demande un geste » au-dessus d'un tableau
             alphabétique est pire que pas de phrase du tout : on cherche la
             logique du classement pendant une demi-minute avant de comprendre
             qu'il n'y en a pas celle-là. -->
        <p class="ec-note ec-note--bloc">${parNom
            ? 'Par ordre alphabétique — pour retrouver quelqu\'un dont on cherche le nom.'
            : 'Rangés par ce qui demande un geste, pas par ordre alphabétique : ceux '
              + 'qui n\'ont rien fait d\'abord, puis les plus en difficulté.'}</p>
        <div class="ec-ordre" role="group" aria-label="Dans quel ordre ranger les élèves">
            <span class="ec-note">Ranger</span>
            ${ORDRES_DU_BILAN.map(o => `<button type="button"
                class="ec-ordre-btn${o.cle === ordreDesBilans ? ' ec-ordre-btn--actif' : ''}"
                data-ordre-bilan="${esc(o.cle)}"
                aria-pressed="${o.cle === ordreDesBilans ? 'true' : 'false'}"
                >${esc(o.mot)}</button>`).join('')}
        </div>
        <div class="ec-table-cadre"><table class="ec-table ec-table--bilan">
            <thead><tr>
                <th>Élève</th><th>Questions</th><th title="Une question trouvée au deuxième essai compte comme rattrapée, comme dans Par séance">Du 1<sup>er</sup> coup</th>
                <th>Travail</th><th>Erreurs ouvertes</th><th>Dernière note</th>
            </tr></thead>
            <tbody>${trieurDuBilan(ordreDesBilans)(lignes).map(l => {
                const rien = !(Number(l.totalQuestions) || 0);
                const taux = l.successRate === null || l.successRate === undefined
                    ? '—' : Math.round(l.successRate * 100) + ' %';
                const note = l.lastNote
                    ? `${esc(String(l.lastNote.note))} / ${esc(String(l.lastNote.sur))}` : '—';
                // ── ON CLIQUE SUR LUI, ET SA LIGNE SE DÉPLIE ───────────────
                //
                // RÉMY : « le bilan que tu proposes est bien car concis, on
                // pourrait avoir un peu de détail par élève si on le souhaite
                // et qu'on clique sur lui ? »
                //
                // LES DEUX MOITIÉS DE SA PHRASE COMPTENT. Le tableau est bien
                // PARCE QU'il est concis : six colonnes, trente lignes, et
                // l'œil trouve en deux secondes qui n'a rien fait. Trois
                // colonnes de plus le détruiraient. Le détail se déplie donc,
                // et seulement là où l'on a cliqué.
                //
                // LE SERVEUR L'ENVOYAIT DÉJÀ : `/teacher/report` rend
                // `weakSkills` et `notes` par élève depuis toujours, et
                // l'écran n'en affichait aucune. Il n'y avait rien à aller
                // chercher, seulement à montrer.
                const ouvert = vue.bilanOuvert === l.studentId;
                return `<tr class="ec-tr-bilan${rien ? ' ec-tr-rien' : ''}${
                    ouvert ? ' ec-tr-bilan--ouverte' : ''}"
                    data-bilan-eleve="${esc(l.studentId)}" role="button" tabindex="0"
                    aria-expanded="${ouvert ? 'true' : 'false'}"
                    title="Voir le détail de ${esc(l.firstName)}">
                    <td><b>${esc(l.firstName)}</b>${l.lastSeenAt || (l.totalQuestions || 0) > 0 ? ''
                        : ' <span class="ec-note">(jamais venu)</span>'}</td>
                    <td>${l.totalQuestions || 0}</td>
                    <td class="${!rien && l.successRate < 0.5 ? 'ec-td-faible' : ''}">${taux}</td>
                    <td class="ec-note">${esc(enHeures(l.timeSeconds))}</td>
                    <td>${l.openErrors || 0}</td>
                    <td>${note}</td>
                </tr>${ouvert ? detailHtml(l) : ''}`;
            }).join('')}</tbody>
        </table></div>
    </section>`;
}

// --- Onglet « La liste » ----------------------------------------------------

function listeHtml() {
    if (vue.apercu) return apercuHtml();
    if (!vue.liste) return '<div class="ec-vide">On lit la liste…</div>';

    const eleves = vue.liste.eleves || [];
    const avec = eleves.filter(e => !e.sansBillet);
    const sans = eleves.filter(e => e.sansBillet);

    const outils = `
    <!-- TROIS FAMILLES, ET LEUR NOM ÉCRIT DESSUS.

         RÉMY : « la partie classe […] est fouillis ». Sept boutons se
         suivaient sur une ligne, séparés par le même écart : peupler la liste,
         fabriquer des codes et ouvrir un poste de la salle n'ont pourtant rien
         à voir, et l'on ne les fait ni le même jour ni pour la même raison.
         C'est la règle que la barre de pilotage avait déjà apprise — « cinq
         commandes de rôles différents sur une ligne, et rien ne disait
         lesquelles allaient ensemble ». -->
    <div class="ec-outils ec-outils--familles">
        <!-- UN ÉLÈVE À LA FOIS, ET C'EST UN BOUTON À PART.

             Rémy : « j'ai l'impression qu'on ne peut pas ajouter un élève dans
             une classe ». MESURÉ : on pouvait déjà — « importerListe » n'efface
             rien, il AJOUTE —, mais le seul chemin était « Coller une liste
             d'élèves », dont la fenêtre dit « collez le fichier ENTIER ». Un
             professeur qui lit cela n'y colle pas un nom le 15 novembre quand
             un élève arrive : il croit qu'il va écraser sa classe. Une commande
             qu'on n'ose pas employer n'existe pas.

             CE BOUTON NE DOUBLE PAS LE CODE DE L'IMPORT : il fabrique une
             liste d'UNE LIGNE et la fait passer par le même aperçu. L'élève
             arrivé par le code de la classe est donc rattaché à son travail,
             l'homonyme est signalé, l'identifiant est fabriqué — tout ce que
             l'import sait faire, et rien de réécrit. -->
        <span class="ec-groupe">
        <span class="ec-groupe-eti">La liste</span>
        <button type="button" class="ec-bouton" data-ajouter-eleve
                title="Un seul élève, sans toucher aux autres : son identifiant et son code sont fabriqués, et vous verrez l'aperçu avant que rien ne soit écrit"
                >+ Ajouter un élève</button>
        <button type="button" class="ec-bouton ec-bouton--doux" data-coller
                title="Toute une classe d'un coup, depuis Pronote ou un tableur.\n\nUne liste collée ajoute, elle n'efface jamais : les élèves déjà là gardent leur code."
                >Coller une liste d'élèves</button>
        </span>
        ${avec.length ? `
        <span class="ec-groupe">
        <span class="ec-groupe-eti">Les codes</span>
        <button type="button" class="ec-bouton ec-bouton--doux" data-imprimer>Imprimer les billets</button>
        <button type="button" class="ec-bouton ec-bouton--doux" data-codes-communs>Un même code pour tous</button>
        <button type="button" class="ec-bouton ec-bouton--doux" data-codes-chacun>Refaire tous les codes</button>
        </span>` : ''}
        <span class="ec-groupe">
        <span class="ec-groupe-eti">La salle</span>
        <button type="button" class="ec-bouton ec-bouton--doux" data-poste=""
                title="Une seconde fenêtre, vierge, qui se comporte comme le poste d'un élève"
                >Ouvrir un poste élève</button>${avec.length > 1 ? `
        <!-- LE MUR DES POSTES. Rémy : « un mode qui m'ouvre […] une fenêtre
             avec plusieurs iframes où ça ouvre des fenêtres d'élèves, pour
             tester […] que je puisse voir ce que cela donne pour plusieurs
             élèves. » Voir postes.html.

             LES PREMIERS DE LA LISTE, et on le dit. Choisir lesquels
             demanderait une case par ligne et un bouton « ouvrir la
             sélection » — trois gestes de plus pour un outil d'essai. Pour un
             élève précis, « Ouvrir son poste » est sur sa ligne. -->
        <button type="button" class="ec-bouton ec-bouton--doux" data-mur-postes="4"
                title="Une fenêtre qui montre les postes des ${Math.min(4, avec.length)} premiers élèves de la liste, côte à côte. Pour un élève précis, « Ouvrir son poste » est sur sa ligne."
                >Ouvrir plusieurs postes</button>` : ''}
        </span>
    </div>`;

    if (!eleves.length) {
        return outils + `<div class="ec-vide ec-vide--invite">
            <p class="ec-vide-grand">La liste est vide.</p>
            <p>Collez-la depuis Pronote ou un tableur — le fichier ENTIER, sans rien
               nettoyer. On vous montrera <b>ce qui va se passer</b> avant d'écrire
               quoi que ce soit.</p>
        </div>` + reglagesClasseHtml();
    }

    return outils + (avec.length ? `
    <div class="ec-table-cadre"><table class="ec-table ec-table--eleves">
        <thead><tr>
            <th>Élève</th><th>Identifiant</th><th>Code</th><th>Vu</th><th></th>
        </tr></thead>
        <tbody>
        ${avec.map(e => `
        <tr${e.ecarte ? ' class="ec-tr-ecarte"' : ''}>
            <td class="ec-modifiable" data-editer="prenom" data-eleve="${esc(e.id)}"
                data-valeur="${esc(e.prenom)}" title="Double-cliquez pour corriger le prénom"
                ><b>${esc(e.prenom)}</b>${e.ecarte ? ' <span class="ec-note">(mis de côté)</span>' : ''}</td>
            <td class="ec-modifiable" data-editer="pseudo" data-eleve="${esc(e.id)}"
                data-valeur="${esc(e.login)}" title="Double-cliquez pour changer l'identifiant"
                ><code>${esc(e.login)}</code></td>
            <td class="ec-modifiable" data-editer="code" data-eleve="${esc(e.id)}"
                data-valeur="${esc(e.code)}" title="Double-cliquez pour changer le code"
                ><span class="ec-code ec-code--petit">${esc(e.code)}</span></td>
            <td class="ec-note">${esc(depuis(e.vu, Math.floor(Date.now() / 1000)))}</td>
            <td class="ec-actions">
                <!-- UN SEUL BOUTON PAR LIGNE, ET SIX GESTES DESSOUS.

                     RÉMY : « la partie classe […] est fouillis ». MESURÉ : six
                     boutons par ligne, soit cent quatre-vingts sur sa classe de
                     trente — pour des gestes qu'on fait une fois par trimestre
                     (changer un code, réimprimer un billet, mettre de côté).

                     LA FICHE SE DÉPLIE SOUS LA LIGNE, comme dans Le direct, et
                     non dans une fenêtre : les six boutons gardent alors leurs
                     attributs ET leur gestionnaire — c'est le même écouteur,
                     posé sur la racine, qui les reçoit. Une fenêtre vit hors
                     de cette racine : il aurait fallu rebrancher six gestes,
                     c'est-à-dire en réécrire six. -->
                <button type="button" class="ec-mini" data-gerer="${esc(e.id)}"
                        aria-expanded="${vue.eleveOuvert === e.id ? 'true' : 'false'}"
                        title="Son poste, son billet, son identifiant, son code — et le retirer"
                        >${vue.eleveOuvert === e.id ? '▾ gérer' : '⋯ gérer'}</button>
            </td>
        </tr>${vue.eleveOuvert === e.id ? `
        <tr class="ec-tr-gestes"><td colspan="5">
            <div class="ec-gestes-eleve">
                <button type="button" class="ec-mini" data-poste="${esc(e.login)}"
                        data-poste-code="${esc(e.code || '')}"
                        title="Une seconde fenêtre qui se comporte comme son poste, connecté sous son nom.\n\nPlus fort que « Son exercice, chez moi » du Direct : ici, vous êtes lui."
                        >Ouvrir son poste</button>
                <button type="button" class="ec-mini" data-billet="${esc(e.id)}"
                        title="Réimprimer CE billet, sans changer son code"
                        >Réimprimer son billet</button>
                <button type="button" class="ec-mini" data-pseudo="${esc(e.id)}"
                        data-pseudo-actuel="${esc(e.login || '')}"
                        data-prenom="${esc(e.prenom)}"
                        title="Changer l'identifiant avec lequel il se connecte. Son code et son travail ne changent pas."
                        >Changer son identifiant</button>
                <button type="button" class="ec-mini" data-code="${esc(e.id)}"
                        data-prenom="${esc(e.prenom)}"
                        data-code-actuel="${esc(e.code || '')}"
                        title="Changer son code : en accepter un tiré au hasard, ou écrire le vôtre. L'ancien billet ne vaudra plus rien."
                        >Changer son code</button>
                <button type="button" class="ec-mini" data-ecarter="${esc(e.id)}"
                        data-etat="${e.ecarte ? '1' : '0'}"
                        title="${e.ecarte ? 'Le laisser revenir' : 'Il ne pourra plus se rattacher'}"
                        >${e.ecarte ? 'Le laisser revenir' : 'Le mettre de côté'}</button>
                <button type="button" class="ec-mini ec-mini--rouge" data-retirer="${esc(e.id)}"
                        data-prenom="${esc(e.prenom)}"
                        title="Le retirer, avec tout son travail">Le retirer de la classe</button>
                <span class="ec-temps-majore" role="group" aria-label="Temps majoré de ${esc(e.prenom)}"
                      title="Pour les QCM chronométrés.\n\nLe temps de chaque question est allongé pour cet élève seul (33 % : le tiers-temps des examens). Rien ne le distingue à l'écran, et la raison n'est gardée nulle part.">
                    Temps majoré +
                    <input type="number" inputmode="numeric" min="0" max="300" step="1"
                           value="${/^\d+$/.test(e.tempsMajore || '') ? esc(e.tempsMajore) : '0'}"
                           ${e.tempsMajore === 'sans' ? 'disabled' : ''}
                           data-temps-majore="${esc(e.id)}" aria-label="Pour-cent de temps en plus pour ${esc(e.prenom)}"> %
                    <label class="ec-temps-sans"><input type="checkbox" data-temps-sans="${esc(e.id)}"
                           ${e.tempsMajore === 'sans' ? 'checked' : ''}> sans chrono</label>
                    <small class="ec-temps-aide">tiers-temps : 33</small>
                </span>
            </div>
        </td></tr>` : ''}`).join('')}
        </tbody>
    </table></div>` : '')
    + (sans.length ? `
    <h3 class="ec-h3">Entrés par le code de la classe <span class="ec-note">(${sans.length})</span></h3>
    <p class="ec-note ec-note--bloc">Ils travaillent déjà, mais n'ont pas de billet.
       Collez votre liste : ceux dont le prénom correspond seront <b>rattachés à leur
       travail</b> au lieu d'être recréés à côté.</p>
    <div class="ec-puces">
        ${sans.map(e => `<span class="ec-puce">${esc(e.prenom)}</span>`).join('')}
    </div>` : '')
    + reglagesClasseHtml();
}

/**
 * LES RÉGLAGES DE LA CLASSE, avec la classe.
 *
 * Rémy : « il y a deux choses, la classe (liste + paramètres), la liste des
 * séances attitrées et la séance en cours ».
 *
 * Renommer, vider, supprimer ne sont PAS des gestes de séance : ils portent sur
 * la classe elle-même, et ils vivaient pourtant au fond de l'onglet qui pilote
 * l'heure en cours. On les remet là où on les cherche — avec la liste des
 * élèves, c'est-à-dire avec la classe.
 */
function reglagesClasseHtml() {
    return `
    <section class="ec-bloc ec-bloc--reglages">
        <h3 class="ec-h3">Réglages de la classe</h3>
        <div class="ec-outils">
            <button type="button" class="ec-bouton ec-bouton--doux" data-renommer>Renommer</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-vider>Vider la liste</button>
            <button type="button" class="ec-bouton ec-bouton--rouge" data-supprimer>Supprimer la classe</button>
        </div>
        <p class="ec-note ec-note--bloc">Vider et supprimer emportent le travail des élèves,
           et c'est sans retour : on vous demandera d'écrire <b>EFFACER</b>.</p>
    </section>`;
}


/**
 * L'APERÇU : ce qui va se passer, avant que quoi que ce soit soit écrit.
 *
 * C'est la pièce la plus importante de tout l'écran. Coller trente élèves est
 * un geste qu'on fait une fois par an, en cinq secondes, et dont on ne peut pas
 * revenir. Le professeur doit voir, ligne par ligne, ce que le logiciel a
 * compris — et pouvoir dire non.
 */
function apercuHtml() {
    const a = vue.apercu;
    const COULEUR = {
        nouveau: 'ec-sort--neuf', connu: 'ec-sort--connu', rattache: 'ec-sort--rattache',
        deplace: 'ec-sort--deplace', homonyme: 'ec-sort--attention', refuse: 'ec-sort--refus'
    };
    const compte = {};
    a.lignes.forEach(l => { compte[l.sort] = (compte[l.sort] || 0) + 1; });
    const resume = Object.entries({
        nouveau: 'nouveau(x)', rattache: 'rattaché(s) à leur travail',
        deplace: 'déplacé(s) d\'une autre classe', connu: 'déjà là',
        homonyme: 'homonyme(s), ignoré(s)', refuse: 'refusé(s)'
    }).filter(([k]) => compte[k]).map(([k, mot]) => `${compte[k]} ${mot}`).join(' · ');

    return `
    <div class="ec-apercu">
        <h3 class="ec-h3">Voici ce qui va se passer</h3>
        <p class="ec-note ec-note--bloc"><b>Rien n'est encore enregistré.</b> ${esc(resume)}.</p>
        <div class="ec-table-cadre"><table class="ec-table">
            <thead><tr><th>Élève</th><th>Identifiant</th><th>Code</th><th>Ce qui se passera</th></tr></thead>
            <tbody>
            ${a.lignes.map(l => `
            <tr class="${COULEUR[l.sort] || ''}">
                <td><b>${esc(l.nom)}</b></td>
                <td><code>${esc(l.login)}</code></td>
                <td>${l.code
                    ? `<span class="ec-code ec-code--petit">${esc(l.code)}</span>`
                    : '<span class="ec-note">tiré au sort</span>'}</td>
                <td class="ec-note">${esc(l.dit)}</td>
            </tr>`).join('')}
            </tbody>
        </table></div>
        ${a.ignorees && a.ignorees.length ? `
        <p class="ec-note ec-note--bloc"><b>Lignes non comprises</b>, laissées de côté :
           ${a.ignorees.map(x => `<code>${esc(x)}</code>`).join(' ')}</p>` : ''}
        <div class="ec-outils">
            <button type="button" class="ec-bouton" data-confirmer-import>
                Confirmer — ${a.lignes.length} élève(s)
            </button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-annuler-apercu>
                Revenir en arrière
            </button>
        </div>
    </div>`;
}

// --- Piloter la séance, DEPUIS LE DIRECT ------------------------------------
//
// Rémy : « je pense que dans le direct, c'est là qu'il faut gérer la séance,
// pouvoir mettre en pause, envoyer un message commun », puis : « oui, tout dans
// le direct ».
//
// IL Y AVAIT DEUX ÉCRANS POUR LE MÊME INSTANT, et c'était le défaut. On
// regardait « Le direct » pour voir qui bloque, et il fallait changer d'onglet
// pour agir — en perdant de vue précisément ce qui avait fait agir. L'onglet
// « En cours » a donc disparu : ses commandes sont ici, au-dessus des élèves,
// et « imposer la séance » est parti dans « Les séances », qui parle de séances.
//
// CE QUI EST TOUJOURS VISIBLE EST CE QU'ON FAIT EN COURS D'HEURE : la pause, le
// chrono, le mot à la classe. Le reste — la consigne au tableau, le bac à
// sable, dispenser toute la classe d'un exercice — se replie : ce sont des
// gestes de début ou de fin d'heure, et les laisser ouverts repousserait les
// élèves sous la ligne de flottaison.

/**
 * CE QU'IL RESTE AU CHRONO, EN SECONDES.
 *
 * On lit l'heure du SERVEUR (`vue.direct.maintenant`) et non celle du poste :
 * c'est la même horloge que celle des élèves, et deux horloges pour un seul
 * compte à rebours finissent toujours par afficher deux nombres différents —
 * le professeur dirait « encore trente secondes » à une classe qui en voit dix.
 */
function resteDuChrono(ch) {
    if (!ch || !ch.finAt) return 0;
    // L'HEURE DU SERVEUR, MAIS QUI AVANCE. `vue.direct.maintenant` est datée du
    // dernier battement, c'est-à-dire d'il y a zéro à dix secondes : elle suffit
    // pour afficher un nombre, pas pour décider que le chrono est FINI. Le
    // tic-tac, lui, lit l'heure du poste corrigée de `decalageHorloge` — la même
    // heure serveur, à la seconde près.
    //
    // LES DEUX DOIVENT DIRE LA MÊME CHOSE, sans quoi le tic-tac voit zéro,
    // demande à la barre de reprendre sa forme, et la barre — qui lit l'autre
    // horloge — répond qu'il reste trois secondes et ne change rien. La
    // correction ne corrigerait alors rien du tout une fois sur deux.
    const maintenant = Math.floor(Date.now() / 1000) + decalageHorloge;
    return Math.max(0, ch.finAt - maintenant);
}

/**
 * UN CHRONO QUI EXISTE N'EST PAS UN CHRONO QUI TOURNE.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * RÉMY : « quand j'ai mis un compte à rebours et qu'il arrive à zéro, pour le
 * groupe d'après je ne peux plus mettre de compte à rebours ».
 *
 * LA CAUSE TIENT DANS UN POINT D'EXCLAMATION. La barre lisait `!!(ch &&
 * ch.finAt)` — « le serveur connaît une date de fin » —, ce qui reste VRAI
 * pour toujours une fois le chrono terminé : le serveur garde la date, elle
 * passe simplement dans le passé. Le cadre restait donc figé sur « 00:00 /
 * Arrêter », et le champ des minutes avec le bouton « Lancer » ne revenait
 * jamais. Le professeur n'avait aucun moyen d'en relancer un pour le groupe
 * suivant — sauf à deviner qu'il fallait d'abord cliquer « Arrêter » sur un
 * chrono déjà fini, ce qui ne se devine pas.
 *
 * LA QUESTION N'EST DONC PAS « y a-t-il un chrono » MAIS « RESTE-T-IL DU
 * TEMPS ». `resteDuChrono` la posait déjà, et rendait bien 0 : elle n'était
 * simplement lue nulle part pour décider de la FORME de la barre.
 */
function chronoQuiTourne(ch) {
    return !!(ch && ch.finAt) && resteDuChrono(ch) > 0;
}

/**
 * LA BARRE DE PILOTAGE — une rangée toujours là, puis de VRAIS onglets.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, troisième passe : « dans le direct, je voulais des onglets aussi et la
 * liste fait parti d'un onglet, là ce sont des boutons qui ouvrent ou ferment
 * pas terrible ca fait un peu désorganié ».
 *
 * CE QUE LES PASTILLES DÉPLIANTES FAISAIENT DE TRAVERS. Celle qu'on ouvrait
 * prenait toute la largeur et poussait les six autres sur la ligne suivante :
 * la rangée changeait de forme à chaque clic, et l'on cherchait des yeux
 * l'outil qu'on venait d'ouvrir. Un onglet, lui, ne bouge pas — c'est le
 * PANNEAU, dessous, qui change, et toujours au même endroit.
 *
 * CE QUI RESTE HORS DES ONGLETS : la pause et le mot à la classe. Ce sont les
 * deux gestes qu'on fait sans y penser, et les replier coûterait un clic à
 * chaque fois.
 *
 * AUCUN ONGLET OUVERT AU DÉPART, et c'est voulu : la barre fait alors deux
 * lignes au-dessus de la liste des élèves, qui est ce qu'on vient regarder.
 * Un second clic sur l'onglet ouvert le referme.
 *
 * UN ONGLET FERMÉ DIT CE QU'IL FAIT : le compte à rebours porte son temps,
 * la calculatrice son « accordée », le bac son « ouvert ». Replier ne doit
 * jamais cacher ce qui AGIT sur la classe.
 */
// ILS SE NOMMENT, SANS IMAGE. Neuf onglets portaient chacun son pictogramme,
// de neuf couleurs : c'est ce qui faisait de la barre une rangée de boutons
// disparates. Rémy, capture à l'appui : « Qqch me dérange ». Le nom suffit, et
// l'état — « · fermée », « · en cours » — reste en ambre à côté de lui.
const OUTILS_DE_LHEURE = [
    // LE NOM EST CELUI DE LA QUESTION QU'IL SE POSE, PAS CELUI DU RÉGLAGE.
    //
    // RÉMY, alors que l'outil existait déjà et qu'il l'avait lui-même demandé :
    // « je ne sais pas comment on fait pour que les élèves ne se connectent pas
    // à la maison avec leur compte ». Il cherchait « la maison » et lisait
    // « Hors séance » — le nom du DRAPEAU en base, pas celui du geste. Un
    // réglage qu'on ne retrouve pas n'existe pas.
    //
    // ET SON ÉTAT SE LIT DANS LES DEUX SENS, contrairement aux autres onglets :
    // ici, « ouvert » est la réponse qui le gêne, et c'est le défaut. Ne
    // marquer que « fermé » laissait la porte grande ouverte sans un mot.
    { cle: 'maison',
      titre: (info, ch, enCours, defiCourt) => `À la maison${info.hors_seance
                ? ' <b class="ec-pilote-outil-vif">· fermée</b>'
                : ' <b class="ec-pilote-outil-vif">· ouverte</b>'}`,
      corps: outilMaison },
    // LES JEUX DE CLASSE, DERRIÈRE UN SEUL ONGLET. Rémy, 14 décembre : « la
    // partie direct prof a maintenant plein de jeux collaboratifs, vifs, etc.,
    // on pourrait même regrouper un peu ? », puis, entre deux maquettes : « B ».
    // Cinq onglets (défi, plateau, karts, Star Multi, jeux vifs) et trois jeux
    // cachés derrière le dernier deviennent UNE galerie de cartes, chacune
    // avec sa photo ; une carte ouvre le panneau du jeu, inchangé, avec
    // « ← Tous les jeux ». CE QUI TOURNE SE LIT SUR L'ONGLET : on ne cherche
    // pas dans sept cartes laquelle est en cours. Voir `JEUX_DE_CLASSE`.
    { cle: 'jeux',
      titre: (info, ch, enCours, defiCourt) => `Jeux de classe${jeuQuiTourne(defiCourt)
                ? ` <b class="ec-pilote-outil-vif">· ${jeuQuiTourne(defiCourt)}</b>` : ''}`,
      corps: outilJeuxDeClasse },
    // LA LIGUE DE LA CLASSE. Rémy : « je sens que les élèves adorent
    // s'affronter, je pense qu'il faut creuser là bas ». UN ONGLET À ELLE, ET
    // NON UNE CARTE DE LA GALERIE : les jeux de classe se lancent et
    // s'arrêtent, tout le monde ensemble ; la ligue s'OUVRE pour des semaines,
    // et les élèves s'y défient quand ils veulent. Le panneau se monte seul
    // (`ui/ligueProfUI.js`), voir `reposerLaLigue`.
    { cle: 'ligue',
      titre: () => titreDeLOnglet(classeDuDefi()),
      corps: outilLigue },
    { cle: 'chrono',
      titre: (info, ch, enCours, defiCourt) => `Compte à rebours${enCours
                ? ` <b class="ec-pilote-outil-vif ec-chrono-reste">${enMinutes(resteDuChrono(ch))}</b>`
                : ''}`,
      corps: outilChrono },
    { cle: 'calc',
      titre: (info, ch, enCours, defiCourt) => `Calculatrice${(vue.reglages || []).some(x => x.mode === 'calculatrice')
                ? ' <b class="ec-pilote-outil-vif">· accordée</b>' : ''}`,
      corps: outilCalc },
    { cle: 'bac',
      titre: (info, ch, enCours, defiCourt) => `Bac à sable${bacDeLaClasse()
                ? '' : ' <b class="ec-pilote-outil-vif">· ouvert</b>'}`,
      corps: outilBac },
    { cle: 'liste',
      titre: (info, ch, enCours, defiCourt) => `La liste${(vue.liste && vue.liste.eleves)
                ? ` <b class="ec-pilote-outil-vif">· ${vue.liste.eleves.length}</b>` : ''}`,
      corps: outilListe },
    { cle: 'tableau',
      titre: (info, ch, enCours, defiCourt) => `Le mot au tableau · dispenses${info.notice
                ? ' <b class="ec-pilote-outil-vif">· affiché</b>' : ''}`,
      corps: outilTableau }
];

/**
 * LES SEPT JEUX DE LA GALERIE, dans l'ordre où l'on y pense : celui qui se
 * classe, ceux qui se jouent en équipes, puis les trois jeux vifs.
 *
 * `outil` est la clé du panneau qu'ouvre la carte — l'ANCIEN nom de l'onglet,
 * gardé tel quel : `vue.outil`, les sondes et le battement le connaissent
 * déjà, et un panneau qu'on ouvre ne change pas de nom parce qu'on l'a rangé.
 * Les trois jeux vifs partagent un panneau ; `vif` y présélectionne le jeu.
 */
const JEUX_DE_CLASSE = [
    { outil: 'defi', nom: 'Défi de la classe', dit: 'Points, duels à la suisse ou en arbre, ou tous ensemble', genre: 'Classement', photo: 'classe-defi' },
    { outil: 'plateau', nom: 'Le plateau', dit: 'Par équipes, on se retrouve sur le bon nombre', genre: 'Équipes', photo: 'classe-plateau' },
    { outil: 'kart', nom: 'MultiKart', dit: 'La course : chaque bonne réponse accélère', genre: 'Course', photo: 'calc-multikart' },
    { outil: 'star', nom: 'Star Multi', dit: 'Deux escadrons, une mission en calcul', genre: 'Équipes', photo: 'calc-star-multi' },
    // LE SPRINT DE RÉMY. « qu'on puisse courir en groupe et qu'on voie les joueurs ».
    { outil: 'sprint', nom: 'Sprint numérique', dit: 'Les mêmes calculs pour tous : le premier à l\'arrivée gagne', genre: 'Course', photo: 'calc-sprint-numerique' },
    // MICRO MATH. Rémy : « on peut jouer façon jeu de plateau comme le kart ? ».
    { outil: 'micro', nom: 'Micro Math', dit: 'Petites voitures vues de dessus, chacun son calcul', genre: 'Course', photo: 'calc-micro-math' },
    // LE MOT SECRET. Rémy : « tu peux le rajouter aussi dans le direct pour que je puisse tester ».
    // « secret » ET NON « mot » : le bandeau a déjà un panneau `mot` (« ✉ Un mot à
    // tous »), et le clic y ouvrait ce jeu. Au serveur, le jeu s'appelle bien « mot ».
    { outil: 'secret', nom: 'Le mot secret', dit: 'Trois cadenas, cinquante pages à énigmes : chacun cherche, à son rythme', genre: 'Énigme', photo: 'logi-mot-secret' },
    { outil: 'vifs', vif: 'chat', nom: 'Le chat perché', dit: 'On n\'est sauvé que sur un bon nombre', genre: 'Jeu vif', photo: 'classe-chat' },
    { outil: 'vifs', vif: 'ruee', nom: 'La ruée', dit: 'On ramasse les bons, on évite les autres', genre: 'Jeu vif', photo: 'classe-ruee' },
    { outil: 'vifs', vif: 'pluie', nom: 'La pluie', dit: 'On attrape les bons qui tombent', genre: 'Jeu vif', photo: 'classe-pluie' },
    // LA LIGUE REJOINT LA GALERIE (remarque 231). Rémy : « tu peux peut-être
    // inclure la ligue ». Elle n'est pas un jeu qu'on lance et qu'on arrête
    // ensemble — elle s'OUVRE pour des semaines —, mais c'est là qu'on la
    // cherche : avec les autres jeux de la classe. Elle n'a pas de photo de
    // partie ; sa carte porte son emblème.
    { outil: 'ligue', nom: 'La Ligue', dit: 'Des duels quand on veut, pendant des semaines', genre: 'Championnat', embleme: '🏆' }
];

/** Le jeu qui tourne en ce moment, dit en trois mots, ou ''. */
function jeuQuiTourne(defiCourt) {
    if (defiCourt) return 'défi en cours';
    if (jeuDeLaClasse('plateau')) return 'plateau en jeu';
    if (jeuDeLaClasse('kart')) return 'MultiKart en course';
    if (jeuDeLaClasse('star')) return 'Star Multi en mission';
    if (jeuDeLaClasse('sprint')) return 'Sprint en course';
    if (jeuDeLaClasse('micro')) return 'Micro Math en course';
    if (jeuDeLaClasse('mot')) return 'mot secret en jeu';
    return '';
}

/** Ce que la carte d'un jeu porte comme état, quand c'est lui qui tourne. */
function etatDeLaCarte(j, defiCourt) {
    if (j.outil === 'defi' && defiCourt) return 'en cours';
    if (j.outil === 'plateau' && jeuDeLaClasse('plateau')) return 'en jeu';
    if (j.outil === 'kart' && jeuDeLaClasse('kart')) return 'en course';
    if (j.outil === 'star' && jeuDeLaClasse('star')) return 'en mission';
    if (j.outil === 'sprint' && jeuDeLaClasse('sprint')) return 'en course';
    if (j.outil === 'micro' && jeuDeLaClasse('micro')) return 'en course';
    if (j.outil === 'secret' && jeuDeLaClasse('mot')) return 'en jeu';
    return '';
}

/** La Ligue — une case vide, que `reposerLaLigue` fait remplir par ligueProfUI.js. */
function outilLigue() {
    return '<div class="ligue-prof-case-panneau" data-ligue-prof></div>';
}

/** LA GALERIE : une carte par jeu, sa photo, une ligne, son genre. */
function outilJeuxDeClasse(info, ch, enCours, defiCourt) {
    return `<p class="gjc-dit">Tout le monde joue en même temps, chacun sur son appareil ;
            l'écran du tableau montre la partie.</p>
        <div class="gjc-galerie">${JEUX_DE_CLASSE.map(j => {
            const etat = etatDeLaCarte(j, defiCourt);
            return `<button type="button" class="gjc-carte${etat ? ' gjc-carte--tourne' : ''}"
                    data-outil="${j.outil}"${j.vif ? ` data-vif-choix="${j.vif}"` : ''}>
                ${j.photo ? `<img src="img/jeux/${j.photo}.jpg" alt="" loading="lazy" width="320" height="180">`
                    : `<span class="gjc-embleme" aria-hidden="true">${j.embleme || '🎮'}</span>`}
                <span class="gjc-nom">${esc(j.nom)}</span>
                <span class="gjc-ligne">${esc(j.dit)}</span>
                <span class="gjc-genre">${etat ? `· ${etat}` : esc(j.genre)}</span>
            </button>`;
        }).join('')}</div>`;
}

/** UN JEU OUVERT DEPUIS LA GALERIE : son panneau habituel, et le chemin du retour. */
function panneauDUnJeu(outil, info, ch, enCours, defiCourt) {
    const corps = { defi: outilDefi, plateau: outilPlateau, kart: outilKart, star: outilStar, sprint: outilSprint, micro: outilMicro, secret: outilMotSecret, vifs: outilJeuxVifs, ligue: outilLigue }[outil];
    return `<button type="button" class="gjc-retour" data-outil="jeux">← Tous les jeux</button>`
        + (corps ? corps(info, ch, enCours, defiCourt) : '');
}

// ── LE DIRECT SIMPLIFIÉ (refonte 2, remarque 208) ─────────────────────────
//
// RÉMY : « il faut changer cette interface vieille et surchargé. Je veux du
// très simple, ergonomique », puis, sur la maquette retenue : « on fait
// disparaitre les doublons, sauf le pdf ».
//
// MESURÉ AVANT (tools/tmp/directAvant.mjs, une classe de six) : 37 boutons à
// l'écran à 1440 px ; à 390 px, le premier élève à 1 228 px du haut, sous le
// bord. Neuf onglets d'outils, deux interrupteurs, un champ, la pause, tous
// au même poids.
//
// CE QUI RESTE SOUS LA MAIN : quatre gestes dans un bandeau (la pause, un mot
// à tous, les jeux de classe, les outils), et UNE LIGNE DE PASTILLES qui dit
// l'état de la classe — chacune s'ouvre d'un clic. Les neuf outils sont dans
// « Outils ▾ » ; ce qui tourne (un compte à rebours, un jeu) a sa pastille.
//
// LES CROCHETS N'ONT PAS BOUGÉ (`data-outil`, `data-pause`, `data-pause-classe`,
// `data-mot-classe`, `#ec-mot`, `data-tout-ouvrir`, `.ec-pilote-onglet`) : ce
// sont les mêmes gestes, rangés autrement, et les sondes les connaissent.

/** Les deux panneaux qui n'étaient pas des onglets : le mot à tous, les étapes. */
const PANNEAUX_DU_BANDEAU = {
    mot: {
        titre: 'Un mot à toute la classe',
        corps: () => `<div class="ec-pilote-mot">
                <input type="text" id="ec-mot" class="ec-champ" maxlength="500"
                       placeholder="Un mot à toute la classe…"
                       aria-label="Un mot à toute la classe"
                       data-valide-sur-entree="data-mot-classe">
                <button type="button" class="ec-pilote-btn ec-pilote-btn--plein" data-mot-classe>Envoyer</button>
            </div>
            <p class="ec-note">Il s'affiche chez chacun, par-dessus son travail. Pour un seul élève :
                cliquez sur son nom.</p>`
    },
    etapes: {
        titre: 'Les étapes de la séance',
        corps: (info) => `<p class="ec-note">D'ordinaire, il faut réussir une étape pour ouvrir
                la suivante. Ouvertes, elles le sont toutes, puis se referment seules.</p>
            <div class="ec-pilote-etats">${boutonToutOuvrir(info)}</div>`
    }
};

/** Ce que la plupart font, quand rien n'est imposé — ou ''. */
function quoiFontIls() {
    const e = ((vue.direct && vue.direct.eleves) || []).find(x => x.avancement && x.avancement.pathName);
    return e ? e.avancement.pathName : '';
}

/**
 * « AUCUNE SÉANCE EN DIRECT », DIT EN CLAIR, ET DE QUOI LA METTRE.
 *
 * RÉMY, 17 décembre : « TRUC HYPER GRAVE. J'ai mis une séance en direct
 * pourtant l'élève a eu ce message » — « C'est fermé pour le moment ». La
 * maison était fermée et AUCUNE séance n'était imposée : « Donner à une
 * classe » rend une séance visible, il ne l'impose pas. Et ce bandeau, depuis
 * la v1445, disait « Ils font : Ordre - Graduation » — ce qui se lisait comme
 * « c'est en cours ». Il avait remplacé « Aucune séance imposée » : c'est moi
 * qui avais retiré l'avertissement.
 *
 * Le bouton impose la séance sur laquelle travaillent les élèves en ligne
 * (la plus suivie), au même chemin que « Mettre en cours » des séances.
 */
function boutonMettreEnDirect() {
    const g = colonnesDeLaGrille((vue.direct && vue.direct.eleves) || [], null);
    const nom = g.pathName || quoiFontIls();
    // L'IDENTIFIANT À IMPOSER EST CELUI DE « LES SÉANCES », PAS CELUI DU RUN :
    // celui que porte l'avancement de l'élève est la copie qu'il a reçue, et le
    // serveur répond « Parcours introuvable » (mesuré, sondeMaisonSansSeance).
    // On la retrouve par l'identifiant, sinon par le nom ; sinon, l'onglet.
    const liste = (vue.seances && vue.seances.seances) || [];
    const s = liste.find(x => x.pathId === g.pathId) || (nom ? liste.find(x => x.nom === nom) : null);
    return s
        ? `<button type="button" class="dir-geste dir-geste--direct" data-mettre-en-cours="${esc(s.pathId)}"
            data-nom="${esc(s.nom)}" title="Elle s'ouvre toute seule chez les élèves, même maison fermée, jusqu'à demain matin."
            >▶ Mettre « ${esc(s.nom)} » en direct</button>`
        : `<button type="button" class="dir-geste dir-geste--direct" data-onglet="seances"
            >▶ Choisir la séance à mettre en direct</button>`;
}

/**
 * LA PORTE FERMÉE SANS SÉANCE IMPOSÉE : les élèves ne voient QUE « C'est fermé
 * pour le moment ». Cela se dit en rouge, au-dessus de tout.
 */
function alerteMaisonSansSeance(info) {
    if (!info.hors_seance || info.impose_path_id) return '';
    return `<p class="dir-alerte-fermee" role="alert"><b>Vos élèves voient « C'est fermé pour le moment ».</b>
        La maison est fermée et aucune séance n'est en direct : mettez-en une en direct, ou ouvrez la maison (Outils ▾).</p>`;
}

/** Le nom de la séance, en tête du bandeau. */
function nomDeLaSeanceEnCours(info) {
    if (!info.impose_path_id) return '';
    const s = vue.seances && (vue.seances.seances || []).find(x => x.pathId === info.impose_path_id);
    return s ? s.nom : 'Séance imposée';
}

/**
 * LES PASTILLES D'ÉTAT : ce qui est vrai de la classe en ce moment, en mots, et
 * de quoi le changer d'un clic. Le catalogue se bascule sur place ; les autres
 * ouvrent leur panneau. Rémy, devant la maquette : « on comprend ».
 *
 * SEULEMENT CE QUI SORT DE L'ORDINAIRE. « Maison ouverte, Catalogue ouvert,
 * Bac à sable ouvert, Étapes dans l'ordre » s'affichaient à chaque heure de
 * cours pour dire « rien de spécial » : du bruit, 95 % du temps. Rémy, devant
 * cette critique : « je suis d'accord mais il faut qu'elle soit accessible ».
 * D'où les deux moitiés : ici, une pastille n'apparaît que quand l'état est
 * inhabituel (maison fermée, catalogue fermé, étapes ouvertes, chrono…) ;
 * et CHAQUE état, ordinaire ou non, se lit et se change dans « Outils ▾ »
 * (`etatsDuMenu`), qui dit toujours « · ouverte » ou « · fermée ».
 */
function pastillesDEtat(info, ch, enCours, defiCourt, ouvert) {
    const marque = (cle) => (cle === ouvert ? ' dir-etat--ouvert' : '');
    const p = [];
    if (info.hors_seance) {
        p.push(`<button type="button" class="dir-etat dir-etat--ferme${marque('maison')}"
            data-outil="maison" title="Ils ne peuvent pas travailler chez eux, en dehors de la séance."
            >🏠 Maison fermée</button>`);
    }
    if (info.locked) {
        p.push(`<button type="button" class="dir-etat dir-etat--ferme"
            data-pause="0" aria-pressed="true"
            title="Fermé : ils ne voient que ce que vous leur donnez. Un clic le rouvre."
            >📚 Catalogue fermé</button>`);
    }
    if (bacDeLaClasse()) {
        p.push(`<button type="button" class="dir-etat dir-etat--ferme${marque('bac')}"
            data-outil="bac" title="Les jeux libres, quand ils ont fini"
            >🧸 Bac à sable fermé</button>`);
    }
    if (toutEstOuvert(info)) {
        const fin = new Date(info.toutOuvertJusqua * 1000);
        p.push(`<button type="button" class="dir-etat dir-etat--vif${marque('etapes')}" data-outil="etapes"
            >🔓 Étapes ouvertes jusqu'à ${fin.getHours()} h ${String(fin.getMinutes()).padStart(2, '0')}</button>`);
    }
    if ((vue.reglages || []).some(x => x.mode === 'calculatrice')) {
        p.push(`<button type="button" class="dir-etat dir-etat--vif${marque('calc')}" data-outil="calc"
            >🧮 Calculatrice accordée</button>`);
    }
    if (info.notice) {
        p.push(`<button type="button" class="dir-etat dir-etat--vif${marque('tableau')}" data-outil="tableau"
            >📋 Mot au tableau affiché</button>`);
    }
    // CE QUI TOURNE : on le surveille, donc il se voit sans rien ouvrir.
    if (enCours) {
        p.push(`<button type="button" class="dir-etat dir-etat--tourne${marque('chrono')}" data-outil="chrono"
            >⏱ <b class="ec-chrono-reste">${enMinutes(resteDuChrono(ch))}</b></button>`);
    }
    const jeu = jeuQuiTourne(defiCourt);
    if (jeu) {
        const j = JEUX_DE_CLASSE.find(x => etatDeLaCarte(x, defiCourt));
        p.push(`<button type="button" class="dir-etat dir-etat--tourne${marque(j ? j.outil : 'jeux')}"
            data-outil="${j ? j.outil : 'jeux'}">🎮 ${esc(jeu)}</button>`);
    }
    // RIEN D'INHABITUEL, RIEN À LIRE : pas même une rangée vide.
    return p.length
        ? `<div class="dir-etats" role="group" aria-label="Ce qui sort de l'ordinaire">${p.join('')}</div>`
        : '';
}

/**
 * LES DEUX ÉTATS QUI N'AVAIENT PAS D'ENTRÉE DANS « OUTILS » : le catalogue (un
 * interrupteur, pas un panneau) et l'ordre des étapes. Depuis que leurs
 * pastilles se taisent quand tout est ordinaire, c'est ici qu'on les trouve —
 * toujours, et avec leur état écrit.
 */
function gestesDuTelephone(onglet) {
    // AU TÉLÉPHONE, LE BANDEAU N'A QUE « PAUSE » ET « OUTILS » : le mot à tous
    // et les jeux de classe passent en tête du menu. Ces deux entrées ne se
    // montrent qu'à cette largeur — ailleurs, elles sont déjà dans le bandeau.
    return `<button type="button" class="ec-pilote-onglet dir-menu-tel${onglet === 'mot' ? ' ec-pilote-onglet--actif' : ''}"
            role="menuitem" data-outil="mot">✉ Un mot à tous</button>
        <button type="button" class="ec-pilote-onglet dir-menu-tel${onglet === 'jeux' ? ' ec-pilote-onglet--actif' : ''}"
            role="menuitem" data-outil="jeux">🎮 Jeux de classe</button>`;
}

function etatsDuMenu(info, onglet) {
    const vif = (t) => ` <b class="ec-pilote-outil-vif">· ${t}</b>`;
    return `<button type="button" class="ec-pilote-onglet" role="menuitem"
            data-pause="${info.locked ? '0' : '1'}" aria-pressed="${info.locked ? 'true' : 'false'}"
            title="${info.locked
                ? 'Fermé : ils ne voient que ce que vous leur donnez. Un clic le rouvre.'
                : 'Ouvert : ils voient tout le catalogue. Un clic le ferme.'}"
            >Le catalogue${vif(info.locked ? 'fermé' : 'ouvert')}</button>
        <button type="button" class="ec-pilote-onglet${onglet === 'etapes' ? ' ec-pilote-onglet--actif' : ''}"
            role="menuitem" data-outil="etapes"
            >Les étapes${vif(toutEstOuvert(info) ? 'toutes ouvertes' : 'dans l\'ordre')}</button>`;
}

function barrePiloteHtml() {
    const info = (vue.liste && vue.liste.classe) || {};
    const ch = vue.direct && vue.direct.chrono;
    const enCours = chronoQuiTourne(ch);
    const defiCourt = !!(vue.direct && vue.direct.defi && !vue.direct.defi.fini);
    // CE QUI TOURNE DÉJÀ S'OUVRE TOUT SEUL : un défi lancé ou un chrono qui
    // court sont des choses qu'on surveille, pas qu'on range. `''` veut dire
    // « refermé exprès » (la croix du panneau), et ne rouvre rien.
    const ouvert = vue.outil !== undefined && vue.outil !== null
        ? vue.outil
        : (defiCourt ? 'defi' : (enCours ? 'chrono' : null));
    // UN JEU OUVERT DEPUIS LA GALERIE garde « Jeux de classe » allumé : c'est
    // sous lui qu'on l'a trouvé.
    const onglet = JEUX_DE_CLASSE.some(j => j.outil === ouvert) ? 'jeux' : ouvert;
    const lOutil = OUTILS_DE_LHEURE.find(o => o.cle === onglet) || null;
    const enPlus = PANNEAUX_DU_BANDEAU[onglet] || null;
    const p = vue.direct && vue.direct.pause;
    const enPause = !!(p && p.mot);
    const seance = nomDeLaSeanceEnCours(info);
    // LES OUTILS DU MENU, SAUF LES JEUX (ils ont leur bouton) : la clé de
    // chacun est celle de son ancien onglet, et il garde sa classe
    // `ec-pilote-onglet` — les sondes l'ouvrent par là.
    const menu = OUTILS_DE_LHEURE.filter(o => o.cle !== 'jeux').map(o => `<button type="button"
            class="ec-pilote-onglet${o.cle === onglet ? ' ec-pilote-onglet--actif' : ''}" role="menuitem"
            data-outil="${o.cle}">${o.titre(info, ch, enCours, defiCourt)}</button>`).join('');
    const titrePanneau = enPlus ? enPlus.titre
        : (lOutil ? lOutil.titre(info, ch, enCours, defiCourt).replace(/<[^>]*>/g, '').replace(/\s*·.*$/, '') : '');
    return `
    <!-- L'attribut data-forme dit ce qui, dans cette barre, changerait sa
         STRUCTURE. Le battement s'en sert pour savoir s'il doit la refaire —
         sinon il la laisse tranquille, avec le message qu'on est en train d'y
         écrire. (Pas de guillemet oblique dans ce commentaire : il est DANS un
         gabarit, et le premier qu'on y pose ferme le gabarit.) -->
    <div class="ec-pilote" data-forme="${esc(signatureDuPilote())}">
        <div class="dir-bande">
            <div class="dir-bande-quoi">
                <span class="dir-bande-seance">${seance ? esc(seance) : 'Aucune séance en direct'}</span>
                ${seance ? `<span class="dir-bande-note">${esc(jusquaDit())}</span>`
                    : (quoiFontIls() ? `<span class="dir-bande-note">Ils travaillent sur « ${esc(quoiFontIls())} », sans qu'elle soit imposée.</span>` : '')}
                ${!seance && programmeDe(info) ? `<span class="dir-bande-note dir-programme">${direLeProgramme(programmeDe(info))}</span>` : ''}
            </div>
            ${seance ? '' : boutonMettreEnDirect()}
            <div class="dir-bande-gestes">
                ${basculeDeSceneHtml()}
                <button type="button" class="dir-geste dir-geste--pause${enPause ? ' ec-pilote-btn--actif' : ''}"
                        data-pause-classe="${enPause ? '0' : '1'}"
                        title="L'écran de chaque élève se couvre, et son travail reste dessous.">
                    ${enPause ? '▶ Rendre la main' : '⏸ Pause'}</button>
                <button type="button" class="dir-geste${onglet === 'mot' ? ' dir-geste--ouvert' : ''}"
                        data-outil="mot">✉ Un mot à tous</button>
                <button type="button" class="dir-geste ec-pilote-onglet${onglet === 'jeux' ? ' ec-pilote-onglet--actif dir-geste--ouvert' : ''}"
                        data-outil="jeux">🎮 Jeux de classe</button>
                <span class="dir-menu-hote">
                    <button type="button" class="dir-geste" data-dir-menu aria-haspopup="menu"
                            aria-expanded="false">Outils ▾</button>
                    <div class="dir-menu" role="menu" hidden>${gestesDuTelephone(onglet)}${etatsDuMenu(info, onglet)}${menu}</div>
                </span>
            </div>
        </div>
        ${alerteMaisonSansSeance(info)}
        ${pastillesDEtat(info, ch, enCours, defiCourt, onglet)}
        ${(lOutil || enPlus) ? `<div class="ec-pilote-panneau" role="region" aria-label="${esc(titrePanneau)}">
            <div class="dir-panneau-tete"><b>${esc(titrePanneau)}</b>
                <button type="button" class="dir-fermer" data-outil-fermer aria-label="Fermer ce panneau">×</button></div>
            ${enPlus ? enPlus.corps(info)
                : (onglet === 'jeux' && ouvert !== 'jeux'
                    ? panneauDUnJeu(ouvert, info, ch, enCours, defiCourt)
                    : lOutil.corps(info, ch, enCours, defiCourt))}</div>` : ''}
    </div>`;
}

/**
 * OUVRIR TOUTES LES ÉTAPES DU PARCOURS, POUR QUELQUES MINUTES — le geste de fin
 * d'heure.
 *
 * RÉMY, 27 novembre : « quand on est en direct, les élèves font leur exercice
 * et j'aimerais par exemple 10 minutes avant la fin ouvrir tous les
 * exercices ». Je l'avais compris « tout le catalogue », et le bouton
 * s'appelait « Tout ouvrir ». RÉMY, 1er décembre, après l'avoir essayé en
 * classe : « ca ne fonctionne pas chez les élèves », puis « en fait le tout
 * ouvrir ca voulait dire autoriser tous les exercices du parcours pas rouvrir
 * leur session (qui peut être à part du coup) ».
 *
 * LE BOUTON DIT DONC CE QU'IL OUVRE — « les étapes » —, pour qu'on ne le
 * prenne plus pour le contraire de « Catalogue fermé », qui reste juste
 * au-dessus avec son propre interrupteur. Il se referme de lui-même : d'où la
 * durée, et l'heure de fin écrite dessus une fois ouvert.
 */
function toutEstOuvert(info) {
    return !!(info && info.toutOuvertJusqua && info.toutOuvertJusqua * 1000 > Date.now());
}
function boutonToutOuvrir(info) {
    if (toutEstOuvert(info)) {
        const fin = new Date(info.toutOuvertJusqua * 1000);
        const heure = `${fin.getHours()} h ${String(fin.getMinutes()).padStart(2, '0')}`;
        return `<button type="button" class="ec-pilote-btn ec-bascule ec-pilote-btn--actif" data-tout-ouvrir="0"
                    aria-pressed="true"
                    title="Les étapes du parcours reprennent tout de suite leur ordre : il faut de nouveau réussir l'une pour ouvrir la suivante.">
                <i class="ec-bascule-i" aria-hidden="true"></i>Étapes ouvertes jusqu'à ${heure} · Refermer
            </button>`;
    }
    const choix = [5, 10, 15, 20, 30].map(m =>
        `<option value="${m}"${m === 10 ? ' selected' : ''}>${m} min</option>`).join('');
    return `<span class="ec-pilote-tout">
            <button type="button" class="ec-pilote-btn ec-bascule" data-tout-ouvrir="1" aria-pressed="false"
                    title="Toutes les étapes du parcours s'ouvrent aux élèves, sans attendre qu'ils aient réussi la précédente, puis se referment seules. Le catalogue, lui, ne change pas.">
                <i class="ec-bascule-i" aria-hidden="true"></i>Ouvrir toutes les étapes
            </button>
            <select id="ec-tout-minutes" class="ec-champ ec-champ--court" aria-label="Pendant combien de minutes">${choix}</select>
        </span>`;
}

/** 🏠 Hors séance — corps de l'onglet. */
function outilMaison(info, ch, enCours, defiCourt) {
    return `<!-- LA CASE DIT CE QU'ELLE FAIT, en entier.

             RÉMY : « je ne sais pas comment on fait pour que les élèves ne se
             connectent pas à la maison avec leur compte car pour l'instant on
             est en debug, et je veux des retours de ce que l'on fait en
             classe ». C'est exactement cette case — il ne l'a pas reconnue
             sous « Fermé hors séance ».

             ET LA PHRASE DIT CE QUI OUVRE LA PORTE : c'est la séance imposée,
             pas une heure ni une adresse réseau (voir hors_seance dans
             api/lib/schema.php). Sans cela, on coche et l'on croit avoir
             fermé pour toujours. -->
            <label class="ec-pilote-case">
                <input type="checkbox" data-maison${info.hors_seance ? ' checked' : ''}>
                <span>Rien à la maison : ils ne travaillent que pendant la séance</span>
            </label>
            <span class="ec-pilote-dit">C'est la séance <b>mise en cours</b> qui
               ouvre la porte. Hors de ce moment-là, l'élève qui se connecte ne
               lit que votre message.</span>
            <span class="ec-pilote-mot">
                <input type="text" id="ec-maison-mot" class="ec-champ" maxlength="300"
                       placeholder="Ce que l'élève lira quand c'est fermé…"
                       aria-label="Le message affiché hors séance"
                       value="${esc(info.hors_seance_mot || '')}"
                       data-valide-sur-entree="data-maison-mot">
                <button type="button" class="ec-pilote-btn" data-maison-mot>Enregistrer</button>
            </span>
            ${exosLibresHtml(info)}`;
}

/**
 * LES EXERCICES LAISSÉS LIBRES MALGRÉ LA PORTE FERMÉE.
 *
 * ── LA DEMANDE DE RÉMY, MOT POUR MOT ───────────────────────────────────────
 *
 * « si il est bloqué chez lui car j'empêche l'accès, je peux laisser libre qqs
 * exercices que j'aurais défini mais attention c'est la seule chose qu'il peut
 * faire, il ne peut pas aller sur son profil ou autre », et : « si j'empêche
 * l'accès pour une classe, je peux autoriser des exercices spécifiquement pour
 * cette classe ».
 *
 * ── POURQUOI CE N'EST PAS UN `<select multiple>` ───────────────────────────
 *
 * Deux cent trente-six entrées dans une liste à sélection multiple se parcourt
 * en faisant défiler, et l'on perd ce qu'on avait coché au premier clic
 * maladroit. On ajoute donc UN par UN — un menu natif, qui accepte la frappe au
 * clavier (« piz » descend sur la Pizzeria) — et ce qui est choisi reste SOUS
 * LES YEUX, en pastilles qu'on retire d'une croix. C'est la forme déjà employée
 * pour les dispenses.
 *
 * ET LA LISTE NE PARAÎT QUE SI LA PORTE EST FERMÉE : proposer de laisser libres
 * des exercices quand tout est ouvert ne veut rien dire, et ferait croire que
 * la liste RESTREINT quelque chose.
 */
function exosLibresHtml(info) {
    if (!info.hors_seance) return '';
    const choisis = (info.hors_seance_exos || []).filter(Boolean);
    const dedans = new Set(choisis);
    const reste = catalogueComplet
        .filter(e => e && e.id && !dedans.has(e.id))
        .map(e => ({ id: e.id, titre: e.title || e.id }))
        .sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
    return `<span class="ec-pilote-dit ec-pilote-dit--libres">Et malgré la porte
               fermée, <b>ces exercices-là restent ouverts</b> — c'est alors la
               seule chose que l'élève peut faire&nbsp;: ni profil, ni catalogue,
               ni bac à sable.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Exercices laissés libres">
                <select class="ec-champ" data-libre-choix aria-label="Un exercice à laisser libre">
                    <option value="">Ajouter un exercice…</option>
                    ${reste.map(e => `<option value="${esc(e.id)}">${esc(e.titre)}</option>`).join('')}
                </select>
                <button type="button" class="ec-pilote-btn" data-libre-ajout>Ajouter</button>
            </span>
            ${choisis.length ? `<span class="ec-libres">${choisis.map(id =>
                `<span class="ec-libre">${esc(nomDExercice(id))}<button type="button"
                    class="ec-libre-x" data-libre-retire="${esc(id)}"
                    title="Ne plus laisser « ${esc(nomDExercice(id))} » ouvert"
                    aria-label="Retirer ${esc(nomDExercice(id))}">×</button></span>`).join('')}</span>`
                : '<span class="ec-pilote-dit">Aucun pour l\'instant : la porte est close.</span>'}`;
}

/** ⚡ Défi de la classe — corps de l'onglet. */
function outilDefi(info, ch, enCours, defiCourt) {
    return `<span class="ec-pilote-cadre" role="group" aria-label="Défi chronométré">
                <!-- LE NIVEAU FILTRE LA LISTE, ET IL EST DÉJÀ RÉGLÉ : celui de
                     la classe. Une sixième n'a pas à faire défiler les racines
                     carrées pour trouver ses fractions ; « tous les niveaux »
                     reste à un geste. La séance en cours et les derniers défis,
                     eux, ne sont jamais filtrés. -->
                <select class="ec-champ ec-champ--mince" data-defi-niveau
                        aria-label="Le niveau des exercices proposés">
                    ${niveauxPourLeDefi(info)}
                </select>
                <select class="ec-champ ec-champ--defi" data-defi-exo
                        aria-label="L'exercice du défi">
                    ${exercicesPourLeDefi(info)}
                </select>
                <!-- LE PAS, QUAND L'EXERCICE EN A. Rémy : « pour le défi, quand
                     ce sont des exercices à pas, je ne peux choisir le pas ».

                     IL SE REMPLIT AU CHANGEMENT D'EXERCICE et se cache quand
                     l'exercice n'a pas de marches — un déroulant vide est pire
                     qu'un déroulant absent : on l'ouvre, on ne comprend pas, et
                     l'on doute du reste de la barre. Voir l'écoute de
                     « change » plus haut. -->
                <select class="ec-champ ec-champ--mince" data-defi-marche
                        aria-label="La marche travaillée"${
    marchesPourLeDefi((info && info.defi_exo) || '') ? '' : ' hidden'}>
                    ${marchesPourLeDefi((info && info.defi_exo) || '')}
                </select>
                <!-- PAS ec-champ--court : CE N'EST PAS UN CHAMP DE CHIFFRES.
                     RÉMY : « pour le défi de la classe, on ne voit pas le
                     temps (il est tronqué) ». Mesuré sur sa capture : « 1 mi »
                     au lieu de « 1 min ». La règle .ec-pilote-cadre
                     .ec-champ--court { width: 4.2rem } est faite pour le
                     champ des minutes du chrono, où l'on tape « 10 » ; posée
                     sur un déroulant, elle laisse 67 px pour un libellé ET la
                     flèche du navigateur. Un déroulant se dimensionne sur son
                     contenu, et --mince est exactement cela. -->
                <select class="ec-champ ec-champ--mince" data-defi-duree
                        aria-label="La durée du défi">
                    <option value="60">1 min</option>
                    <option value="30">30 s</option>
                    <option value="120">2 min</option>
                    <option value="180">3 min</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-defi-mode
                        aria-label="Comment on répond">
                    <option value="qcm">QCM</option>
                    <option value="saisie">Saisie</option>
                </select>
                <!-- VOIR LES QUESTIONS AVANT DE LES LANCER À TRENTE.
                     RÉMY : « ce serait cool d'avoir un apercu du jeu pour ne
                     pas se tromper ». Un défi dure une minute et ne se reprend
                     pas : se tromper d'exercice, c'est brûler l'heure. -->
                <button type="button" class="ec-pilote-btn" data-defi-voir
                        title="Voir trois questions de cet exercice, comme les élèves les auront"
                        >👁 Aperçu</button>
                <!-- LES MANCHES. Rémy, après l'avoir lancé en classe : « Le
                     défi ca cartonne, des idées dans ce style ». Une minute
                     d'affilée ne lui laisse aucune place ; trois manches de
                     quarante secondes lui donnent DEUX PAUSES de vingt
                     secondes pour commenter, et la classe repart sur sa
                     lancée. La durée choisie est celle d'UNE manche. -->
                <!-- CE QUE COÛTE UNE FAUTE. Rémy : « j'ai un élève qui a
                     cliqué n'importe quoi en qcm et aue plein de point, il
                     faudrait faire qqch ».

                     QUATRE PROPOSITIONS, UNE CHANCE SUR QUATRE, et la seule
                     limite était la vitesse du doigt : marteler rapportait
                     plus que réfléchir, et l'élève avait raison de
                     recommencer. À une faute = une bonne réponse, le hasard
                     rapporte en moyenne −0,5 point par clic — il n'y a rien à
                     interdire ni personne à exclure.

                     « SANS PÉNALITÉ » RESTE OFFERT, en premier recours pour un
                     défi de découverte où l'on veut qu'ils osent. Au-delà de
                     deux, un élève qui cherche vraiment et se trompe trois
                     fois de suite se retrouve à zéro, et le défi ne lui
                     apprend plus qu'à ne pas jouer. -->
                <select class="ec-champ ec-champ--mince" data-defi-malus
                        aria-label="Ce que coûte une faute">
                    <option value="1">faute : −1 point</option>
                    <option value="2">faute : −2 points</option>
                    <option value="0">faute : sans pénalité</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-defi-manches
                        aria-label="En combien de manches">
                    <option value="1">1 manche</option>
                    <option value="2">2 manches</option>
                    <option value="3">3 manches</option>
                    <option value="4">4 manches</option>
                    <option value="5">5 manches</option>
                </select>
                <!-- COMMENT ON COMPTE, ET C'EST LE RÉGLAGE QUI CHANGE LE PLUS
                     L'AMBIANCE DE LA MINUTE. Rémy, après l'avoir lancé en
                     classe : « Le défi ca cartonne, des idées dans ce style ».
                     LE CLASSEMENT récompense les rapides, et ce sont toujours
                     les mêmes trois prénoms sur le podium.
                     L'OBJECTIF COMMUN est son contraire exact : la classe
                     gagne ou perd ENSEMBLE, et l'élève lent y pousse la même
                     barre que les autres — c'est la seule façon de jouer où il
                     n'a rien à perdre.
                     LES DEUX ÉQUIPES sont le tiers chemin : la compétition
                     reste, mais elle se joue entre groupes.
                     « Objectif auto » vaut le record de cette classe sur cet
                     exercice, plus dix pour cent. C'est le serveur qui le
                     calcule, parce que lui seul connaît ce record — et parce
                     qu'un but choisi à la volée est soit gagné en vingt
                     secondes, soit hors de portée. -->
                <select class="ec-champ ec-champ--mince" data-defi-ensemble
                        aria-label="Comment on compte">
                    <option value="">Classement</option>
                    <!-- DEUX FAÇONS DE NE PLUS RÉCOMPENSER LES MÊMES TROIS.
                         Rémy, 2 décembre : « mieux classer ».
                         AU PROGRÈS : chacun contre son record sur ce défi-là.
                         Le podium est celui des plus gros écarts — passer de 4
                         à 9 y vaut mieux que rester à 22.
                         PALIERS : aucun classement, aucun prénom. Trois seuils
                         annoncés avant de commencer, que toute la classe peut
                         franchir le même jour. -->
                    <option value="progres">📈 Au progrès</option>
                    <option value="paliers">🥇 Paliers</option>
                    <option value="auto">🎯 Objectif auto</option>
                    <option value="100">🎯 Objectif 100</option>
                    <option value="200">🎯 Objectif 200</option>
                    <option value="500">🎯 Objectif 500</option>
                    <option value="equipes">🤝 Deux équipes</option>
                    <!-- LE DUEL. Rémy : « on oppose les élèves deux par deux, et
                         ceux qui gagnent on les oppose aux gagnants et les
                         perdants contre les perdants ». Un tournoi à la suisse :
                         « manches » devient le nombre de TOURS, la durée celle
                         d'un tour ; « 1 manche » veut dire « assez pour
                         départager » (cinq pour trente). Les présents seuls
                         jouent, et aucun point de classe : « un moment de jeu
                         à part ». -->
                    <option value="duel">⚔️ Duels à la suisse</option>
                    <!-- L'ARBRE QUI SE PARTAGE. Rémy, 12 décembre : « que tout le
                         monde joue tout le temps », « faire affronter par niveau
                         selon le niveau d'avant ». Voir api/lib/duel.php. -->
                    <option value="arbre">🌳 Duels en arbre</option>
                </select>
                <!-- LE SEUIL DE L'OR, ET IL NE PARAÎT QU'AUX PALIERS : un
                     déroulant qui ne règle rien dans cinq cas sur six est un
                     déroulant de trop sur une barre déjà chargée.
                     « AUTO » EST LE PREMIER CHOIX : le serveur pose l'or là où
                     un quart de la classe est déjà arrivé sur ce défi-là, et
                     il rend le nombre dans sa réponse. Les autres sont pour le
                     premier défi sur un exercice, ou pour un défi d'estimation
                     où une question vaut jusqu'à cent points. L'argent et le
                     bronze suivent : deux tiers, un tiers. -->
                <select class="ec-champ ec-champ--mince" data-defi-or hidden
                        aria-label="Le seuil de la médaille d'or">
                    <option value="auto">🥇 or : auto</option>
                    <option value="10">🥇 or à 10</option>
                    <option value="15">🥇 or à 15</option>
                    <option value="20">🥇 or à 20</option>
                    <option value="30">🥇 or à 30</option>
                    <option value="50">🥇 or à 50</option>
                    <option value="100">🥇 or à 100</option>
                    <option value="200">🥇 or à 200</option>
                    <option value="400">🥇 or à 400</option>
                </select>
                <button type="button" class="ec-pilote-btn" data-defi-go>Lancer</button>
                <!-- LE MUR DE LA CLASSE, AU TABLEAU. Rémy, 2 décembre : « ok
                     pour 5 » — le défi coopératif qu'on VOIT. Chaque point de
                     la classe y pose une brique, vers l'objectif ou vers le
                     record ; aucun prénom dessus.
                     IL S'OUVRE AVANT OU PENDANT : il porte son propre bouton
                     « Lancer », parce qu'il recouvre celui-ci — et les douze
                     secondes d'annonce sont le moment où la classe lève les
                     yeux. -->
                <button type="button" class="ec-pilote-btn" data-defi-mur
                        title="Projeter le mur de la classe : chaque point pose une brique, sans aucun prénom"
                        >🧱 Le mur</button>
                ${defiCourt
                    ? '<button type="button" class="ec-pilote-btn ec-pilote-btn--actif"'
                        + ' data-defi-stop>Arrêter</button>' : ''}
                <!-- LES DEUX ÉCRANS D'APRÈS, et ils n'ont de sens qu'une fois
                     qu'un défi a eu lieu dans cette classe.
                     « REJOUER » relance la MÊME série — mêmes questions, même
                     ordre — pour que la classe batte le score qu'elle vient de
                     faire. Une série neuve ne se comparerait à rien.
                     « AU TABLEAU » projette ces questions-là, en grand, pour
                     les corriger ensemble. Ce sont les VRAIES : un nouveau
                     tirage ne corrigerait rien. -->
                ${(vue.direct && vue.direct.defiGraine) ? `
                <button type="button" class="ec-pilote-btn" data-defi-rejouer
                        title="Relancer le même défi, avec exactement les mêmes questions"
                        >↻ Rejouer</button>
                <button type="button" class="ec-pilote-btn" data-defi-tableau
                        title="Projeter les questions du dernier défi, pour corriger avec la classe"
                        >📺 Au tableau</button>` : ''}
            </span>
            <!-- CHAQUE MODE EXPLIQUÉ PAR UN DESSIN. Rémy : « chaque mode doit
                 être expliqué par image ». La vignette suit le déroulant « comment
                 on compte » ; voir js/core/modesDuDefi.js. Sous le cadre et non
                 dedans : le cadre ne passe pas à la ligne. -->
            <figure class="dmode" data-defi-explique>${explicationHtml('')}</figure>
            ${classementDuDefiHtml(vue.direct)}`;
}

/**
 * ⚡ LES TROIS JEUX VIFS — corps de l'onglet.
 *
 * UN SEUL ONGLET POUR TROIS JEUX, et non trois : ils se règlent de la même
 * façon (une consigne, des familles, des joueurs) et l'on en choisit un au
 * dernier moment. Trois onglets auraient triplé une barre que Rémy a déjà
 * trouvée chargée une fois.
 */
function outilJeuxVifs() {
    return `<span class="ec-pilote-dit">Une consigne qui change toutes les vingt
               secondes — <b>LES MULTIPLES DE 7</b>, <b>LES NOMBRES PREMIERS</b> —
               et tout le monde joue en même temps, sans tour de rôle.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Essayer un jeu vif">
                <select class="ec-champ ec-champ--defi" data-vif-jeu
                        aria-label="Quel jeu">
                    ${[['chat', '🐈 Le chat perché — on n\'est sauvé que sur un bon nombre'],
                       ['ruee', '🏃 La ruée — on ramasse les bons, on évite les autres'],
                       ['pluie', '🌧 La pluie — on attrape les bons qui tombent']]
                        // LA CARTE TOUCHÉE DANS LA GALERIE est le jeu choisi.
                        .map(([v, t]) => `<option value="${v}"${vue.vifChoix === v ? ' selected' : ''}>${t}</option>`).join('')}
                </select>
                <!-- LES FAMILLES DE CONSIGNES, et c'est le réglage qui accorde
                     le jeu à la séance : « les multiples » en sixième, « les
                     nombres premiers » en quatrième. Sans lui, un jeu vif
                     enverrait une classe de sixième courir après des carrés
                     parfaits. -->
                <select class="ec-champ ec-champ--mince" data-vif-familles
                        aria-label="Quelles consignes">
                    <option value="faciles">consignes faciles</option>
                    <option value="toutes">toutes les consignes</option>
                    <option value="multiples">les multiples seulement</option>
                    <option value="premiers">premiers et carrés</option>
                </select>
                <!-- LE NOMBRE DE JOUEURS, COMME AU PLATEAU : un champ qui s'ouvre
                     sur les élèves EN LIGNE, et non une liste figée (6, 12, 24,
                     30). Rémy : « pour les jeux de plateaux, le nombre d'élèves
                     c'est par liste » — « c'est le jeu, la ruée, le chat perché ».
                     En demi-groupe, 12 ou 24 n'est jamais le bon nombre. -->
                <input type="number" class="ec-champ ec-champ--court"
                       data-vif-combien min="2" max="40" step="1"
                       value="${combienDeJoueursParDefaut()}"
                       aria-label="Combien de joueurs sur le terrain">
                <span class="ec-pilote-mot-liant">joueurs</span>
                <button type="button" class="ec-pilote-btn" data-vif-demo
                        title="Jouer une partie seul, les autres joueurs tenus par l'ordinateur"
                        >▶ Essayer en démo</button>
                <!-- L'ESSAI DE CHARGE N'EST PLUS ICI. Rémy : « tu devrais me faire
                     un espace pour faire des tests […] plutôt que des boutons
                     disséminés partout » — il ne l'avait pas trouvé sur cette
                     carte. Il vit dans l'Espace d'essais (engrenage). -->
            </span>
            <span class="ec-pilote-dit">Flèches du clavier, la manette au doigt, ou
               le doigt posé sur le terrain. En démo, les autres joueurs lisent la
               consigne comme vous — et se trompent, eux aussi.</span>`;
}

/**
 * CE QUE LE DÉROULANT « sur quoi on joue » VEUT DIRE, EN CLAIR.
 *
 * UN SEUL ENDROIT TRADUIT UN CHOIX EN FILTRE, et c'est tout l'intérêt de cette
 * fonction de huit lignes : l'écran de démonstration et la partie à trente
 * liront le même déroulant, et ils doivent en tirer EXACTEMENT le même plateau.
 * Deux traductions séparées auraient fini par ne plus dire la même chose — la
 * règle qui a déjà servi quatre fois cette semaine.
 *
 * `tables` NOMME LES FACTEURS, et non les valeurs : « la table de 7 », ce sont
 * les carrés dont 7 est l'un des deux facteurs, 56 compris.
 */
function filtreDuPlateau(choix) {
    if (/^t[2-9]$/.test(choix)) return { tables: [Number(choix.slice(1))] };
    if (choix === 'dures') return { tables: [6, 7, 8] };
    if (choix === 'petites') return { tables: [2, 3, 4, 5] };
    // LES GRANDS NOMBRES : tout ce que deux pions peuvent encore faire au-delà
    // de cinquante. C'est la plage où les tables cessent d'être des réflexes.
    if (choix === 'gros') return { mini: 50 };
    return {};
}

/**
 * 🎲 LE PLATEAU DES NOMBRES — corps de l'onglet.
 *
 * POUR L'INSTANT, IL N'Y A QUE LE MODE DÉMO, et c'est délibéré : Rémy doit
 * pouvoir JOUER sa propre règle avant que je câble trente ardoises dessus. Une
 * règle de jeu se juge en jouant, pas en lisant — et s'il veut en changer une,
 * mieux vaut le savoir avant d'avoir écrit le serveur qui la porte.
 */
/**
 * LE JEU EN COURS DANS CETTE CLASSE, s'il est bien de ce type-là.
 *
 * UNE SEULE PARTIE À LA FOIS PAR CLASSE, et c'est une décision du serveur : la
 * fiche de classe ne porte qu'un `jeu_type`. Deux jeux à la fois voudraient dire
 * deux moitiés de classe qui ne jouent pas ensemble, ce qui est exactement ce
 * qu'on cherche à éviter.
 */
function jeuDeLaClasse(type) {
    const j = vue.direct && vue.direct.jeu;
    return (j && j.type === type) ? j : null;
}

/* ══════════════════ LA SCÈNE DU DIRECT PENDANT UN JEU (remarque 231) ═════════

   RÉMY : « quand on choisit les jeux de classe, on n'est plus obligé de voir
   le tableau du direct ». Pendant une partie, les élèves ne travaillent plus
   leur exercice : leurs cases sont figées, et la liste n'a plus rien à dire.
   Le direct bascule donc tout seul sur « 🎮 Jeu » — les équipes en grand, leur
   score, qui mène, et qui a décroché —, et l'interrupteur du bandeau ramène
   la liste d'un clic. La partie finie, le résultat reste une minute, puis la
   liste revient d'elle-même : les élèves ont repris leur exercice.

   TROIS SCÈNES : 'eleves' (la liste, comme toujours), 'jeu' (le suivi),
   'fin' (le résultat). `vue.scene` ne garde que le CHOIX du professeur
   pour la partie en cours — il repart à zéro à chaque nouvelle partie. */

/** La scène à montrer maintenant — et ce qu'on retient de la partie pour sa fin. */
function sceneDuDirect() {
    const j = vue.direct && vue.direct.jeu;
    const classe = vue.classe && vue.classe.id;
    if (j && JEUX_SUIVIS.includes(j.type)) {
        // UNE NOUVELLE PARTIE REMET LE CHOIX À ZÉRO : avoir choisi la liste
        // pendant la précédente ne doit pas cacher celle-ci.
        if (vue.scenePartie !== `${classe}:${j.debut}`) { vue.scenePartie = `${classe}:${j.debut}`; vue.scene = null; }
        vue.dernierSuivi = { classe, suivi: suiviDuJeu(j) };
        vue.finDeJeu = null;
        return vue.scene === 'eleves' ? 'eleves' : 'jeu';
    }
    // LA PARTIE VIENT DE FINIR : on garde son dernier état une minute.
    if (vue.dernierSuivi && vue.dernierSuivi.classe === classe) {
        vue.finDeJeu = { ...vue.dernierSuivi, jusqua: Date.now() + 60 * 1000 };
        vue.scene = null;
    }
    vue.dernierSuivi = null;
    if (vue.finDeJeu && vue.finDeJeu.classe === classe && Date.now() < vue.finDeJeu.jusqua) {
        return vue.scene === 'eleves' ? 'eleves' : 'fin';
    }
    vue.finDeJeu = null;
    // LES JEUX DE CLASSE OUVERTS, SANS PARTIE EN COURS : la galerie et le
    // pilotage prennent toute la largeur. Rémy : « jeu de classe quand ça
    // s'ouvre ça n'occupe pas tout l'écran comme on avait dit ? »
    if (jeuxOuverts() && vue.scene !== 'eleves') return 'jeux';
    // LE COMPTE À REBOURS EN GRAND (lot 3). Il occupe la classe plusieurs
    // minutes : le direct bascule dessus, et l'interrupteur ramène la liste.
    // Un NOUVEAU compte à rebours remet le choix à zéro, comme une partie.
    const ch = vue.direct && vue.direct.chrono;
    if (chronoQuiTourne(ch)) {
        if (vue.sceneChrono !== classe) { vue.sceneChrono = classe; vue.scene = null; }
        if (vue.scene !== 'eleves') return 'chrono';
    } else if (vue.sceneChrono === classe) { vue.sceneChrono = null; vue.scene = null; }
    // « LE MOT AU TABLEAU » OUVERT prend la même grande place que les jeux.
    if (vue.outil === 'tableau' && vue.scene !== 'eleves') return 'outil';
    return 'eleves';
}

/**
 * LE CHRONO QUE LE SERVEUR VIENT DE RENDRE, PRIS TOUT DE SUITE. Sans lui,
 * l'écran attendait le battement suivant : « +1 min » ne changeait rien
 * pendant dix secondes, et « Arrêter » laissait tourner les chiffres —
 * mesuré : 295 s, puis 293 s, puis 292 s après deux clics.
 */
function prendreLeChrono(r) {
    if (vue.direct && r && 'chrono' in r) vue.direct.chrono = r.chrono;
}

/** Ce que montrerait la grande scène si l'on ne regardait pas la liste. */
function grandeScene() {
    const j = vue.direct && vue.direct.jeu;
    if ((j && JEUX_SUIVIS.includes(j.type)) || vue.finDeJeu || jeuxOuverts()) return 'jeu';
    if (chronoQuiTourne(vue.direct && vue.direct.chrono)) return 'chrono';
    return vue.outil === 'tableau' ? 'outil' : '';
}

/** Le panneau ouvert est-il celui des jeux de classe (la galerie, ou le pilotage d'un jeu) ? */
function jeuxOuverts() {
    // LE DÉFI QUI TOURNE OUVRE SON PANNEAU TOUT SEUL (barrePiloteHtml) : il
    // prend alors la grande place lui aussi, avec son classement, ses duels
    // ou son arbre (remarque 232).
    const defiSeul = (vue.outil === undefined || vue.outil === null)
        && !!(vue.direct && vue.direct.defi && !vue.direct.defi.fini);
    return defiSeul || vue.outil === 'jeux' || JEUX_DE_CLASSE.some(j => j.outil === vue.outil);
}

/** Combien d'élèves ont décroché de la partie en cours (la pastille de « 👥 Élèves »). */
function decrochesDuJeu() {
    const j = vue.direct && vue.direct.jeu;
    const s = j ? suiviDuJeu(j) : null;
    return s ? s.decroches.length : 0;
}

/** L'interrupteur « 🎮 Jeu ⇄ 👥 Élèves », dans le bandeau, tant qu'il y a une partie (ou son résultat). */
function basculeDeSceneHtml() {
    const scene = sceneDuDirect();
    const grande = grandeScene();
    if (!grande) return '';
    const n = grande === 'jeu' ? decrochesDuJeu() : 0;
    const surJeu = scene !== 'eleves';
    const nom = { jeu: '🎮 Jeu', chrono: '⏱ Chrono', outil: '📋 Tableau' }[grande];
    return `<span class="dsj-bascule" role="group" aria-label="Ce que montre le direct">
        <button type="button" class="dsj-bascule-btn${surJeu ? ' dsj-bascule-btn--on' : ''}" data-scene="jeu"
                aria-pressed="${surJeu}">${nom}</button>
        <button type="button" class="dsj-bascule-btn${surJeu ? '' : ' dsj-bascule-btn--on'}" data-scene="eleves"
                aria-pressed="${!surJeu}">👥 Élèves${n ? `<i class="dsj-pastille" title="${n} élève(s) ont décroché de la partie">${n}</i>` : ''}</button>
    </span>`;
}

/** Le suivi en deux équipes, sur toute la largeur. */
function suiviHtml() {
    const j = vue.direct && vue.direct.jeu;
    const s = j ? suiviDuJeu(j) : null;
    if (!s) return '';
    if (s.forme === 'course') return courseHtml(j, s);
    const alerte = s.decroches.length ? `<div class="dsj-alerte" role="status">⚠ <span>${s.decroches.map(x =>
        `<b>${esc(x.prenom)}</b>`).join(', ')} ${s.decroches.length > 1 ? 'ne jouent plus' : 'ne joue plus'} depuis
        ${Math.max(...s.decroches.map(x => x.age))} s : page fermée, onglet quitté ou réseau perdu.</span></div>` : '';
    const attente = j.avant > 0 ? `<div class="dsj-attente">La partie commence dans <b>${j.avant} s</b> : les tablettes
        l'apprennent à leur battement, puis chaque élève apparaît dans son équipe.</div>` : '';
    const total = s.equipes[0].score + s.equipes[1].score;
    const partBleus = total > 0 ? Math.round(100 * s.equipes[0].score / total) : 50;
    const equipe = (e, i) => `<div class="dsj-eq dsj-eq--${i}">
        <div class="dsj-eq-tete"><b>${esc(e.nom)} · ${e.joueurs.length}</b><span class="dsj-eq-score">${e.score}</span></div>
        ${e.joueurs.length ? e.joueurs.map(x => `<div class="dsj-ligne${x.decroche ? ' dsj-ligne--decroche' : ''}"
                ${attributsEncourager(x, 'equipes', `${x.points} point${x.points > 1 ? 's' : ''}${x.decroche ? ` · rien depuis ${x.age} s` : ''}.`)}>
            <span class="dsj-pt${x.decroche ? ' dsj-pt--off' : ''}" aria-hidden="true"></span>
            <span class="dsj-n">${esc(x.prenom)}</span>
            ${x.decroche ? `<span class="dsj-tag">⏸ ${x.age} s</span>` : ''}
            <span class="dsj-mini" aria-hidden="true"><i style="width:${Math.round(x.part * 100)}%"></i></span>
            <span class="dsj-s">${x.points}</span>
        </div>`).join('') : '<div class="dsj-vide">Personne encore.</div>'}
    </div>`;
    return `${alerte}${attente}<div class="dsj-equipes">
        ${equipe(s.equipes[0], 0)}
        <div class="dsj-vs">contre<div class="dsj-barre" aria-hidden="true"><i style="width:${partBleus}%"></i></div>
            <div class="dsj-mene">${esc(direQuiMene(s))}</div></div>
        ${equipe(s.equipes[1], 1)}
    </div>`;
}

/**
 * CE QUE PORTE UNE LIGNE POUR OUVRIR LA BULLE « ENCOURAGER » (remarque 232).
 * Rémy : « si je clique sur un élève, je peux l'encourager ».
 */
function attributsEncourager(x, forme, dit) {
    return `data-encourager="${esc(x.id)}" data-prenom="${esc(x.prenom)}" data-forme="${forme}"
        data-dit="${esc(dit)}" data-etat="${esc(JSON.stringify({ decroche: !!x.decroche, arrive: !!x.arrive, premier: x.rang === 1 }))}"
        role="button" tabindex="0" title="Encourager ${esc(x.prenom)}"`;
}

/** LE SUIVI D'UNE COURSE (MultiKart, Sprint) : le classement vivant, chacun sur sa piste. */
function courseHtml(j, s) {
    const alerte = s.decroches.length ? `<div class="dsj-alerte" role="status">⚠ <span>${s.decroches.map(x =>
        `<b>${esc(x.prenom)}</b>`).join(', ')} ${s.mot ? (s.decroches.length > 1 ? 'ne jouent plus' : 'ne joue plus') : s.decroches.length > 1 ? 'ne courent plus' : 'ne court plus'} : page fermée, onglet quitté ou réseau perdu.</span></div>` : '';
    const attente = j.avant > 0 ? `<div class="dsj-attente">Départ dans <b>${j.avant} s</b> : chaque ${s.mot ? 'élève' : 'coureur'} apparaît à son premier battement.</div>` : '';
    const medaille = (c) => c.arrive && c.rang <= 3 ? ['🥇', '🥈', '🥉'][c.rang - 1] : (c.arrive ? '🏁' : String(c.rang));
    return `${alerte}${attente}<div class="dsj-course">
        <div class="dsj-course-tete">${s.mot ? `${s.arrives} ${s.arrives > 1 ? 'ont' : 'a'} trouvé le mot` : `${s.arrives} arrivé${s.arrives > 1 ? 's' : ''}`} sur ${s.coureurs.length}</div>
        ${s.coureurs.length ? s.coureurs.map(c => `<div class="dsj-cl${c.arrive ? ' dsj-cl--arrive' : ''}${c.decroche ? ' dsj-ligne--decroche' : ''}"
                ${attributsEncourager(c, 'course', `${c.arrive ? `${s.mot ? 'Mot trouvé' : 'Arrivé'}${c.rang <= 3 ? `, ${c.rang}e` : ''} en ${c.mesure}` : `${c.mesure} · ${c.rang}e sur ${s.coureurs.length}`}${c.decroche ? ` · rien depuis ${c.age} s` : ''}.`)}>
            <span class="dsj-cl-r">${medaille(c)}</span>
            <span class="dsj-n">${esc(c.prenom)}</span>
            <span class="dsj-cl-piste" aria-hidden="true"><i style="width:${Math.round(c.part * 100)}%"></i></span>
            <span class="dsj-cl-t">${esc(c.mesure)}</span>
        </div>`).join('') : '<div class="dsj-vide">Personne encore.</div>'}
    </div>`;
}

/**
 * LE COMPTE À REBOURS EN GRAND (maquette B, retenue). Lisible du fond de la
 * salle quand on le projette ; les chiffres portent `ec-chrono-reste`, et le
 * tic-tac les fait donc avancer à la seconde comme les deux autres.
 */
function chronoEnGrandHtml() {
    const ch = vue.direct && vue.direct.chrono;
    if (!chronoQuiTourne(ch)) return '';
    const reste = resteDuChrono(ch);
    return `<div class="dgr-chrono">
        <b class="dgr-chiffres ec-chrono-reste${reste <= 60 ? ' ec-chrono-reste--court' : ''}" role="timer" aria-live="off">${enMinutes(reste)}</b>
        <div class="dgr-dit">À zéro, ${ch.aZero === 'pause' ? 'la classe se met en pause' : 'la séance se termine'}.</div>
        <div class="dgr-gestes">
            <button type="button" class="dgr-btn" data-chrono-plus="-60">−1 min</button>
            <button type="button" class="dgr-btn" data-chrono-plus="60">+1 min</button>
            <button type="button" class="dgr-btn dgr-btn--stop" data-chrono-off>■ Arrêter</button>
            <button type="button" class="dgr-btn" data-chrono-projeter>📺 Projeter en plein écran</button>
        </div>
        <p class="dgr-eleves">👀 Chez les élèves : le même compte à rebours en haut de l'écran, sans rien cacher de leur question.</p>
    </div>`;
}

/** « LE MOT AU TABLEAU » EN GRAND : ce que lisent les élèves, au-dessus de son réglage. */
function tableauEnGrandHtml(info) {
    const mot = String((info && info.notice) || '').trim();
    return mot ? `<div class="dgr-tableau">
        <span class="dgr-tableau-eti">Affiché chez tous les élèves</span>
        <p class="dgr-tableau-mot">${afficherEnColonnes(mot)}</p>
        <button type="button" class="dgr-btn" data-chrono-projeter>📺 Projeter en plein écran</button>
    </div>` : '<div class="dsj-attente">Rien d\'affiché au tableau pour l\'instant : écrivez le mot ci-dessous, puis « Afficher ».</div>';
}

/** Le résultat de la partie qui vient de finir. */
function finDeJeuHtml() {
    const f = vue.finDeJeu;
    if (!f) return '';
    const r = direLeResultat(f.suivi);
    return `<div class="dsj-fin">
        <div class="dsj-fin-titre">🏆 ${esc(r.titre)}</div>
        ${r.meilleurs ? `<div class="dsj-fin-meilleurs">${esc(r.meilleurs)}</div>` : ''}
        <div class="dsj-fin-repris">✓ Les élèves ont repris leur exercice, là où ils l'avaient laissé.
            <span>La liste revient dans une minute · <button type="button" class="dsj-lien" data-scene="eleves">maintenant</button></span></div>
    </div>`;
}

/**
 * CE QUE LE PROFESSEUR LIT PENDANT QUE ÇA JOUE.
 *
 * TROIS NOMBRES, ET C'EST EXPRÈS : le score des deux équipes et combien
 * d'élèves y sont. C'est ce qu'il annonce à voix haute, et il le lit en passant
 * dans les rangs — donc en gros, et sans rien à déchiffrer.
 *
 * « EN ATTENTE » EST UN ÉTAT QU'IL FAUT MONTRER : entre le clic et le départ il
 * y a douze secondes, le temps que les trente ardoises apprennent la partie à
 * leur battement de séance. Sans cette ligne, il croirait que rien ne s'est
 * passé et cliquerait une seconde fois.
 */
function resumeDuJeuHtml(type) {
    const j = jeuDeLaClasse(type);
    if (!j) return '';
    if (j.avant > 0) {
        return `<span class="ec-pilote-dit ec-jeu-vivant">Partie annoncée —
                   <b>départ dans ${j.avant} s</b>. Les tablettes l'apprennent à
                   leur battement, puis le terrain s'ouvre tout seul.</span>`;
    }
    const s = j.scores || [0, 0];
    return `<span class="ec-pilote-dit ec-jeu-vivant">En jeu —
               <b class="ec-jeu-eq0">${s[0]}</b> à
               <b class="ec-jeu-eq1">${s[1]}</b>,
               ${j.joueurs} élève(s) sur le terrain,
               ${j.prises} nombre(s) pris, ${j.reste} s restantes.</span>`;
}

/**
 * COMBIEN DE JOUEURS ON ATTEND SUR LE TERRAIN, PAR DÉFAUT.
 *
 * RÉMY : « il était 15, je n'ai pas cette proposition dans le nombre de joueur
 * qui est un peu arbitraire je trouve ». Et, le même jour, sur le lancement :
 * « ça devrait se lancer sur ceux en ligne en fait ».
 *
 * LES DEUX PHRASES DONNENT LA MÊME RÉPONSE : le nombre qu'on attend, c'est
 * CEUX QUI SONT EN LIGNE. Le logiciel le sait déjà — il l'écrit en gros dans
 * l'onglet du direct, « 15 en ligne sur 28 ».
 *
 * TROIS SECOURS, DU PLUS VRAI AU PLUS PAUVRE : ceux qui sont en ligne, puis la
 * classe entière si le direct n'a encore rien dit (début d'heure), puis douze —
 * une demi-classe, qui ne ment à personne.
 *
 * DEUX AU MOINS : un plateau à un joueur n'est pas un jeu, et le terrain se
 * calcule sur ce nombre.
 */
/**
 * LES ÉLÈVES EN LIGNE, d'après le dernier direct reçu — leurs identifiants.
 *
 * RÉMY : « Les exercices à passer dans le direct ne le sont que pour les
 * enfants en ligne. En effet, je travaille par demi groupe, du coup je peux
 * faire passer un exercice mais celui ci devient alors passant pour le
 * deuxième groupe ». Le saut d'un exercice se donne donc à ceux qui sont là ;
 * l'autre demi-groupe le trouvera fermé, comme il doit l'être.
 */
function elevesEnLigne() {
    const d = vue.direct;
    if (!d || !Array.isArray(d.eleves)) return [];
    return d.eleves.filter(e => e && e.id && estEnLigne(e.vu, d.maintenant)).map(e => String(e.id));
}

/**
 * ACCORDER LE SAUT AUX ÉLÈVES EN LIGNE — ou à la classe, si personne ne l'est.
 *
 * PERSONNE EN LIGNE, C'EST LE PROFESSEUR QUI PRÉPARE AVANT L'ARRIVÉE DES
 * ÉLÈVES : on garde alors l'ancien geste, pour la classe, et le bandeau le dit.
 */
function sauterPourCeuxQuiSontLa(cid, exo) {
    const ids = elevesEnLigne();
    if (!ids.length) {
        return { appel: reglerUnExercice(cid, exo, 'saut'),
                 dit: `Personne n'est en ligne : toute la classe pourra passer « ${nomDExercice(exo)} ».` };
    }
    return { appel: reglerPourDesEleves(cid, exo, 'saut', ids),
             dit: `${ids.length > 1 ? `Les ${ids.length} élèves en ligne pourront` : 'L\'élève en ligne pourra'} passer « ${nomDExercice(exo)} » — pas les absents.` };
}

function combienDeJoueursParDefaut() {
    const d = vue.direct;
    if (d && Array.isArray(d.eleves) && d.eleves.length) {
        const enLigne = d.eleves.filter(e => estEnLigne(e.vu, d.maintenant)).length;
        if (enLigne >= 2) return Math.min(40, enLigne);
        return Math.max(2, Math.min(40, d.eleves.length));
    }
    const liste = (vue.liste && vue.liste.eleves) || [];
    return liste.length >= 2 ? Math.min(40, liste.length) : 12;
}

/**
 * CE QUE LE DÉROULANT « quels calculs » VEUT DIRE — familles et tables.
 *
 * UN SEUL ENDROIT TRADUIT, comme `filtreDuPlateau` pour le plateau : ce que le
 * professeur lit dans le déroulant est ce qui part vers les tablettes.
 */
function calculsDuKart(quoi, tables) {
    const familles = {
        mul: ['mul'], muldiv: ['mul', 'div'], addsub: ['add', 'sub'],
        dix: ['dix', 'dixieme'], tout: ['mul', 'div', 'add', 'sub']
    }[quoi] || ['mul'];
    const lesTables = /^t[2-9]$/.test(tables) ? [Number(tables.slice(1))]
        : (tables === 'dures' ? [6, 7, 8, 9] : (tables === 'petites' ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 7, 8, 9, 10]));
    return { operations: familles, tables: lesTables };
}

/**
 * 🏎 MULTIKART, LA COURSE DE LA CLASSE — corps de l'onglet.
 *
 * RÉMY, 1er décembre : « on pourrait jouer au multi kart à 15 ? », puis, à mes
 * trois questions : « Ou bien on mets plusieurs arches (genre 5) et chacun a un
 * calcul qui donne un des résultats de l'arche. Comme cela, il ne se se suive
 * pas., Turbo est une bonne idée car elles n'engagent pas un autre joueur, pour
 * le 3 l'écran projeté ».
 *
 * ON RÈGLE DES PORTIQUES, PAS DES MINUTES : « douze portiques » dit ce qu'on va
 * calculer. La durée accordée par le serveur s'en déduit (`dureeDeLaCourse`) —
 * c'est celle du plus lent possible, pour que personne ne soit coupé avant la
 * ligne.
 *
 * LE BOUTON « PROJETER » RESTE LÀ APRÈS LA COURSE : le podium se commente une
 * fois les tablettes reposées, et c'est « Arrêter » qui l'efface.
 */
/**
 * LE SPRINT NUMÉRIQUE, LA COURSE DE RÉMY POUR TOUTE LA CLASSE.
 *
 * RÉMY, 16 décembre : « un jeu en groupe, où il faudrait aller le plus vite
 * possible », « qu'on puisse courir en groupe et qu'on voie les joueurs ».
 * À la différence du kart, TOUT LE MONDE A LES MÊMES CALCULS dans le même
 * ordre : celui de devant n'a pas eu plus facile. Les coureurs des autres se
 * voient dans les couloirs voisins ; leurs mètres passent par le relais
 * Cloudflare, dix fois par seconde (api/lib/relais.php).
 */
function outilSprint() {
    const enCourse = jeuDeLaClasse('sprint');
    return `<span class="ec-pilote-dit">Toute la classe court en même temps, avec
               <b>les mêmes calculs dans le même ordre</b>. Une touche de 0 à 9 par
               calcul : juste, on accélère ; faux, on freine. <b>Le premier à
               l'arrivée gagne</b>, et chacun voit les autres courir à côté de lui.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Régler la course">
                <select class="ec-champ ec-champ--mince" data-sprint-themes aria-label="Quels calculs">
                    <option value="mixte">× : + − mélangés</option>
                    <option value="muldiv">× et : seulement</option>
                    <option value="addsub">+ et − seulement</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-sprint-distance aria-label="Quelle distance">
                    <option value="200">200 m</option>
                    <option value="100">100 m</option>
                    <option value="400">400 m</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-sprint-noms aria-label="Afficher les prénoms">
                    <option value="oui">avec les prénoms</option>
                    <option value="non">sans les prénoms</option>
                </select>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--go" data-sprint-go
                        title="Ouvrir la course sur les tablettes de toute la classe, et au tableau"
                        >🏃 Lancer la course</button>
                ${enCourse ? `
                <button type="button" class="ec-pilote-btn" data-sprint-stop>■ Arrêter</button>` : ''}
                <button type="button" class="ec-pilote-btn" data-sprint-projeter
                        title="Montrer la course à toute la classe, sur cet écran"
                        >📽 Projeter la course</button>
            </span>`;
}

/**
 * MICRO MATH, LA COURSE DE LA CLASSE.
 *
 * RÉMY, 21 décembre : « on peut jouer façon jeu de plateau comme le kart ? ».
 * Puis : chacun SON calcul au portique, les camarades en voitures fantômes
 * qu'on traverse, et au tableau toute la piste vue d'en haut. Douze calculs
 * sur chaque circuit, comme en étape de parcours.
 */
function outilMotSecret() {
    const enJeu = jeuDeLaClasse('mot');
    return `<span class="ec-pilote-dit">Toute la classe reçoit <b>la même page à énigmes</b>, chacun à son
               rythme : trouver la valeur des dessins, faire les calculs, lire le mot. Vous voyez les
               <b>trois cadenas</b> de chacun s'ouvrir. Une page demande un quart d'heure environ. Pour les
               regarder d'abord : engrenage, « Espace d'essais ».</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Régler le mot secret">
                <select class="ec-champ" data-mots-page aria-label="Quelle page">${[6, 5, 4, 3].map(n =>
        `<optgroup label="${n}e">${PAGES_DU_MOT.filter(p => p.niveau === n).map(p =>
            `<option value="${p.n}">${p.n}. ${esc(p.titre)} — ${esc(p.maths.join(', '))}</option>`).join('')}</optgroup>`).join('')}
                </select>
                <select class="ec-champ ec-champ--mince" data-mots-duree aria-label="Combien de temps">
                    <option value="20">20 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option>
                    <option value="30">30 minutes</option><option value="45">45 minutes</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-mots-pareils aria-label="Les nombres">
                    <option value="non">chacun ses nombres</option>
                    <option value="oui">les mêmes nombres pour tous</option>
                </select>
                <input type="text" class="ec-champ ec-champ--mince" data-mots-mot id="ec-mots-mot" maxlength="12" autocomplete="off"
                       placeholder="votre mot (facultatif)" aria-label="Le mot à cacher, de 4 à 8 lettres">
                <select class="ec-champ ec-champ--mince" data-mots-noms aria-label="Afficher les prénoms">
                    <option value="oui">avec les prénoms</option>
                    <option value="non">sans les prénoms</option>
                </select>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--go" data-mots-go
                        title="Ouvrir la page sur les tablettes de toute la classe, et le suivi au tableau"
                        >🔒 Lancer le mot secret</button>
                ${enJeu ? '<button type="button" class="ec-pilote-btn" data-mots-stop>■ Arrêter</button>' : ''}
                <button type="button" class="ec-pilote-btn" data-mots-projeter
                        title="Montrer les cadenas de la classe, sur cet écran"
                        >📽 Projeter le suivi</button>
            </span>`;
}

function outilMicro() {
    const enCourse = jeuDeLaClasse('micro');
    return `<span class="ec-pilote-dit">Toute la classe roule sur le même circuit. Le
               portique est le même pour tous, mais <b>chacun a son calcul</b> : suivre la
               voiture de devant ne sert à rien. Les camarades se voient en <b>voitures
               transparentes</b>, qu'on traverse. Douze calculs, puis l'arrivée.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Régler la course">
                <select class="ec-champ ec-champ--mince" data-micro-circuit aria-label="Quel circuit">
                    <option value="bureau">Le bureau</option>
                    <option value="cahier">Le cahier d'été</option>
                    <option value="geometrie">L'atelier de géométrie</option>
                    <option value="cour">La cour de récré (grand)</option>
                    <option value="stade">Le stade (grand)</option>
                    <option value="salle">La grande salle (grand)</option>
                    <option value="tableau">Le tableau noir (très long)</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-micro-calculs aria-label="Quels calculs">
                    <option value="tables">7 × 8 : les tables</option>
                    <option value="tables,division">× et ÷</option>
                    <option value="addition,soustraction">+ et − de tête</option>
                    <option value="tables,addition,soustraction">× + − mélangés</option>
                    <option value="relatifs">(−4) + 7 : relatifs</option>
                    <option value="priorites">6 + 3 × 4 : priorités</option>
                    <option value="fractions">3/7 + 1/7 : fractions</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-micro-vitesse aria-label="Quelle vitesse">
                    <option value="normale">vitesse normale</option>
                    <option value="lente">lente</option>
                    <option value="tres-lente">très lente</option>
                    <option value="rapide">rapide</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-micro-noms aria-label="Afficher les prénoms">
                    <option value="oui">avec les prénoms</option>
                    <option value="non">sans les prénoms</option>
                </select>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--go" data-micro-go
                        title="Ouvrir la course sur les tablettes de toute la classe, et au tableau"
                        >🏎 Lancer la course</button>
                ${enCourse ? `
                <button type="button" class="ec-pilote-btn" data-micro-stop>■ Arrêter</button>` : ''}
                <button type="button" class="ec-pilote-btn" data-micro-projeter
                        title="Montrer la course à toute la classe, sur cet écran"
                        >📽 Projeter la course</button>
            </span>`;
}

function outilKart() {
    const enCourse = jeuDeLaClasse('kart');
    return `<span class="ec-pilote-dit">Toute la classe court en même temps. Le
               portique est le même pour tous — <b>cinq arches, cinq résultats</b> —
               mais <b>chacun a son calcul</b> : suivre le kart de devant ne sert à
               rien. Qui se range tôt sous la bonne arche prend plus d'élan.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Régler la course">
                <select class="ec-champ ec-champ--mince" data-kart-quoi aria-label="Quels calculs">
                    <option value="mul">7 × 8 — les tables</option>
                    <option value="muldiv">7 × 8 et 56 ÷ 7</option>
                    <option value="addsub">47 + 8 et 53 − 7</option>
                    <option value="dix">3,4 × 100 et 340 ÷ 100</option>
                    <option value="tout">tout mélangé (× ÷ + −)</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-kart-tables aria-label="Quelles tables">
                    <option value="tout">toutes les tables</option>
                    <option value="petites">les petites (2 à 5)</option>
                    <option value="dures">les dures (6 à 9)</option>
                    <option value="t2">table de 2</option>
                    <option value="t3">table de 3</option>
                    <option value="t4">table de 4</option>
                    <option value="t5">table de 5</option>
                    <option value="t6">table de 6</option>
                    <option value="t7">table de 7</option>
                    <option value="t8">table de 8</option>
                    <option value="t9">table de 9</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-kart-portiques aria-label="Combien de portiques">
                    <option value="12">12 portiques</option>
                    <option value="8">8 portiques</option>
                    <option value="16">16 portiques</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-kart-allure aria-label="À quelle allure">
                    <option value="tranquille">allure tranquille</option>
                    <option value="normale">allure normale</option>
                    <option value="rapide">allure rapide</option>
                </select>
                <!-- LES PRÉNOMS, UNE OPTION — la même question que pour le
                     plateau. « Sans » : les karts sont anonymes sur les
                     tablettes comme au mur, et seuls les trois premiers sont
                     nommés à l'arrivée. -->
                <select class="ec-champ ec-champ--mince" data-kart-noms aria-label="Afficher les prénoms">
                    <option value="oui">avec les prénoms</option>
                    <option value="non">sans les prénoms</option>
                </select>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--go" data-kart-go
                        title="Ouvrir la course sur les tablettes de toute la classe, et au mur"
                        >🏎 Lancer la course</button>
                ${enCourse ? `
                <button type="button" class="ec-pilote-btn" data-kart-stop>■ Arrêter</button>` : ''}
                <button type="button" class="ec-pilote-btn" data-kart-projeter
                        title="Montrer la course à toute la classe, sur cet écran"
                        >📽 Projeter la course</button>
            </span>
            ${resumeDeLaCourseHtml()}
            <span class="ec-pilote-dit">Le seul bonus est le <b>turbo</b> : il
               n'engage que celui qui le prend. Au mur, la course se voit de côté,
               une ligne par élève ; à l'arrivée, le podium nomme les trois
               premiers et chacun lit sa place sur sa tablette.</span>`;
}

/**
 * 🚀 STAR MULTI, LA MISSION DE LA CLASSE — corps de l'onglet.
 *
 * DEUX ESCADRONS, LES ÉQUIPES DU PLATEAU : chacun pilote son chasseur et
 * calcule ses cibles, et chaque calcul juste compte pour son escadron. On ne
 * tire pas sur les autres — « toujours sur du calcul ».
 *
 * ON RÈGLE DES MINUTES, ET NON DES VAGUES : la mission s'arrête pour tout le
 * monde au même instant, et le plus rapide ne regarde pas les autres finir.
 */
function outilStar() {
    const enMission = jeuDeLaClasse('star');
    return `<span class="ec-pilote-dit">Toute la classe décolle en même temps, en
               <b>deux escadrons</b> — les Bleus et les Orange. Chacun voit un nombre
               en haut, « CIBLE : 56 », et abat les vaisseaux qui le valent :
               <b>chaque calcul juste compte pour son escadron</b>.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Régler la mission">
                <select class="ec-champ ec-champ--mince" data-star-tables aria-label="Quelles tables">
                    <option value="tout">toutes les tables</option>
                    <option value="petites">les petites (2 à 5)</option>
                    <option value="dures">les dures (6 à 9)</option>
                    <option value="t2">table de 2</option>
                    <option value="t3">table de 3</option>
                    <option value="t4">table de 4</option>
                    <option value="t5">table de 5</option>
                    <option value="t6">table de 6</option>
                    <option value="t7">table de 7</option>
                    <option value="t8">table de 8</option>
                    <option value="t9">table de 9</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-star-mode aria-label="Quelle mission">
                    <option value="mixed">campagne mixte</option>
                    <option value="gates">portes seulement</option>
                    <option value="hostile">assaut armé</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-star-vitesse aria-label="À quelle vitesse">
                    <option value="cadet">vitesse cadet</option>
                    <option value="pilote" selected>vitesse pilote</option>
                    <option value="as">vitesse as</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-star-duree aria-label="Combien de temps">
                    <option value="180">3 minutes</option>
                    <option value="120">2 minutes</option>
                    <option value="300">5 minutes</option>
                </select>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--go" data-star-go
                        title="Ouvrir la mission sur les tablettes de toute la classe"
                        >🚀 Lancer la mission</button>
                ${enMission ? `
                <button type="button" class="ec-pilote-btn" data-star-stop>■ Arrêter</button>` : ''}
            </span>
            ${resumeDeLaMissionHtml()}
            <span class="ec-pilote-dit">Perdre ses boucliers ne fait pas quitter la
               mission : ils se rechargent, et l'élève continue jusqu'au signal. Rien
               ne s'écrit au carnet — c'est un jeu de classe, comme la course.</span>`;
}

/** Ce que le professeur lit pendant la mission : le score des deux escadrons. */
function resumeDeLaMissionHtml() {
    const j = jeuDeLaClasse('star');
    if (!j) return '';
    if (j.avant > 0) {
        return `<span class="ec-pilote-dit ec-jeu-vivant">Mission annoncée —
                   <b>décollage dans ${j.avant} s</b>. Les tablettes l'apprennent à
                   leur battement, puis le cockpit s'ouvre tout seul.</span>`;
    }
    const sc = j.scores || [0, 0];
    return `<span class="ec-pilote-dit ec-jeu-vivant">En mission —
               Bleus <b class="ec-jeu-eq0">${sc[0]}</b>, Orange
               <b class="ec-jeu-eq1">${sc[1]}</b> calculs justes,
               ${j.joueurs} pilote(s), ${j.reste} s restantes.</span>`;
}

/** Ce que le professeur lit pendant que ça court : combien de karts, combien d'arrivés. */
function resumeDeLaCourseHtml() {
    const j = jeuDeLaClasse('kart');
    if (!j) return '';
    if (j.avant > 0) {
        return `<span class="ec-pilote-dit ec-jeu-vivant">Course annoncée —
                   <b>départ dans ${j.avant} s</b>. Les tablettes l'apprennent à
                   leur battement, puis la piste s'ouvre toute seule.</span>`;
    }
    return `<span class="ec-pilote-dit ec-jeu-vivant">En course —
               <b>${j.joueurs}</b> kart(s) sur la piste,
               <b>${j.arrives || 0}</b> arrivé(s), ${j.reste} s au plus.</span>`;
}

function outilPlateau() {
    return `<span class="ec-pilote-dit">Chaque joueur porte un nombre. Deux (ou
               trois) qui se retrouvent sur une case la prennent si leurs nombres
               la donnent&nbsp;: <b>7 et 8 prennent le 56</b>. Une rencontre entre
               les deux équipes partage les points.</span>
            <span class="ec-pilote-cadre" role="group" aria-label="Essayer le plateau">
                <select class="ec-champ ec-champ--mince" data-plateau-op
                        aria-label="L'opération du plateau">
                    <option value="×">× multiplication</option>
                    <option value="+">+ addition</option>
                </select>
                <!-- LES TROIS STYLES, et c'est le réglage qui décide si le jeu
                     est un jeu de maths ou une course-poursuite. Rémy : « propose
                     les 3 styles de jeu » — les voici, à essayer l'un après
                     l'autre. « En répondant » est celui où le nombre se mérite. -->
                <!-- SUR QUOI ON JOUE. Rémy, quand je lui ai demandé par quoi
                     commencer : « Choisir ce qu'on travaille ». C'était le
                     manque le plus coûteux : dans tout le reste du logiciel il
                     choisit le chapitre, et le plateau, lui, tirait dans les
                     huit tables mélangées. Un jeu qu'on ne peut pas accorder à
                     sa séance reste une récréation. -->
                <select class="ec-champ ec-champ--mince" data-plateau-quoi
                        aria-label="Sur quoi on joue">
                    <option value="tout">toutes les tables</option>
                    <option value="t2">table de 2</option>
                    <option value="t3">table de 3</option>
                    <option value="t4">table de 4</option>
                    <option value="t5">table de 5</option>
                    <option value="t6">table de 6</option>
                    <option value="t7">table de 7</option>
                    <option value="t8">table de 8</option>
                    <option value="t9">table de 9</option>
                    <option value="dures">les tables dures (6, 7, 8)</option>
                    <option value="petites">les petites (2 à 5)</option>
                    <option value="gros">les grands nombres</option>
                </select>
                <select class="ec-champ ec-champ--mince" data-plateau-style
                        aria-label="Comment on change de nombre">
                    <option value="question">en répondant</option>
                    <option value="jetons">en ramassant</option>
                    <option value="libre">librement</option>
                </select>
                <!-- LES PRÉNOMS. Rémy : « Il faudrait une option pour les
                     prénoms ». C'est une OPTION, parce qu'elle pose la
                     question qu'il avait lui-même tranchée pour le podium du
                     défi : écrire trente prénoms au tableau, c'est désigner
                     celui qui ne prend rien. Ici elle répond en échange à la
                     vraie difficulté du jeu — trouver QUI porte le 8. -->
                <select class="ec-champ ec-champ--mince" data-plateau-noms
                        aria-label="Afficher les prénoms">
                    <option value="oui">avec les prénoms</option>
                    <option value="non">sans les prénoms</option>
                </select>
                <!-- LA PÉNALITÉ. Rémy : « si on se trompe on a une pénalité ».
                     Deux façons de faire payer, et elles n'enseignent pas la
                     même chose : ÊTRE FIGÉ coûte du temps et se voit du fond
                     de la classe sans désigner personne dans le score ;
                     PERDRE DES POINTS coûte à l'équipe, ce qui est plus dur et
                     correspond à ce que « pénalité » veut dire le plus souvent
                     en classe. ELLE NE JOUE QU'AVEC LE STYLE « en répondant » :
                     c'est le seul endroit du jeu où l'on peut avoir tort. -->
                <select class="ec-champ ec-champ--mince" data-plateau-penalite
                        aria-label="Ce que coûte une erreur">
                    <option value="fige">erreur : figé 4 s</option>
                    <option value="points">erreur : −20 points</option>
                    <option value="deux">erreur : figé ET −20</option>
                    <option value="aucune">erreur : sans pénalité</option>
                </select>
                <!-- ── COMBIEN DE JOUEURS : ON LE COMPTE, ON NE LE CHOISIT PLUS

                     RÉMY, 13 novembre : « il était 15, je n'ai pas cette
                     proposition dans le nombre de joueur qui est un peu
                     arbitraire je trouve ».

                     IL AVAIT RAISON DEUX FOIS. Le déroulant ne proposait que
                     6, 12, 24 et 30 — quatre nombres qui ne sortaient de rien,
                     et aucune classe ne fait 24. Et surtout : CE NOMBRE, LE
                     LOGICIEL LE CONNAÎT. Il sait qui est en ligne, il
                     l'affiche deux onglets plus loin.

                     Le champ s'ouvre donc sur le nombre d'élèves EN LIGNE, et
                     reste un champ : le professeur qui attend deux retardataires
                     monte à 17 sans chercher son compte dans une liste. C'est
                     la règle qu'il a lui-même donnée pour le lancement — « ça
                     devrait se lancer sur ceux en ligne en fait ».

                     CE NOMBRE TAILLE LE TERRAIN : trente ronds sur douze cases
                     de large se marcheraient dessus. Il doit être le même sur
                     les trente ardoises, et il part donc dans les réglages
                     plutôt que de se déduire de qui s'est connecté — une
                     ardoise qui compterait les pions reçus dessinerait un
                     terrain qui grandit au fil de la partie. -->
                <input type="number" class="ec-champ ec-champ--court"
                       data-plateau-combien min="2" max="40" step="1"
                       value="${combienDeJoueursParDefaut()}"
                       aria-label="Combien de joueurs sur le terrain">
                <span class="ec-pilote-mot-liant">joueurs</span>
                <select class="ec-champ ec-champ--mince" data-plateau-duree
                        aria-label="Combien de temps">
                    <option value="180">3 minutes</option>
                    <option value="120">2 minutes</option>
                    <option value="300">5 minutes</option>
                </select>
                <button type="button" class="ec-pilote-btn" data-plateau-demo
                        title="Jouer une partie seul, les autres pions tenus par l'ordinateur"
                        >▶ Essayer en démo</button>
                <!-- ET LE GESTE QUI DONNE LE JEU AUX TRENTE. Il est à côté de
                     la démonstration et non ailleurs : on règle, on essaie, on
                     lance — dans cet ordre, avec les mêmes déroulants. Deux
                     endroits séparés auraient fini par ne pas lancer ce qu'on
                     venait d'essayer. -->
                <!-- LE TUTORIEL AUX TRENTE ARDOISES. Rémy : « tu me rajoutes
                     juste une option lancer le tutoriel pour le jeu ». C'est la
                     leçon pas à pas de l'étape du parcours (remarque 194),
                     envoyée comme on lance une partie ; « Lancer à la classe »
                     la remplace ensuite par la vraie partie. -->
                ${jeuDeLaClasse('lecon') ? `
                <button type="button" class="ec-pilote-btn" data-plateau-lecon-stop
                        title="Refermer le tutoriel sur les tablettes"
                        >■ Fermer le tutoriel</button>` : `
                <button type="button" class="ec-pilote-btn" data-plateau-lecon
                        title="Chaque élève suit, seul, la leçon pas à pas : la règle, « 7 × ? = 56 », puis huit manches sans chrono"
                        >📘 Lancer le tutoriel</button>`}
                <button type="button" class="ec-pilote-btn ec-pilote-btn--go"
                        data-plateau-go
                        title="Ouvrir le plateau sur les tablettes de toute la classe"
                        >🎲 Lancer à la classe</button>
                ${jeuDeLaClasse('plateau') ? `
                <button type="button" class="ec-pilote-btn" data-plateau-voir
                        title="Regarder la partie en cours, à projeter au tableau"
                        >👁 Voir la partie</button>
                <button type="button" class="ec-pilote-btn" data-plateau-stop
                        >■ Arrêter</button>` : ''}
            </span>
            ${resumeDuJeuHtml('plateau')}
            ${jeuDeLaClasse('lecon') ? `<span class="ec-pilote-dit ec-jeu-vivant">Tutoriel
                ${jeuDeLaClasse('lecon').avant > 0 ? `annoncé — <b>il s'ouvre dans ${jeuDeLaClasse('lecon').avant} s</b>`
                    : '<b>ouvert sur les tablettes</b>'}. « Lancer à la classe » le referme et ouvre la partie.</span>` : ''}
            <span class="ec-pilote-dit">En démo, les autres pions sont tenus par
               l'ordinateur&nbsp;: ils lisent le plateau avec les mêmes règles que
               vous et ne trichent pas. Flèches du clavier, ou la case voisine au
               doigt.</span>`;
}

/** ⏱ Compte à rebours — corps de l'onglet. */
function outilChrono(info, ch, enCours, defiCourt) {
    return `<!-- LE PROFESSEUR DOIT VOIR LE TEMPS QU'IL A LANCÉ.
                 Il lançait un compte à rebours et ne le voyait JAMAIS : seuls
                 ses élèves l'avaient à l'écran. Pendant que la classe regarde
                 les secondes tomber, lui devait demander « il reste combien ? »
                 — ou regarder l'écran d'un élève par-dessus son épaule.
                 Quand il tourne, le champ de réglage cède donc la place au
                 décompte lui-même, gros et lisible à bout de bras : ce n'est
                 plus le moment de régler, c'est le moment de lire. -->
            <span class="ec-pilote-cadre" role="group" aria-label="Compte à rebours">
                ${enCours ? `
                <b class="ec-chrono-reste${resteDuChrono(ch) <= 60 ? ' ec-chrono-reste--court' : ''}"
                   role="timer" aria-live="off">${enMinutes(resteDuChrono(ch))}</b>
                <span class="ec-pilote-mot-liant">${ch.aZero === 'pause'
                    ? 'puis on s\'arrête' : 'puis on termine'}</span>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--actif"
                        data-chrono-off>Arrêter</button>
                ` : `
                <input type="number" id="ec-chrono-min" class="ec-champ ec-champ--court"
                       min="1" max="180" value="${vue.chronoMin || 10}" aria-label="Minutes">
                <span class="ec-pilote-mot-liant">min,</span>
                <select id="ec-chrono-quoi" class="ec-champ ec-champ--mince"
                        aria-label="Ce qui se passe à zéro">
                    <option value="terminer">puis on termine</option>
                    <option value="pause">puis on s'arrête</option>
                </select>
                <button type="button" class="ec-pilote-btn" data-chrono>Lancer</button>
                `}
            </span>`;
}

/** 🧮 Calculatrice — corps de l'onglet. */
function outilCalc(info, ch, enCours, defiCourt) {
    return `<span class="ec-pilote-cadre">
                <span class="ec-pilote-mot-liant" data-calc-aqui>${aQuiLaCalculatrice()}</span>
                <select id="ec-calc-ou" class="ec-champ ec-champ--ou"
                        aria-label="Où la calculatrice est autorisée">
                    <option value="*">pour toute la séance</option>
                    ${exercicesSousLaMain().map(x =>
        `<option value="${esc(x.id)}">sur ${esc(x.titre)}</option>`).join('')}
                </select>
                <button type="button" class="ec-pilote-btn" data-calc-donner>Autoriser</button>
                ${(vue.reglages || []).some(x => x.mode === 'calculatrice')
        ? '<button type="button" class="ec-pilote-btn" data-calc-retirer>Retirer</button>' : ''}
            </span>`;
}

/** 🧰 Bac à sable — corps de l'onglet. */
function outilBac(info, ch, enCours, defiCourt) {
    return `<span class="ec-pilote-cadre">
                <span class="ec-pilote-mot-liant">${bacDeLaClasse()
                    ? 'fermé pour cette heure' : 'ouvert à ceux qui ont fini'}</span>
                ${bacDeLaClasse()
                    ? '<button type="button" class="ec-pilote-btn" data-bac="0">Ouvrir</button>'
                    : '<button type="button" class="ec-pilote-btn" data-bac="1">Fermer</button>'}
                ${bacDeLaClasse() ? '' : `
                <!-- COMBIEN DE TEMPS IL DURE. Rémy, interrogé sur ce qui doit
                     borner les jeux du bac : « un temps, réglé par vous ». Le
                     compte part quand l ELEVE ouvre le bac, pas à l heure de la
                     classe : celui qui finit dix minutes avant les autres a
                     droit aux mêmes dix minutes. 0 = sans limite, et c est le
                     défaut. (Pas de guillemet oblique ici : ce commentaire est
                     DANS un gabarit.) -->
                <span class="ec-pilote-mot-liant">·</span>
                <input type="number" id="ec-bac-min" class="ec-champ ec-champ--court"
                       min="0" max="120" step="5" value="${minutesDuBac()}"
                       aria-label="Minutes de bac à sable par élève"
                       data-valide-sur-entree="data-bac-minutes">
                <span class="ec-pilote-mot-liant">min par élève</span>
                <button type="button" class="ec-pilote-btn" data-bac-minutes>Poser</button>
                <!-- CE QU'IL Y A DEDANS. Rémy : « pour le bac à sable
                     j'aimerai quand même bien pouvoir éditer le contenu ».

                     LE NOYAU SAVAIT DÉJÀ RECEVOIR UNE LISTE — « la liste du
                     professeur, sinon celle par défaut », écrit dans
                     core/bacASable.js — mais rien ne la rangeait ni ne la
                     portait jusqu'à l'élève. Il manquait une colonne, un
                     aller-retour, et ce bouton.

                     L'ÉTIQUETTE DIT L'ÉTAT, et les deux états ne sont pas le
                     même : « au choix du logiciel » tant qu'on n'y a pas
                     touché, le compte sinon — zéro compris, parce qu'un bac
                     vidé exprès doit se voir. -->
                <span class="ec-pilote-mot-liant">·</span>
                <span class="ec-pilote-mot-liant" data-bac-combien>${direLesJeuxDuBac()}</span>
                <button type="button" class="ec-pilote-btn" data-bac-jeux
                        title="Choisir les jeux que vos élèves trouveront dans le bac. Sans choix, le logiciel propose ses valeurs sûres, élargies à ce que la séance vient de travailler."
                        >Choisir</button>`}
            </span>`;
}

/** 👥 La liste — corps de l'onglet. */
function outilListe(info, ch, enCours, defiCourt) {
    return `${listeDePoche()}`;
}

/** ✍ Le mot au tableau · dispenses — corps de l'onglet. */
function outilTableau(info, ch, enCours, defiCourt) {
    return `<div class="ec-pilote-bloc">
                    <span class="ec-pilote-eti">Le mot au tableau</span>
                    <p class="ec-note">Il reste affiché chez tous jusqu'à ce que vous le retiriez.</p>
                    <div class="ec-champ-ligne">
                        <input type="text" id="ec-consigne" class="ec-champ" maxlength="300"
                               placeholder="Exercice 3 page 42, en binôme"
                               value="${esc(info.notice || '')}"
                               data-valide-sur-entree="data-consigne">
                        <button type="button" class="ec-bouton" data-consigne>Afficher</button>
                        ${info.notice ? '<button type="button" class="ec-bouton ec-bouton--doux" '
                            + 'data-consigne-off>Retirer</button>' : ''}
                    </div>
                </div>

                <div class="ec-pilote-bloc">
                    <span class="ec-pilote-eti">Dispenser toute la classe d'un exercice</span>
                    <!-- RACCOURCIE (remarque 140) : 332 signes en un bloc. Ce qu'elle
                         dit reste : où aller pour un seul élève, ce que montre la
                         liste, jusqu'où vaut le retrait. -->
                    <p class="ec-note">Pour un seul élève, cliquez sur son nom. Ici, c'est quand
                       l'exercice lui-même pose problème.
                       <!-- ON DIT CE QUE LA LISTE CONTIENT, et c'est ce qui manquait : Rémy
                            a cherché un exercice sans le trouver, et rien ne lui disait ni
                            ce que le menu montrait, ni jusqu'où le retrait valait. -->
                       La liste montre <b>tous les exercices de la séance en cours</b> ; « Le
                       retirer pour tous » <b>vaut pour tous vos parcours</b>, jusqu'à ce que
                       vous l'annuliez ci-dessous.</p>
                    <div class="ec-champ-ligne">
                        <!-- ON CHOISIT L'EXERCICE, ON NE L'ÉCRIT PLUS.
                             Rémy : « il faudrait pouvoir de façon globale
                             permettre de sauter un exercice ». On pouvait
                             déjà — à condition de taper son IDENTIFIANT,
                             « calc-add », dans un champ libre. Une liste
                             déroulante sous les yeux et un identifiant à
                             retenir de tête, ce n'est pas le même geste : le
                             premier se fait en classe, le second se remet à
                             plus tard. -->
                        <select id="ec-exo" class="ec-champ"
                                aria-label="L'exercice dont on dispense la classe">
                            ${groupesDExercices().map(g => `<optgroup label="${esc(g.nom)}">${
            g.items.map(x => `<option value="${esc(x.id)}">${esc(x.titre)}${
                x.ou ? ` — ${esc(x.ou)}` : ''}</option>`).join('')}</optgroup>`).join('')
        || '<option value="">Aucun exercice au catalogue</option>'}
                        </select>
                        <!-- DEUX GESTES QUI N'ONT PAS LA MÊME PORTÉE, ET QUI
                             se ressemblaient trop. « Autoriser le saut » ouvre
                             une porte : l'élève peut passer, rien ne
                             disparaît. « Le retirer » fait disparaître
                             l'exercice pour les trente. Le second était en
                             bouton DISCRET à côté du premier en bouton plein —
                             le geste le plus fort, le moins annoncé. Il est
                             désormais marqué en rouge, il dit sa portée dans
                             son libellé, et il demande confirmation. -->
                        <button type="button" class="ec-bouton" data-saut
                                title="Les élèves en ligne verront un bouton « passer » sur cet exercice — pas les absents (l'autre demi-groupe). L'étape ne comptera ni pour ni contre eux."
                                >Autoriser le saut (élèves en ligne)</button>
                        <button type="button" class="ec-bouton ec-bouton--rouge" data-retire
                                title="L'exercice disparaît de la séance pour toute la classe.\n\nOn vous le fera confirmer, et le réglage s'annule juste en dessous."
                                >Le retirer pour tous</button>
                    </div>
                    ${reglagesHtml()}
                </div>`;
}

/**
 * LA LISTE DE POCHE — prénom, identifiant, code, et qui est en ligne.
 *
 * RÉMY : « et un onglet aussi avec la liste de classe ».
 *
 * ELLE NE REMPLACE PAS L'ÉCRAN « LES ÉLÈVES », et ne doit pas : on n'y ajoute
 * personne, on n'y renomme rien, on n'imprime pas. C'est la liste qu'on sort
 * de sa poche au milieu de l'heure pour redonner un code — rien de plus, et
 * surtout rien qui demande à réfléchir.
 *
 * LE POINT VERT VIENT DU DIRECT, qui bat toutes les cinq secondes : celui qui
 * n'arrive pas à entrer est justement celui qui n'a pas de point.
 */
function listeDePoche() {
    const l = vue.liste;
    if (!l) return '<p class="ec-note">On lit la liste…</p>';
    const eleves = [...(l.eleves || [])].sort((a, b) =>
        (a.prenom || '').localeCompare(b.prenom || '', 'fr'));
    if (!eleves.length) {
        return '<p class="ec-note">Personne dans cette classe pour l\'instant.</p>';
    }
    const maintenant = (vue.direct && vue.direct.maintenant) || 0;
    const vuDe = new Map((vue.direct && vue.direct.eleves || []).map(e => [e.id, e.vu]));
    const code = (l.classe && (l.classe.join_code || l.classe.joinCode)) || '';
    return `
    ${code ? `<p class="ec-note">Code de la classe : <b>${esc(code)}</b> — pour l'élève
        qui n'arrive pas à entrer.</p>` : ''}
    <div class="ec-poche">
        ${eleves.map(e => `<span class="ec-poche-eleve${e.ecarte ? ' ec-poche-eleve--ecarte' : ''}">
            <i class="ec-point${estEnLigne(vuDe.get(e.id), maintenant) ? ' ec-point--vert' : ''}"></i>
            <b>${esc(e.prenom)}</b>
            <code>${esc(e.login || '—')}</code>
            <span class="ec-code ec-code--petit">${esc(e.code || '—')}</span>
        </span>`).join('')}
    </div>`;
}

function aQuiLaCalculatrice() {
    const n = elevesChoisis().length;
    if (!n) return 'à toute la classe';
    return n === 1 ? 'à 1 élève coché' : `à ${n} élèves cochés`;
}

/** Les élèves cochés dans le direct, filtrés sur ceux qui y sont encore. */
function elevesChoisis() {
    const vus = new Set((((vue.direct || {}).eleves) || []).map(e => e.id));
    return [...(vue.choisis || [])].filter(id => vus.has(id));
}

/** Les réglages d'exercice en vigueur, avec de quoi les défaire. */
function reglagesHtml() {
    const r = vue.reglages;
    if (!r || !r.length) return '';
    // LE MÊME RÉGLAGE DONNÉ À QUATORZE ÉLÈVES FAIT UNE SEULE PUCE. Depuis que
    // le saut ne va qu'aux élèves en ligne, un clic écrit une ligne par élève ;
    // quatorze puces « ↷ Tables · Tom », « ↷ Tables · Léa »… noieraient l'écran.
    // On les regroupe par (geste, exercice), on dit combien, les prénoms vont
    // dans la bulle, et la croix les annule tous.
    const groupes = [];
    const parCle = new Map();
    for (const x of r) {
        const cle = x.pour ? `${x.mode}|${x.exerciseId}` : `seul|${x.id}`;
        if (!parCle.has(cle)) { const g = { x, ids: [], noms: [] }; parCle.set(cle, g); groupes.push(g); }
        const g = parCle.get(cle);
        g.ids.push(x.id);
        if (x.pour) g.noms.push(x.pour);
    }
    return `<div class="ec-puces ec-puces--reglages">
        ${groupes.map(({ x, ids, noms }) => `<span class="ec-puce"${noms.length > 1 ? ` title="${esc(noms.join(', '))}"` : ''}>
            ${x.mode === 'retire' ? '⊘' : (x.mode === 'calculatrice' ? '🧮' : '↷')} ${
        x.exerciseId === '*' ? 'toute la séance' : esc(nomDExercice(x.exerciseId))}
            ${noms.length > 1 ? `· ${noms.length} élèves` : (x.pour ? '· ' + esc(x.pour) : '· toute la classe')}
            <button type="button" class="ec-mini" data-annuler-reglage="${esc(ids.join(','))}"
                    title="Annuler ce réglage">×</button>
        </span>`).join('')}
    </div>`;
}

// --- Les gestes -------------------------------------------------------------

/**
 * L'ÉTAPE DE LA SÉANCE QUI PORTE CET EXERCICE — avec ses réglages.
 *
 * RÉMY : « voir son exercice ne montre pas la même chose ».
 *
 * L'élève ne travaille pas l'exercice du CATALOGUE : il travaille l'étape que
 * le professeur a réglée — les paliers cochés, le nombre de questions, la
 * partie de la leçon. Ouvrir l'exercice nu montrerait autre chose que ce qu'il
 * a sous les yeux, et c'est précisément ce que Rémy a photographié.
 *
 * ON CHERCHE D'ABORD DANS LA SÉANCE IMPOSÉE, puis dans les autres parcours du
 * professeur : un même exercice peut figurer dans dix parcours avec dix
 * réglages, et c'est celui de l'heure en cours qui a raison.
 *
 * Rend `null` quand on ne trouve rien — l'exercice a pu être lancé librement
 * par l'élève. L'appelant le DIT alors, plutôt que de faire passer les
 * réglages du catalogue pour les siens.
 */
/**
 * LES RÉGLAGES QUE L'ÉLÈVE A ANNONCÉS, relus depuis le bouton.
 *
 * Ils y voyagent en JSON parce que c'est là qu'on les a sous la main au moment
 * du clic — le direct se redessine entièrement à chaque battement, et garder
 * une carte d'objets à côté du HTML ferait deux vérités à tenir d'accord.
 *
 * ET L'ON SE MÉFIE DE CE QU'ON RELIT. Un attribut de page se retouche à la main
 * dans n'importe quel navigateur ; un JSON malformé ne doit pas empêcher
 * d'ouvrir l'exercice, seulement faire retomber sur la devinette.
 */
function lireReglagesDuBouton(bouton) {
    const brut = bouton && bouton.dataset ? bouton.dataset.reglages : '';
    if (!brut) return null;
    try {
        const r = JSON.parse(brut);
        return (r && typeof r === 'object' && !Array.isArray(r) && Object.keys(r).length) ? r : null;
    } catch (e) {
        return null;
    }
}

function etapeDeLaSeance(exerciceId) {
    if (!exerciceId) return null;
    const info = (vue.liste && vue.liste.classe) || {};
    const parcours = state.teacherPaths || [];
    const imposee = info.impose_path_id
        ? parcours.find(p => p && p.id === info.impose_path_id) : null;
    const ordre = imposee ? [imposee, ...parcours.filter(p => p !== imposee)] : parcours;
    for (const p of ordre) {
        const etape = (p && p.steps || []).find(st => st && st.exerciseId === exerciceId);
        if (etape) return etape;
    }
    return null;
}

/**
 * LES EXERCICES QU'ON PEUT DISPENSER, NOMMÉS.
 *
 * Ceux de la séance donnée d'abord, DANS LEUR ORDRE — c'est celui du parcours,
 * et le professeur pense « le troisième », pas « num-arrondi ». Puis ceux que
 * des élèves ont ouverts sans être dans la séance, qui existent aussi.
 */
/**
 * LES EXERCICES DE LA SÉANCE EN COURS — tous, et dans l'ordre.
 *
 * ── CE QU'ELLE NE PROPOSAIT PAS, ET POURQUOI ───────────────────────────────
 *
 * RÉMY : « parfois un exercice bugge et je ne peux pas le retirer dans
 * dispenser toute la classe d'un exercice car il n'apparaît pas dans la liste
 * déroulante », puis, quand j'ai élargi la liste à tout le catalogue : « il
 * faut simplement les exercices du parcours en cours (même ceux que les élèves
 * n'ont pas fait) ».
 *
 * IL AVAIT RAISON LES DEUX FOIS, ET MA PREMIÈRE CORRECTION ÉTAIT À CÔTÉ. Le
 * périmètre voulu était le bon depuis le début ; c'est la SOURCE qui était
 * mauvaise. On cherchait la séance imposée dans `state.teacherPaths`,
 * c'est-à-dire dans le tiroir LOCAL du navigateur : un parcours préparé sur un
 * autre poste — ou simplement un tiroir qui n'a pas encore été relu — ne s'y
 * trouve pas. `imposee` valait alors `null`, la boucle ne posait rien, et il ne
 * restait dans le menu que les exercices qu'un élève avait sous les yeux à cet
 * instant. D'où sa phrase : ceux que personne n'avait encore ouverts
 * manquaient.
 *
 * ON LIT DONC LA LISTE DU SERVEUR. `vue.seances` porte, pour chaque séance
 * donnée, le champ `exercices` — les identifiants de ses étapes, dans l'ordre
 * (voir `handleTeacherAssign` dans api/index.php, qui l'a ajouté exprès pour
 * cet écran). Elle ne dépend d'aucun tiroir local, et elle est à jour même
 * quand le professeur vient d'ajouter un exercice depuis un autre poste.
 *
 * ET CE QU'UN ÉLÈVE A OUVERT RESTE EN QUEUE : c'est le cas du jeu lancé hors
 * séance qui plante, et il n'a pas d'autre porte.
 */
function exercicesSousLaMain() {
    const info = (vue.liste && vue.liste.classe) || {};
    const out = [];
    const vus = new Set();

    const laSeance = info.impose_path_id
        ? ((vue.seances && vue.seances.seances) || [])
            .find(s => s && s.pathId === info.impose_path_id)
        : null;
    ((laSeance && laSeance.exercices) || []).forEach((id, i) => {
        if (!id || vus.has(id)) return;
        vus.add(id);
        out.push({ id, titre: `${i + 1}. ${nomDExercice(id)}` });
    });
    // LE TIROIR LOCAL EN SECOURS, et seulement en secours : il a l'avantage
    // d'être là avant que la liste des séances ne revienne du serveur.
    if (!out.length && info.impose_path_id) {
        const local = (state.teacherPaths || []).find(p => p && p.id === info.impose_path_id);
        ((local && local.steps) || []).forEach((st, i) => {
            const id = st && st.exerciseId;
            if (!id || vus.has(id)) return;
            vus.add(id);
            out.push({ id, titre: `${i + 1}. ${nomDExercice(id)}` });
        });
    }

    ((vue.direct && vue.direct.eleves) || []).forEach(e => {
        if (!e.exo || vus.has(e.exo)) return;
        vus.add(e.exo);
        out.push({ id: e.exo, titre: nomDExercice(e.exo), ou: 'ouvert par un élève' });
    });
    return out;
}

/**
 * LA LISTE DÉROULANTE DE « DISPENSER ».
 *
 * RÉMY, après une première correction trop large : « il faut simplement les
 * exercices du parcours en cours (même ceux que les élèves n'ont pas fait) ».
 *
 * ON S'EN TIENT DONC À LA SÉANCE EN COURS. J'avais ouvert le menu à tout le
 * catalogue — deux cent trente-six entrées — en croyant que le périmètre était
 * le problème ; il ne l'était pas, la SOURCE l'était (voir
 * `exercicesSousLaMain`). Un menu de deux cent trente-six lignes pour un geste
 * qui porte toujours sur la séance de l'heure fait chercher au lieu de
 * choisir.
 *
 * ET LE SECOND GROUPE RESTE, parce qu'il répond à l'autre moitié de sa
 * demande : « parfois un exercice bugge ». Un exercice ouvert par un élève
 * hors séance n'a pas d'autre porte pour être retiré.
 */
function groupesDExercices() {
    const items = exercicesSousLaMain();
    const duParcours = items.filter(x => !x.ou);
    const ouverts = items.filter(x => x.ou);
    return [
        { nom: 'La séance en cours', items: duParcours },
        { nom: 'Ouverts par un élève', items: ouverts }
    ].filter(g => g.items.length);
}

/**
 * MODIFIER DANS LA CELLULE, SANS FENÊTRE.
 *
 * RÉMY : « j'aimerais bien changer sans popup ». C'est sa ligne rouge de
 * toujours — « tu utilises des alert et prompt, on évite ! » — poussée d'un
 * cran : même une fenêtre maison est un détour quand la valeur est sous les
 * yeux. On fait donc ce que fait un tableur. La cellule devient un champ, on
 * écrit dedans, Entrée valide, Échap annule.
 *
 * TROIS CHAMPS, TROIS ROUTES, UNE SEULE MÉCANIQUE. Ce tableau est la seule
 * chose qui les distingue ; tout le reste — le pré-remplissage, la sélection,
 * la remise en état en cas de refus — est écrit une fois.
 */
const CHAMPS_MODIFIABLES = {
    prenom: { max: 60, quoi: 'le prénom', envoyer: corrigerLePrenom },
    pseudo: { max: 40, quoi: 'l\'identifiant', envoyer: renommerLEleve },
    code: { max: 12, quoi: 'le code', envoyer: nouveauCode }
};

/**
 * Ouvre une cellule à la modification. Rend faux si elle ne s'y prête pas.
 *
 * ON NE FILTRE AUCUN SIGNE À LA SAISIE. Rémy : « que ça accepte aussi le
 * point ». Un identifiant d'élève s'écrit « emma.d » : un champ qui refuserait
 * le point ne servirait à rien pour le cas le plus courant. C'est le SERVEUR
 * qui juge, et qui le dit en français quand il refuse — une règle écrite à
 * deux endroits finit toujours par diverger.
 */
function modifierDansLaCellule(cellule, redessiner) {
    if (!cellule || cellule.querySelector('input') || vue.occupe) return false;
    const champ = CHAMPS_MODIFIABLES[cellule.dataset.editer];
    const cid = vue.classe && vue.classe.id;
    const eleve = cellule.dataset.eleve;
    if (!champ || !cid || !eleve) return false;

    const avant = cellule.dataset.valeur || '';
    const dedans = cellule.innerHTML;
    const saisie = document.createElement('input');
    saisie.type = 'text';
    saisie.className = 'ec-saisie-cellule';
    saisie.value = avant;
    saisie.maxLength = champ.max;
    saisie.autocomplete = 'off';
    saisie.spellcheck = false;
    // PAS DE MAJUSCULE AUTOMATIQUE : sur un téléphone, « emma.d » deviendrait
    // « Emma.d » sans qu'on le demande, et le professeur corrigerait à la main
    // une faute que le clavier vient d'ajouter.
    saisie.setAttribute('autocapitalize', 'off');
    cellule.innerHTML = '';
    cellule.appendChild(saisie);
    saisie.focus();
    saisie.select();

    let fini = false;
    const rendre = () => { cellule.innerHTML = dedans; };

    const terminer = async (valider) => {
        if (fini) return;
        fini = true;
        const voulu = saisie.value.trim();
        if (!valider || !voulu || voulu === avant) { rendre(); return; }
        vue.occupe = true;
        const r = await champ.envoyer(cid, eleve, voulu);
        vue.occupe = false;
        if (!r || r.erreur) {
            // LE REFUS REMET LA CELLULE COMME ELLE ÉTAIT, et le dit. Laisser le
            // champ ouvert sur une valeur refusée donne à croire qu'elle est
            // prise — « emma.d est déjà pris » se lit, puis on recommence.
            rendre();
            showToast((r && r.erreur) || 'Impossible de changer ' + champ.quoi + '.', 'error');
            return;
        }
        if (r.dit) showToast(r.dit, 'success');
        if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
        if (r.codePropose) vue.liste = { ...(vue.liste || {}), codePropose: r.codePropose };
        redessiner();
    };

    saisie.addEventListener('keydown', (ev) => {
        // ON ARRÊTE LA TOUCHE ICI. La pièce écoute « Échap » pour se fermer et
        // « Entrée » pour valider le champ voisin : sans cette ligne, Échap
        // dans une cellule refermait la classe entière.
        if (ev.key === 'Enter' || ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            terminer(ev.key === 'Enter');
        }
    });
    // CLIQUER AILLEURS VALIDE, comme dans un tableur. C'est le geste qu'on
    // fait sans y penser après avoir tapé, et le perdre serait une surprise.
    saisie.addEventListener('blur', () => terminer(true));
    return true;
}

async function brancher(e, redessiner) {
    // UN CLIC AILLEURS REFERME LES MENUS DU DIRECT (« Outils », « Ranger »,
    // « Montrer ») : un menu resté ouvert cache les élèves qu'il recouvre.
    if (!(e.target.closest && e.target.closest('.dir-menu-hote'))) {
        document.querySelectorAll('.dir-menu').forEach(m => { m.hidden = true; });
    }
    // ── LA PORTE DE LA MAISON, DEPUIS LA LISTE DES CLASSES ─────────────────
    //
    // RÉMY : « j'aimerai bloquer son accès chez lui, on peut le mettre dans
    // l'onglet mes classes, là où tu affiches la liste de classe ».
    //
    // LE RÉGLAGE EXISTE, ET IL ÉTAIT AU MAUVAIS MOMENT. Il vit dans Le direct,
    // c'est-à-dire DANS une classe, derrière un onglet replié : on l'y trouve
    // pendant l'heure. Or ce geste-ci se fait AVANT, et sur plusieurs classes
    // à la suite — « je ferme tout, on verra lundi ». L'écran qui les montre
    // toutes est donc le bon.
    //
    // C'EST LE MÊME RÉGLAGE, PAS UN SECOND : les deux écrivent `hors_seance`
    // et lisent la même réponse. Deux gestes portant le même nom et faisant
    // deux choses différentes, ce dépôt l'a déjà payé (voir « Mettre en
    // pause », qui fermait le catalogue).
    //
    // ON S'ARRÊTE AVANT LA CARTE : elle est cliquable en entier, et fermer la
    // maison ouvrirait la classe par la même occasion.
    const maison = e.target.closest('[data-maison-classe]');
    if (maison) {
        e.stopPropagation();
        const cid = maison.dataset.maisonClasse;
        const ferme = maison.dataset.ferme !== '1';
        // LE MOT DU PROFESSEUR VOYAGE AVEC : `fermerHorsSeance` envoie l'ÉTAT
        // COMPLET, et poster une chaîne vide effacerait le message qu'il a
        // écrit ailleurs.
        const mot = maison.dataset.mot || '';
        const r = await fermerHorsSeance(cid, ferme, mot);
        if (r && r.erreur) { showToast(r.erreur, 'error'); return; }
        // ON RELIT LA LISTE AU SERVEUR PLUTÔT QUE DE RETOUCHER CELLE QU'ON A.
        //
        // Ma première version écrivait `c.hors_seance` dans `vue.classes` puis
        // redessinait. MESURÉ : le serveur avait bien enregistré, et la carte
        // disait toujours « Maison ouverte ». Un écran qui ment sur un réglage
        // qu'on vient de poser est pire que pas de réglage : on reclique, et
        // l'on rouvre ce qu'on venait de fermer.
        //
        // La liste coûte une requête et arrive en quelques dizaines de
        // millisecondes ; elle a l'avantage de ne pouvoir mentir sur rien.
        const l = await mesClasses();
        if (!l.erreur) vue.classes = l;
        redessiner();
        showToast(r.ferme
            ? '🏠 Porte fermée : ils ne travaillent que pendant la séance.'
            : '🏠 Porte ouverte : ils peuvent travailler à la maison.',
            r.ferme ? 'info' : 'success');
        return;
    }

    // LA COPIE DU CODE A ÉTÉ RETIRÉE — Rémy : « le code ne me sert pas, ne le
    // rend pas cliquables ». Ce chemin ne reçoit plus rien ; il reste parce
    // qu'une classe donnée avant la mise à jour peut encore porter l'attribut
    // dans un écran déjà peint, et parce qu'il ne coûte qu'une ligne.
    const copie = e.target.closest('[data-copier]');
    if (copie) {
        e.stopPropagation();
        const code = copie.dataset.copier;
        try {
            await navigator.clipboard.writeText(code);
            // « Code copié » tout court serait le même mensonge que l'étiquette
            // d'avant : le professeur colle ce code dans son cahier de textes le
            // soir, et c'est le dernier moment où l'avertissement sert.
            const mot = motApresCopie(code, vue.reglagesSite ? vue.reglagesSite.inscriptionLibre : null);
            showToast(mot.texte, mot.genre);
        } catch (err) {
            // Sans permission (ou hors HTTPS), on ne ment pas : on le montre.
            showToast('Le code est ' + code + ' — le navigateur refuse de le copier '
                + 'tout seul, il faut le sélectionner.', 'info');
        }
        return;
    }

    const el = e.target.closest('[data-ouvrir], [data-retour], [data-onglet], [data-nouvelle-classe], [data-eleve-test],'
        + '[data-resultats-scanner], [data-resultats-liste],'
        + '[data-outil-fermer], [data-dir-menu], [data-choisis-rien], [data-choisis-mot], [data-erreur-tableau],'
        // UN CROCHET NEUF DOIT ÊTRE INSCRIT ICI, et l'oublier échoue EN
        // SILENCE : le bouton existe, il a la bonne taille, la bonne
        // infobulle, les bons attributs — et le clic ne déclenche rien, parce
        // que `closest()` ne le reconnaît pas. Mesuré en ajoutant
        // « renommer » : la sonde voyait « bouton renommer 79×25 px, élève
        // Bernard Tom », puis « le clic n'ouvre aucune fenêtre ».
        + '[data-ajouter-eleve], [data-coller], [data-confirmer-import], [data-annuler-apercu], [data-code], [data-pseudo],'
        + '[data-seance-ajouter], [data-seance-retirer], [data-bac-jeux],'
        + '[data-retirer], [data-ecarter], [data-codes-communs], [data-codes-chacun],'
        + '[data-imprimer], [data-billet], [data-consigne], [data-consigne-off], [data-mot-classe],'
        + '[data-scene], [data-encourager], [data-chrono-plus], [data-chrono-projeter],'
        + '[data-mot-eleve], [data-indice-eleve], [data-pause], [data-pause-classe], [data-tout-ouvrir], [data-renommer], [data-vider], [data-supprimer],'
        + '[data-nouveau-prof], [data-retirer-prof], [data-saut], [data-retire],'
        + '[data-profs], [data-reessayer], [data-poste], [data-mur-postes],'
        + '[data-mode-libre], [data-inscription-libre], [data-reglages-defaut],'
        + '[data-imposer-rien], [data-mettre-en-cours], [data-ecran-seance],'
        + '[data-session-express], [data-express-apercu], [data-epreuve-auto], [data-echeance],'
        + '[data-profils-classe], [data-profil-eleve],'
        + '[data-maison], [data-maison-mot], [data-defi-go], [data-defi-stop], [data-defi-voir],'
        // LES DEUX ÉCRANS D'APRÈS LE DÉFI. Un crochet absent de cette liste
        // désigne un bouton qui EXISTE et qui ne fait RIEN : il se dessine, il
        // se clique, et le répartiteur ne le voit jamais. Mesuré par
        // `tools/defiEnManches.mjs`, qui a cliqué « Au tableau » sans qu'il se
        // passe quoi que ce soit — ni fenêtre, ni message, ni erreur.
        + '[data-defi-rejouer], [data-defi-tableau], [data-defi-mur], [data-plateau-demo],'
        + '[data-plateau-go], [data-plateau-stop], [data-plateau-voir], [data-plateau-lecon], [data-plateau-lecon-stop],'
        + '[data-kart-go], [data-kart-stop], [data-kart-projeter],'
        + '[data-star-go], [data-star-stop],'
        + '[data-sprint-go], [data-sprint-stop], [data-sprint-projeter],'
        + '[data-micro-go], [data-micro-stop], [data-micro-projeter],'
        + '[data-mots-go], [data-mots-stop], [data-mots-projeter],'
        + '[data-vif-demo], [data-essai-charge],'
        + '[data-chrono], [data-chrono-off], [data-bac], [data-supprimer-carte],'
        + '[data-annuler-reglage], [data-fiche], [data-saut-eleve], [data-voir-exo],'
        + '[data-choix], [data-calc-donner], [data-calc-retirer], [data-bac-minutes],'
        + '[data-calc-eleve], [data-saut-tout], [data-bilan-eleve],'
        + '[data-signalement], [data-signalements], [data-voir-photo], [data-classer],'
        + '[data-ordre-direct], [data-ordre-bilan], [data-sous-bilan], [data-bilan-pdf], [data-bilan-csv], [data-bilan-csv-onglet],'
        + '[data-feuilles-reprise], [data-feuilles-parents],'
        + '[data-outil], [data-forme-direct], [data-gerer],'
        // LA GRILLE DU DIRECT (remarque 162).
        + '[data-bilan-resume], [data-grd-case], [data-grd-col], [data-grd-fermer], [data-grd-envoyer], [data-grd-debloquer-classe], [data-grd-glisser],'
        + '[data-libre-ajout], [data-libre-retire],'
        + '[data-effacer-signal],'
        // LE LOT 3 DU QCM (remarque 101) : neutraliser, Pronote, la reprise.
        + '[data-qcm-neutre], [data-qcm-pronote], [data-qcm-reprise], [data-qcm-papier]');
    if (!el) return;
    const d = el.dataset;

    // LES RÉSULTATS DES ÉLÈVES SANS COMPTE (remarque 254) : sur cet appareil,
    // rien à demander au serveur. Le scanner s'ouvre PAR-DESSUS la liste, qui se
    // remplit pendant que les élèves passent.
    if (d.resultatsListe !== undefined) { ouvrirLesResultats(); return; }
    if (d.resultatsScanner !== undefined) {
        const f = ouvrirLesResultats();
        const s = scannerDesResultats(f.rafraichir);
        if (!s) showToast('Cet appareil n\'a pas de caméra : collez le lien de l\'élève.', 'info');
        return;
    }

    // CHANGER L'ORDRE NE DEMANDE RIEN AU SERVEUR, ET NE REDESSINE QUE LES RANGS.
    //
    // Rémy : « pour le direct ce serait bien de pouvoir faire le tri au nom ».
    //
    // CE CAS PASSE AVANT LE VERROU `vue.occupe` et avant tout `redessiner()`,
    // pour la même raison que les cases à cocher : un redessin complet du
    // direct effacerait le mot que le professeur est peut-être en train
    // d'écrire dans la barre de pilotage.
    if (d.ordreDirect !== undefined) {
        ordreDuDirect = d.ordreDirect;
        // UN STOCKAGE QUI REFUSE NE DOIT PAS EMPÊCHER LE TRI : en navigation
        // privée, `localStorage` jette à l'écriture. L'ordre vaut alors pour
        // cette séance-ci, et c'est déjà ce qu'on demandait.
        try { localStorage.setItem(CLEF_ORDRE, ordreDuDirect); }
        catch (err) { /* on range quand même, on ne s'en souviendra pas */ }
        const zone = el.closest('.ec-corps');
        const rangs = zone && zone.querySelector('.ec-rangs');
        // EN GRILLE, LES LIGNES SE RANGENT AUSSI : on la redessine comme le
        // fait le battement, sans toucher à la barre de pilotage.
        if (!rangs && zone && zone.querySelector('.grd-cadre')) rafraichirLeDirect(zone);
        if (rangs && vue.direct) {
            rangs.innerHTML = trieurDuDirect(ordreDuDirect)(
                vue.direct.eleves, vue.direct.maintenant, { enPause: classeEnPause() })
                .map(v => rangHtml(v.eleve, vue.direct.maintenant)).join('')
                + rangDeLEleveTest(vue.direct.maintenant);
        }
        // ET LES DEUX BOUTONS DISENT LEQUEL EST ACTIF : un réglage qu'on ne
        // voit pas est un réglage qu'on reclique.
        (zone ? zone.querySelectorAll('[data-ordre-direct]') : []).forEach(b => {
            const actif = b.dataset.ordreDirect === ordreDuDirect;
            b.classList.toggle('ec-ordre-btn--actif', actif);
            b.setAttribute('aria-pressed', actif ? 'true' : 'false');
            b.setAttribute('aria-checked', actif ? 'true' : 'false');
        });
        // LE MENU DIT SON CHOIX, ET SE REFERME.
        const lib = zone && zone.querySelector('[data-dir-libelle-ordre]');
        const o = ORDRES_DU_DIRECT.find(x => x.cle === ordreDuDirect);
        if (lib && o) lib.textContent = o.mot;
        document.querySelectorAll('.dir-menu').forEach(m => { m.hidden = true; });
        document.querySelectorAll('[data-dir-menu]').forEach(b => b.setAttribute('aria-expanded', 'false'));
        return;
    }

    // ── LA GRILLE : DÉPLIER UNE CASE OU UNE COLONNE, SANS ALLER AU SERVEUR ──
    //
    // Même raison que l'ordre des rangs : ce geste passe avant le verrou et ne
    // redessine que la grille, pour ne pas effacer le mot qu'on écrit peut-être
    // dans la barre de pilotage.
    //
    // CLIQUER UNE CASE, C'EST AUSSI DIRE « JE L'AI VU » : le clignotement de cet
    // élève s'arrête, et ne reprend que s'il reste encore autant de temps (voir
    // `clignote`, core/grilleDuDirect.js).
    // « ‹ › » DE LA GRILLE RÉDUITE : la fenêtre glisse d'une étape, et ne suit
    // plus la classe tant qu'on ne change pas de séance.
    if (d.grdGlisser !== undefined) {
        vue.grilleDebut = (Number.isFinite(vue.grilleDebutVu) ? vue.grilleDebutVu : 0) + Number(d.grdGlisser);
        const zone = el.closest('.ec-corps');
        if (zone) rafraichirLeDirect(zone);
        return;
    }
    if (d.grdCase !== undefined || d.grdCol !== undefined || d.grdFermer !== undefined) {
        const avant = vue.grilleOuverte;
        if (d.grdFermer !== undefined) vue.grilleOuverte = null;
        else if (d.grdCol !== undefined) {
            vue.grilleOuverte = (avant && avant.col === d.grdCol) ? null : { col: d.grdCol };
        } else {
            const meme = avant && avant.eleve === d.grdCase && avant.cle === d.grdCle;
            vue.grilleOuverte = meme ? null : { eleve: d.grdCase, cle: d.grdCle };
            const e = vue.direct && vue.direct.eleves.find(x => x.id === d.grdCase);
            const c = e && e.avancement && (e.avancement.cases || []).find(x => cleDeCase(x) === d.grdCle);
            if (c && c.etat === 'en-cours' && Number.isFinite(c.secondes)) {
                vue.vusGrille = { ...(vue.vusGrille || {}), [d.grdCase]: { cle: d.grdCle, secondes: c.secondes } };
            }
        }
        const zone = el.closest('.ec-corps');
        if (zone) rafraichirLeDirect(zone);
        return;
    }

    // ── ET CELUI DU BILAN, QUI PEUT SE PERMETTRE UN REDESSIN COMPLET ────────
    //
    // Le direct recousait les rangs à la main pour ne pas effacer le mot que le
    // professeur est peut-être en train d'écrire dans la barre de pilotage. Les
    // bilans n'ont aucun champ de saisie : on redessine donc tout, ce qui remet
    // du même coup la phrase d'en-tête d'accord avec l'ordre choisi.
    if (d.ordreBilan !== undefined) {
        ordreDesBilans = d.ordreBilan;
        try { localStorage.setItem(CLEF_ORDRE_BILAN, ordreDesBilans); }
        catch (err) { /* on range quand même, on ne s'en souviendra pas */ }
        redessiner();
        return;
    }

    // ── CHANGER D'ONGLET DE BILAN : rien à demander au serveur ──────────────
    //
    // Les trois onglets se calculent entièrement avec ce que `/teacher/report`
    // a déjà rendu — chaque ligne porte son `parSeance` et ses compétences
    // fragiles. Changer d'onglet ne coûte donc pas une requête, et répond tout
    // de suite.
    if (d.sousBilan !== undefined) {
        vue.sousBilan = d.sousBilan;
        redessiner();
        // LES CONNEXIONS SONT LE SEUL ONGLET QUI DEMANDE QUELQUE CHOSE AU
        // SERVEUR. Les trois autres se calculent avec ce que `/teacher/report`
        // a déjà rendu ; ce journal-ci vient d'une table à part, et on ne le
        // réclame qu'au moment où on le regarde — la plupart des heures, on ne
        // l'ouvre pas.
        // LES QCM AUSSI : leurs copies sont dans une table à part, et l'on ne
        // les compte qu'au moment où l'on ouvre l'onglet.
        if (d.sousBilan === 'qcm') {
            vue.bilanQcm = null;
            redessiner();
            const r = await auServeur('/teacher/qcm', { action: 'bilanClasse', classId: vue.classe && vue.classe.id });
            vue.bilanQcm = r.erreur ? { erreur: r.erreur } : r;
            redessiner();
        }
        if (d.sousBilan === 'connexions') {
            // `vue.classe.id` ET NON `cid` : `cid` est déclaré plus bas dans
            // cette même fonction, et y toucher ici jette « Cannot access
            // 'cid' before initialization » — mesuré, l'onglet restait sur
            // « On relit les connexions… » sans un mot.
            const r = await lesConnexions(vue.classe && vue.classe.id);
            vue.connexions = r.erreur ? { erreur: r.erreur } : r;
            redessiner();
        }
        return;
    }

    // ── LA FICHE D'UN ÉLÈVE, DANS « LES ÉLÈVES » ───────────────────────────
    //
    // Six boutons par ligne faisaient cent quatre-vingts boutons sur une
    // classe de trente, pour des gestes qu'on fait une fois par trimestre.
    // Ils se déplient maintenant sous la ligne — et un seul à la fois, comme
    // dans Le direct : trois fiches ouvertes et la liste ne tient plus à
    // l'écran.
    if (d.gerer !== undefined) {
        vue.eleveOuvert = vue.eleveOuvert === d.gerer ? null : d.gerer;
        redessiner();
        return;
    }

    // ── CHANGER D'OUTIL DE L'HEURE : rien à demander au serveur non plus ────
    //
    // RÉMY : « je voulais des onglets aussi ». Un second clic sur l'onglet
    // ouvert le referme — c'est ce qui rend la barre à deux lignes quand on
    // n'a plus rien à régler, et la liste des élèves est juste dessous.
    if (d.outil !== undefined) {
        // UNE CARTE DE LA GALERIE OUVRE TOUJOURS (elle ne referme pas le
        // panneau qu'on vient de quitter) et dit quel jeu vif on a touché.
        const carte = !!(e.target.closest && e.target.closest('.gjc-carte'));
        if (d.vifChoix) vue.vifChoix = d.vifChoix;
        const ouvre = carte || vue.outil !== d.outil;
        vue.outil = ouvre ? d.outil : null;
        if (ouvre && (jeuxOuverts() || d.outil === 'tableau')) vue.scene = null; // en grand (231, 232)
        redessiner();
        // ET SUR UN TÉLÉPHONE, ON VA VOIR CE QU'ON VIENT D'OUVRIR.
        //
        // RÉMY : « sur portable la zone direct est moche ». Les sept commandes
        // y sont en COLONNE (voir css/ui.css) : le panneau de celle qu'on
        // ouvre est donc jusqu'à six lignes plus bas, et sur sa capture le
        // contenu du panneau était déjà sous le bord de l'écran. Un réglage
        // qu'on ouvre et qu'on ne voit pas s'ouvrir se reclique.
        //
        // `block: 'nearest'` NE FAIT RIEN QUAND C'EST DÉJÀ VISIBLE : sur un
        // ordinateur, où le panneau suit la rangée, la page ne bouge pas d'un
        // pixel. Pas de réglage, pas de seconde mécanique.
        if (ouvre) {
            const p = document.querySelector('.ec-pilote-panneau');
            if (p && p.scrollIntoView) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        return;
    }

    // ── EN LIGNES OU EN TUILES : la même classe, regardée autrement ─────────
    //
    // Ce cas passe AVANT le verrou `vue.occupe` et avant tout aller-retour,
    // pour la même raison que l'ordre des rangs : changer de forme ne demande
    // rien au serveur, et un redessin complet effacerait le mot que le
    // professeur est peut-être en train d'écrire dans la barre.
    // LA BULLE « ENCOURAGER » (remarque 232) : un mot à cet élève, sans
    // quitter le suivi. Elle vit dans <body> (voir bulleEncourager.js).
    if (d.encourager !== undefined) {
        const { ouvrirLaBulle } = await import('./bulleEncourager.js');
        let etat = {};
        try { etat = JSON.parse(d.etat || '{}'); } catch (err) { etat = {}; }
        ouvrirLaBulle(el, { classId: vue.classe && vue.classe.id, id: d.encourager, prenom: d.prenom || '', forme: d.forme || 'equipes', etat, dit: d.dit || '' });
        return;
    }

    // 🎮 JEU ⇄ 👥 ÉLÈVES (remarque 231). Revenir à la liste pendant le résultat
    // d'une partie finie, c'est aussi dire « j'ai lu » : il ne revient pas.
    if (d.scene !== undefined) {
        vue.scene = d.scene === 'eleves' ? 'eleves' : 'jeu';
        if (d.scene === 'eleves' && vue.finDeJeu) vue.finDeJeu = null;
        redessiner();
        return;
    }

    if (d.formeDirect !== undefined) {
        vue.formeDuDirect = d.formeDirect;
        // ET LE CHOIX SE GARDE — c'est la demande de Rémy : « mets la maquette
        // en réglage ». Sans cette ligne, l'interrupteur existe mais le
        // réglage n'existe pas.
        try { localStorage.setItem(CLEF_FORME, d.formeDirect); } catch (e) { /* refusé : tant pis */ }
        redessiner();
        return;
    }

    // ── IMPRIMER LE BILAN QU'ON A SOUS LES YEUX ────────────────────────────
    //
    // RÉMY : « permettre d'imprimer un pdf que tu génères ».
    //
    // LE PAPIER REPREND L'ÉCRAN : l'ordre qu'on vient de choisir, et le tableau
    // croisé si la bascule est ouverte. `jsPDF` ne se charge qu'ici, à la
    // demande — c'est une bibliothèque de deux cents kilo-octets, et la
    // plupart des bilans se lisent sans jamais s'imprimer.
    if (d.bilanPdf !== undefined) {
        const lignes = (vue.bilans && vue.bilans.students) || [];
        if (!lignes.length) {
            showToast('Il n\'y a rien à imprimer : cette classe n\'a pas encore d\'élèves.',
                'info');
            return;
        }
        const trier = trieurDuBilan(ordreDesBilans);
        // LE PAPIER REPREND L'ONGLET QU'ON LIT : le tableau croisé n'entre
        // dans le PDF que si c'est lui qu'on regarde.
        const choisie = vue.sousBilan === 'seance' ? seanceDuDetail() : null;
        const { exporterBilanClassePdf } = await import('./bilanClassePdf.js');
        await exporterBilanClassePdf({
            classe: (vue.bilans && vue.bilans.class) || vue.classe,
            lignes: trier(lignes),
            tableau: choisie ? tableauDesExercices(lignes, choisie, trier) : null,
            nommer: nomDExercice
        });
        showToast('Le bilan est dans vos téléchargements.', 'success');
        return;
    }

    // ── LE LOT 3 DU QCM — voir ui/bilanQcm.js ─────────────────────────────
    // LES GRILLES PAPIER (remarques 109 et 110) : à la fermeture de la
    // fenêtre, le bilan se refait — les copies saisies y entrent.
    if (d.qcmPapier !== undefined) {
        const m = await import('./bilanQcm.js');
        const classe = vue.classe || {};
        await m.ouvrirSaisiePapier(d.qcmPapier || null, classe, async () => {
            const r = await auServeur('/teacher/qcm', { action: 'bilanClasse', classId: classe.id });
            vue.bilanQcm = r.erreur ? { erreur: r.erreur } : r;
            redessiner();
        });
        return;
    }
    if (d.qcmNeutre || d.qcmPronote || d.qcmReprise) {
        const m = await import('./bilanQcm.js');
        const classe = vue.classe || {};
        if (d.qcmNeutre) {
            const [id, rang, neutre] = d.qcmNeutre.split('|');
            const ok = await m.neutraliserQuestion(id, Number(rang), neutre === '1');
            if (ok) {
                const r = await auServeur('/teacher/qcm', { action: 'bilanClasse', classId: classe.id });
                vue.bilanQcm = r.erreur ? { erreur: r.erreur } : r;
                redessiner();
            }
            return;
        }
        if (d.qcmPronote) { await m.ouvrirNotesPronote(d.qcmPronote, classe); return; }
        const bilan = ((vue.bilanQcm && vue.bilanQcm.qcms) || []).find(x => x.id === d.qcmReprise);
        if (bilan) await m.ouvrirRepriseQcm(bilan, classe);
        return;
    }

    // LE TABLEUR — balayage de décembre, piste 5 (Rémy : « 5. Oui »). Le même
    // ordre que le tableau qu'on lit, et le fichier tout fait : le module
    // `core/bilanCsv.js` dit pourquoi ce sont des nombres et pas des phrases.
    // LE TABLEAU DE L'ONGLET OUVERT, EN CSV (remarque 222) : ce qu'on regarde,
    // ligne pour ligne. Les cellules sont lues à l'écran — c'est l'exception à
    // « les exports lisent la classe » : ces deux tableaux n'existent que là.
    if (d.bilanCsvOnglet !== undefined) {
        const tete = el.closest('.ec-bilan-tete');
        const zone = tete ? tete.parentElement : null;
        const lignesDe = (t) => [...t.querySelectorAll('tr')].map(tr =>
            [...tr.querySelectorAll('th, td')].map(c => c.textContent.replace(/\s+/g, ' ').trim()));
        // LES CONNEXIONS NE SONT PAS UN TABLEAU À L'ÉCRAN (des listes par jour) :
        // MESURÉ, la sonde ne recevait aucun fichier. On les prend donc dans les
        // données — une ligne par connexion : date, heure, élève, où.
        const tableaux = d.bilanCsvOnglet === 'connexions'
            ? [[['Date', 'Heure', 'Élève', 'Où'], ...((vue.connexions && vue.connexions.connexions) || []).map(l => {
                const q = new Date(l.quand);
                const ok = !Number.isNaN(q.getTime());
                return [ok ? q.toLocaleDateString('fr-FR') : '', ok ? q.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '',
                    l.prenom || '', (MOTS_DE_CONTEXTE[l.contexte] || MOTS_DE_CONTEXTE.libre)[0]];
            })]]
            : (zone ? [...zone.querySelectorAll('table')] : []).map(lignesDe);
        if (!tableaux.length || tableaux.every(t => t.length < 2)) {
            showToast('Il n\'y a pas encore de tableau à exporter ici.', 'info');
            return;
        }
        const classe = (vue.bilans && vue.bilans.class) || vue.classe || {};
        const [{ csvDeTableaux, nomDuFichierDuBilan }, { telechargerTexte }] = await Promise.all([
            import('../core/bilanCsv.js'), import('./exporter.js')]);
        telechargerTexte(nomDuFichierDuBilan(`${classe.name || classe.nom || ''}-${d.bilanCsvOnglet}`),
            csvDeTableaux(tableaux), 'text/csv');
        showToast('Le tableau est dans vos téléchargements.', 'success');
        return;
    }
    if (d.bilanCsv !== undefined) {
        const lignes = (vue.bilans && vue.bilans.students) || [];
        if (!lignes.length) {
            showToast('Il n\'y a rien à exporter : cette classe n\'a pas encore d\'élèves.', 'info');
            return;
        }
        const classe = (vue.bilans && vue.bilans.class) || vue.classe || {};
        const nom = classe.name || classe.nom || '';
        const [{ csvDuBilan, nomDuFichierDuBilan }, { telechargerTexte }] = await Promise.all([
            import('../core/bilanCsv.js'), import('./exporter.js')]);
        telechargerTexte(nomDuFichierDuBilan(nom), csvDuBilan(trieurDuBilan(ordreDesBilans)(lignes), nom),
            'text/csv');
        showToast('Le tableau est dans vos téléchargements.', 'success');
        return;
    }

    // ── LES DEUX FEUILLES QU'ON TIRE DE CE BILAN ───────────────────────────
    //
    // ON TRADUIT LES LIGNES DU SERVEUR avant de les donner aux feuilles : elles
    // lisent des élèves de bilan (`competences`), le serveur rend des lignes de
    // rapport (`weakSkills`, `strongSkills`). `elevesPourLesFeuilles` fait le
    // pont, et dit en commentaire ce que ce pont perd — l'erreur têtue, que le
    // serveur n'envoie pas.
    //
    // ET LA REPRISE EMPRUNTE LE SEUIL DU SERVEUR : l'écran vient d'écrire « à
    // reprendre » sous ces notions-là, et une feuille qui ne les reprendrait
    // pas ferait douter des deux.
    if (d.feuillesReprise !== undefined || d.feuillesParents !== undefined) {
        const lignes = (vue.bilans && vue.bilans.students) || [];
        if (!lignes.length) {
            showToast('Il n\'y a rien à en tirer : cette classe n\'a pas encore '
                + 'd\'élèves.', 'info');
            return;
        }
        const eleves = elevesPourLesFeuilles(lignes, nomCompetence);
        const quelle = (vue.bilans && vue.bilans.class) || vue.classe || {};
        const nom = quelle.name || quelle.nom || 'la classe';
        const m = await import('./feuillesDeClasse.js');
        if (d.feuillesReprise !== undefined) {
            await m.ouvrirLesReprises(eleves,
                { classe: nom, reprise: { seuil: SEUIL_DU_SERVEUR } });
        } else {
            await m.ouvrirLesPagesParents(eleves, { classe: nom });
        }
        return;
    }

    // COCHER UN ÉLÈVE NE DEMANDE RIEN AU SERVEUR, et ne redessine rien.
    //
    // Ce cas passe AVANT le verrou `vue.occupe` et avant tout `redessiner()` :
    // cocher quatre noms d'affilée pendant qu'une requête est en vol doit
    // marcher, et un redessin complet du direct effacerait le mot que le
    // professeur est peut-être en train d'écrire dans la barre. On ne touche
    // donc qu'à l'étiquette qui dit à qui l'on parle.
    if (d.choix !== undefined) {
        if (!vue.choisis) vue.choisis = new Set();
        if (vue.choisis.has(d.choix)) vue.choisis.delete(d.choix);
        else vue.choisis.add(d.choix);
        // LA CASE SUIT CE QU'ON VIENT DE DÉCIDER, ET NON L'INVERSE.
        //
        // Le geste part maintenant de l'enveloppe de 44 px, pas de la case :
        // le navigateur ne la coche donc plus tout seul. On l'accorde ici, ce
        // qui vaut aussi pour la barre d'espace — le clavier coche, l'événement
        // remonte, et l'on repose la même valeur : les deux chemins disent la
        // même chose.
        const laCase = el.querySelector('input[type="checkbox"]');
        if (laCase) laCase.checked = vue.choisis.has(d.choix);
        const eti = document.querySelector('[data-calc-aqui]');
        if (eti) eti.textContent = aQuiLaCalculatrice();
        majBarreDesChoisis();
        return;
    }

    // ── LES MENUS DU DIRECT S'OUVRENT SUR PLACE ─────────────────────────────
    //
    // « Outils ▾ », « Ranger ▾ », « Montrer ▾ » : on ne redessine rien, pour la
    // même raison que la case à cocher — un redessin effacerait le mot qu'on
    // écrit peut-être. Un seul menu ouvert à la fois.
    if (d.dirMenu !== undefined) {
        const menu = el.nextElementSibling;
        const ouvrir = !!(menu && menu.hidden);
        document.querySelectorAll('.dir-menu').forEach(m => { m.hidden = true; });
        document.querySelectorAll('[data-dir-menu]').forEach(b => b.setAttribute('aria-expanded', 'false'));
        if (menu && ouvrir) { menu.hidden = false; el.setAttribute('aria-expanded', 'true'); }
        return;
    }
    if (d.choisisRien !== undefined) {
        if (vue.choisis) vue.choisis.clear();
        document.querySelectorAll('[data-choix] input[type="checkbox"]').forEach(c => { c.checked = false; });
        const eti = document.querySelector('[data-calc-aqui]');
        if (eti) eti.textContent = aQuiLaCalculatrice();
        majBarreDesChoisis();
        return;
    }
    // L'ERREUR FRÉQUENTE, EN GRAND, POUR LA CLASSE. Rien n'est envoyé aux
    // élèves : c'est le professeur qui explique, l'écran ne fait que montrer.
    if (d.bilanResume !== undefined) {
        const m = showModal('Résumé', resumeDuBilanHtml((vue.bilans && vue.bilans.students) || []));
        // SES DEUX BOUTONS SONT CEUX DU BILAN : la fenêtre se ferme, et l'on
        // clique pour de vrai le bouton d'en dessous — un seul chemin par geste.
        if (m && m.element) m.element.addEventListener('click', (ev) => {
            // ⚡ LA RÉVISER MAINTENANT (remarque 222) : une séance express sur
            // cette notion, donnée et mise en direct comme « Session express ».
            const rev = ev.target.closest('[data-bres-reviser]');
            if (rev) {
                m.close();
                reviserLaNotion(rev.dataset.bresReviser);
                return;
            }
            const b = ev.target.closest('[data-bres]');
            if (!b) return;
            const cible = document.querySelector(`[${b.dataset.bres}]`);
            m.close();
            if (cible) cible.click();
        });
        return;
    }
    if (d.erreurTableau !== undefined) {
        const ef = vue.direct && vue.direct.erreurFrequente;
        if (!ef || !ef.exemple) return;
        const x = ef.exemple;
        showModal('Une erreur que plusieurs ont faite', `<div class="dir-tableau">
            <p class="dir-tableau-q">${afficherEnColonnes(x.question)}</p>
            <p class="dir-tableau-faux"><span>Réponse donnée</span> <b>✗ ${afficherEnColonnes(x.donne)}</b></p>
            ${x.attendu ? `<p class="dir-tableau-juste"><span>Bonne réponse</span> <b>${afficherEnColonnes(x.attendu)}</b></p>` : ''}
            <p class="ec-note">${Number(ef.eleves)} élèves l'ont faite dans le dernier quart d'heure.</p>
        </div>`);
        return;
    }
    // LA CROIX DU PANNEAU : `''` et non `null`, qui rouvrirait tout seul ce
    // qui tourne (le chrono, le défi) — voir barrePiloteHtml.
    if (d.outilFermer !== undefined) {
        vue.outil = '';
        redessiner();
        return;
    }

    // UNE SEULE ACTION À LA FOIS. Deux clics pendant que le réseau réfléchit,
    // et l'on écrit deux fois la même liste.
    if (vue.occupe) return;

    // `dire` REMPLACE LA PHRASE DU SERVEUR QUAND LE CLIENT EN SAIT PLUS.
    //
    // Le serveur ne connaît pas les TITRES des exercices — il n'a que leurs
    // identifiants. Il annonçait donc « la calculatrice est autorisée sur
    // “calc-add” », et le professeur lisait un nom de code pour un exercice qui
    // s'appelle « Additions Mystères ». Ici, `nomDExercice` le sait.
    const fait = async (promesse, surSucces, dire = '') => {
        vue.occupe = true;
        const r = await promesse;
        vue.occupe = false;
        if (r && r.erreur) { showToast(r.erreur, 'error'); return null; }
        if (dire) showToast(dire, 'success');
        else if (r && r.dit) showToast(r.dit, 'success');
        if (surSucces) surSucces(r);
        redessiner();
        return r;
    };

    // SE METTRE À LA PLACE D'UN ÉLÈVE, SANS QUITTER SA PLACE DE PROFESSEUR.
    //
    // Rémy : « comment je pourrais simuler un mode élève et prof simultané,
    // pour être sûr que ça fonctionne ».
    //
    // On ouvre une seconde fenêtre sur la MÊME application et le MÊME serveur,
    // avec le billet de cet élève-là. Elle range ce qu'elle sait dans un tiroir
    // à part (voir le préambule d'`index.html`), si bien que les deux fenêtres
    // ne se déconnectent pas l'une l'autre : le professeur peut regarder son
    // direct d'un côté pendant que « l'élève » travaille de l'autre.
    //
    // ON N'ATTEND RIEN AVANT D'OUVRIR. `window.open` appelé après un `await`
    // n'est plus rattaché au clic, et le navigateur le bloque comme une
    // fenêtre surgissante. C'est pour cela que ce cas passe avant tous les
    // autres, et qu'il ne demande rien au serveur.
    // LE MUR DES POSTES — UNE SEULE FENÊTRE, PLUSIEURS CADRES.
    //
    // UNE et non plusieurs : un navigateur n'autorise qu'UNE fenêtre
    // surgissante par geste de l'utilisateur. Quatre `window.open` d'affilée,
    // et trois sont bloqués en silence — le professeur croirait à une panne.
    if (d.murPostes !== undefined) {
        const combien = Math.max(2, Math.min(10, Number(d.murPostes) || 4));
        const liste = ((vue.liste && vue.liste.eleves) || [])
            .filter(e => !e.sansBillet && e.login)
            .slice(0, combien);
        if (liste.length < 2) {
            showToast('Il faut au moins deux élèves avec un billet pour ouvrir un mur.', 'info');
            return;
        }
        // LES CODES DANS LE FRAGMENT, jamais dans la requête : un fragment ne
        // part pas au serveur, donc ni journal, ni référent, ni historique
        // d'intermédiaire. `postes.html` l'efface dès qu'il l'a lu.
        const billets = liste.map(e => `${e.login}/${e.code || ''}`).join(',');
        const f = window.open(
            `postes.html#eleves=${encodeURIComponent(billets)}`,
            'atoutmath-mur-postes',
            'width=1400,height=900'
        );
        if (!f) {
            showToast('Le navigateur a bloqu\u00e9 la fen\u00eatre. Autorisez les '
                + 'fen\u00eatres surgissantes pour ce site, puis r\u00e9essayez.', 'error');
            return;
        }
        showToast(`${liste.length} postes ouverts : ${liste.map(e => e.login).join(', ')}. `
            + 'Chacun a son tiroir de stockage — leurs travaux arrivent dans votre Direct.',
            'success', 8000);
        return;
    }

    if (d.poste !== undefined) {
        const f = window.open(
            adresseDuPoste({ login: d.poste, code: d.posteCode || '' }),
            'atoutmath-poste-' + d.poste,
            'width=980,height=860'
        );
        if (!f) {
            showToast('Le navigateur a bloqu\u00e9 la seconde fen\u00eatre. Autorisez les '
                + 'fen\u00eatres surgissantes pour ce site, puis r\u00e9essayez.', 'error');
        }
        return;
    }

    // ── RENDRE LES PROFILS, À TOUTE LA CLASSE ───────────────────────────────
    //
    // Rémy : « il ne peut accéder à son profil que si je l'y autorise ». Le
    // geste de fin d'heure, en un clic pour les trente.
    if (d.profilsClasse !== undefined) {
        const ouvert = d.profilsClasse === '1';
        await fait(ouvrirLesProfils(vue.classe.id, ouvert), () => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.impose_profil_ouvert = ouvert;
            }
        });
        return;
    }

    // ET À UN SEUL ÉLÈVE — celui qui a fini en avance, celui qu'on envoie
    // relire son carnet d'erreurs. Le direct est l'écran où Rémy le voit
    // travailler, donc c'est là que le geste se prend.
    if (d.profilEleve !== undefined) {
        const ouvert = d.ouvert === '1';
        const prenom = d.prenom || 'Cet élève';
        await fait(ouvrirLeProfil(vue.classe.id, d.profilEleve, ouvert), () => {
            // ON RETOUCHE LA LIGNE QU'ON A SOUS LES YEUX plutôt que d'attendre
            // le battement du direct : il passe toutes les dix secondes, et un
            // bouton qui met dix secondes à changer d'avis se reclique.
            const lui = ((vue.direct && vue.direct.eleves) || [])
                .find(x => x.id === d.profilEleve);
            if (lui) lui.profilOuvert = ouvert;
        }, ouvert
            ? `${prenom} retrouve son profil.`
            : `Le profil de ${prenom} se referme : il le retrouve selon la règle de la classe.`);
        return;
    }

    // ── LA SESSION EXPRESS : DIX MINUTES, UN CLIC ──────────────────────────
    //
    // RÉMY : « je vais sur la classe, je clique session express et hop », puis
    // « on pourrait même donner un code express ».
    //
    // TROIS GESTES EN UN, ET C'EST TOUT L'INTÉRÊT : on fabrique la séance, on
    // la monte au serveur, on l'impose. Séparés, ils demanderaient de passer
    // par l'atelier, la bibliothèque et cette liste — trois écrans pour dix
    // minutes de jeu, c'est-à-dire qu'on ne le ferait pas.
    //
    // ET LE CODE S'AFFICHE APRÈS, pas avant : il ne sert qu'à ceux qui ne sont
    // PAS dans la classe — la tablette prêtée, le groupe du fond, la classe du
    // collègue. Ceux qui sont inscrits l'ont déjà reçue sans rien taper.
    // ── L'APERÇU DE LA SESSION EXPRESS ─────────────────────────────────────
    //
    // RÉMY, 1er décembre : « on pourrait avoir des apercus pour automatisme et
    // session express ». Le bouton d'à côté lance chez TOUTE la classe en un
    // clic — c'est sa raison d'être, « je clique session express et hop » —,
    // et l'on ne savait donc quels jeux partaient qu'une fois partis.
    //
    // L'APERÇU DIT CE QUI PARTIRA, ET LE LAISSE ESSAYER. La liste des jeux est
    // EXACTEMENT celle du lancement : `sessionExpressDeLaClasse` est la même
    // fabrique pour les deux, et elle ne tire rien au hasard. « Voir comme un
    // élève » ouvre la séance en ESSAI — rien n'est donné à la classe, rien
    // n'est écrit — et l'on revient ici en la quittant, le bouton de lancement
    // sous la main.
    if (d.expressApercu !== undefined) {
        const minutes = Number(d.expressApercu) || MINUTES_PAR_DEFAUT;
        const seance = sessionExpressDeLaClasse(minutes);
        if (!seance.steps.length) {
            showToast('Aucun jeu disponible pour une session express.', 'error');
            return;
        }
        const jeux = seance.steps.map(p => getExerciseById(p.exerciseId)).filter(Boolean);
        const m = showModal(`Aperçu — ${seance.name}`,
            `<p>Voici ce que la classe recevra : ${jeux.length} jeu${jeux.length > 1 ? 'x' : ''} de mathématiques,
                <b>tous ouverts dès le départ</b>. Rien n'est noté.</p>
             <ol class="ec-express-jeux">${jeux.map(e => `<li><b>${esc(e.title)}</b>${e.instruction
                ? `<span class="ec-note ec-note--bloc">${esc(String(e.instruction).split(/(?<=[.!?])\s/)[0])}</span>` : ''}</li>`).join('')}</ol>
             <div class="ec-echeance-gestes">
                <button type="button" class="ec-bouton ec-bouton--doux" data-apercu-voir>👁 Voir comme un élève</button>
                <button type="button" class="ec-bouton ec-bouton--express" data-apercu-lancer>⚡ Lancer pour la classe</button>
             </div>
             <p class="ec-note">« Voir comme un élève » ne donne rien à la classe et n'enregistre rien.</p>`,
            { width: '520px' });
        const boite = m && m.element;
        if (!boite) return;
        boite.querySelector('[data-apercu-voir]').onclick = () => {
            m.close();
            // ON REVIENT À L'APERÇU EN QUITTANT : c'est de là qu'on lance.
            voirCommeUnEleve(seance, () => {
                const b = document.querySelector('[data-express-apercu]');
                if (b) b.click();
            });
        };
        boite.querySelector('[data-apercu-lancer]').onclick = () => {
            m.close();
            const b = document.querySelector('[data-session-express]');
            if (b) b.click();
        };
        return;
    }

    if (d.sessionExpress !== undefined) {
        const minutes = Number(d.sessionExpress) || MINUTES_PAR_DEFAUT;
        const seance = sessionExpressDeLaClasse(minutes);
        if (!seance.steps.length) {
            showToast('Aucun jeu disponible pour une session express.', 'error');
            return;
        }
        const ecran = !!(document.querySelector('[data-ecran-seance]') || {}).checked;
        const r = await fait(donnerAuServeur(seance, vue.classe.id), null);
        if (!r) return;
        await fait(imposerLaSeance(vue.classe.id, seance.id, ecran), () => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.impose_path_id = seance.id;
                vue.liste.classe.impose_ecran_seance = ecran;
            }
        }, `${seance.name} est en cours.`);
        const code = Shortcodes.encodePath(seance);
        // ON MONTRE LE CODE EN GRAND, et on dit à quoi il sert. Un code qu'on
        // doit chercher dans un sous-menu n'est pas un code express.
        // `showModal(titre, html, options)` EST POSITIONNEL. Lui passer un
        // objet comme premier argument ne lève aucune erreur : la fenêtre
        // s'ouvre avec « [object Object] » en titre et un corps vide, et le
        // code ne s'affiche nulle part. Mesuré par la sonde, qui n'a pas
        // trouvé `.ec-express-code`.
        showModal(seance.name,
            `<p>Elle vient de s'ouvrir chez vos élèves, sans qu'ils aient rien à lancer.</p>
             <p class="ec-express-code">${esc(code)}</p>
             <p class="ec-note">À dicter à qui n'est pas dans la classe — une tablette
                prêtée, un groupe, la classe d'un collègue. Ils le tapent sur l'accueil.</p>
             <p class="ec-note">${seance.steps.length} jeu${seance.steps.length > 1 ? 'x' : ''}
                de mathématiques. Rien n'est noté : c'est du jeu, pas une interrogation.</p>`,
            { width: '460px' });
        return;
    }

    // ── L'ÉPREUVE D'AUTOMATISMES ───────────────────────────────────────────
    //
    // RÉMY, 28 novembre : « des épreuves à automatismes comme c'est demandé.
    // 10 questions de 10 thèmes différents », puis « Propose 10 thèmes et je
    // peux choisir ».
    //
    // La séance part au serveur et s'impose comme la session express — même
    // chemin, même code.
    if (d.epreuveAuto !== undefined) {
        // LA FENÊTRE A ÉTÉ REPENSÉE LE 30 NOVEMBRE — Rémy : « il y a qqch à
        // repenser dans ce que l'on met dedans, j'ai du mal », puis, les
        // maquettes vues : « Ok allons-y pour les automatismes je te fais
        // confiance ». Elle vit dans ui/fenetreAutomatismes.js : à gauche ce
        // que la classe a vu (coché une fois, gardé au serveur), à droite les
        // dix QUESTIONS, que l'on peut changer une à une. Ici, on ne fait que
        // lui donner la classe et les trois portes vers le serveur.
        const info = (vue.liste && vue.liste.classe) || vue.classe || {};
        const classId = vue.classe && vue.classe.id;
        ouvrirLaFenetreDAutomatismes({
            nomDeLaClasse: info.name || (vue.classe && vue.classe.name) || '',
            niveau: niveauDe(niveauDeLInfo(info)),
            reglage: info.automatismes || null,
            bilans: (vue.bilans && vue.bilans.students) || [],
            garder: async (reglage) => {
                const r = await garderLesAutomatismes(classId, reglage);
                // LA LISTE EN MÉMOIRE SUIT : la fenêtre rouverte dans la minute
                // doit montrer ce qu'on vient de cocher, sans recharger la classe.
                if (r && !r.erreur && vue.liste && vue.liste.classe) vue.liste.classe.automatismes = r.reglage || reglage;
                return r;
            },
            bilanFrais: () => auServeur('/teacher/report', { classId }).then(r => (r && r.students) || null),
            // L'APERÇU : le MÊME sujet que celui de la fenêtre — mêmes thèmes,
            // mêmes clefs, même graine —, joué en essai. Rien ne part au serveur.
            apercu: ({ niveau, themes, clefs, graine }, retour) =>
                voirCommeUnEleve(faireUneEpreuve({ niveau, themes, clefs, graine }), retour),
            // « ENVOYER PAR LIEN » — Rémy, 2 décembre : « pouvoir les envoyer en
            // lien noté et corrigé si l'élève a des difficultés ». C'est la
            // MÊME épreuve que « Lancer » fabrique (`faireUneEpreuve` : une
            // copie, une note sur 10, la réponse à la fin), donnée par la
            // fenêtre de partage qui sert déjà aux séances : lien, QR, affiche.
            //
            // RIEN NE PART AU SERVEUR ICI : le lien PORTE le sujet. Et la copie
            // remonte seule dans les bilans si l'élève l'ouvre depuis son
            // compte — le serveur range par thème toute réponse qui en porte
            // un, quel que soit le chemin par lequel elle est venue.
            //
            // PAS DE « BOÎTE À JEUX » pour une épreuve : elle y perdrait sa
            // note et son corrigé, c'est-à-dire ce pour quoi on l'envoie.
            partager: ({ niveau, themes, clefs, graine }, { pour } = {}) => {
                const seance = faireUneEpreuve({ niveau, themes, clefs, graine,
                    nom: pour ? `Automatismes ${niveau} — ${pour}` : '' });
                import('./partagerParcours.js').then(({ ouvrirPartage }) => ouvrirPartage(seance, {
                    nom: seance.name, sansBoite: true, sansRaisons: true,
                    aSavoir: `${pour ? `La feuille de ${pour}` : 'Cette épreuve'} : dix questions sur une seule copie, `
                        + 'une note sur 10, et à la fin la bonne réponse avec « Voir comment faire » sous chaque erreur. '
                        + 'Ouverte depuis un compte d\'élève, la copie arrive dans vos bilans ; sans compte, '
                        + 'elle se fait quand même, et rien ne remonte.'
                }));
            },
            lancer: async ({ niveau, themes, clefs, graine }) => {
                const seance = faireUneEpreuve({ niveau, themes, clefs, graine });
                const ecran = !!(document.querySelector('[data-ecran-seance]') || {}).checked;
                const r = await fait(donnerAuServeur(seance, classId), null);
                if (!r) return false;
                const ok = await fait(imposerLaSeance(classId, seance.id, ecran), () => {
                    if (vue.liste && vue.liste.classe) {
                        vue.liste.classe.impose_path_id = seance.id;
                        vue.liste.classe.impose_ecran_seance = ecran;
                    }
                }, `${seance.name} : l'épreuve est en cours.`);
                return !!ok;
            }
        });
        return;
    }

    // ── « À RENDRE POUR… » : LE DEVOIR À LA MAISON ──────────────────────────
    //
    // RÉMY, 18 novembre : « une séance qui s'ouvre et se ferme toute seule à une
    // date, et le tableau de qui l'a faite. »
    //
    // QUATRE PROPOSITIONS ET UN CHAMP DE DATE. Un champ seul demande six gestes
    // pour une décision qui en vaut un — et les quatre dates que voici
    // couvrent ce qu'on donne vraiment : la fin de l'heure, le cours suivant,
    // le week-end, la semaine. Voir `PROPOSITIONS` dans `core/devoir.js`.
    //
    // PAS DE `prompt` NI DE `confirm` : « tu utilises des alert et prompt, on
    // évite ! ». C'est `showModal`, et il est POSITIONNEL — titre, HTML,
    // options.
    if (d.echeance) {
        const pathId = d.echeance;
        const nom = d.nom || 'cette séance';
        // LE CROCHET NE S'APPELLE PAS `data-quand` : c'est le nom que portent
        // les quatre PROPOSITIONS de la fenêtre, et la sonde comptait cinq
        // boutons au lieu de quatre — la ligne de la séance répondait au même
        // sélecteur. Deux choses différentes ne portent pas le même nom.
        const deja = d.echeanceDeja ? Number(d.echeanceDeja) : null;
        const propos = propositionsDe();
        const pourChamp = (t) => {
            const dte = new Date(t);
            return new Date(dte.getTime() - dte.getTimezoneOffset() * 60000)
                .toISOString().slice(0, 16);
        };
        const m = showModal(`À rendre pour… — ${nom}`,
            `<p>La séance se ferme toute seule à cette date. Ce qui arrive après ne
                compte plus pour la note du devoir, mais elle <b>reste ouverte à
                l'entraînement</b> : l'élève en retard travaille quand même.</p>
             <div class="ec-echeances">${propos.map(p => `
                <button type="button" class="ec-bouton ec-bouton--doux" data-quand="${p.quand}">
                    ${esc(p.nom)}<span class="ec-note">${esc(dateDite(p.quand))}</span>
                </button>`).join('')}</div>
             <!-- LES TROIS CROCHETS DE CETTE FENETRE COMMENCENT PAR
                  « echeance- », ET CE N'EST PAS DE LA COQUETTERIE : le
                  repartiteur de l'ecran ecoute une liste de crochets, et
                  l'epreuve des crochets refuse tout bouton qui n'y est pas —
                  « ils s'afficheront normalement et NE FERONT RIEN au clic ».
                  Un crochet qui PORTE le nom d'un crochet ecoute est reconnu
                  comme son compagnon ; c'est la regle du depot, et elle evite
                  d'allonger la liste d'un nom par bouton de fenetre.
                  (Sans accents : ce commentaire vit DANS un gabarit.) -->
             <label class="ec-echeance-date">Ou une autre date :
                <input type="datetime-local" data-echeance-date
                       value="${esc(pourChamp(deja || propos[2].quand))}">
             </label>
             <div class="ec-echeance-gestes">
                <button type="button" class="ec-bouton" data-echeance-poser>Poser cette date</button>
                ${deja ? '<button type="button" class="ec-bouton ec-bouton--doux"'
        + ' data-echeance-sans>Plus de date</button>' : ''}
             </div>
             <p class="ec-note">Les élèves la voient sur leur séance, et le compte
                « rendus » apparaît ici dès qu'elle est posée.</p>`,
            { width: '520px' });
        const poser = async (quand) => {
            const verdict = echeanceTenable(quand);
            if (!verdict.ok) { showToast(verdict.pourquoi, 'error'); return; }
            const { poserLEcheance } = await import('../core/espaceProf.js');
            const r = await poserLEcheance(vue.classe.id, pathId, verdict.quand);
            if (r && r.erreur) { showToast(`Le serveur n'a pas pris la date — ${r.erreur}`, 'error'); return; }
            if (m && m.close) m.close();
            showToast(verdict.quand
                ? `${nom} : à rendre ${dateDite(verdict.quand)}.`
                : `${nom} : plus d'échéance.`, 'success');
            // ON RELIT LE SERVEUR PLUTÔT QUE DE RETOUCHER L'ÉCRAN : c'est lui
            // qui compte les rendus, et une ligne qu'on corrigerait à la main
            // afficherait la date neuve avec le compte d'avant.
            const frais = await seancesDeLaClasse(vue.classe && vue.classe.id);
            vue.seances = frais.erreur ? { erreur: frais.erreur } : frais;
            redessiner();
        };
        // `showModal` REND `{ close, element }`, ET NON L'ÉLÉMENT. Écrit
        // `m.querySelectorAll(...)` d'abord : « m.querySelectorAll is not a
        // function », levée dans un écouteur, donc AUCUN bouton de la fenêtre
        // n'était branché — elle s'ouvrait, on cliquait, rien ne se passait, et
        // la ligne de la séance restait sans date. Trouvé par la sonde, pas par
        // la lecture.
        const boite = m && m.element;
        if (boite) {
            boite.querySelectorAll('[data-quand]').forEach(b => {
                b.onclick = () => poser(Number(b.dataset.quand));
            });
            const champ = boite.querySelector('[data-echeance-date]');
            (boite.querySelector('[data-echeance-poser]') || {}).onclick = () =>
                poser(champ && champ.value ? new Date(champ.value).getTime() : null);
            // « PLUS DE DATE » PASSE PAR LA MÊME ROUTE, avec `null` : c'est la
            // clef PRÉSENTE et vide qui efface, voir `poserLEcheance`.
            (boite.querySelector('[data-echeance-sans]') || {}).onclick = () => poser(null);
        }
        return;
    }

    // METTRE UNE SÉANCE EN COURS, DEPUIS LA LISTE DES SÉANCES.
    //
    // Le geste existait — un menu déroulant, au fond de l'onglet « En cours ».
    // Rémy ne l'a pas trouvé, et il a raison de ne pas l'avoir cherché là : on
    // choisit la séance du jour en regardant la liste des séances, pas en
    // déroulant un menu ailleurs. Même route, même effet.
    if (d.mettreEnCours) {
        // LA CASE DU PLEIN ÉCRAN PART AVEC L'IMPOSITION, et on la lit à cet
        // instant plutôt que de la garder quelque part : ce qu'elle montre est
        // ce que le professeur veut.
        const ecran = !!(document.querySelector('[data-ecran-seance]') || {}).checked;
        await fait(imposerLaSeance(vue.classe.id, d.mettreEnCours, ecran), () => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.impose_path_id = d.mettreEnCours;
                vue.liste.classe.impose_ecran_seance = ecran;
            }
        });
        return;
    }
    if (d.ecranSeance !== undefined) {
        // ON LA COCHE PENDANT QU'UNE SÉANCE EST EN COURS : elle se réapplique
        // tout de suite. Sans séance imposée, il n'y a rien à appliquer — la
        // case garde sa valeur et partira avec la prochaine imposition.
        const ecran = !!el.checked;
        // LA PASTILLE DIT L'ÉTAT : elle change avec la case, sans attendre un redessin.
        const etat = document.querySelector('[data-etat-ecran]');
        if (etat) etat.textContent = ecran ? 'oui' : 'non';
        const encours = (vue.liste && vue.liste.classe && vue.liste.classe.impose_path_id) || '';
        if (vue.liste && vue.liste.classe) vue.liste.classe.impose_ecran_seance = ecran;
        if (!encours) return;
        await fait(imposerLaSeance(vue.classe.id, encours, ecran), () => {});
        return;
    }
    if (d.imposerRien !== undefined) {
        await fait(imposerLaSeance(vue.classe.id, ''), () => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.impose_path_id = null;
                // LE PLEIN ÉCRAN S'ÉTEINT AVEC LA SÉANCE, côté serveur comme
                // ici : un drapeau qui lui survivrait reviendrait tout seul la
                // semaine suivante sur une séance qui ne l'a pas demandé.
                vue.liste.classe.impose_ecran_seance = false;
            }
        });
        return;
    }

    if (d.chrono !== undefined) {
        const min = Number((document.getElementById('ec-chrono-min') || {}).value || 0);
        const quoi = (document.getElementById('ec-chrono-quoi') || {}).value || 'terminer';
        // ON RETIENT LA DURÉE CHOISIE. Le champ revenait à 10 dès qu'on lançait,
        // puis à 10 encore après l'arrêt : le professeur qui donne toujours
        // sept minutes devait les retaper à chaque fois, et ne pouvait pas
        // relire ce qu'il venait de lancer.
        if (min > 0) vue.chronoMin = min;
        await fait(lancerLeChrono(vue.classe.id, min, quoi), prendreLeChrono);
        return;
    }

    if (d.chronoOff !== undefined) {
        await fait(arreterLeChrono(vue.classe.id), prendreLeChrono);
        return;
    }

    if (d.chronoPlus !== undefined) {
        await fait(allongerLeChrono(vue.classe.id, Number(d.chronoPlus) || 0), prendreLeChrono);
        return;
    }

    // LE PLEIN ÉCRAN SE POSE SUR LE CADRE, PAS SUR LE CHRONO : le battement
    // réécrit le contenu de `.ec-rangs` toutes les dix secondes, et un élément
    // remplacé sort du plein écran sans prévenir.
    if (d.chronoProjeter !== undefined) {
        const cadre = el.closest('.ec-rangs');
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (cadre && cadre.requestFullscreen) cadre.requestFullscreen().catch(() => showToast('Le plein écran est refusé par ce navigateur.', 'error'));
        return;
    }

    if (d.reessayer !== undefined) {
        vue.erreur = ''; vue.classes = null;
        redessiner();
        const l = await mesClasses();
        if (l.erreur) vue.erreur = l.erreur; else vue.classes = l;
        redessiner();
        return;
    }

    // LE MODE LIBRE — on bascule, et l'on croit le SERVEUR, pas le bouton.
    //
    // La route rend l'état après écriture. On pourrait inverser la valeur
    // localement et redessiner tout de suite ; l'écran dirait alors « ouvert »
    // même si le serveur a refusé, et le professeur croirait avoir ouvert le
    // catalogue à trente élèves. On attend, on lit, on affiche ce qui EST.
    if (d.inscriptionLibre !== undefined) {
        const cible = d.inscriptionLibre !== '1';
        await fait(reglagesDuSite({ inscriptionLibre: cible }), (r) => {
            vue.reglagesSite = r.reglages || vue.reglagesSite;
            noterReglagesSite(vue.reglagesSite);
            showToast(cible
                ? 'L\'inscription libre est ouverte : un élève peut se déclarer avec le code de la classe.'
                : 'L\'inscription libre est fermée : seuls les billets ouvrent la porte.',
                'success');
        });
        return;
    }

    if (d.modeLibre !== undefined) {
        const cible = d.modeLibre !== '1';
        await fait(reglagesDuSite({ modeLibre: cible }), (r) => {
            vue.reglagesSite = r.reglages || vue.reglagesSite;
            // L'application entière suit : la porte d'entrée, la barre du haut.
            // Sans cet avis, le professeur verrait son propre écran inchangé et
            // se demanderait si le bouton a marché.
            noterReglagesSite(vue.reglagesSite);
            showToast(cible
                ? 'Le catalogue est ouvert aux élèves.'
                : 'Le catalogue est refermé : les élèves ne voient que ce que vous donnez.',
                'success');
        });
        return;
    }

    if (d.signalement !== undefined) {
        const cible = d.signalement !== '1';
        await fait(reglagesDuSite({ signalement: cible }), (r) => {
            vue.reglagesSite = r.reglages || vue.reglagesSite;
            noterReglagesSite(vue.reglagesSite);
            showToast(cible
                ? 'Vos élèves ont maintenant un bouton pour signaler un problème.'
                : 'Le bouton de signalement est retiré des écrans des élèves.',
                'success');
        });
        return;
    }

    // LA MÊME FENÊTRE QUE Préparer → Réglages → « Réglages par défaut ».
    if (d.reglagesDefaut !== undefined) {
        import('./reglagesParDefaut.js').then(m => m.ouvrirReglagesParDefaut()).catch(() => {});
        return;
    }

    if (d.signalements !== undefined) {
        vue.ou = 'signalements'; vue.signalements = null; vue.erreur = '';
        redessiner();
        const l = await lesSignalements();
        if (l.erreur) vue.erreur = l.erreur;
        else vue.signalements = Array.isArray(l.signalements) ? l.signalements : [];
        redessiner();
        return;
    }

    if (d.voirPhoto !== undefined) {
        // LA PHOTO S'AFFICHE SOUS SON SIGNALEMENT, pas dans une fenêtre. On la
        // regarde EN LISANT ce que l'élève a écrit — les deux ensemble disent
        // ce que ni l'un ni l'autre ne dit seul, et une fenêtre par-dessus
        // cacherait justement le texte.
        const hote = document.querySelector(`[data-photo-de="${d.voirPhoto}"]`);
        if (!hote) return;
        if (!hote.hidden) { hote.hidden = true; hote.innerHTML = ''; return; }
        hote.hidden = false;
        hote.innerHTML = '<p class="ec-note">On la charge…</p>';
        const r = await photoDuSignalement(d.voirPhoto);
        if (r.erreur || !r.image) {
            hote.innerHTML = `<p class="ec-note">${esc(r.erreur || 'Cette photo est introuvable.')}</p>`;
            return;
        }
        // `src` POSÉ EN PROPRIÉTÉ, PAS DANS LE GABARIT : l'URL fait des
        // centaines de milliers de signes, et la faire passer par une chaîne
        // HTML échappée la recopierait deux fois pour rien.
        hote.innerHTML = '<img class="ec-signal-image" alt="La photo envoyée par l\'élève">';
        hote.firstChild.src = r.image;
        return;
    }

    if (d.classer !== undefined) {
        await fait(classerSignalement(d.classer, d.vers === '1'), () => {
            const s = (vue.signalements || []).find(x => x.id === d.classer);
            if (s) s.traite = d.vers === '1';
        });
        return;
    }

    if (d.effacerSignal !== undefined) {
        // ON DEMANDE AVANT D'EFFACER — un signalement ne se refait pas, et
        // l'élève qui l'a écrit ne saura jamais qu'il a disparu. Pas de mot à
        // recopier ici, contrairement aux gestes qui touchent une classe : on
        // efface une ligne, pas trente élèves, et exiger « EFFACER » au clavier
        // pour chacune ferait qu'on n'en effacerait plus aucune.
        const id = d.effacerSignal;
        showConfirm(
            'Effacer ce signalement ? Pour le sortir de la liste sans le perdre, '
            + 'il y a « C\'est réglé ».',
            () => fait(effacerSignalement(id), () => {
                vue.signalements = (vue.signalements || []).filter(x => x.id !== id);
            }, 'Signalement effacé.'),
            { titre: 'Effacer ce signalement', bouton: 'Effacer' });
        return;
    }

    if (d.profs !== undefined) {
        vue.ou = 'profs'; vue.profs = null; vue.erreur = '';
        redessiner();
        const l = await lesProfesseurs();
        if (l.erreur) vue.erreur = l.erreur;
        else { vue.profs = l.professeurs; vue.fondateur = !!l.vousEtesLeFondateur; }
        redessiner();
        return;
    }

    // L'ÉLÈVE TEST (remarque 227). Pas d'attente avant d'appeler : la fenêtre
    // doit s'ouvrir DANS le clic, sans quoi le navigateur la bloque.
    if (d.eleveTest !== undefined && vue.classe) {
        const menu = el.closest('details');
        if (menu) menu.open = false;
        const classe = { id: vue.classe.id, name: (vue.liste && vue.liste.classe && vue.liste.classe.name) || vue.classe.name || '' };
        if (d.eleveTest === 'remettre') {
            showConfirm(`Remettre à zéro l'élève test de ${classe.name} ? Son travail est effacé ; il redécouvre la séance.`, async () => {
                const { remettreLEleveTest } = await import('../core/espaceProf.js');
                const { fermerLEcranDeTest } = await import('./ecranEleveTest.js');
                fermerLEcranDeTest();
                const r = await remettreLEleveTest(classe.id);
                showToast(r && !r.erreur ? 'L\'élève test repart de zéro.' : `Échec : ${(r && r.erreur) || 'serveur'}`, r && !r.erreur ? 'success' : 'error');
            }, { bouton: 'Remettre à zéro' });
            return;
        }
        import('./ecranEleveTest.js').then(m => m.ouvrirLEleveTest(classe, d.eleveTest));
        return;
    }

    if (d.retour !== undefined) {
        arreterLeBattement();
        vue.ou = 'classes'; vue.classe = null; vue.liste = null;
        vue.direct = null; vue.apercu = null; vue.erreur = '';
        redessiner();
        // La liste des classes a pu changer (effectif, pause) : on la relit.
        const l = await mesClasses();
        if (!l.erreur) { vue.classes = l; redessiner(); }
        return;
    }

    if (d.ouvrir) {
        const c = (vue.classes || []).find(x => x.id === d.ouvrir);
        if (!c) return;
        vue.ou = 'classe'; vue.classe = c; vue.onglet = d.vers === 'seances' ? 'seances' : 'direct'; vue.fiche = null;
        // « LE DIRECT » DE LA BARRE DU HAUT ROUVRE CETTE CLASSE-CI quand personne
        // n'est en ligne (js/ui/builder.js, initBoutonDirect).
        try { localStorage.setItem('atoutmath.derniereClasse', c.id); } catch (e) { /* navigation privée */ }
        vue.liste = null; vue.direct = null; vue.apercu = null; vue.erreur = '';
        vue.bilans = null; vue.seances = null;
        redessiner();
        await rafraichirClasse(redessiner);
        // LE DIRECT DOIT POUVOIR NOMMER LA SÉANCE IMPOSÉE. Il ne connaît que
        // son identifiant ; le nom est dans la liste des séances. On la
        // demande en entrant plutôt qu'en arrivant sur son onglet — c'est une
        // lecture courte, et sans elle le direct dirait « une séance imposée »
        // au lieu de la nommer.
        seancesDeLaClasse(c.id).then(r => {
            if (!r.erreur) { vue.seances = r; redessiner(); }
        });
        lancerLeBattement(redessiner);
        return;
    }

    if (d.onglet) {
        // DEPUIS LA LIGNE D'UNE SÉANCE FAITE : son tableau, directement.
        if (d.voirSeance) { vue.sousBilan = 'seance'; vue.seanceDetail = d.voirSeance; }
        vue.onglet = d.onglet;
        vue.apercu = null;
        redessiner();
        // Le direct ne bat que quand on le regarde : inutile d'interroger le
        // serveur toutes les vingt secondes pendant qu'on colle une liste.
        // Le direct ET le mur battent : ce sont les deux écrans qui changent
        // tout seuls sous les yeux du professeur.
        if (d.onglet === 'direct') lancerLeBattement(redessiner);
        else arreterLeBattement();
        if (!vue.liste) await rafraichirClasse(redessiner);
        // LA BIBLIOTHÈQUE DU SERVEUR, pour savoir ce qu'on peut imposer. On ne
        // la demande qu'en arrivant sur l'onglet qui s'en sert : le direct n'en
        // a que faire, et c'est la lecture la plus lourde de cet écran.
        // LES BILANS SE DEMANDENT EN ARRIVANT SUR L'ONGLET, et une seule fois.
        // C'est la lecture la plus lourde de toute l'API — elle reprojette le
        // journal entier de chaque élève — et elle n'a aucune raison de tourner
        // pendant qu'on regarde Le direct.
        // LES SÉANCES DE CETTE CLASSE, demandées en arrivant sur leur onglet.
        if (d.onglet === 'seances') {
            vue.seances = null;
            redessiner();
            const r = await seancesDeLaClasse(vue.classe && vue.classe.id);
            vue.seances = r.erreur ? { erreur: r.erreur } : r;
            redessiner();
        }
        if (d.onglet === 'bilans') {
            vue.bilans = null;
            redessiner();
            const r = await auServeur('/teacher/report',
                { classId: vue.classe && vue.classe.id });
            vue.bilans = r.erreur ? { erreur: r.erreur } : r;
            redessiner();
        }
        return;
    }

    if (d.nouvelleClasse !== undefined) {
        const nom = await demander('Le nom de la classe', {
            placeholder: '6e B', bouton: 'Créer', max: 80,
            aide: 'Celui que vous utilisez pour en parler — il ne sert qu\'à vous.'
        });
        if (!nom) return;
        // LE NIVEAU PART AVEC LE NOM, quand le nom le dit (« 5e B » → 5ème) :
        // voir `niveauDeLInfo`. Le serveur l'acceptait déjà ; on ne le lui
        // donnait pas.
        const c = await fait(creerClasse(nom, niveauDeLaClasse(nom)));
        if (c && c.id) {
            vue.classes = [c, ...(vue.classes || [])];
            showToast(`« ${c.name} » est créée. Le code à dicter est ${c.join_code}.`, 'success');
            redessiner();
        }
        return;
    }

    if (d.nouveauProf !== undefined) return nouveauProfesseur(redessiner);

    if (d.retirerProf) {
        const n = Number(d.classes) || 0;
        // ON DEMANDE CE QU'ON FAIT DE SES CLASSES AVANT DE RIEN TOUCHER. Un
        // collègue qui part laisse des élèves et une année de travail : les
        // effacer par défaut serait une catastrophe silencieuse.
        let quoi = 'reprendre', mot = '';
        if (n) {
            const rep = await demander(`${d.nom} a ${n} classe(s). Qu'en fait-on ?`, {
                valeur: 'REPRENDRE', bouton: 'Continuer',
                aide: 'Écrivez REPRENDRE pour les reprendre à votre nom, avec les élèves et '
                    + 'leur travail — ou EFFACER pour tout supprimer, ce qui est sans retour.'
            });
            const v = (rep || '').trim().toUpperCase();
            if (v !== 'REPRENDRE' && v !== 'EFFACER') return;
            if (v === 'EFFACER') { quoi = 'effacer'; mot = 'EFFACER'; }
        } else if (!await demander(`Retirer ${d.nom} ?`, {
            valeur: 'RETIRER', bouton: 'Retirer',
            aide: 'Il ne pourra plus se connecter. Écrivez RETIRER pour confirmer.'
        }).then(x => (x || '').trim().toUpperCase() === 'RETIRER')) return;

        await fait(retirerUnProfesseur(d.retirerProf, quoi, mot), () => { vue.profs = null; });
        const l = await lesProfesseurs();
        if (!l.erreur) { vue.profs = l.professeurs; vue.fondateur = !!l.vousEtesLeFondateur; }
        redessiner();
        return;
    }

    // SUPPRIMER DEPUIS LA LISTE — ET AVANT LE GARDE-FOU CI-DESSOUS.
    //
    // C'est tout l'intérêt du geste : on est justement dans la liste, donc
    // AUCUNE classe n'est ouverte. Placée après `if (!cid) return`, cette
    // branche n'était jamais atteinte — le clic ne faisait rien, sans erreur ni
    // message, ce qui est la pire des pannes : rien ne dit qu'il s'est passé
    // quelque chose. Mesuré au navigateur.
    //
    // Même route et même mot à écrire que depuis l'intérieur de la classe : on
    // ne fabrique pas un second chemin plus permissif parce qu'il est plus
    // pratique.
    if (d.supprimerCarte) {
        const mot = await demander(`Supprimer la classe « ${d.nom} » ?`, {
            bouton: 'Supprimer', placeholder: 'EFFACER',
            aide: 'La classe, ses élèves et tout leur travail disparaissent. '
                + 'C\'est sans retour. Écrivez EFFACER pour confirmer.'
        });
        if ((mot || '').trim() !== 'EFFACER') return;
        const r = await supprimerClasse(d.supprimerCarte, 'EFFACER');
        if (r && r.erreur) { vue.erreur = r.erreur; redessiner(); return; }
        showToast(r && r.dit ? r.dit : 'Classe supprimée.', 'info');
        // Le panneau « À qui ce parcours est donné » lit la même liste : sans
        // cet oubli, il montrerait encore la classe qu'on vient d'effacer.
        oublierLesClasses();
        const l = await mesClasses();
        if (!l.erreur) vue.classes = l;
        redessiner();
        return;
    }

    // --- Les gestes qui demandent une classe ouverte ---
    const cid = vue.classe && vue.classe.id;
    if (!cid) return;

    // --- Ajouter UN élève, sans toucher aux autres ---
    //
    // DEUX QUESTIONS AU PLUS, et la seconde est facultative. Le nom suffit :
    // l'identifiant et le code se fabriquent côté serveur, exactement comme
    // pour une liste collée. On ne demande l'identifiant que si le professeur
    // veut le choisir — ce qui n'arrive que pour lever un homonyme.
    //
    // ET L'APERÇU RESTE. On pourrait écrire directement : c'est un seul nom,
    // que le professeur vient de taper. On ne le fait pas, parce que c'est
    // précisément sur UN nom que les cas tordus se jouent — « Noé » qui est
    // déjà entré par le code de la classe doit être RATTACHÉ à son travail et
    // non recréé à côté, et seul l'aperçu le dit avant d'écrire.
    if (d.ajouterEleve !== undefined) {
        const nom = await demander('Ajouter un élève', {
            bouton: 'Voir ce qui va se passer', max: 80,
            placeholder: 'DUPONT Emma',
            aide: 'Son nom tel que vous l\'écrivez dans votre liste. L\'identifiant et le '
                + 'code seront fabriqués. Pour choisir l\'identifiant vous-même — deux '
                + 'homonymes, par exemple —, écrivez « DUPONT Emma ; dupont.e ».'
        });
        if (!nom) return;
        // ON ENVOIE LA LIGNE TELLE QUELLE : `lireListe()` côté serveur sait
        // déjà séparer « nom ; identifiant » et reconnaître lequel est lequel.
        // Normaliser ici serait écrire une seconde fois sa devinette.
        const r = await fait(apercuDeListe(cid, nom.trim(), ''));
        if (r && r.apercu) { vue.apercu = r.apercu; redessiner(); }
        return;
    }

    if (d.coller !== undefined) {
        const texte = await demanderTexte('Collez votre liste d\'élèves', {
            bouton: 'Voir ce qui va se passer', lignes: 12,
            aide: 'Collez le fichier ENTIER, tel qu\'il sort de Pronote ou d\'un tableur — '
                + 'toutes ses colonnes, sans rien nettoyer. Je vous montrerai le tableau et '
                + 'les colonnes que j\'ai retenues, et vous corrigerez si je me trompe.',
            placeholder: 'Élève\tNé(e) le\tClasse\tRégime\t…\nANDRIANTSITOHAINA Tiffany\t06/28/2013\t…'
        });
        if (!texte) return;

        // LE TABLEAU DES COLONNES S'INTERCALE ICI, et il ne remplace pas
        // l'aperçu du serveur — il le PRÉCÈDE.
        //
        // Rémy colle un export de Pronote de vingt-deux colonnes ; le serveur,
        // lui, sait très bien lire trois colonnes propres. On fait donc le
        // travail de lecture ICI, sous ses yeux et avec son accord, puis on
        // envoie au serveur une liste normalisée sur laquelle il n'a plus rien
        // à deviner. Les identifiants manquants, les doublons et l'aperçu avant
        // écriture restent son affaire, et ils marchaient déjà.
        const normalisee = await choisirLesColonnes(texte);
        if (!normalisee) return;
        const r = await fait(apercuDeListe(cid, normalisee, ''));
        if (r && r.apercu) { vue.apercu = r.apercu; redessiner(); }
        return;
    }

    if (d.annulerApercu !== undefined) { vue.apercu = null; redessiner(); return; }

    if (d.confirmerImport !== undefined) {
        const liste = vue.apercu && vue.apercu.texte;
        if (!liste) return;
        await fait(importerListe(cid, liste), (r) => {
            vue.apercu = null;
            if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
        });
        return;
    }

    // RENOMMER, ET C'EST TOUT. Rémy : « il faut que ce soit simple de le
    // renommer ». Une fenêtre, un champ DÉJÀ REMPLI avec son identifiant
    // actuel, Entrée pour valider — on corrige une faute de frappe sans
    // retaper le reste, ce qui est le cas le plus fréquent et de loin.
    //
    // PAS DE CONFIRMATION, et c'est un choix : renommer n'efface rien et se
    // refait en trois secondes. On garde « écrivez RETIRER » pour ce qui ne se
    // répare pas. Une confirmation posée partout n'est plus lue nulle part.
    //
    // Le refus du serveur — « déjà pris » — remonte par `fait`, qui l'affiche :
    // il n'y a donc rien à vérifier ici, et SURTOUT rien à vérifier DEUX fois.
    // L'unicité se juge sur l'empreinte de tous les élèves de la base, que
    // cette page ne connaît pas.
    if (d.ecarter) {
        await fait(ecarterEleve(cid, d.ecarter, d.etat !== '1'), (r) => {
            if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
        });
        return;
    }

    if (d.retirer) {
        const mot = await demander(`Retirer ${d.prenom} de la classe ?`, {
            bouton: 'Retirer', placeholder: 'RETIRER',
            aide: 'Tout son travail sera effacé, et c\'est sans retour. '
                + 'Écrivez RETIRER pour confirmer.'
        });
        if ((mot || '').trim().toUpperCase() !== 'RETIRER') return;
        await fait(retirerEleve(cid, d.retirer), (r) => {
            if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
        });
        return;
    }

    if (d.codesCommuns !== undefined) {
        const propose = (vue.liste && vue.liste.codePropose) || '';
        const code = await demander('Le même code pour toute la classe', {
            valeur: propose, bouton: 'Refaire les codes', max: 12,
            // CE QU'IL FAUT DIRE, ET QUE CET ÉCRAN NE DISAIT PAS : un code
            // commun veut dire que N'IMPORTE QUEL élève peut entrer à la place
            // d'un autre. La phrase existait dans `api/admin/eleves.php` — la
            // page des listes de l'administration — et elle a failli partir
            // avec elle quand Rémy a demandé de retirer les classes de là.
            // C'est une mise en garde, pas un détail de formulation : sans
            // elle, on choisit le code commun sans savoir ce qu'on échange.
            aide: 'De 3 à 12 lettres ou chiffres. Pratique pour une première séance : '
                + 'un seul code à écrire au tableau. En échange, n\'importe quel élève '
                + 'peut entrer à la place d\'un autre — à refaire dès que possible. '
                + 'Les anciens billets ne vaudront plus rien.'
        });
        if (!code) return;
        await fait(refaireLesCodes(cid, code), (r) => {
            if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
        });
        return;
    }

    if (d.codesChacun !== undefined) {
        const mot = await demander('Refaire tous les codes, chacun le sien ?', {
            bouton: 'Refaire', placeholder: 'REFAIRE',
            aide: 'Chaque élève recevra un nouveau code tiré au sort. Les billets déjà '
                + 'distribués ne vaudront plus rien. Écrivez REFAIRE pour confirmer.'
        });
        if ((mot || '').trim().toUpperCase() !== 'REFAIRE') return;
        await fait(refaireLesCodes(cid, ''), (r) => {
            if (r.eleves) vue.liste = { ...(vue.liste || {}), eleves: r.eleves };
        });
        return;
    }

    // ── LA FICHE D'UN ÉLÈVE, DANS LE DIRECT ──────────────────────────────────
    //
    // Rémy : « il faut aussi pouvoir cliquer sur l'élève, voir où il en est ».
    // Un second clic referme : c'est ce qu'on essaie, et c'est ce qui permet de
    // retrouver la classe entière sans chercher de croix.
    // UN ÉLÈVE À LA FOIS, comme la fiche du direct : deux dépliages ouverts
    // font reculer le tableau de six lignes, et l'on perd la vue d'ensemble
    // qui est tout l'intérêt de cet écran.
    if (d.bilanEleve !== undefined) {
        vue.bilanOuvert = vue.bilanOuvert === d.bilanEleve ? null : d.bilanEleve;
        redessiner();
        return;
    }

    if (d.fiche !== undefined) {
        vue.fiche = vue.fiche === d.fiche ? null : d.fiche;
        redessiner();
        return;
    }

    // ── DEUX GESTES VOISINS, DEUX NOMS QUI LE DISENT ────────────────────────
    //
    // En parcourant les écrans, j'ai d'abord cru tenir un doublon : « son
    // écran » d'un côté, « Voir son exercice » de l'autre. C'en était presque
    // l'inverse, et c'était pire — ce sont DEUX gestes différents, et c'est le
    // plus puissant des deux qui portait le nom le plus vague :
    //
    //   Le direct  → « Son exercice, chez moi »  ouvre SON ÉTAPE, avec ses
    //                réglages, sur VOTRE profil. Rien n'est enregistré.
    //   Les élèves → « Ouvrir son poste »        ouvre une fenêtre connectée
    //                SOUS SON NOM. Vous êtes lui.
    //
    // Un professeur qui cherche « voir ce qu'il fait » tombait sur le premier
    // et ne découvrait jamais le second. Les noms disent maintenant ce que
    // chacun fait, et chaque infobulle renvoie à l'autre.

    // ── VOIR CE QU'IL A SOUS LES YEUX ─────────────────────────────────────────
    //
    // Rémy : « quand on clique sur l'élève, il faudrait aussi pouvoir voir
    // l'écran ».
    //
    // ON OUVRE SON EXERCICE, ET L'ON NE PRÉTEND PAS QUE C'EST SON ÉCRAN. Les
    // nombres de chaque question sont tirés au sort chez l'élève ; ouvrir le
    // même exercice ici donne le même TRAVAIL, pas la même question. Appeler
    // cela « son écran » serait exactement le genre de petit mensonge d'écran
    // qu'on passe ses journées à débusquer — le bouton dit donc « Voir son
    // exercice », et son infobulle dit le reste.
    //
    // MAIS IL OUVRAIT LE ROBOT. Rémy, capture des deux écrans côte à côte :
    // « voir son exercice ne montre pas la même chose ». Non : ce bouton
    // appelait `openGameLayer(exo, true)`, et ce second argument s'appelle
    // `startAsDemo`. Le professeur voyait donc LA DÉMONSTRATION — « Le robot
    // joue : Les quadrilatères… », sur une autre étape que celle de l'élève —
    // pendant que son élève glissait des noms dans un organigramme.
    //
    // Et même sans le robot, il aurait manqué l'essentiel : les RÉGLAGES. Le
    // catalogue donne ses défauts ; l'élève, lui, travaille avec ce que le
    // professeur a coché dans l'étape. On ouvre donc l'étape elle-même.
    //
    // « UN VRAI MIROIR DE SON ÉCRAN RESTE UN AUTRE MÉTIER : il faudrait que
    // l'élève envoie sa question au fil de l'eau, ce qui change ce qui voyage
    // sur le réseau pendant l'heure. À décider ensemble. » C'était écrit ici, et
    // c'est décidé : l'élève envoie sa graine ET SES RÉGLAGES avec le battement
    // de cœur qui partait déjà vide toutes les dix secondes. Voir
    // `js/core/ecran.js` pour ce qui voyage et ce qui a été refusé.
    if (d.voirExo !== undefined) {
        if (!d.voirExo) { showToast('Il n\'est sur aucun exercice pour l\'instant.', 'info'); return; }
        const exo = getExerciseById(d.voirExo);
        if (!exo) { showToast('Cet exercice n\'est pas au catalogue.', 'error'); return; }
        const etape = etapeDeLaSeance(d.voirExo);
        const [{ Runner }, { makeStep, makePath }, { politiquePerso }] = await Promise.all([
            import('../core/runner.js'), import('../core/path.js'),
            import('../core/mesExercices.js')
        ]);
        // AVEC SES RÉGLAGES À LUI, et une seule étape : ce qu'on ouvre doit
        // être le travail qu'il a devant les yeux, pas l'exercice du catalogue.
        // ET SA QUESTION, PAS UNE AU HASARD — ce qui manquait à ce bouton.
        //
        // Rémy : « on ne peut jamais vraiment voir l'écran de l'élève, juste son
        // exercice, car c'est créé de façon aléatoire. »
        //
        // Le bouton était bon ; c'est la GRAINE qui n'arrivait pas. Une question
        // porte la sienne depuis toujours (`item.seed`), `makeRng(graine)` est
        // reproductible, et `forceSeed` sait déjà rejouer une question précise —
        // la remédiation s'en sert pour refaire l'erreur du carnet. Il ne
        // manquait que le transport, et c'est le relevé d'écran qui l'assure
        // maintenant (`js/core/ecran.js`).
        //
        // SANS GRAINE, RIEN NE CHANGE : on ouvre l'étape comme avant, et
        // l'infobulle du bouton dit que ce sera le même travail, pas la même
        // question. Un élève qui n'a pas encore rechargé sa page, ou un jeu qui
        // ne dit pas sa graine, retombent proprement sur l'ancien geste.
        // SES RÉGLAGES À LUI L'EMPORTENT SUR LA DEVINETTE.
        //
        // Rémy : « ce serait aussi vraiment cool dans le direct de pouvoir avoir
        // le même exercice avec les mêmes paramètres que l'élève ».
        //
        // `etapeDeLaSeance` cherchait l'exercice dans les parcours du
        // professeur. C'est une bonne devinette — c'est bien lui qui a réglé
        // l'étape — et elle tombe juste la plupart du temps. Elle tombe à côté
        // dès que l'élève n'est pas là où on le croit : une partie du bac à
        // sable, un exercice ouvert librement, une étape modifiée depuis, ou le
        // même exercice présent dans dix parcours avec dix réglages.
        //
        // ET ALORS LA GRAINE NE SUFFIT PLUS : le générateur lit la graine ET les
        // réglages, si bien qu'un palier différent donne d'autres nombres avec
        // la même graine. On aurait ouvert un écran qui RESSEMBLE au sien sans
        // être le sien — un miroir presque juste, dont on ne sait pas lequel des
        // deux on regarde.
        //
        // Les réglages voyagent donc avec le relevé. La devinette reste, en
        // second : elle sert encore à l'élève qui n'a pas rechargé sa page.
        const siens = lireReglagesDuBouton(el);
        const reglages = siens || (etape && etape.overrides) || {};
        const pas = makeStep(exo.id, reglages, {
            stepId: 'voir', nbItems: (etape && etape.nbItems) || 5, threshold: 0, bonus: true,
            forceSeed: d.graine || null
        });
        const parcours = makePath(
            `${d.graine ? 'Sa question' : 'Son exercice'} — ${d.prenom || 'l\'élève'} · ${exo.title}`,
            [pas], politiquePerso());
        parcours.personnel = true;
        // `essai` : RIEN N'EST ENREGISTRÉ. Le professeur qui regarde ne doit
        // pas apparaître dans son propre direct, ni gonfler ses statistiques.
        new Runner({
            path: parcours, deviceMode: 'none', essai: true,
            onExit: () => import('./navigation.js').then(m => m.setTopNavMode('path'))
        }).start();
        // ON DIT D'OÙ VIENNENT LES RÉGLAGES QU'ON VIENT D'OUVRIR.
        //
        // Trois provenances, et elles ne se valent pas : les siens (certitude),
        // ceux de l'étape (devinette raisonnable), ceux du catalogue (aucun
        // rapport garanti avec son écran). Le professeur doit savoir lequel il
        // regarde — sans quoi il conseille sur une question qui n'est
        // peut-être pas la sienne, en croyant la voir.
        if (siens) {
            showToast('Ses réglages à lui, tels qu\'il les a annoncés.', 'success', 2500);
        } else if (etape) {
            showToast('Réglages de votre séance : il n\'a pas encore dit les siens.',
                'info', 4000);
        } else {
            showToast('Réglages du catalogue : cet exercice n\'est pas dans la séance donnée, '
                + 'et il n\'a pas dit les siens.', 'info', 4000);
        }
        return;
    }

    // ── DISPENSER CET ÉLÈVE-CI DE CET EXERCICE-LÀ ────────────────────────────
    //
    // Rémy : « rendre facultatif un exercice — en fait s'il bloque il risque de
    // passer trop de temps ».
    //
    // LE SERVEUR SAVAIT DÉJÀ LE FAIRE POUR UN SEUL ÉLÈVE (`overrides.student_id`,
    // gardé et testé) ; l'écran ne l'offrait que pour la classe entière.
    // Dispenser trente élèves parce qu'un seul coince, c'est retirer la question
    // à vingt-neuf. Il manquait l'endroit où le dire — et c'est ici, puisqu'on
    // vient de cliquer sur LUI.
    if (d.sautEleve) {
        if (!d.exo) { showToast('Il faut qu\'il soit sur un exercice.', 'info'); return; }
        // UN SEUL BANDEAU, ET AVEC LE NOM. Le serveur répond « Le saut de
        // « calc-add » est autorisé » — l'identifiant brut : il n'a pas le
        // catalogue — et l'écran ajoutait le sien par-dessus. Deux bandeaux,
        // dont un illisible (balayage de décembre, ligne D6). Le nôtre
        // remplace le sien.
        await fait(reglerUnExercice(cid, d.exo, 'saut', d.sautEleve), (r) => {
            vue.reglages = r.reglages || vue.reglages;
        }, `${d.prenom || 'L\'élève'} pourra passer « ${nomDExercice(d.exo)} ».`);
        return;
    }

    // ── ENVOYER À UNE ÉTAPE (remarque 162) ─────────────────────────────────
    //
    // Rémy : « j'envoie à un exercice », et il y va « Tout de suite ». Un élève
    // depuis sa case, ou les élèves cochés depuis l'en-tête d'une colonne.
    if (d.grdEnvoyer !== undefined) {
        const ids = String(d.grdEnvoyer || '').split(',').filter(Boolean);
        if (!ids.length) { showToast('Cochez d\'abord des élèves, à gauche de leur prénom.', 'info'); return; }
        await fait(envoyerALEtape(cid, d.etape, ids), () => { vue.grilleOuverte = null; },
            ids.length > 1 ? `${ids.length} élèves passent à l'étape ${d.rang}, tout de suite.`
                : `${d.prenom || 'L\'élève'} passe à l'étape ${d.rang}, tout de suite.`);
        return;
    }
    // DÉBLOQUER UNE ÉTAPE POUR TOUTE LA CLASSE : le saut d'un exercice, celui
    // que « Laisse tomber celui-là » accorde déjà à un seul.
    if (d.grdDebloquerClasse) {
        const s = sauterPourCeuxQuiSontLa(cid, d.grdDebloquerClasse);
        await fait(s.appel, (r) => {
            vue.reglages = r.reglages || vue.reglages;
            vue.grilleOuverte = null;
        }, s.dit);
        return;
    }

    // ── LA CALCULATRICE, ET LE PARCOURS OUVERT, POUR CET ÉLÈVE-LÀ ───────────
    //
    // Le même bouton donne et retire : `data-deja` porte l'identifiant du
    // réglage quand il existe. Deux boutons côte à côte dont l'un n'est actif
    // qu'une fois sur deux demanderaient de lire avant d'appuyer, et une
    // fiche d'élève se lit debout, en dix secondes.
    if (d.calcEleve) {
        const qui = d.prenom || 'L\'élève';
        await fait(d.deja
            ? annulerUnReglage(cid, d.deja)
            : accorderLaCalculatrice(cid, '*', [d.calcEleve]), (r) => {
            vue.reglages = r.reglages || vue.reglages;
        }, d.deja ? `🧮 Calculatrice retirée à ${qui}.`
            : `🧮 ${qui} a la calculatrice, pour toute la séance.`);
        return;
    }

    if (d.sautTout) {
        const qui = d.prenom || 'L\'élève';
        await fait(d.deja
            ? annulerUnReglage(cid, d.deja)
            : reglerUnExercice(cid, '*', 'saut', d.sautTout), (r) => {
            vue.reglages = r.reglages || vue.reglages;
        }, d.deja ? `🔓 ${qui} suit de nouveau son parcours dans l'ordre.`
            : `🔓 ${qui} peut passer n'importe quel exercice de la séance.`);
        return;
    }

    // ── FERMÉ HORS SÉANCE : la case et le mot, d'un seul geste ──────────────
    //
    // Les deux crochets mènent ici : cocher la case, ou valider le message.
    // Dans les deux cas on envoie l'ÉTAT COMPLET — c'est ce qui évite qu'un
    // message enregistré rouvre la classe sans qu'on l'ait demandé.
    if (d.maison !== undefined || d.maisonMot !== undefined
        || d.libreAjout !== undefined || d.libreRetire !== undefined) {
        const zone = el.closest('.ec-pilote') || document;
        const case_ = zone.querySelector('[data-maison]');
        const champ = zone.querySelector('#ec-maison-mot');
        const ferme = !!(case_ && case_.checked);
        const mot = champ ? champ.value.trim() : '';
        const info0 = (vue.liste && vue.liste.classe) || {};
        // ── LA LISTE DES EXERCICES LAISSÉS LIBRES ──────────────────────────
        //
        // ON NE L'ENVOIE QUE SI CE GESTE-LÀ LA CONCERNE. Cocher la case ou
        // réenregistrer le message ne doit pas la toucher : le serveur traite
        // l'absence de `exos` comme « ne touche pas », et c'est ce qui évite
        // d'effacer les exercices choisis en changeant une virgule au message.
        let exos;
        if (d.libreAjout !== undefined) {
            const menu = zone.querySelector('[data-libre-choix]');
            const quoi = menu ? menu.value : '';
            if (!quoi) { showToast('Choisissez d\'abord un exercice.', 'info'); return; }
            exos = [...(info0.hors_seance_exos || []), quoi];
        } else if (d.libreRetire !== undefined) {
            exos = (info0.hors_seance_exos || []).filter(x => x !== d.libreRetire);
        }
        await fait(fermerHorsSeance(cid, ferme, mot, exos), (r) => {
            const info = (vue.liste && vue.liste.classe);
            if (info) {
                info.hors_seance = !!r.ferme;
                info.hors_seance_mot = mot;
                // LE SERVEUR REND LA LISTE QU'IL A VRAIMENT RANGÉE — y compris
                // quand on ne la lui a pas envoyée. On la relit de lui plutôt
                // que de deviner ce qu'il a fait de ce qu'on a demandé.
                if (Array.isArray(r.exos)) info.hors_seance_exos = r.exos;
            }
        });
        return;
    }

    // ── LE DÉFI CHRONOMÉTRÉ ────────────────────────────────────────────────
    //
    // RÉMY : « je lance le défi ». Trois réglages lus sur place, et le serveur
    // écrit le reste — la graine et les deux instants.
    // VOIR LES QUESTIONS AVANT DE LES LANCER À TRENTE.
    //
    // RÉMY : « ce serait cool d'avoir un apercu du jeu pour ne pas se tromper ».
    // Un défi dure une minute, part chez tout le monde en même temps et ne se
    // reprend pas : se tromper d'exercice brûle l'heure. L'aperçu pose les
    // trois premières questions du défi — les VRAIES, par la fonction que le
    // défi lui-même emploie — avec la façon de répondre choisie.
    //
    // ET IL DIT CE QUI CLOCHE AVANT QUE LA CLASSE NE LE DÉCOUVRE : un exercice
    // sans choix proposés ne peut pas se jouer en QCM, et c'est le genre de
    // chose qui ne se voit qu'au moment où trente élèves regardent l'écran.
    if (d.defiVoir !== undefined) {
        const zone = el.closest('.ec-pilote') || document;
        const exoId = (zone.querySelector('[data-defi-exo]') || {}).value || '';
        const mode = (zone.querySelector('[data-defi-mode]') || {}).value || 'qcm';
        const exo = exoId ? getExerciseById(exoId) : null;
        if (!exo) return;
        const { questionDuDefi } = await import('./defiUI.js');
        const graine = 'apercu-' + Date.now();
        // L'APERÇU MONTRE CE QU'ON VA LANCER, marche comprise : un aperçu qui
        // tire dans toutes les marches alors qu'on en a choisi une ne prévient
        // de rien, et c'est précisément ce qu'il existe pour faire.
        const marcheVue = (zone.querySelector('[data-defi-marche]') || {}).value || '';
        const reglagesVus = marcheVue ? { marches: [marcheVue] } : {};
        const cartes = [];
        let sansChoix = 0;
        let estimations = 0;
        for (let n = 0; n < 3; n++) {
            const item = questionDuDefi(exo, graine, n, reglagesVus);
            if (!item) continue;
            // L'ANGLE À ESTIMER EST TOUT L'ÉNONCÉ, et sans lui l'aperçu de
            // « À vue d'œil » montrait TROIS FOIS LA MÊME PHRASE — « Combien
            // mesure cet angle ? » — ce qui est exactement ce que l'aperçu
            // existe pour éviter. On le dessine donc TEL QUE L'ÉLÈVE LE VERRA,
            // point d'interrogation compris, et la mesure est écrite sous la
            // carte : le professeur voit en un regard s'il lance des angles
            // autour des repères ou des rentrants à 250°.
            const estim = estUneEstimation(item);
            const enonce = ((item.prompt && item.prompt.html)
                || `<div class="game-question">${esc((item.prompt || {}).text || '')}</div>`)
                + (estim
                    ? `<svg class="ec-apercu-angle" viewBox="0 0 ${VUE.largeur} ${VUE.hauteur}"
                            role="img" aria-label="L'angle de la question ${n + 1}"
                            >${dessinDeLAngle(item.meta, null)}</svg>`
                    : '');
            const choix = estim ? [] : (item.choices || []).slice(0, 4);
            // ON NE COMPTE PAS CELUI-LÀ COMME « sans choix ». Un angle à
            // estimer ne se pose NI en QCM ni en saisie : le défi lui donne son
            // propre pavé de réglage, et l'avertissement « le défi passera en
            // saisie » serait un mensonge qui fait hésiter avant de lancer.
            if (!choix.length && !estim) sansChoix++;
            const reponses = estim
                ? `<div class="ec-apercu-saisie">au pari, à ±${
                    esc(String((item.meta || {}).tolerance ?? 5))}° près : `
                    + `<b>${esc(String((item.meta || {}).angle ?? '?'))}°</b></div>`
                : (mode === 'saisie' || !choix.length)
                ? `<div class="ec-apercu-saisie">réponse attendue :
                   <b>${esc(String(item.answer ?? '?'))}</b></div>`
                : `<div class="ec-apercu-choix">${choix.map(c =>
                    `<span class="ec-apercu-choix-un${c.correct ? ' ec-apercu-choix-un--bonne' : ''}">`
                    + `${c.label !== undefined ? c.label : esc(String(c.value))}</span>`).join('')}</div>`;
            if (estim) estimations++;
            cartes.push(`<div class="ec-apercu-carte"><span class="ec-apercu-rang">${n + 1}</span>
                <div class="ec-apercu-enonce">${enonce}</div>${reponses}</div>`);
        }
        const alerte = (mode === 'qcm' && sansChoix)
            ? '<p class="ec-note ec-note--bloc">⚠ Cet exercice ne propose pas de choix : '
                + 'le défi passera tout seul en <b>saisie</b> pour ces questions-là.</p>'
            : '';
        // ON NE DIT PAS « en QCM » SOUS TROIS ANGLES À ESTIMER. Le mode choisi
        // ne s'applique pas à eux — ils ont leur pavé de pari —, et annoncer un
        // QCM sous un dessin qui n'en propose aucun ferait croire à un défaut
        // juste avant de lancer la minute.
        const phrase = estimations === cartes.length && cartes.length
            ? 'Trois angles comme vos élèves les auront. La mesure est écrite ici ; '
                + 'chez eux, non — ils parient, et plus ils s\'approchent, plus ils marquent.'
            : `Trois questions comme vos élèves les auront, en <b>${
                mode === 'saisie' ? 'saisie' : 'QCM'}</b>. La bonne réponse est marquée ; `
                + 'chez eux elle ne l\'est pas.';
        showModal(`Aperçu — ${exo.title}`,
            `<p class="ec-note">${phrase}</p>${alerte}
             <div class="ec-apercu">${cartes.join('') || '<p>Cet exercice n\'a rien rendu.</p>'}</div>`,
            { width: '560px' });
        return;
    }

    if (d.defiGo !== undefined || d.defiStop !== undefined || d.defiRejouer !== undefined) {
        const zone = el.closest('.ec-pilote') || document;
        if (d.defiStop !== undefined) {
            await fait(lancerLeDefi(cid, '', 0));
            return;
        }
        // ── REJOUER : LE MÊME EXERCICE, LES MÊMES QUESTIONS ────────────────
        //
        // Le réglage de la liste n'est PAS relu ici, et c'est voulu : on vient
        // de jouer « Détour Express », le menu est peut-être resté sur autre
        // chose, et « Rejouer » doit rejouer ce qu'on a joué. L'exercice vient
        // donc du serveur, qui seul sait quel défi vient d'avoir lieu.
        const rejoue = d.defiRejouer !== undefined;
        const exo = rejoue
            ? ((vue.direct && vue.direct.defiExo) || '')
            : ((zone.querySelector('[data-defi-exo]') || {}).value || '');
        const secondes = Number((zone.querySelector('[data-defi-duree]') || {}).value || 60);
        const mode = (zone.querySelector('[data-defi-mode]') || {}).value || 'qcm';
        const manches = Number((zone.querySelector('[data-defi-manches]') || {}).value || 1);
        // ── COMMENT ON COMPTE : un seul déroulant, trois façons de jouer ───
        //
        // UN SEUL RÉGLAGE PLUTÔT QUE DEUX CASES, parce qu'on les choisit avec
        // trente élèves qui attendent : « Classement / Objectif / Deux
        // équipes » se lit d'un coup d'œil, deux cases à cocher demandent de
        // réfléchir à ce que leur combinaison veut dire.
        //
        // `auto` LAISSE LE SERVEUR CALCULER LE BUT — le record de la classe sur
        // cet exercice plus dix pour cent —, parce que lui seul connaît ce
        // record. Voir `butDuDefi`.
        const ensemble = (zone.querySelector('[data-defi-ensemble]') || {}).value || '';
        const equipes = ensemble === 'equipes';
        const duel = ensemble === 'duel' || ensemble === 'arbre';
        const forme = ensemble === 'arbre' ? 'arbre' : '';
        // AU PROGRÈS OU AUX PALIERS : c'est le même déroulant, parce que c'est
        // la même question — « comment on compte » — et qu'on n'y répond
        // qu'une fois.
        const classement = (ensemble === 'progres' || ensemble === 'paliers') ? ensemble : '';
        const orChoisi = (zone.querySelector('[data-defi-or]') || {}).value || 'auto';
        const or = orChoisi === 'auto' ? 'auto' : (Number(orChoisi) || 'auto');
        const but = (!ensemble || equipes || duel || classement) ? 0
            : (ensemble === 'auto' ? 'auto' : Number(ensemble) || 0);
        if (!exo) {
            if (rejoue) showToast('Aucun défi à rejouer dans cette classe.', 'info');
            return;
        }
        // CE QUE COÛTE UNE FAUTE : zéro, une ou deux bonnes réponses. Absent
        // veut dire « le défaut » et non « sans pénalité » — voir
        // `DEFI_MALUS_PAR_DEFAUT` au serveur.
        const champMalus = zone.querySelector('[data-defi-malus]');
        const malus = champMalus ? Math.max(0, Math.min(2, Number(champMalus.value))) : 1;
        // LA MARCHE CHOISIE, QUAND IL Y EN A UNE. Vide veut dire « toutes »,
        // c'est-à-dire ce que le défi faisait jusqu'ici.
        const marche = (zone.querySelector('[data-defi-marche]') || {}).value || '';
        const params = marche ? { marches: [marche] } : {};
        await fait(lancerLeDefi(cid, exo, secondes, mode,
            { manches, memeGraine: rejoue, but, equipes, malus, params, duel, forme, classement, or }), () => {
            const info = (vue.liste && vue.liste.classe);
            if (info) info.defi_exo = exo;
        });
        return;
    }

    // ── LES TROIS JEUX VIFS, EN DÉMO ──────────────────────────────────────
    if (d.essaiCharge !== undefined) {
        const { ouvrirLEssaiDeCharge } = await import('./essaiChargeUI.js');
        ouvrirLEssaiDeCharge();
        return;
    }

    if (d.vifDemo !== undefined) {
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        const { ouvrirUnJeuVif, brancherLaSortie } = await import('./jeuxVifsUI.js');
        // LES QUATRE CHOIX DE CONSIGNES, TRADUITS À UN SEUL ENDROIT : l'écran
        // de démonstration et la future partie à trente liront le même
        // déroulant, et ils doivent en tirer exactement les mêmes consignes.
        const familles = {
            faciles: ['parite', 'comparaison', 'multiples'],
            multiples: ['multiples'],
            premiers: ['premiers', 'carres'],
            toutes: null
        }[lu('[data-vif-familles]', 'faciles')];
        const partie = ouvrirUnJeuVif({
            jeu: lu('[data-vif-jeu]', 'chat'),
            familles,
            // LE CHAMP PORTE LE NOMBRE DE JOUEURS, le professeur compris : en
            // démo, les autres sont tenus par l'ordinateur.
            robots: Math.max(1, Math.min(39,
                (Number(lu('[data-vif-combien]', '')) || combienDeJoueursParDefaut()) - 1)),
            secondes: 150, noms: true
        });
        brancherLaSortie(partie);
        return;
    }

    // ── LE PLATEAU DES NOMBRES, EN DÉMO ───────────────────────────────────
    //
    // RÉMY : « j'aimerai bien un mode démo ». Il n'est pas un confort : un jeu
    // à trente ne se regarde pas tout seul, et Rémy ne peut PAS juger sa propre
    // règle avant de l'avoir jouée. Les pions de l'ordinateur lisent le plateau
    // par les mêmes fonctions que lui (`core/plateau.js`) et ne trichent pas.
    // ── LE PLATEAU, DONNÉ À LA VRAIE CLASSE ───────────────────────────────
    //
    // ON LIT LES MÊMES DÉROULANTS QUE LA DÉMONSTRATION, et c'est tout l'intérêt
    // de les avoir côte à côte : ce qu'il vient d'essayer est ce qu'il lance.
    //
    // LA GRAINE N'EST PAS ENVOYÉE : le serveur la tire. C'est la seule façon
    // que le terrain soit le même pour les trente, et personne ne peut la
    // choisir pour retomber sur un terrain qu'il connaît déjà.
    // ── MULTIKART, LA COURSE DE LA CLASSE ─────────────────────────────────
    //
    // LA GRAINE N'EST PAS ENVOYÉE, comme pour le plateau : le serveur la tire,
    // et les trente tablettes en sortent le même portique.
    //
    // LA COURSE S'OUVRE AU MUR EN MÊME TEMPS QU'ELLE PART : Rémy la veut à
    // l'écran projeté, et les douze secondes d'annonce sont justement le
    // moment où la classe lève les yeux. Le compte à rebours y est écrit en
    // grand, avec la règle.
    if (d.kartProjeter !== undefined) {
        const { ouvrirLaCourseProjetee } = await import('./kartProjeteUI.js');
        ouvrirLaCourseProjetee(cid);
        return;
    }
    if (d.kartGo !== undefined || d.kartStop !== undefined) {
        if (d.kartStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'kart', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        const portiques = Number(lu('[data-kart-portiques]', '12')) || 12;
        const allure = lu('[data-kart-allure]', 'tranquille');
        const [{ dureeDeLaCourse }, { ouvrirLaCourseProjetee }] = await Promise.all([
            import('../core/multiKart.js'), import('./kartProjeteUI.js')]);
        const r = await fait(lancerUnJeuDeClasse(cid, 'kart', dureeDeLaCourse(portiques, allure), {
            ...calculsDuKart(lu('[data-kart-quoi]', 'mul'), lu('[data-kart-tables]', 'tout')),
            portiques, allure,
            noms: lu('[data-kart-noms]', 'oui') === 'oui'
        }), null, 'Course annoncée : départ dans 12 secondes.');
        if (r) ouvrirLaCourseProjetee(cid);
        return;
    }

    // ── LE SPRINT NUMÉRIQUE ───────────────────────────────────────────────
    if (d.sprintProjeter !== undefined) {
        const { ouvrirLeSprintProjete } = await import('./sprintProjeteUI.js');
        ouvrirLeSprintProjete(cid);
        return;
    }
    if (d.sprintGo !== undefined || d.sprintStop !== undefined) {
        if (d.sprintStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'sprint', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        const quoi = lu('[data-sprint-themes]', 'mixte');
        const distance = Number(lu('[data-sprint-distance]', '200')) || 200;
        const { ouvrirLeSprintProjete, dureeDuSprint } = await import('./sprintProjeteUI.js');
        const r = await fait(lancerUnJeuDeClasse(cid, 'sprint', dureeDuSprint(distance), {
            themes: quoi === 'mixte' ? ['muldiv', 'addsub'] : [quoi],
            distance,
            noms: lu('[data-sprint-noms]', 'oui') === 'oui'
        }), null, 'Course annoncée : départ dans 16 secondes.');
        if (r) ouvrirLeSprintProjete(cid);
        return;
    }

    // ── MICRO MATH ────────────────────────────────────────────────────────
    if (d.microProjeter !== undefined) {
        const { ouvrirMicroProjete } = await import('./microProjeteUI.js');
        ouvrirMicroProjete(cid);
        return;
    }
    if (d.microGo !== undefined || d.microStop !== undefined) {
        if (d.microStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'micro', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        const circuit = lu('[data-micro-circuit]', 'bureau');
        const { ouvrirMicroProjete, dureeDeMicro } = await import('./microProjeteUI.js');
        const r = await fait(lancerUnJeuDeClasse(cid, 'micro', dureeDeMicro(circuit), {
            circuit,
            calculs: lu('[data-micro-calculs]', 'tables').split(','),
            vitesse: lu('[data-micro-vitesse]', 'normale'),
            // LE PLANCHER DU TEMPS D'ARRIVÉE, au serveur : deux secondes par
            // portique (lib/jeu.php). Douze portiques sur chaque circuit.
            portiques: 12,
            noms: lu('[data-micro-noms]', 'oui') === 'oui'
        }), null, 'Course annoncée : départ dans 16 secondes.');
        if (r) ouvrirMicroProjete(cid);
        return;
    }

    // ── LE MOT SECRET ─────────────────────────────────────────────────────
    if (d.motsProjeter !== undefined) {
        const { ouvrirLeMotSecretProjete } = await import('./motSecretProjeteUI.js');
        ouvrirLeMotSecretProjete(cid);
        return;
    }
    if (d.motsGo !== undefined || d.motsStop !== undefined) {
        if (d.motsStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'mot', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        const page = Number(lu('[data-mots-page]', '1')) || 1;
        const saisi = lu('[data-mots-mot]', '').trim();
        const { nettoyerMot, fabriquer } = await import('../core/motSecret/pages.js');
        const mot = nettoyerMot(saisi);
        // UN MOT REFUSÉ SE DIT AVANT DE LANCER, pas quand trente tablettes
        // affichent un autre mot que celui qu'il attend.
        if (saisi && !mot) { showToast('Il faut un mot de 4 à 8 lettres, sans chiffre.', 'error'); return; }
        const essai = mot && fabriquer(page, 'essai', mot);
        if (mot && (!essai || essai.mot !== mot)) { showToast(`Cette page ne sait pas cacher « ${mot} » : choisissez-en une autre.`, 'error'); return; }
        const { ouvrirLeMotSecretProjete } = await import('./motSecretProjeteUI.js');
        const r = await fait(lancerUnJeuDeClasse(cid, 'mot', (Number(lu('[data-mots-duree]', '20')) || 20) * 60, {
            page, mot, pareils: lu('[data-mots-pareils]', 'non') === 'oui', noms: lu('[data-mots-noms]', 'oui') === 'oui'
        }), null, 'Le mot secret s\'ouvre sur les tablettes dans 12 secondes.');
        if (r) ouvrirLeMotSecretProjete(cid);
        return;
    }

    if (d.starGo !== undefined || d.starStop !== undefined) {
        if (d.starStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'star', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        // LES TABLES SE LISENT COMME CELLES DE LA COURSE : un seul endroit
        // traduit « les dures » en [6, 7, 8, 9] — voir `calculsDuKart`.
        const { tables } = calculsDuKart('mul', lu('[data-star-tables]', 'tout'));
        await fait(lancerUnJeuDeClasse(cid, 'star', Number(lu('[data-star-duree]', '180')) || 180, {
            tables, mode: lu('[data-star-mode]', 'mixed'), vitesse: lu('[data-star-vitesse]', 'pilote')
        }), null, 'Mission annoncée : décollage dans 12 secondes.');
        return;
    }

    if (d.plateauLecon !== undefined || d.plateauLeconStop !== undefined) {
        if (d.plateauLeconStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'lecon', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        // DIX MINUTES, LE PLAFOND DU SERVEUR : la leçon prend trois à cinq
        // minutes, et le professeur la referme en lançant la partie.
        await fait(lancerUnJeuDeClasse(cid, 'lecon', 600, {
            operation: lu('[data-plateau-op]', '×'),
            quoi: filtreDuPlateau(lu('[data-plateau-quoi]', 'tout'))
        }));
        return;
    }

    if (d.plateauGo !== undefined || d.plateauStop !== undefined) {
        if (d.plateauStop !== undefined) {
            await fait(lancerUnJeuDeClasse(cid, 'plateau', 0));
            return;
        }
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        await fait(lancerUnJeuDeClasse(cid, 'plateau',
            Number(lu('[data-plateau-duree]', '180')) || 180, {
                operation: lu('[data-plateau-op]', '×'),
                style: lu('[data-plateau-style]', 'question'),
                quoi: filtreDuPlateau(lu('[data-plateau-quoi]', 'tout')),
                noms: lu('[data-plateau-noms]', 'oui') === 'oui',
                penalite: lu('[data-plateau-penalite]', 'fige'),
                // LE NOMBRE DE JOUEURS TAILLE LE TERRAIN, et il doit être le
                // même sur les trente ardoises : il part donc dans les réglages
                // plutôt que de se déduire de qui s'est connecté. Une ardoise
                // qui compterait les pions reçus dessinerait un terrain qui
                // grandit au fil de la partie.
                // LE CHAMP PORTE LE NOMBRE DE JOUEURS, pas « les autres » :
                // l'ancien déroulant rangeait 11 pour dire douze, et le « + 1 »
                // qui traînait ici était la seule chose qui le rattrapait.
                joueurs: Math.max(2, Math.min(40,
                    Number(lu('[data-plateau-combien]', '')) || combienDeJoueursParDefaut()))
            }));
        return;
    }

    // LA PARTIE, VUE DU BUREAU. Rémy : « il faut que je puisse voir la
    // partie ». Le même écran que les tablettes, en spectateur, plein écran
    // pour le projeter ; il lit le monde chaque seconde, et se termine avec
    // la partie (ou quand on le ferme).
    if (d.plateauVoir !== undefined) {
        const { voirLeJeuDeClasse, intervenirDansLeJeu } = await import('../core/espaceProf.js');
        const premier = await voirLeJeuDeClasse(cid).catch(() => null);
        if (!premier || !premier.jeu) {
            showToast('Aucune partie en cours.', 'info');
            return;
        }
        const j = premier.jeu;
        const r = j.reglages || {};
        const { ouvrirLePlateau, brancherLaSortie } = await import('./plateauUI.js');
        let ouvert = true;
        let minuteur = null;
        const partie = ouvrirLePlateau({
            graine: j.graine,
            operation: r.operation === '+' ? '+' : '×',
            style: r.style,
            quoi: r.quoi || {},
            noms: true,
            penalite: r.penalite,
            robots: Math.max(1, Math.round(Number(r.joueurs) || 24)),
            secondes: Math.max(1, j.reste || 1),
            lien: { reclamer() {}, figer() {}, fermer() {} },
            spectateur: true,
            nom: 'Professeur',
            // ET IL INTERVIENT. Rémy : « un jeu où je vois les joueurs et où je
            // peux intervenir, déposer des bonus, poser des questions ».
            surLaCase: async (x, y, sorte) => {
                const r = await intervenirDansLeJeu(cid, { genre: 'bonus', x, y, sorte }).catch(() => null);
                showToast(r && !r.erreur ? r.dit : ((r && r.erreur) || 'Le serveur ne répond pas.'),
                    r && !r.erreur ? 'success' : 'error');
                rafraichir();
            },
            surLEclair: () => poserUneQuestionEclair(cid, r.operation === '+' ? '+' : '×',
                intervenirDansLeJeu, rafraichir, elevesSurLeTerrain()),
            surLaFin: () => { if (minuteur) clearInterval(minuteur); minuteur = null; }
        });
        const arreter = () => { ouvert = false; if (minuteur) clearInterval(minuteur); minuteur = null; };
        brancherLaSortie(partie, arreter);
        partie.recevoirLeMonde(premier);
        // LES ÉLÈVES SUR LE TERRAIN, pour poser une question à l'un d'eux : on
        // les lit dans le dernier monde reçu, triés par prénom.
        let dernierMonde = premier;
        const elevesSurLeTerrain = () => (dernierMonde.pions || [])
            .map(p => ({ id: String(p.id), prenom: String(p.prenom || 'Élève') }))
            .sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr'));
        // LE BONUS POSÉ SE VOIT TOUT DE SUITE, et non au battement suivant :
        // un professeur qui touche une case et ne voit rien y touche deux fois.
        async function rafraichir() {
            const m = await voirLeJeuDeClasse(cid).catch(() => null);
            if (m && ouvert) { dernierMonde = m; partie.recevoirLeMonde(m); }
        }
        minuteur = setInterval(() => {
            if (!ouvert || !partie.element.isConnected) { arreter(); return; }
            rafraichir();
        }, 1000);
        return;
    }

    if (d.plateauDemo !== undefined) {
        const zone = el.closest('.ec-pilote') || document;
        const lu = (sel, defaut) => ((zone.querySelector(sel) || {}).value || defaut);
        const { ouvrirLePlateau, brancherLaSortie } = await import('./plateauUI.js');
        const partie = ouvrirLePlateau({
            operation: lu('[data-plateau-op]', '×'),
            style: lu('[data-plateau-style]', 'question'),
            quoi: filtreDuPlateau(lu('[data-plateau-quoi]', 'tout')),
            noms: lu('[data-plateau-noms]', 'oui') === 'oui',
            penalite: lu('[data-plateau-penalite]', 'fige'),
            // EN DÉMONSTRATION, LES AUTRES SONT DES PIONS DE L'ORDINATEUR :
            // on en pose un de moins que de joueurs, parce que le professeur
            // en est un.
            robots: Math.max(1, Math.min(40,
                Number(lu('[data-plateau-combien]', '')) || combienDeJoueursParDefaut()) - 1),
            secondes: 180
        });
        brancherLaSortie(partie);
        return;
    }

    // ── LES QUESTIONS DU DÉFI, AU TABLEAU ─────────────────────────────────
    //
    // RÉMY : « Le défi ca cartonne, des idées dans ce style ». Après la minute
    // vient la correction, et elle se fait DEVANT la classe : les questions en
    // grand, une par une, et la réponse quand il le décide.
    //
    // CE SONT LES VRAIES QUESTIONS, celles que les trente viennent d'avoir —
    // la graine du défi vient du serveur. Un nouveau tirage ne corrigerait
    // rien, et personne ne s'y reconnaîtrait.
    // ── LE MUR DE LA CLASSE, PROJETÉ ──────────────────────────────────────
    //
    // IL REÇOIT DE QUOI LANCER : le mur recouvre la console, et son bouton
    // presse le VRAI « Lancer » — avec l'exercice, la durée et la façon de
    // compter que le professeur vient de régler. Une seconde façon de lancer
    // serait une seconde liste de réglages à tenir d'accord avec la première.
    if (d.defiMur !== undefined) {
        const zone = el.closest('.ec-pilote') || document;
        const { ouvrirLeMurDuDefi } = await import('./murDuDefiUI.js');
        ouvrirLeMurDuDefi(cid, {
            lancer: () => {
                const go = zone.querySelector('[data-defi-go]') || document.querySelector('[data-defi-go]');
                if (go) go.click();
            }
        });
        return;
    }
    if (d.defiTableau !== undefined) {
        const exoId = (vue.direct && vue.direct.defiExo) || '';
        const graine = (vue.direct && vue.direct.defiGraine) || '';
        const exo = exoId ? getExerciseById(exoId) : null;
        if (!exo || !graine) {
            showToast('Aucun défi à projeter dans cette classe.', 'info');
            return;
        }
        const { questionDuDefi } = await import('./defiUI.js');
        const cartes = [];
        // LES RÉGLAGES DU DÉFI QU'ON VIENT DE JOUER, et non ceux de
        // l'exercice : projeter des questions d'une autre marche que celles
        // que la classe a eues ne corrigerait rien du tout.
        const reglages = (vue.direct && vue.direct.defiParams) || {};
        for (let n = 0; n < 12; n++) {
            const item = questionDuDefi(exo, graine, n, reglages);
            if (!item) break;
            cartes.push({
                enonce: (item.prompt && item.prompt.html)
                    || `<div class="game-question">${esc((item.prompt || {}).text || '')}</div>`,
                reponse: String(item.answer ?? '?'),
                meta: item.meta || null
            });
        }
        if (!cartes.length) { showToast('Cet exercice n\'a rien rendu.', 'error'); return; }
        ouvrirLeTableauDuDefi(exo, cartes);
        return;
    }

    if (d.imprimer !== undefined) return imprimerLesBillets();
    // UN SEUL BILLET, POUR L'ÉLÈVE QUI A PERDU LE SIEN.
    //
    // « J'ai perdu mon code » arrive, et la seule réponse était de RETIRER le
    // code — le bouton d'à côté en tire un nouveau, ce qui invalide l'ancien
    // billet et oblige à tout réexpliquer. Or le code n'est pas perdu : il est
    // écrit dans la colonne d'à côté. Ce qui manque, c'est le bout de papier.
    if (d.billet) return imprimerLesBillets([d.billet]);

    // --- Compléter et alléger la séance, depuis l'écran de la classe ------
    //
    // Rémy : « il faut vraiment que pour la séance ce soit facile d'ajouter et
    // d'enlever un exercice et surtout que ça s'actualise chez un élève. »
    if (d.seanceAjouter) {
        const exo = await choisirUnExercice(`Ajouter un exercice à « ${d.nom || 'la séance'} »`);
        if (!exo) return;
        const parcours = await parcoursDeLaSeance(d.seanceAjouter);
        if (!parcours) {
            // ON LE DIT, ET ON DIT OÙ ALLER. Un bouton qui échoue sans
            // expliquer envoie le professeur chercher la panne pendant
            // l'heure.
            showToast('Ce parcours n\'est pas sur cet appareil et le serveur ne l\'a pas '
                + 'rendu. Ouvrez-le dans Préparer, puis réessayez.', 'error', 7000);
            return;
        }
        // ON AJOUTE À LA FIN, ET SEULEMENT À LA FIN. C'est la condition pour
        // que le complément atteigne les élèves qui ont déjà commencé sans
        // rendre orphelin ce qu'ils ont fait — voir `complementDeSeance`.
        //
        // ET L'ON ÉCRIT DANS LA FORME QU'ON A TROUVÉE : l'entrée peut être une
        // enveloppe ou le parcours nu (voir `cheminDeLEntree`). On ne la
        // convertit pas au passage — ce serait changer, sans raison et sans le
        // dire, la forme de ce que le serveur conserve.
        const chemin = cheminDeLEntree(parcours);
        if (!chemin) {
            showToast('Ce parcours est illisible sur cet appareil.', 'error', 6000);
            return;
        }
        chemin.steps = [...(chemin.steps || []), makeStep(exo)];
        state.saveTeacherPaths();
        const m = await monterUnParcours(parcours);
        if (!m.monte) {
            showToast(m.erreur || 'Le serveur n\'a pas pris la modification.', 'error', 6000);
            return;
        }
        // ON RELIT LA LISTE : le compte d'étapes affiché vient du serveur,
        // et laisser l'ancien ferait croire que l'ajout n'a pas pris.
        vue.seances = null;
        redessiner();
        const liste = await seancesDeLaClasse(cid);
        vue.seances = liste.erreur ? { erreur: liste.erreur } : liste;
        redessiner();
        showToast(`« ${nomDExercice(exo)} » ajouté à la séance. Vos élèves le verront, `
            + 'même ceux qui ont déjà commencé.', 'success', 6000);
        return;
    }

    if (d.seanceRetirer) {
        // ON NE PROPOSE QUE CE QUI EST DANS LA SÉANCE. Un choisisseur ouvert
        // sur tout le catalogue laisserait retirer un exercice qui n'y est
        // pas : le réglage serait écrit, et rien ne changerait à l'écran.
        const dedans = (d.exos || '').split(',').filter(Boolean);
        if (!dedans.length) { showToast('Cette séance n\'a aucun exercice.', 'info'); return; }
        const exo = await choisirParmi('Retirer un exercice de la séance',
            dedans.map(id => ({ id, titre: nomDExercice(id) })));
        if (!exo) return;
        // LE MÊME CHEMIN QUE LA DISPENSE DE LA BARRE DE PILOTAGE, et non une
        // réécriture du parcours : le travail déjà fait reste au bilan, le
        // réglage s'annule d'un clic, et l'élève qui est DESSUS voit son
        // bouton « Passer » apparaître sans recharger.
        await fait(reglerUnExercice(cid, exo, 'retire'), (r) => {
            vue.reglages = r.reglages || vue.reglages;
        }, `« ${nomDExercice(exo)} » retiré de la séance, pour toute la classe.`);
        return;
    }

    if (d.saut !== undefined || d.retire !== undefined) {
        const champ = document.getElementById('ec-exo');
        const exo = champ ? champ.value.trim() : '';
        // LE MESSAGE DISAIT ENCORE « Écrivez l'identifiant de l'exercice »,
        // alors que le champ libre est devenu une LISTE DÉROULANTE : on n'y
        // écrit plus rien, et l'on ne peut donc pas suivre ce conseil. Un
        // message qui demande un geste impossible est pire qu'un message
        // absent. Le seul cas où la liste ne rend rien, c'est quand aucun
        // exercice n'est sous la main — et c'est cela qu'il faut dire, avec
        // les deux façons d'en avoir un.
        if (!exo) {
            showToast('Aucun exercice sous la main : imposez une séance, ou attendez '
                + 'qu\'un élève en ouvre un.', 'info');
            return;
        }
        // ON DIT CE QU'ON VA FAIRE, ET À COMBIEN DE PERSONNES.
        //
        // « Le retirer » fait disparaître l'exercice pour TOUTE la classe. Il
        // vivait en bouton discret à côté de « Autoriser le saut » en bouton
        // plein, sans confirmation et sans dire sa portée : le geste le plus
        // fort de cet écran était le moins annoncé. Le saut, lui, ne retire
        // rien — il ouvre une porte — et n'a rien à faire confirmer.
        //
        // ET LA CONFIRMATION DIT QUE C'EST RÉVERSIBLE, ce qui change tout :
        // le réglage s'annule d'un clic juste en dessous, et le travail déjà
        // fait reste au bilan. On ne fait pas peur, on informe.
        if (d.retire !== undefined) {
            const combien = ((vue.liste && vue.liste.eleves) || []).length;
            // ON ATTEND UNE RÉPONSE, ET LES DEUX RÉPONSES COMPTENT.
            // `showConfirm` rend maintenant la main sur un refus — par le
            // bouton, la croix ou le clic à côté — sans quoi cet `await`
            // gèlerait tous les autres gestes de l'écran, en silence.
            const ok = await new Promise((repondre) => {
                showConfirm(
                    `« ${esc(nomDExercice(exo))} » disparaîtra de la séance pour `
                    + (combien ? `les ${combien} élèves de la classe` : 'toute la classe')
                    + ', comme s\'il n\'y était pas.<br><br>Ce qu\'ils ont déjà fait dessus '
                    + 'reste au bilan, et vous pourrez annuler ce réglage juste en dessous.',
                    () => repondre(true),
                    { bouton: 'Le retirer pour tous', titre: 'Retirer cet exercice ?',
                      onCancel: () => repondre(false) });
            });
            if (!ok) return;
        }
        // LE RETRAIT RESTE POUR TOUTE LA CLASSE : c'est le geste du professeur
        // qui a vu l'exercice planter, et il plante aussi pour l'autre groupe.
        // LE SAUT, LUI, NE VA QU'AUX ÉLÈVES EN LIGNE (voir `sauterPourCeuxQuiSontLa`).
        if (d.retire !== undefined) {
            await fait(reglerUnExercice(cid, exo, 'retire'), (r) => {
                vue.reglages = r.reglages || vue.reglages;
            }, `« ${nomDExercice(exo)} » est retiré du parcours.`);
            return;
        }
        const s = sauterPourCeuxQuiSontLa(cid, exo);
        await fait(s.appel, (r) => {
            vue.reglages = r.reglages || vue.reglages;
        }, s.dit);
        return;
    }

    // LA CALCULATRICE, ACCORDÉE EN DIRECT. Rémy : « le permettre en direct à un
    // groupe ou aux élèves ». Deux portées (`*` pour toute la séance, ou un
    // exercice), deux destinataires (la classe, ou les élèves cochés).
    if (d.calcDonner !== undefined) {
        const ou = document.getElementById('ec-calc-ou');
        const exo = ou ? ou.value : '*';
        const qui = elevesChoisis();
        const portee = exo === '*' ? 'pour toute la séance' : `sur « ${nomDExercice(exo)} »`;
        await fait(accorderLaCalculatrice(cid, exo, qui), (r) => {
            vue.reglages = r.reglages || vue.reglages;
            // ON NE DÉCOCHE PAS : le professeur vient peut-être de donner la
            // calculatrice à ces quatre-là, et il va leur souffler un indice
            // juste après. Perdre la sélection lui ferait recocher.
        }, `🧮 Calculatrice autorisée ${aQuiLaCalculatrice()}, ${portee}.`);
        return;
    }

    if (d.calcRetirer !== undefined) {
        await fait(retirerLaCalculatrice(cid), (r) => {
            vue.reglages = r.reglages || [];
        });
        return;
    }

    if (d.annulerReglage) {
        // UNE PUCE PEUT EN PORTER PLUSIEURS (voir `reglagesHtml`) : on les
        // annule une à une, et la dernière réponse dit la liste à jour.
        const ids = String(d.annulerReglage).split(',').filter(Boolean);
        for (const id of ids.slice(0, -1)) await annulerUnReglage(cid, id);
        await fait(annulerUnReglage(cid, ids[ids.length - 1]), (r) => {
            vue.reglages = r.reglages || [];
        });
        return;
    }

    if (d.consigne !== undefined) {
        const champ = document.getElementById('ec-consigne');
        await fait(poserConsigne(cid, champ ? champ.value : ''), (r) => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.notice = champ ? champ.value.trim() : '';
            }
        });
        return;
    }

    if (d.consigneOff !== undefined) {
        await fait(poserConsigne(cid, ''), () => {
            if (vue.liste && vue.liste.classe) vue.liste.classe.notice = '';
        });
        return;
    }

    if (d.motClasse !== undefined) {
        const champ = document.getElementById('ec-mot');
        const corps = champ ? champ.value.trim() : '';
        if (!corps) return;
        await fait(envoyerUnMot(cid, corps), () => { if (champ) champ.value = ''; });
        return;
    }

    // UN MOT AUX ÉLÈVES COCHÉS, depuis la barre du bas. Rémy : « on coche le ou
    // les élèves et on fait l'action ».
    if (d.choisisMot !== undefined) {
        const qui = elevesChoisis();
        if (!qui.length) return;
        const corps = await demander(qui.length > 1 ? `Un mot pour ${qui.length} élèves` : 'Un mot pour cet élève', {
            bouton: 'Envoyer', max: 500,
            aide: 'Chacun le verra à sa prochaine synchronisation, dans les secondes qui viennent.'
        });
        if (!corps) return;
        const r = await Promise.all(qui.map(id => envoyerUnMot(cid, corps, id)));
        const echec = r.find(x => x && x.erreur);
        if (echec) showToast(echec.erreur, 'error');
        else showToast(qui.length > 1 ? `Mot envoyé à ${qui.length} élèves.` : 'Mot envoyé.', 'success');
        return;
    }

    if (d.motEleve) {
        const corps = await demander(`Un mot pour ${d.prenom}`, {
            bouton: 'Envoyer', max: 500,
            aide: 'Il le verra à sa prochaine synchronisation, dans les secondes qui viennent.'
        });
        if (!corps) return;
        await fait(envoyerUnMot(cid, corps, d.motEleve));
        direSiHorsLigne(d.motEleve, d.prenom, 'Votre mot');
        return;
    }

    // L'INDICE : on propose, on n'impose pas.
    //
    // Ce qu'on propose sort de la LEÇON de la compétence que l'exercice
    // travaille — écrite une seule fois, dans js/data/skills.js, donc jamais
    // désynchronisée de ce que l'élève lira dans l'aide. Le professeur garde le
    // champ libre : c'est lui qui connaît son élève.
    if (d.indiceEleve) {
        const exo = d.exo ? getExerciseById(d.exo) : null;
        const competence = exo ? getSkill((skillsOf(exo) || [])[0]) : null;
        const corps = await choisirIndice(d.prenom, indicesProposes(competence));
        if (!corps) return;
        await fait(soufflerUnIndice(cid, corps, d.indiceEleve));
        direSiHorsLigne(d.indiceEleve, d.prenom, 'Ton indice');
        return;
    }

    if (d.bac !== undefined) {
        // ON NE TOUCHE PAS À LA DURÉE EN OUVRANT OU EN FERMANT : le quart
        // d'heure posé doit survivre à une fermeture le temps d'une
        // explication au tableau.
        await fait(reglerLeBac(cid, d.bac === '1'), (r) => {
            if (vue.liste && vue.liste.classe) vue.liste.classe.bac_ferme = !!r.ferme;
        });
        return;
    }

    // CHOISIR LES JEUX DU BAC. Rémy : « pour le bac à sable j'aimerai quand
    // même bien pouvoir éditer le contenu ».
    if (d.bacJeux !== undefined) {
        const actuels = jeuxDuBacDeLaClasse();
        // LA LISTE PAR DÉFAUT SERT DE POINT DE DÉPART, et non une page blanche :
        // un professeur qui veut ajouter UN jeu ne doit pas avoir à recomposer
        // les dix-sept autres. Tant qu'il n'a rien réglé, on lui montre ce que
        // ses élèves voient aujourd'hui.
        const depart = actuels === null ? lesJeuxParDefaut() : actuels;
        const choisis = await composerLeBac(depart);
        if (choisis === null) return;
        await fait(reglerLeBac(cid, bacDeLaClasse(), null, choisis), (r) => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.bac_jeux = Array.isArray(r.jeux) ? r.jeux.join(',') : null;
            }
        }, choisis.length
            ? `🧰 Bac à sable : ${choisis.length} jeu(x) pour vos élèves.`
            : '🧰 Bac à sable vidé : vos élèves n\'y trouveront plus rien.');
        return;
    }

    if (d.bacMinutes !== undefined) {
        const champ = document.getElementById('ec-bac-min');
        const min = champ ? Math.max(0, Math.min(120, parseInt(champ.value, 10) || 0)) : 0;
        await fait(reglerLeBac(cid, bacDeLaClasse(), min), (r) => {
            if (vue.liste && vue.liste.classe) {
                vue.liste.classe.bac_ferme = !!r.ferme;
                vue.liste.classe.bac_minutes = r.minutes || 0;
            }
        }, min ? `🧰 Bac à sable : ${min} minutes par élève, à partir du moment où il l'ouvre.`
               : '🧰 Bac à sable sans limite de temps.');
        return;
    }

    if (d.toutOuvrir) {
        const champ = document.getElementById('ec-tout-minutes');
        const minutes = d.toutOuvrir === '1' ? (Number(champ && champ.value) || 10) : 0;
        await fait(toutOuvrir(cid, minutes), (r) => {
            if (vue.liste && vue.liste.classe) vue.liste.classe.toutOuvertJusqua = r.jusqua || null;
        });
        return;
    }

    if (d.pause) {
        await fait(fermerLeCatalogue(cid, d.pause === '1'), (r) => {
            if (vue.liste && vue.liste.classe) vue.liste.classe.locked = !!r.locked;
            const c = (vue.classes || []).find(x => x.id === cid);
            if (c) c.locked = r.locked ? 1 : 0;
        });
        return;
    }

    // METTRE TOUTE LA CLASSE EN PAUSE, MAINTENANT — le geste que Rémy
    // cherchait. On pose la réponse dans `vue.direct` tout de suite : le
    // battement du direct ne revient que dans quelques secondes, et un bouton
    // qui ne change pas d'état se presse une seconde fois.
    if (d.pauseClasse) {
        const metEnPause = d.pauseClasse === '1';
        await fait(metEnPause ? mettreLaClasseEnPause(cid) : rendreLaMain(cid), (r) => {
            if (vue.direct) vue.direct.pause = r.pause || null;
        });
        return;
    }

    if (d.renommer !== undefined) {
        const info = (vue.liste && vue.liste.classe) || vue.classe;
        const nom = await demander('Renommer la classe', {
            valeur: info.name || '', bouton: 'Renommer', max: 80
        });
        if (!nom) return;
        await fait(renommerClasse(cid, nom, info.level || niveauDeLaClasse(nom) || null), () => {
            if (vue.liste && vue.liste.classe) vue.liste.classe.name = nom;
            vue.classe.name = nom;
            const c = (vue.classes || []).find(x => x.id === cid);
            if (c) c.name = nom;
        });
        return;
    }

    if (d.vider !== undefined || d.supprimer !== undefined) {
        const supprime = d.supprimer !== undefined;
        const mot = await demander(supprime ? 'Supprimer la classe ?' : 'Vider la liste ?', {
            bouton: supprime ? 'Supprimer' : 'Vider', placeholder: 'EFFACER',
            aide: (supprime
                ? 'La classe, ses élèves et tout leur travail disparaissent. '
                : 'Tous les élèves et tout leur travail disparaissent ; la classe reste, vide. ')
                + 'C\'est sans retour. Écrivez EFFACER pour confirmer.'
        });
        if ((mot || '').trim() !== 'EFFACER') return;
        const r = await fait(supprime ? supprimerClasse(cid, 'EFFACER') : viderClasse(cid, 'EFFACER'));
        if (!r) return;
        if (supprime) {
            arreterLeBattement();
            vue.classes = (vue.classes || []).filter(x => x.id !== cid);
            vue.ou = 'classes'; vue.classe = null; vue.liste = null; vue.direct = null;
        } else {
            await rafraichirClasse(redessiner);
        }
        redessiner();
    }
}

// --- Les allers-retours avec le serveur -------------------------------------

async function rafraichirClasse(redessiner) {
    const cid = vue.classe && vue.classe.id;
    if (!cid) return;
    const [l, d, r] = await Promise.all([listeDeClasse(cid), leDirect(cid), lesReglages(cid)]);
    if (l.erreur) vue.erreur = l.erreur; else { vue.liste = l; vue.erreur = ''; }
    if (!d.erreur) { vue.direct = d; noterLHeureDuServeur(d); }
    if (!r.erreur) vue.reglages = r.reglages || [];
    redessiner();
}

/**
 * LE DIRECT BAT TOUTES LES VINGT SECONDES — la même cadence que la page
 * d'administration, et pour la même raison : c'est le rythme auquel un
 * professeur relève la tête en circulant dans les rangs. Plus vite, on interroge
 * le serveur pour rien ; plus lentement, la pastille verte ment.
 *
 * ON NE REDESSINE QUE L'ONGLET DU DIRECT. Redessiner l'écran entier effacerait
 * ce que le professeur est en train de taper dans « le mot au tableau ».
 */
/**
 * DIX SECONDES, ET C'EST LA MOITIÉ DE CE QUE C'ÉTAIT.
 *
 * Rémy : « je ne peux pas avoir un aperçu en temps réel de la progression des
 * élèves ».
 *
 * Le délai total qu'il constatait était la SOMME de trois attentes : l'élève
 * pousse son journal quatre secondes après une réponse, le professeur relit
 * toutes les dix, et — c'était le gros du problème — la première des deux ne
 * partait jamais dans la session où l'élève s'était connecté (voir `initSync`).
 * Corrigées ensemble, elles donnent une quinzaine de secondes au pire.
 *
 * CINQ SECONDES, ET NON DIX. Rémy : « peut-on rendre la synchronisation plus
 * réactive ? » MESURÉ (`tools/tmp/delaiReel.mjs`), réponse de l'élève →
 * chiffre qui bouge sur l'écran du professeur :
 *
 *                              avant                après
 *     trois essais             8,0 · 7,0 · 7,0 s    voir le test
 *
 * Les deux moitiés du délai ont bougé ensemble : la poussée de l'élève part
 * maintenant tout de suite après un temps calme (voir `schedulePush` dans
 * core/sync.js), et ce battement-ci passe de dix à cinq secondes.
 *
 * ON NE DESCEND PAS PLUS BAS, et la raison n'est pas l'œil du professeur :
 * c'est que chaque battement fait relire au serveur les deux cents derniers
 * événements de CHACUN des trente élèves. Doubler la fréquence double ce
 * travail ; le quadrupler le quadruplerait, sur un hébergement mutualisé. Le
 * direct ne bat que pendant que son onglet est ouvert, ce qui borne la casse,
 * mais cinq secondes est le point où l'on s'arrête sans mesurer la charge du
 * serveur — et cette mesure-là, on ne l'a pas faite.
 */
const BATTEMENT_MS = 5000;

/**
 * CE QUE LE BATTEMENT A LE DROIT DE TOUCHER.
 *
 * Pas la barre de pilotage : elle porte des champs qu'on est en train de
 * remplir. Écrire « Prenez le cahier rouge » prend plus de dix secondes, et le
 * texte disparaissait sous les doigts du professeur — avec le repli qu'il
 * venait d'ouvrir.
 *
 * La barre n'est refaite que si sa FORME a changé : la pause bascule, le bac
 * s'ouvre, le compte à rebours démarre ou s'arrête. Ce sont des événements, pas
 * un rythme — et trois d'entre eux viennent d'un geste du professeur, qui
 * redessine déjà tout de son côté. Le quatrième, l'arrivée du chrono par le
 * serveur, est celui qui justifie cette signature.
 *
 * ── CE QUE CHAQUE MORCEAU FAIT LÀ, ET POURQUOI C'EST ÉCRIT ICI ────────────
 *
 * LA SÉANCE DONNÉE, depuis que la liste « dispenser à la classe » est peuplée
 * par ses étapes : changer de séance change la liste, et la barre doit se
 * refaire. On n'y met PAS les exercices ouverts par les élèves — ils changent
 * à chaque minute du début de l'heure, et refaire la barre effacerait le mot
 * que le professeur est en train d'écrire.
 *
 * LA CALCULATRICE : le bouton « Retirer » n'existe que lorsqu'il y a quelque
 * chose à retirer. Sans elle ici, il n'apparaissait qu'au prochain changement
 * de forme — le professeur venait d'accorder la calculatrice et n'avait aucun
 * moyen de revenir en arrière.
 *
 * LE CHRONO Y ENTRE PAR SA VIE, ET NON PAR SON EXISTENCE. « Il y a une date de
 * fin » reste vrai après zéro : la signature ne changeait donc jamais, le
 * battement laissait la barre tranquille, et le cadre restait bloqué sur
 * « 00:00 / Arrêter ». Rémy : « quand j'ai mis un compte à rebours et qu'il
 * arrive à zéro, pour le groupe d'après je ne peux plus mettre de compte à
 * rebours ». Voir `chronoQuiTourne`.
 *
 * (CES EXPLICATIONS SONT AU-DESSUS ET NON DEDANS, et c'est une épreuve du dépôt
 * qui l'a demandé : `tests/pilotageDuDirect.test.mjs` lit les neuf cents
 * premiers caractères du CORPS pour vérifier que la séance donnée y figure. Un
 * commentaire de vingt lignes posé au milieu repousse la ligne hors de sa
 * fenêtre, et l'épreuve tombe — à juste titre : un corps qu'on ne peut plus
 * lire d'un coup d'œil est un corps qu'on ne relit plus.)
 */
/**
 * CE QUI, DANS LE JEU DE CLASSE, CHANGE LA FORME DE LA BARRE.
 *
 * POUR LA MÊME RAISON QUE LE DÉFI : sans cette ligne dans la signature, le
 * bouton « Arrêter » n'apparaîtrait jamais et les scores des deux équipes se
 * figeraient à l'instant où Rémy les lit le plus. Les trois nombres qui BOUGENT
 * en font donc partie — le temps restant, les scores, les élèves sur le terrain.
 *
 * ELLE EST UNE FONCTION À PART, ET CE N'EST PAS UN GOÛT : `signatureDuPilote`
 * est relue par une épreuve qui cherche son `.join('|')` dans les deux mille
 * quatre cents caractères qui suivent son nom. Un commentaire de huit lignes
 * posé DEDANS l'a repoussé au-delà, et l'épreuve est tombée en disant qu'on
 * tapait encore l'identifiant d'un exercice à la main — ce qui n'avait aucun
 * rapport. Les explications vivent donc ici, et la signature reste courte.
 */
function signatureDuJeu() {
    const j = vue.direct && vue.direct.jeu;
    if (!j) return '';
    return `${j.type}:${j.avant}:${j.reste}:${(j.scores || []).join('-')}:${j.joueurs}:${j.arrives || 0}`;
}

// LA SCÈNE DU DIRECT (remarque 231) ferme la signature : passer de la liste
// au jeu, ou voir un élève décrocher, change l'interrupteur du bandeau.
function signatureDuPilote() {
    const info = (vue.liste && vue.liste.classe) || {};
    const ch = vue.direct && vue.direct.chrono;
    const df = vue.direct && vue.direct.defi;
    return [!!info.locked, !!(vue.direct && vue.direct.pause),
        // TOUT OUVERT, ET SA FIN : la barre se redessine quand la porte se
        // referme d'elle-même, sans attendre qu'on touche à quelque chose.
        toutEstOuvert(info) ? `ouvert:${info.toutOuvertJusqua}` : '',
        !!bacDeLaClasse(), chronoQuiTourne(ch), (ch && ch.quoi) || '',
        // L'ONGLET OUVERT FAIT PARTIE DE LA FORME DE LA BARRE : sans lui, le
        // battement la laisserait telle quelle alors qu'on vient d'en changer.
        vue.outil || '',
        info.impose_path_id || '', info.hors_seance ? 'maison' : '',
        // CE QU'ILS FONT, pour « ▶ Mettre … en direct » quand rien n'est imposé.
        info.impose_path_id ? '' : quoiFontIls(),
        (vue.reglages || []).some(x => x.mode === 'calculatrice') ? 'calc' : '',
        String(minutesDuBac()),
        // LE DÉFI DOIT ENTRER DANS LA SIGNATURE, sinon le pilote ne se
        // redessine pas : le bouton « Arrêter » n'apparaîtrait jamais, et le
        // classement non plus. Le NOMBRE de scores en fait partie — c'est lui
        // qui bouge pendant que les élèves finissent.
        df ? `${df.debut || ''}:${df.fini ? 'fini' : 'court'}` : '',
        // ET LA GRAINE DU DERNIER DÉFI : elle fait paraître « Rejouer » et
        // « Au tableau », qui n'arriveraient sinon qu'au prochain changement
        // d'onglet — après le seul défi de l'heure, c'est-à-dire jamais.
        (vue.direct && vue.direct.defiGraine) || '',
        signatureDuJeu(),
        // ET LE TOTAL DE LA CLASSE, QUI MONTE PENDANT LE DÉFI. Sans lui, le
        // nombre de scores suffisait à redessiner tant que des élèves
        // arrivaient — mais pas une seconde de plus : les trente ont fini
        // d'arriver bien avant la fin de la dernière manche, et le total
        // affiché se figeait là, à l'instant où Rémy le lit le plus.
        String((vue.direct && vue.direct.defiCumul
            && vue.direct.defiCumul.points) || 0),
        String((vue.direct && vue.direct.defiBut) || 0),
        String((vue.direct && vue.direct.defiRecord
            && vue.direct.defiRecord.points) || 0),
        String((vue.direct && vue.direct.classement || []).length),
        `scene:${sceneDuDirect()}:${decrochesDuJeu()}`].join('|');
}

/**
 * LES EXERCICES QU'ON PEUT LANCER EN DÉFI.
 *
 * TOUS CEUX QUI ONT UN GÉNÉRATEUR, et c'est exactement ce que Rémy demandait :
 * « on pourrait faire cela avec les générateurs ». Un exercice sans générateur
 * est un jeu à plateau — on ne joue pas au 2048 pendant une minute à trente.
 */
/**
 * LES MARCHES D'UN EXERCICE, POUR LE DÉFI — et rien quand il n'en a pas.
 *
 * RÉMY : « pour le défi, quand ce sont des exercices à pas, je ne peux choisir
 * le pas ». Le défi prenait l'exercice avec ses réglages par défaut : sur un
 * exercice à marches, il tirait dans TOUTES, alors que le professeur qui lance
 * un défi vient de travailler UNE règle au tableau.
 *
 * « TOUTES LES MARCHES » RESTE EN PREMIER, et ce n'est pas un détail : c'est
 * ce que le défi faisait jusqu'ici, donc ce qu'il continue de faire quand on
 * ne touche à rien.
 *
 * ON LIT LA LISTE DANS LE RÉGLAGE DE L'EXERCICE (`paramMarches`), et non dans
 * une table écrite ici : une seconde liste finirait par ne plus dire la même
 * chose que la première, et ce dépôt a payé cette leçon quatre fois.
 */
/**
 * LES RÉGLAGES DU DÉFI TIENNENT D'UN DESSIN AU SUIVANT.
 *
 * ───────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, sur une vraie classe au travail : « les marches ne sont pas
 * sélectionnables ». Elles l'étaient — le temps d'un battement. La colonne
 * des commandes se redessine en entier dès que sa forme change (un défi qui
 * démarre ou finit, un chrono, un jeu de classe, la porte qui se referme),
 * et le gabarit du défi écrivait ses sept réglages À LEUR DÉFAUT : l'exercice
 * du dernier défi lancé, « toutes les marches », une minute, QCM.
 *
 * MESURÉ (tools/sondeDefiDansLaColonne.mjs) : exercice, marche « 5. Le
 * quotient » et « 2 min » choisis ; un redessin plus tard, « toutes les
 * marches » et « 1 min ». Sur ma classe d'essai, immobile, rien ne bougeait
 * et le défaut ne se voyait pas : il faut une classe qui travaille.
 *
 * On retient donc ce qu'il choisit, par classe, et on le repose après chaque
 * dessin. Rien n'est enregistré au serveur : c'est le réglage du défi qu'il
 * PRÉPARE, et il s'en va quand il quitte l'écran des classes.
 */
/**
 * REDESSINER SANS RIEN DÉFAIRE DE CE QU'IL ÉTAIT EN TRAIN DE FAIRE.
 *
 * RÉMY, un duel en cours, la colonne défilée jusqu'aux matchs : « et aussi
 * quand je regarde en bas, ca remonte tout seul ». Pendant un défi ou un jeu
 * de classe, la forme de la colonne change à CHAQUE battement (le temps qui
 * reste, les scores) : elle est donc réécrite toutes les dix secondes, et un
 * bloc réécrit revient en haut. MESURÉ (tools/sondeDefiDansLaColonne.mjs) :
 * colonne défilée de 100 px, un redessin, 0 px.
 *
 * Trois choses se gardent d'un dessin au suivant : où la colonne était
 * défilée, ce qu'il avait réglé pour le défi (`reposerLeDefi`), et la hauteur
 * qu'on voit vraiment (`mesurerLaVue`).
 */
function redessinerSurPlace(racine, dessiner) {
    // DEPUIS LE DIRECT SIMPLIFIÉ, C'EST LE PANNEAU QUI DÉFILE, et non plus
    // `.ec-pilote` (devenu transparent à la mise en page). On garde les deux :
    // l'un vaut zéro, l'autre porte ce qu'il regardait.
    const avant = racine && racine.querySelector('.ec-pilote');
    const defile = avant ? avant.scrollTop : 0;
    const panneauAvant = racine && racine.querySelector('.ec-pilote-panneau');
    const defilePanneau = panneauAvant ? panneauAvant.scrollTop : 0;
    dessiner();
    if (!racine) return;
    reposerLeDefi(racine);
    reposerLaCourse(racine);
    reposerLaLigue(racine);
    mesurerLaVue(racine);
    const apres = racine.querySelector('.ec-pilote');
    if (apres && defile) apres.scrollTop = defile;
    const panneauApres = racine.querySelector('.ec-pilote-panneau');
    if (panneauApres && defilePanneau) panneauApres.scrollTop = defilePanneau;
}

/**
 * LA HAUTEUR QU'ON VOIT, DITE À LA FEUILLE DE STYLE.
 *
 * RÉMY, une flèche dessinée sur le bas de la colonne : « je n'arrive pas à
 * accéder là où je montre la flèche, le scrolling vertical s'arrête ». La
 * colonne collée était bornée à « la fenêtre moins 24 px » ; mais elle vit
 * SOUS l'en-tête de l'application, dans un bloc qui défile, et ce bloc est
 * plus bas que la fenêtre. MESURÉ sur une page de 632 px de haut : la
 * colonne pouvait en faire 608, dans un bloc qui n'en montre que 572 — 36 px
 * sous le bord, que son propre ascenseur ne rattrape pas puisque, pour lui,
 * rien ne dépasse. Sur sa capture, c'est « Lancer » qui s'y trouvait.
 *
 * Aucune unité CSS ne dit « la hauteur du bloc qui me fait défiler » : on la
 * mesure, et on la pose dans `--ec-vue`, que la règle de la colonne lit.
 */
function mesurerLaVue(racine) {
    const direct = racine && racine.querySelector('.ec-direct');
    if (!direct) return;
    let bloc = direct.parentElement;
    while (bloc && bloc !== document.documentElement
        && !/auto|scroll/.test(getComputedStyle(bloc).overflowY)) bloc = bloc.parentElement;
    const vue_ = (bloc && bloc !== document.documentElement) ? bloc.clientHeight : window.innerHeight;
    direct.style.setProperty('--ec-vue', `${Math.round(vue_)}px`);
}

const CHAMPS_DU_DEFI = ['niveau', 'exo', 'marche', 'duree', 'mode', 'manches', 'malus', 'ensemble', 'or'];
/** `vue.classe` est la classe elle-même, pas son identifiant : c'est lui, la clé. */
const classeDuDefi = () => String((vue && vue.classe && vue.classe.id) || '');

/**
 * LES RÉGLAGES DE LA COURSE TIENNENT D'UN DESSIN À L'AUTRE — la leçon du défi.
 *
 * Rémy, sur le défi : « quand je regarde en bas, ca remonte tout seul », et les
 * déroulants revenaient à leur premier choix. La colonne se redessine à chaque
 * changement du direct — donc à chaque kart qui arrive. Sans cette mémoire,
 * « 8 portiques, table de 7 » redeviendrait « 12 portiques, toutes les tables »
 * avant qu'il ait relancé.
 */
const CHAMPS_DU_KART = ['quoi', 'tables', 'portiques', 'allure', 'noms'];

function retenirLaCourse(el) {
    if (!vue || !el || !el.matches) return;
    const champ = CHAMPS_DU_KART.find(c => el.matches(`[data-kart-${c}]`));
    if (!champ) return;
    const tout = (vue.kartVoulu = vue.kartVoulu || {});
    const cle = classeDuDefi();
    tout[cle] = { ...(tout[cle] || {}), [champ]: el.value };
}

function reposerLaCourse(racine) {
    const voulu = vue && vue.kartVoulu && vue.kartVoulu[classeDuDefi()];
    if (!voulu || !racine) return;
    for (const champ of CHAMPS_DU_KART) {
        const el = racine.querySelector(`[data-kart-${champ}]`);
        if (!el || voulu[champ] === undefined) continue;
        if (el.options && ![...el.options].some(o => o.value === voulu[champ])) continue;
        el.value = voulu[champ];
    }
}

function retenirLeDefi(el) {
    if (!vue || !el || !el.matches) return;
    const champ = CHAMPS_DU_DEFI.find(c => el.matches(`[data-defi-${c}]`));
    if (!champ) return;
    const tout = (vue.defiVoulu = vue.defiVoulu || {});
    const cle = classeDuDefi();
    tout[cle] = { ...(tout[cle] || {}), [champ]: el.value };
    // La marche d'un exercice ne dit rien d'un autre.
    if (champ === 'exo') delete tout[cle].marche;
}

/**
 * LE PANNEAU DE LA LIGUE SE REMONTE À CHAQUE DESSIN DE LA BARRE : le gabarit
 * n'en pose que la case vide, et c'est `ligueProfUI.js` qui la remplit et
 * écoute ses propres cases à cocher.
 */
function reposerLaLigue(racine) {
    const el = racine && racine.querySelector('[data-ligue-prof]');
    if (!el) return;
    const info = (vue.liste && vue.liste.classe) || vue.classe || {};
    monterLaLigueProf(el, { classId: classeDuDefi(), niveau: niveauDeLaClasse(niveauDeLInfo(info)) });
}

function reposerLeDefi(racine) {
    const voulu = vue && vue.defiVoulu && vue.defiVoulu[classeDuDefi()];
    if (!voulu || !racine) return;
    const poser = (champ) => {
        const el = racine.querySelector(`[data-defi-${champ}]`);
        if (!el || voulu[champ] === undefined) return;
        // UNE VALEUR QUI N'EST PLUS OFFERTE NE SE POSE PAS : un menu réglé sur
        // une option absente s'affiche vide, et l'on ne sait plus ce qu'on lance.
        if (el.options && ![...el.options].some(o => o.value === voulu[champ])) return;
        el.value = voulu[champ];
    };
    // LE NIVEAU N'A PAS À ÊTRE REPOSÉ : `outilDefi` lit déjà ce qu'on a retenu
    // pour dessiner les deux déroulants (voir `niveauDuDefi`).
    poser('exo');
    const exo = racine.querySelector('[data-defi-exo]');
    const marche = racine.querySelector('[data-defi-marche]');
    if (exo && marche) {
        const options = marchesPourLeDefi(exo.value, voulu.marche || '');
        marche.innerHTML = options;
        marche.hidden = !options;
    }
    CHAMPS_DU_DEFI.filter(c => c !== 'exo' && c !== 'niveau').forEach(poser);
    // ET LE SEUIL DE L'OR SE MONTRE OU SE CACHE avec ce qu'on vient de reposer :
    // la colonne se redessine toutes les dix secondes, et le gabarit le dessine
    // caché — sans cette ligne il disparaîtrait sous le doigt.
    const compte = racine.querySelector('[data-defi-ensemble]');
    const or = racine.querySelector('[data-defi-or]');
    if (compte && or) or.hidden = compte.value !== 'paliers';
    if (compte) poserLExplication(compte);
}

/** La vignette qui explique la façon de compter choisie. */
function explicationHtml(valeur) {
    const m = explicationDuMode(valeur);
    return `${m.dessin}<figcaption><b>${esc(m.titre)}</b> ${esc(m.dit)}</figcaption>`;
}

/** Repeindre la vignette d'après le déroulant — seulement si elle a changé. */
function poserLExplication(deroulant) {
    const fig = (deroulant.closest('.ec-pilote') || document).querySelector('[data-defi-explique]');
    if (!fig) return;
    const v = deroulant.value || '';
    if (fig.dataset.mode === v) return;
    fig.dataset.mode = v;
    fig.innerHTML = explicationHtml(v);
}

function marchesPourLeDefi(exoId, choisie = '') {
    const exo = exoId ? getExerciseById(exoId) : null;
    // LES RÉGLAGES VIVENT SUR LE GÉNÉRATEUR, PAS SUR L'EXERCICE, et c'est ce
    // qui m'a fait écrire une première version qui ne proposait jamais rien.
    // L'entrée du catalogue porte les VALEURS choisies (`exo.params`) ; la
    // LISTE des marches, elle, est déclarée là où elles sont jouées. Mesuré :
    // `exo.paramSchema` vaut `undefined` sur les deux exercices de puissances.
    const gen = exo && exo.generatorId ? getGenerator(exo.generatorId) : null;
    const reglage = ((gen && gen.params) || [])
        .find(p => p && p.id === 'marches' && Array.isArray(p.marches));
    const liste = reglage ? reglage.marches : [];
    if (!liste.length) return '';
    const mot = (reglage && reglage.mot) || 'marche';
    return `<option value="">toutes les ${mot}s</option>`
        + liste.map(m => `<option value="${esc(m.id)}"${m.id === choisie ? ' selected' : ''}>`
            + `${esc(m.nom)}</option>`).join('');
}

/**
 * LE NIVEAU SUR LEQUEL LA LISTE DU DÉFI EST FILTRÉE : ce que le professeur a
 * choisi dans le petit déroulant, sinon le niveau de la classe. '' veut dire
 * « tous les niveaux » — et c'est aussi ce qu'on rend pour une classe sans
 * niveau, qui ne doit pas voir la liste d'une sixième par défaut.
 */
function niveauDuDefi(info) {
    const voulu = vue && vue.defiVoulu && vue.defiVoulu[classeDuDefi()];
    if (voulu && voulu.niveau !== undefined) return voulu.niveau === 'tous' ? '' : voulu.niveau;
    return niveauDeLaClasse(niveauDeLInfo(info));
}

/** Le petit déroulant du niveau, réglé sur celui de la classe. */
function niveauxPourLeDefi(info) {
    const actuel = niveauDuDefi(info);
    const classe = niveauDeLaClasse(niveauDeLInfo(info));
    return niveauxDuDefi(catalogueComplet).map(n =>
        `<option value="${esc(n.valeur)}"${n.valeur === actuel ? ' selected' : ''}>`
        + `${esc(n.court)}${n.valeur === classe ? ' — la classe' : ''}</option>`).join('')
        + `<option value="tous"${actuel ? '' : ' selected'}>tous les niveaux</option>`;
}

/**
 * LA LISTE DU DÉFI, EN GROUPES — voir `core/defiListe.js`, qui la range.
 *
 * RÉMY, 2 décembre : « mieux classer ». C'était les 202 exercices par ordre
 * alphabétique de titre, dans un seul déroulant. Ce sont maintenant : la
 * séance en cours, les derniers défis lancés, puis les thèmes du catalogue au
 * niveau de la classe.
 *
 * `selected` N'EST POSÉ QU'UNE FOIS : un exercice peut paraître en haut (il est
 * dans la séance) et à sa place dans son thème, et deux options « selected »
 * laisseraient le navigateur choisir la dernière — donc faire sauter le
 * déroulant tout en bas de la liste.
 */
function exercicesPourLeDefi(info) {
    const choisi = (info && info.defi_exo) || '';
    const groupes = rangerLesExercicesDuDefi(catalogueComplet, {
        sousLaMain: exercicesSousLaMain(),
        recents: (vue.direct && vue.direct.defiRecents) || [],
        niveau: niveauDuDefi(info)
    });
    let pose = false;
    return groupes.map(g => `<optgroup label="${esc(g.titre)}">${g.exercices.map(e => {
        const ici = !pose && e.id === choisi;
        if (ici) pose = true;
        return `<option value="${esc(e.id)}"${ici ? ' selected' : ''}>${esc(e.titre)}`
            // Le niveau ne s'écrit que dans les thèmes : en tête, la ligne
            // porte déjà son rang dans la séance.
            + `${g.cle.startsWith('theme') && e.niveaux ? ` · ${esc(e.niveaux)}` : ''}</option>`;
    }).join('')}</optgroup>`).join('');
}

/**
 * LES QUESTIONS DU DÉFI, PROJETÉES POUR LA CORRECTION.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, après l'avoir lancé en classe : « Le défi ca cartonne, des idées dans
 * ce style ». Après la minute vient la correction — et elle se fait DEVANT la
 * classe, pas sur trente ardoises.
 *
 * UNE QUESTION PAR ÉCRAN, EN GRAND, ET LA RÉPONSE QUAND IL LE DÉCIDE. C'est
 * tout le mécanisme : s'il affichait la réponse avec la question, il n'y aurait
 * plus rien à demander à la classe. Le bouton la retourne comme on retourne une
 * carte, et la flèche passe à la suivante.
 *
 * LES FLÈCHES DU CLAVIER AUSSI : au tableau, il n'a pas la souris en main — la
 * même raison qui a donné son clavier au pari de l'angle.
 */
function ouvrirLeTableauDuDefi(exo, cartes) {
    let rang = 0;
    let montree = false;
    // Déclaré avant la fenêtre : `onClose` le référence, et il est posé plus
    // bas — une fonction nommée plus tard ne serait pas encore là.
    let clavier = () => {};
    const m = showModal(`Au tableau — ${exo.title}`, `
        <div class="ec-tableau">
            <div class="ec-tableau-rang" data-rang></div>
            <div class="ec-tableau-enonce" data-enonce></div>
            <div class="ec-tableau-reponse" data-reponse hidden></div>
            <div class="ec-tableau-pied">
                <button type="button" class="ec-pilote-btn" data-tab-prec>← Précédente</button>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--actif"
                        data-tab-voir>Voir la réponse</button>
                <button type="button" class="ec-pilote-btn" data-tab-suiv>Suivante →</button>
            </div>
        </div>`, { width: '900px', onClose: () => document.removeEventListener('keydown', clavier) });
    const el = (s) => m.element.querySelector(s);

    const peindre = () => {
        const c = cartes[rang];
        el('[data-rang]').textContent = `Question ${rang + 1} sur ${cartes.length}`;
        el('[data-enonce]').innerHTML = c.enonce;
        // L'ANGLE À ESTIMER EST TOUT L'ÉNONCÉ : sans son dessin, « Combien
        // mesure cet angle ? » ne se corrige pas. C'est le même dessin que
        // celui de l'élève — il vit dans le noyau pour cette raison-là.
        if (estUneEstimation({ meta: c.meta })) {
            el('[data-enonce]').innerHTML += `<svg class="ec-tableau-angle"
                viewBox="0 0 ${VUE.largeur} ${VUE.hauteur}" role="img"
                aria-label="L'angle de la question ${rang + 1}"
                >${dessinDeLAngle(c.meta, null)}</svg>`;
        }
        el('[data-reponse]').innerHTML = `<span>la réponse</span><b>${esc(c.reponse)}${
            c.meta && typeof c.meta.angle === 'number' ? '°' : ''}</b>`;
        el('[data-reponse]').hidden = !montree;
        el('[data-tab-voir]').textContent = montree ? 'Cacher la réponse' : 'Voir la réponse';
        el('[data-tab-prec]').disabled = rang === 0;
        el('[data-tab-suiv]').disabled = rang >= cartes.length - 1;
    };
    // ON REPART CACHÉ À CHAQUE QUESTION : garder la réponse visible d'une
    // question à l'autre la dévoilerait avant qu'on l'ait posée.
    const aller = (pas) => {
        rang = Math.max(0, Math.min(cartes.length - 1, rang + pas));
        montree = false;
        peindre();
    };
    el('[data-tab-prec]').onclick = () => aller(-1);
    el('[data-tab-suiv]').onclick = () => aller(1);
    el('[data-tab-voir]').onclick = () => { montree = !montree; peindre(); };
    clavier = (e) => {
        if (e.key === 'ArrowRight') aller(1);
        else if (e.key === 'ArrowLeft') aller(-1);
        else if (e.key === ' ' || e.key === 'Enter') { montree = !montree; peindre(); }
        else return;
        e.preventDefault();
    };
    // L'ÉCOUTE SE RELÂCHE PAR `onClose` ET NON EN HABILLANT `m.close` : la
    // croix de la fenêtre a capturé la fonction d'origine à sa construction,
    // donc la remplacer après coup ne l'atteint pas. Mesuré ailleurs dans ce
    // dépôt, et c'est le genre de fuite qui ne se voit qu'à la dixième
    // ouverture, quand les flèches font sauter dix questions d'un coup.
    document.addEventListener('keydown', clavier);
    peindre();
}

/**
 * LE CLASSEMENT ENTIER, ET POUR LUI SEUL.
 *
 * Rémy a choisi « podium + ta place » pour les élèves — afficher les trente
 * prénoms classés devant toute la classe désignerait le dernier à chaque défi.
 * Lui voit tout, parce que c'est avec ce tableau-là qu'il parlera ensuite.
 */
/**
 * CE QUE LA CLASSE FAIT ENSEMBLE, SUR L'ÉCRAN DU PROFESSEUR.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, après l'avoir lancé en classe : « Le défi ca cartonne, des idées dans
 * ce style ». Il lit ces deux ou trois nombres PENDANT le défi, et c'est ce
 * qu'il annonce à voix haute entre deux manches — « il nous manque quarante
 * points », « les Bleus mènent de six ». Le classement entier ne sert qu'après.
 *
 * ET LE RECORD S'AFFICHE MÊME SANS DÉFI EN COURS : c'est le nombre qu'il
 * regarde AVANT de lancer, pour décider s'il met un objectif — et c'est celui
 * dont « Objectif auto » se servira.
 */
function ensembleDuDirectHtml(direct) {
    if (!direct) return '';
    const pts = (v) => Math.max(0, Math.round(Number(v) || 0));
    const c = direct.defiCumul;
    const but = pts(direct.defiBut);
    const noms = direct.defiNoms || ['Les Bleus', 'Les Orange'];
    const bouts = [];
    if (c && but > 0) {
        const total = pts(c.points);
        const manque = but - total;
        bouts.push(`<div class="ec-defi-ens${total >= but ? ' ec-defi-ens--atteint' : ''}">`
            + `🎯 <b>${total}</b> / ${but} points`
            + (total >= but ? ' — objectif atteint&nbsp;!'
                : ` — il en manque <b>${manque}</b>`) + '</div>');
    }
    if (c && direct.defiEquipes) {
        const e = [pts((c.equipes || [])[0]), pts((c.equipes || [])[1])];
        bouts.push('<div class="ec-defi-ens">🤝 '
            + `${esc(String(noms[0] || ''))} <b>${e[0]}</b> — `
            + `${esc(String(noms[1] || ''))} <b>${e[1]}</b>`
            + (e[0] === e[1] ? ' <small>(égalité)</small>' : '') + '</div>');
    }
    // LE RECORD, ET SUR QUEL EXERCICE. Sans le nom de l'exercice, le nombre
    // serait trompeur : le record est celui du DERNIER défi joué, pas celui de
    // l'exercice resté dans le menu déroulant.
    const r = direct.defiRecord;
    if (r && r.points) {
        const exo = direct.defiExo ? nomDExercice(direct.defiExo) : '';
        bouts.push(`<div class="ec-defi-ens ec-defi-ens--record">🏅 record de la classe&nbsp;: `
            + `<b>${pts(r.points)}</b>${exo ? ` <small>sur ${esc(exo)}</small>` : ''}</div>`);
    }
    return bouts.join('');
}

/**
 * LE DUEL, CHEZ LE PROFESSEUR : les matchs du tour en cours, et le classement
 * ENTIER — lui voit tout, les élèves le podium et leur place.
 */
export function duelHtml(duel) {
    if (!duel || !Array.isArray(duel.rondes) || !duel.rondes.length) return '';
    const r = duel.rondes[duel.rondes.length - 1];
    const v = (x) => String(Number(x) || 0).replace('.', ',');
    const match = (m) => {
        if (!m.b) return `<li class="ec-duel-match"><b>${esc(m.a)}</b> <small>exempt — victoire offerte</small></li>`;
        const fait = m.res !== null && m.res !== undefined;
        const gagne = (cote) => fait && ((cote === 'a' && m.res === 1) || (cote === 'b' && m.res === 0));
        return `<li class="ec-duel-match"><span class="${gagne('a') ? 'ec-duel-gagnant' : ''}">${esc(m.a)}</span>`
            + ` <b>${fait ? `${m.pa ?? '–'} – ${m.pb ?? '–'}` : 'contre'}</b> `
            + `<span class="${gagne('b') ? 'ec-duel-gagnant' : ''}">${esc(m.b)}</span></li>`;
    };
    // EN ARBRE, L'ARBRE D'ABORD : c'est lui qu'on projette, et il ne porte
    // aucun prénom. Les matchs et le classement entier restent dessous, pour
    // le professeur seul.
    const arbre = duel.forme === 'arbre' && Array.isArray(duel.branches)
        ? arbreHtml({ tours: duel.tours, joueurs: (duel.classement || []).length, fini: duel.fini, branches: duel.branches })
        : '';
    return `<div class="ec-duel" data-duel-prof>
        <div class="ec-duel-tete">${duel.forme === 'arbre' ? '🌳' : '⚔️'} ${duel.fini ? 'Tournoi fini' : `Tour ${r.tour} sur ${duel.tours}`}</div>
        ${arbre}
        ${duel.fini ? '' : `<ul class="ec-duel-matchs">${r.matchs.map(match).join('')}</ul>`}
        <ol class="ec-defi-classement ec-duel-classement">${(duel.classement || []).map(l =>
            `<li><span>${esc(l.prenom)}</span><b>${v(l.victoires)}</b><small>vict. · ${l.points} pts</small></li>`).join('')}</ol>
    </div>`;
}

function classementDuDefiHtml(direct) {
    if (direct && direct.duel) return duelHtml(direct.duel);
    const liste = (direct && direct.classement) || [];
    const df = direct && direct.defi;
    const ensemble = ensembleDuDirectHtml(direct);
    // PAS DE DÉFI, MAIS PEUT-ÊTRE UN RECORD : c'est justement l'écran où il
    // décide s'il met un objectif, et il a besoin du nombre pour le décider.
    if (!df) return ensemble;
    if (!liste.length) {
        return ensemble + '<div class="ec-defi-vide">'
            + (df.fini ? 'Personne n\'a marqué.' : 'Le défi tourne…') + '</div>';
    }
    // UN DÉFI D'ESTIMATION SE LIT EN POINTS, et il faut les DEUX nombres ici.
    //
    // Les points font le classement — c'est d'eux que Rémy parlait, « plus il
    // est proche, plus il a de points ». Mais lui regarde aussi ce que ce
    // tableau dira de sa classe, et « 4 sur 6 dans la tolérance » est une
    // information que « 412 points » ne porte pas. Pour un défi de calcul les
    // deux coïncident, donc on n'affiche que l'un : répéter « 5 » puis « 5/8 »
    // ferait lire deux fois la même chose.
    const enPoints = compteEnPoints(df.exo, df.debut);
    const marque = (l) => (l.points === undefined || l.points === null)
        ? Number(l.bonnes || 0) : Number(l.points);
    // ── AU PROGRÈS : L'ÉCART D'ABORD, LE SCORE ENSUITE ───────────────────
    //
    // RÉMY, 2 décembre : « mieux classer ». Le serveur a déjà rangé la liste
    // par écart (`lignesAuProgres`) : on écrit ce qui la range, sinon l'ordre
    // aurait l'air faux — Chloé à 9 devant Alba à 21. Ceux qui n'avaient pas
    // de record viennent après, et on le dit plutôt que d'écrire « +9 ».
    if (direct.defiClassement === 'progres') {
        return ensemble
            + '<div class="ec-defi-ens">📈 Au progrès — chacun contre son record</div>'
            + '<ol class="ec-defi-classement">'
            + liste.map(l => (l.record === null || l.record === undefined)
                ? `<li><span>${esc(l.prenom)}</span><b>${marque(l)}</b><small>record posé</small></li>`
                : `<li><span>${esc(l.prenom)}</span><b>${ecrireLEcart(l.progres)}</b>`
                    + `<small>${Number(l.record)} → ${marque(l)}</small></li>`).join('')
            + '</ol>';
    }
    // ── AUX PALIERS : LES TROIS SEUILS, LE COMPTE, PUIS CHACUN ───────────
    //
    // La classe ne voit AUCUN prénom dans ce mode ; lui garde sa liste, au
    // score, avec la médaille devant — c'est avec elle qu'il ira voir celui à
    // qui il manquait un point.
    const paliers = paliersSurs(direct.defiPaliers);
    if (direct.defiClassement === 'paliers' && paliers) {
        const signe = (cle) => (MEDAILLES.find(m => m.cle === cle) || {}).signe || '';
        const combien = (cle) => liste.filter(l => l.medaille === cle).length;
        return ensemble
            + `<div class="ec-defi-ens">🥉 ${paliers.bronze} · 🥈 ${paliers.argent} · 🥇 ${paliers.or}`
            + ` <small>— ${combien('or')} en or, ${combien('argent')} en argent, `
            + `${combien('bronze')} en bronze</small></div>`
            + '<ol class="ec-defi-classement">'
            + liste.map(l => `<li><span>${signe(l.medaille)} ${esc(l.prenom)}</span><b>${marque(l)}</b>`
                + `<small>/ ${l.total}</small></li>`).join('')
            + '</ol>';
    }
    return ensemble + '<ol class="ec-defi-classement">'
        + liste.map(l => `<li><span>${esc(l.prenom)}</span><b>${marque(l)}</b>`
            + (enPoints
                ? `<small>pts · ${l.bonnes}/${l.total}</small>`
                : `<small>/ ${l.total}</small>`)
            + '</li>').join('')
        + '</ol>';
}

function rafraichirLeDirect(zone) {
    const haut = zone.querySelector('.ec-direct-haut');
    // ── LA LISTE VIVANTE N'A PAS LE MÊME NOM DANS LES DEUX FORMES ─────────
    //
    // RÉMY, 18 novembre : « mets la maquette en réglage j'aime bien le C ».
    //
    // Cette fonction ne cherchait que `.ec-rangs`. En TUILES, ce bloc
    // s'appelle `.ec-mur` et `.ec-rangs` n'existe pas : la condition tombait,
    // et l'on repartait sur `zone.innerHTML = directHtml()` — c'est-à-dire
    // qu'on redessinait TOUT, barre de pilotage comprise, toutes les dix
    // secondes.
    //
    // MESURÉ AVANT DE CORRIGER, parce que le défaut avait été DÉDUIT en lisant
    // le code et non vu : on tape « Prenez le cahier rouge » dans le mot à la
    // classe, on attend douze secondes. En lignes, le texte est encore là et
    // le curseur aussi. En tuiles, le champ est VIDE et le foyer est perdu.
    // C'est exactement le défaut que le commentaire des trois zones, plus
    // haut, dit avoir fermé — il ne l'était que d'un côté.
    //
    // Et il fallait le fermer AVANT de rendre les tuiles persistantes : sans
    // cela, le réglage que Rémy vient de choisir rendait sa barre de pilotage
    // inutilisable.
    const rangs = zone.querySelector('.ec-rangs') || zone.querySelector('.ec-mur')
        || zone.querySelector('.grd-cadre');
    const pilote = zone.querySelector('.ec-pilote');
    // Pas encore la bonne structure — on vient d'arriver sur l'onglet : on
    // dessine tout, une fois.
    if (!haut || !rangs || !pilote) { redessinerSurPlace(zone, () => { zone.innerHTML = directHtml(); }); return; }

    if (pilote.dataset.forme !== signatureDuPilote()) {
        redessinerSurPlace(zone, () => { zone.innerHTML = directHtml(); });
        return;
    }

    // On redessine le direct entier dans une boîte de côté, et l'on ne prend
    // que les deux morceaux vivants. Écrire deux fois le même gabarit — un pour
    // le tout, un pour les morceaux — serait deux vérités à tenir d'accord.
    const boite = document.createElement('div');
    boite.innerHTML = directHtml();
    const hautNeuf = boite.querySelector('.ec-direct-haut');
    const rangsNeufs = boite.querySelector('.ec-rangs') || boite.querySelector('.ec-mur')
        || boite.querySelector('.grd-cadre');
    if (hautNeuf) haut.innerHTML = hautNeuf.innerHTML;
    // ON NE RECOPIE QUE DU MÊME VERS LE MÊME. Si la forme a changé entre deux
    // battements — ce qui n'arrive pas, puisque basculer redessine tout —, on
    // verserait des tuiles dans un conteneur de rangs.
    if (rangsNeufs && rangsNeufs.className === rangs.className) {
        // LA GRILLE DÉFILE DE CÔTÉ : sans cette ligne, chaque battement la
        // ramenait à la première colonne sous les yeux du professeur.
        const defile = rangs.querySelector('.grd-defile');
        const gauche = defile ? defile.scrollLeft : 0;
        rangs.innerHTML = rangsNeufs.innerHTML;
        const neuf = rangs.querySelector('.grd-defile');
        if (neuf && gauche) neuf.scrollLeft = gauche;
    }
}

/**
 * LE DÉCOMPTE BAT À LA SECONDE, et rien d'autre avec lui.
 *
 * Le battement du serveur tourne toutes les dix secondes : un compte à rebours
 * qui n'en dépendrait que sauterait de dix en dix — « 06:52 », puis « 06:42 ».
 * Ce n'est pas un compte à rebours, c'est une horloge cassée.
 *
 * Ce minuteur-ci ne touche donc QU'AU TEXTE du décompte. Il ne redessine rien,
 * n'interroge pas le serveur, et disparaît avec l'écran. L'heure reste celle du
 * serveur : on ne fait qu'en soustraire les secondes écoulées depuis.
 */
let tictac = null;

/**
 * L'ÉCART ENTRE L'HORLOGE DU SERVEUR ET CELLE DU POSTE, en secondes.
 *
 * Le compte à rebours est daté par le SERVEUR (`ch.finAt`), parce que c'est la
 * même date pour les trente élèves et pour le professeur. Le tic-tac, lui, ne
 * dispose que de l'horloge du poste. Un ordinateur de salle réglé à trois
 * minutes près — cela existe, et personne ne s'en aperçoit jamais — afficherait
 * donc trois minutes de moins que la classe.
 *
 * On note l'écart à chaque réponse du serveur, et le tic-tac s'en sert. C'est
 * la seule façon d'avoir un seul compte à rebours dans la salle.
 */
let decalageHorloge = 0;
function noterLHeureDuServeur(d) {
    if (d && typeof d.maintenant === 'number') {
        decalageHorloge = d.maintenant - Math.floor(Date.now() / 1000);
    }
}

function arreterLeTicTac() { if (tictac) { clearInterval(tictac); tictac = null; } }

function lancerLeTicTac() {
    arreterLeTicTac();
    tictac = setInterval(() => {
        // DEUX ENDROITS LE PORTENT MAINTENANT : la pastille repliée et le
        // cadre ouvert. Un `querySelector` n'en aurait rafraîchi qu'un, et
        // l'autre serait resté figé à l'heure où on l'a ouvert.
        const tous = [...document.querySelectorAll('.ec-chrono-reste')];
        if (!tous.length) return;
        const ch = vue.direct && vue.direct.chrono;
        if (!ch || !ch.finAt) return;
        const reste = Math.max(0,
            ch.finAt - (Math.floor(Date.now() / 1000) + decalageHorloge));
        for (const el of tous) {
            el.textContent = enMinutes(reste);
            el.classList.toggle('ec-chrono-reste--court', reste <= 60);
        }
        // ET À ZÉRO, LA BARRE REPREND SA FORME TOUT DE SUITE.
        //
        // Sans cette ligne, elle attendrait le prochain battement du serveur —
        // jusqu'à dix secondes à regarder « 00:00 » sans pouvoir rien lancer.
        // Dix secondes devant une classe qui attend la consigne suivante, c'est
        // long, et c'est le moment précis où le professeur a besoin du champ.
        //
        // On passe par `rafraichirLeDirect`, qui ne refait la barre que si sa
        // SIGNATURE a changé : elle vient justement de changer, et elle ne
        // changera pas une seconde fois — le redessin n'a donc lieu qu'une
        // fois, et non à chaque tic.
        if (reste === 0) {
            const zone = document.querySelector('#ec-racine .ec-corps');
            if (zone && vue.onglet === 'direct') rafraichirLeDirect(zone);
        }
    }, 1000);
}

function lancerLeBattement(redessiner) {
    arreterLeBattement();
    lancerLeTicTac();
    battement = setInterval(async () => {
        // LE MUR BAT AUSSI, et il ne battait pas.
        //
        // La ligne d'appel dit « le direct ET le mur battent : ce sont les deux
        // écrans qui changent tout seuls sous les yeux du professeur » — et ce
        // garde-ci ne laissait passer que le direct. Le minuteur démarrait donc
        // sur le mur et n'y faisait rien. Mesuré : les six tuiles relevées à
        // t = 0 et à t = 35 s étaient identiques au caractère près, alors qu'un
        // élève avait répondu entre les deux, et « rien depuis 14 min » restait
        // « 14 min » indéfiniment — l'heure d'affichage était gelée avec.
        //
        // C'est le seul écran trié par urgence : figé, il désigne le mauvais
        // élève, ce qui est pire que ne rien désigner du tout.
        // LE MUR EST DEVENU UNE FORME DU DIRECT : un seul écran bat.
        const surUnEcranVivant = vue.onglet === 'direct';
        if (vue.ou !== 'classe' || !surUnEcranVivant || vue.occupe) return;
        const cid = vue.classe && vue.classe.id;
        if (!cid) return;
        const d = await leDirect(cid);
        if (d.erreur) return;          // une panne passagère ne vide pas l'écran
        vue.direct = d;
        noterLHeureDuServeur(d);
        const zone = document.querySelector('#ec-racine .ec-corps');
        if (!zone) return;
        // ET L'ON REDESSINE L'ÉCRAN QU'ON REGARDE. En levant le garde sans
        // toucher à cette ligne, le mur se serait fait remplacer par le direct
        // au bout de dix secondes : le professeur aurait vu son écran changer
        // tout seul sous ses yeux, ce qui est un défaut plus grave que celui
        // qu'on corrige.
        rafraichirLeDirect(zone);
    }, BATTEMENT_MS);
}

/**
 * LA LISTE PAR DÉFAUT DU BAC, résolue sur CE catalogue.
 *
 * Elle sert de point de départ au composeur : un professeur qui veut ajouter
 * un jeu ne doit pas avoir à recomposer les dix-sept autres.
 */
/** Un jeu qu'un élève seul peut lancer — le bac s'ouvre à celui qui a fini
 *  avant les autres, et lui proposer une activité à deux, c'est lui proposer
 *  d'attendre quelqu'un. */
function estUnJeuSeul(exo) {
    return isGame(exo) && !estADeux(exo);
}

function lesJeuxParDefaut() {
    return BAC_PAR_DEFAUT.filter(id => !!getExerciseById(id));
}

/**
 * COMPOSER LE BAC À SABLE — ce que les élèves y trouveront.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * RÉMY : « pour le bac à sable j'aimerai quand même bien pouvoir éditer le
 * contenu ». Et, sur l'idée d'un bac à sable propre à chaque séance : c'est
 * justement ce qu'on NE fait pas. Un second concept pour le même besoin, c'est
 * une chose de plus à apprendre et un endroit de plus où chercher. Le bac
 * suit déjà la séance tout seul — ce qui manquait, c'est une étagère que le
 * professeur remplit.
 *
 * UNE FENÊTRE QUI MONTRE L'ÉTAT, pas un formulaire. On voit ce qu'il y a
 * dedans, on retire d'un clic, on ajoute par la recherche. Rien ne part au
 * serveur avant « Enregistrer » : composer une liste demande d'hésiter, et
 * une liste qui s'enregistre à chaque clic ne se laisse pas essayer.
 *
 * ON NE BORNE PAS À VINGT ICI, mais au serveur. Une borne posée des deux
 * côtés finit par ne plus être la même ; celle qui compte est celle qui écrit.
 *
 * @param {string[]} depart ce qu'il y a dedans aujourd'hui
 * @returns {Promise<string[]|null>} la nouvelle liste, ou null si on renonce
 */
function composerLeBac(depart) {
    return new Promise((repondre) => {
        let choisis = [...depart];
        let repondu = false;

        const corps = `
            <p class="ec-note">Ce que vos élèves trouveront dans le bac quand ils auront
               fini. Le logiciel y ajoute toujours quelques jeux <b>comme la séance</b>
               qu'ils viennent de faire : cette liste-ci est le fond fixe.</p>
            <div id="ec-bac-dedans" class="ec-choix-liste"></div>
            <label class="ec-pilote-mot-liant" for="ec-bac-q">Ajouter un jeu</label>
            <input id="ec-bac-q" class="ec-champ" type="text" autocomplete="off"
                   spellcheck="false" placeholder="tangram, calcul, labyrinthe…"
                   aria-label="Chercher un jeu à ajouter">
            <div id="ec-bac-trouves" class="ec-choix-liste"></div>
            <div class="ec-seance-gestes">
                <button type="button" class="ec-bouton" id="ec-bac-ok">Enregistrer</button>
                <button type="button" class="ec-bouton ec-bouton--doux" id="ec-bac-defaut"
                        title="Remettre les jeux que le logiciel propose quand on n'a rien choisi"
                        >Remettre ceux du logiciel</button>
            </div>`;

        const modal = showModal('Les jeux du bac à sable', corps, {
            width: '560px',
            onClose: () => { if (!repondu) repondre(null); }
        });
        const dedans = modal.element.querySelector('#ec-bac-dedans');
        const champ = modal.element.querySelector('#ec-bac-q');
        const trouves = modal.element.querySelector('#ec-bac-trouves');

        // ON NE PROPOSE QUE DES JEUX JOUABLES SEUL. Le bac s'ouvre à un élève
        // qui a fini avant les autres : lui proposer une activité à deux, c'est
        // lui proposer d'attendre quelqu'un.
        const candidats = catalogueComplet.filter(e => e && e.id && estUnJeuSeul(e));

        const peindreDedans = () => {
            if (!choisis.length) {
                dedans.innerHTML = '<p class="ec-note">Le bac est vide : vos élèves '
                    + 'n\'y trouveront que les jeux « comme leur séance ».</p>';
                return;
            }
            dedans.innerHTML = choisis.map(id => {
                const e = getExerciseById(id);
                return `<button type="button" class="ec-choix-ligne" data-ote="${esc(id)}">
                    <b>${esc(e ? e.title : id)}</b>
                    <span class="ec-note">retirer du bac</span>
                </button>`;
            }).join('');
        };

        const peindreTrouves = () => {
            const q = (champ.value || '').trim();
            if (!q) { trouves.innerHTML = ''; return; }
            const dejaLa = new Set(choisis);
            const liste = chercher(candidats.filter(e => !dejaLa.has(e.id)).map(ficheDe),
                q, { max: 8 })
                .map(r => candidats.find(e => e.id === r.fiche.id)).filter(Boolean);
            trouves.innerHTML = liste.length
                ? liste.map(e => `<button type="button" class="ec-choix-ligne" data-mets="${esc(e.id)}">
                       <b>${esc(e.title)}</b>
                       <span class="ec-note">${esc((e.tags && e.tags.chemin || []).join(' › '))}</span>
                   </button>`).join('')
                : '<p class="ec-note">Aucun jeu pour ces mots.</p>';
        };

        champ.oninput = peindreTrouves;
        modal.element.onclick = (ev) => {
            const ote = ev.target.closest('[data-ote]');
            const mets = ev.target.closest('[data-mets]');
            if (ote) { choisis = choisis.filter(x => x !== ote.dataset.ote); peindreDedans(); peindreTrouves(); return; }
            if (mets) {
                choisis = [...choisis, mets.dataset.mets];
                champ.value = '';
                peindreDedans(); peindreTrouves(); champ.focus();
                return;
            }
            if (ev.target.closest('#ec-bac-defaut')) {
                choisis = lesJeuxParDefaut();
                peindreDedans(); peindreTrouves();
                return;
            }
            if (ev.target.closest('#ec-bac-ok')) {
                repondu = true;
                modal.close();
                repondre(choisis);
            }
        };

        peindreDedans();
        champ.focus();
    });
}

// --- Choisir un exercice, sans quitter l'écran de la classe ----------------

/**
 * UN CHOISISSEUR D'EXERCICE, POUR LA SÉANCE EN COURS.
 *
 * RÉMY : « il faut vraiment que pour la séance ce soit facile d'ajouter et
 * d'enlever un exercice et surtout que ça s'actualise chez un élève. »
 *
 * POURQUOI ICI ET PAS DANS « PRÉPARER ». Compléter une séance se décide EN
 * CLASSE, à la minute où l'on voit que les élèves vont trop vite. Le chemin
 * existant — retrouver le bon parcours dans sa bibliothèque, l'ouvrir, y
 * ajouter une étape — demande de savoir que c'est possible, de se souvenir
 * duquel il s'agit, et de quitter l'écran où l'on surveille sa classe. Trois
 * raisons de remettre à plus tard, et « plus tard » n'arrive jamais pendant
 * l'heure.
 *
 * ON NE REFAIT PAS LE CATALOGUE POUR AUTANT. Deux cents exercices dans une
 * fenêtre, c'est l'écran « Préparer » en moins bien. On donne un champ de
 * recherche et dix résultats : celui qui cherche sait ce qu'il veut — il vient
 * de voir sa classe buter ou filer sur une notion précise.
 *
 * @param {string} titre     ce qu'on écrit en haut de la fenêtre
 * @param {string[]} [sauf]  les exercices déjà dans la séance : les proposer
 *                           une seconde fois ferait doublon dans le parcours
 * @returns {Promise<string|null>} l'identifiant choisi, ou null
 */
function choisirUnExercice(titre, sauf = []) {
    return new Promise((repondre) => {
        const exclus = new Set(sauf);
        const candidats = catalogueComplet.filter(e => e && e.id && !exclus.has(e.id));
        const corps = `
            <p class="ec-note">Tapez deux ou trois lettres : le nom de l'exercice,
               la notion, le niveau.</p>
            <input id="ec-choix-q" class="ec-champ" type="text" autocomplete="off"
                   spellcheck="false" placeholder="fraction, tables, symétrie…"
                   aria-label="Chercher un exercice">
            <div id="ec-choix-liste" class="ec-choix-liste"></div>`;
        let repondu = false;
        const modal = showModal(titre, corps, {
            width: '520px',
            onClose: () => { if (!repondu) repondre(null); }
        });
        const champ = modal.element.querySelector('#ec-choix-q');
        const liste = modal.element.querySelector('#ec-choix-liste');

        const peindre = () => {
            const q = (champ.value || '').trim();
            // SANS RIEN DE TAPÉ, ON NE MONTRE PAS DEUX CENTS LIGNES : on dit
            // quoi faire. Une liste trop longue ne se lit pas, elle se fuit.
            if (!q) {
                liste.innerHTML = '<p class="ec-note">Commencez à taper…</p>';
                return;
            }
            const trouves = chercher(candidats.map(ficheDe), q, { max: 10 })
                .map(r => candidats.find(e => e.id === r.fiche.id))
                .filter(Boolean);
            if (!trouves.length) {
                liste.innerHTML = '<p class="ec-note">Aucun exercice pour ces mots.</p>';
                return;
            }
            liste.innerHTML = trouves.map(e => `
                <button type="button" class="ec-choix-ligne" data-choix="${esc(e.id)}">
                    <b>${esc(e.title)}</b>
                    <span class="ec-note">${esc((e.tags && e.tags.chemin || []).join(' › '))}</span>
                </button>`).join('');
        };

        champ.oninput = peindre;
        liste.onclick = (ev) => {
            const b = ev.target.closest('[data-choix]');
            if (!b) return;
            repondu = true;
            modal.close();
            repondre(b.dataset.choix);
        };
        // ENTRÉE PREND LE PREMIER : c'est le geste de celui qui a tapé trois
        // lettres et vu arriver ce qu'il voulait. L'obliger à lâcher le
        // clavier pour viser une ligne, c'est lui coûter la seconde qu'on
        // vient de lui faire gagner.
        champ.onkeydown = (ev) => {
            if (ev.key !== 'Enter') return;
            ev.preventDefault();
            const premier = liste.querySelector('[data-choix]');
            if (premier) premier.click();
        };
        peindre();
        champ.focus();
    });
}

/**
 * CHOISIR DANS UNE COURTE LISTE — les exercices d'UNE séance, pas le catalogue.
 *
 * Pas de champ de recherche ici, et c'est le point : une séance fait deux à
 * douze exercices. Les montrer tous, c'est une seconde de lecture et un clic ;
 * y mettre une recherche obligerait à taper pour atteindre ce qui est déjà à
 * l'écran.
 *
 * @param {string} titre
 * @param {Array<{id:string, titre:string}>} choix
 * @returns {Promise<string|null>}
 */
function choisirParmi(titre, choix) {
    return new Promise((repondre) => {
        const corps = `<div class="ec-choix-liste">${choix.map(c => `
            <button type="button" class="ec-choix-ligne" data-choix="${esc(c.id)}">
                <b>${esc(c.titre)}</b>
            </button>`).join('')}</div>`;
        let repondu = false;
        const modal = showModal(titre, corps, {
            width: '460px',
            onClose: () => { if (!repondu) repondre(null); }
        });
        modal.element.onclick = (ev) => {
            const b = ev.target.closest('[data-choix]');
            if (!b) return;
            repondu = true;
            modal.close();
            repondre(b.dataset.choix);
        };
    });
}

/**
 * LE PARCOURS DE CETTE SÉANCE, DANS LA BIBLIOTHÈQUE DU PROFESSEUR.
 *
 * ON VA LE CHERCHER AU SERVEUR S'IL N'EST PAS LÀ, et ce n'est pas une
 * précaution de principe : le professeur a pu donner cette séance depuis le
 * poste de la salle, et ouvrir sa classe depuis le sien. Sans ce rappel, le
 * bouton « ajouter » échouerait exactement là où il sert le plus — sur un
 * autre poste que celui qui a préparé.
 */
async function parcoursDeLaSeance(pathId) {
    let p = (state.teacherPaths || []).find(x => x && x.id === pathId);
    if (p) return p;
    await ramenerLaBibliotheque();
    return (state.teacherPaths || []).find(x => x && x.id === pathId) || null;
}

// LE DÉBALLAGE D'UNE ENTRÉE DE BIBLIOTHÈQUE A QUITTÉ CE FICHIER.
//
// Il était ici, écrit pour l'ajout d'un exercice à une séance — et il manquait
// au rapatriement des parcours, où le même oubli faisait redescendre du serveur
// des parcours vides. Deux fois la même ligne, deux fois le même défaut : elle
// vit maintenant dans `js/core/entreeParcours.js`, avec les deux mesures qui
// l'ont payée, et s'éprouve sans navigateur.

// --- Les billets à imprimer -------------------------------------------------

/**
 * LES BILLETS SORTENT DANS UNE FENÊTRE À PART, ET NON DANS CELLE-CI.
 *
 * On aurait pu poser une feuille de style d'impression sur cet écran. On ne l'a
 * pas fait : imprimer depuis une application, c'est imprimer ce que le
 * navigateur croit voir — la barre du haut, la fenêtre modale, le fond gris.
 * Une page neuve ne contient QUE les billets, et l'on sait exactement ce qui
 * sortira de l'imprimante de la salle des profs.
 *
 * CE QUI SE PASSE ICI, ET CE QUI SE PASSE AILLEURS. La page elle-même — les
 * billets à découper, le tableau de la classe, le CSV — vit dans
 * `js/ui/billets.js`, où elle s'éprouve sans navigateur : un prénom qui
 * contient un point-virgule casse un CSV, et on ne va pas chercher ce cas à la
 * main. Ici on ne garde que ce qui demande l'écran : QUELS élèves, QUELLE
 * classe, et l'ouverture de la fenêtre.
 *
 * Rémy : « pour imprimer les billets, tu pourrais aussi me proposer une
 * présentation en tableau et ou export cvs ». Les deux sont DANS la page, dans
 * une barre qui ne s'imprime pas : un clic pour changer de présentation, un
 * clic pour le fichier. On ne lui demande donc rien avant d'ouvrir la fenêtre —
 * le geste courant, « j'imprime mes billets », reste à un seul clic.
 */
/**
 * @param {string[]} [seulement] les identifiants à imprimer ; tous par défaut.
 *   Un seul billet tient sur un tiers de page : c'est ce qu'on donne à l'élève
 *   qui a perdu le sien, sans toucher à son code ni déranger les vingt-neuf
 *   autres.
 */
function imprimerLesBillets(seulement) {
    let eleves = ((vue.liste && vue.liste.eleves) || []).filter(e => !e.sansBillet);
    if (seulement && seulement.length) {
        const gardes = new Set(seulement);
        eleves = eleves.filter(e => gardes.has(e.id));
    }
    if (!eleves.length) { showToast('Aucun billet à imprimer.', 'info'); return; }
    const info = (vue.liste && vue.liste.classe) || vue.classe || {};
    const nom = info.name || '';
    const origine = location.origin + location.pathname.replace(/\/[^/]*$/, '/');

    const f = window.open('', '_blank');
    if (!f) {
        showToast("Le navigateur a bloqué la fenêtre d'impression. "
            + 'Autorisez les fenêtres pour ce site, puis réessayez.', 'error');
        return;
    }
    f.document.write(htmlDesBillets({ eleves, nom, origine }));
    f.document.close();

    // LES BOUTONS SE BRANCHENT D'ICI, ET C'EST UNE CORRECTION, PAS UN STYLE.
    //
    // Cette page portait un `onclick="window.print()"`. MESURÉ avec la CSP de
    // production (`tools/fenetresFilles.mjs`, témoin sans en-tête à l'appui) :
    // une fenêtre ouverte par `window.open('')` HÉRITE de la CSP de son
    // ouvreur, et notre `script-src` n'a pas 'unsafe-inline' — les empreintes
    // ne couvrent pas les gestionnaires d'attribut. Le bouton « Imprimer »
    // était donc MORT chez Rémy et VIVANT chez nous, parce que le serveur
    // d'essai ne pose pas l'en-tête. C'est le genre de défaut qui attend
    // l'imprimante du collège pour se montrer.
    //
    // La fenêtre est de même origine : son document nous est ouvert, et le code
    // qui pose les écouteurs est le nôtre, déjà autorisé.
    brancherLesBoutons(f, {
        csv: csvDesBillets(eleves, nom),
        fichier: nomDuFichierCsv(nom)
    });
}

// --- Ajouter un professeur --------------------------------------------------

/**
 * Rémy : « oui j'ai un compte admin mais pas un compte professeur, comment
 * j'ajoute un prof », puis « que je puisse créer un professeur ».
 *
 * TROIS QUESTIONS, PAS UN FORMULAIRE DE PLUS. Le nom, l'adresse, le mot de
 * passe. On les demande l'une après l'autre plutôt que d'ouvrir un écran :
 * c'est un geste qu'on fait deux fois dans une année.
 */
async function nouveauProfesseur(redessiner) {
    const nom = await demander('Le nom du professeur', {
        bouton: 'Suivant', max: 80, placeholder: 'Claire Fontaine',
        aide: 'Tel qu\'il s\'affichera dans son espace.'
    });
    if (!nom) return;
    const email = await demander('Son adresse de courriel', {
        bouton: 'Suivant', placeholder: 'claire.fontaine@college.fr',
        aide: 'C\'est avec elle qu\'il se connectera. La casse n\'a pas d\'importance.'
    });
    if (!email) return;
    const mdp = await demander('Un mot de passe pour lui', {
        bouton: 'Créer le compte',
        aide: 'Douze caractères au minimum. Il ouvre son espace professeur ET '
            + 'l\'administration du site — dites-lui de le changer.'
    });
    if (!mdp) return;

    const r = await creerUnProfesseur(nom, email, mdp);
    if (r.erreur) { showToast(r.erreur, 'error'); return; }
    showToast(r.dit || 'Le professeur est créé.', 'success');

    // ON DIT CE QUE CELA VEUT DIRE, ET CE QUE CELA NE VEUT PAS DIRE.
    await demander('Compte créé', {
        valeur: email, bouton: 'J\'ai noté',
        aide: `${nom} verra SES classes et seulement les siennes : il ne peut ni lire `
            + 'ni modifier les vôtres. Donnez-lui cette adresse et le mot de passe que '
            + 'vous venez de choisir.'
    });
    const l = await lesProfesseurs();
    if (!l.erreur) { vue.profs = l.professeurs; vue.fondateur = !!l.vousEtesLeFondateur; }
    if (redessiner) redessiner();
}

/**
 * LA FENÊTRE DE LA QUESTION ÉCLAIR — Rémy : « poser des questions ».
 *
 * ELLE S'OUVRE AVEC UNE QUESTION DÉJÀ ÉCRITE, tirée dans les tables du
 * plateau : au milieu d'une partie, le professeur n'a pas le temps de taper.
 * Il peut la garder, en tirer une autre, ou écrire la sienne — l'énoncé et la
 * réponse sont deux champs, parce que c'est le serveur qui corrige.
 */
function poserUneQuestionEclair(cid, operation, intervenir, apres, eleves = []) {
    const tirer = () => {
        const a = 2 + Math.floor(Math.random() * 8);
        const b = 2 + Math.floor(Math.random() * 8);
        return operation === '+'
            ? { texte: `${a + 5} + ${b + 3}`, reponse: String(a + 5 + b + 3) }
            : { texte: `${a} × ${b}`, reponse: String(a * b) };
    };
    const q = tirer();
    const f = showModal('⚡ Question éclair', `
        <p class="pdn-fenetre-aide">Toute la classe la voit
            pendant 25 secondes. Une bonne réponse rapporte 10 points à son équipe ; un seul essai par élève.</p>
        <label class="pdn-fenetre-champ">La question
            <input type="text" id="pdn-eclair-texte" maxlength="120" autocomplete="off"></label>
        <label class="pdn-fenetre-champ">Sa réponse
            <input type="text" id="pdn-eclair-reponse" maxlength="30" autocomplete="off"></label>
        <!-- À TOUTE LA CLASSE, OU À UN SEUL ÉLÈVE. Rémy : « et la question à un
             seul élève ». La liste est celle des élèves sur le terrain. -->
        <label class="pdn-fenetre-champ">Pour
            <select id="pdn-eclair-pour">
                <option value="">Toute la classe</option>
                ${eleves.map(e => `<option value="${esc(e.id)}">${esc(e.prenom)}</option>`).join('')}
            </select></label>
        <div class="pdn-fenetre-boutons">
            <button type="button" class="pdn-fenetre-autre" data-eclair-autre>🎲 Une autre</button>
            <button type="button" class="pdn-prof-btn" data-eclair-envoyer>⚡ Poser à la classe</button>
        </div>`, { width: '440px' });
    const texte = f.element.querySelector('#pdn-eclair-texte');
    const reponse = f.element.querySelector('#pdn-eclair-reponse');
    texte.value = q.texte;
    reponse.value = q.reponse;
    f.element.querySelector('[data-eclair-autre]').onclick = () => {
        const n = tirer();
        texte.value = n.texte;
        reponse.value = n.reponse;
    };
    f.element.querySelector('[data-eclair-envoyer]').onclick = async () => {
        if (!texte.value.trim() || !reponse.value.trim()) {
            showToast('Il faut une question et sa réponse.', 'error');
            return;
        }
        const pour = f.element.querySelector('#pdn-eclair-pour').value;
        const r = await intervenir(cid, { genre: 'eclair', texte: texte.value, reponse: reponse.value, pour })
            .catch(() => null);
        if (!r || r.erreur) {
            showToast((r && r.erreur) || 'Le serveur ne répond pas.', 'error');
            return;
        }
        f.close();
        showToast(r.dit, 'success');
        apres();
    };
}
