// LES OUTILS DU CHAPITRE 19 DE LA CINQUIÈME, « Programmer » (pages 181 à 190) : un programme est une donnée, qu'on DESSINE (blocs) et qu'on EXÉCUTE (joue).
// C'est la même liste qui sert aux deux : verifier() fait donc tourner ce que l'élève a sous les yeux, au nombre près.
//
// LES BLOCS ont la silhouette et la famille de couleur de Scratch, écrits comme dans sa version française. L'encre y est noire, pas blanche (c'est son réglage « contraste élevé ») : blanc sur
// bleu clair ne se lit plus une fois réduit et photocopié. En noir et blanc une famille se reconnaît à sa forme : chapeau, pince grise qui enveloppe, pièce blanche, gélule grise à gélules
// (opérateur), « réponse » dans la sienne, et une petite bulle devant « dire ».
import { alea, n1, suite } from './kit.mjs';
export { alea, n1, suite }; export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** Les aplats d'une page. En couleurs : la forme, avec ou sans trait (o.trait) ; sur la photocopie : blanche (ou le gris donné), toujours cernée d'encre. (Repris du chapitre 5.)
 *  F un tracé, R un rond, V un ovale, Q un rectangle, T un tube (un trait épais, cerné), L un trait à l'encre, D ce qui ne paraît qu'en couleurs. */
export const aplats = (K, o = {}) => { const nb = K.nb, t = (e) => nb ? K.o(e ?? o.nb ?? 3.4) : o.trait ? K.o(e ?? o.trait) : e ? K.o(e) : RIEN, f = (c, g) => nb ? g : c;
  return { F: (d, c, g = '#ffffff', e) => K.p(d, f(c, g), t(e)), R: (x, y, r, c, g = '#ffffff', e) => K.ro(x, y, r, f(c, g), t(e)), V: (x, y, a, b, c, g = '#ffffff', e) => K.ov(x, y, a, b, f(c, g), t(e)), Q: (x, y, w, h, c, rx = 0, g = '#ffffff', e) => K.r(x, y, w, h, f(c, g), rx, t(e)),
    T: (d, e, c, g = '#ffffff') => (nb || o.trait ? K.p(d, 'none', K.o(e + 2 * (nb ? o.nb ?? 3.4 : o.trait))) : '') + K.p(d, 'none', K.o(e, '', f(c, g))), L: (d, e = 4, c = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(e, q, f(c, g))), D: (s) => nb ? '' : s }; };
/** Une étoile à n branches ; k : le creux ; a : la rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const t = a * Math.PI / 180 + i * Math.PI / n, R = i % 2 ? r * k : r; return `${n1(x + R * Math.cos(t))} ${n1(y + R * Math.sin(t))}`; }).join('L') + 'Z';
/** Une ligne brisée. */
export const ligne = (P, ferme = false) => 'M' + P.map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + (ferme ? 'Z' : '');
/** Un œil : le blanc, la pupille qui regarde vers (u, v), l'éclat ; o.p : couleur de la paupière, o.k : ce qu'elle cache (0 rien, .5 la moitié). */
export const oeil = (K, x, y, r = 16, u = 0, v = 0, o = {}) => K.ro(x, y, r, o.b || '#fff', K.o(o.e ?? 3.4)) + K.ro(x + u * r * .4, y + v * r * .4, r * (o.q || .5), o.f || K.encre, RIEN) + K.ro(x + u * r * .4 - r * .16, y + v * r * .4 - r * .2, r * .16, '#fff', RIEN) + (o.k ? K.p(`M${n1(x - r)} ${n1(y)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}Q${n1(x)} ${n1(y - r + 2 * r * o.k)} ${n1(x - r)} ${n1(y)}Z`, K.nb ? '#e2e2e2' : o.p, K.o(o.e ?? 3.4)) : '');

// ─── Écrire un programme ───
/** Un trou dans un bloc : ce que l'élève doit trouver. t : ce qu'on y lit (« ? », « A »…), vaut : la réponse. */
export const trou = (vaut, t = '?') => ({ trou: t, vaut });
/** Une opération (bloc vert) ; « réponse » (bloc bleu ciel). */
export const op = (a, s, b) => ({ op: s, a, b }), REP = { rep: 1 };
export const quand = () => ({ k: 'quand' }), avancer = (v) => ({ k: 'avancer', v }), droite = (v = 90) => ({ k: 'droite', v }), gauche = (v = 90) => ({ k: 'gauche', v }), aller = (x, y) => ({ k: 'aller', x, y }), ajX = (v) => ({ k: 'ajx', v }), ajY = (v) => ({ k: 'ajy', v }), orienter = (v) => ({ k: 'orienter', v }), repeter = (v, ...corps) => ({ k: 'repeter', v, corps }), demander = (t) => ({ k: 'demander', t }), dire = (v) => ({ k: 'dire', v });
const FAM = { quand: 'evenement', repeter: 'controle', demander: 'capteur', dire: 'apparence' };
const nombre = (v) => String(v).replace('-', '\u2212').replace('.', ',');
const MOTS = { quand: () => ['quand', { i: 'drapeau' }, 'est cliqué'], avancer: b => ['avancer de', b.v, 'pas'], droite: b => ['tourner', { i: 'droite' }, 'de', b.v, 'degrés'], gauche: b => ['tourner', { i: 'gauche' }, 'de', b.v, 'degrés'], aller: b => ['aller à x:', b.x, 'y:', b.y], ajx: b => ['ajouter', b.v, 'à x'], ajy: b => ['ajouter', b.v, 'à y'], orienter: b => ['s’orienter à', b.v], repeter: b => ['répéter', b.v, 'fois'], demander: b => ['demander', { s: b.t }, 'et attendre'], dire: b => [{ i: 'bulle' }, 'dire', typeof b.v === 'string' ? { s: b.v } : b.v] };

// ─── L'exécuter ───
/** La valeur d'une entrée : un nombre, un trou, « réponse », une opération. */
export const vaut = (v, rep) => typeof v === 'number' ? v : v.rep ? rep : v.op ? ({ '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b })[v.op](vaut(v.a, rep), vaut(v.b, rep)) : 'trou' in v ? v.vaut : (() => { throw new Error('valeur inconnue'); })();
/** Fait tourner un programme. Comme dans Scratch : 90 regarde à droite, 0 en haut, on tourne à droite en ajoutant, y monte. o : { x, y, d, rep : ce qu'on a tapé }. Rend { x, y, d, seg : chaque avancée [x, y, X, Y], pas : l'état après chaque bloc, dits }. */
export const joue = (P, o = {}) => { const e = { x: o.x || 0, y: o.y || 0, d: o.d ?? 90 }, seg = [], pas = [], dits = [], r = (v) => Math.round(v * 1e6) / 1e6 + 0; let n = 0;
  const f = (L) => { for (const b of L) { if (++n > 5000) throw new Error('programme sans fin'); const v = b.v === undefined || typeof b.v === 'string' ? b.v : vaut(b.v, o.rep), a = [e.x, e.y];
    if (b.k === 'repeter') { for (let i = 0; i < v; i++) f(b.corps); continue; }
    if (b.k === 'avancer') { e.x = r(e.x + v * Math.sin(e.d * Math.PI / 180)); e.y = r(e.y + v * Math.cos(e.d * Math.PI / 180)); } else if (b.k === 'droite') e.d += v; else if (b.k === 'gauche') e.d -= v; else if (b.k === 'orienter') e.d = v; else if (b.k === 'aller') { e.x = vaut(b.x); e.y = vaut(b.y); } else if (b.k === 'ajx') e.x = r(e.x + v); else if (b.k === 'ajy') e.y = r(e.y + v); else if (b.k === 'dire') dits.push({ v, x: e.x, y: e.y });
    if (e.x !== a[0] || e.y !== a[1]) seg.push([...a, e.x, e.y]); pas.push({ k: b.k, b, x: e.x, y: e.y, d: ((e.d % 360) + 360) % 360 }); } };
  f(P); return { ...e, d: ((e.d % 360) + 360) % 360, seg, pas, dits }; };
/** Les blocs d'un programme, dans l'ordre de lecture, boucles ouvertes. */
export const aPlat = (P) => P.flatMap(b => b.corps ? [b, ...aPlat(b.corps)] : [b]);
/** La figure tracée, à sa place et à sa taille : l'ensemble de ses petits segments d'une unité de longueur u, sans ordre ni sens. Repasser sur un trait n'ajoute rien. */
export const trace = (seg, u = 1) => { const S = new Set(); for (const [x, y, X, Y] of seg) { const n = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / u)), P = (i) => `${(x + (X - x) * i / n).toFixed(2)};${(y + (Y - y) * i / n).toFixed(2)}`.replace(/-0\.00/g, '0.00'); for (let i = 0; i < n; i++) S.add([P(i), P(i + 1)].sort().join('|')); } return [...S].sort().join(' '); };

// ─── Le dessiner ───
/** Les couleurs des familles ; g : leur gris de photocopie. */
export const COUL = { mouvement: ['#86b9ff', '#ffffff'], evenement: ['#ffd23f', '#ffffff'], controle: ['#ffb13d', '#d6d6d6'], operateur: ['#7ed37f', '#dcdcdc'], capteur: ['#83d3f2', '#e9e9e9'], apparence: ['#cbb2ff', '#ffffff'] };
export const POLB = 'overpass', LARG = Object.fromEntries(Object.entries({ 24: ':.', 25: ' ’,\u00a0', 28: 'ij', 29: 'l', 30: 'I!', 36: 'f', 37: '()', 39: 't', 40: '1', 41: '-', 42: 'r', 49: 's', 51: '?', 54: 'czç7', 55: '*', 56: 'aekvéèàêJ«»', 57: 'oyFL', 58: 'bdgpqx', 59: 'hnuù', 60: 'T3', 61: 'S2569', 62: 'E', 63: '8', 64: 'CPZ4+\u2212×', 66: '0', 68: 'GVXY', 69: 'BR', 71: 'DKU', 72: 'AHNOQ', 75: 'w', 81: 'M', 85: 'W', 88: 'm' }).flatMap(([w, s]) => [...s].map(c => [c, w / 100])));
/** La largeur d'un texte de bloc (Overpass gras), sans navigateur. */
export const large = (s, z) => [...String(s)].reduce((a, c) => a + (LARG[c] ?? .6), 0) * z;
const taille = (t, z) => { if (typeof t === 'string') return { w: large(t, z), h: z }; if (typeof t === 'number') return { w: Math.max(1.5 * z, large(nombre(t), z) + .8 * z), h: 1.2 * z }; if (t.i) return { w: (t.i === 'bulle' ? 1.02 : t.i === 'drapeau' ? .96 : 1.16) * z, h: z }; if (t.s !== undefined) return { w: large(t.s, z) + .9 * z, h: 1.2 * z }; if (t.rep) return { w: large('réponse', z) + .8 * z, h: 1.24 * z }; if ('trou' in t) return { w: (t.w || 1.75) * z, h: 1.22 * z }; const a = taille(t.a, z), b = taille(t.b, z); return { w: a.w + b.w + 1.42 * z, h: Math.max(a.h, b.h) + .3 * z }; };
const gelule = (K, x, y, w, h, f, e = 3, q = '') => K.r(x, y - h / 2, w, h, f, n1(h / 2), K.o(e, q));
/** Un jeton de bloc, son bord gauche en x, centré sur y. */
export const jeton = (K, t, x, y, z, p = 0) => { const { w, h } = taille(t, z), T = (X, s, k = 1) => K.t(X, y + z * .05, s, z * k, { F: POLB, w: 700, f: K.nb ? '#111' : '#16202c' }), nb = K.nb, ic = K.nb ? '#111' : '#16202c';
  if (typeof t === 'string') return K.t(x, y + z * .05, t, z, { F: POLB, w: 700, a: 'start', f: ic });
  if (typeof t === 'number') return gelule(K, x, y, w, h, '#fff', z * .06) + T(x + w / 2, nombre(t));
  if (t.s !== undefined) return gelule(K, x, y, w, h, '#fff', z * .06) + T(x + w / 2, t.s);
  if (t.rep) return gelule(K, x, y, w, h, COUL.capteur[nb ? 1 : 0], z * .075) + T(x + w / 2, 'réponse');
  if ('trou' in t) return gelule(K, x, y, w, h, '#fff', z * .1) + (t.trou ? T(x + w / 2, t.trou, 1) : '');
  if (t.i === 'drapeau') { const X = x + w * .22; return K.p(`M${n1(X)} ${n1(y + z * .46)}V${n1(y - z * .46)}c${n1(z * .2)} ${n1(-z * .14)} ${n1(z * .34)} ${n1(z * .1)} ${n1(z * .62)} ${n1(-z * .02)}v${n1(z * .5)}c${n1(-z * .28)} ${n1(z * .12)} ${n1(-z * .42)} ${n1(-z * .12)} ${n1(-z * .62)} ${n1(z * .02)}`, nb ? '#fff' : '#33a852', K.o(z * .1, '', ic)); }
  if (t.i === 'bulle') return K.p(`M${n1(x + z * .12)} ${n1(y - z * .38)}h${n1(z * .7)}q${n1(z * .12)} 0 ${n1(z * .12)} ${n1(z * .12)}v${n1(z * .34)}q0 ${n1(z * .12)} ${n1(-z * .12)} ${n1(z * .12)}h${n1(-z * .34)}l${n1(-z * .24)} ${n1(z * .24)}v${n1(-z * .24)}h${n1(-z * .12)}q${n1(-z * .12)} 0 ${n1(-z * .12)} ${n1(-z * .12)}v${n1(-z * .34)}q0 ${n1(-z * .12)} ${n1(z * .12)} ${n1(-z * .12)}z`, '#fff', K.o(z * .08, '', ic));
  if (t.i) return tourne(K, x + w / 2 + (t.i === 'droite' ? -.1 : .1) * z, y, z * .36, t.i === 'droite', z * .125, ic);
  const a = taille(t.a, z), xa = x + .3 * z, xs = xa + a.w + .41 * z; return gelule(K, x, y, w, h, nb ? ['#dcdcdc', '#ffffff'][p % 2] : COUL.operateur[0], z * .075) + jeton(K, t.a, xa, y, z, p + 1) + signe(K, t.op, xs, y, z, ic) + jeton(K, t.b, xa + a.w + .82 * z, y, z, p + 1); };
/** Le signe d'une opération, tracé : l'étoile de la multiplication est au milieu de la ligne, pas en exposant. */
const signe = (K, s, x, y, z, f) => { const r = z * .24, o = K.o(z * .11, '', f); return s === '*' ? suite(3, i => { const a = Math.PI / 2 + i * Math.PI / 3; return K.p(`M${n1(x - r * Math.cos(a))} ${n1(y - r * Math.sin(a))}L${n1(x + r * Math.cos(a))} ${n1(y + r * Math.sin(a))}`, 'none', o); }).join('') : K.p(`M${n1(x - r)} ${n1(y)}H${n1(x + r)}` + (s === '+' ? `M${n1(x)} ${n1(y - r)}V${n1(y + r)}` : ''), 'none', o); };
export const etoileFois = (K, x, y, z, f = K.encre) => signe(K, '*', x, y, z, f);
/** La flèche qui tourne, à droite (sens des aiguilles) ou à gauche : trois quarts de cercle ouverts en bas, la pointe au bout. */
export const tourne = (K, x, y, r, adroite = true, e = 4, f = K.encre) => { const m = adroite ? 1 : -1, P = (a, k = 1) => [x + m * r * k * Math.cos(a), y + r * k * Math.sin(a)], [ax, ay] = P(Math.PI * .72), [bx, by] = P(Math.PI * 1.98), q = r * .62; return K.p(`M${n1(ax)} ${n1(ay)}A${n1(r)} ${n1(r)} 0 1 ${adroite ? 1 : 0} ${n1(bx)} ${n1(by)}`, 'none', K.o(e, '', f)) + K.p(`M${n1(bx - q * .95)} ${n1(by - q * .1)}h${n1(q * 1.9)}l${n1(-q * .95)} ${n1(q * 1.05)}z`, f, K.o(e * .5, '', f)); };
const GAP = .24, MARG = .46, HAUT = 1.56;
/** La taille d'un bloc : { w, h, tete, bouche, E: les enfants mesurés }. */
export const mesurer = (b, z) => { const T = MOTS[b.k](b), S = T.map(t => taille(t, z)), w = S.reduce((a, s) => a + s.w, 0) + GAP * z * (T.length - 1) + 2 * MARG * z, tete = Math.max(HAUT * z, ...S.map(s => s.h + .34 * z)); if (!b.corps) return { w, h: tete + (b.k === 'quand' ? .4 * z : 0), tete, T, S }; const E = b.corps.map(c => mesurer(c, z)), bouche = E.reduce((a, e) => a + e.h, 0); return { w: Math.max(w, 0), h: tete + bouche + .66 * z, tete, bouche, E, T, S }; };
const RET = .5;
/** La taille d'un programme entier. */
export const cadre = (P, z) => { const M = P.map(b => mesurer(b, z)), l = (m) => Math.max(m.w, ...(m.E || []).map(e => RET * z + l(e))); return { w: Math.max(...M.map(l)), h: M.reduce((a, m) => a + m.h, 0) }; };
/** Dessine un programme, son coin haut gauche en (x, y), z : le corps du texte. o : { l: largeur commune des blocs, sinon chacun la sienne ; e: le trait ; f(b, i): une autre couleur }. Rend { svg, w, h, L: [{ b, x, y, w, h }] dans l'ordre de lecture }. */
export const programme = (K, P, x, y, z = 36, o = {}) => { const L = [], e = o.e || 3.4, r = n1(z * .14), a = .5 * z, W = .52 * z, s1 = .16 * z, dp = n1(.17 * z), nn = n1; let svg = '';
  const haut = `h${nn(a - r)}l${nn(s1)} ${dp}h${nn(W)}l${nn(s1)} ${-dp}`, bas = (X, Y) => `H${nn(X + a + 2 * s1 + W)}l${nn(-s1)} ${dp}h${nn(-W)}l${nn(-s1)} ${-dp}H${nn(X + r)}`;
  const pose = (b, m, X, Y) => { const f = o.f?.(b, L.length) || COUL[FAM[b.k] || 'mouvement'][K.nb ? 1 : 0], w = o.l && !b.corps ? Math.max(m.w, o.l - (X - x)) : m.w, it = { b, x: X, y: Y, w, h: m.h, tete: m.tete, m }; L.push(it); let d, y0 = Y;
    if (b.k === 'quand') { const dm = .4 * z; y0 = Y + dm; d = `M${nn(X)} ${nn(y0)}c${nn(.5 * z)} ${nn(-dm * 1.32)} ${nn(2.3 * z)} ${nn(-dm * 1.32)} ${nn(3 * z)} 0H${nn(X + w - r)}q${r} 0 ${r} ${r}V${nn(Y + m.h - r)}q0 ${r} ${-r} ${r}${bas(X, Y + m.h)}q${-r} 0 ${-r} ${-r}Z`; }
    else { d = `M${nn(X)} ${nn(Y + r)}q0 ${-r} ${r} ${-r}${haut}H${nn(X + w - r)}q${r} 0 ${r} ${r}`; if (!b.corps) d += `V${nn(Y + m.h - r)}q0 ${r} ${-r} ${r}${bas(X, Y + m.h)}q${-r} 0 ${-r} ${-r}Z`; else { const X2 = X + RET * z, Yb = Y + m.tete + m.bouche; d += `V${nn(Y + m.tete - r)}q0 ${r} ${-r} ${r}${bas(X2, Y + m.tete)}q${-r} 0 ${-r} ${r}V${nn(Yb - r)}q0 ${r} ${r} ${r}${haut}H${nn(X + w - r)}q${r} 0 ${r} ${r}V${nn(Y + m.h - r)}q0 ${r} ${-r} ${r}${bas(X, Y + m.h)}q${-r} 0 ${-r} ${-r}Z`; } }
    svg += K.p(d, f, K.o(e)); let Xt = X + MARG * z; const yt = y0 + m.tete / 2; it.yt = yt; it.T = []; m.T.forEach((t, i) => { svg += jeton(K, t, Xt, yt, z); it.T.push({ t, x: Xt, y: yt, ...m.S[i] }); if (t && typeof t === 'object' && 'trou' in t) it.trou = { x: Xt + m.S[i].w / 2, y: yt, ...m.S[i], vaut: t.vaut }; Xt += m.S[i].w + GAP * z; });
    if (b.corps) { let yc = Y + m.tete; b.corps.forEach((c, i) => { pose(c, m.E[i], X + RET * z, yc); yc += m.E[i].h; }); } };
  let yy = y; for (const b of P) { const m = mesurer(b, z); pose(b, m, x, yy); yy += m.h; } return { svg, ...cadre(P, z), L }; };
