// SPRINT NUMÉRIQUE — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 16 décembre : « j'ai fait ce jeu, j'aimerais bien l'adapter en
// exercice pour parcours mais aussi à un jeu en groupe, où il faudrait aller
// le plus vite possible. »
//
// UNE ÉTAPE, C'EST UNE COURSE. Le réglage dit laquelle — chrono de 60 s, dix
// épreuves, ou 100, 200, 400 m — et quels calculs. La course se juge sur la
// JUSTESSE (voir `courseReussie`, dans sprintNumeriqueRegles.js) : la vitesse
// dépend du doigt et de l'écran, le calcul est à l'élève.
//
// CHAQUE CALCUL VA AU CARNET, comme les calculs de PRISMA : juste, faux, ou
// portique laissé fermé (« accrochage »). Ils nourrissent les statistiques et
// le carnet SANS faire avancer le compte de l'étape (`partiel`) — c'est la
// course qui compte, une fois finie. L'exercice ne se note donc pas (voir
// `SANS_NOTE` dans js/core/activities/index.js) : en « ratio », une course
// réussie vaudrait 20 et une course ratée 0, ce qui ne dit rien de plus que le
// verdict lui-même.
//
// UNE COURSE RATÉE SE REJOUE, sauf en évaluation : en apprentissage, on ne
// ferme pas l'étape sur un échec quand l'élève peut relancer d'un geste.
//
// LA COURSE DE CLASSE n'est pas branchée ici (le réseau viendra) ; ses
// options sont celles du moteur (`monterSprint`). Le réglage « Adversaires »
// les montre dès aujourd'hui, avec des coureurs ROBOTS hors ligne ; et la
// vignette du catalogue est la vue du tableau (`spectateur`).

import { BaseGame } from '../core/BaseGame.js';
import { state } from '../core/state.js';
import { STYLE_SPRINT, GABARIT_SPRINT, monterSprint } from './sprintNumeriqueMoteur.js';
import {
    themesCoches, formatDe, FORMATS_SN, competenceDuCalcul, courseReussie, justesse,
    robotsDeDemo
} from './sprintNumeriqueRegles.js';

/** Le seuil de réussite lu dans le réglage, en pour cent (70 faute de mieux). */
export function seuilDe(params) {
    const s = Number(params && params.reussite);
    return Number.isFinite(s) && s >= 0 && s <= 100 ? s : 70;
}

export class SprintNumerique extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'sprint-numerique');
        // LA COURSE AVANCE TOUTE SEULE : une carte qui attendrait un clic
        // laisserait filer les portiques derrière elle.
        this.tempsReel = true;
        this.partie = Date.now().toString(36);
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'sn-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;overflow:hidden;background:#090d16;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_SPRINT}</style>${GABARIT_SPRINT}`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.jeuSprint = this;

        const p = this.params || {};
        const format = formatDe(p.format);
        const themes = themesCoches(p.themes);
        const graine = p.seed || p.graine || this.partie;

        if (this.isDemo) { this.monterLaVueDuTableau(racine, themes); return; }

        // LES ADVERSAIRES ROBOTS : ce qu'une course de classe montrera, sans
        // réseau. Je cours dans le couloir du milieu, eux autour.
        const combien = Math.max(0, Math.min(7, Number(p.adversaires) || 0));
        const distance = FORMATS_SN[format].metres || 0;
        const robots = combien ? robotsDeDemo(graine, combien, { distanceArrivee: distance }) : [];
        const monCouloir = Math.floor((combien + 1) / 2);
        robots.forEach((r, i) => { r.couloir = i < monCouloir ? i : i + 1; });

        this.jeu = monterSprint(racine, {
            graine, themes, format,
            couloir: combien ? monCouloir : 0,
            prenom: 'Toi',
            autres: combien ? () => this.positionsDes(robots) : null,
            surReponse: (r) => this.rapporter(r),
            surFin: (b) => this.courseFinie(b),
            rejouer: !this.dansUnParcours()
        });
    }

    dansUnParcours() {
        return !!(state.activeSequenceRunner && state.activeSequenceRunner.step);
    }

    /** Où en sont les robots, d'après l'horloge de la course. */
    positionsDes(robots) {
        const etat = this.jeu && this.jeu.etat();
        if (!etat || !etat.departA) return [];
        const enCourse = etat.phase === 'course' || etat.phase === 'arrive' || etat.phase === 'fini';
        const t = enCourse ? (Date.now() - etat.departA) / 1000 : 0;
        return robots.map((r) => ({ id: r.id, prenom: r.prenom, couloir: r.couloir, ...r.position(t) }));
    }

    /**
     * LA VIGNETTE DU CATALOGUE EST LA VUE DU TABLEAU : six robots sur 100 m,
     * la caméra sur la tête de course, et l'on recommence quatre secondes
     * après la dernière arrivée.
     */
    monterLaVueDuTableau(racine, themes) {
        let depart = Date.now() + 2500;
        let tour = 0;
        let robots = robotsDeDemo(`vitrine-${tour}`, 6, { distanceArrivee: 100 });
        let toutArrive = null;
        this.jeu = monterSprint(racine, {
            spectateur: true, themes, format: 'm100', departA: depart,
            autres: () => {
                const t = (Date.now() - depart) / 1000;
                const liste = robots.map((r) => ({ id: r.id, prenom: r.prenom, couloir: r.couloir, ...r.position(Math.max(0, t)) }));
                if (liste.every((c) => c.arrive)) {
                    if (!toutArrive) toutArrive = Date.now();
                    else if (Date.now() - toutArrive > 4000 && this.jeu) {
                        tour++;
                        robots = robotsDeDemo(`vitrine-${tour}`, 6, { distanceArrivee: 100 });
                        depart = Date.now() + 3000;
                        toutArrive = null;
                        this.jeu.nouveauDepart(depart);
                    }
                }
                return liste;
            }
        });
    }

    // Tout part de render() et des boutons du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /** Chaque calcul au carnet, sans faire avancer le compte de l'étape. */
    rapporter(r) {
        if (this.isDemo || !r || !r.calcul) return;
        const c = r.calcul;
        const concept = competenceDuCalcul(c);
        const questionText = c.texte;
        // L'ÉNONCÉ PORTE LE RANG DU PORTIQUE dans `itemSeed` : deux fois
        // « 6 × ? = 42 » dans la même course sont deux questions, mais une
        // mauvaise touche puis la bonne sur le même portique sont deux essais
        // de la même.
        const itemSeed = `sprint:${this.partie}:${c.rang}`;
        if (r.juste) {
            this.onCorrectAnswer(null, concept, {
                questionText, given: String(r.donne), expected: String(c.reponse), partiel: true, itemSeed
            });
        } else {
            this.onWrongAnswer(null, {
                concept, questionText, partiel: true, silencieux: true, itemSeed,
                input: r.accrochage ? 'pas de réponse à temps' : String(r.donne),
                expected: String(c.reponse),
                customMessage: `${c.resolu}`
            });
        }
    }

    /** La course est finie : le verdict, et l'étape qui se clôt (ou se rejoue). */
    courseFinie(b) {
        if (this.isDemo) return null;
        const seuil = seuilDe(this.params);
        const reussi = courseReussie(b, seuil);
        const j = justesse(b);
        const message = reussi
            ? `Course réussie : ${j} % de calculs justes (il en fallait ${seuil} %).`
            : `${j} % de calculs justes : il en faut ${seuil} %. Rejoue !`;
        if (!this.dansUnParcours()) return { message, reussi };
        if (reussi || this.enEvaluation) {
            const quoi = FORMATS_SN[b.format] ? `Sprint numérique — ${FORMATS_SN[b.format].titre}` : 'Sprint numérique';
            this.terminerPartie({
                gagne: reussi, quoi,
                obtenu: `${b.justes} justes sur ${b.justes + b.erreurs + b.accrochages} (${j} %)`,
                conseil: message
            });
            return { message, reussi };
        }
        // En apprentissage, une course ratée se rejoue d'un geste.
        return { message, reussi, rejouer: true };
    }

    pause() {
        if (this.jeu) { this.jeu.arreter(); this.jeu = null; }
        super.pause();
    }
}

export function engineSprintNumerique(container, isDemo, params) {
    const game = new SprintNumerique(container, isDemo, params);
    game.start();
    return game;
}
