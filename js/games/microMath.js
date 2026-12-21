// MICRO MATH — CE QUI RELIE LE JEU DE RÉMY AU LOGICIEL.
//
// RÉMY, 21 décembre, en joignant son jeu : « ca fonctionne. J'aimerai que tu
// intègres ce jeu. » Puis, sur les propositions : « A côté de multi kart »,
// « Je suis ta proposition » (les calculs pris au catalogue), « Appelle le
// Micro Math ».
//
// UNE ÉTAPE, C'EST UNE COURSE de trois tours, quatre portiques par tour :
// douze calculs. Elle se juge sur la JUSTESSE (`courseReussieMcm`) et non sur
// la place, comme le Sprint numérique : la place dépend du volant et des
// rivaux ; le calcul est à l'élève.
//
// CHAQUE PORTIQUE VA AU CARNET, avec la compétence du générateur qui l'a
// posé, sans faire avancer le compte de l'étape (`partiel`) : c'est la course
// finie qui compte. L'exercice ne se note donc pas (`SANS_NOTE`).
//
// NOTRE QUARTIER (lot 4) : le professeur choisit le plan sur une carte, dans
// les réglages de l'étape (`ui/choisirQuartier.js`) ; il arrive ici dans
// `params.quartier`, et l'élève roule dedans sans rien demander au réseau.
//
// UNE COURSE RATÉE SE REJOUE, sauf en évaluation.
//
// À VENIR, dans cet ordre (Rémy, même message) : le tutoriel, la conduite à la
// souris, un plus grand terrain et plus de décors (lot 2) ; le garage payé en
// étoiles, ouvert par le travail réussi (lot 3) ; « notre quartier » en
// réglage du professeur (lot 4) ; la course de classe (lot 5).

import { BaseGame } from '../core/BaseGame.js';
import { state } from '../core/state.js';
import { journal } from '../core/journal.js';
import { TYPE_GARAGE, etatDuGarage, peutAcheter, OFFRE_GARAGE, couleurDe } from './microMath/garage.js';

/**
 * LE GARAGE DE L'ÉLÈVE, lu et écrit dans son journal (voir microMath/garage.js).
 * Les événements « garage » partent au serveur avec le reste : l'élève
 * retrouve ses voitures sur un autre appareil.
 */
export function garageDeLEleve() {
    const lire = () => etatDuGarage(journal.byType(TYPE_GARAGE), state.score);
    return {
        lire,
        acheter(id) {
            if (!peutAcheter(lire(), id).ok) return false;
            journal.emit(TYPE_GARAGE, { action: 'achat', vehicule: id, prix: OFFRE_GARAGE[id].prix });
            return true;
        },
        choisir(id) {
            if (!lire().achetees.has(id)) return false;
            journal.emit(TYPE_GARAGE, { action: 'choix', vehicule: id });
            return true;
        },
        peindre(teinte) {
            if (!lire().peutPeindre) return false;
            journal.emit(TYPE_GARAGE, { action: 'peinture', teinte: teinte || null });
            return true;
        }
    };
}
import { STYLE_MCM, GABARIT_MCM, monterMicroMath } from './microMath/interface.js';
import { fournisseurDeQuestions, famillesCochees, courseReussieMcm, justesseMcm } from './microMath/questions.js';

/** Le seuil de réussite lu dans le réglage, en pour cent (70 faute de mieux). */
export function seuilMcm(params) {
    const s = Number(params && params.reussite);
    return Number.isFinite(s) && s >= 0 && s <= 100 ? s : 70;
}

// LE SON EST UNE AFFAIRE DE SALLE : trente ordinateurs qui vrombissent
// ensemble, ce n'est pas une course, c'est un vacarme. Coupé par défaut ; le
// choix de l'élève est retenu sur son appareil.
const CLE_SON = 'atoutmath.microMath.son';
const lireSon = () => { try { return localStorage.getItem(CLE_SON) === 'oui'; } catch { return false; } };
const ecrireSon = (oui) => { try { localStorage.setItem(CLE_SON, oui ? 'oui' : 'non'); } catch { /* rien */ } };

export class MicroMath extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'micro-math');
        // LA COURSE AVANCE TOUTE SEULE : une carte qui attendrait un clic
        // laisserait filer les portiques derrière elle.
        this.tempsReel = true;
        this.partie = Date.now().toString(36);
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'mcm-hote';
        // LA VIGNETTE N'A PAS DE HAUTEUR MINIMALE : à 420 px, l'étiquette sortait
        // d'un cadre de catalogue de 300 px.
        hote.style.cssText = `display:block;position:relative;width:100%;height:100%;min-height:${this.isDemo ? 0 : 420}px;overflow:hidden;background:#2b2118;`;
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_MCM}</style>${GABARIT_MCM}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuMicroMath = this;

        const p = this.params || {};
        const graine = p.seed || p.graine || this.partie;
        this.jeu = monterMicroMath(racine, {
            vitrine: this.isDemo,
            fournirQuestion: fournisseurDeQuestions({ familles: famillesCochees(p.calculs), graine }),
            circuit: p.circuit,
            calculsBalade: p.calculsBalade,
            vitesse: p.vitesse,
            // NOTRE QUARTIER : le plan rangé dans l'étape (lot 4). Il ne
            // sert que si le circuit est « quartier », ou si l'élève le
            // choisit sur l'écran de départ.
            quartier: p.quartier,
            // LE GARAGE, sauf pour la vignette du catalogue (personne au volant).
            ...(this.isDemo ? {} : (() => {
                const g = garageDeLEleve();
                const e = g.lire();
                return { garage: g, vehicule: e.choisie, couleur: couleurDe(e) };
            })()),
            decor: p.decor,
            muet: !lireSon(),
            surSon: (muet) => ecrireSon(!muet),
            surReponse: (r) => this.rapporter(r),
            surFin: (b) => this.courseFinie(b)
        });
    }

    dansUnParcours() {
        return !!(state.activeSequenceRunner && state.activeSequenceRunner.step);
    }

    // Tout part de render() et des boutons du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /** Chaque portique au carnet, sans faire avancer le compte de l'étape. */
    rapporter(r) {
        if (this.isDemo || !r || !r.question) return;
        const q = r.question;
        // LE RANG DU PORTIQUE DANS `itemSeed` : deux « 7 × 8 » dans la même
        // course sont deux questions.
        const itemSeed = `micro-math:${this.partie}:${q.rang}`;
        if (r.juste) {
            this.onCorrectAnswer(null, q.concept || null, {
                questionText: q.expression, given: String(r.donne), expected: String(q.displayAnswer),
                partiel: true, itemSeed
            });
        } else {
            this.onWrongAnswer(null, {
                concept: q.concept || null, questionText: q.expression, partiel: true, silencieux: true, itemSeed,
                input: String(r.donne), expected: String(q.displayAnswer), customMessage: q.corrige
            });
        }
    }

    /** La course est finie : le verdict, et l'étape qui se clôt (ou se rejoue). */
    courseFinie(b) {
        if (this.isDemo) return null;
        const seuil = seuilMcm(this.params);
        const reussi = courseReussieMcm(b, seuil);
        // CHAQUE COURSE FINIE VA AU REGISTRE DU GARAGE : les réussies ouvrent
        // les voitures et la peinture (le tour d'essai n'arrive jamais ici).
        journal.emit(TYPE_GARAGE, { action: 'course', reussi, justesse: justesseMcm(b), libre: !!b.libre });
        const j = justesseMcm(b);
        const message = reussi
            ? `${b.libre ? 'Balade' : 'Course'} réussie : ${j} % de bonnes voies (il en fallait ${seuil} %).`
            : `${j} % de bonnes voies : il en faut ${seuil} %. Rejoue !`;
        if (!this.dansUnParcours()) return { message, reussi, rejouer: true };
        if (reussi || this.enEvaluation) {
            this.terminerPartie({
                gagne: reussi, quoi: b.libre ? 'Micro Math — une balade en ville' : 'Micro Math — une course',
                obtenu: `${b.justes} bonnes voies sur ${b.repondues} (${j} %)`,
                conseil: message
            });
            return { message, reussi, rejouer: false };
        }
        return { message, reussi, rejouer: true };
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineMicroMath(container, isDemo, params) {
    const game = new MicroMath(container, isDemo, params);
    game.start();
    return game;
}
