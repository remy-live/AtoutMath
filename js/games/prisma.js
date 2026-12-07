// PRISMA 6ÈME — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 7 décembre, en joignant sa page : « j'ai fait ce jeu ». Choix retenu :
// « L'intégrer au catalogue » — comme Star Multi, un exercice de sixième qu'on
// pose dans une séance ou qu'on envoie par lien, avec les erreurs de calcul au
// carnet. Le jeu reste le sien : il est dans prismaMoteur.js, porté tel quel.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI — rien d'autre n'a bougé :
//
//   · THREE.JS EST SERVI AVEC L'APPLICATION (vendor/three, la version r128
//     que sa page appelait), et CHARGÉ À L'OUVERTURE DU JEU SEULEMENT : 603 Ko
//     que personne ne paie s'il n'ouvre pas PRISMA. Sa page le prenait sur un
//     CDN, que la politique de sécurité du logiciel refuse (script-src 'self')
//     et qu'une salle derrière un filtre n'atteint pas.
//   · TAILWIND EST TRADUIT EN CSS UNE FOIS POUR TOUTES (TAILWIND_PRISMA, 22 Ko,
//     les seules classes que le jeu emploie). Sa page faisait tourner le
//     compilateur de Tailwind dans le navigateur, à chaque ouverture.
//   · LES POLICES SONT SERVIES AVEC L'APPLICATION (vendor/prisma) : Cinzel pour
//     les titres gravés, JetBrains Mono pour les nombres. Inter devient Outfit,
//     la police du logiciel — une troisième police pour le texte courant
//     n'aurait rien dit de plus.
//   · LE JEU VIT DANS UNE BOÎTE, PAS DANS LA FENÊTRE : une racine d'ombre (ses
//     styles n'en sortent pas, ceux du logiciel n'y entrent pas), une taille
//     prise sur la boîte et non sur la fenêtre, des écouteurs qu'on détache et
//     une boucle qu'on arrête en quittant. Sans cela, l'animation 3D tournait
//     encore derrière le menu après la sortie.
//   · LE « MODE LIBRE » EST CACHÉ : on s'y déplace sans calculer. Dans le
//     logiciel, le calcul EST l'exercice — un portail franchi sans un seul
//     calcul compterait comme un travail fait.
//   · CE QUE LE JEU DIT REMONTE AU CARNET : voir « rapporter », plus bas.

import { BaseGame } from '../core/BaseGame.js';
import { poserThree, STYLE_PRISMA, TAILWIND_PRISMA, GABARIT_PRISMA, PrismaGame } from './prismaMoteur.js';
import {
    CHAPITRES_PRISMA, THEMES_PRISMA, DIFFICULTES_PRISMA,
    reglage, verrousPrisma, competencePrisma, competenceDuPortail
} from './prismaRegles.js';

/* ────────────────────────── LES DÉPENDANCES ─────────────────────────────── */

let promesseThree = null;

/**
 * CHARGER THREE.JS, UNE FOIS. Même forme que le chargeur de jsPDF
 * (ui/printSheet.js) : une balise script vers ./vendor, une promesse gardée,
 * oubliée si le chargement échoue — pour qu'un second essai, réseau revenu,
 * reparte au lieu de rendre le même échec.
 */
export function chargerThree() {
    if (typeof window !== 'undefined' && window.THREE && window.THREE.WebGLRenderer) {
        return Promise.resolve(window.THREE);
    }
    if (!promesseThree) {
        promesseThree = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = './vendor/three/three.min.js';
            s.onload = () => {
                if (window.THREE && window.THREE.WebGLRenderer) resolve(window.THREE);
                else { promesseThree = null; reject(new Error('three.js illisible')); }
            };
            s.onerror = () => { promesseThree = null; reject(new Error('three.js inaccessible')); };
            document.head.appendChild(s);
        });
    }
    return promesseThree;
}

/**
 * LES POLICES DU JEU, DANS LE DOCUMENT. Une règle @font-face posée dans une
 * racine d'ombre n'y est pas chargée par Chromium (voir vendor/prisma/
 * polices.css) : la feuille va donc dans la tête de la page, une seule fois.
 */
function poserLesPolices() {
    if (document.querySelector('link[data-prisma-polices]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = './vendor/prisma/polices.css';
    l.setAttribute('data-prisma-polices', '');
    document.head.appendChild(l);
}

/* ────────────────────────── LES STYLES ──────────────────────────────────── */

/**
 * CE QUE LE LOGICIEL AJOUTE AUX STYLES DU JEU — et seulement cela.
 * (Sans accent grave dans ce gabarit : il fermerait la chaîne.)
 */
const RETOUCHES = `
    #btn-mode-free, #hud-calc-mode-pill, #hud-endless-calc-pill { display: none !important; }
    .pr-attente {
        position: absolute; inset: 0; z-index: 60; display: flex; align-items: center;
        justify-content: center; padding: 24px; text-align: center; background: #070b19;
        color: #a5f3fc; font: 700 1rem/1.4 'Outfit', system-ui, sans-serif;
    }
    .pr-attente[hidden] { display: none; }
    .pr-attente.pr-echec { color: #fecdd3; }
`;

/* ────────────────────────── LE JEU ──────────────────────────────────────── */

export class Prisma extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'prisma');
        // PAS DE « tempsReel » : le plateau attend l'élève, rien n'arrive
        // pendant qu'il lit (c'est le critère de tests/correctionQuiAttend).
        // Ce qu'on voulait éviter — une carte du logiciel posée sur le plateau
        // — l'est par « silencieux », plus bas : le jeu écrit ses corrections
        // lui-même (« ❌ 4,7 n'est pas exact : × 100 décale la virgule de 2
        // rangs »), et mieux que ne le ferait une carte.
        this.manche = 0;
        // UNE PARTIE A SON NOM, pour que ses questions ne se confondent pas
        // avec celles d'une autre séance : la manche 1 d'aujourd'hui n'est pas
        // celle d'hier, qui était peut-être un autre niveau.
        this.partie = Date.now().toString(36);
        this.portails = 0;
        this.franchis = new Set();
        this.competencesDuNiveau = new Map();
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'pr-hote';
        // transform : les écrans du jeu sont en position fixe (sa page occupait
        // toute la fenêtre) ; une transformation sur la boîte en fait le repère
        // de ces écrans, qui restent donc DANS la boîte, sous l'en-tête de la
        // séance, au lieu de recouvrir tout le logiciel.
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:420px;'
            + 'overflow:hidden;transform:translateZ(0);background:#070b19;';
        this.container.appendChild(hote);
        this.hote = hote;
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${TAILWIND_PRISMA}${STYLE_PRISMA}${RETOUCHES}${verrousPrisma(this.params)}</style>`
            + `<div class="pr-app">${GABARIT_PRISMA}</div>`
            + '<div class="pr-attente" role="status">Le sanctuaire se construit…</div>';
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES (voir tools/sondePrisma.mjs).
        hote.jeuPrisma = this;
        poserLesPolices();

        chargerThree().then((THREE) => {
            if (this.arrete) return;
            poserThree(THREE);
            this.lancer();
        }).catch(() => this.direLEchec('three.js n\'a pas pu être chargé.'));
    }

    /** Le décor est prêt : on construit le jeu, puis on applique les réglages. */
    lancer() {
        let app;
        try {
            app = new PrismaGame(this.racine, { surReponse: (r) => this.rapporter(r) });
        } catch (e) {
            // SANS WEBGL, PAS DE TEMPLE : une vieille tablette, ou la 3D coupée
            // par l'établissement. On le dit, au lieu d'un cadre noir.
            this.direLEchec('Cet appareil n\'affiche pas la 3D (WebGL).');
            return;
        }
        this.app = app;
        // CHAQUE NIVEAU OUVERT EST UNE NOUVELLE MANCHE : les compétences du
        // niveau repartent de zéro avec lui, et le défi infini compte ses
        // portails en manches (voir « portailFranchi »).
        const charger = app.loadLevel.bind(app);
        app.loadLevel = (niveau, campagne) => {
            this.manche++;
            this.competencesDuNiveau = new Map();
            return charger(niveau, campagne);
        };
        app.setActiveCalcMode(true);
        app.demarrer();
        const attente = this.racine.querySelector('.pr-attente');
        if (attente) attente.hidden = true;
        // LA RANGÉE « MODE D'APPRENTISSAGE » DE L'ACCUEIL PART AVEC LE MODE
        // LIBRE : il n'en resterait qu'un bouton seul, qui ne choisit rien.
        const libre = this.racine.getElementById('btn-mode-free');
        const rangee = libre && libre.parentElement && libre.parentElement.parentElement;
        if (rangee) rangee.style.display = 'none';
        // Et les deux réglages qui restent se renumérotent : « 2. » et « 3. »
        // sous une rangée disparue font chercher le « 1. ».
        this.racine.querySelectorAll('#menu-calc-options > div > div:first-child').forEach((titre) => {
            const t = titre.firstChild;
            if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^(\s*)([23])\. /, (m, e, n) => `${e}${Number(n) - 1}. `);
        });

        if (this.isDemo) { this.montrer(); return; }
        this.appliquerLesReglages();
    }

    /** Le départ que le professeur a choisi, par les boutons du jeu lui-même. */
    appliquerLesReglages() {
        const q = (sel) => this.racine.querySelector(sel);
        const depart = reglage({ menu: 1, campagne: 1, infini: 1 }, this.params.depart, 'menu');
        if (depart === 'campagne') {
            const chap = reglage(CHAPITRES_PRISMA, this.params.chapitre, 'all');
            const filtre = q(`.chap-filter-btn[data-chap="${chap}"]`);
            if (filtre) filtre.click();
            q('#btn-open-campaign').click();
        } else if (depart === 'infini') {
            const theme = q(`.endless-theme-btn[data-theme="${reglage(THEMES_PRISMA, this.params.theme, 'all')}"]`);
            const diff = q(`.endless-diff-btn[data-diff="${reglage(DIFFICULTES_PRISMA, this.params.difficulte, '1')}"]`);
            if (theme) theme.click();
            if (diff) diff.click();
            q('#btn-start-endless').click();
        }
    }

    /** L'aperçu du catalogue : le premier sanctuaire, vu d'en haut, sans un geste. */
    montrer() {
        const q = (sel) => this.racine.querySelector(sel);
        q('#btn-open-campaign').click();
        const premier = q('#levels-grid button');
        if (premier) premier.click();
    }

    direLEchec(phrase) {
        const attente = this.racine && this.racine.querySelector('.pr-attente');
        if (!attente) return;
        attente.hidden = false;
        attente.classList.add('pr-echec');
        attente.textContent = `PRISMA ne peut pas s'ouvrir : ${phrase}`;
    }

    // Tout part de render() et des boutons de l'accueil du jeu.
    runDemoSequence() { }
    startGameLoop() { }

    /**
     * CE QUE LE JEU DIT, AU CARNET DE L'ÉLÈVE.
     *
     * L'ÉTAPE SE COMPTE EN PORTAILS, ET LES CALCULS SONT SES MORCEAUX. Un
     * niveau demande trois à six calculs ; c'est le PORTAIL franchi qui est
     * le travail fini — comme l'opération posée, dont chaque chiffre nourrit
     * le carnet sans faire avancer le compte (voir « partiel » dans
     * BaseGame et core/grading.js). Ainsi :
     *
     *   · chaque calcul, juste ou faux, va au carnet et aux statistiques, à sa
     *     compétence, avec la réponse donnée et l'attendue ;
     *   · chaque portail est une question de l'étape, réussie du premier coup
     *     s'il a été franchi SANS UNE ERREUR DE CALCUL. Un portail atteint à
     *     force d'essais est atteint, mais la note sait qu'il a fallu essayer.
     */
    rapporter(r) {
        if (this.isDemo || !r) return;
        if (r.quoi === 'portail') { this.portailFranchi(r); return; }
        const concept = competencePrisma(r);
        if (concept) this.competencesDuNiveau.set(concept, (this.competencesDuNiveau.get(concept) || 0) + 1);
        const questionText = r.quoi === 'pont' ? r.calcul : `${r.calcul} = ?`;
        // LES ESSAIS NE SE COMPTENT PAS ICI. Une fausse gemme, puis la bonne :
        // c'est le même énoncé deux fois de suite, et l'entonnoir de
        // core/state.js (identifierLaQuestion) en fait le premier puis le
        // second essai de la même question. Le compter ici, c'était le compter
        // deux fois — tests/noteHonnete.test.mjs veille à ce qu'on ne s'y
        // remette pas.
        if (r.juste) {
            this.onCorrectAnswer(null, concept, { questionText, given: r.donne, expected: r.attendu, partiel: true });
        } else {
            this.onWrongAnswer(null, {
                concept, questionText, input: r.donne, expected: r.attendu, partiel: true, silencieux: true
            });
        }
    }

    portailFranchi(r) {
        this.portails++;
        // LA COMPÉTENCE DU PORTAIL : ce que le niveau enseigne (voir
        // « competenceDuPortail », dans prismaRegles.js).
        const niveau = this.app && this.app.levelData;
        const concept = competenceDuPortail(niveau, this.competencesDuNiveau);
        const erreurs = Number(r.erreurs) || 0;
        const titre = r.titre || (niveau && niveau.title) || '';
        // UN NIVEAU DE LA CAMPAGNE EST UNE QUESTION, MÊME REJOUÉ. Le bouton
        // « Rejouer » du bilan relance le même sanctuaire : compté comme un
        // portail neuf, il laissait finir une étape de trois portails en
        // refaisant trois fois le premier niveau. Rejoué, il est un second
        // essai de la même question — l'étape attend trois niveaux DIFFÉRENTS.
        // Le défi infini, lui, fabrique un sanctuaire neuf à chaque portail, et
        // reprend ses numéros à 101 quand on le relance : il se compte en
        // manches.
        const question = r.mode === 'endless' ? `infini:${this.manche}` : `niveau:${r.niveau}`;
        // ET REJOUÉ SANS FAUTE, IL N'EST PAS « DU PREMIER COUP » : le premier
        // coup, c'était la première traversée.
        const dejaFranchi = this.franchis.has(question);
        this.franchis.add(question);
        this.onCorrectAnswer(null, concept, {
            questionText: r.mode === 'endless'
                ? `Franchir un portail du défi infini (« ${titre} »)`
                : `Franchir le portail « ${titre} » (niveau ${r.niveau})`,
            expected: 'franchi',
            given: `franchi en ${r.coups} coup${r.coups > 1 ? 's' : ''}, ${erreurs ? `${erreurs} erreur${erreurs > 1 ? 's' : ''} de calcul` : 'sans erreur'}`,
            attemptIndex: (erreurs || dejaFranchi) ? 1 : 0,
            itemSeed: `prisma:portail:${this.partie}:${question}`
        });
    }

    pause() {
        this.arrete = true;
        if (this.app) this.app.arreter();
        super.pause();
    }
}

export function enginePrisma(container, isDemo, params) {
    const game = new Prisma(container, isDemo, params);
    game.start();
    return game;
}
