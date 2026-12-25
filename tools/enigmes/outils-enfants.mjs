// LES ÉNIGMES DES PETITS — ce que leurs pages ont en commun.
//
// RÉMY, 24 décembre : « Tu peux m en faire encore d autres mais des très simples pour enfants tu m en fait 50 ».
// Donc : UN seul truc par page, des mots courts, des majuscules, de grands dessins sur fond clair, une phrase qui se lit en CE1.
// Et sur chaque page une petite souris à trouver, pour ceux qui ont fini avant les autres : elle ne sert pas à l'énigme.
//
//     node tools/enigmes/rendre.mjs --enfants [--c] [--gris] n…     une image par page
//     node tools/enigmes/papier-enfants.mjs                        les deux PDF

//     node tools/enigmes/relief.mjs <icons.json>                   refait les dessins en relief (enigmes/relief/)
//
// RÉMY, 24 décembre encore : « Améliore les graphismes de la partie enfant ». Les pages n'ont pas changé de façon de se dessiner :
// ce fichier remplace, POUR ELLES SEULES, les outils des grands par les mêmes outils avec du relief. Une forme pleine au contour
// noir devient une forme éclairée d'en haut, au contour de sa propre couleur ; un fond uni reçoit une lumière et un motif discret.

import * as B from './outils.mjs'; import { ENC, ROUGE, etat, etoile, hasard, li, n1, para, rad, rouge, suite, t } from './outils.mjs';
export * from './outils.mjs';
const ICI = new URL('.', import.meta.url).pathname;

// ─── La couleur : plus claire, plus sombre ───────────────────────────────────
const rvb = (c) => { const h = c.length === 4 ? [...c.slice(1)].map(k => k + k).join('') : c.slice(1, 7); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mele = (a, b, k) => { const A = rvb(a), C = rvb(b); return '#' + A.map((v, i) => Math.round(v + (C[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const clair = (c, k) => mele(c, '#ffffff', k), sombre = (c, k) => mele(c, '#1b1f4a', k), lum = (c) => { const [r, g, b] = rvb(c); return (.3 * r + .59 * g + .11 * b) / 255; }, pleine = (c) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c || '');
/** Les dégradés d'une page : chacun écrit une fois, par `bas`, qui ferme la page. */
const DEFS = new Map(), def = (id, s) => { DEFS.set(id, s); return `url(#${id})`; };
const lineaire = (id, L, x2 = 0, y2 = 1) => def(id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`);
const boule = (id, L, x = .36, y = .3) => def(id, `<radialGradient id="${id}" cx="${x}" cy="${y}" r=".78">${L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</radialGradient>`);
/** Le relief d'une forme : [remplissage, contour]. Le papier blanc reste blanc, seul son contour s'adoucit. */
const relief = (f, s, rond) => { if (s !== ENC) return [f, s]; if (!pleine(f)) return [f, f === 'none' ? '#434c7a' : s]; const k = f.slice(1).toLowerCase(); if (lum(f) > .9) return [f, '#56608c']; if (lum(f) < .2) return [f, s];
    return [rond ? boule('b' + k, [[0, clair(f, .42)], [.55, f], [1, sombre(f, .2)]]) : lineaire('l' + k, [[0, clair(f, .26)], [.5, f], [1, sombre(f, .13)]], .25, 1), sombre(f, .5)]; };

// ─── Les formes, en relief ───────────────────────────────────────────────────
/** Un fond de page uni : la lumière au milieu, et de grandes pastilles à peine visibles. */
const fond = (c) => { const k = c.slice(1).toLowerCase(), r = hasard(parseInt(k, 16) % 9973); return B.rr(0, 0, 1050, 1485, 0, boule('f' + k, [[0, clair(c, .6)], [.6, c], [1, sombre(c, .09)]], .5, .42)) + suite(26, i => { const x = r() * 1050, y = 140 + r() * 1340, z = 14 + r() * 40; return i % 3 ? B.ro(x, y, z, '#ffffff', '', 0, 'opacity=".28"') : B.p(etoile(x, y, z * .8, z * .38, 5, r() * 72), '#ffffff', '#ffffff', 5, 'opacity=".34"'); }).join(''); };
/** Une bande de sol, d'un bord à l'autre : elle s'assombrit vers nous, et l'herbe y pousse. */
const sol = (y, h, c) => { const [a, b, d] = rvb(c), r = hasard(Math.round(y + h)); return B.rr(0, y, 1050, h, 0, lineaire('s' + c.slice(1).toLowerCase(), [[0, c], [1, sombre(c, .12)]])) + (b > a && b > d ? suite(Math.round(h / 22), () => touffe(r() * 1050, y + 34 + r() * Math.max(20, Math.min(h, 1300 - y) - 50), .7 + r() * .7, sombre(c, .22))).join('') : ''); };
export const rr = (x, y, w, h, r = 8, f = '#fff', s = '', e = 3, q = '') => { if (!s && x === 0 && y === 0 && w === 1050 && h === 1485 && pleine(f)) return fond(f); if (!s && x === 0 && w === 1050 && h > 190 && pleine(f)) return sol(y, h, f); const [a, c] = relief(f, s); return B.rr(x, y, w, h, r, a, c, e, q); };
export const ro = (x, y, r, f = '#fff', s = '', e = 3, q = '') => { const [a, c] = relief(f, s, true); return B.ro(x, y, r, a, c, e, q); };
export const ov = (x, y, a, b, f = '#fff', s = '', e = 3, q = '') => { const [g, c] = relief(f, s, true); return B.ov(x, y, a, b, g, c, e, q); };
export const p = (d, f = 'none', s = ENC, e = 4, q = '') => { const [a, c] = relief(f, s); return B.p(d, a, c, e, q); };
export const poly = (P, f = 'none', s = ENC, e = 4, q = '') => p('M' + P.map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + 'Z', f, s, e, q);
export const signe = (k, x, y, r = 18, c = B.TEINTE_SIGNE[k]) => { if (!pleine(c)) return B.signe(k, x, y, r, c); const [a, s] = relief(c, ENC, k === 0); return B.signe(k, x, y, r, a).replaceAll(`stroke="${ENC}"`, `stroke="${s}"`); };

// ─── Les dessins : les mêmes que ceux des grands, avec leurs lumières ────────
export const TAILLES = {};
/** Ceux qui se tiennent debout : une ombre douce sous leurs pieds, dès qu'ils sont assez grands. [bas du dessin, demi-largeur] en part de sa taille. */
const DEBOUT = new Set(['cow', 'pig', 'ewe', 'rabbit', 'cat', 'dog', 'house', 'deciduous-tree', 'evergreen-tree', 'cactus', 'potted-plant', 'nesting-dolls', 'rooster', 'chair', 'bed', 'turtle', 'snail', 'automobile', 'bicycle', 'fire-engine', 'kick-scooter', 'teddy-bear', 'birthday-cake', 'front-facing-baby-chick', 'top-hat', 'goose', 'tulip', 'sunflower', 'blossom']);
export const ico = (n, x, y, s, miroir = false, a = 0) => { if (!(s > 0)) return ''; TAILLES[n] = Math.max(TAILLES[n] || 0, s); const k = s / 32, pied = s >= 60 && !a && DEBOUT.has(n) ? B.ov(x, y + s * .47, s * .42, s * .062, boule('pied', [[0, '#1b1f4a', .42], [.6, '#1b1f4a', .2], [1, '#1b1f4a', 0]], .5, .5)) : ''; return pied + `<g transform="translate(${n1(x)} ${n1(y)})${a ? ` rotate(${a})` : ''} scale(${miroir ? -k : +k.toFixed(4)} ${+k.toFixed(4)}) translate(-16 -16)"><image href="file://${ICI}../../enigmes/relief/${n}.webp" width="32" height="32"/></g>`; };
/** Un dessin réduit à son ombre : lui se recolorie, il vient donc des dessins à plat. */
export const ombre = (n, x, y, s, m = false, c = '#3a3f58') => B.ico(n, x, y, s, m).replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, `$1="${c}"`);

// ─── Les décors ──────────────────────────────────────────────────────────────
export const nuage = (x, y, k = 1, c = '#fff', o = .95) => B.g(x, y, `<g opacity="${o}">` + B.p('M-70 22a24 24 0 0 1 6-46 34 34 0 0 1 62-14 28 28 0 0 1 48 12 25 25 0 0 1 20 48z', c === '#fff' ? lineaire('nuage', [[0, '#ffffff'], [.55, '#ffffff'], [1, '#cfe0f3']]) : c, '') + '</g>', k);
export const soleil = (x, y, r, c = '#ffd34d') => B.halo(x, y, r * 2.6, c, .6) + suite(12, i => { const a = rad(30 * i), u = (q, z) => `${n1(x + q * Math.cos(a + z))} ${n1(y + q * Math.sin(a + z))}`; return B.p(`M${u(r * 1.16, -.11)}L${u(r * (i % 2 ? 1.42 : 1.62), 0)}L${u(r * 1.16, .11)}Z`, '#ffc233', '#ffc233', 5); }).join('') + B.ro(x, y, r, boule('soleil', [[0, '#fff3b0'], [.55, '#ffd34d'], [1, '#f7a928']]));
/** Une colline : éclairée en haut, et quelques touffes d'herbe (jamais de fleurs : un enfant les compterait). */
export const colline = (y, amp, c, gr = 1, n = 5, bas = 1485) => { const k = c.slice(1).toLowerCase(), r = hasard(gr * 211 + 5), vert = (([a, b, d]) => b > a && b > d)(rvb(c)); return B.colline(y, amp, lineaire('h' + k, [[0, clair(c, .38)], [.12, c], [1, sombre(c, .1)]]), gr, n, bas) + (vert ? suite(26, () => touffe(r() * 1050, y + amp + 24 + r() * Math.max(40, Math.min(bas, 1300) - y - amp - 60), .7 + r() * .7, sombre(c, .22))).join('') : ''); };
const touffe = (x, y, k, c) => B.g(x, y, B.p('M-9 0Q-10 -10 -15 -15M0 0Q0 -13 1 -20M9 0Q10 -9 16 -14', 'none', c, 3.6, 'opacity=".6"'), k);
/** Un parquet : des lames qui n'ont pas toutes la même teinte, et la lumière qui baisse vers le mur. */
export const parquet = (y, c1 = '#b98a55', c2 = '#a77843') => { const h = 1485 - y, r = hasard(Math.round(y)), X = (i, u) => 525 + (i - 7) * (84 + 96 * u); return B.rr(0, y, 1050, h, 0, c1) + suite(14, i => suite(3, j => { const u = [0, .3 + r() * .12, .66 + r() * .12, 1], a = u[j], b = u[j + 1]; return B.p(`M${n1(X(i, a))} ${n1(y + h * a)}L${n1(X(i + 1, a))} ${n1(y + h * a)}L${n1(X(i + 1, b))} ${n1(y + h * b)}L${n1(X(i, b))} ${n1(y + h * b)}Z`, mele(c1, r() < .5 ? '#ffffff' : c2, r() * .34), c2, 2.4); }).join('')).join('') + B.rr(0, y, 1050, h * .4, 0, lineaire('sol', [[0, '#3b2410', .26], [1, '#3b2410', 0]])) + B.rr(0, y - 24, 1050, 26, 0, lineaire('plinthe', [[0, '#ffffff'], [1, '#d9dbe6']])) + li(0, y + 1, 1050, y + 1, sombre(c2, .35), 3); };
/** Un papier peint : ses rayures, un petit motif, et la lumière d'une fenêtre. */
export const papierPeint = (c, c2, h = 1485, pas = 70) => { const m = sombre(c2, .1), id = 'm' + c2.slice(1).toLowerCase(); def(id, `<pattern id="${id}" width="${pas * 2}" height="${pas * 1.5}" patternUnits="userSpaceOnUse">` + [[pas / 4, pas * .4], [pas * 1.25, pas * 1.15]].map(([x, y]) => suite(5, i => B.ov(x, y - 6.5, 3.6, 6, m, '', 0, `transform="rotate(${72 * i} ${x} ${y})"`)).join('') + B.ro(x, y, 3.4, '#ffffff')).join('') + '</pattern>'); return B.papierPeint(c, c2, h, pas) + B.rr(0, 0, 1050, h, 0, `url(#${id})`, '', 0, 'opacity=".55"') + B.rr(0, 0, 1050, h, 0, boule('jour', [[0, '#ffffff', .75], [.7, '#ffffff', 0], [1, '#5a4a7a', .1]], .5, .3)); };

// ─── Ce qui revient sur chaque page ──────────────────────────────────────────
/** La phrase : un ruban blanc bordé de la couleur de la page, plus grande que celle des collégiens. */
export const haut = (P) => { const x = 34, y = 24, w = 982, z = 34, q = para(x + 104, 0, w - 142, P.phrase, z, { w: 700 }), h = Math.max(q.h + 34, 84), c = P.teinte, r = Math.min(h / 2, 46);
    return B.rr(x + 3, y + 8, w, h, 42, '#1b1f4a', '', 0, 'opacity=".2"') + B.rr(x, y, w, h, 42, '#fffef9', c, 6) + B.rr(x + 9, y + 9, w - 18, h - 18, 33, 'none', clair(c, .7), 2.5) + B.ro(x + 56, y + h / 2 + 3, r - 9, sombre(c, .45), '', 0, 'opacity=".35"') + B.ro(x + 56, y + h / 2, r - 9, boule('n' + c.slice(1), [[0, clair(c, .4)], [.6, c], [1, sombre(c, .25)]]), '#fff', 4) + t(x + 56, y + h / 2, P.n, 33, '#fff', 800) + B.g(0, y + h / 2 - q.h / 2, q.s); };
/** Le cadenas, et la souris : `souris: [x, y, taille, miroir]`. Il FERME la page : c'est lui qui écrit les dégradés employés avant lui. */
export const bas = (P, o = {}) => { const [x, y, z = 46, m = false] = P.souris; const s = ico('mouse', x, y, z, m) + rouge(B.ro(x, y, z * .74, 'none', ROUGE, 5)) + coffre(P, { cote: 112, gap: 24, hm: 54, bande: '#fffdf6', ...o }), d = `<defs>${[...DEFS.values()].join('')}</defs>`; DEFS.clear(); return s + d; };
const coffre = (P, o) => { const R = [...P.reponse], c = P.teinte, z = o.cote, W = R.length * z + (R.length - 1) * o.gap, hm = o.marque ? o.hm : 0, h = z + hm + 34, w = W + 170, x = 525 - w / 2, y = 1485 - 26 - h, k = c.slice(1);
    return B.rr(x + 4, y + 9, w, h, 26, '#1b1f4a', '', 0, 'opacity=".28"') + B.rr(x, y, w, h, 24, c, '#fff', 5) + B.rr(x + 4, y + 4, w - 8, h - 8, 20, lineaire('c' + k, [[0, clair(c, .24)], [.3, c], [1, sombre(c, .3)]])) + B.rr(x + 14, y + 8, w - 28, 7, 4, '#ffffff', '', 0, 'opacity=".35"') + ico('locked-with-key', x + 64, y + h / 2, 92) + R.map((L, i) => { const X = x + 130 + i * (z + o.gap); return B.rr(X - 3, y + 14, z + 6, z + 7, 17, sombre(c, .5)) + B.rr(X, y + 17, z, z, 14, lineaire('case', [[0, '#e6e9f4'], [.14, '#ffffff'], [1, '#ffffff']]), '', 0, 'class="rep"') + rouge(t(X + z / 2, y + 17 + z / 2, L, z * .66, ROUGE, 800)) + (o.marque ? B.rr(X - 4, y + 17 + z + 6, z + 8, hm + 1, 12, o.bande) + o.marque(i, X + z / 2, y + 17 + z + hm / 2 + 4) : ''); }).join(''); };
/** Une lettre à ramasser : partout la même pastille, l'enfant sait quoi chercher. */
export const jeton = (x, y, L, r = 40, c = '#fffdf6') => B.ro(x + 1, y + r * .14, r * 1.03, '#1b1f4a', '', 0, 'opacity=".26"') + B.ro(x, y, r, boule('j' + c.slice(1), [[0, '#ffffff'], [.7, c], [1, sombre(c, .13)]]), '#4a5488', Math.max(3, r * .1)) + B.ro(x, y, r * .83, 'none', '#f2b632', Math.max(1.6, r * .055)) + t(x, y + r * .03, L, r * 1.12, ENC, 800);
