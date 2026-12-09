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
    CHAPITRES_PRISMA, THEMES_PRISMA, DIFFICULTES_PRISMA, STYLES_PRISMA, NOMBRES_PRISMA,
    reglage, verrousPrisma, competencePrisma, competenceDuPortail, cadragePrisma,
    chapitresCoches, themesCoches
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

    /* AU TÉLÉPHONE, UN BANDEAU RESSERRÉ. Rémy, remarque 94 : « Oui carrément ».
       MESURÉ à 390 px : le bandeau du jeu prenait 38 % de la hauteur, en
       quatre rangées — les boutons d'outils débordaient à droite, et la case
       visée tombait sous lui. Sous 640 px (le seuil où le jeu de Rémy passe
       lui-même en mise en page tactile), deux rangées et une ligne :
         · le menu, le titre du niveau, et « Gardien / Cible » ;
         · les six outils, en icônes — leur nom reste lu par le lecteur
           d'écran, et leur bulle d'aide reste au survol ;
         · les coups et la chaîne de calcul.
       Les sélecteurs de présentation et de nombre de gemmes quittent le
       bandeau et la fenêtre de calcul : ce sont des réglages, ils restent sur
       l'écran d'accueil du jeu. Rien ne change au-dessus de 640 px. */
    .pr-mot { white-space: nowrap; }
    @media (max-width: 639px) {
        #screen-hud { padding: 8px; }
        .pr-rangee { display: grid !important; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; align-items: stretch; }
        .pr-gauche { min-width: 0; gap: 6px; }
        .pr-gauche > .glass-panel { min-width: 0; display: flex; align-items: center; padding: 4px 10px; }
        #hud-chapter-label { display: none; }
        #hud-level-title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pr-centre { padding: 2px 10px; gap: 8px; }
        .pr-centre .uppercase { font-size: 9px; letter-spacing: .04em; }
        .pr-outils { grid-column: 1 / -1; justify-content: space-between; gap: 4px; }
        .pr-outils > button { flex: 1 1 0; min-height: 40px; padding: 0; display: flex; align-items: center; justify-content: center; font-size: 1rem; }
        #btn-hud-menu { min-width: 40px; min-height: 40px; padding: 0 10px; font-size: 1rem; }
        .pr-outils .pr-mot, #btn-hud-menu .pr-mot {
            position: absolute; width: 1px; height: 1px; overflow: hidden;
            clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap;
        }
        .pr-sous { flex-wrap: nowrap !important; gap: 6px; }
        #hud-stats-campaign > :nth-child(n+3), #hud-stats-endless > :nth-child(n+5) { display: none !important; }
        #hud-stats-campaign, #hud-stats-endless { flex-shrink: 0; }
        #hud-equation-strip { min-width: 0; flex: 1 1 auto; }
        #live-style-switcher, #live-count-switcher { display: none !important; }
        #hint-banner, #toast-banner, #deadlock-banner { padding: 6px 10px; }
    }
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
        // LE CHOIX DE PRÉSENTATION SE LIT AVANT LE JEU : en démarrant, il
        // réécrit lui-même sa présentation en mémoire pour accorder ses
        // boutons, et l'on ne distinguerait plus « choisi » de « par défaut ».
        // MESURÉ : l'Astrolabe du téléphone ne s'appliquait jamais.
        try { this.styleChoisi = localStorage.getItem('prisma6_answer_style'); } catch (e) { this.styleChoisi = null; }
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

        this.resserrerLeBandeau();
        this.cadrer(app);
        this.garderDansLeCadre(app);
        this.presentationDuTelephone(app);
        this.ignorerLeClicFantome(app);

        if (this.isDemo) { this.montrer(); return; }
        this.appliquerLesReglages();
    }

    /**
     * DES CROCHETS POUR LE BANDEAU RESSERRÉ (voir RETOUCHES). Les rangées du
     * jeu n'ont pas d'identifiant : on les retrouve par les boutons qui en ont
     * un, et le nom de chaque outil passe dans sa propre case, pour que le
     * téléphone puisse n'en garder que l'icône.
     */
    resserrerLeBandeau() {
        const R = this.racine;
        const id = (x) => R.getElementById(x);
        const marquer = (el, classe) => { if (el) el.classList.add(classe); };
        const gauche = id('btn-hud-menu') && id('btn-hud-menu').parentElement;
        marquer(gauche, 'pr-gauche');
        marquer(gauche && gauche.parentElement, 'pr-rangee');
        marquer(id('hud-current-val') && id('hud-current-val').closest('.glass-panel'), 'pr-centre');
        marquer(id('btn-overview') && id('btn-overview').parentElement, 'pr-outils');
        marquer(id('hud-equation-strip') && id('hud-equation-strip').parentElement, 'pr-sous');
        for (const b of ['btn-hud-menu', 'btn-overview', 'btn-undo', 'btn-restart', 'btn-hint']) {
            const bouton = id(b);
            const texte = bouton ? bouton.textContent.trim() : '';
            const blanc = texte.indexOf(' ');
            if (blanc < 0) continue;
            const icone = document.createElement('span');
            icone.setAttribute('aria-hidden', 'true');
            icone.textContent = texte.slice(0, blanc);
            const mot = document.createElement('span');
            mot.className = 'pr-mot';
            mot.textContent = ` ${texte.slice(blanc + 1)}`;
            bouton.replaceChildren(icone, mot);
        }
    }

    /**
     * LA CAMÉRA, CADRÉE POUR L'ÉCRAN — voir « cadragePrisma » dans
     * prismaRegles.js. Le jeu recalcule sa projection à chaque changement de
     * taille ; on passe juste avant lui, pour que l'angle et le recul suivent
     * l'écran qu'on tourne. Le tir de rayon qui trouve la dalle touchée et la
     * position des étiquettes lisent la même caméra : ils restent d'accord.
     */
    cadrer(app) {
        const cam = app.camera;
        const projeter = cam.updateProjectionMatrix.bind(cam);
        cam.updateProjectionMatrix = () => {
            const { fov, recul } = cadragePrisma(app.largeur(), app.hauteur());
            cam.fov = fov;
            app.recul = recul;
            projeter();
        };
        cam.updateProjectionMatrix();
    }

    /**
     * AU TÉLÉPHONE, LES PROPOSITIONS EN ASTROLABE — si l'élève n'a rien choisi.
     *
     * La présentation par défaut du jeu fait tourner les gemmes autour du
     * gardien, dans la scène 3D. Sur 350 px de large, et la caméra reculée
     * pour voir le plateau, six gemmes se chevauchent : MESURÉ au chapitre 6,
     * six étiquettes et six « 5 + 7 » empilés dans un cercle de 130 px.
     * L'Astrolabe de Rémy est dessiné à l'écran, en pétales qu'on touche du
     * doigt, et ne dépend pas de la caméra.
     *
     * CE N'EST PAS RETENU : le jeu mémorise la présentation choisie, et ce
     * choix-là, l'élève ne l'a pas fait. Celle qu'il choisira sur l'écran
     * d'accueil — « Rayons 3D » compris — sera respectée, ici comme ailleurs.
     */
    presentationDuTelephone(app) {
        if (app.largeur() >= 640 || this.styleChoisi) return;
        app.setAnswerDisplayStyle('astrolabe');
        try { localStorage.removeItem('prisma6_answer_style'); } catch (e) { /* rien à oublier */ }
    }

    /**
     * LES ÉTIQUETTES RESTENT DANS LE CADRE. Le jeu place ses propositions à
     * l'écran d'après la scène 3D, à chaque image ; au bord d'un écran étroit,
     * une gemme pouvait n'y montrer que la moitié de son nombre — MESURÉ à
     * 390 px, deux sur six. On passe juste après lui, et ce qui dépasse est
     * ramené à quatre pixels du bord. Ce qui est déjà dedans ne bouge pas : sur
     * un grand écran, rien ne change.
     */
    garderDansLeCadre(app) {
        const placer = app.updateFloatingOverlays.bind(app);
        app.updateFloatingOverlays = () => {
            placer();
            if (!app.pendingAstralMove) return;
            const w = app.largeur(), h = app.hauteur(), marge = 4;
            this.racine.querySelectorAll('#astral-orbs-container > *, #astral-center-pill').forEach((el) => {
                const dw = el.offsetWidth / 2, dh = el.offsetHeight / 2;
                if (!dw || !dh) return;
                const x = parseFloat(el.style.left), y = parseFloat(el.style.top);
                if (Number.isFinite(x)) {
                    const nx = Math.min(w - dw - marge, Math.max(dw + marge, x));
                    if (nx !== x) el.style.left = `${nx}px`;
                }
                if (Number.isFinite(y)) {
                    const ny = Math.min(h - dh - marge, Math.max(dh + marge, y));
                    if (ny !== y) el.style.top = `${ny}px`;
                }
            });
        };
    }

    /**
     * LE TOUCHER QUI OUVRE UN CALCUL N'Y RÉPOND PAS.
     *
     * MESURÉ au téléphone (tools/tmp/prisma/toucherFantome.mjs) : toucher la
     * dalle « + 2 », et rien d'autre, enregistrait « 2 + 2 = 22 » — une faute
     * que l'élève n'avait pas commise, qui partait au carnet et lui retirait le
     * premier coup du portail. Le jeu ouvre le calcul quand le doigt se LÈVE ;
     * le navigateur envoie ENSUITE le « clic » de ce même toucher à ce qui se
     * trouve maintenant sous le doigt — un pétale de l'Astrolabe, qui entoure
     * le gardien et recouvre justement les dalles voisines. À la souris, le
     * clic va à ce qu'on avait pressé (la scène) : l'ordinateur ne le voit pas.
     *
     * Une demi-seconde après un pas, un clic sur une proposition, un pont ou
     * la virgule est donc ignoré : c'est l'écho du pas, pas une réponse. Aucun
     * élève ne lit un calcul et choisit en moins de temps que cela.
     */
    ignorerLeClicFantome(app) {
        const pas = app.tryMoveTo.bind(app);
        app.tryMoveTo = (tx, tz) => { this.dernierPas = performance.now(); return pas(tx, tz); };
        this.racine.addEventListener('click', (e) => {
            if (!this.dernierPas || performance.now() - this.dernierPas > 500) return;
            const cible = e.target instanceof Element ? e.target : null;
            if (!cible || !cible.closest('#astral-ring-overlay, #sliding-comma-overlay, #bridge-tags-overlay')) return;
            e.stopImmediatePropagation();
            e.preventDefault();
        }, true);
    }

    /** Le départ que le professeur a choisi, par les boutons du jeu lui-même. */
    appliquerLesReglages() {
        const q = (sel) => this.racine.querySelector(sel);
        // LA PRÉSENTATION ET LE NOMBRE DE PROPOSITIONS D'ABORD (remarque 144),
        // par les boutons du jeu : c'est ce que ferait l'élève sur l'accueil,
        // et le jeu les applique à tous ses écrans (bandeau, calcul en cours).
        const style = reglage(STYLES_PRISMA, this.params.presentation, 'choix');
        if (style !== 'choix') {
            const b = q(`.style-select-btn[data-style="${style}"]`);
            if (b) b.click();
        }
        const combien = reglage(NOMBRES_PRISMA, this.params.propositions, 'choix');
        if (combien !== 'choix') {
            const b = q(`.count-select-btn[data-count="${combien}"]`);
            if (b) b.click();
        }
        const depart = reglage({ menu: 1, campagne: 1, infini: 1 }, this.params.depart, 'menu');
        if (depart === 'campagne') {
            // UN CHAPITRE : son bouton, comme le ferait l'élève. PLUSIEURS : le
            // filtre du jeu prend la liste (remarque 145), aucun bouton ne la dit.
            const chaps = chapitresCoches(this.params.chapitre);
            if (chaps && chaps.length === 1) {
                const filtre = q(`.chap-filter-btn[data-chap="${chaps[0]}"]`);
                if (filtre) filtre.click();
            } else if (chaps && this.app) {
                this.app.selectedChapterFilter = chaps;
            }
            q('#btn-open-campaign').click();
        } else if (depart === 'infini') {
            const themes = themesCoches(this.params.theme);
            // Plusieurs thèmes : le défi les alterne (voir le moteur) ; un seul,
            // ou tous : le bouton du jeu, comme avant.
            if (themes && themes.length > 1 && this.app) this.app.endlessTheme = themes;
            const theme = themes && themes.length > 1 ? null
                : q(`.endless-theme-btn[data-theme="${themes ? themes[0] : 'all'}"]`);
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
