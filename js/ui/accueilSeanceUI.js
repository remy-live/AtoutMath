// LA FENÊTRE D'ACCUEIL D'UNE SÉANCE, CHEZ L'ÉLÈVE (remarque 235).
//
// RÉMY, 18 décembre : « la séance apparaît déjà en parcours et au-dessus une
// popup avec chrono ». On ne touche donc pas à l'écran de la séance : une
// fenêtre se pose par-dessus, avec « Bonjour Jade », une phrase, ses points
// forts, ce qu'il doit revoir et le message du professeur pour toute la
// séance. « C'est parti » reste gris le temps de lire.
//
// UNE FOIS PAR SÉANCE ET PAR ÉLÈVE. Une fenêtre qu'on a déjà lue est une
// fenêtre qu'on ferme sans la lire : l'élève qui revient après la récréation
// retombe directement sur son parcours. La marque est posée à la FERMETURE —
// un élève dont la page se recharge pendant le décompte n'a rien lu, et la
// revoit.
//
// Ce qu'elle dit se calcule dans `core/accueilSeance.js` ; ici, on dessine.

import { contenuDeLAccueil, accueilDe, texteALire } from '../core/accueilSeance.js';
import { dureeDeLecture, armerLeDecompte } from './decompteLecture.js';
import { messageEnHtml } from '../core/messageEtape.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import { instantane } from './maSeance.js';
import { prenomDeLEleve } from '../data/motsGentils.js';
import { getActiveProfile, getActiveProfileId } from '../core/profile.js';
import { journal } from '../core/journal.js';
import { getExerciseById, skillsOf } from '../data/catalog.js';
import { estUnMessage } from '../core/path.js';
import { state } from '../core/state.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** La clé de « déjà vue » : un élève, une séance. */
function cleDeVue(seance) {
    const qui = getActiveProfileId() || 'profil';
    const quoi = (seance && (seance.id || (seance.path && seance.path.id))) || 'seance';
    return `atoutmath.accueilVu.${qui}.${quoi}`;
}
function dejaVue(cle) { try { return !!localStorage.getItem(cle); } catch (e) { return false; } }
function marquerVue(cle) { try { localStorage.setItem(cle, String(Date.now())); } catch (e) { /* tant pis : il la reverra */ } }
const CLE_PHRASE = 'atoutmath.accueilDernierePhrase';
function dernierePhrase() { try { return Number(localStorage.getItem(CLE_PHRASE) ?? -1); } catch (e) { return -1; } }
function retenirPhrase(i) { try { localStorage.setItem(CLE_PHRASE, String(i)); } catch (e) { /* rien */ } }

/** Les compétences que la séance travaille, pour dire « À revoir aujourd'hui ». */
function skillsDeLaSeance(path) {
    const s = new Set();
    for (const step of (path && path.steps) || []) {
        if (estUnMessage(step)) continue;
        for (const k of skillsOf(getExerciseById(step.exerciseId))) s.add(k);
    }
    return [...s];
}

/**
 * Pose la fenêtre si la séance du moment la demande et que l'élève ne l'a pas
 * encore lue. Sans effet chez le professeur, sans séance, ou réglage éteint.
 * @returns {HTMLElement|null}
 */
export function accueillirSiBesoin() {
    if (state.isTeacherMode) return null;
    if (document.querySelector('[data-accueil-seance]')) return null;
    // L'ACCUEIL EST CELUI DU PARCOURS, PAS D'UN EXERCICE : s'il en est un
    // d'ouvert, on ne s'interpose pas, et l'on ne note rien comme vu — il
    // s'ouvrira au retour sur le parcours. Tombé au bout en bout : le meneur
    // lancé juste après l'arrivée, la fenêtre se posait par-dessus le jeu et
    // aucune question n'était posée en 40 s.
    const couche = document.getElementById('game-layer');
    if (couche && getComputedStyle(couche).display !== 'none') return null;
    const { etat } = instantane() || {};
    const seance = etat && etat.seance;
    const path = seance && seance.path;
    if (!path || !accueilDe(path).actif) return null;
    const cle = cleDeVue(seance);
    if (dejaVue(cle)) return null;

    const c = contenuDeLAccueil({
        prenom: prenomDeLEleve(getActiveProfile()),
        path,
        evenements: journal.all(),
        skills: skillsDeLaSeance(path),
        graine: Math.floor(Date.now() / 86400000),
        derniere: dernierePhrase()
    });
    retenirPhrase(c.indicePhrase);

    const voile = document.createElement('div');
    voile.className = 'acs-voile';
    voile.setAttribute('data-accueil-seance', '');
    voile.innerHTML = `<div class="acs-carte" role="dialog" aria-modal="true" aria-labelledby="acs-titre">
        <h2 class="acs-titre" id="acs-titre">${esc(c.bonjour)} 👋</h2>
        <p class="acs-phrase">${afficherEnColonnes(c.phrase)}</p>
        ${c.forts.length || c.revoir.length ? `<div class="acs-cases">
            ${c.forts.length ? `<div class="acs-case acs-case--fort"><b>✓ Tes points forts</b>${c.forts.map(esc).join(', ')}</div>` : ''}
            ${c.revoir.length ? `<div class="acs-case acs-case--revoir"><b>↻ À revoir${c.aujourdhui ? ' aujourd\'hui' : ''}</b>${c.revoir.map(esc).join(', ')}</div>` : ''}
        </div>` : ''}
        ${c.message ? `<div class="acs-prof"><span class="acs-prof-eti">✏️ Ton professeur</span>${messageEnHtml(c.message)}</div>` : ''}
        <button type="button" class="btn-toggle active acs-go" data-accueil-go>▶ C'est parti</button>
    </div>`;
    document.body.appendChild(voile);
    // LE FOCUS DANS LA FENÊTRE : celui qui restait sur la carte, dessous,
    // ouvrait son infobulle par-dessus le « Bonjour » (mesuré).
    const carte = voile.querySelector('.acs-carte');
    carte.tabIndex = -1;
    try { carte.focus(); } catch (e) { /* sans focus, l'élève lit quand même */ }
    const go = voile.querySelector('[data-accueil-go]');
    // LE TEMPS DE LIRE : deux secondes de plus que pour un mot — il y a deux
    // cases à regarder, pas seulement des phrases.
    armerLeDecompte(go, dureeDeLecture(texteALire(c), 2));
    go.addEventListener('click', () => {
        marquerVue(cle);
        voile.remove();
    });
    return voile;
}
