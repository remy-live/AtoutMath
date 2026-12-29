// LA PENDULERIE — six coucous à aiguilles ; chaque oiseau crie le moment de la journée, et l'on cherche le réveil à chiffres qui dit la même heure. 7 h 20 le soir s'affiche 19:20, minuit vingt 00:20.
// Les pièges, qui ont tous leur réveil : oublier d'ajouter 12 l'après-midi (07:20), lire l'heure d'après quand la grande aiguille approche du 12 (15:50 pour 14:50), compter 12 h de trop le matin (16:05), prendre minuit vingt pour midi vingt (12:20).
// Unicité : verifier() relit l'heure sur les ANGLES des aiguilles, ajoute douze heures selon la bulle, et trouve un réveil et un seul. Six lettres différentes : le mot ne se finit pas tout seul, et minuit vingt est parmi les quatre premières horloges.
import { H, RIEN, affiche, aiguilles, cadran, crayon, exige, jeton, lettreDe, lire, signes, suite } from '../outils-6-13.mjs';
// Un coucou : [heure vraie, ce que crie l'oiseau].
const COUCOUS = [[H(14, 50), 'après-midi'], [H(10, 25), 'matin'], [H(0, 20), 'nuit'], [H(4, 5), 'matin'], [H(20, 10), 'soir'], [H(19, 20), 'soir']];
const REVEILS = [['20:10', 'R'], ['07:20', 'O'], ['10:25', 'I'], ['15:50', 'S'], ['04:05', 'E'], ['12:20', 'A'], ['14:50', 'P'], ['16:05', 'U'], ['00:20', 'V'], ['19:20', 'T']];
/** L'heure sur vingt-quatre heures, d'après le cadran et le cri. */
const vraie = (t, cri) => { const l = lire(aiguilles(t)), h = l / 60; return ['après-midi', 'soir'].includes(cri) ? l + 720 : (exige(cri !== 'nuit' || h < 5, 'la nuit ?'), l); };
export default { nom: 'La pendulerie', reponse: 'PIVERT', dur: 1, maths: ['lire l’heure, de 0 h à 24 h'], mecanisme: 'des aiguilles aux chiffres', monde: 'une pendulerie de la Forêt-Noire, six coucous qui ne savent pas se taire', source: '6e, chapitre 13',
  police: 'zen-maru-gothic', polices: ['oleo-script', 'share-tech-mono', 'rubik'], C: { encre: '#33211a', mur: '#cddcb2', sapin: '#3c6b4a', bois: '#b8703a', bois2: '#8a4b26', clair: '#eec48a', creme: '#fff8e6', rouge: '#cf4636', plume: '#4a9bb0', bec: '#f6b13c', corr: '#1d55b8' },
  NB: { mur: '#ffffff', sapin: '#8a8a8a', bois: '#ffffff', bois2: '#cfcfcf', clair: '#ffffff', creme: '#ffffff', rouge: '#dddddd', plume: '#ffffff', bec: '#ffffff' },
  consigne: 'Chaque coucou crie le moment de la journée. Quel réveil affiche la même heure que lui ? Écris sa lettre.', pouce: 'Après midi, la petite aiguille recommence un tour : 1 h devient 13 h. Et juste après minuit ?',
  verifier: () => COUCOUS.map(([t, cri]) => lettreDe(REVEILS, affiche(vraie(t, cri)), 'l’heure')).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 3.8), T = 'oleo-script';
    // ── Le papier peint : des sapins en rangs, et le lambris du bas. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + (nb ? '' : `<rect x="-30" y="-30" width="1110" height="1200" fill="${K.motif('pins', 96, 108, '<path d="M24 8L36 30H12ZM24 22L40 48H8ZM22 48h4v8h-4ZM72 62L84 84H60ZM72 76L88 102H56ZM70 102h4v8h-4Z" fill="#b9cc99"/>')}"/>`);
    s += Fq(-40, 1056, 1130, 560, c('bois2'), 0, '#ffffff') + C(suite(12, i => K.p(`M${10 + i * 94} 1066V1600`, 'none', K.o(3, 'opacity=".4"', '#5a2e17'))).join('')) + Fq(-40, 1050, 1130, 18, c('clair'), 0, '#ffffff');
    // ── L'enseigne : une planche pendue à ses chaînes. ──
    s += D('M150 -20V40M690 -20V40', 5, '#8a4b26') + F('M62 40Q420 26 778 40Q800 96 778 154Q420 168 62 154Q42 96 62 40Z', c('bois')) + C(K.p('M80 66Q300 52 420 62T760 60M84 126Q300 136 460 124T762 130', 'none', K.o(3, 'opacity=".5"', '#8a4b26')));
    s += K.t(420, 107, 'La pendulerie', 96, { F: T, w: 700, f: nb ? '#fff' : c('creme'), q: `stroke="${E}" stroke-width="${nb ? 8 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(916, 86, Fr(0, 0, 50, c('creme')) + K.ro(0, 0, 41, 'none', K.o(2.6, '', nb ? '#999' : c('bois'))) + K.t(0, 3, K.n, 48, { w: 900 }));
    s += K.consigne(66, 158, 790, 158, { z: 42, w: 700, lh: 1.14, v: 'center' }) + signes(K, 870, 206, 46, p => pomme(K, p));
    // ── Les six coucous. ──
    s += COUCOUS.map(([t, cri], i) => K.g(190 + (i % 3) * 322, 532 + (i > 2 ? 374 : 0), coucou(K, t, cri, i))).join('');
    // ── L'étagère des réveils. ──
    s += Fq(40, 1282, 970, 16, c('clair'), 4) + REVEILS.map(([h, l], i) => { const x = 66 + (i % 5) * 185.5, y = 1096 + (i / 5 | 0) * 100, bon = COUCOUS.some(q => affiche(vraie(...q)) === h); return D(`M${x + 24} ${y + 78}l-8 12M${x + 152} ${y + 78}l8 12`, 6) + Fq(x, y, 176, 80, nb ? '#fff' : ['#cf4636', '#3c6b4a', '#f6b13c'][(i * 2 + (i > 4 ? 1 : 0)) % 3], 18) + K.r(x + 8, y + 13, 113, 54, '#ffffff', 8, K.o(3)) + K.t(x + 64.5, y + 42, h, 38, { F: 'share-tech-mono' }) + jeton(K, x + 148.5, y + 40, l, 22.5, { z: 36, F: 'rubik', e: 3 }) + (bon ? K.corr(K.r(x - 5, y - 5, 186, 90, 'none', 22, K.o(8, '', nb ? '#555' : '#1d55b8'))) : ''); }).join('');
    // ── Les cases, sous leurs balanciers. ──
    s += K.cases(1370, { cote: 104, jeu: 48, z: 82, F: 'rubik', marque: 34, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, c('clair'), 12, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(3.6)) });
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#fff8e6' }); },
  marque: (K, i) => K.p('M0 -34V-16', 'none', K.o(5, '', K.nb ? '#111' : '#f6b13c')) + jeton(K, 0, 0, i + 1, 26, { z: 38, F: 'rubik', fond: K.nb ? '#fff' : '#f6b13c' }),
  etapes: ['L’après-midi et le soir, on ajoute 12 aux heures du cadran. Coucou 1 : 2 h 50, donc 14:50, lettre P. Coucou 5 : 8 h 10, donc 20:10, lettre R. Coucou 6 : 7 h 20, donc 19:20, lettre T.', 'Le matin, on ne change rien. Coucou 2 : 10:25, lettre I. Coucou 4 : 04:05, lettre E.', 'Coucou 3 : c’est la nuit, vingt minutes après minuit, un nouveau jour a commencé. Il est 00:20, lettre V.', 'Parmi les coucous se cachait un PIVERT.'] };
/** Une pomme de pin : la difficulté. */
function pomme(K, p) { const nb = K.nb, f = p ? (nb ? '#111' : '#8a4b26') : '#ffffff', t = K.o(2.4, '', p ? (nb ? '#fff' : '#eec48a') : K.encre); return K.p('M0 -20C16 -14 18 8 0 22C-18 8 -16 -14 0 -20Z', f, K.o(3)) + K.p('M-12 -4Q0 6 12 -4M-12 7Q0 16 12 7M-8 -13Q0 -6 8 -13', 'none', t); }
/** Un coucou de la Forêt-Noire ; le centre du cadran en (0, 0). */
function coucou(K, t, cri, i) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, Fq, D, C, T } = crayon(K, 3.8), T2 = c('bois2'), n1 = K.n1;
  // Les chaînes et leurs pommes de pin, derrière.
  let s = D('M-62 90V146M62 90V132', 3.4) + [[-62, 160], [62, 146]].map(([x, y]) => K.g(x, y, F('M0 -18C15 -12 16 8 0 20C-16 8 -15 -12 0 -18Z', c('bois2'), '#dddddd', 3.2) + K.p('M-10 -3Q0 5 10 -3M-10 7Q0 14 10 7', 'none', K.o(2.2, '', nb ? '#777' : '#eec48a')))).join('');
  s += D('M0 96V150', 6, '#f6b13c', '#111111') + jeton(K, 0, 148, i + 1, 26, { z: 38, F: 'rubik', fond: nb ? '#fff' : '#f6b13c' });
  // La maison.
  s += F('M-106 -78V96H106V-78L0 -176Z', c('bois')) + C(K.p('M-104 -44H104M-104 60H104M-104 -10H-92M92 -10H104M-104 26H-92M92 26H104M-62 -84H62', 'none', K.o(2.6, 'opacity=".55"', '#7c4322')));
  s += F('M-118 92H118L106 112H-106Z', T2, '#dddddd');
  // La lucarne ouverte, ses deux volets.
  s += K.p('M-30 -78V-112Q-30 -138 0 -138Q30 -138 30 -112V-78Z', nb ? '#777' : '#4a2413', K.o(3.6));
  // Le toit et sa frise.
  s += F('M0 -190L144 -62L128 -44L0 -156L-128 -44L-144 -62Z', [c('rouge'), c('sapin'), c('rouge'), c('sapin'), c('rouge'), c('sapin')][i], '#e4e4e4') + K.p(suite(9, k => { const u = (k - 4) / 4.6, x = u * 128, y = -161 + Math.abs(u) * 114; return `M${n1(x - 5)} ${n1(y)}h.1`; }).join(''), 'none', K.o(9, '', nb ? '#999' : '#fff8e6'));
  // L'oiseau, penché hors de sa lucarne.
  const pl = c('plume');
  s += T('M4 -92Q14 -100 20 -108', 26, pl) + F('M-4 -118C-4 -138 14 -148 30 -144C46 -140 52 -126 46 -112C40 -98 18 -96 4 -102Q-6 -108 -4 -118Z', pl) + F('M10 -142q-4 -16 -16 -16q4 8 4 16q-10 -6 -18 0q14 4 20 10Z', pl, '#dddddd', 3);
  s += F('M44 -128L74 -138L52 -119Z', c('bec'), '#ffffff', 3) + F('M44 -114L68 -102L48 -121Z', c('bec'), '#ffffff', 3) + K.ro(29, -127, 7.6, '#ffffff', K.o(2.6)) + K.ro(31.5, -127, 3.6, E, RIEN) + F('M-6 -84Q4 -100 22 -88Q14 -72 -6 -84Z', nb ? '#ddd' : '#357a8d', '#dddddd', 3);
  s += F('M-32 -78H32V-68H-32Z', c('clair'), '#ffffff', 3.4);
  // Le cadran.
  s += K.ro(0, 6, 88, c('clair'), K.o(4)) + cadran(K, 0, 6, 79, t, { fond: nb ? '#ffffff' : '#fffdf5', eb: 3.4, z: 36, w: 700, libre: true, lp: .41, k: .74, fn: nb ? '#666' : '#86471f', ep: 10, eg: 5.6, axe: 7.5 });
  // Ce qu'il crie.
  const w = { soir: 98, matin: 126, nuit: 98, 'après-midi': 200 }[cri];
  const x = 60, X = x + w, y = -212, Y = -156;
  return s + K.p(`M${x + 20} ${y}H${X - 20}Q${X} ${y} ${X} ${y + 20}V${Y - 20}Q${X} ${Y} ${X - 20} ${Y}H${x + 44}L${x + 18} ${Y + 20}L${x + 20} ${Y}Q${x} ${Y} ${x} ${Y - 20}V${y + 20}Q${x} ${y} ${x + 20} ${y}Z`, '#ffffff', K.o(3.6)) + K.t(x + w / 2, y + 28, cri, 37, { w: 900 }); }
