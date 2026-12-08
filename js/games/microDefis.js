// MICRO-DÉFIS — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre : « 3 jeux que j'aimerai intégrer » (remarque 113), puis ses
// réponses (remarques 114 et 115), les mêmes que pour la Traversée :
//
//   · « un exercice par jeu » : un seul exercice au catalogue, et le NIVEAU se
//     règle dans la séance (6e à 3e) ou se laisse au choix de l'élève — comme
//     le mode et le thème ;
//   · « 4. Pas de carnet » : RIEN ne va au carnet d'erreurs. Une manche ratée
//     l'est souvent par la mèche, pas par une erreur de calcul ;
//   · « 5. ok » : sans « Touche le sommet », la géométrie selon la classe, et
//     le temps majoré de l'élève appliqué (sa mèche brûle moins vite) ;
//   · « 6. Oui » : les records restent sur l'appareil.
//
// CE QUI FAIT AVANCER UNE ÉTAPE : LA MANCHE GAGNÉE. Chacune est une question
// RÉUSSIE, rangée sous la compétence de son épreuve (le bilan par compétence la
// voit, jamais le carnet). Et l'exercice ne se note pas (`SANS_NOTE`,
// js/core/activities/index.js) : on n'y remonte que les réussites, et en
// « ratio » tout élève qui joue aurait 20.
import { BaseGame } from '../core/BaseGame.js';
import { coefTempsDesJeux } from '../core/seanceDistante.js';
import { STYLE_MICRO, GABARIT_MICRO, monterMicroDefis } from './microDefisMoteur.js';
import { NIVEAUX_MD, COMPETENCE_DES_EPREUVES } from './microDefisBanques.js';

const MODES = { ARCADE: 'Arcade', SURVIE: 'Survie', DOJO: 'Dojo' };
const THEMES = { ALL: 'Tout', CALC: 'Calcul', GEO: 'Géométrie' };

/** Un réglage de la séance, ou rien (« choix » : l'élève décide). */
const reglage = (valeurs, v) => (v != null && Object.prototype.hasOwnProperty.call(valeurs, String(v)) ? String(v) : null);

export class MicroDefis extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'micro-defis');
        // LA MÈCHE BRÛLE SANS L'ÉLÈVE.
        this.tempsReel = true;
        // UNE PARTIE A SON NOM, et chaque manche gagnée son numéro : deux
        // parties de suite tirent d'autres questions, chacune compte.
        this.partie = Date.now().toString(36);
        this.manches = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'md-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;'
            + 'overflow:hidden;background:#040308;display:flex;align-items:center;justify-content:center;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_MICRO}</style>${GABARIT_MICRO}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuMicroDefis = this;
        this.jeu = monterMicroDefis(racine, {
            niveau: reglage(NIVEAUX_MD, this.params.niveau),
            mode: reglage(MODES, this.params.mode),
            theme: reglage(THEMES, this.params.theme),
            // LE TEMPS MAJORÉ DE L'ÉLÈVE (remarque 107), tel que le serveur
            // l'envoie avec sa séance : un facteur, jamais l'étiquette.
            coefTemps: this.isDemo ? 1 : coefTempsDesJeux(),
            surManche: (m) => this.mancheGagnee(m)
        });
    }

    // Tout part de render() et des boutons de l'accueil du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /** Une manche gagnée : une question réussie de l'étape. Rien au carnet. */
    mancheGagnee({ epreuve, niveau, manche }) {
        if (this.isDemo) return;
        this.manches++;
        const id = epreuve && epreuve.id;
        this.onCorrectAnswer(null, COMPETENCE_DES_EPREUVES[id] || null, {
            questionText: `Micro-défi « ${(epreuve && epreuve.banner) || 'épreuve'} » (${NIVEAUX_MD[niveau] || niveau}, manche ${manche})`,
            expected: 'gagnée',
            given: 'gagnée',
            itemSeed: `micro:${this.partie}:${this.manches}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineMicroDefis(container, isDemo, params) {
    const game = new MicroDefis(container, isDemo, params);
    game.start();
    return game;
}
