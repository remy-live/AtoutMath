// LA PENDULE — lire l’heure, puis la lettre de cette heure sur la grande pendule. Le piège : 8 heures et 4 heures, 10 heures et 2 heures se ressemblent dans un miroir .
const TOUR = [...'ASRCETNIHLUM'], HEURES = [8, 4, 10, 2, 4], rad = (a) => a * Math.PI / 180, pol = (r, a) => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))]; // TOUR[h] : la lettre de h heures (0 : midi)
// un petit cadran sans nombres : quatre grands traits, huit petits, deux aiguilles
const aiguille = (K, r, a, w) => { const [x, y] = pol(r, a), [u, v] = pol(w, a + 90), [X, Y] = pol(r * .72, a); return K.poly([[-u * .5, -v * .5], [X - u, Y - v], [x, y], [X + u, Y + v], [u * .5, v * .5]], K.encre, K.o(1.2)); };
const cadran = (K, r, h) => K.ro(0, 0, r, '#fff', K.o(3.6)) + K.suite(12, i => { const g = i % 3 === 0, [a, b] = pol(r - 5, i * 30), [c, d] = pol(r - (g ? 14 : 10), i * 30); return K.li(a, b, c, d, g ? 3.4 : 2); }).join('') + aiguille(K, r - 15, 0, 2.6) + aiguille(K, r * .52, h * 30, 4.6) + K.ro(0, 0, 4.4, K.c('rouge'), K.o(2.2));
const BOITIERS = [
  // un réveil
  (K, d) => K.p('M-26 34L-38 50M26 34L38 50', 'none', K.o(4)) + [-1, 1].map(s => K.g(s * 27, -39, K.p('M-15 8A16 16 0 0 1 15 8Z', K.c('rouge'), K.o(3.2)), 1, s * 34)).join('') + K.li(0, -44, 0, -54, 3) + K.ro(0, -55, 4, '#fff', K.o(2.4)) + d(44),
  // un coucou
  (K, d) => K.r(-44, -40, 88, 88, '#fff', 4, K.o(3.4)) + K.poly([[-58, -36], [0, -78], [58, -36]], K.c('jaune'), K.o(3.4)) + K.p('M-9 -48V-54A9 9 0 0 1 9 -54V-48Z', K.encre, K.o(2)) + d(36) + K.p('M-22 48V56M22 48V62', 'none', K.o(2.4)) + K.ov(-22, 61, 5, 7, '#fff', K.o(2.6)) + K.ov(22, 67, 5, 7, '#fff', K.o(2.6)),
  // une montre à gousset
  (K, d) => K.ro(0, -57, 9, 'none', K.o(3.2)) + K.r(-5, -51, 10, 9, '#fff', 2, K.o(2.8)) + d(44) + K.ro(0, 0, 37.5, 'none', K.o(1.4)),
  // une montre-bracelet
  (K, d) => K.p('M-20 -34L-17 -72H17L20 -34ZM-20 34L-17 70H17L20 34Z', '#fff', K.o(3.4)) + K.hach([[4, -68], [16, -68], [19, -40], [4, -40]], 3) + K.hach([[4, 40], [19, 40], [16, 66], [4, 66]], 3) + K.r(40, -6, 9, 12, K.c('rouge'), 2, K.o(2.6)) + d(43),
  // une pendulette sur ses pieds
  (K, d) => K.p('M-50 46V-6A50 50 0 0 1 50 -6V46Z', K.c('paille'), K.o(3.4)) + K.r(-56, 46, 112, 10, '#fff', 3, K.o(3.2)) + d(40)];
const X = [64, 192, 320, 448, 576], Y = 488;
export default { nom: 'La pendule', reponse: 'HEURE', dur: 2, maths: ['lire l’heure'], h: 590, source: 'enfants 29',
  intro: 'Dans la boutique de l’horloger, personne n’est d’accord. Et la grande pendule a toujours le dernier mot.', pouce: 'La petite aiguille du réveil montre le 8. Sur la grande pendule, une lettre est à côté du 8.',
  verifier: () => { if (new Set(TOUR).size !== 12) throw new Error('lettres en double'); return HEURES.map(h => TOUR[h % 12]).join(''); }, marque: (K, i) => K.mq(i + 1),
  decor: (K) => K.ro(18, -196, 88, K.c('jaune'), 'stroke="none"')
    // l’horloge de parquet
    + K.r(-60, -34, 120, 34, '#fff', 3, K.o(4)) + K.r(-44, -178, 88, 144, '#fff', 0, K.o(4)) + K.hach([[26, -176], [44, -176], [44, -36], [26, -36]], 5) + K.r(-28, -164, 46, 116, '#fff', 4, K.o(3)) + K.p('M-5 -164V-84', 'none', K.o(2.6)) + K.ro(-5, -74, 14, K.c('rouge'), K.o(3)) + K.r(-56, -272, 112, 94, '#fff', 3, K.o(4)) + K.p('M-64 -272C-60 -292 -30 -286 0 -304C30 -286 60 -292 64 -272Z', '#fff', K.o(4)) + K.ro(0, -286, 5, K.c('jaune'), K.o(2.6))
    + K.ro(0, -225, 38, '#fff', K.o(3.6)) + K.suite(12, i => { const [a, b] = pol(33, i * 30), [c, d] = pol(27, i * 30); return K.li(a, b - 225, c, d - 225, 2.2); }).join('') + K.p('M-13 -231h.1M13 -231h.1', 'none', K.o(6)) + K.p('M-11 -216q11 10 22 0', 'none', K.o(3)) + K.li(-60, -20, 60, -20, 2.4)
    // un sablier
    + K.g(114, 0, K.r(-26, -8, 52, 8, '#fff', 2, K.o(3.2)) + K.r(-26, -78, 52, 8, '#fff', 2, K.o(3.2)) + K.p('M-18 -70C-18 -46 -4 -46 -4 -39C-4 -32 -18 -32 -18 -8H18C18 -32 4 -32 4 -39C4 -46 18 -46 18 -70Z', '#fff', K.o(3.2)) + K.p('M-14 -8Q0 -26 14 -8Z', K.c('rouge'), K.o(2.4)) + K.p('M-12 -56H12Q6 -46 0 -42Q-6 -46 -12 -56Z', K.c('rouge'), K.o(2.4))),
  dessin: (K) => { const R = 146, cx = 320, cy = 206; let s = '';
    // la grande pendule : les nombres dans le cadran, une lettre sur un disque en face de chacun
    s += K.ro(cx, cy, R, '#fff', K.o(5)) + K.ro(cx, cy, R - 9, 'none', K.o(1.8)) + TOUR.map((l, i) => { const [a, b] = pol(R + 34, i * 30), [c, d] = pol(R - 34, i * 30), [e, f] = pol(R - 1, i * 30), [u, v] = pol(R + 13, i * 30); return K.li(cx + e, cy + f, cx + u, cy + v, 3) + K.ro(cx + a, cy + b, 24, '#fff', K.o(3.4)) + K.t(cx + a, cy + b + 1, l, 31, { w: 800 }) + K.t(cx + c, cy + d + 1, i || 12, 29, { w: 600 }) + (HEURES.includes(i) ? K.entoure(cx + a, cy + b, 30) : ''); }).join('');
    // au milieu, un visage endormi : pas d’aiguilles, sans quoi elle donnerait l’heure
    s += K.ro(cx, cy, 50, K.c('paille'), K.o(3)) + K.p(`M${cx - 28} ${cy - 8}q9 8 18 0M${cx + 10} ${cy - 8}q9 8 18 0M${cx - 10} ${cy + 17}q10 9 20 0`, 'none', K.o(3.2)) + K.ro(cx - 30, cy + 10, 6, K.c('rouge'), 'stroke="none"') + K.ro(cx + 30, cy + 10, 6, K.c('rouge'), 'stroke="none"');
    return s + HEURES.map((h, i) => K.tache(X[i], Y + [52, 50, 52, 66, 58][i], [46, 0, 40, 34, 52][i], i, 7) + K.g(X[i], Y, BOITIERS[i](K, r => cadran(K, r, h)), 1, 0) + K.gros(X[i] - (i === 1 ? 60 : 54), Y - 66, i + 1, 34) + K.corr(K.t(X[i], Y + 88, TOUR[h], 32, { w: 800, f: K.ROUGE, halo: true }))).join(''); },
  etapes: ['La grande aiguille est toujours sur le 12 : il est une heure pile, et la petite aiguille dit laquelle.', `Autour de la grande pendule, chaque heure a sa lettre : ${HEURES.map(h => `${h} heures (${TOUR[h]})`).join(', ')}.`] };
