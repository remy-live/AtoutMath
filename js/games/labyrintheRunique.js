// LE LABYRINTHE DES CLÉS RUNIQUES — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 15 décembre : « Dans atout math tu mets ce jeu (peut être en cachant
// l'éditeur) et en ajoutant ces améliorations ». Le moteur est dans
// labyrintheRuniqueMoteur.js.
//
// CE QUI FAIT AVANCER L'ÉTAPE : UNE PORTE OUVERTE. C'est le geste
// mathématique du jeu — calculer chaque clé et porter celle qui vaut le
// nombre de la porte, ou la forger au chaudron. Une mauvaise clé ne se
// compte pas : la porte refuse, on en essaie une autre, comme dans les
// autres jeux d'arcade (remarque 115, rien au carnet). L'exercice ne se
// note donc pas (voir `SANS_NOTE`) : seules les portes ouvertes remontent.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_LABYRINTHE, GABARIT_LABYRINTHE, monterLabyrinthe } from './labyrintheRuniqueMoteur.js';

/** La compétence d'une porte : le rang dit ce qu'on a calculé. */
const COMPETENCE = { apprentice: 'num.add.entiers', adventurer: 'num.prio', master: 'num.prio' };

export class LabyrintheRunique extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'labyrinthe-runique');
        // LE MONDE AVANCE SANS L'ÉLÈVE : les gardiens bougent, les flèches volent.
        this.tempsReel = true;
        this.partie = Date.now().toString(36);
        this.portes = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'lr-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:440px;overflow:hidden;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_LABYRINTHE}</style>${GABARIT_LABYRINTHE}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuLabyrinthe = this;
        const p = this.params || {};
        this.jeu = monterLabyrinthe(racine, {
            rang: p.rang && p.rang !== 'choix' ? p.rang : null,
            format: p.format && p.format !== 'choix' ? p.format : null,
            surPorte: (e) => this.porte(e)
        });
    }

    runDemoSequence() { }
    startGameLoop() { }

    /** Une porte ouverte : une réussite de l'étape. Rien au carnet. */
    porte({ cible, expr, brassee, rang }) {
        if (this.isDemo) return;
        this.portes++;
        this.onCorrectAnswer(null, COMPETENCE[rang] || 'num.add.entiers', {
            questionText: brassee
                ? `Forger au chaudron la clé ${cible}`
                : `Trouver la clé qui vaut ${cible}`,
            expected: String(cible),
            given: String(expr),
            itemSeed: `labyrinthe:${this.partie}:${this.portes}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineLabyrintheRunique(container, isDemo, params) {
    const game = new LabyrintheRunique(container, isDemo, params);
    game.start();
    return game;
}
