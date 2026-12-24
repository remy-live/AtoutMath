// LE MOT SECRET — ce qui relie les cinquante pages au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 24 décembre : « inclus-le sous la forme d'exercice pour que je puisse
// l'inclure dans un parcours pour un élève évidemment ». L'écran est dans
// motSecretMoteur.js, les pages dans js/core/motSecret/.
//
// L'ÉTAPE SE COMPTE EN CADENAS : trois par page (les dessins, les calculs, le
// mot). Une page prend un quart d'heure ; comptée d'un bloc, le direct aurait
// montré « 0 sur 1 » pendant ce quart d'heure, et l'élève coincé à la première
// étape comme celui qui finit la troisième. Trois cadenas, trois pas visibles.
//
// UN CADENAS NE SE RATE PAS : il résiste, on cherche encore. Chaque ligne
// fausse va au carnet comme un PAS (`partiel`). En ÉVALUATION, rien ne répond :
// l'élève rend sa page, les trois lignes sont jugées d'un coup, et là elles
// comptent — il n'est donc pas dans `SANS_NOTE`, « hors note » serait faux.
//
// ON REPREND OÙ L'ON EN ÉTAIT. Un quart d'heure de recherche ne se perd pas
// parce qu'une tablette s'est mise en veille : la page, ses nombres et tout ce
// qui est écrit sont gardés sur l'appareil, par étape de parcours.

import { BaseGame } from '../core/BaseGame.js';
import { state } from '../core/state.js';
import { getActiveProfileId } from '../core/profile.js';
import { STYLE_MOT, GABARIT_MOT, NOMS_CADENAS, monterMotSecret } from './motSecretMoteur.js';
import { nettoyerMot, PAGES } from '../core/motSecret/pages.js';

const COMPETENCE = 'num.logique.mot-secret';
const CLE_REPRISE = 'atoutmath.motSecret.';
/** Au-delà de deux jours, une page à moitié faite ne se reprend plus : on ne sait plus où l'on en était. */
const GARDE_MS = 2 * 24 * 3600 * 1000;

/**
 * QUELLES PAGES, DANS QUEL ORDRE. Le réglage est un numéro (« 12 »), un niveau
 * (« niveau-5 ») ou « toutes ». Après une page choisie viennent les suivantes
 * du même niveau : redonner la même, même avec d'autres nombres, ne serait plus
 * une énigme.
 */
export function suiteDePages(reglage, tirage = 0) {
    const r = String(reglage || 'niveau-6');
    const n = Number(r);
    if (PAGES.some(p => p.n === n)) {
        const p = PAGES[n - 1], l = PAGES.filter(q => q.niveau === p.niveau).map(q => q.n), i = l.indexOf(n);
        return [...l.slice(i), ...l.slice(0, i)];
    }
    const niv = Number((/^niveau-(\d)$/.exec(r) || [])[1]);
    const l = PAGES.filter(p => !niv || p.niveau === niv).map(p => p.n);
    const d = Math.abs(Math.floor(tirage)) % l.length;
    return [...l.slice(d), ...l.slice(0, d)];
}

export class MotSecret extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'mot-secret');
        this.partie = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        this.rang = 0;
    }

    /** L'étape de parcours où l'on joue, pour ranger la reprise. '' hors parcours. */
    get lieu() {
        const m = state.activeSequenceRunner, s = m && m.step;
        if (!s) return '';
        return `${getActiveProfileId() || ''}|${(m.path && (m.path.id || m.path.name)) || ''}|${m.index || 0}`;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'mots-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:460px;overflow:hidden;';
        this.container.appendChild(hote);
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_MOT}</style>${GABARIT_MOT}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuMotSecret = this;
        const p = this.params || {};
        const garde = this.isDemo ? null : this.relire();
        if (garde) { this.pages = garde.pages; this.rang = garde.rang; }
        else this.pages = this.isDemo ? [1] : suiteDePages(p.page, Math.random() * 997);
        this.jeu = monterMotSecret(racine, {
            page: this.pages[this.rang % this.pages.length],
            graine: garde ? garde.etat.graine : this.isDemo ? 'vitrine' : this.partie,
            // LE MOT DU PROFESSEUR EST CELUI DE LA PREMIÈRE PAGE : deux pages de
            // suite qui cachent le même mot se résoudraient d'un coup.
            mot: garde ? garde.etat.mot : this.rang === 0 ? nettoyerMot(p.mot) : '',
            reprise: garde ? garde.etat : null,
            evaluation: this.enEvaluation,
            sansAide: p.aide === false || p.aide === 'false',
            sansConsignes: p.guide === false || p.guide === 'false',
            surEtat: (etat) => this.garder(etat),
            surCadenas: (e) => this.cadenas(e),
            surResiste: (e) => this.resiste(e),
            surFin: (e) => this.rendu(e),
            suite: this.isDemo ? null : { mot: 'Page suivante', geste: () => this.pageSuivante() }
        });
    }

    runDemoSequence() { this.jeu.montrer(() => this.gelDemo); }
    startGameLoop() { }

    /** La barre d'auteur : la page suivante. */
    showNext() { this.pageSuivante(); return true; }

    pageSuivante() {
        if (!this.jeu) return;
        this.rang++;
        this.oublier();
        this.jeu.changer({ page: this.pages[this.rang % this.pages.length], graine: `${this.partie}-${this.rang}`, mot: '' });
    }

    question(e) {
        const quoi = ['trouver la valeur des dessins', 'faire les calculs', 'trouver le mot secret'][e.rang];
        return `« ${e.page.titre} » : ${quoi}`;
    }

    graineDe(rang) { return `mot-secret:${this.partie}:${this.rang}:${rang}`; }

    /** Un cadenas ouvert : un pas de l'étape. */
    cadenas(e) {
        if (this.isDemo) return;
        this.onCorrectAnswer(null, COMPETENCE, {
            questionText: this.question(e), given: e.donne || e.attendu, expected: e.attendu,
            // « PAS DU PREMIER COUP » SE DIT ICI : les lignes fausses d'avant sont des
            // pas, et l'entonnoir ne compte pas les pas. Sans cela, l'écran de fin
            // disait « tout juste, du premier coup » à qui s'y était repris.
            attemptIndex: Math.min(9, e.essais), itemSeed: this.graineDe(e.rang)
        });
    }

    /** Une ligne pleine et fausse : au carnet, sans faire avancer ni fermer quoi que ce soit. */
    resiste(e) {
        if (this.isDemo) return;
        this.onWrongAnswer(null, {
            questionText: this.question(e), input: e.donne, expected: e.attendu, concept: COMPETENCE,
            itemSeed: this.graineDe(e.rang), partiel: true, silencieux: true
        });
    }

    /** Évaluation : la page rendue, les trois lignes jugées ensemble. */
    rendu(e) {
        if (this.isDemo) return;
        this.oublier();
        e.justes.forEach((juste, rang) => {
            const q = this.question({ rang, page: e.page });
            if (juste) this.onCorrectAnswer(null, COMPETENCE, { questionText: q, given: e.donnes[rang] || e.attendus[rang], expected: e.attendus[rang], itemSeed: this.graineDe(rang) });
            else this.onWrongAnswer(null, { questionText: q, input: e.donnes[rang], expected: e.attendus[rang], concept: COMPETENCE, itemSeed: this.graineDe(rang), silencieux: true, definitif: true });
        });
    }

    // ── La reprise ──────────────────────────────────────────────────────────
    garder(etat) {
        const l = this.lieu;
        if (!l || this.isDemo) return;
        try {
            if (etat.S.fini) localStorage.removeItem(CLE_REPRISE + l);
            else localStorage.setItem(CLE_REPRISE + l, JSON.stringify({ quand: Date.now(), pages: this.pages, rang: this.rang, etat }));
        } catch (e) { /* navigation privée, mémoire pleine : on joue sans reprise */ }
    }

    relire() {
        const l = this.lieu;
        if (!l) return null;
        try {
            const g = JSON.parse(localStorage.getItem(CLE_REPRISE + l) || 'null');
            if (!g || Date.now() - g.quand > GARDE_MS || !Array.isArray(g.pages) || !g.etat || !g.etat.S) return null;
            // SI LE PROFESSEUR A CHANGÉ LA PAGE ENTRE-TEMPS, on ne ressort pas l'ancienne.
            const voulue = Number((this.params || {}).page);
            if (voulue && g.pages[0] !== voulue) return null;
            return g;
        } catch (e) { return null; }
    }

    oublier() { try { localStorage.removeItem(CLE_REPRISE + this.lieu); } catch (e) { /* rien à oublier */ } }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export { NOMS_CADENAS };

export function engineMotSecret(container, isDemo, params) {
    const game = new MotSecret(container, isDemo, params);
    game.start();
    return game;
}
