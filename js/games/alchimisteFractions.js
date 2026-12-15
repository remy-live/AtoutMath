// L'ALCHIMISTE DES FRACTIONS — ce qui relie le jeu au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// La maquette validée par Rémy : on verse des petites fioles (1/2, 1/4, 1/8…)
// dans une grande fiole graduée jusqu'à un trait doré. L'écran est dans
// alchimisteFractionsMoteur.js, les règles dans js/core/alchimisteFractions.js.
//
// UNE POTION EST UNE QUESTION, ET ELLE NE SE COMPTE QU'UNE FOIS : réussie.
// Une potion qui déborde n'est pas une réponse fausse qu'on écrit au carnet :
// l'élève annule le dernier versement ou vide la fiole, et RECOMMENCE LA MÊME
// potion — le débordement est l'explication, pas la sanction. Elle remonte
// donc une seule fois, au trait atteint, avec le nombre de débordements dans
// la phrase. Comme pour les autres jeux qui ne remontent que des réussites,
// l'exercice ne se note pas (voir `SANS_NOTE` dans js/core/activities/index.js) :
// en « ratio », tout élève qui joue aurait 20.
//
// JEU AU TOUR PAR TOUR : rien n'avance sans l'élève, donc `tempsReel` reste
// faux (le défaut de BaseGame) — une carte de correction attendrait son clic.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_ALCHIMISTE, GABARIT_ALCHIMISTE, monterAlchimiste } from './alchimisteFractionsMoteur.js';
import { competenceDuMelange } from '../core/alchimisteFractions.js';

const NIVEAUX = { moities: 1, tiers: 1, melanges: 1 };

export class AlchimisteFractions extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'alchimiste-fractions');
        this.partie = Date.now().toString(36);
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'alc-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:480px;overflow:hidden;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_ALCHIMISTE}</style>${GABARIT_ALCHIMISTE}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuAlchimiste = this;
        const p = this.params || {};
        this.jeu = monterAlchimiste(racine, {
            niveau: NIVEAUX[p.niveau] ? p.niveau : 'moities',
            // Le réglage arrive en texte ('oui' / 'non') depuis le formulaire,
            // et peut-être en booléen depuis une séance écrite à la main.
            reutiliser: p.reutiliser === true || p.reutiliser === 'oui',
            surPotion: (r) => this.potion(r)
        });
    }

    runDemoSequence() { }
    startGameLoop() { }

    /** « Passer à la question suivante » (barre d'auteur) : une potion neuve. */
    showNext() {
        if (!this.jeu) return false;
        this.jeu.potionSuivante();
        return true;
    }

    /** Une potion réussie : une réponse juste de l'étape. Rien au carnet. */
    potion({ numero, cible, melange, fioles, debordements }) {
        if (this.isDemo) return;
        const versees = (fioles || []).map(f => {
            const [n, d] = f.split('/').map(Number);
            return { n, d };
        });
        this.onCorrectAnswer(null, competenceDuMelange(versees), {
            questionText: `Atteindre le trait doré ${cible} en versant des fioles`
                + (debordements ? ` (${debordements} débordement${debordements > 1 ? 's' : ''} avant)` : ''),
            expected: cible,
            given: melange,
            itemSeed: `alchimiste:${this.partie}:${numero}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineAlchimisteFractions(container, isDemo, params) {
    const game = new AlchimisteFractions(container, isDemo, params);
    game.start();
    return game;
}
