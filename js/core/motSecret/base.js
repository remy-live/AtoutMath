// LE MOT SECRET — les outils communs : le hasard, et le trait.
//
// TOUT CE DOSSIER EST PUR : il rend des chaînes SVG, il ne touche jamais au
// document. Il s'éprouve donc sous Node, et un jour il pourra s'imprimer.

import { DESSINS } from './dessins.js';

export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ENC = '#1d2430', ROUGE = '#d8432f', BLEU = '#2f6fd0';
export function hasard(g) { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const melange = (r, l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const un = (r, l) => l[Math.floor(r() * l.length)], ent = (r, a, b) => a + Math.floor(r() * (b - a + 1)), suite = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
export const nb = v => String(Math.round(v * 1000) / 1000).replace('.', ',').replace('-', '−'), rad = a => a * Math.PI / 180;
export const essaie = (f, n = 4000) => { for (let i = 0; i < n; i++) { const v = f(i); if (v) return v; } throw Error('tirage impossible'); };
export const t = (x, y, s, z = 26, f = ENC, w = 700, a = 'middle') => `<text x="${+x.toFixed(1)}" y="${+(y + z * .35).toFixed(1)}" text-anchor="${a}" font-size="${+z.toFixed(1)}" font-weight="${w}" fill="${f}">${s}</text>`;
export const rr = (x, y, w, h, R = 8, f = '#fff', s = '', e = 3, p = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${R}" fill="${f}"${s && ` stroke="${s}" stroke-width="${e}"`} ${p}/>`;
export const p = (d, f = 'none', s = ENC, e = 4, q = '') => `<path d="${d}" fill="${f}"${s && ` stroke="${s}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"`} ${q}/>`;
export const ro = (x, y, R, f = '#fff', s = ENC, e = 3, q = '') => `<circle cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" r="${R}" fill="${f}"${s && ` stroke="${s}" stroke-width="${e}"`} ${q}/>`;
export const g = (x, y, s, k = 1) => `<g transform="translate(${+x.toFixed(2)} ${+y.toFixed(2)})${k !== 1 ? ` scale(${+k.toFixed(4)})` : ''}">${s}</g>`;
export const fleche = (x, y, X, Y, c = ENC, e = 5) => { const a = Math.atan2(Y - y, X - x), q = e * 2.6, f = d => `${(X - q * Math.cos(a + d)).toFixed(1)} ${(Y - q * Math.sin(a + d)).toFixed(1)}`; return p(`M${x} ${y}L${X} ${Y}M${f(.6)}L${X} ${Y}L${f(-.6)}`, 'none', c, e); };
export const ico = (n, x, y, s) => { if (!DESSINS[n]) throw Error('dessin inconnu : ' + n); return `<g transform="translate(${(x - s / 2).toFixed(1)} ${(y - s / 2).toFixed(1)}) scale(${(s / 32).toFixed(4)})">${DESSINS[n]}</g>`; };
// LE TROU OÙ L'ON ÉCRIT porte la classe « trou » : le jeu le rend touchable.
export const trou = (x, y, w, h) => rr(x - w / 2, y - h / 2, w, h, 7, '#fff', '#8a94a8', 2.5, 'class="trou" stroke-dasharray="7 5"');

// ─── Une ligne de calcul : du texte, des dessins {i}, des fractions EN COLONNES {f:[a,b]}, des puissances {p:[a,b]}, un trou {t:largeur}
export const larg = (k, z) => k && k.c ? k.c.reduce((a, q) => a + larg(q, z), 0) : typeof k !== 'object' ? [...String(k)].reduce((a, c) => a + (/[0-9]/.test(c) ? .6 : /[ ;,.:()’'il|]/.test(c) ? .29 : /[×+−=÷→←]/.test(c) ? .62 : /[mwMW%NOQ€]/.test(c) ? .84 : .56), 0) * z
  : k.i ? z * 1.32 : k.f ? Math.max(larg(k.f[0], z * .82), larg(k.f[1], z * .82)) + z * .26 : k.p ? larg(k.p[0], z) + larg(k.p[1], z * .62) + z * .06 : k.t ? k.t * z : k.d ? k.l * z : 0;
export const large = (l, z) => l.reduce((a, k) => a + larg(k, z), 0) + (l.length - 1) * z * .24;
export function dessineJeton(k, x, y, z, f, w) {
  if (k === '→' || k === '←') { const e = z * .56, d = k === '→'; return fleche(+(d ? x : x + e).toFixed(1), +y.toFixed(1), +(d ? x + e : x).toFixed(1), +y.toFixed(1), f, +(z * .11).toFixed(1)); }
  if (typeof k !== 'object') return t(x, y, k, z, f, w, 'start');
  if (k.c) { let X = x, s = ''; for (const q of k.c) { s += dessineJeton(q, X, y, z, f, w); X += larg(q, z); } return s; }
  const L = larg(k, z);
  if (k.i) return ico(k.i, x + L / 2, y, z * 1.32);
  if (k.f) return centre(k.f[0], x + L / 2, y - z * .56, z * .82, f, w) + p(`M${x + 2} ${y}H${x + L - 2}`, 'none', f, z * .085) + centre(k.f[1], x + L / 2, y + z * .58, z * .82, f, w);
  if (k.p) return dessineJeton(k.p[0], x, y, z, f, w) + dessineJeton(k.p[1], x + larg(k.p[0], z) + z * .06, y - z * .48, z * .62, f, w);
  if (k.t) return trou(x + L / 2, y, L, z * 1.45);
  return k.d(x + L / 2, y, z);
}
export const centre = (k, x, y, z, f, w) => typeof k !== 'object' ? t(x, y, k, z, f, w) : dessineJeton(k, x - larg(k, z) / 2, y, z, f, w);
export function ligne(x, y, l, z = 30, max = 1e9, f = ENC, w = 700, a = 'middle') { while (large(l, z) > max) z *= .96; let X = a === 'start' ? x : x - large(l, z) / 2, s = ''; for (const k of l) { s += dessineJeton(k, X, y, z, f, w); X += larg(k, z) + z * .24; } return s; }

// ─── Gommettes : elles disent dans quel ordre ranger les lettres
export const GOM = [['#e4483a', 'M0-11L3-4 11-3 5 3 7 11 0 7-7 11-5 3-11-3-3-4z'], ['#eaa50e', 'M-9-9H9V9H-9z'], ['#2f6fd0', 'M0-11L10 8H-10z'], ['#2f9e5b', 'M0-10a10 10 0 1 0 .1 0z'], ['#8a4bc0', 'M0-12L10 0 0 12-10 0z'], ['#e5762a', 'M-4-11H4V-4H11V4H4V11H-4V4H-11V-4H-4z'], ['#26375e', 'M5-11A11.500 11.500 0 1 0 5 11 13 13 0 0 1 5-11z'], ['#d1478c', 'M0 11C-14 1-9-11 0-4 9-11 14 1 0 11z']];
export const gom = (k, x, y, e = 1.2) => typeof k === 'string' ? rr(x - 19 * e, y - 19 * e, 38 * e, 38 * e, 8, '#1d2430') + t(x, y, k, 29 * e, '#fff', 800) : k < 0 ? '' : `<path d="${GOM[k][1]}" transform="translate(${x} ${y}) scale(${e})" fill="${GOM[k][0]}"/>`;

// ─── Une étape rend une LISTE de façons de tenir dans une largeur : [{ h, s, ech }]
export const cartes = (L, W, o = {}) => { const e0 = o.gap ?? 14, w0 = L[0].w, h0 = L[0].h, R = []; for (let c = 1; c <= L.length; c++) { const e = Math.min((W - e0 * (c - 1)) / c / w0, o.max || 1.45); if (e < .6) break; const n = Math.ceil(L.length / c), vide = n * c - L.length; if (vide >= c || (n > 1 && vide > 1 && L.length > 4 && vide > c / 2 + .1)) continue; const pose = plus => { const v = Math.min(plus / (n + 1), 46); let s = ''; for (let j = 0; j < n; j++) { const l = L.slice(j * c, j * c + c), d = Math.min(e0 + Math.max(0, W - l.length * w0 * e - (l.length - 1) * e0) / (l.length + 1), e0 + 40), l0 = (W - l.length * w0 * e - (l.length - 1) * d) / 2; l.forEach((q, i) => { s += g(l0 + i * (w0 * e + d), j * (h0 * e + e0 + v), q.s, e); }); } return { h: n * h0 * e + (n - 1) * (e0 + v), s }; }; R.push({ ...pose(0), ech: e, pose }); } return R; };
export const bloc = (w, h, s, W, max = 1.25) => [1, .9, .8, .7].map(k => Math.min(W / w, max) * k).filter(e => e >= .6).map(e => ({ h: h * e, s: g((W - w * e) / 2, 0, s, e), ech: e }));
export const carton = (w, h, s, f = '#fff', b = '#c5cdda') => ({ w, h, s: rr(1.5, 1.5, w - 3, h - 3, 14, f, b, 3) + s });
