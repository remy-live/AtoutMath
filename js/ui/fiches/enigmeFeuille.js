// LES ÉNIGMES SUR FEUILLE, À IMPRIMER — la page dans l'aperçu, la même dans le PDF, et des corrigés qui expliquent.
//
// L'APERÇU MONTRE LE DESSIN, LE PDF UNE PHOTO DU MÊME DESSIN. Le Mot secret recopie ses traits un par un (core/svgVersPdf.js) ;
// ici les pages ont des dégradés, des motifs, des ombres et des images : recopiées en traits, elles perdraient leur relief. Le
// navigateur les peint donc une fois, à 180 points par pouce, police comprise. Environ 400 Ko par page.

import { teindreHtml, modePolycopie } from '../ficheRendu.js';
import { FILTRES, attendreAussi } from './planEnImage.js';
// La page A4 dans sa boîte : la même que pour le Mot secret.
import { caler, enHtml, place } from './motSecret.js';
import { pageDe, solutionDe } from '../../core/enigmes/pages.js';
import { lireChoix } from '../../core/enigmes/choix.js';

const L = 1050, H = 1485, LARGE = 1488, PRETES = new Map(), PHOTOS = new Map();
let ENIGMES = null, polices = null, rang = 0;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const dedans = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const lireEnDonnees = (b) => new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = non; r.readAsDataURL(b); });
const enDonnees = (url) => fetch(url).then(r => { if (!r.ok) throw new Error(`introuvable : ${url}`); return r.blob(); }).then(lireEnDonnees);

/** Ce qu'il faut pour cette énigme : la liste, sa page, sa solution. */
export async function chargerEnigme(id) {
    if (PRETES.has(id)) return PRETES.get(id);
    const [{ ENIGMES: E }, page, sol] = await Promise.all([import('../../core/enigmes/liste.js'), pageDe(id), solutionDe(id)]);
    ENIGMES = E; const q = { fiche: E.find(e => e.id === id), page, sol }; PRETES.set(id, q); return q;
}

// ─── LE CORRIGÉ : deux énigmes par feuille, la page remplie à gauche, le déroulé à droite ─
let pinceau = null;
const large = (s, z, w) => { if (typeof document === 'undefined') return s.length * z * .55; pinceau ||= document.createElement('canvas').getContext('2d'); pinceau.font = `${w} ${z}px Outfit, sans-serif`; return pinceau.measureText(s).width; };
function para(x, y, w, texte, z, f = '#1d2430', g = 600) {
    const l = ['']; for (const m of String(texte).split(' ')) { const t = l.at(-1) ? l.at(-1) + ' ' + m : m; if (large(t, z, g) > w && l.at(-1)) l.push(m); else l[l.length - 1] = t; }
    return { s: l.map((k, i) => `<text x="${x}" y="${(y + z * .85 + i * z * 1.3).toFixed(1)}" font-size="${z}" font-weight="${g}" fill="${f}">${esc(k)}</text>`).join(''), h: l.length * z * 1.3 };
}
function corrige({ fiche: e, page, sol }, y) {
    const w = 470, h = w * H / L, x = 545, W = 465, c = e.teinte; let Y = y + 4, s = `<svg x="40" y="${y}" width="${w}" height="${h.toFixed(1)}" viewBox="0 0 ${L} ${H}">${dedans(page)}${dedans(sol)}</svg><rect x="40" y="${y}" width="${w}" height="${h.toFixed(1)}" fill="none" stroke="#5b6579" stroke-width="2"/>`;
    const p = (t, z, f, g, apres) => { const q = para(x, Y, W, t, z, f, g); s += q.s; Y += q.h + apres; };
    p(e.titre, 27, c, 800, 2); p(`${e.niveau} · environ ${e.duree} min · ${e.maths.join(', ')}`, 15.5, '#5b6579', 600, 10);
    s += `<rect x="${x}" y="${Y}" width="${(large(e.reponse, 24, 800) + 28).toFixed(1)}" height="38" rx="8" fill="${c}"/><text x="${x + 14}" y="${Y + 27.500}" font-size="24" font-weight="800" fill="#fff">${esc(e.reponse)}</text>`; Y += 54;
    e.solution.forEach((t, i) => { if (e.solution.length > 1) { s += `<circle cx="${x + 13}" cy="${Y + 11}" r="13" fill="${c}"/><text x="${x + 13}" y="${Y + 17}" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">${i + 1}</text>`; const q = para(x + 36, Y, W - 36, t, 17.500); s += q.s; Y += q.h + 10; } else p(t, 18, '#1d2430', 600, 12); });
    p('Coups de pouce', 16, c, 800, 2); e.pouces.forEach(t => p('• ' + t, 15.500, '#3b4457', 600, 5));
    return s;
}
const enPage = (s) => `<svg viewBox="0 0 ${L} ${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${L}" height="${H}" fill="#fff"/>${s}</svg>`;
const uniques = (items) => [...new Set(items.map(i => i.meta.enigmeFeuille))];
function pagesCorrige(ids) { const P = []; for (let i = 0; i < ids.length; i += 2) P.push(enPage(corrige(PRETES.get(ids[i]), 40) + (ids[i + 1] ? corrige(PRETES.get(ids[i + 1]), 765) : ''))); return P; }

// ─── LA PHOTO, pour le PDF ───────────────────────────────────────────────────
async function photographier(svg, mode) {
    polices ||= Promise.all([600, 700, 800].map(g => enDonnees(`./vendor/outfit/outfit-${g}.ttf`).then(u => `@font-face{font-family:Outfit;font-weight:${g};src:url(${u})}`))).then(l => l.join(''));
    const police = await polices, noms = [...new Set([...svg.matchAll(/href="(\.\/enigmes\/[^"]+)"/g)].map(m => m[1]))], images = await Promise.all(noms.map(enDonnees));
    noms.forEach((n, i) => { svg = svg.replaceAll(`href="${n}"`, `href="${images[i]}"`); });
    svg = svg.replace(/^<svg /, `<svg width="${LARGE}" height="${Math.round(LARGE * H / L)}" `).replace('>', `><style>${police}text{font-family:Outfit}</style>`);
    const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await img.decode();
    // SAFARI DÉCODE L'IMAGE AVANT SA POLICE : le premier coup de pinceau écrit dans une autre lettre. On lui laisse le temps.
    if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent)) await new Promise(r => setTimeout(r, 250));
    const c = document.createElement('canvas'); c.width = LARGE; c.height = Math.round(LARGE * H / L); const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.filter = FILTRES[mode] || 'none'; g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
    return c.toDataURL('image/jpeg', .88);
}
const cle = (quoi) => `${modePolycopie()}|${quoi}`;
/** Avant le PDF : tout charger, tout peindre. Une page déjà peinte ne se refait pas. */
export async function preparerLesFeuilles(items) {
    const ids = uniques(items), mode = modePolycopie(); await Promise.all(ids.map(chargerEnigme)); if (document.fonts) await document.fonts.ready;
    if (PHOTOS.size > 60) PHOTOS.clear();
    const aFaire = [...ids.map(id => [id, PRETES.get(id).page]), ...pagesCorrige(ids).map(p => [p, p])];
    for (const [k, svg] of aFaire) if (!PHOTOS.has(`${mode}|${k}`)) PHOTOS.set(`${mode}|${k}`, await photographier(svg, mode));
}
function poser(doc, quoi, slot) { const u = PHOTOS.get(cle(quoi)), c = caler(slot.boite); if (u) doc.addImage(u, 'JPEG', c.x, c.y, c.w, c.h, 'enigme-' + [...PHOTOS.keys()].indexOf(cle(quoi)) + modePolycopie(), 'NONE'); }

function apercuDeLEnigme(item, slot, k) {
    const id = item.meta.enigmeFeuille; if (PRETES.has(id)) return enHtml(PRETES.get(id).page, slot, k);
    const ici = `enigme-feuille-${++rang}`;
    // HORS D'UN NAVIGATEUR (les épreuves dessinent toutes les fiches) : la place est tenue, il n'y a rien à charger.
    if (typeof document !== 'undefined') chargerEnigme(id).then(q => { const el = document.getElementById(ici); if (el) el.outerHTML = teindreHtml(enHtml(q.page, slot, k)); })
        .catch(() => { const el = document.getElementById(ici); if (el) el.textContent = 'La page n\'a pas pu être chargée. Fermez la fenêtre et réessayez.'; });
    return `<div id="${ici}" class="fp-mot-secret fp-mot-secret--attente" style="${place(slot, k)}">La page arrive…</div>`;
}

export const RENDUS_ENIGME_FEUILLE = {
    'enigme-feuille': {
        titre: 'Énigmes sur feuille',
        consigne: () => 'Résous l\'énigme et écris la réponse dans le cadenas.',
        note: 'Une énigme par feuille, puis les corrigés : la page remplie, le déroulé et les coups de pouce.',
        previewGrille: apercuDeLEnigme, pdfGrille: (doc, item, slot) => poser(doc, item.meta.enigmeFeuille, slot),
        pagesCorrige: (items, apres) => {
            const ids = uniques(items); if (ids.every(id => PRETES.has(id))) return pagesCorrige(ids);
            if (apres) Promise.all(ids.map(chargerEnigme)).then(apres).catch(() => { }); return [enPage('')];
        },
        previewPage: enHtml, pdfPage: poser,
        preparerPdf: (items) => { attendreAussi('enigmes-feuille', preparerLesFeuilles(items)); },
        /** Autant de feuilles que d'énigmes choisies. */
        combien: (reglages) => Math.max(1, lireChoix(reglages && reglages.feuilles).length),
        nomBloc: 'Énigme',
        pleinePage: true, portrait: true, plusieursPages: true, pagesMax: 126, proportions: 'plein',
        disposition: { cols: 1, rows: 1, maxCols: 1, maxRows: 1 }, parLigneDefaut: 1, parDefaut: 1
    }
};
