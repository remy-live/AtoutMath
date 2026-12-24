// LE TANGRAM — à l'écran.
//
// Les sept pièces sont posées à côté de la figure, à leur vraie taille, comme
// sur une table. On les prend au doigt ou à la souris, on les tourne par
// quarts de tour, et le parallélogramme — la seule pièce dont le miroir ne se
// superpose pas — se retourne. Quand une pièce arrive au bon endroit dans la
// bonne orientation, elle se cale toute seule : c'est le clic satisfaisant du
// puzzle en bois, et c'est aussi ce qui rend la victoire vérifiable.
//
// Ce n'est pas un jeu de patience déguisé : chaque pièce annonce sa fraction
// de la figure (1/4, 1/8, 1/16), et la figure terminée pose UNE question
// d'aire. Le tangram sert à voir que deux formes différentes peuvent couvrir
// la même surface — sans cela, il ne resterait qu'un joli casse-tête.
//
// SOIXANTE-DIX-SEPT FIGURES ET TROIS AIDES. Rémy : « tu peux améliorer et
// compléter et rajouter les tangram ». Il y en avait cinq, toujours dans le même
// ordre. Le professeur choisit maintenant les familles, la difficulté et ce que
// l'élève voit : les traits de découpe, la silhouette, ou seulement un petit
// modèle à reproduire à côté, sans rien à recouvrir.

import { BaseGame } from '../core/BaseGame.js';
import { makeRng } from '../core/ids.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../core/demoPointer.js';
import { meneurDemo } from '../core/meneurDemo.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import {
    PIECES, FIGURES, FAMILLES, pieceDe, retournable, boite, centre, sommetsPlaces, piecesPlacees,
    questionDe, figuresPour, contoursVus, piecesVues, tournerVue, carreaux, memeFigure, nomDansLaPhrase
} from '../core/tangram.js';

const COMPETENCE = 'geo.aires.tangram';
// LE RAYON DU « CLIC » D'AIMANT, en unités du monde. Les sommets des pièces sont
// sur des nœuds PAIRS : le nœud le plus proche est à 1,41 au pire. On va un peu
// au-delà pour essayer le voisin quand le plus proche est déjà occupé.
const TOLERANCE = 2.1;
const MARGE = 1.2;
const ECART = 1;            // entre deux pièces de la réserve

const suite = (poly) => poly.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' ');
const chemin = (boucles) => boucles.map(l => 'M' + l.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L') + 'Z').join('');
const glisser = (poly, dx, dy) => poly.map(([x, y]) => [x + dx, y + dy]);

/** Une vignette de figure : sa silhouette, et rien de ses pièces. */
function vignette(figure) {
    const c = contoursVus(figure), b = boite(c.flat());
    const cote = Math.max(b.x1 - b.x0, b.y1 - b.y0) + 1;
    const x = (b.x0 + b.x1 - cote) / 2, y = (b.y0 + b.y1 - cote) / 2;
    return `<svg viewBox="${x.toFixed(2)} ${y.toFixed(2)} ${cote.toFixed(2)} ${cote.toFixed(2)}" aria-hidden="true">
        <path d="${chemin(c)}" fill="currentColor" fill-rule="evenodd"></path></svg>`;
}

/** La réserve, des plus grandes pièces aux plus petites. */
const RESERVE = ['grand1', 'grand2', 'moyen', 'carre', 'parallelo', 'petit1', 'petit2'];

class Tangram extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'tangram');
        this.rng = makeRng(this.params.seed);
        this.liste = figuresPour(this.params, isDemo ? null : this.rng);
        this.figureCourante = 0;
        this.montees = new Set();
        this.aides = 0;
    }

    /**
     * CE QUE L'ÉLÈVE VOIT de la figure : ses traits de découpe, sa silhouette,
     * ou un petit modèle à côté. « Un peu moins d'aide à chaque fois » passe de
     * l'un à l'autre toutes les deux figures.
     */
    get vue() {
        const v = this.params.aide || 'silhouette';
        if (v !== 'progressif') return ['traits', 'silhouette', 'modele'].includes(v) ? v : 'silhouette';
        return ['traits', 'silhouette', 'modele'][Math.min(2, Math.floor(this.figureCourante / 2))];
    }

    render() {
        this.container.innerHTML = `
            <style>
                /* « size » et non « inline-size » : le plateau doit se borner à la
                   HAUTEUR disponible autant qu'à la largeur. Sans cela, un
                   téléphone couché offrait 780 px de large pour 390 de haut, le
                   plateau prenait ses 560 px de côté, et la réserve de pièces —
                   c'est-à-dire tout ce qu'on doit attraper — tombait sous
                   l'écran. */
                .tg-wrap {
                    display: flex; flex-direction: column; align-items: center; gap: 8px;
                    width: 100%; height: 100%; padding: 8px; box-sizing: border-box;
                    color: var(--text-main); overflow-y: auto; container-type: size;
                }
                .tg-tete { display: flex; gap: 10px; align-items: center; flex-wrap: wrap;
                    justify-content: center; font-size: .9rem; }
                .tg-nom { font-weight: 900; font-size: clamp(15px, 3.4cqw, 20px);
                    padding: 3px 14px; border-radius: 999px; color: #fff;
                    background: linear-gradient(135deg, #6366f1, #a855f7); }
                .tg-compte { color: var(--text-muted); font-weight: 700; }

                .tg-plateau {
                    /* « --tg-ratio » (largeur / hauteur du monde) est posé par le
                       jeu : il permet de convertir une contrainte de hauteur en
                       contrainte de largeur, la seule que le SVG suive. */
                    width: min(100cqw, 980px, 72cqh * var(--tg-ratio, 1)); max-width: 100%;
                    background: var(--bg-panel); border: 2px solid var(--border);
                    border-radius: 14px; padding: 4px; box-sizing: border-box;
                    touch-action: none; user-select: none; -webkit-tap-highlight-color: transparent;
                }
                .tg-plateau svg { width: 100%; height: auto; display: block; }

                /* LA SILHOUETTE : l'ombre qu'il faut remplir. */
                .tg-ombre { fill: color-mix(in srgb, var(--text-main) 13%, transparent);
                    stroke: var(--text-main); stroke-width: .18; stroke-linejoin: round; }
                /* LES TRAITS DE DÉCOUPE, pour commencer : on n'a plus qu'à trier. */
                .tg-trait { fill: none; stroke: color-mix(in srgb, var(--text-main) 55%, transparent);
                    stroke-width: .1; stroke-dasharray: .45 .3; stroke-linejoin: round; }
                /* LE MODÈLE À REPRODUIRE : une table vide, et la figure en petit. */
                .tg-table { fill: color-mix(in srgb, var(--primary, #4f46e5) 7%, transparent);
                    stroke: color-mix(in srgb, var(--primary, #4f46e5) 45%, transparent);
                    stroke-width: .12; stroke-dasharray: .8 .5; }
                .tg-modele { fill: var(--text-main); }
                .tg-legende { font-size: 1px; font-weight: 800; fill: var(--text-muted); text-anchor: middle; }
                .tg-tapis { fill: color-mix(in srgb, var(--text-main) 5%, transparent);
                    stroke: color-mix(in srgb, var(--text-main) 18%, transparent);
                    stroke-width: .1; stroke-dasharray: .6 .5; }

                .tg-piece { stroke: rgba(0,0,0,.45); stroke-width: .14; stroke-linejoin: round;
                    cursor: grab; }
                .tg-piece--prise { cursor: grabbing; filter: brightness(1.12) drop-shadow(0 .3px .6px rgba(0,0,0,.5)); }
                .tg-piece--posee { cursor: grab; }
                .tg-piece--choisie { stroke: var(--primary, #4f46e5); stroke-width: .32; }
                .tg-piece--montre { animation: tg-clignote .9s ease 3; }
                @keyframes tg-clignote { 50% { filter: brightness(1.6); } }
                /* LA FIGURE MONTÉE SALUE : elle se resserre et rebondit une fois. */
                .tg-fini { animation: tg-bravo .9s ease; transform-box: fill-box; transform-origin: 50% 100%; }
                .tg-fini .tg-piece { stroke: rgba(255,255,255,.75); stroke-width: .1; cursor: default; }
                @keyframes tg-bravo { 25% { transform: translateY(-.7px) rotate(-3deg); }
                    50% { transform: none; } 70% { transform: translateY(-.35px) rotate(2deg); } }
                @media (prefers-reduced-motion: reduce) { .tg-fini, .tg-piece--cale { animation: none; } }
                /* LA QUESTION PREND LA PLACE DES OUTILS. MESURÉ à 1366 × 768 : deux
                   réponses sur quatre tombaient sous l'écran. La figure est montée,
                   il n'y a plus rien à tourner : les boutons s'effacent et l'on
                   cadre sur elle. */
                .tg-wrap--question .tg-barre { display: none; }
                .tg-wrap--question .tg-plateau { width: min(100cqw, 980px, 50cqh * var(--tg-ratio, 1)); }
                /* LA GALERIE : toutes les figures de l'étape, celles qu'on a montées cochées. */
                .tg-galerie { position: absolute; inset: 0; z-index: 5; overflow-y: auto; padding: 10px;
                    box-sizing: border-box; background: var(--bg-panel); }
                .tg-galerie[hidden] { display: none; }
                .tg-galerie h4 { margin: 12px 0 6px; font-size: .92rem; }
                .tg-galerie-tete { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-weight: 800; }
                .tg-vignettes { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 7px; }
                .tg-vignette { position: relative; border: 1px solid var(--border); border-radius: 10px; padding: 6px 4px;
                    background: transparent; color: var(--text-main); font: inherit; font-size: .72rem; font-weight: 700; cursor: pointer; }
                .tg-vignette svg { width: 100%; height: 56px; display: block; margin-bottom: 3px; }
                .tg-vignette--ici { border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }
                .tg-vignette--faite { color: var(--success, #16a34a); }
                .tg-vignette--faite::after { content: '✓'; position: absolute; top: 3px; right: 6px; font-size: .9rem; }
                /* Le calage : la pièce se pose avec un petit rebond. */
                .tg-piece--cale { animation: tg-cale .32s ease; }
                @keyframes tg-cale { 40% { filter: brightness(1.35); } }

                .tg-barre { display: flex; gap: 7px; flex-wrap: wrap; justify-content: center; }
                .tg-btn {
                    border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main);
                    border-radius: 9px; cursor: pointer; font: inherit; font-weight: 700; padding: 7px 12px;
                }
                .tg-btn:disabled { opacity: .4; cursor: default; }
                .tg-btn--fort { border-color: var(--primary); background: var(--primary); color: #fff; }
                .tg-note { min-height: 2.4em; text-align: center; font-size: .87rem;
                    color: var(--text-muted); max-width: 620px; }
                .tg-note--ok { color: var(--success, #16a34a); font-weight: 700; }
                .tg-note--ko { color: var(--danger, #dc2626); font-weight: 600; }

                /* LA QUESTION D'AIRE, une fois la figure montée. */
                .tg-question { display: none; flex-direction: column; gap: 8px; align-items: center;
                    max-width: 560px; text-align: center; }
                .tg-question--vue { display: flex; }
                .tg-enonce { font-weight: 800; font-size: .96rem; }
                .tg-choix { display: flex; gap: 7px; flex-wrap: wrap; justify-content: center; }
                .tg-choix button {
                    border: 2px solid var(--border); background: var(--bg-panel); color: var(--text-main);
                    border-radius: 10px; cursor: pointer; font: inherit; font-weight: 700; padding: 8px 14px;
                }
                @media (hover: hover) {
                    .tg-choix button:hover { border-color: var(--primary); }
                }
                .tg-choix button.tg-juste { border-color: var(--success, #16a34a);
                    background: color-mix(in srgb, var(--success, #16a34a) 16%, var(--bg-panel)); }
                .tg-choix button.tg-faux { border-color: var(--danger, #dc2626);
                    background: color-mix(in srgb, var(--danger, #dc2626) 14%, var(--bg-panel)); }

                /* TÉLÉPHONE : LE PLATEAU PREND TOUT. Rémy : « que c'est petit
                   sur iPhone ». Le monde du tangram tient la silhouette ET la
                   réserve de pièces : chaque pièce n'a donc qu'un tiers du côté
                   du plateau, et tout ce que le plateau perd, la pièce le perd
                   trois fois. On lui rend les quarante pixels de marge du cadre
                   de jeu, et les commandes se resserrent pour lui laisser la
                   hauteur — c'est le seul jeu de l'application où l'on doit
                   attraper un objet du bout du doigt. */
                @container (max-width: 430px) {
                    .tg-btn { padding: 5px 8px; font-size: .78rem; }
                    .tg-tete { font-size: .78rem; gap: 6px; }
                    .tg-nom { padding: 2px 10px; }
                    .tg-wrap { gap: 5px; padding: 4px; }
                    .tg-barre { gap: 5px; }
                    .tg-note { min-height: 0; font-size: .78rem; line-height: 1.3; }
                }
                /* Écran couché : la note de bas de plateau ne réserve plus deux
                   lignes vides, elles poussaient la barre d'outils dehors. */
                @container (max-height: 460px) {
                    .tg-wrap { gap: 5px; padding: 5px; }
                    .tg-note { min-height: 0; font-size: .8rem; }
                    .tg-btn { padding: 5px 9px; font-size: .82rem; }
                }
                /* Le cadre de jeu garde vingt pixels de marge de chaque côté :
                   sur un téléphone, c'est un huitième de la surface du plateau,
                   et donc un huitième de chaque pièce. */
                @media (max-width: 560px) {
                    .canvas-area:has(.tg-wrap) { padding: 0; }
                }
            </style>
            <div class="tg-wrap">
                <div class="tg-tete">
                    <span class="tg-nom" data-nom></span>
                    <span class="tg-compte" data-compte></span>
                </div>
                <div class="tg-plateau" data-plateau></div>
                <div class="tg-barre">
                    <button type="button" class="tg-btn" data-tourner>↻ Tourner</button>
                    <button type="button" class="tg-btn" data-retourner>⇄ Retourner</button>
                    <button type="button" class="tg-btn" data-aide>💡 Aide-moi</button>
                    <button type="button" class="tg-btn" data-recommencer>↺ Recommencer</button>
                    <button type="button" class="tg-btn" data-suivante>Autre figure</button>
                    <button type="button" class="tg-btn" data-galerie-ouvrir>▦ Choisir</button>
                </div>
                <div class="tg-question" data-question>
                    <div class="tg-enonce" data-enonce></div>
                    <div class="tg-choix" data-choix></div>
                </div>
                <div class="tg-note" data-note></div>
                <div class="tg-galerie" data-galerie hidden></div>
            </div>`;
        this.plateauEl = this.container.querySelector('[data-plateau]');
        this.noteEl = this.container.querySelector('[data-note]');
        this.questionEl = this.container.querySelector('[data-question]');
        this.container.querySelector('[data-tourner]').onclick = () => this.tournerChoisie();
        this.container.querySelector('[data-retourner]').onclick = () => this.retournerChoisie();
        this.container.querySelector('[data-aide]').onclick = () => this.aider();
        this.container.querySelector('[data-recommencer]').onclick = () => this.poser(this.figureCourante);
        this.container.querySelector('[data-suivante]').onclick = () => this.showNext();
        const choisir = this.container.querySelector('[data-galerie-ouvrir]');
        choisir.hidden = this.liste.length < 2;
        choisir.onclick = () => this.ouvrirGalerie();

        // Le clavier double les boutons : R pour tourner, F pour retourner.
        this.surTouche = (e) => {
            if (this.isDemo || !this.isRunning || !this.choisie) return;
            if (e.key === 'r' || e.key === 'R') { e.preventDefault(); this.tournerChoisie(); }
            if (e.key === 'f' || e.key === 'F') { e.preventDefault(); this.retournerChoisie(); }
        };
        document.addEventListener('keydown', this.surTouche);

        // ON TOURNE LA TABLETTE : la réserve passe de dessous à côté. Les pièces
        // posées restent posées, les autres regagnent leur place.
        this.guet = new ResizeObserver(() => {
            if (!this.figure || this.prise || this.finie) return;
            if (this.meilleurAgencement().cote !== this.cote) { this.agencer(); this.dessiner(); this.choisir(null); }
        });
        this.guet.observe(this.container.querySelector('.tg-wrap'));
    }

    startGameLoop() { this.poser(0); }

    poser(index) {
        this.figureCourante = ((index % this.liste.length) + this.liste.length) % this.liste.length;
        this.figure = this.liste[this.figureCourante];
        this.finie = false;
        this.choisie = null;
        this.aides = 0;
        this.fermerGalerie();

        // LES EMPLACEMENTS D'UNE SOLUTION : ils ne servent qu'à « Aide-moi » et
        // aux traits de découpe. Le jeu, lui, accepte toute solution juste.
        this.slots = piecesPlacees(this.figure).map(p => ({
            famille: pieceDe(p.id).famille, quarts: p.quarts, flip: p.flip, nx: p.dx, ny: p.dy,
            sommets: p.sommets, cases: carreaux(p.sommets)
        }));
        this.casesFigure = new Set(carreaux(this.figure.contours));
        this.pieces = RESERVE.map(id => ({ id, quarts: 0, flip: 0, dx: 0, dy: 0, posee: false }));
        this.agencer();

        this.container.querySelector('[data-nom]').textContent = this.figure.nom;
        this.dessiner();
        this.majCompte();
        this.cacherQuestion();
        this.note(this.vue === 'modele'
            ? `Pas d'ombre à remplir cette fois : reproduis ${nomDansLaPhrase(this.figure)} dans le cadre vide.`
            : this.figure.indice);
        return true;
    }

    // --- La table : où vont la figure et la réserve ----------------------------

    /** Ranger des boîtes en lignes, sans dépasser `largeur`. */
    ranger(boites, largeur) {
        let x = 0, y = 0, ligne = 0, L = 0; const places = [];
        boites.forEach(({ l, h }) => {
            if (x > 0 && x + l > largeur) { x = 0; y += ligne + ECART; ligne = 0; }
            places.push([x, y]); x += l + ECART; ligne = Math.max(ligne, h); L = Math.max(L, x - ECART);
        });
        return { places, l: L, h: y + ligne };
    }

    /**
     * LA RÉSERVE DESSOUS OU À CÔTÉ : on garde ce qui donne les plus grandes
     * pièces. MESURÉ sur un écran de poste : dessous, le monde est plus haut que
     * large et la hauteur commande ; à côté, les pièces gagnent un bon tiers.
     */
    meilleurAgencement() {
        const f = this.figure, vus = contoursVus(f), b = boite(vus.flat());
        const modele = this.vue === 'modele';
        const zl = b.x1 - b.x0 + (modele ? 7 : 0), zh = b.y1 - b.y0 + (modele ? 5 : 0);
        const boites = RESERVE.map(id => {
            const c = boite(tournerVue(pieceDe(id).sommets, f.tour)); return { l: c.x1 - c.x0, h: c.y1 - c.y0 };
        });
        // Le modèle prend sa place dans la réserve : on le regarde, on ne le couvre pas.
        const km = 7 / Math.max(b.x1 - b.x0, b.y1 - b.y0);
        if (modele) boites.unshift({ l: (b.x1 - b.x0) * km, h: (b.y1 - b.y0) * km + 1.4 });
        const wrap = this.container.querySelector('.tg-wrap');
        const large = Math.min(wrap.clientWidth || 360, 980), haut = (wrap.clientHeight || 600) * 0.72;
        const essais = [['dessous', Math.max(zl, 16)], ['dessous', Math.max(zl, 20)], ['dessous', Math.max(zl, 27)],
            ['cote', 9], ['cote', 13], ['cote', 18]].map(([cote, lr]) => {
            const r = this.ranger(boites, lr);
            const L = cote === 'cote' ? zl + 3.4 + r.l + 2 * MARGE : Math.max(zl, r.l + 1.4) + 2 * MARGE;
            const H = cote === 'cote' ? Math.max(zh, r.h + 1.4) + 2 * MARGE : zh + 2.4 + r.h + 2 * MARGE;
            return { cote, r, L, H, zl, zh, b, km, k: Math.min(large / L, haut / H) };
        });
        return essais.reduce((m, e) => (e.k > m.k * 1.001 ? e : m));
    }

    agencer() {
        const a = this.meilleurAgencement(), modele = this.vue === 'modele';
        this.cote = a.cote; this.mondeL = a.L; this.mondeH = a.H;
        const aCote = a.cote === 'cote';
        // La zone de la figure, puis celle de la réserve.
        const zx = aCote ? MARGE : (a.L - a.zl) / 2, zy = aCote ? (a.H - a.zh) / 2 : MARGE;
        this.zone = { x: zx, y: zy, l: a.zl, h: a.zh };
        const rx = aCote ? a.L - MARGE - 0.7 - a.r.l : (a.L - a.r.l) / 2;
        const ry = aCote ? (a.H - a.r.h) / 2 : MARGE + a.zh + 2.4 - 0.7;
        this.tapis = { x: rx - 0.7, y: ry - 0.7, l: a.r.l + 1.4, h: a.r.h + 1.4 };
        // L'ORIGINE DE LA GRILLE : le point du monde où tombe le nœud (0, 0).
        this.origine = [zx + a.zl / 2 - (a.b.x0 + a.b.x1) / 2, zy + a.zh / 2 - (a.b.y0 + a.b.y1) / 2];
        const places = a.r.places.map(([x, y]) => [rx + x, ry + y]);
        this.modele = modele ? { at: places.shift(), k: a.km, b: a.b } : null;
        this.pieces.forEach((p, i) => {
            const c = boite(tournerVue(pieceDe(p.id).sommets, this.figure.tour));
            p.maison = [places[i][0] - c.x0, places[i][1] - c.y0];
            if (p.posee) this.surLeNoeud(p, p.nx, p.ny);
            else { p.quarts = 0; p.flip = 0; [p.dx, p.dy] = p.maison; }
        });
    }

    /** Poser une pièce pile sur un nœud de la grille. */
    surLeNoeud(p, nx, ny) {
        const [[x, y]] = tournerVue([[nx, ny]], this.figure.tour);
        p.nx = nx; p.ny = ny; p.dx = this.origine[0] + x; p.dy = this.origine[1] + y;
        p.cases = carreaux(sommetsPlaces(p.id, p.quarts, p.flip, nx, ny));
        p.posee = true;
    }

    /**
     * Reprendre une pièce déjà calée : elle redevient libre, et son
     * emplacement aussi.
     *
     * On ne compte pas cela comme une faute. Déplacer une pièce n'est pas une
     * erreur, c'est la façon même dont on résout un tangram — et une pénalité
     * apprendrait seulement à ne plus rien essayer.
     */
    reprendre(p) {
        if (!p.posee) return;
        p.posee = false;
        this.majPiece(p);
        this.majCompte();
    }

    // --- Le dessin ------------------------------------------------------------

    /** Les sommets d'une pièce, dans le monde du plateau. */
    sommetsDe(p) {
        return glisser(tournerVue(sommetsPlaces(p.id, p.quarts, p.flip, 0, 0), this.figure.tour), p.dx, p.dy);
    }

    dessiner() {
        const [ox, oy] = this.origine, t = this.tapis, z = this.zone;
        let svg = `<svg viewBox="0 0 ${this.mondeL.toFixed(2)} ${this.mondeH.toFixed(2)}"
            role="img" aria-label="Tangram : ${this.figure.nom}">`;

        // Le tapis de la réserve : on voit d'un coup d'œil ce qui reste à poser.
        const cadre = (c, r) => `<rect class="${c}" x="${r.x}" y="${r.y}" width="${r.l}" height="${r.h}" rx="1"></rect>`;
        svg += cadre('tg-tapis', t);
        const vus = contoursVus(this.figure);
        if (this.modele) {
            const { at, k, b } = this.modele;
            svg += cadre('tg-table', z)
                + `<path class="tg-modele" fill-rule="evenodd" d="${chemin(vus.map(l => l.map(([x, y]) =>
                    [at[0] + (x - b.x0) * k, at[1] + 1.4 + (y - b.y0) * k])))}"></path>
                <text class="tg-legende" x="${at[0] + (b.x1 - b.x0) * k / 2}" y="${at[1] + 0.8}">Le modèle</text>`;
        } else {
            svg += `<path class="tg-ombre" fill-rule="evenodd" d="${chemin(vus.map(l => glisser(l, ox, oy)))}"></path>`;
            if (this.vue === 'traits') {
                svg += piecesVues(this.figure).map(p =>
                    `<polygon class="tg-trait" points="${suite(glisser(p.sommets, ox, oy))}"></polygon>`).join('');
            }
        }
        svg += `<g data-pieces>${this.pieces.map(p => this.svgPiece(p)).join('')}</g></svg>`;
        // Les proportions du monde changent avec la figure : la feuille de style
        // en a besoin pour borner le plateau en hauteur (voir `--tg-ratio`).
        this.plateauEl.style.setProperty('--tg-ratio', (this.mondeL / this.mondeH).toFixed(4));
        this.plateauEl.innerHTML = svg;
        this.svgEl = this.plateauEl.querySelector('svg');
        this.brancherGestes();
    }

    svgPiece(p) {
        const def = pieceDe(p.id);
        const pts = suite(this.sommetsDe(p));
        return `<g data-piece="${p.id}">
            <polygon class="tg-piece${p.posee ? ' tg-piece--posee' : ''}" points="${pts}"
                fill="${def.couleur}"></polygon>
        </g>`;
    }

    majPiece(p) {
        const g = this.svgEl.querySelector(`[data-piece="${p.id}"]`);
        if (!g) return;
        const poly = g.querySelector('polygon');
        poly.setAttribute('points', suite(this.sommetsDe(p)));
        poly.classList.toggle('tg-piece--posee', p.posee);
        poly.classList.toggle('tg-piece--choisie', this.choisie === p.id);
        // Une pièce posée passe SOUS les autres : celle qu'on tient reste visible.
        if (p.posee && this.choisie !== p.id && g.parentNode.firstElementChild !== g) g.parentNode.prepend(g);
    }

    // --- Le geste -------------------------------------------------------------

    /** Le point du pointeur, converti dans les coordonnées du dessin. */
    versMonde(e) {
        const r = this.svgEl.getBoundingClientRect();
        return [(e.clientX - r.left) / r.width * this.mondeL,
            (e.clientY - r.top) / r.height * this.mondeH];
    }

    brancherGestes() {
        this.prise = null;
        this.svgEl.onpointerdown = (e) => {
            if (this.isDemo || this.finie) return;
            const g = e.target.closest('[data-piece]');
            if (!g) { this.choisir(null); return; }
            const p = this.pieces.find(x => x.id === g.dataset.piece);
            if (!p) return;
            e.preventDefault();
            try { this.svgEl.setPointerCapture(e.pointerId); } catch { /* sans capture */ }
            const [mx, my] = this.versMonde(e);
            this.prise = { p, ox: p.dx - mx, oy: p.dy - my, x0: e.clientX, y0: e.clientY, bouge: false,
                deja: this.choisie === p.id };
            g.querySelector('polygon').classList.add('tg-piece--prise');
            this.choisir(p.id);
            // La pièce prise passe au-dessus des autres.
            g.parentNode.appendChild(g);
        };
        this.svgEl.onpointermove = (e) => {
            const prise = this.prise;
            if (!prise) return;
            if (!prise.bouge) {
                // UN DOIGT TREMBLE : sous quatre pixels, c'est un appui, pas un
                // déplacement, et une pièce posée ne doit pas se décaler.
                if (Math.hypot(e.clientX - prise.x0, e.clientY - prise.y0) <= 4) return;
                prise.bouge = true;
                // UNE PIÈCE POSÉE SE REPREND. Rémy : « sur le tangram, on ne peut
                // retirer des pièces posées ». Une pièce calée était définitive :
                // un élève qui plaçait le grand triangle au mauvais endroit — il
                // rentre dans deux emplacements de même forme — n'avait plus qu'à
                // recommencer la figure entière. Or un tangram se fait EN
                // TÂTONNANT : essayer, voir que ça ne va pas, déplacer.
                this.reprendre(prise.p);
            }
            const [mx, my] = this.versMonde(e);
            prise.p.dx = mx + prise.ox;
            prise.p.dy = my + prise.oy;
            this.majPiece(prise.p);
        };
        const lacher = () => {
            const prise = this.prise;
            if (!prise) return;
            const { p, bouge, deja } = prise;
            this.prise = null;
            this.svgEl.querySelector(`[data-piece="${p.id}"] polygon`)
                ?.classList.remove('tg-piece--prise');
            if (bouge) this.deposer(p);
            // UN SECOND APPUI SUR LA MÊME PIÈCE LA TOURNE : au doigt, aller
            // chercher le bouton « Tourner » à chaque quart de tour coûtait plus
            // de gestes que de poser la pièce.
            else if (deja && !p.posee) this.tourner(p);
            else this.majPiece(p);
        };
        this.svgEl.onpointerup = lacher;
        this.svgEl.onpointercancel = lacher;
    }

    choisir(id) {
        this.choisie = id;
        this.pieces.forEach(p => this.majPiece(p));
        const bouton = this.container.querySelector('[data-retourner]');
        bouton.disabled = !id || !retournable(id);
        // Chaque pièce annonce sa part : c'est la leçon, dite au moment où l'on
        // tient la pièce.
        const d = id && pieceDe(id);
        if (d && !this.isDemo) this.note(`${d.nom} : ${d.fraction} de la figure.`);
    }

    /**
     * On lâche la pièce : si elle peut se caler sur un nœud tout proche, elle s'y
     * cale. Sinon elle reste où on l'a posée — un tangram se joue en essayant,
     * pas en devinant.
     *
     * L'AIMANT TIENT AU QUADRILLAGE, PAS À UNE SOLUTION. Toutes les pièces ont
     * leurs sommets sur des nœuds pairs, et les figures aussi : caler sur un nœud
     * suffit à faire jointer les pièces PROPREMENT, quelle que soit la
     * disposition. C'est ce qui rend les autres solutions jouables.
     */
    deposer(p) {
        const [[x, y]] = tournerVue([[p.dx - this.origine[0], p.dy - this.origine[1]]], -this.figure.tour);
        const noeuds = [];
        for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
            const nx = 2 * (Math.round(x / 2) + i), ny = 2 * (Math.round(y / 2) + j);
            const ecart = Math.hypot(nx - x, ny - y);
            if (ecart <= TOLERANCE) noeuds.push({ nx, ny, ecart });
        }
        noeuds.sort((a, b) => a.ecart - b.ecart);
        const refus = noeuds.map(n => this.refus(p, n.nx, n.ny));
        const bon = noeuds[refus.indexOf('')];
        if (bon) {
            this.surLeNoeud(p, bon.nx, bon.ny);
            this.choisie = null;
            this.majPiece(p);
            const poly = this.svgEl.querySelector(`[data-piece="${p.id}"] polygon`);
            poly?.classList.remove('tg-piece--cale', 'tg-piece--choisie');
            void poly?.getBoundingClientRect();
            poly?.classList.add('tg-piece--cale');
            this.majCompte();
            this.note('');
            this.controler();
            return;
        }
        // Rien à cette place : on garde la pièce dans le cadre.
        p.posee = false;
        const [cx, cy] = centre(this.sommetsDe(p));
        p.dx += Math.max(0.5, Math.min(this.mondeL - 0.5, cx)) - cx;
        p.dy += Math.max(0.5, Math.min(this.mondeH - 0.5, cy)) - cy;
        this.majPiece(p);
        this.majCompte();
        const { x: zx, y: zy, l, h } = this.zone;
        if (cx > zx && cx < zx + l && cy > zy && cy < zy + h) {
            this.note(refus.includes('occupe')
                ? 'Il y a déjà une pièce ici. Pousse-la, ou cherche une autre place.'
                : this.modele ? 'Rapproche la pièce du milieu du cadre.'
                    : 'Cette pièce dépasse de la figure : elle doit tenir entièrement dedans.');
        }
    }

    /** Pourquoi la pièce ne tient pas sur ce nœud : '' quand elle y tient. */
    refus(p, nx, ny) {
        const som = sommetsPlaces(p.id, p.quarts, p.flip, nx, ny);
        const cases = carreaux(som);
        if (this.modele) {
            const b = boite(glisser(tournerVue(som, this.figure.tour), ...this.origine)), z = this.zone;
            if (b.x0 < z.x - 0.5 || b.y0 < z.y - 0.5 || b.x1 > z.x + z.l + 0.5 || b.y1 > z.y + z.h + 0.5) return 'dehors';
        } else if (!cases.every(c => this.casesFigure.has(c))) return 'dehors';
        const prises = new Set(this.pieces.filter(o => o !== p && o.posee).flatMap(o => o.cases));
        return cases.some(c => prises.has(c)) ? 'occupe' : '';
    }

    /**
     * LA FIGURE EST-ELLE MONTÉE ? On ne compare pas à la solution du catalogue :
     * sept pièces calées dans la silhouette, sans se recouvrir, la remplissent
     * forcément — leurs aires font exactement la sienne. Devant le modèle, on
     * compare ce qui est dessiné, à un glissement près.
     */
    controler() {
        if (!this.pieces.every(x => x.posee)) return;
        if (!this.modele || memeFigure(this.pieces.flatMap(p => p.cases), [...this.casesFigure])) { this.gagne(); return; }
        this.note('Les sept pièces sont posées, mais ce n\'est pas encore le modèle. Compare les contours.');
    }

    tournerChoisie() {
        const p = this.pieces.find(x => x.id === this.choisie);
        if (!p || this.isDemo) {
            if (!p) this.note('Touche d\'abord une pièce, puis tourne-la.');
            return;
        }
        this.tourner(p);
    }

    /**
     * On tourne AUTOUR DU CENTRE : la pièce ne s'échappe pas sous le doigt.
     *
     * Et une pièce POSÉE qu'on tourne sort d'abord de son emplacement : tournée
     * sur place, elle resterait comptée comme calée alors qu'elle n'y entre
     * plus — le compteur aurait annoncé une figure finie qui ne l'est pas.
     */
    tourner(p) {
        if (p.posee) this.reprendre(p);
        const [ax, ay] = centre(this.sommetsDe(p));
        p.quarts = (p.quarts + 1) % 4;
        const [bx, by] = centre(this.sommetsDe(p));
        p.dx += ax - bx; p.dy += ay - by;
        this.majPiece(p);
    }

    retournerChoisie() {
        const p = this.pieces.find(x => x.id === this.choisie);
        if (!p || this.isDemo) return;
        if (!retournable(p.id)) {
            this.note('Cette pièce est la même dans un miroir : la retourner ne changerait rien. '
                + 'Seul le parallélogramme a besoin d\'être retourné.');
            return;
        }
        if (p.posee) this.reprendre(p);
        const [ax, ay] = centre(this.sommetsDe(p));
        p.flip = p.flip ? 0 : 1;
        const [bx, by] = centre(this.sommetsDe(p));
        p.dx += ax - bx; p.dy += ay - by;
        this.majPiece(p);
    }

    aider() {
        if (this.isDemo || this.finie) return;
        // OÙ L'ÉLÈVE CONSTRUIT-IL ? Devant le modèle, il a pu commencer n'importe
        // où dans le cadre : on garde le décalage qui confirme le plus de pièces.
        const meme = (p, s, i, j) => p.posee && p.cases.length === s.cases.length
            && s.sommets.every(([x, y]) => sommetsPlaces(p.id, p.quarts, p.flip, p.nx, p.ny)
                .some(([X, Y]) => X === x + i && Y === y + j));
        const compte = (i, j) => this.slots.filter(s => this.pieces.some(p => meme(p, s, i, j))).length;
        let dec = [0, 0], mieux = compte(0, 0);
        if (this.modele) this.pieces.filter(p => p.posee).forEach(p => this.slots.forEach(s => {
            const a = boite(sommetsPlaces(p.id, p.quarts, p.flip, p.nx, p.ny)), b = boite(s.sommets);
            const i = a.x0 - b.x0, j = a.y0 - b.y0, n = compte(i, j);
            const z = this.zone, v = boite(contoursVus(this.figure).flat());
            const [[vx, vy]] = tournerVue([[i, j]], this.figure.tour);
            const tient = this.origine[0] + vx + v.x0 > z.x - 0.5 && this.origine[0] + vx + v.x1 < z.x + z.l + 0.5
                && this.origine[1] + vy + v.y0 > z.y - 0.5 && this.origine[1] + vy + v.y1 < z.y + z.h + 0.5;
            if (n > mieux && tient) { mieux = n; dec = [i, j]; }
        }));
        const [di, dj] = dec;
        const libres = this.slots.filter(s => !this.pieces.some(p => meme(p, s, di, dj)));
        const s = libres[0];
        if (!s) return;
        this.aides++;
        // ELLE NE POSE JAMAIS PAR-DESSUS. MESURÉ : l'aide ignorait les pièces
        // calées à la main et en couvrait une, la figure ne pouvait plus finir.
        // Une pièce qui empêche la solution regagne la réserve, et on le dit.
        const bon = (p) => this.slots.some(t => meme(p, t, di, dj));
        const p = this.pieces.find(x => !x.posee && pieceDe(x.id).famille === s.famille)
            || this.pieces.find(x => pieceDe(x.id).famille === s.famille && !bon(x));
        p.posee = false; p.quarts = s.quarts; p.flip = s.flip;
        this.surLeNoeud(p, s.nx + di, s.ny + dj);
        const prises = new Set(p.cases);
        const rendues = this.pieces.filter(o => o !== p && o.posee && o.cases.some(c => prises.has(c)));
        rendues.forEach(o => { o.posee = false; o.quarts = 0; o.flip = 0; [o.dx, o.dy] = o.maison; this.majPiece(o); });
        this.choisie = null;
        this.majPiece(p);
        this.majCompte();
        const poly = this.svgEl.querySelector(`[data-piece="${p.id}"] polygon`);
        poly?.classList.add('tg-piece--montre');
        setTimeout(() => poly?.classList.remove('tg-piece--montre'), 2800);
        this.note(rendues.length
            ? 'Je place une pièce, et je rends celle qui prenait sa place : une autre solution existe peut-être, mais pas avec elle ici.'
            : `Je place ${this.article(p.id)} : regarde son orientation, c'est presque toujours elle qui bloque.`);
        this.controler();
    }

    /** « un petit triangle », « le carré » : il y a deux grands et deux petits. */
    article(id) {
        const d = pieceDe(id);
        return (['grand', 'petit'].includes(d.famille) ? 'un ' : 'le ') + d.nom.toLowerCase();
    }

    // --- La galerie ------------------------------------------------------------

    ouvrirGalerie() {
        if (this.isDemo) return;
        const el = this.container.querySelector('[data-galerie]');
        el.innerHTML = `<div class="tg-galerie-tete"><span>Choisis ta figure</span>
                <button type="button" class="tg-btn" data-galerie-fermer>Fermer</button></div>`
            + FAMILLES.map(fam => {
                const l = this.liste.map((f, i) => [f, i]).filter(([f]) => f.famille === fam.id);
                return !l.length ? '' : `<h4>${fam.nom}</h4><div class="tg-vignettes">` + l.map(([f, i]) =>
                    `<button type="button" data-figure="${i}" class="tg-vignette${this.montees.has(f.id) ? ' tg-vignette--faite' : ''}${
                        f === this.figure ? ' tg-vignette--ici' : ''}">${vignette(f)}${f.nom}</button>`).join('') + '</div>';
            }).join('');
        el.hidden = false;
        el.querySelector('[data-galerie-fermer]').onclick = () => this.fermerGalerie();
        el.querySelectorAll('[data-figure]').forEach(b => { b.onclick = () => this.poser(Number(b.dataset.figure)); });
        this.container.querySelector('.tg-wrap').scrollTop = 0;
    }

    fermerGalerie() {
        const el = this.container.querySelector('[data-galerie]');
        el.hidden = true;
        el.innerHTML = '';
    }

    majCompte() {
        const posees = this.pieces.filter(p => p.posee).length;
        this.container.querySelector('[data-compte]').textContent =
            `${posees} sur 7 pièces · figure ${this.figureCourante + 1} sur ${this.liste.length}`;
    }

    // --- La question d'aire ----------------------------------------------------

    gagne() {
        this.finie = true;
        this.montees.add(this.figure.id);
        this.svgEl.querySelector('[data-pieces]').classList.add('tg-fini');
        const z = this.zone, l = z.l + 2 * MARGE, h = z.h + 2 * MARGE;
        this.svgEl.setAttribute('viewBox', `${z.x - MARGE} ${z.y - MARGE} ${l} ${h}`);
        this.svgEl.querySelector('.tg-tapis')?.remove();
        this.plateauEl.style.setProperty('--tg-ratio', (l / h).toFixed(4));
        this.container.querySelector('.tg-wrap').classList.add('tg-wrap--question');
        if (this.params.question === false) return this.sansQuestion();
        this.note('🎉 La figure est montée ! Une question avant la suivante.', 'ok');
        this.poserQuestion();
    }

    /** Ce que vaut la figure : plus elle est dure, plus elle rapporte ; chaque aide retire un peu. */
    points() {
        return Math.max(4, 8 + this.figure.niveau * 4 + (this.modele ? 4 : 0) - 2 * this.aides);
    }

    /**
     * UNE FIGURE, UNE RÉUSSITE : la question d'aire quand il y en a une, la figure
     * montée sinon. Un seul endroit la déclare, pour qu'elle ne compte jamais deux fois.
     */
    compter(details) {
        this.onCorrectAnswer(null, COMPETENCE, { ...details, points: this.points() });
    }

    /**
     * SANS QUESTION D'AIRE, c'est la figure qui compte. Mais pas celle que l'aide
     * a montée : appuyer sept fois sur un bouton n'est pas une réussite, et ce
     * n'est pas une faute non plus. Elle ne compte pas, c'est tout.
     */
    sansQuestion() {
        if (this.aides > 3) {
            this.note('L\'aide a posé plus de pièces que toi : cette figure ne compte pas. La suivante est pour toi !');
        } else {
            this.note('🎉 Bravo ! La figure est montée.', 'ok');
            this.compter({
                questionText: `Monter ${nomDansLaPhrase(this.figure)} avec les sept pièces`,
                expected: 'figure montée', given: 'figure montée'
            });
        }
        setTimeout(() => { if (this.isRunning && this.finie) this.showNext(); }, 2600);
    }

    poserQuestion() {
        const q = questionDe(this.rng, this.figure);
        this.question = q;
        this.questionEl.classList.add('tg-question--vue');
        this.container.querySelector('[data-enonce]').innerHTML = afficherEnColonnes(q.texte);
        const choixEl = this.container.querySelector('[data-choix]');
        choixEl.innerHTML = this.rng.shuffle([...q.choix])
            .map(c => `<button type="button" data-rep="${c}">${afficherEnColonnes(c)}</button>`).join('');
        choixEl.querySelectorAll('[data-rep]').forEach(b => {
            b.onclick = () => this.repondre(b, b.dataset.rep);
        });
    }

    repondre(bouton, valeur) {
        if (!this.question) return;
        const q = this.question;
        this.question = null;
        const juste = valeur === q.reponse;
        bouton.classList.add(juste ? 'tg-juste' : 'tg-faux');
        this.container.querySelectorAll('[data-rep]').forEach(b => { b.onclick = null; });
        if (!juste) {
            this.container.querySelector(`[data-rep="${CSS.escape(q.reponse)}"]`)
                ?.classList.add('tg-juste');
        }
        this.note(`${juste ? '✅' : '❌'} ${q.explication}`, juste ? 'ok' : 'ko');
        if (juste) {
            this.compter({ questionText: q.texte, expected: q.reponse, given: valeur });
        } else {
            this.onWrongAnswer(null, {
                concept: COMPETENCE, questionText: q.texte,
                input: valeur, expected: q.reponse, customMessage: q.explication
            });
        }
        setTimeout(() => { if (this.isRunning && this.finie) this.showNext(); }, 3200);
    }

    cacherQuestion() {
        this.question = null;
        this.questionEl.classList.remove('tg-question--vue');
        this.container.querySelector('.tg-wrap').classList.remove('tg-wrap--question');
        this.container.querySelector('[data-choix]').innerHTML = '';
    }

    showNext() { return this.poser(this.figureCourante + 1); }

    note(texte, ton) {
        if (!this.noteEl) return;
        this.noteEl.innerHTML = afficherEnColonnes(texte || '');
        this.noteEl.className = 'tg-note' + (ton ? ` tg-note--${ton}` : '');
    }

    // --- La démonstration ------------------------------------------------------

    async runDemoSequence() {
        const cur = createDemoCursor();
        this.demoCursor = cur;
        const gate = createDemoGate(this.container);
        this.demoGate = gate;
        const robot = meneurDemo(cur, gate, () => this.isRunning, () => { this.demoCursor = null; this.demoGate = null; });
        const fin = () => robot.fin();

        if (!this.figure) this.poser(0);
        if (!await robot.pause(500)) return fin();
        // UNE IDÉE PAR BULLE, et les parts (1/4, 1/8, 1/16) comme les touches (↻, ⇄)
        // restent : l'élève en a besoin. Ce qui est parti, ce sont les phrases qui
        // concluaient à sa place (« des formes différentes, une même surface »).
        // Au-delà de 110 caractères, la bulle se lit si longtemps qu'on croit la
        // démonstration plantée.
        cur.say('Sept pièces : deux grands triangles, un moyen, deux petits, un carré et un parallélogramme.', this.plateauEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (!await robot.tour()) return fin();
        cur.say('Elles remplissent la figure EXACTEMENT, sans trou ni chevauchement.', this.plateauEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (!await robot.tour()) return fin();
        cur.say('Retiens leurs parts : 1/4 pour un grand triangle, 1/8 pour le carré, 1/16 pour un petit.', this.plateauEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (!await robot.tour()) return fin();
        cur.say('Le carré et le triangle moyen ont la MÊME aire.', this.plateauEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        // Le robot pose quatre pièces, en disant à chaque fois ce qui compte.
        for (let k = 0; k < 4; k++) {
            const p = this.pieces.find(x => !x.posee);
            if (!p) break;
            if (!await robot.tour()) return fin();
            const g = this.svgEl.querySelector(`[data-piece="${p.id}"]`);
            cur.say(k === 0
                ? 'Je commence par les grandes pièces : ce sont elles qui décident de tout le reste.'
                : `${pieceDe(p.id).nom} : je le tourne d'abord, PUIS je le pose. `
                    + 'Neuf fois sur dix, une pièce qui ne rentre pas est simplement mal tournée.',
            g || this.plateauEl);
            if (!await robot.pause(DEMO_SPEED.settle)) return fin();
            const memoire = this.isDemo;
            this.isDemo = false;      // l'aide est le geste que le robot montre
            this.aider();
            this.isDemo = memoire;
            if (!await robot.pause(DEMO_SPEED.settle)) return fin();
        }

        if (!await robot.tour()) return fin();
        cur.say('À toi : prends une pièce, tourne-la avec ↻, et approche-la — elle se cale toute seule.',
        this.container.querySelector('[data-tourner]'));
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (!await robot.tour()) return fin();
        cur.say('Seul le parallélogramme se retourne, avec ⇄.',
        this.container.querySelector('[data-tourner]'));
        if (!await robot.pause(DEMO_SPEED.between)) return fin();
        fin();
    }

    destroy() {
        if (this.surTouche) { document.removeEventListener('keydown', this.surTouche); this.surTouche = null; }
        if (this.demoGate) { this.demoGate.destroy(); this.demoGate = null; }
        if (this.guet) { this.guet.disconnect(); this.guet = null; }
        super.destroy();
    }
}

export function engineTangram(container, isDemo, params) {
    const jeu = new Tangram(container, isDemo, params);
    jeu.start();
    return jeu;
}

export { PIECES, FIGURES };
