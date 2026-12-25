// L'OUVERTURE — tout le grenier, sous la charpente, à l'heure où le soleil entre par la lucarne.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; import { lieu } from '../lieux.mjs'; const { p, li, rr, ro, ov, hasard, suite, mele, n1 } = K, { ombre, poly } = D;
// une vraie perspective : la pièce fait 6 de large, 1,2 de haut aux sablières, 6 au faîte ; l'œil est à 1,5
const VX = 742, VY = 462, FO = 307, FOND = 4, q = (x, y, z) => [VX + FO * x / z, VY - FO * (y - 1.5) / z], PRES = .7;
const paysage = () => { const r = hasard(7); let F = rr(0, 0, 1050, 1485, 0, '#2b1a0f');
  // les deux pentes : des voliges qui filent vers le fond
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const y0 = 1.2 + 4.8 * i / 17, y1 = 1.2 + 4.8 * (i + 1) / 17, X = y => s * 3 * (6 - y) / 4.8, c = mele(s < 0 ? '#5a3a22' : '#6b4628', r() < .5 ? '#1c0f06' : '#c98d52', r() * .22), a = q(X(y0), y0, FOND), b = q(X(y1), y1, FOND), [G, u] = K.lin([[0, ombre(c, .5)], [.55, ombre(c, .2)], [1, D.doree(c, .16)]], s < 0 ? 0 : 1, .4, s < 0 ? 1 : 0, .6); F += G + poly([a, b, q(X(y1), y1, PRES), q(X(y0), y0, PRES)], u, ombre(c, .6), 1.6); }
  // les murets, sous les pentes
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y0 = 1.2 * i / 5, y1 = 1.2 * (i + 1) / 5, c = mele('#4a2f1b', '#1c0f06', r() * .4); F += poly([q(s * 3, y0, FOND), q(s * 3, y1, FOND), q(s * 3, y1, PRES), q(s * 3, y0, PRES)], c, '#1c0f06', 1.4); }
  // le plancher
  const C = suite(26, () => mele('#8a5a34', r() < .5 ? '#2c190c' : '#e0a866', r() * .3)); C.forEach((c, i) => { const x0 = -3 + 6 * i / 26, x1 = -3 + 6 * (i + 1) / 26; F += poly([q(x0, 0, FOND), q(x1, 0, FOND), q(x1, 0, PRES), q(x0, 0, PRES)], c, '#241307', 1.5); for (let z = FOND - r() * 1.2; z > .9; z -= .5 + r() * .8) F += li(...q(x0, 0, z), ...q(x1, 0, z), '#241307', 1.6); });
  F += K.texture('M0 575H1050V880H0Z', 'bois', .35);
  // le pignon, au fond
  const pig = 'M' + [q(-3, 0, FOND), q(-3, 1.2, FOND), q(0, 6, FOND), q(3, 1.2, FOND), q(3, 0, FOND)].map(a => a.map(n1).join(' ')).join('L') + 'Z'; F += K.rogne(pig, D.planches(505, 100, 480, 490, { n: 17, v: true, c: '#a06f42', gr: 4, clous: false, t: 0 })) + K.texture(pig, 'boisV', .6) + p(pig, 'none', '#241307', 3);
  F += K.halo(VX, 330, 330, '#ffe2a0', .75) + D.lucarne(VX, 322, 176, 196, { arc: true, ciel: 'matin', c: '#7a4d2a', dehors: K.soleil(VX + 34, 296, 24) + K.nuage(VX - 42, 390, .42, { o: .9 }) + K.nuage(VX + 60, 372, .32, { o: .8 }) });
  // les fermes : chevrons, entraits
  for (const z of [3.5, 2.75, 2.1, 1.6]) { const e = 40 / z * 1.4; for (const s of [-1, 1]) { const a = q(0, 6, z), b = q(s * 3, 1.2, z); F += D.poutre(...a, ...b, e, { gr: Math.round(z * 10) + s, c: z > 3 ? '#8a5c36' : z > 2 ? '#6f4728' : '#50321c' }); } }
  for (const [z, y] of [[2.75, 4.35], [1.6, 3.9]]) { const w = 3 * (6 - y) / 4.8 + .15, a = q(-w, y, z), b = q(w, y, z); F += D.poutre(...a, ...b, 52 / z * 1.4, { gr: 5 + Math.round(z), c: z > 2 ? '#805231' : '#5f3c22' }); }
  // la lumière tombe de la lucarne sur la malle
  F += D.rai([[664, 262], [818, 250], [690, 860], [200, 860]], [742, 300], [440, 860], .62, '#ffe3a0', 'flou14') + D.rai([[676, 300], [742, 262], [520, 850], [300, 850]], [710, 290], [420, 850], .4, '#fff2c8', 'flou7');
  // ce qui dort au fond : la pendule, le paravent, des cartons
  F += D.horloge(566, 604, 210, '#6e3f22') + D.livres(612, 596, 60, 46, 4) + D.chapeau(900, 600, 74, 54, '#5a7f9c', '#efe2c6') + D.chapeau(896, 548, 58, 38, '#b5545a') + D.tableau(822, 566, 70, 58, -6) + K.ico('violin', 770, 566, 62, { a: -38 }) + D.mannequin(964, 660, 232);
  // à gauche, sous la pente : une étagère basse, le gramophone, la cage
  F += D.portee(180, 742, 210, 18, .6) + K.bois(28, 556, 290, 22, { c: '#7a4d2a', clous: false }) + K.bois(28, 664, 290, 22, { c: '#7a4d2a', clous: false }) + K.bois(28, 738, 290, 14, { c: '#6a4021', clous: false }) + K.bois(28, 556, 20, 186, { c: '#6a4021', v: 1, clous: false }) + K.bois(298, 556, 20, 186, { c: '#6a4021', v: 1, clous: false }) + D.livres(54, 664, 118, 74, 8) + K.ico('teddy-bear', 218, 626, 78) + K.ico('alarm-clock', 272, 640, 46) + K.ico('drum', 92, 710, 60) + K.ico('soccer-ball', 158, 716, 46) + K.ico('nesting-dolls', 214, 708, 62) + K.ico('toolbox', 266, 714, 52) + D.gramophone(140, 556, 170) + K.ico('owl', 262, 520, 74);
  // au premier plan : la malle dans le soleil, le cheval, les malles empilées
  F += D.malle(916, 838, 210, 128, { c: '#47614f', b: '#2d3d30' }) + D.malle(926, 712, 160, 96, { c: '#8a3d32', b: '#4f1f18' })  + D.bascule(706, 790, 178, -1) + D.malle(430, 850, 330, 214, { c: '#9a5f34', b: '#5a351b' }) + K.ico('old-key', 486, 628, 60, { a: 48 }) + K.ico('womans-hat', 356, 612, 84, { a: -4 }) + K.ico('mouse', 226, 838, 46) + K.ico('yarn', 742, 836, 50) + li(892, 236, 892, 318, '#fff6e2', 1.4, 'opacity=".6"') + K.ico('kite', 910, 338, 92, { a: -30 });
  F += D.toile(0, 0, 150, 2, 88, { gr: 2, o: .22 }) + D.toile(1050, 0, 230, 92, 176, { gr: 5, o: .5 }) + D.araignee(966, 96, 236, 34) + D.toile(28, 578, 60, 0, 90, { gr: 9, o: .5, n: 4, m: 4 });
  F += D.poussiere(150, 260, 330, 800, 850, 3) + `<g filter="url(#flou1)">${D.poussiere(40, 300, 380, 760, 840, 8, '#fff6d8', .8)}</g>` + (() => { const [G, u] = K.rdl([[0, '#160a03', 0], [.5, '#160a03', 0], [1, '#160a03', .78]], .56, .3, .72); return G + rr(0, 0, 1050, 1485, 0, u); })() + rr(0, 852, 1050, 640, 0, '#2b1a0f', '', 0, 'opacity=".55"');
  return { fond: D.brun(F) }; };
export default { ...K.pageOuverture(lieu('grenier'), paysage, { f: '#fff3d6', fh: '#fff0cf', halo: '#1a0d05' }), conseils: ['*Matériel* : un crayon et une gomme suffisent. Pour la page 4, un crayon de couleur aide à noircir les cases.'] };
