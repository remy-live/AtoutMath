// LES IMAGES QUI PARLENT — six images à nommer ; un rond par lettre dit la longueur du nom, et c'est la DERNIÈRE lettre qui compte.
// Le piège : écrire la première, comme d'habitude (cela donne ALSTTC), ou la dernière qu'on ENTEND : le S d'ananas s'entend, le T de chat ne s'entend pas.
// Unicité : verifier() prend la fin des noms DESSINÉS ; le nombre de ronds exclut les autres noms possibles (cartable, tortue de mer, croissant de lune).
import { aplats, doux } from '../outils-4B.mjs';
const IMAGES = [['pineapple', 'ANANAS'], ['crescent-moon', 'LUNE'], ['handbag', 'SAC'], ['tractor', 'TRACTEUR'], ['turtle', 'TORTUE'], ['cat-face', 'CHAT']];
export default { nom: 'Les images qui parlent', reponse: 'SECRET', dur: 1, maths: ['orthographe', 'compter les lettres'], mecanisme: 'la dernière lettre de chaque nom', monde: 'une bande dessinée au bord de la mer, un perroquet perché sur sa bulle', source: 'classe 24',
  police: 'overpass', polices: ['bangers'], C: { encre: '#15233b', ciel: '#54c6cf', ciel2: '#7fd8dc', mer: '#1d8fae', mer2: '#17799a', rouge: '#ee4b32', jaune: '#ffd33d', bleu: '#2b62b8', blanc: '#ffffff', corr: '#d3124f' }, NB: { ciel: '#ffffff', ciel2: '#ffffff', mer: '#ffffff', mer2: '#dddddd', rouge: '#ffffff', jaune: '#ffffff', bleu: '#cfcfcf' },
  consigne: 'Nomme chaque image : un rond, une lettre. Écris seulement la dernière.', pouce: 'Compte les ronds pour être sûr du nom. Attention, une lettre peut être muette !',
  verifier: () => IMAGES.map(([, m]) => { if (m.length < 3) throw new Error('nom trop court'); return m.at(-1); }).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('jaune'), K.o(4)) + K.t(0, 2, i + 1, 37, { w: 800 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'bangers', n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 5, nb: 4.4 }), sans = 'stroke="none"', RO = c('rouge'), JA = c('jaune'), BU = c('bleu');
    // Le ciel, deux nuages, un bout de port ; en bas, la mer.
    let s = K.fond(c('ciel')) + D(K.p('M-30 200C120 170 260 240 420 210C620 170 760 250 1090 200V-30H-30Z', '#7fd8dc', sans));
    const nuage = (x, y, k) => K.g(x, y, F('M-84 22C-116 22 -114 -14 -80 -14C-78 -48 -26 -54 -10 -28C10 -46 50 -38 50 -8C86 -10 88 22 60 22Z', '#ffffff'), k);
    s += nuage(30, 268, .7) + nuage(1030, 250, .7);
    s += Q(-30, 1180, 1110, 460, c('mer'), 0) + D(K.suite(26, i => { const x = (i * 173) % 1100 - 20, y = 1215 + (i * 61) % 275; return K.p(`M${x} ${y}q14 -12 28 0t28 0`, 'none', K.o(4, '', i % 2 ? '#54c6cf' : '#17799a')); }).join(''));
    // ── Le phylactère géant, sa pointe jusqu'au bec. ──
    const bulle = 'M112 306H676C704 288 736 250 750 200C762 252 760 284 748 306H938Q1000 306 1000 368V1186Q1000 1248 938 1248H112Q50 1248 50 1186V368Q50 306 112 306Z';
    s += D(K.p(bulle, '#15233b', 'stroke="none" opacity=".28" transform="translate(10 12)"')) + F(bulle, '#ffffff', '#ffffff', 6);
    // Le titre, lettré à la main.
    const titre = (x, y, t, z, a) => K.g(x, y, K.decor(K.t(7, 8, t, z, { F: G, a: 'start', ls: 2, f: nb ? '#bbb' : '#15233b', halo: nb ? '#bbb' : '#15233b', he: 14 })) + K.t(0, 0, t, z, { F: G, a: 'start', ls: 2, f: nb ? '#fff' : JA, halo: E, he: 14 }), 1, a);
    s += titre(70, 129, 'Les images', 126, -2) + titre(74, 233, 'qui parlent', 113, -2);
    s += K.consigne(72, 324, 834, 106, { z: 42, w: 700, lh: 1.22, a: 'center', v: 'center' });
    // ── Les six images. ──
    const X = (i) => 288 + (i % 2) * 474, Y = (i) => 536 + (i / 2 | 0) * 268;
    s += L('M525 446V1226M76 700H974M76 968H974', 4, '#15233b', '#999', 'stroke-dasharray="2 12"');
    s += IMAGES.map(([d, m], i) => { const x = X(i), y = Y(i), n = m.length, p = Math.min(40, 330 / n), x0 = x - (n - 1) * p / 2, yb = y + 128; return D(K.ro(x, y + 4, 92, ['#ffe9a3', '#cdeff1', '#ffd3c4', '#d6ebc4', '#cdeff1', '#ffe9a3'][i], sans)) + K.ico(d, x, y + 2, 178, { cerne: nb ? '#111' : E, ce: 4.4 })
      + K.ro(x - 172, y - 70, 27, nb ? '#fff' : JA, K.o(4)) + K.t(x - 172, y - 68, i + 1, 39, { w: 800 })
      // Un rond par lettre ; le dernier est le bon : plus gros, fléché.
      + [...m].map((l, k) => { const q = x0 + k * p, bon = k === n - 1; return bon ? K.ro(q + 6, yb, 21, nb ? '#fff' : RO, K.o(nb ? 7 : 4.4)) : K.ro(q, yb, 12.5, '#ffffff', K.o(3.6)); }).join('')
      + K.corr(K.t(x, y + 84, m, 42, { w: 800, f: K.ROUGE, halo: '#fff', he: 11 })); }).join('');
    // ── Le perroquet, perché sur sa bulle. ──
    s += K.g(906, 308, perroquet(K, { F, R, V, Q, T, L, D }), .95);
    // Le numéro, et la difficulté en petites bulles, entre le titre et le bec.
    s += K.ro(684, 86, 37, nb ? '#fff' : RO, K.o(5)) + K.t(684, 89, K.n, 46, { w: 800, f: nb ? '#111' : '#fff' });
    s += K.points(644, 150, { pas: 40, signe: (x, y, p) => K.p(`M${x - 11} ${y - 12}H${x + 11}Q${x + 16} ${y - 12} ${x + 16} ${y - 7}V${y + 5}Q${x + 16} ${y + 10} ${x + 11} ${y + 10}H${x + 2}L${x - 7} ${y + 20}L${x - 6} ${y + 10}H${x - 11}Q${x - 16} ${y + 10} ${x - 16} ${y + 5}V${y - 7}Q${x - 16} ${y - 12} ${x - 11} ${y - 12}Z`, p ? (nb ? '#111' : JA) : '#fff', K.o(3.8)) });
    return s + K.cases(1348, { cote: 108, jeu: 44, z: 80, marque: 44, dessin: (x, y, k) => K.p(`M${x + 10} ${y}H${x + k - 10}Q${x + k} ${y} ${x + k} ${y + 10}V${y + k - 10}Q${x + k} ${y + k} ${x + k - 10} ${y + k}H${x + 54}L${x + 30} ${y + k + 26}L${x + 32} ${y + k}H${x + 10}Q${x} ${y + k} ${x} ${y + k - 10}V${y + 10}Q${x} ${y} ${x + 10} ${y}Z`, '#fff', K.o(5)) }) + K.pied({ z: 19, w: 700, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Ananas, lune, sac, tracteur, tortue, chat : le nombre de ronds confirme chaque nom. Les dernières lettres font S, E, C, R, E, T.', 'Un secret ! Mauvaise idée de le confier à un perroquet : tout le port est déjà au courant.'] };
/** Le perroquet, tourné vers la gauche, le bec ouvert ; ses pattes en (0, 0), 270 de haut. */
function perroquet(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, E = K.encre, RO = '#ee4b32', JA = '#ffd33d', BU = '#2b62b8';
  return F('M34 -40C62 40 84 130 112 214C84 190 50 110 14 -20Z', BU, '#cfcfcf') + F('M20 -30C36 60 50 140 74 236C44 200 16 100 -4 -14Z', RO, '#ffffff')
    + F('M-66 -118C-76 -56 -46 2 6 4C58 4 84 -40 80 -104C78 -150 64 -190 44 -214Z', RO, '#ffffff') + F('M-60 -96C-60 -44 -34 -8 0 -6C-10 -40 -14 -80 -20 -112Z', '#ff8a5c', '#eeeeee', 4)
    + F('M14 -146C78 -156 118 -96 112 6C70 6 22 -40 14 -146Z', BU, '#cfcfcf') + F('M14 -146C70 -154 106 -108 106 -44C64 -44 22 -76 14 -146Z', JA, '#ffffff') + F('M14 -146C60 -152 92 -124 94 -82C58 -80 24 -100 14 -146Z', RO, '#ffffff') + L('M88 -24L92 -2M66 -34L74 -6M84 -66L88 -46M62 -72L68 -50', 4)
    + F('M-6 -266C-2 -288 18 -298 34 -292C24 -286 22 -276 24 -266C34 -276 50 -278 60 -270C46 -264 40 -254 38 -242Z', RO, '#ffffff') + F('M-10 -272C36 -274 62 -240 60 -204C58 -166 30 -142 -8 -142C-46 -142 -74 -168 -74 -206C-74 -244 -48 -272 -10 -272Z', RO, '#ffffff')
    + F('M-60 -182C-96 -178 -104 -158 -92 -142C-74 -138 -52 -148 -44 -166Z', '#3a3f55', '#bbbbbb') + F('M-66 -188L-96 -170L-70 -168Z', '#ff9aa0', '#dddddd', 3.4) + F('M-54 -244C-106 -252 -140 -214 -126 -166C-116 -186 -92 -196 -48 -188Z', '#fff1cf', '#ffffff') + F('M-126 -166C-134 -192 -130 -212 -120 -226C-110 -212 -104 -200 -100 -189C-114 -184 -122 -178 -126 -166Z', '#3a3f55', '#bbbbbb', 4)
    + F('M-58 -240C-34 -256 -4 -244 -2 -214C-2 -188 -22 -176 -46 -184C-58 -198 -62 -222 -58 -240Z', '#ffffff', '#ffffff', 4) + K.ro(-30, -218, 11, '#fff', K.o(4)) + K.ro(-33, -217, 5.6, E, '') + L('M-44 -196H-22M-40 -188H-26', 3) + L('M-46 -242Q-30 -254 -14 -244', 5)
    + [-26, 20].map(x => F(`M${x - 16} 8C${x - 20} -8 ${x - 8} -10 ${x - 6} 2C${x - 6} -12 ${x + 8} -12 ${x + 8} 2C${x + 10} -8 ${x + 22} -6 ${x + 18} 10Q${x} 18 ${x - 16} 8Z`, '#7d869c', '#dddddd', 4)).join(''); }
