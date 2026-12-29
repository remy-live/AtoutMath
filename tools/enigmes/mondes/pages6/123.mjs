// EN HAUT À QUELLE HEURE ? — cinq cabines de téléphérique affichent leur heure de départ et la durée du trajet ; on cherche l'heure d'arrivée au tableau. 9 h 50 et 25 min : 10 h 15.
// Les pièges, tous au tableau (il a pris le gel) : compter en base cent (9 h 75, 10 h 75, 13 h 60, 15 h 80), passer l'heure sans la changer (9 h 15).
// Unicité : verifier() ajoute la durée AFFICHÉE au départ AFFICHÉ, en minutes, et trouve une ligne et une seule du tableau ; l'élève qui compte en base cent lit TOEIU, qui n'est pas un mot.
import { H, RIEN, crayon, duree, exige, horaire, jeton, lettreDe, signes, suite } from '../outils-6-13.mjs';
const CABINES = [[H(9, 50), 25], [H(10, 35), 40], [H(13, 45), 15], [H(11, 40), 70], [H(15, 30), 50]];
// Le tableau, tel qu'il est écrit : [heures, minutes, lettre].
const TABLEAU = [[9, 15, 'S'], [9, 75, 'T'], [10, 15, 'R'], [10, 75, 'O'], [11, 15, 'A'], [12, 50, 'I'], [13, 60, 'E'], [14, 0, 'V'], [15, 80, 'U'], [16, 20, 'N']];
const VRAIES = TABLEAU.map(([h, m, l]) => [m < 60 ? H(h, m) : -H(h, m), l]), cent = ([d, t]) => { const h = Math.floor(d / 60) + Math.floor(t / 60), m = d % 60 + t % 60, q = TABLEAU.find(x => x[0] === h && x[1] === m); return q ? q[2] : '?'; };
const POS = [[196, 424], [536, 356], [196, 734], [536, 666], [196, 1044]];
export default { nom: 'En haut à quelle heure ?', reponse: 'RAVIN', dur: 1, maths: ['ajouter une durée à un horaire'], mecanisme: 'cinq cabines, un tableau gelé', monde: 'un téléphérique au-dessus des neiges, des marmottes en lunettes de ski', source: '6e, chapitre 13',
  police: 'fredoka', polices: ['lilita-one', 'barlow-condensed'], C: { encre: '#1f2a52', ciel: '#a9dff0', neige: '#ffffff', ombre: '#b9cbee', ombre2: '#8da7dd', cabine: '#ee5a3c', soleil: '#ffcf45', nuit: '#26336b', poil: '#d29a63', creme: '#fff3dc', corr: '#c2185b' },
  NB: { ciel: '#ffffff', neige: '#ffffff', ombre: '#eeeeee', ombre2: '#dcdcdc', cabine: '#ffffff', soleil: '#ffffff', nuit: '#ffffff', poil: '#d9d9d9', creme: '#ffffff' },
  consigne: 'À quelle heure chaque cabine <span style="white-space:nowrap">arrive-t-elle</span> en haut ? Cherche-la au tableau des arrivées et écris sa lettre.', pouce: 'De 9 h 50 à 10 h, combien de minutes ? Il en reste combien, après 10 h ?',
  verifier: () => { exige(CABINES.map(cent).join('') === 'TOEIU', 'la base cent a changé : ' + CABINES.map(cent).join('')); return CABINES.map(([d, t]) => lettreDe(VRAIES, d + t, 'l’arrivée')).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, A, D, C } = crayon(K, 4), T = 'lilita-one', B = 'barlow-condensed', n1 = K.n1;
    // ── Le ciel, le soleil, trois rangs de montagnes. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd3ec'], [.55, '#d9f2f6'], [1, '#ffffff']]));
    s += C(K.p('M-40 700L120 470L230 600L400 380L560 610L700 430L860 640L980 480L1090 620V1620H-40Z', c('ombre2'), 'stroke="none" opacity=".55"') + K.p('M400 380L560 610L470 590L430 640L380 560L320 600L300 511ZM120 470L230 600L160 590L120 640L70 542Z', '#ffffff', 'stroke="none" opacity=".8"'));
    s += A('M-40 1010L90 850L210 960L370 760L520 940L640 830L800 1000L1090 780V1620H-40Z', c('ombre'), '#ffffff') + C(K.p('M370 760L520 940L430 920L380 990L330 900L260 930ZM90 850L210 960L130 950L90 1000L30 924Z', '#ffffff', 'stroke="none" opacity=".9"'));
    s += F('M-40 1300C120 1240 260 1290 380 1262C480 1236 560 1100 716 1064L1090 1010V1620H-40Z', '#ffffff') + C(K.p('M-40 1360C160 1300 340 1360 520 1300S900 1200 1090 1230V1620H-40Z', '#e3ecfb', RIEN));
    s += C(suite(34, i => { const x = (i * 137) % 700, y = 320 + (i * 211) % 960; return K.ro(x, y, 3 + i % 3, '#ffffff', 'stroke="none" opacity=".9"'); }).join(''));
    // ── Le titre, coiffé de neige. ──
    s += K.t(66, 92, 'En haut à quelle heure ?', 74, { F: T, a: 'start', f: nb ? '#fff' : '#ffffff', q: `stroke="${E}" stroke-width="${nb ? 8 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += signes(K, 842, 140, 44, p => flocon(K, p)) + K.g(922, 74, Fr(0, 0, 44, c('soleil')) + K.t(0, 1, K.n, 46, { F: T }));
    s += K.consigne(66, 150, 760, 148, { z: 42, w: 600, lh: 1.14, v: 'center' });
    // ── Les trois câbles et la pente du dernier. ──
    s += [424, 734, 1044].map(y => K.p(`M-40 ${y + 47}L${720} ${n1(y - 105)}`, 'none', K.o(6))).join('');
    // ── Une marmotte qui attend la prochaine. ──
    s += K.g(556, 1106, attend(K));
    s += CABINES.map(([d, t], i) => K.g(...POS[i], cabine(K, i, d, t))).join('');
    // ── Le tableau des arrivées, un peu gelé. ──
    const x0 = 722, w = 262, y0 = 338, h = 91;
    s += Fq(x0 + 40, 1290, 24, 50, c('ombre2')) + Fq(x0 + w - 64, 1290, 24, 50, c('ombre2')) + F(`M${x0 + 4} 1346C${x0 + 20} 1318 ${x0 + 70} 1318 ${x0 + 104} 1332C${x0 + 150} 1322 ${x0 + 240} 1310 ${x0 + 262} 1346Z`, '#ffffff') + Fq(x0, y0 - 8, w, h * 10 + 62, c('nuit'), 16, '#ffffff', 4.6) + K.t(x0 + w / 2, y0 + 25, 'Arrivées', 46, { F: T, f: nb ? '#111' : c('soleil') });
    s += TABLEAU.map(([a, m, l], i) => { const y = y0 + 52 + i * h, bon = CABINES.some(q => q[0] + q[1] === H(a, m) && m < 60); return K.r(x0 + 12, y, w - 24, h - 9, '#ffffff', 8, K.o(3)) + K.t(x0 + 96, y + 43, `${a}\u00a0h\u00a0${String(m).padStart(2, '0')}`, 56, { F: B, w: 700 }) + jeton(K, x0 + w - 48, y + 41, l, 29, { F: T, z: 44, w: 400, e: 3.4, fond: nb ? '#fff' : c('soleil') }) + (bon ? K.corr(K.r(x0 + 8, y - 4, w - 16, h - 1, 'none', 11, K.o(8, '', K.ROUGE))) : ''); }).join('');
    s += F(`M${x0 - 14} ${y0 + 12}C${x0 - 26} ${y0 - 26} ${x0 + 20} ${y0 - 34} ${x0 + 44} ${y0 - 22}C${x0 + 80} ${y0 - 42} ${x0 + 130} ${y0 - 32} ${x0 + 150} ${y0 - 22}C${x0 + 190} ${y0 - 40} ${x0 + 240} ${y0 - 30} ${x0 + 262} ${y0 - 16}C${x0 + 288} ${y0 - 6} ${x0 + 280} ${y0 + 16} ${x0 + 264} ${y0 + 10}C${x0 + 250} ${y0} ${x0 + 236} ${y0 - 6} ${x0 + 214} ${y0 - 2}C${x0 + 150} ${y0 - 8} ${x0 + 100} ${y0 - 2} ${x0 + 40} ${y0}C${x0 + 20} ${y0 + 2} ${x0 + 8} ${y0 + 4} ${x0 + 4} ${y0 + 10}C${x0} ${y0 + 20} ${x0 - 10} ${y0 + 22} ${x0 - 14} ${y0 + 12}Z`, '#ffffff');
    // ── Les cases, dans la neige. ──
    s += K.cases(1372, { cote: 104, jeu: 62, z: 82, F: T, marque: 0, dessin: (x, y, k, i) => K.r(x, y, k, k, '#ffffff', 10, K.o(4.6)) + jeton(K, x - 4, y + 2, i + 1, 27, { F: T, z: 40, w: 400, fond: nb ? '#fff' : c('soleil') }) });
    return s + K.pied({ z: 21, w: 500 }); },
  etapes: ['On s’arrête à l’heure ronde. Cabine 1 : 9 h 50 et 10 min, 10 h ; encore 15 min, 10 h 15, lettre R. Cabine 2 : 25 min mènent à 11 h, il en reste 15, donc 11 h 15, lettre A.', 'Cabine 3 : 15 min mènent juste à 14 h, lettre V. Cabine 4 : 11 h 40, puis 12 h 40, puis 12 h 50, lettre I. Cabine 5 : 30 min mènent à 16 h, il en reste 20, donc 16 h 20, lettre N.', 'Vu d’en haut, quel RAVIN !'] };
/** Un flocon : la difficulté. */
function flocon(K, p) { const f = K.encre, d = suite(3, i => { const a = i * Math.PI / 3, x = 17 * Math.sin(a), y = 17 * Math.cos(a); return `M${K.n1(-x)} ${K.n1(-y)}L${K.n1(x)} ${K.n1(y)}`; }).join(''); return p ? K.ro(0, 0, 21, f, RIEN) + K.p(d, 'none', K.o(4.4, '', '#ffffff')) : K.ro(0, 0, 20, '#ffffff', K.o(3.4)) + K.p(d, 'none', K.o(3.4, '', K.nb ? '#999' : '#8da7dd')); }
/** Une marmotte, la tête en (0, 0) ; v : ses affaires. */
function marmotte(K, v) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, C } = crayon(K, 3.8), p = K.c('poil'), q = nb ? '#c4c4c4' : '#a66f3d', a = nb ? '#ffffff' : ['#ffcf45', '#3f9f8f', '#ee5a3c', '#7a5bc0', '#ffcf45'][v];
  let s = F('M-64 96C-66 50 -44 34 0 34S66 50 64 96Z', a, '#ffffff') + Fr(-34, -30, 14, p, '#d9d9d9') + Fr(34, -30, 14, p, '#d9d9d9') + F('M0 -46C34 -46 48 -20 48 6C48 34 28 48 0 48S-48 34 -48 6C-48 -20 -34 -46 0 -46Z', p, '#d9d9d9') + (nb ? '' : K.p('M0 -44C14 -44 18 -26 12 -12H-12C-18 -26 -14 -44 0 -44Z', q, RIEN));
  s += F('M0 8C24 2 36 16 32 30C26 44 10 44 0 40C-10 44 -26 44 -32 30C-36 16 -24 2 0 8Z', K.c('creme'), '#ffffff', 3.2) + K.r(-7, 30, 14, 16, '#ffffff', 2, K.o(2.8)) + K.p('M0 30V46', 'none', K.o(2.2)) + F('M-9 8Q0 2 9 8Q6 18 0 19Q-6 18 -9 8Z', E, '#111111', 2);
  if (v === 1 || v === 4) s += K.p('M-48 -6H48', 'none', K.o(7)) + F('M-40 -20H40Q46 4 28 8H12L0 0L-12 8H-28Q-46 4 -40 -20Z', nb ? '#eee' : '#ffb03b', '#eeeeee') + K.p('M-28 -8L-18 -16M14 -4L26 -16', 'none', K.o(4, '', '#ffffff'));
  else s += [-1, 1].map(k => K.ro(k * 19, -6, 8.4, '#ffffff', K.o(3)) + K.ro(k * 19 + (v === 2 ? -2 : 2), -6, 4.6, E, RIEN)).join('');
  if (v === 0) s += F('M-46 -22Q0 -44 46 -22Q50 -66 0 -70Q-50 -66 -46 -22Z', nb ? '#fff' : '#3f9f8f') + F('M-50 -18Q0 -40 50 -18L48 -32Q0 -54 -48 -32Z', '#ffffff') + Fr(0, -74, 13, '#ffffff');
  if (v === 2) s += F('M-52 16C-62 -60 62 -60 52 16C56 -6 44 -30 0 -32S-56 -6 -52 16Z', nb ? '#eee' : '#7a5bc0', '#eeeeee') + Fr(-50, 14, 12, '#ffffff') + Fr(50, 14, 12, '#ffffff');
  if (v === 3) s += F('M-48 -20Q0 -38 48 -20Q46 -70 0 -70T-48 -20Z', nb ? '#fff' : '#ee5a3c') + D('M-44 -34Q0 -50 44 -34', 5, '#ffffff', '#111111') + D('M0 -70q14 -10 18 -24', 5);
  return s; }
/** Une cabine pendue à son câble, le chariot en (0, 0). */
function cabine(K, i, d, t) { const nb = K.nb, c = K.c, { F, Fr, Fq, D, C } = crayon(K, 4), B = 'barlow-condensed';
  let s = D('M0 4V48', 9) + K.g(0, 0, Fq(-34, -10, 68, 18, c('ombre2'), 8), 1, -11.3) + [-22, 22].map(x => Fr(x, -9 - x * .2, 10, '#ffffff')).join('');
  // Les skis, dans leur panier ; la coque ; la baie vitrée et sa passagère.
  s += F('M-130 48H130C146 48 152 60 152 74V228C152 246 142 256 126 256H-126C-142 256 -152 246 -152 228V74C-152 60 -146 48 -130 48Z', c('cabine')) + F('M-116 34H116L132 50H-132Z', nb ? '#dcdcdc' : '#c23f27', '#dcdcdc');
  s += K.dans('baie' + i, '<rect x="-120" y="64" width="240" height="82" rx="14"/>', K.r(-120, 64, 240, 82, nb ? '#fff' : '#dff4fa', 14, RIEN) + skis(K, -86) + skis(K, 88) + K.g(0, 118, marmotte(K, i), .9)) + K.r(-120, 64, 240, 82, 'none', 14, K.o(4)) + C(K.p('M-108 92L-88 72M-108 112L-68 72M88 138L112 114', 'none', K.o(4, 'opacity=".8"', '#ffffff')));
  s += Fq(-142, 156, 284, 92, c('creme'), 8, '#ffffff', 3.6) + [['départ', horaire(d), 180], ['trajet', duree(t), 224]].map(([a, b, y]) => K.t(-128, y, a, 38, { F: B, w: 500, a: 'start' }) + K.t(128, y, b, 47, { F: B, w: 700, a: 'end' })).join('');
  return s + jeton(K, -116, 50, i + 1, 28, { F: 'lilita-one', z: 41, w: 400, fond: nb ? '#fff' : c('soleil') }); }
/** Des skis debout contre la vitre. */
function skis(K, x) { const nb = K.nb; return K.g(x, 100, [-9, 9].map(d => K.p(`M${d - 6} 60V-22Q${d - 5} -34 ${d} -34T${d + 6} -22V60Z`, nb ? '#eee' : '#3f9f8f', K.o(3))).join(''), 1, x < 0 ? -8 : 7); }
/** Une marmotte qui attend dans la neige, ses skis à la main ; la tête en (0, 0). */
function attend(K) { const nb = K.nb, { F, Fr, Fv, T, D } = crayon(K, 4), p = K.c('poil'), g = '#d9d9d9';
  let s = K.g(92, 26, [-10, 10].map(d => K.p(`M${d - 8} 92V-104Q${d - 7} -120 ${d} -120T${d + 8} -104V92Z`, nb ? '#fff' : '#ee5a3c', K.o(3.6)) + D(`M${d - 8} -60h16`, 4)).join(''), 1, 4);
  s += Fv(-26, 104, 24, 11, p, g) + Fv(26, 104, 24, 11, p, g) + F('M-40 20C-66 50 -62 102 -34 106H34C62 102 66 50 40 20Z', p, g) + F('M-24 44C-40 66 -34 100 0 100S40 66 24 44Z', K.c('creme'), '#ffffff', 3.2);
  s += T('M-44 46C-70 40 -84 20 -88 -8', 20, p, g) + K.g(0, 0, marmotte(K, 1).replace(/^<path[^>]*>/, '')) + F('M-46 30Q0 58 46 30L44 48Q0 74 -44 48Z', nb ? '#fff' : '#3f9f8f') + F('M18 52L40 48L48 88L24 92Z', nb ? '#fff' : '#3f9f8f');
  s += T('M46 56C62 66 76 62 90 54', 20, p, g);
  return s + F('M-118 128C-104 98 -72 104 -54 104C-30 92 -10 106 8 100C40 92 60 104 84 100C112 98 128 112 132 128Z', '#ffffff'); }
