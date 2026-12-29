// LES ROUAGES MENTEURS — huit roues dentées qui s'entraînent, une durée gravée deux fois sur chacune : en heures à virgule, puis en heures et minutes. Trois roues mentent ; on les barre, et l'on lit les autres dans l'ordre des flèches.
// LE piège du chapitre : 1,2 h n'est pas 1 h 20 min (c'est 1 h 12 min, écrit sur une autre roue). La clef est sur l'établi, comme exemple : 0,1 h = 6 min.
// Unicité : verifier() refait chaque conversion à partir de ce qui est gravé. Cinq cases, cinq roues honnêtes ; et des huit lettres, dans cet ordre, on ne tire aucun autre mot de cinq lettres (cherché au dictionnaire).
import { H, RIEN, crayon, duree, exige, jeton, signes, suite, vers } from '../outils-6-13.mjs';
// Une roue : [heures à virgule, minutes gravées, lettre, x, y]. Deux roues qui se suivent ont leurs centres à 248, les autres sont plus loin : elles ne se touchent pas.
const ROUES = [['1,5', H(1, 30), 'B', 200, 462], ['1,2', H(1, 20), 'R', 448, 462], ['0,25', 15, 'I', 696, 462], ['0,5', 50, 'N', 835, 667], ['2,1', H(2, 6), 'L', 590, 706], ['0,75', 45, 'L', 342, 712], ['2,4', H(2, 40), 'O', 200, 915], ['1,2', H(1, 12), 'E', 440, 977]];
const enMinutes = (v) => { const [h, d] = v.split(','); return h * 60 + d * 60 / 10 ** d.length; };
const honnete = ([v, m]) => Math.abs(enMinutes(v) - m) < 1e-9;
export default { nom: 'Les rouages menteurs', reponse: 'BILLE', dur: 2, maths: ['heures à virgule, heures et minutes'], mecanisme: 'barrer les roues, suivre la chaîne', monde: 'l’établi d’une pie horlogère, ses roues de laiton et sa loupe', source: '6e, chapitre 13',
  police: 'dm-sans', polices: ['abril-fatface', 'barlow-condensed'], C: { encre: '#13263a', feutre: '#1f7a78', feutre2: '#17605f', laiton: '#e9b949', laiton2: '#b97f22', creme: '#fff6df', nuit: '#22395e', rouge: '#d8472f', corr: '#d02a1e' },
  NB: { feutre: '#ffffff', feutre2: '#ffffff', laiton: '#e6e6e6', laiton2: '#bdbdbd', creme: '#ffffff', nuit: '#bcbcbc', rouge: '#ffffff' },
  consigne: 'Barre les roues dont les deux durées ne sont pas égales. Suis les flèches et écris les lettres qui restent.', pouce: 'Un dixième d’heure fait 6 minutes. Alors, deux dixièmes d’heure ?',
  verifier: () => { ROUES.slice(1).forEach((r, i) => exige(Math.abs(Math.hypot(r[3] - ROUES[i][3], r[4] - ROUES[i][4]) - 248) < 1, `les roues ${i + 1} et ${i + 2} ne se touchent pas`)); ROUES.forEach((r, i) => ROUES.slice(i + 2).forEach(q => exige(Math.hypot(r[3] - q[3], r[4] - q[4]) >= 266, 'deux roues qui ne se suivent pas se touchent'))); return ROUES.filter(honnete).map(r => r[2]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 4), T = 'abril-fatface', B = 'barlow-condensed', clair = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : c('feutre')) + C(K.grain(.16, '#0c3a3a')) + C(K.r(24, 24, 1002, 1452, 'none', 26, K.o(4, 'stroke-dasharray="14 10"', '#4ba39d')));
    s += K.t(66, 96, 'Les rouages menteurs', 76, { F: T, a: 'start', f: nb ? '#fff' : c('laiton'), q: `stroke="${E}" stroke-width="${nb ? 7 : 10}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(930, 92, roue(K, 48, 14) + Fr(0, 0, 36, c('creme')) + K.t(0, 1, K.n, 42, { F: B, w: 700 }));
    s += K.consigne(66, 152, 800, 150, { z: 42, w: 700, lh: 1.14, v: 'center', f: clair }) + signes(K, 892, 208, 40, p => K.g(0, 0, roue(K, 13, 8, p ? (nb ? '#111' : c('laiton')) : nb ? '#fff' : '#17605f', 3) + K.ro(0, 0, 4.4, p && nb ? '#fff' : E, RIEN)));
    // ── Les outils oubliés sur le feutre. ──
    s += K.g(66, 1190, K.r(-6, -8, 128, 20, c('rouge'), 9, K.o(4)) + K.r(122, -4, 96, 11, nb ? '#fff' : '#c9d3dc', 2, K.o(3.6)) + D('M14 -7v18M30 -7v18M46 -7v18', 3), 1, -7) + K.g(330, 1176, vis(K), 1, 20) + K.g(76, 1080, vis(K), .9, -30) + K.g(985, 1236, vis(K), .8, 60) + K.g(898, 428, D('M0 0C10 -4 12 8 2 12C-14 16 -22 -4 -10 -16C8 -30 34 -14 32 10C28 38 -10 46 -32 26C-56 0 -40 -44 -2 -48C44 -50 66 -8 58 24', 5, '#e9b949')) + K.g(958, 512, vis(K), .9, 40);
    // ── La clef qui remonte tout. ──
    s += K.g(32, 462, F('M44 -9H20C18 -40 -34 -44 -34 -14C-34 -6 -24 0 -24 0C-24 0 -34 6 -34 14C-34 44 18 40 20 9H44Z', c('laiton2'), '#bdbdbd') + Fr(-8, -17, 8, nb ? '#fff' : c('feutre')) + Fr(-8, 17, 8, nb ? '#fff' : c('feutre')));
    // ── La pie, puis les roues. ──
    s += K.g(806, 1000, pie(K));
    s += ROUES.map(([v, m, l, x, y], i) => K.g(x, y, roue(K, 115, 26, undefined, 4, i % 2 ? 180 / 26 : 0) + Fr(0, 0, 114, c('creme'), '#ffffff', 3) + (nb ? '' : K.ro(0, 0, 107, 'none', K.o(2.4, '', '#e4cf9c')))
      + K.t(0, -64, `${v}\u00a0h`, 63, { F: B, w: 700 }) + K.t(0, 50, duree(m).replace(/h.(\d).min/, 'h\u00a00$1\u00a0min'), 45, { F: B, w: 700 }) + jeton(K, 0, -5, l, 27, { F: B, z: 44, fond: nb ? '#fff' : c('laiton'), e: 3.4 })
      + (honnete([v, m]) ? '' : K.corr(K.p('M-84 -84L84 84', 'none', K.o(11, 'opacity=".85"', K.ROUGE)))))).join('');
    // ── Les flèches, d'une roue à l'autre. ──
    s += suite(7, i => { const [a, b] = [ROUES[i], ROUES[i + 1]], x = (a[3] + b[3]) / 2, y = (a[4] + b[4]) / 2; return K.g(x, y, K.ro(0, 0, 19, nb ? '#111' : c('rouge'), K.o(3)) + K.p('M-8 0H7M0 -8L8 0L0 8', 'none', K.o(4.6, '', '#ffffff')), 1, Math.atan2(b[4] - a[4], b[3] - a[3]) * 180 / Math.PI); }).join('') + K.g(76, 462, K.ro(0, 0, 19, nb ? '#111' : c('rouge'), K.o(3)) + K.p('M-8 0H7M0 -8L8 0L0 8', 'none', K.o(4.6, '', '#ffffff')));
    // ── Le secret de la maison. ──
    s += K.g(780, 1168, F('M-196 -48H196V48H-196Z', '#ffffff') + C(K.p('M-184 -36H184V36H-184Z', 'none', K.o(2.6, '', c('laiton2')))) + K.t(0, 2, '0,1 h = 6 min', 60, { F: B, w: 700 }), 1, -3);
    s += K.cases(1340, { cote: 104, jeu: 62, z: 82, F: B, marque: 0, dessin: (x, y, k) => Fr(x + k / 2, y + k / 2, 77, c('laiton'), '#ffffff') + K.r(x, y, k, k, '#fff', 8, K.o(4)) });
    return s + K.pied({ z: 21, w: 500, f: clair }); },
  etapes: ['Un dixième d’heure, c’est 6 min. Donc 2,1 h = 2 h 06 min et 1,2 h = 1 h 12 min : L et E. Et 1,5 h = 1 h 30 min, 0,25 h = 15 min, 0,75 h = 45 min : B, I, L.', 'Les menteurs : 1,2 h ne fait pas 1 h 20 min ; 0,5 h fait 30 min ; 2,4 h font 2 h 24 min.', 'Dans l’ordre des flèches : B, I, L, L, E. La pie adore ce qui brille : même une BILLE.'] };
/** Une roue dentée de rayon r, à n dents ; a : son décalage. */
function roue(K, r, n, f = K.nb ? '#e6e6e6' : '#e9b949', e = 4, a = 0) { const p = 360 / n, h = Math.min(15, r * .28), P = (k, R) => vers([0, 0], k, R).map(K.n1).join(' '); return K.p('M' + suite(n, i => { const t = a + i * p; return `${P(t - p * .3, r)}L${P(t - p * .19, r + h)}L${P(t + p * .19, r + h)}L${P(t + p * .3, r)}`; }).join('L') + 'Z', f, K.o(e)); }
/** Une petite vis. */
function vis(K) { return K.ro(0, 0, 15, K.nb ? '#fff' : '#c9d3dc', K.o(3.4)) + K.p('M-9 0H9', 'none', K.o(4)); }
/** La pie horlogère, de profil, sa loupe à l'œil ; le milieu du corps en (0, 0). */
function pie(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, D, C, T } = crayon(K, 4), n = c('nuit'), g = '#bcbcbc', bleu = nb ? '#dcdcdc' : '#3f7fd0';
  // La queue, longue, puis le corps blanc et son plastron.
  let s = F('M96 40C160 30 212 -10 238 -70L252 -58L246 -40C260 -48 262 -40 262 -34C240 40 176 92 104 96Z', bleu, '#dcdcdc') + D('M118 70C180 56 222 12 246 -40', 3.4);
  s += F('M-60 -84C-110 -30 -104 74 -30 118H70C128 96 140 30 118 -20C104 -56 60 -100 0 -108Z', '#ffffff') + F('M-60 -84C-88 -52 -96 -14 -90 18C-60 34 -22 30 0 6C20 -20 30 -60 24 -98C-4 -118 -40 -108 -60 -84Z', n, g);
  s += F('M10 -62C62 -78 122 -40 134 26C138 60 128 84 112 96C84 90 40 60 22 20C12 -6 6 -36 10 -62Z', n, g) + F('M34 -10C62 -4 96 28 114 78C80 68 46 38 34 -10Z', '#ffffff') + D('M50 14C70 24 92 48 104 70M46 -2C70 6 98 32 112 60', 3.2, bleu === '#dcdcdc' ? '#111' : bleu);
  // La tête et le bec, la loupe d'horloger.
  s += F('M-86 -92C-92 -140 -56 -172 -12 -168C28 -164 46 -130 32 -92C20 -60 -10 -50 -40 -54C-66 -56 -82 -70 -86 -92Z', n, g) + F('M-82 -128C-112 -130 -140 -116 -158 -92C-130 -88 -106 -88 -84 -92Z', nb ? '#fff' : '#51627d') + D('M-154 -92C-130 -104 -110 -108 -86 -108', 3.4);
  s += K.p('M-60 -138C-30 -160 10 -158 34 -128', 'none', K.o(6, '', nb ? '#111' : c('laiton'))) + Fr(-44, -116, 25, c('laiton'), '#ffffff') + K.ro(-46, -116, 16, '#ffffff', K.o(3.4)) + K.ro(-50, -115, 7.5, E, RIEN) + K.ro(-47, -118, 2.6, '#ffffff', RIEN);
  // L'aile qui tient une pince, et la petite roue au bout.
  s += D('M-124 -36L-176 -74M-130 -26L-184 -62', 5.4, nb ? '#111' : '#c9d3dc') + F('M-46 -34C-70 -14 -98 -18 -122 -44C-134 -46 -140 -34 -132 -24L-148 -20C-146 -10 -138 -4 -128 -6L-136 4C-130 14 -120 14 -112 10C-86 30 -56 28 -32 6Z', n, g) + D('M-124 -22C-108 -8 -88 -2 -66 -4M-116 -4C-104 4 -92 8 -78 8', 3.2, nb ? '#111' : bleu);
  return s + K.g(-194, -80, roue(K, 17, 9, undefined, 3.4) + K.ro(0, 0, 5, nb ? '#fff' : c('feutre'), K.o(3))); }
