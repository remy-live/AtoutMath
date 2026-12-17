// BOMBER-MATH — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre : « 3 jeux que j'aimerai intégrer » (remarque 113), puis ses
// réponses (remarques 114 et 115), les mêmes que pour les deux autres :
//
//   · « Bomber-Math […] c'est autre chose » : le NOM reste ; le héros, qui
//     reprenait celui d'un jeu existant, est redessiné (bomberMathMoteur.js) ;
//   · « un exercice par jeu » : un seul exercice au catalogue, et le NIVEAU se
//     règle dans la séance (6e à 3e) ou se laisse au choix de l'élève ;
//   · « 4. Pas de carnet » : RIEN ne va au carnet d'erreurs. Un piège détruit
//     coûte des points dans le jeu, et c'est tout ;
//   · « 6. Oui » : le record reste sur l'appareil.
//
// CE QUI FAIT AVANCER UNE ÉTAPE : LE STAGE RÉUSSI. Un portail franchi, c'est
// une arène entière triée sur la bonne règle — toutes les bonnes caisses
// détruites —, le travail fini. Chaque stage est une question RÉUSSIE de
// l'étape, rangée sous la compétence de sa règle : il nourrit la progression
// et le bilan par compétence, jamais le carnet. Et l'exercice ne se note pas
// (`SANS_NOTE`, js/core/activities/index.js) : un stage ne se rate pas, il se
// réussit ou pas encore, et en « ratio » tout élève qui joue aurait 20.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_BOMBER, GABARIT_BOMBER, monterBomberMath } from './bomberMathMoteur.js';
import { NIVEAUX_BM, ecrireMoins } from './bomberMathRegles.js';
import { demarrerRobotBomber } from './bomberMathRobot.js';

/** Un réglage de la séance, ou rien (« choix » : l'élève décide). */
const reglage = (valeurs, v) => (v && Object.prototype.hasOwnProperty.call(valeurs, v) ? v : null);

export class BomberMath extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'bomber-math');
        // LE MONDE AVANCE SANS L'ÉLÈVE : les monstres patrouillent, les
        // mèches brûlent.
        this.tempsReel = true;
        // UNE PARTIE A SON NOM, et CHAQUE STAGE SON NUMÉRO. Après une partie
        // perdue, l'élève rejoue — et l'arène qu'il trouve alors est NEUVE :
        // une autre règle, d'autres caisses. Réussir de nouveau le premier
        // stage est donc un travail neuf, et il compte.
        this.partie = Date.now().toString(36);
        this.stages = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'bm-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;'
            + 'overflow:hidden;background:#0b0f19;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_BOMBER}</style>${GABARIT_BOMBER}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuBomberMath = this;
        this.jeu = monterBomberMath(racine, {
            niveau: reglage(NIVEAUX_BM, this.params.niveau),
            surStage: (s) => this.stageReussi(s)
        });
        // EN DÉMONSTRATION, LE ROBOT JOUE (remarque 223) : l'aperçu du volet,
        // la vignette du catalogue, « Le robot joue ». Rien ne s'écrit au
        // carnet — `stageReussi` sort dès `isDemo`.
        if (this.isDemo) this.arreterRobot = demarrerRobotBomber(() => this.jeu && this.jeu.jeu());
    }

    // Tout part de render() et des boutons de l'accueil du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /** Un portail franchi : une question réussie de l'étape. Rien au carnet. */
    stageReussi({ stage, regle, niveau }) {
        if (this.isDemo) return;
        this.stages++;
        const label = regle && regle.regle ? ecrireMoins(regle.regle) : '';
        this.onCorrectAnswer(null, regle && regle.competence ? regle.competence : null, {
            questionText: `Réussir le stage ${stage} de Bomber-Math (${NIVEAUX_BM[niveau] || niveau}${label ? ` — « ${label} »` : ''})`,
            expected: 'réussi',
            given: 'réussi',
            itemSeed: `bomber:${this.partie}:${this.stages}`
        });
    }

    pause() {
        if (this.arreterRobot) { this.arreterRobot(); this.arreterRobot = null; }
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineBomberMath(container, isDemo, params) {
    const game = new BomberMath(container, isDemo, params);
    game.start();
    return game;
}
