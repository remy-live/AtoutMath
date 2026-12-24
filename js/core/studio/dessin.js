// LE STUDIO SCRATCH — le dessin des blocs.
//
// LES COTES SONT CELLES DE SCRATCH 3, au point près : un bloc fait 48 de haut,
// une case 32, un bloc rond 40, le cran 36 de large et 8 de haut, à 12 du bord ;
// une bouche rentre de 16. « Il faut que ça ressemble très fort » : à ces
// cotes-là, une capture d'ici se superpose à une capture de l'original.
//
// LE TEXTE EST MESURÉ, pas estimé : l'ancien atelier comptait 7,1 points par
// signe, et laissait jusqu'à 29 points de vide avant une case. `mesurer` est
// donné par l'écran (un canevas, une fois la police chargée).
//
// DEUX TEMPS : `mesure` monte l'arbre des tailles, `rendre` écrit le SVG et note
// au passage où chaque bloc est posé et où l'on peut accrocher (`ctx`).

import { BLOCS, COULEUR, estFin, estReponse, aUneBouche } from './blocs.js';
import { forme } from './projet.js';

const R = 4, CRAN = 12, BAS = 32, BOUCHE = 16, VIDE = 24, ESP = 8;
const cran = 'c2 0 3 1 4 2l4 4c1 1 2 2 4 2h12c2 0 3-1 4-2l4-4c1-1 2-2 4-2';
const narc = 'c-2 0-3 1-4 2l-4 4c-1 1-2 2-4 2h-12c-2 0-3-1-4-2l-4-4c-1-1-2-2-4-2';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Le vide entre le bord d'un bloc rond ou pointu et ce qu'il porte : plus il s'arrondit, moins il en faut. */
const MARGE = { rond: { mot: 12, rond: 4, hexa: 12, menu: 8 }, hexa: { mot: 20, rond: 20, hexa: 8, menu: 20 } };

// ── LES TAILLES ──────────────────────────────────────────────────────────────

/** Une case : un bloc posé dedans, ou sa valeur écrite. */
function caseDe(b, k, [genre, , menu], ctx) {
    const v = genre === 'f' || genre === 'v' ? (b.c || {})[k] : (b.a || {})[k];
    if (v && v.op) { const n = mesure(v, ctx); return { type: 'case', k, genre, n, w: n.w, h: n.h, allure: BLOCS[v.op].forme === 'hexa' ? 'hexa' : 'rond' }; }
    if (genre === 'b') return { type: 'case', k, genre, w: 48, h: 32, allure: 'hexa' };
    if (genre === 'k') return { type: 'case', k, genre, v, w: 40, h: 32, allure: 'rond' };
    const t = genre === 'm' || genre === 'f' || genre === 'v' ? ctx.nomDe(menu, v, b, k) : typeof v === 'number' ? String(v).replace('.', ',').replace('-', '−') : String(v ?? '');
    const l = ctx.mesurer(t);
    if (genre === 'v') return { type: 'mot', t, w: l };
    if (genre === 'm' || genre === 'f') return { type: 'case', k, genre, v, t, w: Math.max(40, l + (genre === 'm' ? 42 : 34)), h: 32, allure: genre === 'm' ? 'rond' : 'menu' };
    return { type: 'case', k, genre, v, t, w: Math.max(40, l + 22), h: 32, allure: 'rond' };
}

const ligneDe = (els) => ({ w: els.reduce((a, e) => a + e.w, 0) + ESP * Math.max(0, els.length - 1), h: els.reduce((a, e) => Math.max(a, e.h || 0), 0) });

export function mesure(b, ctx) {
    const B = BLOCS[b.op], f = forme(b, ctx.objet);
    const els = f.morceaux.map(m => (m.case ? caseDe(b, m.case, f.args[m.case], ctx) : { type: 'mot', t: m.mot, w: ctx.mesurer(m.mot) }));
    const n = { b, forme: B.forme, cat: B.cat, els };
    if (B.forme === 'definir') {
        // « définir » porte le dessin de son bloc : ses paramètres sont des ronds qu'on tire.
        const proc = (ctx.objet.procs || {})[b.proc] || { m: [] };
        n.proto = proc.m.map((x) => (x.mot !== undefined ? { type: 'mot', t: x.mot, w: ctx.mesurer(x.mot) } : { type: 'param', x, w: Math.max(48, ctx.mesurer(x.nom) + (x.p === 'b' ? 40 : 24)), h: 40 }));
        const l = ligneDe(n.proto); n.pw = l.w + 24; n.w = Math.max(160, 16 + els[0].w + ESP + n.pw + 12); n.haut = 80; n.h = n.haut; return n;
    }
    const l = ligneDe(els);
    if (B.forme === 'rond' || B.forme === 'hexa') {
        const M = MARGE[B.forme], a = els[0], z = els[els.length - 1], cote = (e) => (!e ? 12 : e.type === 'mot' ? M.mot : M[e.allure]);
        n.h = Math.max(40, l.h + 8); const plus = B.forme === 'hexa' ? (n.h - 40) / 4 : (n.h - 40) / 5;
        n.g = cote(a) + plus; n.w = Math.max(48, n.g + l.w + cote(z) + plus); n.haut = n.h; return n;
    }
    n.haut = Math.max(48, l.h + 16); n.g = ESP;
    n.w = Math.max(aUneBouche(b.op) ? 160 : B.forme === 'chapeau' ? 108 : 64, l.w + 2 * ESP); n.h = n.haut;
    if (aUneBouche(b.op)) {
        n.d = pile(b.d, ctx); n.hd = Math.max(VIDE, haut(n.d)); n.h += n.hd + BAS;
        if (B.forme === 'e') { n.e = pile(b.e, ctx); n.he = Math.max(VIDE, haut(n.e)); n.h += n.he + BAS; }
    }
    return n;
}
const haut = (l) => l.reduce((a, n) => a + n.h, 0);

/**
 * UNE PILE, ET L'OMBRE DE CE QU'ON VA Y POSER. Comme dans Scratch, l'ombre prend
 * sa place pendant qu'on tient le bloc : la pile s'écarte, la bouche s'ouvre, et
 * un « répéter » vide qu'on approche enveloppe déjà ce qui suit.
 */
export function pile(blocs, ctx) {
    const A = ctx.apercu, i = A && A.liste === blocs ? A.index : -1, l = (blocs || []).map(b => mesure(b, ctx));
    if (i < 0) return l;
    const o = mesure(A.bloc, { ...ctx, apercu: null }); o.ombre = true;
    if (A.enveloppe) { const reste = l.splice(i); o.d = reste; o.h += Math.max(VIDE, haut(reste)) - o.hd; o.hd = Math.max(VIDE, haut(reste)); l.push(o); } else l.splice(i, 0, o);
    return l;
}
export const hauteur = haut;

// ── LES CONTOURS ─────────────────────────────────────────────────────────────

const coins = { hd: `a${R} ${R} 0 0 1 ${R} ${R}`, bd: `a${R} ${R} 0 0 1-${R} ${R}`, bg: `a${R} ${R} 0 0 1-${R}-${R}` };
// UN BLOC QUI FINIT N'A PAS DE BOSSE EN DESSOUS (« répéter indéfiniment », « stop
// tout »). La boucle qui le porte ne se creuse donc pas sous lui : on voyait le
// fond par ce creux. Rémy, 24 décembre : « petit bug, tu vois le blanc en dessous ».
// Une bouche VIDE garde son creux, comme dans Scratch : elle attend un bloc.
const sansBosse = (l) => l.length > 0 && ['fin', 'cfin'].includes(l[l.length - 1].forme);
export function contour(n) {
    const { w, h } = n;
    if (n.forme === 'rond') { const r = n.h / 2; return `M${r} 0H${w - r}a${r} ${r} 0 0 1 0 ${h}H${r}a${r} ${r} 0 0 1 0-${h}z`; }
    if (n.forme === 'hexa') { const r = n.h / 2; return `M${r} 0H${w - r}L${w} ${r}L${w - r} ${h}H${r}L0 ${r}z`; }
    const H = n.forme === 'chapeau' ? `M0 0c25-22 71-22 96 0H${w - R}${coins.hd}` : n.forme === 'definir' ? `M0 20a20 20 0 0 1 20-20H${w - 20}a20 20 0 0 1 20 20` : `M0 ${R}a${R} ${R} 0 0 1 ${R}-${R}H${CRAN}${cran}H${w - R}${coins.hd}`;
    let d = H, y = n.haut;
    const bouche = (hm, l) => { d += `V${y - R}${coins.bd}H${BOUCHE + CRAN + 36}${narc}H${BOUCHE + R}a${R} ${R} 0 0 0-${R} ${R}V${y + hm - R}a${R} ${R} 0 0 0 ${R} ${R}${sansBosse(l) ? '' : `H${BOUCHE + CRAN}${cran}`}H${w - R}${coins.hd}`; y += hm + BAS; };
    if (n.d) bouche(n.hd, n.d); if (n.e) bouche(n.he, n.e);
    return d + `V${h - R}${coins.bd}${['fin', 'cfin'].includes(n.forme) ? '' : `H${CRAN + 36}${narc}`}H${R}${coins.bg}z`;
}

const FLECHE = '<path d="M0 0l5.500 5.500L11 0" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>';
const BOUCLE = '<path d="M17.500 13.500a7.300 7.300 0 1 1-3.200-8.200" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/><path d="M19.800 7.900l-6.900-.5 3.900-5.900z" fill="#fff"/>';
const mot = (x, y, t, f = '#fff') => `<text x="${x}" y="${y}" fill="${f}">${esc(t)}</text>`;
const DRAPEAU = '<path d="M3 1.500v19" stroke="#45993d" stroke-width="2.600" stroke-linecap="round"/><path d="M4.300 3c5-2.600 7.500 2.400 14 .3v9.400c-6.500 2.100-9-2.900-14-.3z" fill="#4cbf56" stroke="#45993d" stroke-width="1.400" stroke-linejoin="round"/>';
const tourne = (s) => `<g transform="translate(${s > 0 ? 0 : 22} 0) scale(${s} 1)"><path d="M4.700 15.700A7.300 7.300 0 1 1 18.300 11.500" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/><path d="M22.400 11h-8.200l4.100 6z" fill="#fff"/></g>`;
/** Les signes que la police n'a pas se dessinent : le drapeau, les deux flèches qui tournent. */
const SIGNES = { '⚑': DRAPEAU, '↻': tourne(1), '↺': tourne(-1) };
export const LARGEUR_SIGNE = 24;
function motOuSigne(x, yc, t) {
    const m = t.match(/[⚑↻↺]/); if (!m) return mot(x, yc + 5.6, t);
    const [a, b] = t.split(m[0]), wa = a.trim() ? motOuSigne.mesurer(a.trim()) + 6 : 0;
    return (a.trim() ? mot(x, yc + 5.6, a.trim()) : '') + `<g transform="translate(${x + wa} ${yc - 11})">${SIGNES[m[0]]}</g>` + (b.trim() ? mot(x + wa + LARGEUR_SIGNE + 6, yc + 5.6, b.trim()) : '');
}
/** La largeur d'un texte qui peut porter un signe. */
export const avecSignes = (mesurer) => (t) => { const m = String(t).match(/[⚑↻↺]/); if (!m) return mesurer(t); const [a, b] = t.split(m[0]).map(z => z.trim()); return (a ? mesurer(a) + 6 : 0) + LARGEUR_SIGNE + (b ? mesurer(b) + 6 : 0); };

// ── LE SVG ───────────────────────────────────────────────────────────────────

/**
 * Écrit un bloc à (x, y) — absolu dans l'espace, pour noter ses crochets ; (rx, ry)
 * est sa place dans le groupe qui le porte.
 */
export function rendre(n, x, y, rx, ry, ctx) {
    const { b } = n, C = COULEUR[n.cat], ombre = n.ombre;
    motOuSigne.mesurer = ctx.mesurerNu || ctx.mesurer;
    let s = `<path class="st-fond" d="${contour(n)}" fill="${ombre ? '#c4c9d4' : C.fond}" stroke="${ombre ? '#a9b0bf' : C.bord}"/>`;
    if (!ombre) {
        if (ctx.boites) ctx.boites.set(b.id, { x, y, w: n.w, h: n.h, haut: n.haut, bloc: b });
        let cx = n.g ?? ESP; const yc = n.haut / 2;
        if (n.forme === 'definir') {
            const yd = 46; s += mot(16, yd + 5.6, 'définir');
            let px = 16 + n.els[0].w + ESP; s += `<rect x="${px}" y="${yd - 24}" width="${n.pw}" height="48" rx="6" fill="${C.case}" stroke="${C.bord}"/>`; px += 12;
            n.proto.forEach((e) => { if (e.type === 'mot') s += mot(px, yd + 5.6, e.t); else { const p = { forme: e.x.p === 'b' ? 'hexa' : 'rond', w: e.w, h: 40 }; s += `<g data-param="${esc(e.x.nom)}" data-genre="${e.x.p}" transform="translate(${px} ${yd - 20})"><path d="${contour(p)}" fill="${C.fond}" stroke="${C.bord}"/>${mot(e.x.p === 'b' ? 20 : 12, 25.6, e.x.nom)}</g>`; } px += e.w + ESP; });
        } else n.els.forEach((e) => {
            if (e.type === 'mot') s += motOuSigne(cx, yc, e.t);
            else {
                const ey = yc - e.h / 2;
                if (ctx.sites && e.genre !== 'f') ctx.sites.push({ genre: 'case', type: e.genre, bloc: b, k: e.k, x: x + cx, y: y + yc, w: e.w, h: e.h, plein: !!e.n });
                if (e.n) s += rendre(e.n, x + cx, y + ey, cx, ey, ctx);
                else s += `<g class="st-case" data-case="${e.k}" data-g="${e.genre}" transform="translate(${cx} ${ey})">${caseVide(e, C)}</g>`;
            }
            cx += e.w + ESP;
        });
        let ym = n.haut;
        const bouche = (l, hm, liste) => { if (ctx.sites) ctx.sites.push({ genre: 'suite', liste, index: 0, x: x + BOUCHE, y: y + ym, dedans: b }); s += rendrePile(l, x + BOUCHE, y + ym, BOUCHE, ym, ctx, liste); ym += hm + BAS; };
        if (n.d) bouche(n.d, n.hd, b.d);
        if (n.e) { s += mot(ESP, ym - BAS / 2 + 5.6, BLOCS[b.op].texte2); bouche(n.e, n.he, b.e); }
        if (BLOCS[b.op].boucle) s += `<g transform="translate(${n.w - 30} ${n.h - 27})">${BOUCLE}</g>`;
    } else if (n.d) s += rendrePile(n.d, x + BOUCHE, y + n.haut, BOUCHE, n.haut, ctx, null);
    return `<g class="st-bloc${ombre ? ' st-ombre' : ''}"${ombre ? '' : ` data-b="${b.id}"`} transform="translate(${rx} ${ry})">${s}</g>`;
}
function caseVide(e, C) {
    const r = 16;
    if (e.genre === 'b') return `<path class="st-trou" d="M16 0H32L48 16L32 32H16L0 16z" fill="${C.bord}"/>`;
    if (e.genre === 'k') return `<rect width="40" height="32" rx="16" fill="${esc(e.v)}" stroke="${C.bord}"/>`;
    if (e.genre === 'm') return `<rect width="${e.w}" height="32" rx="16" fill="${C.case}" stroke="${C.bord}"/>${mot(12, 21.6, e.t)}<g transform="translate(${e.w - 23} 13.500)">${FLECHE}</g>`;
    if (e.genre === 'f') return `<rect width="${e.w}" height="32" rx="4" fill="${C.fond}" stroke="${C.bord}"/>${mot(8, 21.6, e.t)}<g transform="translate(${e.w - 19} 13.500)">${FLECHE}</g>`;
    return `<rect width="${e.w}" height="32" rx="${r}" fill="#fff" stroke="${C.bord}"/><text x="${e.w / 2}" y="21.600" fill="#575E75" text-anchor="middle">${esc(e.t)}</text>`;
}
export function rendrePile(l, x, y, rx, ry, ctx, liste) {
    let s = '', dy = 0, k = 0;
    for (const n of l) {
        s += rendre(n, x, y + dy, rx, ry + dy, ctx); dy += n.h;
        if (!n.ombre) { k++; if (ctx.sites && liste && !estReponse(n.b.op) && !(estFin(n.b.op) && n.forme !== 'x')) ctx.sites.push({ genre: 'suite', liste, index: k, x, y: y + dy }); }
    }
    return s;
}
