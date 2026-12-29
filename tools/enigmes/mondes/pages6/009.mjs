// LE COFFRE AUX SIX CHIFFRES — six pies de garde, six secrets sur un nombre de six chiffres : on les croise, rang par rang, et l'on écrit un chiffre sous chaque cadran.
// Les pièges : « 38 dizaines de mille » donne DEUX chiffres (le nombre de dizaines de mille n'est pas leur chiffre) ; un double a plusieurs candidats, et il faut les six secrets pour n'en garder qu'un.
// Unicité : verifier() essaie les 900 000 nombres de six chiffres. Un seul convient, et chaque secret est utile : en ôter un seul laisse au moins deux codes (de 2 à 149). La somme des chiffres, 26, sert de contrôle.
import { RANGS, RIEN, chiffre, crayon, doux, oval, part, seul, suite, vers } from '../outils-6-01.mjs';
const ch = (n) => [5, 4, 3, 2, 1, 0].map(r => chiffre(n, r));
const SECRETS = [
  ['Le chiffre des unités de mille est le double du chiffre des unités.', n => chiffre(n, 3) === 2 * chiffre(n, 0), 'casquette'],
  ['Le chiffre des centaines est le plus grand des six.', n => ch(n).every((v, i) => i === 3 || v < chiffre(n, 2)), 'noeud'],
  ['Les six chiffres sont tous différents.', n => new Set(ch(n)).size === 6, 'monocle'],
  ['Le nombre est plus grand que <b>383\u202f000</b>.', n => n > 383000, 'dodo'],
  ['En tout, il y a <b>38</b> dizaines de mille dans ce nombre.', n => Math.floor(n / 10000) === 38, 'melon'],
  ['Le chiffre des dizaines est <b>0</b>.', n => chiffre(n, 1) === 0, 'perles']];
const SOMME = 26, TOUS = suite(900000, i => i + 100000);
export default { nom: 'Le coffre aux six chiffres', reponse: '384902', dur: 3, maths: ['rangs ; nombre et chiffre des dizaines de mille'], mecanisme: 'croiser six indices sur un code', monde: 'la chambre forte d’une banque tenue par des pies, qui adorent ce qui brille', source: '6e, chapitre 1',
  police: 'dm-sans', polices: ['alfa-slab-one'], C: { encre: '#1b2233', menthe: '#d3efe2', acier: '#93a9bb', laiton: '#ecb447', rose: '#f2708f', bleu: '#2f6fb5', creme: '#fffdf5', corr: '#c4123f' }, NB: { menthe: '#ffffff', acier: '#dddddd', laiton: '#ffffff', rose: '#ffffff', bleu: '#dddddd', creme: '#ffffff' },
  consigne: 'Chaque pie connaît un secret sur le code du coffre, un nombre de six chiffres. Croise les six secrets, puis écris un chiffre par case.', pouce: 'Un des secrets donne deux chiffres d’un coup. Garde le double pour la fin.',
  verifier: () => { const n = String(seul(TOUS, x => SECRETS.every(s => s[1](x)), 'le code')); SECRETS.forEach((_, i) => { if (TOUS.filter(x => SECRETS.every((s, j) => i === j || s[1](x))).length < 2) throw new Error('secret inutile : ' + i); }); if (ch(+n).reduce((a, b) => a + b, 0) !== SOMME) throw new Error('la somme'); return n; },
  marque: (K, i) => { const [a, b] = RANGS[5 - i].split(' de '); return b ? K.t(0, -16, a, 28, { w: 700 }) + K.t(0, 16, 'de ' + b, 28, { w: 700 }) : K.t(0, 16, a, 28, { w: 700 }); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), S = 'alfa-slab-one', OR = c('laiton'), n1 = K.n1;
    // Les murs : des coffrets à perte de vue ; le sol de granito.
    let s = K.fond(nb ? '#fff' : c('menthe')) + K.r(-40, -40, 1130, 1130, K.motif('casiers', 118, 84, `<rect x="5" y="5" width="108" height="74" rx="6" fill="${nb ? '#ffffff' : '#c3e6d5'}" ${nb ? 'stroke="#dddddd" stroke-width="2.4"' : ''}/><circle cx="96" cy="42" r="6" fill="${nb ? '#dddddd' : '#a5d3bd'}"/>`), 0, RIEN);
    // ── Le titre sur sa plaque, la consigne. ──
    s += Fq(44, 44, 962, 260, c('creme'), 18) + Fq(55, 55, 940, 238, 'none', 11, 'none', 2.6) + [[72, 72], [978, 72], [72, 276], [978, 276]].map(([x, y]) => K.ro(x, y, 6, OR, K.o(2.6))).join('');
    s += K.t(525, 104, 'Le coffre aux six chiffres', 63, { F: S, f: nb ? '#111' : '#1f5a94' });
    s += K.consigne(92, 146, 866, 138, { z: 36, w: 600, lh: 1.22, a: 'center', v: 'center' });
    // ── La porte ronde : le cadre, les pênes, le volant. ──
    const X = 196, Y = 806, R = 292;
    s += suite(8, i => { const a = i * 45 + 22.5, [x, y] = vers([X, Y], a, R + 22); return K.g(x, y, Fq(-26, -17, 40, 34, OR, 5), 1, a); }).join('') + Fr(X, Y, R, c('acier'), '#dddddd', 5) + Fr(X, Y, R - 46, nb ? '#ffffff' : '#b8c8d5', '#ffffff', 4) + suite(20, i => { const [x, y] = vers([X, Y], i * 18, R - 23); return Fr(x, y, 9, nb ? '#fff' : '#dfe8ee', '#ffffff', 3); }).join('');
    s += Fr(X, Y, 176, c('acier'), '#ffffff', 3.4) + C(K.p(part(X, Y, R - 58, 200, 252, R - 76), '#ffffff', 'stroke="none" opacity=".6"') + K.p(part(X, Y, 160, 20, 70, 146), '#ffffff', 'stroke="none" opacity=".35"'));
    s += suite(5, i => { const a = i * 72 - 90, [x, y] = vers([X, Y], a, 158); return T(`M${X} ${Y}L${n1(x)} ${n1(y)}`, 17, OR) + Fr(x, y, 24, c('rose'), '#dddddd'); }).join('') + Fr(X, Y, 52, OR) + Fr(X, Y, 34, c('creme')) + K.p(`M${X - 10} ${Y - 6}a10 10 0 1 1 20 0q0 6 -5 9l7 18h-24l7 -18q-5 -3 -5 -9Z`, E, RIEN);
    // Le numéro sur un médaillon, la difficulté en bagues : tout ce qui brille.
    s += Fr(812, 334, 31, OR) + K.t(812, 336, K.n, 42, { F: S }) + K.points(880, 340, { pas: 44, signe: (x, y, p) => K.ro(x, y, 14, 'none', K.o(9)) + K.ro(x, y, 14, 'none', K.o(3.4, '', nb ? '#fff' : '#ecb447')) + F(`M${x - 10} ${y - 25}H${x + 10}L${x + 14} ${y - 18}L${x} ${y - 6}L${x - 14} ${y - 18}Z`, p ? '#f2708f' : '#ffffff', p ? '#111111' : '#ffffff', 3) });
    // ── La directrice, sur la porte : un stéthoscope, « pour vérifier ». ──
    s += directrice(K, 214, 506);
    // ── Les six pies et leurs secrets. ──
    s += SECRETS.map(([t, , q], i) => { const x = 462 + [0, 34, 52, 52, 34, 0][i], y = i ? 507 + (i - 1) * 113 : 366, w = 1000 - x, h = i ? 100 : 128; return F(doux([[x + 66, y], [x + w, y], [x + w, y + h], [x + 66, y + h, 10], [x + 66, y + h / 2 + 14, 1], [x + 48, y + h / 2, 1], [x + 66, y + h / 2 - 14, 1]], 14), c('creme')) + K.txt(x + 84, y + 4, w - 100, h - 8, t, { z: 30, w: 600, lh: 1.12, v: 'center' }) + K.g(x + 6, y + h / 2 + 4, pie(K, q)); }).join('');
    // ── Le comptoir : six cadrans, un par rang ; le brouillon, et le contrôle. ──
    s += Fq(-40, 1094, 1130, 560, nb ? '#fff' : '#f7c9d3') + Fq(-40, 1086, 1130, 14, OR, 0, '#dddddd');
    s += Fq(62, 1312, 926, 176, '#ffffff', 10) + K.t(80, 1338, 'brouillon', 28, { a: 'start', w: 700, f: nb ? '#555555' : '#8d6a78' }) + K.r(232, 1312, 756, 50, nb ? '#fff' : '#ffe39b', 10, K.o(3.6)) + K.t(610, 1338, 'Pour vérifier : la somme des six chiffres est 26.', 30, { w: 700 });
    s += K.corr(K.txt(84, 1364, 880, 116, '38 dizaines de mille : 3 et 8. Dizaines : 0. Le plus grand des six : 9. Doubles restants : 2 et 1, ou 4 et 2 ; 382\u202f901 est trop petit. 3 + 8 + 4 + 9 + 0 + 2 = 26', { z: 32, w: 600, f: K.ROUGE, lh: 1.2, v: 'center' }));
    s += C(K.grain(.07, '#1b2233'));
    return s + K.cases(1186, { cote: 104, jeu: 49, z: 78, F: 'alfa-slab-one', marque: 42, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, OR, 16, K.o(4)) + K.r(x, y, k, k, '#fff', 8, K.o(3.6)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['38 dizaines de mille : le code commence par 3 et 8. Le chiffre des dizaines est 0. Le chiffre des centaines dépasse tous les autres, même le 8 : c’est 9.', 'Le chiffre des unités de mille est le double de celui des unités : 2 et 1, 4 et 2, 6 et 3, ou 8 et 4. Mais 3 et 8 sont déjà pris ; il reste 382 901 et 384 902.', 'Le code dépasse 383 000, donc c’est 384 902. Contrôle : 3 + 8 + 4 + 9 + 0 + 2 = 26.'] };
/** Une tête de pie, tournée vers son secret, et ce qui la distingue. */
function pie(K, q) { const nb = K.nb, E = K.encre, { F, Fr, D, C } = crayon(K, 3.6), N = '#2a3146', G = '#666666';
  let s = F('M-38 46C-40 18 -28 6 -8 4H12C30 10 34 30 32 46Z', '#ffffff') + F('M-38 46C-44 0 -30 -38 2 -38C30 -38 42 -16 34 4C26 22 6 20 -6 26C-18 32 -22 40 -22 46Z', N, G) + C(K.p('M-24 -8C-18 -26 -4 -32 8 -30C-6 -24 -14 -14 -18 0Z', '#4a7fd0', RIEN)) + F('M32 -14L62 2L30 10C34 2 34 -6 32 -14Z', '#6f7787', '#ffffff', 3.2) + D('M32 0H56', 2.4);
  s += q === 'dodo' ? D('M4 -12q8 8 16 0', 4, '#ffffff', '#ffffff') : K.ro(13, -12, 10, '#ffffff', K.o(2.6)) + K.ro(16, -11, 5, E, RIEN);
  return s + { casquette: () => F('M-26 -28C-28 -58 24 -62 28 -34L46 -28Q30 -22 -26 -28Z', '#2f6fb5', '#dddddd') + Fr(4, -44, 6, '#ecb447', '#ffffff', 2.8), noeud: () => F('M-14 -36L-38 -54V-24ZM-14 -36L10 -56V-28Z', '#f2708f', '#dddddd') + Fr(-14, -37, 7, '#f2708f', '#ffffff', 3), monocle: () => K.ro(14, -12, 14, 'none', K.o(4, '', nb ? '#ffffff' : '#ecb447')) + D('M6 0Q-4 20 4 40', 2.6, '#ecb447', '#ffffff'),
    dodo: () => F('M-30 -24C-28 -56 14 -58 26 -34C4 -44 -10 -36 -30 -24ZM-26 -34C-46 -42 -56 -24 -50 -8C-42 -20 -36 -24 -28 -26Z', '#f2708f', '#dddddd') + Fr(-50, -4, 8, '#ffffff'), melon: () => F('M-24 -32C-26 -66 26 -66 26 -34Z', '#6b4a3a', '#dddddd') + F('M-40 -34Q0 -20 42 -36Q34 -46 26 -38Q0 -28 -24 -36Q-34 -44 -40 -34Z', '#6b4a3a', '#dddddd'), perles: () => suite(5, i => Fr(-24 + i * 11, 27 + [-6, 0, 2, 0, -5][i], 6, '#ffffff', '#ffffff', 2.8)).join('') + F('M-14 -36C-22 -52 -8 -60 -2 -50C4 -62 18 -54 10 -40Z', '#ecb447', '#ffffff', 3) }[q](); }
/** La directrice de la banque, de profil sur la porte, le stéthoscope collé au coffre. (0, 0) : sous ses pattes. */
function directrice(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, D, C } = crayon(K, 4), N = '#2a3146', G = '#555555';
  let s = F('M40 -70C90 -74 150 -96 214 -140L222 -122C178 -78 120 -44 56 -36Z', '#2f6fb5', '#aaaaaa') + D('M70 -58Q140 -78 200 -120', 3, '#1b2233', '#ffffff');
  s += D('M-8 -14V4M22 -14V4M-8 4h-16M-8 4h10M22 4h-14M22 4h12', 5) + F('M-60 -86C-62 -30 -30 -8 14 -10C60 -14 86 -44 70 -78C50 -106 -10 -116 -60 -86Z', '#ffffff') + F('M-10 -92C30 -112 88 -96 92 -56C70 -34 30 -36 8 -50C-6 -60 -14 -78 -10 -92Z', N, G) + F('M12 -84C36 -92 62 -84 70 -66C50 -56 26 -60 12 -84Z', '#ffffff', '#ffffff', 3);
  s += F('M-56 -58C-72 -72 -92 -84 -92 -108C-92 -136 -68 -150 -46 -146C-20 -142 -6 -122 -8 -98C-10 -78 -30 -66 -56 -58Z', N, G) + F('M-90 -118L-134 -98L-88 -92C-92 -100 -92 -108 -90 -118Z', '#6f7787', '#ffffff') + D('M-90 -104H-122', 2.6) + K.ro(-66, -116, 12, '#ffffff', K.o(3)) + K.ro(-70, -114, 6, E, RIEN) + F('M-66 -146L-70 -196H-24L-18 -142Q-44 -152 -66 -146Z', '#1f5a94', '#dddddd') + F('M-92 -144Q-44 -164 4 -134Q0 -128 -10 -130Q-44 -148 -86 -136Q-94 -138 -92 -144Z', '#1f5a94', '#dddddd') + D('M-68 -156Q-44 -164 -20 -152', 7, '#f2708f', '#ffffff');
  s += D('M-36 -112C-14 -60 -70 -40 -96 -34C-124 -26 -120 10 -104 26', 6, '#f2708f', '#111111') + Fr(-36, -112, 8, '#ecb447') + Fr(-100, 34, 15, '#ecb447');
  return K.g(x, y, s, 1); }
