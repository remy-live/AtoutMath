// LE DIAPORAMA DE NOTION — l'écran qui fait défiler les vues.
//
// Rémy : « une sorte de diaporama animé qui présente la notion. Il faut éviter
// trop de textes mais faire quelque chose de joli, sobre et qui explique. »
//
// UNE VUE À LA FOIS, ET C'EST L'ÉLÈVE (OU LE PROFESSEUR) QUI AVANCE. Pas de
// défilement automatique : au tableau, c'est le professeur qui commente, et
// une image qui s'en va pendant qu'il parle est une image perdue. Chaque vue
// se construit toute seule en trois secondes, puis attend.
//
// LA PHRASE ARRIVE APRÈS LE DESSIN. On regarde d'abord, on lit ensuite.
//
// CHANGER DE VUE REPOSE LE DESSIN dans la page : c'est ce qui relance ses
// animations, sans une ligne de script par image. « Revoir » fait de même.
//
// DEUX FORMES, LE MÊME COMPOSANT : posé dans l'onglet de l'aide (`monter`),
// ou en plein écran pour le vidéoprojecteur (`ouvrirDiaporama`).

import { PAS } from '../core/diaporama.js';
// LES FRACTIONS D'UNE PHRASE S'ÉCRIVENT EN COLONNE — la règle du logiciel
// (« je ne veux que des fractions en colonnes ») vaut pour la légende.
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * POSER LE DIAPORAMA DANS UN CONTENEUR.
 *
 * @param {HTMLElement} conteneur
 * @param {{titre:string, vues:Array}} diaporama
 * @param {{pleinEcran?:Function, fermer?:Function}} opts
 * @returns {{aller:Function, detruire:Function}}
 */
export function monterDiaporama(conteneur, diaporama, opts = {}) {
    let i = 0;
    const n = diaporama.vues.length;

    function peindre() {
        const v = diaporama.vues[i];
        const dernier = i === n - 1;
        conteneur.innerHTML = `
            <div class="dp" data-diaporama="${esc(diaporama.id || '')}">
                <div class="dp-tete">
                    <span class="dp-notion">${esc(diaporama.titre)}</span>
                    <span class="dp-compte" data-dp-compte>${i + 1} / ${n}</span>
                    ${opts.pleinEcran ? '<button type="button" class="dp-outil dp-outil--dit" data-dp-grand title="Tout l\'écran, pour le montrer à la classe">⛶ Plein écran</button>' : ''}
                    ${opts.fermer ? '<button type="button" class="dp-outil" data-dp-fermer aria-label="Fermer">×</button>' : ''}
                </div>
                <h3 class="dp-titre" data-dp-titre>${esc(v.titre)}</h3>
                <div class="dp-scene" data-dp-scene>${v.svg}</div>
                <p class="dp-legende" data-dp-legende style="animation-delay:${((v.pas || 4) * PAS).toFixed(2)}s">${afficherEnColonnes(v.legende)}</p>
                <div class="dp-barre">
                    <button type="button" class="dp-btn" data-dp-prec ${i === 0 ? 'disabled' : ''} aria-label="Vue précédente">←</button>
                    <span class="dp-points" aria-hidden="true">${diaporama.vues.map((_, k) =>
                        `<i class="dp-point${k === i ? ' dp-point--ici' : ''}"></i>`).join('')}</span>
                    <button type="button" class="dp-btn" data-dp-revoir title="Rejouer cette vue" aria-label="Rejouer cette vue">↻</button>
                    <button type="button" class="dp-btn dp-btn--fort" data-dp-suiv>${dernier ? (opts.fermer ? 'Terminé' : 'Revoir depuis le début') : 'Suivant →'}</button>
                </div>
            </div>`;
        const sur = (sel, f) => { const b = conteneur.querySelector(sel); if (b) b.onclick = f; };
        sur('[data-dp-prec]', () => aller(i - 1));
        sur('[data-dp-revoir]', () => peindre());
        sur('[data-dp-suiv]', () => {
            if (!dernier) return aller(i + 1);
            if (opts.fermer) return opts.fermer();
            aller(0);
        });
        sur('[data-dp-grand]', () => opts.pleinEcran(i));
        sur('[data-dp-fermer]', () => opts.fermer());
    }

    function aller(k) {
        i = Math.max(0, Math.min(n - 1, k));
        peindre();
    }

    peindre();
    return { aller, rang: () => i, detruire() { conteneur.innerHTML = ''; } };
}

let ouvert = null;

/** LE DIAPORAMA EN PLEIN ÉCRAN — pour le vidéoprojecteur, ou pour mieux voir. */
export function ouvrirDiaporama(diaporama, depuis = 0) {
    fermerDiaporama();
    // ── LE VRAI PLEIN ÉCRAN ──────────────────────────────────────────────
    //
    // RÉMY, 30 novembre : « il faudrait pouvoir les mettre en plein écran pour
    // pouvoir montrer aux élèves ». Le voile couvrait déjà la PAGE ; sur sa
    // tablette, les onglets et la barre d'adresse du navigateur restaient
    // au-dessus — un cinquième de la hauteur. On demande donc l'écran entier
    // au navigateur, sur ce clic (il ne l'accorde que sur un geste).
    //
    // SI L'EXERCICE EST DÉJÀ EN PLEIN ÉCRAN, le voile se pose DEDANS : hors de
    // l'élément plein écran, rien ne se voit. Et l'on ne sortira pas du plein
    // écran en fermant — ce n'est pas nous qui l'avons demandé.
    const dejaPlein = document.fullscreenElement || null;
    const voile = document.createElement('div');
    voile.className = 'dp-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', diaporama.titre);
    (dejaPlein || document.body).appendChild(voile);
    let demande = false;
    if (!dejaPlein && voile.requestFullscreen) {
        demande = true;
        // Refusé (un iPhone, un cadre) : le voile couvre quand même la page.
        Promise.resolve(voile.requestFullscreen()).catch(() => { demande = false; });
    }
    const lecteur = monterDiaporama(voile, diaporama, { fermer: fermerDiaporama });
    if (depuis) lecteur.aller(depuis);
    // LES FLÈCHES DU CLAVIER, comme tout diaporama : c'est avec elles — ou avec
    // la télécommande, qui les envoie — qu'on avance au tableau.
    const touches = (e) => {
        if (e.key === 'Escape') fermerDiaporama();
        else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); lecteur.aller(lecteur.rang() + 1); }
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); lecteur.aller(lecteur.rang() - 1); }
    };
    document.addEventListener('keydown', touches);
    // SORTI DU PLEIN ÉCRAN PAR LE GESTE DU SYSTÈME (Échap, le bouton retour de
    // la tablette) : c'est qu'on a fini de montrer. On referme.
    const sorti = () => { if (demande && !document.fullscreenElement) fermerDiaporama(); };
    document.addEventListener('fullscreenchange', sorti);
    ouvert = { voile, touches, sorti, aNous: () => demande };
    const b = voile.querySelector('[data-dp-suiv]');
    if (b) b.focus();
}

export function fermerDiaporama() {
    if (!ouvert) return;
    const o = ouvert;
    ouvert = null;
    document.removeEventListener('keydown', o.touches);
    document.removeEventListener('fullscreenchange', o.sorti);
    if (o.aNous() && document.fullscreenElement === o.voile && document.exitFullscreen) {
        Promise.resolve(document.exitFullscreen()).catch(() => {});
    }
    o.voile.remove();
}
