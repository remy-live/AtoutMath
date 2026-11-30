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
 * @param {{pleinEcran?:Function, fermer?:Function, fin?:Function, finDit?:string, rangDit?:string, surVue?:Function}} opts
 *   `fin` et `finDit` : ce que fait et dit le bouton à la DERNIÈRE vue quand
 *   une autre notion suit ; `rangDit` : « Notion 3 / 23 », devant le titre ;
 *   `surVue(i, n)` : appelé à chaque vue montrée.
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
                    <span class="dp-notion">${opts.rangDit ? `<span class="dp-rang" data-dp-rang>${esc(opts.rangDit)}</span> · ` : ''}${esc(diaporama.titre)}</span>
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
                    <button type="button" class="dp-btn dp-btn--fort" data-dp-suiv>${dernier ? (opts.finDit || (opts.fermer ? 'Terminé' : 'Revoir depuis le début')) : 'Suivant →'}</button>
                </div>
            </div>`;
        const sur = (sel, f) => { const b = conteneur.querySelector(sel); if (b) b.onclick = f; };
        sur('[data-dp-prec]', () => aller(i - 1));
        sur('[data-dp-revoir]', () => peindre());
        sur('[data-dp-suiv]', () => {
            if (!dernier) return aller(i + 1);
            if (opts.fin) return opts.fin();
            if (opts.fermer) return opts.fermer();
            aller(0);
        });
        sur('[data-dp-grand]', () => opts.pleinEcran(i));
        sur('[data-dp-fermer]', () => opts.fermer());
        if (opts.surVue) opts.surVue(i, n);
    }

    function aller(k) {
        i = Math.max(0, Math.min(n - 1, k));
        peindre();
    }

    peindre();
    return { aller, rang: () => i, combien: () => n, detruire() { conteneur.innerHTML = ''; } };
}

let ouvert = null;

/** LE DIAPORAMA EN PLEIN ÉCRAN — pour le vidéoprojecteur, ou pour mieux voir. */
export function ouvrirDiaporama(diaporama, depuis = 0) {
    ouvrirLaSuite([diaporama], 0, { vue: depuis });
}

/**
 * PLUSIEURS NOTIONS À LA SUITE, DANS LE MÊME PLEIN ÉCRAN.
 *
 * RÉMY, 30 novembre : « il faudrait que tu me fasse un parcours diaporama
 * pour que je puiss vérifier tout ce que tu as fait ». Vingt-trois notions :
 * la dernière vue de l'une mène à la première de la suivante, au bouton comme
 * à la flèche du clavier — et la flèche gauche revient à la fin de la
 * précédente, pour ne pas la reparcourir quand on a cliqué une fois de trop.
 *
 * UN SEUL VOILE POUR TOUTE LA SUITE. Fermer puis rouvrir à chaque notion
 * ferait sortir du plein écran et y rentrer vingt-deux fois — et le navigateur
 * ne l'accorde que sur un geste : la flèche du clavier n'en est pas toujours un.
 *
 * @param {Array} liste   des diaporamas ({id, titre, vues})
 * @param {number} depart le rang de la notion par laquelle on commence
 * @param {{vue?:number, surVue?:Function, surFermer?:Function}} opts
 *   `surVue(diaporama, i, n)` à chaque vue montrée ; `surFermer()` une fois refermé.
 */
export function ouvrirLaSuite(liste, depart = 0, opts = {}) {
    fermerDiaporama();
    if (!Array.isArray(liste) || !liste.length) return;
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
    (dejaPlein || document.body).appendChild(voile);
    let demande = false;
    if (!dejaPlein && voile.requestFullscreen) {
        demande = true;
        // Refusé (un iPhone, un cadre) : le voile couvre quand même la page.
        Promise.resolve(voile.requestFullscreen()).catch(() => { demande = false; });
    }
    const seul = liste.length === 1;
    let k = Math.max(0, Math.min(liste.length - 1, depart));
    let lecteur = null;
    const monter = (vue = 0) => {
        const d = liste[k];
        const reste = k < liste.length - 1;
        voile.setAttribute('aria-label', d.titre);
        lecteur = monterDiaporama(voile, d, {
            fermer: fermerDiaporama,
            rangDit: seul ? '' : `Notion ${k + 1} / ${liste.length}`,
            finDit: reste ? 'Notion suivante →' : '',
            fin: reste ? () => { k++; monter(); } : null,
            surVue: opts.surVue ? (i, n) => opts.surVue(d, i, n) : null
        });
        // « à la dernière vue » se demande par un rang trop grand : `aller` borne.
        if (vue) lecteur.aller(vue);
        const b = voile.querySelector('[data-dp-suiv]');
        if (b) b.focus();
    };
    monter(opts.vue || 0);
    // LES FLÈCHES DU CLAVIER, comme tout diaporama : c'est avec elles — ou avec
    // la télécommande, qui les envoie — qu'on avance au tableau.
    const touches = (e) => {
        if (e.key === 'Escape') fermerDiaporama();
        else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
            e.preventDefault();
            if (lecteur.rang() < lecteur.combien() - 1) lecteur.aller(lecteur.rang() + 1);
            else if (k < liste.length - 1) { k++; monter(); }
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
            e.preventDefault();
            if (lecteur.rang() > 0) lecteur.aller(lecteur.rang() - 1);
            else if (k > 0) { k--; monter(Infinity); }
        }
    };
    document.addEventListener('keydown', touches);
    // SORTI DU PLEIN ÉCRAN PAR LE GESTE DU SYSTÈME (Échap, le bouton retour de
    // la tablette) : c'est qu'on a fini de montrer. On referme.
    const sorti = () => { if (demande && !document.fullscreenElement) fermerDiaporama(); };
    document.addEventListener('fullscreenchange', sorti);
    ouvert = { voile, touches, sorti, aNous: () => demande, surFermer: opts.surFermer || null };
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
    if (o.surFermer) o.surFermer();
}
