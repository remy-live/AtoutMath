// LES ÉNIGMES SUR PAPIER — les outils : du SVG, rien d'autre.
//
// RÉMY, 24 décembre : « pourrais tu en créer 50 nouveaux mais inclus dans un décor, un tableau, ou une guirlande […] en papier »,
// puis : « peux tu en refaire où il n'y a pas de texte, où juste une phrase d'introduction et on cherche les éléments ».
//
//     node tools/enigmes/papier-muettes.mjs     les énigmes sans consigne (muettes/) : un PDF pour les élèves, un pour le professeur
//     node tools/enigmes/papier-enfants.mjs     les énigmes des petits (enfants/) : les deux PDF
//     node tools/enigmes/papier-decors.mjs      les jeux en trois étapes (pages/) : les deux PDF
//     node tools/enigmes/rendre.mjs [--muettes|--enfants] [--c] [--gris] n…   une image par page, et ce qui sort ou se croise
//
// Tout s'écrit dans tools/tmp/enigmes/ (ignoré par git). Chaque page porte son `verifier()` : il RÉSOUT la page à partir de ce
// qui est dessiné, et l'on ne fabrique rien si la réponse n'est pas celle du cadenas.
// Les dessins : Fluent Emoji (Microsoft, licence MIT, vendor/fluent-emoji), les seuls qui servent, dans icones.json. Pour en
// ajouter un : l'employer dans une page, puis `node tools/enigmes/icones.mjs <icons.json>`.
// Ce fichier n'a besoin d'aucun navigateur : c'est par lui que tests/enigmes.test.mjs relit les pages.

import { readFileSync, readdirSync } from 'node:fs';
const ICI = new URL('.', import.meta.url).pathname;
const ICONES = JSON.parse(readFileSync(ICI + 'icones.json', 'utf8'));
export const ENC = '#1d2430', BLANC = '#ffffff', ROUGE = '#c62828';
export const etat = { corrige: false, id: 0 };
// ─── La police, lue dans le fichier : une largeur juste au centième ──────────
const lireTtf = (f) => { const b = readFileSync(f), n = b.readUInt16BE(4), T = {}; for (let i = 0; i < n; i++) { const o = 12 + i * 16; T[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8); }
  const em = b.readUInt16BE(T.head + 18), nh = b.readUInt16BE(T.hhea + 34), av = (g) => b.readUInt16BE(T.hmtx + 4 * Math.min(g, nh - 1)) / em; const c = T.cmap, k = b.readUInt16BE(c + 2); let s = 0; for (let i = 0; i < k; i++) { const o = c + b.readUInt32BE(c + 4 + i * 8 + 4); if (b.readUInt16BE(o) === 4) s = o; }
  const m = b.readUInt16BE(s + 6) / 2, glyphe = (u) => { for (let i = 0; i < m; i++) if (b.readUInt16BE(s + 14 + 2 * i) >= u) { const d = b.readUInt16BE(s + 16 + 2 * m + 2 * i); if (d > u) return 0; const dl = b.readUInt16BE(s + 16 + 4 * m + 2 * i), po = s + 16 + 6 * m + 2 * i, r = b.readUInt16BE(po); return r ? b.readUInt16BE(po + r + 2 * (u - d)) + dl & 65535 : u + dl & 65535; } return 0; };
  const M = {}; return (ch) => (M[ch] ??= av(glyphe(ch.codePointAt(0)))); };
const POL = { 600: lireTtf(ICI + '../../vendor/outfit/outfit-600.ttf'), 700: lireTtf(ICI + '../../vendor/outfit/outfit-700.ttf'), 800: lireTtf(ICI + '../../vendor/outfit/outfit-800.ttf') };
export const large = (s, z = 22, w = 700) => [...String(s).replace(/[\u00a0\u202f]/g, ' ')].reduce((a, c) => a + POL[w](c), 0) * z;
// ─── Le hasard à graine, et de petites aides ─────────────────────────────────
export function hasard(g) { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const melange = (r, l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const suite = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i)), rad = a => a * Math.PI / 180, n1 = v => +(+v).toFixed(1);
export const nb = (v) => { const s = String(Math.round(v * 10000) / 10000).replace('.', ',').replace('-', '−'), [a, b] = s.split(','); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (b ? ',' + b : ''); };
export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', rang = (L) => ABC.indexOf(L) + 1;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// ─── Les formes ──────────────────────────────────────────────────────────────
export const t = (x, y, s, z = 22, f = ENC, w = 700, a = 'middle', q = '') => `<text x="${n1(x)}" y="${n1(y + z * .35)}" text-anchor="${a}" font-size="${n1(z)}" font-weight="${w}" fill="${f}" ${q}>${esc(s)}</text>`;
const tr = (s, e) => (s ? ` stroke="${s}" stroke-width="${e}"` : '');
export const rr = (x, y, w, h, r = 8, f = '#fff', s = '', e = 3, q = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${f}"${tr(s, e)} ${q}/>`;
export const p = (d, f = 'none', s = ENC, e = 4, q = '') => `<path d="${d}" fill="${f}"${tr(s, e)} stroke-linejoin="round" stroke-linecap="round" ${q}/>`;
export const ro = (x, y, r, f = '#fff', s = '', e = 3, q = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}"${tr(s, e)} ${q}/>`;
export const ov = (x, y, a, b, f = '#fff', s = '', e = 3, q = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}"${tr(s, e)} ${q}/>`;
export const li = (x, y, X, Y, s = ENC, e = 4, q = '') => `<path d="M${n1(x)} ${n1(y)}L${n1(X)} ${n1(Y)}" fill="none" stroke="${s}" stroke-width="${e}" stroke-linecap="round" ${q}/>`;
export const poly = (P, f = 'none', s = ENC, e = 4, q = '') => p('M' + P.map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + 'Z', f, s, e, q);
export const g = (x, y, s, k = 1, a = 0) => `<g transform="translate(${n1(x)} ${n1(y)})${a ? ` rotate(${n1(a)})` : ''}${k !== 1 ? ` scale(${+k.toFixed(4)})` : ''}">${s}</g>`;
export const flou = (s, o) => `<g opacity="${o}">${s}</g>`;
export const etoile = (x, y, R, r, n = 5, a0 = -90) => { let d = ''; for (let i = 0; i < 2 * n; i++) { const a = rad(a0 + 180 * i / n), q = i % 2 ? r : R; d += (i ? 'L' : 'M') + n1(x + q * Math.cos(a)) + ' ' + n1(y + q * Math.sin(a)); } return d + 'Z'; };
export const poli = (x, y, R, n, a0 = -90) => suite(n, i => [x + R * Math.cos(rad(a0 + 360 * i / n)), y + R * Math.sin(rad(a0 + 360 * i / n))]);
export const secteur = (x, y, r, a, b) => `M${n1(x)} ${n1(y)}L${n1(x + r * Math.cos(rad(a)))} ${n1(y + r * Math.sin(rad(a)))}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${n1(x + r * Math.cos(rad(b)))} ${n1(y + r * Math.sin(rad(b)))}Z`;
export const degrade = (stops, vertical = true) => { const id = 'g' + ++etat.id; return { d: `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`, u: `url(#${id})` }; };
export const halo = (x, y, r, c, o = .9) => { const id = 'g' + ++etat.id; return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>` + ro(x, y, r, `url(#${id})`); };
export const rogne = (d, s) => { const id = 'c' + ++etat.id; return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`; };
export const cadreD = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
export const ico = (n, x, y, s, miroir = false, a = 0) => { const i = ICONES[n]; if (!i) throw Error('dessin inconnu : ' + n); const k = s / 32; return `<g transform="translate(${n1(x)} ${n1(y)})${a ? ` rotate(${a})` : ''} scale(${miroir ? -k : +k.toFixed(4)} ${+k.toFixed(4)}) translate(-16 -16)">${i.replace(/id="([^"]+)"/g, (m, q) => `id="${q}-${etat.id}"`).replace(/url\(#([^)]+)\)/g, (m, q) => `url(#${q}-${etat.id})`)}</g>`; };
export const fleche = (x, y, X, Y, c = ENC, e = 5, k = 2.8) => { const a = Math.atan2(Y - y, X - x), q = e * k, f = d => `${n1(X - q * Math.cos(a + d))} ${n1(Y - q * Math.sin(a + d))}`; return li(x, y, X, Y, c, e) + p(`M${f(.55)}L${n1(X)} ${n1(Y)}L${f(-.55)}`, 'none', c, e); };
export const frac = (x, y, a, b, z = 26, f = ENC, w = 700) => { const l = Math.max(large(a, z, w), large(b, z, w)) + z * .28; return t(x, y - z * .6, a, z, f, w) + li(x - l / 2, y, x + l / 2, y, f, z * .09) + t(x, y + z * .62, b, z, f, w); };
// ─── Une ligne de calcul : textes, fractions { a, b }, puissances { p, e }, trous { v, w }
export const lj = (k, z, w = 700) => typeof k !== 'object' ? large(k, z, w) : 'b' in k ? Math.max(large(k.a, z * .86, w), large(k.b, z * .86, w)) + z * .28 : 'e' in k ? large(k.p, z, w) + large(k.e, z * .62, w) + z * .05 : (k.w || 2) * z;
export const ligne = (x, y, L, z = 26, f = ENC, w = 700, a = 'middle') => { const e = z * .24, W = L.reduce((s, k) => s + lj(k, z, w), 0) + e * (L.length - 1); let X = a === 'start' ? x : a === 'end' ? x - W : x - W / 2, s = ''; for (const k of L) { const l = lj(k, z, w); s += typeof k !== 'object' ? t(X, y, k, z, f, w, 'start') : 'b' in k ? frac(X + l / 2, y, k.a, k.b, z * .86, f, w) : 'e' in k ? t(X, y, k.p, z, f, w, 'start') + t(X + large(k.p, z, w) + z * .05, y - z * .4, k.e, z * .62, f, w, 'start') : vide(X + l / 2, y, l, z * 1.35, k.v, z); X += l + e; } return s; };
export const largeLigne = (L, z = 26, w = 700) => L.reduce((s, k) => s + lj(k, z, w), 0) + z * .24 * (L.length - 1);
/** LA CASE À REMPLIR : vide pour l'élève, en rouge dans la solution. Sa classe la fait reconnaître à l'écran, où l'on tape dedans (« n » : un nombre). */
export const vide = (x, y, w, h, v = '', z = 24, o = {}) => rr(x - w / 2, y - h / 2, w, h, o.r ?? 7, o.f || '#fff', o.s || '#5b6579', o.e || 2.5, `class="case${/^\d+$/.test(v) ? ' n' : ''}"`) + (etat.corrige && v !== '' ? t(x, y, v, z, ROUGE, 800) : '');
export const rouge = (s) => (etat.corrige ? s : '');
// ─── Les paragraphes : *en gras de couleur*, coupés à la vraie largeur ───────
export function para(x, y, w, texte, z = 21, o = {}) {
  const f = o.f || ENC, gras = o.gras || f, inter = z * (o.inter || 1.28), base = o.w || 600, centre = o.a === 'middle'; let bold = false; const mots = []; texte = texte.replace(/~/g, '\u00a0').replace(/ (?=[:;?!»%])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (?=(cm|m|km|dm|kg|g|h|min|s|€|ans|t|°)\b|€)/g, '$1\u00a0');
  for (const m of texte.split(' ')) { const ins = m.startsWith('*'); if (ins) bold = true; const fin = /\*[^*]*$/.test(m.slice(ins ? 1 : 0)), net = m.replace(/\*/g, ''); mots.push({ s: net, b: bold }); if (fin) bold = false; }
  const esp = large(' ', z, base) * 1.02, L = [[]]; let W = 0; for (const m of mots) { const dure = m.s === '//'; if (dure) { L.push([]); W = 0; continue; } const l = large(m.s, z, m.b ? 800 : base); if (W + l > w && L.at(-1).length) { L.push([]); W = 0; } L.at(-1).push({ ...m, l }); W += l + esp; }
  let s = ''; L.forEach((ln, i) => { const W2 = ln.reduce((a, m) => a + m.l, 0) + esp * (ln.length - 1); let X = centre ? x + (w - W2) / 2 : x; const Y = y + inter * i + z * .5; let k = 0; while (k < ln.length) { let j = k; while (j + 1 < ln.length && ln[j + 1].b === ln[k].b) j++; const mot = ln.slice(k, j + 1); s += t(X, Y, mot.map(m => m.s).join(' '), z, ln[k].b ? gras : f, ln[k].b ? 800 : base, 'start'); X += mot.reduce((a, m) => a + m.l + esp, 0); k = j + 1; } });
  return { s, h: inter * (L.length - 1) + z, n: L.length };
}
/** LE PANNEAU NUMÉROTÉ : la même forme sur toutes les pages, on sait où regarder. */
export function note(n, x, y, w, texte, c, o = {}) {
  if (etat.notes) etat.notes.push([n, texte]);
  // `cases` : des cases à remplir SOUS le texte, dans le panneau : [{ v, w, l (avant), u (après) }]
  const z = o.z || 21, q = para(x + 46, y + 13, w - 62, texte, z, { gras: o.gras || c, f: ENC }), C = o.cases || [], hc = C.length ? (o.hc || 40) + 8 : 0, h = Math.max(q.h + 27, 50) + (o.plus || 0) + hc;
  let X = x + 46, k = ''; const Y = y + q.h + 17 + (o.hc || 40) / 2; for (const c1 of C) { if (c1.l) { k += t(X, Y, c1.l, z, ENC, 700, 'start'); X += large(c1.l, z) + 7; } const lw = c1.w || 60; k += vide(X + lw / 2, Y, lw, (o.hc || 40) - 4, c1.v, z * 1.05); X += lw + 7; if (c1.u) { k += t(X, Y, c1.u, z, ENC, 700, 'start'); X += large(c1.u, z) + 7; } X += 6; }
  return rr(x + 3, y + 5, w, h, 14, '#000', '', 0, 'opacity=".22"') + rr(x, y, w, h, 14, o.fond || '#fffdf6', c, 3.5) + ro(x + 24, y + 25, 17, c) + t(x + 24, y + 25, n, 23, '#fff', 800) + q.s + k;
}
export const hNote = (w, texte, z = 21) => Math.max(para(0, 0, w - 62, texte, z).h + 27, 50);
/** LE TITRE ET L'HISTOIRE. */
export function plaque(P, o = {}) {
  const x = o.x ?? 36, y = o.y ?? 30, w = o.w ?? 978, c = P.teinte, z = o.zt || 42, tw = large(P.titre, z, 800), q = para(x + 26, y + z + 32, w - 52, P.histoire, o.z || 21, { f: o.f || ENC, gras: c }), h = q.h + z + 52;
  return rr(x + 4, y + 6, w, h, 20, '#000', '', 0, 'opacity=".25"') + rr(x, y, w, h, 20, o.fond || '#fffdf6', c, 4) + ro(x + 46, y + 14 + z / 2, 26, c) + t(x + 46, y + 14 + z / 2, P.n, 27, '#fff', 800) + t(x + 88, y + 14 + z / 2, P.titre, z, o.ft || c, 800, 'start') + q.s + (tw + 100 > w ? '<!-- TITRE TROP LONG -->' : '');
}
/** LE CADENAS, toujours en bas. `cases` : une chaîne où l'espace saute une case. */
export function cadenas(P, o = {}) {
  const c = P.teinte, h = o.h || 104, y = o.y ?? 1485 - 24 - h, x = o.x ?? 36, w = o.w ?? 978, R = P.reponse, z = Math.min(o.cote || 68, (w - (o.lib || 300) - 40) / [...R].reduce((a, k) => a + (k === ' ' ? .45 : 1.12), 0));
  let X = x + (o.lib || 300), s = rr(x + 4, y + 6, w, h, 20, '#000', '', 0, 'opacity=".25"') + rr(x, y, w, h, 20, c) + ico('locked-with-key', x + 50, y + h / 2, 62);
  const q = para(x + 92, 0, (o.lib || 300) - 108, P.libelle || 'Le mot du cadenas', o.zl || 23, { f: '#fff', gras: '#fff', w: 700 }); s += g(0, y + h / 2 - q.h / 2, q.s);
  const tot = [...R].reduce((a, k) => a + (k === ' ' ? .45 : 1.12) * z, 0) - .12 * z; X += (w - (o.lib || 300) - 24 - tot) / 2;
  for (const k of R) { if (k === ' ') { X += .45 * z; continue; } s += rr(X, y + (h - z) / 2, z, z, 10, '#fff', '', 0, 'class="rep"') + rouge(t(X + z / 2, y + h / 2, k, z * .66, ROUGE, 800)); X += 1.12 * z; } return s;
}
// ─── Les morceaux de décor ───────────────────────────────────────────────────
export const ciel = (stops, h = 1485, y = 0) => { const q = degrade(stops); return q.d + rr(0, y, 1050, h, 0, q.u); };
export const colline = (y, amp, c, gr = 1, n = 5, bas = 1485) => { const r = hasard(gr * 977 + 3), P = suite(n + 1, i => [1050 * i / n, y + (r() - .5) * 2 * amp]); let d = `M0 ${bas}L0 ${n1(P[0][1])}`; for (let i = 0; i < n; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2; d += `C${n1(mx)} ${n1(P[i][1])} ${n1(mx)} ${n1(P[i + 1][1])} ${n1(P[i + 1][0])} ${n1(P[i + 1][1])}`; } return p(d + `L1050 ${bas}Z`, c, ''); };
export const etoiles = (n, x0, y0, x1, y1, gr = 1, c = '#fff') => { const r = hasard(gr * 131 + 7); return suite(n, () => ro(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), .8 + r() * 1.9, c, '', 0, `opacity="${n1(.4 + r() * .6)}"`)).join(''); };
export const flocons = (n, x0, y0, x1, y1, gr = 1) => { const r = hasard(gr * 733 + 1); return suite(n, () => ro(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 2 + r() * 4, '#fff', '', 0, `opacity="${n1(.5 + r() * .5)}"`)).join(''); };
export const nuage = (x, y, k = 1, c = '#fff', o = .95) => g(x, y, `<g opacity="${o}">` + p('M-70 22a24 24 0 0 1 6-46 34 34 0 0 1 62-14 28 28 0 0 1 48 12 25 25 0 0 1 20 48z', c, '') + '</g>', k);
export const soleil = (x, y, r, c = '#ffd34d') => halo(x, y, r * 2.4, c, .55) + ro(x, y, r, c);
export const lune = (x, y, r, c = '#fff4c9', fond = null) => halo(x, y, r * 2.2, c, .4) + (fond ? p(`M${x} ${y - r}a${r} ${r} 0 1 0 ${n1(r * .95)} ${n1(r * 1.3)}a${n1(r * .82)} ${n1(r * .82)} 0 0 1 ${n1(-r * .95)} ${n1(-r * 1.3)}Z`, c, '') : ro(x, y, r, c) + ro(x - r * .3, y - r * .2, r * .16, '#e9dca6') + ro(x + r * .25, y + r * .3, r * .22, '#e9dca6') + ro(x + r * .3, y - r * .4, r * .1, '#e9dca6'));
/** UN FIL QUI PEND entre deux points ; at(u) dit où accrocher, et l'inclinaison. */
export function cable(x, y, X, Y, creux = 60) {
  const mx = (x + X) / 2, my = (y + Y) / 2 + 2 * creux, B = (u) => [(1 - u) ** 2 * x + 2 * u * (1 - u) * mx + u * u * X, (1 - u) ** 2 * y + 2 * u * (1 - u) * my + u * u * Y];
  const N = 200, S = [0]; let q = B(0); for (let i = 1; i <= N; i++) { const k = B(i / N); S.push(S[i - 1] + Math.hypot(k[0] - q[0], k[1] - q[1])); q = k; }
  return { d: `M${n1(x)} ${n1(y)}Q${n1(mx)} ${n1(my)} ${n1(X)} ${n1(Y)}`, long: S[N], at: (v) => { const c = v * S[N]; let i = 1; while (i < N && S[i] < c) i++; const u = (i - 1 + (c - S[i - 1]) / (S[i] - S[i - 1] || 1)) / N, [a, b] = B(u), [a2, b2] = B(Math.min(1, u + .001)), [a1, b1] = B(Math.max(0, u - .001)); return { x: a, y: b, a: Math.atan2(b2 - b1, a2 - a1) * 180 / Math.PI }; } };
}
export const fil = (c, col = '#2b3345', e = 4) => p(c.d, 'none', col, e);
/** L'ampoule, culot en haut. */
export const ampoule = (x, y, a, c, o = {}) => { const r = o.r || 24, on = o.on !== false; return (on && o.halo !== 0 ? halo(x + Math.sin(rad(-a)) * r * 1.5, y + r * 1.5, r * 2.3, c, .55) : '') + g(x, y, rr(-r * .34, -r * .15, r * .68, r * .55, 3, '#4b5468') + p(`M${n1(-r * .34)} ${n1(r * .38)}C${n1(-r * 1.25)} ${n1(r * 1.05)} ${n1(-r * .85)} ${n1(r * 2.4)} 0 ${n1(r * 2.4)}S${n1(r * 1.25)} ${n1(r * 1.05)} ${n1(r * .34)} ${n1(r * .38)}Z`, c, o.s ?? '#1d2430', o.e ?? 2.5) + (on ? p(`M${n1(-r * .48)} ${n1(r * 1.15)}Q${n1(-r * .5)} ${n1(r * .8)} ${n1(-r * .22)} ${n1(r * .68)}`, 'none', '#fff', r * .13, 'opacity=".8"') : ''), 1, 0) + (o.l !== undefined ? t(x, y + r * 1.42, o.l, o.z || r * 1.15, o.f || ENC, 800) : ''); };
export const fanion = (x, y, a, c, o = {}) => { const w = o.w || 62, h = o.h || 82; return g(x, y, p(`M${-w / 2} 0H${w / 2}L0 ${h}Z`, c, o.s || '#1d2430', 2.5) + (o.d || ''), 1, a * .6); };
export const pince = (x, y, a = 0, c = '#d9a35b') => g(x, y, rr(-6, -13, 12, 34, 3, c, '#8a5a22', 2) + li(-6, 0, 6, 0, '#8a5a22', 2), 1, a);
export const cadeau = (x, y, w, h, c, c2) => rr(x, y, w, h, 6, c, ENC, 2.5) + rr(x + w / 2 - w * .075, y, w * .15, h, 0, c2) + p(`M${n1(x + w / 2)} ${y}q${n1(-w * .28)} ${n1(-w * .3)} ${n1(-w * .3)} ${n1(-w * .08)}T${n1(x + w / 2)} ${y}q${n1(w * .28)} ${n1(-w * .3)} ${n1(w * .3)} ${n1(-w * .08)}T${n1(x + w / 2)} ${y}`, c2, ENC, 2);
/** Le cadre doré d'un musée ; le tableau se dessine dans (x, y, w, h). */
export const cadreOr = (x, y, w, h, e = 34, c = ['#8a5a12', '#e8bd4f', '#c8932c', '#fbe39a']) => rr(x - e + 8, y - e + 12, w + 2 * e, h + 2 * e, 6, '#000', '', 0, 'opacity=".28"') + rr(x - e, y - e, w + 2 * e, h + 2 * e, 5, c[1], c[0], 3) + p(`M${x - e} ${y - e}L${x} ${y}V${y + h}L${x - e} ${y + h + e}Z`, c[2], '') + p(`M${x + w + e} ${y - e}L${x + w} ${y}V${y + h}L${x + w + e} ${y + h + e}Z`, c[2], '', 0, 'opacity=".75"') + p(`M${x - e} ${y + h + e}L${x} ${y + h}H${x + w}L${x + w + e} ${y + h + e}Z`, c[0], '', 0, 'opacity=".45"') + rr(x - e * .55, y - e * .55, w + e * 1.1, h + e * 1.1, 3, 'none', c[3], 3) + rr(x - 3, y - 3, w + 6, h + 6, 2, 'none', c[0], 6);
export const cartel = (x, y, w, L, o = {}) => { const z = o.z || 19, qs = L.map((s, i) => para(x + 16, 0, w - 32, s, i ? z : z * 1.12, { a: o.a, gras: o.c || ENC, w: i ? 600 : 800 })); let Y = y + 14, s = ''; for (const q of qs) { s += g(0, Y, q.s); Y += q.h + 9; } return { s: rr(x + 3, y + 4, w, Y - y + 4, 5, '#000', '', 0, 'opacity=".25"') + rr(x, y, w, Y - y + 4, 5, '#fdfbf4', '#a99c7c', 2) + s, h: Y - y + 4 }; };
export const parquet = (y, c1 = '#b98a55', c2 = '#a77843') => rr(0, y, 1050, 1485 - y, 0, c1) + suite(9, i => li(0, y + 12 + i * i * 3.2 + i * 14, 1050, y + 12 + i * i * 3.2 + i * 14, c2, 2.5)).join('') + suite(12, i => li(525 + (i - 5.5) * 95, y, 525 + (i - 5.5) * 190, 1485, c2, 2.5)).join('') + rr(0, y - 14, 1050, 16, 0, '#fff', '', 0, 'opacity=".55"');
export const papierPeint = (c, c2, h = 1485, pas = 70) => rr(0, 0, 1050, h, 0, c) + suite(Math.ceil(1050 / pas), i => rr(i * pas, 0, pas / 2, h, 0, c2)).join('');
export const maison = (x, y, w, h, o = {}) => { const c = o.c || '#e9c9a0', tt = o.t || '#a8402f', ht = o.ht || w * .42; return rr(x, y - h, w, h, 0, c, ENC, 2.5) + poly([[x - 10, y - h], [x + w / 2, y - h - ht], [x + w + 10, y - h]], tt, ENC, 2.5) + suite(o.n || 2, i => suite(o.m || 2, j => { const lw = w / (o.n || 2) * .46, lh = h / (o.m || 2) * .42, X = x + (i + .5) * w / (o.n || 2) - lw / 2, Y = y - h + (j + .32) * h / (o.m || 2) - lh * .2; return rr(X, Y, lw, lh, 3, o.f || '#ffe9a3', ENC, 2) + li(X + lw / 2, Y, X + lw / 2, Y + lh, ENC, 1.5) + li(X, Y + lh / 2, X + lw, Y + lh / 2, ENC, 1.5); }).join('')).join('') + (o.p === false ? '' : rr(x + w / 2 - w * .1, y - h * .26, w * .2, h * .26, 4, '#6b3f24', ENC, 2)); };
export const sapin = (x, y, h, o = {}) => { const c = o.c || ['#1f6b45', '#2a8557', '#349a66'], n = o.n || 5, W = o.w || h * .74; let s = rr(x - W * .07, y - h * .1, W * .14, h * .1, 4, '#6b4423'); const H = h * .92; for (let i = 0; i < n; i++) { const k = n - 1 - i, y1 = y - h * .08 - H * k / n * .92, w1 = W / 2 * (1 - k / n * .82), y0 = y1 - H * (1 / n) * 1.55; let d = `M${n1(x)} ${n1(y0)}L${n1(x + w1)} ${n1(y1)}`; const f = 6; for (let j = 0; j < f; j++) { const a = x + w1 - 2 * w1 * j / f, b = x + w1 - 2 * w1 * (j + 1) / f; d += `Q${n1((a + b) / 2)} ${n1(y1 + H * .045)} ${n1(b)} ${n1(y1)}`; } s = s + p(d + 'Z', c[(n - 1 - k) % c.length], '#0f3f28', 2.5); } return s; };
export const ecriteau = (x, y, w, h, s, c = '#c98d4f') => rr(x - 7, y + h - 6, 14, 60, 3, '#8a5a2b', '#5b3a1a', 2) + rr(x - w / 2, y, w, h, 8, c, '#5b3a1a', 3) + s;
export const alphabet = (x, y, w, o = {}) => { const k = o.k || 13, c = w / k, h = o.h || 46, z = o.z || 19; return suite(26, i => { const X = x + (i % k) * c, Y = y + Math.floor(i / k) * h; return rr(X, Y, c, h, 0, o.f || '#fff', o.s || '#5b6579', 1.6) + t(X + c / 2, Y + h * .32, ABC[i], z, o.c || ENC, 800) + t(X + c / 2, Y + h * .74, i + 1, z * .82, '#5b6579', 700); }).join(''); };
/** Les pages d'un dossier (« pages » ou « muettes »), dans l'ordre. */
export async function charger(D = 'pages') { const P = []; for (const f of readdirSync(ICI + D).filter(f => /\.mjs$/.test(f)).sort()) P.push(...(await import(ICI + D + '/' + f)).default); return P.sort((a, b) => a.n - b.n); }
/** Une page dessinée : celle de l'élève, ou la solution en rouge. */
export const dessiner = (P, corrige = false) => { etat.corrige = corrige; const s = feuille(P.dessin.call(P)); etat.corrige = false; return s; };
export const feuille = (s) => `<svg class="feuille" viewBox="0 0 1050 1485" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
/** SEPT SIGNES qui se distinguent sans couleur : rond, triangle, carré, étoile, cœur, losange, croix. */
export const TEINTE_SIGNE = ['#e4572e', '#2f9e5b', '#2f6fd0', '#eaa50e', '#c0367c', '#7a4fc4', '#0f8a8a'];
export const signe = (k, x, y, r = 18, c = TEINTE_SIGNE[k]) => k === 0 ? ro(x, y, r, c, ENC, 2.5) : k === 1 ? poly([[x, y - r * 1.1], [x + r * 1.1, y + r * .85], [x - r * 1.1, y + r * .85]], c, ENC, 2.5) : k === 2 ? rr(x - r * .92, y - r * .92, r * 1.84, r * 1.84, 3, c, ENC, 2.5) : k === 3 ? p(etoile(x, y + 1, r * 1.25, r * .56), c, ENC, 2.5) : k === 4 ? p(`M${n1(x)} ${n1(y + r)}C${n1(x - r * 2)} ${n1(y - r * .3)} ${n1(x - r * .8)} ${n1(y - r * 1.5)} ${n1(x)} ${n1(y - r * .35)}C${n1(x + r * .8)} ${n1(y - r * 1.5)} ${n1(x + r * 2)} ${n1(y - r * .3)} ${n1(x)} ${n1(y + r)}Z`, c, ENC, 2.5) : k === 5 ? poly([[x, y - r * 1.25], [x + r, y], [x, y + r * 1.25], [x - r, y]], c, ENC, 2.5) : p(`M${n1(x - r * .38)} ${n1(y - r)}h${n1(r * .76)}v${n1(r * .62)}h${n1(r * .62)}v${n1(r * .76)}h${n1(-r * .62)}v${n1(r * .62)}h${n1(-r * .76)}v${n1(-r * .62)}h${n1(-r * .62)}v${n1(-r * .76)}h${n1(r * .62)}Z`, c, ENC, 2.5);

// ─── LES ÉNIGMES MUETTES : une phrase en haut, un cadenas sans un mot en bas ─
export function phrase(P, o = {}) { const x = o.x ?? 60, y = o.y ?? 26, w = o.w ?? 930, z = o.z || 27, q = para(x + 92, 0, w - 130, P.phrase, z, { w: 700 }), h = Math.max(q.h + 34, 78); return rr(x + 4, y + 6, w, h, h / 2, '#000', '', 0, 'opacity=".3"') + rr(x, y, w, h, h / 2, '#fffdf6', P.teinte, 4) + ro(x + Math.min(h / 2, 50), y + h / 2, Math.min(h / 2 - 12, 36), P.teinte) + t(x + Math.min(h / 2, 50), y + h / 2, P.n, 31, '#fff', 800) + g(0, y + h / 2 - q.h / 2, q.s); }
/** `marque(i, x, y)` dessine sous la case i ce qui dit son rang (une fleur, deux fleurs…). */
export function serrure(P, o = {}) { const R = [...P.reponse], z = o.cote || 82, gap = o.gap || 22, W = R.length * z + (R.length - 1) * gap, hm = o.marque ? (o.hm || 40) : 0, h = z + hm + 34, w = W + 170, x = o.x ?? 525 - w / 2, y = o.y ?? 1485 - 26 - h; return rr(x + 5, y + 7, w, h, 24, '#000', '', 0, 'opacity=".3"') + rr(x, y, w, h, 24, P.teinte, '#fff', 3.5) + ico('locked-with-key', x + 62, y + h / 2, 80) + R.map((L, i) => { const X = x + 130 + i * (z + gap); return rr(X, y + 17, z, z, 12, '#fff', ENC, 2.5, 'class="rep"') + rouge(t(X + z / 2, y + 17 + z / 2, L, z * .66, ROUGE, 800)) + (o.marque ? (o.bande ? rr(X - 4, y + 17 + z + 5, z + 8, hm + 2, 8, o.bande) : '') + o.marque(i, X + z / 2, y + 17 + z + hm / 2 + 4) : ''); }).join(''); }
/** n petits signes sur une ligne, centrés : pour compter un rang. */
export const rangee = (n, x, y, e, f) => suite(n, i => f(x + (i - (n - 1) / 2) * e, y)).join('');
