// BUBBLE MATH — ce qui relie le second jeu de « Arcade Math Lab » au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 8 décembre (remarque 130) : « il y a deux jeux, tu me les intègres ».
// Les règles de ses jeux (remarques 114 et 115) : un exercice par jeu, le
// MODE (tables, compléments à 100, angles complémentaires, équivalences) et
// les TABLES réglables dans la séance ou laissés à l'élève ; « Pas de
// carnet » ; le record sur l'appareil.
//
// ET « COULEURS SANS LIEN » (remarque 130) : chaque famille avait sa couleur,
// et l'on gagnait en associant les couleurs. Voir arcadeLabMoteur.js.
//
// CE QUI FAIT AVANCER UNE ÉTAPE : L'ASSOCIATION JUSTE. Une bille accrochée à
// celle qui lui est associée — 7×8 et 56, 20 et 80, 30° et 60°, 1/2 et 0,5 —
// est une question RÉUSSIE, sous la compétence de son mode (la table, pour
// les tables). Une bille qui ne s'associe à rien n'est pas une erreur de
// calcul à coup sûr — on vise mal, on se débarrasse d'une bille — : elle ne
// remonte pas. L'exercice ne se note donc pas (`SANS_NOTE`).
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_LAB, GABARIT_LAB, monterArcadeLab } from './arcadeLabMoteur.js';
import { MODES_BUBBLE, FILTRES_TABLES, competenceBubble } from './arcadeLabBanques.js';

/** Un réglage de la séance, ou rien (« choix » : l'élève décide). */
const reglage = (valeurs, v) => (v && Object.prototype.hasOwnProperty.call(valeurs, v) ? v : null);

/**
 * LES TABLES IMPOSÉES — remarque 145 : « je peux avoir envie de faire la marche
 * 4 et 6 ». Une liste vient des cases (la 7 et la 8) ; rien de coché, c'est
 * l'élève qui choisit sur l'accueil, comme le disait « L'élève choisit ». Un
 * mot (« all », « hard », « easy ») vient de l'ancien menu.
 */
export function tablesImposees(v) {
    if (Array.isArray(v)) {
        const t = [...new Set(v.map(Number).filter(n => n >= 2 && n <= 9))].sort((a, b) => a - b);
        return t.length ? t : null;
    }
    return reglage(FILTRES_TABLES, v);
}

export class BubbleMath extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'bubble-math');
        // LE MONDE AVANCE SANS L'ÉLÈVE : les billes d'avalanche tombent.
        this.tempsReel = true;
        this.partie = Date.now().toString(36);
        this.associations = 0;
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
            jeu: 'bubble',
            mode: reglage(MODES_BUBBLE, this.params.mode),
            filtre: tablesImposees(this.params.tables),
            surReussite: (r) => this.associationJuste(r)
        });
    }

    // Tout part de render().
    runDemoSequence() { }
    startGameLoop() { }

    /** Une association juste : une question réussie de l'étape. Rien au carnet. */
    associationJuste({ mode, egalite, item }) {
        if (this.isDemo) return;
        this.associations++;
        this.onCorrectAnswer(null, competenceBubble(mode, item), {
            questionText: `Bubble Math : ${egalite}`,
            expected: egalite,
            given: egalite,
            itemSeed: `bubble:${this.partie}:${this.associations}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineBubbleMath(container, isDemo, params) {
    const game = new BubbleMath(container, isDemo, params);
    game.start();
    return game;
}
