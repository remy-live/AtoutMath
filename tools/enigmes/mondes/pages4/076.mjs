// LES NÉONS SUPERPOSÉS — deux lettres brillent l'une sur l'autre dans chaque enseigne : l'une en tube plein, l'autre en ampoules. On n'écrit que celle des ampoules.
// Le piège : suivre le trait plein, plus facile à voir. On lit alors PERDU, ce qui a le mérite d'être clair : on recommence.
// L'unicité : une enseigne, une lettre en pointillés ; verifier() la reconnaît à ses traits, parmi les vingt-six lettres-bâtons du plan, et refuse deux lettres de même dessin.
import { lettres, oeil, pinceau } from '../outils-4G.mjs';
const arc = (x, y, a, b, d, f, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = (d + (f - d) * i / n) * Math.PI / 180; return [x + a * Math.cos(t), y + b * Math.sin(t)]; });
// Les lettres : des traits, chacun une suite de points, dans une boîte de 150 sur 210 centrée.
const TUBE = { H: [[[-65, -105], [-65, 105]], [[65, -105], [65, 105]], [[-65, 0], [65, 0]]], O: [arc(0, 0, 76, 106, -90, 270, 40)], T: [[[-76, -105], [76, -105]], [[0, -105], [0, 105]]], E: [[[58, -105], [-58, -105], [-58, 105], [58, 105]], [[-58, 0], [40, 0]]], L: [[[-54, -105], [-54, 105], [62, 105]]],
  P: [[[-60, 105], [-60, -105], [12, -105], ...arc(12, -51, 52, 54, -90, 90), [-60, 3]]], R: [[[-60, 105], [-60, -105], [12, -105], ...arc(12, -51, 52, 54, -90, 90), [-60, 3]], [[0, 3], [62, 105]]], D: [[[-58, 105], [-58, -105], [-6, -105], ...arc(-6, 0, 72, 105, -90, 90), [-58, 105]]], U: [[[-64, -105], [-64, 36], ...arc(0, 36, 64, 69, 180, 0), [64, -105]]], V: [[[-68, -105], [0, 105], [68, -105]]], A: [[[-70, 105], [0, -105], [70, 105]], [[-44, 32], [44, 32]]] };
// Chaque enseigne : [en tube plein, en ampoules].
const ENSEIGNES = [['P', 'H'], ['E', 'O'], ['R', 'T'], ['D', 'E'], ['U', 'L']], EXEMPLE = ['A', 'V'];
const signe = (l) => JSON.stringify(TUBE[l]), nomme = (T) => { const L = Object.keys(TUBE).filter(k => signe(k) === JSON.stringify(T)); if (L.length !== 1) throw new Error('lettre à deux noms'); return L[0]; };
export default { nom: 'Les néons superposés', reponse: 'HOTEL', dur: 2, maths: ['démêler deux figures', 'vocabulaire du tracé'], mecanisme: 'deux lettres l’une sur l’autre', monde: 'une ruelle de briques la nuit, des enseignes en tubes, un chat sur sa poubelle', source: 'classe 76',
  police: 'quicksand', polices: ['tilt-neon'], C: { encre: '#0b1230', nuit: '#131d47', brique: '#1d2b60', corail: '#ff6a55', citron: '#f3ff6e', turquoise: '#3fe3d2', blanc: '#ffffff', corr: '#d0104c' }, NB: { nuit: '#ffffff', brique: '#ffffff', corail: '#ffffff', citron: '#ffffff', turquoise: '#ffffff' },
  consigne: 'Dans chaque enseigne, écris la lettre en pointillés.', pouce: 'Suis les ampoules avec ton doigt, une par une, sans regarder le tube plein.',
  verifier: () => { if (EXEMPLE.some(l => ENSEIGNES.some(e => e[1] === l))) throw new Error('l’exemple donne une lettre'); return ENSEIGNES.map(([a, b]) => { if (a === b) throw new Error('deux fois la même'); return nomme(TUBE[b]); }).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, L, D, S, SR, SV } = pinceau(K, { e: 3.6, enc: 0 }), T = 'tilt-neon', CO = c('corail'), CI = c('citron'), TU = c('turquoise'), rien = 'stroke="none"', X = nb ? '#111' : '#fff';
    const lueur = (f, s, b = 8) => nb ? s : K.avec(K.fx.lueur(b, f), s), d = (P) => 'M' + P.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
    // Des ampoules semées à pas égal, un coin sur chaque bout de trait.
    const semer = (P, pas) => { const l = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), tot = l.reduce((a, b) => a + b, 0), n = Math.round(tot / pas); return Array.from({ length: n + 1 }, (_, k) => { let s = k * tot / n; for (let i = 0; i < l.length; i++) { if (s <= l[i] + 1e-6) return [P[i][0] + (P[i + 1][0] - P[i][0]) * s / l[i], P[i][1] + (P[i + 1][1] - P[i][1]) * s / l[i]]; s -= l[i]; } return P.at(-1); }); };
    const plein = (l, e = 15) => { const p = TUBE[l].map(d).join(''); return nb ? K.p(p, 'none', K.o(e + 6)) + K.p(p, 'none', K.o(e, '', '#fff')) : lueur('#ff3d2e', K.p(p, 'none', K.o(e, '', CO)) + K.p(p, 'none', K.o(e * .35, '', '#ffd9cf')), 7); };
    const points = (l, r = 9.5, pas = 30) => { const vus = [], s = TUBE[l].flatMap(P => semer(P, pas)).filter(p => vus.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > pas * .55) && vus.push(p)).map(([x, y]) => (nb ? K.ro(x, y, r + 1.5, '#111', K.o(3, '', '#fff')) : K.ro(x, y, r, CI, rien) + K.ro(x, y, r * .5, '#ffffff', rien))).join(''); return lueur('#b9d400', s, 5); };
    const double = ([a, b], k = 1) => K.g(-17 * k, -13 * k, plein(a), k) + K.g(17 * k, 13 * k, points(b), k);
    // ── La ruelle : le mur de briques, une bande de ciel, le pavé mouillé. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1d2b68'], [.45, '#131d47'], [1, '#0b1230']]));
    const bri = (nom, f, g) => K.motif(nom, 92, 56, `<path d="M0 1H92M0 29H92M24 1V29M70 29V56" stroke="${f}" stroke-width="${g}" fill="none"/>`);
    s += K.r(-40, -40, 1130, 1260, bri('bri', nb ? '#dedede' : '#0b1230', nb ? 2 : 4), 0, rien) + (nb ? '' : K.suite(26, i => { const q = K.alea(i + 5), y = Math.floor(q(0, 43)) * 28; return K.r(Math.floor(q(0, 12)) * 92 - (y % 56 ? 22 : 68) + 2, y + 3, 88, 24, i % 3 ? '#2a3b7c' : '#33307c', 2, 'stroke="none" opacity=".75"'); }).join(''));
    // Les câbles qui pendent d'une enseigne à l'autre.
    s += ['M-20 372C120 340 260 420 380 366S640 420 760 372S980 330 1080 380', 'M-20 780C160 830 300 750 420 800S700 830 900 770'].map(q => K.p(q, 'none', K.o(nb ? 3 : 6, '', nb ? '#aaa' : '#080d24'))).join('');
    s += Q(-40, 1206, 1130, 420, nb ? '#fff' : K.degrade('sol', [[0, '#1b2660'], [1, '#0b1230']]), 0) + (nb ? '' : K.p('M-40 1206H1090V1214H-40Z', '#080d24', rien));
    s += K.suite(nb ? 0 : 5, i => K.suite(9, j => K.p(`M${-60 + j * 140 + (i % 2) * 70} ${1250 + i * 54}q60 -22 120 0`, 'none', K.o(4, 'opacity=".5"', '#2a3b7c'))).join('')).join('');
    if (!nb) s += [[180, CO, 1240], [525, TU, 1250], [870, CI, 1240], [330, TU, 1440], [720, CO, 1444]].map(([x, f, y]) => K.avec(K.filtre('flou14', '<feGaussianBlur stdDeviation="14"/>', 150), K.ov(x, y, 140, 22, f, 'stroke="none" opacity=".34"'))).join('');
    // ── Le titre, en tube turquoise, et son double en pointillés. ──
    const tit = (q, x, y, f) => K.t(x, y, 'Les néons', 104, { F: T, a: 'start', f, q }) + K.t(x, y + 98, 'superposés', 104, { F: T, a: 'start', f, q });
    s += nb ? tit('', 66, 106, '#111') : lueur('#12b8a8', tit('', 66, 106, '#c9fff8'), 9);
    // Le numéro : une petite lune d'enseigne ; trois ampoules pour la difficulté.
    s += lueur('#b9d400', K.ro(640, 92, 45, nb ? '#fff' : '#0b1230', K.o(6, '', nb ? '#111' : CI))) + K.t(640, 94, K.n, 48, { F: T, f: nb ? '#111' : CI });
    s += K.points(612, 161, { pas: 30, signe: (x, y, p) => lueur('#b9d400', K.ro(x, y, 9.5, p ? (nb ? '#111' : CI) : 'none', K.o(3, '', nb ? '#111' : CI)), p ? 4 : 1) });
    s += K.consigne(66, 268, 650, 98, { z: 43, w: 700, lh: 1.12, f: nb ? '#111' : '#ffffff', v: 'center', ls: -.6 });
    // L'exemple, sur sa petite enseigne.
    s += K.g(852, 204, Q(-128, -148, 256, 300, nb ? '#fff' : '#0b1230', 26) + lueur('#12b8a8', K.r(-118, -138, 236, 280, 'none', 20, K.o(5, '', nb ? '#111' : TU))) + K.g(0, -38, double(EXEMPLE, .62)) + K.p('M-66 104H-34M-46 92L-33 104L-46 116', 'none', K.o(6, '', X)) + K.r(-14, 70, 68, 66, '#fff', 10, K.o(4, '', nb ? '#111' : '#0b1230')) + K.t(20, 105, EXEMPLE[1], 52, { w: 700, f: nb ? '#111' : E }));
    // ── Les cinq enseignes. ──
    const OU = [[196, 586], [525, 572], [854, 586], [196, 1000], [525, 986]], CAD = [
      'M-138 -84C-138 -196 138 -196 138 -84V176Q138 190 124 190H-124Q-138 190 -138 176Z', 'M0 -188C104 -188 146 -108 146 0C146 108 104 192 0 192C-104 192 -146 108 -146 0C-146 -108 -104 -188 0 -188Z',
      'M-144 -180H144L132 -140V150L144 190H-144L-132 150V-140Z', 'M-140 -160Q-140 -180 -120 -180H120Q140 -180 140 -160V140Q140 160 120 160H40L-10 206L-22 160H-120Q-140 160 -140 140Z', 'M-112 -184H112Q112 -156 140 -156V160Q112 160 112 188H-112Q-112 160 -140 160V-156Q-112 -156 -112 -184Z'];
    s += OU.map(([x, y], i) => { const f = [TU, CO, CI, CO, TU][i], h = ['#12b8a8', '#ff3d2e', '#b9d400', '#ff3d2e', '#12b8a8'][i];
      return K.g(x, y, K.p('M-70 -170V-214M70 -170V-214', 'none', K.o(nb ? 5 : 10, '', nb ? '#111' : '#080d24')) + (nb ? '' : K.g(8, 12, K.p(CAD[i], '#060a1e', 'stroke="none" opacity=".6"'))) + K.p(CAD[i], nb ? '#fff' : '#0c1436', K.o(4, '', nb ? '#111' : '#3b4f9e')) + lueur(h, K.g(0, 0, K.p(CAD[i], 'none', K.o(nb ? 3 : 5.5, '', nb ? '#111' : f)), .925), 5) + double(ENSEIGNES[i], .94))
        + K.ro(x - 114, y - 158, 29, nb ? '#fff' : f, K.o(4)) + K.t(x - 114, y - 156, i + 1, 42, { w: 700 }); }).join('');
    // ── Le chat, sa poubelle, et la pluie qui goutte. ──
    s += K.g(868, 1212, (nb ? '' : K.ov(0, 4, 128, 16, '#060a1e', 'stroke="none" opacity=".7"')) + F('M-88 -190H88L74 0H-74Z', '#4a5fae', '#ffffff') + S('M40 -190H88L74 0H42Z', '#34468c') + D('M-58 -168L-50 -20M-22 -168L-19 -20M22 -168L19 -20M58 -168L50 -20', 5, '#2a3b7c', '#aaa') + Q(-100, -212, 200, 28, '#6f86d6', 12, '#dddddd') + D('M-26 -100h52', 8, '#2a3b7c', '#aaa')
      + F('M58 -216C112 -220 124 -268 96 -290C116 -262 92 -240 56 -246Z', '#080d24', '#ffffff') + F('M-62 -212C-74 -276 -40 -320 0 -320C44 -320 72 -272 62 -212Z', '#080d24', '#ffffff') + F('M-63 -336C-68 -362 -68 -388 -64 -412L-30 -380C-12 -388 12 -388 30 -380L64 -412C68 -388 68 -362 63 -336C58 -300 34 -286 0 -286C-34 -286 -58 -300 -63 -336Z', '#080d24', '#ffffff')
      + [-25, 25].map(x => lueur('#b9d400', K.ro(x, -342, 14, nb ? '#fff' : CI, nb ? K.o(3.4) : rien), 5) + K.ov(x, -342, 4, 11, E, rien)).join('') + F('M-6 -322H6L0 -314Z', CO, '#111') + D('M0 -314V-306M-12 -304Q-6 -298 0 -306Q6 -298 12 -304M-40 -318L-76 -326M-40 -310L-76 -308M40 -318L76 -326M40 -310L76 -308', 3, '#8fa3ea') + D('M-22 -212V-236M22 -212V-236', 4, '#2a3b7c'));
    // Les cases : cinq petits écrans, avec leur numéro.
    return s + K.cases(1318, { cote: 118, jeu: 52, z: 86, dessin: (x, y, k, i) => (nb ? '' : lueur(['#12b8a8', '#ff3d2e', '#b9d400', '#ff3d2e', '#12b8a8'][i], K.r(x - 9, y - 9, k + 18, k + 18, '#0b1230', 18, K.o(5, '', [TU, CO, CI, CO, TU][i])), 5)) + K.r(x, y, k, k, '#fff', 11, K.o(4)) + K.ro(x - 4, y - 4, 27, nb ? '#fff' : [TU, CO, CI, CO, TU][i], K.o(4)) + K.t(x - 4, y - 2, i + 1, 39, { w: 700 }) }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['On ne suit que les ampoules : un H, un O, un T, un E, un L.', 'Qui suit les tubes pleins lit PERDU ! Mais pas de panique : on a trouvé un HOTEL, il reste une chambre avec vue sur le chat.'] };
