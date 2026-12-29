// PARTAGER OU RANGER ? — sept histoires avec 24 et 6. Cinq se résolvent par 24 : 6 = 4, mais 4 quoi ? Tantôt la valeur d'une part (la même chose que les 24), tantôt le nombre de parts. Les deux intrus sont une soustraction et une multiplication.
// Le piège : aucun calcul ne départage les cinq pots, il faut lire. Le mot « chacun » ou « par » n'est pas toujours là pour aider ; deux histoires parlent d'euros, et n'ont pas la même réponse.
// Unicité : verifier() lit l'opération, l'unité du 24 et celle de la réponse. De toutes les façons de poser trois pots à gauche et deux à droite, dans l'ordre des lignes, une seule donne un mot (dictionnaire).
import { RIEN, casesA, crayon, euclide, suite, tube } from '../outils-6-06.mjs';
// Une histoire : la lettre, le texte, l'opération, l'unité du 24, l'unité de la réponse. La première est l'exemple, déjà rangé.
const POTS = [
  ['', '24 noix pour 6 souris. Combien chacune ?', ':', 'noix', 'noix'],
  ['M', '24 graines, 6 par sachet. Combien de sachets ?', ':', 'graines', 'sachets'],
  ['B', '24 pastilles, 6 malades. Combien pour chacun ?', ':', 'pastilles', 'pastilles'],
  ['S', '24 fioles. J’en casse 6. Combien en reste-t-il ?', '−', 'fioles', 'fioles'],
  ['A', '6 savons coûtent 24 €. Combien coûte un savon ?', ':', 'euros', 'euros'],
  ['E', 'Un sirop coûte 6 €. Combien de sirops pour 24 € ?', ':', 'euros', 'sirops'],
  ['T', '6 boîtes de 24 gélules. Combien de gélules en tout ?', '×', 'gélules', 'gélules'],
  ['U', '24 cm de fil en 6 bouts égaux. Quelle longueur pour un bout ?', ':', 'cm', 'cm']];
const juste = (p) => p[2] === ':', valeur = (p) => juste(p) && p[3] === p[4], nombre = (p) => juste(p) && p[3] !== p[4];
export default { nom: 'Partager ou ranger ?', reponse: 'BAUME', dur: 2, maths: ['les deux sens de la division'], mecanisme: 'trier des histoires, chasser deux intrus', monde: 'la boutique d’un crapaud apothicaire, ses pots de faïence bleue sur un mur de terre cuite', source: '6e, chapitre 6',
  police: 'patrick-hand', polices: ['almendra'], C: { encre: '#1b2450', mur: '#ee9468', mur2: '#f4ab84', faience: '#fdfcf4', bleu: '#2a5cc0', bois: '#7a4128', bois2: '#99583a', crapaud: '#8aa644', creme: '#fff0d2', corr: '#c2185b' },
  NB: { mur: '#ffffff', mur2: '#eeeeee', faience: '#ffffff', bleu: '#d6d6d6', bois: '#ffffff', bois2: '#eeeeee', crapaud: '#cfcfcf', creme: '#ffffff' },
  consigne: 'Cherche-t-on la valeur d’une part ou le nombre de parts ? Écris la lettre du pot dans le bon casier du bas, ligne par ligne. Deux pots sont en trop.',
  pouce: 'Dis la réponse en entier : « 4 … ». Quel mot viens-tu d’ajouter ?',
  verifier: () => { if (euclide(24, 6).q !== 4 || euclide(24, 6).r) throw new Error('24 : 6'); POTS.forEach(p => { const N = p[1].match(/\d+/g).map(Number).sort((a, b) => a - b); if (N.join() !== '6,24') throw new Error('les nombres de ' + p[1]); }); const J = POTS.slice(1); if (J.filter(p => !juste(p)).length !== 2 || !valeur(POTS[0])) throw new Error('deux intrus, et un exemple à gauche'); return [...J.filter(valeur), ...J.filter(nombre)].map(p => p[0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, AL = 'almendra', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), B = c('bleu');
    let s = K.fond(nb ? '#fff' : c('mur')) + C(K.r(-40, -40, 1130, 1700, K.motif('briques', 150, 84, '<path d="M0 2H150M0 44H150M40 2V44M115 44V84" stroke="#f4ab84" stroke-width="5" fill="none"/>'), 0, RIEN));
    // ── Les herbes qui sèchent au plafond, et l'apothicaire à son comptoir. ──
    s += D('M342 -10V12', 4) + [[342, 12]].map(([x, y], i) => K.g(x, y, suite(5, k => K.p(`M0 0Q${(k - 2) * 12} 30 ${(k - 2) * 15} 62`, 'none', K.o(4, '', nb ? '#111' : '#55702a')) + K.ov((k - 2) * 15, 64, 9, 14, nb ? '#fff' : ['#8aa644', '#6e8c33'][k % 2], K.o(3))).join('') + K.r(-11, -4, 22, 14, nb ? '#ccc' : '#2a5cc0', 4, K.o(3)))).join('');
    s += K.g(180, 462, crapaud(K));
    const titre = (x, y, t, z) => K.t(x, y, t, z, { F: AL, w: 700, a: 'start', f: nb ? '#111' : '#1b2450', halo: nb ? '#fff' : '#fff0d2', he: 14 });
    s += titre(404, 104, 'Partager', 90) + titre(404, 188, 'ou ranger ?', 90);
    s += Fr(816, 106, 38, B, '#ffffff') + K.t(816, 108, K.n, 44, { f: nb ? '#111' : '#ffffff' });
    s += K.points(880, 112, { pas: 38, signe: (x, y, p) => fiole(K, x, y, p) });
    // La question que l'apothicaire se pose à chaque pot : elle est dans la page, pas seulement dans le coup de pouce.
    s += F('M420 242H966Q984 242 984 260V290Q984 308 966 308H420Q402 308 402 292L352 300L402 272V260Q402 242 420 242Z', '#ffffff') + K.t(693, 276, '4 quoi ? La même chose que les 24 ?', 40);
    s += K.consigne(404, 305, 582, 186, { z: 42, lh: 1.03, v: 'center' });
    // ── Les huit pots, sur deux étagères ; le premier est l'exemple. ──
    const X = (i) => 180.7 + (i % 4) * 229.5, YP = [500, 822], HP = 300;
    s += YP.map(y => C(K.r(-40, y + HP + 16, 1130, 18, '#c9693f', 0, RIEN)) + Fq(-40, y + HP, 1130, 20, c('bois2'), 0)).join('');
    POTS.forEach((p, i) => { const x = X(i), y = YP[i >> 2]; s += K.g(x, y, pot(K, i ? null : nb ? '#eeeeee' : '#ffe9b0'));
      s += i ? K.ro(x, y + 28, 33, '#ffffff', K.o(4)) + K.t(x, y + 29, p[0], 46) : K.r(x - 74, y - 2, 148, 56, '#ffffff', 10, K.o(3.6)) + K.t(x, y + 26, 'exemple', 38);
      s += K.txt(x - 101, y + (i ? 82 : 78), 202, i ? 206 : 170, p[1], { z: 37, lh: 1.05, a: 'center', v: 'center' }) + (i ? '' : K.t(x, y + 266, '24 : 6 = 4 noix', 37, { f: nb ? '#111' : '#b3261e' }));
      if (i) s += K.corr(juste(p) ? K.r(x - 112, y + 72, 224, 226, 'none', 12, K.o(8, valeur(p) ? '' : 'stroke-dasharray="4 16"', K.ROUGE)) : K.p(`M${x - 84} ${y + 110}L${x + 84} ${y + 274}M${x + 84} ${y + 110}L${x - 84} ${y + 274}`, 'none', K.o(8, 'opacity=".7"', nb ? '#777' : K.ROUGE))); });
    // ── Les deux casiers du bas : l'exemple y est déjà, les cases attendent les autres. La consigne les nomme : les pots sont DÉJÀ sur des étagères. ──
    s += Fq(-40, 1168, 1130, 460, nb ? '#fff' : c('bois'), 0) + C(K.r(-40, 1168, 1130, 12, c('bois2'), 0, RIEN));
    const bocal = (x, y, k, f) => K.p(`M${x + 32} ${y - 14}h${k - 64}v14h${64 - k}z`, B, K.o(3.4)) + K.r(x, y, k, k, f, 16, K.o(4)), L = [];
    s += [[60, 540, 'la valeur d’une part'], [618, 372, 'le nombre de parts']].map(([x, w, t], k) => { const n = k ? 2 : 4, d = (w - n * 120 - (n - 1) * 10) / 2; suite(n, i => { if (k || i) L.push([x + d + i * 130, 1296]); }); return Fq(x, 1196, w, 246, nb ? '#fff' : c('creme'), 10) + K.t(x + w / 2, 1236, t, 46) + Fq(x - 8, 1442, w + 16, 20, c('bois2'), 4) + (k ? '' : bocal(x + d, 1296, 120, nb ? '#eeeeee' : '#ffe9b0') + K.t(x + d + 60, 1357, '4 noix', 40, { f: nb ? '#111' : '#b3261e' })); }).join('');
    s += casesA(K, L, { cote: 120, z: 98, dessin: (x, y, k) => bocal(x, y, k, '#ffffff') });
    return s + (nb ? '' : K.grain(.08, '#5a2a10')) + K.pied({ z: 24, f: nb ? '#111' : '#fff0d2' }); },
  etapes: ['On cherche ce que compte le 4.', 'Des pastilles pour chacun (B), des euros pour un savon (A), des centimètres pour un bout (U). C’est la même chose que les 24 : la valeur d’une part.', 'Des sachets (M), des sirops (E) : le nombre de parts.', 'Les intrus : 24 − 6 fioles, 6 × 24 gélules. Et le crapaud vend son BAUME.'] };
/** Une fiole pour la difficulté. */
function fiole(K, x, y, p) { return K.p(`M${x - 6} ${y - 24}h12v14Q${x + 18} ${y - 4} ${x + 16} ${y + 14}Q${x} ${y + 24} ${x - 16} ${y + 14}Q${x - 18} ${y - 4} ${x - 6} ${y - 10}Z`, p ? (K.nb ? '#555' : K.c('bleu')) : '#ffffff', K.o(3.6)) + K.r(x - 8, y - 30, 16, 8, K.nb ? '#fff' : '#c98d5a', 2, K.o(3)); }
/** Un pot de faïence et son couvercle ; le haut du bouton en (0, 0), 300 de haut, 220 de large. f : sa couleur, s'il n'est pas blanc. */
function pot(K, f) { const nb = K.nb, B = K.c('bleu'), o = K.o(4), corps = 'M-106 70Q-105 180 -110 300H110Q105 180 106 70Z', bl = (d, e) => K.p(d, 'none', K.o(e, '', nb ? '#bbb' : B)); f = f || K.c('faience');
  return K.p('M-88 62C-82 18 -48 6 0 6S82 18 88 62Z', f, o) + bl('M-74 48C-68 32 -54 24 -44 22M74 48C68 32 54 24 44 22', 5) + K.p(corps, f, o) + K.dans('potc', `<path d="${corps}"/>`, bl('M-120 290H120', 8)) + K.p(corps, 'none', o) + K.r(-106, 58, 212, 17, B, 8, o); }
/** L'apothicaire : un gros crapaud à lunettes et fraise blanche, son mortier ; le milieu du comptoir en (0, 0), haut de 370. */
function crapaud(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), V = c('crapaud'), V2 = nb ? '#f2f2f2' : '#e3e6a4', V3 = nb ? '#999' : '#6e8c33', B = c('bleu');
  let s = K.p('M-120 10C-150 -90 -96 -150 -60 -156H60C96 -150 150 -90 120 10Z', nb ? '#eee' : '#33407c', o()) + K.p('M-40 -150L0 -40L40 -150Z', V2, o(3.4)) + suite(3, i => K.ro(0, -28 + i * 20, 5, nb ? '#fff' : '#f7c64a', o(2.4))).join('');
  // La fraise plissée.
  s += K.p('M' + suite(15, i => { const t = (200 - i * 220 / 14) * Math.PI / 180, r = i % 2 ? 1 : .86; return `${K.n1(118 * r * Math.cos(t))} ${K.n1(-148 + 34 * r * Math.sin(t))}`; }).join('L') + 'Q0 -196 -110 -160Z', '#ffffff', o(3.4)) + suite(9, i => K.p(`M${-84 + i * 21} -156L${-92 + i * 23} -128`, 'none', o(2.2))).join('');
  // La calotte se dessine AVANT la tête : le front et les yeux la recouvrent, elle est donc bien posée dessus.
  s += K.p('M-54 -250C-64 -318 -46 -350 0 -350S64 -318 54 -250Z', B, o()) + K.p('M-58 -290Q0 -312 58 -290', 'none', K.o(6, '', nb ? '#111' : '#1b3f8f')) + K.p('M0 -350V-362', 'none', o(5)) + K.ro(0, -364, 6, B, o(3.4));
  // La tête : large, plate, les yeux posés dessus derrière leurs lunettes.
  s += [-1, 1].map(g => K.ro(g * 66, -274, 42, V, o())).join('') + K.p('M-136 -204C-144 -256 -84 -276 0 -276S144 -256 136 -204C130 -160 72 -146 0 -146S-130 -160 -136 -204Z', V, o()) + K.p('M-126 -196C-80 -168 80 -168 126 -196C112 -158 64 -148 0 -148S-112 -158 -126 -196Z', V2, RIEN) + K.p('M-128 -206C-84 -172 84 -172 128 -206M-134 -210l10 -6M134 -210l-10 -6', 'none', o(4.4)) + K.p('M-10 -234q2 -8 6 -4M10 -234q-2 -8 -6 -4', 'none', o(3.4));
  s += [[-110, -232, 8], [-92, -216, 5], [112, -228, 7], [96, -246, 5], [28, -256, 6], [-24, -258, 5]].map(([x, y, r]) => K.ro(x, y, r, V3, RIEN)).join('');
  s += [-1, 1].map(g => K.ro(g * 66, -276, 30, '#ffffff', o(5)) + K.ro(g * 66 - 6, -270, 15, nb ? '#fff' : '#f7c64a', o(2.6)) + K.ov(g * 66 - 6, -270, 11, 6, K.encre, RIEN)).join('') + K.p('M-36 -276Q0 -288 36 -276', 'none', o(5));
  // Le mortier, le pilon, les deux mains.
  s += K.p('M-6 -44L56 -122', 'none', K.o(24)) + K.p('M-6 -44L56 -122', 'none', K.o(15, '', nb ? '#fff' : '#f0c890')) + tube(K, 'M104 -92Q108 -120 62 -112', 28, nb ? '#eee' : '#33407c') + K.p('M66 -132C40 -136 34 -112 48 -102C62 -96 78 -102 80 -116Q80 -128 66 -132Z', V, o(3.6)) + K.p('M46 -120l16 3M46 -110l15 2', 'none', o(2.6));
  s += K.p('M-74 -56H62C62 -14 40 4 -6 4S-74 -14 -74 -56Z', c('faience'), o()) + K.p('M-66 -34C-40 -26 28 -26 54 -34', 'none', K.o(7, '', nb ? '#bbb' : B)) + K.r(-82, -66, 152, 16, c('faience'), 8, o()) + tube(K, 'M-108 -92Q-122 -50 -84 -34', 28, nb ? '#eee' : '#33407c') + K.p('M-88 -52C-68 -58 -56 -44 -62 -32C-70 -20 -90 -22 -96 -34Z', V, o(3.6)) + K.p('M-66 -44l-12 2M-64 -34l-13 0', 'none', o(2.6));
  return s + K.r(-196, 4, 400, 22, c('bois2'), 4, o()); }
