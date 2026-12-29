// ENTRE DEUX ÉTAGES — un parking à soucoupes vu en coupe : chaque dalle porte un entier, chaque place est ENTRE deux entiers. On y gare √30, √15, √50… en cherchant les deux carrés parfaits qui entourent le nombre.
// Les pièges : prendre la moitié (15 donne 7,5 et 19 donne 9,5 : ces places existent, avec d'autres lettres), ou se tromper d'un étage.
// Unicité : verifier() encadre chaque racine ÉCRITE par comparaison de carrés, et exige une seule place. Toutes les suites faites avec ces erreurs ont été passées au dictionnaire : aucun autre mot, même avec deux erreurs.
import { RIEN, alea, calcul, crayon, encadre, pastille, signes, suite, titre, vaut } from '../outils-7-06.mjs';
const SOUCOUPES = ['√30', '√15', '√50', '√90', '√19', '√7'], PLACES = ['T', 'N', 'I', 'O', 'S', 'C', 'P', 'A', 'H', 'E']; // PLACES[0] : entre 1 et 2 ; … PLACES[9] : entre 10 et 11
const etage = (s) => encadre(vaut(s).r)[0];
export default { nom: 'Entre deux étages', reponse: 'SIPHON', dur: 1, maths: ['encadrer une racine carrée entre deux entiers consécutifs'], mecanisme: 'garer une racine entre deux entiers', monde: 'un parking à étages pour soucoupes, au crépuscule, et une vache qui attend le bus', source: '4e, chapitre 6',
  police: 'nunito', polices: ['righteous'], C: { encre: '#221440', nuit: '#4b2a86', rose: '#f2719a', peche: '#ffc58a', beton: '#e9e0f5', beton2: '#bba7dd', lampe: '#fff6d2', vert: '#9be15d', vert2: '#5fb13a', cyan: '#7fe3e8', jaune: '#ffd54a', sol: '#33205f', corr: '#d1006c' },
  NB: { nuit: '#ffffff', rose: '#ffffff', peche: '#ffffff', beton: '#ffffff', beton2: '#cccccc', lampe: '#ffffff', vert: '#ffffff', vert2: '#cccccc', cyan: '#ffffff', jaune: '#ffffff', sol: '#ffffff' },
  consigne: 'Chaque soucoupe porte une racine carrée. <span style="white-space:nowrap">Gare-la</span> entre les deux entiers consécutifs qui l’encadrent, et écris la lettre de cette place.',
  pouce: 'Quels carrés parfaits sont juste avant 30 et juste après 30 ?',
  verifier: () => SOUCOUPES.map(s => PLACES[etage(s) - 1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'righteous', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4), CL = nb ? '#111' : '#ffffff', q = alea(9), Y = (v) => 1284 - (v - 1) * 100;
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#3b2079'], [.45, '#a63f8f'], [.75, '#f47f86'], [1, '#ffc58a']]));
    s += C(suite(90, () => { const x = q(0, 1050), y = q(20, 560), z = q(1.4, 3.6), o = (.4 + q() * .6).toFixed(2); return y > 40 && y < 150 && x < 900 || x > 50 && x < 560 && y < 530 && y > 150 || x > 600 && y > 240 ? '' : K.ro(x, y, z, '#ffffff', `${RIEN} opacity="${o}"`); }).join('') + K.ro(250, 1290, 250, '#ffd9a0', `${RIEN} opacity=".55"`) + suite(7, i => K.r(20 + i * 86, 1120 + [40, 90, 10, 70, 30, 100, 60][i], 74, 300, '#7a3a86', 4, `${RIEN} opacity=".5"`)).join(''));
    s += titre(K, 72, 104, 'Entre deux étages', 96, { F: T, a: 'start', f: c('vert'), bord: E, be: 18, ombre: '#120a28', dx: 5, dy: 7 });
    s += K.consigne(66, 184, 500, 372, { z: 42, w: 700, lh: 1.2, f: CL, v: 'center' });
    // ── Le parking : dix places entre onze dalles. ──
    s += C(K.r(614, 286, 400, 1040, '#120a28', 6, `${RIEN} opacity=".35"`)) + K.r(612, Y(11), 372, Y(1) - Y(11), c('beton'), 0, K.o(5));
    s += suite(10, i => { const y = Y(i + 2), m = y + 50; return K.r(650, y + 5, 316, 91, c('lampe'), 0, K.o(3.6)) + C(K.p(`M650 ${y + 97}L686 ${y + 70}H966V${y + 97}Z`, '#d8cbee', RIEN) + K.p(`M700 ${y + 9}H916`, 'none', K.o(7, '', '#ffffff'))) + K.p(`M716 ${y + 97}l22 -26M900 ${y + 97}l-22 -26`, 'none', K.o(3.4, '', nb ? '#999' : '#9a86c4')) + (SOUCOUPES.some(t => etage(t) === i + 1) ? K.corr(place(806, m, SOUCOUPES.find(t => etage(t) === i + 1))) : '') + pastille(K, 808, m - 3, PLACES[i], 36, { f: '#ffffff', z: 54, w: 900, dy: 3 }); }).join('');
    s += suite(11, i => { const y = Y(i + 1); return K.r(600, y - 8, 396, 16, c('beton2'), 3, K.o(3.8)) + K.ro(612, y, 31, c('jaune'), K.o(4.6)) + K.t(612, y + 3, i + 1, 40, { w: 900 }); }).join('');
    // ── Sur le toit : l'antenne, la vache sous son arrêt de bus. ──
    s += D(`M930 ${Y(11) - 8}V204M930 214l30 -12M930 214l-30 -12`, 5) + Fr(930, 200, 9, c('rose'), '#ffffff') + vache(790, Y(11) - 10);
    s += D(`M682 240V${Y(11) - 10}`, 6) + Fr(682, 218, 35, c('cyan')) + K.t(682, 220, K.n, 44, { F: T });
    s += signes(K, 950, 76, 44, (p) => K.p('M-20 3Q0 -9 20 3Q0 14 -20 3ZM-9 -2C-8 -16 8 -16 9 -2', p ? (nb ? '#111' : c('jaune')) : 'none', K.o(3.4, '', nb ? '#111' : '#ffffff')), true);
    // ── Six soucoupes. ──
    SOUCOUPES.forEach((t, i) => { const x = 178 + (i % 2) * 252, y = 672 + Math.floor(i / 2) * 234; s += K.g(x, y, soucoupe(i, t), 1, [-3, 3, 2, -2, -3, 3][i]) + plaque(x - 96, y - 62, i + 1); });
    // ── Le quai, les cases. ──
    s += K.p('M-30 1318H1090V1620H-30Z', c('sol'), K.o(5)) + C(suite(8, i => K.p(`M${-20 + i * 150} 1336h84l-18 16h-84Z`, c('jaune'), RIEN)).join(''));
    s += K.cases(1376, { cote: 104, jeu: 50, x: 540, z: 78, rx: 20, marque: 0, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 20, K.o(5)) + plaque(x - 2, y + 2, i + 1) });
    return s + K.pied({ z: 20, w: 700, f: CL });
    /** Le numéro d'une soucoupe : un carré rose, quand les étages ont des ronds jaunes. */
    function plaque(x, y, n) { return K.g(x, y, Fq(-25, -25, 50, 50, '#ff9cc2', 9, '#ffffff', 4.4) + K.t(0, 3, n, 38, { w: 900 }), 1, -6); }
    function place(x, y, t) { return calcul(K, x - 96, y, t, 42, { w: 800, f: K.ROUGE, k: 1.02 }).svg; }
    /** Une soucoupe et son pilote, centrée sur sa coque. */
    function soucoupe(i, t) { let g = ''; const V = nb ? '#ffffff' : [c('vert'), '#ffb3d1', '#8fd0ff', c('vert'), '#ffd08a', '#c9a6ff'][i];
      // La bulle, le pilote.
      g += F('M-62 -20C-66 -104 66 -104 62 -20Z', nb ? '#ffffff' : '#cdf3f5'); const tete = i % 3 === 1 ? 'M-26 -22C-34 -72 34 -72 26 -22Z' : 'M-18 -20C-20 -36 -36 -40 -34 -58C-32 -76 32 -76 34 -58C36 -40 20 -36 18 -20Z'; g += F(tete, V);
      if (i === 0) g += [-1, 1].map(k => K.g(k * 15, -52, K.ov(0, 0, 11, 14, E, RIEN) + K.ro(3, -5, 4, '#ffffff', RIEN), 1, k * 18)).join('') + D('M-6 -30q6 5 12 0', 3.4);
      if (i === 1) g += K.ro(0, -46, 17, '#ffffff', K.o(3.4)) + K.ro(3, -44, 8, E, RIEN) + D('M-9 -26q9 6 18 0', 3.4);
      if (i === 2) g += [-18, 0, 18].map((x, k) => K.ro(x, k === 1 ? -58 : -50, 8.5, '#ffffff', K.o(3)) + K.ro(x + 2, k === 1 ? -57 : -49, 4, E, RIEN)).join('') + D('M-5 -30h11', 3.4);
      if (i === 3) g += K.r(-31, -62, 28, 18, E, 7, RIEN) + K.r(3, -62, 28, 18, E, 7, RIEN) + D('M-6 -56h12', 4) + D('M-8 -32q10 6 16 -2', 3.4);
      if (i === 4) g += D('M-22 -46q7 -8 14 0M8 -46q7 -8 14 0', 4) + K.ov(0, -30, 6, 5, nb ? '#777777' : '#8c1d3c', K.o(3));
      if (i === 5) g += [-1, 1].map(k => K.ov(k * 14, -52, 9, 12, '#ffffff', K.o(3)) + K.ro(k * 14 - 3, -50, 4.4, E, RIEN)).join('') + F('M-8 -34Q0 -38 8 -34Q6 -24 0 -24T-8 -34Z', '#8c1d3c', '#777777', 3);
      g += C(D('M-46 -52Q-40 -74 -22 -80', 6, '#ffffff'));
      // La coque et ses feux.
      g += F('M-74 -14H74L62 -28H-62Z', c('beton2'), '#dddddd') + suite(3, k => F(`M${-52 + k * 52 - 10} 46l-7 22h34l-7 -22Z`, c('beton2'), '#cccccc', 3.6)).join('') + Fv(0, 16, 118, 47, c('beton'), '#ffffff', 5) + C(K.p('M-112 26C-90 68 90 68 112 26C80 52 -80 52 -112 26Z', '#c3b1e2', RIEN));
      g += [-1, 1].flatMap(k => [K.ro(k * 92, 12, 8, c('jaune'), K.o(3)), K.ro(k * 78, 34, 6, c('rose'), K.o(3))]).join('') + calcul(K, -4, 24, t, 54, { w: 900, k: 1.02 }).svg;
      return g; }
    /** Une vache qui attend le bus. Les sabots en (x, y). */
    function vache(x, y) { const B = nb ? '#ffffff' : '#fffaf2'; let g = [-52, -30, 34, 54].map(a => F(`M${a - 7} -40h14v40h-14Z`, B, '#ffffff', 4)).join('') + D('M66 -78C84 -84 82 -50 76 -40', 5) + F('M-64 -96H58C74 -94 74 -40 60 -36H-60C-74 -40 -76 -92 -64 -96Z', B) + F('M6 -95C2 -70 40 -66 46 -94ZM-34 -37C-34 -56 -6 -58 -4 -37Z', E, '#bbbbbb', 3);
      g += K.g(-70, -100, F('M-26 -26C-44 -34 -48 -14 -34 -12ZM26 -26C44 -34 48 -14 34 -12Z', B, '#ffffff', 4) + F('M-18 -32l-8 -16l16 10ZM18 -32l8 -16l-16 10Z', c('jaune'), '#ffffff', 3.4) + F('M-26 -22C-24 -42 24 -42 26 -22L22 12C20 24 -20 24 -22 12Z', B) + F('M-23 4C-20 -6 20 -6 23 4C26 24 -26 24 -23 4Z', '#ffb3c0', '#ffffff', 3.6) + K.ro(-8, 8, 2.8, E, RIEN) + K.ro(8, 8, 2.8, E, RIEN) + K.ro(-11, -16, 4.6, E, RIEN) + K.ro(11, -16, 4.6, E, RIEN)); return K.g(x + 6, y, g, .7, 0, -.7); } },
  etapes: ['On cherche les deux carrés parfaits qui entourent le nombre sous la racine. 1 : 25 &lt; 30 &lt; 36, donc entre 5 et 6 (S). 2 : 9 &lt; 15 &lt; 16, entre 3 et 4 (I). 3 : 49 &lt; 50 &lt; 64, entre 7 et 8 (P). 4 : 81 &lt; 90 &lt; 100, entre 9 et 10 (H). 5 : 16 &lt; 19 &lt; 25, entre 4 et 5 (O). 6 : 4 &lt; 7 &lt; 9, entre 2 et 3 (N).', 'La racine n’est pas la moitié : la moitié de 15 dépasse 7, bien trop haut ! Le mot est SIPHON.'] };
