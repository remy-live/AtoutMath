// L'ÉTIQUETTE MENTEUSE — neuf pots de confiture. Le gros titre annonce un pourcentage de fruits, la petite ligne donne les grammes : on barre les trois pots où les deux ne vont pas ensemble. Les six qui restent, lus colonne par colonne (trois flèches sur la corniche), font le mot.
// Les pièges : 25 g sur 250 g n'est pas 25 %, 30 g sur 120 g n'est pas 30 % ; 40 % avec 60 g sur 100, c'est le reste qu'on a compté. Et 35 g sur 100 g, c'est bien 35 % : le même nombre deux fois ne suffit pas à trahir un menteur.
// Unicité : verifier() recalcule les neuf pourcentages en entiers, exige trois menteurs. Avec un ou deux pots mal jugés, on n'obtient jamais un autre mot de six lettres (dictionnaire).
// Le mot ne se devine pas : en ôtant trois lettres au hasard, on lirait aussi bien PLANTE, PLAINE ou PLAINT ; il faut calculer. Aucune rangée, aucune colonne n'est un mot.
import { RIEN, crayon, enPourcent, exige, suite } from '../outils-6-09.mjs';
// Un pot : [sa lettre, le pourcentage annoncé, les grammes de fruits, les grammes de confiture].
const POTS = [['P', 30, 60, 200], ['I', 40, 60, 100], ['A', 75, 150, 200], ['L', 25, 25, 250], ['N', 30, 30, 120], ['T', 20, 60, 300], ['A', 25, 40, 160], ['T', 50, 45, 90], ['E', 35, 35, 100]];
const vrai = ([, p, f, m]) => enPourcent(f, m) === p, COLONNES = [0, 3, 6, 1, 4, 7, 2, 5, 8].map(i => POTS[i]);
export default { nom: 'L’étiquette menteuse', reponse: 'PATATE', dur: 2, maths: ['calculer une proportion et la dire en pourcentage'], mecanisme: 'barrer les pots qui mentent', monde: 'un placard à confitures inspecté par une guêpe très à cheval sur le règlement', source: '6e, chapitre 9',
  police: 'zen-maru-gothic', polices: ['pacifico'], C: { encre: '#33161d', mur: '#fdeedb', rouge: '#c8283c', bois: '#b57a45', jaune: '#ffc93c', creme: '#fffaf0', corr: '#0b5ed7' }, NB: { mur: '#ffffff', rouge: '#ffffff', bois: '#eeeeee', jaune: '#ffffff', creme: '#ffffff' },
  consigne: '60 g de fruits sur 200 g de confiture : est-ce bien 30 % ? Barre les pots qui mentent. Écris les autres lettres, colonne par colonne.', pouce: '60 g sur 200 g : alors, combien de grammes de fruits dans 100 g de cette confiture ?',
  verifier: () => { exige(POTS.filter(p => !vrai(p)).length === 3, 'trois menteurs'); return COLONNES.filter(vrai).map(p => p[0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T0 = 'pacifico', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // ── Le papier peint : des cerises pâles. Le placard, trois étagères. ──
    let s = K.fond(c('mur')) + C(suite(54, i => { const x = 40 + (i % 9) * 122 + (i / 9 | 0) % 2 * 61, y = 30 + (i / 9 | 0) * 76; return x < 690 && y > 60 ? '' : K.ro(x, y, 9, '#f6cfc4', RIEN) + K.ro(x + 20, y + 5, 9, '#f6cfc4', RIEN) + K.p(`M${x} ${y - 8}Q${x + 6} ${y - 24} ${x + 16} ${y - 28}Q${x + 20} ${y - 14} ${x + 20} ${y - 4}`, 'none', K.o(3, '', '#d9e0b8')); }).join(''));
    s += F('M34 410H1016V1296H34Z', nb ? '#fff' : '#8a5630') + F('M54 430H996V1296H54Z', nb ? '#fff' : '#e9c79b') + C(suite(9, i => K.p(`M${150 + i * 94} 432V1292`, 'none', K.o(3, '', '#dfb684'))).join(''));
    // Trois flèches sur la corniche : on lit colonne par colonne.
    s += [0, 1, 2].map(k => K.g(211 + k * 314, 430, F('M-54 -28H54V20Q54 28 46 28H-46Q-54 28 -54 20Z', c('jaune'), '#ffffff', 3.4) + K.t(-22, 1, k + 1, 36, { w: 900 }) + D('M22 -14V13M10 2L22 15L34 2', 4.6))).join('');
    const YE = (r) => 720 + r * 284; s += [0, 1, 2].map(r => Fq(34, YE(r), 982, 24, c('bois'), 0, '#eeeeee') + C(K.p(`M50 ${YE(r) + 9}H1000`, 'none', K.o(3, 'opacity=".5"', '#8a5630')))).join('');
    // ── Les neuf pots. ──
    const JAM = ['#d8344e', '#f0932b', '#7d3c98', '#e4572e', '#6c2b4a', '#f3b32a', '#5c7f2c', '#b3204d', '#c25a1c'], V = ['v', 'w', 'x'].map((k, i) => nb ? '#fff' : K.motif('vichy' + k, 22, 22, `<rect width="22" height="22" fill="#fffaf0"/><rect width="22" height="11" fill="${['#c8283c', '#2f6db3', '#3d8a4f'][i]}" opacity=".5"/><rect width="11" height="22" fill="${['#c8283c', '#2f6db3', '#3d8a4f'][i]}" opacity=".5"/>`));
    s += POTS.map((p, i) => { const [l, pc, f, m] = p, x = 211 + (i % 3) * 314, y = YE(i / 3 | 0), ok = vrai(p);
      let g = F('M-136 -178C-140 -190 -120 -196 -118 -200H118C120 -196 140 -190 136 -178V-22Q136 0 114 0H-114Q-136 0 -136 -22Z', JAM[i], '#ffffff') + C(K.p('M-122 -172V-30Q-122 -16 -110 -14', 'none', K.o(8, 'opacity=".45"', '#ffffff')));
      // L'étiquette : le titre, et la petite ligne qui dit les grammes.
      g += Fq(-126, -166, 252, 152, c('creme'), 14, '#ffffff') + K.r(-118, -158, 236, 136, 'none', 9, K.o(2, '', nb ? '#aaa' : '#c8283c')) + K.t(-111, -122, `${pc}\u202f%`, 49, { w: 900, a: 'start', ls: -2 }) + K.t(108, -118, 'de fruits', 36, { w: 700, a: 'end', ls: -1.9 }) + K.p('M-104 -86H104', 'none', K.o(2.6, 'stroke-dasharray="3 7"')) + K.t(0, -54, `${f} g sur ${m} g`, 36, { w: 700, ls: -1.4 });
      // Le chapeau de tissu, son ruban, la lettre.
      g += F('M-128 -204Q-150 -196 -156 -178Q-140 -184 -124 -176Q-104 -186 -84 -177Q-62 -187 -42 -178Q-20 -188 0 -178Q20 -188 42 -178Q62 -187 84 -177Q104 -186 124 -176Q140 -184 156 -178Q150 -196 128 -204Z', V[i % 3]) + F('M-128 -204C-128 -262 128 -262 128 -204Q0 -192 -128 -204Z', V[i % 3]) + T('M-128 -203Q0 -190 128 -203', 6, c('jaune'));
      g += Fr(0, -226, 31, '#ffffff', '#ffffff', 4) + K.t(0, -224, l, 46, { w: 900 }) + (ok ? '' : K.corr(K.p('M-128 -14L128 -236M-128 -236L128 -14', 'none', K.o(11, 'opacity=".85"', K.ROUGE))));
      return K.g(x, y, g); }).join('');
    // ── Le titre sur sa grande étiquette, la consigne, l'inspectrice. ──
    s += K.g(72, 108, K.t(0, 0, 'L’étiquette', 74, { F: T0, a: 'start', f: nb ? '#111' : c('rouge') }) + K.t(0, 78, 'menteuse', 74, { F: T0, a: 'start', f: nb ? '#111' : c('rouge') }));
    s += K.consigne(66, 214, 616, 184, { z: 42, w: 700, lh: 1.02, v: 'center', ls: -1.4 });
    s += K.g(842, 212, guepe(K), 1);
    s += K.g(566, 92, F('M-66 -32H50L72 0L50 32H-66Z', c('jaune'), '#ffffff') + Fr(48, 0, 7, '#ffffff', '#ffffff', 3) + K.t(-12, 1, K.n, 50, { w: 900 }), 1, -5);
    s += K.points(526, 162, { pas: 44, signe: (x, y, p) => Fq(x - 13, y - 15, 26, 8, p ? c('rouge') : c('creme'), 2, p ? '#111111' : '#ffffff', 3) + Fq(x - 15, y - 7, 30, 28, p ? c('rouge') : c('creme'), 6, p ? '#111111' : '#ffffff', 3.4) });
    // ── La nappe vichy, les cases. ──
    s += Fq(-40, 1312, 1130, 330, nb ? '#fff' : c('creme'), 0) + (nb ? '' : K.r(-40, 1312, 1130, 330, K.vichy('nappe', '#c8283c', 56, .3), 0, RIEN)) + D('M-40 1312H1090', 5) + C(K.r(48, 1500, 954, 42, '#fffaf0', 12, RIEN));
    s += K.cases(1350, { cote: 112, jeu: 32, z: 84, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, c('creme'), 16, K.o(4)) + K.r(x, y, k, k, '#ffffff', 10, K.o(3.4, '', nb ? '#111' : '#c8283c')) });
    return s + K.pied({ z: 20, w: 700 }); },
  etapes: ['On compte pour 100 g. 60 g sur 200, c’est 30 g sur 100, donc 30 % : vrai. 40 g sur 160, c’est un quart, 25 % : vrai.', 'De même, 45 sur 90 (la moitié), 150 sur 200, 60 sur 300 et 35 sur 100 disent vrai.', 'L ment, car 25 sur 250, c’est 10 %. N aussi, car 30 sur 120, c’est un quart, soit 25 %. I aussi, car 60 sur 100, c’est 60 %, pas 40.', 'Et le reste du pot ? De la PATATE, affirme la guêpe.'] };
/** L'inspectrice : une guêpe à la taille fine, casquette, insigne et loupe ; haute de 330, le milieu en (0, 0). */
function guepe(K) { const nb = K.nb, E = K.encre, { F, Fr, Fv, T, D, C, oeil } = crayon(K, 4), J = nb ? '#ffffff' : '#ffc93c', N = nb ? '#444444' : '#33161d', B = nb ? '#ffffff' : '#2f6db3';
  let s = [-1, 1].map(g => K.g(0, 0, K.p('M20 -20C70 -84 138 -108 152 -84C160 -56 96 -2 28 2Z', nb ? '#fff' : '#d8ecf4', K.o(4, 'fill-opacity=".9"')) + K.p('M22 0C64 -10 112 8 108 28C98 46 56 30 22 12Z', nb ? '#fff' : '#d8ecf4', K.o(4, 'fill-opacity=".9"')) + D('M34 -22Q82 -58 132 -80M40 -8Q80 -30 122 -50', 2.6, '#8fb3c4', '#aaaaaa'), 1, 0, g)).join('');
  // L'abdomen en poire, la taille de guêpe, le dard.
  s += F('M-7 158L0 192L7 158Z', N, '#444444') + K.dans('abd', '<path d="M-10 34C-56 50 -58 118 0 166C58 118 56 50 10 34Z"/>', K.r(-70, 30, 140, 150, J, 0, RIEN) + [58, 90, 122].map(y => K.p(`M-70 ${y}Q0 ${y + 16} 70 ${y}V${y + 15}Q0 ${y + 31} -70 ${y + 15}Z`, N, RIEN)).join('')) + D('M-10 34C-56 50 -58 118 0 166C58 118 56 50 10 34', 4);
  s += T('M-22 14Q-58 34 -52 66', 8, N) + T('M22 14Q58 34 52 66', 8, N) + F('M-34 -30C-40 6 -20 30 0 36C20 30 40 6 34 -30Q0 -44 -34 -30Z', B) + D('M0 -34V34', 3, '#ffffff') + K.p('M-19 -4l4 8l9 1l-6.500 6l1.500 9l-8 -4l-8 4l1.500 -9l-6.500 -6l9 -1z', nb ? '#ddd' : '#ffc93c', K.o(2.4));
  // La tête en triangle, les gros yeux en amande, la casquette.
  s += D('M-18 -122Q-30 -150 -58 -148M18 -122Q30 -150 58 -148', 4.6) + Fr(-60, -148, 6, N, '#444444') + Fr(60, -148, 6, N, '#444444') + F('M-54 -104C-52 -134 52 -134 54 -104C50 -70 24 -34 0 -32C-24 -34 -50 -70 -54 -104Z', J);
  s += [-1, 1].map(g => K.p(`M${g * 8} -84C${g * 14} -108 ${g * 40} -112 ${g * 50} -98C${g * 46} -76 ${g * 24} -66 ${g * 8} -84Z`, '#ffffff', K.o(3.4)) + K.ro(g * 24 + 3, -88, 8, E, RIEN) + K.ro(g * 24 + 6, -91, 2.6, '#fff', RIEN)).join('') + D('M-52 -108L-10 -94M52 -108L10 -94', 5) + D('M-11 -50Q0 -57 11 -50', 3.6);
  s += F('M-52 -120C-56 -168 56 -168 52 -120Q0 -132 -52 -120Z', B) + F('M-54 -120Q0 -134 54 -120L62 -108Q0 -124 -62 -108Z', N, '#444444') + Fr(0, -140, 9, nb ? '#fff' : '#ffc93c', '#ffffff', 3);
  // Le carnet d'une patte, la loupe de l'autre.
  s += T('M32 -14Q78 0 92 34', 8, N) + T('M100 40L118 78', 9, nb ? '#fff' : '#8a5630') + K.ro(86, 8, 34, nb ? '#fff' : '#eaf7fb', K.o(6)) + C(K.p('M66 0Q72 -12 86 -14', 'none', K.o(5, '', '#ffffff')));
  return s + T('M-32 -14Q-74 -2 -84 24', 8, N) + K.g(-96, 40, K.r(-25, -30, 50, 62, '#ffffff', 5, K.o(4)) + D('M-14 -14H14M-14 0H14M-14 14H4', 3), 1, -10); }
