// LA BULLE « ENCOURAGER » — un mot à un élève, en deux gestes, pendant un jeu.
//
// RÉMY, 18 décembre : « si je clique sur un élève, je peux l'encourager ».
// Maquette retenue : une bulle à côté du prénom, quatre mots tout faits qui
// changent avec la situation, ou une phrase à soi, et « Envoyer ».
//
// LE MOT PART PAR LE CHEMIN QUI EXISTE : « un mot à un élève »
// (`envoyerUnMot`, avec son identifiant). Côté élève, un jeu de classe
// l'affiche DANS le jeu (seanceDistanteUI.js) : la fenêtre ordinaire du mot
// s'ouvrirait sous le voile du jeu, et l'élève ne la verrait pas.
//
// LA BULLE VIT DANS <body>, ET ELLE ÉCOUTE ELLE-MÊME SES CLICS : le direct
// réécrit son suivi toutes les dix secondes, et une bulle posée dedans
// disparaîtrait sous les doigts du professeur en pleine phrase.

import { envoyerUnMot } from '../core/espaceProf.js';
import { showToast } from './modal.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * LES QUATRE MOTS TOUT FAITS, SELON CE QUI ARRIVE À L'ÉLÈVE.
 * Exporté pour l'épreuve : la liste se lit sans navigateur.
 * @param {'equipes'|'course'} forme
 * @param {{decroche?:boolean, dernier?:boolean, arrive?:boolean, premier?:boolean}} [etat]
 */
export function motsToutFaits(forme, etat = {}) {
    if (etat.decroche) return ['💪 Reviens dans la partie !', '🙂 Tout va bien ?', '🤝 Ton équipe t\'attend', '👏 Bravo pour tout à l\'heure'];
    if (forme === 'course') {
        if (etat.arrive) return [etat.premier ? '🏆 Bravo, champion !' : '👏 Bravo, belle course !', '⭐ Très bien joué', '🔁 La prochaine, tu gagnes', '😀 Super !'];
        return ['💪 Allez, tu peux !', '🐢 Prends ton temps, juste !', '🏁 Va jusqu\'au bout', '👏 Bravo !'];
    }
    return ['👏 Bravo !', '💪 Allez, tu peux !', '🎯 Concentre-toi bien', '🤝 Aide ton équipe'];
}

let ouverte = null;

/** Referme la bulle, s'il y en a une. */
export function fermerLaBulle() {
    if (!ouverte) return;
    ouverte.remove();
    document.removeEventListener('keydown', surEchap, true);
    document.removeEventListener('pointerdown', surDehors, true);
    ouverte = null;
}
const surEchap = (e) => { if (e.key === 'Escape') fermerLaBulle(); };
const surDehors = (e) => { if (ouverte && !ouverte.contains(e.target) && !e.target.closest('[data-encourager]')) fermerLaBulle(); };

/**
 * Ouvre la bulle à côté de `ancre`.
 * @param {HTMLElement} ancre  la ligne de l'élève dans le suivi
 * @param {{classId:string, id:string, prenom:string, forme:'equipes'|'course', etat?:object, dit?:string}} o
 */
export function ouvrirLaBulle(ancre, o) {
    fermerLaBulle();
    const b = document.createElement('div');
    b.className = 'dsj-bulle';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', `Encourager ${o.prenom}`);
    b.innerHTML = `
        <div class="dsj-bulle-tete"><b>Encourager ${esc(o.prenom)}</b>
            <button type="button" class="dsj-bulle-x" data-bulle-fermer aria-label="Fermer">×</button></div>
        <p class="dsj-bulle-dit">${esc(o.dit || '')} Le mot s'affiche sur sa tablette sans arrêter le jeu.</p>
        <div class="dsj-bulle-vite">${motsToutFaits(o.forme, o.etat).map(m =>
            `<button type="button" class="dsj-bulle-mot" data-bulle-mot="${esc(m)}">${esc(m)}</button>`).join('')}</div>
        <form class="dsj-bulle-ecrire" data-bulle-form>
            <input type="text" class="dsj-bulle-champ" maxlength="140" placeholder="Ou écris-lui…" aria-label="Ton mot">
            <button type="submit" class="dsj-bulle-envoyer">Envoyer</button>
        </form>`;
    document.body.appendChild(b);
    // SOUS LA LIGNE, OU AU-DESSUS QUAND IL N'Y A PLUS LA PLACE.
    const r = ancre.getBoundingClientRect();
    const h = b.offsetHeight, w = b.offsetWidth;
    const haut = (r.bottom + 8 + h < window.innerHeight) ? r.bottom + 8 : Math.max(8, r.top - h - 8);
    b.style.top = `${haut}px`;
    b.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, r.left + 12))}px`;
    ouverte = b;

    const envoyer = async (texte) => {
        const t = String(texte || '').trim();
        if (!t) return;
        fermerLaBulle();
        const rep = await envoyerUnMot(o.classId, t, o.id).catch(() => null);
        showToast(rep && !rep.erreur ? `Mot envoyé à ${o.prenom}.` : `Le mot n'est pas parti : ${(rep && rep.erreur) || 'le serveur ne répond pas'}`,
            rep && !rep.erreur ? 'success' : 'error');
    };
    b.addEventListener('click', (e) => {
        if (e.target.closest('[data-bulle-fermer]')) { fermerLaBulle(); return; }
        const m = e.target.closest('[data-bulle-mot]');
        if (m) envoyer(m.dataset.bulleMot);
    });
    b.querySelector('[data-bulle-form]').addEventListener('submit', (e) => {
        e.preventDefault();
        envoyer(b.querySelector('.dsj-bulle-champ').value);
    });
    document.addEventListener('keydown', surEchap, true);
    document.addEventListener('pointerdown', surDehors, true);
}
