// UN MOINS — des poissons de bois à la pêche de la kermesse. Sur chaque tête la probabilité d'un évènement, sur une autre queue celle de son contraire : 1 − p. On saute de l'une à l'autre, cinq fois, et l'on revient au départ : la boucle fermée dit qu'on a juste.
// Les pièges : garder la même probabilité (1/6 et 1/6) ; 3/8 donne 3/5 (favorables sur défavorables) ; 1 − 0,35 = 0,75 (retenue oubliée) ; 1 − 0,08 = 0,2. Qui se trompe tombe sur un poisson dont la tête ne mène nulle part.
// Unicité : verifier() cherche, à chaque saut, toutes les queues dont la valeur complète la tête à 1 (en fractions exactes) : une seule, et le cinquième poisson ramène au premier. Les têtes des quatre leurres n'ont aucun complément.
import { FR, P, RIEN, casesA, couronne, crayon, egale, exige, frac, n1, pastille, seul, signes, suite, titre } from '../outils-7-18.mjs';
/** Une valeur : fraction [a, b], décimal « 0,35 » ou pourcentage « 45 % ». */
const val = (v) => Array.isArray(v) ? P(...v) : /%/.test(v) ? P(parseInt(v), 100) : P(Math.round(parseFloat(v.replace(',', '.')) * 100), 100), moins = (v) => { const p = val(v); return P(p.b - p.a, p.b); };
/** Les poissons : la queue, la tête, la lettre, la couleur, le sens (1 : il regarde à droite), sa place. */
const ROI = { q: [7, 10], h: [3, 8], f: 'jaune', s: 1, x: 213, y: 520 };
const POISSONS = [{ q: '0,65', h: '45 %', l: 'O', f: 'corail', s: 1, x: 213, y: 713 }, { q: [1, 6], h: '0,6', l: 'M', f: 'creme', s: -1, x: 525, y: 701 }, { q: '0,75', h: [2, 9], l: 'B', f: 'jaune', s: 1, x: 838, y: 717 },
  { q: [5, 8], h: '0,35', l: 'S', f: 'creme', s: -1, x: 213, y: 899 }, { q: '55 %', h: [1, 6], l: 'N', f: 'corail', s: 1, x: 525, y: 891 }, { q: '0,92', h: [3, 10], l: 'E', f: 'vert', s: -1, x: 838, y: 905 },
  { q: [5, 6], h: '0,08', l: 'D', f: 'vert', s: 1, x: 213, y: 1083 }, { q: [3, 5], h: '15 %', l: 'A', f: 'jaune', s: -1, x: 525, y: 1077 }, { q: '0,2', h: [4, 7], l: 'I', f: 'corail', s: 1, x: 838, y: 1091 }];
const suivant = (p) => seul([ROI, ...POISSONS], q => egale(val(q.q), moins(p.h)), 'après ' + (p.l || 'le roi')), chemin = () => { const L = []; let p = suivant(ROI); while (p !== ROI) { exige(L.length < 9, 'une boucle'); L.push(p); p = suivant(p); } return L; };
export default { nom: 'Un moins', reponse: 'SONDE', dur: 1, maths: ['probabilité de l’évènement contraire : 1 − p'], mecanisme: 'sauter de la tête à la queue qui fait 1', monde: 'la pêche à la ligne d’une kermesse, des poissons de bois peint, un chat forain bien déçu', source: '4e, chapitre 18',
  police: 'baloo-2', polices: ['chango'], C: { encre: '#17324a', eau: '#4cc3c8', eau2: '#79d8d8', toile: '#e8433f', creme: '#fff4dc', bois: '#c9854a', jaune: '#ffd257', corail: '#ff9478', vert: '#b5e08a', chat: '#8d93b0', corr: '#c4004f' },
  NB: { eau: '#ffffff', eau2: '#ffffff', toile: '#cccccc', creme: '#ffffff', bois: '#e4e4e4', jaune: '#ffffff', corail: '#ffffff', vert: '#ffffff', chat: '#d6d6d6' },
  consigne: 'Pars du poisson couronné. Sa tête porte la probabilité d’un évènement. Quelle queue porte celle du contraire ? Saute là, écris sa lettre, et continue jusqu’au départ.',
  pouce: 'Un évènement et son contraire : leurs deux probabilités font toujours 1 en tout.',
  verifier: () => { const C = chemin(), L = POISSONS.filter(p => !C.includes(p)); exige(L.length === 4 && L.every(p => ![ROI, ...POISSONS].some(q => egale(val(q.q), moins(p.h)))), 'un leurre mène quelque part'); return C.map(p => p.l).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, F, Fr, Fv, Fq, C, D, T } = crayon(K, 4.4), B8 = { w: 700 };
    let s = K.fond(c('creme')) + C(suite(8, i => K.r(-30 + i * 140, -40, 70, 655, '#ffe7bd', 0, RIEN)).join(''));
    // ── Le bassin. ──
    s += F('M-40 620Q-40 610 -20 610H1070Q1090 610 1090 620V1640H-40Z', c('eau')) + C([[90, 634, 150], [440, 640, 90], [660, 636, 80], [330, 792, 130], [690, 790, 150], [60, 986, 90], [700, 984, 120], [360, 1160, 150], [690, 1176, 110], [400, 980, 60]].map(([x, y, w]) => K.p(`M${x - w / 2} ${y}q${w / 8} -12 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0`, 'none', K.o(5, '', c('eau2')))).join(''));
    // ── Le store, l'enseigne. ──
    s += suite(11, i => F(`M${-50 + i * 105} -40h105v78q-52 46 -105 0Z`, i % 2 ? c('creme') : c('toile'), i % 2 ? '#ffffff' : '#cccccc', 4)).join('');
    s += titre(K, 66, 146, 'Un moins', 92, { F: 'chango', a: 'start', f: c('toile'), bord: c('creme'), be: 12, ombre: E, dx: 4, dy: 6 });
    s += Fr(912, 146, 60, c('toile'), '#cccccc', 5) + (nb ? '' : [0, 1, 2, 3].map(i => K.p(`M912 146L${n1(912 + 60 * Math.cos(i * 1.571 - .3))} ${n1(146 + 60 * Math.sin(i * 1.571 - .3))}A60 60 0 0 1 ${n1(912 + 60 * Math.cos(i * 1.571 + .3))} ${n1(146 + 60 * Math.sin(i * 1.571 + .3))}Z`, c('creme'), K.o(3))).join('')) + Fr(912, 146, 60, 'none', 'none', 5) + Fr(912, 146, 42, c('creme'), '#ffffff', 4.4) + K.t(912, 149, K.n, 44, { w: 800 });
    s += signes(K, 688, 160, 50, (p) => F('M-22 0C-10 -16 8 -16 16 -2L26 -12V12L16 2C8 16 -10 16 -22 0Z', p ? c('toile') : '#ffffff', p ? '#666' : '#ffffff', 3.4) + K.ro(-11, -2, 2.4, p && !nb ? '#ffffff' : E, RIEN));
    s += K.consigne(66, 210, 918, 206, { z: 43, w: 600, lh: 1.14, css: 'letter-spacing:-.3px' });
    // ── Le chat forain, accoudé au bassin, et le bouchon qui n'a rien pris. ──
    s += chat(800, 612);
    s += poisson(ROI) + POISSONS.map(poisson).join('') + solution();
    // ── Le comptoir et les cases. ──
    s += Fq(-60, 1192, 1180, 470, c('bois'), 0) + Fq(-60, 1192, 1180, 34, nb ? '#ffffff' : '#e0a566', 0) + C([1272, 1350, 1428].map(y => D(`M-40 ${y}H1090`, 3, '#a86a35')).join('')) + Fq(110, 1254, 830, 222, c('creme'), 20);
    s += casesA(K, suite(5, i => [166 + i * 150, 1332]), { cote: 116, rx: 14, z: 88, e: 5 }) + ['1er', '2e', '3e', '4e', '5e'].map((t, i) => K.t(224 + i * 150, 1298, `${t[0]}<tspan font-size="25" dy="-12">${t.slice(1)}</tspan><tspan dy="12"> saut</tspan>`, 38, { w: 700 })).join('');
    return s + Fq(60, 1494, 930, 60, c('creme'), 12, '#ffffff', 3) + K.pied({ w: 600, z: 21 });
    function poisson(p) { const f = c(p.f), u = p.s, X = (v) => u * v, V = (v, x, y) => Array.isArray(v) ? frac(K, x, y, v[0], v[1], 42, B8) : K.t(x + (x > 0 ? 6 : 0), y + 3, v.replace(' ', '\u202f'), 40, { ...B8, ls: x > 0 ? -1.4 : -.5 }); const m = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (t, a, b) => `${n1(u * a)} ${b}`);
      let g = p === ROI ? '' : C(K.p(m('M-150 78 Q0 104 146 74 Q60 120 -20 112 Q-110 108 -150 78 Z'), '#2aa0a8', `${RIEN} opacity=".5"`));
      g += D(m('M8 -76 L8 -88'), 5) + K.ro(X(8), -97, 10, 'none', K.o(5, '', nb ? '#111' : '#7a4a22'));
      g += F(m('M-58 -20 C-80 -44 -122 -72 -164 -64 Q-160 0 -164 64 C-122 72 -80 44 -58 20 Z'), f) + F(m('M-66 0 C-50 -58 0 -78 56 -76 C110 -74 148 -34 152 -4 C148 34 110 74 56 76 C0 78 -50 58 -66 0 Z'), f);
      g += D(m('M42 -72 Q64 0 42 72'), 3.6) + D(m('M144 34 Q132 42 122 36'), 4) + (nb ? '' : K.ro(X(-28), -40, 7, '#ffffff', RIEN) + K.ro(X(-4), -56, 6, '#ffffff', RIEN) + K.ro(X(-30), 40, 7, '#ffffff', RIEN) + K.ro(X(-6), 56, 6, '#ffffff', RIEN));
      g += Fr(X(104), -48, 11, '#ffffff', '#ffffff', 3) + K.ro(X(106), -48, 5, E, RIEN);
      g += V(p.q, X(-115), 0) + V(p.h, X(95), 8) + (p.l ? pastille(K, X(-8), 0, p.l, 33, { f: '#ffffff', z: 48, w: 800 }) : F(couronne(X(-8), 24, 58, 44), nb ? '#cccccc' : c('toile'), '#cccccc', 4) + [-1, 0, 1].map(k => K.ro(X(-8) + k * 17, 12, 4, '#ffffff', RIEN)).join(''));
      return K.g(p.x, p.y, g, .91); }
    /** Le corrigé : le même numéro sur une tête et sur la queue qui la complète. */
    function solution() { const L = [ROI, ...chemin(), ROI], n = (x, y, i) => K.ro(x, y, 23, '#ffffff', K.o(5, '', nb ? '#555' : K.ROUGE)) + K.t(x, y + 2, i < 5 ? i + 1 : 6, 36, { w: 800, f: nb ? '#111' : K.ROUGE }); return K.corr(L.slice(0, -1).map((p, i) => n(p.x + p.s * 134, p.y - 44, i) + n(L[i + 1].x - L[i + 1].s * 104, L[i + 1].y - 66, i)).join('')); }
    function chat(x, y) { const P = c('chat'), V = nb ? '#ffffff' : '#dfe2f0'; let g = '';
      g += F('M-92 0C-96 -50 -62 -76 0 -76S96 -50 92 0Z', nb ? '#ffffff' : c('toile'), '#ffffff') + [-52, -18, 18, 52].map(v => D(`M${v} -70V0`, 5, nb ? E : c('creme'))).join('');
      g += F('M-66 -150L-74 -206L-34 -184Q0 -194 34 -184L74 -206L66 -150C76 -104 40 -70 0 -70S-76 -104 -66 -150Z', P, '#d6d6d6') + F('M-34 -110C-34 -84 -16 -76 0 -76S34 -84 34 -110C24 -122 10 -120 0 -112C-10 -120 -24 -122 -34 -110Z', V, '#ffffff', 3.4);
      g += [-30, 30].map(u => Fr(u, -138, 17, '#ffffff', '#ffffff', 3.4) + K.ro(u - 5, -131, 8, E, RIEN) + D(`M${u - 19} -148q19 ${u < 0 ? -4 : -4} 38 0`, 5)).join('') + F('M-9 -118H9L0 -108Z', '#ff9478', '#999999', 3) + D('M-14 -88Q0 -98 14 -88', 4) + D('M-38 -106L-78 -112M-38 -98L-74 -92M38 -106L78 -112M38 -98L74 -92', 2.8);
      // Son canotier, posé de travers.
      g += K.g(0, -186, Fv(0, 6, 78, 13, c('jaune')) + F('M-42 4V-34Q0 -44 42 -34V4Q0 14 -42 4Z', c('jaune')) + F('M-42 4V-12Q0 -2 42 -12V4Q0 14 -42 4Z', c('toile'), '#bbbbbb', 3.4), 1, -7);
      g += Fv(-62, -4, 30, 17, P, '#d6d6d6') + Fv(66, -4, 30, 17, P, '#d6d6d6') + D('M-72 -8v10M-56 -8v10M58 -8v10M74 -8v10', 3);
      return K.g(x, y, g, .88) + D(`M${x - 56} ${y - 10}L222 414`, 7, nb ? E : '#7a4a22') + D('M222 414V430', 3) + D(`M${x - 74} ${y - 6}q8 8 20 6`, 3); } },
  etapes: ['Un évènement et son contraire se partagent toute la chance : la seconde probabilité vaut 1 − la première.', `1 − ${FR(3, 8)} = ${FR(5, 8)}, S. 1 − 0,35 = 0,65, O. 100 % − 45 % = 55 %, N. 1 − ${FR(1, 6)} = ${FR(5, 6)}, D. 1 − 0,08 = 0,92, E.`, `Enfin 1 − ${FR(3, 10)} = ${FR(7, 10)} : on retombe sur le poisson couronné, la boucle est juste. Le mot est SONDE.`] };
