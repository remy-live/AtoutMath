// LE BILLARD DU MORSE — trois tables vues de dessus. La boule part en diagonale des carreaux, rebondit sur les bords, et tombe dans un trou ; le trou porte deux lettres. Le premier rebond de la table 1 est déjà tracé.
// Le piège : repartir droit, ou revenir sur ses pas après un rebond. La boule ne passe jamais au bord d'un trou sans y tomber : tout se joue sur les croisements du quadrillage.
// Unicité : verifier() fait rouler chaque boule, carreau par carreau, depuis le départ DESSINÉ, jusqu'au premier trou ; sur les 216 mots que les trous permettent, GLACON est le seul du dictionnaire (compté à part).
import { RIEN, alea, doux, pinceau, titre } from '../outils-4I.mjs';
const W = 3, H = 8, TROUS = [[0, 0], [3, 0], [0, 4], [3, 4], [0, 8], [3, 8]];
// Le départ (en carreaux, depuis le coin du haut à gauche), le sens, et les lettres des six trous.
const TABLES = [{ de: [1, 1], v: [-1, 1], L: ['CH', 'BR', 'PL', 'TR', 'GL', 'PR'] }, { de: [1, 4], v: [1, 1], L: ['OU', 'IR', 'EU', 'AC', 'OL', 'AM'] }, { de: [2, 6], v: [1, 1], L: ['ON', 'IN', 'ET', 'UM', 'OR', 'AR'] }];
const roule = ({ de: [x, y], v: [a, b], L }) => { const P = [[x, y]], bonds = []; for (let i = 0; i < 40; i++) { if (x + a < 0 || x + a > W) { a = -a; bonds.push([x, y]); } if (y + b < 0 || y + b > H) { b = -b; bonds.push([x, y]); } x += a; y += b; P.push([x, y]); const t = TROUS.findIndex(([X, Y]) => X === x && Y === y); if (t >= 0) return { P, bonds, t, mot: L[t] }; } throw new Error('la boule ne tombe nulle part'); };
export default { nom: 'Le billard du morse', reponse: 'GLACON', dur: 3, maths: ['repérage sur quadrillage', 'symétrie du rebond'], mecanisme: 'une boule en diagonale qui rebondit', monde: 'une salle de billard bordeaux, trois tables vues du ciel, un morse à monocle', source: 'classe 98',
  police: 'jost', polices: ['shrikhand', 'barlow-condensed'], C: { encre: '#2b0d17', mur: '#8c1f3a', mur2: '#a52a48', sol: '#4a1626', sol2: '#5c1e31', bois: '#b5622f', bois2: '#8a431f', tapis: '#c4ead6', raie: '#86c4a6', laiton: '#f2c14e', creme: '#fff4dc', morse: '#93aebb', corr: '#c4122f' }, NB: { mur: '#ffffff', mur2: '#e6e6e6', sol: '#ffffff', sol2: '#e2e2e2', bois: '#d4d4d4', bois2: '#bdbdbd', tapis: '#ffffff', raie: '#b5b5b5', laiton: '#ffffff', creme: '#ffffff', morse: '#ffffff' },
  consigne: 'La boule file en diagonale et rebondit sur les bords. Dans quel trou <span style="white-space:nowrap">tombe-t-elle</span> ? Écris ses deux lettres.',
  pouce: 'Trace la diagonale de chaque carreau. Au bord, elle rebondit, comme un ballon.',
  verifier: () => TABLES.map(t => roule(t).mot).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, S = 'shrikhand', P = pinceau(K, { e: 4 }), q = alea(98), U = 68, B = 30, X = (i) => 84 + i * 309, Y = 548;
    // Le mur tendu de bordeaux, ses losanges, et la lumière de la lampe.
    let s = K.fond(nb ? '#fff' : c('mur')) + K.r(-30, -30, 1110, 530, K.motif('mur', 74, 74, K.p('M37 8L66 37L37 66L8 37Z', 'none', K.o(2.4, '', nb ? '#e2e2e2' : '#a8304d')) + K.ro(37, 37, 5, nb ? '#e2e2e2' : '#a8304d', RIEN) + [[0, 0], [74, 0], [0, 74], [74, 74]].map(([x, y]) => K.ro(x, y, 5, nb ? '#e2e2e2' : '#a8304d', RIEN)).join('')), 0, RIEN);
    if (!nb) s += K.p('M752 100L540 500H1130L930 100Z', K.degrade('lum', [[0, '#ffe9a8', .75], [1, '#ffe9a8', .08]]), RIEN);
    // Le sol : un parquet sombre, en chevrons.
    s += K.r(-30, 500, 1110, 1120, nb ? '#fff' : c('sol'), 0, RIEN) + (nb ? '' : K.r(-30, 500, 1110, 1120, K.motif('sol', 120, 60, K.p('M0 60L60 0L120 60M0 0L60 -60L120 0M0 120L60 60L120 120', 'none', K.o(4, '', '#5f2034'))), 0, RIEN));
    s += K.g(838, 508, morse(K, P), 1);
    // Le bois qui court au pied du mur : le morse s'y accoude.
    s += P.Q(-40, 486, 1130, 30, 'bois', 0, '#dddddd') + P.S('M-40 506H1090V514H-40Z', 'bois2') + K.g(838, 508, pattes(K, P), .98);
    // Les trois tables.
    s += TABLES.map((t, i) => { const x = X(i), y = Y, w = W * U + 2 * B, h = H * U + 2 * B, gx = (a) => x + B + a * U, gy = (b) => y + B + b * U, r = roule(t);
      let o = (nb ? '' : K.r(x + 8, y + 14, w, h, '#1c070d', 26, RIEN + ' opacity=".55"')) + K.r(x, y, w, h, c('bois'), 26, K.o(4.5)) + K.r(x + 9, y + 9, w - 18, h - 18, 'none', 18, K.o(3, '', nb ? '#999' : '#d98a4c')) + K.r(x + B - 6, y + B - 6, W * U + 12, H * U + 12, nb ? '#fff' : '#5fae88', 6, K.o(4)) + K.r(x + B, y + B, W * U, H * U, c('tapis'), 0, RIEN);
      o += K.suite(W - 1, a => K.li(gx(a + 1), gy(0), gx(a + 1), gy(H), 3).replace(/stroke="[^"]*"/, `stroke="${c('raie')}"`)).join('') + K.suite(H - 1, b => K.li(gx(0), gy(b + 1), gx(W), gy(b + 1), 3).replace(/stroke="[^"]*"/, `stroke="${c('raie')}"`)).join('') + K.p(`M${gx(0)} ${gy(0)}H${gx(W)}V${gy(H)}H${gx(0)}Z`, 'none', K.o(3.4));
      // Les petits losanges de laiton du cadre.
      o += [1, 2, 3, 5, 6, 7].map(b => [x + 14, x + w - 14].map(a => K.p(`M${a} ${gy(b) - 7}l5 7l-5 7l-5 -7Z`, nb ? '#fff' : c('laiton'), K.o(2))).join('')).join('');
      // La solution : la trace de la boule.
      o += K.corr(K.p('M' + r.P.map(([a, b]) => `${gx(a)} ${gy(b)}`).join('L'), 'none', K.o(8, '', K.ROUGE)));
      // Le départ, déjà lancé : pointillé et flèche ; à la table 1, on montre aussi le premier rebond.
      const n = i ? 1 : 2, F = r.P.slice(0, n + 1), [ax, ay] = F[n], [px, py] = F[n - 1], ux = (ax - px) * .7071, uy = (ay - py) * .7071, bx = gx(ax) - (i ? ux * 14 : ux * 8), bb = gy(ay) - (i ? uy * 14 : uy * 8);
      o += K.p('M' + [...F.slice(0, -1).map(([a, b]) => `${gx(a)} ${gy(b)}`), `${n1(bx - ux * 14)} ${n1(bb - uy * 14)}`].join('L'), 'none', K.o(6, 'stroke-dasharray="1 13"')) + K.p(`M${n1(bx - ux * 22 - uy * 15)} ${n1(bb - uy * 22 + ux * 15)}L${n1(bx)} ${n1(bb)}L${n1(bx - ux * 22 + uy * 15)} ${n1(bb - uy * 22 - ux * 15)}`, 'none', K.o(6));
      o += boule(K, gx(t.de[0]), gy(t.de[1]), 27, i);
      // Les six trous, et leurs deux lettres.
      o += TROUS.map(([a, b], j) => { const tx = gx(a) + (a ? 12 : -12), ty = gy(b) + (b === 4 ? 0 : b ? 12 : -12); return K.ro(tx, ty, 36, nb ? '#111' : '#2b0d17', RIEN) + K.ro(tx, ty, 31.5, '#ffffff', RIEN) + K.t(tx, ty + 1, t.L[j], 45, { w: 700, F: 'barlow-condensed' }) + (j === r.t ? K.entoure(tx, ty, 39, 8) : ''); }).join('');
      return o; }).join('');
    // Le titre, les billes de la difficulté, la lampe et son numéro.
    s += titre(K, 70, 128, 'Le billard', 115, { F: S, a: 'start', f: c('creme'), c: '#2b0d17', ce: 15, om: '#54102a', dy: 9 }) + titre(K, 70, 218, 'du morse', 80, { F: S, a: 'start', f: c('laiton'), c: '#2b0d17', ce: 13, om: '#54102a', dy: 8 });
    s += K.points(524, 226, { pas: 56, signe: (x, y, p) => K.ro(x, y, 21, p ? (nb ? '#111' : c('laiton')) : 'none', K.o(3.6)) + (p ? K.ro(x, y, 10, '#ffffff', K.o(2.4)) : '') });
    s += K.g(838, 0, K.p('M0 -40V34', 'none', K.o(7)) + P.F('M-16 28H16L24 52H-24Z', 'laiton', '#ffffff') + P.F('M-122 148C-116 84 -60 50 0 50C60 50 116 84 122 148Z', '#2f8f5b', '#e2e2e2') + P.S('M-106 142C-96 98 -56 66 -22 62C-52 84 -74 112 -78 142Z', '#5cc088') + P.F('M-128 146H128V160H-128Z', 'laiton', '#ffffff') + K.t(6, 104, K.n, 64, { F: S, f: nb ? '#111' : '#fff4dc' }));
    // La consigne, sur une carte de club.
    const carte = doux([[66, 272], [634, 266], [638, 468], [70, 474]], 12); s += (nb ? '' : K.p(carte, '#2b0d17', RIEN + ' opacity=".5" transform="translate(6 10)"')) + K.p(carte, nb ? '#fff' : c('creme'), K.o(4)) + K.consigne(86, 266, 540, 210, { z: 42, w: 500, lh: 1.12, v: 'center' });
    // Les cases, deux par table ; une flèche descend de chaque table.
    const k = 110, y1 = 1262; s += TABLES.map((t, i) => { const m = X(i) + (W * U + 2 * B) / 2; return K.r(m - k - 26, y1 - 18, 2 * k + 52, k + 36, nb ? '#fff' : c('bois'), 16, K.o(4)) + K.p(`M${m - 20} ${Y + H * U + 2 * B + 18}H${m + 20}L${m} ${Y + H * U + 2 * B + 44}Z`, nb ? '#111' : c('laiton'), K.o(3.4)); }).join('') + `<g class="cases">${[...this.reponse].map((l, j) => { const m = X(j >> 1) + (W * U + 2 * B) / 2, x = m + (j % 2 ? 6 : -k - 6); return K.r(x, y1, k, k, '#fff', 8, K.o(4)) + K.corr(K.t(x + k / 2, y1 + k / 2 + 1, l, 78, { w: 700, f: K.ROUGE })); }).join('')}</g>`;
    // Quelques billes oubliées par terre, et la craie bleue.
    s += boule(K, 120, 1448, 30, 0, 12) + boule(K, 186, 1458, 30, 1, -20) + K.g(925, 1446, P.F('M-30 -22L10 -30L34 -12L30 26L-10 32L-32 14Z', '#3f7fb8', '#e2e2e2') + P.F('M-30 -22L10 -30L34 -12L-8 -4Z', '#8fc4ea', '#fff') + P.L('M-8 -4L-10 32', 4) + K.ov(2, -17, 14, 5, nb ? '#ccc' : '#2f659a', RIEN));
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffe3c0' }); },
  etapes: ['On suit les diagonales. Table 1 : deux rebonds, et la boule tombe en bas à gauche, GL.', 'Table 2 : trois rebonds, puis le trou du milieu à droite, AC. Table 3 : quatre rebonds, puis le coin d’en haut à gauche, ON.', 'GLAÇON ! Le morse en met toujours deux dans sa limonade.'] };
/** Une bille de billard vue de dessus : i choisit sa couleur et son dessin (pleine, rayée, sombre). */
function boule(K, x, y, r, i, a = 0) { const nb = K.nb, f = ['#e8453c', '#f2c14e', '#3f63b5'][i], g = ['#ffffff', '#ffffff', '#ffffff'][i]; return K.g(x, y, K.ro(0, 0, r, nb ? g : f, K.o(4)) + (i === 1 ? K.p(`M${-r * .93} ${-r * .36}H${r * .93}V${r * .36}H${-r * .93}Z`, nb ? '#ddd' : '#fff4dc', K.o(2.4)) : '') + (i === 2 ? K.ro(0, 0, r * .55, nb ? '#ddd' : '#fff4dc', K.o(2.4)) : '') + (i === 0 && nb ? K.ro(0, 0, r * .5, '#111', RIEN) : '') + (nb ? '' : K.ov(-r * .34, -r * .46, r * .26, r * .16, '#fff', RIEN + ' opacity=".9"')), 1, a); }
/** Le morse, en gilet, accoudé : le bas du corps en (0, 0). */
function morse(K, P) { const nb = K.nb, G = '#93aebb', g2 = '#7993a1';
  return P.T('M196 60L162 -316', 13, '#e8b06a', '#fff', 4) + P.T('M165.500 -276L162 -318', 13, '#fff4dc', '#fff', 4) + P.T('M162.500 -312L162 -320', 13, '#3f7fb8', '#888', 4)
  + P.F('M-206 10C-212 -120 -130 -188 0 -188C130 -188 212 -120 206 10Z', G, '#fff') + P.F('M-150 10C-150 -90 -90 -160 -60 -168L0 -60L60 -168C90 -160 150 -90 150 10Z', '#e0a02e', '#e4e4e4') + P.L('M0 -60V10', 4) + [-34, -6].map(y => P.R(16, y, 6, '#fff4dc', '#fff', 3)).join('')
  + P.F('M-128 -210C-132 -300 -70 -330 0 -330C70 -330 132 -300 128 -210C126 -140 -126 -140 -128 -210Z', G, '#fff') + P.S('M-126 -212C-128 -290 -76 -322 -30 -326C-70 -300 -92 -262 -92 -206Z', '#adc4cf') + P.L('M-26 -306Q0 -314 26 -306M-18 -290Q0 -296 18 -290', 4, '#5f7a88', '#999')
  + P.F('M-54 -172L-44 -62Q-36 -44 -26 -62L-14 -168ZM54 -172L44 -62Q36 -44 26 -62L14 -168Z', '#fff4dc', '#fff') + P.F('M-28 -156Q0 -138 28 -156L20 -128Q0 -116 -20 -128Z', '#7a2338', '#999', 3.4)
  + P.F('M0 -226C-40 -252 -112 -226 -104 -178C-96 -138 -26 -138 0 -170C26 -138 96 -138 104 -178C112 -226 40 -252 0 -226Z', '#e8eef0', '#fff') + [[-76, -190], [-54, -174], [-54, -204], [-32, -186], [76, -190], [54, -174], [54, -204], [32, -186]].map(([x, y]) => K.ro(x, y, 4, K.encre, RIEN)).join('') + P.L('M-88 -182Q-140 -176 -160 -190M-84 -168Q-130 -152 -156 -158M88 -182Q140 -176 160 -190M84 -168Q130 -152 156 -158', 3.4)
  + P.F('M-30 -236C-30 -258 30 -258 30 -236C30 -222 12 -212 0 -212C-12 -212 -30 -222 -30 -236Z', '#3a2430', '#111', 3.4) + (nb ? '' : K.ov(-10, -243, 9, 5, '#8a6a78', RIEN))
  + [-58, 58].map(x => K.ro(x, -266, 13, K.encre, RIEN) + K.ro(x - 4, -271, 4.6, '#fff', RIEN)).join('') + P.L('M-80 -292Q-60 -304 -40 -292M40 -300Q60 -314 84 -300', 6) + K.ro(58, -265, 27, 'none', K.o(6, '', nb ? '#111' : '#f2c14e')) + P.L('M84 -258Q112 -200 96 -120', 3, '#f2c14e'); }
/** Ses deux nageoires, posées devant la rampe de bois. */
function pattes(K, P) { return P.F('M-214 -50C-196 -72 -166 -60 -150 -30C-142 -8 -146 26 -168 30C-176 34 -182 24 -184 14C-190 26 -204 26 -206 12C-218 16 -226 2 -222 -8Z', '#93aebb', '#fff') + P.F('M214 -58C226 -30 226 -4 216 10C208 22 196 20 192 10C186 20 172 20 168 8C156 8 152 -8 158 -20C168 -48 190 -70 214 -58Z', '#93aebb', '#fff'); }
