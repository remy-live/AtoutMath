// L'ENQUÊTE — à l'écran.
//
// Le noyau (core/enquete.js) fabrique la scène, garantit qu'elle a UNE seule
// solution et qu'elle se résout sans deviner, et sait dire la déduction
// suivante. Le dessin (core/enqueteDessin.js) rend le plan en volume. Ici on
// écoute les clics et l'on tient la conversation.
//
// REFAITE LE 13 DÉCEMBRE sur les photos d'un livre de grilles envoyées par
// Rémy : « Tu pourrais améliorer notre murdoku », puis, devant la maquette,
// « améliore les graphismes », « fais-en d'autres aussi », « donne un peu un
// effet de volume ».
//
// LE GESTE EST CELUI DU PLATEAU DE JEU : on touche la carte d'un suspect, puis
// la case où on le pose. On le reprend en touchant son pion. Rien à taper,
// rien à faire glisser — au doigt sur une tablette comme à la souris.
//
// DEUX TEMPS, ET LE SECOND N'EST PAS DE LA DÉCORATION. On place d'abord tout le
// monde ; l'objet apparaît alors dans la seule case restante, et il faut LIRE
// LE PLAN — dans quelle pièce tombe-t-il, et qui y était seul ?

import { BaseGame } from '../core/BaseGame.js';
import { makeRng } from '../core/ids.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../core/demoPointer.js';
import { meneurDemo } from '../core/meneurDemo.js';
import {
    genererEnquete, verifierSaisie, prochaineDeduction, laQuestion, lHistoire,
    estBloquee, meubleEn, MEUBLES, dePrenom
} from '../core/enquete.js';
import {
    planSvg, margeEnPourcent, portraitSvg, pionSvg, meubleSvg, fenetreSvg, teinteDuLieu
} from '../core/enqueteDessin.js';

const COMPETENCE = 'num.logique.enquete';

/**
 * LA BARRE D'OUTILS. Quatre MODES et une ACTION : « Aide » ne reste pas
 * allumée. « Placer » au milieu, c'est le pouce qui y tombe.
 * Rémy, 28 octobre : « Oui, Croix et Notes » — on résout en éliminant, et sur
 * le papier on rature depuis toujours.
 */
const OUTILS = [
    ['notes', '✎', 'Notes'],
    ['croix', '✕', 'Croix'],
    ['placer', '✓', 'Placer'],
    ['effacer', '⌫', 'Effacer'],
    ['aide', '💡', 'Aide']
];

class Enquete extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'enquete');
        this.rng = makeRng(this.params.seed);
        this.niveau = Math.min(3, Math.max(1, Number(this.params.niveau) || 1));
        this.reussis = 0;
        this.aidesUtilisees = 0;
    }

    render() {
        this.container.innerHTML = `
            <style>
                /* ═══════════════════════════════════════════════════════════
                   L'ENQUÊTE, 13 DÉCEMBRE — le plan en volume, des cartes de
                   suspects. Les couleurs du PLAN sont en dur (un parquet est
                   brun dans les deux thèmes) ; celles de l'interface suivent
                   le thème.
                   ═══════════════════════════════════════════════════════════ */
                .eq-wrap {
                    display: flex; flex-direction: column; gap: 10px; width: 100%; height: 100%;
                    padding: 10px; box-sizing: border-box; color: var(--text-main);
                    overflow-y: auto; container-type: inline-size;
                }
                .eq-histoire {
                    font-size: .95rem; line-height: 1.45; max-width: 760px; margin: 0 auto;
                    text-align: center;
                }
                .eq-histoire b { color: #c2410c; }
                .eq-corps {
                    display: flex; gap: 18px; flex-wrap: wrap;
                    align-items: flex-start; justify-content: center;
                }
                .eq-plateau { display: flex; flex-direction: column; align-items: center; gap: 8px;
                    width: min(100%, 560px); }
                /* ET LA HAUTEUR LE BORNE : le plan est CARRÉ, et hors plein écran
                   (1366 × 625, mesuré) ses 560 px dépassaient le plateau de 555 —
                   le bas du plan et ses meubles sous la fenêtre. « 100cqh » est la
                   hauteur du plateau (le conteneur « canvas-area »), moins
                   l'histoire au-dessus. */
                @container (min-width: 820px) { .eq-plateau { width: min(58cqw, 560px, max(320px, calc(100cqh - 120px))); } }

                /* LE PLAN EST UNE IMAGE, LA GRILLE DE CLICS EST POSÉE DESSUS, à
                   la marge près : la marge porte le mur extérieur. */
                .eq-planBoite { position: relative; width: 100%; aspect-ratio: 1;
                    border-radius: 12px; box-shadow: 0 8px 22px rgba(43, 29, 16, .22); }
                .eq-planBoite > svg.eq-plan { position: absolute; inset: 0; width: 100%; height: 100%;
                    display: block; }
                .eq-carte { position: absolute; display: grid; }
                .eq-case {
                    position: relative; border: 0; padding: 0; margin: 0; background: transparent;
                    cursor: pointer; border-radius: 6px; -webkit-tap-highlight-color: transparent;
                }
                @media (hover: hover) {
                    .eq-case:hover { background: rgba(255, 255, 255, .28);
                        box-shadow: inset 0 0 0 3px rgba(194, 65, 12, .55); }
                }
                .eq-case--meuble { cursor: not-allowed; }
                @media (hover: hover) { .eq-case--meuble:hover { box-shadow: none; background: transparent; } }
                .eq-case:focus-visible { outline: 3px solid #1d4ed8; outline-offset: -3px; }
                .eq-case--faute { box-shadow: inset 0 0 0 4px #be123c !important;
                    background: rgba(190, 18, 60, .14) !important; }
                .eq-pion { position: absolute; left: 17%; top: 19%; width: 66%; z-index: 3;
                    pointer-events: none; animation: eq-pose .22s ease-out; }
                .eq-pion svg { width: 100%; height: auto; display: block; }
                @keyframes eq-pose { from { transform: translateY(-14%) scale(1.08); opacity: .4; } }
                @media (prefers-reduced-motion: reduce) { .eq-pion { animation: none; } }
                .eq-croix {
                    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
                    font-size: clamp(22px, 7cqw, 46px); font-weight: 900; color: rgba(190, 18, 60, .78);
                    text-shadow: 0 1px 0 #fff; pointer-events: none;
                }
                .eq-notes { position: absolute; left: 4%; right: 4%; bottom: 5%; display: flex;
                    flex-wrap: wrap; gap: 2px; justify-content: center; pointer-events: none; }
                .eq-notes svg { width: 34%; height: auto; max-width: 22px; border-radius: 6px;
                    box-shadow: 0 1px 2px rgba(0, 0, 0, .3); }

                .eq-outils { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
                .eq-outil {
                    display: flex; flex-direction: column; align-items: center; gap: 2px;
                    min-width: 58px; padding: 6px 8px; border-radius: 10px; cursor: pointer;
                    border: 1.5px solid var(--border, #cbd5e1); background: var(--bg-panel, #fff);
                    color: var(--text-main); font: 700 .74rem system-ui, sans-serif;
                }
                .eq-outil span { font-size: 1rem; line-height: 1; }
                .eq-outil--on { background: #16233a; border-color: #16233a; color: #fff; }
                .eq-outil:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }

                .eq-cote { display: flex; flex-direction: column; gap: 8px; width: min(100%, 340px); }
                .eq-titre-liste { margin: 0; font-size: .78rem; font-weight: 800; letter-spacing: .06em;
                    text-transform: uppercase; color: var(--text-muted); }
                .eq-cartes { display: grid; gap: 7px; }
                @container (max-width: 819px) {
                    .eq-cote { width: min(100%, 560px); }
                    .eq-cartes { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
                }
                /* UNE CARTE PAR SUSPECT, comme dans le livre : le visage, le
                   prénom, et son indice — avec le dessin du meuble qu'il cite. */
                .eq-suspect {
                    display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 9px;
                    padding: 7px 9px; border-radius: 12px; cursor: pointer; text-align: left;
                    border: 2px solid var(--border, #e2d6c6); background: #fffaf2; color: #2b2118;
                    font: inherit; box-shadow: 0 2px 0 #e7d9c4;
                }
                .eq-suspect svg { display: block; }
                .eq-suspect__nom { font-weight: 800; font-size: .95rem; }
                .eq-suspect__dit { font-size: .86rem; line-height: 1.3; color: #4a3b2c; }
                .eq-suspect__icone { width: 40px; height: 40px; display: flex; align-items: center;
                    justify-content: center; }
                .eq-tag { display: inline-block; padding: 3px 7px; border-radius: 999px; font-size: .7rem;
                    font-weight: 800; border: 1.5px solid #6d5c48; color: #3d2f22; }
                .eq-suspect--choisi { border-color: #ea580c; box-shadow: 0 0 0 3px rgba(234, 88, 12, .25); }
                .eq-suspect--place { opacity: .62; }
                .eq-suspect--place .eq-suspect__nom::after { content: ' ✓'; color: #15803d; }
                .eq-suspect--vise { border-color: #1d4ed8; box-shadow: 0 0 0 3px rgba(29, 78, 216, .25); }
                .eq-suspect--faute { border-color: #be123c; }
                .eq-suspect:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
                .eq-regles { margin: 0; font-size: .8rem; line-height: 1.4; color: var(--text-muted); }

                .eq-boutons { display: flex; flex-wrap: wrap; gap: 8px; }
                .eq-bouton {
                    padding: 9px 14px; border-radius: 10px; cursor: pointer; font-weight: 700;
                    border: 1.5px solid var(--border, #cbd5e1); background: var(--bg-panel, #fff);
                    color: var(--text-main);
                }
                .eq-bouton--fort { background: #16233a; color: #fff; border-color: #16233a; }
                .eq-bouton:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
                .eq-note { min-height: 2.6em; font-size: .9rem; line-height: 1.4; }
                .eq-note--ok { color: var(--success-texte, #15803d); font-weight: 700; }
                .eq-note--ko { color: var(--warning-texte, #b45309); }
                .eq-question { padding: 10px 12px; border-radius: 12px; background: #fff7ed;
                    border: 2px solid #fdba74; color: #3d2f22; }
                .eq-question p { margin: 0 0 8px; }
                .eq-reponses { display: flex; flex-wrap: wrap; gap: 8px; }
                .eq-reponse { display: flex; flex-direction: column; align-items: center; gap: 3px;
                    padding: 5px; border-radius: 12px; border: 2px solid #e2d6c6; background: #fff;
                    cursor: pointer; font-weight: 800; font-size: .8rem; color: #2b2118; }
                .eq-reponse:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
            </style>
            <div class="eq-wrap">
                <div class="eq-histoire" data-histoire></div>
                <div class="eq-corps">
                    <div class="eq-plateau">
                        <div class="eq-planBoite" data-boite>
                            <div data-svg></div>
                            <div class="eq-carte" data-carte></div>
                        </div>
                        <div class="eq-outils" data-outils></div>
                    </div>
                    <div class="eq-cote">
                        <p class="eq-titre-liste">Les suspects</p>
                        <div class="eq-cartes" data-cartes></div>
                        <p class="eq-regles">Une personne par rangée et une par colonne ; l'objet occupe
                            la case qui reste. On ne se tient pas sur un meuble, sauf un siège ou un tapis.
                            « À côté » : par un côté, jamais en diagonale.</p>
                        <div class="eq-boutons">
                            <button type="button" class="eq-bouton eq-bouton--fort"
                                data-verifier>Vérifier le plan</button>
                            <button type="button" class="eq-bouton" data-effacer>Tout enlever</button>
                            <button type="button" class="eq-bouton" data-neuf>↺ Autre enquête</button>
                        </div>
                        <div class="eq-note" data-note></div>
                        <div data-final></div>
                    </div>
                </div>
            </div>`;

        const prendre = (q) => this.container.querySelector(q);
        this.boiteEl = prendre('[data-boite]');
        this.svgEl = prendre('[data-svg]');
        this.carteEl = prendre('[data-carte]');
        this.cartesEl = prendre('[data-cartes]');
        this.outilsEl = prendre('[data-outils]');
        this.noteEl = prendre('[data-note]');
        this.finalEl = prendre('[data-final]');
        this.histoireEl = prendre('[data-histoire]');
        // LA DÉMONSTRATION ET LES SONDES CHERCHENT `planEl` : c'est la grille
        // de clics, qui porte les cases.
        this.planEl = this.carteEl;
        // `indicesEl` aussi : les cartes portent maintenant les indices.
        this.indicesEl = this.cartesEl;

        prendre('[data-verifier]').onclick = () => this.verifier();
        prendre('[data-effacer]').onclick = () => this.effacer();
        prendre('[data-neuf]').onclick = () => this.poser();

        this.poser();
    }

    startGameLoop() { /* rien à animer : l'enquête attend l'élève */ }

    // ─────────────────────────────────────────────────────── une enquête ────

    poser() {
        this.enquete = genererEnquete({ niveau: this.niveau, rng: this.rng });
        const e = this.enquete;
        this.saisie = e.noms.map(() => null);
        this.choisi = null;
        this.vise = -1;
        this.fautes = new Set();
        this.trouve = false;
        this.gagne = false;
        this.outil = 'placer';
        this.croix = new Set();
        this.notes = new Map();
        this.finalEl.innerHTML = '';
        this.note('');
        this.histoireEl.innerHTML = `<b>${e.scene.titre}.</b> ` + lHistoire(e);
        this.svgEl.innerHTML = planSvg(e.scene);
        const m = margeEnPourcent(e.scene);
        Object.assign(this.carteEl.style, {
            left: m + '%', top: m + '%', right: m + '%', bottom: m + '%',
            gridTemplateColumns: `repeat(${e.scene.taille}, 1fr)`,
            gridTemplateRows: `repeat(${e.scene.taille}, 1fr)`
        });
        this.dessiner();
    }

    /** TOUT ENLEVER — le plan ET le brouillon. */
    effacer() {
        if (this.trouve) return;
        this.saisie = this.enquete.noms.map(() => null);
        this.choisi = null;
        this.croix = new Set();
        this.notes = new Map();
        this.fautes = new Set();
        this.finalEl.innerHTML = '';
        this.note('');
        this.dessiner();
    }

    note(texte, ton = '') {
        this.noteEl.className = 'eq-note' + (ton ? ' eq-note--' + ton : '');
        this.noteEl.textContent = texte;
    }

    /** Le suspect posé sur cette case, ou -1. */
    quiEstEn(r, c) {
        return this.saisie.findIndex(s => s && s.r === r && s.c === c);
    }

    /** L'icône de l'indice d'un suspect : le meuble, la fenêtre, ou la pièce. */
    iconeDeLIndice(ind) {
        if (ind.type === 'sur' || ind.type === 'cote') return meubleSvg(ind.m, 40);
        if (ind.type === 'fenetre') return fenetreSvg(36);
        const nom = this.enquete.scene.lieux[ind.lieu];
        return `<span class="eq-tag" style="background:${teinteDuLieu(nom)}">🚪</span>`;
    }

    dessiner() {
        const e = this.enquete;
        const n = e.scene.taille;

        this.carteEl.innerHTML = '';
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const d = document.createElement('button');
                d.type = 'button';
                const meuble = meubleEn(e.scene, r, c);
                const bloque = estBloquee(e.scene, r, c);
                const qui = this.quiEstEn(r, c);
                d.className = 'eq-case' + (bloque ? ' eq-case--meuble' : '')
                    + (qui >= 0 && this.fautes.has(qui) ? ' eq-case--faute' : '');
                d.dataset.r = r; d.dataset.c = c;
                d.setAttribute('aria-label', `rangée ${r + 1}, colonne ${c + 1}, `
                    + e.scene.lieux[e.scene.plan[r][c]]
                    + (meuble ? ', ' + MEUBLES[meuble.m].un : '')
                    + (qui >= 0 ? ', ' + e.noms[qui] : ''));
                const cle = `${r}.${c}`;
                const notes = this.notes.get(cle);
                if (notes && notes.size) {
                    d.insertAdjacentHTML('beforeend', '<span class="eq-notes">'
                        + [...notes].map(k => portraitSvg(e.noms[k], 20)).join('') + '</span>');
                }
                if (this.croix.has(cle)) d.insertAdjacentHTML('beforeend', '<span class="eq-croix">✕</span>');
                if (qui >= 0) {
                    d.insertAdjacentHTML('beforeend', `<span class="eq-pion">${pionSvg(e.noms[qui])}</span>`);
                }
                d.onclick = () => this.cliquerCase(r, c);
                this.carteEl.appendChild(d);
            }
        }

        this.cartesEl.innerHTML = '';
        e.noms.forEach((nom, k) => {
            const ind = e.indices[k];
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'eq-suspect'
                + (this.saisie[k] ? ' eq-suspect--place' : '')
                + (this.choisi === k ? ' eq-suspect--choisi' : '')
                + (this.vise === k ? ' eq-suspect--vise' : '')
                + (this.fautes.has(k) ? ' eq-suspect--faute' : '');
            b.dataset.suspect = k;
            b.setAttribute('aria-pressed', this.choisi === k ? 'true' : 'false');
            b.innerHTML = portraitSvg(nom, 46)
                + `<span><span class="eq-suspect__nom">${nom}</span><br>`
                + `<span class="eq-suspect__dit">était ${ind.fin}.</span></span>`
                + `<span class="eq-suspect__icone" aria-hidden="true">${this.iconeDeLIndice(ind)}</span>`;
            b.onclick = () => {
                if (this.trouve) return;
                this.choisi = this.choisi === k ? null : k;
                if (this.outil !== 'placer' && this.outil !== 'notes') this.outil = 'placer';
                this.dessiner();
            };
            this.cartesEl.appendChild(b);
        });

        this.outilsEl.innerHTML = '';
        for (const [cle, icone, nom] of OUTILS) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'eq-outil' + (this.outil === cle ? ' eq-outil--on' : '');
            btn.dataset.outil = cle;
            btn.innerHTML = `<span aria-hidden="true">${icone}</span>${nom}`;
            btn.onclick = () => {
                if (cle === 'aide') { this.aider(); return; }
                this.outil = cle;
                this.dessiner();
            };
            this.outilsEl.appendChild(btn);
        }
    }

    /** UN TOUCHER SUR UNE CASE, SELON L'OUTIL EN MAIN. */
    cliquerCase(r, c) {
        if (this.trouve || this.isDemo) return;
        const cle = `${r}.${c}`;
        const occupant = this.quiEstEn(r, c);
        this.fautes = new Set();

        if (this.outil === 'effacer') {
            if (occupant >= 0) this.saisie[occupant] = null;
            this.croix.delete(cle);
            this.notes.delete(cle);
            this.dessiner();
            return;
        }
        // UN MEUBLE QUI BLOQUE NE PREND NI PION, NI CROIX, NI NOTE : il n'y a
        // rien à éliminer, l'élève le voit, et un pion posé sur une armoire
        // apprendrait le contraire de la règle.
        if (estBloquee(this.enquete.scene, r, c)) {
            this.note('On ne peut pas se tenir sur ce meuble.', 'ko');
            return;
        }
        if (this.outil === 'croix') {
            if (occupant >= 0) { this.note('Cette case est occupée : enlève la personne d\'abord.', 'ko'); return; }
            if (this.croix.has(cle)) this.croix.delete(cle); else this.croix.add(cle);
            this.notes.delete(cle);
            this.dessiner();
            return;
        }
        if (this.outil === 'notes') {
            if (this.choisi === null) { this.note('Touche d\'abord la carte du suspect que tu notes ici.', 'ko'); return; }
            const s = this.notes.get(cle) || new Set();
            if (s.has(this.choisi)) s.delete(this.choisi); else s.add(this.choisi);
            if (s.size) this.notes.set(cle, s); else this.notes.delete(cle);
            this.croix.delete(cle);
            this.dessiner();
            return;
        }
        // « PLACER »
        if (this.choisi === null) {
            if (occupant >= 0) { this.saisie[occupant] = null; this.dessiner(); return; }
            this.note('Touche d\'abord la carte d\'un suspect, puis sa case.', 'ko');
            return;
        }
        if (occupant >= 0) this.saisie[occupant] = null;
        this.saisie[this.choisi] = { r, c };
        this.croix.delete(cle);
        this.notes.delete(cle);
        this.choisi = null;
        this.vise = -1;
        this.note('');
        this.dessiner();
    }

    // ───────────────────────────────────────────────────────── corriger ────

    verifier() {
        if (this.isDemo || this.trouve) return;
        const e = this.enquete;
        const v = verifierSaisie(e, this.saisie);
        this.fautes = new Set();

        if (v.reglesCassees.length) {
            this.note('❌ ' + v.reglesCassees[0], 'ko');
            this.dessiner();
            return;
        }
        if (!v.complet) {
            const reste = this.saisie.filter(s => !s).length;
            this.note(`Il reste ${reste} suspect${reste > 1 ? 's' : ''} à placer.`, 'ko');
            return;
        }
        if (!v.juste) {
            // ON NE DIT PAS COMBIEN SONT FAUX : le compte s'essaie, et l'on
            // résoudrait la grille sans lire un indice. On nomme UN indice
            // contredit, c'est-à-dire un raisonnement à refaire.
            let texte;
            if (v.fautes.length) {
                const k = v.fautes[0];
                this.fautes = new Set([k]);
                texte = `Relis la carte ${dePrenom(e.noms[k])} : `
                    + `elle n'était pas ${e.indices[k].fin} à cette place.`;
            } else if (v.objetBloque) {
                texte = 'Tous les indices sont respectés, mais la case qui reste pour l\'objet est '
                    + 'un meuble où rien ne peut être posé. Il y a une autre disposition.';
            } else {
                texte = prochaineDeduction(e, this.saisie).texte;
            }
            this.note('❌ ' + texte, 'ko');
            this.dessiner();
            this.onWrongAnswer(null, {
                concept: COMPETENCE,
                questionText: `Enquête — ${e.scene.titre}`,
                input: 'placement contredit', expected: 'tous les indices respectés',
                customMessage: 'Un indice au moins n\'est pas respecté.',
                silencieux: true
            });
            return;
        }
        this.retrouverLObjet();
    }

    /**
     * L'OBJET APPARAÎT DANS LA CASE QUI RESTE, et sa pièce s'entoure d'orange.
     * C'est le moment du livre où l'on pose le doigt sur la dernière case vide.
     */
    retrouverLObjet() {
        const e = this.enquete;
        this.trouve = true;
        this.svgEl.innerHTML = planSvg(e.scene, { surligner: e.lieuDeLObjet, objet: e.caseObjet });
        this.note(`✅ Tout le monde est à sa place. ${e.objet.charAt(0).toUpperCase() + e.objet.slice(1)} `
            + 'était dans la seule case libre.', 'ok');
        this.dessiner();
        this.demanderLeCoupable();
    }

    /** LE SECOND TEMPS : LIRE LE PLAN. */
    demanderLeCoupable() {
        const e = this.enquete;
        this.finalEl.innerHTML = `<div class="eq-question"><p>${laQuestion(e).replace(
            e.scene.lieux[e.lieuDeLObjet], `<b>${e.scene.lieux[e.lieuDeLObjet]}</b>`)}</p>`
            + '<div class="eq-reponses" data-reponses></div></div>';
        const zone = this.finalEl.querySelector('[data-reponses]');
        e.noms.forEach((nom, k) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'eq-reponse';
            b.innerHTML = portraitSvg(nom, 44) + `<span>${nom}</span>`;
            b.onclick = () => this.repondre(k);
            zone.appendChild(b);
        });
    }

    repondre(k) {
        if (this.gagne) return;
        const e = this.enquete;
        const lieu = e.scene.lieux[e.lieuDeLObjet];
        if (k !== e.coupable) {
            this.note(`❌ Regarde où se trouve ${e.noms[k]} : ce n'est pas ${lieu}.`, 'ko');
            this.onWrongAnswer(null, {
                concept: COMPETENCE,
                questionText: laQuestion(e),
                input: e.noms[k], expected: e.noms[e.coupable],
                customMessage: 'La pièce de la case ne correspond pas.',
                silencieux: true
            });
            return;
        }
        this.gagne = true;
        this.reussis++;
        // « SEUL » S'ACCORDE, et la phrase sert huit prénoms des deux genres :
        // on dit « personne d'autre », qui ne s'accorde pas.
        this.note(`✅ C'est ${e.noms[k]} : personne d'autre n'était dans ${lieu}. Enquête bouclée !`, 'ok');
        this.finalEl.innerHTML = '';
        this.onCorrectAnswer(null, COMPETENCE, {
            questionText: laQuestion(e),
            expected: e.noms[e.coupable], given: e.noms[k],
            points: 10 + e.scene.taille * 4
        });
        setTimeout(() => { if (this.isRunning) this.poser(); }, 2400);
    }

    /** L'AIDE DONNE LA DÉDUCTION SUIVANTE, PAS LA RÉPONSE. */
    aider() {
        if (this.isDemo || this.trouve) return;
        this.aidesUtilisees++;
        const d = prochaineDeduction(this.enquete, this.saisie);
        this.note('💡 ' + d.texte);
        this.vise = Number.isInteger(d.personnage) ? d.personnage : -1;
        this.dessiner();
    }

    // ─────────────────────────────────────────────────────── le robot ──────

    async runDemoSequence() {
        const cur = createDemoCursor();
        const gate = createDemoGate();
        this.demoCursor = cur;
        this.demoGate = gate;
        const robot = meneurDemo(cur, gate, () => this.isRunning, () => { this.demoCursor = null; this.demoGate = null; });
        const fin = () => robot.fin();
        const e = this.enquete;

        cur.say('Un objet a disparu. Chaque suspect a UNE carte : elle dit où il était. '
            + 'Une personne par rangée et par colonne.', this.histoireEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();

        for (const pas of e.deroule) {
            if (!await robot.tour()) return fin();
            const d = prochaineDeduction(e, this.saisie);
            const k = pas.k;
            this.vise = k;
            this.dessiner();
            cur.say(d.degre === 'force' && d.personnage === k ? d.texte
                : `${e.noms[k]} : en essayant ses cases une à une, une seule ne bloque personne.`,
            this.cartesEl.querySelector(`[data-suspect="${k}"]`) || this.cartesEl);
            if (!await robot.pause(DEMO_SPEED.settle)) return fin();
            const cell = e.solution[k];
            const el = this.planEl.querySelector(`.eq-case[data-r="${cell.r}"][data-c="${cell.c}"]`);
            if (el && !await cur.tap(el)) return fin();
            this.saisie[k] = { r: cell.r, c: cell.c };
            this.vise = -1;
            this.dessiner();
            if (!await robot.pause(DEMO_SPEED.settle)) return fin();
        }

        if (!await robot.tour()) return fin();
        this.svgEl.innerHTML = planSvg(e.scene, { surligner: e.lieuDeLObjet, objet: e.caseObjet });
        cur.say(`L'objet est dans la seule case libre : ${e.scene.lieux[e.lieuDeLObjet]}. `
            + `Qui y était seul ? ${e.noms[e.coupable]}.`, this.boiteEl);
        if (!await robot.pause(DEMO_SPEED.between)) return fin();
        fin();
    }

    destroy() {
        if (this.demoGate) { this.demoGate.destroy(); this.demoGate = null; }
        super.destroy();
    }
}

export function engineEnquete(container, isDemo, params) {
    const jeu = new Enquete(container, isDemo, params);
    jeu.start();
    return jeu;
}
