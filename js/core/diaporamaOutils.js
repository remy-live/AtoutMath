// LES OUTILS DE DESSIN DES DIAPORAMAS — partagés par toutes les notions.
//
// Rémy : « une sorte de diaporama animé qui présente la notion […] joli,
// sobre et qui explique ». Trois diaporamas d'abord, validés (« J'aime
// beaucoup »), puis une série : ce qui se répétait d'une notion à l'autre vit
// ici — l'instant d'un morceau, le texte, la fraction EN COLONNE, la barre
// partagée, la droite graduée, la flèche.
//
// Aucun DOM : des chaînes SVG. Les couleurs sont des classes (`dp-bleu`,
// `dp-chaud`, `dp-vert`, `dp-rouge`, `dp-gris`) que css/ui.css relie aux
// jetons du thème.

/** La durée d'un pas d'animation, en secondes. */
export const PAS = 0.55;

export const L = 800, H = 420;
export const quand = (t) => `style="animation-delay:${(t * PAS).toFixed(2)}s"`;
/** Un morceau qui APPARAÎT à l'instant t. */
export const app = (t, dedans, cls = '') => `<g class="dp-app ${cls}" ${quand(t)}>${dedans}</g>`;
/** Un trait PLEIN qui SE TRACE à l'instant t. */
export const trace = (t, d, cls = '') => `<path class="dp-trace ${cls}" pathLength="1" d="${d}" ${quand(t)}/>`;
/** Un trait en pointillés qui apparaît — il ne peut pas « se tracer » : le
 *  tracé anime justement les pointillés du trait. */
export const pose = (t, d, cls) => app(t, `<path class="${cls}" d="${d}"/>`);
export const texte = (x, y, mot, cls = '', ancre = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${ancre}" class="dp-txt ${cls}">${mot}</text>`;
export const scene = (dedans, aria) =>
    `<svg class="dp-svg" viewBox="0 0 ${L} ${H}" role="img" aria-label="${aria}">${dedans}</svg>`;

/**
 * UNE FRACTION EN COLONNE, dans le dessin — la règle du logiciel vaut ici
 * aussi : « je ne veux que des fractions en colonnes ». `y` est la hauteur du
 * TRAIT.
 */
export function frac(x, y, haut, bas, cls = '') {
    // LA FRACTION SUIT LA TAILLE DE SES CHIFFRES. Mesuré sur la planche : avec
    // des écarts fixes (9 au-dessus, 27 au-dessous, faits pour 26 px), une
    // fraction en 46 px — celle de « la règle » — avait ses deux chiffres
    // posés SUR la barre. Les trois tailles sont celles de la feuille de
    // style (dp-txt, dp-grand, dp-formule) : on les change aux deux endroits.
    const t = /\bdp-formule\b/.test(cls) ? 46 : /\bdp-grand\b/.test(cls) ? 34 : 26;
    const demi = t * 0.3 * Math.max(String(haut).length, String(bas).length) + t * 0.3;
    return texte(x, y - t * 0.36, haut, `dp-gras ${cls}`)
        + `<line class="dp-trait-frac ${cls}" x1="${x - demi}" y1="${y}" x2="${x + demi}" y2="${y}"/>`
        + texte(x, y + t * 1.06, bas, `dp-gras ${cls}`);
}

/**
 * UNE BARRE PARTAGÉE EN PARTS ÉGALES, les premières coloriées.
 * `depuis` décale le coloriage (pour poser deux couleurs à la suite).
 */
export function barre(x, y, w, h, parts, pleines, cls = 'dp-bleu', depuis = 0) {
    const p = w / parts;
    let s = '';
    for (let i = 0; i < pleines; i++) {
        s += `<rect class="dp-plein ${cls}" x="${x + (depuis + i) * p}" y="${y}" width="${p}" height="${h}"/>`;
    }
    return s;
}
/** Le cadre de la barre et ses traits de partage. */
export function cadreBarre(x, y, w, h, parts) {
    let s = `<rect class="dp-forme" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    for (let i = 1; i < parts; i++) {
        const xi = x + i * w / parts;
        s += `<line class="dp-cran" x1="${xi}" y1="${y}" x2="${xi}" y2="${y + h}"/>`;
    }
    return s;
}

/** Une droite graduée de x1 à x2, en `n` intervalles. */
export function droite(y, x1, x2, { grands = true, n = 10 } = {}) {
    let s = `<line class="dp-axe" x1="${x1 - 26}" y1="${y}" x2="${x2 + 26}" y2="${y}"/>`;
    for (let c = 0; c <= n; c++) {
        const x = x1 + (x2 - x1) * c / n;
        const g = grands && (c === 0 || c === n);
        s += `<line class="dp-cran" x1="${x}" y1="${y - (g ? 16 : 9)}" x2="${x}" y2="${y + (g ? 16 : 9)}"/>`;
    }
    return s;
}
export const croix = (x, y) => `<path class="dp-croix" d="M${x - 9} ${y - 9} L${x + 9} ${y + 9} M${x - 9} ${y + 9} L${x + 9} ${y - 9}"/>`;
export const fleche = (x1, x2, y, cls) => {
    const s = x2 > x1 ? 1 : -1;
    return `<line class="dp-fleche ${cls}" x1="${x1}" y1="${y}" x2="${x2 - s * 10}" y2="${y}"/>`
        + `<path class="dp-pointe ${cls}" d="M${x2} ${y} l${-s * 13} -7 l0 14 Z"/>`;
};

/** Un secteur d'angle, de a1 à a2 degrés (sens direct, 0° vers la droite). */
export function secteur(cx, cy, r, a1, a2, cls) {
    const p = (a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(cy - r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    return `<path class="dp-plein dp-secteur ${cls}" d="M${cx} ${cy} L${p(a1)} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${p(a2)} Z"/>`;
}
