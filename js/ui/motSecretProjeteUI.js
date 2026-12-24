// LE MOT SECRET AU TABLEAU — où en est la classe, cadenas par cadenas.
//
// LE TABLEAU NE MONTRE NI LA PAGE, NI UN NOMBRE, NI LE MOT : tout le monde le
// regarde. Trois colonnes de cadenas, qui se remplissent, et le temps qui reste.
// SANS LES PRÉNOMS si le professeur le préfère : on voit alors combien d'élèves
// ont franchi chaque cadenas, et personne n'est le dernier de la liste.

import { auServeur } from '../core/espaceProf.js';
import { PAGES } from '../core/motSecret/liste.js';
import { enMinutesSecondes } from '../core/suiviDuJeu.js';

const PAS_MS = 3000;
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * LA CLASSE RANGÉE : ceux qui ont fini, dans l'ordre d'arrivée ; puis les plus
 * avancés. Pure, pour l'épreuve.
 */
export function rangerLaClasse(liste) {
    return (Array.isArray(liste) ? liste : []).map(k => ({
        id: String(k.id), prenom: String(k.prenom || ''), temps: Number(k.temps) || 0,
        cadenas: Number(k.temps) > 0 ? 3 : Math.min(3, Number(k.justes) || 0), part: Math.min(100, Number(k.portiques) || 0)
    })).sort((a, b) => (!!b.temps - !!a.temps) || (a.temps && b.temps ? a.temps - b.temps : 0) || b.cadenas - a.cadenas || b.part - a.part || a.prenom.localeCompare(b.prenom, 'fr'));
}

export function ouvrirLeMotSecretProjete(classId) {
    const voile = document.createElement('div');
    voile.className = 'sdc-voile msp-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Le mot secret, la classe vue au tableau');
    voile.innerHTML = '<div class="msp-corps" data-msp></div><button type="button" class="sdc-quitter" data-msp-fermer>Fermer</button>';
    document.body.appendChild(voile);
    let ferme = false, fin = 0, dernier = null, reglages = {};
    const reste = () => { const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

    const peindre = () => {
        const l = rangerLaClasse(dernier && dernier.karts), p = PAGES.find(x => x.n === Number(reglages.page)) || PAGES[0];
        const finie = !dernier || !dernier.jeu, noms = reglages.noms !== false;
        const combien = [1, 2, 3].map(k => l.filter(c => c.cadenas >= k).length);
        voile.querySelector('[data-msp]').innerHTML = `
            <header class="msp-tete"><div><h2>Le mot secret</h2><p>Page ${p.n} : ${esc(p.titre)}</p></div>
                <b class="msp-temps" data-msp-temps>${finie ? 'Terminé' : reste()}</b></header>
            <div class="msp-combien">${['Les dessins', 'Les calculs', 'Le mot'].map((n, i) =>
        `<div class="msp-colonne${l.length && combien[i] === l.length ? ' msp-colonne--plein' : ''}"><span>${combien[i] ? '🔓' : '🔒'}</span><b>${combien[i]}<small> / ${l.length}</small></b><i>${n}</i></div>`).join('')}</div>
            ${noms ? `<ol class="msp-liste">${l.map((c, i) => `<li class="${c.temps ? 'msp-fini' : ''}"><em>${c.temps ? i + 1 : ''}</em><span class="msp-nom">${esc(c.prenom)}</span>
                <span class="msp-cad" aria-label="${c.cadenas} cadenas sur 3">${[1, 2, 3].map(k => (c.cadenas >= k ? '🔓' : '🔒')).join('')}</span>
                <span class="msp-mn">${c.temps ? enMinutesSecondes(c.temps) : ''}</span></li>`).join('')}</ol>` : ''}
            ${l.length ? '' : '<p class="msp-attente">La page s\'ouvre sur les tablettes…</p>'}`;
    };
    const lire = async () => {
        if (ferme) return;
        let r; try { r = await auServeur('/teacher/class', { classId, action: 'course' }); } catch (e) { return; }
        if (!r || ferme) return;
        if (r.jeu && r.jeu.type !== 'mot') return;
        if (!r.jeu && dernier && !(r.karts || []).length) { dernier = { ...dernier, jeu: null }; peindre(); return; }
        dernier = r;
        if (r.reglages && r.reglages.page) reglages = r.reglages;
        if (r.jeu) fin = Date.now() + (Number(r.jeu.reste) || 0) * 1000;
        peindre();
    };
    const lecture = setInterval(lire, PAS_MS);
    const tic = setInterval(() => { const b = voile.querySelector('[data-msp-temps]'); if (b && dernier && dernier.jeu) b.textContent = reste(); }, 500);
    peindre();
    lire();
    const fermer = () => { if (ferme) return; ferme = true; clearInterval(lecture); clearInterval(tic); voile.remove(); };
    voile.querySelector('[data-msp-fermer]').onclick = fermer;
    return { fermer };
}
