// LA ROSACE — six vitraux coupés en parts ; quelle fraction de chacun est hachurée ? Dix dalles portent dix fractions et dix lettres.
// Les pièges : compter les morceaux hachurés contre les morceaux clairs (trois cinquièmes au lieu de trois huitièmes) ; compter des parts inégales comme si elles étaient égales (le carré II, le rond VI : le codage dit lesquelles se valent).
// Unicité : verifier() mesure l'AIRE de chaque morceau tracé, additionne celles des morceaux hachurés, et exige une seule dalle de cette valeur.
import { FR, angle, frac } from '../maths.mjs';
import { RIEN, aire, aplats, cherche, etoile, ligne, n1, secteur, suite } from '../outils-5-05.mjs';
const R = 106, C2 = 96, S = (a, b) => secteur(R, a, b), RC = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** Un polygone régulier coupé depuis son centre. */
const eventail = (n, r) => suite(n, i => [[0, 0], ...[i, i + 1].map(k => { const t = (k * 360 / n - 90) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; })]);
// Les six vitraux : [les morceaux, ceux qui sont hachurés, le tour de pierre, la couleur du verre].
const VITRAUX = [
  { P: suite(8, i => S(i * 45, i * 45 + 45)), on: [0, 3, 5], tour: 'rond', v: 'rubis' },
  { P: [RC(-C2, -C2, C2, 2 * C2), RC(0, -C2, C2, C2), RC(0, 0, C2, C2)], on: [2], tour: 'carre', v: 'saphir' },
  { P: eventail(6, 112), on: [0, 1, 2, 3, 5], tour: 6, v: 'ambre' },
  { P: eventail(5, 114), on: [0, 2], tour: 5, v: 'saphir' },
  { P: suite(9, i => RC(-C2 + (i % 3) * C2 * 2 / 3, -C2 + Math.floor(i / 3) * C2 * 2 / 3, C2 * 2 / 3, C2 * 2 / 3)), on: [1, 3, 5, 7], tour: 'carre', v: 'ambre' },
  { P: [S(180, 360), S(0, 90), S(90, 135), S(135, 180)], on: [0, 2], tour: 'rond', v: 'rubis' }];
const DALLES = [[[1, 3], 'T'], [[4, 9], 'O'], [[3, 8], 'P'], [[2, 3], 'L'], [[5, 6], 'G'], [[5, 8], 'N'], [[3, 5], 'A'], [[1, 4], 'I'], [[2, 4], 'R'], [[2, 5], 'E']];
const ROMAIN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
/** La fraction hachurée, mesurée sur le tracé : le plus petit dénominateur qui tombe juste. */
const lue = ({ P, on }) => { const t = P.reduce((s, p) => s + aire(p), 0), h = on.reduce((s, i) => s + aire(P[i]), 0) / t; for (let b = 2; b < 13; b++) if (Math.abs(h * b - Math.round(h * b)) < 1e-6) return [Math.round(h * b), b]; throw new Error('aire sans fraction : ' + h); };
const X = [200, 525, 850], Y = [474, 736], centre = (i) => [X[i % 3], Y[i / 3 | 0]];
export default { nom: 'La rosace', reponse: 'PIGEON', dur: 1, maths: ['lire la fraction d’une surface', 'parts égales'], mecanisme: 'des vitraux coupés en parts', monde: 'une cathédrale à midi, ses vitraux et leurs taches de lumière', source: '5e, chapitre 5',
  police: 'texturina', polices: ['grenze-gotisch'], C: { encre: '#1a1233', nuit: '#2b2056', pierre: '#4a3d80', pierre2: '#8f82bd', pierre3: '#c9bfe4', dalle: '#f4edf7', or: '#ffc94a', verre: '#fff6d8', rubis: '#e0355a', saphir: '#3f86e0', ambre: '#f59a23', corr: '#c4123f' },
  NB: { nuit: '#ffffff', pierre: '#ffffff', pierre2: '#ffffff', pierre3: '#ffffff', dalle: '#ffffff', or: '#ffffff', verre: '#ffffff', rubis: '#dcdcdc', saphir: '#dcdcdc', ambre: '#dcdcdc' },
  consigne: 'Quelle fraction de chaque vitrail est hachurée ? Trouve-la sur les dalles, et écris sa lettre.',
  pouce: 'Les parts sont-elles toutes égales ? Combien de la plus petite faut-il pour tout remplir ?',
  verifier: () => VITRAUX.map(v => cherche(DALLES, lue(v))).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'grenze-gotisch', { F, R: O, Q, L, D } = aplats(K);
    let s = K.fond(nb ? '#fff' : K.degrade('mur', [[0, '#1c1440'], [.3, '#33276a'], [.6, '#41357a'], [1, '#41357a']]));
    // ── La nef : des ogives qui montent les unes derrière les autres, et l'appareil des pierres. ──
    s += D(suite(17, r => suite(9, j => K.r(-40 + j * 132 - (r % 2) * 66, 20 + r * 56, 132, 56, 'none', 0, K.o(2, 'opacity=".16"', '#c9bfe4'))).join('')).join(''));
    // La voûte, bleue et semée d'étoiles d'or, comme dans les vraies chapelles.
    s += D(K.dans('voute', `<path d="M57 420Q57 -20 525 -150Q993 -20 993 420V330H57Z"/>`, K.r(0, -30, 1050, 380, K.degrade('voute', [[0, '#1a2a78'], [.75, '#2a2f7c'], [1, '#33276a', 0]]), 0, RIEN) + suite(4, r => suite(17, j => { const X = 30 + j * 64 + (r % 2) * 32, Y = 6 + r * 42; return r > 1 && X > 220 && X < 840 ? '' : K.p(etoile(X, Y, 9, 5, .42), '#ffc94a', 'stroke="none" opacity=".8"'); }).join('')).join('')));
    const ogive = (w, y, f, e) => `M${525 - w} 960V${y + w * .9}Q${525 - w} ${y + w * .28} 525 ${y}Q${525 + w} ${y + w * .28} ${525 + w} ${y + w * .9}V960`;
    s += [[508, -150, '#5a4c96', 26], [508, -150, '#7f71b4', 9], [470, -92, '#5a4c96', 12]].map(([w, y, f, e]) => K.p(ogive(w, y), 'none', K.o(nb ? 3 : e, '', nb ? '#999' : f))).join('');
    // Les colonnettes des deux côtés.
    s += [8, 1042].map(x => suite(3, k => Q(x - 30 + k * 20 - 0, 420, 18, 540, k % 2 ? '#7f71b4' : '#5a4c96', 8)).join('') + F(`M${x - 46} 420Q${x - 40} 372 ${x - 56} 356H${x + 56}Q${x + 40} 372 ${x + 46} 420Z`, '#8f82bd')).join('');
    // Midi : chaque vitrail jette sa couleur en biais jusqu'aux dalles.
    s += D(K.avec(K.fx.flou(7), VITRAUX.map((v, i) => { const [x, y] = centre(i); return K.poly([[x - 104, y - 20], [x + 104, y + 20], [x + 250, 1230], [x + 20, 1230]], c(v.v), 'stroke="none" opacity=".2"'); }).join('')));
    // ── Le sol : les dalles de pierre, et la lumière dessus. ──
    s += Q(-40, 886, 1130, 740, nb ? '#fff' : K.degrade('sol', [[0, '#6f62a6'], [.5, '#a99dd0'], [1, '#c9bfe4']]), 0) + D(suite(13, i => K.li(525 + (i - 6) * 92, 886, 525 + (i - 6) * 250, 1640, 3, 'opacity=".25"')).join('')) + L('M-40 886H1090', 7, '#241a4c');
    s += D(K.avec(K.fx.flou(16), [[150, 990, 'rubis'], [420, 1150, 'saphir'], [640, 960, 'ambre'], [900, 1120, 'saphir'], [760, 1300, 'rubis'], [250, 1330, 'ambre']].map(([x, y, f]) => K.ov(x, y, 150, 62, c(f), 'stroke="none" opacity=".5"')).join('')));
    s += DALLES.map(([[a, b], l], i) => { const x = 68 + (i % 5) * 184, y = 912 + (i / 5 | 0) * 150; return K.r(x + 4, y + 7, 174, 132, nb ? '#bbb' : '#3a2e6c', 10, RIEN) + K.r(x, y, 174, 132, c('dalle'), 10, K.o(3.6)) + D(K.p(`M${x + 9} ${y + 120}V${y + 9}H${x + 164}`, 'none', K.o(3, '', '#ffffff'))) + frac(K, x + 52, y + 66, a, b, 46, { w: 700 }) + K.li(x + 92, y + 22, x + 92, y + 110, 2.4, 'stroke-dasharray="3 9"') + K.t(x + 132, y + 68, l, 58, { w: 800 }) + (VITRAUX.some(v => { const [p, q] = lue(v); return p * b === q * a; }) ? K.corr(K.r(x - 4, y - 4, 182, 140, 'none', 13, K.o(8, '', K.ROUGE))) : ''); }).join('');
    // ── Les six vitraux. ──
    const hach = K.hachures('hach', nb ? '#111' : '#1a1233', { pas: 15, e: nb ? 3.4 : 3.6 });
    s += VITRAUX.map((v, i) => { const [x, y] = centre(i), T = v.tour, n = typeof T === 'number' ? T : 0, r = n ? 124 - (6 - n) * -2 : 0, poly = (k) => ligne(suite(n, j => { const t = (j * 360 / n - 90) * Math.PI / 180; return [k * Math.cos(t), k * Math.sin(t)]; }));
      const cadre = (k, f, e) => T === 'rond' ? K.ro(0, 0, R + k, f, e) : T === 'carre' ? K.r(-C2 - k, -C2 - k, 2 * (C2 + k), 2 * (C2 + k), f, 6, e) : K.p(poly((n === 6 ? 112 : 114) + k * 1.12), f, e);
      let t = D(K.avec(K.fx.lueur(16, '#ffe9a8'), cadre(4, '#ffe9a8', RIEN))) + cadre(19, c('pierre2'), K.o(4)) + D(cadre(12, 'none', K.o(2.6, 'opacity=".8"', '#e4dcf6')));
      t += v.P.map((p, j) => { const on = v.on.includes(j), d = ligne(p); return K.p(d, on ? c(v.v) : c('verre'), '') + (on ? K.p(d, hach, '') : ''); }).join('');
      t += D(K.dans('eclat' + i, T === 'rond' ? `<circle r="${R}"/>` : T === 'carre' ? `<rect x="${-C2}" y="${-C2}" width="${2 * C2}" height="${2 * C2}"/>` : `<path d="${poly(112)}"/>`, K.ro(-34, -46, 118, K.degrade('eclat', [[0, '#ffffff', .55], [1, '#ffffff', 0]], 'rond'), RIEN)));
      t += v.P.map(p => K.p(ligne(p), 'none', K.o(6.5))).join('');
      // Le codage, là où les parts ne se valent pas : l'élève n'a rien à deviner à l'œil.
      const tr = (a, b, k, u, w) => suite(k, q => K.li(a + (q - (k - 1) / 2) * 10 * (u ? 0 : 1) - u * 15, b + (q - (k - 1) / 2) * 10 * u - (1 - u) * 15, a + (q - (k - 1) / 2) * 10 * (u ? 0 : 1) + u * 15, b + (q - (k - 1) / 2) * 10 * u + (1 - u) * 15, 5)).join('');
      if (i === 1) t += tr(-C2 / 2, -C2, 1, 0) + tr(C2 / 2, -C2, 1, 0) + tr(C2, -C2 / 2, 2, 1) + tr(C2, C2 / 2, 2, 1);
      if (i === 5) t += angle(K, [0, -R], [0, 0], [R, 0], { droit: true, r: 50, e: 5 }) + [[90, 135], [135, 180]].map(([a, b]) => { const P = secteur(66, a, b).slice(1); return K.p('M' + P.map(q => q.map(n1).join(' ')).join('L'), 'none', K.o(14, '', nb ? '#fff' : c('verre'))) + K.p('M' + P.map(q => q.map(n1).join(' ')).join('L'), 'none', K.o(6.5)); }).join('');
      return K.g(x, y, t) + K.ro(x - 104, y - 100, 33, c('or'), K.o(4)) + K.t(x - 104, y - 99, ROMAIN[i], 37, { w: 800 }); }).join('');
    // ── L'enseigne : le titre en lettres gothiques, le numéro et les trois cierges. ──
    // (En « decor » : la boîte de cette police gothique dépasse de loin ses lettres, qui, elles, tiennent dans la zone sûre.)
    s += K.decor(K.t(530, 126, 'La rosace', 164, { F: G, w: 800, f: nb ? '#ccc' : '#120b2e' }) + K.t(525, 119, 'La rosace', 164, { F: G, w: 800, f: nb ? '#111' : c('or') }));
    s += K.ro(106, 98, 40, nb ? '#fff' : 'none', K.o(4, '', nb ? '#111' : c('or'))) + K.t(106, 100, K.n, 46, { F: G, w: 800, f: nb ? '#111' : c('or') }) + K.points(894, 96, { pas: 36, signe: (x, y, p) => K.p(`M${x - 8} ${y + 34}V${y - 4}H${x + 8}V${y + 34}Z`, p ? (nb ? '#111' : c('verre')) : 'none', K.o(3, '', nb ? '#111' : c('verre'))) + K.p(`M${x} ${y - 34}Q${x + 11} ${y - 18} ${x} ${y - 10}Q${x - 11} ${y - 18} ${x} ${y - 34}Z`, p ? (nb ? '#111' : c('or')) : 'none', K.o(3, '', nb ? '#111' : c('or'))) });
    s += K.consigne(80, 202, 890, 130, { z: 42, lh: 1.2, w: 500, a: 'center', v: 'center', f: nb ? '#111' : '#fff6d8' });
    s += nb ? '' : K.grain(.12, '#120b2e');
    // Les cases : six petites fenêtres en ogive, au pied du mur.
    const w = 108;
    return s + K.cases(1348, { cote: w, jeu: 42, z: 80, dessin: (x, y, q, i) => K.p(`M${x - 11} ${y + q + 11}V${y - 26}Q${x - 6} ${y - 78} ${x + q / 2} ${y - 98}Q${x + q + 6} ${y - 78} ${x + q + 11} ${y - 26}V${y + q + 11}Z`, c('pierre3'), K.o(4)) + K.r(x, y, q, q, '#fff', 3, K.o(4)) + K.t(x + q / 2, y - 40, ROMAIN[i], 40, { w: 800 }) }) + K.pied({ z: 20, w: 600 }); },
  etapes: [`On compte les parts hachurées parmi TOUTES les parts : I, ${FR(3, 8)}. III, ${FR(5, 6)}. IV, ${FR(2, 5)}. V, ${FR(4, 9)}.`, `Les parts de II sont inégales : la petite est la moitié d’une moitié, donc ${FR(1, 4)}, pas ${FR(1, 3)}.`, `En VI, le petit morceau vaut ${FR(1, 8)} et la moitié ${FR(4, 8)} : en tout ${FR(5, 8)}.`, 'Midi sonne : un PIGEON s’envole.'] };
