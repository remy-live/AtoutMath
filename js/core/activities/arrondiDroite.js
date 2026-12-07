// L'ARRONDI SUR LA DROITE — l'écran : on touche, on ne tape rien.
//
// Rémy : « on voit le 2,52 placé entre 2,5 et 2,6 et on clique sur 2,5 […]
// c'est à l'élève d'encadrer le nombre et de placer la valeur 2,5 et 2,6 puis
// on lui demande lequel est le plus proche en rappelant que à 2,55 on prend
// 2,6. Il faut que visuellement l'élève comprenne. »
//
// DEUX TEMPS À LA MARCHE « encadrer », UN SEUL AILLEURS :
//
//   · encadrer — la droite des dixièmes, la croix dessus, aucun nom aux
//     petits traits. L'élève touche le trait juste AVANT la croix : son nom
//     s'écrit (2,5). Puis celui juste APRÈS (2,6). Alors seulement la loupe
//     s'ouvre en dessous, et la question devient « lequel est le plus
//     proche ? », avec le rappel du milieu ;
//   · choisir — la loupe, la croix, les deux bornes à toucher.
//
// UN TRAIT FAUX PENDANT L'ENCADREMENT NE COMPTE PAS COMME UNE ERREUR : il se
// corrige sur place, avec la raison (« 2,6 est APRÈS 2,52 »). Ce qui se note,
// c'est l'arrondi choisi — la question posée. L'encadrement est le chemin
// qu'on lui fait prendre pour y arriver, et le refuser net à mi-chemin le
// ferait recommencer un geste qu'il est en train d'apprendre.
//
// APRÈS LA RÉPONSE, LES DISTANCES : deux flèches, de la croix à chaque borne,
// et leur longueur — « 0,02 » et « 0,08 ». La plus courte est en couleur.
// C'est le « visuellement » de Rémy : le plus proche se VOIT.

import { hintBar, wireHint } from './choice.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../demoPointer.js';
import { meneurDemo } from '../meneurDemo.js';
import {
    droitesArrondiSvg, valeurDe, pourquoiDe, jugerCran, consigneEncadrer, rappelDuMilieu, ecrireU
} from '../arrondiDroite.js';

const STYLE = `
<style>
    .ad-scene { display: flex; flex-direction: column; gap: 10px; align-items: center; width: 100%; }
    .ad-dessin { width: min(100%, 680px); }
    .ad-svg { display: block; width: 100%; height: auto; overflow: visible; }
    .ad-svg text { font-family: inherit; paint-order: stroke; stroke: var(--bg-panel, #fff); stroke-width: 5px; stroke-linejoin: round; }
    .ad-axe { stroke: var(--text-main, #0f172a); stroke-width: 3; stroke-linecap: round; }
    .ad-cran { stroke: var(--text-main, #0f172a); stroke-width: 2.5; }
    .ad-cran--grand { stroke-width: 3.5; }
    .ad-cran--trouve { stroke: var(--primary, #4f46e5); stroke-width: 5; }
    .ad-nombre { font-size: 26px; font-weight: 700; fill: var(--text-main, #0f172a); }
    .ad-nombre--trouve { fill: var(--primary, #4f46e5); font-weight: 800; }
    .ad-croix { stroke: var(--danger, #dc2626); stroke-width: 4.5; stroke-linecap: round; fill: none; }
    .ad-x { font-size: 26px; font-weight: 800; fill: var(--danger, #dc2626); }
    .ad-loupe { stroke: var(--text-muted, #64748b); stroke-width: 2; stroke-dasharray: 3 6; fill: none; }
    .ad-milieu { stroke: var(--warning-texte, #b45309); stroke-width: 3; stroke-dasharray: 7 6; }
    .ad-milieu-txt { font-size: 20px; font-weight: 700; fill: var(--warning-texte, #b45309); }
    .ad-fleche line { stroke: var(--text-muted, #64748b); stroke-width: 3; }
    .ad-fleche .ad-tete { fill: var(--text-muted, #64748b); }
    .ad-fleche text { font-size: 22px; font-weight: 700; fill: var(--text-muted, #64748b); }
    .ad-fleche--proche line { stroke: var(--success, #16a34a); stroke-width: 5; }
    .ad-fleche--proche .ad-tete { fill: var(--success, #16a34a); }
    .ad-fleche--proche text { fill: var(--success-texte, #15803d); font-weight: 800; }
    .ad-borne-fond { fill: var(--bg-panel, #fff); stroke: var(--border, #cbd5e1); stroke-width: 2.5; }
    .ad-borne-txt { font-size: 28px; font-weight: 800; fill: var(--text-main, #0f172a); }
    .ad-borne--active { cursor: pointer; }
    .ad-borne--active .ad-borne-fond { stroke: var(--primary, #4f46e5); stroke-width: 3.5;
        fill: color-mix(in srgb, var(--primary, #4f46e5) 10%, var(--bg-panel, #fff)); }
    .ad-borne--active:focus-visible .ad-borne-fond { fill: color-mix(in srgb, var(--primary, #4f46e5) 24%, var(--bg-panel, #fff)); }
    @media (hover: hover) {
        .ad-borne--active:hover .ad-borne-fond { fill: color-mix(in srgb, var(--primary, #4f46e5) 24%, var(--bg-panel, #fff)); }
    }
    .ad-borne:focus-visible { outline: none; }
    .ad-borne--juste .ad-borne-fond { stroke: var(--success, #16a34a); stroke-width: 4;
        fill: color-mix(in srgb, var(--success, #16a34a) 18%, var(--bg-panel, #fff)); }
    .ad-borne--faux .ad-borne-fond { stroke: var(--danger, #dc2626); stroke-width: 4;
        fill: color-mix(in srgb, var(--danger, #dc2626) 14%, var(--bg-panel, #fff)); }
    .ad-cible { fill: transparent; cursor: pointer; }
    .ad-cible:focus-visible { fill: color-mix(in srgb, var(--primary, #4f46e5) 14%, transparent); outline: none; }
    @media (hover: hover) {
        .ad-cible:hover { fill: color-mix(in srgb, var(--primary, #4f46e5) 14%, transparent); outline: none; }
    }
    .ad-consigne { margin: 0; text-align: center; font-weight: 700; max-width: 46ch;
        font-size: clamp(1rem, 3.6vw, 1.2rem); color: var(--text-main, #0f172a); }
    .ad-rappel { margin: 0; padding: 8px 14px; border-radius: 12px; max-width: 46ch; text-align: center; font-weight: 700;
        /* --warning-fond est un fond PLEIN, fait pour du blanc dessus : vu à
           l'écran, le texte foncé y disparaissait. Un fond clair tiré de la
           couleur du texte, comme le reste de l'exercice. */
        border: 2px solid color-mix(in srgb, var(--warning-texte, #92400e) 45%, transparent);
        background: color-mix(in srgb, var(--warning-texte, #92400e) 12%, var(--bg-panel, #fff));
        color: var(--warning-texte, #92400e); }
    .ad-note { min-height: 1.4em; margin: 0; text-align: center; font-weight: 700; max-width: 50ch;
        color: var(--danger-texte, #b91c1c); }
</style>`;

export function mount(container, session, opts = {}) {
    let destroyed = false;
    let item = null;
    let q = null;
    let phase = 'choisir';          // 'avant' | 'apres' | 'choisir'
    let trouves = [];
    let choix = null;
    let distances = false;
    let cursor = null;
    let gate = null;

    function renderNext() {
        if (destroyed) return;
        item = session.next();
        if (opts.rendreLaMain && opts.rendreLaMain(item)) return;
        demarrer();
    }

    function demarrer() {
        q = item.meta.arrondiDroite;
        phase = q.marche === 'encadrer' ? 'avant' : 'choisir';
        trouves = [];
        choix = null;
        distances = false;
        render();
        if (session.isDemo && !session.frozen) runDemo();
    }

    function vue() {
        const enc = q.marche === 'encadrer';
        return {
            large: enc,
            trouves,
            toucherLesCrans: enc && phase !== 'choisir',
            loupe: phase === 'choisir',
            milieu: phase === 'choisir' && q.marche !== 'seul',
            bornes: phase === 'choisir' && !choix,
            choix, distances
        };
    }

    function consigne() {
        if (phase === 'avant') return consigneEncadrer(q);
        if (phase === 'apres') return `Bien : ${q.basTxt}. Touche maintenant le trait juste APRÈS ${q.x}.`;
        if (q.marche === 'encadrer') return `${q.basTxt} < ${q.x} < ${q.hautTxt}. Lequel des deux est le plus proche de ${q.x} ?`;
        return item.prompt.text;
    }

    // LE RAPPEL DU MILIEU, là où Rémy le veut : quand on demande « lequel est
    // le plus proche ». Pas à la dernière marche — c'est là qu'on vérifie
    // qu'il tient sans lui.
    const avecRappel = () => phase === 'choisir' && (q.marche === 'encadrer' || q.marche === 'milieu');

    function render() {
        container.innerHTML = `${STYLE}
            <div class="ad-scene">
                <p class="ad-consigne game-question" data-consigne>${consigne()}</p>
                <div class="ad-dessin" data-dessin data-fig>${droitesArrondiSvg(q, vue())}</div>
                ${avecRappel() ? `<p class="ad-rappel" data-rappel>${rappelDuMilieu(q)}</p>` : ''}
                <p class="ad-note" data-note role="status" aria-live="polite"></p>
            </div>
            ${hintBar(session)}`;
        wireHint(container, session);
        brancher();
    }

    /** Ne redessine que la figure : la carte de correction reste où elle est. */
    function redessiner() {
        const d = container.querySelector('[data-dessin]');
        if (d) d.innerHTML = droitesArrondiSvg(q, vue());
        brancher();
    }

    const note = (texte) => {
        const el = container.querySelector('[data-note]');
        if (el) el.textContent = texte || '';
    };

    function brancher() {
        const sur = (el, f) => {
            el.addEventListener('click', f);
            el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
        };
        container.querySelectorAll('[data-cran]').forEach(el => sur(el, () => toucherCran(el.dataset.cran)));
        container.querySelectorAll('[data-borne]').forEach(el => sur(el, () => choisir(el.dataset.borne)));
    }

    function toucherCran(cran) {
        if (destroyed || session.locked || phase === 'choisir') return;
        const attendu = phase === 'avant' ? 'bas' : 'haut';
        const v = jugerCran(q, attendu, cran);
        if (!v.juste) { note(v.pourquoi); return; }
        trouves = [...trouves, Number(cran)];
        phase = attendu === 'bas' ? 'apres' : 'choisir';
        render();
    }

    function choisir(borne) {
        if (destroyed || session.locked || phase !== 'choisir' || choix) return;
        const juste = borne === q.reponse;
        const result = session.submit(valeurDe(q, borne), {
            element: container.querySelector('[data-fig]'),
            ...(juste ? {} : { misconception: pourquoiDe(q) })
        });
        if (result.ignored) return;
        // ON MONTRE LES DISTANCES, JUSTE OU FAUX : c'est la leçon du dessin.
        choix = borne;
        distances = true;
        redessiner();
        if (!juste) note(pourquoiDe(q));
        result.dismissed.then(() => {
            if (destroyed) return;
            if (result.correct) return renderNext();
            if (result.revealed) {
                choix = q.reponse;
                redessiner();
                setTimeout(() => { if (!destroyed) renderNext(); }, 2400);
                return;
            }
            // UN NOUVEL ESSAI : les distances restent, la borne se rechoisit.
            choix = null;
            redessiner();
        });
    }

    function montrer() {
        if (!q) return;
        if (q.marche === 'encadrer') trouves = [q.cranBas, q.cranHaut];
        phase = 'choisir';
        choix = q.reponse;
        distances = true;
        render();
    }

    // --- Le robot ------------------------------------------------------------

    async function runDemo() {
        if (!cursor) cursor = createDemoCursor();
        if (!gate) gate = createDemoGate(container);
        const robot = meneurDemo(cursor, gate, () => !destroyed, null, { rangementSeul: true });
        const vise = (s) => container.querySelector(s);
        if (q.marche === 'encadrer') {
            for (const [cran, dire] of [
                [q.cranBas, `Le trait juste AVANT la croix : ${ecrireU(q.bas, q.d, q.d)}.`],
                [q.cranHaut, `Et celui juste APRÈS : ${ecrireU(q.haut, q.d, q.d)}.`]
            ]) {
                if (!await robot.tour()) return;
                const el = vise(`[data-cran="${cran}"]`);
                cursor.say(dire, el);
                if (!el || !await robot.toucher(el, DEMO_SPEED.move) || destroyed) return;
                toucherCran(cran);
            }
        }
        if (!await robot.tour()) return;
        const el = vise(`[data-borne="${q.reponse}"]`);
        cursor.say(q.N === q.milieu ? rappelDuMilieu(q) : pourquoiDe(q), el);
        if (!el || !await robot.toucher(el, DEMO_SPEED.move) || destroyed) return;
        choix = q.reponse;
        distances = true;
        redessiner();
        if (!await robot.pause(DEMO_SPEED.between)) return;
        renderNext();
    }

    if (opts.item) { item = opts.item; demarrer(); } else renderNext();

    return {
        showNext: renderNext,
        showPrevious() { if (session.rewind()) renderNext(); },
        montrerSolution() { montrer(); },
        destroy() {
            destroyed = true;
            if (cursor) { cursor.destroy(); cursor = null; }
            if (gate) { gate.destroy(); gate = null; }
            container.innerHTML = '';
            session.finish();
        }
    };
}
