// Éditeur de parcours (mode professeur).
//
// Deux changements de fond par rapport à la version précédente :
//
//  1. Une étape est une RÉFÉRENCE (`exerciseId` + surcharges), plus une copie
//     profonde de l'exercice. Les parcours enregistrés suivent donc les
//     corrections du catalogue, pèsent quelques centaines d'octets et sont
//     directement envoyables à une base de données.
//  2. Le parcours porte une POLITIQUE : entraînement ou évaluation notée.
//
// Sur la forme : plus de `window.xxx` appelés depuis des attributs `onclick`
// dans des chaînes HTML. Les gestionnaires sont posés en JS, ce qui supprime
// une dizaine de globales et rend l'échappement des données non négociable.

import { exercices, getExerciseById, paramSchemaOf, estNotable } from '../data/catalog.js';
import { state } from '../core/state.js';
import { barreHtml, brancherLaBarre as brancherLaBarreDEcriture } from './barreEcriture.js';
import { dureeDeLecture } from './decompteLecture.js';
import { accueilDe } from '../core/accueilSeance.js';
import { makePath, makeStep, formeImposee, makeMessage, estUnMessage, normalizePath, totalItems, memeContenu }
    from '../core/path.js';
import { TITRE_MAX, LONGUEUR_MAX, inviteDuMot, messageEnHtml } from '../core/messageEtape.js';
import { resolvePolicy, isEvaluation, describePolicy, MODES, politiqueDUneSeanceNeuve } from '../core/policy.js';
import { poserLeBandeauDesOutils, basculerLeBandeauDesOutils } from './bandeauOutils.js';
import { communDe, appliquerAuxEtapes } from '../core/reglagesGroupes.js';
import { ouvrirReglagesEtape, fermerReglagesEtape } from './reglagesEtape.js';
import { MAX_ETAPE } from '../core/seuilEtape.js';
import { creerHistorique } from '../core/historique.js';
import {
    mesuresParExercice, estimerEtape, estimerParcours,
    direDuree, tensionDuree, PHRASES_TENSION
} from '../core/dureeParcours.js';
import { natureDe } from '../core/duree.js';
import {
    resumeDeParcours, vueDeLExplorateur, quandLisible, instantDe, enBref
} from '../core/explorateurParcours.js';
import { initTiroirOnglets, montrerPanneau } from './tiroirParcours.js';
import { chapitresDe } from '../core/chapitres.js';
import { cadreDApercu } from '../core/presentation.js';
import { motDeRelance } from './apercuTiroir.js';
import { nomPropose, themesDExercice, domaineDExercice } from '../core/nomDeParcours.js';
import {
    renderGameConfigUI, renderPolicyEditor, conseilEtape, aApercuAide, direLesReglages
} from '../games/configUI.js';
import { lireZones, normaliserZones, zonesDuMode, modeZone, deroulePremierCoup } from '../core/aide.js';
import { zoneDeMarche } from '../core/progression.js';
import { showToast, showAlert, showConfirm, showModal } from './modal.js';
import { laZoneDeDepot } from './zoneDeDepotParcours.js';

let selectedStepId = null;

// --- Initialisation ---------------------------------------------------------

export function initBuilder() {
    const pathBox = document.getElementById('path-container');
    if (!pathBox) return;

    if (!state.currentPath.policy) state.currentPath.policy = resolvePolicy(null);

    // LE DÉPÔT ÉCOUTE SUR LA ZONE, L'ŒIL REGARDE LE CADRE.
    //
    // Rémy : « la zone ou on dragge pourrait aller jusqu'en bas mais le cadre
    // autour des exercices restent tel quel ». Les deux sont donc deux
    // éléments, et c'est `zoneDeDepotParcours.js` qui les nomme — le glisser au
    // doigt y lit la même règle.
    //
    // ON ALLUME QUAND MÊME LE CADRE quand on survole le vide sous lui : c'est
    // le seul signe qui dise « ton exercice tombera là ». L'éteindre dans les
    // 315 px du bas rendrait la zone muette, c'est-à-dire indiscernable de
    // celle d'avant la correction.
    const zone = laZoneDeDepot();
    zone.ondragover = (e) => {
        e.preventDefault();
        pathBox.classList.add('drag-over');
        if ([...(e.dataTransfer.types || [])].includes('text/mot')) poserLeFantomeDuMot(pathBox, rangDuDepot(e, pathBox));
    };
    zone.ondragleave = (e) => {
        // `dragleave` part AUSSI quand on passe du vide à un exercice, parce
        // qu'on entre alors dans un enfant de la zone. Mesuré : le cadre
        // clignotait à chaque ligne traversée. On ne l'éteint donc que si le
        // curseur a vraiment quitté la zone.
        if (!e.relatedTarget || !zone.contains(e.relatedTarget)) {
            pathBox.classList.remove('drag-over');
            retirerLeFantomeDuMot();
        }
    };
    zone.ondrop = (e) => handleDrop(e, pathBox);

    initNePlieRien();
    initNameInput();
    initPreviewModes();
    initToolbar();
    initVoletApercu();
    initPathBrowser();
    initPolicyPanel();
    initPresentationMode();
    initGameAccessPanel();
    initClassesPanel();
    initPortesProf();
    initBoutonDirect();
    initBoutonBibliotheque();
    initChapitresPanel();
    initHistorique();
    initOutilsMenu();
    renderTeacherPath();
}

// --- Mes classes ------------------------------------------------------------
//
// Chargé à la demande : l'écran des classes lit tout le journal de chaque
// élève pour recalculer les bilans, et un professeur qui monte un parcours
// n'en a pas besoin.

/**
 * LES DEUX PORTES DU PROFESSEUR, EN HAUT, AVEC LEUR NOM.
 *
 * Elles ne font qu'appuyer sur les boutons qui existent déjà — c'est le même
 * principe que le menu des réglages : aucune liste à tenir en double, et rien
 * ne se désaccorde le jour où l'un des deux écrans change.
 *
 * LA PORTE ACTIVE DIT OÙ L'ON EST, et elle doit le dire même quand on revient
 * par la croix de la fenêtre, pas par la porte. On surveille donc la PRÉSENCE
 * de l'espace des classes à l'écran plutôt que les clics : un état qu'on
 * déduit de ce qui est affiché ne peut pas mentir, alors qu'un état qu'on tient
 * à la main finit toujours par diverger.
 */
function initPortesProf() {
    const preparer = document.getElementById('top-btn-preparer');
    const classe = document.getElementById('top-btn-classe');
    if (!preparer || !classe) return;

    // TROIS LIEUX, ET UN SEUL ALLUMÉ (remarque 213). « En direct » l'est quand
    // la pièce montre un direct ou l'écran « Rien en direct » ; « Mes classes »
    // pour tout le reste de la pièce. Mesuré : sans cela, « Mes classes »
    // restait allumé sur l'écran « Rien en direct ».
    const direct = document.getElementById('top-btn-direct');
    const dire = (ouvert) => {
        const enDirect = ouvert && !!document.querySelector('#zone-classe .ec-rien, #zone-classe .ec-direct');
        classe.classList.toggle('active', ouvert && !enDirect);
        classe.setAttribute('aria-selected', String(ouvert && !enDirect));
        if (direct) {
            direct.classList.toggle('active', enDirect);
            direct.setAttribute('aria-selected', String(enDirect));
        }
        preparer.classList.toggle('active', !ouvert);
        preparer.setAttribute('aria-selected', String(!ouvert));
    };

    classe.onclick = () => {
        const b = document.getElementById('btn-classes');
        if (b) b.click();
    };
    preparer.onclick = () => {
        // Revenir à l'atelier, c'est refermer la pièce d'à côté — et c'est la
        // pièce elle-même qui sait comment (arrêter le battement du direct,
        // notamment). On le lui DEMANDE par un événement, on ne le fait pas à sa
        // place : importer son module au moment du clic ne marchait pas, parce
        // qu'il se charge à la demande et que le clic partait avant qu'il ne
        // soit là. Mesuré — la fonction appelée à la main refermait
        // parfaitement, le même clic ne refermait rien.
        document.dispatchEvent(new CustomEvent('fermer_la_classe'));
        const horsLigne = document.querySelector('#cl-racine');
        const croix = horsLigne && document.querySelector('.modal-overlay .modal-close');
        if (croix) croix.click();
        dire(false);
    };

    // LES DEUX ÉCRANS DE CLASSE, et ils n'ont pas le même toit : `ec-racine`
    // pour l'espace serveur, `cl-racine` pour le panneau hors ligne. Un garde-fou
    // du dépôt (tests/interfaceIds) m'a repris ici même : j'avais écrit
    // `classes-racine`, qui n'existe nulle part — la porte ne se serait jamais
    // allumée pour le panneau hors ligne, sans que rien ne le dise.
    // LA PIÈCE EST UNE SECTION DE LA PAGE, pas une fenêtre : on regarde si elle
    // est affichée. Le panneau hors ligne, lui, est resté une fenêtre — c'est
    // un écran de dépannage, on n'y passe pas l'heure.
    const regarder = () => {
        const zone = document.getElementById('zone-classe');
        dire((zone && !zone.hidden) || !!document.getElementById('cl-racine'));
    };
    // La pièce annonce ses allées et venues ; on relit alors le DOM, qui reste
    // la source de vérité. Un observateur seul ne suffisait pas : afficher la
    // section ne change qu'un attribut, et le surveiller sur tout le corps de
    // page ferait relire à chaque frappe dans un champ.
    document.addEventListener('classe_ouverte', regarder);
    document.addEventListener('classe_fermee', regarder);
    new MutationObserver(regarder).observe(document.body, { childList: true });
    // ET CE QUE LA PIÈCE MONTRE : passer d'un onglet de classe à l'autre ne
    // change que son contenu, deux niveaux plus bas. MESURÉ : en ne regardant
    // que ses enfants directs, « Mes classes » restait allumé sur l'écran
    // « Rien en direct ». `regarder` ne fait que deux bascules de classe : le
    // battement du direct, toutes les cinq secondes, ne le rend pas coûteux.
    const zone = document.getElementById('zone-classe');
    if (zone) new MutationObserver(regarder).observe(zone, { childList: true, subtree: true });
    regarder();
}

// --- « Le direct », qui s'allume quand un élève entre ------------------------
//
// Rémy : « dès qu'un élève se connecte, l'interface doit être réactive et faire
// apparaitre le bouton direct. Je pense qu'il faut le laisse[r] ». Et, le 16
// décembre : « Je ne mettrai pas mon emploi du temps » — la classe montrée est
// donc celle où il y a du monde, pas celle de l'heure.
//
// TOUTES LES QUINZE SECONDES, ET SEULEMENT ONGLET VISIBLE. Le serveur note un
// élève « vu » toutes les vingt secondes au plus ; regarder plus souvent ne
// verrait rien de plus tôt. Onglet caché, on ne demande rien ; on redemande
// en y revenant, tout de suite, puisque c'est le moment où il regarde.
const DIRECT_TOUTES_LES = 15000;

function initBoutonDirect() {
    const bouton = document.getElementById('top-btn-direct');
    if (!bouton) return;
    let classeId = null;
    let enCours = false;
    // Chargé avec le reste de l'espace professeur, au premier tour.
    let libelleDuDirect = () => null;

    // LE BOUTON EST TOUJOURS LÀ, IL N'EST VERT QUE QUAND QUELQU'UN EST LÀ.
    // Rémy, 17 décembre, après l'avoir vu disparaître : « j'aimerai le bouton
    // direct quand même même si il n'y a pas de direct, il n'y a pas de bouton
    // vert, c'est tout ». Sans personne en ligne, il ouvre la dernière classe
    // ouverte (retenue par espaceClasses.js), sinon la liste des classes.
    const montrer = (classes, connecte = true) => {
        bouton.hidden = !connecte;
        if (!connecte) { classeId = null; return; }
        const l = libelleDuDirect(classes);
        bouton.classList.toggle('tdir--calme', !l);
        if (l) {
            classeId = l.classId;
            bouton.querySelector('.tdir-classe').textContent = l.classe;
            bouton.querySelector('.tdir-nb').textContent = l.nb;
            bouton.setAttribute('aria-label', l.aria);
            bouton.title = l.aria;
            return;
        }
        // PERSONNE EN LIGNE : « En direct » ouvre l'écran qui dit comment en
        // lancer un (Rémy : « on explique qu'il faut passer dans mes classes,
        // mettre une séance en direct »).
        classeId = null;
        bouton.querySelector('.tdir-classe').textContent = 'En direct';
        bouton.querySelector('.tdir-nb').textContent = '';
        const dit = 'Ouvrir le direct — personne n\'est en ligne pour l\'instant';
        bouton.setAttribute('aria-label', dit);
        bouton.title = dit;
    };

    // UNE REQUÊTE TOUTES LES QUINZE SECONDES, JAMAIS PLUS. Rémy, 17 décembre :
    // « au secours, j'ai eu ip banned sur atout-math de la part d'ovh ».
    // MESURÉ avant cette correction, le direct ouvert : 64 appels
    // `/teacher/en-ligne` par minute, au lieu de 4. L'observateur ci-dessous
    // relançait la question à CHAQUE classe posée ou ôtée sur <body> — et le
    // direct en pose à chaque battement. Au collège, toute la classe sort par
    // la même adresse : OVH a vu une seule machine qui martelait le site.
    // D'où ce plancher, qui tient quelle que soit la raison de l'appel.
    let dernier = 0;
    const regarder = async (force = false) => {
        if (enCours || document.hidden) return;
        if (force !== true && Date.now() - dernier < DIRECT_TOUTES_LES - 1000) return;
        dernier = Date.now();
        if (!document.body.classList.contains('teacher-mode')) { montrer(null, false); return; }
        enCours = true;
        try {
            const { jetonProf } = await import('../core/verrouProf.js');
            if (!jetonProf()) { montrer(null, false); return; }
            const prof = await import('../core/espaceProf.js');
            libelleDuDirect = prof.libelleDuDirect;
            const { elevesEnLigne } = prof;
            const r = await elevesEnLigne();
            // Une erreur de réseau ne dit pas « personne » : on garde ce qu'on
            // montrait, plutôt que de faire clignoter le bouton.
            if (!r.erreur) montrer(r);
        } catch (e) { /* on retentera au prochain tour */ }
        finally { enCours = false; }
    };

    bouton.onclick = async () => {
        // UN CLIC VAUT UNE QUESTION FRAÎCHE : entre deux tours de quinze
        // secondes, un élève a pu entrer. Une requête par clic, pas plus.
        if (!classeId) await regarder(true);
        const { ouvrirEspaceClasses } = await import('./espaceClasses.js');
        ouvrirEspaceClasses(classeId ? { classeId } : { rienEnDirect: true });
    };

    setInterval(regarder, DIRECT_TOUTES_LES);
    document.addEventListener('visibilitychange', () => regarder());
    // Le professeur vient de s'identifier, ou de passer en mode professeur :
    // on n'attend pas quinze secondes. SEULEMENT ce passage-là — les autres
    // classes de <body> changent sans cesse, et ne disent rien du direct.
    let prof = document.body.classList.contains('teacher-mode');
    new MutationObserver(() => {
        const maintenant = document.body.classList.contains('teacher-mode');
        if (maintenant === prof) return;
        prof = maintenant;
        regarder(true);
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    regarder(true);
}

/**
 * « BIBLIOTHÈQUE » NE PARAÎT QUE POUR LE COMPTE QUI EN A UNE. On le demande au
 * serveur UNE fois par identification — pas toutes les quinze secondes : la
 * réponse ne change pas en cours de séance.
 */
function initBoutonBibliotheque() {
    const bouton = document.getElementById('top-btn-bibliotheque');
    if (!bouton) return;
    let pour = null;        // le jeton pour lequel on a la réponse
    const regarder = async () => {
        if (document.hidden || !document.body.classList.contains('teacher-mode')) return;
        const { jetonProf } = await import('../core/verrouProf.js');
        const j = jetonProf();
        const jeton = (j && j.token) || '';
        if (jeton === pour) return;
        if (!jeton) { pour = ''; bouton.hidden = true; return; }
        pour = jeton;
        const { auServeur } = await import('../core/espaceProf.js');
        const r = await auServeur('/teacher/bibliotheque', { action: 'ouverte' });
        // Réseau muet : on redemandera au prochain tour, sans rien conclure.
        if (r.erreur) { pour = null; return; }
        bouton.hidden = r.ouverte !== true;
    };
    bouton.onclick = () => import('./bibliotheque.js').then(m => m.ouvrirLaBibliotheque())
        .catch(() => showToast('La bibliothèque n\'a pas pu s\'ouvrir : vérifiez la connexion.', 'error'));
    setInterval(regarder, DIRECT_TOUTES_LES);
    new MutationObserver(() => regarder()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    regarder();
}

function initClassesPanel() {
    const btn = document.getElementById('btn-classes');
    if (!btn) return;
    btn.onclick = async () => {
        // DEUX ÉCRANS, ET C'EST LE SERVEUR QUI DÉCIDE LEQUEL.
        //
        // Rémy : « le "Mes classes" de la zone professeur est tellement nul, il
        // faut un vrai espace et là dans cet espace, je ne peux rien
        // configurer ». Le vrai espace existe maintenant — mais il ne peut
        // exister QUE s'il y a un serveur en face : sans serveur, il n'y a ni
        // classe, ni élève, ni billet, et rien à configurer.
        //
        // Identifié auprès d'un serveur, on ouvre l'espace. Sinon, l'ancien
        // panneau reste : c'est le mode hors ligne, celui d'un professeur qui
        // fait tourner le logiciel sur son portable et importe les fichiers de
        // progression à la main. Il est toujours juste, il n'est simplement
        // plus le principal.
        const { jetonProf } = await import('../core/verrouProf.js');
        if (jetonProf()) {
            const { ouvrirEspaceClasses } = await import('./espaceClasses.js');
            ouvrirEspaceClasses();
            return;
        }
        const { ouvrirClasses } = await import('./classesUI.js');
        ouvrirClasses();
    };
}

// --- Mes chapitres ----------------------------------------------------------
//
// Chargé à la demande, comme les classes : l'écran croise les cent exercices
// avec toute la progression, et on n'y va qu'en début d'année.

function initChapitresPanel() {
    const btn = document.getElementById('btn-chapitres');
    if (!btn) return;
    btn.onclick = async () => {
        const { ouvrirChapitres } = await import('./chapitresUI.js');
        ouvrirChapitres();
    };
}

// --- Accès aux jeux (libre / réservé / à débloquer) -------------------------

function initGameAccessPanel() {
    const btn = document.getElementById('btn-game-access');
    if (!btn) return;
    btn.onclick = async () => {
        const { getAccessConfig, saveAccessConfig, isGame } = await import('../core/gameAccess.js');
        openGameAccessModal(getAccessConfig(), saveAccessConfig, isGame);
    };
}

function openGameAccessModal(cfg, save, isGame) {
    let overlay = document.getElementById('game-access-modal');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'game-access-modal';
    overlay.className = 'modal-overlay';
    overlay.style.display = 'flex';

    const parDomaine = new Map();
    exercices.forEach(exo => {
        const dom = exo.tags.chemin[0];
        if (!parDomaine.has(dom)) parDomaine.set(dom, []);
        parDomaine.get(dom).push(exo);
    });

    const listeHtml = [...parDomaine.entries()].map(([dom, exos]) => `
        <div class="access-group">
            <div class="access-group-title">${escapeHtml(dom)}</div>
            ${exos.map(exo => `
                <label class="cfg-check access-row">
                    <input type="checkbox" data-reserved="${escapeHtml(exo.id)}"
                        ${cfg.reserved.includes(exo.id) ? 'checked' : ''}>
                    ${escapeHtml(exo.title)}${isGame(exo) ? ' <span class="access-tag-jeu">jeu</span>' : ''}
                </label>`).join('')}
        </div>`).join('');

    overlay.innerHTML = `
        <div class="glass-panel modal-panel-md">
            <div class="modal-header">
                <h3 class="modal-title">🔐 Accès aux jeux</h3>
                <button class="modal-close-btn" id="btn-close-game-access" aria-label="Fermer">&times;</button>
            </div>
            <p class="modal-text">Réglage enregistré sur CE poste : il s'applique au jeu libre de tous les
                élèves qui l'utilisent. Les parcours et les codes que vous donnez ne sont jamais bloqués.</p>

            <div class="cfg-group">
                <div class="cfg-group-title">Jeux à débloquer</div>
                <label class="cfg-check">
                    <input type="radio" name="access-mode" value="libre" ${!['progression', 'parcours'].includes(cfg.mode) ? 'checked' : ''}>
                    Tous les jeux sont accessibles librement
                </label>
                <!-- LE MODE QUE RÉMY A DEMANDÉ : « il faut aussi pouvoir
                     autoriser une zone de jeu si l'élève a fini le parcours ».
                     Il est en deuxième position, avant le compteur cumulé, et
                     c'est délibéré : c'est celui qui a un sens en classe. Le
                     travail du jour se referme chaque fois qu'on en donne un
                     nouveau, donc la récompense se remérite — au lieu d'être
                     acquise une fois pour toutes en octobre. -->
                <label class="cfg-check">
                    <input type="radio" name="access-mode" value="parcours" ${cfg.mode === 'parcours' ? 'checked' : ''}>
                    Les jeux s'ouvrent quand l'élève a fini son parcours
                </label>
                <label class="cfg-check">
                    <input type="radio" name="access-mode" value="progression" ${cfg.mode === 'progression' ? 'checked' : ''}>
                    Les jeux se débloquent au fil des bonnes réponses
                </label>
                <div class="cfg-field">
                    <label class="cfg-label" for="access-step">Bonnes réponses par jeu débloqué</label>
                    <input type="number" id="access-step" class="cfg-input cfg-input--num" min="5" max="500" value="${cfg.unlockStep}">
                </div>
                <p class="modal-text" style="margin:6px 0 0">Sans parcours en cours, rien
                   n'est fermé : on ne punit pas un élève de n'avoir pas fini un travail
                   qu'on ne lui a pas donné.</p>
            </div>

            <div class="cfg-group">
                <div class="cfg-group-title">Exercices réservés (jamais en jeu libre)</div>
                <div class="access-list">${listeHtml}</div>
            </div>

            <div class="modal-actions-center">
                <button id="btn-access-save" class="btn-toggle glass-btn primary active modal-btn-flex modal-btn-flex--primary">Enregistrer</button>
            </div>
        </div>`;
    document.body.appendChild(overlay);

    overlay.querySelector('#btn-close-game-access').onclick = () => overlay.remove();
    overlay.querySelector('#btn-access-save').onclick = () => {
        const mode = overlay.querySelector('[name="access-mode"]:checked').value;
        const step = parseInt(overlay.querySelector('#access-step').value, 10) || 30;
        const reserved = [...overlay.querySelectorAll('[data-reserved]:checked')]
            .map(cb => cb.dataset.reserved);
        save({ mode, unlockStep: step, reserved });
        overlay.remove();
        showToast('Réglages d\'accès enregistrés.', 'success');
    };
}

// --- Mode présentation (classe) ---------------------------------------------
//
// Pour projeter le parcours au tableau : la carte des mondes à gauche, et un
// aperçu PERMANENT de l'étape choisie à droite — cliquer sur un monde change
// l'exercice montré, sans quitter la vue d'ensemble.

function initPresentationMode() {
    const btn = document.getElementById('btn-presentation');
    if (!btn) return;
    btn.onclick = async () => {
        if (!state.currentPath.steps.length) {
            showAlert('Ajoutez au moins un exercice pour lancer la présentation.');
            return;
        }
        const [{ buildWorldMap }, { hydratePath }] = await Promise.all([
            import('./pathView.js'), import('../core/path.js')
        ]);
        const { steps } = hydratePath(state.currentPath);
        openPresentation(steps, buildWorldMap);
    };
}

function openPresentation(steps, buildWorldMap) {
    let overlay = document.getElementById('presentation-modal');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'presentation-modal';
    overlay.className = 'modal-overlay';
    overlay.style.display = 'flex';
    overlay.innerHTML = `
        <div class="glass-panel modal-panel-lg" style="width: 94vw; max-width: 1280px; height: 90vh; display: flex; flex-direction: column;">
            <div class="modal-header">
                <h3 class="modal-title">🗺️ ${escapeHtml(state.currentPath.name || 'Parcours')}</h3>
                <button class="modal-close-btn" id="btn-close-presentation" aria-label="Fermer">&times;</button>
            </div>
            <div class="presentation-body">
                <div class="presentation-map"></div>
                <div class="presentation-preview">
                    <div class="presentation-preview-title">
                        <span id="presentation-title"></span>
                        <span class="presentation-preview-rule" id="presentation-rule"></span>
                    </div>
                    <div class="presentation-preview-canvas" id="presentation-canvas">
                        <div class="presentation-scene" id="presentation-scene"></div>
                    </div>
                    <div class="presentation-nav">
                        <button type="button" id="presentation-prev" aria-label="Étape précédente">←<span> Précédente</span></button>
                        <span class="presentation-nav-pos" id="presentation-pos"></span>
                        <button type="button" id="presentation-next" aria-label="Étape suivante"><span>Suivante </span>→</button>
                    </div>
                </div>
            </div>
        </div>`;
    document.body.appendChild(overlay);

    const canvas = overlay.querySelector('#presentation-canvas');
    const scene = overlay.querySelector('#presentation-scene');
    const titre = overlay.querySelector('#presentation-title');
    const regle = overlay.querySelector('#presentation-rule');
    const pos = overlay.querySelector('#presentation-pos');
    const prev = overlay.querySelector('#presentation-prev');
    const next = overlay.querySelector('#presentation-next');

    // L'aperçu est une SCÈNE mise à l'échelle, pas un exercice écrasé.
    //
    // Un exercice a besoin d'une place minimale : sous 400 × 520, un pavé
    // numérique ou un rapporteur dépassent, et on ne voyait plus le bouton de
    // validation. On lui donne donc toujours cette place — quitte à la
    // réduire ensuite d'un coup de zoom. L'aperçu montre alors exactement ce
    // que l'élève verra, en plus petit, plutôt qu'un morceau d'exercice.
    const caler = () => {
        const r = canvas.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const w = Math.max(r.width, 400), h = Math.max(r.height, 520);
        const k = Math.min(r.width / w, r.height / h, 1);
        scene.style.width = `${w}px`;
        scene.style.height = `${h}px`;
        scene.style.transform =
            `translate(${(r.width - w * k) / 2}px, ${(r.height - h * k) / 2}px) scale(${k})`;
    };

    let courant = 0;
    const montrer = async (i) => {
        const step = steps[i];
        if (!step) return;
        courant = i;
        titre.textContent = `${i + 1}. ${step.title}`;
        // Combien de questions, combien pour valider : c'est ce que la classe
        // demande en premier quand on projette le parcours.
        const src = state.currentPath.steps[i] || {};
        const nb = src.nbItems ?? step.nbItems;
        const seuil = src.threshold ?? nb;
        regle.textContent = !nb ? ''
            : (getExerciseById(src.exerciseId || step.exerciseId) || {}).epreuve
                ? `${nb} questions · épreuve notée`
                : `${nb} question${nb > 1 ? 's' : ''} · ✔ ${seuil} pour valider`;
        pos.textContent = `${i + 1} / ${steps.length}`;
        prev.disabled = i === 0;
        next.disabled = i === steps.length - 1;
        overlay.querySelectorAll('.world-node').forEach((n, j) =>
            n.classList.toggle('world-node--current', j === i));
        caler();
        const { launchPreview } = await import('../games/engine.js');
        launchPreview(step.exercise, scene, step.params, { muet: true });
    };

    prev.onclick = () => montrer(Math.max(0, courant - 1));
    next.onclick = () => montrer(Math.min(steps.length - 1, courant + 1));

    const map = buildWorldMap(steps, {
        allUnlocked: true,
        // LE PROFESSEUR VOIT SA SÉANCE ENTIÈRE, jeux compris. Côté élève ils
        // restent cachés jusqu'à ce qu'ils soient gagnés (voir `visibles` dans
        // ui/pathView.js) — mais celui qui l'a composée doit pouvoir la relire.
        montrerCadeaux: true,
        onNodeClick: (i) => montrer(i)
    });
    overlay.querySelector('.presentation-map').appendChild(map);

    const surResize = () => caler();
    window.addEventListener('resize', surResize);

    overlay.querySelector('#btn-close-presentation').onclick = async () => {
        window.removeEventListener('resize', surResize);
        const [{ clearEngines }, { destroyAllDemoCursors }] = await Promise.all([
            import('../core/timers.js'), import('../core/demoPointer.js')
        ]);
        clearEngines();
        destroyAllDemoCursors();
        overlay.remove();
    };

    montrer(0);
}

/**
 * OÙ L'ON A LÂCHÉ — le rang, et non la fin de la liste.
 *
 * Rémy : « pour le drag drop d'exercice, il faut mettre l'exercice drag à
 * l'endroit où on l'a posé, pas à la fin. » Le réordonnancement le faisait
 * déjà ; un exercice VENANT DU CATALOGUE, lui, tombait toujours en dernier —
 * il fallait le déposer puis le remonter à la main, geste par geste. C'est
 * pourtant le même calcul : on cherche la première étape dont on a lâché
 * au-dessus du milieu.
 */
function rangDuDepot(e, pathBox) {
    const rows = [...pathBox.querySelectorAll('.path-step')];
    for (let i = 0; i < rows.length; i++) {
        const rect = rows[i].getBoundingClientRect();
        if (e.clientY < rect.top + rect.height / 2) return i;
    }
    return rows.length;
}

// LE FANTÔME DU MESSAGE. Rémy : « j'aimerais bien voir le fantôme du
// message ». Pendant le glisser, le parcours n'allumait que son cadre : on
// lâchait sans savoir entre quels exercices le mot tomberait. Le fantôme
// occupe la place exacte que `rangDuDepot` donnera au dépôt — il n'est PAS
// une `.path-step`, sans quoi il se compterait lui-même et décalerait le rang.
function poserLeFantomeDuMot(pathBox, rang) {
    let f = document.querySelector('[data-fantome-mot]');
    if (!f) {
        f = document.createElement('div');
        f.className = 'pmf-fantome';
        f.setAttribute('data-fantome-mot', '');
        f.setAttribute('aria-hidden', 'true');
        f.innerHTML = '<span class="pmf-bulle">💬</span><span class="pmf-texte">Le message se posera ici</span>';
    }
    if (f.dataset.rang === String(rang) && f.isConnected) return;
    f.dataset.rang = String(rang);
    const rows = [...pathBox.querySelectorAll('.path-step')];
    if (rows[rang]) rows[rang].before(f);
    else if (rows.length) rows[rows.length - 1].after(f);
    else pathBox.prepend(f);
}

function retirerLeFantomeDuMot() {
    document.querySelectorAll('[data-fantome-mot]').forEach(f => f.remove());
}

function handleDrop(e, pathBox) {
    e.preventDefault();
    pathBox.classList.remove('drag-over');
    retirerLeFantomeDuMot();

    const reorderIdx = e.dataTransfer.getData('text/reorder');
    const exerciseId = e.dataTransfer.getData('text/plain');
    const steps = state.currentPath.steps;
    const rang = rangDuDepot(e, pathBox);

    if (reorderIdx !== '') {
        const from = parseInt(reorderIdx, 10);
        let to = rang;
        if (from !== to) {
            const item = steps.splice(from, 1)[0];
            if (from < to) to--;
            steps.splice(to, 0, item);
            renderTeacherPath();
        }
        return;
    }

    const dossier = e.dataTransfer.getData('text/dossier');
    if (dossier !== '') {
        ajouterLeDossier(dossier === '' ? [] : dossier.split(' > '), rang);
        return;
    }

    // UN MOT DU PROFESSEUR, DÉPOSÉ À SA PLACE.
    //
    // Rémy, devant la fenêtre d'écriture de la première version : « c'est hyper
    // vieillot et en fait l'idéal est de pouvoir faire glisser en drag drop une
    // ligne de texte entre les exercices et on écrit directement non ? »
    //
    // IL A RAISON SUR LES DEUX POINTS, et le second est le plus important : un
    // mot sert à expliquer ce qui se passe ENTRE deux exercices précis. Le
    // poser d'abord à la fin, puis le remonter, c'est faire en deux gestes ce
    // que le glisser fait en un — et c'est le geste que ce panneau emploie
    // déjà pour tout le reste.
    if (e.dataTransfer.getData('text/mot') !== '') {
        ajouterUnMot(rang);
        return;
    }

    if (exerciseId && getExerciseById(exerciseId)) {
        addStep(exerciseId, rang);
    }
}

/** Au-delà, on demande : un chapitre entier peut faire une heure et demie. */
const LOT_SANS_QUESTION = 6;

/**
 * Verser un dossier entier dans le parcours.
 *
 * C'est le geste que le classement par chapitre rend possible : on tire
 * « 6ème › Fractions » dans la colonne du milieu et la séance est montée. Au
 * delà de six exercices on demande confirmation — un chapitre de vingt fait un
 * parcours d'une heure et demie, et un glissement se fait vite.
 */
export async function ajouterLeDossier(path, rang) {
    const { exercicesDuDossier } = await import('./navigation.js');
    const lot = exercicesDuDossier(path);
    const nom = path.length ? path[path.length - 1] : 'tout le catalogue';

    if (!lot.length) {
        showToast(`« ${nom} » ne contient aucun exercice.`, 'error');
        return;
    }

    const verser = () => {
        const steps = state.currentPath.steps;
        // Le dossier se verse là où on l'a lâché, comme un exercice seul — et
        // dans son ordre : la première étape du lot prend le rang du dépôt.
        const debut = Number.isInteger(rang)
            ? Math.max(0, Math.min(rang, steps.length)) : steps.length;
        lot.forEach((exo, i) => {
            // Le compte naturel de l'exercice, pas dix pour tout le monde :
            // une grille de sudoku n'est pas une question de calcul mental.
            const n = conseilEtape({ exerciseId: exo.id });
            const step = makeStep(exo.id, {}, { nbItems: n, threshold: Math.ceil(n * 0.7) });
            steps.splice(debut + i, 0, step);
        });
        renderTeacherPath();
        showToast(`${lot.length} exercices de « ${nom} » ajoutés au parcours.`, 'success');
    };

    if (lot.length > LOT_SANS_QUESTION) {
        showConfirm(
            `« ${nom} » contient ${lot.length} exercices. Les ajouter tous au parcours ?`,
            verser,
            { bouton: `Ajouter les ${lot.length} exercices`, doux: true }
        );
        return;
    }
    verser();
}

/**
 * @param {string} exerciseId
 * @param {number} [rang]  où l'insérer ; à la fin quand on ne dit rien — c'est
 *                         le cas du clic depuis le tiroir, qui n'a pas de
 *                         point de dépôt.
 */
export function addStep(exerciseId, rang) {
    const exo = getExerciseById(exerciseId);
    if (!exo) return;
    // LE QCM DU PROFESSEUR SE CHOISIT AVANT DE SE POSER : une étape « QCM »
    // sans QCM n'aurait rien à montrer à l'élève. La fenêtre en propose un
    // rangé, ou en fait coller un nouveau, et pose l'étape réglée — son
    // identifiant, son titre, son nombre de questions (docs/qcm.md).
    if (exo.id === 'qcm-prof') {
        import('./fenetreQcm.js').then(({ ouvrirLaFenetreDuQcm }) => ouvrirLaFenetreDuQcm({
            quandChoisi: ({ id, titre, questions }) => {
                const step = makeStep('qcm-prof', { qcm: id, titre, questions },
                    { nbItems: questions, threshold: 0, titre });
                const etapes = state.currentPath.steps;
                const ici = Number.isInteger(rang) ? Math.max(0, Math.min(rang, etapes.length)) : etapes.length;
                etapes.splice(ici, 0, step);
                renderTeacherPath();
                showToast(`« ${titre} » ajouté à la séance — ${questions} question${questions > 1 ? 's' : ''}.`, 'success', 5000);
            }
        }));
        return;
    }
    const n = conseilEtape({ exerciseId });
    const step = makeStep(exerciseId, {}, { nbItems: n, threshold: Math.ceil(n * 0.7) });
    const steps = state.currentPath.steps;
    const ou = Number.isInteger(rang) ? Math.max(0, Math.min(rang, steps.length)) : steps.length;
    steps.splice(ou, 0, step);
    renderTeacherPath();

    // ON PRÉVIENT, ON N'INTERROMPT PAS.
    //
    // Rémy : « on ajoute, et là paf, une notif qui te dit que tu peux régler
    // l'exercice via un bouton réglages dédié ».
    //
    // Avant, l'ajout OUVRAIT les réglages tout seul — sauf sur téléphone, où
    // l'on avait dû le désactiver parce qu'un panneau plein écran après chaque
    // ajout empêchait d'en ajouter deux à la suite. Le défaut était le même sur
    // grand écran, simplement moins violent : on venait d'en chercher un dans
    // le catalogue, et l'on se retrouvait devant un formulaire.
    //
    // ET L'AVIS N'A PLUS DE BOUTON.
    //
    // Rémy : « Dans le toast où tu proposes de régler l'exercice, le régler ne
    // fonctionne pas, mais ne le mets pas. On règle en cliquant. »
    //
    // Mesuré chez moi, le bouton OUVRAIT bien la fenêtre de réglages — je le
    // dis parce que c'est vrai, pas pour discuter : un bouton qui échoue chez
    // celui qui s'en sert vaut moins que pas de bouton du tout. Et il avait de
    // toute façon deux défauts que la mesure montre : 32 px de haut, sous la
    // règle des 44 qu'on tient partout, et six secondes pour le viser.
    //
    // L'avis dit donc le GESTE, qui lui ne disparaît pas au bout de six
    // secondes : l'étape est là, sous les yeux, et un clic dessus l'ouvre.
    showToast(`${exo.title} ajouté — clique dessus pour le régler.`, 'success', 5000);
}

// --- Rendu de la liste d'étapes ---------------------------------------------

// --- Annuler / refaire ------------------------------------------------------
//
// UN SEUL POINT D'ACCROCHE : toutes les modifications du parcours — ajout,
// suppression, duplication, réordonnancement, réglages d'une étape, barème,
// « Nouveau parcours », chargement d'un parcours enregistré — passent par
// `renderTeacherPath()`. On y prend l'état, et rien ne peut donc échapper à
// l'historique par oubli.
//
// L'état retenu comprend l'IDENTIFIANT du parcours en plus de son contenu :
// annuler un « Nouveau parcours » sans lui rendrait ses étapes mais pas son
// identité, et l'enregistrement suivant aurait fabriqué un doublon.

let histoire = null;
let enTrainDeRejouer = false;

const etatDuParcours = () => ({
    chemin: state.currentPath,
    cheminId: state.currentPathId || null
});

function retenirLEtat() {
    if (enTrainDeRejouer) return;
    if (!histoire) histoire = creerHistorique(etatDuParcours());
    else histoire.enregistrer(etatDuParcours());
    majBoutonsHistorique();
}

/**
 * DÉPLACER UNE ÉTAPE D'UN CRAN — le geste que la tablette n'avait pas.
 *
 * L'ordre des étapes ne se changeait QUE par glisser-déposer HTML5
 * (`row.draggable`), et cette API ne répond pas au doigt. Mesuré sur un
 * contexte iPad 1024 × 1366 : appui long de 700 ms puis glissé en douze pas,
 * l'ordre ne bougeait pas d'un millimètre. Sur tablette, un parcours se
 * construisait donc dans l'ordre où l'on avait cliqué, définitivement.
 *
 * DEUX BOUTONS PLUTÔT QU'UN GLISSEMENT TACTILE, et c'est un choix. Le
 * glissement au doigt existe déjà ailleurs (`enableTouchDragToPath`) et
 * pourrait se rebrancher ici — mais il ne servirait qu'au doigt. Deux flèches
 * servent au doigt, à la souris qui vise mal, et au CLAVIER : ce sont trois
 * publics pour le même bouton, dont un qui n'avait aucun chemin du tout.
 */
export function deplacerEtape(stepId, sens) {
    const steps = state.currentPath.steps;
    const de = steps.findIndex(s => s.stepId === stepId);
    if (de < 0) return false;
    const vers = de + (sens < 0 ? -1 : 1);
    if (vers < 0 || vers >= steps.length) return false;
    const item = steps.splice(de, 1)[0];
    steps.splice(vers, 0, item);
    renderTeacherPath();
    // ON REND LE CLAVIER À LA FLÈCHE QU'ON VIENT D'UTILISER. `renderTeacherPath`
    // refait toutes les rangées : sans cela, celui qui déplace une étape de
    // trois crans doit repartir du haut de la page à chaque cran.
    requestAnimationFrame(() => {
        const rangee = document.querySelector(`.path-step[data-step-id="${stepId}"]`);
        const bouton = rangee && rangee.querySelector(`[data-sens="${sens < 0 ? 'haut' : 'bas'}"]`);
        if (bouton && !bouton.disabled) bouton.focus();
        else if (rangee) rangee.querySelector('[data-sens]')?.focus();
    });
    return true;
}

function appliquerEtat(etat) {
    if (!etat) return;
    enTrainDeRejouer = true;
    state.currentPath = etat.chemin;
    state.currentPathId = etat.cheminId;
    // ANNULER NE DOIT PAS REFERMER LE PANNEAU QU'ON REMPLISSAIT.
    //
    // `selectedStepId = null` faisait qu'UN SEUL Ctrl+Z — celui qui défait le
    // dernier réglage — vidait et refermait le volet des propriétés, et
    // désurlignait l'étape. Mesuré : panneau ouvert sur « Addition de
    // Fractions », deux clics sur « + », un Ctrl+Z → panneau fermé, vide, étape
    // plus surlignée. Pour corriger un réglage de trop, le professeur devait
    // retrouver son étape et tout rouvrir.
    //
    // Or annuler ne change pas ce qu'on REGARDE, seulement ce qu'on a fait. On
    // ne lâche l'étape que si elle a réellement disparu du parcours — auquel cas
    // le volet n'a plus d'objet.
    const etapes = (state.currentPath && state.currentPath.steps) || [];
    if (selectedStepId && !etapes.some(s => s.stepId === selectedStepId)) {
        selectedStepId = null;
    }
    const aGarder = selectedStepId;
    const input = document.getElementById('path-name-input');
    if (input) input.value = state.currentPath.name || '';
    renderTeacherPath();
    // `renderTeacherPath` redessine les rangées : le volet doit se remettre sur
    // l'étape, avec ses valeurs d'APRÈS l'annulation.
    if (aGarder) selectStep(aGarder);
    enTrainDeRejouer = false;
    majBoutonsHistorique();
}

export function annulerParcours() {
    if (!histoire || !histoire.peutAnnuler()) return;
    appliquerEtat(histoire.annuler());
}

export function refaireParcours() {
    if (!histoire || !histoire.peutRefaire()) return;
    appliquerEtat(histoire.refaire());
}

function majBoutonsHistorique() {
    // ON CACHE, ON NE GRISE PAS — la règle que Rémy a posée pour cette barre, et
    // qui vaut ici aussi : « l'icône play et lien n'apparaissent que lorsque
    // l'on charge un parcours. Undo et Redo, pareil. »
    //
    // « Refaire » est le cas le plus net : il n'a de sens qu'entre un « annuler »
    // et le geste suivant, c'est-à-dire presque jamais. Grisé, il occupait en
    // permanence un carré qu'il fallait lire pour comprendre qu'il ne servait
    // pas ; absent, il ne demande rien, et son apparition DIT qu'il y a
    // quelque chose à refaire.
    const cacher = (id, peut) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.disabled = !peut;
        el.hidden = !peut;
    };
    cacher('btn-path-undo', !!(histoire && histoire.peutAnnuler()));
    cacher('btn-path-redo', !!(histoire && histoire.peutRefaire()));
}

// --- Mes outils : un bouton, quatre noms -------------------------------------
//
// Le menu se CONSTRUIT À PARTIR DES BOUTONS CACHÉS : leur infobulle donne le
// libellé, leur icône est clonée, et cliquer une ligne clique le bouton. Aucune
// liste à tenir à jour en double, et un outil ajouté demain apparaît ici tout
// seul dès qu'il porte la classe.
// « Mes classes » N'EST PLUS ICI : elle a sa porte, en haut, avec son nom.
// L'engrenage ne garde que ce qui est vraiment un réglage — ranger ses
// chapitres, décider de l'accès aux jeux, entrer ou sortir ses données.
//
// « Réglages par défaut » EN TÊTE (remarque 140) : c'est le seul de la liste
// qui soit un réglage au sens où Rémy l'entend — ce que voient ses élèves.
// L'« ESPACE D'ESSAIS » EN DERNIER : Rémy, « plutôt que des boutons
// disséminés partout ». On ne s'en sert pas tous les jours, mais on sait où.
const OUTILS = ['btn-reglages-defaut', 'btn-chapitres', 'btn-game-access', 'btn-open-import-export-teacher',
    'btn-espace-essais'];

function initOutilsMenu() {
    const btn = document.getElementById('btn-outils-prof');
    const menu = document.getElementById('outils-menu');
    if (!btn || !menu) return;

    // LE BOUTON CACHÉ DES RÉGLAGES PAR DÉFAUT ouvre sa fenêtre : la ligne du
    // menu le clique, comme les trois autres.
    const defaut = document.getElementById('btn-reglages-defaut');
    if (defaut) {
        defaut.onclick = () => import('./reglagesParDefaut.js')
            .then(m => m.ouvrirReglagesParDefaut()).catch(() => {});
    }
    const essais = document.getElementById('btn-espace-essais');
    if (essais) {
        essais.onclick = () => import('./essaiChargeUI.js')
            .then(m => m.ouvrirLEspaceDEssais()).catch(() => {});
    }

    menu.innerHTML = '';
    OUTILS.forEach(id => {
        const source = document.getElementById(id);
        if (!source) return;
        const ligne = document.createElement('button');
        ligne.type = 'button';
        ligne.className = 'outils-item';
        ligne.setAttribute('role', 'menuitem');
        // « Mes classes : suivre les progressions » → « Mes classes », et le
        // reste en explication sous le nom.
        const [nom, ...suite] = (source.title || source.ariaLabel || '').split(' : ');
        const icone = source.querySelector('svg');
        if (icone) ligne.appendChild(icone.cloneNode(true));
        const texte = document.createElement('span');
        texte.className = 'outils-texte';
        texte.innerHTML = '<span class="outils-nom"></span><span class="outils-aide"></span>';
        texte.querySelector('.outils-nom').textContent = nom;
        texte.querySelector('.outils-aide').textContent = suite.join(' : ');
        ligne.appendChild(texte);
        ligne.onclick = () => { fermerOutils(); source.click(); };
        menu.appendChild(ligne);
    });

    const fermerOutils = () => {
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
    };
    // POSÉ EN FIXE, ET NON DANS LE FLUX. Un menu absolu se fait couper par le
    // premier ancêtre qui masque son débordement — ici la colonne du milieu,
    // et sur téléphone il ne restait qu'une bande. En fixe, il ne dépend que
    // de la fenêtre, et on le recale pour qu'il n'en sorte pas.
    //
    // ET DANS LE CORPS DE LA PAGE, PAS DANS LA BARRE. Remarque 140, Rémy :
    // « pb de recouvrement » — capture à l'appui, « rganiser mes chapitres ».
    // Le fixe ne suffisait pas : un ancêtre de la barre forme sa propre pile,
    // plus basse que la colonne de gauche, et un enfant ne sort jamais de la
    // pile de ses parents, quel que soit son `z-index`. MESURÉ à 1430 × 732
    // (`tools/tmp/r140menu.mjs`) : au bord gauche des trois lignes du menu,
    // `elementFromPoint` répondait `drill-content` — la colonne passait
    // devant. Posé dans `<body>`, le menu n'a plus d'autre pile que la sienne.
    if (menu.parentElement !== document.body) document.body.appendChild(menu);
    // IL S'OUVRE VERS LA DROITE, depuis le bord gauche du bouton : c'est là
    // que l'œil l'attend, et c'est là qu'il y a de la place — calé sur le bord
    // DROIT, il débordait sur la colonne des parcours. On ne le cale à droite
    // que s'il sortirait de l'écran.
    const placer = () => {
        const r = btn.getBoundingClientRect();
        menu.style.top = `${Math.round(r.bottom + 8)}px`;
        const large = menu.offsetWidth;
        const gauche = r.left + large <= window.innerWidth - 8 ? r.left : r.right - large;
        menu.style.left = `${Math.round(Math.max(8, Math.min(gauche, window.innerWidth - large - 8)))}px`;
    };

    btn.onclick = (e) => {
        e.stopPropagation();
        const ouvert = !menu.hidden;
        menu.hidden = ouvert;
        btn.setAttribute('aria-expanded', String(!ouvert));
        if (!ouvert) placer();
    };
    window.addEventListener('resize', () => { if (!menu.hidden) placer(); });
    // Un clic ailleurs ou la touche d'échappement referment : un menu qui reste
    // ouvert derrière l'écran suivant finit par recouvrir ce qu'on regarde.
    document.addEventListener('click', (e) => {
        if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) fermerOutils();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermerOutils(); });
}

function initHistorique() {
    const annuler = document.getElementById('btn-path-undo');
    const refaire = document.getElementById('btn-path-redo');
    if (annuler) annuler.onclick = annulerParcours;
    if (refaire) refaire.onclick = refaireParcours;

    // Ctrl+Z, Ctrl+Y, Ctrl+Maj+Z — et jamais pendant qu'on tape le nom du
    // parcours : là, Ctrl+Z doit défaire une lettre, pas une demi-heure.
    document.addEventListener('keydown', (e) => {
        if (!state.isTeacherMode) return;
        if (!(e.ctrlKey || e.metaKey)) return;
        const ou = document.activeElement;
        if (ou && /^(INPUT|TEXTAREA|SELECT)$/.test(ou.tagName)) return;
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) { e.preventDefault(); annulerParcours(); }
        else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); refaireParcours(); }
    });

    majBoutonsHistorique();
}

/**
 * « ≈ 25 à 40 min », coloré selon que la séance tient ou non dans l'heure.
 *
 * C'est le seul chiffre du bandeau qu'on lit pour DÉCIDER — le reste décrit ce
 * qu'on a mis, celui-ci dit si ça passe.
 */
function pastilleDuree(steps) {
    // UN MOT NE DURE PAS DIX QUESTIONS. Il passait pour une « notion » inconnue
    // de dix questions : un mot vide faisait passer « 4 à 8 min » à « 6 à 15 min »
    // (mesuré, remarque 234). `tools/relireUneSeance.mjs` les écartait déjà.
    const etapes = steps.filter(s => !estUnMessage(s)).map(s => {
        const exo = getExerciseById(s.exerciseId);
        return exo
            ? { exerciceId: exo.id, nature: natureDe(exo), questions: s.nbItems || 10 }
            : { exerciceId: s.exerciseId, nature: 'notion', questions: s.nbItems || 10 };
    });
    const d = estimerParcours(etapes, mesuresDuJournal);
    const tension = tensionDuree(d.max);

    const el = document.createElement('span');
    el.className = `path-duree path-duree--${tension}`;
    el.textContent = `${d.mesurees === d.total && d.total ? '' : '≈ '}${direDuree(d.min, d.max)}`;
    el.title = PHRASES_TENSION[tension]
        + (d.mesurees
            ? `\n${d.mesurees} exercice${d.mesurees > 1 ? 's' : ''} sur ${d.total} : durée MESURÉE `
              + 'sur les réponses déjà enregistrées.'
            : '\nEstimation d\'après la nature des exercices — elle se précisera '
              + 'dès que les élèves auront répondu.');
    return el;
}

/**
 * LES COMMANDES QUI APPARTIENNENT AU PARCOURS ne s'affichent qu'avec lui.
 *
 * Rémy : « pour la zone prof, plein d'icônes n'ont pas à apparaître tant que
 * le parcours n'est pas chargé ; en fait il y a mode et barème par exemple qui
 * appartient au parcours. »
 *
 * IL A MIS LE DOIGT SUR LA BONNE QUESTION : À QUOI CHAQUE BOUTON APPARTIENT-IL ?
 * Neuf des onze commandes de cette barre ne veulent rien dire sans étapes —
 * « Mode & barème » règle la notation D'UN parcours, « Tester » le joue,
 * « Code Élève » le distribue, l'imprimante l'imprime, les trois aperçus
 * montrent ses écrans. Un professeur qui arrive sur une page vide les voit
 * pourtant toutes, et doit deviner lesquelles ont un sens maintenant. Onze
 * carrés blancs dont neuf ne feraient rien, ce n'est pas une barre d'outils,
 * c'est une devinette.
 *
 * DEUX SEULEMENT SURVIVENT À LA PAGE VIDE, et ce sont exactement celles qui
 * font sortir de cet état : créer un parcours, en ouvrir un. Les outils du
 * professeur — ses classes, ses chapitres — restent aussi, parce qu'eux ne
 * parlent pas de ce parcours-ci.
 *
 * ON CACHE, ON NE DÉSACTIVE PAS. Un bouton grisé demande encore à être lu pour
 * comprendre qu'il ne sert pas ; un bouton absent ne demande rien. La barre du
 * début de séance tombe ainsi de onze icônes à trois.
 */
//
// ANNULER / REFAIRE N'EST PAS DANS CETTE LISTE, et c'est voulu : ces deux-là
// ont une condition PLUS FINE que « y a-t-il un parcours ? » — il faut qu'il y
// ait quelque chose à annuler, ou à refaire. `majBoutonsHistorique` en est le
// seul maître ; les inscrire ici aussi ferait réapparaître un « refaire »
// inutile à chaque rendu du parcours, selon lequel des deux passe en dernier.
//
// « MODE ET BARÈME », « PRÉSENTER » ET L'APPAREIL D'APERÇU N'Y SONT PLUS : ils
// vivent dans le volet « Aperçu » (remarque 211), et leurs boutons restent
// cachés dans la barre pour que le volet les clique. MESURÉ : inscrits ici, ils
// réapparaissaient dans la barre dès la première étape posée — doublons du volet.
// LES ICÔNES DES TROIS APPAREILS, celles des boutons d'aperçu d'index.html.
const ICONES_D_APPAREIL = {
    mobile: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>',
    tablet: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" ry="2" /><line x1="18" y1="12" x2="18.01" y2="12" /></svg>',
    desktop: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><path d="M8 21h8" /><path d="M12 17v4" /></svg>',
};

// LES PHOTOS DES JEUX (img/jeux/) NE SERVENT PLUS AU VOLET : il fait tourner
// le jeu lui-même (remarque 220). Elles restent à la visite et à la vitrine.

const OUTILS_DU_PARCOURS = [
    'btn-test-sequence', 'btn-generate-code', 'btn-fiche-parcours'
];

function outilsDuParcours(visible) {
    OUTILS_DU_PARCOURS.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.hidden = !visible;
    });
}

export function renderTeacherPath() {
    const pathBox = document.getElementById('path-container');
    if (!pathBox) return;
    retenirLEtat();
    rafraichirLesMesures();
    // Quatre endroits désélectionnent une étape — la supprimer, annuler, refaire,
    // ouvrir un autre parcours — et tous les quatre redessinent ensuite. Le
    // volet se raccorde donc ici, une fois, plutôt qu'en quatre exemplaires
    // dont l'un finirait par manquer.
    accorderLeVolet();

    // ON RETIRE EN VÉRIFIANT LE PARENT. Un champ de la barre qui perd le focus
    // pendant qu'on redessine peut avoir déjà emporté son bloc : `remove()`
    // lève alors une exception au milieu de la liste, et la moitié des lignes
    // reste à l'écran. Le garde-fou coûte un test et sauve le rendu.
    pathBox.querySelectorAll('.path-step, .path-selection')
        .forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });

    const steps = state.currentPath.steps;
    const badge = document.getElementById('path-count-badge');
    if (badge) badge.textContent = steps.length;
    outilsDuParcours(steps.length > 0);

    const emptyMsg = pathBox.querySelector('.empty-msg');
    if (emptyMsg) emptyMsg.style.display = steps.length === 0 ? 'block' : 'none';

    const policy = resolvePolicy(state.currentPath.policy);
    const summary = document.getElementById('path-summary');
    if (summary) {
        summary.innerHTML = '';
        if (steps.length) {
            const compte = document.createElement('span');
            // UN MOT N'EST PAS UN EXERCICE. Mesuré : deux exercices et un mot
            // s'annonçaient « 3 exercices » (remarque 234).
            const nbMots = steps.filter(estUnMessage).length;
            const nbExos = steps.length - nbMots;
            compte.textContent = `${nbExos} exercice${nbExos > 1 ? 's' : ''}`
                + (nbMots ? ` • ${nbMots} mot${nbMots > 1 ? 's' : ''}` : '')
                + ` • ${totalItems(state.currentPath)} questions • `;
            summary.appendChild(compte);
            summary.appendChild(pastilleDuree(steps));
            const regle = document.createElement('span');
            regle.textContent = ` • ${describePolicy(policy)}`;
            summary.appendChild(regle);
        }
        summary.classList.toggle('path-summary--eval', isEvaluation(policy));
        // CE QUI NE SE NOTERA PAS, DIT AVANT LA SÉANCE ET NON APRÈS.
        //
        // Rémy : « comment juges-tu un exercice comme l'organigramme des
        // quadrilatères en mode évaluation ? » Il ne se juge pas : mesuré, 31
        // exercices sur 172 ne peuvent produire aucune question ratée (voir
        // SANS_NOTE dans `core/activities/index.js`). Mis dans une évaluation,
        // ils rendent 20 à qui les traverse — et l'on ne s'en aperçoit qu'en
        // relisant les copies.
        //
        // On ne les INTERDIT pas : un organigramme dans une interrogation est
        // un choix légitime, on veut que l'élève le construise. On dit
        // seulement que sa note ne viendra pas de là.
        const muets = isEvaluation(policy)
            ? steps.filter(st => {
                const e = getExerciseById(st.exerciseId);
                return e && !estNotable(e, st.overrides);
            }) : [];
        if (muets.length) {
            const avis = document.createElement('div');
            avis.className = 'path-avis-sans-note';
            const noms = muets.map(st => (getExerciseById(st.exerciseId) || {}).title || '?');
            avis.innerHTML = `<b>${muets.length} exercice${muets.length > 1 ? 's' : ''} `
                + `ne compte${muets.length > 1 ? 'nt' : ''} pas dans la note :</b> `
                + escapeHtml(noms.join(', ')) + '. '
                + 'On y construit ou l\'on y réfléchit — il n\'y a pas de réponse à rater, '
                + 'donc rien à compter. Ils restent au bilan par compétence.';
            summary.appendChild(avis);
        }
    }

    // LA BARRE DE SÉLECTION, EN TÊTE DE LISTE. Elle n'apparaît que lorsqu'une
    // case est cochée : une barre d'actions permanente au-dessus d'une liste
    // vide n'est qu'un bandeau de plus.
    steps.forEach((step, index) => pathBox.appendChild(stepRow(step, index, policy)));
    majBarreSelection();
    // LA BANDE QUI NOMME LES ICÔNES. Ici et non au démarrage : `outilsDuParcours`
    // vient de montrer ou de cacher sept boutons selon que le parcours est vide,
    // et une légende posée avant eux ne les nommerait pas. Sans effet une fois
    // que le professeur a dit « j'ai compris ».
    poserLeBandeauDesOutils();
    autoSavePath();
    // LE VOLET D'APERÇU SUIT LE PARCOURS (une étape ajoutée, déplacée, réglée).
    accorderLeVoletDApercu();
}

// --- MARQUER PLUSIEURS ÉTAPES D'UN COUP -------------------------------------
//
// Rémy : « ce serait cool de pouvoir sélectionner dans le mode prof, dans le
// parcours, plusieurs exercices pour les rendre non obligatoires ou en
// récompense. »
//
// UNE PAR UNE, C'ÉTAIT DÉJÀ POSSIBLE — il fallait ouvrir les propriétés de
// chacune et cocher la case. Sur une séance de dix étapes dont on veut rendre
// quatre facultatives, cela fait quatre allers-retours dans un panneau qui
// s'ouvre par-dessus la liste : on perd de vue ce qu'on est en train de faire.
// Les cases se cochent donc SUR la liste, et l'action s'applique d'un coup.

/** Les `stepId` cochés. Vidé dès que la sélection n'a plus de sens. */
let coches = new Set();

/**
 * LES CASES NE SE MONTRENT QUE QUAND ON RÈGLE PLUSIEURS ÉTAPES.
 *
 * Rémy, sur la liste : « on pourrait revoir les lignes qui sont hautes et
 * toutes les infos ne sont pas utiles ». La case à cocher ne sert qu'à la barre
 * « Régler plusieurs étapes à la fois » : posée en tête de chaque ligne en
 * permanence, elle prenait la place du titre pour un geste qu'on fait une fois
 * par séance. On l'arme donc depuis la barre, et « Terminer » la range.
 */
let modeCocher = false;

/**
 * L'ÉTAPE OUVERTE SUR PLACE — une seule à la fois, ou aucune.
 *
 * Gardée ICI et non sur la ligne : `renderTeacherPath` refait toutes les
 * rangées à chaque geste, et une étape qu'on monte de trois crans doit rester
 * ouverte entre deux clics sur « Monter ».
 */
let etapeOuverte = null;

/** Ouvrir cette étape, refermer les autres ; la refermer si elle l'était. */
// ── LE VOLET D'APERÇU : « LE PARCOURS » ET « L'ÉTAPE » (refonte 3, remarque 211)
//
// Rémy, sur la maquette : « j'aimais bien l'apercu à droite pour le parcours »,
// puis « et donc quand on clique sur l'onglet parcours à droite de l'étape on
// voit l'apercu du parcour, c'est ca ? » — oui. Et : « on fait disparaitre les
// doublons, sauf le pdf ».
//
// IL OCCUPE LE VOLET QUI EXISTAIT DÉJÀ À DROITE (`#builder-properties-panel`,
// celui de « à qui ce parcours est donné ») : une troisième colonne fixe
// écrasait le parcours sous 1 024 px — c'est la leçon écrite dans
// css/layout.css. Sur grand écran il pousse, sur tablette il glisse, au
// téléphone il couvre.
//
// CE QU'IL N'EST PAS : un exercice qui tourne en miniature. « Voir cette étape »
// l'ouvre en plein écran, dans l'appareil choisi — le même moteur que « Tester ».
// Faire jouer une activité dans 300 px aurait été une seconde façon de les
// afficher, et ce dépôt sait ce que coûtent deux chemins.
let ongletDuVolet = 'etape';

function voletApercuHtml() {
    const steps = state.currentPath.steps || [];
    const resume = (document.getElementById('path-summary') || {}).textContent || '';
    // SANS ÉTAPE OUVERTE, LA PREMIÈRE : une case sombre vide n'aperçoit rien.
    const ouverte = steps.find(s => s.stepId === (etapeOuverte || selectedStepId))
        || steps.find(s => !estUnMessage(s)) || null;
    const rang = ouverte ? steps.indexOf(ouverte) : -1;
    // LE BOUTON ALLUMÉ DIT L'APPAREIL, et non une seconde lecture du réglage :
    // la règle du cadre ne s'écrit qu'à un endroit (tests/cadreDApercu.test.mjs).
    const modeActuel = ((document.querySelector('.preview-mode-btn.active') || {}).id || '')
        .replace('preview-mode-', '');
    // DES ICÔNES, PAS DES MOTS : les mêmes que l'aperçu plein écran. Le mot
    // reste au survol et pour le lecteur d'écran.
    const appareil = (cle, mot) => `<button type="button" class="volet-appareil${modeActuel === cle ? ' volet-appareil--actif' : ''}"
        data-volet-appareil="${cle}" aria-pressed="${modeActuel === cle ? 'true' : 'false'}"
        aria-label="${mot}" title="${mot}">${ICONES_D_APPAREIL[cle]}</button>`;
    // L'ÉTAPE, COMME SUR LA MAQUETTE RETENUE (remarque 213) : l'appareil et
    // « Présenter en grand » en tête, une case sombre « comme l'élève la verra »,
    // puis sa fiche en quatre lignes.
    //
    // RÉMY, devant le volet : « l'icône tablette, téléphone, ordinateur et à
    // droite voir comme l'élève et en dessous le bouton présenter ». Une
    // rangée — l'appareil, puis ce qu'on lance dessus —, et « Présenter en
    // grand » sous elle.
    const tete = (voir) => `<div class="volet-tete">
            <div class="volet-appareils" role="group" aria-label="Voir sur quel appareil">
                ${appareil('tablet', 'Tablette')}${appareil('mobile', 'Téléphone')}${appareil('desktop', 'Ordinateur')}
                ${modeActuel === 'tablet' || modeActuel === 'mobile'
        ? `<button type="button" class="volet-appareil volet-tourner" data-volet-tourner
                aria-label="Tourner : ${orientationVolet === 'paysage' ? 'passer en portrait' : 'passer en paysage'}"
                title="${orientationVolet === 'paysage' ? 'En paysage — tourner en portrait' : 'En portrait — tourner en paysage'}">⟲</button>` : ''}
            </div>
            ${voir}
        </div>
        <button type="button" class="volet-petit volet-presenter" data-volet-clic="btn-presentation">📺 Présenter en grand</button>`;
    let etape;
    if (!ouverte) {
        etape = tete('') + `<p class="volet-note">Cliquez une étape dans la liste : sa fiche s'affiche ici.</p>`;
    } else if (estUnMessage(ouverte)) {
        const m = ouverte.message || {};
        etape = tete('') + `<div class="volet-ecran volet-ecran--mot"><span class="volet-ecran-titre">✉ ${escapeHtml(m.titre || 'Message')}</span>
                <span class="volet-ecran-dit">un mot à lire entre deux exercices</span></div>
            <p class="volet-note">Il s'écrit directement dans la liste.</p>`;
    } else {
        const exo = getExerciseById(ouverte.exerciseId);
        const nom = exo ? exo.title : 'Exercice introuvable';
        const seuil = ouverte.threshold ?? ouverte.nbItems ?? 0;
        const d = exo ? dureeDeLEtape(exo, ouverte) : null;
        const ligne = (dt, dd) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`;
        // PLUS DE CASE SOMBRE QUI FAIT SEMBLANT D'ÊTRE UN ÉCRAN. Elle portait le
        // nom de l'exercice et un bouton, sur le fond d'une miniature qui ne
        // tournait pas : une promesse que le volet ne tenait pas (critique des
        // maquettes, Rémy : « fais toutes tes suggestions »). Une vraie photo
        // quand il y en a une — celles des jeux, prises une fois pour toutes
        // par la visite —, sinon le bouton seul, qui ouvre la vraie étape.
        //
        // PUIS LA PETITE FENÊTRE REVIENT, ET ELLE TOURNE. Rémy : « on a
        // toujours pas l'aperçu à droite », « dans une petite fenêtre comme sur
        // la maquette », puis, capture de l'aperçu épinglé du catalogue : « tu
        // as déjà qqch qui donne l'aperçu, c'est ça que je veux voir à droite
        // quand on clique sur l'exercice mais en petit et on peut passer les
        // questions ». C'est donc LE MÊME MOTEUR que l'aperçu du catalogue et
        // que l'onglet Aperçu des réglages d'étape (`launchPreview`), avec les
        // réglages de CETTE étape, réduit à la largeur du volet, et ‹ / « Question
        // suivante » pour passer les questions. Il est monté après le dessin
        // du volet, par `monterLApercuDuVolet`.
        const photo = exo ? `<div class="vap-vivant" data-vap-cle="${escapeHtml(cleDApercu(ouverte))}">
                <div class="vap-cadre" data-volet-voir="${rang}" role="button" tabindex="0"
                     title="Voir comme l'élève, en grand" aria-label="Voir cette étape comme l'élève, en grand"><div class="vap-toile canvas-area"></div></div>
                <div class="vap-pied">
                    <button type="button" class="vap-nav" data-vap-precedente aria-label="Question précédente">‹</button>
                    <span class="vap-rang" data-vap-rang role="status"></span>
                    <button type="button" class="vap-nav vap-suivante" data-vap-suivante>${escapeHtml(motDeRelance(exo))}</button>
                </div>
            </div>` : '';
        etape = tete(`<button type="button" class="volet-voir" data-volet-voir="${rang}">▶ Voir comme l'élève</button>`) + `${photo}
            <h2 class="volet-h">${numeroDExercice(rang)}. ${escapeHtml(nom)}</h2>
            <dl class="volet-fiche">
                ${ligne('Questions', `<b>${ouverte.nbItems || 0}</b>`)}
                ${ligne('Réussie à partir de', `<b>${seuil} juste${seuil > 1 ? 's' : ''}</b>`)}
                ${ligne('Compte dans la note', `<b>${exo && estNotable(exo, ouverte.overrides) && !ouverte.bonus ? 'oui' : 'non'}</b>`)}
                ${d ? ligne(d.mesure ? 'Durée mesurée en classe' : 'Durée estimée', `<b>${d.mesure ? '' : '≈ '}${escapeHtml(direDuree(d.min, d.max))}</b>`) : ''}
                ${ouverte.bonus ? ligne('Rôle', '<b>🎁 jeu de récompense</b>') : (ouverte.facultatif ? ligne('Rôle', '<b>facultative</b>') : '')}
            </dl>
            <button type="button" class="volet-geste" data-volet-reglages="${escapeHtml(ouverte.stepId)}">Tous les réglages de l'étape</button>
            <p class="volet-note">Onglet <b>Le parcours</b> : Mode &amp; barème, et <b>🖨 Fiche PDF</b> du parcours.</p>`;
    }
    // LES GESTES AU-DESSUS DES ÉTAPES. Rémy, capture d'un parcours de 256
    // étapes : « pdf doivent être au dessus des étapes dans le tiroir de
    // droite » — dessous, il fallait faire défiler 256 lignes pour les trouver.
    const parcours = `<button type="button" class="volet-geste volet-geste--plein" data-volet-jouer>▶ Jouer la séance comme un élève</button>
        <div class="volet-gestes">
            <button type="button" class="volet-geste" data-volet-clic="btn-path-policy">🎓 Mode et barème</button>
            <button type="button" class="volet-geste" data-volet-clic="btn-fiche-parcours">🖨 Fiche PDF</button>
            <button type="button" class="volet-geste" data-volet-clic="btn-presentation">📺 Présenter en grand</button>
        </div>
        ${accueilDuVoletHtml()}
        <p class="volet-note">${escapeHtml(resume)}</p>
        ${steps.length ? '' : '<p class="volet-vide">Le parcours est vide.</p>'}`;
    // PLUS DE FRISE « CE QUE L'ÉLÈVE VIVRA » : elle redisait la liste du
    // milieu, ligne pour ligne, avec le même « 11 sur 15 pour passer » que le
    // ✔ 11/15 de chaque étape. Rémy : « ce que l'élève vivra c'est utile ?? ».
    const onglet = (cle, mot) => `<button type="button" role="tab" class="volet-onglet${ongletDuVolet === cle ? ' volet-onglet--actif' : ''}"
        aria-selected="${ongletDuVolet === cle ? 'true' : 'false'}" data-volet-onglet="${cle}">${mot}</button>`;
    // LES ONGLETS ET « › » SUR UNE MÊME LIGNE, comme la maquette retenue : deux
    // étiquettes simples, l'active en indigo pâle, et un petit carré bordé tout
    // à droite. Rémy : « le petit cercle de rétractation du tiroir de droite
    // n'est pas tout à fait le même que sur ta maquette ». C'était le rond
    // flottant `props-close` des réglages d'étape, posé au-dessus des onglets.
    return `<div class="volet-entete">
            <div class="volet-onglets" role="tablist" aria-label="Aperçu">${onglet('etape', 'L\'étape')}${onglet('parcours', 'Le parcours')}</div>
            <button type="button" class="volet-replier" data-volet-fermer aria-label="Replier l'aperçu" title="Replier l'aperçu">›</button>
        </div>
        <div class="volet-corps" role="tabpanel">${ongletDuVolet === 'etape' ? etape : parcours}</div>`;
}

/**
 * LA FENÊTRE D'ACCUEIL DE LA SÉANCE, ET SON MESSAGE (remarque 235).
 *
 * Rémy : « cette popup fait partie du réglage de la séance et par défaut c'est
 * activé », puis « je peux rajouter pour la séance un message global ».
 * Elle vit ici, à côté de « Mode et barème » : c'est un réglage DU PARCOURS,
 * qui part avec lui quand on le donne.
 */
function accueilDuVoletHtml() {
    const a = accueilDe(state.currentPath);
    return `<div class="volet-accueil">
            <label class="volet-accueil-tete"><input type="checkbox" data-accueil-actif${a.actif ? ' checked' : ''}>
                <span><b>Fenêtre d'accueil</b><small>Chaque élève est accueilli en ouvrant la séance : bonjour, une phrase, ses points forts, ce qu'il doit revoir.</small></span></label>
            <div class="volet-accueil-msg"${a.actif ? '' : ' hidden'}>
                <span class="volet-accueil-eti">Message pour toute la séance</span>
                ${barreHtml()}
                <textarea class="volet-accueil-champ" data-accueil-message maxlength="600" rows="3"
                          placeholder="Facultatif. Chaque élève le lira dans sa fenêtre d'accueil."
                          aria-label="Message pour toute la séance">${escapeHtml(a.message)}</textarea>
                <div class="bec-apercu" hidden></div>
            </div>
        </div>`;
}

/** Ce que le professeur règle dans ce bloc va sur le parcours, et s'enregistre. */
function brancherLAccueilDuVolet(panel) {
    const bloc = panel.querySelector('.volet-accueil');
    if (!bloc) return;
    const champ = bloc.querySelector('[data-accueil-message]');
    const ecrire = () => {
        const actif = bloc.querySelector('[data-accueil-actif]').checked;
        state.currentPath.accueil = { actif, message: champ.value };
        bloc.querySelector('.volet-accueil-msg').hidden = !actif;
        autoSavePath();
    };
    bloc.querySelector('[data-accueil-actif]').addEventListener('change', ecrire);
    champ.addEventListener('input', ecrire);
    brancherLaBarreDEcriture(bloc.querySelector('.bec-barre'), champ, bloc.querySelector('.bec-apercu'));
}

function voletOuvert() {
    const panel = document.getElementById('builder-properties-panel');
    return !!(panel && panel.dataset.pour === 'apercu' && panel.classList.contains('mob-open'));
}

// ── L'APERÇU VIVANT DU VOLET ─────────────────────────────────────────────────
//
// UN SEUL À LA FOIS, ET IL SURVIT AU REDESSIN. Le volet se redessine à chaque
// geste sur la liste (`renderTeacherPath`) : relancer le jeu à chaque fois
// ferait repartir la question qu'on regarde dès qu'on touche une autre ligne.
// On garde donc le cadre vivant tant que l'étape, ses réglages et son nombre de
// questions sont les mêmes (`cleDApercu`), et on le remet à sa place.
const apercuVolet = { cle: null, rang: 0, handle: null, tour: 0 };

/**
 * L'ÉCRAN QU'ON MONTRE EN PETIT, selon l'appareil choisi en tête du volet.
 *
 * Rémy, capture du volet : « fais que ce soit bien proportionné (donc comme si
 * on voyait en petit un écran plus grand) ». La première version mesurait le
 * CONTENU et le recadrait dans 330 px : l'exercice se disposait pour un écran
 * de 330 px — « Oui » et « Non » l'un sous l'autre, énoncé en gros — puis
 * était agrandi. On fait l'inverse : l'exercice se dispose dans un écran de
 * vraie taille (`.canvas-area` répond à SA taille, par requêtes de conteneur),
 * et c'est l'écran entier qu'on réduit, d'un seul facteur.
 */
const ECRANS_D_APERCU = {
    desktop: { l: 1024, h: 640 },
    tablet: { l: 768, h: 1024 },
    mobile: { l: 390, h: 780 }
};

// L'ORIENTATION DE LA TABLETTE ET DU TÉLÉPHONE (remarque 223). Rémy : « pour
// la vue, on n'a pas l'orientation de la tablette et du téléphone ». Un bouton
// « ⟲ » les tourne ; elle vaut pour la petite fenêtre ET pour « Voir comme
// l'élève » (`body[data-orientation]`, css/layout.css), et se retient d'une
// séance à l'autre. L'ordinateur n'en a pas : on ne tourne pas un écran fixe.
let orientationVolet = (() => {
    try { return localStorage.getItem('atoutmath.orientation') === 'paysage' ? 'paysage' : 'portrait'; }
    catch (e) { return 'portrait'; }
})();
function poserLOrientation() {
    if (typeof document !== 'undefined' && document.body) document.body.dataset.orientation = orientationVolet;
}
poserLOrientation();
const HAUTEUR_MAX_APERCU = 340;

// L'APPAREIL SE LIT AU BOUTON ALLUMÉ, comme les icônes du volet le lisent : la
// règle du cadre ne s'écrit qu'à un endroit (tests/cadreDApercu.test.mjs).
const appareilDuVolet = () => ((document.querySelector('.preview-mode-btn.active') || {}).id || '')
    .replace('preview-mode-', '') || 'desktop';
const ecranDApercu = () => {
    const app = appareilDuVolet();
    const e = ECRANS_D_APERCU[app] || ECRANS_D_APERCU.desktop;
    return app !== 'desktop' && orientationVolet === 'paysage' ? { l: e.h, h: e.l } : e;
};

/** Ce qui fait qu'un aperçu est « le même » : l'étape, ses réglages, sa taille, l'appareil. */
function cleDApercu(step) {
    return step ? `${step.stepId}|${step.exerciseId}|${step.nbItems}|${JSON.stringify(step.overrides || {})}|${appareilDuVolet()}|${orientationVolet}` : '';
}

function arreterLApercuDuVolet() {
    apercuVolet.tour++;
    const h = apercuVolet.handle;
    apercuVolet.handle = null;
    if (h && typeof h.destroy === 'function') { try { h.destroy(); } catch (e) { /* déjà démonté */ } }
}

/** Le volet est parti : le jeu qui tournait dedans s'arrête, et rien ne s'en souvient. */
function oublierLApercu() { arreterLApercuDuVolet(); apercuVolet.cle = null; }

/** QCM 2, QCM 4, Clavier : le nom d'une forme, comme dans l'onglet Aperçu des réglages. */
const nomDeLaForme = (cle) => (cle === 'k' ? 'Clavier' : (cle === 't' ? 'Toutes' : `QCM ${cle}`));

/**
 * MONTER L'EXERCICE DANS LA PETITE FENÊTRE, à la question `rang`.
 *
 * Le même chemin que l'onglet Aperçu des réglages d'étape (reglagesEtape.js),
 * RÉGLAGES COMPRIS. Rémy : « et aussi que ça respecte les réglages (QCM2,
 * QCM4, etc) ». MESURÉ : la première version passait les réglages de l'étape
 * tels quels, et une session d'aperçu neuve entre au rang `depuis` avec un
 * escalier NEUF — elle reposait donc la forme du début de l'escalier, quelle
 * que soit la question. On fait comme l'onglet Aperçu : la grille de l'étape
 * (`grilleDeLApercu`, le MÊME calcul que la grille des réglages) dit la forme
 * de CETTE question, et on l'impose pour elle seule.
 */
function monterLApercuDuVolet(vivant, step) {
    const exo = step && getExerciseById(step.exerciseId);
    const toile = vivant.querySelector('.vap-toile');
    const cadre = vivant.querySelector('.vap-cadre');
    if (!exo || !toile || !cadre) return;
    arreterLApercuDuVolet();
    const monTour = apercuVolet.tour;
    const total = Math.max(1, Number(step.nbItems) || 1);
    apercuVolet.rang = ((apercuVolet.rang % total) + total) % total;
    const rang = apercuVolet.rang;
    const params = { ...(exo.params || {}), ...(step.overrides || {}) };
    const prec = vivant.querySelector('[data-vap-precedente]');
    if (prec) prec.hidden = !exo.generatorId;

    // L'ÉCRAN, À SA VRAIE TAILLE, PUIS RÉDUIT D'UN BLOC — DANS SON APPAREIL.
    //
    // Rémy, sur la maquette : « pour la maquette en petit, on met bien le
    // device mais en grand pas besoin de voir le contour, au final c'est comme
    // si on appuyait sur voir comme l'élève ». Le cadre prend donc le contour
    // de l'appareil choisi (`data-appareil`, css/modules.css), à la taille de
    // l'écran réduit ; un clic dessus est « ▶ Voir comme l'élève ».
    const e = ecranDApercu();
    cadre.dataset.appareil = appareilDuVolet();
    const bord = 2 * (parseFloat(getComputedStyle(cadre).borderLeftWidth) || 0);
    const large = Math.max(160, (vivant.clientWidth || 340) - bord);
    const ech = Math.min(large / e.l, HAUTEUR_MAX_APERCU / e.h);
    cadre.style.width = `${Math.round(e.l * ech)}px`;
    cadre.style.height = `${Math.round(e.h * ech)}px`;
    toile.innerHTML = '';
    toile.style.width = `${e.l}px`;
    toile.style.height = `${e.h}px`;
    toile.style.transform = `scale(${ech})`;

    Promise.all([import('../games/engine.js'), import('../games/configUI.js')]).then(([{ launchPreview }, { grilleDeLApercu }]) => {
        if (monTour !== apercuVolet.tour) return null;
        let g = null;
        try {
            g = exo.generatorId ? grilleDeLApercu(exo, params, total,
                { evaluation: isEvaluation(resolvePolicy(state.currentPath.policy)) }) : null;
        } catch (err) { g = null; }
        const col = g && g.aide ? g.colonnes[rang] : null;
        const rangEl = vivant.querySelector('[data-vap-rang]');
        if (rangEl) {
            rangEl.textContent = exo.generatorId
                ? `Question ${rang + 1} sur ${total}${col && col.cle ? ` · ${nomDeLaForme(col.cle)}` : ''}` : '';
        }
        const pourLApercu = col && col.cle
            ? { ...params, repartition: `${total}:${col.cle}`, frise: 'exercice', frisesMarches: '' }
            : params;
        return Promise.resolve(launchPreview(exo, toile, pourLApercu,
            { muet: true, depuis: rang, nbItems: total })).then(h => {
            if (monTour !== apercuVolet.tour) {
                if (h && typeof h.destroy === 'function') { try { h.destroy(); } catch (err) { /* démonté */ } }
                return;
            }
            apercuVolet.handle = h;
        });
    }).catch(() => {
        if (monTour !== apercuVolet.tour) return;
        toile.style.transform = 'none';
        toile.style.width = toile.style.height = '';
        toile.innerHTML = '<p class="vap-vide">Cet exercice ne se montre pas en aperçu : « ▶ Voir comme l\'élève ».</p>';
    });
}

/** Ouvre (ou redessine) le volet d'aperçu. */
function dessinerLeVolet() {
    const panel = document.getElementById('builder-properties-panel');
    if (!panel) return;
    // LE CADRE QUI TOURNE DÉJÀ, mis de côté avant le redessin.
    const ancien = panel.dataset.pour === 'apercu' ? panel.querySelector('.vap-vivant') : null;
    panel.dataset.pour = 'apercu';
    panel.innerHTML = voletApercuHtml();
    brancherLAccueilDuVolet(panel);
    panel.classList.add('mob-open');
    const neuf = panel.querySelector('.vap-vivant');
    if (!neuf) {
        arreterLApercuDuVolet();
        apercuVolet.cle = null;
    } else if (ancien && ancien.dataset.vapCle === neuf.dataset.vapCle && apercuVolet.cle === neuf.dataset.vapCle) {
        neuf.replaceWith(ancien);
    } else {
        // UNE AUTRE ÉTAPE, OU D'AUTRES RÉGLAGES : on repart de la première question.
        if (apercuVolet.cle !== neuf.dataset.vapCle) apercuVolet.rang = 0;
        apercuVolet.cle = neuf.dataset.vapCle;
        const step = (state.currentPath.steps || []).find(s => cleDApercu(s) === neuf.dataset.vapCle);
        monterLApercuDuVolet(neuf, step);
        // L'ÉTAPE MONTRÉE À DROITE SE VOIT À GAUCHE (remarque 224) : Rémy avait
        // l'aperçu de la 7 et une liste arrêtée à la 6. « nearest » : on ne
        // bouge la liste que si la ligne en sort.
        const ligne = step && document.querySelector(`.path-step[data-step-id="${step.stepId}"]`);
        if (ligne) ligne.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    const b = document.getElementById('btn-volet-apercu');
    if (b) b.setAttribute('aria-expanded', 'true');
}

/** Redessine le volet s'il est ouvert : le parcours vient de changer. */
function accorderLeVoletDApercu() {
    if (voletOuvert()) { dessinerLeVolet(); return; }
    // SUR GRAND ÉCRAN, L'APERÇU EST LÀ D'OFFICE, comme sur la maquette retenue :
    // une colonne à droite, qu'on replie d'un « › » — et qui reste repliée,
    // d'une séance à l'autre, si on l'a voulu. Jamais par-dessus un autre
    // usage du volet (« à qui ce parcours est donné »).
    const panel = document.getElementById('builder-properties-panel');
    if (!panel || (panel.dataset.pour && panel.dataset.pour !== 'apercu')) return;
    if (document.body.classList.contains('mobile-view') || window.innerWidth < 1280) return;
    if (!(state.currentPath.steps || []).length) return;
    let replie = false;
    try { replie = localStorage.getItem('atoutmath.apercuReplie') === '1'; } catch (e) { /* navigation privée */ }
    if (!replie) dessinerLeVolet();
}

function retenirLeRepli(replie) {
    try {
        if (replie) localStorage.setItem('atoutmath.apercuReplie', '1');
        else localStorage.removeItem('atoutmath.apercuReplie');
    } catch (e) { /* navigation privée : il se rouvrira, c'est tout */ }
}

function initVoletApercu() {
    const bouton = document.getElementById('btn-volet-apercu');
    const panel = document.getElementById('builder-properties-panel');
    if (!bouton || !panel) return;
    bouton.addEventListener('click', (e) => {
        e.stopPropagation();
        if (voletOuvert()) { fermerProprietes(oublierLApercu); bouton.setAttribute('aria-expanded', 'false'); retenirLeRepli(true); return; }
        retenirLeRepli(false);
        dessinerLeVolet();
    });
    panel.addEventListener('click', (e) => {
        if (panel.dataset.pour !== 'apercu') return;
        const el = e.target.closest('[data-volet-onglet], [data-volet-fermer], [data-volet-clic], [data-volet-jouer], [data-volet-voir], [data-volet-reglages], [data-volet-appareil], [data-volet-tourner], [data-vap-suivante], [data-vap-precedente]');
        if (!el) return;
        const d = el.dataset;
        // PASSER LES QUESTIONS DANS LA PETITE FENÊTRE : « on peut passer les questions ».
        if (d.vapSuivante !== undefined || d.vapPrecedente !== undefined) {
            const vivant = el.closest('.vap-vivant');
            const step = (state.currentPath.steps || []).find(s => cleDApercu(s) === (vivant && vivant.dataset.vapCle));
            if (!vivant || !step) return;
            apercuVolet.rang += d.vapSuivante !== undefined ? 1 : -1;
            monterLApercuDuVolet(vivant, step);
            return;
        }
        if (d.voletOnglet) { ongletDuVolet = d.voletOnglet; dessinerLeVolet(); return; }
        if (d.voletFermer !== undefined) { fermerProprietes(oublierLApercu); bouton.setAttribute('aria-expanded', 'false'); retenirLeRepli(true); return; }
        // LES GESTES DU VOLET SONT CEUX DE LA BARRE : on clique le bouton
        // d'origine, qui garde sa logique (parcours vide, avertissements…).
        if (d.voletClic) { const b = document.getElementById(d.voletClic); if (b) b.click(); return; }
        if (d.voletJouer !== undefined) { runPath(state.currentPath, previewMode()); return; }
        if (d.voletVoir !== undefined) { testStep(Number(d.voletVoir)); return; }
        if (d.voletReglages) { selectStep(d.voletReglages); return; }
        if (d.voletTourner !== undefined) {
            orientationVolet = orientationVolet === 'paysage' ? 'portrait' : 'paysage';
            try { localStorage.setItem('atoutmath.orientation', orientationVolet); } catch (err) { /* navigation privée */ }
            poserLOrientation();
            dessinerLeVolet();
            return;
        }
        if (d.voletAppareil) {
            const b = document.getElementById('preview-mode-' + d.voletAppareil);
            if (b) b.click();
            dessinerLeVolet();
        }
    });
}

function ouvrirEtape(stepId) {
    etapeOuverte = etapeOuverte === stepId ? null : stepId;
    document.querySelectorAll('.path-step').forEach(el => {
        const ouvert = el.dataset.stepId === etapeOuverte;
        el.classList.toggle('path-step--ouvert', ouvert);
        const chevron = el.querySelector('.path-step-toggle');
        if (chevron) {
            chevron.setAttribute('aria-expanded', String(ouvert));
            chevron.setAttribute('aria-label', ouvert
                ? 'Refermer cette étape' : 'Ouvrir cette étape');
        }
    });
    // LE VOLET SUIT L'ÉTAPE QU'ON VIENT D'OUVRIR, sur son onglet « L'étape ».
    if (voletOuvert()) { if (etapeOuverte) ongletDuVolet = 'etape'; dessinerLeVolet(); }
}

/**
 * LA PART EXIGÉE RESTE CE QUE LE PROFESSEUR A ÉCRIT.
 *
 * Rémy : « le taux de réussite n'a pas de rapport, il peut rester à 70 % et ne
 * devrait pas bouger si on change le nombre de questions. »
 *
 * On la relisait sur les étapes, et elle DÉRIVAIT : 70 % de douze questions
 * font 8,4, donc neuf, et neuf sur douze se relisent 75 %. Le champ affichait
 * alors 75 après une validation à 70, puis 80, puis… — le professeur voyait
 * son réglage bouger tout seul. La part est donc gardée telle qu'elle a été
 * tapée ; ce sont les étapes qui la traduisent, jamais l'inverse.
 */
let partVoulue = null;

/**
 * La barre, posée ou retirée en tête de liste — SANS TOUCHER AUX LIGNES.
 *
 * Cocher une case ne redessine donc pas la liste : redessiner ferait perdre le
 * focus du clavier à chaque coche, et sur une longue séance on verrait la
 * liste sauter à chaque geste.
 */
function majBarreSelection() {
    const pathBox = document.getElementById('path-container');
    if (!pathBox) return;
    const ancienne = pathBox.querySelector('.path-selection');
    if (ancienne) ancienne.remove();
    // UNE CASE COCHÉE ARME LE MODE, et il le reste quand on la décoche : des
    // cases qui disparaîtraient sous le curseur à la dernière décochée
    // feraient croire qu'on a cliqué à côté.
    if (coches.size) modeCocher = true;
    pathBox.classList.toggle('path-container--cocher', modeCocher);
    const barre = barreDeSelection((state.currentPath && state.currentPath.steps) || []);
    if (barre) pathBox.insertBefore(barre, pathBox.firstChild);
}

function barreDeSelection(steps) {
    const vivants = new Set(steps.map(s => s.stepId));
    [...coches].forEach(id => { if (!vivants.has(id)) coches.delete(id); });
    if (!steps.length) return null;

    const barre = document.createElement('div');
    barre.className = 'path-selection';

    // TOUT SÉLECTIONNER DOIT ÊTRE ATTEIGNABLE QUAND RIEN N'EST COCHÉ — sans
    // quoi il faudrait cocher une case à la main pour obtenir le bouton qui
    // coche les cases. La barre se montre donc toujours, réduite à ce seul
    // bouton tant que la sélection est vide.
    const toutes = coches.size === steps.length;
    const tout = document.createElement('button');
    tout.type = 'button';
    tout.className = 'path-selection-btn path-selection-btn--fin';
    tout.textContent = toutes ? 'Tout désélectionner' : 'Tout sélectionner';
    tout.onclick = () => {
        coches = toutes ? new Set() : new Set(steps.map(s => s.stepId));
        // Une sélection vidée efface aussi la part gardée : le prochain lot
        // d'étapes doit s'ouvrir sur SON état, pas sur le réglage du précédent.
        if (toutes) partVoulue = null;
        renderTeacherPath();
    };

    if (!coches.size) {
        barre.classList.add('path-selection--vide');
        if (!modeCocher) {
            // LA PHRASE EST DEVENUE UN BOUTON : c'est lui qui montre les cases.
            const armer = document.createElement('button');
            armer.type = 'button';
            armer.className = 'path-selection-btn path-selection-armer';
            armer.textContent = 'Régler plusieurs étapes à la fois';
            armer.title = 'Montre une case devant chaque étape : coche celles à régler ensemble.';
            armer.onclick = () => { modeCocher = true; majBarreSelection(); };
            barre.appendChild(armer);
        } else {
            const dis = document.createElement('span');
            dis.className = 'path-selection-compte';
            dis.textContent = 'Coche les étapes à régler';
            barre.appendChild(dis);
            const finir = document.createElement('button');
            finir.type = 'button';
            finir.className = 'path-selection-btn';
            finir.textContent = 'Terminer';
            finir.onclick = () => { modeCocher = false; partVoulue = null; majBarreSelection(); };
            barre.appendChild(finir);
        }
        barre.appendChild(tout);
        return barre;
    }

    const pris = steps.filter(s => coches.has(s.stepId));
    const quoi = document.createElement('span');
    quoi.className = 'path-selection-compte';
    quoi.textContent = `${pris.length} étape${pris.length > 1 ? 's' : ''} sélectionnée${pris.length > 1 ? 's' : ''}`;
    barre.appendChild(quoi);

    // L'ÉTAT SE LIT SUR LE BOUTON, il ne se devine pas. Rémy : « si les
    // exercices sélectionnés sont obligatoires, il faut que le obligatoire soit
    // entouré. Je pense qu'il y a une confusion. » Trois boutons côte à côte
    // ressemblent à trois actions ; ils décrivent aussi un état, et rien ne
    // disait lequel était le bon. Celui qui décrit la sélection entière est
    // désormais cerclé — et si la sélection est mêlée, aucun ne l'est, ce qui
    // se lit tout aussi bien.
    const bouton = (texte, titre, estDeja, faire) => {
        const b = document.createElement('button');
        b.type = 'button';
        const actif = pris.every(estDeja);
        b.className = 'path-selection-btn' + (actif ? ' path-selection-btn--actif' : '');
        b.textContent = texte;
        b.title = titre;
        b.setAttribute('aria-pressed', actif ? 'true' : 'false');
        b.onclick = () => {
            state.currentPath.steps = state.currentPath.steps.map(
                s => (coches.has(s.stepId) ? faire(s) : s));
            renderTeacherPath();
        };
        barre.appendChild(b);
        return b;
    };

    // LES DEUX SENS SONT OFFERTS, et non une bascule : sur une sélection mêlée
    // — deux facultatives, une obligatoire — une bascule ferait l'inverse pour
    // chacune, ce qui n'est jamais ce qu'on veut.
    bouton('Non obligatoires', 'Ces étapes s\'ouvrent quand le travail obligatoire qui les '
        + 'précède est réussi, mais l\'élève peut passer à la suite sans les faire.',
    s => s.facultatif && !s.bonus,
    s => ({ ...s, facultatif: true }));
    bouton('Obligatoires', 'Ces étapes doivent être réussies pour ouvrir la suite.',
        s => !s.facultatif && !s.bonus,
        s => ({ ...s, facultatif: false, bonus: false }));
    bouton('🎁 Récompenses', 'Un jeu de récompense ne compte pas dans la note et s\'ouvre '
        + 'quand le travail qui le précède est réussi.',
    s => !!s.bonus,
    s => ({ ...s, bonus: true, facultatif: true, threshold: null }));

    barre.appendChild(tout);
    barre.appendChild(ligneDeReglages(pris));
    return barre;
}

/**
 * LES RÉGLAGES GLOBAUX — deuxième ligne de la barre.
 *
 * Rémy : « on peut mettre un seuil commun de réussite minimal (ex 70 %) et même
 * le nombre de questions et le mode par défaut. Rends cela simple. »
 *
 * DEUX CHAMPS, UN MENU, UN BOUTON VALIDER. Les réglages s'appliquaient d'abord
 * dès qu'on quittait un champ ; Rémy : « mets un bouton valider ». Il avait
 * raison — un champ de nombre change de valeur pendant qu'on le tape, et on
 * n'appuie pas sur Entrée pour dire qu'on a fini de réfléchir.
 *
 * ET LE TAUX NE SUIT PAS LE NOMBRE DE QUESTIONS. Rémy encore : « le taux de
 * réussite n'a pas de rapport, il peut rester à 70 % et ne devrait pas bouger
 * si on change le nombre de questions. » Le champ affiche donc une part, cette
 * part reste affichée quoi qu'on fasse de la longueur, et c'est elle qu'on
 * applique : douze questions à 70 % font neuf, vingt questions à 70 % en font
 * quatorze. Le pourcentage est le réglage ; le nombre exigé n'en est que la
 * traduction.
 *
 * Le mode, lui, est un réglage de la SÉANCE et n'a jamais existé par étape — le
 * proposer par étape aurait été un bouton qui ne fait pas ce qu'il dit. Son
 * étiquette le dit en toutes lettres.
 */
function ligneDeReglages(pris) {
    const ligne = document.createElement('div');
    ligne.className = 'path-selection-reglages';

    const commun = communDe(pris);
    const intro = document.createElement('span');
    intro.className = 'path-selection-pour';
    intro.textContent = `Pour ${pris.length > 1 ? `ces ${pris.length}` : 'cette'} étape${pris.length > 1 ? 's' : ''} :`;
    ligne.appendChild(intro);

    const champ = (etiquette, valeur, suffixe, max, titre) => {
        const bloc = document.createElement('label');
        bloc.className = 'path-selection-champ';
        bloc.title = titre;
        const nom = document.createElement('span');
        nom.textContent = etiquette;
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.className = 'path-selection-num';
        inp.min = '0';
        inp.max = String(max);
        inp.value = valeur === null ? '' : String(valeur);
        // Valeurs mêlées : le champ reste vide et le dit, plutôt que d'afficher
        // celle de la première étape — on croirait lire la sélection entière.
        inp.placeholder = valeur === null ? '—' : '';
        bloc.appendChild(nom);
        bloc.appendChild(inp);
        if (suffixe) {
            const s = document.createElement('span');
            s.textContent = suffixe;
            bloc.appendChild(s);
        }
        ligne.appendChild(bloc);
        return inp;
    };

    const nb = champ('Questions', commun.questions, '', MAX_ETAPE,
        'Le nombre de questions de chacune des étapes sélectionnées. '
        + 'Vide, il ne change rien.');
    const pct = champ('Réussite ≥', partVoulue !== null ? partVoulue : commun.part, '%', 100,
        'La part de bonnes réponses exigée. Chaque étape la traduit dans son '
        + 'propre total : 70 % font 7 sur 10 et 14 sur 20. Zéro veut dire aucune '
        + 'exigence, et vide ne change rien.');

    // LE MODE EST CELUI DE TOUTE LA SÉANCE, et l'étiquette le dit.
    const bloc = document.createElement('label');
    // LA MARQUE `--mode` SERT À LA MISE EN PAGE ÉTROITE : sur téléphone, les
    // deux champs de nombre tiennent côte à côte, le menu du mode prend la
    // ligne entière — il porte l'étiquette la plus longue et la seule liste
    // déroulante. La CSS a besoin de savoir lequel des trois c'est.
    bloc.className = 'path-selection-champ path-selection-champ--mode';
    bloc.title = 'Le mode s\'applique à toute la séance : il décide des essais, '
        + 'des aides, de la correction et de la note.';
    const nom = document.createElement('span');
    nom.textContent = 'Mode (toute la séance)';
    const sel = document.createElement('select');
    sel.className = 'path-selection-select';
    [
        [MODES.ENTRAINEMENT, 'Entraînement'],
        [MODES.APPRENTISSAGE, 'Apprentissage'],
        [MODES.EVALUATION, 'Évaluation']
    ].forEach(([v, t]) => {
        const o = document.createElement('option');
        o.value = v; o.textContent = t;
        sel.appendChild(o);
    });
    sel.value = resolvePolicy(state.currentPath.policy).mode;
    bloc.appendChild(nom);
    bloc.appendChild(sel);
    ligne.appendChild(bloc);

    const valider = document.createElement('button');
    valider.type = 'button';
    valider.className = 'path-selection-btn path-selection-btn--valider';
    valider.textContent = 'Valider';
    valider.title = 'Applique ces réglages aux étapes sélectionnées.';
    valider.onclick = () => {
        valider.blur();
        partVoulue = pct.value === '' ? null : Number(pct.value);
        const suite = appliquerAuxEtapes(state.currentPath.steps, coches, {
            questions: nb.value === '' ? null : Number(nb.value),
            part: partVoulue
        });
        const mode = sel.value;
        if (mode !== resolvePolicy(state.currentPath.policy).mode) {
            state.currentPath.policy = resolvePolicy({
                ...resolvePolicy(state.currentPath.policy), mode
            });
        }
        state.currentPath.steps = suite;
        renderTeacherPath();
    };
    ligne.appendChild(valider);

    return ligne;
}

// --- Ce que dure une étape ---------------------------------------------------
//
// La NATURE de l'exercice décide de l'ordre de grandeur : un réflexe se répond
// vite — c'est le but même d'un réflexe —, une notion demande de lire, de poser
// et de vérifier, un jeu autonome ne se compte pas en questions.

/** « 6ème » → « 6ᵉ » : trois niveaux tiennent alors sur une étiquette. */
function abregerNiveau(n) {
    const m = /^(\d+)\s*ème$/.exec(n);
    return m ? `${m[1]}ᵉ` : n;
}

// Les mesures sont recalculées une fois par rendu et non par étape : le journal
// peut compter des dizaines de milliers d'événements.
let mesuresDuJournal = {};

// LA DURÉE MESURÉE SUR SES CLASSES — remarque 163.
//
// Rémy : « ça pourrait être une bonne source d'information sur le temps d'un
// exercice le temps passé par les élèves au prorata des questions ».
//
// LE JOURNAL DE CET APPAREIL, c'est le professeur qui essaie ses exercices :
// il va vite, il connaît les réponses. Le serveur, lui, a les réponses de SES
// ÉLÈVES. Quand il a une mesure pour un exercice, c'est elle qui compte ; le
// journal local ne sert plus qu'à défaut. Demandée une fois par ouverture de
// l'application : une médiane ne bouge pas d'une minute à l'autre.
let mesuresDesClasses = null;
let mesuresDemandees = false;
function demanderLesMesuresDesClasses() {
    if (mesuresDemandees) return;
    mesuresDemandees = true;
    import('../core/espaceProf.js')
        .then(m => m.dureesDesClasses())
        .then(r => {
            if (!r || r.erreur || !r.mesures || !Object.keys(r.mesures).length) return;
            mesuresDesClasses = r.mesures;
            renderTeacherPath();
        })
        .catch(() => { /* hors ligne, ou pas de professeur : l'estimation suffit */ });
}

function rafraichirLesMesures() {
    try {
        mesuresDuJournal = { ...mesuresParExercice(state.attemptHistory || []), ...(mesuresDesClasses || {}) };
    } catch (e) {
        mesuresDuJournal = { ...(mesuresDesClasses || {}) };
    }
    demanderLesMesuresDesClasses();
}

function dureeDeLEtape(exo, step) {
    return estimerEtape(
        { nature: natureDe(exo), questions: step.nbItems || 10 },
        mesuresDuJournal[exo.id]
    );
}

/**
 * La bande de progression d'une étape, en miniature — ou `null` si l'exercice
 * n'a pas d'aide réglable (une grille de sudoku n'a ni propositions ni
 * clavier, et une bande vide ne dirait rien).
 */
/**
 * LA FRISE « DANS CHAQUE MARCHE » EN MINIATURE — remarque 150. Lue sur
 * l'exercice entier, la frise d'une marche de six questions posée sur douze
 * aurait dit « 2, 3 puis sept au clavier » : on rejoue donc la séance
 * (`deroulePremierCoup`, qui la pose sur chaque marche), et l'on regroupe les
 * questions voisines qui demandent la même chose.
 */
function zonesDeLaSeance(exo, params, total) {
    const reglage = paramSchemaOf(exo).find(p => p && p.type === 'marches');
    const formes = deroulePremierCoup(params, total,
        r => (reglage ? zoneDeMarche(reglage, params, r, total) : null));
    const zones = [];
    for (const f of formes) {
        const cle = f.clavier ? 'k' : (f.propositions === null ? 't' : modeZone(String(f.propositions)).cle);
        if (zones.length && zones[zones.length - 1].mode === cle) zones[zones.length - 1].n++;
        else zones.push({ n: 1, mode: cle });
    }
    return zones;
}

function miniBande(exo, step) {
    if (!aApercuAide(paramSchemaOf(exo))) return null;
    const total = Math.max(1, step.nbItems || 10);
    const params = { ...(exo.params || {}), ...(step.overrides || {}) };
    const ecrites = lireZones(params, total);
    const zones = params.frise === 'marche' && ecrites
        ? zonesDeLaSeance(exo, params, total)
        : ecrites || normaliserZones(zonesDuMode(params, total), total);
    const el = document.createElement('span');
    el.className = 'pstep-bande' + (ecrites ? '' : ' pstep-bande--auto');
    el.title = ecrites
        ? zones.map(z => `${z.n} × ${modeZone(z.mode).nom.toLowerCase()}`).join(', ')
        : 'L\'exercice s\'adapte à chaque élève — voici un déroulé possible.';
    el.innerHTML = zones
        .map(z => `<i class="pstep-z pstep-z--${modeZone(z.mode).cle}" style="flex-grow:${z.n}"></i>`)
        .join('');
    return el;
}

// L'INVITE DU CHAMP D'UN MOT — l'astuce pour le premier, la phrase courte
// ensuite. Rémy : « dès que je glisse le texte, l'aide réapparait, ne la fait
// apparaitre qu'une fois. » La règle et ses deux phrases sont dans
// `core/messageEtape.js`, avec tout ce qui a été mesuré pour y arriver : la
// vue pose du balisage, le noyau décide.
const inviteDuChampMot = (step) => inviteDuMot(
    step, (state.currentPath && state.currentPath.steps) || [], estUnMessage);

/**
 * LE NUMÉRO D'UN EXERCICE NE COMPTE PAS LES MOTS. Mesuré (remarque 235) : un mot
 * glissé entre deux exercices faisait du second « 3. Chasse au Chiffre ».
 */
function numeroDExercice(index) {
    const steps = (state.currentPath && state.currentPath.steps) || [];
    return steps.slice(0, index + 1).filter(s => !estUnMessage(s)).length;
}

function stepRow(step, index, policy) {
    const exo = getExerciseById(step.exerciseId);
    const row = document.createElement('div');
    row.className = 'path-step' + (step.stepId === selectedStepId ? ' path-step--selected' : '');
    row.draggable = true;
    row.dataset.stepId = step.stepId;

    row.ondragstart = (e) => { e.dataTransfer.setData('text/reorder', index); row.style.opacity = '0.5'; };
    row.ondragend = () => { row.style.opacity = '1'; };
    row.onclick = () => selectStep(step.stepId);

    // UN MOT DU PROFESSEUR : sa propre ligne, et SURTOUT PAS celle d'en
    // dessous.
    //
    // Sans cette branche, le mot tombait dans « Exercice introuvable » — ce qui
    // est logique, puisqu'il n'a pas d'exercice, et parfaitement faux pour
    // Rémy : il venait de l'écrire, et l'atelier le lui annonçait cassé.
    //
    // LA LIGNE DIT LE TEXTE, pas « Message ». C'est ce qui permet de retrouver
    // le bon dans une séance qui en porte trois ; `apercuDuMessage` prend le
    // titre s'il y en a un, les premiers mots sinon.
    if (estUnMessage(step)) {
        row.classList.add('path-step--mot');
        const m = step.message || {};
        row.innerHTML = `<div class="path-mot-ligne">
            <span class="path-step-grip" aria-hidden="true">☰</span>
            <span class="path-mot-marque" aria-hidden="true">💬</span>
            <div class="path-mot-zone">
                <input class="path-mot-texte" type="text" maxlength="${LONGUEUR_MAX}"
                       placeholder="${escapeHtml(inviteDuChampMot(step))}"
                       aria-label="Le texte du mot"
                       value="${escapeHtml(m.texte || '')}">
                <div class="path-mot-rendu" hidden title="Cliquer pour modifier"></div>
            </div>
            <button type="button" class="path-mot-forme" data-mot-forme title="Mise en forme" aria-label="Mise en forme">✎<span class="path-mot-forme-txt"> Mise en forme</span></button>
        </div>`;

        // LA POIGNÉE PORTE LE GLISSER, PAS LA LIGNE — et c'est une nécessité,
        // pas une préférence. Un élément `draggable` EMPÊCHE de sélectionner le
        // texte à l'intérieur : la ligne entière étant déplaçable, on ne
        // pouvait plus ni placer son curseur ni sélectionner un mot dans le
        // champ. On déplace donc le glisser sur le ☰, qui est exactement ce
        // qu'il a l'air d'être.
        row.draggable = false;
        const grip = row.querySelector('.path-step-grip');
        grip.draggable = true;
        grip.ondragstart = (e) => {
            e.dataTransfer.setData('text/reorder', index);
            // LE FANTÔME DOIT ÊTRE LA LIGNE, PAS LA POIGNÉE.
            //
            // Rémy : « qu'on voit le fantôme quand on les déplace ». Depuis que
            // le glisser est parti sur le ☰ — il le fallait, un parent
            // `draggable` empêche de sélectionner le texte qu'il contient —, le
            // navigateur promenait l'image de ce qu'on tient, c'est-à-dire
            // trois petits traits. On ne voyait plus ce qu'on déplaçait.
            //
            // On lui redonne donc la LIGNE entière, saisie près du coin haut
            // gauche pour qu'elle reste sous le curseur plutôt que centrée
            // dessus.
            if (e.dataTransfer.setDragImage) e.dataTransfer.setDragImage(row, 24, 18);
            row.style.opacity = '0.5';
        };
        grip.ondragend = () => { row.style.opacity = '1'; };

        // ON ÉCRIT DIRECTEMENT DANS LA LIGNE. Rémy, devant la fenêtre d'avant :
        // « c'est hyper vieillot et en fait l'idéal est de pouvoir faire
        // glisser en drag drop une ligne de texte entre les exercices et on
        // écrit directement non ? »
        //
        // ON N'ATTEND PAS UN BOUTON « Enregistrer ». Ce panneau enregistre déjà
        // tout seul le reste du parcours ; un bouton ici serait le seul endroit
        // où il faudrait penser à le faire, donc le seul endroit où l'on
        // perdrait son travail.
        //
        // ON NE REDESSINE PAS LA LISTE À CHAQUE FRAPPE : refabriquer la ligne
        // sous les doigts reprendrait le champ à zéro, curseur compris.
        // `renderTeacherPath` est rappelé au DÉPART du champ, quand le reste de
        // l'écran — le résumé, les numéros — a besoin de suivre.
        // UNE SIMPLE LIGNE ; LA MISE EN FORME S'OUVRE À PART.
        //
        // Rémy, 19 décembre, devant la ligne qui portait en permanence titre,
        // barre, champ et aperçu : « je pense que pour tout ce qui est mise en
        // forme il faut ouvrir qqch non ? là une simple ligne c'est bien » —
        // puis, sur la maquette : « 2B, sinon ligne simple ». La ligne garde
        // donc un seul champ, et « ✎ Mise en forme » ouvre une fenêtre
        // (`ouvrirLaMiseEnForme`). Ce n'est pas la fenêtre d'écriture d'avant
        // (« hyper vieillot ») : on n'est jamais obligé d'y passer, le texte
        // s'écrit toujours ici.
        //
        // DEUX DÉCISIONS PLUS ANCIENNES TIENNENT TOUJOURS : on ne redessine
        // pas la liste à chaque frappe (le champ repartirait à zéro, curseur
        // compris), ni au départ du champ (MESURÉ : le clic qui visait un autre
        // champ tombait sur un élément déjà détaché). Un mot ne change ni le
        // barème ni le rang des autres étapes : rien d'autre n'a à suivre.
        const champ = row.querySelector('.path-mot-texte');
        const rendu = row.querySelector('.path-mot-rendu');
        const actuel = () => (state.currentPath.steps.find(s => s.stepId === step.stepId) || step).message || {};
        const lire = () => {
            const i = state.currentPath.steps.findIndex(s => s.stepId === step.stepId);
            if (i === -1) return;
            // LE TITRE N'EST PLUS DANS LA LIGNE : on garde celui qui est posé.
            state.currentPath.steps[i] = makeMessage(
                { titre: actuel().titre || '', texte: champ.value }, { stepId: step.stepId });
            autoSavePath();
        };
        // UN TEXTE DE PLUSIEURS LIGNES NE S'ÉDITE PAS DANS UN CHAMP D'UNE
        // LIGNE : le navigateur y effacerait les retours à la ligne, sans rien
        // dire. On le montre rendu, et le clic ouvre la fenêtre.
        const surPlusieursLignes = () => /\n/.test(actuel().texte || '');
        // HORS DU CHAMP, LA LIGNE MONTRE CE QUE L'ÉLÈVE LIRA : fractions en
        // colonnes, gras, et le titre devant. Dans le champ, le texte brut.
        const montrerLeRendu = () => {
            const m = actuel();
            const plein = !!((m.texte || '').trim() || (m.titre || '').trim());
            const voir = plein && (document.activeElement !== champ || surPlusieursLignes());
            rendu.hidden = !voir;
            champ.hidden = voir;
            if (voir) {
                rendu.innerHTML = (m.titre ? `<b class="path-mot-rendu-titre">${escapeHtml(m.titre)}</b>` : '')
                    // UNE LIGNE RESTE UNE LIGNE : les retours deviennent « · ».
                    // Mesuré : un mot de deux lignes faisait 84 px de haut.
                    + messageEnHtml((m.texte || '').replace(/\s*\n+\s*/g, ' · '));
            }
        };
        // ÉCRIRE DANS LA LIGNE — sauf un texte sur plusieurs lignes.
        row._ecrire = () => {
            if (surPlusieursLignes()) return false;
            rendu.hidden = true;
            champ.hidden = false;
            champ.focus();
            return true;
        };
        champ.onclick = (e) => e.stopPropagation();
        champ.oninput = lire;
        champ.onblur = montrerLeRendu;
        champ.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); champ.blur(); } };
        rendu.onclick = (e) => {
            e.stopPropagation();
            if (!row._ecrire()) ouvrirLaMiseEnForme(step.stepId);
        };
        row.querySelector('[data-mot-forme]').onclick = (e) => {
            e.stopPropagation();
            ouvrirLaMiseEnForme(step.stepId);
        };
        montrerLeRendu();

        // LA CORBEILLE VA DANS LA LIGNE DES CHAMPS, pas à côté d'eux.
        //
        // Rémy : « mets l'icone poubelle ailleurs ». Elle était posée sur la
        // LIGNE, qui s'étire sur toute la hauteur du bloc : le bouton tombait
        // donc en bas, sous le texte, et ajoutait sa hauteur à un pavé déjà
        // haut. MESURÉ avant : 62 px plus bas que le haut de la ligne.
        //
        // ON LA RANGE DONC DANS `.path-mot-ligne`, qui aligne ses enfants en
        // HAUT — une place structurelle, qu'aucune feuille de style chargée
        // après ne peut déplacer. Ma première tentative passait par
        // `align-self` et deux sélecteurs, dont un inventé : le bouton ne porte
        // pas `.icon-btn` mais `.btn-icon`. On ne devine pas une classe, on la
        // lit — treizième fois que cette règle se paie.
        const del = iconButton('Supprimer', ICONS.trash, 'danger');
        del.onclick = (e) => { e.stopPropagation(); removeStep(step.stepId); };
        row.querySelector('.path-mot-ligne').appendChild(del);
        return row;
    }

    if (!exo) {
        row.classList.add('path-step--broken');
        row.innerHTML = `<div class="path-step-title">${numeroDExercice(index)}. Exercice introuvable
            <code>${escapeHtml(step.exerciseId)}</code></div>`;
        const del = iconButton('Supprimer', ICONS.trash, 'danger');
        del.onclick = (e) => { e.stopPropagation(); removeStep(step.stepId); };
        row.appendChild(del);
        return row;
    }

    // Une SEULE ligne par étape : titre tronqué, règle en abrégé, actions.
    // Le détail complet reste lisible dans le panneau de propriétés — la
    // colonne du milieu, elle, doit montrer beaucoup d'étapes d'un coup d'œil.
    const head = document.createElement('div');
    head.className = 'path-step-head';

    // ── UNE LIGNE, ET L'ÉTAPE CLIQUÉE S'OUVRE SUR PLACE ─────────────────────
    //
    // Rémy, devant sa liste : « on pourrait revoir les lignes qui sont hautes
    // et toutes les infos ne sont pas utiles, tu me fais une maquette » ; puis,
    // devant les trois maquettes : « le B ». Et aux deux questions — lit-il le
    // niveau, le chapitre et la bande dans la liste ? la durée de chaque
    // étape ? — : « 2 non », « 3 non plus ».
    //
    // MESURÉ AVANT : 86 px par étape, 96 de l'une à la suivante, dix étapes
    // en 960 px — plus qu'un écran —, et six boutons toujours visibles sur
    // chaque ligne, dont une corbeille rouge.
    //
    // LA LIGNE NE PORTE PLUS QUE CE QU'IL RELIT : la poignée, le titre et ses
    // marques (cadeau, facultative, hors note, ce qu'il a réglé), la règle de
    // passage, l'œil et la roue. Tout le reste — niveau, chapitre, durée,
    // bande, et les six gestes écrits en toutes lettres — est dans le détail,
    // qu'un clic sur la ligne ouvre. Rien n'a été retiré du logiciel.
    //
    // LE CLIC SUR LA LIGNE N'OUVRE DONC PLUS LES RÉGLAGES : c'est la roue qui
    // le fait, sur la ligne comme dans le détail.
    row.classList.add('path-step--exo');
    if (step.stepId === etapeOuverte) row.classList.add('path-step--ouvert');
    row.onclick = () => ouvrirEtape(step.stepId);

    const title = document.createElement('div');
    title.className = 'path-step-title';
    // LE CADEAU SE VOIT DANS LA LISTE, pas seulement dans le panneau. Rémy, sur
    // sa séance : « je n'étais pas au courant que j'avais eu un exercice
    // récompense ». Le professeur non plus ne le voyait pas : la case « Jeu de
    // récompense » se coche dans les propriétés, et rien n'en restait sur la
    // ligne — une séance de huit étapes ne disait plus laquelle était le jeu.
    if (step.bonus) row.classList.add('path-step--bonus');
    // UNE ÉTAPE FACULTATIVE SE VOIT AUSSI DANS LA LISTE, et pour la même raison
    // que le cadeau : c'est un réglage qui change ce que l'élève reçoit, et le
    // laisser caché dans un panneau, c'est le perdre de vue.
    if (step.facultatif && !step.bonus) row.classList.add('path-step--facultatif');
    // HORS NOTE : seulement quand la séance NOTE. En entraînement, la question
    // ne se pose pas, et une marque qui apparaît partout ne se lit plus.
    const sansNote = isEvaluation(policy) && !estNotable(exo, step.overrides);
    if (sansNote) row.classList.add('path-step--sans-note');
    title.innerHTML = `<span class="path-step-grip" aria-hidden="true">☰</span>`
        + (step.bonus ? '<span class="path-step-cadeau" title="Jeu de récompense : '
            + 'il ne compte pas dans la note et s\'ouvre quand le travail qui le '
            + 'précède est réussi.">🎁</span>' : '')
        + (step.facultatif && !step.bonus
            ? '<span class="path-step-facult" title="Étape facultative.\n\nElle s\'ouvre quand '
              + 'le travail obligatoire d\'avant est réussi ; l\'élève peut passer '
              + 'à la suite sans la faire.">facultative</span>' : '')
        // ET LAQUELLE, exactement. Le résumé dit combien ; sans la marque sur
        // la ligne, le professeur doit les retrouver de tête dans vingt étapes.
        + (sansNote ? '<span class="path-step-sansnote" title="Hors note.\n\nCet exercice ne produit '
            + 'aucune question à rater : on y construit ou l\'on y réfléchit. Il reste '
            + 'au bilan par compétence.">hors '
            + 'note</span>' : '')
        + `<span class="path-step-name">${numeroDExercice(index)}. ${escapeHtml(exo.title)}</span>`;
    title.title = step.bonus ? `${exo.title} — jeu de récompense`
        : (step.facultatif ? `${exo.title} — non obligatoire` : exo.title);

    // LA CASE DE SÉLECTION EST DEVANT LE TITRE, comme dans toutes les listes
    // qu'on trie. Elle ne sélectionne pas l'étape au sens du panneau de
    // propriétés — c'est un autre geste, et le clic ne doit pas se propager.
    const case_ = document.createElement('input');
    case_.type = 'checkbox';
    case_.className = 'path-step-case';
    case_.checked = coches.has(step.stepId);
    case_.setAttribute('aria-label', `Sélectionner ${exo.title}`);
    case_.onclick = (e) => e.stopPropagation();
    case_.onchange = () => {
        if (case_.checked) coches.add(step.stepId); else coches.delete(step.stepId);
        majBarreSelection();
    };
    head.appendChild(case_);
    head.appendChild(title);

    const seuil = step.threshold ?? step.nbItems;
    // « ✔ 7/10 » et non « 7/10 » sec : sans un mot ni un signe, on ne savait
    // pas si le chiffre parlait de questions, de points ou d'un niveau.
    //
    // Le seuil est SÉPARÉ du reste. C'est la seule information qu'on relit en
    // parcourant la liste, et sur téléphone elle doit tenir sur la ligne du
    // titre — chronomètre et barème, eux, attendent le dépliage.
    const extras = [];
    if (step.timeLimit) extras.push(`⏱ ${step.timeLimit} s`);
    if (policy.grading && step.weight > 1) extras.push(`barème ×${step.weight}`);

    const rule = document.createElement('span');
    rule.className = 'path-step-rule';
    rule.title = `${seuil} bonne${seuil > 1 ? 's' : ''} réponse${seuil > 1 ? 's' : ''} exigée${seuil > 1 ? 's' : ''} sur ${step.nbItems}`
        + (step.timeLimit ? ` • chronomètre ${step.timeLimit} s` : '')
        + (policy.grading && step.weight > 1 ? ` • poids ×${step.weight} dans la note` : '');
    // UNE ÉPREUVE N'A PAS DE SEUIL : « ✔ 0/10 » se lirait « zéro exigée »,
    // vrai et illisible. Elle se NOTE — on le dit.
    const epreuve = (getExerciseById(step.exerciseId) || {}).epreuve;
    if (epreuve) rule.title = `Épreuve notée : ${step.nbItems} questions, aucune note exigée pour passer à la suite.`;
    rule.innerHTML = (epreuve
        ? `<b class="path-step-seuil">📝 ${step.nbItems} q. · notée</b>`
        : `<b class="path-step-seuil">✔ ${seuil}/${step.nbItems}</b>`)
        + (extras.length ? `<span class="path-step-extras"> • ${escapeHtml(extras.join(' • '))}</span>` : '');
    // LA DURÉE SUR LA LIGNE, comme sur la maquette retenue (« 12 min »,
    // remarque 213). Rémy l'avait écartée d'une maquette plus ancienne ; celle
    // qu'il a retenue la porte, en petit et en gris, à côté du ✔.
    const dureeLigne = dureeDeLEtape(exo, step);
    const temps = document.createElement('span');
    temps.className = 'path-step-temps';
    temps.textContent = (dureeLigne.mesure ? '' : '≈ ') + direDuree(dureeLigne.min, dureeLigne.max);
    head.appendChild(temps);
    head.appendChild(rule);

    // SOUS LE TITRE, DE QUOI RECONNAÎTRE L'ÉTAPE SANS L'OUVRIR : son niveau,
    // son chapitre, et le temps qu'elle prendra. Une liste de vingt lignes qui
    // ne portent qu'un titre et « 7/10 » ne se relit pas — on ne sait ni ce
    // qu'on a mis, ni si la séance tient dans l'heure.
    const niveaux = (exo.tags && exo.tags.niveaux) || [];
    // Un même chapitre existe dans deux progressions — « Divisions » en 6ᵉ et
    // en 5ᵉ. Les afficher tous deux donnait « Divisions · Divisions », ce qui
    // ne dit rien de plus et se lit comme un bogue.
    const chapitres = [];
    chapitresDe(exo)
        .filter(c => !niveaux.length || niveaux.includes(c.niveau))
        .forEach(c => { if (!chapitres.some(x => x.nom === c.nom)) chapitres.push(c); });
    const duree = dureeDeLEtape(exo, step);

    const dessous = document.createElement('div');
    dessous.className = 'path-step-meta';
    const morceaux = [];
    if (niveaux.length) {
        morceaux.push(`<span class="pstep-niveau" title="${escapeHtml(niveaux.join(', '))}">`
            + `${escapeHtml(niveaux.map(abregerNiveau).join(' · '))}</span>`);
    }
    chapitres.slice(0, 2).forEach(c =>
        morceaux.push(`<span class="pstep-chap">${escapeHtml(c.nom)}</span>`));
    if (!chapitres.length) morceaux.push('<span class="pstep-chap pstep-chap--vide">hors chapitre</span>');
    // LA DURÉE N'EST PLUS RÉPÉTÉE ICI : elle est sur la ligne, à côté du ✔
    // (`path-step-temps`), qui porte maintenant d'où elle vient.
    temps.title = duree.mesure
        ? (mesuresDesClasses && mesuresDesClasses[exo.id]
            ? `Mesuré sur ${mesuresDesClasses[exo.id].nombre} réponses de vos élèves, et non estimé.`
            : 'Mesuré sur les réponses déjà enregistrées, et non estimé.')
        : 'Estimation d\'après la nature de l\'exercice.';
    // CE QU'ON A RÉGLÉ SE LIT SUR LA LIGNE, et non seulement dans le panneau.
    //
    // Mesuré : régler « Dénominateurs : identiques → différents » ne changeait
    // rien au texte de la ligne — identique caractère par caractère. Un
    // professeur qui relit sa séance de huit étapes ne pouvait pas savoir
    // laquelle il avait touchée : il fallait les rouvrir une par une.
    //
    // Et la pastille ne s'affiche que s'il y a VRAIMENT quelque chose de réglé :
    // depuis `reglagesQuiChangent`, `step.overrides` ne garde que les écarts
    // réels, ce qui la rendrait bavarde si on la posait sur tout.
    // (Elle est sur la LIGNE, à côté du titre, et non dans le détail : c'est
    // la seule chose de cette ligne que le professeur a décidée lui-même.)
    const regle = direLesReglages(step.overrides, paramSchemaOf(exo));
    if (regle) {
        const pastille = document.createElement('span');
        pastille.className = 'pstep-regle';
        pastille.title = regle;
        pastille.textContent = `⚙ ${regle}`;
        // ENTRE LE TITRE ET LA DURÉE (remarque 224) : la pastille prend la
        // place libre, et la durée garde sa colonne d'une ligne à l'autre.
        head.insertBefore(pastille, temps.parentNode === head ? temps : rule);
    }
    dessous.innerHTML = morceaux.join('');

    // LA BANDE, EN MINIATURE, SUR LA LIGNE DE L'ÉTAPE.
    //
    // Rémy : « chaque étape est présentée en ligne. Et en dessous on a une
    // ligne avec la structure de l'exercice. »
    //
    // C'est la même bande que dans le panneau, réduite à quatre pixels de haut.
    // Elle ne se règle pas ici — on l'ouvre pour cela —, mais elle rend la
    // FORME du parcours lisible d'un seul regard : on voit d'un coup qu'une
    // étape laisse l'élève au clavier du début à la fin pendant que la
    // précédente l'accompagne, ce qu'aucune ligne de texte ne dit aussi vite.
    const bande = miniBande(exo, step);
    if (bande) dessous.appendChild(bande);

    // L'ŒIL ET LA ROUE RESTENT SUR LA LIGNE : essayer l'étape et la régler
    // sont les deux gestes qu'on fait sans vouloir rien lire d'autre.
    const preview = iconButton('Aperçu', ICONS.eye);
    preview.onclick = (e) => { e.stopPropagation(); testStep(index); };

    // « RÉGLAGES », PAS « PROPRIÉTÉS ». Rémy parle d'« un bouton réglages
    // dédié » ; la fenêtre qui s'ouvre s'appelle « Réglages » dans son premier
    // onglet, et la pastille de l'étape porte déjà une roue crantée avec ce
    // mot. Trois noms pour une roue crantée, c'était deux de trop.
    const props = iconButton('Réglages', ICONS.gear);
    props.onclick = (e) => { e.stopPropagation(); selectStep(step.stepId); };

    // LE CHEVRON DIT QUE LA LIGNE S'OUVRE, et il porte le clavier : la ligne
    // est un `div`, lui est un vrai bouton avec `aria-expanded`.
    const ouvert = step.stepId === etapeOuverte;
    const toggle = iconButton(ouvert ? 'Refermer cette étape' : 'Ouvrir cette étape', ICONS.chevron);
    toggle.classList.add('path-step-toggle');
    toggle.setAttribute('aria-expanded', String(ouvert));
    toggle.onclick = (e) => { e.stopPropagation(); ouvrirEtape(step.stepId); };

    [preview, props, toggle].forEach(b => head.appendChild(b));

    // ── LE DÉTAIL, SOUS LA LIGNE ────────────────────────────────────────────
    //
    // LES SIX GESTES SONT ÉCRITS. Six icônes de 28 px côte à côte, dont une
    // corbeille, c'était la partie de la ligne qu'on visait mal au doigt (voir
    // la feuille de style : « on supprimait l'étape en voulant l'ouvrir »).
    // Ici ils ont un mot et 40 px de haut.
    const detail = document.createElement('div');
    detail.className = 'path-step-detail';
    // Un clic dans le détail ne referme pas l'étape : seul la ligne bascule.
    detail.onclick = (e) => e.stopPropagation();

    const geste = (mot, traits, faire, variante) => {
        const b = boutonNomme(mot, traits, variante);
        b.onclick = (e) => { e.stopPropagation(); faire(); };
        return b;
    };
    // `data-sens` : `deplacerEtape` rend le clavier à la flèche qu'on vient
    // d'utiliser, et il la retrouve par là.
    const monter = geste('Monter', ICONS.chevron, () => deplacerEtape(step.stepId, -1));
    monter.classList.add('path-geste--haut');
    monter.dataset.sens = 'haut';
    monter.disabled = index === 0;
    const descendre = geste('Descendre', ICONS.chevron, () => deplacerEtape(step.stepId, 1));
    descendre.dataset.sens = 'bas';
    descendre.disabled = index === state.currentPath.steps.length - 1;

    const gestes = document.createElement('div');
    gestes.className = 'path-step-gestes';
    // « APERÇU » ET « RÉGLAGES » ÉCRITS ICI, MAIS AU TÉLÉPHONE SEULEMENT.
    // Au poste, l'œil et la roue sont juste au-dessus, sur la ligne — Rémy,
    // devant la rangée ouverte : « y a pas un doublon dans les réglages ».
    // Sous 820 px, la feuille de style RETIRE l'œil et la roue de la ligne en
    // comptant sur le détail pour les porter : retirés des deux côtés le
    // 17 décembre, ils n'existaient plus nulle part, et un professeur au
    // téléphone ne pouvait plus régler une étape (mesuré le 21 décembre, en
    // voulant y choisir « Notre quartier » de Micro Math). La classe
    // `path-geste--etroit` les cache au poste : pas de doublon.
    const apercuEcrit = geste('Aperçu', ICONS.eye, () => testStep(index));
    const reglagesEcrits = geste('Réglages', ICONS.gear, () => selectStep(step.stepId));
    apercuEcrit.classList.add('path-geste--etroit');
    reglagesEcrits.classList.add('path-geste--etroit');
    reglagesEcrits.dataset.geste = 'reglages';
    [apercuEcrit, reglagesEcrits, monter, descendre,
        geste('Dupliquer', ICONS.copy, () => duplicateStep(step.stepId)),
        // CET EXERCICE SEUL, AVEC SES RÉGLAGES (remarque 250) : quatre lettres
        // à envoyer, sans fabriquer une séance d'une étape pour cela.
        geste('Lien', ICONS.share, () => import('./partagerParcours.js').then(
            m => m.partagerUneEtape(step, exo.title, state.currentPath.policy))),
        geste('Supprimer', ICONS.trash, () => removeStep(step.stepId), 'danger')
    ].forEach(b => gestes.appendChild(b));

    detail.appendChild(dessous);
    detail.appendChild(gestes);
    row.appendChild(head);
    row.appendChild(detail);
    // La couleur du liseré dit le DOMAINE : dans une liste de vingt étapes,
    // c'est ce qui montre d'un coup d'œil qu'on a empilé six exercices de
    // calcul et aucun de géométrie.
    row.dataset.domaine = (exo.tags && exo.tags.chemin && exo.tags.chemin[0]) || '';

    return row;
}

// --- Sélection et propriétés ------------------------------------------------

/** Le trajet du volet, en millisecondes : celui de css/layout.css, et un peu de marge. */
const DUREE_DU_VOLET = 340;
let departDuVolet = 0;
let suiteDuVolet = null;

/**
 * LES PARAMÈTRES NE SERVENT PAS TOUT LE TEMPS — ILS NE PRENNENT DONC PAS LA
 * PLACE TOUT LE TEMPS.
 *
 * Rémy : « les paramètres ne servent pas tout le temps », « on pourrait voir
 * pour utiliser l'espace ».
 *
 * Trois cent trente pixels étaient réservés à droite en permanence pour y
 * afficher, la plupart du temps, la phrase « Sélectionnez une activité ». Un
 * sixième de l'écran pour une invitation à cliquer ailleurs. Le volet se
 * montre désormais quand une étape est choisie, et rend la place au parcours
 * dès qu'on le referme — le même mécanisme qu'en tablette, où il coulissait
 * déjà, mais sans recouvrir : sur grand écran, il pousse.
 */
export function fermerProprietes(ensuite) {
    // Les réglages d'étape vivent maintenant dans une fenêtre ; le volet reste
    // pour « à qui ce parcours est donné ». On ferme les deux, parce que les
    // appelants de cette fonction veulent dire « range ce qui est ouvert ».
    fermerReglagesEtape();
    const panel = document.getElementById('builder-properties-panel');
    if (!panel) return;
    const ouvert = panel.classList.contains('mob-open'), usage = panel.dataset.pour || '';
    panel.classList.remove('mob-open');
    panel.dataset.pour = '';
    if (typeof ensuite === 'function') suiteDuVolet = ensuite;
    // On vide : un panneau qui ressurgit avec les réglages de l'étape
    // précédente le temps d'une image donne l'impression d'avoir cliqué à côté.
    //
    // MAIS UNE FOIS PARTI. Rémy : « rendre le tiroir de droite refermable
    // progressivement ». Vidé tout de suite, c'est un panneau blanc qui glissait
    // (mesuré sur tablette : contenu ôté à la première image, trajet de 300 ms).
    // `data-part` lui garde son habit et sa largeur, même une fois rentré : les
    // changer à l'arrivée refaisait bouger la page de 50 px. Ses boutons, eux,
    // ne répondent déjà plus (`data-pour` est vide).
    const vider = () => {
        departDuVolet = 0;
        const suite = suiteDuVolet;
        suiteDuVolet = null;
        // ROUVERT EN ROUTE, il a déjà un contenu neuf : on n'y touche pas. Le jeu
        // de l'aperçu ne s'arrête que si le volet sert maintenant à autre chose.
        const rouvert = panel.classList.contains('mob-open');
        if (!rouvert) panel.innerHTML = '';
        if (suite && !(rouvert && panel.dataset.pour === 'apercu')) suite();
    };
    const enRoute = departDuVolet;
    clearTimeout(departDuVolet);
    if (!ouvert && !enRoute) { vider(); return; }
    if (ouvert) panel.dataset.part = usage;
    departDuVolet = setTimeout(vider, DUREE_DU_VOLET);
}

/** Refermer le volet des étapes, et lui seul, quand plus rien n'est choisi. */
function accorderLeVolet() {
    const panel = document.getElementById('builder-properties-panel');
    if (!panel || panel.dataset.pour !== 'etape') return;
    if (!selectedStepId) fermerProprietes();
}

/**
 * AJOUTER UN MOT DU PROFESSEUR — l'autre chose qu'on met dans un parcours.
 *
 * RÉMY : « dans le parcours ce qui serait sympa c'est de pouvoir caler un
 * message entre les exercices, pour expliquer un peu. »
 *
 * ON L'AJOUTE VIDE, PUIS ON OUVRE L'ÉDITEUR. L'inverse — une fenêtre qui
 * demande le texte avant de poser l'étape — obligerait à écrire quelque chose
 * pour voir où l'étape se range, et à tout retaper si l'on s'est trompé de
 * place. Un mot vide se repère tout seul dans la liste : il s'appelle
 * « Message ».
 *
 * @param {number} [rang]  où l'insérer ; à la fin quand on ne dit rien.
 */
/**
 * LA FENÊTRE « METTRE EN FORME LE MESSAGE » (maquette 2B, retenue par Rémy le
 * 19 décembre). À gauche on écrit : titre, barre, grand champ ; à droite on
 * voit la carte de l'élève, avec la durée réelle de son décompte — c'est elle
 * qui dit si le message est trop long pour être lu.
 *
 * RIEN N'EST ENREGISTRÉ AVANT « Enregistrer » : c'est une fenêtre où l'on
 * essaie (gras, fraction…), on doit pouvoir y renoncer. La ligne, elle,
 * continue d'enregistrer à chaque frappe.
 */
function ouvrirLaMiseEnForme(stepId) {
    const step = state.currentPath.steps.find(s => s.stepId === stepId);
    if (!step) return;
    const m = step.message || {};
    const fen = showModal('💬 Mettre en forme le message', `<div class="pmf-fen" data-mise-en-forme>
        <input class="pmf-titre" type="text" maxlength="${TITRE_MAX}" placeholder="Titre (facultatif)"
               aria-label="Titre du mot, facultatif" value="${escapeHtml(m.titre || '')}">
        <div class="pmf-deux">
            <div class="pmf-ecrire">
                ${barreHtml()}
                <textarea class="pmf-zone" rows="8" maxlength="${LONGUEUR_MAX}" aria-label="Le texte du mot"
                          placeholder="${escapeHtml(inviteDuChampMot(step))}">${escapeHtml(m.texte || '')}</textarea>
            </div>
            <div class="pmf-eleve">
                <div class="pmf-eleve-eti">Ce que l'élève verra</div>
                <div class="pmf-rendu"></div>
                <div class="pmf-decompte"></div>
            </div>
        </div>
        <div class="pmf-pied">
            <button type="button" class="pmf-annuler" data-pmf-annuler>Annuler</button>
            <button type="button" class="pmf-ok" data-pmf-ok>Enregistrer</button>
        </div>
    </div>`, { width: '980px' });
    const el = fen.element;
    const titre = el.querySelector('.pmf-titre');
    const zone = el.querySelector('.pmf-zone');
    const montrer = () => {
        el.querySelector('.pmf-rendu').innerHTML =
            (titre.value.trim() ? `<b class="pmf-rendu-titre">${escapeHtml(titre.value)}</b>` : '')
            + (zone.value.trim() ? messageEnHtml(zone.value) : '<span class="pmf-vide">Le message est vide.</span>');
        el.querySelector('.pmf-decompte').textContent =
            `⏳ Lis bien… encore ${dureeDeLecture(`${titre.value} ${zone.value}`)} s`;
    };
    brancherLaBarreDEcriture(el.querySelector('.bec-barre'), zone);
    titre.addEventListener('input', montrer);
    zone.addEventListener('input', montrer);
    montrer();
    el.querySelector('[data-pmf-annuler]').onclick = () => fen.close();
    el.querySelector('[data-pmf-ok]').onclick = () => {
        const i = state.currentPath.steps.findIndex(s => s.stepId === stepId);
        if (i !== -1) {
            state.currentPath.steps[i] = makeMessage({ titre: titre.value, texte: zone.value }, { stepId });
            autoSavePath();
            renderTeacherPath();
        }
        fen.close();
    };
    // LE CURSEUR : `ui/fenetre.js` le pose dans le premier champ, le titre —
    // l'ordre de lecture de la fenêtre. Mesuré : un `focus()` ici était
    // aussitôt repris par elle ; on ne se bat pas contre la règle commune.
}

export function ajouterUnMot(rang) {
    const step = makeMessage({});
    const steps = state.currentPath.steps;
    const ou = Number.isInteger(rang) ? Math.max(0, Math.min(rang, steps.length)) : steps.length;
    steps.splice(ou, 0, step);
    renderTeacherPath();
    // ET LE CURSEUR SE POSE DANS LE CHAMP, puisqu'on vient d'ajouter le mot
    // pour l'écrire. Après `renderTeacherPath`, la ligne existe dans la page.
    selectStep(step.stepId);
}

/**
 * ON N'OUVRE PLUS DE FENÊTRE POUR ÉCRIRE UN MOT.
 *
 * Rémy, devant la première version : « c'est hyper vieillot et en fait l'idéal
 * est de pouvoir faire glisser en drag drop une ligne de texte entre les
 * exercices et on écrit directement non ? »
 *
 * Il avait raison deux fois. Une fenêtre modale pour trois lignes de texte,
 * c'est un écran de plus à ouvrir et à refermer pour chaque correction — et
 * surtout, on écrit SANS VOIR le parcours autour, alors que le mot n'existe que
 * par rapport aux deux exercices qu'il sépare. L'écriture vit maintenant dans
 * la LIGNE elle-même (voir `stepRow`), et le mot se dépose à sa place au
 * glisser.
 *
 * L'ÉDITEUR S'ENREGISTRE TOUT SEUL, comme le reste du panneau — un bouton
 * « Enregistrer » n'y était que pour la fenêtre, et il aurait été le seul
 * endroit du parcours où l'on peut perdre son travail en cliquant à côté.
 */


export function selectStep(stepId) {
    let step = state.currentPath.steps.find(s => s.stepId === stepId);
    if (!step) return;
    selectedStepId = stepId;

    // UN MOT NE SE RÈGLE PAS, IL S'ÉCRIT — et il s'écrit DANS SA LIGNE.
    //
    // Le panneau de réglages est bâti autour de l'exercice et de son moteur ;
    // sur une étape qui n'en a pas, il n'aurait rien à montrer. On ne l'ouvre
    // donc pas, et l'on met le curseur là où Rémy veut taper : dans le champ,
    // qui est déjà sous ses yeux.
    if (estUnMessage(step)) {
        const ligne = document.querySelector(`.path-step[data-step-id="${stepId}"]`);
        if (ligne && ligne._ecrire) ligne._ecrire();
        return;
    }

    // LES RÉGLAGES S'OUVRENT EN FENÊTRE, PLUS DANS UNE TROISIÈME COLONNE.
    //
    // Rémy : « oublions le panneau latéral pour les réglages, ça surcharge trop
    // l'écran […] une modale dans laquelle tu peux cocher / décocher, avoir un
    // “tab” pour avoir un aperçu qui prenne en compte tes modifs ».
    //
    // Mesuré sur un écran de 1440 : le volet prenait 330 pixels — le quart de
    // la largeur — et POUSSAIT le parcours qu'on était en train de régler. Et
    // il ne pouvait pas montrer l'exercice : une colonne de 330 px n'a pas la
    // place d'un plateau de jeu. La fenêtre, si — c'est elle qui rend l'aperçu
    // possible, et l'aperçu est ce que Rémy demandait.
    //
    // ON NE DÉPLACE PAS LES RÉGLAGES EUX-MÊMES : `renderGameConfigUI` les
    // dessine dans un élément qu'il trouve par identifiant, et la fenêtre lui
    // donne le même. Deux panneaux de réglages à tenir d'accord, ce serait un
    // de trop.
    const exo = getExerciseById(step.exerciseId);
    ouvrirReglagesEtape({
        // L'ÉTAPE SE RELIT, ELLE NE SE GARDE PAS. Enregistrer un réglage
        // REMPLACE l'objet dans `state.currentPath.steps` ; passer la référence
        // d'aujourd'hui, c'est montrer l'étape d'hier. Mesuré : « Plus grand
        // terme » ramené de 10 à 6, et l'aperçu tirait encore des 10.
        etape: () => state.currentPath.steps.find(s => s.stepId === stepId),
        exo,
        rendre: (idConteneur, surChangement) => {
            // LE MODE DU PARCOURS VOYAGE AVEC L'ÉTAPE. En évaluation, « bonnes
            // réponses exigées » n'a pas de sens — une interrogation se note,
            // elle ne se valide pas —, et le panneau retire la poignée du seuil.
            renderGameConfigUI(step, (updated) => {
                const i = state.currentPath.steps.findIndex(s => s.stepId === stepId);
                if (i !== -1) {
                    state.currentPath.steps[i] = updated;
                    step = updated;
                    renderTeacherPath();
                }
                if (surChangement) surChangement();
            }, idConteneur, {
                mode: (state.currentPath && state.currentPath.policy
                    && state.currentPath.policy.mode) || null
            });
        },
        onClose: () => {
            selectedStepId = null;
            document.querySelectorAll('.path-step').forEach(el =>
                el.classList.remove('path-step--selected'));
        }
    });

    document.querySelectorAll('.path-step').forEach(el => {
        el.classList.toggle('path-step--selected', el.dataset.stepId === stepId);
    });
}

export function removeStep(stepId) {
    state.currentPath.steps = state.currentPath.steps.filter(s => s.stepId !== stepId);
    if (selectedStepId === stepId) selectedStepId = null;
    if (etapeOuverte === stepId) etapeOuverte = null;
    renderTeacherPath();
}

export function duplicateStep(stepId) {
    const steps = state.currentPath.steps;
    const i = steps.findIndex(s => s.stepId === stepId);
    if (i === -1) return;
    const clone = { ...steps[i], stepId: makeStep(steps[i].exerciseId).stepId, overrides: { ...steps[i].overrides } };
    // UNE ÉPREUVE DUPLIQUÉE A SON PROPRE SUJET : la copie de la graine aurait
    // reposé, deux étapes plus loin, les dix questions déjà corrigées.
    if (clone.overrides.graine) {
        delete clone.overrides.graine;
        Object.assign(clone, formeImposee(clone, { tirerLaGraine: true }));
    }
    steps.splice(i + 1, 0, clone);
    renderTeacherPath();
}

// --- Politique du parcours --------------------------------------------------

function initPolicyPanel() {
    const btn = document.getElementById('btn-path-policy');
    const modal = document.getElementById('path-policy-modal');
    if (!btn || !modal) return;

    btn.onclick = () => {
        renderPolicyEditor(state.currentPath, (policy) => {
            state.currentPath.policy = policy;
            renderTeacherPath();
        });
        modal.style.display = 'flex';
    };
    const fermer = () => { modal.style.display = 'none'; };
    const close = document.getElementById('btn-close-path-policy');
    if (close) close.onclick = fermer;
    const ok = document.getElementById('btn-valider-path-policy');
    if (ok) ok.onclick = fermer;
}

// --- Barre d'outils ---------------------------------------------------------

function initNameInput() {
    const input = document.getElementById('path-name-input');
    if (!input) return;
    input.onclick = (e) => e.stopPropagation();
    input.oninput = () => {
        state.currentPath.name = input.value.trim() || 'Nouveau parcours';
        autoSavePath();
    };
}

/**
 * Les conteneurs de la barre qui ne doivent pas replier l'en-tête.
 *
 * C'ÉTAIT UN `onclick=` DANS LA BALISE, et ce sont les deux seuls qu'avait la
 * page. Un gestionnaire écrit dans un attribut est du JavaScript dans du HTML :
 * une CSP le refuse, pour la raison même qui la rend utile — c'est sous cette
 * forme qu'une faille d'échappement s'exécute. Le comportement ne change pas
 * d'un pixel ; seul l'endroit où il est écrit change.
 */
function initNePlieRien() {
    document.querySelectorAll('[data-ne-replie-pas]').forEach(el => {
        el.addEventListener('click', (e) => e.stopPropagation());
    });
}

/**
 * ── L'APERÇU S'OUVRE SUR L'APPAREIL OÙ L'ON EST ────────────────────────────
 *
 * RÉMY : « pourquoi à l'ordi le parcours ne prend pas tout l'écran et juste
 * une fenêtre ».
 *
 * Parce que ce réglage valait « mobile » au démarrage. Son parcours s'ouvrait
 * donc dans `#game-layer.device-simulator` — 400 px de large, 90 % de hauteur,
 * posé au milieu de son 1440 — c'est-à-dire la fenêtre qu'il décrit. Le cadre
 * n'est pas un défaut : il sert à vérifier la présentation du téléphone depuis
 * un ordinateur, et les trois boutons restent là pour cela. C'était le DÉFAUT
 * qui était mal choisi.
 *
 * ON MONTRE D'ABORD CE QU'ON A SOUS LA MAIN. Celui qui teste sur son ordinateur
 * veut voir sa séance ; celui qui veut la voir en téléphone le demande, et le
 * demander est un clic. L'inverse coûtait un clic AUSSI, mais il fallait
 * d'abord comprendre pourquoi l'écran était petit — ce que Rémy a mis des
 * semaines à demander, et qu'un élève n'aurait jamais demandé.
 *
 * ET SUR UN TÉLÉPHONE, RIEN NE CHANGE : `cadreDApercu` rend déjà 'none' quel
 * que soit le réglage dès que la présentation est celle du doigt. Voir
 * `tests/cadreDApercu.test.mjs`, qui garde ce point depuis le 13 octobre.
 */
function initPreviewModes() {
    state.previewDeviceMode = 'desktop';
    document.querySelectorAll('.preview-mode-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            document.querySelectorAll('.preview-mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.previewDeviceMode = btn.id.replace('preview-mode-', '');
        };
    });

    const toggleHeader = document.getElementById('path-header-toggle');
    const wrapper = document.getElementById('path-collapsible-wrapper');
    const icon = document.getElementById('path-toggle-icon');
    if (toggleHeader && wrapper && icon) {
        toggleHeader.addEventListener('click', (e) => {
            if (!document.body.classList.contains('mobile-view')) return;
            // Les outils de la barre (✨ 📂 🎓 🔄 🔐, Tester, Code Élève…)
            // vivent DANS cet en-tête repliable. Sans ce filtre, ouvrir « Mes
            // parcours » repliait la liste au passage : on refermait la fenêtre
            // et le parcours en cours avait disparu — il fallait retoucher
            // l'icône pour le faire revenir.
            if (e.target.closest('button, input, select, textarea, a, label')) return;
            const hidden = wrapper.style.display === 'none';
            wrapper.style.display = hidden ? 'block' : 'none';
            icon.style.transform = hidden ? 'rotate(180deg)' : 'rotate(0deg)';
        });
    }
}

function previewMode() {
    // CES TROIS LIGNES ÉTAIENT LA BONNE VERSION D'UNE RÈGLE ÉCRITE DEUX FOIS.
    // `games/engine.js` portait la même, sans le garde-fou du téléphone, et
    // c'est par là que Rémy ouvre ses exercices depuis le catalogue : son jeu
    // se jouait dans un cadre de 400 px sur un écran de 390. La règle vit
    // maintenant dans `core/presentation.js`, où elle s'éprouve sans
    // navigateur, et les deux aperçus la lisent au même endroit.
    return cadreDApercu(state.previewDeviceMode, state.isMobileView);
}

async function runPath(path, deviceMode, startIndex = 0, apercuDUneEtape = false) {
    const { Runner } = await import('../core/runner.js');
    new Runner({
        path,
        deviceMode,
        startIndex,
        // VOIR CETTE ÉTAPE-LÀ, ou dérouler le parcours : deux intentions, et
        // `startIndex` ne les distingue pas, puisqu'il vaut zéro dans les deux
        // cas quand l'étape visée est la première.
        apercuDUneEtape,
        // Le professeur teste son parcours : il doit pouvoir circuler entre les
        // activités sans avoir à les réussir une par une.
        allowStepNavigation: true
    }).start();
}

// L'aperçu d'une étape ouvre le parcours complet positionné sur celle-ci,
// plutôt qu'un parcours réduit : le professeur peut ainsi enchaîner sur les
// activités voisines pour vérifier la progression.
//
// MAIS IL S'OUVRE SUR L'ÉTAPE, PAS SUR LA CARTE. Rémy : « quand on met role de
// l'étape jeu de récompense et que je mets l'apercu (en mode professeur), il me
// montre le monde avec tous les exercices et non le jeu ». Un parcours portant
// une étape facultative ou une récompense force la carte — c'est juste pour
// l'élève, qui n'aurait sinon aucun moyen d'en prendre une — et cela recouvrait
// la demande explicite du professeur. Voir `avecCarte` dans core/runner.js.
function testStep(index) {
    if (!state.currentPath.steps[index]) return;
    runPath(state.currentPath, previewMode(), index, true);
}

function initToolbar() {
    // « DONNER ▾ » : le lien Code Élève et la fiche PDF (refonte 3). Leurs
    // boutons gardent leur identifiant et leur geste ; seule leur place change.
    // Un clic ailleurs referme le menu, un choix aussi.
    const plus = document.getElementById('btn-donner-plus');
    const menu = document.getElementById('donner-menu');
    if (plus && menu) {
        const fermer = () => { menu.hidden = true; plus.setAttribute('aria-expanded', 'false'); };
        plus.addEventListener('click', (e) => {
            e.stopPropagation();
            const ouvrir = menu.hidden;
            menu.hidden = !ouvrir;
            plus.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
        });
        menu.addEventListener('click', () => setTimeout(fermer, 0));
        document.addEventListener('click', (e) => { if (!e.target.closest('.donner-hote')) fermer(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
    }
    const btnTest = document.getElementById('btn-test-sequence');
    if (btnTest) {
        btnTest.onclick = () => {
            if (!state.currentPath.steps.length) {
                showAlert('Ajoutez au moins un exercice pour tester le parcours.');
                return;
            }
            // « TESTER » MONTRE LE PARCOURS, ET DE QUOI LE JOUER. Rémy, 17
            // décembre : « quand on met tester, il faut que l'on puisse voir le
            // parcours et aussi le jouer ». Le volet s'ouvre sur « Le parcours »,
            // dont le premier geste est « Jouer la séance comme un élève ».
            ongletDuVolet = 'parcours';
            retenirLeRepli(false);
            dessinerLeVolet();
        };
    }

    const btnFiche = document.getElementById('btn-fiche-parcours');
    if (btnFiche) {
        btnFiche.onclick = () => {
            if (!state.currentPath.steps.length) {
                showAlert('Ajoutez au moins un exercice pour imprimer une fiche.');
                return;
            }
            import('./printParcours.js').then(m => m.ouvrirFicheParcours(state.currentPath));
        };
    }

    // L'ENGRENAGE — « à qui ce parcours est donné », dans le panneau de droite.
    //
    // Rémy : « je ne sais pas comment j'envoie un parcours à une classe » —
    // puis, une fois le bouton posé : « à côté du parcours, on pourrait avoir
    // un engrenage et cela se met à la place des paramètres […] pour savoir les
    // classes à qui c'est attribué ».
    //
    // LA BOÎTE DE DIALOGUE DEVIENT UN PANNEAU, et c'est un vrai gain. Une boîte
    // est un geste sans mémoire : on donne, elle se referme, et plus rien ne
    // dit à qui. Le panneau montre l'ÉTAT — cochées, les classes qui l'ont.
    // Donner devient alors la même chose que voir, et il n'y a plus qu'un
    // endroit à consulter.
    const btnDonner = document.getElementById('btn-donner-classe');
    if (btnDonner) {
        btnDonner.onclick = async () => {
            const { ouvrirPanneauClasses } = await import('./parcoursClasses.js');
            // ET L'ON REDEMANDE EN REFERMANT : c'est le panneau où l'on coche
            // et décoche les classes. Garder la réponse d'avant ferait un badge
            // qui contredit ce qu'on vient de faire, dans la même seconde.
            ouvrirPanneauClasses(state.currentPath, () => {
                renderTeacherPath();
                demanderLAuditoire(true);
            });
        };
    }

    const btnCode = document.getElementById('btn-generate-code');
    if (btnCode) {
        btnCode.onclick = () => {
            if (!state.currentPath.steps.length) {
                showAlert('Ajoutez au moins un exercice pour générer un code.');
                return;
            }
            // ON MONTRE LE LIEN, ON NE LE GLISSE PLUS DANS LE PRESSE-PAPIERS.
            //
            // Rémy : « mais je n'ai pas trouvé ni le qr code ni le lien quand je
            // clique sur le lien du parcours ». Il avait raison : le bouton
            // copiait l'adresse et annonçait « Lien copié », sans jamais la
            // montrer. Un lien qu'on ne voit pas ne se relit pas, ne se vérifie
            // pas, ne s'envoie pas depuis un autre appareil — et si le
            // presse-papiers a été refusé, il n'y a rien du tout.
            //
            // La fenêtre donne les trois formes du même travail : le code pour
            // le tableau, le lien pour le cahier de textes, le QR pour les
            // téléphones. Voir `ui/partagerParcours.js`.
            import('./partagerParcours.js').then(({ ouvrirPartage }) => {
                ouvrirPartage(state.currentPath);
            });
        };
    }

    // LA FENÊTRE DE CHOIX, par ses deux portes : la loupe de la barre d'outils,
    // et le bouton de l'état vide — c'est le moment où l'on en a le plus besoin.
    const ouvrirLeChoix = () => {
        import('./choisirExercice.js').then(({ ouvrirChoixExercice }) => {
            ouvrirChoixExercice({ ajouter: (exo) => addStep(exo.id) });
        });
    };
    ['btn-choisir-exo', 'btn-choisir-exo-vide'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.onclick = ouvrirLeChoix;
    });

    // AJOUTER UN MOT. Rémy : « dans le parcours ce qui serait sympa c'est de
    // pouvoir caler un message entre les exercices, pour expliquer un peu. »
    // LA BULLE SE CLIQUE *ET* SE GLISSE.
    //
    // Rémy : « l'idéal est de pouvoir faire glisser en drag drop une ligne de
    // texte entre les exercices ». Le glisser POSE LE MOT À SA PLACE, ce qui
    // est le geste juste — un mot n'a de sens qu'entre deux exercices précis.
    // LE CLIC POSE LE MOT EN HAUT DU PARCOURS. Rémy, 18 décembre : « le
    // message dans l'éditeur de parcours est mal situé, je l'aimerais en
    // haut ». Ajouté à la fin, il tombait APRÈS le dernier exercice, là où
    // l'élève a déjà fini — `tools/relireUneSeance.mjs` signalait justement
    // « un mot resté en dernière position ». Un mot sert d'abord à dire ce
    // qu'on va faire ; ailleurs, on le glisse. Le clic reste la seule porte
    // accessible au clavier et au doigt.
    const btnMot = document.getElementById('btn-ajouter-mot');
    if (btnMot) {
        btnMot.onclick = () => ajouterUnMot(0);
        btnMot.draggable = true;
        btnMot.ondragstart = (e) => {
            e.dataTransfer.setData('text/mot', '1');
            e.dataTransfer.effectAllowed = 'copy';
        };
        // Lâché hors du parcours, ou Échap : le fantôme s'en va aussi.
        btnMot.ondragend = () => retirerLeFantomeDuMot();
    }

    // LE « ? » DE LA BARRE. Rémy : « je mettrai éventuellement un petit ? à côté
    // de nouveau parcours pour voir justement ce qui correspond aux icônes. »
    // Voir ui/bandeauOutils.js : c'est lui qui rend « J'ai compris » sans regret.
    const btnAide = document.getElementById('btn-aide-outils');
    if (btnAide) btnAide.onclick = basculerLeBandeauDesOutils;

    const btnNew = document.getElementById('btn-new-path');
    if (btnNew) {
        const repartirDeZero = () => {
            // `makePath` pose l'identifiant, la version, la politique et le
            // seuil de bonus. Le faire à la main ici, c'était en oublier un —
            // et c'est l'identifiant qui manquait, celui dont l'absence faisait
            // cocher la mauvaise classe (voir `state.currentPath`).
            // LA POLITIQUE D'UNE SÉANCE NEUVE, et non celle d'usine : le décor
            // n'y est plus laissé à l'élève (remarque 121).
            state.currentPath = makePath('Nouveau parcours', [], politiqueDUneSeanceNeuve());
            state.currentPathId = null;
            selectedStepId = null;
            const input = document.getElementById('path-name-input');
            if (input) input.value = state.currentPath.name;
            renderTeacherPath();
            // ET CE QUI PARLAIT DE L'ANCIEN PARCOURS SE TAIT : le badge « donné
            // à 6e B » et le panneau des classes appartenaient au précédent.
            demanderLAuditoire(true);
            suivreLeParcoursOuvert();
        };
        // « Nouveau parcours » VIDE la table de travail. Ce n'est pas rien :
        // sans un mot, on croit avoir perdu ce qu'on venait de composer. On le
        // demande donc — en rappelant au passage que le parcours en cours est
        // déjà enregistré et se retrouve dans « Mes Parcours ».
        btnNew.onclick = () => {
            const n = state.currentPath.steps.length;
            if (!n) return repartirDeZero();
            const nom = state.currentPath.name || 'Le parcours en cours';
            showConfirm(
                `Commencer un nouveau parcours, vide ?<br><br>`
                + `« ${escapeHtml(nom)} » (${n} exercice${n > 1 ? 's' : ''}) est enregistré : `
                + `vous le retrouverez dans <b>Mes Parcours</b> 📂.`,
                repartirDeZero,
                { bouton: 'Commencer un parcours vide', doux: true }
            );
        };
    }
}

// ─────────────────────────────── QUI A CETTE SÉANCE EN COURS ───────────────
//
// Rémy : « comment complète-t-on une séance en cours du coup ? »
//
// On la complète ICI : on rouvre le parcours et l'on ajoute un exercice à la
// fin. Depuis que la séance de l'élève se relit, l'ajout lui arrive vraiment —
// même s'il a déjà commencé. Mais RIEN NE LE DISAIT, et c'est bien pire qu'une
// fonction manquante : le professeur qui l'ignore ne s'en sert pas, et celui
// qui retouche sans le savoir change le travail d'une classe en cours d'heure.
//
// ET LA RÈGLE N'EST PAS SYMÉTRIQUE, ce qui est précisément ce qu'il faut dire :
// ajouter à la fin arrive, retirer ou rerégler n'arrive pas. Les élèves gardent
// ce qu'ils ont eu sous les yeux — sans quoi leur bilan désignerait des
// exercices qu'ils n'ont jamais vus. Voir `complementDeSeance`.
//
// ON DEMANDE AU SERVEUR, ET UNE SEULE FOIS PAR PARCOURS OUVERT. Le navigateur
// du professeur ne sait pas ce qu'il a donné depuis un autre poste —
// `aQuiEstDonne` le dit déjà au panneau des classes. Le redemander à chaque
// frappe ferait une requête par lettre tapée dans le nom du parcours.
let auditoire = { id: null, classes: [], eleves: [] };

async function demanderLAuditoire(force = false) {
    const p = state.currentPath;
    const id = state.currentPathId && p ? p.id : null;
    if (!id) { auditoire = { id: null, classes: [], eleves: [] }; direLAuditoire(); return; }
    if (!force && auditoire.id === id) { direLAuditoire(); return; }
    try {
        const { aQuiEstDonne } = await import('../core/parcoursServeur.js');
        const r = await aQuiEstDonne(p);
        auditoire = { id, classes: r.classes || [], eleves: r.eleves || [] };
        // CE QUI A DÉJÀ ÉTÉ DONNÉ N'EST PLUS RETENU ICI : voir `combienDonne`
        // dans `parcoursServeur.js`, et le commentaire qui l'ouvre.
    } catch (e) {
        // PAS DE RÉSEAU, PAS DE BADGE — et surtout pas de badge qui MENT.
        // « Donné à personne » sur une séance en cours serait pire que rien.
        auditoire = { id: null, classes: [], eleves: [] };
    }
    direLAuditoire();
}

/**
 * LE PANNEAU « À QUI C'EST DONNÉ » SUIT LE PARCOURS OUVERT.
 *
 * RÉMY : « quand je suis sur un parcours, je mets envoyé pour l'adresser à mes
 * classes[,] si je charge un nouveau parcours[,] eh bien les classes à qui
 * j'envoie le nouveau parcours ne sont pas actualisées ».
 *
 * C'EST LE PRIX DU PANNEAU, ET IL FALLAIT LE PAYER. Une boîte de dialogue se
 * referme quand on fait autre chose ; un panneau reste ouvert — c'est tout son
 * intérêt — et celui-ci restait accroché au parcours qu'il avait reçu À
 * L'OUVERTURE. Mesuré par le chemin du professeur : parcours B donné à la 6e B,
 * puis parcours A chargé dans le tiroir, panneau resté ouvert — il affichait
 * encore « Donné à 1 classe — 6 élèves », case cochée, pour un parcours que
 * personne n'avait reçu. Cocher là-dedans aurait donné B, pas A.
 *
 * ON LE ROUVRE DONC SUR LE NOUVEAU, plutôt que de le fermer : le professeur
 * vient de charger un parcours en regardant ses classes, il veut les voir pour
 * CELUI-LÀ. Un parcours vide, lui, n'a rien à donner : le panneau se ferme,
 * sans quoi `ouvrirPanneauClasses` ouvrirait une alerte sur un geste que
 * personne n'a fait.
 */
function suivreLeParcoursOuvert() {
    const panel = document.getElementById('builder-properties-panel');
    if (!panel || panel.dataset.pour !== 'classes') return;
    if (!state.currentPath || !(state.currentPath.steps || []).length) {
        fermerProprietes();
        return;
    }
    import('./parcoursClasses.js').then(({ ouvrirPanneauClasses }) => {
        ouvrirPanneauClasses(state.currentPath, () => {
            renderTeacherPath();
            demanderLAuditoire(true);
        });
    });
}

/** Le badge, et l'infobulle qui porte la règle. */
function direLAuditoire() {
    const el = document.getElementById('path-donne');
    if (!el) return;
    const noms = (auditoire.classes || []).map(c => c.name || c.nom || '').filter(Boolean);
    const combienDEleves = (auditoire.eleves || []).length;
    if (!noms.length && !combienDEleves) { el.hidden = true; el.textContent = ''; return; }

    const qui = noms.length
        ? (noms.length <= 2 ? noms.join(' et ') : `${noms.length} classes`)
        : `${combienDEleves} élève${combienDEleves > 1 ? 's' : ''}`;
    el.hidden = false;
    // LA MOITIÉ DE LA RÈGLE TIENT SUR LE BADGE LUI-MÊME.
    //
    // Rémy : « si je modifie une séance dans les parcours, le parcours se
    // modifie aussi sur la séance en cours ? » — la question d'un professeur
    // qui a la main sur le clavier, pas la souris sur une infobulle. Une règle
    // qui ne vit que dans un `title` n'est lue par personne : on écrit donc
    // sur le badge ce qu'il faut savoir AVANT de toucher au parcours.
    el.textContent = `Donné à ${qui} · on peut ajouter à la fin`;
    //
    // RÉÉCRITE EN TÊTE ET EN PUCES (remarque 140). Rémy, capture à l'appui :
    // « Ca fait des gros blocs illisibles ». Elle faisait 727 signes et trois
    // phrases EN CAPITALES ; la règle n'a pas changé d'un mot, seulement sa
    // forme : une ligne de tête (ce qu'on lit si on ne lit qu'une ligne), puis
    // une puce par cas. `miseEnPageBulle.js` lit les « · » et la ligne vide.
    el.title = `Séance en cours chez ${qui}.\n\n`
        + '· Ajouter un exercice à la fin : il leur arrive tout de suite, et ce qui est fait est gardé.\n'
        + '· Retirer, déplacer ou rerégler une étape : qui a déjà ouvert la séance garde ce qu\'il a vu '
        + '(son bilan ne citera pas d\'exercice qu\'il n\'a jamais eu).\n'
        // ── LA PHRASE QUI MANQUAIT, ET QUI EST TOUT LE DANGER ─────────────
        //
        // MESURÉ (tools/seanceQuiBouge.mjs) : après un reréglage, l\'élève qui
        // avait déjà ouvert la séance garde 4 questions, et le camarade qui se
        // connecte APRÈS en reçoit 20. Deux élèves de la même classe, la même
        // séance, deux travaux — et rien ne le disait.
        //
        // La règle protège celui qui a commencé ; elle ne peut pas protéger
        // celui qui n\'a rien encore. Tant que le serveur n\'arbitre pas, le
        // seul remède est de le DIRE, ici, avant le geste.
        + '· Attention : qui ne l\'a pas encore ouverte reçoit la version modifiée — deux versions '
        + 'dans la même classe. Pour changer une étape, le plus sûr est de redonner la séance.\n'
        + '· Une classe bute sur un exercice : La classe → « dispenser toute la classe ».';
}

export function autoSavePath() {
    if (!state.currentPath.steps.length && !state.currentPathId) {
        direLEtat(null);
        return;
    }
    // ON LUI DONNE UN NOM QUI DIT CE QU'IL CONTIENT, tant que personne ne l'a
    // nommé. « Nouveau parcours » décrit l'ÉTAT — il vient d'être créé — et non
    // le contenu ; l'état change à la seconde qui suit, le contenu reste. Deux
    // essais dans la même semaine donnaient deux lignes strictement identiques
    // dans la bibliothèque, sous-titre compris.
    //
    // APRÈS, ET NON AVANT : au moment où l'on crée un parcours, on ne sait pas
    // encore ce qu'on va y mettre. Le professeur corrige s'il veut, le champ
    // est juste au-dessus — et un nom écrit à la main n'est jamais écrasé.
    const propose = nomPropose(state.currentPath,
        (id) => themesDExercice(getExerciseById(id), chapitresDe),
        (id) => domaineDExercice(getExerciseById(id)));
    if (propose) {
        state.currentPath.name = propose;
        const champ = document.getElementById('path-name-input');
        if (champ && champ.value !== propose) champ.value = propose;
    }
    const snapshot = JSON.parse(JSON.stringify(state.currentPath));
    // RIEN N'A CHANGÉ : ON NE RÉÉCRIT PAS, ET L'HEURE NE BOUGE PAS. Sans quoi
    // ouvrir un parcours le datait de l'ouverture, et le tri « récent » le
    // remontait devant ceux qu'on a vraiment modifiés — voir `memeContenu`.
    const range = state.currentPathId
        && state.teacherPaths.find(x => x.id === state.currentPathId);
    if (range && range.name === state.currentPath.name
        && memeContenu(range.data, snapshot, range.name)) {
        direLEtat(new Date(range.timestamp || Date.now()));
        demanderLAuditoire();
        return;
    }
    if (!state.currentPathId) {
        const saved = state.saveTeacherPath(state.currentPath.name, snapshot);
        state.currentPathId = saved.id;
    } else {
        state.updateTeacherPath(state.currentPathId, state.currentPath.name, snapshot);
    }
    direLEtat(new Date());
    // Le badge survit aux redessins : on le repose après chaque enregistrement,
    // sans redemander au serveur tant que c'est le même parcours.
    demanderLAuditoire();
}

/**
 * DIRE QUE C'EST ENREGISTRÉ.
 *
 * Le parcours était déjà sauvegardé à chaque modification — mais rien ne le
 * disait. Devant « Mon Parcours », on ne pouvait pas distinguer un travail à
 * l'abri d'un brouillon qui va disparaître au prochain onglet fermé, et l'on
 * n'ose pas fermer ce dont on n'est pas sûr.
 */
function direLEtat(quand) {
    const el = document.getElementById('path-etat');
    if (!el) return;
    if (!quand) {
        el.textContent = 'Brouillon';
        el.className = 'path-etat path-etat--brouillon';
        el.title = 'Ce parcours sera enregistré dès qu\'il aura un exercice.';
        return;
    }
    const heure = `${String(quand.getHours()).padStart(2, '0')}:${String(quand.getMinutes()).padStart(2, '0')}`;
    el.textContent = `Enregistré ${heure}`;
    el.className = 'path-etat path-etat--ok';
    el.title = 'Enregistré sur ce poste, et retrouvable dans « Mes parcours ».';
    // Un bref éclat : c'est ce qui fait comprendre que la mention vient de
    // changer, sans quoi elle se confond avec le décor.
    el.classList.remove('path-etat--eclat');
    void el.offsetWidth;
    el.classList.add('path-etat--eclat');
}

// --- Navigateur de parcours -------------------------------------------------

function initPathBrowser() {
    initTiroirOnglets(renderPathBrowser);

    // LE BOUTON « dossier » DE LA BARRE NE FAIT PLUS APPARAÎTRE UNE FENÊTRE :
    // il AMÈNE au tiroir. Le geste est le même pour le professeur, et il ne
    // perd plus son parcours de vue en cherchant à en ouvrir un autre. Sur
    // téléphone, où le tiroir est rabattu, on le déplie aussi : y conduire
    // sans l'ouvrir ne montrerait qu'une poignée.
    const btnOpen = document.getElementById('btn-open-path-browser');
    if (btnOpen) {
        btnOpen.onclick = () => {
            montrerPanneau('parcours', { ouvrir: true });
            renderPathBrowser();
        };
    }

    const btnFolder = document.getElementById('btn-new-folder');
    if (btnFolder) {
        btnFolder.onclick = () => {
            // UN DOSSIER NEUF NE SE VOIT PAS DANS « derniers modifiés » : cette
            // vue-là ne montre que des parcours. On bascule donc sur le
            // rangement par dossier, sinon le bouton paraît ne rien faire.
            state.addTeacherFolder('Nouveau dossier');
            reglerLeTri('dossiers');
            renderPathBrowser();
        };
    }
}

/**
 * L'EXPLORATEUR — DEUX FAÇONS DE REGARDER LA MÊME CHOSE.
 *
 * Rémy : « l'explorateur de parcours va vite avoir ses limites. Il faudrait un
 * explorateur avec les derniers parcours édités. Il faut que ce soit bien
 * intégré, sobre, avec la date de modif et les informations ; on peut avoir une
 * flèche pour avoir plus d'info ».
 *
 * LES DOSSIERS RESTENT, ET C'EST UNE DÉCISION. Il s'en sert ; les remplacer par
 * un tri l'obligerait à refaire un rangement qu'il a déjà fait. Mais ils ne
 * sont plus la SEULE entrée : « derniers modifiés » l'est devenue, parce que
 * c'est la seule chose qu'on sait vraiment d'un parcours qu'on cherche — on y
 * a touché récemment.
 */
let pbTri = 'recent';
let pbRecherche = '';
/** Dans quel ordre on lit chaque pile. Rémy : « plusieurs rangements possibles ». */
let pbOrdre = 'recent';
/** Changer de rangement, boutons compris : deux états qui divergent mentent. */
function reglerLeTri(tri) {
    pbTri = tri;
    boutonsDeTri().forEach(b => b.classList.toggle('pb-tri--actif', b.dataset.tri === tri));
}

/** LES BOUTONS DE TRI DE L'EXPLORATEUR, ET EUX SEULS.
 *  `data-tri` sert aussi aux en-têtes de tableau de la revue : chercher dans
 *  tout le document attachait à ces colonnes un clic qui redessinait
 *  l'explorateur. On borne la recherche à la barre du tiroir. */
function boutonsDeTri() {
    const barre = document.querySelector('#tiroir-parcours .pb-tris');
    return barre ? Array.from(barre.querySelectorAll('[data-tri]')) : [];
}

export function renderPathBrowser() {
    const list = document.getElementById('path-browser-list');
    if (!list) return;
    brancherLaBarre();
    list.innerHTML = '';

    const vue = vueDeLExplorateur(state.teacherPaths, state.teacherFolders, {
        tri: pbTri,
        ordre: pbOrdre,
        recherche: pbRecherche,
        resumeur: (p) => resumeDeParcours(p, normalizePath, getExerciseById)
    });
    brancherLesGestesDesCoches();

    if (!vue.sections.length) {
        const vide = document.createElement('div');
        vide.className = 'empty-state-msg';
        vide.textContent = vue.message || '';
        list.appendChild(vide);
        return;
    }

    vue.sections.forEach(section => list.appendChild(blocDeSection(section)));
}

/** Une section : un dossier, la racine, ou une liste triée qui n'accepte rien. */
function blocDeSection(section) {
    const bloc = document.createElement('div');
    bloc.className = section.dossier ? 'path-folder' : 'path-browser-root';

    // ON NE REND DÉPOSABLE QUE CE QUI RANGE QUELQUE CHOSE. Dans « récents »,
    // la place d'un parcours est décidée par l'horloge : y lâcher une fiche
    // ne rangerait rien, et un cadre de dépôt qui s'allume pour rien ment.
    if (section.depot) {
        bloc.ondragover = dragOver;
        bloc.ondragleave = dragLeave;
        bloc.ondrop = (e) => dropOnFolder(e, section.depot);
    }

    // UN DOSSIER REPLIÉ RESTE UN DOSSIER : il accepte toujours qu'on lui
    // dépose un parcours — et il se déplie alors, pour qu'on voie où il est
    // tombé. Recevoir en silence ce qu'on ne peut pas voir, c'est perdre.
    const replie = section.dossier && !!(state.teacherFolders
        .find(f => f.id === section.id) || {}).replie;
    if (section.depot && replie) {
        bloc.ondrop = (e) => {
            state.setFolderReplie(section.id, false);
            dropOnFolder(e, section.depot);
        };
    }
    if (replie) bloc.classList.add('path-folder--replie');

    bloc.appendChild(section.dossier ? teteDeDossier(section, replie) : titreDeSection(section.titre));

    const corps = section.dossier ? document.createElement('div') : bloc;
    if (section.dossier) {
        corps.className = 'path-folder-body';
        corps.hidden = replie;
    }

    if (!section.parcours.length && section.vide) {
        const rien = document.createElement('div');
        rien.className = 'path-folder-empty';
        rien.textContent = section.vide;
        corps.appendChild(rien);
    }
    section.parcours.forEach(r => {
        const entree = state.teacherPaths.find(p => p.id === r.id);
        if (entree) corps.appendChild(pathItem(entree, r));
    });

    if (section.dossier) bloc.appendChild(corps);
    return bloc;
}

function titreDeSection(texte) {
    const t = document.createElement('div');
    t.className = 'path-browser-root-title';
    t.textContent = texte;
    return t;
}

/**
 * UN NOM QU'ON RENOMME AU DOUBLE-CLIC — ET QUI NE FAIT RIEN D'AUTRE AVANT.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY : « je préfèrerais un double clic sur le nom dans la barre de gauche
 * pour changer le nom et un simple clic pour charger le parcours, car là on
 * clique souvent sur le titre pour changer le nom et on ne comprend pas
 * pourquoi cela ne charge pas ».
 *
 * CE QUI SE PASSAIT : le nom était `contentEditable` EN PERMANENCE. Cliquer
 * dessus posait donc un curseur de texte — et la ligne qui ouvre le parcours
 * s'écartait exprès du nom pour ne pas lui voler son clic. Deux gestes
 * identiques pour deux effets différents, dont l'un ne se voyait pas : sur un
 * nom court, le curseur clignotant est à peu près invisible, et il ne reste
 * que l'impression que le clic n'a rien fait.
 *
 * ET LE TRAIT POINTILLÉ SOUS LE NOM DISAIT « champ de saisie » à l'œil pendant
 * que la fiche entière disait « clique-moi ». Il ne se montre plus qu'au
 * survol et pendant l'édition — c'est-à-dire quand il est vrai. À noter : dans
 * le TIROIR étroit, celui de la capture de Rémy, ce trait était déjà
 * transparent au repos ; il ne restait donc là que le geste sans effet. Le
 * pointillé permanent, lui, est dans le panneau large.
 *
 * ON N'ATTEND PAS POUR SAVOIR SI UN DEUXIÈME CLIC ARRIVE. Le geste simple part
 * tout de suite ; un double-clic le déclenche donc aussi, une fois, avant
 * d'ouvrir l'édition. C'est sans conséquence des deux côtés : ouvrir un
 * parcours n'en perd aucun (celui qu'on éditait est enregistré à chaque
 * modification), et sur un dossier le premier pli est défait par le second.
 * L'inverse — retarder tout clic de 250 ms pour distinguer les deux — ferait
 * payer cette attente aux cinquante clics simples pour le seul double.
 *
 * @param {string}   texte       le nom affiché
 * @param {string}   classe      la classe CSS de la ligne
 * @param {function} enregistrer reçoit le nom retenu, non vide et élagué
 */
function nomRenommable(texte, classe, enregistrer) {
    const el = document.createElement('div');
    el.className = classe;
    el.textContent = texte;
    el.title = 'Double-clic pour renommer';

    // ON NOTE CE QU'IL Y AVAIT AVANT, pour pouvoir le remettre : une édition
    // qu'on ne peut pas annuler se refuse à commencer, et c'est alors la
    // fonctionnalité entière qui ne sert plus.
    let avant = texte;

    const finir = (garder) => {
        if (el.contentEditable !== 'true') return;
        el.contentEditable = 'false';
        const neuf = el.textContent.trim();
        // UN NOM VIDE N'EST PAS UN NOM. Effacer tout puis cliquer ailleurs
        // laissait une ligne anonyme et introuvable dans la liste.
        if (!garder || !neuf || neuf === avant) { el.textContent = avant; return; }
        avant = neuf;
        el.textContent = neuf;
        enregistrer(neuf);
    };

    el.ondblclick = (e) => {
        // LE DOUBLE-CLIC NE REMONTE PAS : sans cela, la ligne le reçoit à son
        // tour et le navigateur sélectionne le paragraphe entier derrière.
        e.stopPropagation();
        e.preventDefault();
        avant = el.textContent.trim();
        el.contentEditable = 'true';
        el.focus();
        // TOUT SÉLECTIONNER : on double-clique pour REMPLACER un nom, presque
        // jamais pour ajouter une lettre au milieu.
        const s = window.getSelection();
        const r = document.createRange();
        r.selectNodeContents(el);
        s.removeAllRanges();
        s.addRange(r);
    };
    // PENDANT L'ÉDITION, LE CLIC RESTE DANS LE CHAMP. Il sert à placer le
    // curseur ; le laisser remonter rechargerait le parcours ou replierait le
    // dossier sous les doigts de celui qui est en train d'écrire.
    el.onclick = (e) => { if (el.contentEditable === 'true') e.stopPropagation(); };
    el.onblur = () => finir(true);
    el.onkeydown = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); finir(true); el.blur(); }
        if (e.key === 'Escape') { e.preventDefault(); finir(false); el.blur(); }
        e.stopPropagation();
    };
    return el;
}

function teteDeDossier(section, replie) {
    const head = document.createElement('div');
    head.className = 'path-folder-head';

    // LA FLÈCHE DIT L'ÉTAT ET NE SE CLIQUE PAS À PART : toute la tête replie,
    // parce qu'une cible de 18 px au doigt se rate une fois sur trois. Elle
    // reste un `span` — un bouton dans une tête cliquable donnerait deux
    // arrêts au clavier pour une seule action.
    const fleche = document.createElement('span');
    fleche.className = 'path-folder-chevron';
    fleche.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true">${ICONS.chevron}</svg>`;

    const name = nomRenommable(section.titre, 'path-folder-name',
        (neuf) => state.renameTeacherFolder(section.id, neuf));

    // CE QU'UN DOSSIER REPLIÉ GARDE, puisqu'on ne le voit plus. Un pli qui
    // cache sans dire combien oblige à déplier pour savoir s'il y a lieu.
    const combien = document.createElement('span');
    combien.className = 'path-folder-compte';
    const n = section.parcours.length;
    combien.textContent = replie ? (n ? `${n} parcours` : 'vide') : '';

    const del = iconButton('Supprimer le dossier', ICONS.trash, 'danger');
    del.onclick = (e) => {
        e.stopPropagation();
        window.appConfirm('Suppression',
            'Supprimer ce dossier ? Les parcours reviennent à la racine.', () => {
                state.removeTeacherFolder(section.id);
                renderPathBrowser();
            });
    };

    head.append(fleche, name, combien, del);

    const basculer = () => {
        state.setFolderReplie(section.id, !replie);
        renderPathBrowser();
    };

    // LE DOUBLE-CLIC SUR LE NOM NE DOIT PAS ÊTRE MANGÉ PAR LE PLI.
    //
    // RÉMY : « le double clic pour renommer un dossier ne fonctionne pas ».
    // MESURÉ : après un double-clic, `contentEditable` valait « inherit », le
    // nom n'avait pas le foyer, et le dossier s'était replié puis déplié.
    //
    // LA CAUSE : un double-clic commence par DEUX clics simples. Chacun
    // repliait le dossier et appelait `renderPathBrowser()`, qui refait la
    // liste entière — si bien que le `dblclick` arrivait sur un nœud détruit
    // entre-temps. Le geste ne pouvait pas marcher, jamais.
    //
    // ON NE DIFFÈRE QUE LÀ OÙ IL Y A AMBIGUÏTÉ : sur le nom, le pli attend un
    // quart de seconde de voir si un second clic arrive ; partout ailleurs
    // sur la tête — la flèche, le compte, le vide à droite — il reste
    // immédiat. Retirer le nom de la zone qui replie aurait été plus simple,
    // mais le nom FAIT la tête : la cible utile serait tombée à la flèche de
    // 18 px, « qui se rate une fois sur trois au doigt ».
    const DEUX_CLICS = 260;
    let attente = null;
    const annuler = () => { clearTimeout(attente); attente = null; };
    // EN CAPTURE, parce que `nomRenommable` arrête la propagation de son
    // double-clic : en phase montante, cet écouteur-ci ne serait jamais
    // appelé et le pli différé partirait quand même.
    head.addEventListener('dblclick', annuler, true);
    head.onclick = (e) => {
        if (e.target.closest('.btn-icon')) return;
        if (e.target.closest('.path-folder-name')) {
            annuler();
            attente = setTimeout(basculer, DEUX_CLICS);
            return;
        }
        basculer();
    };
    // AU CLAVIER AUSSI. La tête devient l'élément qu'on atteint par tabulation
    // pour ce dossier ; `aria-expanded` dit à un lecteur d'écran ce que fait
    // l'espace qu'on s'apprête à taper.
    head.tabIndex = 0;
    head.setAttribute('role', 'button');
    head.setAttribute('aria-expanded', String(!replie));
    head.onkeydown = (e) => {
        if (e.target !== head) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(); }
    };
    head.title = replie ? 'Déplier ce dossier' : 'Replier ce dossier';
    return head;
}

let barreBranchee = false;
function brancherLaBarre() {
    if (barreBranchee) return;
    const champ = document.getElementById('pb-chercher');
    if (!champ) return;
    barreBranchee = true;
    champ.oninput = () => { pbRecherche = champ.value; renderPathBrowser(); };
    boutonsDeTri().forEach(b => {
        b.onclick = () => { reglerLeTri(b.dataset.tri); renderPathBrowser(); };
    });

    // DANS QUEL ORDRE ON LIT. Rémy : « plusieurs rangements possibles ».
    const ordre = document.getElementById('pb-ordre');
    if (ordre) {
        ordre.value = pbOrdre;
        ordre.onchange = () => { pbOrdre = ordre.value; renderPathBrowser(); };
    }

}

/**
 * LA BARRE DES COCHÉS ET LE BOUTON DE LA CORBEILLE SE BRANCHENT À CHAQUE RENDU.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * PAS DANS `brancherLaBarre`, ET C'EST UNE MESURE QUI L'A DIT. Celle-ci ne
 * s'exécute QU'UNE FOIS (`barreBranchee`), et ce premier passage a lieu avant
 * que ces deux éléments-là n'existent : la sonde a trouvé la barre en place,
 * dans le bon tiroir, avec son bouton dedans — et `barre.onclick` à `false`.
 * Le clic sur « Mettre à la corbeille » n'allait nulle part, en silence.
 *
 * REPOSER UN `onclick` N'EST PAS UN EMPILEMENT : l'affectation remplace, elle
 * n'ajoute pas. C'est toute la différence avec `addEventListener`, et c'est
 * pourquoi ce fichier emploie l'un et pas l'autre.
 */
/**
 * GÉRER — la fenêtre au large, et non une barre dans une colonne.
 *
 * Rémy : « tu peux pas faire mieux ou ouvrir une modale, je trouve que c'est un
 * peu bricolé, on ne peut faire des cadre de sélection, utiliser shift ou cmd ».
 *
 * Cocher, ranger en bloc, jeter en bloc et la corbeille ont quitté ce fichier :
 * ils vivent dans `js/ui/gererParcours.js`, avec la sélection que tout le monde
 * connaît — clic, Maj, Ctrl/Cmd, Ctrl+A, et le cadre qu'on tire. Le tiroir, lui,
 * fait ce qu'il fait bien : chercher un parcours et l'ouvrir.
 */
function brancherLesGestesDesCoches() {
    const ordre = document.getElementById('pb-ordre');
    if (ordre && !ordre.onchange) {
        ordre.value = pbOrdre;
        ordre.onchange = () => { pbOrdre = ordre.value; renderPathBrowser(); };
    }
    const gerer = document.getElementById('btn-gerer-parcours');
    if (gerer && !gerer.onclick) {
        gerer.onclick = () => import('./gererParcours.js')
            .then((m) => m.ouvrirLeGestionnaire())
            .catch(() => showToast('La gestion des parcours n\'a pas pu s\'ouvrir.', 'error', 5000));
    }
}

function pathItem(p, resume = null) {
    const normalized = normalizePath(p.data, p.name);
    const policy = resolvePolicy(normalized.policy);
    const row = document.createElement('div');
    row.className = 'path-browser-item';
    row.dataset.parcours = p.id;
    row.draggable = true;

    // LES CASES À COCHER ONT QUITTÉ LE TIROIR.
    //
    // Rémy : « tu peux pas faire mieux ou ouvrir une modale, je trouve que
    // c'est un peu bricolé ». Une case par ligne et une barre d'actions
    // au-dessus, dans une colonne de trois cents pixels : la barre se repliait
    // sur trois lignes, et le tiroir ne servait plus à ce pour quoi il existe.
    //
    // LE TIROIR CHERCHE ET OUVRE. Gérer — comparer cinquante lignes, en prendre
    // vingt, les ranger — se fait dans « Gérer mes parcours », au large, avec
    // Maj, Ctrl et le cadre qu'on tire. Voir `js/ui/gererParcours.js`.
    row.ondragstart = (e) => { e.dataTransfer.setData('text/plain', p.id); row.style.opacity = '0.5'; };
    row.ondragend = () => { row.style.opacity = '1'; };

    const info = document.createElement('div');
    // RENOMMER CELUI QU'ON A SOUS LES YEUX DOIT RENOMMER LES DEUX VUES.
    //
    // MESURÉ : on clique sur « Gamma », il s'ouvre à droite ; on le renomme
    // dans le tiroir en « Gamma renommé » ; la seconde d'après il est
    // redevenu « Gamma ». L'éditeur enregistre à chaque modification, et il
    // enregistre `state.currentPath.name` — resté à l'ancien nom, parce que
    // personne ne lui avait dit. Le tiroir écrivait donc dans une valeur que
    // l'éditeur allait écraser.
    //
    // Le défaut ne date pas du double-clic ; il attendait qu'on renomme un
    // parcours ouvert. Le double-clic l'a seulement mis sur le chemin, en
    // faisant du clic sur le nom le geste qui OUVRE.
    const name = nomRenommable(p.name, 'path-browser-name', (neuf) => {
        state.updateTeacherPath(p.id, neuf, null);
        if (p.id === state.currentPathId && state.currentPath) {
            state.currentPath.name = neuf;
            const champ = document.getElementById('path-name-input');
            if (champ) champ.value = neuf;
        }
    });

    // CE QU'ON LIT SANS DÉPLIER : ce qu'il contient, en quoi, et depuis quand
    // on n'y a pas touché. Trois choses sur une ligne — Rémy dit « sobre ».
    //
    // L'ANCIENNE LIGNE DISAIT « 5 activités • Entraînement • 12/09/2026 ». Une
    // date en chiffres demande de calculer ; « hier » se lit. Et le nombre de
    // questions manquait, alors que c'est LUI qui dit si la séance tient dans
    // l'heure.
    const r = resume || resumeDeParcours(p, normalizePath, getExerciseById);
    // LA DATE PASSE DEVANT, ET « entraînement » DISPARAÎT. Mesuré dans le
    // tiroir de 320 px : « 3 activités · 14 questions · 1 jeu · entraîne… » —
    // la ligne se coupait juste avant la date, c'est-à-dire avant la seule
    // chose que Rémy avait nommément demandée (« avec la date de modif »).
    //
    // « entraînement » EST LE CAS ORDINAIRE : l'écrire sur quarante-neuf fiches
    // sur cinquante ne distingue rien. Seule l'évaluation se signale, parce
    // qu'elle change ce que la séance veut dire. Et l'on ne répète pas
    // « modifié » : « hier » ne peut pas se lire autrement.
    const sub = document.createElement('div');
    sub.className = 'path-browser-sub';
    sub.textContent = [
        isEvaluation(policy) ? 'évaluation' : '',
        r.modifieLe ? quandLisible(r.modifieLe) : '',
        enBref(r)
    ].filter(Boolean).join(' · ');

    info.append(name, sub);

    const actions = document.createElement('div');
    actions.className = 'path-browser-actions';

    const share = iconButton('Partager', ICONS.share, 'primary');
    // LA MÊME FENÊTRE QUE LA BARRE D'OUTILS, et non un second chemin. Celui-ci
    // copiait le lien sans le montrer, et retombait sur le code seul quand la
    // copie échouait : deux comportements pour un geste qui n'en a qu'un.
    share.onclick = () => {
        import('./partagerParcours.js').then(({ ouvrirPartage }) => {
            ouvrirPartage(normalized, { nom: p.name });
        });
    };

    // ON OUVRE UN PARCOURS EN CLIQUANT DESSUS — comme un exercice du catalogue
    // juste au-dessus, dans le même tiroir. Le bouton « Charger » disparait :
    // il pesait soixante-dix pixels dans une colonne qui en fait trois cents,
    // et il demandait de viser ce que la fiche entière offrait déjà.
    //
    // RIEN NE SE PERD EN OUVRANT. Le parcours en cours d'édition est enregistré
    // à chaque modification — c'est ce que dit « Enregistré 14:32 » en haut. Un
    // clic de trop se répare en rouvrant l'autre, et le tiroir est resté ouvert
    // pour ça.
    const ouvrir = () => {
        state.currentPathId = p.id;
        state.currentPath = normalizePath(p.data, p.name);
        // ON REDEMANDE À QUI IL EST DONNÉ : c'est un autre parcours, donc une
        // autre réponse, et l'ancien badge resterait affiché sur le nouveau.
        demanderLAuditoire(true);
        // ET LE NOM DE LA LISTE FAIT FOI. `normalizePath` répand `...p.data` et
        // garde donc le nom rangé DANS le parcours ; `updateTeacherPath` les
        // tient désormais d'accord, mais les parcours renommés AVANT cette
        // correction portent encore les deux noms. Sans cette ligne, les
        // ouvrir les ferait revenir à l'ancien — silencieusement, puisque la
        // sauvegarde automatique recopierait ensuite ce nom-là dans l'entrée.
        if (p.name) state.currentPath.name = p.name;
        selectedStepId = null;
        const input = document.getElementById('path-name-input');
        if (input) input.value = state.currentPath.name;
        renderTeacherPath();
        marquerOuvert(p.id);
        // LE PANNEAU DES CLASSES, S'IL EST OUVERT, CHANGE DE PARCOURS AVEC NOUS.
        suivreLeParcoursOuvert();
    };
    row.onclick = (e) => {
        // LE NOM NE S'EXCLUT PLUS. Il en était écarté du temps où il était un
        // champ de saisie permanent ; il ne l'est plus qu'après un double-clic
        // (voir `nomRenommable`), et c'est justement le titre que Rémy visait
        // quand il attendait que le parcours se charge.
        //
        // Les boutons, eux, gardent leur rôle propre : partager ou supprimer
        // n'est pas ouvrir.
        if (e.target.closest('.path-browser-actions')) return;
        ouvrir();
    };
    row.tabIndex = 0;
    row.onkeydown = (e) => {
        if (e.target !== row) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); }
    };
    row.title = `Ouvrir « ${p.name} »`;

    const del = iconButton('Supprimer', ICONS.trash, 'danger');
    // LA CORBEILLE EST AU SERVEUR, PAS DANS CE NAVIGATEUR.
    //
    // RÉMY, capture du tiroir à l'appui : « quand je supprime un exercice, il
    // revient », puis « la j'avais supprimé conversion ».
    //
    // CE BOUTON-CI N'EFFAÇAIT QUE LA COPIE LOCALE. Le serveur gardait la
    // sienne, et `ramenerLaBibliotheque()` la redescendait au démarrage
    // suivant : le parcours réapparaissait dans la liste, et le bouton avait
    // dit « définitivement ».
    //
    // LE PLUS AMER EST QUE LE DÉFAUT ÉTAIT DÉJÀ CONNU ET DÉJÀ CORRIGÉ.
    // `core/parcoursServeur.js` le raconte en toutes lettres au-dessus de
    // `jeterALaCorbeille` — « on supprimait un parcours, on rechargeait la
    // page, IL REVENAIT » — et `tools/parcoursSupprime.mjs` le mesure. Mais la
    // correction n'avait été posée que sur la suppression EN BLOC de la fenêtre
    // « Gérer ». Les deux boutons font la même promesse à l'élève comme au
    // professeur ; un seul la tenait. Une correction qui ne ferme qu'un des
    // deux chemins ne ferme rien : c'est l'autre que Rémy a employé.
    //
    // ON JETTE AU SERVEUR D'ABORD, ON OUBLIE ICI ENSUITE — c'est
    // `jeterALaCorbeille` qui tient cet ordre, et une panne de réseau laisse
    // alors le parcours en place des deux côtés plutôt que dans un seul.
    del.onclick = () => window.appConfirm('Suppression',
        'Mettre ce parcours à la corbeille ? Vous pourrez l\'en ressortir.', async () => {
            const { jeterALaCorbeille } = await import('../core/parcoursServeur.js');
            const r = await jeterALaCorbeille([p.id]);
            // UNE SUPPRESSION QUI RATE DOIT SE DIRE. Muette, elle laisse le
            // parcours à l'écran et le professeur croit avoir mal cliqué — puis
            // recommence, et accuse le logiciel de ne pas répondre.
            if (r && r.erreur) return showToast(r.erreur, 'error', 6000);
            renderPathBrowser();
            showToast(r && r.local
                ? `« ${p.name} » est supprimé.`
                : `🗑 « ${p.name} » est à la corbeille.`, 'success', 4000);
        });

    actions.append(share, del);
    row.append(info, actions);
    // CELUI QU'ON EST EN TRAIN D'ÉDITER SE DISTINGUE DES AUTRES. Le tiroir
    // reste ouvert à côté du parcours : sans repère, on ne sait plus lequel
    // des cinquante noms de la liste est celui qu'on a sous les yeux à droite.
    if (p.id === state.currentPathId) row.classList.add('path-browser-item--ouvert');
    return row;
}

/** Souligner le parcours ouvert, sans tout redessiner. */
function marquerOuvert(id) {
    document.querySelectorAll('#path-browser-list .path-browser-item').forEach(el => {
        el.classList.toggle('path-browser-item--ouvert', el.dataset.parcours === id);
    });
}


function dragOver(e) { e.preventDefault(); e.currentTarget.classList.add('drop-target'); }
function dragLeave(e) { e.currentTarget.classList.remove('drop-target'); }
function dropOnFolder(e, folderId) {
    e.preventDefault();
    e.currentTarget.classList.remove('drop-target');
    const pathId = e.dataTransfer.getData('text/plain');
    if (pathId && state.teacherPaths.some(p => p.id === pathId)) {
        state.moveTeacherPath(pathId, folderId);
        renderPathBrowser();
    }
}

// --- Utilitaires ------------------------------------------------------------

const ICONS = {
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>',
    chevron: '<polyline points="6 9 12 15 18 9"/>'
};

/** Un geste ÉCRIT : son icône et son mot, pour le détail d'une étape. */
function boutonNomme(mot, paths, variant) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'path-geste' + (variant ? ` path-geste--${variant}` : '');
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
        + `<span>${escapeHtml(mot)}</span>`;
    return btn;
}

function iconButton(title, paths, variant) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-icon' + (variant ? ` btn-icon--${variant}` : '');
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    return btn;
}

function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
