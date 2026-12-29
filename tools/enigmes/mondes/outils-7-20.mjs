// LES OUTILS DU CHAPITRE 20 DU LIVRE DE QUATRIÈME, « Programmer : variables et conditions » (pages 191 à 200).
// UN PROGRAMME S'ÉCRIT EN TOUTES LETTRES, comme on le lit dans Scratch, un bloc par ligne, ce qui est dans une pince décalé de deux espaces :
//     mettre n à 1
//     répéter 4 fois
//       ajouter 3 à n
//     si n > 10 alors
//       dire « Bravo ! »
//     sinon
//       dire n
// lis() en fait des blocs ; dessine() les DESSINE, joue() les EXÉCUTE. C'est la même donnée : verifier() fait donc tourner, au nombre près, ce que l'élève a sous les yeux.
//
// LES BLOCS reprennent le dessin du chapitre 19 de cinquième (outils-5-19) : même silhouette, même police, encre noire. Trois familles de plus : les variables (menu à petite flèche), le « si… alors… sinon » à deux bouches, les
// conditions dans un hexagone. En noir et blanc, une famille se reconnaît à sa forme : pince grise (contrôle), menu gris (variable), hexagone (condition), gélule blanche (nombre), bulle (dire).
import { large } from './outils-5-19.mjs'; import { n1, suite } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { large } from './outils-5-19.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); exige(R.length === 1, `${quoi} : ${R.length} possibles`); return R[0]; };
/** La lettre d'un nombre dans une table [[nombre, lettre], …], où il n'est qu'une fois. */
export const lettre = (T, v) => seul(T, ([n]) => n === v, `le nombre ${v}`)[1];
/** Un nombre à la française, vrai signe moins. */
export const dit = (v) => String(v).replace('-', '\u2212').replace('.', ',');

// ─── Lire un programme ───
/** Une expression écrite → un arbre. Un nombre ; « réponse » ; une variable ; (a + b), (a * b)… ; a < b, a = b, a > b ; p et q, p ou q, non p ; ? pour un trou ; [touche noisette ?] un capteur, dont la page donne la réponse (o.capte). Les opérations sont entre parenthèses, sauf la plus haute : comme les gélules, pas de priorité à deviner. */
export const lisExpr = (s) => { const T = s.replace(/\u2212/g, '-').match(/«[^»]*»|\[[^\]]*\]|\d+(?:[.,]\d+)?|[\p{L}_][\p{L}\d_]*|[-+*/<>=()?]/gu) || []; let i = 0; exige(T.length, 'expression vide');
  const at = () => { const c = T[i++]; if (c === '(') { const v = tout(); exige(T[i++] === ')', 'parenthèse : ' + s); return v; } if (c === '?') return { trou: '?' }; if (c === '-') return -at(); if (c?.[0] === '«') return { s: c.slice(1, -1).trim() }; if (c?.[0] === '[') return { q: c.slice(1, -1).trim() }; if (/^\d+[.,]\d*0$/.test(c)) return { s: c, n: +c.replace(',', '.') }; /* « 1,40 » s'écrit avec son zéro */ if (/^\d/.test(c)) return +c.replace(',', '.'); if (c === 'réponse') return { rep: 1 }; if (c === 'non') return { non: at() }; exige(/^[\p{L}_]/u.test(c || ''), 'expression illisible : ' + s); return { v: c }; };
  const op = () => { const a = at(); return /^[-+*/]$/.test(T[i] || '') ? { op: T[i++], a, b: at() } : a; }, cmp = () => { const a = op(); return /^[<>=]$/.test(T[i] || '') ? { cmp: T[i++], a, b: op() } : a; };
  const tout = () => { let a = cmp(); while (T[i] === 'et' || T[i] === 'ou') a = { log: T[i++], a, b: cmp() }; return a; }; const v = tout(); exige(i === T.length, 'expression illisible : ' + s); return v; };
/** Un programme écrit → la liste de ses blocs. */
export const lis = (texte) => { const L = texte.split('\n').filter(l => l.trim()).map(l => ({ n: l.match(/^ */)[0].length, t: l.trim() })), d0 = Math.min(...L.map(l => l.n)); let i = 0;
  const bloc = (n) => { const R = []; while (i < L.length && L[i].n === n) { const { t } = L[i]; if (t === 'sinon') break; i++; let m; const e = lisExpr;
      if (/^quand drapeau$/.test(t)) R.push({ k: 'quand' }); else if (t === 'stop tout') R.push({ k: 'stop' });
      else if (m = t.match(/^demander «(.+)»$/)) R.push({ k: 'demander', t: m[1].trim() });
      else if (m = t.match(/^mettre ([\p{L}\d_]+) à (.+)$/u)) R.push({ k: 'mettre', x: m[1], v: m[2] === '?' ? { trou: '?', hexa: false } : e(m[2]) }); /* un trou de nombre est rond, un trou de condition est pointu */ else if (m = t.match(/^ajouter (.+) à ([\p{L}\d_]+)$/u)) R.push({ k: 'ajouter', x: m[2], v: e(m[1]) });
      else if (m = t.match(/^dire (.+)$/)) R.push({ k: 'dire', v: e(m[1]) }); else if (m = t.match(/^répéter (.+) fois$/)) R.push({ k: 'repeter', v: e(m[1]), corps: bloc(n + 2) }); else if (m = t.match(/^répéter jusqu’à ce que (.+)$/)) R.push({ k: 'jusqua', c: e(m[1]), corps: bloc(n + 2) });
      else if (m = t.match(/^si (.+) alors$/)) { const b = { k: 'si', c: e(m[1]), corps: bloc(n + 2) }; if (L[i]?.n === n && L[i].t === 'sinon') { i++; b.sinon = bloc(n + 2); } R.push(b); } else exige(false, 'bloc inconnu : ' + t); } exige(i >= L.length || L[i].n < n || L[i].t === 'sinon' && L[i].n === n, 'décalage : ' + L[i]?.t); return R; };
  const R = bloc(d0); exige(i === L.length, 'programme illisible'); return R; };

// ─── L'exécuter ───
/** Fait tourner un programme. o : { rep : ce qu'on tape, dans l'ordre ; vars : les variables au départ ; sauf : les règles tordues d'un élève, pour compter ses erreurs { mettre(V, x, v), ajouter(V, x, v), cmp(s, a, b), aussi: vrai s'il fait AUSSI le sinon } }.
 *  Rend { V : les variables à la fin, dits, pas : l'état après chaque bloc [{ b, V, dits }], tours : l'état après chaque tour de boucle, tests : le résultat de chaque condition }. */
export const joue = (P, o = {}) => { P = typeof P === 'string' ? lis(P) : P; const V = { ...o.vars }, rep = [...(o.rep || [])], dits = [], pas = [], tours = [], tests = [], S = o.sauf || {}; let r = null, n = 0, fin = false; const rond = (v) => Math.round(v * 1e9) / 1e9 + 0;
  const val = (e) => { if (typeof e === 'number') return e; if (e.n !== undefined) return e.n; if (e.q) return exige(o.capte, 'un capteur sans réponse')(e.q, V); if (e.s !== undefined) return e.s; if (e.rep) { exige(r !== null, 'on n’a rien demandé'); return r; } if (e.v) { exige(e.v in V, 'variable jamais remplie : ' + e.v); return V[e.v]; } if (e.op) { const a = val(e.a), b = val(e.b); return rond(e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : a / b); }
    if (e.cmp) { const a = val(e.a), b = val(e.b); return S.cmp ? S.cmp(e.cmp, a, b) : e.cmp === '<' ? a < b : e.cmp === '>' ? a > b : a === b; } if (e.log) { const a = val(e.a), b = val(e.b); return e.log === 'et' ? a && b : a || b; } if ('non' in e) return !val(e.non); if ('trou' in e) return val(exige(o.trou, 'un trou vide')); exige(false, 'valeur inconnue'); };
  const f = (L) => { for (const b of L) { if (fin) return; exige(++n < (o.max || 5000), 'programme sans fin'); const test = () => { const t = val(b.c); tests.push(t); return t; };
      if (b.k === 'repeter') { const k = val(b.v); for (let i = 0; i < k && !fin; i++) { f(b.corps); tours.push({ ...V }); } continue; } if (b.k === 'jusqua') { while (!fin && !test()) { f(b.corps); tours.push({ ...V }); exige(++n < (o.max || 5000), 'programme sans fin'); } continue; } if (b.k === 'si') { const t = test(); if (t) f(b.corps); if ((!t || S.aussi) && b.sinon) f(b.sinon); continue; }
      if (b.k === 'demander') r = exige(rep.length, 'personne ne répond') && rep.shift(); else if (b.k === 'mettre') { const v = val(b.v); S.mettre ? S.mettre(V, b.x, v) : V[b.x] = v; } else if (b.k === 'ajouter') { exige(b.x in V, 'variable jamais remplie : ' + b.x); const v = val(b.v); S.ajouter ? S.ajouter(V, b.x, v) : V[b.x] = rond(V[b.x] + v); } else if (b.k === 'dire') dits.push(val(b.v)); else if (b.k === 'stop') fin = true;
      pas.push({ b, V: { ...V }, dits: [...dits] }); } };
  f(P); return { V, dits, pas, tours, tests }; };
/** Les blocs d'un programme, dans l'ordre de lecture, boucles ouvertes. */
export const aPlat = (P) => P.flatMap(b => [b, ...aPlat(b.corps || []), ...aPlat(b.sinon || [])]);

// ─── Le dessiner ───
/** Les couleurs des familles ; g : leur gris de photocopie. */
export const COUL = { variable: ['#ff9d6e', '#ffffff'], evenement: ['#ffd84a', '#ffffff'], controle: ['#ffc145', '#d4d4d4'], operateur: ['#83d684', '#ffffff'], capteur: ['#86d3f0', '#ededed'], apparence: ['#cdb4ff', '#ffffff'], menu: ['#ffd3bd', '#cfcfcf'] };
const FAM = { quand: 'evenement', demander: 'capteur', mettre: 'variable', ajouter: 'variable', si: 'controle', repeter: 'controle', jusqua: 'controle', stop: 'controle', dire: 'apparence' }, INK = '#16202c', POLB = 'overpass', GAP = .24, MARG = .42, HAUT = 1.56, RET = .5, PIED = .56, BARRE = 1.3;
const JET = { quand: () => ['quand', { i: 'drapeau' }, 'est cliqué'], stop: () => ['stop', { m: 'tout' }], demander: b => ['demander', { s: b.t }, 'et attendre'], mettre: b => ['mettre', { m: b.x }, 'à', b.v], ajouter: b => ['ajouter', b.v, 'à', { m: b.x }], si: b => ['si', b.c, 'alors'], repeter: b => ['répéter', b.v, 'fois'], jusqua: b => ['répéter jusqu’à ce que', b.c], dire: b => [{ i: 'bulle' }, 'dire', b.v] };
const deux = (t) => t.op || t.cmp || t.log, pointu = (t) => t && typeof t === 'object' && (t.cmp || t.log || 'non' in t || t.hexa), interieur = (t, z) => ({ a: taille(t.a, z), b: taille(t.b, z), s: (t.log ? large(t.log, z) : .5 * z) + .36 * z });
const taille = (t, z) => { if (typeof t === 'string') return { w: large(t, z), h: z }; if (typeof t === 'number') return { w: Math.max(1.5 * z, large(dit(t), z) + .8 * z), h: 1.2 * z }; if (t.q) return { w: large(t.q, z) + 1.3 * z, h: 1.32 * z }; if (t.i) return { w: (t.i === 'bulle' ? 1.02 : .96) * z, h: z }; if (t.s !== undefined) return { w: large(t.s, z) + .84 * z, h: 1.2 * z }; if (t.m) return { w: large(t.m, z) + 1.12 * z, h: 1.2 * z }; if (t.v) return { w: large(t.v, z) + .8 * z, h: 1.2 * z }; if (t.rep) return { w: large('réponse', z) + .72 * z, h: 1.2 * z };
  if ('trou' in t) return { w: (t.w || 2.6) * z, h: 1.24 * z }; if ('non' in t) { const a = taille(t.non, z); return { w: a.w + large('non', z) + 1.1 * z, h: a.h + .26 * z }; } const { a, b, s } = interieur(t, z); return { w: a.w + b.w + s + (t.op ? .44 : .96) * z, h: Math.max(a.h, b.h) + .26 * z }; };
const gelule = (K, x, y, w, h, f, e) => K.r(x, y - h / 2, w, h, f, n1(h / 2), K.o(e)), hexa = (K, x, y, w, h, f, e) => { const q = Math.min(h / 2, .5 * h); return K.p(`M${n1(x)} ${n1(y)}L${n1(x + q)} ${n1(y - h / 2)}H${n1(x + w - q)}L${n1(x + w)} ${n1(y)}L${n1(x + w - q)} ${n1(y + h / 2)}H${n1(x + q)}Z`, f, K.o(e)); };
/** Le signe d'une opération ou d'une comparaison, tracé, centré sur (x, y) : l'étoile est au milieu de la ligne, pas en exposant. */
export const signe = (K, s, x, y, z, f = K.encre) => { const r = z * .23, o = K.o(z * .115, '', f), L = (d) => K.p(d, 'none', o); if (s === '*') return suite(3, i => { const a = Math.PI / 2 + i * Math.PI / 3; return L(`M${n1(x - r * Math.cos(a))} ${n1(y - r * Math.sin(a))}L${n1(x + r * Math.cos(a))} ${n1(y + r * Math.sin(a))}`); }).join(''); if (s === '/') return L(`M${n1(x - r * .7)} ${n1(y + r * 1.4)}L${n1(x + r * .7)} ${n1(y - r * 1.4)}`);
  if (s === '<') return L(`M${n1(x + r)} ${n1(y - r * 1.1)}L${n1(x - r)} ${n1(y)}L${n1(x + r)} ${n1(y + r * 1.1)}`); if (s === '>') return L(`M${n1(x - r)} ${n1(y - r * 1.1)}L${n1(x + r)} ${n1(y)}L${n1(x - r)} ${n1(y + r * 1.1)}`); if (s === '=') return L(`M${n1(x - r)} ${n1(y - r * .55)}h${n1(2 * r)}M${n1(x - r)} ${n1(y + r * .55)}h${n1(2 * r)}`); return L(`M${n1(x - r)} ${n1(y)}H${n1(x + r)}` + (s === '+' ? `M${n1(x)} ${n1(y - r)}V${n1(y + r)}` : '')); };
/** Un jeton de bloc (nombre, variable, opération, condition…), son bord gauche en x, centré sur y. z : le corps du texte. */
export const jeton = (K, t, x, y, z) => { if (typeof t === 'object' && t.s === undefined && t.vaut !== undefined) t = t.vaut; const { w, h } = taille(t, z), nb = K.nb, ic = nb ? '#111111' : INK, T = (X, s, a) => K.t(X, y + z * .05, s, z, { F: POLB, w: 700, f: ic, a }), C = (n) => COUL[n][nb ? 1 : 0];
  if (typeof t === 'string') return T(x, t, 'start'); if (typeof t === 'number') return gelule(K, x, y, w, h, '#ffffff', z * .065) + T(x + w / 2, dit(t)); if (t.s !== undefined) return gelule(K, x, y, w, h, '#ffffff', z * .065) + T(x + w / 2, t.s);
  if (t.q) return hexa(K, x, y, w, h, C('capteur'), z * .065) + T(x + w / 2, t.q); if (t.m) { const X = x + w - .5 * z; return K.r(x, y - h / 2, w, h, t.m === 'tout' && !nb ? '#ffe3a6' : C('menu'), n1(z * .18), K.o(z * .065)) + T(x + .3 * z, t.m, 'start') + K.p(`M${n1(X - z * .2)} ${n1(y - z * .09)}h${n1(z * .4)}l${n1(-z * .2)} ${n1(z * .22)}z`, ic, K.o(z * .05, '', ic)); }
  if (t.v) return gelule(K, x, y, w, h, nb ? C('menu') : C('variable'), z * .065) + T(x + w / 2, t.v); if (t.rep) return gelule(K, x, y, w, h, C('capteur'), z * .065) + T(x + w / 2, 'réponse'); if ('trou' in t) return (t.hexa === false ? gelule : hexa)(K, x, y, w, h, '#ffffff', z * .1) + (t.trou ? T(x + w / 2, t.trou) : '');
  if (t.i === 'drapeau') { const X = x + w * .22; return K.p(`M${n1(X)} ${n1(y + z * .46)}V${n1(y - z * .46)}c${n1(z * .2)} ${n1(-z * .14)} ${n1(z * .34)} ${n1(z * .1)} ${n1(z * .62)} ${n1(-z * .02)}v${n1(z * .5)}c${n1(-z * .28)} ${n1(z * .12)} ${n1(-z * .42)} ${n1(-z * .12)} ${n1(-z * .62)} ${n1(z * .02)}`, nb ? '#fff' : '#33a852', K.o(z * .1, '', ic)); }
  if (t.i) return K.p(`M${n1(x + z * .12)} ${n1(y - z * .38)}h${n1(z * .7)}q${n1(z * .12)} 0 ${n1(z * .12)} ${n1(z * .12)}v${n1(z * .34)}q0 ${n1(z * .12)} ${n1(-z * .12)} ${n1(z * .12)}h${n1(-z * .34)}l${n1(-z * .24)} ${n1(z * .24)}v${n1(-z * .24)}h${n1(-z * .12)}q${n1(-z * .12)} 0 ${n1(-z * .12)} ${n1(-z * .12)}v${n1(-z * .34)}q0 ${n1(-z * .12)} ${n1(z * .12)} ${n1(-z * .12)}z`, '#fff', K.o(z * .08, '', ic));
  const F = (t.op ? gelule : hexa)(K, x, y, w, h, C('operateur'), z * .065); if ('non' in t) return F + T(x + .55 * z, 'non', 'start') + jeton(K, t.non, x + .7 * z + large('non', z), y, z); const { a, s } = interieur(t, z), xa = x + (t.op ? .22 : .48) * z, xs = xa + a.w + s / 2; return F + jeton(K, t.a, xa, y, z) + (t.log ? T(xs, t.log) : signe(K, t.op || t.cmp, xs, y, z, ic)) + jeton(K, t.b, xa + a.w + s, y, z); };
/** La taille d'un jeton seul : { w, h }. */
export const mesureJeton = (t, z) => taille(t, z);
const mesurer = (b, z) => { const T = JET[b.k](b), S = T.map(t => taille(t, z)), w = S.reduce((a, s) => a + s.w, 0) + GAP * z * (T.length - 1) + 2 * MARG * z, tete = Math.max(HAUT * z, ...S.map(s => s.h + .34 * z)) + (b.k === 'quand' ? .4 * z : 0), B = [b.corps, b.sinon].filter(Boolean).map(L => { const E = L.map(c => mesurer(c, z)); return { E, h: E.length ? E.reduce((a, e) => a + e.h, 0) : 1.1 * z }; }); return { w, T, S, tete, B, h: tete + B.reduce((a, m) => a + m.h, 0) + (B.length ? PIED * z + (B.length - 1) * BARRE * z : 0) }; };
/** La taille d'un programme entier : { w, h }. */
export const cadre = (P, z) => { const M = (typeof P === 'string' ? lis(P) : P).map(b => mesurer(b, z)), l = (m) => Math.max(m.w, ...m.B.flatMap(q => q.E.map(e => RET * z + l(e)))); return { w: Math.max(...M.map(l)), h: M.reduce((a, m) => a + m.h, 0) }; };
/** Dessine un programme, son coin haut gauche en (x, y), z : le corps du texte. o : { l : largeur commune des blocs simples, e : le trait, f(b, i) : une autre couleur }.
 *  Rend { svg, w, h, L : [{ b, x, y, w, h, yt : le milieu de sa ligne de texte, sinon : le milieu de sa barre « sinon » }] dans l'ordre de lecture }. */
export const dessine = (K, P, x, y, z = 36, o = {}) => { P = typeof P === 'string' ? lis(P) : P; const L = [], e = o.e || 3.4, r = n1(z * .14), a = .5 * z, W = .5 * z, s1 = .15 * z, dp = n1(.16 * z), ic = K.nb ? '#111111' : INK; let svg = '';
  const haut = `h${n1(a - r)}l${n1(s1)} ${dp}h${n1(W)}l${n1(s1)} ${-dp}`, bas = (X) => `H${n1(X + a + 2 * s1 + W)}l${n1(-s1)} ${dp}h${n1(-W)}l${n1(-s1)} ${-dp}H${n1(X + r)}`, fin = (X, Y) => `V${n1(Y - r)}q0 ${r} ${-r} ${r}${bas(X)}`;
  const pose = (b, m, X, Y) => { const f = o.f?.(b, L.length) || COUL[FAM[b.k]][K.nb ? 1 : 0], w = o.l && !m.B.length ? Math.max(m.w, o.l - (X - x)) : m.w, it = { b, x: X, y: Y, w, h: m.h, tete: m.tete }; L.push(it); let d, y0 = Y;
    if (b.k === 'quand') { const dm = .4 * z; y0 = Y + dm; d = `M${n1(X)} ${n1(y0)}c${n1(.5 * z)} ${n1(-dm * 1.32)} ${n1(2.3 * z)} ${n1(-dm * 1.32)} ${n1(3 * z)} 0H${n1(X + w - r)}q${r} 0 ${r} ${r}`; } else d = `M${n1(X)} ${n1(Y + r)}q0 ${-r} ${r} ${-r}${haut}H${n1(X + w - r)}q${r} 0 ${r} ${r}`;
    let yc = Y + m.tete; const X2 = X + RET * z; m.B.forEach((q, i) => { d += `${fin(X2, yc)}q${-r} 0 ${-r} ${r}V${n1(yc + q.h - r)}q0 ${r} ${r} ${r}${haut}H${n1(X + w - r)}q${r} 0 ${r} ${r}`; q.y = yc; yc += q.h + (i < m.B.length - 1 ? BARRE : PIED) * z; });
    svg += K.p(d + (b.k === 'stop' ? `V${n1(yc - r)}q0 ${r} ${-r} ${r}H${n1(X + r)}` : fin(X, yc)) + `q${-r} 0 ${-r} ${-r}Z`, f, K.o(e)); it.yt = (y0 + Y + m.tete) / 2; let Xt = X + MARG * z; it.T = m.T.map((t, i) => { svg += jeton(K, t, Xt, it.yt, z); const q = { t, x: Xt, y: it.yt, ...m.S[i] }; Xt += m.S[i].w + GAP * z; return q; });
    if (m.B.length > 1) { it.sinon = m.B[1].y - BARRE * z / 2; svg += K.t(X + MARG * z, it.sinon + z * .05, 'sinon', z, { F: POLB, w: 700, a: 'start', f: ic }); }
    m.B.forEach((q, i) => { let Y1 = q.y; [b.corps, b.sinon][i].forEach((c, j) => { pose(c, q.E[j], X2, Y1); Y1 += q.E[j].h; }); }); };
  let yy = y; for (const b of P) { const m = mesurer(b, z); pose(b, m, x, yy); yy += m.h; } return { svg, ...cadre(P, z), L }; };

// ─── Autour des blocs ───
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, K.nb ? o.nb || '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? o.nb === '#111111' ? '#ffffff' : '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** Un texte du corrigé, avec son liseré blanc. */
export const note = (K, x, y, s, z = 40, o = {}) => K.corr(K.t(x, y, s, z, { w: 700, f: K.nb ? '#111111' : K.ROUGE, halo: '#ffffff', ...o }));
/** Le tracé d'une boîte aux coins ronds. */
export const boite = (x, y, w, h, r = 12) => `M${n1(x + r)} ${n1(y)}h${n1(w - 2 * r)}q${r} 0 ${r} ${r}v${n1(h - 2 * r)}q0 ${r} ${-r} ${r}h${n1(2 * r - w)}q${-r} 0 ${-r} ${-r}v${n1(2 * r - h)}q0 ${-r} ${r} ${-r}Z`;
/** L'étoile de Scratch traduite : un petit mot « * veut dire × ». (x, y) : son centre. */
export const legende = (K, x, y, s, z = 36, o = {}) => { const [a, b] = { '*': ['*', '×'], '/': ['/', ':'] }[s], w = 7.5 * z, h = 1.7 * z; return K.g(x, y, (o.fond ?? K.r(-w / 2, -h / 2, w, h, K.nb ? '#ffffff' : o.f || '#ffe58a', 6, K.o(3.4))) + signe(K, a, -2.95 * z, 0, z * 1.15) + K.t(-.08 * z, z * .04, 'veut dire', z, { F: POLB, w: 700 }) + K.t(2.9 * z, z * (b === ':' ? -.02 : .06), b, z * 1.35, { F: POLB, w: 700 }), 1, o.a ?? -2); };
