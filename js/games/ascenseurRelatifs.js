// L'ASCENSEUR DES RELATIFS — ce qui relie le jeu au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Maquette validée par Rémy (tools/tmp/maquette-3-ascenseur.png). L'écran est
// dans ascenseurRelatifsMoteur.js, les règles dans
// js/core/ascenseurRelatifs.js.
//
// CE QUI FAIT AVANCER L'ÉTAPE : UNE CLÉ ATTEINTE. Un trajet raté ne ferme pas
// la question : la cage revient à son départ et l'élève rechoisit, jusqu'à
// la clé. Le trajet raté va au carnet — c'est une vraie erreur de calcul,
// « −2 + 3 » pris pour « −2 + (−3) » — mais comme un PAS de la question
// (`partiel`), pas comme une question perdue : chaque question finit par une
// clé, donc la note de l'étape ne dirait rien (voir `SANS_NOTE`).
//
// AU TOUR PAR TOUR : pas de `tempsReel`. Le jeu écrit lui-même son
// explication sous le calcul et trace le trajet sur la coupe ; la carte de
// correction générique est donc coupée (`silencieux`).
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_ASCENSEUR, GABARIT_ASCENSEUR, monterAscenseur } from './ascenseurRelatifsMoteur.js';
import { etage } from '../core/ascenseurRelatifs.js';

/** La compétence d'une clé : prévoir ou choisir, c'est toujours additionner des relatifs. */
const COMPETENCE = 'num.relatifs.somme';

export class AscenseurRelatifs extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'ascenseur-relatifs');
        this.partie = Date.now().toString(36);
        this.cles = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'asc-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:520px;overflow:hidden;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_ASCENSEUR}</style>${GABARIT_ASCENSEUR}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuAscenseur = this;
        const p = this.params || {};
        this.jeu = monterAscenseur(racine, {
            niveau: p.niveau,
            surCle: (e) => this.cle(e),
            surRate: (e) => this.rate(e)
        });
    }

    runDemoSequence() { }
    startGameLoop() { }

    /** La barre d'auteur : une autre clé. Le bouton du jeu est dans la racine d'ombre. */
    showNext() {
        return this.jeu ? this.jeu.neuf() : false;
    }

    question({ niveau, depart, cible }) {
        return niveau === 'prevoir'
            ? `Prévoir l'arrivée de la cage partie de ${etage(depart)}`
            : `Aller de l'étage ${etage(depart)} à l'étage ${etage(cible)}`;
    }

    /** Une clé atteinte : une question réussie. */
    cle(e) {
        if (this.isDemo) return;
        this.cles++;
        this.onCorrectAnswer(null, COMPETENCE, {
            questionText: this.question(e),
            expected: e.niveau === 'prevoir' ? etage(e.cible) : e.calcul,
            given: e.donne,
            itemSeed: `ascenseur:${this.partie}:${this.cles}`
        });
    }

    /** Un trajet raté : au carnet, comme un pas de la question, sans carte par-dessus le jeu. */
    rate(e) {
        if (this.isDemo) return;
        this.onWrongAnswer(null, {
            questionText: this.question(e),
            input: e.donne,
            expected: e.attendu,
            concept: COMPETENCE,
            itemSeed: `ascenseur:${this.partie}:${this.cles + 1}`,
            partiel: true,
            silencieux: true
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineAscenseurRelatifs(container, isDemo, params) {
    const game = new AscenseurRelatifs(container, isDemo, params);
    game.start();
    return game;
}
