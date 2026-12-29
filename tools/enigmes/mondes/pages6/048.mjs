// LE DÉTECTEUR DE SORNETTES — huit affiches, huit égalités, cinq fausses. Pas besoin de poser l'opération : l'ordre de grandeur ou le dernier chiffre les trahit. Leurs lettres, ligne par ligne, font le mot.
// Les pièges : 0,6 × 0,7 = 4,2 (deux nombres plus petits que 1) ; 4,8 × 5,1 = 244,8, juste à la virgule près ; 23 × 17 = 392, juste à une unité près. Les trois vraies passent les deux contrôles, et verifier() refait les produits.
// Unicité : verifier() fait le produit exact des égalités DESSINÉES, exige cinq fausses, et que chacune soit bien trahie par l'un des deux signes annoncés (rapport d'au moins 2, ou autre dernier chiffre).
import { crayon, dit, egal, etoile, fois, lire, oval, RIEN, suite, val } from '../outils-6-05.mjs';
const AFFICHES = [['C’est juré !', '4,8', '5,1', '244,8', 'F'], ['C’est connu.', '31', '19', '589', 'R'], ['Croyez-moi !', '23', '17', '392', 'I'], ['Vu au labo.', '0,6', '0,7', '4,2', 'L'], ['Vu à la télé', '7,9', '6,2', '48,98', 'A'], ['Parole !', '64', '36', '2 306', 'O'], ['Foi de maman', '5,2', '4,8', '24,96', 'E'], ['Garanti !', '198', '4', '1 592', 'U']];
const dernier = (a) => +String(a).at(-1), ment = ([, a, b, r]) => !egal(fois(a, b), r);
const indice = ([, a, b, r]) => { const q = val(r) / val(fois(a, b)); return q > 2 || q < .5 ? 'grandeur' : dernier(a) * dernier(b) % 10 !== dernier(r) ? 'chiffre' : null; };
export default { nom: 'Le détecteur de sornettes', reponse: 'FILOU', dur: 2, maths: ['contrôler un produit : ordre de grandeur, dernier chiffre'], mecanisme: 'démasquer les fausses égalités', monde: 'une ruelle de film noir sous la pluie, un détective blaireau et sa loupe au néon', source: '6e, chapitre 5',
  police: 'special-elite', polices: ['tilt-neon', 'overpass'], C: { encre: '#0d1a20', mur: '#1d3b43', joint: '#142b32', neon: '#c9ff45', papier: '#f6efdc', papier2: '#dfeceb', kraft: '#efd9ae', beige: '#d2a869', corr: '#e01f7e' },
  NB: { mur: '#ffffff', joint: '#dddddd', neon: '#ffffff', papier: '#ffffff', papier2: '#ffffff', kraft: '#ffffff', beige: '#dddddd' },
  consigne: 'L’ordre de grandeur ou le dernier chiffre trahit cinq égalités fausses. Écris leurs lettres, ligne par ligne.', pouce: '23 × 17 : par quel chiffre finit 3 × 7 ? Et 4,8 × 5,1, c’est à peu près 5 × 5…',
  verifier: () => { const L = AFFICHES.filter(ment); if (L.length !== 5) throw new Error(L.length + ' sornettes'); AFFICHES.forEach(a => { if (ment(a) !== !!indice(a)) throw new Error(a[1] + ' × ' + a[2] + ' : aucun signe ne trahit'); }); return L.map(a => a[4]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, TN = 'tilt-neon', OV = 'overpass', { A, F, Fr, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, NE = c('neon');
    // ── Le mur de briques, le halo du néon, la pluie. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + C(K.r(-30, -30, 1110, 1290, K.motif('bri', 124, 68, '<rect width="124" height="68" fill="#142b32"/><rect x="2" y="2" width="120" height="30" rx="3" fill="#21444d"/><rect x="-60" y="36" width="120" height="30" rx="3" fill="#1d3b43"/><rect x="64" y="36" width="120" height="30" rx="3" fill="#234953"/>'), 0, RIEN));
    s += C(K.ro(300, 150, 460, K.degrade('halo', [[0, '#c9ff45', .34], [1, '#c9ff45', 0]], 'rond'), RIEN) + K.ro(830, 1010, 380, K.degrade('halo2', [[0, '#c9ff45', .5], [1, '#c9ff45', 0]], 'rond'), RIEN));
    // ── Le trottoir mouillé. ──
    s += Fq(-40, 1206, 1130, 480, nb ? '#fff' : '#2c4a55', 0) + Fq(-40, 1196, 1130, 22, nb ? '#fff' : '#5f8791', 0) + C([[180, 1266, 130], [520, 1244, 90], [846, 1296, 150]].map(([x, y, a]) => K.ov(x, y, a, 12, '#c9ff45', 'stroke="none" opacity=".28"')).join(''));
    // ── Les huit affiches, collées de travers. ──
    s += AFFICHES.map((a, i) => { const [slogan, p, q, r, l] = a, x = 206 + (i % 3) * 320, y = 552 + Math.floor(i / 3) * 249, w = 298, h = 234, g = [-1.6, 1.2, -.8, 1.4, -1, 1.6, -1.4, .9][i], f = [c('papier'), c('papier2'), c('kraft')][(i * 2 + Math.floor(i / 3)) % 3], v = ment(a);
      const bord = `M${-w / 2} ${-h / 2}H${w / 2 - 30}L${w / 2} ${-h / 2 + 26}V${h / 2}l-14 -5l-12 6l-16 -4l-10 5H${-w / 2}Z`;
      let t = C(K.g(6, 8, K.p(bord, '#04090b', 'stroke="none" opacity=".45"'))) + K.p(bord, nb ? '#fff' : f, K.o(4)) + K.p(`M${w / 2 - 30} ${-h / 2}L${w / 2 - 32} ${-h / 2 + 28}L${w / 2} ${-h / 2 + 26}Z`, '#ffffff', K.o(3.4));
      t += K.t(-w / 2 + 18, -h / 2 + 36, slogan, 36, { a: 'start', f: nb ? '#111' : '#8c2f3a' }) + D(`M${-w / 2 + 16} ${-h / 2 + 62}H${w / 2 - 20}`, 3);
      t += K.t(-w / 2 + 18, -8, `${p} × ${q}`, 54, { a: 'start', F: OV, w: 800 }) + K.t(-w / 2 + 18, 64, `= ${r.replace(' ', '\u202f')}`, 54, { a: 'start', F: OV, w: 800 });
      t += Fr(w / 2 - 38, 72, 30, '#ffffff') + K.t(w / 2 - 38, 75, l, 45, { F: OV, w: 800 }) + (v ? K.corr(K.ro(w / 2 - 38, 72, 34, 'none', K.o(8, '', K.ROUGE))) : '');
      return K.g(x, y, t, 1, g); }).join('');
    // ── Le blaireau à la loupe. ──
    s += K.g(846, 1290, blaireau(K), .9);
    // La pluie, sur les bords seulement.
    s += C(suite(46, i => { const q = K.alea(i + 5), x = q(-10, 1060), y = q(0, 1200); return (x > 40 && x < 1000 && y > 270) ? '' : K.p(`M${n1(x)} ${n1(y)}l-7 34`, 'none', K.o(3, 'opacity=".45"', '#a9cdd4')); }).join(''));
    // ── L'enseigne au néon, la consigne, la plaque de rue. ──
    const neon = (x, y, t, z) => nb ? K.t(x, y, t, z, { F: TN, a: 'start', f: '#111', halo: '#111', he: 3 }) : K.avec(K.fx.lueur(9, '#8fd400'), K.t(x, y, t, z, { F: TN, a: 'start', f: '#f2ffd0', halo: '#c9ff45', he: 5 }));
    s += neon(66, 108, 'Le détecteur', 100) + neon(66, 206, 'de sornettes', 100);
    s += K.consigne(66, 266, 918, 156, { z: 42, lh: 1.16, v: 'center', f: nb ? '#111' : '#f6f3e4' });
    s += Fq(858, 60, 126, 80, nb ? '#fff' : '#1f4fa3', 10) + C(K.r(866, 68, 110, 64, 'none', 6, K.o(3, '', '#ffffff'))) + K.t(921, 103, K.n, 52, { F: OV, w: 800, f: nb ? '#111' : '#ffffff' }) + K.points(878, 178, { pas: 43, signe: (x, y, p) => K.ro(x - 5, y - 5, 12, p ? (nb ? '#111' : NE) : nb ? '#fff' : c('mur'), K.o(3.4, '', nb ? '#111' : c('neon'))) + K.p(`M${x + 5} ${y + 5}l10 10`, 'none', K.o(6, '', nb ? '#111' : c('neon'))) });
    return s + K.cases(1340, { cote: 118, jeu: 58, z: 84, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : NE, 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) }) + K.pied({ z: 19, f: nb ? '#111' : '#f6f3e4' }); },
  etapes: ['Ordre de grandeur : 4,8 × 5,1 ≈ 25, pas 244,8 (F) ; 0,6 × 0,7 est plus petit que 0,7, pas 4,2 (L) ; 198 × 4 ≈ 800, pas 1 592 (U).', 'Dernier chiffre : 23 × 17 finit comme 3 × 7 = 21, par 1 et pas par 2 (I) ; 64 × 36 finit comme 4 × 6 = 24, par 4 et pas par 6 (O).', '31 × 19 = 589, 7,9 × 6,2 = 48,98 et 5,2 × 4,8 = 24,96 sont justes.', 'Ligne par ligne : F, I, L, O, U. Ces affiches ont été collées par un FILOU.'] };
/** Le détective, le trottoir en (0, 0), haut de 420 : la loupe lui fait un œil énorme. */
function blaireau(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 4) => K.o(e), B = f('#d2a869', '#dddddd'), B2 = f('#b98c4e', '#c6c6c6'), N = nb ? '#333333' : '#22303a', G = f('#8fa3ab', '#cccccc'), S = RIEN, tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h));
  // L'imperméable, la ceinture, le col relevé, les souliers.
  let s = [-1, 1].map(g => K.p(`M${g * 18} -6H${g * 80}C${g * 96} 10 ${g * 92} 22 ${g * 74} 22H${g * 18}Z`, N, o(3.6))).join('') + K.p('M-112 0C-120 -90 -96 -150 -62 -170H62C96 -150 120 -90 112 0Z', B, o()) + K.p('M0 -168V0M-104 -62H104M-104 -38H104', 'none', o(3.4)) + K.r(-20, -68, 40, 36, f('#f2d08a'), 5, o()) + K.ro(22, -110, 5, B2, o(2.6)) + K.ro(22, -88, 5, B2, o(2.6)) + K.ro(22, -16, 5, B2, o(2.6));
  s += tube('M-80 -130Q-134 -84 -92 -50', 34, B) + K.ro(-84, -46, 17, N, o(3.4));
  // La tête : blanche, deux bandes noires, le museau pointu.
  s += [-1, 1].map(g => K.ro(g * 64, -288, 17, N, o()) + K.ro(g * 64, -288, 8, '#ffffff', S)).join('') + K.p('M-76 -250C-78 -300 -40 -316 0 -316S78 -300 76 -250C70 -204 34 -166 0 -160C-34 -166 -70 -204 -76 -250Z', '#ffffff', o()) + [-1, 1].map(g => K.p(`M${g * 18} -314C${g * 34} -316 ${g * 60} -304 ${g * 66} -290C${g * 62} -250 ${g * 46} -214 ${g * 26} -190C${g * 16} -220 ${g * 14} -270 ${g * 18} -314Z`, N, o(3.4))).join('');
  s += K.ov(0, -178, 15, 11, K.encre, S) + K.ro(4, -181, 3.4, '#ffffff', S) + K.p('M0 -167q-10 12 -24 5M0 -167q10 12 24 5', 'none', o(3.4)) + K.ro(-36, -248, 12, '#ffffff', o(3)) + K.ro(-33, -246, 6, K.encre, S) + K.p('M-50 -258q14 -10 28 0', 'none', K.o(4, '', '#ffffff'));
  s += K.p('M-62 -170L-92 -206L-34 -186L0 -140L34 -186L92 -206L62 -170L22 -134H-22Z', B2, o()) + K.p('M0 -140V-120', 'none', o(3.4));
  // Le chapeau mou.
  s += K.p('M-112 -300C-70 -276 70 -276 112 -300C96 -324 60 -322 52 -322H-52C-60 -322 -96 -324 -112 -300Z', f('#6f5a48', '#999999'), o()) + K.p('M-56 -314C-62 -360 -50 -392 -28 -392C-14 -392 -10 -380 0 -380S14 -392 28 -392C50 -392 62 -360 56 -314C20 -300 -20 -300 -56 -314Z', f('#6f5a48', '#999999'), o()) + K.p('M-57 -322C-20 -306 20 -306 57 -322L55 -342C20 -326 -20 -326 -55 -342Z', f('#22303a', '#555555'), o(3.4));
  // La loupe au néon, devant l'œil : il devient énorme.
  const L = K.p('M88 -200L122 -118', 'none', o(20)) + K.p('M88 -200L122 -118', 'none', K.o(12, '', f('#22303a', '#888888'))) + K.ro(60, -246, 58, nb ? '#ffffff' : '#eaffd0', K.o(16)) + K.ro(60, -246, 58, 'none', K.o(8, '', f('#c9ff45')));
  s += (nb ? L : K.avec(K.fx.lueur(8, '#c9ff45'), L)) + K.ro(58, -246, 40, '#ffffff', o(3.4)) + K.ro(52, -242, 23, f('#2f7f6a', '#888888'), o(3)) + K.ro(50, -241, 12, K.encre, S) + K.ro(59, -252, 7, '#ffffff', S) + K.p('M24 -278Q58 -304 92 -278', 'none', K.o(5));
  return s + tube('M84 -126Q142 -110 128 -122', 32, B) + K.ro(122, -116, 18, N, o(3.4)) + K.p('M112 -124q10 -4 18 2M112 -114q10 -4 18 2', 'none', K.o(2.6, '', nb ? '#ffffff' : '#6d8791')); }
