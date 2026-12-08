// DIVI-BULLES — ce qui relie le premier jeu de « Arcade Math Lab » au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 130) : « il y a deux jeux, tu me les intègres ».
// Ce qui vaut déjà pour ses jeux (remarques 114 et 115) vaut ici :
//
//   · un exercice par jeu, le MODE (nombres, fractions, boss) et le RYTHME
//     réglables dans la séance ou laissés à l'élève ;
//   · « Pas de carnet » : RIEN ne va au carnet d'erreurs. Un mauvais
//     diviseur rebondit (« CLANG ! ») et accélère la bulle : c'est tout ;
//   · le record reste sur l'appareil.
//
// Et son nom : sa page l'appelait « Pang Math ». Pang est un jeu d'arcade de
// 1989, dont il reprend le principe (harpon, bulles qui se coupent en deux).
// Rémy a choisi « Divi-Bulles ».
//
// CE QUI FAIT AVANCER UNE ÉTAPE : LA VAGUE NETTOYÉE. Toutes ses bulles
// divisées jusqu'à 1 (ou simplifiées jusqu'à l'irréductible) : c'est une
// question RÉUSSIE, sous la compétence du mode. Et l'exercice ne se note pas
// (`SANS_NOTE`, js/core/activities/index.js) : une vague ne se rate pas, elle
// se nettoie ou pas encore, et en « ratio » tout élève qui joue aurait 20.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_LAB, GABARIT_LAB, monterArcadeLab } from './arcadeLabMoteur.js';
import { MODES_DIVI, RYTHMES_DIVI, COMPETENCE_DIVI } from './arcadeLabBanques.js';

/** Un réglage de la séance, ou rien (« choix » : l'élève décide). */
const reglage = (valeurs, v) => (v && Object.prototype.hasOwnProperty.call(valeurs, v) ? v : null);

const NOM_DU_MODE = { arith: 'nombres', frac: 'fractions', boss: 'boss' };

export class DiviBulles extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'divi-bulles');
        // LE MONDE AVANCE SANS L'ÉLÈVE : les bulles rebondissent.
        this.tempsReel = true;
        // UNE PARTIE A SON NOM, et chaque vague son numéro : après une partie
        // perdue, la vague 1 se rejoue — c'est un travail neuf, il compte.
        this.partie = Date.now().toString(36);
        this.vagues = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'aml-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;'
            + 'overflow:hidden;background:#060913;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_LAB}</style>${GABARIT_LAB}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuArcadeLab = this;
        this.jeu = monterArcadeLab(racine, {
            jeu: 'divi',
            mode: reglage(MODES_DIVI, this.params.mode),
            rythme: reglage(RYTHMES_DIVI, this.params.rythme),
            surReussite: (r) => this.vagueNettoyee(r)
        });
    }

    // Tout part de render().
    runDemoSequence() { }
    startGameLoop() { }

    /** Une vague nettoyée : une question réussie de l'étape. Rien au carnet. */
    vagueNettoyee({ mode, vague }) {
        if (this.isDemo) return;
        this.vagues++;
        this.onCorrectAnswer(null, COMPETENCE_DIVI[mode] || null, {
            questionText: `Divi-Bulles : vague ${vague} nettoyée (${NOM_DU_MODE[mode] || mode})`,
            expected: 'nettoyée',
            given: 'nettoyée',
            itemSeed: `divi:${this.partie}:${this.vagues}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineDiviBulles(container, isDemo, params) {
    const game = new DiviBulles(container, isDemo, params);
    game.start();
    return game;
}
