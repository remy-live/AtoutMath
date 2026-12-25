// ÉNIGMES SUR FEUILLE — ce qui relie les 126 pages au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 25 décembre : « et donc on peut les propopser en parcours ». L'écran est dans enigmeFeuilleMoteur.js, les pages dans
// enigmes/, ce qu'on sait d'elles dans js/core/enigmes/liste.js.
//
// L'ÉTAPE SE COMPTE EN ÉNIGMES. Une feuille n'a qu'une réponse, celle du cadenas : ce qui se passe avant se fait au crayon, et
// le logiciel ne prétend pas le juger. Un mot faux va au carnet comme un PAS (`partiel`) : le cadenas résiste, on cherche encore.
// En ÉVALUATION rien ne répond, la feuille se rend une fois.
//
// ON REPREND OÙ L'ON EN ÉTAIT : l'encre, les cases, les coups de pouce et les lettres sont gardés sur l'appareil, par étape de
// parcours. Vingt minutes de recherche ne se perdent pas parce qu'une tablette s'est mise en veille.

import { BaseGame } from '../core/BaseGame.js';
import { state } from '../core/state.js';
import { getActiveProfileId } from '../core/profile.js';
import { STYLE_FEUILLE, GABARIT_FEUILLE, monterFeuille } from './enigmeFeuilleMoteur.js';
import { ENIGMES } from '../core/enigmes/liste.js';
import { suiteDesFeuilles } from '../core/enigmes/choix.js';

const COMPETENCE = 'num.logique.enigme-feuille';
const CLE_REPRISE = 'atoutmath.enigmeFeuille.';
/** Au-delà de deux jours, une feuille à moitié faite ne se reprend plus : on ne sait plus où l'on en était. */
const GARDE_MS = 2 * 24 * 3600 * 1000;
const faux = (v) => v === false || v === 'false';

export class EnigmeFeuille extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'enigme-feuille');
        this.partie = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        this.rang = 0;
    }

    /** L'étape de parcours où l'on joue, pour ranger la reprise. '' hors parcours. */
    get lieu() {
        const m = state.activeSequenceRunner;
        if (!m || !m.step) return '';
        return `${getActiveProfileId() || ''}|${(m.path && (m.path.id || m.path.name)) || ''}|${m.index || 0}`;
    }
    get fiche() { return ENIGMES.find(e => e.id === this.feuilles[this.rang % this.feuilles.length]); }

    render() {
        const hote = document.createElement('div');
        hote.className = 'enigme-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:460px;overflow:hidden;';
        this.container.appendChild(hote);
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_FEUILLE}</style>${GABARIT_FEUILLE}`;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuEnigme = this;
        const p = this.params || {}, garde = this.isDemo ? null : this.relire();
        this.feuilles = garde ? garde.feuilles : suiteDesFeuilles(p, this.isDemo ? 0 : Math.random() * 997);
        this.rang = garde ? garde.rang : 0;
        this.jeu = monterFeuille(racine, {
            fiche: this.fiche, rang: this.rang, total: this.total, reprise: garde ? garde.S : null, evaluation: this.enEvaluation,
            sansEcrire: faux(p.ecrire), sansAide: faux(p.aide), corrige: p.corrige === true || p.corrige === 'true',
            surEtat: (S) => this.garder(S), surResiste: (e) => this.resiste(e), surFin: (e) => this.fini(e),
            // TOUJOURS UN BOUTON POUR CONTINUER : quand l'étape est finie, c'est le meneur qui prend la main.
            suite: this.isDemo ? null : { mot: this.feuilles.length > 1 ? 'Énigme suivante' : 'Recommencer', geste: () => this.pageSuivante() }
        });
    }
    /** Ce que l'élève a devant lui : ce que l'étape demande ; hors parcours, les énigmes choisies. */
    get total() {
        const m = state.activeSequenceRunner, n = m && m.step && Number(m.step.nbItems);
        return n || (this.params && this.params.ordre === 'hasard' ? 1 : this.feuilles.length);
    }

    runDemoSequence() { this.jeu.montrer(() => this.gelDemo); }
    startGameLoop() { }
    /** La barre d'auteur : la feuille suivante. */
    showNext() { this.pageSuivante(); return true; }

    pageSuivante() {
        if (!this.jeu) return;
        this.rang = (this.rang + 1) % this.feuilles.length;
        this.oublier();
        this.jeu.changer({ fiche: this.fiche, rang: Math.min(this.rang, this.total - 1), total: this.total });
    }

    question(f = this.fiche) { return `« ${f.titre} » (${f.maths.join(', ')}) : trouver ${/\d/.test(f.reponse) ? 'le code' : 'le mot'} du cadenas`; }
    graineDe() { return `enigme-feuille:${this.partie}:${this.fiche.id}`; }

    resiste(e) {
        if (this.isDemo) return;
        this.onWrongAnswer(null, { questionText: this.question(), input: e.donne, expected: this.fiche.reponse, concept: COMPETENCE, itemSeed: this.graineDe(), partiel: true, silencieux: true });
    }
    fini(e) {
        if (this.isDemo) return;
        this.oublier();
        // « PAS DU PREMIER COUP » SE DIT ICI : les mots refusés d'avant sont des pas, l'entonnoir ne les compte pas.
        if (e.juste) this.onCorrectAnswer(null, COMPETENCE, { questionText: this.question(), given: e.donne, expected: this.fiche.reponse, attemptIndex: Math.min(9, e.essais), itemSeed: this.graineDe() });
        else this.onWrongAnswer(null, { questionText: this.question(), input: e.donne || (e.abandon ? 'a demandé la solution' : ''), expected: this.fiche.reponse, concept: COMPETENCE, itemSeed: this.graineDe(), silencieux: true, definitif: true });
    }

    // ── La reprise ──────────────────────────────────────────────────────────
    garder(S) {
        const l = this.lieu;
        if (!l || this.isDemo) return;
        try {
            if (S.fini) localStorage.removeItem(CLE_REPRISE + l);
            else localStorage.setItem(CLE_REPRISE + l, JSON.stringify({ quand: Date.now(), choix: this.choix(), feuilles: this.feuilles, rang: this.rang, S }));
        } catch (e) { /* navigation privée, mémoire pleine : on joue sans reprise */ }
    }
    /** SI LE PROFESSEUR A CHANGÉ SON CHOIX ENTRE-TEMPS, on ne ressort pas l'ancienne feuille. */
    choix() { const p = this.params || {}; return `${p.feuilles || ''}|${p.ordre || ''}`; }
    relire() {
        const l = this.lieu;
        if (!l) return null;
        try {
            const g = JSON.parse(localStorage.getItem(CLE_REPRISE + l) || 'null');
            return g && Date.now() - g.quand <= GARDE_MS && Array.isArray(g.feuilles) && g.S && g.choix === this.choix() && ENIGMES.some(e => e.id === g.feuilles[g.rang]) ? g : null;
        } catch (e) { return null; }
    }
    oublier() { try { localStorage.removeItem(CLE_REPRISE + this.lieu); } catch (e) { /* rien à oublier */ } }

    pause() {
        if (this.jeu) { const j = this.jeu; this.jeu = null; j.arreter(); }
        super.pause();
    }
}

export function engineEnigmeFeuille(container, isDemo, params) {
    const game = new EnigmeFeuille(container, isDemo, params);
    game.start();
    return game;
}
