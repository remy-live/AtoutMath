// LA TRAVERSÉE PIÉGÉE — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre : « 3 jeux que j'aimerai intégrer » (remarque 113), puis
// ses réponses (remarques 114 et 115) :
//
//   · « un exercice par jeu » — précisé par la question posée : un seul
//     exercice au catalogue, et le NIVEAU se règle dans la séance (6e à 3e),
//     ou se laisse au choix de l'élève, comme PRISMA ;
//   · « 4. Pas de carnet » — RIEN ne va au carnet d'erreurs : ni un piège
//     touché, ni une chute. C'est l'inverse de PRISMA, et c'est voulu : la
//     Traversée est un jeu de rapidité, où un piège se touche autant par
//     précipitation que par erreur de calcul ;
//   · « 6. Oui » — les records restent sur l'appareil, comme dans sa page.
//
// CE QUI FAIT AVANCER UNE ÉTAPE : LE PALIER. Une berge atteinte, c'est une
// rivière entière traversée sur la bonne règle — le travail fini. Chaque
// palier est une question RÉUSSIE de l'étape (une chute fait rejouer, elle ne
// fait rien perdre) ; il nourrit la progression et le bilan par compétence,
// jamais le carnet. Et l'exercice ne se note pas (voir `SANS_NOTE`, dans
// js/core/activities/index.js) : un palier ne se rate pas, il s'atteint ou
// pas encore, et en « ratio » tout élève qui joue aurait 20.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_TRAVERSEE, GABARIT_TRAVERSEE, monterTraversee } from './traverseePiegeeMoteur.js';
import { NIVEAUX_TP, ecrireMoins } from './traverseePiegeeRegles.js';

/** Un réglage de la séance, ou rien (« choix » : l'élève décide). */
const reglage = (valeurs, v) => (v && Object.prototype.hasOwnProperty.call(valeurs, v) ? v : null);

export class TraverseePiegee extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'traversee-piegee');
        // LE MONDE AVANCE SANS L'ÉLÈVE : les radeaux dérivent, le défilement
        // monte en mode Arcade.
        this.tempsReel = true;
        // UNE PARTIE A SON NOM, et CHAQUE PALIER SON NUMÉRO. Après une chute,
        // l'élève rejoue — et la rivière qu'il traverse alors est NEUVE : une
        // autre règle tirée, d'autres radeaux. Atteindre de nouveau la
        // première berge est donc un travail neuf, et il compte. Ce n'est pas
        // le « Rejouer » de PRISMA, qui relance le même sanctuaire.
        this.partie = Date.now().toString(36);
        this.paliers = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'tp-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;'
            + 'overflow:hidden;background:#050814;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_TRAVERSEE}</style>${GABARIT_TRAVERSEE}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuTraversee = this;
        this.jeu = monterTraversee(racine, {
            niveau: reglage(NIVEAUX_TP, this.params.niveau),
            mode: reglage({ arcade: 1, zen: 1 }, this.params.mode),
            surPalier: (p) => this.palierAtteint(p)
        });
    }

    // Tout part de render() et des boutons de l'accueil du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /** Une berge atteinte : une question réussie de l'étape. Rien au carnet. */
    palierAtteint({ secteur, regle, niveau }) {
        if (this.isDemo) return;
        this.paliers++;
        const label = regle && regle.label ? ecrireMoins(regle.label) : '';
        this.onCorrectAnswer(null, regle && regle.competence ? regle.competence : null, {
            questionText: `Atteindre le palier du secteur ${secteur} (${NIVEAUX_TP[niveau] || niveau}${label ? ` — « ${label} »` : ''})`,
            expected: 'atteint',
            given: 'atteint',
            itemSeed: `traversee:${this.partie}:${this.paliers}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineTraverseePiegee(container, isDemo, params) {
    const game = new TraverseePiegee(container, isDemo, params);
    game.start();
    return game;
}
