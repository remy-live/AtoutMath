// LE BUG — quatre insectes électroniques dans leur vitrine ; chacun porte sur le dos ce que son programme devrait faire, et UNE ligne du programme est fausse. Sa lettre compte.
// Les pièges : prendre l'angle du triangle (60°) pour l'angle dont on tourne dans un carré ; ajouter 2 au lieu de doubler ; oublier qu'un triangle a trois côtés ; compter les pas d'un carreau de travers.
// Unicité : verifier() exécute chaque programme (il rate son but), puis essaie, ligne par ligne, toutes les corrections d'un nombre (−30 à 200), d'un sens ou d'un signe : une seule ligne peut être réparée. Aucune autre suite de lettres n'est un mot (81 essayées).
import { nb as dit } from '../maths.mjs'; import { RIEN, REP, aPlat, aplats, avancer, demander, dire, doux, droite, etoile, joue, ligne, op, programme, quand, repeter, suite, trace } from '../outils-5-19.mjs';
const forme = (P) => trace(joue(P).seg), CARRE = [repeter(4, avancer(50), droite(90))], TRI = [repeter(3, avancer(50), droite(120))], ETOILE = [4, -2];
const VITRINE = [
  { P: [repeter(4, avancer(50), droite(60))], L: 'LNP', but: 'carré', ok: (P) => forme(P) === forme(CARRE) },
  { P: [quand(), demander('?'), dire(op(REP, '+', 2))], L: 'FTU', but: 'dire le double', ok: (P) => [0, 3, 5, 12].every(n => joue(P, { rep: n }).dits[0]?.v === 2 * n) },
  { P: [repeter(2, avancer(50), droite(120))], L: 'CMA', but: 'triangle équilatéral', ok: (P) => forme(P) === forme(TRI) },
  { P: [avancer(3), droite(90), avancer(2)], L: 'EVD', but: 'aller sur l’étoile', note: '1 pas = 1 carreau', ok: (P) => { const e = joue(P); return e.x === ETOILE[0] && e.y === ETOILE[1]; } }];
/** Toutes les façons de réparer UNE ligne. */
const reparations = (b) => b.k === 'dire' ? ['+', '-', '*'].flatMap(s => suite(12, n => ({ ...b, v: op(REP, s, n) }))) : typeof b.v === 'number' ? suite(231, i => i - 30).filter(v => b.k !== 'repeter' || v >= 0 && v <= 40).flatMap(v => /droite|gauche/.test(b.k) ? [{ ...b, v }, { ...b, k: b.k === 'droite' ? 'gauche' : 'droite', v }] : [{ ...b, v }]) : [];
const remplace = (P, a, r) => P.map(b => b === a ? { ...r, ...(b.corps ? { corps: b.corps } : {}) } : b.corps ? { ...b, corps: remplace(b.corps, a, r) } : b);
const bug = ({ P, L, ok }) => { if (ok(P)) throw new Error('ce programme marche déjà'); const F = aPlat(P).map((b, i) => [b, i]).filter(([b]) => reparations(b).some(r => ok(remplace(P, b, r)))); if (F.length !== 1) throw new Error(`${F.length} lignes réparables`); return F[0][1]; };
export default { nom: 'Le bug', reponse: 'PUCE', dur: 2, maths: ['lire un programme et trouver son erreur'], mecanisme: 'une ligne fausse par programme', monde: 'la vitrine d’un entomologiste, des insectes faits de puces et de fils de cuivre', source: '5e, chapitre 19',
  police: 'stix-two-text', polices: ['abril-fatface', 'overpass'], C: { encre: '#22170f', feutre: '#1d4a40', feutre2: '#256053', bois: '#7a4326', bois2: '#5b2e18', liege: '#f6ead0', laiton: '#d9ad4f', cuivre: '#d9763f', puce: '#2f8f74', puce2: '#23705a', corr: '#c4123f' }, NB: { feutre: '#ffffff', feutre2: '#ffffff', bois: '#ffffff', bois2: '#dddddd', liege: '#ffffff', laiton: '#dddddd', cuivre: '#ffffff', puce: '#dedede', puce2: '#c8c8c8' },
  consigne: 'Chaque programme devrait faire ce que son insecte porte sur le dos. Une seule ligne de chaque programme est fausse : écris sa lettre.', pouce: 'Joue au robot : exécute le programme avec ton crayon. Où se trompe-t-il ?',
  verifier: () => VITRINE.map(v => v.L[bug(v)]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), AB = 'abril-fatface';
    // ── Le feutre vert, tendu entre ses circuits. ──
    let s = K.fond(c('feutre')) + K.grain(.12, '#000000');
    s += D(suite(14, i => { const q = K.alea(i + 60), x = q(0, 1050), y = i % 2 ? q(1236, 1330) : q(20, 330); return K.p(`M${n1(x)} ${n1(y)}h${n1(q(40, 120))}l24 24h${n1(q(20, 90))}`, 'none', K.o(4, 'opacity=".55"', c('feutre2'))) + K.ro(x, y, 7, c('feutre2'), RIEN); }).join(''));
    // ── Le titre, et la reine de la collection. ──
    s += K.t(270, 118, 'Le bug', 112, { F: AB, f: nb ? '#111' : '#f7d98d' });
    s += K.g(744, 116, reine(K, { F, R, V, Q, T, L, D }));
    s += Q(912, 60, 78, 50, c('laiton'), 6, '#dddddd', 4) + K.t(951, 87, K.n, 38, { w: 700 }) + K.points(917, 134, { pas: 34, signe: (x, y, p) => K.r(x - 11, y - 9, 22, 18, p ? (nb ? '#111' : c('cuivre')) : nb ? '#fff' : c('liege'), 3, K.o(3)) + K.p(`M${x - 6} ${y - 9}v-7M${x + 6} ${y - 9}v-7M${x - 6} ${y + 9}v7M${x + 6} ${y + 9}v7`, 'none', K.o(3, '', nb ? '#111' : c('laiton'))) });
    s += K.consigne(72, 192, 912, 150, { z: 43, lh: 1.12, w: 600, v: 'center', f: nb ? '#111' : '#fdf3dc' });
    // ── Les quatre boîtes. ──
    const H = [214, 218, 214, 226], Y = [360, 582, 808, 1030];
    VITRINE.forEach((v, i) => { const y = Y[i], h = H[i], X = 56, l = 938; s += K.avec(K.fx.ombre(5, 8, 5, .45), Q(X, y, l, h, c('bois'), 6, '#fff', 4)) + D(K.p(`M${X + 2} ${y + 2}h${l - 4}l-10 10h${24 - l}zM${X + 2} ${y + 2}v${h - 4}l10 -10v${24 - h}z`, '#a0623c', RIEN)) + Q(X + 11, y + 11, l - 22, h - 22, c('liege'), 2, '#fff', 3.4);
      s += D(suite(60, k => { const q = K.alea(i * 70 + k + 1); return K.ro(q(X + 16, X + l - 16), q(y + 16, y + h - 16), q(1, 2.6), '#dcc79a', RIEN); }).join(''));
      const G = programme(K, v.P, 152, y + (h - cadreH(v.P)) / 2, 36); s += G.svg;
      s += K.ro(79, y, 23.5, nb ? '#111' : c('laiton'), K.o(4)) + K.t(79, y + 2, i + 1, 36, { w: 700, f: nb ? '#ffffff' : E });
      G.L.forEach((it, j) => { s += K.ro(118, it.yt, 24, '#ffffff', K.o(3.6)) + K.t(118, it.yt + 2, v.L[j], 40, { w: 700 }); });
      s += K.corr(K.ro(118, G.L[bug(v)].yt, 27, 'none', K.o(8, '', K.ROUGE)));
      // L'insecte, épinglé, et son étiquette.
      const e = v.note ? 82 : 44; s += K.g(818, y + (i === 3 ? 74 : 86), insecte(K, { F, R, V, Q, T, L, D }, i, dos(K, i)), i === 3 ? .96 : 1) + Q(660, y + h - 20 - e, 316, e, '#ffffff', 2, '#fff', 3) + K.t(818, y + h - (v.note ? 81 : 41), v.but, 36, { w: 600, ls: v.but.length > 18 ? -.7 : 0 }) + (v.note ? K.t(818, y + h - 41, v.note, 36, { w: 600 }) : ''); });
    // ── Les cases, sous des plaques de laiton. ──
    s += K.cases(1370, { x: 525, cote: 108, jeu: 82, z: 88, F: AB, dessin: (x, y, k, i) => Q(x - 16, y - 66, k + 32, k + 80, c('laiton'), 10, '#ffffff', 4) + [[-6, -56], [k + 6, -56], [-6, k + 4], [k + 6, k + 4]].map(([a, b]) => R(x + a, y + b, 3.5, E, '#111', 0)).join('') + K.t(x + k / 2, y - 31, i + 1, 42, { w: 700 }) + K.r(x, y, k, k, '#fff', 4, K.o(4)) });
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fdf3dc' }); },
  etapes: ['1 : pour un carré, on tourne de 90° à chaque coin, pas de 60° : ligne P.', '2 : le double de 5, c’est 10 ; ici le programme dit 5 + 2 = 7. Il fallait multiplier par 2 : ligne U.', '3 : un triangle a trois côtés, il faut répéter 3 fois : ligne C.', '4 : l’étoile est à 4 carreaux, puis 2. Le premier « avancer » est trop court : ligne E.', 'La puce : un insecte, et un composant électronique !'] };
import { cadre } from '../outils-5-19.mjs';
const cadreH = (P) => cadre(P, 36).h;
/** Ce que l'insecte porte sur le dos, dans un écran de 150 × 118 centré en (0, 0). */
function dos(K, i) { const f = K.nb ? '#111' : '#17352c', tr = (P, z) => { const S = joue(P).seg, pts = [[S[0][0], S[0][1]], ...S.map(g => [g[2], g[3]])], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, k = z / (Math.max(...xs) - Math.min(...xs)); return `<path d="${ligne(pts.map(([x, y]) => [(x - mx) * k, -(y - my) * k]), true)}" fill="none" stroke="${f}" stroke-width="8" stroke-linejoin="round"/>`; };
  if (i === 0) return tr(CARRE, 74); if (i === 2) return tr(TRI, 88);
  if (i === 1) return K.t(-50, 2, '5', 50, { w: 700, f }) + K.p('M-28 0H2M-8 -9L2 0L-8 9', 'none', K.o(5, '', f)) + K.t(36, 2, '10', 50, { w: 700, f });
  const c = 29, x0 = -2.5 * c, y0 = -1.5 * c, p = (x, y) => [x0 + (x + .5) * c, y0 + (-y + .5) * c]; return K.suite(15, k => K.r(x0 + (k % 5) * c, y0 + (k / 5 | 0) * c, c, c, '#ffffff', 0, K.o(3, '', K.nb ? '#444' : '#2c6b57'))).join('') + K.p(`M${p(0, 0)[0] - 7} ${p(0, 0)[1] - 9}l15 9l-15 9z`, f, K.o(2, '', f)) + K.p(etoile(...p(...ETOILE), 13.5, 5, .45), K.nb ? '#111' : '#d0502b', K.o(2, '', f)); }
/** Un insecte électronique vu de dessus, piqué par une épingle, son écran de 150 × 118 au centre. */
function insecte(K, { F, R, V, Q, T, L, D }, i, contenu) { const nb = K.nb, c = K.c, E = K.encre, CU = c('cuivre'), LA = c('laiton'), P = c('puce'), P2 = c('puce2'), fil = (d) => (nb ? K.p(d, 'none', K.o(6)) + K.p(d, 'none', K.o(2, '', '#fff')) : K.p(d, 'none', K.o(9)) + K.p(d, 'none', K.o(4, '', LA)));
  let s = '';
  // Les ailes des deux insectes qui volent.
  if (i === 1) s += [-1, 1].map(g => K.g(0, 0, F('M60 -30C100 -78 150 -74 156 -48C160 -24 110 -10 66 -8ZM62 8C108 6 150 22 146 44C140 64 98 54 60 30Z', nb ? '#fff' : '#cfe9df', '#fff', 4) + L('M76 -26Q116 -56 142 -48M80 14Q112 20 134 36', 3, P, '#777'), 1, 0, g)).join('');
  if (i === 2) s += [-1, 1].map(g => K.g(0, 0, F('M56 -40C84 -86 150 -76 150 -38C150 -10 110 -2 72 -2ZM62 6C110 2 138 18 132 42C124 64 86 58 62 34Z', CU, '#fff', 4) + R(122, -42, 13, c('liege'), '#ddd', 3.4) + R(108, 28, 9, c('liege'), '#ddd', 3.4), 1, 0, g)).join('');
  // Les pattes : des broches de puce.
  if (i === 0 || i === 3) s += [-1, 1].map(g => [-36, 0, 36].map((y, j) => fil(`M${g * 78} ${y}h${g * 24}l${g * 14} ${j === 0 ? -16 : 16}h${g * 16}`)).join('')).join('');
  else s += [-1, 1].map(g => fil(`M${g * 40} 58l${g * 12} 16h${g * 14}`)).join('');
  // La tête, ses diodes, ses antennes.
  s += (i % 2 ? fil('M-16 -74l-22 -10h-20M16 -74l22 -10h20') : fil('M-14 -74q-6 -16 -26 -10M14 -74q6 -16 26 -10')) + F('M-34 -56C-34 -84 34 -84 34 -56Z', P2, '#c8c8c8', 4) + R(-15, -68, 6, i % 2 ? '#ffd23f' : '#ff7a5c', '#fff', 3) + R(15, -68, 6, i % 2 ? '#ffd23f' : '#ff7a5c', '#fff', 3);
  // Le corps : un boîtier, son écran.
  s += Q(-84, -66 + 6, 168, 122, i === 2 ? P2 : P, i === 1 ? 40 : 12, '#dedede', 4.4) + K.r(-74, -52, 148, 106, nb ? '#fff' : '#e4f3e6', i === 1 ? 32 : 6, K.o(3.4));
  return s + contenu; }
/** La reine : un gros scarabée à circuits, de côté à côté sur 320, centré en (0, 0). */
function reine(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, c = K.c, E = K.encre, LA = c('laiton'), CU = c('cuivre'), P = c('puce'), fil = (d, e = 6) => K.p(d, 'none', K.o(e + (nb ? 2 : 6))) + K.p(d, 'none', K.o(e, '', nb ? '#fff' : LA));
  let s = [-1, 1].map(g => fil(`M-54 ${g * 40}l-20 ${g * 16}v${g * 10}M2 ${g * 48}v${g * 16}l-14 ${g * 8}M54 ${g * 40}l20 ${g * 14}v${g * 12}`)).join('');
  s += fil('M112 -16C136 -20 134 -48 118 -52M112 16C136 20 134 48 118 52', 5) + R(118, -54, 6, CU, '#fff', 3) + R(118, 54, 6, CU, '#fff', 3);
  s += F('M70 -30C104 -34 124 -18 124 0C124 18 104 34 70 30Z', c('puce2'), '#c8c8c8', 4.4) + R(106, -13, 6.5, '#ff7a5c', '#fff', 3) + R(106, 13, 6.5, '#ff7a5c', '#fff', 3);
  s += F('M-102 0C-102 -44 -58 -58 -14 -58H52C72 -58 80 -30 80 0C80 30 72 58 52 58H-14C-58 58 -102 44 -102 0Z', P, '#e8e8e8', 5) + D(K.p('M-90 -14C-80 -42 -46 -48 -14 -48H48', 'none', K.o(6, 'opacity=".45"', '#a6e2cd')));
  s += L('M-102 0H52M52 -58C40 -30 40 30 52 58', 4.4) + [-1, 1].map(g => L(`M36 ${g * 16}H2l-14 ${g * 12}H-44M28 ${g * 40}H-4M-20 ${g * 44}h-20l-16 ${-g * 14}h-14`, 3.6, '#f7d98d', '#111') + R(36, g * 16, 5, '#f7d98d', '#111', 0) + R(-44, g * 28, 5, '#f7d98d', '#111', 0) + R(28, g * 40, 5, '#f7d98d', '#111', 0) + R(-70, g * 30, 5, '#f7d98d', '#111', 0)).join('') + Q(-24, -9, 40, 18, E, 3, '#111', 0) + L('M-16 -13v-6M-4 -13v-6M8 -13v-6M-16 13v6M-4 13v6M8 13v6', 3.6);
  return s; }
