// PYTHAGORE, TRÈS PROGRESSIVEMENT — l'exercice à l'écran.
//
// Six niveaux, six marches (core/pythagore.js). Le principe hérité de
// l'exercice des parallèles et perpendiculaires : ON NE DEMANDE JAMAIS DEUX
// CHOSES NOUVELLES À LA FOIS. Montrer l'hypoténuse du doigt ne demande pas de
// phrase ; remettre la phrase en ordre ne demande pas de calcul ; le calcul
// arrive quand l'égalité est un acquis.
//
// La figure est toujours là, et elle est toujours VRAIE : le triangle est
// dessiné avec les proportions de son triplet, tourné au hasard — un théorème
// appris sur un triangle toujours posé sur son angle droit ne se reconnaît
// plus dès que la figure penche.

import { BaseGame } from '../core/BaseGame.js';
import { makeRng } from '../core/ids.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../core/demoPointer.js';
import {
    THEOREME, NIVEAUX, niveauDe, niveauPour, tirerTriangle, cotesDe, direTriangle,
    egaliteDe, etapesCalcul, groupesMelanges, verifierPhrase,
    AMORCES, ceQueJeSais, ligneEnTexte, memeEcriture,
    escalierPythagore, propositionsDuChamp, propositionsEgalite, choixParmi, lireEgaliteTapee
} from '../core/pythagore.js';
import { poserPaveTactile, sansClavierSysteme, enMajuscules } from '../ui/paveTactile.js';
import { rendreGlissable, CSS_GLISSER } from '../core/glisserDeposer.js';
import { meneurDemo } from '../core/meneurDemo.js';
import { nomsLiquide, indiceEau, issueDuPari, paireDePari } from '../core/pythagoreLiquide.js';
import { monterBassin, CSS_LIQUIDE, angleEcrit } from './pythagoreLiquideVue.js';

/** Les trois paris, tels qu'ils partent au carnet. */
const PARIS = { pile: 'pile', manque: 'il en manquera', reste: 'il en restera' };

const SKILL = 'geo.pythagore';

class Pythagore extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'pythagore');
        this.rng = makeRng(this.params.seed);
        // Le rang de la question : c'est lui qui fait monter l'escalier quand
        // le réglage est « progressif ». Compté ici, et non déduit du nombre de
        // réussites — une marche se quitte quand on l'a PARCOURUE, pas quand on
        // l'a réussie, sinon l'élève qui bloque n'avance jamais.
        this.total = Math.max(1, Number(this.params.nbQuestions) || 10);
        // L'APERÇU ENTRE OÙ ON LUI DIT — remarque 157 : l'onglet « Aperçu »
        // des réglages saute de marche en marche et passe le rang d'entrée
        // (`depuis`, à partir de 0 ; voir `launchPreview`). Sans lui, il
        // posait toujours la première question, donc la première marche.
        this.rang = Math.max(0, Math.min(this.total - 1, Math.round(Number(this.params.depuis)) || 0));
        this.niveau = niveauPour(this.params, 1, this.total);
        this.reussis = 0;
        // DEUX PROPOSITIONS, PUIS QUATRE, PUIS LE PAVÉ — marches 3, 4 et 5
        // (remarque 148, voir `escalierPythagore`). `fautes` compte les erreurs
        // de la question en cours : c'est ce qui dit « du premier coup ».
        this.escalier = escalierPythagore(this.params, this.total, { evaluation: this.enEvaluation });
        this.forme = null;
        this.fautes = 0;
    }

    /** Combien de propositions à cette question ; 0 quand elle se tape. */
    get qcm() {
        return this.forme && !this.forme.clavier ? this.forme.propositions : 0;
    }

    render() {
        this.container.innerHTML = `
            <style>
                ${CSS_GLISSER}
                ${CSS_LIQUIDE}
                /* LA MARCHE DE L'EAU (remarque 154) : la toile prend la place
                   de la figure, et toute la largeur qu'on lui laisse. */
                .py-figure--eau { flex: 1 1 300px; max-width: 460px; width: 100%; }
                .py-wrap {
                    display: flex; flex-direction: column; align-items: center; gap: 10px;
                    height: 100%; width: 100%; color: var(--text-main); overflow-y: auto;
                    padding: 8px; box-sizing: border-box; container-type: inline-size;
                }
                .py-consigne { text-align: center; font-weight: 700; max-width: 640px;
                    font-size: clamp(13px, 3cqw, 17px); line-height: 1.3; }
                .py-corps { display: flex; gap: 14px; align-items: flex-start;
                    justify-content: center; width: 100%; flex-wrap: wrap; }
                /* LA FIGURE PREND LA PLACE QU'IL Y A. Bridée à 220 px, elle
                   laissait la moitié basse d'un écran de téléphone vide alors
                   que c'est l'objet même de l'exercice : « on pourrait profiter
                   de l'espace ». Elle suit maintenant la largeur du cadre, et
                   sa hauteur est bornée pour que l'énoncé et le pavé de saisie
                   restent visibles sous elle. */
                .py-figure svg {
                    display: block; width: min(100%, 420px); height: auto;
                    max-height: 46vh; margin: 0 auto;
                }
                /* UNE LARGEUR À LA BOÎTE, sinon « 100 % » ne veut rien dire
                   (14 décembre). La boîte se réglait sur son contenu, le
                   contenu sur la boîte, et le navigateur tranchait par la
                   largeur par défaut d'un SVG : 300 px, sur tablette comme sur
                   ordinateur, avec 700 px vides en dessous (balayage du
                   catalogue). Sur un grand cadre, elle prend 60 % de la
                   largeur, jusqu'à 560 px. Sa hauteur garde le plafond de
                   46 vh ci-dessus : aux marches où le pavé s'affiche, il doit
                   rester sous elle. */
                .py-figure:not(.py-figure--eau) { width: min(100%, max(300px, 60cqw)); max-width: 560px; }
                .py-figure:not(.py-figure--eau) svg { width: 100%; }
                .py-cote { stroke: var(--text-main); stroke-width: 2.6; fill: none; cursor: pointer; }
                .py-cote--zone { stroke: transparent; stroke-width: 22; cursor: pointer; }
                .py-cote--hypo { stroke: #2563eb; }
                .py-cote--montre { animation: py-cli .6s ease-in-out 4; }
                @keyframes py-cli { 50% { stroke-width: 8; filter: drop-shadow(0 0 7px rgba(37,99,235,.9)); } }
                .py-cote--faute { stroke: var(--danger, #dc2626); animation: py-cli .5s ease 2; }
                .py-angle { stroke: #b45309; stroke-width: 2.4; fill: none; }
                .py-nom {
                    font-size: 23px; font-weight: 800; fill: var(--text-main);
                    paint-order: stroke; stroke: var(--bg-panel); stroke-width: 4px; stroke-linejoin: round;
                }
                .py-mesure {
                    font-size: 17px; font-weight: 700; fill: #6b7280;
                    paint-order: stroke; stroke: var(--bg-panel); stroke-width: 4px; stroke-linejoin: round;
                }

                .py-zone { flex: 1 1 300px; max-width: 480px; min-width: 260px;
                    display: flex; flex-direction: column; gap: 10px; }
                .py-phrase { display: flex; flex-wrap: wrap; gap: 6px; min-height: 40px;
                    border: 2px dashed var(--border); border-radius: 10px; padding: 8px; }
                .py-banque { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
                .py-mot {
                    border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main);
                    border-radius: 8px; padding: 6px 10px; cursor: pointer; font: inherit; font-weight: 600;
                    font-size: clamp(12px, 2.6cqw, 15px);
                }
                .py-mot--pose { background: color-mix(in srgb, var(--primary) 12%, var(--bg-panel)); }
                .py-mot--faux { animation: py-secoue .4s ease 2; border-color: var(--danger, #dc2626); }
                @keyframes py-secoue { 50% { transform: translateX(-4px); } }

                /* LES PROPOSITIONS, remarque 148 : assez grandes pour le doigt,
                   et en chiffres tabulaires — 64 + 225 et 16 + 30 se comparent
                   colonne contre colonne. Celle qu'on a écartée reste lisible,
                   barrée : on voit ce qu'on a éliminé. */
                .py-choix { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;
                    padding-top: 4px; }
                .py-choix-btn { font-size: clamp(15px, 3.4cqw, 19px); font-weight: 800;
                    padding: 8px 14px; min-width: 76px; min-height: 44px;
                    font-variant-numeric: tabular-nums; }
                .py-choix-btn--ecarte { text-decoration: line-through; opacity: .45; }
                .py-choix-btn--juste { border-color: var(--success, #16a34a);
                    background: color-mix(in srgb, var(--success, #16a34a) 14%, var(--bg-panel)); }
                .py-trou-ligne { display: inline-flex; align-items: center; justify-content: center;
                    min-width: 3.2em; padding: 2px 8px; margin: 0 3px; border-radius: 9px;
                    border: 2px dashed var(--border); }
                .py-trou-ligne--ici { border-color: var(--primary); border-style: solid; }
                .py-trou-ligne--su { border-color: var(--success, #16a34a); border-style: solid; }

                .py-egalite { display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
                    justify-content: center; font-size: clamp(17px, 4cqw, 24px); font-weight: 800; }
                .py-trou {
                    min-width: 54px; height: 38px; border: 2px dashed var(--border); border-radius: 9px;
                    display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
                    background: var(--bg-panel); font: inherit; color: var(--text-main);
                }
                .py-trou--choisi { border-color: var(--primary); border-style: solid; }
                .py-trou--plein { border-style: solid; }
                /* LA RÉDACTION, TOUJOURS LA MÊME : trois amorces, dans cet
                   ordre, et le calcul dans le « Donc ». */
                .py-redac { font-size: clamp(12px, 2.9cqw, 15px); line-height: 1.45; }
                .py-redac p { margin: 0 0 4px; }
                .py-redac b { color: var(--primary-texte); }

                .py-calc { display: flex; flex-direction: column; gap: 8px;
                    font-size: clamp(15px, 3.4cqw, 20px); font-weight: 700;
                    padding-left: 10px; transition: opacity .2s; }
                .py-calc-ligne { display: flex; align-items: center; gap: 2px; flex-wrap: wrap;
                    transition: opacity .25s; }
                .py-saisie {
                    width: 3.6em; padding: 5px 4px; margin: 0 3px;
                    border: 2px solid var(--border); border-radius: 9px;
                    font: inherit; font-weight: 800; text-align: center;
                    background: var(--bg-panel); color: var(--text-main);
                }
                .py-saisie:disabled { background: transparent; border-style: dashed; opacity: .6; }

                /* LE TRAIT DE LA RACINE COUVRE TOUT LE NOMBRE. Rémy : « le
                   bâton de la racine carrée ne va pas jusqu'au bout du
                   nombre ». Le radical était un simple caractère « √ » écrit
                   devant : sa petite barre ne recouvre que sa propre largeur,
                   et « √289 » se lisait « √2 89 ». Le radicande porte donc son
                   propre trait, qui fait exactement sa longueur. */
                .py-racine { display: inline-flex; align-items: stretch; }
                .py-radicande {
                    border-top: 2px solid currentColor; padding: 0 .15em 0 .06em;
                    margin-left: -.04em; margin-top: .12em;
                }
                .py-radicande--su { color: inherit; }
                /* UNE LIGNE ENTIÈRE SE TAPE ICI : « 8² + 15² ». Le champ est
                   large, aligné sur le texte de la rédaction, et il porte le
                   contour du pavé quand c'est lui qu'on remplit. */
                .py-saisie--expr {
                    width: clamp(120px, 34cqw, 210px); text-align: left; letter-spacing: .02em;
                    font-variant-numeric: tabular-nums;
                }
                .py-saisie--vise { outline: 2px solid var(--primary); outline-offset: 1px; }
                .py-saisie--ok { border-color: var(--success, #16a34a); }
                .py-saisie--ko { border-color: var(--danger, #dc2626); animation: py-secoue .4s ease 2; }

                .py-barre { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
                .py-btn {
                    border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main);
                    border-radius: 9px; cursor: pointer; font: inherit; font-weight: 700; padding: 7px 13px;
                }
                .py-btn--valider { border-color: var(--primary); background: var(--primary); color: #fff; }
                .py-note { min-height: 2.6em; text-align: center; font-size: .88rem;
                    color: var(--text-muted); max-width: 640px; }
                .py-note--ok { color: var(--success, #16a34a); font-weight: 700; }
                .py-note--ko { color: var(--danger, #dc2626); font-weight: 600; }
            </style>
            <div class="py-wrap">
                <div class="py-consigne" data-consigne></div>
                <div class="py-corps">
                    <div class="py-figure" data-figure></div>
                    <div class="py-zone" data-zone></div>
                </div>
                <div class="py-barre" data-barre></div>
                <div class="py-note" data-note></div>
            </div>`;
        this.consigneEl = this.container.querySelector('[data-consigne]');
        this.figureEl = this.container.querySelector('[data-figure]');
        this.zoneEl = this.container.querySelector('[data-zone]');
        this.barreEl = this.container.querySelector('[data-barre]');
        this.noteEl = this.container.querySelector('[data-note]');
    }

    startGameLoop() { this.poser(); }

    poser() {
        // L'EAU DE LA QUESTION D'AVANT S'ARRÊTE ICI, avant qu'on redessine la
        // figure : sa boucle tournerait sinon derrière la question suivante.
        this.quitterLiquide();
        this.rang++;
        this.niveau = niveauPour(this.params, this.rang, this.total);
        this.forme = this.escalier.forme(this.rang);
        this.fautes = 0;
        this.repondu = false;
        this.t = tirerTriangle(this.rng);
        this.infos = cotesDe(this.t);
        // Chercher l'hypoténuse au niveau 4, une cathète au niveau 5 ; au
        // niveau 6, l'un ou l'autre.
        this.chercher = this.niveau.id === 5 || (this.niveau.id === 6 && this.rng.bool(0.5))
            ? this.rng.pick(this.infos.cathetes).nom : null;
        this.consigneEl.textContent = this.niveau.consigne;
        // La marche de l'eau dessine sa propre figure : une toile qui tourne.
        if (this.niveau.cle !== 'liquide' && this.niveau.cle !== 'pari') this.dessinerFigure();
        this.monterNiveau();
        this.note('');
        return true;
    }

    // --- La figure -----------------------------------------------------------

    /** Les coordonnées des trois sommets, à l'échelle du triplet, tournées. */
    pointsDe() {
        const [a, b] = this.t.triplet;
        const droit = this.t.angleDroit;
        const autres = [0, 1, 2].filter(i => i !== droit);
        const brut = [];
        brut[droit] = { x: 0, y: 0 };
        brut[autres[0]] = { x: a, y: 0 };
        brut[autres[1]] = { x: 0, y: b };
        const rad = this.t.orientation * Math.PI / 180;
        const tourne = brut.map(p => ({
            x: p.x * Math.cos(rad) - p.y * Math.sin(rad),
            y: p.x * Math.sin(rad) + p.y * Math.cos(rad)
        }));
        // Cadre 300 × 240, avec la marge des étiquettes.
        const xs = tourne.map(p => p.x), ys = tourne.map(p => p.y);
        const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
        const k = Math.min(232 / w, 168 / h);
        return tourne.map(p => ({
            x: 34 + (p.x - Math.min(...xs)) * k,
            y: 36 + (p.y - Math.min(...ys)) * k
        }));
    }

    dessinerFigure(avecMesures) {
        const P = this.pointsDe();
        const s = this.t.sommets;
        const droit = this.t.angleDroit;
        const autres = [0, 1, 2].filter(i => i !== droit);
        const centre = { x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3 };
        const mesures = avecMesures ?? this.niveau.id >= 4;

        const norme = (v) => { const n = Math.hypot(v.x, v.y) || 1; return { x: v.x / n, y: v.y / n }; };
        // Le petit carré de l'angle droit, dans le coin.
        const u = norme({ x: P[autres[0]].x - P[droit].x, y: P[autres[0]].y - P[droit].y });
        const v = norme({ x: P[autres[1]].x - P[droit].x, y: P[autres[1]].y - P[droit].y });
        const q = 13;
        const carre = `M ${P[droit].x + u.x * q} ${P[droit].y + u.y * q}
            L ${P[droit].x + (u.x + v.x) * q} ${P[droit].y + (u.y + v.y) * q}
            L ${P[droit].x + v.x * q} ${P[droit].y + v.y * q}`;

        const cotes = [
            { i: autres[0], j: autres[1], nom: this.infos.hypo.nom, longueur: this.infos.hypo.longueur, hypo: true },
            { i: droit, j: autres[0], nom: this.infos.cathetes[0].nom, longueur: this.infos.cathetes[0].longueur },
            { i: droit, j: autres[1], nom: this.infos.cathetes[1].nom, longueur: this.infos.cathetes[1].longueur }
        ];

        let svg = `<svg viewBox="0 0 300 240" role="img" aria-label="${direTriangle(this.t)}">`;
        cotes.forEach(c => {
            const m = { x: (P[c.i].x + P[c.j].x) / 2, y: (P[c.i].y + P[c.j].y) / 2 };
            const dehors = norme({ x: m.x - centre.x, y: m.y - centre.y });
            svg += `<line class="py-cote" data-cote="${c.nom}" x1="${P[c.i].x}" y1="${P[c.i].y}"
                x2="${P[c.j].x}" y2="${P[c.j].y}"></line>`;
            svg += `<line class="py-cote--zone" data-cote="${c.nom}" x1="${P[c.i].x}" y1="${P[c.i].y}"
                x2="${P[c.j].x}" y2="${P[c.j].y}"></line>`;
            if (mesures) {
                // La longueur cherchée reste un « ? » : la figure pose la
                // question, elle ne donne pas la réponse.
                const cache = this.niveau.id >= 4
                    && ((this.chercher || this.infos.hypo.nom) === c.nom);
                svg += `<text class="py-mesure" x="${m.x + dehors.x * 17}" y="${m.y + dehors.y * 17 + 5}"
                    text-anchor="middle">${cache ? '?' : c.longueur + ' cm'}</text>`;
            }
        });
        svg += `<path class="py-angle" d="${carre}"></path>`;
        s.forEach((nom, i) => {
            const dehors = norme({ x: P[i].x - centre.x, y: P[i].y - centre.y });
            svg += `<text class="py-nom" x="${P[i].x + dehors.x * 16}" y="${P[i].y + dehors.y * 16 + 7}"
                text-anchor="middle">${nom}</text>`;
        });
        svg += '</svg>';
        this.figureEl.innerHTML = svg;
        this.recadrer();
    }

    /**
     * LE CADRE SE RÈGLE SUR CE QUI EST DESSINÉ.
     *
     * Rémy, au banc iPhone : « pour le théorème de Pythagore sur l'iPhone j'ai
     * une lettre tronquée. On pourrait profiter de l'espace. »
     *
     * Les deux défauts n'en font qu'un. Le cadre était FIXE — 300 × 240 — et le
     * triangle placé dedans à la louche, avec une marge devinée pour les
     * étiquettes. Ça ne peut pas marcher : la place que prend « A » dépend de
     * l'orientation du triangle, et celle de « 12 cm » n'est pas celle de
     * « ? ». Tantôt la lettre sortait du cadre et se faisait couper, tantôt il
     * restait cent pixels de vide sur les côtés — mesuré ici même : le dessin
     * n'occupait que 185 des 300 unités de large.
     *
     * On laisse donc le navigateur mesurer ce qu'il vient de dessiner
     * (`getBBox`, qui compte les lettres et leur contour), et on pose le cadre
     * autour, avec une marge franche. Plus rien ne dépasse, quel que soit le
     * triangle — et le dessin remplit la place qu'on lui donne.
     */
    recadrer() {
        const svg = this.figureEl.querySelector('svg');
        if (!svg || !svg.getBBox) return;
        let b;
        // `getBBox` lève si le SVG n'est pas encore dans la page rendue.
        try { b = svg.getBBox(); } catch (e) { return; }
        if (!b || !b.width || !b.height) return;
        const marge = 6;
        svg.setAttribute('viewBox',
            `${(b.x - marge).toFixed(1)} ${(b.y - marge).toFixed(1)} `
            + `${(b.width + marge * 2).toFixed(1)} ${(b.height + marge * 2).toFixed(1)}`);
    }

    // --- Les niveaux ----------------------------------------------------------

    monterNiveau() {
        this.barreEl.innerHTML = '';
        // Le pavé n'appartient qu'à la rédaction : sur « montre l'hypoténuse »
        // ou « remets la phrase en ordre », il n'y a rien à taper.
        if (this.pave) { this.pave.detruire(); this.pave = null; }
        this.champVise = null;
        switch (this.niveau.cle) {
            case 'liquide': return this.monterLiquide();
            case 'pari': return this.monterPari();
            case 'hypotenuse': return this.monterHypotenuse();
            case 'phrase': return this.monterPhrase();
            case 'egalite': return this.monterEgalite();
            default: return this.monterCalcul();
        }
    }

    // Niveau 0 : remplir les deux petits carrés avec l'eau du grand.
    //
    // Rémy : « tu peux l'améliorer et l'intégrer en marche pour Pythagore où
    // on doit remplir les deux petits carrés » (remarque 154). Il n'y a pas de
    // mauvaise réponse à cliquer : l'élève tourne la figure jusqu'à ce que les
    // deux petits carrés soient pleins et que le grand soit vide. Lâchée à
    // l'envers, elle se pose sur sa pente ; si un petit carré s'est rempli
    // avant l'autre, l'eau attend au-dessus de lui, et l'indice dit de quel
    // côté pencher (core/pythagoreLiquide.js, `PLAFOND` et `indiceEau`).
    monterLiquide() { return this.monterEau({ angle: 90, pari: false }); }

    // Niveau « pari » (remarque 156) : le triangle n'est droit qu'une fois sur
    // deux, et l'élève parie AVANT de verser — pile, il en manquera, il en
    // restera. Le pari est la réponse ; l'eau est la vérification.
    monterPari() { return this.monterEau({ angle: this.anglePari(), pari: true }); }

    /**
     * UNE QUESTION SUR DEUX, UN TRIANGLE QUI N'EST PAS RECTANGLE. Rémy : « oui
     * pour tous » — dont « une question sur deux avec un triangle non
     * rectangle ». Tirées au hasard, trois questions droites de suite
     * arrivent ; on tire donc par paires : un angle droit et un autre, dans un
     * ordre au hasard.
     */
    anglePari() {
        if (!this.sacPari || !this.sacPari.length) this.sacPari = paireDePari(this.rng);
        return this.sacPari.shift();
    }

    /** La toile de l'eau, pour la marche 0 et pour le pari. */
    monterEau({ angle, pari }) {
        const noms = nomsLiquide(this.t.sommets, this.t.angleDroit);
        this.noms = noms;
        this.pari = null;
        this.figureEl.innerHTML = '';
        this.figureEl.classList.add('py-figure--eau');
        this.zoneEl.innerHTML = `
            ${pari ? `<div class="pyl-pari" data-pari-choix>
                <button type="button" class="pyl-pari-btn" data-pari="pile"><i>=</i> Pile : les deux petits pleins, le grand vide</button>
                <button type="button" class="pyl-pari-btn" data-pari="manque"><i>−</i> Il en manquera</button>
                <button type="button" class="pyl-pari-btn" data-pari="reste"><i>+</i> Il en restera dans le grand</button>
            </div>` : ''}
            <p class="pyl-dit" data-eau-dit>${pari ? `Regarde bien l'angle en ${noms.lettres.A}, puis parie.`
                : 'Au doigt, à la souris, ou avec les flèches du clavier.'}</p>
            <p class="pyl-compte" data-eau-compte aria-live="polite"></p>`;
        const compteEl = this.zoneEl.querySelector('[data-eau-compte]');
        const rangIci = this.rang;
        const encore = () => this.isRunning && this.rang === rangIci && !this.repondu;
        // Ce que l'eau fait, pour l'indice : ses carreaux, le moment où ils ont
        // changé, et depuis quand l'élève a la main.
        const suivi = { compte: null, bouge: performance.now(), debut: performance.now(), dit: 0, actif: !pari };
        this.bassin = monterBassin(this.figureEl, {
            lettres: noms.lettres,
            cotes: { a: noms.a, b: noms.b, c: noms.c },
            miroir: this.rng.bool(0.5),
            graine: this.rng.int(1, 1e6),
            angle,
            // La mesure ne s'écrit que pour le pari : c'est son réglage.
            angleEcrit: pari && this.params.angleEcrit !== false,
            houle: this.params.houle || 'aucune',
            interactif: !this.isDemo && !pari,
            surCompte: (c) => {
                suivi.compte = c;
                suivi.bouge = performance.now();
                compteEl.textContent = `[${noms.a}] : ${c.a} sur 9 · [${noms.b}] : ${c.b} sur 16 · `
                    + `[${noms.c}] : ${c.c} sur ${geo.CARREAUX.c}`;
            },
            surRempli: () => (pari ? this.verdictPari(geo, noms, rangIci) : this.reussirEau(noms, rangIci))
        });
        const geo = this.bassin.geo;
        if (pari) {
            this.zoneEl.querySelectorAll('[data-pari]').forEach(b => {
                b.onclick = () => this.parier(b.dataset.pari, suivi);
            });
        }
        // UN INDICE QUAND L'EAU NE BOUGE PLUS, tiré de ce qu'elle fait — jamais
        // la réponse. Le premier écrit disait, au bout de 25 s, « retournée
        // bien à plat, la figure garde un film d'eau » : mesuré au doigt
        // (sonde, 390 px), l'eau restait en réalité du côté du petit carré
        // DÉJÀ plein. Il fallait dire de quel côté pencher. Et mesuré sous un
        // processeur quatre fois plus lent, le retournement dure plus
        // longtemps, l'eau se partage moins bien (8 sur 9, 16 sur 16, un
        // carreau en haut) et ne bouge plus au bout de 6 s : attendre vingt
        // secondes, c'était en laisser quatorze à regarder une figure figée.
        // L'indice vient donc quand les carreaux n'ont pas changé depuis 4 s,
        // et revient au plus toutes les 12 s. Pour le pari, seulement une fois
        // le pari pris : avant, c'est la réponse qu'on soufflerait.
        this.indicesEau = [setInterval(() => {
            if (!encore() || !suivi.actif || !suivi.compte) return;
            const t = performance.now();
            const fige = t - suivi.bouge > 4000 && t - suivi.debut > 8000;
            if ((fige || t - suivi.debut > 20000) && t - suivi.dit > 12000) {
                this.note(indiceEau(suivi.compte, noms, geo));
                suivi.dit = t;
            }
        }, 1000)];
    }

    /** Le pari est pris : on le garde, et on rend la figure à l'élève. */
    parier(choix, suivi) {
        if (this.isDemo || this.pari || this.repondu) return;
        this.pari = choix;
        this.zoneEl.querySelectorAll('[data-pari]').forEach(b => {
            b.disabled = true;
            b.classList.toggle('pyl-pari-btn--pris', b.dataset.pari === choix);
        });
        const dit = this.zoneEl.querySelector('[data-eau-dit]');
        if (dit) dit.textContent = 'Retourne la figure pour vérifier.';
        suivi.actif = true;
        suivi.debut = performance.now();
        if (this.bassin) this.bassin.activer();
    }

    /** La marche 0 : les deux petits carrés sont pleins. */
    reussirEau(noms, rangIci) {
        this.note(`✅ L'eau du carré de [${noms.c}] remplit exactement les carrés de [${noms.b}] `
            + `et de [${noms.a}] : 25 = 16 + 9, donc ${noms.c}² = ${noms.b}² + ${noms.a}². `
            + `[${noms.c}], le côté en face de l'angle droit, est l'HYPOTÉNUSE.`, 'ok');
        if (this.isDemo) return;
        this.gagner(`Remplir les deux petits carrés de ${this.t.nom}`, 'rempli', 6);
        setTimeout(() => { if (this.isRunning && this.rang === rangIci) this.poser(); }, 3200);
    }

    /**
     * L'EAU A RÉPONDU AU PARI. Ce qu'on dit compte les carreaux — ceux du grand
     * carré, et les 16 + 9 des petits —, jamais une formule qu'on n'a pas vue :
     * BC² = 25 − 24 cos Â n'est pas au programme du collège.
     */
    verdictPari(geo, noms, rangIci) {
        const issue = issueDuPari(geo);
        const A = noms.lettres.A, n = geo.CARREAUX.c, ecart = Math.abs(n - 25);
        const quoi = issue === 'pile'
            ? `Les deux petits sont pleins et le grand est vide : 25 = 16 + 9. L'angle en ${A} est droit.`
            : issue === 'reste'
                ? `Il reste ${ecart} carreaux dans le grand : il en contenait ${n}, et les deux petits n'en prennent que 16 + 9 = 25. L'angle en ${A} est obtus.`
                : `Il manque ${ecart} carreaux : le grand n'en contenait que ${n}, et il en faut 16 + 9 = 25. L'angle en ${A} est aigu.`;
        const toujours = issue === 'pile' ? '' : ' Il n\'y a qu\'avec l\'angle droit que ça tombe juste.';
        const juste = this.isDemo || this.pari === issue;
        const dit = this.zoneEl.querySelector('[data-eau-dit]');
        if (dit) dit.textContent = '';
        this.note(`${juste ? '✅ Pari gagné !' : '❌ Pari perdu.'} ${quoi}${toujours}`, juste ? 'ok' : 'ko');
        if (this.isDemo) return;
        const question = `Parier sur l'eau de ${this.t.nom} (angle en ${A} : ${angleEcrit(geo.angle)})`;
        if (juste) {
            this.gagner(question, PARIS[issue], 6);
            setTimeout(() => { if (this.isRunning && this.rang === rangIci) this.poser(); }, 4200);
            return;
        }
        // PERDU, ET C'EST DÉFINITIF : le pari ne se reprend pas, l'eau a
        // répondu. La note dit pourquoi ; l'élève passe quand il a lu.
        if (this.repondu) return;
        this.repondu = true;
        this.fautes++;
        this.onWrongAnswer(null, {
            concept: SKILL, questionText: question, input: PARIS[this.pari], expected: PARIS[issue],
            customMessage: `${quoi}${toujours}`, silencieux: true, definitif: true
        });
        this.barreEl.innerHTML = '<button type="button" class="py-btn py-btn--valider" data-suite>Question suivante →</button>';
        this.barreEl.querySelector('[data-suite]').onclick = () => {
            if (this.isRunning && this.rang === rangIci) this.poser();
        };
    }

    /** Arrête l'eau : la boucle, les indices, la place réservée à la toile. */
    quitterLiquide() {
        if (this.bassin) { this.bassin.detruire(); this.bassin = null; }
        (this.indicesEau || []).forEach(clearInterval);
        this.indicesEau = [];
        if (this.figureEl) this.figureEl.classList.remove('py-figure--eau');
    }

    // Niveau 1 : cliquer l'hypoténuse.
    monterHypotenuse() {
        this.zoneEl.innerHTML = `<p style="text-align:center">${direTriangle(this.t)}.<br>
            <b>L'hypoténuse</b> est le côté en face de l'angle droit.</p>`;
        this.figureEl.querySelectorAll('[data-cote]').forEach(el => {
            el.onclick = () => {
                if (this.isDemo || this.repondu) return;
                const nom = el.dataset.cote;
                const trait = this.figureEl.querySelector(`.py-cote[data-cote="${nom}"]`);
                if (nom === this.infos.hypo.nom) {
                    trait.classList.add('py-cote--hypo', 'py-cote--montre');
                    this.note(`✅ [${nom}] est bien l'hypoténuse : elle est en face de l'angle droit ${this.infos.sommetDroit}, et c'est le plus long côté.`, 'ok');
                    this.gagner(`Montrer l'hypoténuse de ${this.t.nom}`, nom, 6);
                    setTimeout(() => { if (this.isRunning) this.poser(); }, 1700);
                } else {
                    trait.classList.add('py-cote--faute');
                    setTimeout(() => trait.classList.remove('py-cote--faute'), 900);
                    this.note(`❌ [${nom}] touche le sommet ${this.infos.sommetDroit}, celui de l'angle droit. `
                        + `L'hypoténuse est le côté qui ne le touche PAS.`, 'ko');
                    this.perdre(`Montrer l'hypoténuse de ${this.t.nom}`, nom, this.infos.hypo.nom,
                        `L'hypoténuse est en face de l'angle droit ${this.infos.sommetDroit}.`);
                }
            };
        });
    }

    // Niveau 2 : la phrase dans l'ordre.
    monterPhrase() {
        this.phrase = new Array(THEOREME.groupes.length).fill(null);
        this.banque = groupesMelanges(this.rng);
        this.zoneEl.innerHTML = `
            <div class="py-phrase" data-phrase></div>
            <div class="py-banque" data-banque></div>`;
        this.barreEl.innerHTML = `<button type="button" class="py-btn py-btn--valider" data-verif>Vérifier</button>`;
        this.barreEl.querySelector('[data-verif]').onclick = () => this.validerPhrase();
        this.peindrePhrase();
    }

    /** Retire un morceau posé et retasse : jamais de trou au milieu. */
    reprendreMot(rang) {
        this.phrase[rang] = null;
        this.phrase = this.phrase.filter(g => g !== null).concat(
            new Array(THEOREME.groupes.length).fill(null)).slice(0, THEOREME.groupes.length);
        this.peindrePhrase();
    }

    peindrePhrase() {
        const zone = this.zoneEl.querySelector('[data-phrase]');
        const banque = this.zoneEl.querySelector('[data-banque]');
        zone.innerHTML = this.phrase.map((g, i) => g === null
            ? `<button type="button" class="py-mot py-trou" data-rang="${i}" style="min-width:80px">&nbsp;</button>`
            : `<button type="button" class="py-mot py-mot--pose" data-rang="${i}">${g}</button>`).join('');
        banque.innerHTML = this.banque.map((g, k) =>
            this.phrase.includes(g) ? '' : `<button type="button" class="py-mot" data-mot="${k}">${g}</button>`).join('');

        // LE CLIC ET LE GLISSÉ font la même chose : le clic pose dans le
        // premier trou libre, le glissé pose où l'on vise.
        banque.querySelectorAll('[data-mot]').forEach(b => {
            const poser = (rang) => {
                if (this.isDemo || this.vientDeGlisser) return;
                const mot = this.banque[Number(b.dataset.mot)];
                const trou = rang !== undefined && this.phrase[rang] === null ? rang : this.phrase.indexOf(null);
                if (trou === -1) return;
                this.phrase[trou] = mot;
                this.peindrePhrase();
            };
            b.onclick = () => poser();
            rendreGlissable(b, {
                cibles: '.py-trou, .py-mot--pose',
                deposer: (c) => {
                    const rang = Number(c.dataset.rang);
                    // Sur un morceau déjà posé : il repart au stock, le nouveau prend sa place.
                    if (this.phrase[rang] !== null) this.phrase[rang] = null;
                    this.phrase[rang] = this.banque[Number(b.dataset.mot)];
                    this.peindrePhrase();
                },
                actif: () => !this.isDemo,
                marquerGlissement: (v) => { this.vientDeGlisser = v; }
            });
        });

        // UN MORCEAU POSÉ SE REPREND : au clic, ou en le glissant dans le vide.
        zone.querySelectorAll('.py-mot--pose').forEach(b => {
            b.onclick = () => { if (!this.isDemo && !this.vientDeGlisser) this.reprendreMot(Number(b.dataset.rang)); };
            rendreGlissable(b, {
                cibles: '.py-trou',
                deposer: (c) => {
                    const de = Number(b.dataset.rang), vers = Number(c.dataset.rang);
                    const mot = this.phrase[de];
                    this.phrase[de] = null;
                    this.phrase[vers] = mot;
                    this.peindrePhrase();
                },
                retirer: () => this.reprendreMot(Number(b.dataset.rang)),
                zoneRetour: banque,
                actif: () => !this.isDemo,
                marquerGlissement: (v) => { this.vientDeGlisser = v; }
            });
        });
    }

    validerPhrase() {
        if (this.repondu) return;
        if (this.phrase.includes(null)) { this.note('Pose tous les morceaux d\'abord.'); return; }
        const bilan = verifierPhrase(this.phrase);
        if (bilan.juste) {
            this.note('✅ C\'est la phrase du cours, mot pour mot. C\'est elle qu\'on écrira à la ligne « Or ».', 'ok');
            this.gagner('La phrase du théorème', 'phrase juste', 10);
            setTimeout(() => { if (this.isRunning) this.poser(); }, 1700);
            return;
        }
        const el = this.zoneEl.querySelectorAll('.py-mot--pose')[bilan.premierFaux];
        if (el) { el.classList.add('py-mot--faux'); setTimeout(() => el.classList.remove('py-mot--faux'), 900); }
        this.note(`❌ Relis à partir du morceau ${bilan.premierFaux + 1} : jusqu'ici tout était juste.`, 'ko');
        this.perdre('La phrase du théorème', this.phrase.join(' '), THEOREME.enonce,
            'La phrase commence par la CONDITION (« Si un triangle est rectangle ») puis dit l\'égalité.');
    }

    // Niveau 3 : l'égalité pour CE triangle.
    //
    // DEUX PROPOSITIONS, PUIS QUATRE, PUIS LE PAVÉ — remarque 148. Rémy :
    // « comment mettre sur le début du qcm puis clavier ? », puis, à la
    // question « où ? » : l'égalité et chaque ligne du calcul. Les étiquettes
    // qu'on glissait dans « ?² = ?² + ?² » ont laissé la place : elles
    // donnaient la FORME de l'égalité, et il ne restait qu'à placer
    // l'hypoténuse — ce que le QCM à deux demande déjà. Au dernier palier,
    // l'élève écrit l'égalité entière, carrés compris, comme au cahier.
    monterEgalite() {
        const choix = `<p style="text-align:center">${direTriangle(this.t)}.</p>`;
        if (this.qcm) {
            this.zoneEl.innerHTML = `${choix}<div class="py-choix" data-choix></div>`;
            this.peindreChoix(choixParmi(propositionsEgalite(this.t), this.qcm, this.rng), (c) => {
                if (c.juste) this.egaliteJuste(c.texte);
                else this.egaliteFausse(c.texte, c.message);
                return c.juste;
            });
            return;
        }
        this.zoneEl.innerHTML = `${choix}
            <div class="py-egalite">
                <input class="py-saisie py-saisie--expr" data-egalite type="text" autocomplete="off"
                    autocapitalize="characters" spellcheck="false" placeholder="…"
                    aria-label="écris l'égalité de Pythagore, carrés compris">
            </div>`;
        this.barreEl.innerHTML = `<button type="button" class="py-btn py-btn--valider" data-verif>Vérifier</button>`;
        this.barreEl.querySelector('[data-verif]').onclick = () => this.validerEgaliteTapee();
        const champ = this.zoneEl.querySelector('[data-egalite]');
        enMajuscules(champ);
        sansClavierSysteme(champ);
        champ.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') this.validerEgaliteTapee(); });
        // LE PAVÉ PORTE LES LETTRES DU TRIANGLE, et pas de chiffres : on écrit
        // une égalité entre des CÔTÉS. Le « ² » y est, pour la raison qui l'a
        // mis sur le pavé du calcul : au clavier d'ordinateur, on ne le trouve
        // pas, et c'est le réflexe de l'écrire qu'on veut installer.
        if (!this.isDemo) {
            this.pave = poserPaveTactile(this.barreEl.parentElement, {
                champ: () => champ,
                chiffres: false,
                maxLong: 16,
                avant: this.barreEl,
                touches: [
                    ...this.t.sommets.map(l => ({ k: l, cls: 'pav-touche--signe' })),
                    { k: '²', cls: 'pav-touche--signe pav-touche--carre', html: 'x²', aria: 'au carré' },
                    { k: '=', cls: 'pav-touche--signe' },
                    { k: '+', cls: 'pav-touche--signe' }
                ],
                valider: () => this.validerEgaliteTapee()
            });
            champ.focus();
        }
    }

    validerEgaliteTapee() {
        const champ = this.zoneEl.querySelector('[data-egalite]');
        if (!champ || champ.disabled || this.repondu) return;
        if (!champ.value.trim()) { this.note('Écris l\'égalité d\'abord.'); return; }
        const bilan = lireEgaliteTapee(this.t, champ.value);
        if (bilan.juste) {
            champ.classList.add('py-saisie--ok');
            champ.disabled = true;
            this.egaliteJuste(bilan.message);
            return;
        }
        champ.classList.add('py-saisie--ko');
        setTimeout(() => champ.classList.remove('py-saisie--ko'), 900);
        this.egaliteFausse(champ.value, bilan.message);
    }

    egaliteJuste(texte) {
        this.note(`✅ ${texte} — le carré seul est celui de l'hypoténuse.`, 'ok');
        this.gagner(`Égalité de Pythagore dans ${this.t.nom}`, texte, 12);
        setTimeout(() => { if (this.isRunning) this.poser(); }, 1700);
    }

    egaliteFausse(donne, message) {
        this.note('❌ ' + message, 'ko');
        this.perdre(`Égalité de Pythagore dans ${this.t.nom}`, donne, egaliteDe(this.t).texte, message);
    }

    /**
     * DES PROPOSITIONS À TOUCHER. `surChoix` rend vrai quand c'était la bonne :
     * on ferme alors la rangée. Une mauvaise s'éteint et reste visible, barrée —
     * l'élève voit ce qu'il a écarté, et à deux propositions il ne reste plus
     * que la bonne : il la touche, et c'est elle qu'il lit en dernier.
     */
    peindreChoix(choix, surChoix) {
        const rangee = this.zoneEl.querySelector('[data-choix]');
        if (!rangee) return;
        rangee.innerHTML = choix.map((c, i) =>
            `<button type="button" class="py-mot py-choix-btn" data-c="${i}">${echapper(c.texte)}</button>`).join('');
        // LES BOUTONS DE CETTE RANGÉE-CI, pris avant le premier toucher. Une
        // ligne juste repeint la rangée avec les propositions de la SUIVANTE,
        // pendant `surChoix` : éteindre « tout ce que la rangée contient »
        // éteignait celles-là. Mesuré (tools/pythagoreQcm.mjs) : l'élève restait
        // devant la deuxième ligne de la marche 4, quatre boutons gris.
        const miens = [...rangee.querySelectorAll('[data-c]')];
        miens.forEach(b => {
            b.onclick = () => {
                if (this.isDemo || b.disabled || this.repondu) return;
                const c = choix[Number(b.dataset.c)];
                if (surChoix(c, b)) {
                    b.classList.add('py-choix-btn--juste');
                    miens.forEach(x => { x.disabled = true; });
                    return;
                }
                b.disabled = true;
                b.classList.add('py-mot--faux', 'py-choix-btn--ecarte');
            };
        });
    }

    // Niveaux 4, 5, 6 : le calcul, ligne à ligne.
    //
    // LA RÉDACTION EST TOUJOURS LA MÊME — « Je sais que », « Or », « Donc » —
    // et le calcul descend marche par marche à l'intérieur du « Donc ». Une
    // ligne ne s'ouvre que lorsque celle du dessus est juste : sinon la réponse
    // d'une ligne se lit dans la suivante, et il n'y a plus rien à chercher.
    monterCalcul() {
        this.calc = etapesCalcul(this.t, this.chercher);
        this.ligneCourante = 1;          // la ligne 0 est donnée (l'égalité)

        const corps = this.calc.lignes.map((l, i) => this.htmlLigne(l, i)).join('');
        this.zoneEl.innerHTML = `
            <div class="py-redac">
                <p><b>${AMORCES.sais}</b> ${echapper(ceQueJeSais(this.t, this.chercher))}</p>
                <p><b>${AMORCES.or}</b> d'après le théorème de Pythagore,
                   ${echapper(minuscule(THEOREME.enonce))}</p>
                <p><b>${AMORCES.donc}</b></p>
            </div>
            <div class="py-calc">${corps}</div>
            ${this.qcm ? '<div class="py-choix" data-choix></div>' : ''}`;
        // AU QCM, LA LIGNE SE CHOISIT : ni pavé ni « Vérifier », toucher la
        // proposition EST la réponse. La descente reste la même — une ligne ne
        // s'ouvre que lorsque celle du dessus est juste.
        if (this.qcm) {
            this.majLignes();
            this.poserChoixDeLigne();
            return;
        }
        this.barreEl.innerHTML = `<button type="button" class="py-btn py-btn--valider" data-verif>Vérifier</button>`;
        this.barreEl.querySelector('[data-verif]').onclick = () => this.validerCalcul();
        this.poserPave();
        this.passerLesLignesDonnees();
        this.majLignes();
    }

    /**
     * UNE LIGNE SANS CASE EST DONNÉE — l'égalité retournée de la marche 5,
     * « AB² = BC² − AC² » : il n'y a rien à y choisir ni à y taper. On l'allume
     * et l'on passe à la suivante, sans « Bien » : l'élève n'y a rien fait.
     *
     * AU PAVÉ AUSSI, et c'était un défaut d'avant le QCM : la ligne s'ouvrait
     * sans champ, le pavé n'écrivait nulle part, et il fallait toucher
     * « Vérifier » sur une ligne vide pour passer — mesuré par la sonde
     * (tools/pythagoreQcm.mjs, « Je définis » au pavé), restée devant.
     */
    passerLesLignesDonnees() {
        while (this.ligneCourante < this.calc.lignes.length - 1
            && !this.calc.lignes[this.ligneCourante].morceaux.some(x => x.champ !== undefined)) {
            this.ligneCourante++;
        }
    }

    /** Les propositions de la ligne ouverte — remarque 148. */
    poserChoixDeLigne() {
        this.passerLesLignesDonnees();
        this.majLignes();
        const ligne = this.calc.lignes[this.ligneCourante];
        const m = ligne.morceaux.find(x => x.champ !== undefined);
        this.peindreChoix(choixParmi(propositionsDuChamp(m), this.qcm, this.rng), (c) => {
            if (!c.juste) {
                this.note('❌ ' + c.message, 'ko');
                this.perdre(`Pythagore : ${ligneEnTexte(ligne)}`, c.texte, String(m.champ), c.message);
                return false;
            }
            const trou = this.zoneEl.querySelector(`[data-trou-ligne="${this.ligneCourante}"]`);
            if (trou) {
                trou.textContent = c.texte;
                trou.classList.add('py-trou-ligne--su');
            }
            this.ligneJuste(ligne);
            return true;
        });
    }

    /**
     * LE PAVÉ AVEC LE PETIT DEUX.
     *
     * Rémy : « il faut un pavé numérique avec la touche ², pour que l'élève ait
     * le réflexe de le mettre. » Il porte donc, en plus des chiffres, les trois
     * signes de la rédaction : ² , + et −. Il n'est pas réservé au tactile —
     * c'est justement au clavier d'ordinateur que le « ² » est introuvable pour
     * un élève, et le réflexe qu'on veut installer est celui de l'ÉCRIRE.
     */
    poserPave() {
        if (this.pave) { this.pave.detruire(); this.pave = null; }
        if (this.isDemo) return;
        this.pave = poserPaveTactile(this.barreEl.parentElement, {
            champ: () => this.caseOuverte(),
            maxLong: 22,
            avant: this.barreEl,
            touches: [
                // « x² » et non « ² » tout seul : sur une touche, le petit
                // deux isolé se lit comme un 2 ordinaire écrit en petit.
                { k: '²', cls: 'pav-touche--signe pav-touche--carre', html: 'x²', aria: 'au carré' },
                { k: '+', cls: 'pav-touche--signe' },
                { k: '−', cls: 'pav-touche--signe', aria: 'moins' }
            ],
            valider: () => this.validerCalcul()
        });
    }

    /** Le champ que le pavé remplit : celui qu'on a touché, sinon le premier. */
    caseOuverte() {
        const cases = [...this.zoneEl.querySelectorAll(`[data-l="${this.ligneCourante}"] .py-saisie`)];
        if (!cases.length) return null;
        if (this.champVise && cases.includes(this.champVise)) return this.champVise;
        return cases[0];
    }

    /** Une ligne de la rédaction : ses morceaux de texte et ses cases. */
    htmlLigne(ligne, i) {
        const morceaux = ligne.morceaux.map((m, k) => {
            if (m.texte !== undefined) return echapper(m.texte);
            // LE RADICANDE N'EST PAS DONNÉ. Il s'écrit tout seul dès que la
            // ligne du dessus est juste — c'est SA réponse. Affiché d'avance,
            // il soufflait le résultat de la ligne précédente.
            if (m.racine !== undefined) {
                return `<span class="py-racine">√<span class="py-radicande" data-radicande>?</span></span>`;
            }
            // AU QCM, LA CASE EST UN TROU QUI ATTEND SA PROPOSITION.
            if (this.qcm) return `<span class="py-trou-ligne" data-trou-ligne="${i}">?</span>`;
            // UNE LIGNE ENTIÈRE S'ÉCRIT DANS UNE SEULE CASE quand c'est
            // l'ÉCRITURE qu'on travaille : « 8² + 15² » se tape en entier,
            // petit deux compris. Un champ `number` n'accepterait ni le « ² »
            // ni le « + » — il lui faut du texte.
            if (m.expression) {
                return `<input class="py-saisie py-saisie--expr" data-ligne="${i}" data-case="${k}"
                    type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
                    placeholder="…" aria-label="écris la ligne, carrés compris">`;
            }
            return `<input class="py-saisie" data-ligne="${i}" data-case="${k}" type="number"
                inputmode="numeric" aria-label="à compléter">`;
        }).join('');
        return `<div class="py-calc-ligne" data-l="${i}">${morceaux}</div>`;
    }

    /** Qui est ouvert, qui est éteint, et ce qu'on lit sous la racine. */
    majLignes() {
        this.zoneEl.querySelectorAll('[data-l]').forEach(el => {
            const i = Number(el.dataset.l);
            const ouverte = i === this.ligneCourante;
            el.style.opacity = i <= this.ligneCourante ? '1' : '.3';
            el.querySelectorAll('.py-saisie').forEach(inp => { inp.disabled = !ouverte; });
            el.querySelectorAll('[data-trou-ligne]').forEach(tr => tr.classList.toggle('py-trou-ligne--ici', ouverte));
        });
        const rad = this.zoneEl.querySelector('[data-radicande]');
        // Le carré est connu dès que la ligne qui le donne est validée : c'est
        // l'avant-dernière, celle qui porte le seul champ de sa ligne.
        if (rad) {
            const su = this.ligneCourante >= this.calc.lignes.length - 1;
            rad.textContent = su ? String(this.calc.carre) : '?';
            rad.classList.toggle('py-radicande--su', su);
        }
        const cases = [...this.zoneEl.querySelectorAll(`[data-l="${this.ligneCourante}"] .py-saisie`)];
        // Le pavé de la page remplace le clavier du système : sur une tablette,
        // celui-ci recouvrait la moitié de la rédaction — et il n'a de toute
        // façon pas de touche « ² ».
        cases.forEach(c => {
            sansClavierSysteme(c);
            c.onpointerdown = () => {
                this.champVise = c;
                cases.forEach(e => e.classList.toggle('py-saisie--vise', e === c));
            };
        });
        this.champVise = cases[0] || null;
        if (cases[0]) cases[0].classList.add('py-saisie--vise');
        if (cases[0] && !this.isDemo) cases[0].focus();
    }

    validerCalcul() {
        if (this.repondu) return;
        const ligne = this.calc.lignes[this.ligneCourante];
        const cases = [...this.zoneEl.querySelectorAll(`[data-l="${this.ligneCourante}"] .py-saisie`)];
        if (cases.some(c => c.value === '')) { this.note('Remplis toute la ligne d\'abord.'); return; }

        // On corrige la PREMIÈRE case fausse : dire trois erreurs d'un coup
        // n'en fait comprendre aucune.
        const faux = cases.findIndex((c, k) => {
            const m = ligne.morceaux.filter(x => x.champ !== undefined)[k];
            // Une ÉCRITURE se compare à l'écriture (« 8²+15² » vaut
            // « 8² + 15² »), un nombre se compare au nombre.
            return m.expression ? !memeEcriture(c.value, m.attendus) : Number(c.value) !== m.champ;
        });
        if (faux !== -1) {
            const m = ligne.morceaux.filter(x => x.champ !== undefined)[faux];
            cases[faux].classList.add('py-saisie--ko');
            setTimeout(() => cases[faux].classList.remove('py-saisie--ko'), 900);
            this.note('❌ ' + m.aide, 'ko');
            this.perdre(`Pythagore : ${ligneEnTexte(ligne)}`, cases[faux].value, String(m.champ), m.aide);
            return;
        }

        cases.forEach(c => c.classList.add('py-saisie--ok'));
        this.ligneJuste(ligne);
    }

    /** Une ligne est juste : on ouvre la suivante, ou la question est faite. */
    ligneJuste(ligne) {
        const derniere = this.ligneCourante === this.calc.lignes.length - 1;
        if (!derniere) {
            this.ligneCourante++;
            this.passerLesLignesDonnees();
            this.majLignes();
            if (this.qcm) this.poserChoixDeLigne();
            this.note(`Bien : ${ligneEnTexte(ligne)}. On continue.`, 'ok');
            return;
        }
        this.zoneEl.querySelectorAll('.py-saisie').forEach(c => { c.disabled = true; });
        this.note(`✅ ${this.calc.cherche} = ${this.calc.resultat} cm. Le carré, puis la racine : `
            + 'c\'est toute la méthode.', 'ok');
        this.gagner(`Pythagore : calculer ${this.calc.cherche}`, `${this.calc.resultat} cm`,
            this.niveau.id === 6 ? 20 : 15);
        setTimeout(() => { if (this.isRunning) this.poser(); }, 1900);
    }

    // --- Apprentissage --------------------------------------------------------

    gagner(question, reponse, points) {
        // UNE QUESTION SE GAGNE UNE FOIS. Entre la réussite et la question
        // suivante, il y a 1,7 s de félicitations ; le côté restait cliquable,
        // « Vérifier » et la touche OK aussi. Mesuré (tools/pythagoreQcm.mjs) :
        // un second OK sur la dernière ligne du calcul comptait une réussite de
        // plus — ou une ERREUR, la ligne ayant reçu deux fois le nombre — sur
        // une question déjà faite. Toutes les validations demandent `repondu`.
        if (this.repondu) return;
        this.repondu = true;
        this.reussis++;
        // L'escalier ne bouge qu'à la question CLOSE, comme partout : une
        // erreur puis la bonne réponse font un seul verdict (ni preuve ni échec).
        this.escalier.apres(this.fautes === 0);
        this.onCorrectAnswer(null, SKILL, {
            questionText: question, expected: reponse, given: reponse, points
        });
    }

    perdre(question, donne, attendu, message) {
        this.fautes++;
        this.onWrongAnswer(null, {
            concept: SKILL, questionText: question, input: donne, expected: attendu,
            customMessage: message
        });
    }

    showNext() { return this.poser(); }

    note(html, ton) {
        if (!this.noteEl) return;
        this.noteEl.innerHTML = html || '';
        this.noteEl.className = 'py-note' + (ton ? ` py-note--${ton}` : '');
    }

    // --- La démonstration -----------------------------------------------------

    async runDemoSequence() {
        const cur = createDemoCursor();
        this.demoCursor = cur;
        const gate = createDemoGate(this.container);
        this.demoGate = gate;
        const robot = meneurDemo(cur, gate, () => this.isRunning, () => { this.demoCursor = null; this.demoGate = null; });
        const fin = () => robot.fin();

        if (!this.t) this.poser();
        if (!await robot.pause(500)) return fin();

        // LE PARI SE MONTRE AUSSI EN LE FAISANT : le robot regarde l'angle,
        // parie, puis verse.
        if (this.niveau.cle === 'pari' && this.bassin) {
            const geo = this.bassin.geo, issue = issueDuPari(geo), A = this.noms.lettres.A;
            const nature = { pile: 'droit', manque: 'aigu', reste: 'obtus' }[issue];
            cur.say(`D'abord l'angle en ${A} : il est ${nature}. Je parie donc : « ${PARIS[issue]} ».`,
                this.zoneEl.querySelector(`[data-pari="${issue}"]`) || this.zoneEl);
            this.pari = issue;
            this.zoneEl.querySelectorAll('[data-pari]').forEach(b => {
                b.disabled = true;
                b.classList.toggle('pyl-pari-btn--pris', b.dataset.pari === issue);
            });
            if (!await robot.pause(DEMO_SPEED.between)) return fin();
            cur.say('Je retourne la figure pour vérifier…', this.figureEl);
            this.bassin.auto();
            if (!await robot.pause(10000)) return fin();
            cur.say('Il n\'y a qu\'avec l\'angle droit que le grand carré remplit les deux petits, pile.', this.figureEl);
            if (!await robot.pause(DEMO_SPEED.between)) return fin();
            return fin();
        }

        // LA MARCHE DE L'EAU SE MONTRE EN LA FAISANT : le robot retourne la
        // figure, la berce, et l'on regarde couler.
        if (this.niveau.cle === 'liquide' && this.bassin) {
            cur.say('Le grand carré est plein d\'eau. Je retourne la figure, puis je la berce un peu…', this.figureEl);
            this.bassin.auto();
            if (!await robot.pause(11000)) return fin();
            cur.say(`Les deux petits carrés sont pleins, le grand est vide : 25 = 16 + 9. `
                + `Le carré de l'hypoténuse vaut la somme des carrés des deux autres côtés.`, this.figureEl);
            if (!await robot.pause(DEMO_SPEED.between)) return fin();
            return fin();
        }

        // Quel que soit le niveau, le robot commence par LE geste fondateur :
        // trouver l'angle droit, puis le côté d'en face.
        const carre = this.figureEl.querySelector('.py-angle');
        cur.say(`D'abord l'angle droit : il est en ${this.infos.sommetDroit}, marqué par le petit carré.`, carre || this.figureEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (!await robot.tour()) return fin();
        const hypoEl = this.figureEl.querySelector(`.py-cote[data-cote="${this.infos.hypo.nom}"]`);
        if (hypoEl) hypoEl.classList.add('py-cote--hypo', 'py-cote--montre');
        cur.say(`En face de lui, le côté [${this.infos.hypo.nom}] : c'est l'HYPOTÉNUSE, toujours la plus longue. `
            + `Tout le théorème parle d'elle.`, hypoEl || this.figureEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (!await robot.tour()) return fin();
        const e = egaliteDe(this.t);
        cur.say(`L'égalité s'écrit alors sans réfléchir : ${e.texte}. Le carré SEUL, c'est elle ; `
            + `les deux autres s'additionnent.`, this.zoneEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        if (this.niveau.id >= 4 && this.calc) {
            if (!await robot.tour()) return fin();
            cur.say('On descend ligne à ligne : '
                + this.calc.lignes.slice(1).map(ligneEnTexte).join(', puis ')
                + '. Les petits deux s\'écrivent — c\'est la touche ² du pavé — et la racine carrée '
                + 'est la dernière marche, ne l\'oublie jamais.', this.zoneEl);
            if (!await robot.pause(DEMO_SPEED.between)) return fin();
        }

        if (!await robot.tour()) return fin();
        cur.say('Toujours ce chemin : l\'angle droit, l\'hypoténuse d\'en face, l\'égalité, et seulement '
            + 'ensuite les nombres.', this.consigneEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();
        fin();
    }

    destroy() {
        this.quitterLiquide();
        if (this.demoGate) { this.demoGate.destroy(); this.demoGate = null; }
        if (this.pave) { this.pave.detruire(); this.pave = null; }
        super.destroy();
    }
}

/** La première lettre en minuscule : la propriété s'enchaîne après « Or : ». */
const minuscule = (t) => String(t).charAt(0).toLowerCase() + String(t).slice(1);

const echapper = (t) => String(t ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export function enginePythagoreTheoreme(container, isDemo, params) {
    const jeu = new Pythagore(container, isDemo, params);
    jeu.start();
    return jeu;
}
