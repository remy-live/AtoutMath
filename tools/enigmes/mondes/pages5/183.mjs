// COMBIEN DE FOIS ? — quatre tortues à ressort, quatre programmes dont le nombre de « répéter » est caché sous une lettre. On voit d'où elles partent (0) et où elles s'arrêtent : combien de tours de boucle ? Quatre chiffres, le code du coffre.
// Les pièges : ce qui est AVANT ou APRÈS la boucle n'est fait qu'une fois (3 + 2 × B = 11, et non 5 × B) ; « avancer de −1 », c'est reculer, donc 2 pas gagnés par tour.
// Unicité : verifier() exécute chaque programme dessiné avec 0, 1, 2… 20 dans le trou, et exige qu'une seule valeur mène au drapeau dessiné. La somme des chiffres, gravée sur le coffre, permet de se contrôler.
import { nb as dit } from '../maths.mjs'; import { RIEN, aplats, avancer, doux, joue, oval, programme, repeter, suite, trou } from '../outils-5-19.mjs';
const t = (n, l) => trou(n, l), PISTES = [{ P: [repeter(t(3, 'A'), avancer(3))], N: 9 }, { P: [avancer(3), repeter(t(4, 'B'), avancer(2))], N: 11 }, { P: [repeter(t(2, 'C'), avancer(4)), avancer(3)], N: 11 }, { P: [repeter(t(5, 'D'), avancer(3), avancer(-1))], N: 10 }];
const avec = (P, n) => P.map(b => b.corps ? { ...b, v: n } : b), tours = ({ P, N }) => { const L = suite(21, n => n).filter(n => joue(avec(P, n)).x === N); if (L.length !== 1) throw new Error(`${L.length} réponses pour le drapeau ${N}`); return L[0]; };
const SOMME = 14;
export default { nom: 'Combien de fois ?', reponse: '3425', dur: 1, maths: ['répéter : combien de tours de boucle ?'], mecanisme: 'le nombre caché de la boucle', monde: 'une plage à marée basse, quatre tortues à ressort et un coffre qui dépasse du sable', source: '5e, chapitre 19',
  police: 'baloo-2', polices: ['shrikhand', 'overpass'], C: { encre: '#17324d', mer: '#2fa9ad', mer2: '#58c3c0', ecume: '#f4fbf6', sable: '#f9e0ae', sable2: '#f2d194', corail: '#ee6a4c', laiton: '#e2a83a', bois: '#a8623a', bois2: '#874a2b', corr: '#c2145a' }, NB: { mer: '#ffffff', mer2: '#ffffff', ecume: '#ffffff', sable: '#ffffff', sable2: '#ffffff', corail: '#ffffff', laiton: '#dddddd', bois: '#ffffff', bois2: '#dddddd' },
  consigne: 'Chaque tortue part de 0 et finit son programme pile au drapeau. Trouve A, B, C et D : c’est le code du coffre.', pouce: 'Combien de pas gagnés à chaque tour de boucle ? Avancer de −1, c’est reculer d’un pas.',
  verifier: () => { const R = PISTES.map(tours); PISTES.forEach((p, i) => { const b = p.P.find(b => b.corps); if (b.v.vaut !== R[i]) throw new Error('trou mal noté'); }); if (R.reduce((a, b) => a + b, 0) !== SOMME) throw new Error('la somme gravée est fausse'); return R.join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), q = K.alea(183), SH = 'shrikhand';
    // ── Le sable, la mer en haut, ses rouleaux. ──
    let s = K.fond(c('sable'));
    s += D(suite(120, () => { const x = q(-20, 1070), y = q(380, 1560); return K.ro(x, y, q(1.5, 3.4), '#d9b26e', RIEN); }).join(''));
    const vague = (y, a, p, k) => { let d = `M-60 ${y}`; for (let i = 0; i < 12; i++) { const x = -60 + i * p + k; d += `q${n1(p / 4)} ${-a} ${n1(p / 2)} 0t${n1(p / 2)} 0`; } return d; };
    s += K.p(vague(196, 16, 130, 0) + 'V-60H-60Z', nb ? '#fff' : c('mer'), RIEN) + D(K.p(vague(66, 14, 150, 30) + 'V-60H-60Z', '#1f8f99', RIEN) + suite(9, i => K.p(`M${40 + i * 118} ${92 + (i * 37) % 50}q18 -9 36 0t36 0`, 'none', K.o(4, 'opacity=".6"', '#8fdcd6'))).join(''));
    s += K.p(vague(196, 16, 130, 0), 'none', K.o(nb ? 4 : 20, '', nb ? '#111' : c('ecume'))) + (nb ? K.p(vague(210, 16, 130, 0), 'none', K.o(2.4, '', '#777')) : K.p(vague(206, 16, 130, 0), 'none', K.o(4, '', '#8fdcd6')));
    // ── Le titre, qui flotte ; la bouée du numéro. ──
    s += nb ? '' : K.decor(K.t(582, 109, 'Combien de fois ?', 86, { F: SH, f: E }));
    s += K.t(578, 104, 'Combien de fois ?', 86, { F: SH, f: nb ? '#111' : '#fff8e8' });
    s += K.ro(118, 106, 52, nb ? '#fff' : '#fff8e8', K.o(4)) + suite(4, i => K.g(118, 106, F('M-12 -51A52 52 0 0 1 12 -51L8 -35A36 36 0 0 0 -8 -35Z', c('corail'), '#bbbbbb', 3.4), 1, 45 + i * 90)).join('') + K.ro(118, 106, 35, nb ? '#fff' : c('ecume'), K.o(4)) + K.t(118, 109, K.n, 36, { w: 700 });
    s += K.points(878, 182, { pas: 48, signe: (x, y, p) => K.p(suite(5, i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5, b = a + Math.PI / 5, P = (r, t) => `${n1(x + r * Math.cos(t))} ${n1(y + r * Math.sin(t))}`; return `${i ? 'L' : 'M'}${P(23, a)}L${P(12, b)}`; }).join('') + 'Z', p ? (nb ? '#111' : c('corail')) : nb ? '#fff' : '#fff8e8', K.o(4)) });
    s += K.consigne(70, 214, 914, 164, { z: 42, lh: 1.1, w: 700, v: 'center' });
    // ── Les quatre pistes. ──
    const Y = [386, 546, 762, 978], H = [136, 192, 192, 192], X0 = 520, pas = 39.6, DECO = ['#4fa86a', '#e2a83a', '#7d6bc2', '#ee6a4c'];
    PISTES.forEach(({ P, N }, i) => { const y = Y[i], ya = y + H[i] - (i ? 62 : 44), px = (v) => X0 + v * pas;
      // Un trait de marée sépare les pistes.
      if (i) s += K.p(`M-30 ${y - 9}q130 -8 260 0t260 0t260 0t340 0`, 'none', K.o(nb ? 2 : 4, nb ? 'stroke-dasharray="2 12"' : '', nb ? '#888' : '#fbeccb'));
      s += programme(K, P, 66, y, 36).svg;
      // La règle tracée au bâton dans le sable.
      s += K.p(`M${px(0) - 14} ${ya}H${px(11) + 22}`, 'none', K.o(5)) + suite(12, v => K.li(px(v), ya - (v % 5 ? 9 : 15), px(v), ya + (v % 5 ? 9 : 15), v % 5 ? 4 : 6)).join('') + [0, 5, 10].map(v => K.t(px(v), ya + 38, v, 38, { w: 700 })).join('');
      // Le drapeau et la tortue.
      const xf = px(N); s += K.p(`M${xf} ${ya}V${ya - 92}`, 'none', K.o(7)) + F(`M${xf} ${ya - 92}h-62l14 20l-14 20h62z`, c('corail'), '#cccccc', 4) + K.ro(xf, ya - 94, 6, E, RIEN);
      s += K.g(px(0), ya - 8, tortue(K, { F, R, V, Q, T, L, D }, DECO[i], i), .95);
      // La solution : les tours, un par un.
      const A = joue(avec(P, tours({ P, N }))), n = tours({ P, N }); let k = 0, x = 0; const pas1 = []; for (const b of avec(P, n)) { if (b.corps) for (let j = 0; j < n; j++) { const v = b.corps.reduce((a, d) => a + d.v, 0); pas1.push([x, x + v, ++k]); x += v; } else { pas1.push([x, x + b.v, 0]); x += b.v; } }
      s += K.corr(pas1.map(([a, b, j]) => K.p(`M${px(a) + 3} ${ya - 12}Q${(px(a) + px(b)) / 2} ${ya - 54} ${px(b) - 3} ${ya - 12}`, 'none', K.o(6, j ? '' : 'stroke-dasharray="6 9"', K.ROUGE)) + (j ? K.ro((px(a) + px(b)) / 2, ya - 54, 19, '#ffffff', K.o(4, '', K.ROUGE)) + K.t((px(a) + px(b)) / 2, ya - 52, j, 36, { w: 800, f: K.ROUGE, F: 'overpass' }) : '')).join('')); });
    // ── Le coffre, à demi enterré. ──
    const cx = 525, f1 = c('laiton');
    s += F(`M${cx - 330} 1336C${cx - 336} 1236 ${cx - 300} 1196 ${cx - 240} 1190H${cx + 240}C${cx + 300} 1196 ${cx + 336} 1236 ${cx + 330} 1336Z`, c('bois'), '#fff', 5) + D(L(`M${cx - 322} 1262H${cx + 322}M${cx - 330} 1302H${cx + 330}M${cx - 306} 1222H${cx + 306}`, 3, c('bois2')));
    s += Q(cx - 344, 1330, 688, 172, c('bois'), 8, '#fff', 5) + D(L(`M${cx - 340} 1380H${cx + 340}M${cx - 340} 1436H${cx + 340}`, 3, c('bois2')));
    s += [-1, 1].map(g => F(`M${cx + g * 262} 1500V1336C${cx + g * 262} 1260 ${cx + g * 262} 1220 ${cx + g * 238} 1190H${cx + g * 286}C${cx + g * 312} 1210 ${cx + g * 316} 1260 ${cx + g * 314} 1336V1500Z`, f1, '#dddddd', 4) + [1230, 1284, 1360, 1410, 1460].map(y => R(cx + g * 288, y, 6, E, '#111', 0)).join('')).join('') + Q(cx - 344, 1322, 688, 18, f1, 6, '#dddddd', 4);
    s += Q(cx - 226, 1200, 452, 62, nb ? '#fff' : '#fbe3a4', 12, '#fff', 4) + K.t(cx, 1234, `Somme des chiffres : ${SOMME}`, 38, { w: 700 }) + [-212, 212].map(d => R(cx + d, 1211, 4, E, '#111', 0)).join('');
    s += K.cases(1350, { cote: 110, jeu: 16, z: 92, rx: 10, dessin: (x, y, k, i) => K.r(x - 5, y - 5, k + 10, k + 10, f1, 14, K.o(4)) + K.r(x, y, k, k, '#fff', 10, K.o(3)) + F(`M${x + k / 2 - 27} ${y - 5}v-42q0 -10 10 -10h34q10 0 10 10v42z`, f1, '#fff', 4) + K.t(x + k / 2, y - 30, 'ABCD'[i], 38, { w: 700, F: 'overpass' }) });
    s += D(K.p('M-40 1498Q120 1466 260 1486T560 1480T820 1488T1090 1472V1640H-40Z', c('sable'), RIEN) + K.p('M-40 1498Q120 1466 260 1486T560 1480T820 1488T1090 1472', 'none', K.o(3, '', '#d9b26e'))) + (nb ? K.p('M-40 1490H1090V1640H-40Z', '#fff', RIEN) + K.li(-40, 1490, 1090, 1490, 4) : '');
    // Un crabe qui regarde le code, un coquillage.
    s += K.g(96, 1452, T('M-40 -14C-62 -20 -66 -40 -56 -50M40 -14C62 -20 66 -40 56 -50', 7, c('corail'), '#fff') + F('M-56 -44C-74 -50 -74 -70 -60 -74L-58 -60L-48 -68C-42 -56 -46 -46 -56 -44ZM56 -44C74 -50 74 -70 60 -74L58 -60L48 -68C42 -56 46 -46 56 -44Z', c('corail'), '#fff', 3.4) + L('M-34 6l-16 16M-24 12l-10 16M34 6l16 16M24 12l10 16', 5) + V(0, 0, 42, 24, c('corail'), '#fff', 4) + L('M-12 -20V-34M12 -20V-34', 5) + R(-12, -38, 9, '#fff', '#fff', 3.4) + R(12, -38, 9, '#fff', '#fff', 3.4) + R(-9, -38, 4, E, '#111', 0) + R(15, -38, 4, E, '#111', 0) + L('M-10 6q10 8 20 0', 3.4), 1);
    s += K.g(958, 1448, F('M-36 14C-44 -18 -26 -42 0 -42C26 -42 44 -18 36 14L10 30H-10Z', '#fff2dc', '#fff', 4) + L('M0 28V-40M-6 28L-22 -30M6 28L22 -30M-8 28L-34 -8M8 28L34 -8', 3, '#e79c7f', '#777'), 1, 16);
    return s + K.pied({ z: 20, w: 600 }); },
  etapes: ['A : 3 pas par tour et un drapeau à 9, or 3 × 3 = 9, donc A = 3.', 'B : d’abord 3 pas, une seule fois. Il en reste 8, et 2 pas par tour : B = 4.', 'C : les 3 derniers pas viennent après la boucle. 11 − 3 = 8, et 4 pas par tour : C = 2.', 'D : « avancer de −1 pas », c’est reculer d’un pas. À chaque tour, 3 pas en avant et 1 en arrière : 2 pas gagnés, et 5 × 2 = 10 : D = 5.', `Code 3425 ; 3 + 4 + 2 + 5 = ${SOMME}, le coffre s’ouvre.`] };
/** Une tortue de tôle à ressort, tournée vers la droite, ses pattes au sol en y = 0, son milieu en x = 0 ; f : sa carapace, i : son couvre-chef. */
function tortue(K, { F, R, V, Q, T, L, D }, f, i) { const nb = K.nb, E = K.encre, P = '#a9d08e', G = '#d99a2b';
  let s = D(K.ov(0, 3, 58, 7, '#d3aa66', 'stroke="none" opacity=".7"'));
  // La clé, dans le dos.
  s += L('M-14 -66V-84', 6) + F('M-14 -112a22 15 0 1 0 .1 0zM-14 -104a11 7 0 1 1 -.1 0z', G, '#cccccc', 3.6, 'fill-rule="evenodd"');
  s += F('M34 -28C48 -30 52 -44 56 -54C66 -68 92 -58 88 -38C84 -22 60 -14 34 -14Z', P, '#fff', 4) + R(74, -46, 6.5, '#fff', '#fff', 3) + R(76, -46, 3, E, '#111', 0) + L('M70 -30q8 3 14 -3', 3);
  s += [-34, 28].map(x => F(`M${x - 12} -20h24v14q0 6 -6 6h-12q-6 0 -6 -6z`, P, '#fff', 4) + R(x, -8, 3, E, '#111', 0)).join('') + F('M-52 -20l-16 6l14 4z', P, '#fff', 3.4);
  s += F('M-56 -20C-56 -56 -36 -74 -4 -74C28 -74 48 -56 48 -20Z', f, '#fff', 4) + F('M-16 -62L10 -62L20 -42L10 -24H-16L-26 -42Z', nb ? '#e8e8e8' : K.mele(f, '#ffffff', .35), '#e8e8e8', 3.4) + L('M-26 -42H-52M20 -42H46', 3) + Q(-60, -26, 112, 11, G, 5, '#dddddd', 3.6) + [-46, -22, 2, 26].map(x => R(x + 6, -20.5, 2.2, E, '#111', 0)).join('');
  if (i === 1) s += K.g(72, -62, F('M-20 4C-18 -14 14 -16 18 2Z', '#ee6a4c', '#ccc', 3.4) + L('M14 2q12 -2 16 4', 4), 1, 6); if (i === 2) s += K.g(74, -63, F('M-24 4Q0 10 24 4L12 -2C12 -18 -12 -18 -12 -2Z', '#fff2dc', '#fff', 3.4), 1, 4); if (i === 3) s += K.g(66, -66, suite(5, j => K.g(0, 0, V(0, -11, 7, 9, '#fff2dc', '#fff', 3), 1, j * 72)).join('') + R(0, 0, 6, G, '#bbbbbb', 3), 1, -10);
  return s; }
