// Moteur de parcours.
//
// Remplace SequenceRunner. Différences structurantes :
//
//  - il ne compte plus « des bonnes réponses » mais des QUESTIONS, chacune
//    tracée individuellement (essais, temps, aide, diagnostic) — sans quoi
//    aucune note ni aucun bilan par compétence n'est possible ;
//  - il applique une POLITIQUE (entraînement / évaluation) au lieu d'un
//    comportement unique codé en dur ;
//  - il produit un run identifié dans le journal, donc rejouable, notable et
//    synchronisable.

import { state } from './state.js';
import { enonceCourt } from './items.js';
// La leçon mise en page — voir `ui/leconHtml.js`.
import { leconHtml } from '../ui/leconHtml.js';
import { journal, EventTypes } from './journal.js';
import { clearEngines, regTimeout } from './timers.js';
import { getActivity, getGenerator, uniteDe } from './registry.js';
import { ItemSession } from './itemSession.js';
import { resolvePolicy, isEvaluation, isApprentissage, describePolicy, robotPermis } from './policy.js';
import { seuilRequis } from './seuilEtape.js';
import {
    etatRecompenses, prochaineObligatoire, etapesDeTravail, estRecompense
} from './recompenses.js';
import { skillsOf, paramSchemaOf } from '../data/catalog.js';
import { getSkill } from '../data/skills.js';
import {
    decouperConsigne, leconsDe, meilleurExemple, peutMontrerUnExemple, phrasePourLEleve
} from './aideExercice.js';
import { hydratePath, estUnMessage } from './path.js';
import { repriseDeLEtape } from './repriseEtape.js';
import { messageEnHtml, titreNettoye } from './messageEtape.js';
import { gradeRun } from './grading.js';
import { avecLesReglages } from './amelioration.js';
import { etapeDuCoup, direLesQuestions } from './coupDeMain.js';
import { computeRuns } from './projections.js';
import { uuid, shortId, makeRng } from './ids.js';
import { direQuOnVoit, oublierLEcran } from './ecran.js';
import { destroyAllDemoCursors, marquerDemo } from './demoPointer.js';
import { reglerCalculatrice, signalerNouvelleQuestion } from '../ui/calculatrice.js';
// LE BROUILLON SUIT LA MÊME MÉCANIQUE QUE LA CALCULATRICE, aux trois mêmes
// endroits : il se règle à l'étape, il s'oublie à chaque question, il s'en va
// avec l'exercice. Rémy : « pas de persistance ».
import { reglerBrouillon, oublierLeBrouillon } from '../ui/brouillon.js';
import { dureeDeLecture, armerLeDecompte } from '../ui/decompteLecture.js';
import { surveillerEnonces } from '../ui/enonce.js';
import { surveillerSolides } from '../ui/solides3d.js';
import { oublierLaSeance } from './memoireCourte.js';
import {
    filtrerEtapes, peutSauter, estRetire, calculatriceAccordee, ordreLibreMaintenant, toutOuvert,
    envoiDuProf
} from './seanceDistante.js';
import { majFilSeance, cacherFilSeance } from '../ui/filSeance.js';
import { guetteur, noterReponse, PAUSE_S } from './clicsAuHasard.js';
import { surveillerLesSorties, arreterLesSorties } from './sortiesDePage.js';

// --- LE RÉGIME DU ✓ ET DU ✗ : UNE CASE COCHÉE, PAS UN AUTOMATE ----------------
//
// Rémy, d'abord : « il faudrait qu'il soit persistant d'une question sur
// l'autre. Comme cela je peux passer rapidement en voyant ce que ça fait
// d'être bon. »
//
// J'AI LU « PERSISTANT » ET J'AI ENTENDU « AUTOMATIQUE ». La première version
// répondait toute seule, question après question. Sa précision :
//
//   « en fait je voulais juste que ce soit sélectionné et que quand on appuie
//     suivant, ca passe à la question suivante en ayant bon (si on a coché
//     vert) ou en ayant faux (si on a coché rouge) »
//
// Ce n'est pas la même chose, et la différence est entière : il garde la MAIN
// sur l'avancement — un appui sur ❯ par question — et dit seulement d'avance
// COMMENT la question sera comptée. Répondre tout seul lui retirait
// précisément ce qu'il demandait, le contrôle du rythme.
//
// C'est le geste que la palette d'auteur offre déjà pour SON « suivant »
// (db-saut-mode, trois positions). Ici il vit sur la barre du professeur,
// à côté du compteur, avec ses deux boutons au lieu d'un cycle.
//
// Rangé dans le navigateur, comme celui de la palette : l'Atelier recharge
// son volet à chaque changement d'exercice, et un régime gardé en mémoire
// s'éteindrait justement là.

const CLE_AUTO = 'mathbox-apercu-auto';

/** true (tout juste), false (tout faux) ou null (désarmé). */
function regimeAuto() {
    try {
        const v = localStorage.getItem(CLE_AUTO);
        return v === 'juste' ? true : v === 'faux' ? false : null;
    } catch (e) { return null; }
}

function armerAuto(valeur) {
    try {
        if (valeur === null) localStorage.removeItem(CLE_AUTO);
        else localStorage.setItem(CLE_AUTO, valeur ? 'juste' : 'faux');
    } catch (e) { /* navigation privée */ }
}

/**
 * CE QUE L'ÉCRAN DE FIN DIT DES RÉPONSES TROUVÉES PAR ÉLIMINATION. Sans cette
 * phrase, l'élève qui a bien cliqué la bonne carte lisait « Tu as 0 bonne
 * réponse » et ne comprenait pas pourquoi : il en a donné quatre justes.
 */
function parEliminationDit(ensemble) {
    const n = ensemble ? ensemble.size : 0;
    if (!n) return '';
    return n > 1
        ? ` Les ${n} trouvées quand il ne restait qu'une carte ne comptent pas : il faut les trouver parmi plusieurs.`
        : ' Celle trouvée quand il ne restait qu\'une carte ne compte pas : il faut la trouver parmi plusieurs.';
}

export class Runner {
    /**
     * @param {Object} cfg
     * @param {Object} cfg.path       - parcours (n'importe quelle version)
     * @param {string} [cfg.deviceMode] - 'mobile' | 'tablet' | 'none'
     * @param {boolean} [cfg.isStudentPath] - valide les étapes du parcours assigné
     * @param {number} [cfg.startIndex]
     * @param {boolean} [cfg.allowStepNavigation] - affiche les flèches ◀ ▶ permettant
     *        de sauter d'une activité à l'autre. Réservé au test d'un parcours par le
     *        professeur : un élève doit valider chaque étape pour passer à la suivante.
     */
    constructor(cfg) {
        const { path, steps, missing } = hydratePath(cfg.path);
        this.path = path;
        // L'EXERCICE RETIRÉ PAR LE PROFESSEUR N'EXISTE PAS.
        //
        // Rémy : « pouvoir supprimer […] un exercice au cas où un exercice
        // plante et empeche la progression. » On le retire ICI, à la
        // construction du parcours, et non plus loin en le grisant sur la
        // carte : un exercice grisé se clique quand même, et l'élève de
        // sixième qui tombe sur celui qui plante y retourne trois fois.
        //
        // LA GARDE : si le filtre vidait le parcours entier, on le laisse
        // intact. Un parcours vide n'est pas un parcours — il afficherait
        // « toutes les étapes sont faites » à un élève qui n'a rien fait, ce
        // qui est pire que l'exercice qui plante.
        const restantes = filtrerEtapes(steps);
        this.steps = restantes.length ? restantes : steps;
        this.missing = missing;
        this.policy = resolvePolicy(path.policy);
        this.deviceMode = cfg.deviceMode || 'none';
        this.isStudentPath = !!cfg.isStudentPath;
        this.allowStepNavigation = !!cfg.allowStepNavigation;
        // ON N'OUVRE PAS LA SÉANCE SUR LA CARTE QUAND ON VIENT DÉJÀ DE LA CARTE.
        //
        // RÉMY : « quand l'élève ouvre sa session, et qu'on a imposé une
        // séance, il y a deux mouvements, le premier clic sur un écran joli qui
        // prend presque tout l'espace et après quand on clique on arrive sur le
        // parcours ».
        //
        // LES DEUX ÉCRANS MONTRAIENT LA MÊME CHOSE. L'accueil de l'élève
        // (`ui/pathView.js`) dessine déjà la carte entière, avec le nom de la
        // séance, la règle du jeu, « C'est ici ! » sur la prochaine étape, et
        // un bouton « Commencer ma séance ». Le meneur, en démarrant,
        // redessinait AUSSITÔT cette même carte avec un bouton « Continuer ».
        // Deux clics, deux fois la même image, pour entrer dans un travail.
        //
        // ON NE RETIRE QUE LA CARTE D'OUVERTURE : celle qui revient ENTRE les
        // étapes garde tout son sens — c'est là qu'on voit le chemin avancer,
        // et c'est le seul endroit d'où l'on peut prendre une étape
        // facultative ou un jeu gagné.
        this.sansCarteDOuverture = !!cfg.sansCarteDOuverture;
        // MODE ESSAI : le professeur regarde un exercice, il ne travaille pas.
        //
        // Un essai lancé depuis la palette d'auteur ne doit RIEN laisser dans
        // le journal. Sans cela, essayer trois exercices sur la tablette d'un
        // élève lui poserait trois runs, une poignée d'erreurs au carnet et
        // autant de bruit dans son modèle de maîtrise — et rien ne le dirait.
        // Le mode coupe les quatre écritures du parcours (départ, étape,
        // arrivée) et, par la session, les tentatives et les indices.
        this.essai = !!cfg.essai;
        // NE RIEN LAISSER DERRIÈRE SOI, SANS POUR AUTANT ÊTRE UN ESSAI.
        //
        // `essai` disait deux choses à la fois : « n'écris pas au journal » ET
        // « montre les commandes du professeur » (la bande du robot, la
        // navigation d'étape — voir plus bas). La BOÎTE À JEUX n'a besoin que
        // de la première : celui qui ouvre un lien de boîte n'est identifié
        // nulle part, rien de ce qu'il joue ne doit entrer dans le carnet d'un
        // élève ni remonter à personne — Rémy : « la personne l'a pour elle, je
        // n'interviens pas » —, mais il ne doit surtout pas voir les boutons du
        // professeur.
        //
        // Les deux idées se séparent donc ici. `essai` garde son sens d'écran,
        // `sansTrace` prend celui d'écriture, et un essai reste sans trace :
        // rien ne change pour ce qui existait.
        this.sansTrace = !!cfg.sansTrace || this.essai;
        this.index = cfg.startIndex || 0;
        // LE PROFESSEUR A DEMANDÉ CETTE ÉTAPE-LÀ. C'est une intention nommée,
        // et non une position de départ : `startIndex` vaut zéro aussi bien
        // pour « montre-moi la première étape » que pour « déroule le parcours
        // depuis le début », et les deux n'attendent pas le même écran. Voir
        // `avecCarte`.
        this.apercuDUneEtape = !!cfg.apercuDUneEtape;
        // En mode apprentissage, chaque étape s'ouvre sur un écran leçon +
        // robot. `skipIntro` le saute UNE fois : posé quand on revient d'une
        // démonstration (l'élève vient de voir le robot, inutile de re-proposer).
        this._skipIntro = !!cfg.skipIntro;
        this.runId = 'run_' + uuid();
        // LES ÉTAPES VALIDÉES PENDANT CETTE SÉANCE. Le parcours assigné les
        // garde d'une fois sur l'autre (`state.studentPath.completed`) ; un
        // parcours joué sans être assigné — celui d'un professeur essayé sur
        // le poste, une séance conseillée — n'a nulle part où les ranger. La
        // carte a pourtant besoin de savoir ce qui est fait, sinon elle
        // rouvre la séance à zéro entre deux exercices.
        this.faites = new Set();
        this.startedAt = 0;
        this.handle = null;

        // LA PERMISSION DE PASSER PEUT ARRIVER PENDANT QU'ON EST DESSUS.
        //
        // Rémy : « quand on dit à un élève qui galère trop "laisse tomber
        // l'exercice", il faut qu'il soit prévenu. » Il l'était encore moins
        // qu'il ne le croyait : `majBoutonPasser` n'était appelé qu'à
        // l'OUVERTURE d'une étape, et personne n'écoutait `seance_distante`.
        // Le professeur autorisait le saut pour l'élève qui bloque, l'élève
        // continuait de bloquer, et le bouton n'apparaissait qu'à l'étape
        // suivante — celle qu'il ne pouvait pas atteindre, puisqu'il était
        // bloqué. La seule fonctionnalité faite pour débloquer quelqu'un ne
        // l'atteignait jamais.
        // ET L'ENVOI À UNE ÉTAPE ARRIVE PAR LE MÊME CANAL (remarque 162) :
        // c'est pendant qu'il travaille que le professeur le déplace.
        this._surSeance = () => {
            if (this.suivreLEnvoi()) return;
            this.majBoutonPasser(this.step, true);
        };
        document.addEventListener('seance_distante', this._surSeance);
        this.session = null;
        this.timerInterval = null;
        this.onExit = cfg.onExit || null;
        // Leçon du mode apprentissage, affichée avant la première étape. On
        // n'entre pas dans un Binairo sans en connaître les deux règles.
        this.lecon = cfg.lecon || null;
    }

    // --- Cycle de vie -------------------------------------------------------

    start() {
        if (!this.steps.length) {
            console.warn('[runner] parcours vide', this.missing);
            return false;
        }
        this.startedAt = Date.now();

        // UN SEUL parcours vivant à la fois.
        //
        // Rien n'interdisait d'en lancer un second par-dessus : l'ancien
        // restait `activeSequenceRunner` le temps que le nouveau se mette en
        // place, continuait de recevoir les tentatives et de peindre SA barre
        // de progression. On se retrouvait avec l'en-tête d'un exercice
        // au-dessus d'un autre. Le précédent est donc abandonné proprement —
        // ses minuteurs arrêtés, son étape close, sa session terminée.
        const precedent = state.activeSequenceRunner;
        if (precedent && precedent !== this) {
            try { precedent.finish(true); } catch (e) { console.warn('[runner] abandon du parcours précédent', e); }
        }
        state.activeSequenceRunner = this;

        // On part d'un écran propre : une démonstration lancée juste avant a
        // pu laisser sa flèche, sa bulle ou sa barre de commandes. Elle n'est
        // tenue par aucun parcours, donc personne d'autre ne les enlève.
        destroyAllDemoCursors();

        // ET D'UNE MÉMOIRE PROPRE. `core/memoireCourte.js` se souvient des
        // dernières questions pour pouvoir dire « c'est la même chose qu'à la
        // question d'avant ». Cette remarque doit porter sur une question que
        // l'élève peut RETROUVER : s'il reprend son travail une heure plus
        // tard, « la question d'avant » n'est plus à son écran, et la remarque
        // n'enseigne plus rien — elle inquiète.
        //
        // L'oubli est ici et non à la fin d'un parcours : un parcours
        // interrompu — l'élève ferme l'onglet, la sonnerie sonne — ne passe
        // par aucune fin.
        oublierLaSeance();

        // Le titre est posé DÈS MAINTENANT et pas seulement dans `runStep` :
        // en évaluation, un écran de consignes s'intercale, et il portait
        // encore le nom de l'exercice d'avant.
        const titreEl = document.getElementById('game-title');
        const premiere = this.steps[Math.min(this.index, this.steps.length - 1)];
        if (titreEl && premiere) titreEl.textContent = premiere.title;

        if (!this.sansTrace) journal.emit(EventTypes.RUN_STARTED, {
            runId: this.runId,
            pathId: this.path.id,
            pathName: this.path.name,
            mode: this.policy.mode,
            policy: this.policy,
            stepCount: this.steps.length,
            // UNE PARTIE DU BAC À SABLE N'EST PAS UNE SÉANCE, et il faut que le
            // serveur puisse le savoir : sans ce drapeau, le professeur verrait
            // « Étape 1 sur 1 » remplacer « Terminé — 18 / 24 justes » dès que
            // l'élève ouvre un jeu, et croirait sa classe repartie au travail.
            bac: !!this.path.bac,
            // CE QUI ÉTAIT DÉJÀ FAIT QUAND CE RUN A COMMENCÉ.
            //
            // Rémy : « quand je clique sur un élève qui a déjà fait 3 exercices,
            // j'ai Étape 1/12 […] je redémarre au 3 et lui me dit étape 1/12 ».
            //
            // IL AVAIT RAISON, ET LE DÉFAUT ÉTAIT DANS CE QU'ON RACONTE, PAS
            // DANS CE QU'ON FAIT. L'élève reprenait bien à la bonne étape —
            // `state.studentPath.completed` la garde d'une fois sur l'autre.
            // Mais reprendre ouvre un run NEUF, avec un identifiant neuf et
            // aucune étape close à son actif : tout ce qui lit le journal
            // (l'écran du professeur, le fil de la séance, la barre de classe)
            // repartait donc de zéro. Le run annonce désormais son point de
            // départ, comme il annonce déjà son plan.
            dejaFaites: [...this.etapesFaites()],
            // LE PARCOURS ANNONCE SON PLAN, ET C'EST CE QUI REND L'AVANCEMENT
            // LISIBLE AILLEURS QU'ICI.
            //
            // Sans lui, personne d'autre que cet écran ne sait combien de
            // questions la séance contient : le serveur voyait passer des
            // tentatives sans savoir sur quel total, et le professeur lisait
            // « calc-sub · 2/2 » sans pouvoir dire si l'élève avait fini ou
            // s'il en était au premier dixième. Le plan tient en quelques
            // dizaines d'octets et il voyage une fois, au départ.
            plan: this.steps.map((s, i) => ({
                rang: i,
                stepId: s.stepId,
                titre: s.title || '',
                exerciseId: s.exercise ? s.exercise.id : null,
                questions: Math.max(0, Math.floor(Number(s.nbItems) || 0)),
                requis: seuilRequis(s),
                // CE QUI COMPTE À LA NOTE, dit une fois au départ. Un jeu de
                // récompense, une étape facultative et un mot du professeur ne
                // se notent pas ; les autres étapes, si — même celles que la
                // sonnerie empêche d'atteindre (voir `gradeRun`).
                bonus: !!s.bonus,
                compte: !(s.bonus || s.facultatif || estUnMessage(s))
            }))
        });

        if (this.missing.length) {
            console.warn('[runner] étapes ignorées, exercice introuvable :', this.missing);
        }

        // LES SORTIES DE PAGE (remarque 225), quand le professeur les a
        // demandées : chaque sortie de deux secondes au moins part au journal,
        // que le direct lit. L'élève en est prévenu AVANT de commencer.
        if (!this.sansTrace && this.isStudentPath && this.policy.surveillerOnglet) {
            surveillerLesSorties({
                runId: this.runId, pathId: this.path.id,
                noter: (p) => journal.emit(EventTypes.SORTIE_PAGE, p)
            });
            this.prevenirDesSorties();
        }

        this.showLayer();
        try { majFilSeance(); } catch (e) { /* idem */ }
        this.setupStepNavigation();
        // LA LEÇON PASSE DEVANT TOUT LE RESTE : quand une étape en porte une,
        // c'est elle l'entrée en matière — ni le briefing d'évaluation, ni la
        // carte du parcours n'ont de sens avant qu'on ait expliqué la règle.
        if (this.lecon) this.showLecon();
        else if (isEvaluation(this.policy)) this.showBriefing();
        // L'ORDRE LIBRE GARDE SA CARTE D'OUVERTURE, et il le faut : c'est là
        // que l'élève CHOISIT par où il commence. Sans elle, le logiciel
        // choisirait à sa place une séance dont tout l'intérêt est qu'il
        // choisisse. L'accueil, lui, ne fait que montrer.
        // (C'EST BIEN `policy.ordreLibre` ICI, ET NON `ordreLibreMaintenant` :
        // quand le professeur vient d'ouvrir toutes les étapes, l'élève a DÉJÀ
        // choisi la sienne sur le plan de l'accueil. Lui remontrer une carte
        // pour qu'il la choisisse une seconde fois — VU avec
        // tools/toutOuvrir.mjs : il cliquait la troisième étape et retombait
        // sur la carte.)
        else if (this.avecCarte && !(this.sansCarteDOuverture && !this.policy.ordreLibre)) {
            this.showPathMap();
        } else this.runStep();
        return true;
    }

    // --- Navigation entre activités (test professeur) -----------------------

    /**
     * LE ✓ ET LE ✗ RESTENT ARMÉS — Rémy : « Dans ce qui permet de passer la
     * question, tu as un check vert et une croix. il faudrait qu'il soit
     * persistant d'une question sur l'autre. Comme cela je peux passer
     * rapidement en voyant ce que ça fait d'être bon. »
     *
     * UN CLIC RÉPONDAIT, PUIS RENDAIT LA MAIN. Pour voir douze bonnes réponses
     * d'affilée — c'est-à-dire ce que l'élève verra —, il fallait douze clics,
     * et l'on regarde son doigt au lieu de l'écran. C'est la différence entre
     * DÉCLENCHER et ARMER, et c'est la seconde qui sert à regarder.
     *
     * Un clic répond ET arme ; le même bouton recliqué désarme. Le régime est
     * rangé dans le navigateur comme celui de la palette d'auteur
     * (voir ui/debugBar.js), parce que l'Atelier recharge son volet à chaque
     * changement d'exercice : un régime gardé en mémoire s'éteindrait
     * justement au moment où l'on passe à l'exercice suivant.
     */
    basculerAuto(juste) {
        const neuf = regimeAuto() === juste ? null : juste;
        armerAuto(neuf);
        this.peindreAuto();
    }

    /** L'état du bouton se VOIT : armé, il est plein. */
    peindreAuto() {
        const r = regimeAuto();
        [['btn-preview-juste', true, 'juste', 'Répondre juste, pour voir ce que l\'élève lira'],
            ['btn-preview-faux', false, 'faux', 'Répondre faux, pour voir le message d\'erreur']
        ].forEach(([id, valeur, mot, repos]) => {
            const b = document.getElementById(id);
            if (!b) return;
            const arme = r === valeur;
            b.classList.toggle('preview-arme', arme);
            b.setAttribute('aria-pressed', String(arme));
            b.title = arme
                ? `Le « ❯ » comptera la question ${mot} — cliquer pour décocher`
                : repos;
        });
    }

    setupStepNavigation() {
        const nav = document.getElementById('preview-step-nav');
        const navQ = document.getElementById('preview-question-nav');
        // LA BARRE DES ACTIVITÉS N'A RIEN À DIRE QUAND IL N'Y EN A QU'UNE.
        // Un exercice ouvert seul depuis le catalogue afficherait « 1/1 » entre
        // deux flèches mortes : trois éléments d'en-tête pour une information
        // qui n'en est pas une, sur un écran déjà serré.
        const plusieurs = this.steps && this.steps.length > 1;
        if (nav) nav.hidden = !this.allowStepNavigation || !plusieurs;
        if (navQ) navQ.hidden = !this.allowStepNavigation;

        // LE BOUTON « MODE DÉMONSTRATION » N'EST PAS POUR L'ÉLÈVE.
        //
        // Il naissait visible et rien ne l'a jamais caché — mesuré : sur le
        // téléphone d'un élève connecté, 44 × 44 px de jaune vif, le seul
        // élément coloré de l'en-tête, à quatre pixels du « ? » de l'aide.
        // Un appui, sans un mot de confirmation : le run en cours est avorté
        // (`run_finished {aborted:true}` au journal), l'écran devient l'outil
        // d'auteur — « ⏮ Arrière ⏸ Pause ⏭ Un pas ▶ Normal » — et le robot
        // joue un énoncé neuf en disant sa réponse à voix haute. « À moi de
        // jouer ! » n'annule rien : il ouvre un run NEUF, et les questions
        // déjà réussies de l'étape sont à refaire.
        //
        // C'est pourtant écrit noir sur blanc dans le moteur (games/engine.js)
        // que cet aperçu « est un outil de présentation POUR LE PROFESSEUR,
        // pas une session de travail ». Il manquait seulement la ligne qui
        // l'applique — celle-ci, jumelle de ses deux voisines ci-dessus.
        //
        // LES DEUX ACCÈS LÉGITIMES DE L'ÉLÈVE CONTINUENT DE MARCHER : « Regarder
        // le robot d'abord » de l'écran de leçon et le bouton du panneau
        // d'aide passent tous deux par `demoBtn.click()`, et `click()`
        // déclenche le gestionnaire même sur un bouton caché. Eux savent
        // revenir ; le bouton nu, non.
        const demo = document.getElementById('btn-toggle-demo');
        if (demo) demo.hidden = !(this.essai || this.allowStepNavigation);
        // L'en-tête change de plan quand ces deux navigations s'ajoutent :
        // sur un téléphone, les commandes ne tiennent plus à côté du titre et
        // débordaient — la croix de fermeture et l'aide sortaient de l'écran.
        // La feuille de style a besoin de le savoir AVANT de mesurer.
        const couche = document.getElementById('game-layer');
        if (couche) couche.classList.toggle('avec-nav-prof', !!this.allowStepNavigation);
        if (!this.allowStepNavigation) return;

        document.getElementById('btn-preview-prev').onclick = () => this.goToStep(this.index - 1);
        document.getElementById('btn-preview-next').onclick = () => this.goToStep(this.index + 1);

        // Passer d'une question à l'autre sans répondre : indispensable pour
        // relire une série sans devoir la jouer. Rien n'est enregistré.
        document.getElementById('btn-preview-next-q').onclick = () => this.goToQuestion(1);
        document.getElementById('btn-preview-prev-q').onclick = () => this.goToQuestion(-1);

        // LE ✓ ET LE ✗ SE COCHENT — voir `basculerAuto`. C'est le ❯ qui les
        // applique, un appui par question.
        const juste = document.getElementById('btn-preview-juste');
        const faux = document.getElementById('btn-preview-faux');
        if (juste) juste.onclick = () => this.basculerAuto(true);
        if (faux) faux.onclick = () => this.basculerAuto(false);
        this.peindreAuto();

        // LES INFOBULLES DE LA BARRE. Rémy : « je pense qu'il faut rajouter des
        // tooltip ». Les `title` du HTML n'en sont pas : ils attendent une
        // seconde, et sur une tablette ils n'existent pas du tout.
        import('../games/configUI.js')
            .then(m => m.titrerEnInfobulles(document.getElementById('game-layer')))
            .catch(() => { /* la barre reste utilisable sans bulles */ });

        this.updateStepNavigation();
    }

    /**
     * @param {number} sens +1 question suivante, -1 précédente
     */
    goToQuestion(sens) {
        if (!this.allowStepNavigation || !this.handle) return;
        // ── LE « ❯ » APPLIQUE LE RÉGIME COCHÉ ───────────────────────────
        //
        // Rémy : « quand on appuie suivant, ca passe à la question suivante en
        // ayant bon (si on a coché vert) ou en ayant faux (si on a coché
        // rouge) ».
        //
        // C'EST MOT POUR MOT CE QUE FAIT DÉJÀ sauterQuestion(verdict) — le
        // saut de la palette d'auteur : il écrit une VRAIE tentative (donc le
        // barème, le carnet d'erreurs et l'escalier la voient), il franchit
        // une étape interne quand le jeu en a une, il respecte la fin d'étape,
        // puis il montre la question suivante. On ne réécrit pas ce
        // mécanisme-là, on le branche sur le ❯ de la barre du professeur.
        //
        // J'AVAIS D'ABORD PRIS L'AUTRE CHEMIN, celui de l'élève
        // (repondrePour → session.submit), pour que le message de retour
        // s'affiche. MESURÉ : au vert il marche (+10 points, 1/12 → 2/12) ;
        // au ROUGE la carte d'erreur attend un clic, et même une fois fermée
        // la question n'est pas comptée — le compteur restait à 2/12 après
        // deux croix. Deux colorations, deux comportements, et un balayage
        // qui n'arrive jamais au bout : ce n'est pas ce qu'il a demandé.
        //
        // CE QU'ON PERD, ET IL FAUT LE DIRE : le ❯ ne montre plus le message
        // que l'élève lirait. C'est le prix du geste rapide, et le message
        // reste accessible — il suffit de répondre pour de bon à la question.
        const regime = regimeAuto();
        if (sens > 0 && regime !== null && this.sauterQuestion(regime)) return;
        if (sens > 0 && this.handle.showNext) this.handle.showNext();
        else if (sens < 0 && this.handle.showPrevious) this.handle.showPrevious();
        // Le chrono par question repart avec la nouvelle question.
        if (this.currentTimeLimit && this.timerScope === 'question') {
            this.runTimerCycle(this.currentTimeLimit);
        }
        this.updateStepNavigation();
    }

    updateStepNavigation() {
        if (!this.allowStepNavigation) return;
        const prev = document.getElementById('btn-preview-prev');
        const next = document.getElementById('btn-preview-next');
        // LE COMPTEUR D'ÉTAPE N'EXISTE PLUS — la frise le dit. On ne le cherche
        // donc plus, et SURTOUT on ne s'arrête pas s'il manque : le garde-fou
        // d'origine rendait la main dès qu'un des trois éléments était absent,
        // et retirer le libellé aurait emporté avec lui la mise à jour des
        // flèches ET celle de la navigation par question, vingt lignes plus bas.
        if (!prev || !next) return;

        const position = Math.min(this.index, this.steps.length - 1);
        // SANS ESPACES AUTOUR DE LA BARRE, et ce n'est pas de la coquetterie.
        //
        // Rémy : « dans le mode téléphone portable, en mode apercu, le 1/12 va
        // à la ligne, trouve mieux ». Mesuré sur un téléphone de 390 px : le
        // compteur de questions occupait 26 px de large pour 26 px de haut,
        // c'est-à-dire DEUX LIGNES, et il fallait descendre la police à 9,9 px
        // pour qu'il tienne. « 1/12 » au lieu de « 1 / 12 », c'est un quart de
        // largeur en moins — de quoi le remonter à une taille lisible plutôt
        // que de continuer à le rapetisser. Le `nowrap` de la feuille de style
        // interdit en plus la coupure, qui n'a jamais de sens dans une
        // fraction.
        prev.disabled = position <= 0;
        next.disabled = position >= this.steps.length - 1;

        // Un jeu autonome gère lui-même son contenu : on ne peut pas y
        // naviguer question par question.
        const navQ = document.getElementById('preview-question-nav');
        if (!navQ) return;
        navQ.hidden = !this.session;
        if (!this.session) return;

        // Position de la question AFFICHÉE, distincte de la barre de
        // progression qui compte les questions résolues : en parcourant sans
        // répondre, celle-ci reste à 0 et on ne sait plus où l'on est.
        const vue = this.session.history.length;
        const total = this.step ? this.step.nbItems : vue;
        const labelQ = document.getElementById('preview-question-label');
        if (labelQ) labelQ.textContent = `${Math.min(vue, total)}/${total}`;

        const prevQ = document.getElementById('btn-preview-prev-q');
        const nextQ = document.getElementById('btn-preview-next-q');
        if (prevQ) prevQ.disabled = vue < 2;

        // Les deux boutons de réponse n'existent que là où il y a une question
        // à laquelle répondre — et pas quand elle est déjà jouée.
        const dispo = !!(this.session && this.session.current && !this.session.locked);
        // LA DERNIÈRE QUESTION SE RÉPOND AUSSI.
        //
        // Le ❯ s'éteignait sur la dernière : il ne savait que SAUTER, et il n'y
        // a rien après la dernière. Depuis qu'un régime coché lui fait
        // RÉPONDRE, l'éteindre là voudrait dire que la douzième question d'un
        // exercice de douze ne peut jamais être comptée — celle qui conclut
        // l'étape, montre le bilan et valide le palier. C'est justement
        // l'écran qu'on vient voir.
        if (nextQ) nextQ.disabled = vue >= total && !(regimeAuto() !== null && dispo);
        ['btn-preview-juste', 'btn-preview-faux'].forEach(id => {
            const b = document.getElementById(id);
            if (b) b.hidden = !dispo;
        });
        this.peindreAuto();
    }

    /**
     * CE QUI A REMPLACÉ « repondrePour », ET POURQUOI IL N'EST PLUS LÀ.
     *
     * Il répondait à la place de l'élève — `session.submit` — pour montrer au
     * professeur le message que l'élève lirait. Rémy a demandé autre chose le
     * 24 octobre : « quand on appuie suivant, ca passe à la question suivante
     * en ayant bon (si on a coché vert) ou en ayant faux (si on a coché
     * rouge) ». C'est `sauterQuestion(verdict)`, juste dessous, qui le fait —
     * et qui le faisait déjà pour la palette d'auteur.
     *
     * ON NE GARDE PAS LES DEUX. Mesuré avant de trancher : par le chemin de
     * l'élève, le vert marchait (+10 points, 1/12 → 2/12) mais le rouge
     * s'arrêtait sur une carte d'erreur à fermer, et la question n'était même
     * pas comptée une fois la carte fermée — le compteur restait à 2/12 après
     * deux croix. Deux couleurs, deux comportements, et un balayage qui
     * n'arrive jamais au bout. Un code qui n'est plus appelé n'est pas une
     * réserve, c'est un piège pour qui le lira ensuite.
     */

    /**
     * Saute directement à une activité. Contrairement à `endStep()`, aucune
     * étape n'est validée et rien n'est marqué comme réussi : le professeur
     * parcourt son parcours, il ne le joue pas.
     */
    goToStep(index) {
        if (!this.allowStepNavigation) return;
        const target = Math.max(0, Math.min(index, this.steps.length - 1));
        if (target === this.index && this.step && !this.coup) return;
        this.quitterLeCoup();
        this.index = target;
        this.runStep();
    }

    /**
     * RÉGLER L'EXERCICE SANS SORTIR DE L'EXERCICE — outil d'auteur.
     *
     * Rémy : « pour le débug, on pourrait rajouter un bouton paramètre pour
     * changer les paramètres en temps réel (2 réponses, saisir la réponse), ça
     * permettrait de voir directement ce que cela donne. »
     *
     * Pour voir ce que donnent deux propositions au lieu de quatre, il fallait
     * fermer l'exercice, revenir au catalogue, le rouvrir, rerégler, relancer —
     * et à l'arrivée on ne comparait plus rien, on avait oublié à quoi
     * ressemblait le précédent. On remplace donc les réglages de l'étape en
     * cours et on la relance sur place : la question suivante sort avec les
     * nouveaux réglages, immédiatement.
     *
     * L'ÉTAPE REPART DU DÉBUT, et c'est voulu : changer le nombre de
     * propositions en milieu de série donnerait une série moitié-moitié, dont
     * on ne saurait rien conclure.
     *
     * @param {Object} params réglages complets, tels que rendus par la fenêtre
     * @returns {boolean} faux s'il n'y a pas d'étape à régler
     */
    rejouerAvec(params) {
        const step = this.steps[this.index];
        if (!step || !params) return false;
        const { nbQuestions, ...contenu } = params;
        step.params = { ...step.params, ...contenu };
        step.overrides = { ...(step.overrides || {}), ...contenu };
        if (nbQuestions) {
            step.nbItems = nbQuestions;
            // Le seuil suivait le nombre de questions : passer de vingt à
            // cinq questions avec un seuil de quatorze rendait l'étape
            // impossible à valider, sans que rien ne le dise.
            if (step.threshold > nbQuestions) step.threshold = nbQuestions;
        }
        this.runStep();
        return true;
    }

    hideStepNavigation() {
        ['preview-step-nav', 'preview-question-nav'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.hidden = true;
        });
        const couche = document.getElementById('game-layer');
        if (couche) couche.classList.remove('avec-nav-prof');
    }

    showLayer() {
        const gl = document.getElementById('game-layer');
        gl.classList.remove('device-simulator', 'tablet-simulator');
        if (this.deviceMode === 'tablet') gl.classList.add('tablet-simulator');
        else if (this.deviceMode === 'mobile') gl.classList.add('device-simulator');
        gl.style.display = 'flex';
        const banner = document.getElementById('demo-overlay-banner');
        if (banner) banner.style.display = 'none';
        // SIGNALER UN PROBLÈME — à chaque ouverture, et non une fois au
        // démarrage. Le réglage du professeur arrive du serveur quelques
        // centaines de millisecondes APRÈS le premier dessin de la page :
        // décider une seule fois, c'est décider avec une réponse qui n'est pas
        // encore là, et l'élève n'aurait son bouton qu'au rechargement suivant.
        import('../ui/signalementUI.js')
            .then(m => m.majBoutonSignaler())
            .catch(() => { /* l'exercice se joue très bien sans ce bouton */ });
        // Une vraie partie n'est pas un aperçu : l'en-tête retrouve son titre.
        marquerDemo();
    }

    get canvas() {
        return document.getElementById('game-board');
    }

    /**
     * La leçon, avant tout exercice.
     *
     * Rendue par la couche interface : une règle se montre, et le dessin qui
     * l'illustre n'a rien à faire dans le noyau.
     */
    showLecon() {
        import('../ui/leconUI.js').then(({ leconHtml }) => {
            this.canvas.innerHTML = leconHtml(this.lecon);
            const btn = document.getElementById('btn-lecon-go');
            if (btn) btn.onclick = () => this.runStep();
        }).catch(() => this.runStep());
    }

    /**
     * LE MOT DU PROFESSEUR, À SON RANG DANS LE PARCOURS.
     *
     * ─────────────────────────────────────────────────────────────────────
     *
     * RÉMY : « dans le parcours ce qui serait sympa c'est de pouvoir caler un
     * message entre les exercices, pour expliquer un peu. »
     *
     * C'est ce qu'il dit à l'oral en classe — « attention, maintenant on
     * change de méthode » — et que personne ne dit à l'élève qui travaille
     * seul chez lui.
     *
     * UN SEUL BOUTON, ET AUCUN MOYEN DE SE TROMPER. Pas de « passer », pas de
     * croix : on lit, on continue. Le message reste relisable depuis le fil
     * de la séance, ce que Rémy a demandé explicitement — « oui, il reste
     * dans le fil » — donc rien ici n'a besoin de le retenir.
     *
     * LE TEXTE EST MIS EN FORME PAR `messageEtape.js`, ET PAS PAR LE MOTEUR
     * DE LEÇONS. Les deux existent, et la différence n'est pas une question
     * de goût : `leconHtml.js` compose du contenu LIVRÉ AVEC LE LOGICIEL
     * (`js/data/skills.js`), écrit par nous, dans une syntaxe d'auteur — il
     * n'échappe d'ailleurs pas l'apostrophe. Ici, le texte vient du champ de
     * saisie d'un professeur et part sur trente écrans : il lui faut un
     * module dont l'ordre — échapper d'abord, mettre en forme ensuite — est
     * la garantie, et qui s'éprouve pour cela (voir `messageEtape.test.mjs`).
     *
     * LA POLICE EST CELLE DU LOGICIEL. Rémy : « il faut rester cohérent dans
     * la police ». Aucune déclaration de police ici ni dans la feuille de
     * style du message : `css/base.css` pose Outfit sur `*`, et tout le reste
     * en hérite. C'est gardé par `tests/policeCoherente.test.mjs`.
     */
    showMessage(step) {
        const m = (step && step.message) || {};
        const titre = titreNettoye(m.titre);
        this.canvas.innerHTML = `
            <div class="run-screen run-mot">
                <div class="run-screen-icon" aria-hidden="true">💬</div>
                ${titre ? `<h2 class="run-screen-title">${escapeHtml(titre)}</h2>` : ''}
                <div class="run-mot-texte">${messageEnHtml(m.texte)}</div>
                <button id="btn-run-mot" class="btn-toggle active run-screen-btn"
                        >J'ai compris</button>
            </div>`;
        const btn = document.getElementById('btn-run-mot');
        if (btn) {
            btn.onclick = () => this.passerLeMessage(step);
            // LE TEMPS DE LIRE (remarque 235) : « l'élève ne le lit pas ».
            armerLeDecompte(btn, dureeDeLecture(`${titre} ${m.texte || ''}`));
        }
    }

    /**
     * L'ÉTAPE QUI SUIT CELLE-CI, EN SAUTANT CE QU'ON SAUTE DE TOUTE FAÇON.
     *
     * La même règle que partout ailleurs dans le meneur : on n'enchaîne ni sur
     * une récompense ni sur une étape facultative. Elle est écrite ici une fois
     * pour que le mot se pose sur l'exercice que l'élève verra VRAIMENT — un
     * mot suivi d'un jeu de récompense se serait affiché par-dessus un écran
     * que personne n'atteint.
     */
    etapeApres(depuis) {
        for (let i = depuis + 1; i < this.steps.length; i++) {
            const s = this.steps[i];
            if (s && !s.bonus && !s.facultatif) return s;
        }
        return null;
    }

    /**
     * LE MOT DU PROFESSEUR, EN FENÊTRE PAR-DESSUS L'EXERCICE QUI LE SUIT.
     *
     * RÉMY, en deux temps. D'abord : « ce serait bien qu'il apparaisse en popup
     * ou une petite bulle au dessus de l'épreuve qui lui suit non ? ». On a
     * essayé la bulle — posée à côté, qu'on pouvait ignorer. Puis, l'ayant
     * vue : « je le voyais plus comme une popup et il faut que l'élève appuie
     * sur un bouton pour poursuivre ».
     *
     * ── POURQUOI IL A RAISON, ET POURQUOI LA BULLE AVAIT TORT ────────────
     *
     * Un mot qu'on peut ignorer est un mot qu'on ignore. Une consigne posée
     * dans la marge d'un exercice déjà jouable ne sera lue par personne : la
     * main va à la première question. Le BOUTON est ce qui fait la différence
     * entre une décoration et une consigne — il demande un geste, donc il
     * demande d'avoir regardé.
     *
     * ── CE QU'ON GARDE DE LA BULLE, ET QUI ÉTAIT LA BONNE MOITIÉ ─────────
     *
     * L'exercice est DÉJÀ MONTÉ DERRIÈRE. Ce n'est pas un écran de plus à
     * traverser avant d'arriver : on ferme, et l'on est dessus. C'est ce qui
     * distingue cette fenêtre de l'ancien écran plein, où « J'ai compris »
     * lançait seulement le chargement de la suite.
     *
     * ── POURQUOI ELLE EST POSÉE AVANT `#game-board`, ET NON DEDANS ───────
     *
     * Tous les jeux font `canvas.innerHTML = ''` en se montant, et beaucoup le
     * refont à chaque question. Dans le plateau, la fenêtre aurait vécu
     * quelques millisecondes — et le défaut ne serait apparu qu'à la deuxième
     * question, c'est-à-dire chez l'élève. Elle est donc sa SŒUR, insérée
     * juste avant lui, et elle le recouvre par le CSS.
     */
    montrerLeMot(step) {
        const plateau = this.canvas;
        if (!plateau || !plateau.parentNode) return;
        this.effacerLeMot();
        const m = (step && step.message) || {};
        const titre = titreNettoye(m.titre);
        const boite = document.createElement('div');
        boite.className = 'run-mot-popup';
        boite.id = 'run-mot-popup';
        // `role="dialog"` ET `aria-modal` : c'est une fenêtre qui ATTEND une
        // réponse, pas une note posée à côté. Un lecteur d'écran doit le dire
        // ainsi, sans quoi l'élève s'entend lire la question d'un exercice
        // qu'il ne peut pas encore toucher.
        boite.setAttribute('role', 'dialog');
        boite.setAttribute('aria-modal', 'true');
        boite.setAttribute('aria-label', titre || 'Le mot du professeur');
        boite.innerHTML = `
            <div class="run-mot-carte">
                <span class="run-mot-marque" aria-hidden="true">\uD83D\uDCAC</span>
                ${titre ? `<h2 class="run-mot-titre">${escapeHtml(titre)}</h2>` : ''}
                <div class="run-mot-texte">${messageEnHtml(m.texte)}</div>
                <button type="button" class="btn-toggle active run-mot-btn"
                        id="btn-run-mot">J'ai compris</button>
            </div>`;
        plateau.parentNode.insertBefore(boite, plateau);
        const btn = boite.querySelector('#btn-run-mot');
        if (btn) {
            btn.onclick = () => this.effacerLeMot();
            // ON DONNE LE FOCUS AU BOUTON, et c'est la moitié du geste :
            // au clavier, « Entrée » doit suffire, et sans focus posé ici il
            // serait resté sur le dernier bouton de l'étape d'AVANT.
            try { btn.focus(); } catch (e) { /* sans focus, le clic suffit */ }
            // LE TEMPS DE LIRE (remarque 235). Rémy : « ça apparaît mais
            // l'élève ne le lit pas, il faudrait […] qu'on ait un décompte ».
            // Le bouton reste gris, puis s'allume et reprend le focus.
            this._arreterDecompte = armerLeDecompte(btn, dureeDeLecture(`${titre} ${m.texte || ''}`));
        }
    }

    /**
     * L'EXERCICE RÉCOMPENSE SE PRÉSENTE, ET IL DIT QU'ON PEUT LE LAISSER.
     *
     * RÉMY : « j'aimerai aussi quand il y a un exercice récompense qu'on ait
     * une popup qui explique que c'est un exercice récompense et qu'il est
     * facultatif et qu'on peut passer au suivant sans le réussir ».
     *
     * ── LA TROISIÈME PHRASE EST LA VRAIE ──────────────────────────────────
     *
     * Qu'il s'agisse d'une récompense se devine au cadeau sur la carte. Qu'elle
     * soit facultative se devine à peine. Mais QU'ON PUISSE PASSER SANS LA
     * RÉUSSIR ne se devine pas du tout — et c'est elle qui compte : un élève
     * qui bloque sur un jeu bonus et croit qu'il barre la route s'arrête là.
     * C'est exactement le contraire de ce qu'une récompense est censée faire.
     *
     * ── ET ON NE SE CONTENTE PAS DE LE DIRE ───────────────────────────────
     *
     * `majBoutonPasser` ouvre le bouton « Passer » sur une étape récompense,
     * sans que le professeur ait rien à accorder. Une fenêtre qui annonce une
     * porte que l'élève ne trouve pas ensuite est pire que pas de fenêtre : il
     * a lu qu'il pouvait partir, il cherche, il ne voit rien, et il conclut que
     * le logiciel lui a menti.
     *
     * ── UNE SEULE FOIS PAR ÉTAPE ──────────────────────────────────────────
     *
     * `_recompensesDites` retient celles qu'on a présentées. Sans cela, un
     * élève qui refait l'étape — le bouton « Recommencer », une navigation
     * arrière — reverrait la même fenêtre à chaque fois, et une fenêtre qu'on
     * a déjà lue est une fenêtre qu'on ferme sans la lire.
     */
    montrerLaRecompense(step) {
        const plateau = this.canvas;
        if (!plateau || !plateau.parentNode) return;
        const id = (step && step.stepId) || (step && step.exercise && step.exercise.id);
        if (!this._recompensesDites) this._recompensesDites = new Set();
        if (id && this._recompensesDites.has(id)) return;
        if (id) this._recompensesDites.add(id);
        this.effacerLeMot();
        const boite = document.createElement('div');
        boite.className = 'run-mot-popup';
        boite.id = 'run-mot-popup';
        boite.setAttribute('role', 'dialog');
        boite.setAttribute('aria-modal', 'true');
        boite.setAttribute('aria-label', 'Un exercice récompense');
        const nom = (step && step.exercise && step.exercise.title) || '';
        boite.innerHTML = `
            <div class="run-mot-carte run-mot-carte--cadeau">
                <span class="run-mot-marque" aria-hidden="true">\uD83C\uDF81</span>
                <h2 class="run-mot-titre">C'est une récompense\u00a0!</h2>
                <div class="run-mot-texte">
                    <p>${nom ? `<b>${escapeHtml(nom)}</b> n'est pas` : 'Cet exercice n\'est pas'}
                       un exercice de la séance\u00a0: c'est un jeu que tu as gagné.</p>
                    <p><b>Tu n'es pas obligé de le réussir.</b> Si tu n'y arrives pas, ou si
                       tu n'en as pas envie, tu peux passer au suivant\u00a0— ça ne t'enlèvera
                       rien.</p>
                </div>
                <button type="button" class="btn-toggle active run-mot-btn"
                        id="btn-run-mot">Je joue\u00a0!</button>
            </div>`;
        plateau.parentNode.insertBefore(boite, plateau);
        const btn = boite.querySelector('#btn-run-mot');
        if (btn) {
            btn.onclick = () => this.effacerLeMot();
            try { btn.focus(); } catch (e) { /* sans focus, le clic suffit */ }
        }
    }

    /** La fenêtre du mot ne survit pas à l'étape qu'elle surmonte. */
    effacerLeMot() {
        if (this._arreterDecompte) { this._arreterDecompte(); this._arreterDecompte = null; }
        const vieille = document.getElementById('run-mot-popup');
        if (vieille && vieille.parentNode) vieille.parentNode.removeChild(vieille);
    }

    /**
     * ON A LU : on avance.
     *
     * ── POURQUOI ON ÉCRIT QUAND MÊME UNE ÉTAPE CLOSE AU JOURNAL ──────────
     *
     * Un message ne pose pas de question, donc rien à noter — et c'est
     * justement pour cela qu'il faut le dire explicitement. Tout ce qui lit
     * l'avancement compte les étapes CLOSES (`avancement.js`) : sans cette
     * trace, l'élève resterait éternellement « étape 2 sur 5 », le fil
     * garderait sa case vide, et une séance reprise le lendemain
     * recommencerait au message. Les compteurs sont donc à ZÉRO, et `passed`
     * à vrai : un mot lu est un mot lu.
     *
     * `exerciseId` EST `null`, ET C'EST LA SEULE DIFFÉRENCE VISIBLE au
     * journal. Tout ce qui agrège par exercice — le bilan, les compétences,
     * Pronote — filtre déjà sur un identifiant présent.
     *
     * ON N'AFFICHE PAS DE BILAN D'ÉTAPE DERRIÈRE, ni la carte. « J'ai
     * compris » doit donner l'exercice suivant, pas un second écran à
     * traverser : deux écrans de suite pour un mot de trois lignes, et le mot
     * devient une corvée.
     */
    passerLeMessage(step) {
        this.step = null;
        this.noterLeMotLu(step);
        this.index++;
        // LA MÊME RÈGLE QU'APRÈS UN EXERCICE : on n'enchaîne ni sur une
        // récompense ni sur une étape facultative.
        while (this.steps[this.index]
            && (this.steps[this.index].bonus || this.steps[this.index].facultatif)) {
            this.index++;
        }
        this.runStep();
    }

    /**
     * UN MOT LU EST UN MOT LU — on l'écrit au journal, même sans question.
     *
     * Extrait de `passerLeMessage` le jour où le mot a cessé d'avoir toujours
     * son écran : il se lit maintenant aussi en bulle au-dessus de l'exercice
     * qui le suit, et les deux chemins doivent laisser la MÊME trace. Sans
     * elle, l'élève resterait éternellement « étape 2 sur 5 », le fil garderait
     * sa case vide, et une séance reprise le lendemain recommencerait au mot.
     */
    noterLeMotLu(step) {
        if (!this.sansTrace) journal.emit(EventTypes.STEP_COMPLETED, {
            runId: this.runId,
            pathId: this.path.id,
            stepId: step.stepId,
            title: step.title,
            weight: 0,
            bonus: false,
            exerciseId: null,
            questions: 0,
            solved: 0,
            required: 0,
            passed: true
        });
        this.faites.add(step.stepId);
        if (this.isStudentPath) {
            state.markStudentPathStepCompleted(step.stepId, {
                runId: this.runId, solved: 0, required: 0, questions: 0, passed: true
            });
        }
    }

    /**
     * L'ÉLÈVE EST PRÉVENU DÈS LE DÉPART (remarque 225) — une fois par séance
     * et par jour : la phrase de Rémy, dite à l'élève avant la première
     * question. Une surveillance qu'on ne dit pas n'est pas honnête.
     */
    prevenirDesSorties() {
        const cle = `atoutmath.prevenuSorties.${this.path.id}`;
        try { if (sessionStorage.getItem(cle)) return; sessionStorage.setItem(cle, '1'); }
        catch (e) { /* navigation privée : on prévient à chaque fois */ }
        import('../ui/modal.js').then(({ showModal }) => {
            const m = showModal('Avant de commencer', `
                <p class="sorties-avis">👀 Si tu changes d'onglet ou quittes cette page pendant la séance, ton professeur le verra.</p>
                <p style="text-align:center;margin:16px 0 0">
                    <button type="button" class="btn-toggle active" data-sorties-compris>J'ai compris</button></p>`,
            { width: '440px' });
            const b = document.querySelector('[data-sorties-compris]');
            if (b) { b.focus(); b.onclick = () => (m && m.close ? m.close() : b.closest('.modal-overlay')?.remove()); }
        }).catch(() => { /* sans fenêtre, la séance continue */ });
    }

    /**
     * Écran d'annonce avant une évaluation. Une évaluation qui démarre sans
     * prévenir n'est pas honnête : l'élève doit savoir qu'il n'a qu'un essai
     * et que cela compte.
     */
    showBriefing() {
        const total = this.steps.reduce((s, st) => s + st.nbItems, 0);
        const bareme = this.policy.grading && this.policy.grading.scale
            ? `<div class="run-briefing-note">Noté sur ${this.policy.grading.scale}</div>` : '';
        this.canvas.innerHTML = `
            <div class="run-screen">
                <div class="run-screen-icon" aria-hidden="true">📝</div>
                <h2 class="run-screen-title">${escapeHtml(this.path.name)}</h2>
                <p class="run-screen-text">${describePolicy(this.policy)}</p>
                <p class="run-screen-text">${this.steps.length} activité${this.steps.length > 1 ? 's' : ''} • ${total} questions</p>
                ${bareme}
                <button id="btn-run-begin" class="btn-toggle active run-screen-btn">Commencer</button>
            </div>`;
        document.getElementById('btn-run-begin').onclick = () =>
            (this.avecCarte ? this.showPathMap() : this.runStep());
    }

    // --- LA CARTE, ENTRE LES EXERCICES --------------------------------------
    //
    // Rémy : « quand on lance un parcours, le tiroir de gauche disparaît et il
    // occupe tout l'espace en dessous. Entre chaque exercice, on revoit le
    // parcours. Quand on commence le parcours, on peut appuyer sur le bouton
    // c'est parti, ou sur le premier élément, ou sur les éléments disponibles
    // s'il n'y a pas d'obligation d'ordre. »
    //
    // La carte n'était visible que dans l'onglet « Parcours », c'est-à-dire
    // AVANT et APRÈS la séance, jamais pendant. On enchaînait exercice après
    // exercice sans jamais revoir le chemin : l'élève ne savait ni d'où il
    // venait, ni ce qu'il lui restait, et les jeux qu'il gagnait s'ouvraient
    // dans une pièce vide. La carte devient donc l'ÉCRAN D'ACCUEIL de la
    // séance : on y part, on y revient après chaque étape, et c'est là que
    // tout ce qui se gagne se voit.
    //
    // Elle se dessine dans la couche de jeu, qui occupe déjà l'écran entier —
    // le catalogue et sa colonne disparaissent d'eux-mêmes.

    /** La séance mérite-t-elle une carte ? Un exercice seul n'est pas un chemin. */
    get avecCarte() {
        // Un exercice seul n'est pas un chemin.
        if (this.steps.length <= 1) return false;
        // L'APERÇU D'UNE ÉTAPE MONTRE CETTE ÉTAPE-LÀ, et rien d'autre.
        //
        // RÉMY, 31 octobre : « quand on met role de l'étape jeu de récompense
        // et que je mets l'apercu (en mode professeur), il me montre le monde
        // avec tous les exercices et non le jeu ».
        //
        // LA CAUSE EST JUSTE EN DESSOUS, et c'est un ordre de lecture : la
        // règle « dès qu'une étape est facultative, carte obligatoire » passait
        // AVANT celle qui reconnaît un essai de professeur. Un parcours
        // contenant une récompense forçait donc la carte dans TOUS les cas,
        // aperçu compris — et plus le professeur en posait, moins il pouvait
        // les regarder.
        //
        // L'aperçu d'une étape est une demande explicite et nommée ; aucune
        // règle de navigation n'a à la recouvrir. L'aperçu du parcours ENTIER,
        // lui, garde la carte : c'est ce que l'élève verra.
        if (this.apercuDUneEtape) return false;
        // DÈS QU'UNE ÉTAPE EST FACULTATIVE, LA CARTE N'EST PLUS UN CONFORT.
        //
        // Rémy : « il faut voir et forcer la carte quand on a des exercices non
        // obligatoires qui apparaissent sur le parcours. »
        //
        // Et c'est une nécessité, pas une préférence : l'enchaînement SAUTE les
        // étapes facultatives — c'est ce qui les rend facultatives — donc la
        // carte est le seul endroit où on peut en prendre une. Sans elle, le
        // professeur les aurait posées pour rien : personne ne les verrait
        // jamais. Un jeu de récompense est dans le même cas.
        if (this.steps.some(s => s.facultatif || s.bonus)) return true;
        // Sinon, un essai de professeur et le test pas-à-pas gardent l'ancien
        // enchaînement : ils regardent des exercices, ils ne suivent pas un chemin.
        if (this.essai || this.allowStepNavigation) return false;
        return true;
    }

    /**
     * LA DERNIÈRE DE LA LISTE N'EST PAS LA DERNIÈRE À FAIRE.
     *
     * Rémy, 1er décembre, sur « Ouvrir toutes les étapes » : « ca voulait dire
     * autoriser tous les exercices du parcours ». Les étapes ouvertes, un
     * élève prend celle qu'il veut — la troisième d'abord, par exemple. Or le
     * meneur avance d'UN CRAN après chaque étape validée : parti de la
     * troisième sur trois, il tombait hors de la liste, lisait « c'était la
     * dernière » et proposait « Voir mon bilan » à un élève à qui il restait
     * deux étapes. MESURÉ dans deux navigateurs (tools/toutOuvrir.mjs) avant
     * la correction : « Voir mon bilan », puis le bilan.
     *
     * Le même défaut dormait dans les séances à ordre libre depuis toujours ;
     * il ne se voyait pas parce que la carte, elle, compte ce qui reste
     * (prochaineObligatoire) et que presque personne ne commence par la fin.
     *
     * DONC : quand l'étape suivante n'existe pas ou est déjà faite, et qu'il
     * en reste une obligatoire, c'est elle la suivante.
     *
     * ON NE LE FAIT QUE SI L'ORDRE A ÉTÉ LIBRE pendant cette séance — et l'on
     * s'en SOUVIENT (ordreLibreVu, posé au lancement de chaque étape) plutôt
     * que de le redemander à l'instant : le professeur ouvre dix minutes
     * avant la sonnerie, l'élève lance la dernière étape, la fenêtre se
     * referme pendant qu'il travaille. À la validation l'ordre n'est plus
     * libre, et l'élève se retrouverait devant le même « Voir mon bilan ».
     *
     * ET JAMAIS DANS UNE SÉANCE EN ORDRE IMPOSÉ : en évaluation, une étape
     * ratée fait avancer quand même (allowRetryStep à faux). Y revenir
     * d'office après la dernière la ferait repasser, ce que ce réglage
     * existe pour interdire.
     */
    revenirSurCeQuiReste() {
        if (!this.ordreLibreVu && !ordreLibreMaintenant(this.policy)) return;
        const faites = this.etapesFaites();
        const visee = this.steps[this.index];
        if (visee && !faites.has(visee.stepId)) return;
        const reste = prochaineObligatoire(this.steps, faites);
        if (reste !== -1) this.index = reste;
    }

    /** Ce qui est fait : la mémoire de la séance ET celle du parcours assigné. */
    etapesFaites() {
        const assigne = this.isStudentPath ? state.studentPath : null;
        return new Set([...this.faites, ...((assigne && assigne.completed) || [])]);
    }

    async showPathMap() {
        // UN ENVOI ARRIVÉ AVANT QU'IL OUVRE SA SÉANCE se suit dès la carte :
        // l'événement `seance_distante` était passé quand personne n'écoutait.
        if (this.suivreLEnvoi()) return;
        this.teardownStep();
        this.step = null;
        this.stopTimer();
        state.activeExo = null;
        reglerCalculatrice(null);
        reglerBrouillon(null);

        const [carte, fete] = await Promise.all([
            import('../ui/pathView.js'), import('../ui/ouverture.js')
        ]);
        const assigne = this.isStudentPath ? state.studentPath : null;
        const faites = this.etapesFaites();
        const etat = etatRecompenses(this.path, {
            completed: [...faites],
            resultats: assigne ? assigne.resultats : null
        });
        const parJeu = new Map(etat.jeux.map(j => [j.stepId, j]));
        const prochaine = prochaineObligatoire(this.steps, faites);
        const fini = prochaine === -1;

        // CE QU'IL Y A À FÊTER. La carte reprend l'ouverture en attente — le
        // morceau de route qui vient de s'ouvrir — et les jeux gagnés depuis
        // le dernier coup d'œil. C'est ici, et pas dans l'onglet « Parcours »,
        // que l'élève regarde : la fête doit se jouer là.
        const aFeter = fete.prendreOuverture();
        const iFeter = aFeter ? this.steps.findIndex(s => s.stepId === aFeter) : -1;
        const ouverture = (iFeter >= 0 && faites.has(aFeter)) ? iFeter : undefined;
        const gagnes = new Set(fete.recompensesNouvelles(
            new Set(etat.jeux.filter(j => j.ouvert).map(j => j.stepId))));

        const titreEl = document.getElementById('game-title');
        if (titreEl) titreEl.textContent = this.path.name || 'Mon parcours';
        this.majProgressionCarte(faites);

        const ecran = document.createElement('div');
        ecran.className = 'run-carte';
        const travailCarte = this.travailCompte(faites);
        const restantes = travailCarte.length
            - travailCarte.filter(s => faites.has(s.stepId)).length;
        const legende = fini
            ? 'Toutes les étapes sont faites. Il ne reste qu\'à voir ton bilan.'
            : (ordreLibreMaintenant(this.policy)
                // DEUX FAÇONS D'ÊTRE LIBRE, DEUX PHRASES : la séance qui le veut
                // depuis le début, et le professeur qui vient de tout ouvrir —
                // l'élève doit savoir que c'est LUI qui a ouvert, et que cela
                // se refermera.
                ? (toutOuvert() && !this.policy.ordreLibre
                    ? 'Ton professeur a ouvert toutes les étapes : choisis celle que tu veux.'
                    : 'Choisis l\'étape que tu veux faire : l\'ordre est libre.')
                // LE POINT NE SE POSE PAS SUR UN TITRE QUI EN A DÉJÀ UN.
                // « Prochaine étape : Segment, Droite ou Demi-droite ?. » —
                // vu à l'écran d'un élève. Un titre d'exercice finit souvent
                // par un point d'interrogation ; le point de la phrase vient
                // alors s'y coller.
                : `Prochaine étape : ${this.steps[prochaine].title}`
                    .replace(/([^.!?…])$/, '$1.'));
        // AU DÉPART, LA RÈGLE DE LA SÉANCE. Elle décide de tout — combien
        // d'essais, s'il y a des aides, si cela compte — et c'est la seule
        // chose qu'on ne devrait jamais apprendre en cours de route. Ensuite
        // on ne la répète pas : l'élève sait où il a mis les pieds.
        const regle = faites.size ? '' : `<p class="run-carte-regle">${escapeHtml(describePolicy(this.policy))}</p>`;
        // LE NOM DE LA SÉANCE N'EST PAS ÉCRIT TROIS FOIS.
        //
        // Rémy, capture de l'écran d'accueil d'un élève : le fil de la séance
        // le porte en haut de la fenêtre, l'en-tête du jeu le porte en gros
        // juste dessous (`#game-title`, posé quatre lignes plus haut à partir
        // de la MÊME valeur), et la carte le reposait une troisième fois, en
        // violet, à deux cents pixels de là. Sur une séance dont le nom fait
        // deux lignes, c'était six lignes de titre avant la première étape.
        //
        // C'est la copie de la carte qu'on retire : les deux autres existent
        // sur tous les écrans du jeu, celle-ci sur celui-ci seulement.
        ecran.innerHTML = `
            <div class="run-carte-tete">
                <p class="run-carte-sous">${escapeHtml(legende)}</p>
                ${regle}
            </div>
            <div class="run-carte-scene"></div>`;
        // L'habillage se change en cours de séance : chemin d'étapes, carte des
        // mondes ou liste. C'est le même réglage que dans « Mon Parcours » —
        // et il n'apparaît QUE si la séance laisse le choix. Voir
        // `presentationImposee` dans ui/pathView.js.
        const boutonsDHabillage = carte.barreDeStyles(() => this.showPathMap(), this.policy);
        if (boutonsDHabillage) ecran.querySelector('.run-carte-tete').appendChild(boutonsDHabillage);

        const rendu = carte.construireCarte(this.steps, {
            style: carte.styleDeLaSeance(this.policy),
            decor: carte.decorDeLaSeance(this.policy),
            doneIds: faites,
            currentIndex: prochaine,
            recompenses: parJeu,
            seuilRecompense: etat.seuil,
            ordreLibre: ordreLibreMaintenant(this.policy),
            ouverture,
            gagnes,
            onNodeClick: (i, statut) => {
                if (statut === 'locked' || statut === 'cadeau-ferme') return;
                this.index = i;
                this.runStep();
            }
        });
        ecran.querySelector('.run-carte-scene').appendChild(rendu);

        // LE BOUTON QUI DONNE LE DÉPART — et qui n'enlève rien aux pastilles :
        // « on peut appuyer sur le bouton c'est parti OU sur le premier
        // élément ». Les deux mènent au même endroit, et c'est très bien : un
        // élève cherche le bouton, un autre tape sur la carte.
        const bouton = document.createElement('button');
        bouton.id = 'btn-run-carte';
        bouton.className = 'btn-toggle active run-screen-btn';
        bouton.textContent = fini ? (this.sansBilan ? 'Terminer' : 'Voir mon bilan')
            : (faites.size ? 'Continuer' : 'C\'est parti !');
        bouton.onclick = () => {
            if (fini) return this.finish();
            this.index = prochaine;
            this.runStep();
        };
        ecran.appendChild(bouton);

        this.canvas.innerHTML = '';
        this.canvas.appendChild(ecran);

        // ON AMÈNE LE REGARD OÙ ÇA SE PASSE. Un parcours de douze étapes ne
        // tient pas sur un écran : la carte s'ouvrait en haut, et l'étape en
        // cours — ou le jeu qui vient d'être gagné — se trouvait hors champ.
        requestAnimationFrame(() => {
            const vise = rendu.querySelector('.world-node--gagne, .world-node--current')
                || rendu.querySelector('.path-timeline-step--cadeau, .card--current');
            if (vise && vise.scrollIntoView) vise.scrollIntoView({ block: 'center' });
        });

        if (ouverture !== undefined || gagnes.size) {
            // Après la mise en page : un sentier n'a de longueur qu'une fois posé.
            requestAnimationFrame(() => requestAnimationFrame(() => {
                fete.ouvrirLaRoute(rendu, rendu.__ouvertureRang, rendu.__sentierDefinitif);
            }));
        }
    }

    /**
     * LE TRAVAIL, C'EST-À-DIRE CE QUI COMPTE DANS « 3 / 5 ÉTAPES ».
     *
     * Les obligatoires, toujours. Les non obligatoires, seulement si l'élève
     * les a faites : les compter d'avance donnerait une barre qui n'atteint
     * jamais le bout pour quelqu'un qui a pourtant tout ce qu'on lui demandait,
     * et les effacer une fois faites lui volerait son travail.
     */
    travailCompte(faites) {
        return etapesDeTravail(this.steps, faites);
    }

    /** L'en-tête compte les ÉTAPES tant qu'aucune question n'est posée. */
    majProgressionCarte(faites) {
        const travail = this.travailCompte(faites);
        const faits = travail.filter(s => faites.has(s.stepId)).length;
        const bar = document.getElementById('game-progress-bar');
        const txt = document.getElementById('game-progress-text');
        if (bar) bar.style.width = `${travail.length ? (faits / travail.length) * 100 : 0}%`;
        if (txt) txt.textContent = `${faits} / ${travail.length} étapes`;
    }

    // --- Étapes -------------------------------------------------------------

    async runStep() {
        this.teardownStep();

        if (!this.coup && this.index >= this.steps.length) return this.finish();

        // LE COUP DE MAIN PASSE DEVANT (remarque 254) : trois questions plus
        // faciles, puis l'étape ratée revient à sa place — l'index n'a pas bougé.
        const step = this.coup ? this.coup.step : this.steps[this.index];

        // On retient que l'ordre a été libre au moins une fois : voir
        // revenirSurCeQuiReste, qui en a besoin quand la fenêtre se referme
        // pendant que l'élève travaille.
        if (ordreLibreMaintenant(this.policy)) this.ordreLibreVu = true;

        // LA FENÊTRE D'UN MOT NE SURVIT PAS À L'ÉTAPE QU'ELLE SURMONTAIT.
        this.effacerLeMot();

        // UN MESSAGE N'EST PAS UN EXERCICE : on le peint et l'on s'arrête là.
        //
        // ON SORT AVANT TOUT LE RESTE, et c'est délibéré : ce qui suit monte un
        // moteur, un chronomètre, une graine, une pastille de score et un titre
        // d'exercice. Un mot à lire n'a besoin d'aucun des cinq, et chacun
        // chercherait `step.exercise`, qui vaut `null` ici.
        if (estUnMessage(step)) {
            // ── EN FENÊTRE PAR-DESSUS L'EXERCICE QUI SUIT ─────────────────
            //
            // RÉMY : « je le voyais plus comme une popup et il faut que l'élève
            // appuie sur un bouton pour poursuivre ».
            //
            // CE QUE CELA CHANGE DE L'ANCIEN ÉCRAN PLEIN : l'exercice est DÉJÀ
            // MONTÉ derrière. On ferme la fenêtre, on y est. L'écran plein,
            // lui, n'était qu'une porte — « J'ai compris » lançait seulement le
            // chargement de la suite, et le mot disparaissait avant l'exercice
            // qu'il expliquait.
            //
            // SAUF S'IL N'Y A RIEN DERRIÈRE : un mot en dernière position n'a
            // aucun exercice à surmonter. Il garde son écran — c'est le mot de
            // la fin, et un mot de la fin se lit.
            const suivante = this.etapeApres(this.index);
            if (suivante && !estUnMessage(suivante)) {
                this.step = null;
                this.noterLeMotLu(step);
                this.motEnAttente = step;
                this.index = this.steps.indexOf(suivante);
                return this.runStep();
            }
            this.step = step;
            return this.showMessage(step);
        }

        this.step = step;
        this.stepStartedAt = Date.now();
        this.itemsResolved = new Set();
        this.itemsSolved = new Set();
        // CELLES QU'IL A EUES DU PREMIER COUP, et c'est une autre chose que
        // `itemsSolved` — voir `showStepResult`.
        this.itemsPremierCoup = new Set();
        // CELLES QU'IL A TROUVÉES QUAND IL NE RESTAIT QU'UNE CARTE : justes,
        // mais hors du seuil — et l'écran de fin doit dire pourquoi.
        this.itemsParElimination = new Set();
        this.autonomousCounter = 0;
        // OÙ SONT TOMBÉES LES QUESTIONS RATÉES : le coup de main part de là.
        if (!this.coup) this.placesRatees = [];

        // L'ÉTAPE QU'IL AVAIT QUITTÉE REPREND OÙ IL EN ÉTAIT.
        //
        // Balayage de décembre (docs/audit-2026-12.md, ligne C1) : « 3 / 6 »,
        // la croix, et l'étape revenait à « 0 / 6 » ; même chose après un
        // rechargement. Le journal savait tout — voir core/repriseEtape.js.
        //
        // EN ENTRAÎNEMENT, DANS UNE SÉANCE : c'est là que l'étape de vingt
        // questions se perd. Une INTERROGATION ne se reprend pas ainsi : sa
        // note se calcule sur le run, et une copie reprise dans un autre run
        // compterait à zéro ce qui a été fait dans le premier.
        this.reprise = (!this.sansTrace && this.isStudentPath && !isEvaluation(this.policy)
            && !step.bonus && !estUnMessage(step) && this.path && this.path.id)
            ? repriseDeLEtape(journal.all(), this.path.id, step.stepId,
                { maxTries: this.policy.maxAttemptsPerItem, nbItems: step.nbItems })
            : null;
        if (this.reprise) {
            this.reprise.resolues.forEach(k => this.itemsResolved.add(k));
            this.reprise.justes.forEach(k => this.itemsSolved.add(k));
            this.reprise.premierCoup.forEach(k => this.itemsPremierCoup.add(k));
            this.reprise.parElimination.forEach(k => this.itemsParElimination.add(k));
        }
        // L'ÉTAPE EST-ELLE DÉJÀ JOUÉE ? Voir `onAttempt` : le drapeau se pose
        // dès la question décisive, la conclusion s'affiche une seconde et
        // demie plus tard, et entre les deux plus rien ne compte.
        this.etapeClose = false;

        // LE TITRE NE DIT PLUS L'ÉTAPE : LE FIL LE DIT DÉJÀ, ET MIEUX.
        //
        // Mesuré sur un téléphone, première question d'une séance de trois :
        // l'élève lit TROIS nombres dans les quarante-cinq pixels du haut —
        // « Étape 1 sur 3 » (le fil), « Additions Mystères (1/3) » (ici) et
        // « 0 / 4 » (la pastille). Les deux premiers disent la MÊME chose dans
        // deux écritures différentes ; le troisième en dit une autre, dans la
        // même écriture que le deuxième. De quoi croire que « 1/3 » et « 0/4 »
        // comptent la même sorte de chose.
        //
        // Le fil s'affiche exactement quand ce suffixe s'affichait — dès deux
        // étapes (voir `majFilSeance`) —, il l'écrit en toutes lettres, et il
        // le dessine en cases. Le suffixe est un reste d'avant le fil.
        //
        // ET LES DEUX POUVAIENT SE CONTREDIRE : le fil compte les étapes du RUN
        // tel que le serveur les projette, le suffixe comptait les étapes de la
        // liste brute. Un parcours à étape bonus les aurait fait diverger.
        const titleEl = document.getElementById('game-title');
        if (titleEl) titleEl.textContent = step.title;

        state.activeExo = step.exercise;

        // ON DIT AU SERVEUR SUR QUOI IL EST, AVANT QU'IL AIT RÉPONDU.
        //
        // C'est l'événement qui manquait — voir `STEP_STARTED` dans
        // core/journal.js. Il part comme les autres : `journal_appended`
        // déclenche la poussée quatre secondes plus tard, et le direct du
        // professeur le relit dans les dix qui suivent.
        //
        // PAS EN ESSAI. Le professeur qui regarde l'exercice d'un élève depuis
        // sa propre fenêtre ne doit pas apparaître dans son propre direct —
        // c'est la même règle que pour `run_started` juste au-dessus.
        if (!this.sansTrace) journal.emit(EventTypes.STEP_STARTED, {
            runId: this.runId,
            pathId: this.path && this.path.id,
            pathName: this.path && this.path.name,
            stepId: step.stepId,
            // L'IDENTIFIANT, PAS L'OBJET. `step.exercise` est l'exercice
            // HYDRATÉ (voir `hydratePath`) ; `step.exerciseId` est son nom.
            // MESURÉ avec l'objet : le direct affichait « [object Object] »
            // à la place du titre, et le bouton du professeur ouvrait le vide.
            // Les autres événements du journal écrivent l'identifiant ; le
            // serveur le range tel quel et le professeur le relit tel quel.
            exerciseId: step.exerciseId || (step.exercise && step.exercise.id) || '',
            // LE MÊME DRAPEAU QUE `run_started`, ET LU AU MÊME ENDROIT.
            // J'avais écrit `this.bacASable`, qui n'existe pas : toujours
            // faux, donc une partie du bac à sable serait passée pour du
            // travail de séance dans le direct — précisément ce que le
            // commentaire de `run_started` dit d'éviter.
            bac: !!(this.path && this.path.bac),
            // UNE REPRISE SE CHAÎNE : la prochaine relira aussi ce morceau-ci.
            ...(this.reprise ? { reprise: this.reprise.resolues.length } : {})
        });

        // LE MOT QUI PRÉCÈDE, S'IL Y EN AVAIT UN. Sa fenêtre est posée AVANT
        // le plateau et non dedans : chaque jeu vide `#game-board` en se
        // montant, et elle y disparaîtrait au premier dessin.
        if (this.motEnAttente) {
            const mot = this.motEnAttente;
            this.motEnAttente = null;
            this.montrerLeMot(mot);
        }

        // LA RÉCOMPENSE SE PRÉSENTE AVANT QU'ON JOUE, et par-dessus le jeu
        // déjà monté — la forme que Rémy avait demandée pour les mots : « je le
        // voyais plus comme une popup et il faut que l'élève appuie sur un
        // bouton pour poursuivre ». On ferme, on y est.
        if (estRecompense(step)) this.montrerLaRecompense(step);

        this.majBoutonPasser(step);
        // La calculatrice n'est offerte que là où l'exercice le dit, et une
        // fenêtre ouverte à l'étape d'avant se referme si la suivante ne
        // l'autorise pas.
        // TROIS PORTES, ET C'EST LE NOYAU QUI TRANCHE — voir
        // `calculatricePermise`. Le direct l'emporte sur le réglage de l'étape,
        // qui l'emporte sur le catalogue.
        reglerCalculatrice(step.exercise, {
            params: step.params,
            accordee: calculatriceAccordee(step.exercise && step.exercise.id)
        });
        // ET LE BROUILLON, QUI N'A QU'UNE PORTE : le catalogue. Il n'y a rien à
        // accorder depuis Le direct — le professeur ne le voit pas, c'est son
        // arbitrage, et un outil invisible ne se pilote pas.
        reglerBrouillon(step.exercise);
        this.updateProgress();
        this.updateStepNavigation();

        // Mode apprentissage : on découvre la notion AVANT de jouer — rappel
        // de cours et démonstration du robot proposés à chaque étape. Le
        // chronomètre n'est pas encore lancé : une leçon ne se lit pas contre
        // la montre.
        if (isApprentissage(this.policy) && !this._skipIntro && !this.coup) {
            this.showLearningIntro(step);
            return;
        }
        this._skipIntro = false;

        this.startTimer(
            step.timeLimit || step.params.timeLimit || null,
            step.timerScope || 'etape'
        );

        const activity = getActivity(step.exercise.activityId);
        if (!activity) {
            this.ecranBrique('activité', step.exercise.activityId);
            return;
        }

        const mod = await activity.load();

        if (activity.supports.autonomous) {
            // Jeu autonome : il gère son contenu, mais ses tentatives passent
            // par state.recordAttempt et arrivent donc dans onAttempt().
            state.attemptContext = {
                runId: this.runId, stepId: step.stepId,
                exerciseId: step.exercise.id, exerciseTitle: step.exercise.title,
                activityId: activity.id, startedAt: Date.now(),
                // UN JEU AUTONOME A LE DROIT DE SAVOIR QU'ON L'ÉVALUE.
                // Rémy, sur la multiplication posée : « quand on est en mode
                // interrogation, si c'est faux on ne compte pas le point et on
                // passe à la suivante ». En entraînement on corrige sur place
                // et l'on continue la même opération ; en évaluation, une
                // opération ratée est ratée. Le jeu ne peut pas en décider
                // seul : c'est le régime de la séance qui tranche.
                evaluation: isEvaluation(this.policy)
            };
            const fn = mod[activity.legacyExport] || Object.values(mod).find(v => typeof v === 'function');
            this.canvas.innerHTML = '';
            // ET ON NE LUI ANNONCE PAS UN BUT QU'IL N'A PAS : une étape sans
            // fin ne lui passe aucun `nbQuestions`, le jeu garde le sien.
            // LA GRAINE DU JEU, POUR QUE LE PROFESSEUR PUISSE VOIR LA MÊME
            // GRILLE. Rémy : « on ne peut jamais vraiment voir l'écran de
            // l'élève, juste son exercice, car c'est créé de façon aléatoire. »
            //
            // Une question générée porte sa graine depuis toujours
            // (`item.seed`) ; un jeu autonome, non — il appelle `makeRng(...)`
            // avec ce qu'il trouve dans ses réglages, et il n'y trouvait rien :
            // `makeRng(undefined)` tire une graine au hasard, que personne ne
            // sait plus. Le patchwork de l'élève n'était donc reproductible par
            // personne, pas même par lui.
            //
            // ON LA LUI DONNE DONC, SOUS SES DEUX NOMS. Cinquante-cinq jeux
            // lisent `params.seed` et une poignée `params.graine` — les deux
            // orthographes ont cours dans le dépôt, et renommer cinquante-cinq
            // fichiers pour ce seul besoin serait une réécriture au lieu d'une
            // réparation. On pose les deux ; chaque jeu prend celle qu'il
            // connaît.
            //
            // ET SI L'ÉTAPE EN IMPOSE UNE, C'EST ELLE. C'est par là que le
            // professeur ouvre la grille de son élève : `forceSeed` portait
            // déjà les questions générées, il porte maintenant les jeux.
            const graineDuJeu = step.forceSeed
                || step.params.seed || step.params.graine || shortId(8);
            const jeu = fn ? fn(this.canvas, false, {
                ...step.params,
                seed: graineDuJeu, graine: graineDuJeu,
                nbQuestions: step.sansFin ? null : step.nbItems
            }) : null;
            // CE QU'IL A SOUS LES YEUX : l'exercice et la graine. Pas de texte
            // de question — un jeu n'en a pas, il a une grille —, et le direct
            // le dira ainsi plutôt que d'inventer un énoncé.
            // `essai` VEUT DIRE « RIEN NE S'ENREGISTRE », ET LE RELEVÉ EST UNE
            // TRACE. C'est par ce mode que le professeur ouvre l'exercice de son
            // élève ; sans cette garde, son propre écran écraserait celui qu'il
            // regarde — et dans un navigateur où les deux rôles coexistent
            // (`boutEnBout` en monte un exprès), il le remplacerait chez le
            // serveur.
            if (!this.sansTrace) direQuOnVoit({
                exerciseId: step.exercise.id, graine: graineDuJeu,
                etape: step.exercise.title, fait: null, total: null,
                // ET SES RÉGLAGES — ceux que le jeu vient de recevoir, pas ceux
                // qu'on devinerait. Rémy : « le même exercice avec les mêmes
                // paramètres que l'élève ».
                reglages: step.params
            });
            // On GARDE l'instance. Le gestionnaire fabriqué ici se contentait
            // de vider l'écran, et l'instance était jetée : ces jeux ouvrent
            // leurs propres `setInterval`, qui continuaient donc de tourner
            // après la sortie — la course rafraîchissait un tableau de bord
            // effacé, une erreur par seconde jusqu'au rechargement de la page.
            this.handle = {
                jeu,
                // Le saut d'auteur passe par le jeu lui-même : sans ce relais,
                // il ne touchait que le compteur et l'écran ne bougeait pas.
                // Le retour en arrière suit le même chemin — un jeu à niveaux
                // sait très bien revenir au précédent, encore fallait-il le
                // lui demander.
                showNext: () => (jeu && typeof jeu.showNext === 'function') ? jeu.showNext() : false,
                showPrevious: () => (jeu && typeof jeu.showPrevious === 'function') ? jeu.showPrevious() : false,
                // ET LES ÉTAPES INTERNES, qui manquaient au relais. Un jeu qui
                // mène ses propres étapes — l'organigramme et ses onze — peut
                // les offrir au saut d'auteur ; sans ces deux lignes, le
                // gestionnaire les cachait au meneur, et le bouton retombait
                // sur `showNext()`, c'est-à-dire sur « recommence l'exercice ».
                // Rémy : « pour les exercices à étapes, cela ne fonctionne pas. »
                sauterEtape: () => (jeu && typeof jeu.sauterEtape === 'function') ? jeu.sauterEtape() : false,
                revenirEtape: () => (jeu && typeof jeu.revenirEtape === 'function') ? jeu.revenirEtape() : false,
                // ET LE PLAN DE CES ÉTAPES, pour qu'on puisse les VOIR : voir
                // `planEtapes` sur le meneur, juste en dessous.
                planEtapes: () => (jeu && typeof jeu.planEtapes === 'function') ? jeu.planEtapes() : null,
                destroy: () => {
                    if (jeu && typeof jeu.destroy === 'function') jeu.destroy();
                    else if (jeu && typeof jeu.pause === 'function') jeu.pause();
                    this.canvas.innerHTML = '';
                }
            };
            return;
        }

        const generator = getGenerator(step.exercise.generatorId);
        if (!generator) {
            this.ecranBrique('générateur', step.exercise.generatorId);
            return;
        }

        this.session = new ItemSession({
            generator,
            params: step.params,
            policy: this.policy,
            sansTrace: this.sansTrace,
            exercise: step.exercise,
            runId: this.runId,
            stepId: step.stepId,
            forceSeed: step.forceSeed || null,
            rejeu: step.rejeu || null,
            preferredKind: activity.accepts[0],
            // REPRISE : la série continue au rang où l'élève l'avait laissée
            // (un générateur à marches ne repart pas de la première).
            depuis: this.reprise ? this.reprise.resolues.length : 0,
            // COMBIEN DE QUESTIONS COMPTE L'ÉTAPE. La session ne le savait
            // pas : c'est le Runner qui arrête l'étape. Une activité qui
            // change de forme en cours de route — le QCM qui passe au pavé à
            // la moitié — a besoin de savoir où est la moitié.
            nbItems: step.nbItems
        });

        // SANS TRACE, C'EST LA SESSION QUI PRÉVIENT (remarque 254) : une boîte à
        // jeux compte ses questions sans rien écrire. PAS L'ESSAI du professeur
        // qui regarde l'écran d'un élève : lui n'a pas de fin à atteindre.
        if (this.sansTrace && !this.essai) this.session.on('reponse', (p) => this.onAttempt(p));

        // Le compteur suit toute nouvelle question, d'où qu'elle vienne :
        // réponse de l'élève, saut du professeur, retour en arrière.
        //
        // ET C'EST LE MOMENT OÙ L'ON DIT CE QU'ON VOIT. Ici, et pas dans
        // `submit` : le professeur regarde l'élève qui n'a pas encore répondu —
        // c'est même exactement celui-là qu'il regarde. Un relevé écrit à la
        // réponse arriverait toujours une question trop tard.
        this.session.on('item', (item) => {
            this.updateStepNavigation();
            if (this.sansTrace) return;   // un essai, une boîte : pas de trace
            direQuOnVoit({
                exerciseId: step.exercise.id,
                graine: item && item.seed,
                question: item && item.prompt ? enonceCourt(item) : null,
                etape: step.exercise.title,
                fait: this.itemsResolved.size,
                total: step.sansTotal ? null : step.nbItems,
                // LA GRAINE NE REJOUE UNE QUESTION QU'À RÉGLAGES ÉGAUX : le
                // générateur lit les deux, et changer un palier change les
                // nombres tirés. Sans cette ligne, le professeur pouvait ouvrir
                // un écran qui RESSEMBLE au sien sans être le sien.
                reglages: step.params
            });
        });

        // L'ÉNONCÉ SE RÈGLE SUR SA LONGUEUR — voir `ui/enonce.js`, qui range les
        // questions en quatre paliers : « la question doit dominer, pas régner ».
        //
        // L'OBSERVATEUR ÉTAIT POSÉ DANS `games/engine.js`, ET LÀ SEULEMENT. Or un
        // exercice sur deux n'est pas un « jeu » mais une ACTIVITÉ — un QCM, un
        // pavé numérique, une activité à choix —, et celles-là montaient par ici
        // sans jamais croiser l'observateur. MESURÉ sur quatre exercices à
        // figure : palier attendu `--long` ou `--moyen`, palier posé : aucun.
        // Rémy : « sur téléphone le texte est gros le schéma minuscule ».
        //
        // L'appel est posé ICI plutôt que dans chaque activité, pour la raison
        // qu'`enonce.js` écrit lui-même : `.game-question` est écrite par une
        // trentaine d'endroits, et les appeler un par un, c'est en oublier un
        // aujourd'hui et trois demain. C'est d'ailleurs exactement ce qui vient
        // d'arriver. `surveillerEnonces` ne s'installe qu'une fois par racine :
        // l'appeler à chaque question ne coûte rien.
        surveillerEnonces(this.canvas);
        // LES SOLIDES QUI TOURNENT (`ui/solides3d.js`), pour la même raison : un
        // `<svg data-solide3d>` peut naître dans n'importe quelle activité.
        surveillerSolides(this.canvas);

        this.handle = mod.mount(this.canvas, this.session, activity.mountOptions || {});
        // La session n'existe qu'ici : c'est seulement maintenant qu'on sait
        // si la navigation question par question est possible.
        this.updateStepNavigation();
    }

    /**
     * Écran d'accueil d'une étape en mode apprentissage : la leçon (rappels de
     * cours des compétences travaillées), la consigne, et le choix — regarder
     * d'abord le robot faire, ou se lancer tout de suite.
     */
    /**
     * Brique manquante : écran d'impasse, transformé en écran d'action.
     *
     * Ce message ne signifie presque jamais que l'exercice est cassé : il
     * signifie que le navigateur a gardé un ancien module en cache alors que
     * le catalogue, lui, est à jour. L'élève ne peut pas deviner ça — et
     * « recharger » ne suffit pas toujours, il faut vider le cache. Le bouton
     * le fait.
     */
    ecranBrique(genre, id) {
        this.canvas.innerHTML = `
            <div class="run-screen">
                <div class="run-screen-icon">🧩</div>
                <p class="run-screen-text">${genre === 'activité' ? 'Activité' : 'Générateur'}
                    « ${escapeHtml(id)} » introuvable.</p>
                <p class="run-screen-sub">C'est presque toujours une version en cache :
                    l'application a été mise à jour, mais ton navigateur garde un ancien morceau.</p>
                <button type="button" class="btn-toggle active run-screen-btn" data-vider-cache>Mettre à jour et recharger</button>
            </div>`;
        const btn = this.canvas.querySelector('[data-vider-cache]');
        if (btn) btn.onclick = async () => {
            btn.disabled = true;
            btn.textContent = 'Mise à jour…';
            try {
                if (self.caches) {
                    const cles = await caches.keys();
                    await Promise.all(cles.map(k => caches.delete(k)));
                }
                if (navigator.serviceWorker) {
                    const rs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(rs.map(r => r.unregister()));
                }
            } catch { /* rien à vider : on recharge quand même */ }
            location.reload();
        };
    }

    /**
     * L'ÉCRAN D'ACCUEIL DU MODE APPRENTISSAGE — refait le 20 octobre.
     *
     * ─────────────────────────────────────────────────────────────────────
     *
     * RÉMY : « pour le mode apprentissage pour les exercices, c'est tellement
     * long, même pour moi, je n'ai pas envie de lire cela. Il faut faire plus
     * court, plus simple, un exemple, pas si serré, proposer un exemple
     * facultatif animé (avec le robot par exemple) ».
     *
     * CE QU'IL AVAIT SOUS LES YEUX : la consigne ENTIÈRE du catalogue en un
     * seul paragraphe justifié — celle du « Détour par le Nombre Rond » fait
     * 95 mots —, puis jusqu'à deux leçons dépliées par-dessus. Un enfant de
     * onze ans devant ce mur appuie sur « C'est parti » sans rien lire, et
     * l'écran qui existait pour l'aider lui aura seulement coûté trois
     * secondes.
     *
     * QUATRE CHANGEMENTS, UN PAR DEMANDE :
     *
     *   · PLUS COURT — on ne montre que l'ESSENTIEL, c'est-à-dire la première
     *     phrase (`decouperConsigne`, déjà employée par le panneau d'aide). Le
     *     reste ne disparaît pas : il passe sous « Tout ce qu'il faut
     *     savoir », replié. Ce qui est caché est à un clic, ce qui est écrit
     *     se lit.
     *   · UN EXEMPLE — une vraie question de l'exercice, engendrée comme
     *     l'exercice l'engendrerait, et SANS SA RÉPONSE : on dévoile étape par
     *     étape. Un exemple entièrement affiché est une correction ; on la
     *     lit, on ne la cherche pas.
     *   · PAS SI SERRÉ — la mise en page est en CSS (`.learn-essentiel`) :
     *     colonne bornée, interligne large, et surtout PLUS DE JUSTIFICATION,
     *     qui creusait des rivières de blanc au milieu des lignes.
     *   · L'EXEMPLE ANIMÉ RESTE FACULTATIF — le bouton du robot existait, mais
     *     sous le mur : personne ne descendait jusqu'à lui. Il est maintenant
     *     dans la boîte de l'exemple, là où l'on se pose justement la question
     *     « et si je le voyais faire ? ».
     */
    showLearningIntro(step) {
        const exo = step.exercise;
        // LA COMPÉTENCE ENTIÈRE, ET NON SA SEULE PHRASE : c'est elle qui porte
        // le croquis des transformations, que `ui/leconHtml.js` dessine. Le
        // doublon se juge toujours sur la phrase — deux compétences qui
        // partagent leur leçon ne la montrent pas deux fois.
        const vues = new Set();
        const lecons = [];
        for (const def of skillsOf(exo).map(id => getSkill(id))) {
            if (!def || !def.lesson || vues.has(def.lesson)) continue;
            vues.add(def.lesson);
            lecons.push(def);
            if (lecons.length === 2) break;
        }

        // UNE PHRASE, ÉCRITE POUR L'ÉLÈVE — voir `phrasePourLEleve`.
        //
        // RÉMY, devant la première version de cet écran : « tu vois tu écris
        // dix marches, etc, on s'en fiche en tant qu'élève », puis « il faut
        // vraiment vraiment être court ». On prenait la première phrase de la
        // consigne du PROFESSEUR, qui dit comment l'exercice est bâti — « Dix
        // marches. » Désormais on va chercher la consigne de PAPIER quand elle
        // existe : elle s'imprime déjà en tête de la feuille d'un élève.
        // MESURÉ sur les 236 exercices : 10 mots en médiane.
        const consigneEleve = phrasePourLEleve(exo);
        const consigne = consigneEleve
            ? `<p class="learn-essentiel">${escapeHtml(consigneEleve)}</p>` : '';
        // Et tout ce qui n'est pas montré part dans le repli, consigne du
        // professeur comprise : rien ne se perd, tout attend un clic.
        const { essentiel, details } = decouperConsigne(exo.instruction);
        const reste = (essentiel && essentiel !== consigneEleve)
            ? [essentiel, ...details] : details;
        // MISE EN PAGE, PAS UN PAVÉ — voir `ui/leconHtml.js`. Les leçons
        // rejoignent le repli : ce sont des rappels de cours, utiles à qui en
        // a besoin, et ils ne doivent pas se mettre entre l'élève et sa
        // première question.
        const blocsLecon = lecons.map(l =>
            `<div class="learn-lesson">${leconHtml(l)}</div>`).join('');
        const plus = (reste.length || blocsLecon)
            ? `<details class="learn-plus">
                   <summary>Tout ce qu'il faut savoir</summary>
                   ${reste.length ? `<ul class="learn-details">${reste
        .map(d => `<li>${escapeHtml(d)}</li>`).join('')}</ul>` : ''}
                   ${blocsLecon}
               </details>`
            : '';

        this._exemple = this._exempleDe(exo);
        this._devoiles = 0;
        this._exempleJoue = false;

        this.canvas.innerHTML = `
            <div class="run-screen run-screen--learn">
                <div class="run-screen-icon" aria-hidden="true">🌱</div>
                <h2 class="run-screen-title">${escapeHtml(step.title)}</h2>
                ${consigne}
                <div class="learn-exemple" id="learn-exemple"></div>
                ${plus}
                <div class="learn-actions">
                    <button id="btn-learn-go" class="btn-toggle active">🚀 C'est parti !</button>
                </div>
            </div>`;

        this._peindreExemple(exo);
        // ET IL SE JOUE TOUT SEUL. Rémy : « il faut vraiment vraiment être
        // court voire même mettre des schémas qui bougent ». Un exemple qui
        // attend un clic est un texte de plus ; celui-ci s'écrit sous les yeux
        // de l'élève, ligne après ligne, sans qu'il ait rien à faire.
        this._jouerLExemple(exo);
        const go = document.getElementById('btn-learn-go');
        if (go) go.onclick = () => {
            this._skipIntro = true;
            this.runStep();
        };
    }

    /**
     * L'EXEMPLE S'ÉCRIT TOUT SEUL, une ligne toutes les 1,6 seconde.
     *
     * RÉMY : « voire même mettre des schémas qui bougent ». Ce qui bouge ici
     * est l'exemple lui-même : la question, puis chaque étape, puis la
     * réponse. On n'anime pas pour décorer — on anime parce qu'un
     * raisonnement est une SUITE, et qu'une suite montrée d'un bloc redevient
     * un paragraphe.
     *
     * 1,6 SECONDE, ET NON 0,8 : il faut le temps de LIRE la ligne qui vient
     * d'arriver, pas seulement de la voir arriver.
     *
     * ON S'ARRÊTE DÈS QUE L'ÉLÈVE TOUCHE À QUELQUE CHOSE — le bouton d'étape,
     * le repli, « C'est parti ». Une animation qui continue pendant qu'on lit
     * autre chose est un bruit.
     *
     * ET ELLE NE SE JOUE PAS POUR QUI N'EN VEUT PAS : `prefers-reduced-motion`
     * laisse l'exemple au premier pas, avec son bouton. Le mouvement est un
     * confort pour la plupart et une gêne pour certains.
     */
    _jouerLExemple(exo) {
        const ex = this._exemple;
        if (!ex || this._exempleJoue) return;
        try {
            if (window.matchMedia
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        } catch (e) { /* pas de matchMedia : on joue */ }
        const pas = () => {
            // L'écran a changé sous nos pieds — l'élève a commencé, ou il est
            // reparti. On s'arrête sans rien toucher.
            if (this._exempleJoue || !document.getElementById('learn-exemple')) return;
            if (this._devoiles > ex.etapes.length) return;
            this._devoiles++;
            this._peindreExemple(exo);
            regTimeout(pas, 1600);
        };
        regTimeout(pas, 1200);
    }

    /** Une question comme celles de l'exercice, ou `null` pour un jeu de plateau. */
    _exempleDe(exo) {
        if (!peutMontrerUnExemple(exo)) return null;
        return meilleurExemple(exo, getGenerator(exo.generatorId), makeRng, 'apprentissage');
    }

    /**
     * L'EXEMPLE, DÉVOILÉ UNE ÉTAPE À LA FOIS — et le robot à côté.
     *
     * La réponse est une marche de plus, jamais la conséquence de la dernière
     * étape : sans cela, un exercice sans indice montrerait la question et sa
     * réponse ensemble, c'est-à-dire ne laisserait pas une seconde pour
     * chercher — tout ce qu'on demande à un exemple.
     */
    _peindreExemple(exo) {
        const boite = document.getElementById('learn-exemple');
        if (!boite) return;
        // LE ROBOT N'EST LÀ QUE SI LA SÉANCE LE PERMET (remarque 121 : « permets
        // ou non d'activer le robot »). Un apprentissage le permet de base ; le
        // professeur peut le retirer, et le bouton disparaît alors — un bouton
        // qui ne marcherait pas serait pire qu'un bouton absent.
        const avecRobot = robotPermis(this.policy, this.isStudentPath);
        const robot = avecRobot ? `<button type="button" id="btn-learn-watch" class="learn-btn">
            ▶ Voir le robot le faire</button>` : '';
        const ex = this._exemple;
        if (!ex) {
            // UN JEU DE PLATEAU N'A PAS DE « QUESTION » À MONTRER, il a un
            // plateau. Le robot est alors le seul exemple possible, et c'est
            // lui qu'on propose — pas une boîte vide. Sans robot, on dit quoi
            // faire à la place, plutôt que de promettre un exemple absent.
            boite.innerHTML = avecRobot
                ? `<p class="learn-exemple-mot">Celui-ci est un jeu : le mieux
                    est de regarder le robot y jouer une fois.</p>
                    <div class="learn-exemple-actions">${robot}</div>`
                : `<p class="learn-exemple-mot">Celui-ci est un jeu : lis bien la
                    consigne, puis lance-toi — c'est en jouant qu'on comprend la règle.</p>`;
        } else {
            const total = ex.etapes.length;
            const vu = this._devoiles;
            const montreReponse = vu > total;
            const libelle = vu < total
                ? (vu === 0 ? (total ? 'Montre-moi la première étape' : 'Montre-moi la réponse')
                    : `Étape suivante (${vu + 1}/${total})`)
                : 'Voir la réponse';
            boite.innerHTML = `
                <p class="learn-exemple-mot">Un exemple, comme les questions qui viennent.</p>
                <div class="learn-question">${escapeHtml(ex.question)}</div>
                ${ex.figures ? `<div class="learn-figure">${ex.figures}</div>` : ''}
                <!-- LE DESSIN DE L'ETAPE, quand elle en a un. Voir
                     etapesExemple dans core/aideExercice.js : onze generateurs
                     redessinent la figure dans un indice, et cet ecran-ci ne
                     montrait que le texte. (Pas un seul accent grave ici : il
                     fermerait le gabarit qui entoure ce commentaire.) -->
                <ol class="learn-etapes">${ex.etapes.slice(0, vu)
        .map((e, i) => `<li${i === vu - 1 ? ' class="learn-etape--neuve"' : ''}
            >${escapeHtml(e)}${(ex.dessins || [])[i]
        ? `<span class="learn-etape-figure">${(ex.dessins || [])[i]}</span>` : ''}</li>`).join('')}</ol>
                ${montreReponse ? `<div class="learn-reponse">
                    <span class="learn-reponse-etiq">Réponse</span>
                    <strong>${escapeHtml(ex.reponse)}</strong>
                    ${ex.explication ? `<p>${escapeHtml(ex.explication)}</p>` : ''}
                </div>` : ''}
                <div class="learn-exemple-actions">
                    ${montreReponse ? '' : `<button type="button" id="btn-learn-etape"
                        class="learn-btn learn-btn--fort">${libelle}</button>`}
                    ${robot}
                </div>`;
            const suivant = document.getElementById('btn-learn-etape');
            // UN CLIC ARRÊTE LE DÉFILEMENT : à partir de là, c'est l'élève qui
            // mène. Deux moteurs sur la même liste la feraient sauter de deux.
            if (suivant) suivant.onclick = () => {
                this._exempleJoue = true;
                this._devoiles++;
                this._peindreExemple(exo);
            };
        }
        // « Regarder le robot » réutilise le bouton de démonstration de
        // l'en-tête : il capture le parcours en cours et, au retour, reprend
        // cette étape sans repasser par cet écran.
        const watch = document.getElementById('btn-learn-watch');
        if (watch) watch.onclick = () => {
            this._skipIntro = true;
            const demoBtn = document.getElementById('btn-toggle-demo');
            if (demoBtn) demoBtn.click();
        };
    }

    /**
     * Appelé par state.recordAttempt pour chaque réponse, quelle que soit son
     * origine (activité moderne ou jeu autonome).
     */
    /**
     * LE COMPTE EST-IL ATTEINT ? — la seule question, posée à un seul endroit.
     *
     * Trois endroits fermaient l'étape sur le compte (la réponse, le saut du
     * professeur, le temps écoulé sur une question). Trois copies de la même
     * règle, c'est trois occasions d'en oublier une : le drapeau `sansFin`
     * aurait pu être respecté ici et ignoré là, et le bac à sable se serait
     * arrêté par le chemin qu'on n'aurait pas corrigé.
     *
     * `sansFin` : voir core/path.js. Une étape sans fin — le bac à sable — ne
     * se ferme jamais sur un compte. Ce qui l'arrête reste : le jeu qui se
     * termine, le chronomètre, l'élève qui sort.
     */
    compteAtteint() {
        if (!this.step || this.step.sansFin) return false;
        return this.itemsResolved.size >= this.step.nbItems;
    }

    onAttempt(payload) {
        if (!this.step) return;

        // UNE ÉTAPE N'EST PAS UNE QUESTION. Un chiffre posé dans une
        // multiplication est une tentative — elle compte aux statistiques et au
        // carnet d'erreurs — mais pas une question de la série : sinon le
        // compteur annonçait « 6 opérations sur 6 » alors qu'on en avait posé
        // une seule et demie. Le jeu marque ces tentatives-là, et c'est
        // l'opération finie qui fait avancer le compte.
        if (payload.partiel) return;

        // UNE ÉTAPE FINIE NE COMPTE PLUS RIEN.
        //
        // Rémy : « Quand j'ai réussi, j'ai eu en haut 4/3 entrepots… ça a
        // tendance à dépasser parfois. » Les jeux autonomes enchaînent d'
        // eux-mêmes : le Pousseur prépare l'entrepôt suivant deux secondes
        // après la victoire, et la fin d'étape, elle, est différée d'une
        // seconde et demie pour laisser lire la conclusion. Dans cet
        // entre-deux, une partie de plus se terminait et venait s'ajouter :
        // quatre entrepôts sur trois.
        //
        // LE DRAPEAU EST SUR LE RUNNER, PAS SUR LA SESSION. La première
        // version l'avait posé sur `this.session` — et une session, seuls les
        // exercices à générateur en ont : les jeux autonomes, ceux-là mêmes
        // qui posent le problème, n'en ont AUCUNE. La garde ne gardait donc
        // rien pour eux. Le compteur du haut, lui, était bien plafonné à
        // l'affichage, ce qui a caché la moitié du bug : on lisait « 3 / 3
        // entrepôts » en haut et « 4 bonnes réponses sur 4 » dans le bilan.
        // Rémy : « pas très logique ». Non.
        if (this.etapeClose) return;
        // UNE ERREUR DE MÉMOIRE NE COMPTE PAS : voir math_memory.js.
        if (payload.memoire) return;
        // IL CLIQUE AU HASARD ? Une pause de lecture, puis on continue —
        // la réponse, elle, compte comme toutes les autres (remarque 165).
        this.guetterLeHasard(payload);
        if (!payload.correct && !this.coup && Array.isArray(payload.place)) {
            (this.placesRatees = this.placesRatees || []).push(payload.place);
        }

        const key = payload.itemSeed || `auto_${this.autonomousCounter}`;
        const maxTries = this.policy.maxAttemptsPerItem;
        const resolved = payload.correct || payload.definitif || (payload.attemptIndex + 1) >= maxTries;

        if (resolved) {
            this.itemsResolved.add(key);
            if (!payload.itemSeed) this.autonomousCounter++;
            // UNE BONNE RÉPONSE TROUVÉE PAR ÉLIMINATION ferme la question
            // sans compter au seuil : il ne restait qu'une carte (voir
            // `parElimination` dans itemSession.submit ; Rémy : « ok »).
            if (payload.correct && !payload.parElimination) this.itemsSolved.add(key);
            if (payload.correct && payload.parElimination && this.itemsParElimination) this.itemsParElimination.add(key);
            // DU PREMIER COUP, OU PAS. C'est le chiffre que l'écran de fin
            // d'étape annonçait à tort — voir `showStepResult`.
            //
            // `attemptIndex` COMPTE À PARTIR DE ZÉRO : la première réponse
            // porte 0. Un jeu autonome n'en envoie pas toujours ; sans
            // numéro, on considère que c'est le premier essai, ce qui est le
            // cas de tous les jeux où une erreur termine la manche.
            const essai = Number(payload.attemptIndex);
            if (payload.correct && (!Number.isFinite(essai) || essai === 0)) {
                this.itemsPremierCoup.add(key);
            }
        }

        this.updateProgress();

        // LE NOMBRE DE QUESTIONS ARRÊTE TOUJOURS L'ÉTAPE — le chronomètre peut
        // seulement l'arrêter PLUS TÔT.
        //
        // Ce n'était pas le cas, et c'est le second visage du défaut de Rémy :
        // « quand on a fait 5 questions sur 5, la question suivante s'affiche ».
        // Une étape qui portait un chronomètre à l'échelle de l'étape — la
        // portée par DÉFAUT, celle qu'on obtient en tapant simplement une durée
        // dans le constructeur — laissait le compte de côté et attendait
        // l'expiration du temps. Mesuré sur trois questions et quarante
        // secondes : les questions 4, 5 et 6 sont posées et répondues pendant
        // que l'en-tête affiche « 3 / 3 questions », parce que l'affichage,
        // lui, est plafonné. Ce n'est pas un clignotement de trois dixièmes de
        // seconde : c'est sans fin, jusqu'à ce que le temps tombe.
        //
        // LE COMPTE EST UNE PROMESSE. L'écran annonce « 3 questions » ; en
        // poser six est un mensonge, et l'élève rapide n'a aucune raison
        // d'attendre devant une septième qui ne compte plus. Un exercice « le
        // plus possible en deux minutes » se dit autrement, et il se dit déjà :
        // l'étape porte alors `sansTotal`, et l'en-tête n'annonce aucun total.
        //
        // Le chronomètre garde ce qui lui revient : il coupe quand le temps est
        // écoulé, avant le compte (`runTimerCycle` appelle `endStep`).
        if (this.compteAtteint()) {
            // ON FERME LA SESSION TOUT DE SUITE, la conclusion s'affiche après.
            //
            // Le délai laisse à l'élève le temps de lire la correction de la
            // dernière question. L'activité, elle, enchaînait dès qu'il l'avait
            // fermée : une question de trop apparaissait, et le bilan pouvait
            // la compter.
            //
            // LE DRAPEAU EST POSÉ ICI, DE FAÇON SYNCHRONE — donc avant tout
            // `dismissed.then`. Mais il ne suffisait pas : rendre le même item
            // n'empêche pas une activité de le REDESSINER, c'est-à-dire de le
            // vider. Ce qui tient vraiment la promesse « la dernière question
            // reste à l'écran, figée », c'est `sansSuite()` dans
            // `itemSession.submit()` — la promesse d'enchaînement n'est plus
            // tenue à personne — et, pour le saut d'auteur qui ne passe pas par
            // elle, la garde `if (this.etapeClose)` dans `sauterQuestion`.
            this.etapeClose = true;
            if (this.session) this.session.termine = true;
            regTimeout(() => this.endStep(), 1500);
        } else if (resolved) {
            // UNE QUESTION DE PLUS COMMENCE. Si la calculatrice est ouverte,
            // elle bat une fois pour se rappeler à l'œil et oublie le calcul
            // de la question précédente — l'afficher sous une question neuve
            // est un piège, pas un service.
            signalerNouvelleQuestion();
            // « pas de persistance » : la page blanche revient avec la question.
            // SAUF AU MILIEU D'UN PROBLÈME : ses quatre questions parlent de la
            // même histoire, et le calcul de la première sert à la deuxième.
            const gen = this.session && this.session.generator;
            const memeProbleme = !!(gen && typeof gen.continueLaPrecedente === 'function'
                && gen.continueLaPrecedente(this.itemsResolved.size));
            if (!memeProbleme) oublierLeBrouillon();
            // Le compte à rebours par question repart avec elle.
            if (this.timerScope === 'question') this.runTimerCycle(this.currentTimeLimit);
        }
    }

    /**
     * UNE PARTIE VIENT DE SE TERMINER — l'étape aussi.
     *
     * Appelé par `BaseGame.terminerPartie`. Le compteur de questions ne
     * décide plus : un jeu de plateau ne produit pas dix réponses, il produit
     * une partie, et quand elle est jouée il n'y a plus rien à faire à
     * l'écran. Attendre un compte qui n'arrivera jamais, c'était laisser
     * l'élève devant un plateau mort avec son étape non validée.
     *
     * Le délai laisse lire l'annonce du jeu avant que le bilan la recouvre.
     */
    partieTerminee({ gagne } = {}) {
        if (!this.step) return;
        // Même raison qu'en `onAttempt` : entre la fin de la partie et le bilan
        // il s'écoule presque deux secondes, et un jeu qui enchaîne tout seul a
        // le temps d'y glisser une partie de plus.
        this.etapeClose = true;
        regTimeout(() => { if (this.step) this.endStep(); }, 1800);
    }

    /**
     * Outil d'auteur : passer la question en cours sans y répondre.
     *
     * Mettre au point la dixième question d'un exercice supposait de jouer les
     * neuf précédentes — et de les jouer JUSTE, sinon la série s'arrête avant.
     * Le saut fait donc avancer la barre de progression sans rien enregistrer :
     * la question est comptée « vue », jamais « réussie », et aucune tentative
     * ne part dans le journal. Le profil de l'élève reste propre.
     *
     * Sur un jeu autonome, `showNext` appuie sur le bouton « ↺ Autre … » du
     * jeu : c'est bien un nouveau trajet, un nouveau programme, une nouvelle
     * commande qui s'affiche. Le compteur avançait auparavant tout seul, en
     * laissant le même écran — un saut qui ne saute rien.
     * @returns {boolean} faux si aucun exercice n'est en cours
     */
    /**
     * @param {boolean|null} [verdict] - ce qu'on fait CROIRE au logiciel :
     *        `null` (défaut) la question est seulement vue ; `true` elle est
     *        comptée réussie ; `false` elle est comptée ratée.
     *
     * TROIS FAÇONS DE SAUTER, ET ELLES NE SERVENT PAS À LA MÊME CHOSE.
     *
     * Rémy : « on peut avancer de question en question mais le logiciel avance
     * en pensant que j'ai répondu ou pas répondu. Il faudrait une option pour
     * avancer en faisant croire au logiciel que la réponse est bonne (il faut
     * les deux options). »
     *
     * Le saut NEUTRE sert à mettre au point une question : rien n'est
     * enregistré, le profil de l'élève reste propre. Mais il ne permet pas
     * d'atteindre ce qui vient APRÈS une réussite — l'écran de bilan avec une
     * bonne note, l'étape validée, le jeu de récompense qui s'ouvre, le monde
     * suivant qui s'éclaire. Pour voir cela, il faut que le logiciel y croie ;
     * et pour voir le carnet d'erreurs et les explications, il faut qu'il
     * croie le contraire. D'où les deux autres, qui enregistrent VRAIMENT une
     * tentative — c'est le but, et c'est aussi pourquoi ils restent dans la
     * palette d'auteur.
     */
    sauterQuestion(verdict = null) {
        if (!this.step) return false;
        if (verdict !== null) {
            // ON AVANCE D'ABORD, ON ENREGISTRE ENSUITE — et l'ordre est le
            // fond de la correction.
            //
            // Rémy : « j'aimerais qu'avec le "suivant" de la barre de debug on
            // passe à l'étape suivante — par exemple pour l'organigramme, on
            // doit coder le parallélogramme ; si j'appuie sur suivant avec le
            // check validé, eh bien ça passe à la suite. »
            //
            // Le saut d'étape n'était consulté que dans la branche NEUTRE, plus
            // bas. Mesuré sur l'organigramme, quatre appuis de suite : en
            // régime neutre on montait de l'étape 1 à l'étape 5 ; avec le ✓ ou
            // le ✗, on restait sur l'étape 1 — et au quatrième appui l'exercice
            // s'achevait sur « 3 bonnes réponses sur 3 », parce que le meneur
            // avait compté trois questions sans que l'écran ait bougé. Les deux
            // régimes qui enregistrent une réponse étaient donc les deux où
            // l'on ne pouvait pas atteindre la septième étape.
            //
            // ET UNE ÉTAPE N'EST PAS UNE QUESTION — c'est la règle que le
            // meneur applique déjà partout ailleurs (voir `onAttempt`). Coder
            // le parallélogramme est une tentative : elle compte aux
            // statistiques et au carnet d'erreurs. Ce n'est pas une question de
            // la série : la compter arrêterait l'exercice à la troisième étape
            // sur onze, ce qui est exactement ce qu'on a mesuré. La tentative
            // part donc marquée `partiel` quand elle franchit une étape — le
            // même mot que les jeux emploient pour leurs marques intermédiaires
            // — et pleine quand elle franchit une question.
            //
            // D'où l'ordre : il faut savoir si le saut a franchi une étape AVANT
            // d'écrire la tentative, car `recordAttempt` prévient le meneur sur
            // le champ.
            const uneEtape = !!(this.handle && typeof this.handle.sauterEtape === 'function'
                && this.handle.sauterEtape() !== false);
            // On passe par le chemin ordinaire d'une réponse : la tentative
            // part au journal, la note, le carnet et l'escalier la voient.
            // Rien à simuler de plus — c'est bien une réponse, elle vient
            // seulement d'ailleurs.
            const item = this.session && this.session.item;
            state.recordAttempt({
                correct: !!verdict,
                attemptIndex: 0,
                itemSeed: (item && item.seed) || null,
                questionText: (item && item.question)
                    || (uneEtape ? '(étape sautée)' : '(question sautée)'),
                expected: item ? item.answer : undefined,
                given: verdict ? (item ? item.answer : 'juste') : '(saut d\'auteur)',
                points: verdict ? (this.policy.pointsPerItem || 10) : 0,
                partiel: uneEtape
            });
            if (this.session && !verdict) this.session.locked = true;
            if (uneEtape) { this.updateStepNavigation(); return true; }
            // LE SAUT D'AUTEUR PASSE PAR LA MÊME PORTE QUE L'ÉLÈVE.
            //
            // `state.recordAttempt` ci-dessus a fait remonter la tentative
            // jusqu'à `onAttempt`, qui a pu poser `etapeClose` : c'était la
            // dernière question de l'étape. Appeler `showNext()` malgré tout,
            // c'est afficher la question de trop — celle que Rémy voyait
            // clignoter — et par son propre outil, la palette « suivant ✓ / ✗ ».
            // La conclusion est déjà programmée : il n'y a rien à montrer de
            // plus, l'écran garde la question qu'on vient de trancher.
            if (this.etapeClose) { this.updateStepNavigation(); return true; }
            if (this.handle && this.handle.showNext) this.handle.showNext();
            return true;
        }
        // UN EXERCICE À ÉTAPES AVANCE D'UNE ÉTAPE, PAS D'UN EXERCICE.
        //
        // Rémy : « passer à la question suivante sur la barre de debug ne
        // fonctionne pas ; en fait, pour les exercices à étapes, cela ne
        // fonctionne pas. » Mesuré sur l'organigramme : l'écran ne changeait
        // PAS. Et pour cause — le saut appelait `showNext()`, qui pour ces
        // jeux-là relance l'exercice ENTIER depuis sa première étape ; comme la
        // carte des quadrilatères est toujours la même, on retombait
        // exactement sur l'écran qu'on venait de quitter, en croyant avoir
        // avancé.
        //
        // Un jeu qui mène ses propres étapes peut donc offrir `sauterEtape()` :
        // le saut avance ALORS d'une étape, sans toucher au compteur de
        // questions du meneur — les étapes internes ne sont pas des questions,
        // et les compter finirait l'exercice au milieu. Le jeu qui rend `false`
        // dit qu'il n'a plus d'étape : on reprend le chemin ordinaire.
        if (this.handle && typeof this.handle.sauterEtape === 'function'
            && this.handle.sauterEtape() !== false) {
            this.updateStepNavigation();
            return true;
        }
        const item = this.session && this.session.item;
        const cle = (item && item.seed) || `saut_${this.itemsResolved.size}_${this.autonomousCounter++}`;
        this.itemsResolved.add(cle);
        this.updateProgress();

        if (this.compteAtteint()) { this.endStep(); return true; }
        if (this.handle && this.handle.showNext) this.handle.showNext();
        if (this.currentTimeLimit && this.timerScope === 'question') {
            this.runTimerCycle(this.currentTimeLimit);
        }
        this.updateStepNavigation();
        return true;
    }

    /**
     * LE PLAN DES ÉTAPES DE L'EXERCICE EN COURS — outil d'auteur.
     *
     * Rémy : « c'est où l'exercice sur "un parallélogramme qui a deux côtés
     * consécutifs perpendiculaires est un…" ? Où je l'ai loupé quelque part ?
     * On pourrait avoir dans la barre de debug un bouton qui fait apparaître
     * une ligne sur les étapes. »
     *
     * Un exercice à onze étapes derrière un seul bouton « suivant » est un
     * couloir sans fenêtres : on ne sait pas ce qu'il contient, ni où l'on en
     * est, ni comment revenir sur celle qu'on veut regarder. Le jeu, lui, le
     * sait — il n'avait simplement aucun moyen de le dire.
     *
     * @returns {{courante:number, liste:string[], partie?:string}|null}
     */
    planEtapes() {
        if (!this.handle || typeof this.handle.planEtapes !== 'function') return null;
        const p = this.handle.planEtapes();
        return (p && Array.isArray(p.liste)) ? p : null;
    }

    /**
     * ALLER DIRECTEMENT À UNE ÉTAPE — en passant par les deux chemins éprouvés.
     *
     * On aurait pu demander au jeu un « va à l'étape n ». On ne l'a pas fait :
     * l'organigramme se construit, et poser l'étape 7 sans avoir rempli les six
     * premières laisserait une carte incohérente — des flèches vides qu'on ne
     * pourra plus jamais garnir. `sauterEtape` REMPLIT l'étape qu'il franchit,
     * `revenirEtape` la VIDE ; les enchaîner mène donc à l'étape voulue dans un
     * état juste, sans qu'aucun jeu ait un troisième chemin à tenir à jour.
     *
     * La borne existe parce qu'un jeu qui rendrait toujours `true` ferait
     * tourner cette boucle sans fin : on ne dépasse jamais le nombre d'étapes.
     * @returns {boolean} vrai si l'on a bougé
     */
    allerAEtape(rang) {
        const p = this.planEtapes();
        if (!p || !p.liste.length) return false;
        const but = Math.max(0, Math.min(p.liste.length - 1, Math.round(rang)));
        let bouge = false;
        for (let garde = 0; garde <= p.liste.length; garde++) {
            const ou = this.planEtapes();
            if (!ou || ou.courante === but) break;
            const avance = ou.courante < but
                ? this.handle.sauterEtape() : this.handle.revenirEtape();
            if (avance === false) break;
            bouge = true;
        }
        if (bouge) this.updateStepNavigation();
        return bouge;
    }

    /**
     * REVENIR SUR LA QUESTION PRÉCÉDENTE — outil d'auteur, pendant du saut.
     *
     * Sauter d'un cran de trop obligeait à relancer l'exercice depuis le début
     * pour revoir la question qu'on cherchait. Le recul s'appuie sur le
     * `showPrevious` des activités, qui rembobine la session, ou sur celui du
     * jeu — un jeu à niveaux revient au précédent. Celui qui ne sait pas le
     * DIT, plutôt que de faire reculer le compteur devant un écran figé.
     * @returns {boolean} faux si l'exercice en cours ne sait pas reculer
     */
    revenirQuestion() {
        if (!this.step || !this.handle) return false;
        // Pendant du saut : un jeu à étapes recule d'une étape.
        if (typeof this.handle.revenirEtape === 'function'
            && this.handle.revenirEtape() !== false) {
            this.updateStepNavigation();
            return true;
        }
        if (typeof this.handle.showPrevious !== 'function') return false;
        if (this.handle.showPrevious() === false) return false;
        // Le compteur de progression suit : sans quoi la barre annoncerait
        // « 5 / 10 » sur la quatrième question.
        const cle = [...this.itemsResolved].pop();
        if (cle !== undefined) this.itemsResolved.delete(cle);
        this.updateProgress();
        if (this.currentTimeLimit && this.timerScope === 'question') {
            this.runTimerCycle(this.currentTimeLimit);
        }
        this.updateStepNavigation();
        return true;
    }

    /** Compatibilité : anciens moteurs appelant runner.onGameAction(bool). */
    onGameAction(isSuccess) {
        this.onAttempt({ correct: !!isSuccess, attemptIndex: 0, itemSeed: null });
    }

    endStep() {
        if (!this.step) return;
        if (this.coup) return this.finDuCoup();
        const step = this.step;
        this.teardownStep();
        // L'étape est CLOSE. Sans cette ligne, `this.step` restait défini une
        // fois le bilan affiché : une tentative en retard — ou un saut de
        // question — continuait d'alimenter le compteur, qui affichait des
        // « 12 / 3 » impossibles.
        this.step = null;

        const solved = this.itemsSolved.size;
        const required = seuilRequis(step);
        const passed = solved >= required;

        if (!this.sansTrace) journal.emit(EventTypes.STEP_COMPLETED, {
            runId: this.runId,
            pathId: this.path.id,
            stepId: step.stepId,
            title: step.title,
            weight: step.weight,
            bonus: !!step.bonus,
            exerciseId: step.exercise.id,
            questions: this.itemsResolved.size,
            solved,
            required,
            passed
        });

        // UN CADEAU QUI S'OUVRE DOIT SE VOIR. Rémy, après sa séance : « j'ai
        // réussi les deux exercices, mais je n'étais pas au courant que
        // j'avais eu un exercice récompense — je pense qu'il faut revenir au
        // monde entre les deux et voir l'effet du jeu qui apparaît. »
        //
        // Tout était en place SAUF le retour : la carte sait fêter un jeu qui
        // vient de s'ouvrir (`recompensesNouvelles`, `ouvrirLeCadeau`), mais
        // « Continuer » enchaînait droit sur l'exercice suivant. L'élève ne
        // repassait donc jamais devant la carte, et le cadeau s'ouvrait pour
        // personne. On compare l'état des récompenses AVANT et APRÈS la
        // validation : si l'une vient de s'ouvrir, l'étape suivante attend.
        const ouvertsAvant = this.recompensesOuvertes();
        if (passed) {
            this.faites.add(step.stepId);
            if (this.isStudentPath) {
                state.markStudentPathStepCompleted(step.stepId, {
                    runId: this.runId,
                    solved, required, questions: this.itemsResolved.size, passed: true
                });
            } else {
                // Hors parcours assigné, personne n'annonce l'étape ouverte :
                // c'est `markStudentPathStepCompleted` qui émet l'événement.
                // La carte de la séance doit pourtant se tracer aussi.
                import('../ui/ouverture.js').then(m => m.noterOuverture(step.stepId))
                    .catch(() => { /* la carte s'affichera sans la fête */ });
            }
        }
        const cadeau = passed
            ? this.recompensesOuvertes().find(id => !ouvertsAvant.includes(id))
            : null;

        if (passed || !this.policy.allowRetryStep) {
            this.index++;
            // ON N'ENCHAÎNE JAMAIS SUR UN JEU DE RÉCOMPENSE, NI SUR UNE ÉTAPE
            // FACULTATIVE. Une récompense se choisit — l'élève clique dessus
            // depuis sa carte quand il l'a méritée. Servie d'office à la suite
            // d'un exercice, elle deviendrait une étape de plus à traverser.
            //
            // Une facultative, c'est la même chose pour une autre raison : le
            // professeur l'a marquée « non obligatoire », donc l'enchaîner
            // d'office la rendrait obligatoire. Elle reste OUVERTE sur la
            // carte — c'est là qu'on la prend si on la veut.
            while (this.steps[this.index]
                && (this.steps[this.index].bonus || this.steps[this.index].facultatif)) {
                this.index++;
            }
            if (passed) this.revenirSurCeQuiReste();
            this.showStepResult(passed, solved, required, cadeau, step);
        } else {
            this.showStepResult(false, solved, required, null, step);
        }
    }

    /**
     * LE BOUTON « PASSER » N'APPARAÎT QUE SUR PERMISSION.
     *
     * Il ne suffit pas qu'il soit rare : il doit être IMPOSSIBLE tant que le
     * professeur ne l'a pas autorisé pour cet exercice-là. Un bouton « passer »
     * offert partout deviendrait le bouton qu'on presse dès que c'est
     * difficile, et le parcours ne voudrait plus rien dire.
     */
    majBoutonPasser(step, annoncer = false) {
        const bouton = document.getElementById('btn-passer-exo');
        if (!bouton) return;
        // RETIRER UN EXERCICE DOIT ATTEINDRE CELUI QUI EST DESSUS.
        //
        // Rémy : « il faut vraiment que pour la séance ce soit facile
        // d'ajouter et d'enlever un exercice et surtout que ça s'actualise
        // chez un élève. »
        //
        // LE FILTRE DES ÉTAPES RETIRÉES NE S'APPLIQUE QU'À LA CONSTRUCTION du
        // meneur (voir le constructeur). Un élève déjà entré gardait donc
        // l'exercice retiré jusqu'à ce qu'il relance — c'est-à-dire
        // exactement l'élève qu'on voulait débloquer, et exactement le moment
        // où le professeur vient de décider que cet exercice plante.
        //
        // ON NE LE SORT PAS DE FORCE de l'écran : couper quelqu'un en pleine
        // question pour le ramener à la carte, c'est lui faire perdre ce qu'il
        // vient de taper. On lui ouvre la porte, tout de suite, et il la
        // franchit quand il veut. Le saut ne compte ni pour ni contre lui.
        const exoId = step && step.exercise && step.exercise.id;
        const retireMaintenant = !!exoId && estRetire(exoId);
        // UNE RÉCOMPENSE SE PASSE SANS RIEN DEMANDER À PERSONNE.
        //
        // Les deux autres portes sont des décisions du professeur — il accorde
        // le saut à un élève qui bute, ou il retire l'exercice. Celle-ci est
        // dans la nature de l'étape : un jeu bonus ne barre la route de
        // personne, `prochaineObligatoire` le saute déjà quand il compte ce qui
        // reste à faire. Le bouton ne faisait que ne pas le dire.
        //
        // ET C'EST CE QUI REND VRAIE LA FENÊTRE qui vient de s'ouvrir : elle
        // annonce qu'on peut passer au suivant. Une promesse sans porte est un
        // mensonge que l'élève découvre tout seul, en cherchant.
        const estUnCadeau = estRecompense(step);
        const permis = !!exoId && (peutSauter(exoId) || retireMaintenant || estUnCadeau);
        const apparait = permis && bouton.hidden;
        bouton.hidden = !permis;
        bouton.onclick = permis ? () => this.passerEtape() : null;

        // ON LE LUI DIT. Rémy : « quand on dit à un élève qui galère trop
        // "laisse tomber l'exercice", il faut qu'il soit prévenu. »
        //
        // Un bouton qui apparaît en silence en haut de l'écran, chez quelqu'un
        // qui a le nez sur sa question depuis dix minutes, n'apparaît pas.
        // ET LA PHRASE N'EST PAS LA MÊME DANS LES DEUX CAS. « celui-ci
        // résiste » dit à l'élève que son professeur a vu qu'il butait ; sur
        // un exercice RETIRÉ, cela serait faux et vexant — il ne butait
        // peut-être pas du tout, c'est l'exercice qu'on enlève, souvent pour
        // toute la classe à la fois.
        if (apparait && annoncer && !this.essai && retireMaintenant) {
            import('../ui/modal.js').then(({ showToast }) => showToast(
                'Ton professeur vient de retirer cet exercice de la séance. '
                + 'Tu peux passer à la suite — le bouton « Passer ›› » est en '
                + 'haut de l\'écran.', 'info', 11000));
            return;
        }
        if (apparait && annoncer && !this.essai) {
            // LA PHRASE COMPTE AUTANT QUE LE BOUTON. Rémy : « dis une phrase
            // bienveillante. » Celui qui la lit vient de passer dix minutes à
            // se cogner à la même question devant toute la classe : le
            // message ne doit ni le féliciter — il n'a rien réussi — ni le
            // consoler d'un échec qui n'en est pas un. Il doit dire ce qui se
            // passe : son professeur a regardé, a décidé, et la suite
            // l'attend.
            import('../ui/modal.js').then(({ showToast }) => showToast(
                'Ton professeur a vu que celui-ci résiste : tu peux le passer '
                + 'et continuer. Ce n\'est pas perdu, vous le reverrez ensemble. '
                + 'Le bouton « Passer ›› » est en haut de l\'écran.', 'info', 11000));
        }
    }

    /**
     * PASSER L'ÉTAPE, SUR PERMISSION DU PROFESSEUR.
     *
     * Rémy : « autoriser le saut d'un exercice au cas où un exercice plante et
     * empeche la progression ».
     *
     * L'étape est marquée FAITE — c'est tout le but, débloquer la suite — mais
     * elle n'apporte AUCUNE TENTATIVE. Or la note s'agrège à partir des
     * tentatives, groupées par étape (`gradeRun`) : une étape sans tentative
     * n'entre pas dans le calcul. Le saut ne compte donc ni pour ni contre
     * l'élève, ce qui est exactement juste — il n'a pas raté cet exercice, il
     * ne l'a pas fait parce qu'il ne marchait pas.
     *
     * `passe: true` reste dans le journal : le professeur doit pouvoir
     * distinguer, en relisant, une étape franchie d'une étape sautée.
     */
    passerEtape() {
        if (!this.step) return false;
        // PENDANT LE COUP DE MAIN, c'est la vraie étape qu'on passe.
        const step = this.coup ? this.steps[this.index] : this.step;
        const required = seuilRequis(step);

        this.teardownStep();
        this.quitterLeCoup();
        this.step = null;

        if (!this.sansTrace) journal.emit(EventTypes.STEP_COMPLETED, {
            runId: this.runId,
            pathId: this.path.id,
            stepId: step.stepId,
            title: step.title,
            weight: step.weight,
            bonus: !!step.bonus,
            exerciseId: step.exercise.id,
            questions: 0,
            solved: 0,
            required,
            passed: true,
            passe: true
        });

        this.faites.add(step.stepId);
        if (this.isStudentPath) {
            state.markStudentPathStepCompleted(step.stepId, {
                runId: this.runId, solved: 0, required, questions: 0,
                passed: true, passe: true
            });
        } else {
            import('../ui/ouverture.js').then(m => m.noterOuverture(step.stepId))
                .catch(() => { /* la carte s'affichera sans la fête */ });
        }

        this.index++;
        while (this.steps[this.index]
            && (this.steps[this.index].bonus || this.steps[this.index].facultatif)) {
            this.index++;
        }
        // ON REVIENT À LA CARTE, et non sur l'écran de bilan d'étape : il n'y a
        // rien à bilan-er, et « bravo, 0 sur 5 » serait absurde. La carte
        // montre l'étape franchie et la suivante ouverte, ce qui est tout ce
        // que l'élève a besoin de savoir.
        this.showPathMap();
        return true;
    }

    /**
     * L'ÉLÈVE QUI CLIQUE AU HASARD — remarque 165.
     *
     * Rémy : « j'ai des élèves qui font n'importe quoi, ils cliquent au
     * hasard », puis : « Pause de lecture et après on remet en normal et on
     * refait si besoin ». La règle (trois réponses fausses d'affilée, chacune
     * en moins de deux secondes) vit dans core/clicsAuHasard.js.
     *
     * SEULEMENT LÀ OÙ RÉPONDRE VITE N'EST PAS LA CONSIGNE : pas d'une étape
     * chronométrée, et pas d'un jeu autonome (il n'a pas de session de
     * questions : on y tire, on y saute, et une « réponse » y dure un instant).
     */
    guetterLeHasard(payload) {
        if (!this.session || this.currentTimeLimit) return false;
        if (!this.guetteur) this.guetteur = guetteur();
        if (!noterReponse(this.guetteur, payload)) return false;
        // LE PROFESSEUR LE SAURA : un événement du journal, que le direct lit.
        if (!this.sansTrace && this.step) journal.emit(EventTypes.PAUSE_LECTURE, {
            runId: this.runId, pathId: this.path && this.path.id,
            stepId: this.step.stepId, exerciseId: this.step.exercise && this.step.exercise.id
        });
        this.pauseDeLecture();
        return true;
    }

    /**
     * LA PAUSE DE LECTURE : cinq secondes où l'on ne peut pas répondre.
     *
     * LA QUESTION RESTE À L'ÉCRAN — c'est elle qu'il faut lire. Le voile est
     * TRANSPARENT et ne fait que retenir le doigt et le clavier ; la phrase et
     * le compte à rebours sont en bas, hors de la question. Puis tout revient
     * comme avant : pas de note retirée, pas de clavier imposé.
     */
    pauseDeLecture() {
        if (document.querySelector('.plct-voile')) return;
        let reste = PAUSE_S;
        const voile = document.createElement('div');
        voile.className = 'plct-voile';
        voile.setAttribute('role', 'status');
        voile.innerHTML = `<div class="plct-carte">
            <b>Prends le temps de lire la question.</b>
            <span>Tu pourras répondre dans <span class="plct-reste">${reste}</span> s.</span>
        </div>`;
        // LE CLAVIER AUSSI : sinon on contourne le voile avec la touche Entrée.
        const retenir = (e) => { e.preventDefault(); e.stopPropagation(); };
        const bloquer = ['keydown', 'keypress', 'keyup'];
        bloquer.forEach(t => window.addEventListener(t, retenir, true));
        ['pointerdown', 'click', 'touchstart'].forEach(t => voile.addEventListener(t, retenir));
        document.body.appendChild(voile);
        const tic = setInterval(() => {
            reste--;
            const n = voile.querySelector('.plct-reste');
            if (n) n.textContent = String(Math.max(0, reste));
            if (reste > 0) return;
            clearInterval(tic);
            bloquer.forEach(t => window.removeEventListener(t, retenir, true));
            voile.remove();
        }, 1000);
    }

    /**
     * LE PROFESSEUR L'ENVOIE À UNE ÉTAPE — et il y va TOUT DE SUITE.
     *
     * Rémy : « je débloque facilement ou j'envoie à un exercice », puis, aux
     * questions posées : « Tout de suite », on peut l'envoyer en arrière
     * (« Oui » : on garde son meilleur score), et une étape sautée ainsi
     * « compte pour rien ».
     *
     * TOUT DE SUITE, DONC SANS CLÔTURE : l'étape qu'il quitte n'est pas
     * refermée — ni réussie, ni ratée. Elle reste à faire, et ses réponses déjà
     * données restent au journal, parce qu'elles ont eu lieu. Les étapes
     * franchies en avant ne sont pas closes non plus : elles comptent pour
     * rien, comme Rémy l'a demandé, et la carte les montre encore à faire.
     *
     * UNE SEULE FOIS PAR ENVOI : l'identifiant suivi est retenu sur l'appareil.
     * Sans cela, chaque battement le ramènerait à la même étape — y compris
     * après qu'il l'a finie.
     *
     * @returns {boolean} vrai s'il a bougé
     */
    suivreLEnvoi() {
        if (!this.isStudentPath || this.essai || (this.sansTrace && !this.coup)) return false;
        const envoi = envoiDuProf();
        if (!envoi) return false;
        const i = this.steps.findIndex(s => s && s.stepId === envoi.stepId);
        // PAS DANS CETTE SÉANCE : on ne le marque pas suivi. Il le sera quand
        // l'élève ouvrira la bonne.
        if (i < 0) return false;
        const CLE = 'atoutmath.envois.suivis';
        let suivis = [];
        try { suivis = JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { suivis = []; }
        if (!Array.isArray(suivis)) suivis = [];
        if (suivis.includes(envoi.id)) return false;
        suivis = [...suivis, envoi.id].slice(-50);
        try { localStorage.setItem(CLE, JSON.stringify(suivis)); } catch (e) { /* tant pis */ }
        if (this.step && this.step.stepId === envoi.stepId) return false;   // il y est déjà
        const step = this.steps[i];
        this.teardownStep();
        this.quitterLeCoup();
        this.step = null;
        this.index = i;
        this.runStep();
        // ON LE LUI DIT : une question qui change sous ses yeux, sans un mot,
        // ressemble à une panne.
        const titre = (step && (step.title || (step.exercise && step.exercise.title))) || '';
        import('../ui/modal.js').then(({ showToast }) => showToast(
            `Ton professeur t'envoie à l'étape ${i + 1}${titre ? ` : ${titre}` : ''}.`,
            'info', 7000)).catch(() => { /* l'étape est ouverte, c'est l'essentiel */ });
        return true;
    }

    /**
     * Les jeux de récompense actuellement ouverts, par leur `stepId`.
     *
     * Hors parcours assigné, il n'y a pas de progrès enregistré à consulter :
     * on rend une liste vide plutôt que d'inventer un état — un aperçu de
     * professeur ne doit rien fêter.
     */
    recompensesOuvertes() {
        if (!this.isStudentPath) return [];
        const assigne = state.studentPath;
        if (!assigne) return [];
        const etat = etatRecompenses(this.path, {
            completed: assigne.completed || [],
            resultats: assigne.resultats
        });
        return etat.jeux.filter(j => j.ouvert).map(j => j.stepId);
    }

    /**
     * OÙ EN EST-ON DE LA SÉANCE — la question que l'élève se pose vraiment.
     *
     * Rémy : « il faut je pense voir qu'on évolue dans la séance ». L'écran de
     * fin d'étape disait « 3 bonnes réponses sur 3 » et rien d'autre : le seul
     * indice du reste du chemin était un « (1/2) » dans le titre, en petit,
     * en haut à gauche. On validait sans savoir ce qu'on validait.
     *
     * Le fil montre donc les étapes comme une file de pastilles — faites,
     * celle qu'on vient de finir, celles qui restent — avec le nom de la
     * prochaine. C'est court à lire et cela répond aux deux questions :
     * combien en reste-t-il, et qu'est-ce qui vient ?
     */
    filDesEtapes() {
        // Les jeux de récompense ne sont pas des étapes de travail : les
        // compter donnerait un chemin plus long qu'il n'est.
        const faites = this.etapesFaites();
        const travail = this.travailCompte(faites);
        if (travail.length < 2) return '';
        const faitJusqua = etapesDeTravail(this.steps.slice(0, this.index), faites).length;
        const pastilles = travail.map((s, i) => {
            const etat = i < faitJusqua ? 'faite' : (i === faitJusqua ? 'suivante' : 'avenir');
            return `<span class="run-fil-pas run-fil-pas--${etat}"
                title="${escapeHtml(s.title)}" aria-hidden="true"></span>`;
        }).join('');
        const suivante = travail[faitJusqua];
        const reste = travail.length - faitJusqua;
        const legende = suivante
            ? `Prochaine étape : <b>${escapeHtml(suivante.title)}</b> — ${reste} sur ${travail.length} à faire`
            : `Séance terminée : ${travail.length} étape${travail.length > 1 ? 's' : ''} sur ${travail.length}`;
        return `<div class="run-fil" role="group" aria-label="Progression de la séance">
                <div class="run-fil-pastilles">${pastilles}</div>
                <div class="run-fil-legende">${legende}</div>
            </div>`;
    }

    showStepResult(passed, solved, required, cadeau = null, step = null) {
        const last = this.index >= this.steps.length;
        // UNE ÉPREUVE QUI FINIT LA SÉANCE VA DROIT AU BILAN.
        //
        // La copie d'automatismes montre déjà sa note, sa correction, et son
        // bouton « Voir mon bilan ». Cet écran-ci en posait un SECOND, du même
        // nom, sous « Étape validée ! 🎉 0 bonne réponse sur 10 » — et la
        // séance n'était finie qu'après ce second clic.
        //
        // MESURÉ le 2 décembre (tools/sondeLienAutomatismes.mjs), sur une copie
        // ouverte par un lien : les dix réponses étaient au serveur, la NOTE
        // n'y arrivait jamais. Le journal de l'élève portait `step_completed`
        // et pas la fin de séance : il attendait ici. En classe, on finit par
        // cliquer ; à la maison, on a lu sa correction et l'on ferme.
        //
        // Seulement quand l'épreuve est la DERNIÈRE étape : au milieu d'une
        // séance, cet écran dit ce qui vient ensuite, et il reste.
        if (passed && last && !cadeau && step && step.exercise && step.exercise.epreuve) {
            return this.runStep();
        }
        // UN JEU QUI VIENT DE S'OUVRIR PASSE DEVANT TOUT LE RESTE. C'est la
        // seule bonne nouvelle de l'écran, et elle ne se répétera pas.
        const jeu = cadeau
            ? this.steps.find(s => s.stepId === cadeau)
            : null;

        // LE SANS-FAUTE SE DIT, ET IL NE SE DISAIT PAS.
        //
        // Rémy : « on peut leur proposer de recommencer l'exercice lorsqu'ils
        // l'ont terminé pour essayer de s'améliorer, ou leur dire que c'est
        // bien s'ils ont eu bon partout ».
        //
        // Dix sur dix et sept sur dix recevaient EXACTEMENT le même écran —
        // « Étape validée ! », la même icône, la même phrase à un chiffre
        // près. L'élève qui n'a rien raté n'apprenait donc pas qu'il n'avait
        // rien raté, et celui qui avait trois fautes n'avait aucun moyen de
        // les reprendre : un seul bouton, « Continuer ».
        const posees = this.itemsResolved.size;
        // ── « SANS FAUTE » VEUT DIRE SANS FAUTE ────────────────────────────
        //
        // RÉMY, rapportant son élève : « une élève m'a dit qu'elle avait fait
        // une faute mais qu'il lui avait dit qu'elle avait tout bon ; en fait
        // elle a eu bon au deuxième essai à une question ».
        //
        // ON COMPARAIT `solved` À `posees`. Or `solved` compte les questions
        // FINALEMENT trouvées, quel que soit le nombre d'essais : en
        // entraînement, l'élève a droit à deux essais, donc une question
        // ratée puis corrigée entrait dans `solved` exactement comme une
        // question juste du premier coup. L'écran annonçait alors « Tout
        // juste, DU PREMIER COUP » à quelqu'un qui savait le contraire.
        //
        // C'EST LA PIRE SORTE DE DÉFAUT : l'élève a raison et le logiciel lui
        // dit qu'elle a tort. Elle ne peut pas s'être trompée sur ce qu'elle
        // vient de vivre — elle cesse donc de croire l'écran, et plus rien de
        // ce qu'il annoncera ne vaudra.
        //
        // TROIS ISSUES PLUTÔT QUE DEUX, maintenant que la nuance existe :
        // tout juste du premier coup, tout trouvé mais pas du premier coup,
        // et le reste. La deuxième est une bonne nouvelle elle aussi — se
        // corriger est un apprentissage —, mais elle ne se dit pas comme la
        // première.
        //
        // ON NE DIT PAS « au second essai » : le nombre d'essais n'est pas
        // toujours deux. La remédiation en laisse trois, le mode libre
        // quatre-vingt-dix-neuf, et un exercice réglé à la main jusqu'à cinq
        // (`maxAttemptsPerItem`). « Au second essai » serait donc le même
        // genre de petit mensonge que celui qu'on corrige ici.
        const duPremierCoup = this.itemsPremierCoup ? this.itemsPremierCoup.size : solved;
        const sansFaute = passed && posees > 0 && duPremierCoup >= posees;
        const toutTrouve = passed && posees > 0 && !sansFaute && solved >= posees;
        const reprises = Math.max(0, solved - duPremierCoup);

        const icon = jeu ? '🎁' : (sansFaute ? '🏆' : (passed ? '🎉' : '💪'));
        const title = jeu ? 'Tu as gagné un jeu !'
            : (sansFaute ? 'Sans faute !'
                : (toutTrouve ? 'Tout trouvé !'
                    : (passed ? (this.sansBilan ? 'Partie finie !' : 'Étape validée !') : 'Presque…')));
        const detail = passed
            ? (sansFaute
                ? `${posees} sur ${posees}. Tout juste, du premier coup — c'est acquis.`
                : (toutTrouve
                    ? `${posees} sur ${posees}, dont ${reprises} rattrapée${reprises > 1 ? 's' : ''} `
                        + 'après une erreur. Se corriger, c\'est apprendre.'
                    : `${solved} bonne${solved > 1 ? 's' : ''} réponse${solved > 1 ? 's' : ''} sur ${posees}.`))
            : `Tu as ${solved} bonne${solved > 1 ? 's' : ''} réponse${solved > 1 ? 's' : ''}, il en faut ${required}.`
                + parEliminationDit(this.itemsParElimination);
        const detailJeu = jeu
            ? `<p class="run-screen-text run-screen-text--cadeau"><b>${escapeHtml(jeu.title)}</b>
                vient de s'ouvrir sur ta carte.</p>`
            : '';

        // ON REPASSE PAR LA CARTE. Rémy : « entre chaque exercice, on revoit le
        // parcours. » C'est là que la route se trace, que les jeux gagnés
        // s'ouvrent, et que l'élève voit ce qu'il lui reste — enchaîner droit
        // sur l'exercice suivant lui cachait tout cela. Une étape ratée, elle,
        // se rejoue sur place : repasser par la carte pour revenir au même
        // endroit ne serait qu'un détour.
        const parLaCarte = passed && !last && this.avecCarte;
        const coup = !passed && this.coupPossible(step);
        const btnLabel = jeu ? 'Voir ma carte'
            : (passed ? (last ? (this.sansBilan ? 'Terminer' : 'Voir mon bilan')
                : (parLaCarte ? 'Voir ma carte' : 'Continuer'))
                : (coup ? 'Réessayer tout de suite' : 'Réessayer'));

        // REFAIRE POUR S'AMÉLIORER — le second bouton, et les quatre
        // conditions qui décident s'il paraît.
        //
        // · L'étape est VALIDÉE mais pas parfaite : c'est le seul cas où l'on
        //   n'avait rien à proposer. Ratée, « Réessayer » existe déjà ;
        //   parfaite, il n'y a rien à améliorer et le proposer serait dire
        //   « ce n'était pas encore assez ».
        // · PAS EN ÉVALUATION. Rémy, sur le bilan d'exercice : « en mode
        //   interrogation, il ne faut pas proposer à la fin de refaire
        //   l'exercice ». Une note qu'on recommence jusqu'à ce qu'elle tombe
        //   juste ne mesure plus rien — et l'élève qui voit le bouton en
        //   déduit, à raison, que ça ne comptait pas.
        // · Il faut retrouver l'étape pour la rejouer.
        //
        // ET CELA NE PEUT PAS LUI NUIRE — c'est ce qui rend le bouton
        // acceptable. `computeAssignedPath` garde la MEILLEURE tentative :
        // vérifié, 7/10 puis 4/10 laisse 7/10, et 9/10 ensuite remonte à
        // 9/10. Un élève qui retente et fait moins bien ne perd rien. Sans
        // cette garantie, le bouton serait un piège tendu aux plus
        // consciencieux.
        const rang = step ? this.steps.indexOf(step) : -1;
        // NI APRÈS UNE ÉPREUVE (voir `epreuve` au catalogue) : refaite, elle
        // reposerait le MÊME sujet — la graine est celle de la classe —, déjà
        // corrigé sous ses yeux. Ce qui l'améliore, c'est « M'améliorer » au
        // bilan, qui rouvre chaque question ratée dans son exercice.
        const peutRefaire = passed && !sansFaute && !jeu
            && this.policy.mode !== 'evaluation' && rang >= 0
            && !(step && step.exercise && step.exercise.epreuve);

        // L'ÉTAPE RATÉE N'AVAIT QU'UNE PORTE : « Réessayer » — remarque 253.
        //
        // MESURÉ avec une sonde qui se trompe à deux questions sur cinq :
        // cinquante questions plus tard, elle n'avait toujours pas vu son
        // bilan. L'élève qui rate est celui qui a le plus besoin de ses points
        // faibles, du cours et de la feuille, et c'était le seul à ne jamais y
        // arriver — il fermait par la croix, et rien ne s'affichait.
        //
        // CELA NE VALIDE RIEN : l'étape reste à faire, le parcours attend dans
        // « Mon parcours ». Pas en évaluation, qui ne rejoue pas ses étapes, ni
        // dans un essai ou une boîte, qui n'écrivent rien et n'ont pas de bilan.
        const peutVoirSonBilan = !passed && !this.sansTrace && this.policy.mode !== 'evaluation';

        this.canvas.innerHTML = `
            <div class="run-screen">
                <div class="run-screen-icon" aria-hidden="true">${icon}</div>
                <h2 class="run-screen-title ${passed ? 'run-screen-title--ok' : 'run-screen-title--ko'}">${title}</h2>
                <p class="run-screen-text">${detail}</p>
                ${detailJeu}
                ${passed ? this.filDesEtapes() : ''}
                ${coup ? `<button id="btn-run-coup" type="button" class="btn-toggle active run-screen-btn cdm-btn"
                    >Un coup de main<small>le cours, puis ${direLesQuestions(this.coupDe(step).plusFacile)}</small></button>` : ''}
                <button id="btn-run-next" class="btn-toggle ${coup ? 'glass-btn run-screen-btn run-screen-btn--doux' : 'active run-screen-btn'}">${btnLabel}</button>
                ${peutRefaire ? `<button id="btn-run-refaire" type="button"
                    class="btn-toggle glass-btn run-screen-btn run-screen-btn--doux"
                    >Refaire pour m'améliorer</button>` : ''}
                ${peutVoirSonBilan ? `<button id="btn-run-bilan" type="button"
                    class="btn-toggle glass-btn run-screen-btn run-screen-btn--doux"
                    >M'arrêter là et voir mon bilan</button>` : ''}
            </div>`;

        document.getElementById('btn-run-next').onclick = () => {
            if (jeu || parLaCarte) return this.showPathMap();
            // Réussie ou non, on relance : l'index n'a avancé que si l'étape
            // est validée, sinon on la rejoue.
            this.runStep();
        };

        const versLeCoup = document.getElementById('btn-run-coup');
        if (versLeCoup) versLeCoup.onclick = () => this.montrerLeCours(step, this.coupDe(step));
        // UN JEU N'A PAS DE QUESTIONS PLUS FACILES À DONNER, mais sa notion a
        // peut-être ses images : on propose alors le cours seul.
        if (!passed && !coup) this.proposerLeCoursSeul(step);

        const versLeBilan = document.getElementById('btn-run-bilan');
        if (versLeBilan) versLeBilan.onclick = () => this.finish(true, {
            bilanQuandMeme: 'Voici où tu en es. Ton parcours n\'est pas fini : tu pourras le reprendre.'
        });

        const refaire = document.getElementById('btn-run-refaire');
        if (refaire) refaire.onclick = () => {
            // ON REVIENT SUR L'ÉTAPE, on ne rouvre pas l'exercice seul.
            //
            // Le bilan de fin d'exercice, lui, appelle `openGameLayer` — ce
            // qui sortirait l'élève de sa séance et le laisserait dans un
            // exercice isolé, sans carte, sans suite, sans retour. Ici l'index
            // recule sur l'étape qu'on vient de finir, et `runStep` la rejoue
            // exactement comme la première fois.
            this.index = rang;
            this.runStep();
        };
    }

    // --- Le coup de main (remarque 254) --------------------------------------
    //
    // RÉMY, sur les idées pour les parcours donnés par un code : « Oui 1 et 2 ».
    // La seconde : « on lui proposerait d'abord le cours en images, puis trois
    // questions plus faciles, et enfin de refaire l'étape. Seul chez lui, c'est
    // là qu'il abandonne ». Ce que « plus facile » veut dire est dans
    // `core/coupDeMain.js` ; ici, les trois écrans.
    //
    // RIEN NE S'ÉCRIT PENDANT LES TROIS QUESTIONS. Ni la note, ni le bilan, ni
    // le direct du professeur ne doivent compter des questions qu'il n'a pas
    // données : `sansTrace` s'allume le temps du coup, et se rend après.

    /** Sans trace et hors essai : une boîte à jeux, un aperçu. Pas de bilan. */
    get sansBilan() { return this.sansTrace && !this.essai; }

    /** Un exercice à questions, en entraînement, dans une séance qui permet l'aide. */
    coupPossible(step) {
        if (!this.coursPossible(step)) return false;
        const activite = getActivity(step.exercise.activityId);
        return !!(activite && !activite.supports.autonomous && getGenerator(step.exercise.generatorId));
    }

    coursPossible(step) {
        return !!(step && step.exercise && !this.sansTrace && !step.bonus
            && !step.exercise.epreuve && !isEvaluation(this.policy)
            && this.policy.hints !== false);
    }

    coupDe(step) {
        return etapeDuCoup(step, paramSchemaOf(step.exercise), this.placesRatees);
    }

    async proposerLeCoursSeul(step) {
        const suite = document.getElementById('btn-run-next');
        if (!suite || !this.coursPossible(step)) return;
        const d = await this.diaporamaDe(step);
        if (!d || !suite.isConnected) return;
        const b = document.createElement('button');
        b.id = 'btn-run-cours';
        b.type = 'button';
        b.className = 'btn-toggle glass-btn run-screen-btn run-screen-btn--doux';
        b.textContent = 'Voir le cours';
        b.onclick = () => this.montrerLeCours(step, null);
        suite.after(b);
    }

    async diaporamaDe(step) {
        try {
            const { diaporamaPour } = await import('./diaporama.js');
            return diaporamaPour({ ...step.exercise, params: step.params });
        } catch (e) { return null; }
    }

    /**
     * 1 · LE COURS : les images de la notion, ou un exemple résolu pas à pas.
     *
     * @param {object|null} facile l'étape du coup, ou rien pour un jeu
     */
    async montrerLeCours(step, facile) {
        const d = await this.diaporamaDe(step);
        // L'ÉTAPE RESTE EN MAIN pendant le cours : le robot de l'exemple s'en
        // sert pour ramener l'élève ICI, et non dans un exercice isolé.
        this.step = step;
        this.stepStartedAt = Date.now();
        const suite = facile ? direLesQuestions(facile.plusFacile) : 'Refaire l\'étape';
        const continuer = () => {
            this.teardownStep();
            this.step = null;
            if (!facile) return this.runStep();
            this.coup = { step: facile, sansTrace: this.sansTrace };
            this.sansTrace = true;
            this.runStep();
            try { majFilSeance(); } catch (e) { /* jamais au détriment du jeu */ }
        };
        const exo = { ...step.exercise, params: step.params };
        const lecons = d ? [] : leconsDe(skillsOf(step.exercise).map(id => getSkill(id)), 1);
        this.canvas.innerHTML = `
            <div class="run-screen run-screen--learn cdm-ecran">
                ${d ? '<div class="cdm-cours" id="cdm-cours"></div>' : `
                <h2 class="run-screen-title">${escapeHtml(step.title)}</h2>
                ${lecons.map(l => `<div class="learn-lesson">${leconHtml(l)}</div>`).join('')}
                <div class="learn-exemple" id="learn-exemple"></div>`}
                <button id="btn-cdm-suite" type="button" class="btn-toggle ${d
        ? 'glass-btn run-screen-btn run-screen-btn--doux' : 'active run-screen-btn'}">${d
        ? 'Passer le cours' : escapeHtml(suite)}</button>
            </div>`;
        document.getElementById('btn-cdm-suite').onclick = continuer;
        if (d) {
            const { monterDiaporama } = await import('../ui/diaporamaUI.js');
            const boite = document.getElementById('cdm-cours');
            if (boite) monterDiaporama(boite, d, { fin: continuer, finDit: `${suite} →` });
        } else {
            this._exemple = this._exempleDe(exo);
            this._devoiles = 0;
            this._exempleJoue = false;
            this._peindreExemple(exo);
            this._jouerLExemple(exo);
        }
    }

    /** 3 · LES TROIS QUESTIONS SONT FAITES : on revient à l'étape. */
    finDuCoup() {
        const vraie = this.steps[this.index];
        const justes = this.itemsPremierCoup.size;
        const posees = this.itemsResolved.size;
        this.teardownStep();
        this.quitterLeCoup();
        this.step = null;
        const bien = justes >= 2;
        this.canvas.innerHTML = `
            <div class="run-screen">
                <div class="run-screen-icon" aria-hidden="true">${bien ? '👍' : '🌱'}</div>
                <h2 class="run-screen-title ${bien ? 'run-screen-title--ok' : ''}">${bien
        ? 'C\'est reparti\u00A0!' : 'Encore un peu de cours\u00A0?'}</h2>
                <p class="run-screen-text">${justes} sur ${posees} du premier coup. ${bien
        ? 'Maintenant, la vraie étape.'
        : 'Revois les images, ou tente quand même l\'étape : c\'est toi qui choisis.'}</p>
                <button id="btn-run-next" type="button" class="btn-toggle active run-screen-btn">Refaire l'étape</button>
                <button id="btn-cdm-encore" type="button"
                    class="btn-toggle glass-btn run-screen-btn run-screen-btn--doux">Revoir le cours</button>
            </div>`;
        document.getElementById('btn-run-next').onclick = () => this.runStep();
        document.getElementById('btn-cdm-encore').onclick = () => this.montrerLeCours(vraie, this.coupDe(vraie));
    }

    /** On rend la trace, quelle que soit la porte par laquelle on en sort. */
    quitterLeCoup() {
        if (!this.coup) return;
        this.sansTrace = this.coup.sansTrace;
        this.coup = null;
    }

    // --- Chronomètre --------------------------------------------------------
    //
    // Deux portées possibles :
    //   'etape'    un seul compte à rebours pour l'ensemble des questions ;
    //   'question' il repart à chaque question, et une question laissée sans
    //              réponse est comptée fausse — c'est un exercice de rapidité,
    //              pas une élimination.
    //
    // Il s'affiche dans l'en-tête, à côté de la progression : un filet de 6 px
    // collé au bord de la fenêtre ne se voit pas.

    startTimer(seconds, scope = 'etape') {
        this.stopTimer();
        this.currentTimeLimit = seconds || null;
        this.timerScope = scope;

        const box = document.getElementById('game-timer');
        if (!box) return;
        if (!seconds) { box.hidden = true; return; }

        box.hidden = false;
        const label = document.getElementById('game-timer-scope');
        if (label) label.textContent = scope === 'question' ? 'par question' : '';

        this.runTimerCycle(seconds);
    }

    /** Lance (ou relance) un compte à rebours de `seconds`. */
    runTimerCycle(seconds) {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timeLeft = seconds;
        this.paintTimer(seconds);

        this.timerInterval = setInterval(() => {
            // UN JEU DE CLASSE PAR-DESSUS, ET LE CHRONO S'ARRÊTE. Rémy : « quand
            // on fait un jeu de classe, il faut que l'élève reprenne à
            // l'endroit dans l'exercice ». La question l'attend sous le jeu
            // (mesuré : « 3 / 10 », la même question, avant et après) ; son
            // temps doit l'attendre aussi. Le signe est la sortie commune des
            // jeux de classe (sortieDuJeu.js), posée tant que le jeu est à
            // l'écran : pas d'état à tenir, rien à oublier de remettre. ET LE
            // COMPTE À REBOURS QUI L'ANNONCE (`.jdc-voile`) : douze secondes
            // qu'on lui prenait avant même que le jeu s'ouvre (mesuré : 35 s
            // avant l'annonce, 22 s à l'ouverture du jeu).
            if (document.querySelector('[data-jdc-sortie], .jdc-voile, [data-accueil-seance]')) return;
            this.timeLeft--;
            this.paintTimer(seconds);
            if (this.timeLeft <= 0) {
                clearInterval(this.timerInterval);
                this.timerInterval = null;
                if (this.timerScope === 'question') this.onQuestionTimeout();
                else this.endStep();
            }
        }, 1000);
    }

    paintTimer(total) {
        const value = document.getElementById('game-timer-value');
        const fill = document.querySelector('#game-timer .timer-ring-fill');
        const box = document.getElementById('game-timer');
        if (!value || !fill || !box) return;

        const reste = Math.max(0, this.timeLeft);
        value.textContent = reste;
        const circonference = 2 * Math.PI * 15.5;
        fill.style.strokeDasharray = String(circonference);
        fill.style.strokeDashoffset = String(circonference * (1 - reste / total));
        box.classList.toggle('timer--urgent', reste <= 5);
    }

    /**
     * Temps écoulé sur une question : elle est comptée fausse, la correction
     * s'affiche, puis on passe à la suivante. L'étape continue.
     */
    onQuestionTimeout() {
        if (!this.session || !this.session.current) return;
        const result = this.session.submit(null, {});
        const suite = () => {
            if (!this.step) return;
            if (this.compteAtteint()) return this.endStep();
            if (this.handle && this.handle.showNext) this.handle.showNext();
            this.runTimerCycle(this.currentTimeLimit);
        };
        if (result && result.dismissed) result.dismissed.then(suite);
        else suite();
    }

    stopTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = null;
        const box = document.getElementById('game-timer');
        if (box) box.hidden = true;
    }

    // --- Progression --------------------------------------------------------

    updateProgress() {
        // LE FIL DE LA SÉANCE SUIT LA MÊME CADENCE. Il répond à l'autre
        // question — « combien d'étapes me reste-t-il ? » — et il la répond
        // depuis le journal, avec la règle du serveur.
        try { majFilSeance(); } catch (e) { /* le fil n'empêche jamais de jouer */ }

        const box = document.getElementById('game-progress-container');
        const bar = document.getElementById('game-progress-bar');
        const text = document.getElementById('game-progress-text');
        if (!box || !bar || !text || !this.step) return;

        const total = this.step.nbItems;
        // Une seule question, aucune progression à montrer : « 0 / 1 » au-dessus
        // de l'atelier libre annonçait un décompte là où il n'y a rien à
        // compter, et faisait passer un espace de dessin pour un contrôle.
        if (total <= 1) { box.style.display = 'none'; return; }
        box.style.display = 'flex';
        const done = this.itemsResolved.size;
        const solved = this.itemsSolved.size;

        // QUAND C'EST LE TEMPS QUI BORNE, IL N'Y A PAS DE TOTAL. Un exercice
        // que l'élève s'est donné « pour cinq minutes » n'a pas de nombre de
        // questions prévu : le plafond interne — quarante — n'est qu'un garde-
        // fou, et l'afficher (« 0 / 40 ») annoncerait un devoir démesuré. On ne
        // dit alors que ce qui est vrai : le nombre de questions faites. Le
        // chronomètre de l'en-tête, lui, dit le reste.
        if (this.step.sansTotal) {
            const quoiT = this.step.exercise ? uniteDe(this.step.exercise.activityId, done || 2) : 'questions';
            box.classList.add('pg--sans-total');
            bar.style.width = '0%';
            text.innerHTML = `<span class="pg-compte">${done}</span>`
                + `<span class="pg-unite">&nbsp;${quoiT}</span>`;
            text.title = `${done} ${quoiT}`;
            return;
        }
        box.classList.remove('pg--sans-total');

        bar.style.width = `${Math.min(100, (done / total) * 100)}%`;
        // ON DIT CE QU'ON COMPTE. « 3 / 10 » au-dessus d'un plateau de six
        // paires laissait croire à dix plateaux ; c'est bien dix paires. Voir
        // `unite` dans le registre.
        const quoi = this.step.exercise ? uniteDe(this.step.exercise.activityId, total) : 'questions';
        // ET SUR UN TÉLÉPHONE, ON NE DIT QUE LE COMPTE. Rémy, au banc iPhone :
        // « la barre de progression est illisible », « écris juste 2/15, ce
        // sera suffisant ». La pastille ne fait que cinquante-huit pixels de
        // large : « 0 / 24 paires » y débordait des deux côtés et se retrouvait
        // rogné en « 5/24 aire ». Le mot part dans sa propre boîte, que la
        // feuille de style efface quand la place manque.
        // ET L'AFFICHAGE NE DÉPASSE JAMAIS, quoi qu'il arrive en amont : on ne
        // fait pas quatre choses sur trois demandées. Ceinture, après les
        // bretelles ci-dessus.
        const vus = Math.min(done, total);
        text.innerHTML = `<span class="pg-compte">${vus} / ${total}</span>`
            + `<span class="pg-unite">&nbsp;${quoi}</span>`;
        text.title = `${vus} / ${total} ${quoi}`;
        // En évaluation, on n'affiche pas le score en direct : cela induit une
        // pression inutile et modifie le comportement de l'élève.
        // LA BARRE PORTE DU BLANC : SA COULEUR EST CELLE QUI LE PORTE.
        //
        // MESURÉ par un balayage de tous les écrans d'exercice : le compte
        // « 3 / 10 », blanc et gras, sur la barre devenue verte — 2,6 de
        // contraste, là où la règle AA en demande 4,5. Sur les 216 exercices,
        // dès que le seuil est atteint.
        //
        // `--success` est un vert de PASTILLE, fait pour être vu ; `--success-fond`
        // est le même vert assombri jusqu'à porter du blanc (5,48), et il existe
        // déjà pour exactement cette raison — voir son commentaire dans
        // `css/base.css`, y compris le piège qu'il évite : prendre le jeton
        // TEXTE marcherait en clair et s'effondrerait en sombre, où c'est un
        // vert pâle. Il ne se redéfinit dans aucun thème, et c'est voulu.
        //
        // La même remarque vaut pour le dégradé d'avant : il finit déjà sur
        // `--accent-texte` (5,93) pour la même raison, réparée en son temps.
        bar.style.background = isEvaluation(this.policy)
            ? 'linear-gradient(90deg, var(--text-muted), var(--primary))'
            : (solved >= seuilRequis(this.step)
                ? 'var(--success-fond)'
                : 'linear-gradient(90deg, var(--primary), var(--accent-texte))');
    }

    // --- Fin ----------------------------------------------------------------

    teardownStep() {
        this.majBoutonPasser(null);
        this.stopTimer();
        if (this.handle && this.handle.destroy) this.handle.destroy();
        this.handle = null;
        if (this.session) this.session.finish();
        this.session = null;
        // ON DIT QU'ON NE VOIT PLUS RIEN, ET ON NE LAISSE PAS LE RELEVÉ
        // VIEILLIR. Trois minutes pendant lesquelles le professeur croirait son
        // élève sur une question qu'il a quittée, c'est trois minutes de
        // conseil donné à côté — voir `oublierLEcran` dans `ecran.js`.
        oublierLEcran();
        clearEngines();
        state.attemptContext = null;

        if (this.stepStartedAt && this.step) {
            const elapsed = Math.round((Date.now() - this.stepStartedAt) / 1000);
            if (elapsed > 0) state.addTime(this.step.exercise.id, elapsed);
            this.stepStartedAt = null;
        }
    }

    /**
     * @param {boolean} aborted  le parcours n'est pas allé au bout — c'est ce
     *   qui part au journal, et il faut que ce soit vrai : le professeur
     *   compte les séances terminées.
     * @param {Object} [opts]
     * @param {string} [opts.bilanQuandMeme] une phrase à poser au-dessus du
     *   bilan pour l'afficher MALGRÉ l'interruption.
     *
     *   DEUX INTERRUPTIONS QUI NE SE RESSEMBLENT PAS. L'élève qui ferme son
     *   exercice a choisi de partir : lui montrer un bilan serait le retenir.
     *   Le chronomètre qui tombe à zéro, lui, ne lui laisse pas le choix — et
     *   c'est l'instant où il a le plus besoin de savoir ce qu'il a réussi.
     *
     *   MESURÉ : `leMoment.js` promettait déjà « il enregistre ce qui a été
     *   fait, PUIS AFFICHE SON BILAN », et `finish(true)` sortait deux lignes
     *   avant le bilan. Le commentaire disait l'intention, le code faisait
     *   autre chose, et personne ne voyait rien.
     */
    finish(aborted = false, { bilanQuandMeme = '', arrete = null } = {}) {
        this.teardownStep();
        // AVANT TOUTE ÉCRITURE : le coup de main avait éteint la trace.
        this.quitterLeCoup();
        // La séance finie, on ne regarde plus où est l'élève.
        arreterLesSorties();
        // L'ÉCOUTE MEURT AVEC LE PARCOURS. Un runner fini qui écoute encore
        // rallumerait un bouton dans une page où il n'y a plus d'étape — et
        // dix parcours joués dans l'heure en laisseraient dix.
        document.removeEventListener('seance_distante', this._surSeance);
        reglerCalculatrice(null);
        this.step = null;
        this.hideStepNavigation();
        state.activeSequenceRunner = null;
        // Le fil n'a rien à dire sur l'accueil : il s'efface en même temps que
        // le parcours qu'il décrivait.
        try { cacherFilSeance(); } catch (e) { /* idem */ }

        if (!this.sansTrace) journal.emit(EventTypes.RUN_FINISHED, {
            runId: this.runId,
            pathId: this.path.id,
            aborted,
            // QUI A ARRÊTÉ ? L'élève qui ferme a choisi de partir ; la sonnerie
            // ne lui a pas laissé le choix. Le bilan de classe garde la
            // seconde (balayage de décembre, ligne B3 ; Rémy : « oui »).
            ...(arrete ? { arrete } : {}),
            durationSeconds: Math.round((Date.now() - this.startedAt) / 1000)
        });

        if (aborted && !bilanQuandMeme) return;

        // SANS TRACE, PAS DE BILAN (remarque 254) : il se calcule sur le
        // journal, où rien n'est écrit. Une boîte à jeux finissait donc sur
        // « Parcours terminé — 0 % » après un sans-faute. La fenêtre de partage
        // promet « pas de note, pas de bilan » : on revient à la boîte.
        if (this.sansBilan) return this.exit();

        // Le bilan est recalculé depuis le journal, pas depuis des compteurs
        // internes : c'est exactement ce que verra le professeur.
        const run = computeRuns(journal.all()).find(r => r.runId === this.runId);
        const bilan = avecLesReglages(gradeRun(run, this.policy), this.steps);
        // OÙ IL EN ÉTAIT, pour le résultat qu'il montrera (remarque 254) : un
        // élève arrêté à l'étape 2 sur 5 ne doit pas passer pour un élève fini.
        const faites = this.etapesFaites();
        const travail = this.travailCompte(faites);
        bilan.avancement = { faites: travail.filter(s => faites.has(s.stepId)).length, total: travail.length };

        document.dispatchEvent(new CustomEvent('sequence_completed', {
            detail: {
                runId: this.runId,
                totalTime: Math.round((Date.now() - this.startedAt) / 1000),
                stepCount: this.steps.length,
                totalErrors: bilan.totalQuestions - bilan.totalReussies,
                bilan,
                stats: { totalQuestions: bilan.totalQuestions, totalCorrect: bilan.totalReussies }
            }
        }));

        // LA CARTE DE FIGURE D'UNE SÉANCE FINIE — remarque 166. Rémy, pour les
        // gagner : « Finir une séance ». Demandée TOUT DE SUITE (le serveur la
        // tire, voir api/lib/cartes.php), montrée quand l'élève ferme son bilan.
        // On ne le fait JAMAIS attendre : il sort, et la carte s'ouvre par-dessus
        // dès qu'elle est là — ou pas du tout, hors ligne.
        const carte = (!aborted && this.isStudentPath && !this.essai && !this.sansTrace)
            ? import('../ui/cartesUI.js')
                .then(m => m.demanderLaCarte(this.runId).then(id => ({ m, id })))
                .catch(() => null)
            : null;

        import('../ui/reportUI.js').then(m => m.showRunReport(bilan, {
            onClose: () => {
                this.exit();
                if (carte) carte.then(r => (r && r.id ? r.m.montrerLaCarte(r.id) : null)).catch(() => {});
            },
            enTete: bilanQuandMeme
        }));
    }

    /**
     * L'élève ferme l'exercice — mais CE QUI EST FAIT EST FAIT.
     *
     * Fermer effaçait tout : un élève qui avait atteint le seuil et quittait
     * (parce que le jeu tournait en boucle, parce que la cloche a sonné)
     * retrouvait son étape vierge. Le travail était pourtant dans le journal,
     * et le seuil pourtant franchi — il n'y avait que la validation qui
     * manquait, faute d'être passé par `endStep`.
     *
     * On valide donc avant de partir, à la seule condition qui compte : le
     * seuil est atteint. Rien n'est offert, seulement rien n'est perdu.
     */
    abort() {
        if (this.step && this.isStudentPath && !this.coup) {
            const requis = seuilRequis(this.step);
            if (this.itemsSolved.size >= requis) {
                // AVEC CE QU'IL A FAIT, pas seulement « c'est fait ». Le
                // marqueur ne disait rien de plus que l'identifiant de
                // l'étape : le taux de réussite valait donc zéro, et l'élève
                // qui fermait une étape RÉUSSIE voyait son jeu de récompense
                // rester fermé — puni d'être parti quand la cloche a sonné.
                state.markStudentPathStepCompleted(this.step.stepId, {
                    runId: this.runId,
                    solved: this.itemsSolved.size,
                    questions: this.itemsResolved.size,
                    required: requis,
                    passed: true
                });
            }
        }
        this.finish(true);
    }

    /**
     * CE QUE LA PARTIE QUI VIENT DE FINIR A DONNÉ.
     *
     * La boîte à jeux en a besoin pour écrire son meilleur score dans le
     * navigateur du joueur, et elle ne doit pas aller le chercher dans les
     * entrailles du meneur : deux ensembles dont le nom peut changer demain.
     */
    bilanDeLaPartie() {
        return {
            reussies: this.itemsSolved ? this.itemsSolved.size : 0,
            posees: this.itemsResolved ? this.itemsResolved.size : 0
        };
    }

    exit() {
        clearEngines();
        reglerCalculatrice(null);
        const gl = document.getElementById('game-layer');
        gl.classList.remove('device-simulator', 'tablet-simulator');
        gl.style.display = 'none';
        if (this.onExit) return this.onExit();
        import('../ui/navigation.js').then(m => m.setTopNavMode(this.isStudentPath ? 'path' : 'grid'));
    }
}

function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
