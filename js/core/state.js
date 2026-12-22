// Façade d'état de l'application.
//
// `state` n'est plus le propriétaire des données : c'est une vue pratique
// au-dessus de trois couches distinctes, qu'il ne faut plus confondre.
//
//   session  — état d'interface, jamais persisté (navStack, recherche, mode…)
//   progrès  — dérivé du journal d'événements, jamais écrit directement
//   contenu  — documents du professeur (parcours, dossiers), persistés tels quels
//
// Les propriétés de progression (`score`, `errorHistory`, `attemptHistory`,
// `badges`, `timeSpent*`, `studentPath`) sont des GETTERS calculés à la volée
// et mémoïsés jusqu'au prochain événement. Écrire `state.score = 10` n'a donc
// aucun effet : il faut émettre un événement.

import { LocalStore } from './store.js';
// `ids.js` n'a aucune dépendance : on peut l'appeler ici sans entraîner
// `path.js`, qui tirerait le catalogue entier dans le noyau.
import { shortId } from './ids.js';
import { politiqueDUneSeanceNeuve } from './policy.js';
import { journal, EventTypes } from './journal.js';
import { initIdentity, getActiveProfileId, getDeviceId, namespaceFor } from './profile.js';
import {
    computeScore, computeTime, computeBadges, computeAttempts, computeErrors,
    countCorrect, computeAssignedPath, errorKeyOf, computeExploits, computeVerrousOuverts
} from './projections.js';
import { poserSigneFois, SIGNE_PAR_DEFAUT } from './signeFois.js';
import { computeMastery } from './mastery.js';
import { conceptToSkill, deriveSkillFromLegacy } from './compat.js';

let profileStore = null;

// --- L'IDENTITÉ D'UNE QUESTION, ET LE NUMÉRO DE L'ESSAI ---------------------
//
// RÉMY : « comment juges-tu un exercice comme l'organigramme des quadrilatères
// en mode évaluation ? Ma question générale est : est-ce que tous les
// exercices sont vraiment évaluables ? »
//
// LE DÉFAUT QUE SA QUESTION A FAIT SORTIR. La règle par défaut d'une
// évaluation est « juste DU PREMIER COUP » ; `grading.js` la lit dans
// `attemptIndex`. Or cette ligne disait `a.attemptIndex || 0` — et MESURÉ,
// 79 des 80 modules qui remontent des réponses ne le renseignent jamais. Les
// exercices à générateur s'en tirent, parce qu'`itemSession` le compte pour
// eux ; les 78 activités, non. Même élève, mêmes réponses (trois questions
// ratées puis reprises sur dix) :
//
//     exercice à générateur   note 14/20 — premier essai : 7/10
//     jeu autonome            note 20/20 — premier essai : 10/10
//
// Un élève qui se trompe puis se reprend était noté comme s'il avait tout eu
// du premier coup, sur plus de la moitié du catalogue.
//
// ON LE COMPTE ICI, ET NON DANS CHAQUE JEU. C'est le seul entonnoir par lequel
// passe toute tentative, de quelque origine qu'elle vienne : le corriger à
// soixante-dix-huit endroits, c'est se donner soixante-dix-huit occasions de
// l'oublier au prochain jeu écrit.
//
// DEUX NOTIONS QUI SE CONFONDAIENT, et c'est la racine :
//   · REPRENDRE la même question — deuxième essai, la note doit le savoir ;
//   · RETOMBER sur le même fait plus tard — « 7 × 8 » qui revient à la
//     troisième minute de Tetris est une AUTRE question, pas une reprise.
// `grading.js` groupait par énoncé, faute de mieux, et mélangeait les deux.
// Chaque OCCURRENCE reçoit donc son identité ; les essais d'une occurrence la
// partagent. La question courante est close dès qu'elle tombe juste.
//
// ON NE TOUCHE À RIEN QUAND L'APPELANT SAIT : un exercice à générateur donne
// sa graine et son numéro d'essai, et ils sont justes. C'est l'absence qu'on
// comble, pas la présence qu'on corrige.
let questionEnCours = null;   // { cle, essais, graine }
let occurrences = 0;

function identifierLaQuestion(a, ctx) {
    const graineDonnee = a.itemSeed || ctx.itemSeed || null;
    if (graineDonnee) {
        // L'appelant tient le compte : `itemSession` incrémente son
        // `attemptIndex` à chaque essai et remet à zéro à la question suivante.
        questionEnCours = null;
        return { itemSeed: graineDonnee, attemptIndex: a.attemptIndex || 0 };
    }
    // L'ÉTAPE FAIT PARTIE DE LA CLEF : deux étapes du même jeu posent la même
    // question sans que ce soit une reprise — et `grading.js` groupe sur la
    // seule graine, sans regarder l'étape.
    const cle = `${ctx.stepId || ''}|${a.questionText || ''}`;
    if (!questionEnCours || questionEnCours.cle !== cle) {
        questionEnCours = { cle, essais: 0, graine: `q${++occurrences}@${ctx.stepId || 'libre'}` };
    }
    const attemptIndex = a.attemptIndex || questionEnCours.essais;
    questionEnCours.essais++;
    const graine = questionEnCours.graine;
    // JUSTE = CLOSE. La suivante, même si elle porte le même énoncé, est une
    // nouvelle question et non un troisième essai.
    if (a.correct) questionEnCours = null;
    return { itemSeed: graine, attemptIndex };
}

// --- Mémoïsation des projections -------------------------------------------
// Recalculer les projections à chaque lecture serait correct mais coûteux :
// `state.score` est lu à chaque rendu. On invalide sur événement.
const cache = new Map();
function memo(key, fn) {
    if (!cache.has(key)) cache.set(key, fn());
    return cache.get(key);
}
function invalidate() {
    cache.clear();
}
document.addEventListener('journal_appended', invalidate);
document.addEventListener('journal_merged', invalidate);

/**
 * LE JOURNAL QUI ARRIVE D'AILLEURS DOIT REDESSINER LES ÉCRANS, et pas seulement
 * vider le cache.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, 4 novembre : « j'ai aussi fait une séance avec les élèves et en allant
 * dans le profil d'une élève je vois que dans mes progès, elle n'a rien », puis
 * aussitôt : « en fait ca n'apparait pas tout de suite ».
 *
 * CE N'ÉTAIT PAS UN DÉLAI. MESURÉ (`tools/mesProgresApresLaSeance.mjs`), sur un
 * appareil qui reçoit la séance du serveur : les TRENTE-CINQ tentatives étaient
 * bel et bien dans le journal, et « Mes progrès » affichait encore « Joue à
 * quelques exercices pour voir apparaître tes points forts » quinze secondes
 * plus tard. Il l'aurait affiché toute la soirée — seul un rechargement
 * remettait la vérité, et personne n'y pense puisque rien ne le dit.
 *
 * LA CAUSE TIENT À UNE LIGNE MANQUANTE. Les écrans se redessinent sur
 * `attempts_updated`, `score_updated`, `errors_updated` et `badges_updated` —
 * quatre événements que SEULE une action locale émettait. Un journal qui
 * redescend du serveur vidait le cache et ne prévenait personne : les écrans
 * gardaient un dessin fabriqué avant son arrivée.
 *
 * ON LES ÉMET DONC ICI, AU SEUL ENDROIT QUI SAIT, plutôt que d'apprendre à
 * chaque écran à écouter un cinquième événement. Ils sont huit à les écouter
 * aujourd'hui ; le neuvième aurait oublié, et le défaut serait revenu par un
 * autre écran.
 */
document.addEventListener('journal_merged', (ev) => {
    const d = (ev && ev.detail) || {};
    // UNE SYNCHRONISATION QUI N'APPORTE RIEN NE REDESSINE RIEN. `syncNow` tourne
    // toutes les cinq minutes et ne rapporte le plus souvent aucun événement :
    // repeindre quatre écrans pour zéro nouveauté serait du travail pur, et sur
    // la tablette de l'élève ce travail se voit.
    if (!d.added && !d.reset) return;
    ['attempts_updated', 'score_updated', 'errors_updated', 'badges_updated']
        .forEach(nom => document.dispatchEvent(new CustomEvent(nom)));
});

export const STYLES_POINT = ['croix', 'plus', 'disque'];

/**
 * Le style se porte sur la racine du document, et les figures dessinent les
 * trois marques d'un coup : c'est le CSS qui montre la bonne.
 *
 * Autrement, changer d'habitude imposerait de RÉGÉNÉRER toutes les figures
 * affichées — et les générateurs, qui produisent ces figures, n'ont pas à
 * connaître un réglage d'interface.
 */
function appliquerStylePoint(style) {
    if (typeof document !== 'undefined') document.documentElement.dataset.point = style;
}

export const state = {
    // --- Session (transitoire, non persisté) ---
    // Parcours en cours d'édition (format v2 : étapes = références + surcharges).
    // L'IDENTIFIANT NAÎT AVEC LE PARCOURS, IL NE S'AJOUTE PAS APRÈS COUP.
    //
    // Rémy : « quand je charge un parcours, l'association a la même classe est
    // tjs validée ».
    //
    // IL AVAIT SOUS LES YEUX UNE COLLISION D'IDENTIFIANTS VIDES. Ce parcours-ci
    // naissait avec `id: null`, et rien ne le remplissait jamais : toute séance
    // fabriquée depuis l'atelier partait donc avec `pathId: null`. Le panneau
    // « À qui ce parcours est donné » coche une classe quand la séance porte le
    // même identifiant que le parcours ouvert — et `null === null` est vrai.
    // Autrement dit, chaque parcours sans identifiant se croyait donné à toutes
    // les classes qui avaient reçu n'importe quel autre parcours sans
    // identifiant. Ce n'était pas une mémoire de la dernière classe : c'était
    // deux inconnus qui se prenaient pour le même.
    // LA POLITIQUE D'UNE SÉANCE NEUVE, comme le bouton « Nouveau parcours » :
    // le décor n'y est plus laissé à l'élève (remarque 121).
    currentPath: { id: 'path_' + shortId(8), version: 2, name: 'Nouveau parcours', policy: politiqueDUneSeanceNeuve(), steps: [] },
    currentPathId: null,
    isTeacherMode: false,
    isMobileView: false,
    activeExo: null,
    activeSequenceRunner: null,
    previewDeviceMode: 'mobile',
    deviceMode: 'desktop',
    navStack: [],
    searchQuery: '',
    // Œil du catalogue : les cartes montrent-elles un aperçu de l'exercice ?
    // État d'interface, volontairement non persisté — c'est un coup d'œil, pas
    // un réglage.
    previewsOn: false,
    // Comment on marque un point dans les figures : 'croix' | 'plus' | 'disque'.
    // La croix est la convention des manuels — un point n'a pas d'épaisseur, et
    // c'est l'INTERSECTION des deux traits qui le désigne, pas la tache. Réglage
    // d'affichage global, persisté : c'est une habitude de classe, pas un choix
    // qu'on refait à chaque exercice.
    stylePoint: 'croix',
    // LE SIGNE DE MULTIPLICATION : 'fois' (×) | 'point' (·) | 'etoile' (*).
    //
    // Rémy : « dans les paramètres d'affichage, propose aussi le x (le signe
    // fois français) ou l'astérisque ». Réglage d'affichage global et persisté,
    // pour la même raison que la marque des points : c'est une habitude de
    // classe, pas un choix qu'on refait à chaque exercice. Voir
    // `js/core/signeFois.js`, qui explique pourquoi la substitution se fait à
    // l'affichage et non dans les mille endroits qui écrivent un « × ».
    signeFois: SIGNE_PAR_DEFAUT,
    // Filtre d'état de publication du catalogue : 'tout' | 'valide' | 'test'
    // | 'brouillon'. Outil d'auteur, persisté par confort entre deux sessions.
    catalogFilter: 'tout',
    /**
     * Contexte de la question en cours, posé par le moteur de parcours avant
     * chaque item. Il permet aux jeux historiques — qui appellent encore
     * `state.celebrate()` / `state.logError()` sans rien savoir du parcours —
     * de produire des tentatives correctement rattachées au run, à l'étape et
     * à la compétence travaillée.
     */
    attemptContext: null,

    // --- Contenu professeur (persisté tel quel) ---
    teacherPaths: [],
    // LES EXERCICES QUE L'ÉLÈVE SE DONNE À LUI-MÊME. Rangés avec le contenu et
    // non avec la progression : c'est un choix, pas un résultat. Ils vivent
    // dans le profil de l'élève et ne partent dans aucun code de parcours —
    // Rémy : « le prof ne les connaît pas, c'est propre à l'élève ».
    mesExercices: [],
    teacherFolders: [],
    selectedNiveaux: [],
    // Filtre « à deux » : volontairement NON persisté. C'est un filtre de
    // circonstance — « qu'est-ce qu'on peut faire à deux, là, maintenant ? » —
    // et le retrouver actif à la connexion suivante ferait croire à un
    // catalogue vide.
    aDeuxSeuls: false,

    // --- Progression (dérivée du journal, lecture seule) ---
    get score() { return memo('score', () => computeScore(journal.all())); },
    get badges() { return memo('badges', () => computeBadges(journal.all())); },
    get attemptHistory() { return memo('attempts', () => computeAttempts(journal.all())); },
    get errorHistory() {
        // Forme compatible avec l'ancien carnet d'erreurs consommé par l'UI.
        return memo('errors', () => computeErrors(journal.all()).map(e => ({
            id: e.key,
            exoId: e.exerciseId,
            exoTitle: e.exerciseTitle,
            skillId: e.skillId,
            timestamp: e.lastTs,
            corrected: e.corrected,
            count: e.count,
            userAnswer: e.given,
            questionData: {
                isStandardized: true,
                questionText: e.questionText,
                input: e.given,
                expected: e.expected,
                customMessage: e.explanation || '',
                misconception: e.misconception,
                skillId: e.skillId,
                itemSeed: e.itemSeed,
                generatorId: e.generatorId
            }
        })));
    },
    get masteryMap() { return memo('mastery', () => computeMastery(this.attemptHistory)); },
    get timeSpentTotal() { return memo('time', () => computeTime(journal.all())).total; },
    get timeSpentPerGame() { return memo('time', () => computeTime(journal.all())).perExercise; },
    get studentPath() { return memo('assigned', () => computeAssignedPath(journal.all())); },
    get correctCount() { return memo('correct', () => countCorrect(journal.all())); },
    // LES ÉTAPES SOUS CLÉ QUE L'ÉLÈVE A OUVERTES, et jusqu'à quand. Voir
    // core/verrou.js — la clé n'ouvre pas pour toujours.
    get verrousOuverts() { return memo('verrous', () => computeVerrousOuverts(journal.all())); },
    get exploits() { return memo('exploits', () => computeExploits(journal.all())); },

    // --- Cycle de vie -------------------------------------------------------

    async load() {
        const { profileId, deviceId } = await initIdentity();
        profileStore = new LocalStore(namespaceFor(profileId));

        await journal.load(profileStore, { profileId, deviceId });

        // Migration unique de l'ancien stockage global.
        const alreadyMigrated = await profileStore.get('migratedFrom');
        if (!alreadyMigrated) {
            const { hasLegacyData, buildMigrationEvents } = await import('./migrate.js');
            if (await hasLegacyData()) {
                const { events, content } = await buildMigrationEvents(profileId, deviceId);
                journal.merge(events.map(e => ({ ...e, synced: false })));
                if (content.teacherPaths.length) await profileStore.set('teacherPaths', content.teacherPaths);
                if (content.teacherFolders.length) await profileStore.set('teacherFolders', content.teacherFolders);
                if (content.selectedNiveaux.length) await profileStore.set('selectedNiveaux', content.selectedNiveaux);
                console.info(`[migration] ${events.length} événements repris depuis l'ancien stockage.`);
            }
            await profileStore.set('migratedFrom', { at: Date.now(), version: 1 });
        }

        this.teacherPaths = (await profileStore.get('teacherPaths', [])) || [];
        this.teacherFolders = (await profileStore.get('teacherFolders', [])) || [];
        this.selectedNiveaux = (await profileStore.get('selectedNiveaux', [])) || [];
        this.catalogFilter = (await profileStore.get('catalogFilter', 'tout')) || 'tout';
        this.mesExercices = (await profileStore.get('mesExercices', [])) || [];
        this.stylePoint = (await profileStore.get('stylePoint', 'croix')) || 'croix';
        appliquerStylePoint(this.stylePoint);
        // `poserSigneFois` BORNE ELLE-MÊME ce qu'on lui donne : la valeur vient
        // d'un stockage qu'un navigateur peut rendre dans n'importe quel état,
        // et elle rend l'identifiant qu'elle a vraiment retenu.
        this.signeFois = poserSigneFois(
            await profileStore.get('signeFois', SIGNE_PAR_DEFAUT));

        journal.compact();
        invalidate();
        this._announce();
    },

    _announce() {
        ['score_updated', 'badges_updated', 'errors_updated', 'attempts_updated',
            'teacherPaths_updated', 'teacherFolders_updated', 'time_updated',
            'studentPath_updated', 'mesExercices_updated'].forEach(evt => document.dispatchEvent(new CustomEvent(evt)));
    },

    getStore() {
        return profileStore;
    },

    /** Recharge tout après un changement de profil. */
    async switchProfile(profileId) {
        const { setActiveProfile } = await import('./profile.js');
        await journal.flush();
        if (!(await setActiveProfile(profileId))) return false;
        cache.clear();
        await this.load();
        return true;
    },

    // --- Écritures : tout passe par un événement ----------------------------

    /**
     * Enregistre une tentative. C'est LE point d'entrée de la progression :
     * score, carnet d'erreurs, maîtrise et notes en découlent tous.
     * @param {Object} a
     * @param {boolean} a.correct
     * @param {string} [a.skillId]
     * @param {number} [a.points]
     * @param {number} [a.attemptIndex] - 0 pour le premier essai sur l'item
     */
    recordAttempt(a) {
        const ctx = this.attemptContext || {};
        const identite = identifierLaQuestion(a, ctx);
        const exo = this.activeExo;
        const payload = {
            runId: ctx.runId || null,
            stepId: ctx.stepId || null,
            exerciseId: a.exerciseId || ctx.exerciseId || (exo ? exo.id : null),
            exerciseTitle: a.exerciseTitle || ctx.exerciseTitle || (exo ? exo.title : ''),
            generatorId: a.generatorId || ctx.generatorId || null,
            activityId: a.activityId || ctx.activityId || null,
            skillId: a.skillId || ctx.skillId || null,
            itemSeed: identite.itemSeed,
            questionText: a.questionText !== undefined ? a.questionText : (ctx.questionText || ''),
            given: a.given,
            expected: a.expected !== undefined ? a.expected : ctx.expected,
            correct: !!a.correct,
            attemptIndex: identite.attemptIndex,
            msElapsed: a.msElapsed || (ctx.startedAt ? Date.now() - ctx.startedAt : 0),
            hintsUsed: a.hintsUsed || ctx.hintsUsed || 0,
            misconception: a.misconception || null,
            explanation: a.explanation || '',
            points: a.points || 0,
            // Une ÉTAPE d'une opération posée : elle compte aux statistiques
            // et au carnet, jamais au compteur de questions du parcours.
            partiel: !!a.partiel,
            // UNE RÉPONSE DÉFINITIVE : rendue sur une copie, elle clôt la question
            // quel que soit le nombre d'essais permis (voir `copie` dans
            // itemSession.submit). Sans ce drapeau, le meneur attendait un
            // second essai qui ne viendrait jamais, et l'étape ne finissait pas.
            definitif: !!a.definitif,
            // TROUVÉE PAR ÉLIMINATION — voir itemSession.submit. Absent
            // ailleurs, comme le thème.
            ...(a.parElimination ? { parElimination: true } : {}),
            // LA FORME VUE — voir itemSession.submit (remarque 153).
            ...(a.forme ? { forme: String(a.forme) } : {}),
            // SA PLACE DANS LA SÉRIE — [rang, total], voir itemSession.next.
            ...(Array.isArray(a.place) ? { place: a.place } : {}),
            // UNE ERREUR DE MÉMOIRE (une paire du Memory retournée à
            // l'aveugle) : au journal, mais ni au carnet, ni à la maîtrise, ni
            // à la note. Voir math_memory.js.
            ...(a.memoire ? { memoire: true } : {}),
            // Le thème d'une question d'automatismes — voir itemSession.submit.
            // Absent partout ailleurs : on ne l'écrit pas pour rien.
            ...(a.theme ? { theme: a.theme } : {}),
            ...(a.automatisme ? { automatisme: a.automatisme } : {}),
            // UNE QUESTION DE QCM DU PROFESSEUR : son QCM, son rang, ce qui a
            // été coché, et le crédit que le serveur a donné en corrigeant
            // (partiel ou négatif). Voir docs/qcm.md : la note du professeur
            // le rejuge sur la copie gardée au serveur.
            ...(a.qcm ? { qcm: a.qcm, credit: Number(a.credit) || 0 } : {})
        };
        journal.emit(EventTypes.ATTEMPT, payload);
        // Le chronomètre du contexte REPART à zéro.
        //
        // Les jeux autonomes — Nova, Tetris, le labyrinthe… — n'ont pas de
        // session d'items : ils appellent `recordAttempt` sans `msElapsed`, et
        // le repli ci-dessus mesurait le temps depuis le début de l'ÉTAPE. La
        // vingt-cinquième réponse d'une partie de dix minutes rapportait donc
        // dix minutes, et le bilan, qui additionne, affichait « 135 min » pour
        // une séance qui en avait duré douze. Chaque tentative doit rapporter
        // l'intervalle depuis la précédente.
        if (ctx && ctx.startedAt) ctx.startedAt = Date.now();
        invalidate();
        document.dispatchEvent(new CustomEvent('attempts_updated'));
        if (payload.points) document.dispatchEvent(new CustomEvent('score_updated'));
        if (!payload.correct) document.dispatchEvent(new CustomEvent('errors_updated'));

        // Le moteur de parcours suit la progression de l'étape en cours.
        const runner = this.activeSequenceRunner;
        if (runner) {
            if (typeof runner.onAttempt === 'function') runner.onAttempt(payload);
            else if (typeof runner.onGameAction === 'function') runner.onGameAction(payload.correct);
        }
        return payload;
    },

    /** Points hors question (récompense, migration). */
    addScore(points) {
        if (!points) return;
        journal.emit(EventTypes.BONUS, { points, reason: 'bonus' });
        invalidate();
        document.dispatchEvent(new CustomEvent('score_updated'));
    },

    addTime(exerciseId, seconds) {
        if (!seconds || seconds <= 0) return;
        journal.emit(EventTypes.TIME_SPENT, { exerciseId, seconds });
        invalidate();
        document.dispatchEvent(new CustomEvent('time_updated'));
    },

    grantBadge(badgeId) {
        if (this.badges[badgeId]) return;
        journal.emit(EventTypes.BADGE_GRANTED, { badgeId });
        invalidate();
        document.dispatchEvent(new CustomEvent('badges_updated'));
        document.dispatchEvent(new CustomEvent('badge_unlocked', { detail: badgeId }));
    },

    noteHintUsed() {
        if (this.attemptContext) {
            this.attemptContext.hintsUsed = (this.attemptContext.hintsUsed || 0) + 1;
        }
        journal.emit(EventTypes.HINT_USED, {
            runId: this.attemptContext ? this.attemptContext.runId : null,
            skillId: this.attemptContext ? this.attemptContext.skillId : null
        });
        invalidate();
    },

    async setSelectedNiveaux(niveaux) {
        this.selectedNiveaux = niveaux;
        if (profileStore) await profileStore.set('selectedNiveaux', niveaux);
    },

    async setCatalogFilter(filter) {
        this.catalogFilter = filter;
        if (profileStore) await profileStore.set('catalogFilter', filter);
    },

    // --- Les exercices personnels de l'élève --------------------------------
    //
    // Trois écritures, toutes passant par le noyau `core/mesExercices.js` :
    // la règle (pas de doublon, on garde le meilleur score) s'y trouve et s'y
    // teste, ici on ne fait que ranger.

    async ajouterExercicePerso(entree) {
        if (!entree) return this.mesExercices;
        const { ajouter } = await import('./mesExercices.js');
        this.mesExercices = ajouter(this.mesExercices, { ...entree, cree: Date.now() });
        await this._rangerMesExercices();
        return this.mesExercices;
    },

    async retirerExercicePerso(id) {
        const { retirer } = await import('./mesExercices.js');
        this.mesExercices = retirer(this.mesExercices, id);
        await this._rangerMesExercices();
        return this.mesExercices;
    },

    async noterExercicePerso(id, taux) {
        const { noterResultat } = await import('./mesExercices.js');
        this.mesExercices = noterResultat(this.mesExercices, id, taux);
        await this._rangerMesExercices();
        return this.mesExercices;
    },

    async _rangerMesExercices() {
        if (profileStore) await profileStore.set('mesExercices', this.mesExercices);
        document.dispatchEvent(new CustomEvent('mesExercices_updated'));
    },
    async setStylePoint(style) {
        this.stylePoint = STYLES_POINT.includes(style) ? style : 'croix';
        appliquerStylePoint(this.stylePoint);
        if (profileStore) await profileStore.set('stylePoint', this.stylePoint);
    },
    /**
     * CHANGER LA NOTATION DE LA MULTIPLICATION.
     *
     * ON ANNONCE LE CHANGEMENT, et c'est nécessaire : un exercice déjà à
     * l'écran a écrit son énoncé avec l'ancien signe, et rien ne le lui
     * redemandera. Sans cet avis, le professeur changerait le réglage et ne
     * verrait rien bouger avant la question suivante — donc croirait que le
     * bouton ne marche pas.
     */
    async setSigneFois(id) {
        this.signeFois = poserSigneFois(id);
        if (profileStore) await profileStore.set('signeFois', this.signeFois);
        if (typeof document !== 'undefined') {
            document.dispatchEvent(new CustomEvent('signe_fois_change',
                { detail: this.signeFois }));
        }
    },

    // --- Parcours assigné ---------------------------------------------------

    setStudentPath(steps, meta = {}) {
        const pathId = meta.pathId || 'path_' + Date.now();
        journal.emit(EventTypes.PATH_ASSIGNED, {
            pathId,
            name: meta.name || 'Parcours assigné',
            code: meta.code || null,
            policy: meta.policy || null,
            // DE QUELLE SÉANCE IMPOSÉE CELA VIENT, quand cela vient d'une.
            //
            // L'identifiant STABLE du serveur (`paths.id`), à côté de
            // `pathId` qui est l'empreinte du contenu. Les deux sont
            // nécessaires et ne disent pas la même chose : l'un répond « est-ce
            // le même travail ? » — c'est lui qui regroupe les bilans —,
            // l'autre « est-ce la même séance ? ». Le professeur qui retouche
            // une option change le premier sans changer le second, et c'est
            // tout le sujet : voir `fautIlOuvrir` dans ui/leMoment.js.
            //
            // IL PART AU JOURNAL, donc il survit au rechargement de la page.
            seanceId: meta.seanceId || null,
            steps: steps.map((s, i) => ({ ...s, stepId: s.stepId || `${pathId}_s${i}` }))
        });
        invalidate();
        document.dispatchEvent(new CustomEvent('studentPath_updated'));
    },

    /**
     * REFAIRE SA SÉANCE DEPUIS LE DÉBUT — sur décision de l'élève.
     *
     * RÉMY, après l'essai sur tablette : « Quand on rescanne à nouveau, si le
     * parcours est identique au précédent, l'élève choisit ou non de redémarrer
     * à zéro. »
     *
     * UNE LIGNE DE PLUS, PAS UNE DE MOINS : voir `EventTypes.PATH_RESET` et
     * `computeAssignedPath`, qui ne compte plus comme faites les étapes
     * refermées AVANT cette ligne. Le travail du premier passage reste au
     * journal, donc dans le bilan du professeur — c'est la différence avec la
     * remise à zéro qu'il ordonne lui-même.
     */
    recommencerLeParcours(pathId) {
        if (!pathId) return;
        journal.emit(EventTypes.PATH_RESET, { pathId });
        invalidate();
        document.dispatchEvent(new CustomEvent('studentPath_updated'));
    },

    /**
     * L'ÉLÈVE VIENT DE DONNER LA BONNE CLÉ.
     *
     * On écrit au journal, et non dans un réglage : l'ouverture se synchronise
     * alors toute seule entre les appareils, et le professeur voit à quelle
     * heure sa clé a servi — ce qui est précisément ce qu'on veut savoir d'une
     * interrogation.
     */
    ouvrirVerrou(sel, jusqua) {
        if (!sel) return;
        journal.emit(EventTypes.VERROU_OUVERT, { sel, jusqua: jusqua === undefined ? null : jusqua });
        invalidate();
        document.dispatchEvent(new CustomEvent('studentPath_updated'));
    },

    markStudentPathStepCompleted(stepId, extra = {}) {
        const path = this.studentPath;
        if (!path || (path.completed || []).includes(stepId)) return;
        journal.emit(EventTypes.STEP_COMPLETED, { pathId: path.pathId, stepId, ...extra });
        // ON ANNONCE L'ÉTAPE QU'ON VIENT D'OUVRIR : la carte s'en servira pour
        // montrer la route se tracer au lieu de l'afficher déjà tracée (voir
        // ui/ouverture.js). Un ÉVÉNEMENT et non un appel : le noyau ne connaît
        // pas l'interface, et n'a pas à savoir qu'il existe une carte.
        // L'ordre compte — l'annonce précède `studentPath_updated`, qui
        // provoque le redessin.
        document.dispatchEvent(new CustomEvent('path_step_opened', { detail: stepId }));
        invalidate();
        document.dispatchEvent(new CustomEvent('studentPath_updated'));
    },

    // --- Carnet d'erreurs ---------------------------------------------------

    markErrorCorrected(errorKey) {
        journal.emit(EventTypes.ERROR_RESOLVED, { errorKey });
        invalidate();
        document.dispatchEvent(new CustomEvent('errors_updated'));
        document.dispatchEvent(new CustomEvent('error_corrected', { detail: errorKey }));
    },

    removeError(errorKey) {
        journal.emit(EventTypes.ERROR_DISMISSED, { errorKey });
        invalidate();
        document.dispatchEvent(new CustomEvent('errors_updated'));
    },

    saveErrors() { /* conservé pour compatibilité : plus rien à sauvegarder */ },

    // --- Compatibilité avec les moteurs de jeu historiques ------------------

    showFeedback(msg, isError = true) {
        document.dispatchEvent(new CustomEvent('game_feedback', { detail: { msg, isError } }));
    },

    /**
     * Ancien point d'entrée « bonne réponse ». Ne fait plus de DOM : l'effet
     * visuel est rendu par js/ui/gameFeedbackUI.js, seul responsable de l'UI.
     */
    celebrate(element, points = 10, concept = null) {
        const skillId = conceptToSkill(concept);
        this.recordAttempt({ correct: true, points, skillId, given: undefined });
        document.dispatchEvent(new CustomEvent('game_feedback', {
            detail: { kind: 'success', points, element }
        }));
    },

    /** Ancien point d'entrée « mauvaise réponse ». */
    logError(exo, questionData, userAnswer) {
        const qd = questionData || {};
        this.recordAttempt({
            correct: false,
            exerciseId: exo ? exo.id : undefined,
            exerciseTitle: exo ? exo.title : undefined,
            skillId: deriveSkillFromLegacy(qd),
            questionText: qd.questionText,
            given: qd.input !== undefined ? qd.input : userAnswer,
            expected: qd.expected,
            explanation: qd.customMessage || '',
            misconception: qd.misconception || null
        });
    },

    /** Ancien point d'entrée statistiques. */
    logAttempt(correct, concept = null) {
        this.recordAttempt({ correct, skillId: conceptToSkill(concept) });
    },

    // --- Contenu professeur -------------------------------------------------
    // Les parcours et dossiers ne sont pas de la progression : ce sont des
    // documents éditables. Ils restent stockés tels quels (namespacés par
    // profil), et non dans le journal.

    saveTeacherPath(name, pathData, folderId = 'root') {
        const newPath = {
            // L'HORLOGE SEULE NE SUFFIT PAS À FAIRE UN IDENTIFIANT.
            //
            // MESURÉ (`tools/gestionParcours.mjs`) : trois parcours enregistrés
            // d'affilée reçoivent le MÊME `path_<ms>`, et la bibliothèque en
            // affiche trois fois le dernier. Ce n'est pas un cas de laboratoire
            // — `generateSampleData` enregistre « Parcours découverte » puis
            // « Tout sur papier » coup sur coup, et tout code qui pose deux
            // parcours à la suite tombe dedans.
            //
            // ET CE SERAIT PIRE AU SERVEUR : `/teacher/paths` fait un
            // `ON CONFLICT(id) DO UPDATE`. Deux parcours de même identifiant,
            // c'est le second qui ÉCRASE le premier, sans un mot.
            //
            // `shortId` est déjà ce qui sert à `currentPath` seize lignes plus
            // haut ; l'horloge reste devant pour que les identifiants gardent
            // leur ordre naturel, ce qui aide à lire une base à la main.
            id: 'path_' + Date.now() + '_' + shortId(4),
            name,
            data: pathData,
            folderId,
            timestamp: Date.now()
        };
        this.teacherPaths.unshift(newPath);
        this.saveTeacherPaths();
        return newPath;
    },

    /**
     * LE NOM EST ÉCRIT À DEUX ENDROITS, ET LES DEUX DOIVENT SUIVRE.
     *
     * Une entrée porte `name` — ce que montre l'explorateur — et son parcours
     * porte `data.name`, la même chose à l'intérieur. Renommer n'écrivait que
     * le premier.
     *
     * MESURÉ : on renomme « Gamma » en « Gamma renommé » dans le tiroir, on le
     * rouvre, il s'appelle de nouveau « Gamma » — et cette fois pour de bon,
     * car la sauvegarde automatique recopie alors l'ancien nom dans l'entrée.
     * La cause tient en une ligne de `normalizePath`, qui répand `...raw` : le
     * nom rangé DANS le parcours l'emporte sur celui qu'on lui passe. C'est
     * cohérent — le parcours sait comment il s'appelle —, à condition que
     * personne ne renomme l'entrée sans le lui dire.
     *
     * On le lui dit donc ici, au seul endroit par où passe un renommage.
     */
    updateTeacherPath(id, name, pathData, { garderLaDate = false } = {}) {
        const p = this.teacherPaths.find(x => x.id === id);
        if (!p) return;
        // CE QU'IL S'APPELAIT AVANT, retenu avant de l'écraser : c'est la seule
        // chose qui permette, plus loin, de reconnaître les séances qui
        // portaient CE nom-là et de les faire suivre. Sans lui, on ne saurait
        // renommer que ce qui s'appelle déjà comme la cible.
        const ancienNom = p.name;
        if (name) p.name = name;
        if (pathData) p.data = pathData;
        if (name && p.data && typeof p.data === 'object' && !Array.isArray(p.data)) {
            p.data.name = name;
        }
        // UNE MISE À JOUR QUE LE LOGICIEL SE FAIT À LUI-MÊME NE DATE RIEN
        // (remarque 226) : « Tout sur papier », recalculé à chaque démarrage,
        // passait devant tout ce que le professeur avait vraiment modifié.
        if (!garderLaDate) p.timestamp = Date.now();
        this.saveTeacherPaths(name && name !== ancienNom
            ? { renomme: { id, ancienNom, nouveauNom: name } } : null);
    },

    moveTeacherPath(pathId, folderId) {
        const p = this.teacherPaths.find(x => x.id === pathId);
        if (!p) return;
        p.folderId = folderId;
        p.timestamp = Date.now();
        this.saveTeacherPaths();
    },

    removeTeacherPath(id) {
        this.teacherPaths = this.teacherPaths.filter(p => p.id !== id);
        this.saveTeacherPaths();
    },

    /**
     * @param {object|null} detail ce qui a changé, quand on le sait. Seul le
     *   renommage le dit : c'est le seul changement qui doive se propager
     *   ailleurs qu'à la bibliothèque — voir `suivreLeRenommage` dans
     *   `core/seances.js`. Les autres retouches restent muettes, et leurs
     *   lecteurs se contentent de redessiner.
     */
    saveTeacherPaths(detail = null) {
        if (profileStore) profileStore.set('teacherPaths', this.teacherPaths);
        document.dispatchEvent(detail
            ? new CustomEvent('teacherPaths_updated', { detail })
            : new CustomEvent('teacherPaths_updated'));
    },

    addTeacherFolder(name) {
        // MÊME RAISON QUE POUR LES PARCOURS, et le même piège : deux dossiers
        // créés dans la même milliseconde n'en feraient qu'un.
        const folder = { id: 'folder_' + Date.now() + '_' + shortId(4), name, timestamp: Date.now() };
        this.teacherFolders.push(folder);
        this.saveTeacherFolders();
        return folder;
    },

    renameTeacherFolder(id, name) {
        const f = this.teacherFolders.find(x => x.id === id);
        if (!f) return;
        f.name = name;
        f.timestamp = Date.now();
        this.saveTeacherFolders();
    },

    /**
     * REPLIER UN DOSSIER, ET S'EN SOUVENIR.
     *
     * Rémy : « on pourrait replier des répertoires ? ». Un dossier de
     * cinquante parcours pousse tout le reste hors de l'écran ; replié, il
     * tient sur une ligne et dit combien il garde.
     *
     * ON LE RANGE SUR LE DOSSIER LUI-MÊME, et pas dans un réglage à part.
     * C'est discutable — un pli est une vue, pas une donnée, et le replier sur
     * le téléphone le repliera sur l'ordinateur. On l'assume : les dossiers
     * voyagent déjà d'un appareil à l'autre par `saveTeacherFolders`, et un
     * second stockage à synchroniser pour un booléen coûterait plus cher que
     * ce qu'il éviterait.
     */
    setFolderReplie(id, replie) {
        const f = this.teacherFolders.find(x => x.id === id);
        if (!f || !!f.replie === !!replie) return;
        f.replie = !!replie;
        // ON NE TOUCHE PAS À `timestamp` : replier un dossier n'est pas le
        // modifier, et l'explorateur trie sur cette date. Un dossier qu'on
        // ouvre pour regarder ne doit pas remonter en tête comme s'il avait
        // été travaillé.
        this.saveTeacherFolders();
    },

    removeTeacherFolder(id) {
        this.teacherFolders = this.teacherFolders.filter(f => f.id !== id);
        this.teacherPaths.forEach(p => { if (p.folderId === id) p.folderId = 'root'; });
        this.saveTeacherFolders();
        this.saveTeacherPaths();
    },

    /**
     * @param {object} [o]
     * @param {boolean} [o.monter] — `false` quand c'est le SERVEUR qui vient de
     *   nous donner ces dossiers. Sans ce frein, redescendre la bibliothèque
     *   déclencherait la montée des mêmes dossiers deux secondes plus tard :
     *   un aller-retour par démarrage, pour rien.
     */
    saveTeacherFolders(o = {}) {
        if (profileStore) profileStore.set('teacherFolders', this.teacherFolders);
        if (o.monter === false) {
            document.dispatchEvent(new CustomEvent('teacherFolders_recus'));
            return;
        }
        document.dispatchEvent(new CustomEvent('teacherFolders_updated'));
    }
};

// Exposé pour le débogage en console ; aucun code applicatif ne doit s'en servir.
if (typeof window !== 'undefined') {
    window.__atoutmath = { state, journal, errorKeyOf, getActiveProfileId, getDeviceId };
}
