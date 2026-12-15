// LA FORGE DES PROPORTIONS — ce qui relie le jeu au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Maquette validée par Rémy (tools/tmp/maquette-4-forge.png). L'écran est dans
// forgeProportionsMoteur.js, les règles dans js/core/forgeProportions.js.
//
// CE QUI FAIT AVANCER L'ÉTAPE : UN BOUCLIER FORGÉ, c'est-à-dire une commande
// dont toute la colonne est juste. C'est elle, la question — pas chacune de
// ses cases : un tableau de six cases n'est pas six exercices.
//
// UNE CASE FAUSSE VA AU CARNET, MARQUÉE `partiel`. Elle dit quelque chose de
// vrai sur l'élève (« il a ajouté l'écart au lieu de multiplier »), et le
// professeur veut la lire. Mais elle se reprend aussitôt, expliquée : la
// commande finit toujours par être forgée. L'exercice ne se note donc pas
// (voir `SANS_NOTE`) — en « ratio », tout élève qui joue aurait 20.
//
// AU TOUR PAR TOUR : rien ne bouge pendant que l'élève lit l'explication.
// `tempsReel` reste donc à faux, comme le veut BaseGame par défaut.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_FORGE, GABARIT_FORGE, monterForge } from './forgeProportionsMoteur.js';
import { NIVEAUX_FORGE } from '../core/forgeProportions.js';

export class ForgeProportions extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'forge-proportions');
        this.partie = Date.now().toString(36);
        this.forgees = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'forge-hote';
        // LE DÉFILEMENT EST SUR L'HÔTE : au téléphone, le tableau et le pavé
        // ne tiennent pas toujours ensemble sous la barre du logiciel. Le style
        // posé ici gagne sur celui de :host, d'où la ligne entière.
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:440px;overflow-x:hidden;overflow-y:auto;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_FORGE}</style>${GABARIT_FORGE}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuForge = this;
        const p = this.params || {};
        this.jeu = monterForge(racine, {
            niveau: NIVEAUX_FORGE[p.niveau] ? p.niveau : 'intermediaire',
            surForge: (e) => this.forge(e),
            surErreur: (e) => this.erreur(e)
        });
    }

    runDemoSequence() { }
    startGameLoop() { }

    /** « ↺ Autre commande » de la barre d'auteur : le bouton est dans l'ombre. */
    showNext() {
        if (!this.jeu) return false;
        this.jeu.suivante();
        return true;
    }

    /** Une commande forgée : une réussite de l'étape. */
    forge({ commande, texte, attendu }) {
        if (this.isDemo) return;
        this.forgees++;
        this.onCorrectAnswer(null, commande.competence, {
            questionText: texte,
            expected: attendu,
            given: attendu,
            itemSeed: `forge:${this.partie}:${this.forgees}`
        });
    }

    /** Une case ou une flèche fausse : au carnet, sans carte — le jeu l'explique lui-même. */
    erreur({ questionText, input, expected, concept }) {
        if (this.isDemo) return;
        this.onWrongAnswer(null, {
            questionText, input, expected, concept,
            silencieux: true, partiel: true,
            itemSeed: `forge:${this.partie}:${this.forgees + 1}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineForgeProportions(container, isDemo, params) {
    const game = new ForgeProportions(container, isDemo, params);
    game.start();
    return game;
}
