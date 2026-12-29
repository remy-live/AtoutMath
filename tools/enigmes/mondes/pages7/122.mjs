// ALLER-RETOUR ? — cinq phrases « si… alors… », toutes vraies. Si la réciproque l'est aussi, la phrase fait l'aller-retour ; sinon, c'est un aller simple. L'exemple est résolu, contre-exemple compris (un pigeon vexé).
// Les pièges : croire qu'une phrase vraie se retourne toujours ; oublier que (−3)² = 9. La quatrième phrase est le cœur du chapitre : le théorème de Pythagore a une réciproque vraie.
// Unicité : chaque phrase porte son test, que verifier() fait tourner : soit un contre-exemple calculé (15, −3…), soit l'équivalence essayée sur des centaines de cas. Les 32 suites de billets ont été passées au dictionnaire : aucun autre mot.
import { RIEN, alea, carresH, cerne, crayon, doux, exige, ombre, pastille, signes, suite } from '../outils-7-13.mjs';
/** Une phrase : son texte, les cas qu'on essaie, l'hypothèse, la conclusion, les lettres « aller simple » et « aller-retour ». */
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], N = suite(40, i => i), TR = suite(12, a => suite(12, b => suite(18, c => [a + 1, b + 1, c + 1]))).flat(2).filter(([a, b, c]) => a + b > c && a + c > b && b + c > a);
const PH = [
  { t: 'Si demain est dimanche,<br>alors aujourd’hui est samedi.', C: JOURS.map((j, i) => [j, JOURS[(i + 1) % 7]]), h: ([, d]) => d === 'dimanche', k: ([a]) => a === 'samedi', L: 'NC' },
  { t: 'Si un nombre entier finit par 0,<br>alors il est divisible par 5.', C: N, h: n => n % 10 === 0, k: n => n % 5 === 0, L: 'EB' },
  { t: 'Si <i>x</i> = 3,<br>alors <i>x</i>² = 9.', C: suite(21, i => i - 10), h: x => x === 3, k: x => x * x === 9, L: 'DI' },
  { t: 'Si ABC est rectangle en A,<br>alors BC² = AB² + AC².', C: TR, h: ([a, b, c]) => Math.abs(Math.acos((a * a + b * b - c * c) / (2 * a * b)) - Math.PI / 2) < 1e-9, k: ([a, b, c]) => c * c === a * a + b * b, L: 'VR' },
  { t: 'Si ce train est à Lyon,<br>alors il est en France.', C: [['Lyon', 'France'], ['Lille', 'France'], ['Rome', 'Italie'], ['Berlin', 'Allemagne']], h: ([v]) => v === 'Lyon', k: ([, p]) => p === 'France', L: 'EF' }];
/** 0 : aller simple ; 1 : aller-retour. */
const retour = ({ t, C, h, k }) => { exige(C.some(h) && C.every(x => !h(x) || k(x)), 'cette phrase doit être vraie : ' + t); return C.every(x => !k(x) || h(x)) ? 1 : 0; };
export default { nom: 'Aller-retour ?', reponse: 'CEDRE', dur: 1, maths: ['logique : si… alors…, réciproque, contre-exemple'], mecanisme: 'un billet simple ou un aller-retour', monde: 'un quai de gare sous la pluie, trois canards en chapeau melon et un pigeon vexé', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['limelight', 'jost'], C: { encre: '#141c3a', nuit: '#33508f', nuit2: '#3f5fa4', quai: '#8d9bbf', quai2: '#67779f', bord: '#ffd23f', creme: '#fff8e4', tableau: '#1b2650', corail: '#ff7a5c', canard: '#ffe07a', bec: '#ff9a3d', gris: '#b9c3da', corr: '#d3123f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', quai: '#ffffff', quai2: '#dddddd', bord: '#ffffff', creme: '#ffffff', tableau: '#ffffff', corail: '#dddddd', canard: '#ffffff', bec: '#cccccc', gris: '#dddddd' },
  consigne: 'Toutes ces phrases sont vraies. La réciproque est vraie aussi ? Prends l’aller-retour. Sinon, l’aller simple. Écris la lettre de chaque billet choisi.',
  pouce: 'Échange les deux bouts : si… (la fin), alors… (le début). Trouves-tu un cas où c’est faux ?',
  verifier: () => { exige(retour({ t: 'canard', C: ['canard', 'pigeon', 'chat'], h: x => x === 'canard', k: x => x !== 'chat' }) === 0, 'l’exemple'); return PH.map(p => p.L[retour(p)]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LI = 'limelight', cr = crayon(K, 4.4), { F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    let s = K.fond(c('nuit')) + C(suite(5, i => K.p(`M${-260 + i * 300} 1700L${100 + i * 300} -60H${230 + i * 300}L${-130 + i * 300} 1700Z`, c('nuit2'), RIEN)).join(''));
    { const q = alea(7); s += C(suite(90, () => { const x = q(-20, 1080), y = q(-20, 1330), l = q(22, 60); return K.p(`M${x} ${y}l${-l * .2} ${l}`, 'none', `stroke="#c9dcff" stroke-width="${q(2, 4)}" stroke-linecap="round" opacity="${q(.25, .6)}"`); }).join('')); }
    // ── La marquise, son enseigne et le numéro du quai. ──
    s += F('M-40 -40H1090V30H-40Z', c('tableau')) + suite(16, i => F(`M${-40 + i * 72} 30H${32 + i * 72}V44Q${-4 + i * 72} 74 ${-40 + i * 72} 44Z`, i % 2 ? c('creme') : c('corail'), i % 2 ? '#ffffff' : '#cccccc')).join('');
    s += D('M160 64V92M660 64V92', 7) + ombre(K, 'M66 90H748V214H66Z', 7, 9, .3) + Fq(66, 90, 682, 124, c('creme'), 14, '#ffffff', 5) + K.r(78, 102, 658, 100, 'none', 8, K.o(3.4)) + K.t(407, 156, 'Aller-retour ?', 88, { F: LI });
    s += D('M826 64V90', 7) + Fr(826, 148, 58, c('bord'), '#ffffff', 5) + K.t(826, 150, K.n, 58, { w: 800 }) + signes(K, 944, 106, 48, (p) => F('M-26 12C-26 -26 26 -26 26 12Q17 3 9 12Q0 3 -9 12Q-17 3 -26 12Z', p ? c('bord') : nb ? '#ffffff' : c('nuit'), p ? '#555555' : '#ffffff', 3.8), true);
    s += K.consigne(66, 230, 918, 160, { z: 43, w: 600, lh: 1.17, f: nb ? '#111' : '#ffffff', css: 'letter-spacing:.2px' });
    // ── Le tableau des départs. ──
    const Y = 396, X = [806, 922], ln = (i) => Y + 88 + i * 101;
    s += ombre(K, `M50 ${Y}H1000V${Y + 700}H50Z`, 8, 10, .3) + Fq(50, Y, 950, 698, c('tableau'), 18, '#ffffff', 6);
    const T1 = nb ? '#111' : c('creme'); s += ['aller', 'aller-'].map((t, j) => K.t(X[j], Y + 28, t, 38, { w: 700, f: T1 }) + K.t(X[j], Y + 62, ['simple', 'retour'][j], 38, { w: 700, f: T1 })).join('') + K.t(410, Y + 46, 'Si…, alors…', 46, { w: 700, f: T1 });
    s += exemple(ln(0)) + PH.map((p, i) => ligne(p, i, ln(i + 1) + 2)).join('');
    // ── Le quai : trois logiciens, un pigeon. ──
    s += F('M-40 1288H1090V1640H-40Z', c('quai')) + Fq(-40, 1284, 1130, 18, c('bord'), 0, '#dddddd') + C(suite(6, i => K.ov(90 + i * 180, 1316 + (i % 2) * 8, 60, 6, '#c5d0ec', `${RIEN} opacity=".7"`)).join(''));
    s += canard(150, 1312, 0) + canard(366, 1314, 1) + canard(560, 1312, 2) + pigeon(720, 1312);
    s += F(doux([[816, 1146], [990, 1146], [990, 1246], [842, 1246], [800, 1268], [816, 1226]], 14), '#ffffff', '#ffffff', 4.4) + K.t(903, 1174, 'Et moi,', 42, { w: 700 }) + K.t(903, 1218, 'alors ?', 42, { w: 700 });
    s += K.cases(1356, { cote: 108, jeu: 72, rx: 10, z: 88, x: 551, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 10, K.o(5)) + pastille(K, x - 26, y + 54, i + 1, 27, { f: c('bord'), z: 42, w: 800, dy: 1 }) });
    return s + K.pied({ w: 600, z: 21, f: E });
    /** Un logicien : col, cravate, chapeau melon, parapluie. Les palmes en (x, y) ; i : le blanc, le colvert, le petit jaune. */
    function canard(x, y, i) { const P = [nb ? '#ffffff' : '#fffaf0', nb ? '#ffffff' : '#cdbb9c', c('canard')][i], H = [P, nb ? '#cccccc' : '#2f9c74', P][i], B = c('bec'), q = [1, 1, .8][i], U = [c('corail'), nb ? '#ffffff' : '#ffffff', c('bord')][i]; let g = '';
      g += [-1, 1].map(k => D(`M${k * 16} -22V-6`, 7, B, '#111111') + F(`M${k * 16 - 6} -8Q${k * 16 + 20} -10 ${k * 16 + 24} 2H${k * 16 - 12}Z`, B, '#cccccc', 3.8)).join('');
      g += F('M-62 -84C-44 -84 -40 -98 -30 -104H26C52 -84 50 -18 0 -16C-44 -16 -66 -44 -78 -92Z', P);
      // Le parapluie, le manche dans l'aile.
      g += D('M56 -66V-206', 6.5) + F('M-52 -172C-46 -238 158 -238 164 -172Q146 -188 128 -172Q110 -188 92 -172Q74 -188 56 -172Q38 -188 20 -172Q2 -188 -16 -172Q-34 -188 -52 -172Z', U, i === 1 ? '#ffffff' : '#cccccc') + D('M20 -172Q28 -212 56 -221Q84 -212 92 -172M56 -221V-232', 3.6);
      g += K.g(0, 0, F('M-24 -112H24L20 -82L0 -72L-20 -82Z', '#ffffff') + F('M-7 -96H7L11 -56L0 -46L-11 -56Z', i === 1 ? c('corail') : c('nuit'), '#777777', 3.6));
      g += F('M-34 -78C-50 -40 -14 -30 14 -48C34 -58 54 -56 66 -66C60 -80 40 -78 26 -78C6 -92 -20 -94 -34 -78Z', P);
      g += Fr(0, -130, 33, H) + (i === 1 ? D('M-24 -106Q0 -94 24 -106', 7, '#ffffff', '#ffffff') : '') + F('M20 -136C36 -146 62 -138 68 -126C56 -116 34 -114 20 -118Z', B, '#cccccc', 3.8) + D('M24 -126H58', 3) + oeil(10, -137, 9.5, .5, i === 1 ? -.6 : .2) + (i === 0 ? D('M1 -150L19 -149', 4.6) : '');
      g += K.g(-5, -8, F('M-28 -150C-34 -196 34 -196 28 -150Z', E, '#777777') + F('M-42 -150Q0 -162 42 -150Q34 -142 0 -142T-42 -150Z', E, '#777777') + C(D('M-18 -164C-16 -174 -10 -178 -4 -179', 4, '#5c6fa8')), 1, -7);
      return K.g(x, y, g, q * .88); }
    /** Le pigeon : un oiseau, et pas un canard. C'est justement le contre-exemple. */
    function pigeon(x, y) { const P = c('gris'); let g = [-1, 1].map(k => D(`M${k * 11 + 4} -20V-4M${k * 11 - 6} -3H${k * 11 + 16}`, 5, c('bec'), '#111111')).join('');
      g += F('M-74 -34L-60 -56C-40 -84 -10 -96 14 -98C44 -86 42 -26 6 -18C-20 -12 -50 -26 -74 -34Z', P) + F('M-66 -44C-48 -72 -22 -78 -4 -72C6 -46 -20 -32 -66 -44Z', nb ? '#bbbbbb' : '#7f8db5') + D('M-40 -42Q-28 -52 -24 -70M-22 -38Q-8 -50 -8 -68', 3.4);
      g += F('M-12 -84C-14 -108 -10 -132 16 -134C42 -134 46 -108 38 -88C28 -76 0 -76 -12 -84Z', nb ? '#ffffff' : '#7fb9a6') + Fr(16, -124, 25, P) + F('M38 -128L62 -119L38 -112Z', c('bec'), '#cccccc', 3.6) + oeil(24, -130, 8.5, .5, 0) + D('M14 -144L34 -138', 4.8);
      return K.g(x, y, g, 1.12); }
    function billet(x, y, l, on) { const d = `M${x - 46} ${y - 38}H${x + 46}V${y - 11}A11 11 0 0 0 ${x + 46} ${y + 11}V${y + 38}H${x - 46}V${y + 11}A11 11 0 0 0 ${x - 46} ${y - 11}Z`; return F(d, '#ffffff', '#ffffff', 4) + (l ? K.t(x, y + 2, l, 56, { w: 800 }) : '') + (on ? cerne(K, d, 8) : ''); }
    function ligne(p, i, y) { const r = retour(p); return Fq(64, y, 660, 90, c('creme'), 10) + pastille(K, 104, y + 45, i + 1, 27, { f: c('bord'), z: 42, w: 800, dy: 1 }) + `<g>${K.txt(144, y - 2, 574, 90, carresH(p.t), { z: 39, w: 600, lh: 1.04, v: 'center' })}</g>` + [0, 1].map(j => billet(X[j], y + 45, p.L[j], r === j)).join(''); }
    /** L'exemple : le billet est déjà coché, et le pigeon dit pourquoi. */
    function exemple(y) { return Fq(64, y, 660, 90, nb ? '#ffffff' : '#a9e0d4', 10) + K.t(104, y + 45, 'ex.', 38, { w: 700 }) + K.txt(144, y - 2, 574, 90, 'Si c’est un canard,<br>alors c’est un oiseau.', { z: 39, w: 600, lh: 1.04, v: 'center' }) + billet(X[0], y + 45, '') + D(`M${X[0] - 20} ${y + 45}l14 16l28 -34`, 9) + billet(X[1], y + 45, ''); } },
  etapes: ['La réciproque échange les deux bouts de la phrase. Elle est vraie pour la 1 (C), et pour la 4 (R) : c’est la réciproque du théorème de Pythagore.', 'Un seul contre-exemple suffit pour dire non. Phrase 2 : le nombre 15 est divisible par 5, mais finit par 5 (E). Phrase 3 : on a aussi (−3)² = 9 (D). Phrase 5 : un train à Lille est en France (E). Le mot est CEDRE.'] };
