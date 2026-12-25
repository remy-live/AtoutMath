// LE KIT DES QUATRE-VINGTS ÉNIGMES — un seul dessin, deux habits : le livre du professeur (noir et blanc, A4, à photocopier) et le livre en
// couleurs (15,24 × 22,86 cm).
//
// RÉMY, 25 décembre : « tu me reprends 80 énigmes pour de 8 à 12 ans, 20 pages de solutions expliqués », puis « Tu me feras un livre en noir et
// blanc imprimable pour les profs A4 et imprimable donc plusieurs énigmes sur une page ». Dessiner deux fois quatre-vingts énigmes, c'était
// corriger deux fois chaque erreur. Un dessin est donc une fonction dessin(K) : K sait s'il est en noir (K.nb) et s'il montre la solution (K.sol).
//
// LE CADRE D'UN DESSIN : 640 de large, h de haut (600 au plus). Sur la photocopie, 640 font 88 mm : un texte de 22 y mesure 3 mm, c'est le minimum.
import { existsSync, readFileSync, readdirSync } from 'node:fs'; import { LIEUX } from './lieux.mjs';
const ICI = new URL('.', import.meta.url).pathname;
export const n1 = v => Math.round(v * 10) / 10, suite = (n, f) => Array.from({ length: n }, (_, i) => f(i)), LARGE = 640;
export const alea = (g) => { let a = (g * 7919 + 13) % 4294967296; return (u = 0, v = 1) => { a = (a * 1664525 + 1013904223) % 4294967296; return u + (v - u) * a / 4294967296; }; };
export const melange = (L, g = 1) => { const R = [...L], q = alea(g); for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; } return R; };
export const nombre = (v) => String(v).replace('.', ',').replace(/^(\d+)(\d{3})(?!\d)/, '$1\u00a0$2'), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lum = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return .3 * r + .59 * g + .11 * b; };
// Les petits dessins : Fluent Emoji, à plat (MIT). Le paquet entier vit dans tools/tmp ; icones.json garde ceux qu'une page emploie.
const PETIT = existsSync(ICI + 'icones.json') ? JSON.parse(readFileSync(ICI + 'icones.json', 'utf8')) : {}, GROS = ICI + '../../tmp/enigmes/fluent-flat.json'; let _G = null;
export const corps = (n) => { if (PETIT[n]) return PETIT[n]; if (!_G && existsSync(GROS)) _G = JSON.parse(readFileSync(GROS, 'utf8')).icons; if (!_G?.[n]) throw new Error('dessin inconnu : ' + n); return _G[n].body; };
/** Le même dessin, au trait : on garde les formes, on blanchit les couleurs. Ce qui était presque noir le reste (les yeux). */
const auTrait = (b, e) => b.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (_, h) => { const l = lum(h); return l < .24 ? 'fill="#111"' : `fill="${l < .42 ? '#cfcfcf' : '#fff'}" stroke="#111" stroke-width="${n1(e * 10) / 10}" stroke-linejoin="round"`; });
/** Le même dessin, en couleurs et cerné d'encre : c'est ce qui le met dans une planche de BD. */
const alEncre = (b, e, c) => b.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (_, h) => lum(h) < .24 ? `fill="${c}"` : `fill="${h}" stroke="${c}" stroke-width="${n1(e * 10) / 10}" stroke-linejoin="round"`);
const COULEURS = { rouge: '#e8604c', bleu: '#3e8ed0', jaune: '#f4b740', vert: '#4fae7b', violet: '#9a6fc4', orange: '#ee8a3c', rose: '#f28cab', cyan: '#46bcc8', bois: '#e2a667', bois2: '#b8743f', paille: '#f7dd9a', sable: '#f3dfb0', herbe: '#a5d987', ciel: '#cfeaf5', eau: '#8fd0ea', gris: '#cbd3dc', nuit: '#27406b', creme: '#fff8e6', blanc: '#ffffff', encre: '#1d2a3a' };
const GRIS = { bois2: '#dedede', gris: '#d6d6d6', nuit: '#3a3a3a', encre: '#111111', eau: '#ececec', herbe: '#f4f4f4' };
export const ORDRE = ['rouge', 'bleu', 'vert', 'violet', 'orange', 'cyan', 'jaune', 'rose', 'bois2', 'nuit'];
/** La trousse d'une page. nb : noir et blanc ; sol : la solution se montre ; habit : les couleurs, l'encre et l'épaisseur du trait d'un style. */
export function trousse({ nb = true, sol = false, habit = {} } = {}) {
  const COUL = { ...COULEURS, ...habit.C }, gras = habit.trait || 1;
  const K = { nb, sol, n1, suite, alea, melange, nombre, dist, LARGE, ORDRE, encre: nb ? '#111111' : COUL.encre, ROUGE: nb ? '#111111' : habit.corr || '#d62839' };
  /** Une couleur par son nom. En noir et blanc, presque toutes deviennent blanches : jamais une réponse ne dépend d'une couleur. */
  K.c = (n) => { if (!COUL[n]) throw new Error('couleur inconnue : ' + n); return nb ? GRIS[n] || '#ffffff' : COUL[n]; };
  K.ci = (i) => K.c(ORDRE[i % ORDRE.length]);
  /** Le contour, à mettre sur toute forme : c'est lui qui la dessine sur la photocopie. */
  K.o = (e = 3, q = '') => `stroke="${K.encre}" stroke-width="${n1(e * gras)}" stroke-linejoin="round" stroke-linecap="round" ${q}`;
  K.r = (x, y, w, h, f = '#fff', rx = 0, o = K.o()) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${rx}" fill="${f}" ${o}/>`;
  K.ro = (x, y, r, f = '#fff', o = K.o()) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" ${o}/>`;
  K.ov = (x, y, a, b, f = '#fff', o = K.o()) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}" ${o}/>`;
  K.p = (d, f = 'none', o = K.o()) => `<path d="${d}" fill="${f}" ${o}/>`;
  K.poly = (Q, f = '#fff', o = K.o()) => `<polygon points="${Q.map(q => n1(q[0]) + ',' + n1(q[1])).join(' ')}" fill="${f}" ${o}/>`;
  K.li = (x, y, X, Y, e = 3, q = '') => `<path d="M${n1(x)} ${n1(y)}L${n1(X)} ${n1(Y)}" fill="none" ${K.o(e, q)}/>`;
  K.tirets = (x, y, X, Y, e = 2.5) => K.li(x, y, X, Y, e, 'stroke-dasharray="9 8"');
  K.g = (x, y, s, k = 1, a = 0, kx = k) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${a}) scale(${kx} ${k})">${s}</g>`;
  /** Un texte centré sur (x, y). o : { f: couleur, w: graisse, a: 'start' | 'end', halo: vrai pour un liseré blanc, i: italique } */
  K.t = (x, y, s, z = 28, o = {}) => { const q = `x="${n1(x)}" y="${n1(y)}" font-size="${n1(z)}" font-weight="${o.w || 700}" text-anchor="${o.a || 'middle'}" dominant-baseline="central"${o.i ? ' font-style="italic"' : ''}`; return `<text ${q} fill="${o.f || K.encre}"${o.halo ? ` stroke="#fff" stroke-width="${n1(z * .3)}" stroke-linejoin="round" paint-order="stroke"` : ''}>${s}</text>`; };
  /** Un petit dessin de z de côté, centré. o : { a: rotation, miroir } ; 'ombre' : sa silhouette noire. */
  K.ico = (n, x, y, z = 60, o = {}) => { let b = corps(n); if (o.ombre) b = b.replace(/fill="(#[0-9a-fA-F]{3,6}|white|black|url[^"]*)"/g, 'fill="#1c1c1c"'); else { const e = Math.max(.5, Math.min(1.1, 2.1 * 32 / z)); b = nb ? auTrait(b, e) : habit.cerne === false ? b : alEncre(b, e * (habit.cerne || 1), K.encre); } return `<g data-ico="${n}" transform="translate(${n1(x)} ${n1(y)}) rotate(${o.a || 0}) scale(${n1(z / 32 * 1000) / 1000 * (o.miroir ? -1 : 1)} ${n1(z / 32 * 1000) / 1000}) translate(-16 -16)">${b}</g>`; };
  /** Un jeton : une lettre dans un rond. Un numéro : un rond noir, un chiffre blanc. */
  K.jeton = (x, y, s, r = 21, f = '#fff') => K.ro(x, y, r, f, K.o(2.5)) + K.t(x, y + 1, s, r * 1.25, { w: 800 });
  K.num = (x, y, n, r = 19, i = null) => !nb && i !== null ? K.ro(x, y, r - 1, K.ci(i), K.o(2.6)) + K.t(x, y + 1, n, r * 1.2, { w: 800 }) : K.ro(x, y, r, nb ? '#111' : i === null ? COUL.encre : K.ci(i), 'stroke="none"') + K.t(x, y + 1, n, r * 1.25, { f: '#fff', w: 800 });
  /** Une étiquette : un texte dans un cadre arrondi. */
  K.etiq = (x, y, s, z = 26, o = {}) => { const w = o.l || String(s).length * z * .6 + 22, h = o.h || z * 1.5; return K.r(x - w / 2, y - h / 2, w, h, o.f || '#fff', o.rx ?? 9, K.o(2.5)) + K.t(x, y + 1, s, z, { w: o.w || 700 }); };
  /** Une fraction, toujours en colonne. */
  K.fraction = (x, y, a, b, z = 30, o = {}) => { const w = Math.max(String(a).length, String(b).length) * z * .6 + 8; return K.t(x, y - z * .62, a, z, o) + K.li(x - w / 2, y, x + w / 2, y, z * .09) + K.t(x, y + z * .68, b, z, o); };
  /** Le tableau qui change un nombre (en haut) en lettre (en bas). */
  K.tableau = (x, y, w, H, B, o = {}) => { const n = H.length, c = w / n, h = o.h || 46, z = o.z || 27; return K.r(x, y, w, h * 2, '#fff', 8) + `<path d="M${x} ${y + 8}q0 -8 8 -8h${w - 16}q8 0 8 8v${h - 8}h${-w}Z" fill="${K.c(o.f || 'gris')}" ${K.o()}/>` + suite(n - 1, i => K.li(x + c * (i + 1), y, x + c * (i + 1), y + 2 * h, 2)).join('') + H.map((s, i) => K.t(x + c * (i + .5), y + h / 2 + 1, s, z)).join('') + B.map((s, i) => K.t(x + c * (i + .5), y + h * 1.5 + 1, s, z * 1.15, { w: 800 })).join(''); };
  /** Une flèche. */
  K.fleche = (x, y, X, Y, e = 4, k = 13) => { const a = Math.atan2(Y - y, X - x), q = (b) => `${n1(X - k * Math.cos(a + b))} ${n1(Y - k * Math.sin(a + b))}`; return K.li(x, y, X - k * .6 * Math.cos(a), Y - k * .6 * Math.sin(a), e) + `<path d="M${n1(X)} ${n1(Y)}L${q(.45)}L${q(-.45)}Z" fill="${K.encre}" ${K.o(1.5)}/>`; };
  /** Ce qui n'apparaît qu'à la solution. */
  K.corr = (s) => sol ? s : '';
  K.rouge = `stroke="${nb ? '#555' : '#d62839'}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`; K.entoure = (x, y, r = 28, e = 5) => K.corr(`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${nb ? '#555' : '#d62839'}" stroke-width="${e}"/>`); K.surligne = nb ? '#bdbdbd' : '#ffe07a';
  /** Une courbe douce qui passe par des points. */
  K.courbe = (P) => { let d = `M${n1(P[0][0])} ${n1(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`; } return d; };
  return K;
}
export { ICI };
/** Les cases de la réponse, centrées sur 640 ; rend { s, h }. marque(K, i) se dessine autour de (0, 0), dans 56 sur 40. */
export const reponses = (K, P) => { const L = [...P.reponse], n = L.filter(c => c !== ' ' && c !== '’').length, cote = Math.min(62, (636 - (n - 1) * 7) / n), jeu = n > 8 ? 7 : 12, esp = 16, W = L.reduce((a, c) => a + (c === ' ' ? esp : c === '’' ? 10 : cote + jeu), 0) - jeu, hm = P.marque ? 46 : 0; let x = 320 - W / 2, s = '', i = 0; for (const c of L) { if (c === ' ') { x += esp; continue; } if (c === '’') { s += K.t(x - jeu / 2 + 5, hm + 22, '’', 50, { w: 800 }); x += 10; continue; } if (P.marque) s += K.g(x + cote / 2, hm / 2 - 2, P.marque(K, i)); s += K.r(x, hm, cote, cote, '#fff', 8, K.o(3.2)) + K.corr(K.t(x + cote / 2, hm + cote / 2 + 1, c, 40, { w: 800, f: K.ROUGE })); x += cote + jeu; i++; } return { s, h: hm + cote }; };
export const lesPages = async (lieu, n = null) => { const R = []; for (const f of readdirSync(ICI + lieu).filter(f => /^\d\d\.mjs$/.test(f)).sort()) { if (n && !n.includes(+f.slice(0, 2))) continue; const P = (await import(ICI + lieu + '/' + f)).default; P.n = +f.slice(0, 2); P.lieu = lieu; if (P.n === 10) P.nom = 'La clé ' + LIEUX.find(l => l.id === lieu)?.article; // un titre propre à l'énigme 10 disait déjà la moitié de la phrase
    R.push(P); } return R; };
/** Une énigme dans sa carte de 640 sur 887 : le titre, la phrase, le dessin, les cases. En HTML pour la phrase, qui se range seule. */
export const carte = (P, o = {}) => { const K = trousse(o), R = reponses(K, P); return `<section class="carte"><header><b>${P.n}</b><h3>${P.nom}</h3><i>${'★'.repeat(P.etoiles)}</i></header><p>${P.phrase.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')}</p><div class="dessin"><svg viewBox="-4 -4 648 ${P.h + 8}" style="width:648px;height:${P.h + 8}px" data-h="${P.h}">${P.dessin(K)}</svg></div><svg class="cases" viewBox="0 -2 640 ${R.h + 6}" style="width:640px;height:${R.h + 6}px">${R.s}</svg></section>`; };
export const STYLE = `<link rel=stylesheet href="file://${ICI}../../../vendor/outfit/outfit.css"><style>*{margin:0;box-sizing:border-box}body{font-family:Outfit,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}text{font-family:Outfit,sans-serif}.carte{width:648px;height:895px;display:flex;flex-direction:column;align-items:center}.carte header{width:100%;display:flex;align-items:center;gap:13px;height:46px}.carte header b{width:44px;height:44px;border-radius:50%;background:#111;color:#fff;display:grid;place-items:center;font-size:27px;font-weight:800}.carte h3{font-size:30px;font-weight:800;flex:1}.carte header i{font-style:normal;font-size:25px;letter-spacing:2px}.carte p{width:100%;font-size:26.5px;line-height:1.22;font-weight:500;margin-top:8px;text-wrap:pretty}.dessin{flex:1;display:flex;align-items:center;justify-content:center;min-height:0}.carte svg{display:block;overflow:visible;flex:none}.couleur{background:#fff8e6}</style>`;
