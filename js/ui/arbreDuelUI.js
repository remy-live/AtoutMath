// L'ARBRE DES DUELS, DESSINÉ — au mur du professeur, dans son direct, et dans
// la visite guidée. Voir `js/core/arbreDuel.js` pour la mise en colonnes.
//
// UNE COLONNE PAR TOUR, de gauche à droite. Chaque branche dit ses étoiles
// (une par victoire) et son nombre d'élèves — jamais un prénom. Les tours
// joués sont verts, le tour en cours orange, ceux qui viennent en pointillés :
// on voit d'un coup d'œil où en est le tournoi, et que personne n'en sort.

import { colonnesDeLArbre, eleves } from '../core/arbreDuel.js';

const echapper = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Le dessin de l'arbre, ou '' quand il n'y a pas d'arbre. */
export function arbreHtml(arbre) {
    const cols = colonnesDeLArbre(arbre);
    if (!cols.length) return '';
    const dernier = cols.length - 1;
    const etoiles = (v) => (v ? '★'.repeat(v) : '');
    return `<div class="arbt" data-arbre style="--arbt-cols:${cols.length}">${cols.map((c, i) => `
        <section class="arbt-col arbt-col--${c.etat}" data-arbre-tour="${c.tour}">
            <h4 class="arbt-tete">Tour ${c.tour}${i === dernier ? ' · les places' : ''}</h4>
            <ol class="arbt-noeuds">${c.noeuds.map(n => `
                <li class="arbt-noeud"><span class="arbt-etoiles" aria-label="${n.victoires ?? 0} victoire${(n.victoires || 0) > 1 ? 's' : ''}">${
    etoiles(n.victoires)}</span><span class="arbt-nb">${eleves(n.eleves)}</span></li>`).join('')}
            </ol>
        </section>`).join('')}
    </div>`;
}

/**
 * « TON CHEMIN », dans l'arbre : une pastille par tour — verte pour un duel
 * gagné, neutre pour un duel perdu, jamais rouge : Rémy a demandé si c'était
 * « humiliant », et un chemin semé de croix rouges le serait. Le détail du
 * duel (adversaire, score) est dans l'infobulle, pour lui seul.
 */
export function cheminHtml(duel) {
    if (!duel || duel.forme !== 'arbre' || duel.spectateur) return '';
    const faits = Array.isArray(duel.chemin) ? duel.chemin : [];
    const pas = [];
    for (let t = 1; t <= (Number(duel.tours) || 0); t++) {
        const c = faits.find(x => x.tour === t);
        const etat = c ? (c.gagne ? ' arbt-pas--gagne' : ' arbt-pas--joue')
            : (t === duel.tour && !duel.tourJuge ? ' arbt-pas--maintenant' : '');
        const dit = !c ? `Tour ${t}`
            : (c.exempt ? `Tour ${t} : sans adversaire, la victoire t'est offerte`
                : `Tour ${t} : ${c.gagne ? 'gagné' : 'perdu'} contre ${c.adversaire || '?'} — ${c.moi ?? '–'} à ${c.lui ?? '–'}`);
        pas.push(`<li class="arbt-pas${etat}" title="${echapper(dit)}"><span>${t}</span></li>`);
    }
    return `<div class="arbt-chemin" data-duel-chemin><span class="arbt-chemin-mot">Ton chemin</span><ol>${pas.join('')}</ol></div>`;
}

