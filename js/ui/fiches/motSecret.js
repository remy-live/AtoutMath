// LE MOT SECRET SUR PAPIER — la page dans l'aperçu, la même dans le PDF.
//
// RÉMY, 24 décembre : « au fait la fiche pdf du mot secret n'est pas fait ».
//
// UN SEUL DESSIN. La page est un SVG (core/motSecret/papier.js) : l'aperçu
// l'affiche tel quel, le PDF le recopie trait pour trait (core/svgVersPdf.js).
//
// AVEC SA POLICE, et c'est la seule fiche à en embarquer une. Partout ailleurs
// le PDF écrit en Helvetica et mesure ses textes ; ici ils sont posés dans un
// dessin calculé pour Outfit, et une autre police les ferait sortir de leurs
// cases. Trois graisses, 33 Ko chacune, converties une fois pour toutes depuis
// les mêmes fichiers que l'écran (vendor/outfit) ; jsPDF n'écrit dans le PDF que
// les lettres employées.
//
// TOUT SE CHARGE À LA DEMANDE : les dessins pèsent 365 Ko, et l'on ouvre cent
// fois une fiche de calcul pour une fois celle-ci. Tant que rien n'est là,
// l'aperçu tient la place ; dès que c'est prêt, il se remplit tout seul.

import { teindreHtml } from '../ficheRendu.js';
import { attendreAussi } from './planEnImage.js';

const GRAISSES = [600, 700, 800];
let outils = null, enCours = null, rang = 0;
const pages = new Map();

/** Les modules et les polices, une seule fois. */
export function chargerMotSecret() {
    enCours ||= Promise.all([
        import('../../core/motSecret/papier.js'), import('../../core/motSecret/pages.js'), import('../../core/svgVersPdf.js'),
        ...GRAISSES.map(g => fetch(`./vendor/outfit/outfit-${g}.ttf`).then(r => { if (!r.ok) throw new Error(`police ${g} introuvable`); return r.arrayBuffer(); }))
    ]).then(([papier, fabrique, pdf, ...polices]) => {
        outils = { ...papier, fabriquer: fabrique.fabriquer, dessinerSvg: pdf.dessinerSvg, polices: polices.map(enBase64) };
        return outils;
    }).catch((e) => { enCours = null; throw e; });
    return enCours;
}
function enBase64(tampon) {
    const o = new Uint8Array(tampon); let s = '';
    for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192));
    return btoa(s);
}

/** La page de cette feuille. Elle n'est fabriquée qu'une fois : l'aperçu se redessine à chaque réglage. */
function page(item) {
    const m = item.meta.motSecret, cle = `${m.page}|${m.graine}|${m.mot}`;
    if (!pages.has(cle)) {
        if (pages.size > 80) pages.clear();
        // LE MOT DU PROFESSEUR, ou celui de la page quand elle ne sait pas le cacher.
        const P = (m.mot && outils.fabriquer(m.page, m.graine, m.mot)) || outils.fabriquer(m.page, m.graine);
        pages.set(cle, { P });
    }
    return pages.get(cle);
}
function dessin(item, solution, rang) {
    const q = page(item);
    return solution ? outils.pagesCorrige([q.P])[0] : (q[rang] ??= outils.pageEleve(q.P, rang));
}
/** Le numéro de la feuille ne s'écrit que s'il y en a plusieurs. */
const rangDe = (i, items) => (Array.isArray(items) && items.length > 1 ? i + 1 : 0);

/** La page A4 dans une boîte : à son format, centrée, sans la déformer. */
export const caler = (b) => { const w = Math.min(b.w, b.h * 210 / 297); return { x: b.x + (b.w - w) / 2, y: b.y, w, h: w * 297 / 210 }; };

export const enHtml = (svg, slot, k) => `<div class="fp-mot-secret" style="${place(slot, k)}">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>`;
export const place = (slot, k) => { const c = caler(slot.boite); return `position:absolute;left:${(c.x * k).toFixed(1)}px;top:${(c.y * k).toFixed(1)}px;width:${(c.w * k).toFixed(1)}px;height:${(c.h * k).toFixed(1)}px`; };

function apercu(item, slot, k, solution, i, items) {
    const ou = place(slot, k);
    const plein = () => enHtml(dessin(item, solution, rangDe(i, items)), slot, k);
    if (outils) return plein();
    const id = `mot-secret-${++rang}`;
    // HORS D'UN NAVIGATEUR (les épreuves dessinent toutes les fiches) : la place
    // est tenue, il n'y a rien à charger ni à remplir.
    if (typeof document !== 'undefined') chargerMotSecret().then(() => { const el = document.getElementById(id); if (el) el.outerHTML = teindreHtml(plein()); })
        .catch(() => { const el = document.getElementById(id); if (el) el.textContent = 'La page n\'a pas pu être chargée. Fermez la fenêtre et réessayez.'; });
    return `<div id="${id}" class="fp-mot-secret fp-mot-secret--attente" style="${ou}">La page arrive…</div>`;
}

const dessinerPdf = (doc, item, slot, solution, champ, i, items) => { if (outils) recopier(doc, dessin(item, solution, rangDe(i, items)), slot); };
function recopier(doc, svg, slot) {
    if (!doc.__outfit) {
        doc.__outfit = true;
        GRAISSES.forEach((g, i) => { doc.addFileToVFS(`outfit-${g}.ttf`, outils.polices[i]); doc.addFont(`outfit-${g}.ttf`, `outfit${g}`, 'normal'); });
    }
    const c = caler(slot.boite), graisse = (g) => (g >= 800 ? 800 : g >= 700 ? 700 : 600);
    outils.dessinerSvg(doc, svg, { x: c.x, y: c.y, largeur: c.w, police: (g) => [`outfit${graisse(g)}`, 'normal'] });
    doc.setFont('helvetica', 'normal');
}

export const RENDUS_MOT_SECRET = {
    'mot-secret': {
        titre: 'Le mot secret',
        consigne: () => 'Trois étapes, dans l\'ordre des numéros : la valeur des dessins, les calculs, puis les lettres du mot.',
        note: 'Une page entière par feuille, puis les corrigés. Plusieurs feuilles de la même page : chacune a ses propres nombres.',
        previewGrille: apercu, pdfGrille: dessinerPdf,
        // LES CORRIGÉS SE GROUPENT : la fenêtre les demande tous à la fois. Pas
        // encore chargé ? On rend une page vide, et `apres` redessine.
        pagesCorrige: (items, apres) => { if (outils) return outils.pagesCorrige(items.map(i => page(i).P)); if (apres) chargerMotSecret().then(apres).catch(() => { }); return ['<svg viewBox="0 0 1050 1485"></svg>']; },
        previewPage: enHtml, pdfPage: recopier,
        preparerPdf: () => { attendreAussi('mot-secret', chargerMotSecret()); },
        nomBloc: 'Page',
        // UNE FEUILLE ENTIÈRE, DEBOUT ; jusqu'à une par élève.
        pleinePage: true, portrait: true, plusieursPages: true, pagesMax: 35, proportions: 'plein',
        disposition: { cols: 1, rows: 1, maxCols: 1, maxRows: 1 }, parLigneDefaut: 1, parDefaut: 1
    }
};
