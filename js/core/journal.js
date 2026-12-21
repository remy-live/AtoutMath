// Journal d'événements append-only : la source de vérité de la progression.
//
// Pourquoi un journal plutôt que des agrégats (`score: 42`, `errorHistory: []`) ?
// Parce qu'un agrégat ne se fusionne pas. Si l'élève travaille à l'école puis à
// la maison, deux valeurs de `score` s'écrasent l'une l'autre et il faut
// arbitrer. Deux listes d'événements horodatés et identifiés par UUID se
// fusionnent par simple union : l'opération est commutative, idempotente et
// sans perte. Le serveur PHP fait exactement la même chose (INSERT IGNORE).
//
// Corollaire : score, maîtrise, carnet d'erreurs et notes ne sont jamais
// stockés. Ce sont des *projections* recalculées à la lecture
// (voir js/core/projections.js), à l'identique côté client et côté serveur.

import { uuid } from './ids.js';

export const EventTypes = {
    ATTEMPT: 'attempt',                 // une question répondue (juste ou fausse)
    ERROR_RESOLVED: 'error_resolved',   // une erreur du carnet marquée corrigée
    ERROR_DISMISSED: 'error_dismissed', // une erreur retirée du carnet
    RUN_STARTED: 'run_started',
    RUN_FINISHED: 'run_finished',
    // UNE ÉTAPE VIENT DE S'OUVRIR — ET C'EST CE QUI MANQUAIT AU DIRECT.
    //
    // Rémy : « on ne peut plus voir l'écran de l'élève sur l'interface prof ? »
    // puis « peut-on rendre la synchronisation plus réactive ? ». Les deux
    // avaient la même cause, et ce n'était pas un délai.
    //
    // MESURÉ : l'élève commence sa séance, l'exercice est à son écran, et
    // quinze secondes plus tard le direct du professeur affiche encore « Pas
    // commencé » avec `exo` vide — donc « Son exercice, chez moi » GRISÉ.
    // Côté serveur, `derniereActivite` cherche un `exerciseId` dans les
    // derniers événements ; `run_started` n'en porte pas — il parle du
    // parcours —, et le premier à en porter était `attempt`, c'est-à-dire la
    // première RÉPONSE. Le professeur ne pouvait donc pas voir l'écran de
    // celui qui n'a encore rien répondu : exactement l'élève qu'il regarde.
    //
    // Aucune ligne de serveur à changer : il lit déjà tout payload portant un
    // `exerciseId`. Charge utile : { runId, pathId, pathName, stepId,
    // exerciseId, bac }.
    STEP_STARTED: 'step_started',
    // UNE PAUSE DE LECTURE IMPOSÉE — l'élève cliquait au hasard (remarque 165).
    // Charge utile : { runId, pathId, stepId, exerciseId }. Le direct la lit pour
    // le dire au professeur.
    PAUSE_LECTURE: 'pause_lecture',
    // L'ÉLÈVE A QUITTÉ LA PAGE (remarque 225), quand le professeur l'a demandé
    // dans « Mode & barème ». Charge utile : { runId, pathId, ms } — la durée,
    // deux secondes au moins (voir core/sortiesDePage.js).
    SORTIE_PAGE: 'sortie_page',
    STEP_COMPLETED: 'step_completed',
    TIME_SPENT: 'time_spent',
    BADGE_GRANTED: 'badge_granted',
    PATH_ASSIGNED: 'path_assigned',
    // L'ÉLÈVE A CHOISI DE REFAIRE SA SÉANCE DEPUIS LE DÉBUT.
    //
    // RÉMY, après l'essai sur tablette : « Quand on rescanne à nouveau, si le
    // parcours est identique au précédent, l'élève choisit ou non de redémarrer
    // à zéro. »
    //
    // C'EST UNE BORNE, PAS UN EFFACEMENT, et la différence est tout le sujet :
    // la remise à zéro du professeur (`core/oublis.js`) retire des événements
    // pour que la séance n'ait jamais été commencée ; celle de l'élève ajoute
    // une ligne pour que le professeur voie qu'il l'a REFAITE. Le journal reste
    // en append-only, la synchronisation reste commutative, et le premier
    // passage reste dans le bilan. Charge utile : { pathId }.
    PATH_RESET: 'path_reset',
    // UNE ÉTAPE SOUS CLÉ VIENT D'ÊTRE OUVERTE. C'est un événement du journal
    // comme les autres, et pas un réglage à part : il se synchronise donc tout
    // seul entre les appareils de l'élève, et le professeur voit à quelle heure
    // sa clé a été utilisée — ce qui est exactement ce qu'il veut savoir d'une
    // interrogation. Charge utile : { sel, jusqua }.
    VERROU_OUVERT: 'verrou_ouvert',
    HINT_USED: 'hint_used',
    BONUS: 'bonus',                     // points hors question (migration, récompense)
    // LE GARAGE DE MICRO MATH : courses finies, voitures achetées, choisies,
    // peintes. Jamais de points : les étoiles de la barre du haut disent le
    // travail, et ne baissent pas quand on achète (voir games/microMath/garage.js).
    GARAGE: 'garage',
    SNAPSHOT: 'snapshot'                // agrégat de compactage (voir compact())
};

const STORE_KEY = 'journal';
const COMPACT_THRESHOLD = 4000;   // au-delà, on compacte le plus ancien
const COMPACT_KEEP_DAYS = 120;    // détail conservé sur ~4 mois

export class Journal {
    constructor() {
        this.events = [];
        this.store = null;
        this.profileId = null;
        this.deviceId = null;
        this._saveTimer = null;
        this._dirty = false;
        // CE QUI A ÉTÉ RETIRÉ EXPRÈS (un oubli ordonné par le serveur, un
        // compactage) : l'union avec le disque ne doit pas le faire revenir.
        this._retires = new Set();
        // UNE REMISE À ZÉRO ÉCRASE : elle ne s'unit pas à ce qu'elle efface.
        this._ecraser = false;
        this._canal = null;
    }

    async load(store, { profileId, deviceId }) {
        this.store = store;
        this.profileId = profileId;
        this.deviceId = deviceId;
        this.events = (await store.get(STORE_KEY, [])) || [];
        // Défense : un journal corrompu ne doit pas empêcher l'app de démarrer.
        if (!Array.isArray(this.events)) this.events = [];
        this.events.sort((a, b) => a.ts - b.ts);
        this._retires = new Set();
        this._ouvrirLeCanal();
        return this.events.length;
    }

    /**
     * Ajoute un événement au journal.
     * @param {string} type - une valeur de EventTypes
     * @param {Object} payload
     * @returns {Object} l'événement créé
     */
    emit(type, payload = {}) {
        const ev = {
            id: uuid(),
            type,
            ts: Date.now(),
            profileId: this.profileId,
            deviceId: this.deviceId,
            payload,
            synced: false
        };
        this.events.push(ev);
        this._scheduleSave();
        document.dispatchEvent(new CustomEvent('journal_appended', { detail: ev }));
        return ev;
    }

    all() {
        return this.events;
    }

    byType(type) {
        return this.events.filter(e => e.type === type);
    }

    /** Événements pas encore poussés au serveur. */
    pending() {
        return this.events.filter(e => !e.synced);
    }

    /**
     * OUBLIER DES ÉVÉNEMENTS — le seul endroit du logiciel qui en retire.
     *
     * RÉMY : « je réinitialise la séance depuis mon poste comme s'il ne
     * l'avait jamais commencée ».
     *
     * ── POURQUOI UN JOURNAL EN APPEND-ONLY SAIT QUAND MÊME OUBLIER ────────
     *
     * Il n'oublie jamais de lui-même : c'est ce qui rend la synchronisation
     * commutative et idempotente (voir `merge`). Il n'oublie QUE sur ordre du
     * serveur, qui vient du professeur, et qui a déjà effacé les mêmes
     * événements de son côté — sans quoi ils redescendraient au premier
     * appareil neuf et la remise à zéro n'aurait duré qu'une synchro.
     *
     * ON NE TOUCHE PAS À CE QUI N'EST PAS ENCORE POUSSÉ, et c'est la
     * précaution qui évite de perdre du travail : un élève qui a travaillé
     * hors ligne pendant que le professeur remettait à zéro garde ce qu'il
     * vient de faire. Le serveur, lui, le recevra ensuite — et le professeur
     * verra que l'élève a retravaillé depuis.
     *
     * @param {(e: object) => boolean} estAOublier
     * @returns {number} combien ont été retirés
     */
    oublier(estAOublier) {
        if (typeof estAOublier !== 'function') return 0;
        const avant = this.events.length;
        this.events.forEach(e => { if (e.synced && estAOublier(e)) this._retires.add(e.id); });
        this.events = this.events.filter(e => !(e.synced && estAOublier(e)));
        const partis = avant - this.events.length;
        if (partis) {
            this._dirty = true;
            this._scheduleSave();
            // LE MÊME SIGNAL QU'UN AJOUT : tout ce qui dérive du journal
            // (`state.studentPath`, le fil, la carte) écoute celui-là pour
            // jeter ses mémos. Un oubli qui ne le dit pas laisserait l'écran
            // montrer un travail que le journal ne porte plus.
            document.dispatchEvent(new CustomEvent('journal_appended',
                { detail: { type: 'oubli', partis } }));
        }
        return partis;
    }

    markSynced(ids) {
        const set = new Set(ids);
        let changed = false;
        this.events.forEach(e => {
            if (set.has(e.id) && !e.synced) {
                e.synced = true;
                changed = true;
            }
        });
        if (changed) this._scheduleSave();
    }

    /**
     * Fusionne des événements venus d'ailleurs (autre appareil, serveur).
     * Union par id : commutatif, idempotent, sans arbitrage.
     * @returns {number} nombre d'événements réellement ajoutés
     */
    merge(incoming) {
        const known = new Set(this.events.map(e => e.id));
        let added = 0;
        (incoming || []).forEach(ev => {
            if (!ev || !ev.id || known.has(ev.id)) return;
            known.add(ev.id);
            this.events.push({ ...ev, synced: true });
            added++;
        });
        if (added > 0) {
            this.events.sort((a, b) => a.ts - b.ts);
            this._scheduleSave();
            document.dispatchEvent(new CustomEvent('journal_merged', { detail: { added } }));
        }
        return added;
    }

    /**
     * Replie les vieux événements de détail en un unique SNAPSHOT pour borner
     * la taille du journal sans perdre les totaux. Les événements non
     * synchronisés ne sont jamais compactés (ils doivent encore partir).
     */
    compact(now = Date.now()) {
        if (this.events.length < COMPACT_THRESHOLD) return 0;
        const cutoff = now - COMPACT_KEEP_DAYS * 86400000;
        const old = this.events.filter(e => e.ts < cutoff && e.synced && e.type !== EventTypes.SNAPSHOT);
        if (old.length === 0) return 0;

        const agg = { attempts: 0, correct: 0, points: 0, seconds: 0, perSkill: {} };
        old.forEach(e => {
            if (e.type === EventTypes.ATTEMPT) {
                agg.attempts++;
                if (e.payload.correct) agg.correct++;
                agg.points += e.payload.points || 0;
                const sk = e.payload.skillId;
                if (sk) {
                    if (!agg.perSkill[sk]) agg.perSkill[sk] = { attempts: 0, correct: 0, lastTs: 0 };
                    agg.perSkill[sk].attempts++;
                    if (e.payload.correct) agg.perSkill[sk].correct++;
                    agg.perSkill[sk].lastTs = Math.max(agg.perSkill[sk].lastTs, e.ts);
                }
            } else if (e.type === EventTypes.TIME_SPENT) {
                agg.seconds += e.payload.seconds || 0;
            }
        });

        const oldIds = new Set(old.map(e => e.id));
        oldIds.forEach(id => this._retires.add(id));
        this.events = this.events.filter(e => !oldIds.has(e.id));
        this.events.push({
            id: uuid(),
            type: EventTypes.SNAPSHOT,
            ts: cutoff,
            profileId: this.profileId,
            deviceId: this.deviceId,
            payload: agg,
            synced: true,
            local: true // un snapshot est local : le serveur garde le détail
        });
        this.events.sort((a, b) => a.ts - b.ts);
        this._scheduleSave();
        return old.length;
    }

    // Sauvegarde différée : une rafale de bonnes réponses ne déclenche
    // qu'une seule écriture disque.
    _scheduleSave() {
        this._dirty = true;
        if (this._saveTimer) return;
        this._saveTimer = setTimeout(() => {
            this._saveTimer = null;
            this.flush();
        }, 400);
    }

    // ── DEUX ONGLETS SUR LE MÊME PROFIL NE S'ÉCRASENT PLUS ──────────────────
    //
    // Balayage de décembre (docs/audit-2026-12.md, ligne C2), avec de vraies
    // réponses : l'onglet A répond trois fois, l'onglet B une fois, on ferme B
    // et l'on recharge A — UNE réponse sur quatre restait sur le disque.
    // Chaque onglet écrivait SON tableau entier par-dessus celui de l'autre.
    // Hors ligne (les tablettes), le travail était perdu ; en ligne, il était
    // au serveur mais ne redescendait jamais sur cet appareil, qui a le même
    // identifiant d'appareil : l'écran de l'élève contredisait le tien.
    //
    // ON ÉCRIT L'UNION, PAS LE SIEN. Avant d'écrire, on relit le disque et l'on
    // y prend ce qu'on n'a pas — la même union par identifiant que `merge`,
    // mais qui GARDE l'état « poussé ou pas » de chaque événement : un
    // événement de l'autre onglet qui n'est pas encore parti doit encore
    // partir. Et l'on prévient l'autre onglet, qui relit à son tour.
    _unirLocal(stocke) {
        if (!Array.isArray(stocke)) return 0;
        const parId = new Map(this.events.map(e => [e.id, e]));
        let ajoutes = 0;
        for (const ev of stocke) {
            if (!ev || !ev.id || this._retires.has(ev.id)) continue;
            const moi = parId.get(ev.id);
            if (moi) {
                // L'autre onglet l'a poussé : on ne le repoussera pas.
                if (ev.synced && !moi.synced) moi.synced = true;
                continue;
            }
            const copie = { ...ev };
            this.events.push(copie);
            parId.set(copie.id, copie);
            ajoutes++;
        }
        if (ajoutes) this.events.sort((a, b) => a.ts - b.ts);
        return ajoutes;
    }

    _ouvrirLeCanal() {
        if (this._canal || typeof BroadcastChannel === 'undefined') return;
        try {
            // L'espace de l'élève test a son propre canal (remarque 227).
            const pre = (typeof window !== 'undefined' && window.__ATOUTMATH_PREFIXE) || '';
            this._canal = new BroadcastChannel(pre + 'atoutmath-journal');
            // Sous Node (les épreuves), un canal ouvert retiendrait le
            // processus pour toujours ; le navigateur n'a pas cette méthode.
            if (typeof this._canal.unref === 'function') this._canal.unref();
            this._canal.onmessage = (m) => {
                const d = m && m.data;
                if (d && d.profileId === this.profileId) this._relire();
            };
        } catch (e) { this._canal = null; }
    }

    async _relire() {
        if (!this.store) return;
        let ajoutes = 0;
        try { ajoutes = this._unirLocal(await this.store.get(STORE_KEY, [])); } catch (e) { return; }
        if (ajoutes) document.dispatchEvent(new CustomEvent('journal_merged', { detail: { added: ajoutes, onglet: true } }));
    }

    async flush() {
        if (!this.store || !this._dirty) return;
        this._dirty = false;
        let ajoutes = 0;
        if (!this._ecraser) {
            try { ajoutes = this._unirLocal(await this.store.get(STORE_KEY, [])); } catch (e) { /* on écrit le sien */ }
        }
        this._ecraser = false;
        await this.store.set(STORE_KEY, this.events);
        if (ajoutes) document.dispatchEvent(new CustomEvent('journal_merged', { detail: { added: ajoutes, onglet: true } }));
        try { if (this._canal) this._canal.postMessage({ profileId: this.profileId }); } catch (e) { /* seul onglet */ }
    }

    async reset() {
        this.events = [];
        this._dirty = true;
        this._ecraser = true;
        await this.flush();
        document.dispatchEvent(new CustomEvent('journal_merged', { detail: { added: 0, reset: true } }));
    }
}

export const journal = new Journal();

// Filet de sécurité : ne jamais perdre les dernières réponses si l'onglet
// est fermé pendant le délai de sauvegarde différée.
if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => journal.flush());
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') journal.flush();
    });
}
