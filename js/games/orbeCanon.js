// ORBE-CANON — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 15 décembre : « tu peux me l'inclure en tant que jeu », puis « le A et
// le C, ce serait un réglage ». Un seul exercice ; la séance choisit :
//
//   · « Billes à calculs » (A) : chaque ÉCLAT est une réponse juste — trois
//     billes rapprochées parce qu'elles valent la même chose (12, 3×4, 2×6).
//     C'est le geste mathématique du jeu, et il ne se fait pas par hasard :
//     toutes les billes ont la même teinte.
//   · « Couleurs seules » (C) : le jeu tel qu'il l'a écrit. Un éclat de
//     couleurs n'est pas du calcul : il fait avancer l'étape, sans compétence.
//
// RIEN AU CARNET, comme les autres jeux d'arcade (remarque 115) : une bille
// mal placée se tire autant par précipitation que par erreur, et la tirer à
// côté n'est pas une faute qu'on puisse écrire. Et l'exercice ne se note pas
// (voir `SANS_NOTE` dans js/core/activities/index.js) : seules les réussites
// remontent, donc en « ratio » tout élève qui joue aurait 20.
import { BaseGame } from '../core/BaseGame.js';
import { STYLE_ORBE, GABARIT_ORBE, monterOrbe } from './orbeCanonMoteur.js';

/** La compétence d'un éclat, selon l'écriture : un × la rattache à sa table. */
function competenceDe(ecritures, valeur) {
    const produit = (ecritures || []).find(e => e.includes('×'));
    if (produit) {
        const [a, b] = produit.split('×').map(Number);
        // La plus grande des deux tables : 3×8 se range dans la table de 8,
        // celle qu'on récite pour le trouver.
        return `num.mult.table.${Math.max(a, b)}`;
    }
    if ((ecritures || []).some(e => e.includes('+'))) return 'num.add.entiers';
    return valeur ? 'num.mult.table.*' : null;
}

export class OrbeCanon extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'orbe-canon');
        // LE MONDE AVANCE SANS L'ÉLÈVE : l'anneau tourne, les renforts arrivent.
        this.tempsReel = true;
        this.partie = Date.now().toString(36);
        this.eclats = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'oc-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;'
            + 'overflow:hidden;background:#030612;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_ORBE}</style>${GABARIT_ORBE}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuOrbe = this;
        const p = this.params || {};
        this.jeu = monterOrbe(racine, {
            mode: p.mode === 'calcul' || p.mode === 'couleurs' ? p.mode : null,
            operations: p.operations,
            surEclat: (e) => this.eclat(e)
        });
    }

    // Tout part de render() et des boutons de l'accueil du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /** Trois billes ou plus ont éclaté : une réussite de l'étape. Rien au carnet. */
    eclat({ mode, valeur, ecritures }) {
        if (this.isDemo) return;
        this.eclats++;
        const calcul = mode === 'calcul' && valeur;
        const vues = (ecritures || []).join(', ');
        this.onCorrectAnswer(null, calcul ? competenceDe(ecritures, valeur) : null, {
            questionText: calcul
                ? `Aligner trois billes égales à ${valeur}${vues ? ` (${vues})` : ''}`
                : 'Aligner trois billes de même couleur',
            expected: calcul ? String(valeur) : 'éclat',
            given: calcul ? String(valeur) : 'éclat',
            itemSeed: `orbe:${this.partie}:${this.eclats}`
        });
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineOrbeCanon(container, isDemo, params) {
    const game = new OrbeCanon(container, isDemo, params);
    game.start();
    return game;
}
