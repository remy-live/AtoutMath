// LES JEUX DE LA VISITE GUIDÉE — leur photo, et le vrai jeu au bout du doigt.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 12 décembre : « il y a des jeux hyper cools et visuels, il faut les
// intégrer aussi dans la visite d'AtoutMath ».
//
// UNE CARTE PAR JEU : la photo prise sur le jeu en train de tourner
// (`tools/photosDesJeux.mjs`), une phrase qui dit ce qu'on y fait, et
// « Jouer », qui lance le VRAI jeu par le chemin de l'essai du catalogue —
// quatre questions, rien d'enregistré.
//
// PENDANT LA PARTIE, LA VISITE S'ÉCARTE. Sa page (`#vs-ecran`) et sa bande
// passent au-dessus de tout (z-index d'un million) : le jeu se serait ouvert
// DESSOUS. On les cache le temps de jouer, et l'on revient dès que la couche
// du jeu se referme — par la croix, ou à la fin des questions.

import { JEUX_DE_LA_VISITE } from '../core/decouverte.js';
import { getExerciseById } from '../data/catalog.js';
// LA LONGUEUR DE L'ESSAI VIENT DE LÀ OÙ L'ESSAI SE JOUE : écrite ici aussi,
// elle a déjà divergé une fois (la bannière de la découverte annonçait trois
// questions au-dessus d'un essai qui en servait quatre).
import { QUESTIONS_D_ESSAI } from './nouveautesUI.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let guet = null;

/** Le jeu est-il à l'écran ? Demandé au navigateur, pas à un drapeau. */
const jeuOuvert = () => {
    const gl = document.getElementById('game-layer');
    return !!gl && getComputedStyle(gl).display !== 'none';
};

async function jouer(id) {
    const { essayerUnExercice } = await import('./nouveautesUI.js');
    document.body.classList.add('visite-en-jeu');
    await essayerUnExercice(id);
    clearInterval(guet);
    let vu = false;
    guet = setInterval(() => {
        if (jeuOuvert()) { vu = true; return; }
        if (!vu) return;
        clearInterval(guet);
        document.body.classList.remove('visite-en-jeu');
    }, 500);
}

/** Ouvrir la galerie des jeux dans `page` (la page de la visite). */
export function ouvrirLesJeux(page) {
    const jeux = JEUX_DE_LA_VISITE
        .map(j => ({ ...j, exo: getExerciseById(j.id) }))
        .filter(j => j.exo);
    page.innerHTML = `<div class="jdv" data-jdv>
        <header class="jdv-tete">
            <h2 class="jdv-titre">Des jeux, pour faire des maths en jouant</h2>
            <p class="jdv-dit">Chaque jeu se joue pour de vrai : ${QUESTIONS_D_ESSAI} questions, rien n'est enregistré.
               Les élèves les retrouvent dans leur parcours, quand le professeur les y place.</p>
        </header>
        <div class="jdv-grille">${jeux.map(j => `
            <article class="jdv-carte">
                <img class="jdv-photo" src="${esc(j.image)}" alt="${esc(j.exo.title)}, en cours de partie"
                     width="640" height="372" loading="lazy" decoding="async">
                <div class="jdv-corps">
                    <span class="jdv-niveau">${esc(((j.exo.tags && j.exo.tags.niveaux) || []).join(' · '))}</span>
                    <h3 class="jdv-nom">${esc(j.exo.title)}</h3>
                    <p class="jdv-quoi">${esc(j.pourquoi)}</p>
                    <button type="button" class="dc-btn dc-btn--vif jdv-jouer" data-jdv-jouer="${esc(j.id)}">Jouer</button>
                </div>
            </article>`).join('')}
        </div>
    </div>`;
    page.addEventListener('click', (e) => {
        const b = e.target.closest('[data-jdv-jouer]');
        if (b) jouer(b.dataset.jdvJouer);
    });
}
