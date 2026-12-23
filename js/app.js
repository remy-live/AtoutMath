// Amorçage de l'application.
//
// L'ordre compte : le registre des générateurs et des activités doit être
// peuplé avant que le catalogue ne soit interrogé (il en déduit les schémas de
// configuration et les compétences travaillées). D'où cet import en premier.
//
// SAUF L'ESPACE DE L'ÉLÈVE TEST, qui passe devant tout (remarque 227) : il doit
// préfixer le rangement du navigateur AVANT qu'aucun module n'y lise ou n'y
// écrive. Sans `?eleveTest=` dans l'adresse, il ne fait rien.
import { connecterLEleveTest } from './core/espaceEleveTest.js';
import './core/activities/index.js';

// La capture de console s'installe AVANT tout le reste : une erreur survenue
// au démarrage est précisément celle qu'on veut pouvoir relire.
import { initConsoleCapture, openConsoleModal } from './ui/consoleLog.js';
initConsoleCapture();

import { state } from './core/state.js';
import { reposerUnParcoursSeme } from './core/parcoursSeme.js';
import { SIGNES_FOIS } from './core/signeFois.js';
import { jetonProf, verrouActif } from './core/verrouProf.js';
import { copieDEssai } from './core/copieDEssai.js';
import { appliquerBoutonsReponse } from './ui/boutonsReponse.js';
import { journal } from './core/journal.js';
import { clearEngines } from './core/timers.js';
import { destroyAllDemoCursors, marquerDemo } from './core/demoPointer.js';
import { openGameLayer, openDemo } from './games/engine.js';
import { validateCatalog } from './core/registry.js';
import { exercices, countByStatus, STATUS_LABELS, STATUS_CYCLE, estRevisable, getExerciseById } from './data/catalog.js';
import { TAGS } from './data/tags.js';
import { isGame } from './core/gameAccess.js';
import { questionsOuvertes } from './core/carnet.js';
import {
    initAccordion, renderDrilldown, initGridFilters, syncGridToSidebar,
    setSidebarMode, setTopNavMode, refreshCatalogViews, initBasculeRangement,
    majCompteCatalogue
} from './ui/navigation.js';
import { initRechercheUI } from './ui/rechercheUI.js';
import { initBuilder } from './ui/builder.js';
import { initDebugBar } from './ui/debugBar.js';
import { presentationMobile } from './core/presentation.js';
import { initImportExport } from './core/importExport.js';
import { initProfileUI, ouvrirCarnet } from './ui/profileUI.js';
import { initStudentCodeUI, ouvrirUnCode } from './ui/studentCodeUI.js';
import { initGameFeedbackUI } from './ui/gameFeedbackUI.js';
import { initApercuTiroir } from './ui/apercuTiroir.js';
import { initFenetres } from './ui/fenetre.js';
import { initCoucheDeJeu } from './ui/coucheDeJeu.js';
import { getActiveProfile } from './core/profile.js';
import { initGamificationEngine } from './core/gamification.js';
import { initGamificationUI } from './ui/gamificationUI.js';
import { initSync, getSyncConfig } from './core/sync.js';
import { initSyncUI } from './ui/syncUI.js';
import { initSeanceDistante } from './core/seanceDistante.js';
import { initSeanceDistanteUI } from './ui/seanceDistanteUI.js';
import { initDefiUI } from './ui/defiUI.js';
import { initJeuDeClasseUI } from './ui/jeuDeClasseUI.js';
import { initLigueMancheUI } from './ui/ligueMancheUI.js';
import { modeLibre, estRattache, adresseApiDeduite, demandeDeLAdresse } from './core/portail.js';
import { chargerReglagesSite } from './core/reglagesSite.js';
import { outilsAuteur, reglerOutilsAuteur, appliquerOutilsAuteur } from './core/outilsAuteur.js';
import { prenomDuRegistre } from './data/motsGentils.js';
import { initPortail, majPortail, porteASuivre } from './ui/portailUI.js';
import { initPosteEleve } from './ui/posteEleve.js';
import { initParcoursServeur, ecouterLesAssignations } from './core/parcoursServeur.js';
import { initLeMoment } from './ui/leMoment.js';
import { initBacASable } from './ui/bacASable.js';
import { initDeconnexionUI, initRetourAccueil } from './ui/deconnexionUI.js';
import { initPleinEcran } from './ui/fullscreen.js';
import { initBilanExercice } from './ui/accueilUI.js';
import { rendreAujourdhui } from './ui/aujourdhui.js';
import { initMaSeance } from './ui/maSeance.js';
import { initAffichage } from './ui/affichage.js';

// Confirmation universelle, utilisée par plusieurs vues.
window.appConfirm = (title, message, onConfirm) => {
    const modal = document.getElementById('universal-confirm-modal');
    if (!modal) return;
    document.getElementById('uc-title').textContent = title;
    document.getElementById('uc-message').textContent = message;

    const cancel = document.getElementById('btn-uc-cancel');
    const confirm = document.getElementById('btn-uc-confirm');
    const freshCancel = cancel.cloneNode(true);
    const freshConfirm = confirm.cloneNode(true);
    cancel.replaceWith(freshCancel);
    confirm.replaceWith(freshConfirm);

    freshCancel.onclick = () => { modal.style.display = 'none'; };
    freshConfirm.onclick = () => { modal.style.display = 'none'; if (onConfirm) onConfirm(); };
    modal.style.display = 'flex';
};

function refreshViews() {
    initAccordion();
    renderDrilldown();
}

// `DOMContentLoaded` PEUT ÊTRE DÉJÀ PASSÉ, ET ALORS RIEN NE DÉMARRE.
//
// MESURÉ, et le symptôme ne désigne pas la cause : `__atoutmathDemarre` à
// `true` — donc le module s'est bien chargé — et `__atoutmathPret` jamais posé.
// Une page qui a tout téléchargé et qui ne monte rien.
//
// POURQUOI MAINTENANT : `index.html` ne charge plus ce fichier par un
// `<script type="module" src>` — qui s'exécute, lui, AVANT `DOMContentLoaded`
// — mais par un `import()` dynamique, pour pouvoir poser le paquet hors ligne
// d'abord. Un import dynamique se résout APRÈS l'événement, et l'écouteur
// arrivait à un train déjà parti.
//
// On regarde donc l'état du document au lieu de parier dessus. C'est la forme
// qu'il fallait depuis le début : elle est juste dans les deux cas.
const demarrerLApplication = async () => {
    initDeviceMode();
    initGamificationEngine();
    initGamificationUI();
    initGameFeedbackUI();

    await state.load();
    await seedExamplePath();

    // LE PROFESSEUR RESTE PROFESSEUR D'UN CHARGEMENT À L'AUTRE.
    //
    // Rémy : « j'aimerai ne pas passer par admin et dans atout math sans passer
    // par la zone admin ».
    //
    // `state.isTeacherMode` est une valeur de session, jamais enregistrée :
    // seule la bascule l'écrivait. Conséquence mesurée — Rémy s'identifiait,
    // travaillait, rechargeait la page… et retombait sur la porte d'entrée des
    // élèves, avec son mot de passe à retaper. Le jeton, lui, était toujours là
    // dans le navigateur : on savait qui il était, on faisait simplement comme
    // si on l'avait oublié.
    //
    // ON NE RESTAURE PAS LE RÔLE SI UN ÉLÈVE EST RATTACHÉ SUR CE NAVIGATEUR.
    // C'est le cas de la tablette prêtée : le professeur s'y est identifié une
    // fois pour préparer la séance, l'élève la reprend ensuite. Le profil de
    // l'élève passe devant — et le professeur, lui, n'a qu'un clic à faire.
    //
    // CE N'EST PAS UN AFFAIBLISSEMENT DU VERROU : le jeton n'existe que parce
    // que le serveur a vérifié le mot de passe, et ce qu'il ouvre ici — le
    // catalogue, l'atelier — est déjà ce qu'il ouvrait avant le rechargement.
    if (!state.isTeacherMode && jetonProf() && !estRattache()) {
        state.isTeacherMode = true;
        document.body.classList.add('teacher-mode');
    }
    // ET LE MODE KIOSQUE SE RELIT APRÈS, avec ce qu'on a en cache : le
    // professeur vient peut-être d'être reconnu, et le mode ne s'applique
    // jamais à lui.
    import('./ui/ecranDeLEleve.js')
        .then(m => m.appliquerEcranDeLEleve()).catch(() => {});
    // LE DESSIN DES BOUTONS DE RÉPONSE, AVANT LE PREMIER EXERCICE — remarque
    // 139. Import STATIQUE et appel SYNCHRONE, à la différence du mode
    // kiosque juste au-dessus : une bulle dessinée dans l'ancien style puis
    // retouchée sous les yeux de l'élève, c'est un écran qui clignote. On pose
    // ce que dit le cache ; l'écouteur `reglages_site` corrige ensuite si le
    // serveur dit autre chose.
    appliquerBoutonsReponse();
    // LE VERROU DE LA CLASSE S'APPLIQUE AVANT LE PREMIER DESSIN.
    //
    // On relit l'état de séance connu AVANT `refreshViews()` : sinon l'élève
    // d'une classe verrouillée voit le catalogue entier pendant la
    // demi-seconde que met la synchro à répondre — c'est-à-dire exactement ce
    // que le verrou doit empêcher. La synchro, elle, le rafraîchira ensuite.
    await initSeanceDistante();
    initSeanceDistanteUI();
    // LE DÉFI CHRONOMÉTRÉ ÉCOUTE LE MÊME ÉVÉNEMENT que le reste du direct : il
    // arrive par l'état de séance, comme le verrou et les mots.
    initDefiUI();
    // ET LE JEU DE CLASSE ÉCOUTE LE MÊME BATTEMENT. Il est branché ici, à côté
    // du défi, parce qu'il pose les mêmes quatre questions et les résout de la
    // même façon : voir le préambule de `ui/jeuDeClasseUI.js`.
    initJeuDeClasseUI();
    // ET LA MANCHE DE LA LIGUE, par le même battement : le duel que le
    // professeur vient de lancer arrive en bandeau, où que l'élève soit.
    initLigueMancheUI();
    initSync();

    // LES PARCOURS ET LE SERVEUR, DANS LES DEUX SENS.
    //
    // Côté professeur : tout parcours enregistré monte au serveur, sans qu'on
    // le demande. Côté élève : ce que le serveur assigne devient une vraie
    // séance, lisible par les écrans qui existent déjà.
    //
    // Les deux sont posés ici, et chacun ne fait rien s'il n'est pas concerné :
    // la veille se tait sans jeton de professeur, l'écoute se tait sans
    // rattachement. Un seul appel, pas deux chemins de démarrage à tenir.
    initParcoursServeur();
    ecouterLesAssignations();

    // LE MOMENT : la séance imposée s'ouvre toute seule, le compte à rebours
    // s'affiche, la pause couvre l'écran. Ne fait rien pour un élève qui n'est
    // rattaché à aucune classe.
    initLeMoment();
    initBacASable();
    initDeconnexionUI();
    initRetourAccueil();

    // Cohérence du catalogue : mieux vaut un avertissement au démarrage
    // qu'un échec silencieux au lancement d'un exercice.
    const problems = validateCatalog(exercices);
    if (problems.length) console.warn('[catalogue] incohérences détectées :\n' + problems.join('\n'));

    initNiveauFilter();
    initImportExport();
    // LES INFOBULLES DE LA PAGE, à la place de celles du navigateur : voir
    // `ui/infobulle.js`. Branchées par délégation, donc valables aussi pour
    // tout ce qui sera créé après.
    import('./ui/infobulle.js').then(({ brancherInfobulles }) => {
        brancherInfobulles();
    }).catch(() => { /* l'infobulle est un confort, pas une dépendance */ });
    // DÉPOSER UN FICHIER SUR LA PAGE SUFFIT À L'IMPORTER. Sans cela, le
    // navigateur quitte l'application pour afficher le fichier déposé — et l'on
    // croit que tout a disparu. Voir `ui/deposerFichier.js`.
    import('./ui/deposerFichier.js').then(({ brancherDepotDeFichier }) => {
        brancherDepotDeFichier();
    }).catch(() => { /* le dépôt est un confort, pas une dépendance */ });
    initBasculeRangement();
    // La croix et la zone sensible de l'aperçu : une seule fois pour la page,
    // et non une fois par rangée du catalogue — il y en a cent soixante-douze.
    initApercuTiroir();
    // LA PALETTE D'AUTEUR EST ÉTEINTE TANT QU'ON NE L'A PAS DEMANDÉE. Posé ici,
    // avant tout affichage : la classe doit être sur le corps du document au
    // premier peinturage, sinon la palette apparaît puis disparaît.
    appliquerOutilsAuteur();
    // Et les huit fenêtres deviennent de vraies fenêtres : rôle, Échap, piège
    // au clavier, retour du focus. Sans toucher à aucun de leurs appelants.
    initFenetres();
    // Et pendant un exercice, la page derrière cesse d'exister — pour le
    // clavier comme pour un lecteur d'écran.
    initCoucheDeJeu();
    refreshViews();
    setSidebarMode('drill');
    // SANS MODE LIBRE, ON N'OUVRE PAS SUR LE CATALOGUE. Il serait masqué dans
    // la barre et affiché dans la page — deux affirmations contraires sur le
    // même écran. L'élève arrive donc sur son parcours ; le professeur, lui,
    // garde le catalogue, c'est son atelier.
    // Le rôle a pu être restauré plus haut depuis le jeton : `state.isTeacherMode`
    // est donc déjà juste ici, et le professeur retrouve son atelier au lieu de
    // l'écran « Parcours » d'un élève.
    setTopNavMode(modeLibre() || state.isTeacherMode ? 'grid' : 'path');
    initGridFilters();
    initRechercheUI(refreshCatalogViews);
    initBuilder();
    initStudentCodeUI();
    initProfileUI();
    initSyncUI();
    initGameControls();
    initNavButtons();
    initPleinEcran();
    initReglagesAffichage();
    initDebugToolbar();
    initMenuBarreHaute();
    // Le bilan de fin d'exercice s'abonne AVANT qu'un exercice puisse être
    // lancé par un lien de parcours.
    initBilanExercice();

    // PARCOURS PARTAGÉ PAR LIEN — et l'application reste cachée jusqu'à lui.
    //
    // Rémy : « quand il y a un code dans l'URL, il faut charger tout de suite
    // le parcours et pas voir l'interface ». Le drapeau est posé dans la page
    // elle-même, avant le premier rendu (voir `depuis-code` dans index.html) ;
    // ici on ne fait que le LEVER, dans les deux cas où il le faut : le
    // parcours est à l'écran, ou le code ne vaut rien et l'élève doit pouvoir
    // se servir de l'application.
    // L'ATELIER OUVRE SES VOLETS DANS DES CADRES, ET CHACUN EST UNE VRAIE
    // INSTANCE. Rémy : « on pourrait un super debug avec séparation de l'écran :
    // une où on a l'aperçu avec option, une où on a le jeu, une où on a les
    // options, une où le robot agit. »
    //
    // Le jeu vit dans une COUCHE PLEIN ÉCRAN (`#game-layer`) : le poser dans un
    // quart d'écran demanderait de le rendre redimensionnable, et l'on
    // testerait alors une mise en page qui n'existe nulle part ailleurs. Un
    // cadre, lui, EST un écran — le jeu s'y déploie exactement comme sur un
    // appareil de cette taille, ce qui est précisément ce qu'on veut regarder.
    //
    // Chaque volet demande donc la même page avec `?atelier=…`, et cette
    // fonction-là est tout ce qu'il a fallu ajouter au démarrage.
    const cadreAtelier = new URLSearchParams(window.location.search).get('atelier');
    if (cadreAtelier) {
        import('./ui/atelier.js').then(m => m.ouvrirVoletAtelier(cadreAtelier,
            new URLSearchParams(window.location.search)));
    }

    // PRÉPARER UNE TABLETTE, pour une classe sans internet.
    //
    // RÉMY, pour sa sœur institutrice : « Non chaque tablette est
    // indépendante ». Vingt-cinq préparations à la main, et une tablette mal
    // préparée a exactement l'air d'une tablette prête — on ne le découvre
    // qu'en classe. Cette adresse-là fait le travail et DIT ce qu'elle a
    // obtenu. Voir `ui/preparerTablette.js`.
    //
    // AVANT LE CODE DE PARCOURS, et c'est voulu : les deux ne se mélangent
    // pas, et une tablette qu'on prépare n'a pas de séance à ouvrir.
    if (new URLSearchParams(window.location.search).has('preparer')) {
        import('./ui/preparerTablette.js').then(m => {
            m.ouvrirLaPreparation();
            // LE DRAPEAU DE « PAGE PRÊTE », MÊME ICI. L'écran de chargement
            // l'attend pour s'effacer, et toute sonde qui vient ensuite
            // l'attend aussi : sans lui, la préparation s'afficherait sous
            // le voile, et une mesure resterait pendue trente secondes sur
            // une page parfaitement montée.
            window.__atoutmathPret = true;
            document.dispatchEvent(new CustomEvent('atoutmath_pret'));
        });
        return;
    }

    // LE RÉSULTAT D'UN ÉLÈVE, APRÈS UN « # » (core/resultat.js). Le professeur a
    // visé le QR code avec l'appareil photo de son téléphone, ou ouvert le lien
    // qu'un élève lui envoie. On l'efface de l'adresse une fois montré : il ne
    // doit pas revenir au prochain rechargement, ni rester à l'écran d'un
    // ordinateur de salle. `hashchange` : le site était déjà ouvert.
    const montrerLeResultat = () => {
        if (!/^#R1-/.test(window.location.hash)) return;
        const texte = window.location.hash;
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* tant pis */ }
        import('./ui/resultatsRecus.js').then(m => m.montrerUnResultat(texte));
    };
    window.addEventListener('hashchange', montrerLeResultat);
    montrerLeResultat();

    // LE RESTE DU DÉMARRAGE N'ATTEND PAS : une clé de quatre lettres demande
    // une question au serveur (core/lienCourt.js), et le voile du chargement
    // est là pour ce temps-là.
    const code = demandeDeLAdresse();
    if (code) ouvrirUnCode(code, { autoStart: true }).then(({ ok, mot, raison }) => {
        if (!ok) {
            document.documentElement.classList.remove('depuis-code', 'parcours-pret');
            // UN LIEN ABÎMÉ EN ROUTE NE DOIT PAS OUVRIR UN ÉCRAN MUET.
            //
            // Un code de parcours voyage dans une adresse — collée dans le
            // cahier de textes, recopiée à la main, coupée en deux par une
            // messagerie qui le prend pour une fin de ligne. Quand il n'arrive
            // pas entier, `applyCode` rend `false`, on retirait le voile… et
            // c'était tout : l'élève se retrouvait dans l'application, sans
            // porte — `portailNecessaire()` voit un code dans l'adresse et
            // s'efface —, sans parcours, et sans un mot pour lui dire pourquoi.
            //
            // Il lui reste le code sous les yeux, dans la barre d'adresse. On
            // le lui remet dans la main : la porte revient, le code est déjà
            // collé dans la bonne case, et la phrase dit quoi faire.
            import('./ui/portailUI.js').then(m => {
                m.direCodeAbime(code, mot, raison);
            });
        } else {
            // Le voile s'efface quand la couche de jeu est vraiment dessinée :
            // les modules du parcours se chargent en différé, et lever le voile
            // avant eux montrerait un écran vide en guise de parcours.
            const attendre = () => {
                const gl = document.getElementById('game-layer');
                if (gl && gl.style.display && gl.style.display !== 'none') {
                    document.documentElement.classList.add('parcours-pret');
                    return;
                }
                // UNE BOÎTE À JEUX N'OUVRE PAS LA COUCHE DE JEU : elle ouvre son
                // MENU, et personne ne joue tant qu'on n'a pas choisi. Sans
                // cette ligne, le voile attendait une couche qui ne viendrait
                // jamais, et la boîte apparaissait au bout de huit secondes —
                // ou plutôt : le voile tombait, en déclarant le lien abîmé.
                const bj = document.getElementById('boite-layer');
                if (bj && !bj.hidden) {
                    document.documentElement.classList.add('parcours-pret');
                    return;
                }
                if (Date.now() - depart > 8000) {
                    document.documentElement.classList.remove('depuis-code', 'parcours-pret');
                    return;
                }
                requestAnimationFrame(attendre);
            };
            const depart = Date.now();
            requestAnimationFrame(attendre);
        }
    });

    window.showGameConfigUI = (step, onSave, containerId = 'builder-config-content', opts) => {
        import('./games/configUI.js').then(m => m.renderGameConfigUI(step, onSave, containerId, opts));
    };

    // L'ÉCRAN D'ARRIVÉE PASSE EN DERNIER : il lit le carnet d'erreurs et le
    // parcours assigné, donc après `state.load()`.
    //
    // LA MODALE DE BIENVENUE A DISPARU AVEC LUI. Rémy : « quand l'élève arrive
    // là, ça fait peur ». Une fenêtre à congédier AVANT de voir l'écran est la
    // première marche de trop — et tout ce qu'elle disait (la révision
    // proposée, le conseil du jour) se lit maintenant DANS la page, où on le
    // prend si l'on veut.
    rendreAujourdhui();

    // LA SÉANCE DU PROFESSEUR ARRIVE APRÈS COUP, et c'est voulu. Lire les
    // classes et les séances passe par le stockage ; attendre cette lecture
    // pour dessiner l'accueil le ferait apparaître avec un temps de retard,
    // pour un élève qui n'a peut-être aucune séance. On dessine donc tout de
    // suite, et la carte s'ajoute quand elle est connue.
    initMaSeance();

    // LES RÉGLAGES DU SITE, DEMANDÉS AU SERVEUR — et on ne l'attend pas.
    //
    // Le mode libre décide de ce que montre la porte d'entrée. On pourrait donc
    // attendre la réponse avant de dessiner ; ce serait payer un aller-retour
    // réseau sur le démarrage de TOUT LE MONDE, y compris hors ligne, pour un
    // booléen. On dessine avec ce qu'on sait — la dernière réponse connue, mise
    // en cache — et la porte se redessine si le serveur dit autre chose.
    chargerReglagesSite(adresseApiDeduite(getSyncConfig().apiUrl))
        // L'ÉCRAN DE L'ÉLÈVE SE RANGE QUAND LE SERVEUR A RÉPONDU, et pas avant.
        // Le réglage vient du site ; au premier démarrage, le cache est vide et
        // `modeKiosque` répond « on ne sait pas », donc l'écran reste celui de
        // toujours. C'est le bon repli : on ne retire pas son profil à un élève
        // sur une supposition.
        .then(() => import('./ui/ecranDeLEleve.js'))
        .then(m => m.appliquerEcranDeLEleve())
        .catch(() => null);
    // LE COMPLÉMENT DE SÉANCE SE DIT À L'ÉLÈVE, IL NE SE GLISSE PAS.
    //
    // Rémy : « si je me rends compte qu'une séance est trop courte ou que les
    // élèves vont trop vite, puis-je la compléter ? ». Oui, désormais — et
    // deux exercices qui apparaissent au milieu de l'heure sans un mot, c'est
    // un élève qui croit avoir mal lu, ou qui croit avoir fini et s'arrête.
    //
    // ON NE L'INTERROMPT PAS POUR AUTANT : un avis qui passe, pas une fenêtre.
    // Le meneur, lui, ne redessine rien tant qu'il tourne (`parcoursServeur`
    // s'arrête sur `state.activeSequenceRunner`) : l'élève finit sa question.
    // `showToast` S'IMPORTE À LA DEMANDE, comme partout ailleurs dans ce
    // fichier : il n'y est pas importé en tête, et l'appeler directement
    // aurait jeté une erreur au premier complément — c'est-à-dire chez Rémy,
    // en classe, et nulle part chez nous.
    document.addEventListener('seance_completee', (e) => {
        const n = ((e.detail || {}).ajoutees) || 0;
        if (!n) return;
        import('./ui/modal.js').then(({ showToast }) => showToast(n === 1
            ? 'Ton professeur vient d\'ajouter un exercice à la séance.'
            : `Ton professeur vient d'ajouter ${n} exercices à la séance.`,
        'info', 7000)).catch(() => { /* pas d'écran : tant pis */ });
    });

    document.addEventListener('reglages_site', () => {
        // La porte est peut-être DÉJÀ dessinée : `majPortail` ne la refait pas
        // toute seule — et c'est heureux, elle effacerait ce qu'on y tape.
        // `porteASuivre` ne la refait que si le mode libre a vraiment changé.
        if (!porteASuivre()) majPortail();
        setTopNavMode(modeLibre() || state.isTeacherMode ? 'grid' : 'path');
        // LE DESSIN DES BOUTONS SUIT LE SERVEUR — et le professeur qui vient
        // d'en changer le voit aussitôt sur son propre écran : c'est ce même
        // évènement que `noterReglagesSite` envoie après son choix.
        appliquerBoutonsReponse();
    });

    // ON DIT CE QU'EST CETTE COPIE, UNE FOIS, ET ON LAISSE TRAVAILLER.
    //
    // Une copie d'essai ressemble en tout point au vrai site — même adresse en
    // `https:`, même écran — et pourtant rien de ce qu'on y fait n'existe
    // ailleurs que dans ce navigateur. Quelqu'un qui y construirait un parcours
    // en croyant le déposer chez lui le perdrait sans le savoir. Un avis, pas
    // un bandeau : ce qu'il faut savoir tient en une phrase, et on n'ampute pas
    // l'écran d'une barre fixe pour la dire.
    if (copieDEssai()) {
        // LE CORPS PORTE LA MARQUE, pour que la feuille de style puisse en
        // tenir compte — la pastille de rôle, notamment, doit garder son mot
        // sur téléphone : sur une copie d'essai on passe d'un rôle à l'autre
        // sans arrêt, et c'est le geste qu'on vient y faire.
        try { document.body.classList.add('copie-essai'); } catch (e) { /* pas de corps */ }
        import('./ui/modal.js')
            .then(({ showToast }) => showToast(
                'Copie d\'essai : aucun serveur, rien n\'est enregistré ni envoyé.',
                'info', 7000))
            .catch(() => null);
    }

    // LA PORTE EN DERNIER, quand tout ce qu'elle interroge est chargé : le
    // profil (est-il rattaché ?), le journal (a-t-il un parcours ?), et le
    // rôle. Posée plus tôt, elle se montrerait à un élève qui a déjà sa séance,
    // le temps que l'état arrive.
    initPortail();

    // LE POSTE ÉLÈVE, APRÈS LA PORTE ET PAS AVANT : c'est la porte qu'il
    // remplit. Il ne fait rien du tout hors de la seconde fenêtre — le drapeau
    // qu'il regarde n'est posé que par `?poste=1`.
    initPosteEleve();

    // LA VISITE GUIDÉE, POUR LA MÊME RAISON ET AU MÊME ENDROIT.
    //
    // Elle sème un parcours, une classe et un journal, puis ouvre le premier
    // des six vrais écrans. Elle ne fait rien hors de `?visite=1`, et tout ce
    // qu'elle écrit vit dans le tiroir préfixé que `index.html` installe pour
    // cette adresse — jamais dans celui du visiteur.
    //
    // CHARGÉE À LA DEMANDE : elle tire `demoClasses.js` et tout l'écran des
    // classes derrière elle, ce qu'un élève qui ouvre sa séance n'a aucune
    // raison de télécharger.
    if (window.__visiteGuidee) {
        import('./ui/visiteUI.js')
            .then(m => m.demarrerLaVisite())
            .catch(() => { /* la visite est un supplément, pas un dû */ });
    }

    // L'ÉCRAN EST MONTÉ. Le drapeau du bas de ce fichier — `__atoutmathDemarre`
    // — dit seulement que le MODULE s'est chargé : il est posé à l'évaluation,
    // donc AVANT que ce gestionnaire ne tourne. C'est ce qu'il faut au
    // garde-fou d'index.html (un module qui ne charge pas ne le pose jamais),
    // mais c'est trompeur pour qui veut savoir si l'application est prête.
    //
    // Mesuré à nos dépens : un essai de bout en bout lisait le rôle du
    // professeur juste après `__atoutmathDemarre` et le trouvait parfois
    // absent — non parce qu'il ne se restaure pas, mais parce que rien
    // n'était encore monté. D'où ce second drapeau, qui ne ment pas.
    window.__atoutmathPret = true;
    document.dispatchEvent(new CustomEvent('atoutmath_pret'));
    // L'ÉLÈVE TEST ENTRE PAR /login quand l'adresse porte son billet.
    connecterLEleveTest().catch((err) => {
        import('./ui/modal.js').then(({ showToast }) => showToast(
            `L'élève test n'a pas pu se connecter : ${err.message}`, 'error'));
    });

    // ── LA TABLETTE PRÉPARÉE EST-ELLE ENCORE PRÊTE ? ───────────────────────
    // (voir plus bas pour la mise en route elle-même)
    //
    // APRÈS le drapeau, et chargé à la demande : ce bandeau ne concerne que
    // les tablettes de l'institutrice, et pas une classe de Rémy en salle
    // informatique. Le module ne dit rien du tout sans la marque qu'une
    // préparation réussie a laissée — il sort au premier `if`.
    //
    // ET LE DRAPEAU PASSE AVANT : une sonde qui attend `__atoutmathPret`
    // n'a pas à attendre, en plus, une lecture de cache.
    import('./ui/prepaPerdue.js')
        .then(m => m.verifierLaPreparation())
        .catch(() => { /* le bandeau est un secours, pas un dû */ });
};

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', demarrerLApplication);
} else {
    demarrerLApplication();
}

/**
 * LE MENU DES OUTILS RARES, en haut à droite.
 *
 * Rémy : « il y a pas mal de boutons en haut ». Le thème, la classe et la
 * sauvegarde s'ouvrent trois fois par an ; ils n'ont pas à occuper la barre que
 * l'élève regarde tous les jours. Ils gardent leurs identifiants — tout ce qui
 * les branche ailleurs continue de fonctionner —, ils ont seulement changé de
 * place et gagné un nom.
 *
 * Le menu se ferme sur un clic dehors, sur Échap, et sur son propre contenu :
 * un menu qui reste ouvert derrière la fenêtre qu'il vient d'ouvrir est un
 * menu qu'on referme à la main.
 */
function initMenuBarreHaute() {
    const btn = document.getElementById('btn-nav-plus');
    const liste = document.getElementById('nav-menu-liste');
    if (!btn || !liste) return;
    /**
     * LE MENU RENTRE DANS L'ÉCRAN, TOUJOURS.
     *
     * Rémy, capture d'un téléphone : « il y a des choses tronquées ». On y lit
     * « …urer » et « …sseur » collés au bord gauche — c'était ce menu-ci.
     *
     * MESURÉ sur un écran de 390 px : le panneau fait 242 px et se pose à
     * x = −188. Cent quatre-vingt-huit pixels dehors, cinquante-quatre dedans.
     * La cause tient en deux lignes de style : il est aligné à DROITE de son
     * bouton (`right: 0`), et ce bouton-là est à dix pixels du bord GAUCHE.
     *
     * On ne remplace pas la règle — sur un grand écran, et dans les coins de
     * droite, l'alignement à droite est le bon. On CORRIGE après coup, une fois
     * qu'on peut mesurer : c'est la seule façon de traiter les deux bords et
     * toutes les largeurs sans multiplier les cas particuliers.
     */
    const rentrerDansLEcran = () => {
        liste.style.left = '';
        liste.style.right = '';
        const b = liste.getBoundingClientRect();
        const marge = 8;
        // Le panneau est positionné dans `.nav-menu` : un décalage se compte
        // donc par rapport à ce parent, pas par rapport à la page.
        const parent = liste.offsetParent || liste.parentElement;
        const p = parent.getBoundingClientRect();
        if (b.left < marge) {
            liste.style.right = 'auto';
            liste.style.left = `${marge - p.left}px`;
        } else if (b.right > window.innerWidth - marge) {
            liste.style.left = 'auto';
            liste.style.right = `${p.right - (window.innerWidth - marge)}px`;
        }
        // Et s'il reste plus large que l'écran, on le laisse rétrécir plutôt
        // que de choisir quel bord sacrifier.
        liste.style.maxWidth = `${window.innerWidth - 2 * marge}px`;
    };

    const poser = (ouvert) => {
        liste.hidden = !ouvert;
        btn.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
        if (ouvert) rentrerDansLEcran();
    };
    window.addEventListener('resize', () => { if (!liste.hidden) rentrerDansLEcran(); });
    btn.onclick = (e) => { e.stopPropagation(); poser(liste.hidden); };
    liste.addEventListener('click', () => poser(false));
    // LES NOTIONS EN IMAGES — la planche des diaporamas. Chargée au premier
    // clic : l'élève, qui n'a pas ce bouton, ne télécharge pas vingt-trois
    // dessins pour rien.
    const notions = document.getElementById('btn-notions-images');
    if (notions) notions.onclick = () => import('./ui/galerieDiaporamas.js').then(m => m.ouvrirLaGalerie());
    document.addEventListener('click', (e) => {
        if (!liste.hidden && !e.target.closest('.nav-menu')) poser(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !liste.hidden) poser(false);
    });
}

// --- Détection de l'appareil ------------------------------------------------
//
// Sur un téléphone, l'application démarre directement en présentation
// portable — l'élève n'a pas à connaître la bascule 📱 de la palette
// d'auteur. Le choix manuel (via cette bascule) est mémorisé et l'emporte
// ensuite sur la détection.

function initDeviceMode() {
    const choixMemorise = () => {
        try { return localStorage.getItem('mathbox-device'); } catch (e) { return null; }
    };

    // Téléphone en PORTRAIT : écran étroit et pointeur tactile. Une fenêtre
    // de bureau réduite garde sa présentation, une tablette aussi — et un
    // téléphone tourné en paysage repasse en présentation deux colonnes.
    const telephonePortrait = () => window.innerWidth <= 700
        && window.matchMedia('(pointer: coarse)').matches;

    // LA RÈGLE EST DANS LE NOYAU, et pour une raison : elle est asymétrique
    // exprès, et une réécriture qui la rendrait symétrique paraîtrait plus
    // propre. Voir `js/core/presentation.js` — c'est le défaut que Rémy a
    // signalé sous la forme « je n'arrive plus à fermer le menu ».
    const appliquer = () => {
        state.isMobileView = presentationMobile(choixMemorise(), telephonePortrait(),
            { tactile: window.matchMedia('(pointer: coarse)').matches });
        document.body.classList.toggle('mobile-view', state.isMobileView);
        document.body.style.overflowX = state.isMobileView ? 'hidden' : '';
        if (state.isMobileView) {
            // En présentation portable, un panneau à la fois : sans panneau
            // actif, l'écran démarrait VIDE. L'élève arrive sur la grille
            // d'exercices ; la barre basse mène au reste.
            const main = document.getElementById('main-area');
            const sidebar = document.getElementById('sidebar');
            if (main && sidebar && !main.classList.contains('mob-active')
                && !sidebar.classList.contains('mob-active')) {
                main.classList.add('mob-active');
            }
        }
    };

    appliquer();

    // ROTATION PORTRAIT ↔ PAYSAGE : LA PRÉSENTATION SUIT, TOUJOURS.
    //
    // Elle ne suivait que tant qu'aucun choix n'était mémorisé. Or le choix
    // « ordinateur » ne vaut que sur un écran qui peut le porter (voir
    // `core/presentation.js`) : ouverte en PORTRAIT, la tablette passait donc
    // en présentation téléphone, et y RESTAIT une fois tournée. Rémy, sur sa
    // tablette en paysage : « est-ce bien pertinent d'avoir le tiroir en bas ?
    // et il n'y a pas la possibilité de passer en plein écran ». MESURÉ : choix
    // « ordinateur » mémorisé, 625 px puis 1000 × 478 : présentation téléphone
    // des deux côtés. `appliquer` relit le choix lui-même : la rappeler à chaque
    // rotation ne retire rien de ce qu'il honore (« mobile » reste « mobile »).
    let minuteur = null;
    window.addEventListener('resize', () => {
        clearTimeout(minuteur);
        minuteur = setTimeout(appliquer, 250);
    });
}

// --- Filtre par niveau ------------------------------------------------------

function initNiveauFilter() {
    const select = document.getElementById('custom-niveau-select');
    const label = document.getElementById('cns-label');
    const dropdown = document.getElementById('cns-dropdown');
    if (!select || !dropdown) return;

    // L'ORDRE DE L'ÉCOLE, PAS CELUI DE L'ALPHABET — et c'est la deuxième fois.
    //
    // `.sort()` tout court range par code de caractère : les chiffres avant
    // les lettres, donc « 2nde · 3ème · 4ème · 5ème · 6ème · CM2 ». Le plus
    // jeune niveau se retrouvait EN DERNIER, dans le menu qu'un professeur de
    // collège lit tous les jours.
    //
    // J'avais corrigé exactement cela dans `ui/choisirExercice.js`, et écrit
    // un test intitulé « plus personne ne recopie la liste des niveaux ». Le
    // test ne lisait qu'un fichier : il gardait un endroit au lieu de garder
    // la règle. Celui-ci lui a échappé — il ne recopiait pas la liste, il la
    // triait mal, ce qui donne le même mensonge par un autre chemin.
    const ordre = Object.values(TAGS.NIVEAU);
    const niveaux = [...new Set(exercices.flatMap(e => e.tags.niveaux || []))]
        .sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));
    if (!Array.isArray(state.selectedNiveaux)) state.selectedNiveaux = [];

    const updateLabel = () => {
        label.textContent = state.selectedNiveaux.length ? state.selectedNiveaux.join(', ') : 'Tous les niveaux';
    };

    dropdown.innerHTML = '';
    niveaux.forEach(niv => {
        const item = document.createElement('label');
        item.className = 'niveau-option';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = niv;
        cb.checked = state.selectedNiveaux.includes(niv);
        cb.onchange = () => {
            const next = cb.checked
                ? [...new Set([...state.selectedNiveaux, niv])]
                : state.selectedNiveaux.filter(n => n !== niv);
            state.setSelectedNiveaux(next);
            updateLabel();
            refreshViews();
            initGridFilters();
            // ET LA LIGNE QUI DIT CE QUI RESTE. Ce menu-ci est la deuxième
            // façon de choisir un niveau — l'autre est la rangée d'étiquettes
            // au-dessus de la grille —, et elle avait sa propre liste de choses
            // à rafraîchir. Une ligne oubliée dans l'une des deux, c'est un
            // compte qui ment une fois sur deux.
            majCompteCatalogue();
        };

        item.append(cb, document.createTextNode(niv));
        dropdown.appendChild(item);
    });

    select.onclick = (e) => {
        e.stopPropagation();
        dropdown.style.display = dropdown.style.display === 'flex' ? 'none' : 'flex';
    };
    document.addEventListener('click', (e) => {
        if (!select.contains(e.target) && !dropdown.contains(e.target)) dropdown.style.display = 'none';
    });

    updateLabel();
}

// --- Couche de jeu ----------------------------------------------------------

function initGameControls() {
    // Contexte du parcours en cours au moment où le robot est activé : le mode
    // démonstration remplace l'activité, mais il ne doit pas FAIRE PERDRE le
    // parcours — en sortant de la démo, on reprend à la même étape.
    let demoReturn = null;

    const captureRunnerContext = () => {
        const r = state.activeSequenceRunner;
        if (!r || !r.step) return null;
        return {
            path: r.path,
            startIndex: r.index,
            deviceMode: r.deviceMode,
            isStudentPath: r.isStudentPath,
            allowStepNavigation: r.allowStepNavigation,
            // On revient d'une démonstration : l'écran « leçon + robot » du
            // mode apprentissage n'a pas à être reproposé pour cette étape.
            skipIntro: true
        };
    };

    const resumeOrFreePlay = () => {
        const back = demoReturn;
        demoReturn = null;
        const banner = document.getElementById('demo-overlay-banner');
        if (banner) banner.style.display = 'none';
        marquerDemo();
        if (back) {
            import('./core/runner.js').then(({ Runner }) => new Runner(back).start());
        } else {
            openGameLayer(state.activeExo, false);
        }
    };

    const close = document.getElementById('btn-close-game');
    if (close) {
        close.onclick = () => {
            demoReturn = null;
            if (state.activeSequenceRunner) state.activeSequenceRunner.abort();
            clearEngines();
            // Le curseur de démonstration vit sur <body>, pas dans la couche de
            // jeu : sans ce balayage, il restait affiché après la fermeture.
            destroyAllDemoCursors();
            journal.flush();
            // La calculatrice flotte sur <body>, pas dans la couche de jeu :
            // sans ce balayage elle resterait posée sur la page d'accueil.
            import('./ui/calculatrice.js').then(m => m.reglerCalculatrice(null));
            // LE BROUILLON, LUI, VIT DANS LA COUCHE DE JEU : la cacher le cache
            // avec elle. Mais son bouton est dans l'en-tête, et son contenu en
            // mémoire — on éteint donc les deux, sans quoi l'élève retrouverait
            // ses trois lignes sous l'exercice suivant.
            import('./ui/brouillon.js').then(m => m.reglerBrouillon(null));
            // ET LE FANTÔME D'UN JETON QU'ON GLISSAIT, pour la même raison —
            // c'est le TROISIÈME élément posé sur <body> qu'il faut balayer ici.
            // Rémy a vu le mot « Quadrilatère » rester en haut de l'écran, puis
            // le suivre sur la pizza et sur les fonctions : un fantôme
            // d'organigramme qui avait survécu à son propre exercice.
            import('./core/activities/paletteDrag.js').then(m => m.nettoyerFantomes());
            const gl = document.getElementById('game-layer');
            gl.classList.remove('device-simulator', 'tablet-simulator');
            gl.style.display = 'none';
            // ON REND L'APPLICATION quand l'élève referme un parcours ouvert
            // par lien : elle était cachée pour qu'il ne la voie pas AVANT son
            // parcours, pas pour la lui interdire après.
            document.documentElement.classList.remove('depuis-code', 'parcours-pret');
            // SAUF S'IL EST DANS UNE BOÎTE À JEUX : là, fermer un jeu veut dire
            // « je reviens au menu », pas « je quitte ». Mesuré : sans cette
            // ligne, la croix rouge laissait un écran vide — ce bouton n'appelle
            // pas `exit()`, donc le meneur ne rend jamais la main à la boîte.
            if (document.body.classList.contains('en-boite')) {
                import('./ui/boiteUI.js').then(m => m.revenirALaBoite());
            }
        };
    }

    // LA CALCULATRICE. Le bouton n'est visible que sur les exercices qui
    // l'autorisent — c'est `reglerCalculatrice` qui le décide à chaque étape.
    const calc = document.getElementById('btn-game-calc');
    if (calc) {
        calc.onclick = () => import('./ui/calculatrice.js')
            .then(m => m.basculerCalculatrice());
    }

    // LE BROUILLON. Il existe sur TOUT exercice — une note et un gribouillage
    // ne trichent jamais —, et c'est `reglerBrouillon` (appelé par le meneur)
    // qui décide si l'outil « Poser » y est offert.
    const brouillon = document.getElementById('btn-game-brouillon');
    if (brouillon) {
        brouillon.onclick = () => import('./ui/brouillon.js')
            .then(m => m.basculerBrouillon());
    }

    const demo = document.getElementById('btn-toggle-demo');
    if (demo) {
        demo.onclick = () => {
            const banner = document.getElementById('demo-overlay-banner');
            const inDemo = banner && banner.style.display === 'flex';
            if (!inDemo) demoReturn = captureRunnerContext() || demoReturn;
            if (state.activeSequenceRunner) state.activeSequenceRunner.abort();
            clearEngines();
            destroyAllDemoCursors();
            if (inDemo) resumeOrFreePlay();
            else openDemo(state.activeExo);
        };
    }

    // La consigne du bandeau tient sur une ligne ; un appui la déplie.
    const bandeau = document.getElementById('demo-overlay-banner');
    if (bandeau) {
        bandeau.onclick = (e) => {
            if (e.target.closest('#btn-start-real-game')) return;
            bandeau.classList.toggle('demo-banner--ouvert');
        };
    }

    const startReal = document.getElementById('btn-start-real-game');
    if (startReal) {
        startReal.onclick = () => {
            clearEngines();
            destroyAllDemoCursors();
            resumeOrFreePlay();
        };
    }

    // L'AIDE VIT DANS SON PROPRE MODULE. Trois onglets — la consigne, un
    // exemple déroulé pas à pas, la leçon — et un exemple engendré par le
    // générateur de l'exercice : cela ne tient plus dans une poignée de lignes
    // ici, et cela se teste séparément.
    const instr = document.getElementById('btn-show-instruction');
    if (instr) {
        instr.onclick = () => import('./ui/aideExercice.js').then(m => m.ouvrirAide());
    }
    const instrClose = document.getElementById('btn-instruction-close');
    if (instrClose) instrClose.onclick = () => {
        document.getElementById('instruction-modal').style.display = 'none';
    };
}

// --- Navigation -------------------------------------------------------------

/**
 * LE COMPTE DE LA PASTILLE.
 *
 * Il doit dire EXACTEMENT ce que l'élève trouvera en ouvrant le carnet, sinon
 * la pastille ment : on compte donc comme le carnet le fait à l'ouverture —
 * les erreurs révisables, non corrigées, hors jeux d'arcade (qui y sont
 * repliées derrière une case à cocher décochée par défaut).
 */
function majPastilleCarnet() {
    const pastille = document.getElementById('carnet-compte');
    if (!pastille) return;
    let n = 0;
    try {
        // ON COMPTE DES QUESTIONS, PAS DES GRAINES. Le journal distingue « 2 + 3
        // × 4 » tiré sous seize graines différentes ; la pastille annonçait donc
        // « 26 » pour deux calculs à revoir (voir core/carnet.js).
        n = questionsOuvertes((state.errorHistory || []).filter(e => {
            if (e.corrected || !estRevisable(e.exoId)) return false;
            const exo = e.exoId ? getExerciseById(e.exoId) : null;
            return !(exo && isGame(exo));
        })).length;
    } catch { n = 0; }
    pastille.textContent = n > 99 ? '99+' : String(n);
    pastille.hidden = n === 0;
    const btn = document.getElementById('btn-open-errors');
    if (btn) {
        const t = n === 0 ? 'Mes erreurs à revoir'
            : `${n} erreur${n > 1 ? 's' : ''} à revoir`;
        btn.title = t;
        btn.setAttribute('aria-label', t);
    }
}

// --- Paramètres d'affichage -------------------------------------------------

/**
 * Réglages globaux d'affichage.
 *
 * Un seul pour l'instant, mais celui-là compte : la MARQUE D'UN POINT. En
 * géométrie, un point n'a pas d'épaisseur — c'est l'intersection de deux
 * traits qui le désigne, et c'est ce que les manuels écrivent. Un disque
 * laisse croire qu'un point occupe une surface, ce qui rend approximative la
 * lecture d'une coordonnée. Le choix reste offert : au vidéoprojecteur, le
 * disque se voit de plus loin.
 *
 * Le réglage s'applique À L'INSTANT où on le touche, sur toutes les figures
 * déjà affichées : c'est le CSS qui montre l'une des trois marques, pas le
 * dessin qui les fabrique. D'où l'aperçu sous la main, et pas de bouton
 * « Valider » — il n'y a rien à valider, on voit.
 */
const MARQUES_POINT = [
    { id: 'croix', label: 'Croix', aide: 'La convention des manuels', dessin: 'croix' },
    { id: 'plus', label: 'Croix droite', aide: 'Mêmes traits, à l\'équerre', dessin: 'plus' },
    { id: 'disque', label: 'Point plein', aide: 'Se repère de plus loin', dessin: 'disque' }
];

function apercuMarque(forme) {
    const t = 9, d = 6.5, c = 15;
    const trace = forme === 'disque'
        ? `<circle cx="${c}" cy="${c}" r="7" fill="currentColor"/>`
        : forme === 'plus'
            ? `<line x1="${c - t}" y1="${c}" x2="${c + t}" y2="${c}"/><line x1="${c}" y1="${c - t}" x2="${c}" y2="${c + t}"/>`
            : `<line x1="${c - d}" y1="${c - d}" x2="${c + d}" y2="${c + d}"/><line x1="${c - d}" y1="${c + d}" x2="${c + d}" y2="${c - d}"/>`;
    return `<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"
                 stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none">${trace}</svg>`;
}

/**
 * L'INTERRUPTEUR DE LA PALETTE D'AUTEUR — voir js/core/outilsAuteur.js.
 *
 * Il n'est proposé QU'AU PROFESSEUR : un élève n'a rien à faire d'une palette
 * qui vide la sauvegarde locale, et lui montrer l'interrupteur, c'est encore
 * lui montrer la palette.
 *
 * Le libellé dit ce qu'on obtient, pas ce qu'on active : « Palette d'outils
 * d'auteur » est un nom d'objet, « pour préparer et tester les exercices » est
 * ce à quoi elle sert — et « Elle n'est pas destinée à un usage en classe » est
 * la seule phrase qui compte pour quelqu'un qui hésite.
 */
function blocOutilsAuteur() {
    if (!state.isTeacherMode) return '';
    const actif = outilsAuteur();
    return `
            <div class="reglage-bloc">
                <!-- LE NOM QUE RÉMY EMPLOIE EST ENTRE PARENTHÈSES, ET C'EST
                     LUI QUI COMPTE. Il l'a cherchée : « j'aimerais bien avoir
                     encore les barres de debug ou pouvoir les réactiver
                     quelque part ». L'interrupteur était là, à cet endroit
                     exact, depuis qu'on l'a écrit — sous le nom « palette
                     d'outils d'auteur », que personne ne tape dans sa tête.
                     Un réglage qu'on ne trouve pas est un réglage qui
                     n'existe pas : on met les deux mots. -->
                <div class="reglage-titre">Palette d'outils d'auteur — la barre de debug</div>
                <p class="reglage-aide">La petite palette noire flottante : passer une question,
                   montrer la solution, ouvrir l'Atelier, essayer les derniers exercices.
                   Elle sert à préparer et à tester ; elle n'est pas faite pour une heure de cours.</p>
                <!-- ET L'ENTRÉE PAR L'ADRESSE, ÉCRITE. Elle existe depuis le
                     début — elle a été faite pour son iPhone, où il n'y a pas
                     de console — mais elle n'était écrite que dans un
                     commentaire du code, c'est-à-dire nulle part pour lui. -->
                <p class="reglage-aide">Depuis un téléphone, <code>?auteur=1</code> à la fin de
                   l'adresse l'allume aussi, et <code>?auteur=0</code> l'éteint.</p>
                <button type="button" class="reglage-interrupteur${actif ? ' reglage-interrupteur--actif' : ''}"
                        data-outils-auteur aria-pressed="${actif}">
                    <span class="reglage-interrupteur-piste" aria-hidden="true"><span></span></span>
                    <span class="reglage-interrupteur-mot">${actif ? 'Affichée' : 'Masquée'}</span>
                </button>
            </div>`;
}

function initReglagesAffichage() {
    const modal = document.getElementById('config-modal');
    const contenu = document.getElementById('config-content');
    const fermer = document.getElementById('btn-config-cancel');
    if (!modal || !contenu) return;

    const dessiner = () => {
        contenu.innerHTML = `
            <div class="reglage-bloc">
                <div class="reglage-titre">Marque des points</div>
                <p class="reglage-aide">Comment les points sont tracés dans toutes les figures.</p>
                <div class="reglage-choix">
                    ${MARQUES_POINT.map(m => `
                        <button type="button" class="reglage-option${state.stylePoint === m.id ? ' reglage-option--actif' : ''}"
                                data-point="${m.id}" aria-pressed="${state.stylePoint === m.id}">
                            <span class="reglage-dessin">${apercuMarque(m.dessin)}</span>
                            <span class="reglage-nom">${m.label}</span>
                            <span class="reglage-note">${m.aide}</span>
                        </button>`).join('')}
                </div>
            </div>
            <div class="reglage-bloc">
                <div class="reglage-titre">Signe de multiplication</div>
                <!-- CE PARAGRAPHE PREND TOUTE LA LARGEUR, les notes des cartes
                     n'en ont que 86 px : tout ce qui demande une phrase se dit
                     ICI, jamais dans une carte. Voir signeFois.js, NOTE_MAX. -->
                <p class="reglage-aide">Partout où il s'écrit : énoncés, calculs
                   ligne à ligne, pavé de saisie. <b>Les trois se tapent
                   toujours</b> — le réglage change ce qui s'affiche, pas ce qui
                   est compris. L'astérisque est celle du tableur et du Chat
                   Géomètre.</p>
                <div class="reglage-choix">
                    ${SIGNES_FOIS.map(s => `
                        <button type="button" class="reglage-option${state.signeFois === s.id ? ' reglage-option--actif' : ''}"
                                data-signe-fois="${s.id}" aria-pressed="${state.signeFois === s.id}">
                            <span class="reglage-dessin reglage-dessin--signe">7 ${s.glyphe} 8</span>
                            <span class="reglage-nom">${s.label}</span>
                            <span class="reglage-note">${s.aide}</span>
                        </button>`).join('')}
                </div>
            </div>` + blocOutilsAuteur();

        contenu.querySelectorAll('[data-point]').forEach(btn => {
            btn.onclick = async () => {
                await state.setStylePoint(btn.dataset.point);
                dessiner();
            };
        });
        contenu.querySelectorAll('[data-signe-fois]').forEach(btn => {
            btn.onclick = async () => {
                await state.setSigneFois(btn.dataset.signeFois);
                dessiner();
            };
        });
        const interrupteur = contenu.querySelector('[data-outils-auteur]');
        if (interrupteur) interrupteur.onclick = () => {
            reglerOutilsAuteur(!outilsAuteur());
            dessiner();
        };
    };

    // CETTE FENÊTRE N'A PLUS SA ROUE DANS LA BARRE DU HAUT. Rémy : « il y a deux
    // roues de paramètres en haut ». Elle s'ouvre depuis le panneau de la roue
    // qui reste (ui/affichage.js), qui le demande par cet événement : les deux
    // modules ne s'importent pas l'un l'autre, et aucun bouton caché ne traîne
    // dans la page pour faire le relais.
    document.addEventListener('atoutmath:ouvrir-les-reglages', () => {
        dessiner(); modal.style.display = 'flex';
    });
    if (fermer) fermer.onclick = () => { modal.style.display = 'none'; };
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
}

function initNavButtons() {
    const back = document.getElementById('btn-back');
    if (back) back.onclick = () => { state.navStack.pop(); renderDrilldown(); syncGridToSidebar(); };

    ['drill', 'acc'].forEach(k => {
        const btn = document.getElementById('desk-btn-' + k);
        if (btn) btn.onclick = () => setSidebarMode(k);
    });

    // LE CARNET D'ERREURS. Il vivait au fond de la page « profil », après les
    // statistiques et les badges : personne n'y descendait. Le bouton ouvre la
    // vue ET amène le carnet sous les yeux, ce qui n'est pas la même chose que
    // « la page contient l'information ».
    const carnet = document.getElementById('btn-open-errors');
    if (carnet) {
        majPastilleCarnet();
        ['errors_updated', 'attempts_updated', 'error_corrected']
            .forEach(evt => document.addEventListener(evt, majPastilleCarnet));
        carnet.onclick = () => {
            setTopNavMode('profile');
            // L'onglet AVANT la section : le carnet vit dans le quatrième
            // panneau de la page profil, et un `scrollIntoView` sur un élément
            // `hidden` ne fait rien du tout (voir ui/profileUI.js).
            ouvrirCarnet();
        };
    }

    // LES ÉTOILES DE LA BARRE. Elles disent le score, la page « profil » dit
    // d'où il vient (niveau, XP, badges, statistiques) : ce n'est pas un
    // doublon, c'est un titre et son chapitre — encore faut-il que l'un mène à
    // l'autre. Sans ce clic, le compteur était un cul-de-sac.
    const etoiles = document.getElementById('btn-score');
    if (etoiles) etoiles.onclick = () => setTopNavMode('profile');
    // LE MÊME GESTE DEPUIS LE MENU ⋯, où l'étoile se range au téléphone
    // (remarque 222) : on clique la vraie, qui sait où mener.
    const etoilesMenu = document.getElementById('btn-score-menu');
    if (etoilesMenu) etoilesMenu.onclick = () => { if (etoiles) etoiles.click(); };

    ['grid', 'path', 'profile'].forEach(k => {
        const top = document.getElementById('top-btn-' + k);
        if (top) top.onclick = () => setTopNavMode(k);

        const mob = document.getElementById('mob-btn-' + k);
        if (mob) mob.onclick = () => {
            setTopNavMode(k);
            document.getElementById('sidebar').classList.remove('mob-active');
            document.getElementById('main-area').classList.add('mob-active');
            ['grid', 'path', 'profile'].forEach(t => {
                const b = document.getElementById('mob-btn-' + t);
                if (b) b.classList.toggle('active', t === k);
            });
            const drillBtn = document.getElementById('mob-btn-drill-acc');
            if (drillBtn) drillBtn.classList.remove('active');
        };
    });

    // LE CODE S'OUVRE DE DEUX ENDROITS, et il le faut : l'onglet du haut
    // disparaît sous 900 px de large, et c'est justement sur téléphone qu'un
    // élève cherche le code que le professeur vient de dicter.
    const ouvrirCode = () => {
        document.getElementById('code-modal').style.display = 'flex';
        const input = document.getElementById('student-code-input');
        if (input) { input.value = ''; input.focus(); }
    };
    ['top-btn-code', 'mob-btn-code'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.onclick = ouvrirCode;
    });

    // ── L'ICÔNE DU QR CODE, HORS LIGNE ────────────────────────────────────
    //
    // RÉMY, après l'essai sur tablette : « en hors ligne, ce serait cool de
    // rajouter l'icone qr code à côté de code, parcours, profil ».
    //
    // UN SEUL GESTE, DEPUIS N'IMPORTE QUEL ÉCRAN. La barre du bas est la seule
    // qui suive l'élève partout ; le bouton posé sous le parcours (remarque 23)
    // demande d'être SUR le parcours. Sans réseau, le QR code n'est pas un
    // raccourci : c'est le seul chemin par lequel du travail entre.
    //
    // LA CONDITION VIT DANS `scannerEstLeSeulChemin`, avec la porte d'entrée
    // qui ouvre la caméra d'elle-même : même règle, même endroit.
    //
    // ET ELLE SE REMESURE QUAND LE RÉSEAU CHANGE. Une tablette qui perd le
    // Wi-Fi au milieu de l'heure — ou qui le retrouve — ne recharge pas la
    // page ; sans ces deux écouteurs, la barre garderait la forme qu'elle avait
    // au démarrage, c'est-à-dire la mauvaise, et précisément le jour où ça
    // compte.
    // ── L'ACCUEIL, HORS LIGNE ─────────────────────────────────────────────
    //
    // RÉMY : « mais on ne peut revenir à l'écran d'accueil ». Le premier écran
    // ne revenait jamais — `portailNecessaire()` s'éteint dès que l'élève a de
    // quoi travailler. Hors ligne, c'est pourtant de là qu'on scanne le QR du
    // tableau, et l'élève qui a fini sa séance n'avait aucun moyen d'en
    // recevoir une autre.
    //
    // MÊME RÈGLE QUE L'ICÔNE DU QR CODE, et les deux boutons se remesurent
    // ensemble : c'est la même phrase de Rémy, et la même raison.
    const btnAccueil = document.getElementById('mob-btn-accueil');
    if (btnAccueil) {
        btnAccueil.onclick = () => import('./ui/portailUI.js')
            .then(m => m.ouvrirLAccueil());
    }

    const btnScan = document.getElementById('mob-btn-scan');
    if (btnScan || btnAccueil) {
        const revoirLeScan = async () => {
            const { scannerEstLeSeulChemin } = await import('./ui/scannerQr.js');
            const horsLigne = scannerEstLeSeulChemin();
            if (btnScan) btnScan.hidden = !horsLigne;
            if (btnAccueil) btnAccueil.hidden = !horsLigne;
        };
        if (btnScan) btnScan.onclick = async () => {
            const { scannerUnCodeDeSeance } = await import('./ui/studentCodeUI.js');
            scannerUnCodeDeSeance({
                // LE PARCOURS S'OUVRE TOUT SEUL : on ne parle que si ça rate.
                surEchec: (code, mot) => import('./ui/modal.js')
                    .then(m => m.showToast(mot, 'error'))
            });
        };
        window.addEventListener('online', revoirLeScan);
        window.addEventListener('offline', revoirLeScan);
        revoirLeScan();
    }

    // Tiroir du catalogue (professeur sur téléphone) : la poignée et le ☰
    // ouvrent et ferment la même feuille coulissante.
    const setDrawer = (ouvert) => {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('drawer-open', ouvert);
        sidebar.style.transform = '';
        sidebar.style.transition = '';
        const handle = document.getElementById('drawer-handle');
        if (handle) handle.setAttribute('aria-expanded', String(ouvert));
        // LA BANDE QUI RESTE AU-DESSUS DOIT SE LIRE COMME UN ARRIÈRE-PLAN.
        //
        // Le tiroir ouvert couvre presque tout l'écran ; il reste une trentaine
        // de pixels du parcours au-dessus, et l'on y voyait la MOITIÉ d'un titre
        // — « Préparer un parcours » coupé net dans la hauteur. Rémy, sur une
        // capture : « il y a des choses tronquées ». Ce n'est pas la même chose
        // qu'un texte coupé par erreur, mais ça se voit pareil.
        //
        // On voile donc ce qui passe derrière : une bande assombrie se lit comme
        // « c'est dessous », et plus comme « c'est cassé ». Le voile sert aussi
        // de zone à toucher pour refermer, ce qui est le geste qu'on cherche.
        document.body.classList.toggle('tiroir-ouvert', ouvert);
    };
    const toggleDrawer = () => {
        setDrawer(!document.getElementById('sidebar').classList.contains('drawer-open'));
    };

    // La poignée se TIRE, comme un vrai tiroir : la feuille suit le doigt et
    // se cale ouverte ou fermée au relâcher. Indispensable sur iPhone, où la
    // barre de Safari (en bas de l'écran) avale volontiers un simple tap au
    // bord — le glissement, lui, est capturé par la poignée. Le tap reste
    // possible, et le ☰ aussi.
    const handle = document.getElementById('drawer-handle');
    if (handle) {
        // LA POIGNÉE MESURE CE QUE SON TEXTE LUI DONNE. Voir `--tiroir-poignee`
        // dans base.css : la même hauteur sert à la transformation du tiroir, à
        // la place réservée sous le parcours et aux calculs de traction. Elle
        // était écrite « 52 » à ces trois endroits ; la poignée, elle, fait 50
        // pixels au réglage normal d'un iPhone et 60 quand l'affichage est
        // agrandi — et huit pixels de bande passaient alors sous l'écran.
        const mesurerPoignee = () => {
            const h = Math.round(handle.getBoundingClientRect().height);
            if (h > 20) document.documentElement.style.setProperty('--tiroir-poignee', `${h}px`);
        };
        const hauteurPoignee = () => parseFloat(getComputedStyle(document.documentElement)
            .getPropertyValue('--tiroir-poignee')) || 52;
        mesurerPoignee();
        window.addEventListener('resize', mesurerPoignee);
        // LA POIGNÉE N'EXISTE QU'EN MODE PROFESSEUR SUR TÉLÉPHONE : au premier
        // chargement elle est cachée, sa hauteur vaut zéro, et une mesure prise
        // là ne vaut rien. On la remesure dès qu'elle prend sa taille.
        if (window.ResizeObserver) new ResizeObserver(mesurerPoignee).observe(handle);

        /**
         * LA BANDE NE VOLE PLUS LE GESTE DE LA PAGE.
         *
         * Rémy, capture du constructeur de parcours à l'appui : « Je n'arrive
         * pas à descendre. »
         *
         * MESURÉ, sur un écran de 660 pixels utiles : un balayage vers le haut
         * qui PART de la bande « 📚 Catalogue d'exercices » donne « défilement
         * 0 / 120 » — la page ne bouge pas d'un pixel, le catalogue s'ouvre par
         * -dessus. Le même geste quarante pixels plus haut donne « 120 / 120 ».
         * La bande fait toute la largeur, cinquante pixels de haut, dans le
         * tiers bas de l'écran : c'est exactement là que se pose le pouce de
         * qui tient son téléphone d'une main.
         *
         * Elle avait ses raisons — `touch-action: none` est ce qui permet de
         * TIRER le tiroir au lieu de le taper — mais elle prenait le geste même
         * quand la page avait encore de quoi défiler.
         *
         * LA RÈGLE EST CELLE DES FEUILLES COULISSANTES : le tiroir ne prend le
         * geste QUE lorsque la page dessous ne peut plus aller dans ce sens.
         * On défile d'abord jusqu'au bout du parcours ; alors seulement, en
         * continuant, le catalogue monte. Plus rien n'est hors d'atteinte, et
         * la traction reste possible — c'est le même doigt, qui continue.
         */
        const zonePage = () => document.getElementById('app-body');
        const resteEnBas = (z) => z.scrollHeight - z.clientHeight - z.scrollTop;

        let departY = null, dernierY = null, mode = null, vientDeTirer = false;

        handle.addEventListener('pointerdown', (e) => {
            departY = e.clientY;
            dernierY = e.clientY;
            mode = null;
            try { handle.setPointerCapture(e.pointerId); } catch (err) { /* Safari ancien */ }
        });

        handle.addEventListener('pointermove', (e) => {
            if (departY === null) return;
            const sidebar = document.getElementById('sidebar');
            const dy = e.clientY - departY;
            if (mode === null) {
                if (Math.abs(dy) < 8) return;
                // Tiroir ouvert : il est le sujet du geste, comme avant.
                // Tiroir fermé : la page passe d'abord, si elle a où aller.
                const z = zonePage();
                const ouvert = sidebar.classList.contains('drawer-open');
                const pageAOu = !ouvert && z
                    && ((dy < 0 && resteEnBas(z) > 1) || (dy > 0 && z.scrollTop > 1));
                mode = pageAOu ? 'page' : 'tiroir';
            }
            if (mode === 'page') {
                const z = zonePage();
                z.scrollTop -= e.clientY - dernierY;
                dernierY = e.clientY;
                // La page est arrivée au bout : le doigt n'a pas à se relever,
                // c'est le tiroir qui prend la suite.
                if (resteEnBas(z) <= 1 && e.clientY - departY < 0) {
                    mode = 'tiroir';
                    departY = e.clientY;
                }
                return;
            }
            const h = sidebar.offsetHeight;
            const ferme = h - hauteurPoignee();
            const base = sidebar.classList.contains('drawer-open') ? 0 : ferme;
            const off = Math.max(0, Math.min(base + (e.clientY - departY), ferme));
            sidebar.style.transition = 'none';
            sidebar.style.transform = `translateY(${off}px)`;
        });

        const finTraction = (e) => {
            if (departY === null) return;
            const sidebar = document.getElementById('sidebar');
            if (mode === 'tiroir') {
                const h = sidebar.offsetHeight;
                const ferme = h - hauteurPoignee();
                const base = sidebar.classList.contains('drawer-open') ? 0 : ferme;
                const off = Math.max(0, Math.min(base + (e.clientY - departY), ferme));
                setDrawer(off < ferme / 2);
            }
            // Un geste, quel qu'il soit, n'est pas un tap : le clic synthétisé
            // qui suit ne doit pas basculer le tiroir par-dessus.
            if (mode) {
                vientDeTirer = true;
                setTimeout(() => { vientDeTirer = false; }, 400);
            }
            departY = null; dernierY = null; mode = null;
        };
        handle.addEventListener('pointerup', finTraction);
        handle.addEventListener('pointercancel', () => {
            const sidebar = document.getElementById('sidebar');
            sidebar.style.transform = '';
            sidebar.style.transition = '';
            departY = null; dernierY = null; mode = null;
        });

        // Le tap simple bascule — sauf s'il conclut une traction (le clic
        // synthétisé suivrait le pointerup et annulerait le geste).
        handle.addEventListener('click', () => {
            if (vientDeTirer) return;
            toggleDrawer();
        });
    }

    const toggleSidebar = () => {
        const sidebar = document.getElementById('sidebar');
        const mobile = document.body.classList.contains('mobile-view');
        // LE TIROIR N'EST LE BON GESTE QUE LÀ OÙ IL EXISTE.
        //
        // RÉMY, capture d'un iPhone : « quand j'ouvre le menu de gauche c'est
        // le bazar en haut et surtout je n'arrive plus à le fermer. »
        //
        // CETTE LIGNE DÉCIDAIT « TÉLÉPHONE » D'APRÈS LA LARGEUR —
        // `window.innerWidth <= 768` — alors que le tiroir, lui (la feuille
        // coulissante, la poignée, le voile), n'existe en CSS que sous
        // `body.mobile-view.teacher-mode`, c'est-à-dire d'après la CLASSE.
        // Les deux s'accordent partout sauf en un point : écran étroit et
        // présentation épinglée en « ordinateur », ce que le bouton 📱 de la
        // palette de test écrit DÉFINITIVEMENT dans le stockage local. Le ☰
        // basculait alors `drawer-open`, que plus aucune règle ne lit.
        //
        // MESURÉ dans cet état exact (390 × 844, tactile, professeur) : menu
        // 250 px, page 140 px, aucune poignée, et le ☰ ne referme rien. C'est
        // sa capture au pixel près.
        //
        // ON LIT DONC LA MÊME CONDITION QUE LE CSS, et l'on garde pour tous
        // les autres cas le repli qui, lui, existe partout : `collapsed` met
        // la colonne à zéro. Le dépôt le dit trois lignes plus bas — « un
        // bouton qui ne fait rien, c'est pire qu'un bouton absent ».
        if (mobile && state.isTeacherMode) return toggleDrawer();
        sidebar.classList.toggle(mobile ? 'mob-active' : 'collapsed');
    };
    const burger = document.getElementById('btn-toggle-sidebar');
    // ☰ OUVRE LE CATALOGUE S'IL EST FERMÉ. Le panneau de gauche attend derrière
    // « Explorer » sur l'écran d'arrivée de l'élève ; sans cela, le bouton du
    // menu basculerait un panneau que le CSS garde caché — un bouton qui ne
    // fait rien, ce qui est pire qu'un bouton absent.
    if (burger) {
        burger.onclick = () => {
            if (!state.isTeacherMode) {
                import('./ui/aujourdhui.js').then(m => {
                    if (!m.catalogueOuvert()) return m.ouvrirCatalogue();
                    toggleSidebar();
                }).catch(toggleSidebar);
                return;
            }
            toggleSidebar();
        };
    }

    initMobileDrillToggle();
    initAffichage();
}

function initMobileDrillToggle() {
    const btn = document.getElementById('mob-btn-drill-acc');
    if (!btn) return;
    btn.onclick = () => {
        // Le catalogue attend derrière « Explorer » sur l'écran d'arrivée : ce
        // bouton-ci le demande explicitement, donc il l'ouvre.
        if (!state.isTeacherMode) {
            import('./ui/aujourdhui.js').then(m => m.ouvrirCatalogue()).catch(() => { });
        }
        const sidebar = document.getElementById('sidebar');
        const wasActive = sidebar.classList.contains('mob-active');
        sidebar.classList.add('mob-active');
        sidebar.classList.remove('collapsed');
        document.getElementById('main-area').classList.remove('mob-active');

        ['grid', 'path', 'profile'].forEach(t => {
            const b = document.getElementById('mob-btn-' + t);
            if (b) b.classList.remove('active');
        });
        btn.classList.add('active');

        const isDrill = document.getElementById('view-drilldown').style.display !== 'none';
        const next = wasActive ? (isDrill ? 'acc' : 'drill') : (isDrill ? 'drill' : 'acc');
        setSidebarMode(next);
        btn.querySelector('span').textContent = next === 'acc' ? 'Arbre' : 'Clic';
    };
}

/**
 * LE THÈME ET LE TEXTE AÉRÉ VIVENT DANS LA ROUE D'AFFICHAGE — `ui/affichage.js`.
 *
 * Ils avaient ici deux boutons du menu « … » : un thème qui défilait à l'aveugle
 * et un interrupteur. Rémy a demandé une roue « qui permette les couleurs et le
 * contraste (avec slide) » ; les deux réglages y sont rangés avec le contraste,
 * et l'on n'a plus deux endroits pour la même chose.
 */
// --- Barre de débogage ------------------------------------------------------

/**
 * Infobulle ET nom accessible d'un bouton à icône.
 *
 * Une icône seule ne dit ni ce qu'elle fait ni dans quel état elle se trouve :
 * ce qui était écrit sur le bouton doit se retrouver quelque part, sous peine
 * de rendre la palette illisible au survol comme au lecteur d'écran.
 */
function etiquette(btn, texte) {
    btn.title = texte;
    btn.setAttribute('aria-label', texte);
}

function initDebugToolbar() {
    initDebugBar();

    // Version affichée = celle des fichiers RÉELLEMENT chargés, lue sur
    // l'URL de la feuille de style. Si le téléphone montre un vieux numéro,
    // c'est que le cache (ou le service worker) sert encore l'ancienne
    // version — recharger une seconde fois suffit en général.
    const versionEl = document.getElementById('db-version');
    if (versionEl) {
        const lien = document.querySelector('link[href*="base.css"]');
        const m = lien && lien.getAttribute('href').match(/v=(\d+)/);
        versionEl.textContent = m ? `v${m[1]}` : '';
    }

    const btnMobile = document.getElementById('db-toggle-mobile');
    if (btnMobile) {
        const syncMobile = () => {
            etiquette(btnMobile, `Vue mobile : ${state.isMobileView ? 'activée' : 'désactivée'}`);
            btnMobile.classList.toggle('active', state.isMobileView);
        };
        syncMobile();
        btnMobile.onclick = () => {
            state.isMobileView = !state.isMobileView;
            // Le choix manuel est mémorisé : il l'emporte sur la détection
            // automatique aux prochains démarrages.
            try { localStorage.setItem('mathbox-device', state.isMobileView ? 'mobile' : 'desktop'); } catch (e) { }
            syncMobile();
            document.body.classList.toggle('mobile-view', state.isMobileView);
            document.body.style.overflowX = state.isMobileView ? 'hidden' : '';
            if (state.isMobileView) document.getElementById('sidebar').classList.add('mob-active');
        };
    }

    // LE RÔLE SE DIT EN HAUT, PAS DANS LA PALETTE DE TEST.
    //
    // Rémy : « sur l'interface prof ou et élèves, j'ai l'impression que ce
    // n'est pas clair ». Le basculement n'existait que dans la palette noire du
    // banc d'essai, où seule l'infobulle disait le rôle — et l'on n'ouvre pas
    // une palette de développeur pour savoir qui l'on est. Or ce commutateur
    // change TOUT : les onglets disparaissent, la vue devient le constructeur
    // de parcours, les exercices en test se montrent. Il lui faut donc une
    // pastille en haut à gauche, à côté du nom de l'application, qui dise
    // « Élève » ou « Prof » et se retourne d'un clic.
    //
    // LES DEUX BOUTONS PARTAGENT LE MÊME GESTE. La palette garde le sien — il
    // sert pendant les passes de test, où l'on bascule vingt fois — mais tous
    // deux appellent la même bascule et se resynchronisent ensemble : deux
    // commandes pour un état, c'est deux occasions de le désaccorder.
    /**
     * Le prénom de l'élève rattaché, ou « Élève » à défaut.
     *
     * On lit le rattachement et non le nom du profil : le profil s'appelle
     * « Mon profil » tant que personne ne l'a renommé, et sur l'ordinateur de
     * la salle personne ne le renomme jamais.
     */
    const nomDeLEleve = () => {
        try {
            const p = getActiveProfile();
            // « NOM Prénom » : la règle est celle du bonjour (data/motsGentils.js).
            return prenomDuRegistre(p && p.remote && p.remote.firstName) || 'Élève';
        } catch (e) { return 'Élève'; }
    };

    const btnRoleDbg = document.getElementById('db-toggle-role');
    const btnRole = document.getElementById('btn-role');
    const nomRole = document.getElementById('role-badge-nom');
    const syncRole = () => {
        const prof = !!state.isTeacherMode;
        if (btnRoleDbg) {
            etiquette(btnRoleDbg, `Mode : ${prof ? 'professeur' : 'élève'}`);
            btnRoleDbg.classList.toggle('active', prof);
        }
        if (btnRole) {
            btnRole.classList.toggle('role-badge--prof', prof);
            btnRole.setAttribute('aria-pressed', prof ? 'true' : 'false');
            etiquette(btnRole, prof
                ? 'Espace professeur — cliquer pour revenir à l\'espace élève'
                : 'Espace élève — cliquer pour passer à l\'espace professeur');
        }
        // LA PASTILLE DIT QUI TRAVAILLE, PAS SEULEMENT QUEL RÔLE.
        //
        // « Élève » ne répond pas à la question que se pose un enfant devant
        // l'ordinateur de la salle : « est-ce bien MOI ? ». Son prénom
        // n'apparaissait nulle part — mesuré : il venait pourtant du serveur à
        // chaque connexion, et le client le jetait. La seule ligne qui le
        // montrait, « Tu travailles comme … », vit sur l'écran d'accueil du
        // catalogue, c'est-à-dire celui où l'élève n'est jamais envoyé.
        //
        // La pastille, elle, est sur TOUS les écrans, y compris pendant
        // l'exercice. C'est le bon endroit — et il n'y a rien à ajouter à la
        // page pour l'occuper.
        const mot = prof ? 'Prof' : nomDeLEleve();
        if (nomRole) nomRole.textContent = mot;
        // ET SUR UN TÉLÉPHONE, LE PRÉNOM RESTE LISIBLE.
        //
        // Une règle de mise en page cache le texte de la pastille sous 900 px
        // et ne laisse que le point de couleur. Elle a été écrite quand la
        // pastille disait « Élève » ou « Prof » — un mot que le point dit déjà.
        // Elle dit maintenant un PRÉNOM, que le point ne dira jamais.
        //
        // Mesuré : Alice entre avec son billet sur un téléphone, et son prénom
        // n'apparaît NULLE PART sur l'écran (zéro occurrence). Sur l'ordinateur
        // partagé de la salle, c'est la seule façon de savoir que l'application
        // ne la prend pas pour l'élève de l'heure précédente.
        if (btnRole) btnRole.classList.toggle('role-badge--nomme',
            !prof && mot !== 'Élève');
    };
    // ON NE PASSE PROFESSEUR QU'EN MONTRANT PATTE BLANCHE.
    //
    // Rémy, le site en ligne : « l'accès prof n'est pas protégé, je ne sais pas
    // où m'identifier ». La bascule retournait un booléen sans rien demander —
    // et « Je suis le professeur » est écrit en toutes lettres au bas de la
    // porte d'entrée. N'importe quel élève y avait le catalogue entier, le
    // constructeur de parcours et les corrigés.
    //
    // Le retour à l'espace élève, lui, reste libre : se restreindre soi-même
    // n'a jamais demandé d'autorisation.
    const basculerRole = async () => {
        if (!state.isTeacherMode && verrouActif() && !jetonProf()) {
            const { demanderProf } = await import('./ui/verrouProfUI.js');
            if (!await demanderProf()) return;
        }
        state.isTeacherMode = !state.isTeacherMode;
        syncRole();
        // ON ANNONCE LE CHANGEMENT DE RÔLE. L'écran de l'élève — consigne,
        // verrou, mots du professeur — ne doit rien montrer en mode
        // professeur ; sans cette annonce, il ne l'apprendrait qu'à la
        // prochaine réponse du serveur, soit jusqu'à cinq minutes plus tard.
        document.dispatchEvent(new CustomEvent('role_change',
            { detail: { professeur: state.isTeacherMode } }));
        // Le professeur retrouve son catalogue ; l'élève qui revient à sa place
        // le reperd, et retrouve la porte s'il n'a rien à faire.
        majPortail();
        document.body.classList.toggle('teacher-mode', state.isTeacherMode);
        setTopNavMode(state.isTeacherMode ? 'teacher' : 'grid');
        refreshViews();
    };
    syncRole();
    // LE PRÉNOM ARRIVE APRÈS LA PASTILLE. L'élève entre, le serveur rend son
    // nom, `renameProfile` et `attachRemote` annoncent tous deux
    // `profiles_updated` — sans cette écoute, la pastille garderait « Élève »
    // jusqu'au prochain rechargement, c'est-à-dire pendant toute l'heure.
    document.addEventListener('profiles_updated', syncRole);
    // ET LA PASTILLE SUIT L'ANNONCE, PAS SEULEMENT LE BOUTON.
    //
    // `role_change` était annoncé par le bouton de bascule, et la pastille
    // était remise à jour juste à côté, à la main. Tout autre endroit qui
    // change de rôle — la visite guidée, qui passe du professeur à l'élève et
    // revient — laissait donc une pastille qui disait « Élève » au-dessus de
    // l'atelier du professeur. Mesuré sur la première étape de la visite.
    //
    // On écoute l'ANNONCE : c'est le seul entonnoir par lequel tout
    // changement de rôle passe, aujourd'hui et demain.
    document.addEventListener('role_change', syncRole);
    if (btnRoleDbg) btnRoleDbg.onclick = basculerRole;
    if (btnRole) btnRole.onclick = basculerRole;

    initStatusFilter();

    const btnClear = document.getElementById('db-clear-storage');
    if (btnClear) {
        btnClear.onclick = () => {
            window.appConfirm('Réinitialisation',
                'Effacer toutes les données locales de ce poste ?<br><br>'
                + '<b>Le carnet de la revue est conservé.</b> Une passe s\'étale sur '
                + 'plusieurs soirées, et ce bouton sert justement à repartir d\'un profil '
                + 'propre POUR continuer à tester.', async () => {
                // LE CARNET D'AUTEUR SURVIT À LA VIDANGE. Ce n'est pas une
                // donnée d'élève : le perdre en vidant un profil de test
                // coûterait plusieurs soirées de relevés.
                //
                // ET C'EST BIEN LE CARNET DE LA REVUE qu'on garde. On gardait
                // encore celui du banc d'essai — une clef morte depuis que le
                // banc a été retiré —, si bien que ce bouton effaçait
                // exactement ce qu'il promettait de préserver : les décisions,
                // les remarques de la barre de passe et le tri du quotidien.
                // TOUT CE QUI EST LE TRAVAIL DE RÉMY, ET PAS CELUI DES ÉLÈVES.
                //
                // La liste en portait DEUX et il y en a cinq. Rémy : « je ne
                // veux pas que mon travail soit supprimé » — un bouton de
                // ménage qui emporte un après-midi de tri parce qu'une clef a
                // été ajoutée après lui est exactement ce qu'on ne peut pas se
                // permettre. Quand on en ajoute une, elle vient ici.
                const GARDES = [
                    'mathbox-revue',                      // la revue du catalogue
                    'atoutmath.quotidien.verdicts',       // le tri des proverbes et énigmes
                    'atoutmath.dingbats.verdicts',        // le tri des dingbats
                    'atoutmath.atelier.dingbats.recolte', // la récolte de l'atelier
                    'atoutmath.atelier.quotidien'         // le panier de l'atelier du quotidien
                ];
                const carnets = {};
                GARDES.forEach(k => {
                    try { carnets[k] = window.localStorage.getItem(k); } catch (e) { /* privé */ }
                });
                if (typeof localforage !== 'undefined') await localforage.clear();
                try {
                    window.localStorage.clear();
                    GARDES.forEach(k => {
                        if (carnets[k]) window.localStorage.setItem(k, carnets[k]);
                    });
                } catch (e) { /* mode privé */ }
                window.location.reload();
            });
        };
    }

    const btnFake = document.getElementById('db-fake-data');
    if (btnFake) btnFake.onclick = generateSampleData;

    const btnConsole = document.getElementById('db-console');
    if (btnConsole) btnConsole.onclick = () => openConsoleModal();

    // La poubelle du journal : elle dit combien de lignes elle a emportées,
    // sinon on ne sait pas si elle a fait quelque chose.
    const btnVider = document.getElementById('db-vider-journal');
    if (btnVider) btnVider.onclick = async () => {
        const { viderJournal } = await import('./ui/consoleLog.js');
        const n = viderJournal();
        const { showToast } = await import('./ui/modal.js');
        showToast(n ? `Journal vidé — ${n} ligne${n > 1 ? 's' : ''} effacée${n > 1 ? 's' : ''}.`
            : 'Le journal était déjà vide.', n ? 'success' : 'warning', 2200);
    };

    // Les nouveautés : la liste de ce qui vient d'arriver, avec de quoi
    // l'essayer et de quoi en voir la fiche.
    const btnNeuf = document.getElementById('db-nouveautes');
    if (btnNeuf) btnNeuf.onclick = async () => {
        const { openNouveautesModal } = await import('./ui/nouveautesUI.js');
        openNouveautesModal();
    };

    // La revue du catalogue : chargée à la demande. C'est un outil d'auteur, il
    // n'a aucune raison de peser sur le démarrage d'un élève.
    const btnRevue = document.getElementById('db-revue');
    if (btnRevue) btnRevue.onclick = () => import('./ui/revue.js').then(m => m.ouvrirRevue());

    // La barre de passe : la revue en une ligne, posée par-dessus le jeu. On
    // l'allume et on l'éteint du même bouton.
    const btnBarre = document.getElementById('db-banc-barre');
    if (btnBarre) btnBarre.onclick = () => import('./ui/barrePasse.js').then(m => m.basculerBarrePasse());

    // L'ATELIER : les trois vues d'un exercice côte à côte, et les réglages qui
    // les redessinent toutes. Chargé à la demande, comme le reste de la palette.
    const btnAtelier = document.getElementById('db-atelier');
    if (btnAtelier) btnAtelier.onclick = () => import('./ui/atelier.js').then(m => m.basculerAtelier());

    // LES DEUX ATELIERS QUI ÉCRIVENT DU CONTENU, et non qui le regardent.
    //
    // Rémy : « tu me fais dans le debug un atelier pour les phrases énigmes du
    // jour (ça on a déjà) et aussi qqch pour éditer des dingbats et les
    // transformer en json. »
    //
    // Chargés à la demande comme tout le reste de la palette : ce sont des outils
    // d'auteur, et ils n'ont aucune raison de peser sur le démarrage d'un élève.
    // L'atelier des dingbats importe à lui seul les cent neuf énigmes et le
    // moteur de la composition libre.
    const btnDingbats = document.getElementById('db-atelier-dingbats');
    if (btnDingbats) btnDingbats.onclick = () =>
        import('./ui/atelierDingbats.js').then(m => m.ouvrirAtelierDingbats());

    const btnQuotidien = document.getElementById('db-atelier-quotidien');
    if (btnQuotidien) btnQuotidien.onclick = () =>
        import('./ui/atelierQuotidien.js').then(m => m.ouvrirAtelierQuotidien());

    // Passer la question en cours, ou revenir sur la précédente, quel que soit
    // l'exercice. Reculer manquait : on dépassait d'un cran la question qu'on
    // voulait examiner et il fallait relancer l'exercice depuis le début.
    // LA PALETTE PILOTE L'EXERCICE QU'ON REGARDE, MÊME S'IL EST DANS L'ATELIER.
    //
    // Rémy : « synchronise la barre de debug et l'Atelier. » L'Atelier joue dans
    // des cadres, et tous les boutons de mise au point lisaient le runner de
    // CETTE page — vide dès qu'on ouvre l'Atelier. On cliquait sur « question
    // suivante » et l'on recevait « aucun exercice en cours », devant un
    // exercice qui tournait sous les yeux. Voir ui/cadreAtelier.js.
    const runnerCourant = async () => {
        const { runnerEnJeu } = await import('./ui/cadreAtelier.js');
        return runnerEnJeu(state.activeSequenceRunner);
    };

    const naviguer = (methode, rate, argument) => async () => {
        const { showToast } = await import('./ui/modal.js');
        const runner = await runnerCourant();
        const arg = typeof argument === 'function' ? await argument() : undefined;
        if (!runner || typeof runner[methode] !== 'function' || !runner[methode](arg)) {
            showToast(runner ? rate : 'Aucun exercice en cours.', 'warning');
        }
    };
    const btnSkip = document.getElementById('db-skip');
    // LE SAUT OBÉIT À L'INTERRUPTEUR de la palette : neutre, compté juste, ou
    // compté faux. Le régime est relu à chaque clic — on le change en cours
    // d'exercice, c'est même tout l'intérêt.
    if (btnSkip) btnSkip.onclick = naviguer('sauterQuestion', 'Impossible d\'avancer ici.',
        () => import('./ui/debugBar.js').then(m => m.verdictDuSaut()));
    const btnBack = document.getElementById('db-back');
    if (btnBack) btnBack.onclick = naviguer('revenirQuestion', 'Cet exercice ne sait pas revenir en arrière.');

    // LA LIGNE DES ÉTAPES : ce que l'exercice contient, et de quoi y aller. Elle
    // ne s'ouvre que sur un exercice qui MÈNE ses propres étapes ; ailleurs on
    // le dit, plutôt que de poser une fenêtre vide.
    const btnEtapes = document.getElementById('db-etapes');
    if (btnEtapes) btnEtapes.onclick = async () => {
        const { basculerPlanEtapes } = await import('./ui/planEtapes.js');
        if (basculerPlanEtapes()) return;
        const { showToast } = await import('./ui/modal.js');
        showToast(await runnerCourant()
            ? 'Cet exercice n\'a pas d\'étapes internes : le « suivant » passe de question en question.'
            : 'Aucun exercice en cours.', 'warning');
    };

    // LES RÉGLAGES DE L'EXERCICE EN COURS. C'est la MÊME fenêtre que celle
    // d'avant-partie — celle que l'élève voit —, et c'est le but : ce qu'on
    // règle ici est ce qu'il aura. Elle se rouvre sur les réglages COURANTS de
    // l'étape, pas sur ceux du catalogue, sinon chaque ouverture effacerait le
    // réglage précédent et l'on ne pourrait jamais en essayer deux à la suite.
    const btnParams = document.getElementById('db-params');
    if (btnParams) btnParams.onclick = async () => {
        const { showToast } = await import('./ui/modal.js');
        const runner = await runnerCourant();
        const step = runner && runner.steps[runner.index];
        if (!step || !step.exercise) return showToast('Aucun exercice en cours.', 'warning');
        const { ouvrirReglagesAvantPartie } = await import('./games/configUI.js');
        ouvrirReglagesAvantPartie(
            { ...step.exercise, params: { ...step.params, nbQuestions: step.nbItems } },
            (params) => {
                runner.rejouerAvec(params);
                showToast('Exercice relancé avec les nouveaux réglages.', 'success', 2500);
            },
            // En AUTEUR : la bande d'aide se règle au lieu de se regarder.
            { role: 'auteur' });
        // « AFFINER… » S'OUVRE D'OFFICE POUR L'AUTEUR. C'est là que vivent les
        // deux réglages que Rémy nomme — le nombre de propositions et le
        // passage au clavier —, repliés parce qu'un parent qui distribue des
        // tablettes n'en a pas besoin. Celui qui met l'exercice au point,
        // si : il vient pour eux.
        document.querySelectorAll('#student-config-content details.cfg-affiner')
            .forEach(d => { d.open = true; });
    };

    // La solution : chaque jeu décide s'il sait la montrer. Aucun ne la donne
    // à l'élève — le bouton n'existe que dans la palette d'auteur.
    const btnSol = document.getElementById('db-solution');
    if (btnSol) btnSol.onclick = async () => {
        const { showToast } = await import('./ui/modal.js');
        const r = await runnerCourant();
        // IL Y A DEUX SORTES DE MENEURS, ET ON N'EN REGARDAIT QU'UNE.
        //
        // Un JEU est rangé dans `handle.jeu` ; une ACTIVITÉ, elle, EST le
        // `handle` — son `mount` rend directement l'objet. Le bouton ne
        // cherchait que la première forme : le corrigé ne s'est donc jamais
        // affiché pour aucune activité, alors que plusieurs savent le montrer
        // (le circuit d'eau, le rayon et les miroirs). Trouvé en essayant de
        // vérifier qu'une grille de laser était bien soluble : le bouton ne
        // faisait rien, sans un mot.
        const porteur = [r && r.handle && r.handle.jeu, r && r.handle]
            .find(x => x && typeof x.montrerSolution === 'function');
        if (porteur && porteur.montrerSolution()) return;
        if (!r) { showToast('Aucun exercice en cours.', 'warning'); return; }

        // ── ET À DÉFAUT, LA RÉPONSE ATTENDUE — « de manière générale » ──────
        //
        // RÉMY : « pourrais-tu dans la barre de debug me mettre une option
        // réponse (de manière générale) pour voir si ».
        //
        // Le bouton ne savait dire que « cet exercice ne sait pas montrer sa
        // solution », ce qui est vrai de la grande majorité d'entre eux :
        // `montrerSolution` est un luxe que seuls quelques jeux à plateau
        // peuvent offrir. Or TOUT item porte sa réponse — c'est elle que la
        // séance compare, c'est elle qui part au bilan, et c'est elle que Rémy
        // veut lire « pour voir si ».
        //
        // `reponsePapier` D'ABORD : « la réponse telle qu'on l'écrit ». Les
        // deux chapitres de calcul littéral posent la sentinelle `'ok'` dans
        // `answer` — un QCM dont les propositions sont des expressions ne peut
        // pas se servir de l'expression comme valeur. Afficher « ok » aurait
        // été exactement le genre de réponse qui ne répond pas.
        const it = r.session && r.session.item;
        const dite = it && String(it.reponsePapier || it.answer || '');
        if (!dite) {
            showToast('Cet exercice ne dit pas sa réponse.', 'warning');
            return;
        }
        // ON MONTRE AUSSI L'EXPLICATION QUAND IL Y EN A UNE : vérifier qu'un
        // exercice est juste, c'est souvent vérifier qu'il se JUSTIFIE bien.
        const pourquoi = it.explanation ? `\n${it.explanation}` : '';
        showToast(`Réponse attendue : ${dite}${pourquoi}`, 'info', 9000);
    };
}

/**
 * Filtre d'état de publication du catalogue.
 *
 * Outil d'auteur : à mesure que le catalogue grandit, on veut isoler ce qu'on
 * est en train de mettre au point. Le bouton fait défiler les états et affiche
 * le nombre d'exercices concernés — utile pour repérer d'un coup d'œil qu'on a
 * oublié de repasser quelque chose en « validé ».
 */
function initStatusFilter() {
    const btn = document.getElementById('db-filter-status');
    if (!btn) return;

    // Un tracé par état, dans le même trait que les autres icônes de la
    // palette : cible, clé, coche, carton. L'émoji rendait ce bouton — le seul
    // qui change d'aspect — dépendant du jeu de glyphes du système.
    const ICONS = {
        tout: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/>',
        test: '<path d="M14.5 4.5a4 4 0 0 0 5 5L21 8v5l-8.5 8.5a2.5 2.5 0 0 1-3.5 0l-2.5-2.5a2.5 2.5 0 0 1 0-3.5L15 7"/>',
        valide: '<path d="M4.5 12.5 10 18 19.5 6.5"/>',
        brouillon: '<path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5z"/><path d="M3 8.5 12 13l9-4.5M12 13v7"/>'
    };
    const NAMES = { tout: 'Tout', ...STATUS_LABELS };

    // Les états HABITÉS, « tout » toujours en tête.
    //
    // Le bouton faisait défiler les quatre états sans regarder s'il y avait
    // quelque chose dedans. Depuis que Rémy a ouvert tout le catalogue
    // (« ouvre-les tous »), « en test » et « non validé » comptent zéro
    // exercice : deux clics sur quatre menaient à une page blanche, sans rien
    // dire de plus que le nombre déjà écrit sur le bouton. On saute ce qui est
    // vide — et si le catalogue se repeuple un jour, l'état revient tout seul.
    const cycle = () => {
        const counts = countByStatus(exercices);
        return STATUS_CYCLE.filter(e => e === 'tout' || counts[e] > 0);
    };

    const render = () => {
        const counts = countByStatus(exercices);
        const filter = state.catalogFilter || 'tout';
        const n = filter === 'tout' ? exercices.length : counts[filter];
        btn.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[filter] || ICONS.tout}</svg>`;
        etiquette(btn, `Catalogue : ${NAMES[filter]} (${n}) — cliquer pour changer d'état`);
        btn.classList.toggle('active', filter !== 'tout');
    };

    btn.onclick = async () => {
        const suite = cycle();
        const i = suite.indexOf(state.catalogFilter || 'tout');
        await state.setCatalogFilter(suite[(i + 1) % suite.length]);
        render();
        refreshViews();
        initGridFilters();
    };

    // Un filtre GARDÉ d'une session précédente peut désigner un état devenu
    // vide. Le corriger seulement à l'affichage ferait mentir le bouton : le
    // catalogue, lui, lit `state.catalogFilter` et resterait nu. On remet donc
    // l'état pour de bon, puis on redessine.
    if (state.catalogFilter && !cycle().includes(state.catalogFilter)) {
        state.setCatalogFilter('tout').then(() => { render(); refreshViews(); });
    }

    render();
}

/**
 * Jeu de données de démonstration : produit de vraies tentatives via le
 * journal, donc statistiques, maîtrise, carnet d'erreurs et bilans se
 * remplissent exactement comme en usage réel. Génère aussi un parcours
 * d'exemple complet — enregistré côté professeur ET assigné à l'élève —
 * pour tester la carte des mondes, le mode apprentissage et le reste sans
 * rien construire à la main.
 */
/**
 * Construit le « Parcours découverte » : cinq étapes variées en mode
 * apprentissage. C'est le parcours d'exemple livré avec l'application.
 */
async function buildDiscoveryPath() {
    const [{ makeStep, makePath }, { apprentissagePolicy }] = await Promise.all([
        import('./core/path.js'), import('./core/policy.js')
    ]);
    const steps = [
        makeStep('calc-add', {}, { nbItems: 5, threshold: 3 }),
        makeStep('calc-mult-flash', {}, { nbItems: 5, threshold: 3 }),
        makeStep('frac-compare', { memeDenominateur: 'identiques' }, { nbItems: 5, threshold: 3 }),
        makeStep('mes-perimetre', {}, { nbItems: 4, threshold: 3 }),
        makeStep('calc-prio-resultat', {}, { nbItems: 5, threshold: 3 })
    ];
    return makePath('Parcours découverte', steps, apprentissagePolicy());
}

/**
 * LE PARCOURS « TOUT SUR PAPIER » : un exemplaire de CHAQUE exercice qui sait
 * s'imprimer, dans l'ordre du catalogue.
 *
 * Il sert à vérifier la fiche d'un seul coup d'œil — orientation, colonnes,
 * champs remplissables, corrigés — sans composer la même séance à la main à
 * chaque essai. Il se construit à partir du CATALOGUE et non d'une liste
 * écrite ici : un exercice imprimable ajouté demain y entrera tout seul, et
 * aucun exercice retiré n'y laissera un trou.
 */
async function buildPrintablePath() {
    const [{ makeStep, makePath }, { exercices }, { getGenerator }] = await Promise.all([
        import('./core/path.js'), import('./data/catalog.js'), import('./core/registry.js')
    ]);
    const surPapier = exercices.filter(e => {
        if (e.printable) return true;
        const gen = e.generatorId ? getGenerator(e.generatorId) : null;
        return !!(gen && gen.ecrit);
    });
    // Peu de questions par exercice : la fiche doit rester feuilletable. Six
    // grilles, en revanche, plutôt que deux : c'est le nombre qui permet
    // d'essayer les mises en page à trois, quatre ou six par ligne. Avec deux
    // grilles seulement, « quatre par ligne » ne peut rien montrer.
    const steps = surPapier.map(e => makeStep(e.id, {}, { nbItems: 6, threshold: 1 }));
    return makePath(`Tout sur papier (${steps.length} exercices)`, steps);
}

/**
 * Au premier lancement (aucun parcours sur ce poste), un parcours d'exemple
 * est créé d'office : l'élève le trouve dans « Mon Parcours » sous « Parcours
 * du professeur », et le professeur dans 📂 Mes Parcours — de quoi tout
 * essayer sans rien construire.
 */
async function seedExamplePath() {
    // Le parcours de découverte n'a lieu d'être que sur un poste vierge : on ne
    // va pas reposer un exemple devant un professeur qui a déjà bâti ses
    // séances.
    if (!state.teacherPaths.length) {
        const path = await buildDiscoveryPath();
        reposerUnParcoursSeme(state, { semence: 'decouverte', parcours: path });
    }
    // « TOUT SUR PAPIER », EN REVANCHE, SE POSE TOUJOURS.
    //
    // Il était à l'intérieur du « poste vierge » : un professeur qui avait créé
    // ne serait-ce qu'un parcours ne l'a donc jamais vu. Or c'est la feuille de
    // vérification — celle qui contient tous les exercices imprimables du
    // catalogue, pour regarder la présentation de chacun. Elle doit être là, et
    // à jour, à chaque démarrage.
    await semerParcoursPapier();
}

/**
 * Pose (ou remet à jour) le parcours « Tout sur papier ». Son contenu suit le
 * catalogue : on le RECALCULE au lieu de le laisser vieillir, sinon un
 * exercice imprimable ajouté après coup manquerait à la vérification.
 */
async function semerParcoursPapier() {
    const papier = await buildPrintablePath();
    // ON LA RETROUVE À SA MARQUE, PLUS À SON NOM. Elle se cherchait avec
    // `/^Tout sur papier/` : renommée par le professeur, elle n'était plus
    // reconnue, donc reposée — et sa bibliothèque gagnait un doublon à
    // l'ouverture suivante. Voir `js/core/parcoursSeme.js`, qui porte la
    // règle, l'adoption des bibliothèques d'avant, et la raison pour laquelle
    // la marque vit dans le parcours et non dans l'enveloppe.
    reposerUnParcoursSeme(state, {
        semence: 'papier', parcours: papier, motifHistorique: /^Tout sur papier/
    });
}

async function generateSampleData() {
    const path = await buildDiscoveryPath();
    // `seulementSiAbsent` : le parcours d'exemple est à retoucher librement,
    // contrairement à « Tout sur papier » qui suit le catalogue. On le pose
    // s'il manque, on n'y touche plus ensuite — mais on le reconnaît quand
    // même à sa marque, pour qu'un renommage ne le fasse pas revenir en
    // double.
    const seme = reposerUnParcoursSeme(state, {
        semence: 'decouverte', parcours: path,
        motifHistorique: /^Parcours découverte$/, seulementSiAbsent: true
    });

    await semerParcoursPapier();

    // Assigné à l'élève : la carte des mondes de « Mon Parcours » se remplit
    // comme si un code avait été saisi.
    const saved = state.teacherPaths.find(p => p.id === seme.id);
    if (saved && (!state.studentPath || !state.studentPath.steps || !state.studentPath.steps.length)) {
        state.setStudentPath(saved.data.steps, {
            pathId: saved.data.id, name: saved.name, policy: saved.data.policy
        });
    }

    genererTentativesExemple();
}

function genererTentativesExemple() {
    const now = Date.now();
    const DAY = 86400000;
    const scenario = [
        { skillId: 'num.mult.table.7', ok: 2, ko: 6, q: '7 × 8', given: '54', expected: '56' },
        { skillId: 'num.mult.table.8', ok: 4, ko: 3, q: '8 × 6', given: '46', expected: '48' },
        { skillId: 'num.mult.table.3', ok: 9, ko: 1, q: '3 × 9', given: '24', expected: '27' },
        { skillId: 'num.add.entiers', ok: 11, ko: 1, q: '8 + 7', given: '14', expected: '15' },
        { skillId: 'num.prio', ok: 3, ko: 5, q: '2 + 3 × 4', given: '20', expected: '14' }
    ];

    scenario.forEach((s, si) => {
        for (let i = 0; i < s.ok; i++) {
            state.recordAttempt({
                correct: true, skillId: s.skillId, points: 10, attemptIndex: 0,
                questionText: s.q, itemSeed: `demo_${si}_ok_${i}`,
                exerciseId: 'calc-mult-flash', exerciseTitle: 'Flash Mult'
            });
        }
        for (let i = 0; i < s.ko; i++) {
            state.recordAttempt({
                correct: false, skillId: s.skillId, attemptIndex: 0,
                questionText: s.q, given: s.given, expected: s.expected,
                itemSeed: `demo_${si}_ko_${i}`,
                misconception: 'Tu as compté une fois de trop.',
                exerciseId: 'calc-mult-flash', exerciseTitle: 'Flash Mult'
            });
        }
    });

    state.addTime('calc-mult-flash', 640);
    journal.flush();
    import('./ui/modal.js').then(m => m.showToast('Données d\'exemple et « Parcours découverte » générés.', 'success'));
}

// LE DÉMARRAGE A EU LIEU. Le garde-fou d'index.html attend ce drapeau :
// sans lui, il affiche au bout de six secondes ce qui a manqué.
window.__atoutmathDemarre = true;
