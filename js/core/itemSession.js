// ItemSession : le runtime qui relie un générateur, une politique pédagogique
// et l'enregistrement de la progression.
//
// C'est l'unique interface que voient les activités (les « jeux »). Une
// activité ne génère jamais de question, ne décide jamais si une réponse est
// juste, n'écrit jamais dans le journal : elle appelle `next()`, affiche
// l'item, et transmet la réponse à `submit()`. Tout le reste — nombre d'essais
// autorisés, aides, points, diagnostic, traçabilité — est ici, donc identique
// dans tous les jeux.

import { makeRng, randomSeed } from './ids.js';
import { enonceCourt, evaluate, hintAt, schemaAt, toChoices } from './items.js';
import { state } from './state.js';
import { getWeakTables } from './stats.js';
import { defaultPolicy } from './policy.js';
import { etatDepart, apresReponse, escalierParMarche, etatDeMarche, filetAuRang } from './aide.js';
import { zoneDeMarche } from './progression.js';
import { laMemeBetiseQuAvant, noterUneQuestion } from './memoireCourte.js';
import { reponseLisibleDe, valeurLisible } from './reponseLisible.js';

// COMBIEN DE FOIS ON RETIRE AVANT D'ACCEPTER UNE QUESTION DÉJÀ POSÉE.
//
// Douze, et pas « jusqu'à en trouver une neuve » : un exercice réglé sur
// quatre questions possibles doit pouvoir en poser dix. On retire, on ne
// cherche pas — au pire l'élève revoit une question, ce qui est l'état
// d'avant et non une panne.
const TIRAGES_MAX = 12;

/** Les tirages de plus, quand tous les autres sont retombés sur la question d'avant. */
const TIRAGES_SECOURS = 20;

/**
 * UNE PROMESSE QUI NE SE RÉSOUT JAMAIS, et c'est exactement ce qu'on veut.
 *
 * Les activités enchaînent sur `result.dismissed` : « quand l'élève a fermé le
 * retour, question suivante ». Quand il n'y a PAS de question suivante, la
 * réponse honnête n'est pas « tout de suite » ni « dans une seconde » : c'est
 * « jamais ». Une promesse en suspens le dit sans qu'aucune activité ait à
 * connaître la règle.
 *
 * Elle n'est retenue par personne d'autre que l'activité qui l'attend, et le
 * meneur détruit celle-ci une seconde et demie plus tard : le ramasse-miettes
 * emporte l'ensemble. On ne laisse pas un minuteur derrière soi.
 */
const sansSuite = () => new Promise(() => { /* volontairement sans issue */ });

export class ItemSession {
    /**
     * @param {Object} cfg
     * @param {Object} cfg.generator   - définition issue du registre
     * @param {Object} cfg.params      - paramètres de l'exercice
     * @param {Object} [cfg.policy]    - politique pédagogique (voir policy.js)
     * @param {Object} [cfg.exercise]  - descripteur du catalogue
     * @param {string} [cfg.runId]
     * @param {string} [cfg.stepId]
     * @param {boolean} [cfg.isDemo]
     * @param {boolean} [cfg.sansTrace] - essai du professeur : rien au journal
     * @param {boolean} [cfg.frozen]  - aperçu immobile : la question est dessinée, rien ne se joue
     * @param {number} [cfg.nbItems]   - nombre de questions prévu pour l'étape
     * @param {string} [cfg.forceSeed] - rejoue exactement une question passée
     * @param {'choice'|'numeric'|'point'} [cfg.preferredKind] - genre attendu par l'activité
     */
    constructor(cfg) {
        this.generator = cfg.generator;
        this.params = cfg.params || {};
        this.policy = { ...defaultPolicy(), ...(cfg.policy || {}) };
        this.exercise = cfg.exercise || null;
        this.runId = cfg.runId || null;
        this.stepId = cfg.stepId || null;
        this.isDemo = !!cfg.isDemo;
        // SANS TRACE : la session se joue normalement — on répond, on gagne des
        // points à l'écran, la correction s'affiche —, mais RIEN n'est écrit au
        // journal. C'est le mode d'essai du professeur, et ce n'est pas
        // `isDemo`, qui rend en plus la main au robot et gèle la saisie : un
        // essai se joue à la main, c'est tout son intérêt.
        this.sansTrace = !!cfg.sansTrace;
        // Une vignette de catalogue montre une question, pas une animation :
        // 45 démonstrations lancées en même temps rameraient sur une tablette.
        this.frozen = !!cfg.frozen;
        this.forceSeed = cfg.forceSeed || null;
        // LE REJEU D'UNE QUESTION TIRÉE AILLEURS — l'épreuve d'automatismes :
        // elle a été tirée au rang `index` d'une série de `total`, et non au
        // rang 0. Avec la graine seule, un exercice à progression reposait une
        // autre marche, donc une autre question. Ne vaut que pour la question
        // à graine imposée, comme `forceSeed`.
        this.rejeu = (cfg.rejeu && this.forceSeed) ? cfg.rejeu : null;
        // ET LA QUESTION « SEMBLABLE » QUI SUIT RESTE SUR LA MÊME MARCHE
        // (`suite`, remarque 253) : l'élève a raté la marche 6, on ne lui
        // repose pas une question de la 1.
        this.placeFixe = (this.rejeu && this.rejeu.suite) ? this.rejeu : null;
        this.preferredKind = cfg.preferredKind || null;
        // Le nombre de questions prévu pour l'étape, quand on le connaît. La
        // session ne l'utilise pas elle-même — c'est le Runner qui arrête —,
        // mais une activité qui change de forme en cours de route en a besoin.
        this.nbItems = Number(cfg.nbItems) || null;
        // OÙ L'ON ENTRE DANS LA SÉRIE — presque toujours à la première
        // question, donc zéro.
        //
        // RÉMY, DEVANT L'ONGLET « APERÇU » DU PANNEAU DE RÉGLAGES : « quand on
        // fait l'aperçu avec les réglages, on reste toujours sur des questions
        // du type x² − 36 ». Mesuré : dix clics sur « Question suivante », dix
        // fois le PREMIER barreau, sur « Factoriser » comme sur « Développer ».
        // L'aperçu ne rejoue pas la question suivante, il remonte une SESSION
        // NEUVE — donc `history` est vide, donc `index` vaut zéro, donc un
        // générateur à progression repose éternellement sa première marche.
        // Les nombres changeaient (x² − 64, x² − 49), le barreau jamais : le
        // professeur ne pouvait pas voir ce qu'il venait de cocher.
        this.depuis = Math.max(0, Math.round(Number(cfg.depuis)) || 0);

        this.item = null;
        this.attemptIndex = 0;
        this.hintIndex = 0;
        this.eliminated = new Set();
        this.answered = 0;
        this.correctCount = 0;
        this.locked = false;
        // Graines des questions déjà posées, dans l'ordre : permet de revenir
        // en arrière et de rejouer une question à l'identique.
        this.history = [];
        // LES QUESTIONS DÉJÀ POSÉES, telles que l'élève les lit — voir
        // `clefDeQuestion` et `next()`.
        this.dejaPosees = new Set();
        // ET LA GRAINE QUI A DONNÉ CHACUNE (remarque 110) : quand tout a été
        // posé et que les retirages retombent tous sur la question d'avant, on
        // reprend la graine d'une AUTRE question déjà vue au lieu d'espérer.
        this.grainesParClef = new Map();
        // LES TIRAGES DE SECOURS, UNE SEULE FOIS EN VAIN : un exercice qui
        // n'a qu'UNE question possible les paierait à chaque question, pour
        // rien (65 tirages pour trois questions, mesuré par l'épreuve « ON
        // RETIRE UN NOMBRE BORNÉ DE FOIS »).
        this._secoursVain = false;
        // Par défaut, deux questions sont la même quand leur ÉNONCÉ est le
        // même. Une activité qui ne montre qu'une partie de l'item redéfinit
        // cette clef.
        // UN GÉNÉRATEUR PEUT DIRE SA CLEF (`meta.clef`) quand l'énoncé ne dit pas
        // tout : « Quel est ce solide ? » est le même pour tous les dessins du
        // Nom des Solides, qui ne se reconnaissent qu'à leur figure. Sans elle,
        // chaque dessin passait pour une question déjà posée.
        //
        // ET L'ÉNONCÉ SEUL NE SUFFIT PAS : 27 exercices posent TOUTES leurs
        // questions sous le même texte (« Quelle fraction est marquée par la
        // croix rouge ? », « Quelle affirmation est vraie ? »). Toute question y
        // passait pour déjà posée, les douze retirages échouaient, et le hasard
        // décidait seul : la même graduation revenait deux fois de suite 27
        // fois sur 400 (balayage de décembre, ligne B11). La clef par défaut
        // est donc l'énoncé ET la bonne réponse telle qu'on la lit.
        this._clef = (it) => {
            if (!it) return '';
            if (it.meta && it.meta.clef) return it.meta.clef;
            const texte = (it.prompt && it.prompt.text) || '';
            if (!texte) return '';
            const lu = reponseLisibleDe(it);
            return `${texte}|${lu != null ? lu : String(it.answer ?? '')}`;
        };
        // L'ESCALIER DE L'AIDE VIT SUR LA SESSION, pas sur l'activité.
        //
        // Il doit survivre au passage du QCM au pavé numérique — c'est même
        // tout l'intérêt : un élève qui bute deux fois en tapant doit pouvoir
        // récupérer ses propositions. Posé dans l'activité, l'état serait perdu
        // au moment précis où il sert. Mis à jour ici, il vaut pour toutes les
        // activités sans qu'aucune ait à y penser.
        this.escalier = etatDepart();
        // Posé par le meneur quand le quota de questions est atteint : voir
        // `next()`. Tant qu'il est faux, la session sert normalement.
        this.termine = false;
        this._listeners = { item: [], reponse: [], result: [], finish: [] };
    }

    on(event, fn) {
        if (this._listeners[event]) this._listeners[event].push(fn);
        return this;
    }

    _fire(event, payload) {
        (this._listeners[event] || []).forEach(fn => {
            try { fn(payload); } catch (e) { console.error('[session]', event, e); }
        });
    }

    /**
     * Revient à la question précédente. Les graines sont conservées, donc la
     * question est régénérée à l'identique — c'est ce qui permet au professeur
     * de revenir en arrière pendant un test.
     * @returns {boolean} false s'il n'y a pas de question antérieure
     */
    rewind() {
        if (this.history.length < 2) return false;
        this.history.pop();                    // la question courante
        this.forceSeed = this.history.pop();   // celle d'avant, rejouée telle quelle
        return true;
    }

    /** Génère (ou régénère) la question suivante. */
    next() {
        // LA SÉRIE EST FINIE : ON NE POSE PLUS RIEN.
        //
        // Rémy : « au bout de 10 questions, s'il y en avait 10, il ne faut pas
        // en relancer une ». C'est exactement ce qui arrivait. Le meneur
        // programmait la conclusion 1,5 s après la dernière réponse, et
        // l'activité, elle, enchaînait dès que l'élève fermait la correction :
        // une onzième question s'affichait dans l'intervalle, et si elle était
        // répondue assez vite, le bilan comptait onze questions sur dix.
        //
        // Le garde-fou est ici plutôt que dans les vingt-huit activités qui
        // appellent `next()` : rien de neuf n'est tiré, et `locked` n'étant pas
        // relâché, rien ne peut plus être enregistré.
        //
        // IL EMPÊCHE DE TIRER, PAS DE REDESSINER — et c'est la moitié qui
        // manquait. Une activité qui reçoit le même item le repeint quand même,
        // donc vidé : voir « LA DERNIÈRE QUESTION NE PASSE LA MAIN À PERSONNE »
        // dans `submit()`, où l'on coupe l'enchaînement lui-même. Les deux
        // ensemble tiennent la promesse d'origine : le temps que la conclusion
        // arrive, l'écran montre la dernière question et sa correction.
        if (this.termine) return this.item;

        // ── ON NE REPOSE PAS LA MÊME QUESTION ──────────────────────────────
        //
        // RÉMY, sur la Table de Pythagore : « essaie d'eviter les mêmes
        // questions ».
        //
        // MESURÉ AVANT DE CORRIGER (`tools/repetitionsDUneSerie.mjs`, 2 000
        // séries de vingt questions tirées comme la session les tire) :
        // 4,57 questions déjà posées par série en moyenne, au moins une dans
        // 99,8 % des séries, et jusqu'à dix sur vingt dans la pire. Une série
        // telle qu'elle tombait : 12 18 32 12 12 40 5 81 28 64 6 42 90 14 10
        // 10 56 40 90 24 — trois douze, deux dix, deux quarante, deux
        // quatre-vingt-dix.
        //
        // LE TIRAGE ÉTAIT SANS MÉMOIRE, et c'est toute l'explication : chaque
        // question partait d'une graine neuve, sans jamais regarder celles
        // d'avant. Avec quatre-vingt-dix couples possibles et vingt tirages,
        // la coïncidence n'est pas une malchance, c'est la règle.
        //
        // LA CLEF EST CE QUE L'ÉLÈVE LIT, PAS CE QUE LE GÉNÉRATEUR PRODUIT.
        // Sur la Table de Pythagore, le générateur donne « 7 × 6 = ? » mais
        // l'écran ne montre que le RÉSULTAT : « Où se cache 42 dans la
        // table ? ». 7 × 6 et 6 × 7 sont donc deux items différents et une
        // seule et même question — dédoublonner les énoncés n'aurait rien
        // réglé là. L'activité déclare sa clef (voir `clefDeQuestion`) ; par
        // défaut, c'est l'énoncé.
        //
        // ET C'EST ICI, pas dans les vingt-huit activités qui appellent
        // `next()` — même raison que le garde-fou ci-dessus.
        const forcee = !!this.forceSeed;
        let seed = this.forceSeed || randomSeed();
        // LA GRAINE IMPOSÉE SERT ENCORE UNE FOIS : une question « semblable » à celle
        // qu'on a ratée doit savoir à laquelle ressembler (`graineAuRang`, plus bas).
        if (forcee) this.graineModele = this.forceSeed;
        this.forceSeed = null; // le rejeu ne vaut que pour la première question
        const rejeuPose = !!this.rejeu;
        // LE RANG SE CALCULE AVANT D'EMPILER. `history` ne contient pas encore
        // la question en cours : le rang vaut donc sa longueur, là où il valait
        // longueur − 1 quand on empilait d'abord. Un générateur à progression
        // en dépend, et douze tirages pour la même question doivent tous
        // porter le MÊME rang.
        const rang = this.depuis + this.history.length;
        // ── DES QUESTIONS QUI S'ENCHAÎNENT ─────────────────────────────────
        //
        // Un problème de brevet pose quatre questions sur LA MÊME histoire, avec
        // les MÊMES nombres. Or chaque question se tirait ici d'une graine neuve :
        // la deuxième aurait parlé d'une autre chambre. Un générateur peut donc
        // dire lui-même la graine de la question qui vient, en lisant celle
        // d'avant (`graineAuRang`, voir generators/problemesEnchaines.js).
        //
        // ELLE RESTE UNIQUE PAR QUESTION, et c'est le point à ne pas rater : la
        // graine est la CLEF d'une question dans le journal, la note et la reprise
        // (`api/lib/grading.php`). Quatre questions sous une seule graine se
        // compteraient pour une.
        const dictee = (!forcee && typeof this.generator.graineAuRang === 'function')
            ? this.generator.graineAuRang(this.params, {
                index: this.placeFixe ? this.placeFixe.index : rang,
                total: this.placeFixe ? this.placeFixe.total : (this.nbItems || null),
                precedentes: this.placeFixe ? [] : this.history.slice(),
                modele: this.placeFixe ? (this.graineModele || null) : null,
                neuve: randomSeed()
            })
            : null;
        if (dictee) seed = String(dictee);
        // LA MARCHE DE CETTE QUESTION, et l'escalier de l'aide qui y recommence
        // — remarque 146, voir `escalierParMarche` dans core/aide.js. À la
        // première question d'une marche assez longue, l'élève repart de deux
        // propositions, avec des seuils réglés sur la longueur de la marche.
        // Une question reposée (retour en arrière) ne remet rien à zéro.
        this.marche = this._marcheDuRang(rang + 1);
        // LA FORME QUE L'ÉLÈVE VA VOIR — remarque 153. L'activité la dit en
        // posant la question (`activities/choice.js`) ; on l'oublie ici, pour
        // qu'une activité qui ne la dit pas n'hérite pas de celle d'avant.
        this.formeVue = null;
        if (!forcee && escalierParMarche(this.params, this.marche) && this.marche.de === rang + 1) {
            this.escalier = etatDeMarche(this.marche.n);
        }
        // LE FILET DE « JE DÉFINIS » REPART DE LA FRISE À CHAQUE MARCHE —
        // remarque 152 : une notion nouvelle, et l'élève qui calait sur la
        // précédente retrouve ce que le professeur a écrit. Toute marche, même
        // courte : ici rien ne monte, on revient seulement à la frise.
        if (!forcee && this.marche && this.marche.de === rang + 1 && this.escalier && this.escalier.filet) {
            this.escalier = { ...this.escalier, filet: null };
        }
        let item = null;
        // SI TOUT A DÉJÀ ÉTÉ POSÉ, AU MOINS PAS LA MÊME DEUX FOIS DE SUITE. Un
        // petit exercice épuise ses questions avant la fin de la série : on
        // garde alors le premier tirage qui n'est pas la question d'avant,
        // plutôt que le douzième venu (ligne B11).
        let pasLaPrecedente = null;
        for (let tirage = 0; tirage < (forcee || dictee ? 1 : TIRAGES_MAX); tirage++) {
            if (tirage) seed = randomSeed();
            item = this._tirer(seed, rang, forcee ? this.rejeu : null);
            const clef = this._clefDe(item);
            // UNE GRAINE IMPOSÉE NE SE REDISCUTE PAS : c'est un retour en
            // arrière (`rewind`), ou la question que le professeur veut voir
            // telle que l'élève l'a eue sous les yeux. La reposer est le but.
            if (forcee || dictee || !clef || !this.dejaPosees.has(clef)) { pasLaPrecedente = null; break; }
            if (!pasLaPrecedente && clef !== this._derniereClef) pasLaPrecedente = { seed, item };
        }
        if (pasLaPrecedente) ({ seed, item } = pasLaPrecedente);
        // TOUS LES RETIRAGES SONT RETOMBÉS SUR LA QUESTION D'AVANT. À deux
        // questions possibles, cela arrivait une fois sur 4096 (2 puissance 12),
        // et l'épreuve B11 tombait au hasard une fois sur dix-sept (remarques
        // 109 et 110). On ne s'en remet plus au hasard :
        //   · d'abord une graine d'une AUTRE question déjà posée — c'est sûr dès
        //     qu'on en a vu deux ;
        //   · sinon, quelques tirages de plus (2 puissance 32 contre 1).
        if (!forcee && !dictee && item && this._clefDe(item) && this._clefDe(item) === this._derniereClef) {
            const autre = this._autreQueLaPrecedente(rang);
            if (autre) ({ seed, item } = autre);
        }
        // LA PLACE DE CETTE QUESTION DANS SA SÉRIE — remarque 253. Elle part
        // avec la réponse : c'est ce qui permet à « M'améliorer » de reposer LA
        // question ratée. Avec la graine seule, un exercice à marches la
        // retirait au rang 0, donc sur la première marche.
        const fixe = (forcee && this.rejeu) || this.placeFixe;
        this.place = fixe ? [fixe.index, fixe.total || null] : [rang, this.nbItems || null];
        if (rejeuPose) this.rejeu = null;
        this.history.push(seed);
        const clefPosee = this._clefDe(item);
        if (clefPosee) {
            this.dejaPosees.add(clefPosee);
            if (!this.grainesParClef.has(clefPosee)) this.grainesParClef.set(clefPosee, seed);
        }
        this._derniereClef = clefPosee;

        return this._finirItem(item);
    }

    /**
     * Ce qui, d'une question, ne doit pas se répéter — du point de vue de
     * l'élève. Par défaut l'énoncé ; une activité qui n'en montre qu'une
     * partie appelle ceci au montage pour dire laquelle.
     *
     * Rendre une clef vide revient à ne pas dédoublonner cette question-là.
     */
    clefDeQuestion(fn) {
        if (typeof fn === 'function') this._clef = fn;
        return this;
    }

    /**
     * La clef, et JAMAIS une exception : elle vient d'une activité, et une
     * question qui ne s'affiche pas coûte beaucoup plus cher qu'une question
     * répétée.
     */
    _clefDe(item) {
        if (!item) return '';
        try { return String(this._clef(item) ?? ''); } catch { return ''; }
    }

    /**
     * UN TIRAGE, ET RIEN D'AUTRE : pas d'historique, pas de contexte, pas
     * d'événement. On peut donc l'appeler douze fois sans rien salir — c'est
     * exactement ce que fait `next()` quand la question tombe déjà posée.
     */
    /** Une question qui n'est pas la précédente : une graine déjà vue, puis le hasard. Ou null. */
    _autreQueLaPrecedente(rang) {
        for (const [clef, graine] of this.grainesParClef) {
            if (clef === this._derniereClef) continue;
            const item = this._tirer(graine, rang);
            if (this._clefDe(item) !== this._derniereClef) return { seed: graine, item };
        }
        if (this._secoursVain) return null;
        for (let k = 0; k < TIRAGES_SECOURS; k++) {
            const seed = randomSeed();
            const item = this._tirer(seed, rang);
            if (this._clefDe(item) !== this._derniereClef) return { seed, item };
        }
        this._secoursVain = true;
        return null;
    }

    /**
     * La marche où tombe la question de rang `r` (à partir de 1), ou `null`.
     * Le réglage des marches se cherche là où le panneau le prend : le schéma
     * du catalogue, sinon celui du générateur.
     */
    _marcheDuRang(r) {
        if (this._reglageMarches === undefined) {
            const schema = (this.exercise && this.exercise.paramSchema)
                || (this.generator && this.generator.params) || [];
            this._reglageMarches = schema.find(p => p && p.type === 'marches') || null;
        }
        return this._reglageMarches
            ? zoneDeMarche(this._reglageMarches, this.params, r, this.nbItems)
            : null;
    }

    _tirer(seed, rang, rejeu = null) {
        const rng = makeRng(seed);
        let item = this.generator.generate(this.params, {
            rng,
            // Un rejeu se tire comme il l'a été : sans le biais des tables
            // faibles, qui changerait le tirage.
            weakTables: (this.policy.adaptive && !rejeu) ? getWeakTables() : [],
            difficulty: this.params.difficulty || null,
            // Rang de la question dans la série, à partir de 0.
            //
            // La plupart des générateurs tirent au sort et n'en ont que faire.
            // Mais un générateur qui porte une PROGRESSION — Le Chat Géomètre
            // enchaîne douze figures dans un ordre choisi — a besoin de savoir
            // où l'on en est, sinon il repose éternellement la première.
            // `history` contient déjà la graine de la question en cours, et
            // `depuis` dit à quel rang on est entré — voir le constructeur.
            index: (rejeu || this.placeFixe) ? (rejeu || this.placeFixe).index : rang,
            // ET COMBIEN IL Y EN AURA EN TOUT, quand on le sait.
            //
            // Rémy, sur le réglage des progressions : « le nombre de questions
            // dépend des marches ». C'était vrai, et à l'envers : un générateur
            // qui ne connaît que son rang ne peut que compter — deux questions,
            // je monte —, donc la longueur de l'exercice découlait du nombre de
            // marches. En lui donnant le TOTAL, les marches peuvent se le
            // partager, et c'est le professeur qui règle la longueur. Voir
            // core/progression.js.
            total: (rejeu || this.placeFixe) ? (rejeu || this.placeFixe).total : (this.nbItems || null),
            // Certains générateurs posent une question différente selon ce que
            // l'activité sait afficher (placer un point vs lire ses coordonnées).
            preferredKind: (rejeu && rejeu.preferredKind) || this.preferredKind,
            // C'EST LE ROBOT QUI JOUE, et un générateur peut vouloir le savoir.
            //
            // Rémy, sur les Fonctions : « Commence par des calculs d'images
            // pour le robot ». La démonstration n'est pas une partie : c'est le
            // moment où l'on montre CE QU'ON DEMANDE, à quelqu'un qui ne le
            // sait pas encore. Un exercice qui pose sept sortes de questions
            // tirées au sort ouvrait donc une fois sur sept sur la plus dure —
            // et le robot expliquait un antécédent à un élève qui n'avait pas
            // encore vu calculer une image.
            //
            // Le drapeau ne change rien à la partie de l'élève : c'est
            // exactement la même logique que `papier`, où le générateur sait
            // pour qui il écrit sans que l'écran en soit modifié.
            demo: this.isDemo
        });

        // Une activité qui ne sait afficher que des choix peut quand même
        // présenter un item numérique : on fabrique les propositions.
        if (this.preferredKind === 'choice' && item.answerKind !== 'choice') {
            item = toChoices(item, rng);
        }
        return item;
    }

    /** La question tirée devient la question posée : compteurs, contexte, avis. */
    _finirItem(item) {
        this.item = item;
        this.attemptIndex = 0;
        this.hintIndex = 0;
        // LE DIAGNOSTIC DE LA QUESTION, QUI N'EST PAS CELUI DU DERNIER ESSAI.
        //
        // Un élève se trompe, on lui dit pourquoi, il se reprend et trouve.
        // Au moment où la question se conclut, le verdict du dernier essai est
        // « juste » et ne porte AUCUN diagnostic — alors que la question, elle,
        // en a eu un. Sans cette mémoire d'une question, la mémoire courte
        // n'inscrirait que les questions jamais trouvées, et « c'est la même
        // chose qu'à la question d'avant » ne se dirait jamais à l'élève qui
        // se corrige — c'est-à-dire à celui qui écoute.
        //
        // `api/lib/blocages.php` fait exactement cela, et pour la même raison
        // (« LE DERNIER DIAGNOSTIC L'EMPORTE […] c'est celui qui décrit où
        // l'élève en est resté »). Les deux doivent coïncider : c'est sur ses
        // comptes que Rémy choisira le seuil.
        this.diagnosticDeLaQuestion = null;
        this.eliminated = new Set();
        this.locked = false;
        this.startedAt = Date.now();
        // Point de départ du prochain INTERVALLE. Chaque tentative rapporte le
        // temps écoulé depuis la précédente, pas depuis le début de la
        // question : sans cela, une question trouvée au troisième essai
        // comptait trois fois sa durée réelle dans le temps de séance.
        this.dernierEssaiAt = this.startedAt;

        // Contexte lu par state.recordAttempt (y compris pour les jeux
        // historiques qui appellent encore state.celebrate directement).
        state.attemptContext = {
            runId: this.runId,
            stepId: this.stepId,
            exerciseId: this.exercise ? this.exercise.id : null,
            exerciseTitle: this.exercise ? this.exercise.title : '',
            generatorId: this.generator.id,
            activityId: this.exercise ? this.exercise.activityId : null,
            skillId: item.skillId,
            itemSeed: item.seed,
            questionText: enonceCourt(item),
            expected: item.answer,
            startedAt: this.startedAt,
            hintsUsed: 0
        };

        this._fire('item', item);
        return item;
    }

    get current() {
        return this.item;
    }

    /** Nombre d'essais restants sur l'item courant. */
    get attemptsLeft() {
        return Math.max(0, this.policy.maxAttemptsPerItem - this.attemptIndex);
    }

    get hintsAvailable() {
        return this.policy.hints && this.item && this.hintIndex < (this.item.hints || []).length;
    }

    /**
     * Demande l'aide suivante. En mode évaluation, les aides sont désactivées
     * par la politique ; en entraînement elles sont gratuites mais tracées
     * (elles pèsent sur la note si la politique le prévoit).
     */
    hint() {
        if (!this.policy.hints || !this.item) return null;
        const h = hintAt(this.item, this.hintIndex);
        if (h === null) return null;
        // Le dessin de CET indice-ci, avant que l'index n'avance. L'écran le
        // pose sous le texte s'il y en a un (voir `wireHint`).
        this.schemaIndice = schemaAt(this.item, this.hintIndex);
        this.hintIndex++;
        if (!this.sansTrace) state.noteHintUsed();
        // L'indice reste affiché jusqu'à ce que l'élève le ferme : c'est un
        // texte à lire, pas une notification.
        this.lastFeedback = announce({ kind: 'hint', msg: h, schema: this.schemaIndice });
        return h;
    }

    /**
     * LES DEUX RÉPONSES EN FRANÇAIS, quand l'activité ne les a pas dites.
     * `null` quand on ne sait pas les dire toutes les deux : elles voyagent
     * ensemble ou pas du tout.
     */
    direParDefaut(given) {
        if (!this.item) return null;
        if (this.generator && typeof this.generator.lireUneReponse === 'function') return null;
        const donne = valeurLisible(this.item, given);
        const attendu = reponseLisibleDe(this.item);
        if (donne == null || attendu == null) return null;
        return { given: donne, expected: attendu };
    }

    /**
     * Soumet une réponse.
     *
     * ── CE QUI JUGE N'EST PAS TOUJOURS CE QUI SE LIT ───────────────────────
     *
     * RÉMY : « le carnet d'erreur code la figure ne veut rien dire ».
     *
     * Une activité qui juge une FIGURE compare des formes canoniques —
     * « 11223300/ABD » pour un codage. C'est ce qu'il faut pour trancher, et
     * c'est illisible : le carnet d'erreurs écrivait ces deux chaînes sous
     * « ta réponse » et « attendu », et la ligne ne disait rien à personne.
     *
     * `opts.dire` porte donc la version LISIBLE des deux, et c'est elle qui
     * part au journal. La forme canonique continue de juger ; elle n'avait
     * simplement rien à faire sous les yeux d'un élève.
     *
     * ON NE DEVINE PAS LA PHRASE ICI. Seule l'activité sait ce qu'elle a fait
     * comparer — un codage, un tracé, une grille —, et une traduction écrite
     * dans le noyau serait à refaire à chaque nouvelle activité.
     *
     * @param {*} given la réponse, dans la forme que l'item sait juger
     * @param {Object} [opts]
     * @param {string} [opts.misconception] le diagnostic calculé par l'activité
     * @param {{given:string, expected:string}} [opts.dire] les deux mêmes
     *   réponses, en français, pour le carnet et pour l'écran du professeur
     * @returns {{correct:boolean, expected:*, misconception:?string,
     *            explanation:string, revealed:boolean, done:boolean, attemptsLeft:number}}
     */
    submit(given, opts = {}) {
        if (!this.item || this.locked) {
            return { correct: false, ignored: true, done: false, attemptsLeft: this.attemptsLeft };
        }

        // LE VERDICT D'UN JUGE EXTÉRIEUR. Le QCM du professeur n'emporte pas sa
        // clé chez l'élève (Rémy, remarque 100 : « On reste connecté pas de
        // hors ligne ») : c'est le serveur qui corrige la copie, et l'activité
        // passe ici ce qu'il a dit. Personne d'autre ne s'en sert.
        const verdict = opts.verdict
            ? { correct: !!opts.verdict.correct, misconception: opts.verdict.misconception || null,
                explanation: opts.verdict.explanation || '' }
            : evaluate(this.item, given);
        // Diagnostic calculé par l'ACTIVITÉ.
        //
        // `evaluate` ne sait diagnostiquer que les items à propositions : il
        // lit le « pourquoi » attaché au distracteur choisi. Une activité qui
        // juge elle-même — le Chat Géomètre compare un tracé à une figure —
        // sait dire bien mieux ce qui ne va pas (« il te manque un côté »)
        // qu'une explication générique. Elle le passe ici.
        if (opts.misconception && !verdict.correct) verdict.misconception = opts.misconception;
        const isFirstTry = this.attemptIndex === 0;

        // Barème des points : plein tarif au premier essai, réduit ensuite,
        // et amputé si l'élève a demandé de l'aide.
        let points = 0;
        if (verdict.correct && !this.isDemo) {
            const base = this.policy.pointsPerItem;
            const retryFactor = isFirstTry ? 1 : Math.max(0.3, 1 - 0.35 * this.attemptIndex);
            const hintFactor = Math.max(0.3, 1 - this.policy.hintPenalty * this.hintIndex);
            points = Math.max(1, Math.round(base * retryFactor * hintFactor));
        }

        const maintenant = Date.now();
        const intervalle = maintenant - (this.dernierEssaiAt || this.startedAt);
        this.dernierEssaiAt = maintenant;

        // ET QUAND L'ACTIVITÉ N'A RIEN DIT, LES MOTS QUE L'ÉLÈVE A VUS.
        //
        // Ce n'est pas deviner la phrase à la place de l'activité : le libellé
        // d'une proposition EST ce qui était écrit sur le bouton, et « 8,01 »
        // est ce qu'on écrit au tableau. Sans cela, le bilan et le carnet
        // écrivaient « Ta réponse : faux1 — attendu : ok » et « attendu :
        // 8.01 » sous « Écris 801/100 avec une virgule » (balayage de
        // décembre, ligne A2, vu au navigateur). Un générateur qui relit lui-
        // même ses réponses (`lireUneReponse`, pour dessiner la correction au
        // carnet) garde ses formes canoniques : c'est lui qui les traduit.
        const dire = opts.dire || this.direParDefaut(given);

        // TROUVÉE PAR ÉLIMINATION : après une erreur, il ne restait qu'une
        // carte. Au premier palier, l'escalier n'en montre que deux ; un élève
        // qui cliquait au hasard validait donc l'étape — « Tout trouvé ! 4 sur
        // 4, dont 4 rattrapées », avec zéro bonne réponse du premier coup
        // (balayage de décembre, ligne B7). Rémy : « ok » pour que ce second
        // essai ne compte plus au seuil de l'étape. La réponse reste juste,
        // et dite juste : c'est seulement la PREUVE qui manque.
        const parElimination = !!verdict.correct && this.attemptIndex > 0 && opts.restantes === 1;

        if (!this.isDemo && !this.sansTrace) {
            state.recordAttempt({
                correct: verdict.correct,
                // LA PHRASE QUAND IL Y EN A UNE, la forme canonique sinon :
                // les deux champs voyagent ensemble ou pas du tout, sans quoi
                // le carnet comparerait une phrase à une chaîne de chiffres.
                given: dire ? dire.given : given,
                expected: dire ? dire.expected : this.item.answer,
                questionText: enonceCourt(this.item),
                skillId: this.item.skillId,
                itemSeed: this.item.seed,
                generatorId: this.generator.id,
                attemptIndex: this.attemptIndex,
                msElapsed: intervalle,
                hintsUsed: this.hintIndex,
                misconception: verdict.misconception,
                explanation: this.item.explanation,
                points,
                definitif: !!opts.copie,
                ...(parElimination ? { parElimination: true } : {}),
                // CE QUE L'ÉLÈVE AVAIT SOUS LES YEUX : « 2 », « 3 », « 4 »
                // propositions, ou « k » au clavier — remarque 153. Rémy veut
                // relire une séance sur la grille qui l'a réglée ; le serveur
                // gardait juste ou faux, pas la forme. Absente ailleurs.
                ...(this.formeVue ? { forme: String(this.formeVue) } : {}),
                ...(this.place ? { place: this.place } : {}),
                // LE THÈME D'UNE QUESTION D'AUTOMATISMES. Toutes portent le même
                // exercice, « Épreuve d'Automatismes » : sans le thème, le bilan
                // ne saurait pas dire que la classe tient les fractions et rate
                // les conversions — ce que Rémy veut lire d'une épreuve à l'autre.
                theme: (this.item.meta && this.item.meta.automatisme && this.item.meta.automatisme.theme) || null,
                // ET DE QUOI LA RETROUVER : le sujet (graine, niveau, rang) pour la
                // correction au tableau, l'exercice d'origine et son rejeu pour
                // « M'améliorer ».
                automatisme: (this.item.meta && this.item.meta.automatisme) ? (({ theme, rang, graine, niveau, exercice, rejeu, clef }) =>
                    ({ theme, rang, graine, niveau, exercice, rejeu, clef }))(this.item.meta.automatisme) : null,
                ...(opts.qcm ? { qcm: opts.qcm, credit: opts.credit } : {})
            });
        } else if (this.sansTrace && !this.isDemo) {
            // SANS TRACE NE VEUT PAS DIRE SANS COMPTE — remarque 254.
            //
            // C'est `state.recordAttempt` qui prévenait le meneur. Rien à
            // écrire au journal, donc rien d'appelé, donc rien de compté :
            // MESURÉ dans une boîte à jeux, un exercice de trois questions
            // restait à « 0 / 3 » après quatre bonnes réponses, ne finissait
            // jamais, et son meilleur score valait toujours zéro. On prévient
            // donc à part, ICI et pas après : le meneur pose `termine`, que la
            // fin de cette fonction lit.
            this._fire('reponse', {
                correct: verdict.correct, attemptIndex: this.attemptIndex,
                itemSeed: this.item.seed, definitif: !!opts.copie, parElimination,
                place: this.place || null
            });
        }

        this.answered++;
        if (verdict.correct) this.correctCount++;
        else {
            this.attemptIndex++;
            this.eliminated.add(String(given));
        }

        // EST-CE LA DEUXIÈME FOIS ? La question se pose AVANT d'inscrire celle
        // d'aujourd'hui, sans quoi elle se comparerait à elle-même.
        const memeBetise = !verdict.correct
            && laMemeBetiseQuAvant(verdict.misconception);
        if (verdict.misconception) this.diagnosticDeLaQuestion = verdict.misconception;

        // UNE COPIE RENDUE NE SE REPREND PAS. `copie` : la réponse vient d'une
        // feuille qu'on vient de rendre (l'épreuve d'automatismes) — un seul
        // essai, quel que soit le réglage, et rien ne s'annonce : la correction
        // de la copie entière s'affiche d'un coup, à la fin.
        const exhausted = !verdict.correct
            && (!!opts.copie || this.attemptIndex >= this.policy.maxAttemptsPerItem);
        const result = {
            ...verdict,
            points,
            attemptIndex: this.attemptIndex,
            attemptsLeft: this.attemptsLeft,
            revealed: exhausted,
            done: verdict.correct || exhausted,
            element: opts.element || null
        };

        // Retour didactique : le diagnostic prime sur l'explication générique.
        // `dismissed` est résolu quand l'élève a fermé le retour ; les
        // activités s'en servent pour enchaîner, au lieu d'un minuteur.
        let dismissed = Promise.resolve();
        if (!this.isDemo && !opts.copie) {
            if (verdict.correct) {
                dismissed = announce({ kind: 'success', points, element: opts.element });
            } else if (this.policy.showCorrection) {
                // EN INTERROGATION, TROIS RÉGIMES (voir CORRECTIONS dans
                // policy.js). « reponse » donne la bonne réponse et se tait :
                // l'élève ne repart pas avec son erreur, mais on ne lui fait
                // pas cours pendant qu'on le mesure. « robot » ajoute
                // l'explication — c'est le devoir formatif que Rémy décrit :
                // « si c'est en mode interrogation il faut une explication de
                // la part du robot ».
                //
                // ON NE DONNE PAS LA RÉPONSE TANT QU'IL LUI RESTE UN ESSAI.
                //
                // C'est le défaut que cet audit a trouvé, et il annulait à lui
                // seul tout le dispositif du second essai : au PREMIER échec,
                // l'élève recevait `item.explanation` — qui porte le calcul —
                // ou « La bonne réponse était : … ». Le deuxième essai n'était
                // plus un essai, c'était une recopie ; et le bouton « indice »,
                // juste à côté, n'avait plus rien à offrir.
                //
                // Tant qu'il reste un essai, on lui rend ce qui l'aide à
                // CHERCHER, dans cet ordre :
                //   · le diagnostic de son erreur, quand le correcteur en a
                //     posé un — « tu as oublié la retenue » nomme la faute sans
                //     livrer le résultat ;
                //   · à défaut, l'indice suivant, celui-là même qu'il aurait
                //     obtenu en cliquant sur « Un indice » ;
                //   · à défaut de tout, la seule phrase honnête : ce n'est pas
                //     ça, recommence.
                //
                // L'explication complète reste pour le moment où elle sert
                // vraiment : quand il n'a plus d'essai et repart avec sa
                // question — c'est `exhausted`, calculé quelques lignes plus
                // haut.
                const encore = !exhausted && this.attemptsLeft > 0;
                const prochainIndice = (encore && this.policy.hints && this.item)
                    ? hintAt(this.item, this.hintIndex) : null;
                let sec;
                if (!encore) {
                    // LA RÉPONSE QUE L'ÉLÈVE A PU VOIR, PAS SA FORME RANGÉE.
                    // « La bonne réponse était : ok » sortait dans 74
                    // exercices sur 309 — avec le réglage PAR DÉFAUT de
                    // l'interrogation (balayage de décembre, ligne A1) : le
                    // QCM de développement range « ok » derrière « 8x + 24 »,
                    // la fraction « 8|35 », le solide « prisme ». Quand la
                    // réponse ne se dit pas en mots (une grille, une figure),
                    // on ne la remplace pas par sa sérialisation.
                    const lisible = reponseLisibleDe(this.item);
                    sec = this.policy.correction === 'reponse'
                        ? (lisible ? `La bonne réponse était : ${lisible}` : 'Ce n\'est pas la bonne réponse.')
                        : (verdict.misconception || this.item.explanation);
                } else {
                    sec = verdict.misconception || prochainIndice
                        || 'Ce n\'est pas ça. Il te reste un essai.';
                }
                // LA MÊME BÊTISE DEUX FOIS DOIT S'ENTENDRE AUTREMENT.
                //
                // RÉMY : « parfois un élève bloque complètement, que faire ? ».
                // Nommer la répétition est tout l'enseignement, et c'est
                // exactement ce qu'il fait de vive voix : « c'est la même chose
                // que tout à l'heure ». Le logiciel, lui, répétait la même
                // phrase neutre — celle d'une machine qui ne s'aperçoit de
                // rien.
                //
                // ON NOMME, PUIS ON REDIT LA RÈGLE, et l'ordre est le bon : la
                // remarque situe, la règle enseigne. Dire la règle d'abord, ce
                // serait la troisième fois qu'on la dit sans que l'élève
                // remarque qu'il l'a déjà lue.
                //
                // RIEN D'AUTRE NE CHANGE : pas de fenêtre, pas de son, pas de
                // clignotement — la carte est celle de toujours, avec une
                // phrase de plus. Rémy : « lancer une popup à chaque fois c'est
                // l'enfer […] il faudra que ça apparaisse, que ce soit discret,
                // et que ça ne casse pas la mise en page. »
                //
                // ET ELLE SE TAIT EN INTERROGATION, parce que LE DÉPÔT A DÉJÀ
                // TRANCHÉ CELA quinze lignes plus haut : en régime « reponse »,
                // « l'élève ne repart pas avec son erreur, mais on ne lui fait
                // pas cours pendant qu'on le mesure ». Nommer la répétition
                // EST faire cours — c'est même tout ce que ce geste prétend
                // faire. Un devoir noté n'est pas le moment.
                //
                // Le régime « robot » — le devoir formatif que Rémy décrit
                // (« si c'est en mode interrogation il faut une explication de
                // la part du robot ») — la garde, lui : il enseigne exprès.
                if (memeBetise && sec && this.policy.correction !== 'reponse') {
                    sec = 'C\'est la même chose qu\'à la question d\'avant. ' + sec;
                }
                dismissed = announce({
                    kind: 'error',
                    isError: true,
                    msg: sec,
                    // Le second paragraphe — l'explication — ne se joint qu'une
                    // fois les essais épuisés, pour la même raison.
                    misconception: (!encore && this.policy.correction !== 'reponse'
                        && verdict.misconception) ? this.item.explanation : null,
                    // ET LE DESSIN DE LA CORRECTION, quand le générateur en donne un
                    // (`meta.schemaCorrection`) — aux mêmes conditions que
                    // l'explication : essais épuisés, et pas en interrogation.
                    // Rémy, sur l'arrondi : « il faut leur montrer visuellement ».
                    schema: (!encore && this.policy.correction !== 'reponse'
                        && this.item.meta && this.item.meta.schemaCorrection) || null,
                    essaisRestants: encore ? this.attemptsLeft : 0
                });
            }
        }
        // LA DERNIÈRE QUESTION NE PASSE LA MAIN À PERSONNE.
        //
        // Rémy : « j'ai l'impression que quand on a fait 5 questions sur 5, la
        // question suivante s'affiche et l'exercice se ferme ».
        //
        // CE N'EST PAS UNE IMPRESSION, ET LE GARDE-FOU DE `next()` NE SUFFISAIT
        // PAS. Mesuré au navigateur sur un exercice à cinq questions : après la
        // cinquième réponse, `next()` est bien rappelé une sixième fois, il rend
        // bien le MÊME item — mais l'activité, elle, le REDESSINE. Or redessiner
        // une question, c'est la vider : les bulles reviennent non cliquées, le
        // pavé se rouvre vide, et l'élève voit passer trois dixièmes de seconde
        // une question neuve qu'on lui reprend aussitôt. Pour un QCM arrivé en
        // haut de l'escalier de l'aide, c'est pire : le redessin bascule sur le
        // pavé numérique, donc un AUTRE écran.
        //
        // DEUX MINUTEURS QUI SE CROISENT, voilà l'origine : le bandeau « Bonne
        // réponse » se referme à 1,2 s (ui/gameFeedbackUI.js) et résout
        // `dismissed` ; la conclusion de l'étape, elle, est programmée à 1,5 s
        // (core/runner.js). Entre les deux, les vingt-huit activités enchaînent
        // — toutes par cette promesse, aucune par autre chose.
        //
        // C'EST DONC ICI QUE CELA SE RÈGLE, en un seul endroit plutôt que dans
        // vingt-huit. Quand le meneur a posé `termine` — il vient de le faire,
        // pendant le `state.recordAttempt` ci-dessus —, il n'y a plus de suite à
        // promettre : on rend une promesse qui ne se résout pas. Le bandeau se
        // referme quand même (il a son propre minuteur), l'écran garde la
        // dernière question et la réponse qu'on y a mise, et la conclusion
        // arrive par-dessus. Rien ne clignote.
        result.dismissed = this.termine ? sansSuite() : dismissed;

        // L'escalier ne bouge qu'une fois la question CLOSE : une première
        // réponse fausse suivie d'une bonne au deuxième essai est un seul
        // verdict, pas deux — sinon un élève à deux essais descendrait puis
        // remonterait dans la même question.
        if (result.done && !this.isDemo) {
            // LE FILET NE DESCEND PAS PLUS BAS QUE CE QUI EST COCHÉ sous la zone
            // de cette question (remarque 152) : on lui dit combien il y en a.
            // Le rang et le total sont ceux que lit `activities/choice.js`.
            const crans = filetAuRang(this.params, this.history.length,
                Math.max(2, this.nbItems || 10), this.marche || null);
            this.escalier = apresReponse(this.escalier, {
                reussi: verdict.correct,
                duPremierCoup: isFirstTry,
                avecIndice: this.hintIndex > 0,
                crans: crans ? crans.length - 1 : 0
            });
            // ET LA MÉMOIRE COURTE S'INSCRIT ICI, AU MÊME ENDROIT ET POUR LA
            // MÊME RAISON : une question conclue est un verdict, pas deux. Un
            // élève qui se trompe puis se reprend a buté UNE fois.
            //
            // `duPremierCoup` ne regarde pas les indices, et c'est voulu : la
            // définition est celle de `api/lib/blocages.php`, qui compte comme
            // réussi « correct au premier essai ». Les deux doivent dire la
            // même chose, sinon le seuil que Rémy choisira sur ses comptes ne
            // sera pas celui que le logiciel appliquera.
            noterUneQuestion({
                competence: this.item ? this.item.skillId : null,
                diagnostic: this.diagnosticDeLaQuestion,
                duPremierCoup: verdict.correct && isFirstTry
            });
        }

        this.locked = result.done;
        this._fire('result', result);
        return result;
    }

    finish() {
        state.attemptContext = null;
        const bilan = {
            answered: this.answered,
            correct: this.correctCount,
            exerciseId: this.exercise ? this.exercise.id : null,
            exerciseTitle: this.exercise ? this.exercise.title : '',
            // La leçon de la dernière question : c'est elle qu'on redonnera si
            // l'exercice a été loupé, et c'est le générateur qui la connaît.
            lecon: (this.item && this.item.meta && this.item.meta.texteLecon) || '',
            // ON NE PROPOSE PAS DE REFAIRE UNE INTERROGATION. Le bilan de fin
            // d'exercice offrait « Recommencer avec le robot » quel que soit le
            // régime : après un devoir noté, c'est un contresens — et l'élève
            // qui voit le bouton en déduit, à raison, que sa note ne comptait
            // pas. Le régime voyage donc avec le bilan.
            evaluation: this.policy.mode === 'evaluation'
        };
        this._fire('finish', bilan);
        // Le noyau annonce, il n'affiche pas. L'interface décide s'il y a
        // quelque chose à dire — et l'aperçu du catalogue, qui termine lui
        // aussi des sessions sans qu'on y ait répondu, n'ouvre rien.
        if (!this.isDemo && !this.frozen) {
            document.dispatchEvent(new CustomEvent('session_finished', { detail: bilan }));
        }
    }
}

/**
 * Émet un retour visuel et renvoie une promesse résolue à sa fermeture.
 *
 * Le rendu vit dans la couche interface (js/ui/gameFeedbackUI.js) ; le noyau
 * ne l'importe pas. Le rendu signale sa prise en charge via `handled`, ce qui
 * permet de résoudre immédiatement quand personne n'écoute — en test, ou dans
 * la vignette d'aperçu du catalogue, où rien ne doit rester bloqué.
 */
function announce(detail) {
    let resolve;
    const promise = new Promise(r => { resolve = r; });
    const payload = { ...detail, handled: false, dismiss: resolve };
    document.dispatchEvent(new CustomEvent('game_feedback', { detail: payload }));
    if (!payload.handled) resolve();
    return promise;
}
