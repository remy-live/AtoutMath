// LE FIL DE L'ARAIGNÉE — une malle de 12, 9 et 8 dm. Diagonale du fond : 15 ; diagonale de la malle : 17 (un second triangle rectangle, posé debout). Puis trois chemins de B à H sur deux faces, qu'on DÉPLIE pour voir un seul triangle rectangle : √433, √505, √481.
// Le grand piège : 8² + 9² + 12² au lieu de (8 + 9)² + 12², qui redonne 17 ; et choisir le chemin qui « a l'air » court. Toutes les suites faites avec ces erreurs ont été passées au dictionnaire : le premier autre mot en demande trois.
// Unicité : verifier() mesure les trois patrons SUR LE DESSIN (angles droits, proportions), calcule les longueurs exactes, prend la plus petite et l'arrondit par ses carrés (20,5² < 433 < 21²).
import { RAC, RIEN, aLEchelle, carreDe, chemin, code, crayon, dist, droit, exige, hypotenuse, mil, n1, oval, pastille, radical, seul, signes, titre } from '../outils-7-12.mjs';
const LO = 12, LA = 9, HA = 8;
// La malle en perspective : l'unité, le coin B, et le fuyant.
const S = 25, B0 = [104, 700], FX = 9.4, FY = 9.2, V = (x, y, z) => [B0[0] + x * S + y * FX, B0[1] - z * S - y * FY];
// Les trois patrons : [face du bas ou de gauche, l'autre], chacune [largeur, hauteur, nom, teinte] ; posés l'un sur l'autre ou côte à côte.
const Q = 14, PATRONS = [
  { x: 106, y: 1006, F: [[LO, HA, 'devant', 'devant'], [LO, LA, 'dessus', 'dessus']], haut: true },
  { x: 334, y: 1006, F: [[LO, HA, 'devant', 'devant'], [LA, HA, 'droite', 'cote']] },
  { x: 687, y: 1006, F: [[HA, LA, 'gauche', 'cote'], [LO, LA, 'dessus', 'dessus']] }];
const dims = ({ F, haut }) => haut ? [F[0][0], F[0][1] + F[1][1]] : [F[0][0] + F[1][0], F[0][1]], coins = (p) => { const [w, h] = dims(p); return { B: [p.x, p.y], K: [p.x + w * Q, p.y], H: [p.x + w * Q, p.y - h * Q] }; };
const TABLE = [['15', 'G'], ['17', 'R'], ['20', 'B'], ['21', 'N'], ['22', 'O'], ['23', 'L'], ['29', 'H'], ['√145', 'F'], ['√208', 'M'], ['√433', 'A'], ['√481', 'I'], ['√505', 'D']];
const ecrit = (l) => typeof l === 'object' ? '√' + l.r : String(l), arrondi = (l) => { const k = Math.floor(Math.sqrt(carreDe(l))); return 4 * carreDe(l) > (2 * k + 1) ** 2 ? k + 1 : k; };
const longueurs = () => { const bc = hypotenuse(LO, LA), bh = hypotenuse(bc, HA), T = PATRONS.map(p => { const [w, h] = dims(p), { B, K, H } = coins(p), l = hypotenuse(w, h); exige(droit(B, K, H), 'un patron'); aLEchelle([[B, K, w], [K, H, h], [B, H, l]], 'un patron'); return l; }), court = T.reduce((a, b) => carreDe(b) < carreDe(a) ? b : a); exige(T.filter(t => carreDe(t) === carreDe(court)).length === 1, 'un seul plus court'); return [bc, bh, ...T, arrondi(court)]; };
export default { nom: 'Le fil de l’araignée', reponse: 'GRADIN', dur: 3, maths: ['Pythagore dans l’espace : diagonale d’un pavé droit, plus court chemin sur un patron'], mecanisme: 'deux fils dedans, trois chemins dehors', monde: 'un grenier sous une ampoule, une vieille malle et une araignée en chaussettes qui fait de la géométrie', source: '4e, chapitre 12',
  police: 'jost', polices: ['griffy'], C: { encre: '#22142f', nuit: '#3a2450', nuit2: '#2f1c43', poutre: '#54366b', lueur: '#ffdf8a', creme: '#fff5e2', papier: '#f3ead9', devant: '#f0a95c', dessus: '#ffd98a', cote: '#dc8a57', corail: '#ff6f61', menthe: '#7ed6c1', corr: '#c40f45' }, NB: { nuit: '#ffffff', nuit2: '#ffffff', poutre: '#ffffff', lueur: '#ffffff', creme: '#ffffff', papier: '#ffffff', devant: '#ffffff', dessus: '#ffffff', cote: '#e2e2e2', corail: '#dddddd', menthe: '#eeeeee' },
  consigne: 'Cette malle est un pavé droit. Les traits <b>1</b> et <b>2</b> sont des fils tendus à l’intérieur ; <b>3</b>, <b>4</b> et <b>5</b>, des chemins de B à H sur deux faces, qu’on a dépliées. Calcule leurs longueurs, en dm, lis l’ardoise, puis écris les six lettres des étiquettes.', pouce: 'Pour le fil 2, sers-toi du fil 1. Pour les chemins : quels sont les côtés du grand rectangle ?',
  verifier: () => longueurs().map((l, i) => seul(TABLE, ([t]) => t === ecrit(l), 'longueur ' + (i + 1))[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, GR = 'griffy', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.4), CL = nb ? '#111' : c('creme'), R = longueurs();
    let s = K.fond(c('nuit')) + C(Array.from({ length: 9 }, (_, i) => K.p(`M${-30 + i * 138} -40V1620`, 'none', K.o(4, 'opacity=".55"', c('nuit2')))).join('') + K.ro(300, 560, 360, c('lueur'), `${RIEN} opacity=".07"`) + K.ro(300, 560, 270, c('lueur'), `${RIEN} opacity=".08"`));
    s += titre(K, 68, 97, 'Le fil de l’araignée', 82, { F: GR, a: 'start', w: 400, f: c('lueur'), bord: E, be: 13, ombre: E, dx: 4, dy: 6 });
    // L'ampoule qui porte le numéro.
    s += C(K.ro(916, 96, 82, c('lueur'), `${RIEN} opacity=".16"`)) + K.p('M916 -40V34', 'none', K.o(6, '', nb ? '#111' : E)) + F('M898 30H934V58H898Z', '#b9a7c9', '#dddddd') + F('M916 52C946 52 964 74 964 100C964 130 942 148 916 148S868 130 868 100C868 74 886 52 916 52Z', c('lueur')) + K.t(916, 103, K.n, 42, { w: 800 });
    s += K.consigne(66, 154, 690, 236, { z: 34, w: 500, lh: 1.14, f: CL });
    s += signes(K, 876, 196, 40, (p) => K.p('M-16 -9L-7 -3M-17 2H-8M-15 12L-7 6M16 -9L7 -3M17 2H8M15 12L7 6', 'none', K.o(3, '', nb ? '#111' : c('lueur'))) + K.ro(0, 1, 9, p ? (nb ? '#111' : c('lueur')) : nb ? '#fff' : c('nuit'), K.o(3, '', nb ? '#111' : c('lueur'))));
    s += malle() + araignee(796, 462);
    // ── Le papier des patrons. ──
    s += F('M52 758L60 746H990L1000 758V1052H52Z', c('papier'), '#ffffff') + K.t(334, 790, 'Les chemins sur deux faces, mises à plat', 32, { a: 'start', w: 500 }) + PATRONS.map(patron).join('');
    // ── La table des longueurs. ──
    s += TABLE.map(([t, l], i) => { const x = 66 + (i % 6) * 153.6, y = 1066 + Math.floor(i / 6) * 70; return F(`M${x + 11} ${y}H${x + 144}Q${x + 150} ${y} ${x + 150} ${y + 6}V${y + 58}Q${x + 150} ${y + 64} ${x + 144} ${y + 64}H${x + 11}L${x} ${y + 53}V${y + 11}Z`, c('creme'), '#ffffff', 4) + (t[0] === '√' ? radical(K, x + 54, y + 33, t.slice(1), 33, { w: 600 }).svg : K.t(x + 52, y + 34, t, 40, { w: 600 })) + pastille(K, x + 123, y + 32, l, 22, { f: c('menthe'), z: 33, w: 700, e: 3.4 }); }).join('') + [0, 1].map(pas => R.map((r, g) => { const i = TABLE.findIndex(([t]) => t === ecrit(r)), x = 66 + (i % 6) * 153.6, y = 1066 + Math.floor(i / 6) * 70; return K.corr(pas ? pastille(K, x + 87, y + (i < 6 ? -2 : -5), g + 1, 18, { f: K.ROUGE, t: '#ffffff', z: 28, w: 700, e: 3 }) : K.r(x, y, 150, 64, 'none', 10, K.o(7, '', nb ? '#555' : K.ROUGE))); }).join('')).join('');
    // ── Le brouillon, les cases. ──
    s += Fq(66, 1226, 340, 252, c('creme'), 12, '#ffffff', 4) + K.t(86, 1252, 'brouillon', 36, { a: 'start', w: 500, f: nb ? '#555' : '#7a6a80' });
    s += K.cases(1346, { cote: 80, jeu: 13, x: 710, z: 62, rx: 10, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 10, K.o(5, '', nb ? '#111' : c('lueur'))) + pastille(K, x + q / 2, y - 36, i + 1, 24.5, { f: c('lueur'), z: 34, w: 700 }) });
    return s + K.pied({ w: 500, z: 20, f: CL });
    /** La malle, vue de trois quarts : ses arêtes, ses deux fils, ses mesures. */
    function malle() { const P = [V(0, 0, 0), V(LO, 0, 0), V(LO, LA, 0), V(0, LA, 0), V(0, 0, HA), V(LO, 0, HA), V(LO, LA, HA), V(0, LA, HA)], [B, U, Ck, W, Bh, Uh, Hh, Wh] = P, tr = K.o(5); let g = '';
      g += C(K.ov(300, 706, 250, 22, E, `${RIEN} opacity=".35"`));
      g += K.p(chemin([W, Ck, Hh, Wh]), nb ? '#ffffff' : '#b9764a', K.o(3)) + K.p(chemin([B, U, Ck, W]), nb ? '#e6e6e6' : '#8f5536', K.o(3)) + K.p(chemin([B, W, Wh, Bh]), nb ? '#ffffff' : '#a9683f', K.o(3));
      g += K.p(chemin([W, B], '') + chemin([W, Ck], '') + chemin([W, Wh], ''), 'none', K.o(4, 'stroke-dasharray="12 9"')) + K.p(chemin([B, U, Ck, Hh, Wh, Bh]) + chemin([Bh, Uh, Hh], '') + chemin([U, Uh], ''), 'none', K.o(6));
      // La serrure, sur l'arête du devant.
      g += K.g(Bh[0] + 126, Bh[1], F('M-20 -10H20V24Q20 32 0 38Q-20 32 -20 24Z', c('lueur')) + K.ro(0, 8, 5, E, RIEN) + K.p('M0 10V22', 'none', K.o(5)));
      // Les fils : 1 sur le fond, 2 en travers ; puis la hauteur [CH], déjà tracée.
      const fil = (a, b, f) => K.p(chemin([a, b], ''), 'none', K.o(10, '', E)) + K.p(chemin([a, b], ''), 'none', K.o(4.6, '', nb ? '#ffffff' : f)); g += fil(B, Ck, '#ffffff') + fil(B, Hh, c('lueur'));
      const u1 = mil(U, B, .075), u2 = mil(U, Ck, .24), u3 = [u1[0] + u2[0] - U[0], u1[1] + u2[1] - U[1]], w = mil(Ck, B, .062), z = mil(Ck, Hh, .11); g += K.p(chemin([u1, u3, u2], ''), 'none', K.o(4, '', nb ? '#111' : c('creme'))) + K.p(chemin([w, [w[0], w[1] + z[1] - Ck[1]], z], ''), 'none', K.o(4, '', nb ? '#111' : c('creme')));
      g += pastille(K, ...mil(B, Ck, .56), 1, 24.5, { f: c('lueur'), z: 34, w: 700 }) + pastille(K, ...mil(B, Hh, .5), 2, 24.5, { f: c('lueur'), z: 34, w: 700 });
      g += [[B, 'B', -23, 8], [Ck, 'C', 30, 8], [Hh, 'H', 28, -10]].map(([p, n, dx, dy]) => K.ro(...p, 8, c('lueur'), K.o(4)) + K.t(p[0] + dx, p[1] + dy, n, 40, { w: 700, f: CL })).join('');
      return g + K.t((B[0] + U[0]) / 2, B[1] + 25, '12 dm', 34, { w: 600, f: CL }) + K.t((U[0] + Ck[0]) / 2 + 16, (U[1] + Ck[1]) / 2 + 24, '9 dm', 34, { a: 'start', w: 600, f: CL }) + K.t(Ck[0] + 16, (Ck[1] + Hh[1]) / 2, '8 dm', 34, { a: 'start', w: 600, f: CL }); }
    /** Un patron de deux faces, à plat, et le chemin tout droit. */
    function patron(p, i) { const { B, K: X, H } = coins(p), [w, h] = dims(p), [a, b] = p.F; let g = '', x = p.x, y = p.y; const cotes = [];
      for (const [fw, fh, n, f] of p.F) { g += K.r(x, y - fh * Q, fw * Q, fh * Q, c(f), 0, K.o(4.6)); if (p.haut) y -= fh * Q; else x += fw * Q; }
      g += code(K, B, X, H, 20, { e: 3.8 }) + K.p(chemin([B, H], ''), 'none', K.o(11)) + K.p(chemin([B, H], ''), 'none', K.o(5, '', nb ? '#ffffff' : c('corail')));
      const t = (x, y, s, o = {}) => K.t(x, y, s, 30, { w: 600, ...o }), nom = (x, y, s) => K.t(x, y, s, 32, { w: 500 });
      if (p.haut) g += t(p.x - 14, p.y - a[1] * Q / 2, a[1], { a: 'end' }) + t(p.x - 14, p.y - (a[1] + b[1] / 2) * Q, b[1], { a: 'end' }) + t(p.x + w * Q / 2, p.y + 25, w) + nom(p.x + 104, p.y - 42, a[2]) + nom(p.x + 54, p.y - h * Q + 23, b[2]);
      else g += t(p.x - 10, p.y - h * Q / 2, h, { a: 'end' }) + t(p.x + a[0] * Q / 2, p.y - h * Q - 20, a[0]) + t(p.x + (a[0] + b[0] / 2) * Q, p.y - h * Q - 20, b[0]) + (i === 1 ? nom(p.x + 62, p.y - h * Q + 23, a[2]) + nom(p.x + a[0] * Q + 62, p.y - 42, b[2]) : K.t(p.x + 55, p.y - h * Q + 23, a[2], 30, { w: 500 }) + nom(p.x + (a[0] + b[0] * .5) * Q, p.y - 24, b[2]));
      g += [[B, 'B', -20, 6], [H, 'H', ...(p.haut ? [22, 2] : [4, -23])]].map(([q, n, dx, dy]) => K.ro(...q, 6.5, c('lueur'), K.o(3.4)) + K.t(q[0] + dx, q[1] + dy, n, 32, { w: 700 })).join('');
      return g + pastille(K, ...mil(B, H, .5), i + 3, 24.5, { f: c('lueur'), z: 34, w: 700 }); }
    /** L'araignée géomètre, au bout de son fil, qui tient l'ardoise de la question 6. */
    function araignee(x, y) { const A = c('corail'), M = c('menthe'); let g = K.p(`M${x} -40V${y - 60}`, 'none', K.o(5, '', nb ? '#111' : c('creme')));
      // Quatre pattes de chaque côté, et leurs chaussettes.
      for (const q of [-1, 1]) for (const [k, [mx, my, fx, fy]] of [[118, -104, 142, -20], [150, -66, 176, 40], [140, -6, 168, 96], [92, 40, 120, 116]].entries()) { const X = (v) => x + q * v; const d = `M${X(40)} ${y + k * 9 - 6}Q${X(mx)} ${y + my} ${X(fx)} ${y + fy}`; g += Tb(d, 11, A, '#ffffff', 3.8) + Tb(`M${X(mx * .32 + fx * .68)} ${y + my * .32 + fy * .68 - (k ? 0 : 6)}L${X(fx)} ${y + fy}L${X(fx + 15)} ${y + fy + 2}`, 14, k % 2 ? M : '#ffffff', k % 2 ? '#cccccc' : '#ffffff', 3.8); }
      g += Fr(x, y, 64, A) + D(`M${x - 40} ${y - 58}l-8 -13M${x - 20} ${y - 66}l-3 -15M${x + 20} ${y - 66}l3 -15M${x + 40} ${y - 58}l8 -13`, 4) + oeil(x - 22, y - 10, 19, .1, .7) + oeil(x + 22, y - 10, 19, .1, .7) + Fr(x - 38, y - 42, 9, '#ffffff', '#ffffff', 3) + Fr(x + 38, y - 42, 9, '#ffffff', '#ffffff', 3) + K.ro(x - 38, y - 41, 4, E, RIEN) + K.ro(x + 38, y - 41, 4, E, RIEN);
      g += D(`M${x - 20} ${y + 30}Q${x} ${y + 46} ${x + 20} ${y + 30}`, 4.6) + F(`M${x - 9} ${y + 38}v10h7v-9ZM${x + 9} ${y + 38}v10h-7v-9Z`, '#ffffff', '#ffffff', 2.6);
      // L'ardoise.
      g += F(`M594 ${y + 96}H992V${y + 264}H594Z`, nb ? '#ffffff' : '#c98a52') + F(`M606 ${y + 108}H980V${y + 252}H606Z`, nb ? '#ffffff' : '#27443f', '#ffffff', 3.4) + pastille(K, 640, y + 138, 6, 24.5, { f: c('lueur'), z: 34, w: 700 }) + K.t(674, y + 139, 'la longueur du plus', 30, { a: 'start', w: 500, f: CL }) + K.t(626, y + 183, 'court des trois chemins', 30, { a: 'start', w: 500, f: CL }) + K.t(626, y + 223, '3, 4, 5, arrondie à l’unité', 30, { a: 'start', w: 500, f: CL });
      return g; }
    },
  etapes: ['1 : 12² + 9² = 225, donc 15 dm (G). 2 : le triangle BCH est rectangle en C, 15² + 8² = 289, donc 17 dm (R).', `Une fois les faces à plat, on voit un seul triangle rectangle. 3 : 12² + 17² = 433, donc ${RAC(433)} dm (A). 4 : 21² + 8² = 505, donc ${RAC(505)} dm (D). 5 : 20² + 9² = 481, donc ${RAC(481)} dm (I).`, `6 : le plus court est le chemin 3, qui a le plus petit carré. ${RAC(433)} vaut environ 20,8, soit 21 dm (N). Le mot est GRADIN.`] };
