// LES SOLIDES QUI TOURNENT, À L'ÉCRAN.
//
// Rémy, 15 décembre : « Pour les sections ce serait bien d'avoir des animations
// 3D avec rotation autour. »
//
// Le générateur pose dans l'énoncé un `<svg data-solide3d='…'>` qui porte sa
// RECETTE (le solide, ses mesures, le plan de coupe) et sa première image,
// calculée par `core/solides3d.js`. Ce module le reprend et le fait tourner :
//
//   - un tour en QUATORZE SECONDES : assez lent pour qu'on suive la coupe des
//     yeux, assez vif pour qu'on voie que ça bouge ;
//   - au DOIGT ou à la souris, on le fait tourner soi-même : glisser de
//     gauche à droite. La rotation reprend seule deux secondes après ;
//   - `prefers-reduced-motion` : rien ne bouge tout seul, le doigt marche ;
//   - l'image n'est recalculée que trente fois par seconde, et la boucle
//     s'arrête dès que le dessin a quitté la page (question suivante).
//
// L'élève REGARDE : il ne trace rien. La ligne rouge du logiciel (« rien ne
// remplace le geste ») porte sur les constructions, pas sur un objet qu'on
// tourne dans la main.

import { rendreSolide, ANGLE_DEPART } from '../core/solides3d.js';

const TOUR_MS = 14000;
const REPRISE_MS = 2000;
const PAS_MS = 1000 / 30;

const calme = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function animer(svg) {
    if (svg._solide3d) return;
    let recette;
    try { recette = JSON.parse(svg.getAttribute('data-solide3d')); } catch (e) { return; }
    const vb = (svg.getAttribute('viewBox') || '0 0 260 220').split(/\s+/).map(Number);
    const etat = { angle: ANGLE_DEPART, dessine: ANGLE_DEPART, dernier: 0, attente: 0, glisse: null };
    svg._solide3d = etat;
    // LE GESTE HORIZONTAL EST À NOUS, LE VERTICAL À LA PAGE : sans `pan-y`, un
    // élève au téléphone ne pourrait plus faire défiler l'énoncé en posant le
    // doigt sur le dessin.
    svg.style.touchAction = 'pan-y';
    svg.style.cursor = 'grab';

    const dessiner = () => {
        if (Math.abs(etat.angle - etat.dessine) < 1e-4) return;
        etat.dessine = etat.angle;
        svg.innerHTML = rendreSolide(recette, etat.angle, vb[2], vb[3]);
    };

    svg.addEventListener('pointerdown', (e) => {
        etat.glisse = { x: e.clientX, angle: etat.angle };
        svg.style.cursor = 'grabbing';
        try { svg.setPointerCapture(e.pointerId); } catch (err) { /* déjà relâché */ }
    });
    svg.addEventListener('pointermove', (e) => {
        if (!etat.glisse) return;
        const largeur = svg.getBoundingClientRect().width || 260;
        // Toute la largeur du dessin = un demi-tour : le geste suit le doigt.
        etat.angle = etat.glisse.angle + ((e.clientX - etat.glisse.x) / largeur) * Math.PI;
        dessiner();
    });
    const lacher = () => {
        if (!etat.glisse) return;
        etat.glisse = null;
        svg.style.cursor = 'grab';
        etat.attente = performance.now() + REPRISE_MS;
    };
    svg.addEventListener('pointerup', lacher);
    svg.addEventListener('pointercancel', lacher);

    const boucle = (t) => {
        if (!svg.isConnected) { svg._solide3d = null; return; }
        if (!etat.dernier) etat.dernier = t;
        const dt = t - etat.dernier;
        if (dt >= PAS_MS) {
            etat.dernier = t;
            if (!etat.glisse && t >= etat.attente && !calme() && !document.hidden) {
                etat.angle += (Math.min(dt, 100) / TOUR_MS) * 2 * Math.PI;
                dessiner();
            }
        }
        requestAnimationFrame(boucle);
    };
    requestAnimationFrame(boucle);
}

/** Anime tous les solides d'un sous-arbre. */
export function animerSolides(racine) {
    if (!racine || !racine.querySelectorAll) return;
    if (racine.matches && racine.matches('svg[data-solide3d]')) animer(racine);
    racine.querySelectorAll('svg[data-solide3d]').forEach(animer);
}

/**
 * Surveille une zone : tout solide qui y apparaît se met à tourner. Posé une
 * fois par racine, comme `surveillerEnonces` (voir `core/runner.js`).
 */
export function surveillerSolides(racine) {
    if (!racine || racine._solidesSurveilles || typeof MutationObserver === 'undefined') return;
    racine._solidesSurveilles = true;
    animerSolides(racine);
    new MutationObserver((mutations) => {
        for (const m of mutations) m.addedNodes.forEach(n => { if (n.nodeType === 1) animerSolides(n); });
    }).observe(racine, { childList: true, subtree: true });
}
