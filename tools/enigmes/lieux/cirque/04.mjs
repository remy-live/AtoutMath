// LES CADRES DES CLOWNS — reconnaître un losange à ses codages, jamais à son allure. Un carré est un losange.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, f, g, suite, hasard, rouge, n1 } = K;
// v : les quatre sommets (haut, droite, bas, gauche, en gros) ; s : le codage des quatre côtés, dans l'ordre ; a : quatre angles
// droits ; d : le codage des quatre demi-diagonales (vers chaque sommet) et l'angle droit au centre
const CADRES = [
  { L: 'A', v: [[0, -108], [100, -2], [2, 106], [-102, 0]], s: [1, 2, 2, 1], i: 'balloon' },
  { L: 'D', v: [[-62, -92], [98, -66], [70, 92], [-104, 58]], s: [1, 1, 1, 1], i: 'clown-face' },
  { L: 'E', v: [[12, -92], [94, -34], [-10, 112], [-100, -18]], s: [4, 4, 4, 4], i: 'rabbit-face' },
  { L: 'U', v: [[-88, -88], [90, -92], [92, 88], [-90, 90]], s: [1, 2, 1, 2], a: 1, i: 'top-hat' },
  { L: 'R', v: [[-4, -106], [104, 4], [4, 108], [-104, -2]], s: [2, 1, 2, 1], i: 'drum' },
  { L: 'C', v: [[-74, -92], [104, -74], [88, 96], [-102, 74]], s: [2, 2, 2, 2], a: 1, i: 'monkey-face' },
  { L: 'T', v: [[-92, -84], [84, -92], [96, 84], [-84, 94]], s: [1, 1, 1, 2], i: 'wrapped-gift' },
  { L: 'I', v: [[-22, -108], [104, 14], [16, 106], [-98, -22]], d: [1, 2, 1, 2], o: 1 },
  { L: 'O', v: [[0, -108], [102, 0], [0, 108], [-102, 0]], d: [1, 2, 4, 2], o: 1 },
  { L: 'N', v: [[-104, -62], [98, -88], [106, 60], [-90, 90]], s: [1, 1, 1, 1], i: 'umbrella' },
  { L: 'S', v: [[-86, -90], [88, -88], [90, 90], [-90, 88]], s: [1, 2, 1, 4], i: 'saxophone' },
  { L: 'Q', v: [[28, -106], [104, 26], [-22, 100], [-96, -40]], s: [3, 3, 3, 3], i: 'joker' } ];
const PEINT = ['#c0392b', '#2f7fb8', '#e09a1e', '#2f8f5b', '#7a4fa4', '#d0567e'], CXS = [150, 400, 650, 900], CYS = [306, 658, 1010];
/** Vrai : c'est un losange. Faux : ce n'en est sûrement pas un. Un codage qui laisserait un doute fait échouer la page. */
const losange = (c) => { if (c.s) { if (new Set(c.s).size === 1) return true; return false; } const [h, d, b, g] = c.d; if (h === b && d === g && c.o) return true; if (h !== b || d !== g) return false; throw Error('codage douteux : ' + c.L); };
/** Les petits traits d'un codage, en travers de la direction u : 1, 2 ou 3 traits, 4 : un rond. */
const code = (x, y, u, n, h = 13) => { if (n === 4) return ro(x, y, 9, '#fffdf4', '#fffdf4', 7) + ro(x, y, 8.5, '#fffdf4', '#17202e', 3.6); const v = [-u[1], u[0]], l = (n - 1) * 5 + 8, q = (a, b) => `${n1(x + u[0] * a + v[0] * b)} ${n1(y + u[1] * a + v[1] * b)}`; return p(`M${q(-l, -h - 2)}L${q(l, -h - 2)}L${q(l, h + 2)}L${q(-l, h + 2)}Z`, '#fffdf4', '#fffdf4', 4) + suite(n, i => p(`M${q((i - (n - 1) / 2) * 10, -h)}L${q((i - (n - 1) / 2) * 10, h)}`, 'none', '#17202e', 4)).join(''); };
const unit = (a, b) => { const l = K.dist(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
export default { n: 4, cle: 'p04', nom: 'Les cadres des clowns', reponse: 'DE CINQ', teinte: '#c2416b', dur: 3, niveau: '5', geste: 'trier', materiel: 'un crayon',
  maths: ['reconnaître un losange', 'lire un codage, propriété des diagonales'],
  phrase: 'Ces cadres sont dessinés de travers : ne crois que leurs codages. Garde seulement les losanges, puis lis ligne par ligne.',
  verifier() { const m = CADRES.filter(losange).map(c => c.L).join(''); return m.slice(0, 2) + ' ' + m.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this), r = hasard(6); let T = '';
    // la loge : un papier peint à rayures semé de confettis, un lambris turquoise
    let F = suite(21, i => rr(i * 50, 0, 50.500, 1300, 0, i % 2 ? '#ffe7c8' : '#ffd9b3')).join('') + suite(190, () => { const x = r() * 1050, y = 120 + r() * 1080, c = ['#e4574b', '#f2b632', '#4fa3d0', '#59b583', '#c983c4'][Math.floor(r() * 5)]; return ro(x, y, 2.6 + r() * 2.6, c, '', 0, 'opacity=".5"'); }).join('') + K.texture(K.boite(0, 0, 1050, 1250), 'toile', .16, 'multiply');
    const [V, w] = K.rdl([[0, '#fff6dd', .6], [.55, '#fff6dd', 0], [1, '#5a1f3a', .34]], .5, .45, .75); F += V + rr(0, 0, 1050, 1300, 0, w);
    const [G, u] = K.lin([[0, '#46b0ab'], [.5, '#2f8f8c'], [1, '#1f6a6c']]); F += G + rr(0, 1236, 1050, 260, 0, u) + suite(14, i => rr(i * 80 - 30, 1274, 62, 250, 6, 'none', '#1b5a5c', 3) + rr(i * 80 - 27, 1277, 56, 244, 5, 'none', '#7fd0c8', 1.6, 'opacity=".6"')).join('') + f('ombre', K.bois(-10, 1222, 1070, 26, { c: '#c98f50', clous: false, nu: true })) + K.texture(K.boite(0, 1222, 1050, 26), 'bois', .6);
    F += D.guirlande(-20, 126, 530, 126, 15, 17, 6, { o: .55 }) + D.guirlande(520, 126, 1070, 126, 15, 17, 6, { o: .55 });
    CADRES.forEach((c, k) => { const x = CXS[k % 4], y = CYS[Math.floor(k / 4)], Q = c.v.map(q => [x + q[0], y + q[1]]), C = PEINT[(k * 5 + Math.floor(k / 4)) % 6], d = 'M' + Q.map(q => q.map(n1).join(' ')).join('L') + 'Z', droit = s => s.replace('stroke-linejoin="round"', 'stroke-linejoin="miter"');
      // la corde et son clou, puis le bois peint, puis l'image
      const haut = Math.min(...Q.map(q => q[1])), ny = haut - 26, pl = c.v[0][1] < -98 ? [Q[0]] : [Q[0], Q[1]], [E, v] = K.rdl([[0, '#fffdf6'], [1, '#f0dfba']], .45, .4, .75);
      F += pl.map(q => li(x, ny, ...q, '#8a6232', 3)).join('') + f('ombre', droit(p(d, '#f6e8c8', K.sombre(C, .6), 27)) + droit(p(d, 'none', C, 22)) + droit(p(d, 'none', K.clair(C, .28), 15)) + droit(p(d, 'none', C, 11))) + f('ombreP', ro(x, ny, 7, '#e2ad45', '#7d5314', 1.6)) + E + droit(p(d, v, '', 0, `transform="translate(${n1(x)} ${n1(y)}) scale(.885) translate(${n1(-x)} ${n1(-y)})"`));
      if (c.i) F += K.ico(c.i, x, y, c.a ? 82 : 92);
      if (c.s) c.s.forEach((n, i) => { const a = Q[i], b = Q[(i + 1) % 4]; T += code((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), n); });
      if (c.a) Q.forEach((q, i) => { const a = unit(q, Q[(i + 1) % 4]), b = unit(q, Q[(i + 3) % 4]), z = 38, e = 12, P0 = (m, n) => `${n1(q[0] + a[0] * m + b[0] * n)} ${n1(q[1] + a[1] * m + b[1] * n)}`; T += p(`M${P0(z, e)}L${P0(z, z)}L${P0(e, z)}`, 'none', '#17202e', 3.4); });
      if (c.d) { const [h, dr, b, ga] = Q, den = (h[0] - b[0]) * (dr[1] - ga[1]) - (h[1] - b[1]) * (dr[0] - ga[0]), z = ((h[0] - dr[0]) * (dr[1] - ga[1]) - (h[1] - dr[1]) * (dr[0] - ga[0])) / den, O = [h[0] + z * (b[0] - h[0]), h[1] + z * (b[1] - h[1])]; T += li(...h, ...b, '#17202e', 3.4) + li(...dr, ...ga, '#17202e', 3.4); Q.forEach((q, i) => { T += code(O[0] + (q[0] - O[0]) * .5, O[1] + (q[1] - O[1]) * .5, unit(O, q), c.d[i], 11); }); const a = unit(O, h), e = unit(O, dr); T += p(`M${n1(O[0] + a[0] * 17)} ${n1(O[1] + a[1] * 17)}l${n1(e[0] * 17)} ${n1(e[1] * 17)}l${n1(-a[0] * 17)} ${n1(-a[1] * 17)}`, 'none', '#17202e', 3); }
      const yl = y + 148; F += f('ombreP', rr(x - 46, yl - 17, 92, 34, 6, '#e2ad45', '#7d5314', 2) + ro(x - 37, yl, 2.6, '#7d5314') + ro(x + 37, yl, 2.6, '#7d5314')); const j = D.jeton(x, yl, c.L, 25); F += j.fond; T += j.trait + (losange(c) ? rouge(ro(x, yl, 32, 'none', K.ROUGE, 5)) : rouge(li(x - 26, yl + 20, x + 26, yl - 20, K.ROUGE, 5))); });
    // l'étagère des clowns
    F += D.ballon(246, 1196, 26, '#2f7fb8') + K.ico('yo-yo', 304, 1200, 46) + K.ico('lipstick', 484, 1200, 46) + K.ico('paintbrush', 528, 1199, 50) + K.ico('bell', 576, 1200, 46) + D.massue(752, 1187, .66, 0) + D.massue(778, 1187, .66, 0, '#2f7fb8') + D.massue(804, 1187, .66, 0, '#e09a1e');
    F += D.clown(66, 1470, 1.12, -118, -46, { c: '#2f6fb0', v: '#f2b632' }) + D.clown(984, 1470, 1.12, -134, -62, { c: '#c0392b', v: '#59b583', h: '#f2a02c' });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Des cadres qui ont l\'air de losanges n\'en sont pas, et l\'inverse : seul le codage compte.', 'Le cadre du singe est un carré : c\'est aussi un losange.', 'Deux cadres montrent leurs diagonales : un losange a ses diagonales perpendiculaires qui se coupent toutes les deux en leur milieu.'],
  solution: 'Quatre côtés égaux : D, E, C (un carré), N, Q. Diagonales perpendiculaires qui se coupent en leur milieu : I. Pour O, une seule diagonale est coupée en son milieu.',
  pouces: ['Un losange a quatre côtés de même longueur : ils portent donc tous le même signe.', 'Un carré a aussi quatre côtés égaux. Est-ce un losange ?', 'Deux cadres montrent leurs diagonales : dans un losange, chacune coupe l\'autre en son milieu, à angle droit.'] };
