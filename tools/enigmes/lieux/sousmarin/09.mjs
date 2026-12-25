// LES TORPILLES — le soir tombe sur la mer ; huit puissances filent sous l'eau, et l'on range les cinq plus petites.
//
// Le plan en demandait cinq : cinq lettres pour cinq cases, le mot se trouvait sans calculer. Les trois torpilles de trop portent de grands
// nombres qui ont l'air petits à qui multiplie la base par l'exposant (2 × 7 = 14, mais 2 puissance 7 = 128).
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, rouge } = K;
const TOR = [['G', -3, 2], ['O', 2, 7], ['N', 1, 9], ['R', -2, 3], ['T', 3, 3], ['A', 10, -2], ['S', 10, 2], ['E', 2, 4]];
const s1 = (v) => String(v).replace('-', '−'), dit = (v) => String(v).replace('.', ',').replace('-', '−'), val = ([, b, e]) => e < 0 ? 1 / b ** -e : b ** e, ORDRE = [...TOR].sort((a, b) => val(a) - val(b)), X = i => i % 2 ? 772 : 268, Y = i => 462 + Math.floor(i / 2) * 178 + (i % 2) * 26;
export default { n: 9, cle: 'p09', nom: 'Les torpilles', reponse: 'RANGE', teinte: '#6a4a9a', dur: 3, niveau: '4', geste: 'ranger', materiel: 'un crayon',
  maths: ['puissances', 'ranger des nombres relatifs'],
  phrase: 'Calcule le nombre de chaque torpille. Range les cinq plus petits, du plus petit au plus grand : leurs lettres font un mot.',
  verifier() { const V = ORDRE.map(val); if (V.some((v, i) => i && v - V[i - 1] < .5)) throw Error('deux torpilles trop proches'); return ORDRE.slice(0, 5).map(q => q[0]).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 58, cote: 84, gap: 22, marque: (i, x, y) => ({ fond: D.torpille(x, y, .1 + i * .031, D.CUIVRE, { ombre: 'ombrePC' }) }) }), M = 322; let T = '';
    // le ciel du soir, et le Nautilus qui fait surface
    let F = D.DEFS + rr(0, 0, 1050, 1485, 0, '#ffe9b0') + K.cielD(400, [[0, '#6f7fc4'], [.35, '#e79ab0'], [.68, '#ffc58f'], [.85, '#ffe9b0'], [1, '#ffe9b0']]) + K.halo(760, M, 330, '#fff2b8', .95) + ro(760, M - 6, 62, '#fff6cf') + K.halo(760, M - 6, 110, '#fff6cf', .8);
    F += K.nuage(170, 214, .8, { c: '#ffd9c8', b: '#c98fb4', o: .9 }) + K.nuage(930, 200, .7, { c: '#ffe3cc', b: '#d795ac', o: .9 }) + K.nuage(560, 176, .5, { c: '#ffd9c8', b: '#c98fb4', o: .8 }) + p(`M860 ${M + 8}Q905 ${M - 48} 950 ${M - 26}Q990 ${M - 70} 1060 ${M - 34}V${M + 8}Z`, '#8d6aa6', '', 0, 'opacity=".85"') + K.phare(958, M - 30, 74);
    F += D.nautilus(330, M - 4, .46, { feu: false, a: -3 });
    // la mer : au-dessus de la coque une eau dorée, puis violette, puis bleue
    const eau = `M0 ${M}q52 -11 105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0V1500H0Z`; F += `<g opacity=".86">` + D.eau(eau, { c: [[0, '#f7b592'], [.1, '#d995b4'], [.34, '#8f86c8'], [.68, '#5f86c8'], [1, '#4170ae']], t: .16, lx: 760, o: .34, n: 13, cr: '#ffe9b8', a0: 52, a1: 138 }) + '</g>';
    F += p(`M0 ${M}q52 -11 105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0t105 0`, 'none', '#fff6dc', 5, 'opacity=".9"') + suite(9, i => li(700 - i * 9 + (i * 37 % 30), M + 14 + i * 9, 820 + i * 9 - (i * 23 % 34), M + 14.1 + i * 9, '#fff3c0', 3.4, 'opacity=".7"')).join('');
    // les fonds, en lavis bleus et mauves
    F += K.f('flou1', D.crete(1120, 60, '#5a7cc0', 5) + D.crete(1190, 44, '#4a6cb0', 9)) + D.crete(1262, 26, '#3d5c9c', 3) + D.algue(60, 1500, 430, '#5a78b8', 4, { n: 6 }) + D.algue(1000, 1500, 470, '#5a78b8', 7, { n: 6 }) + D.corail(170, 1300, 110, '#c77fb0', 5) + D.corail(890, 1300, 130, '#d98a9a', 8) + D.boule(290, 1290, 30, '#b48fd0', 3) + D.meduse(520, 420, 26, '#ffd0e0', 3) + D.meduse(520, 1130, 34, '#ffe3b0', 6) + D.meduse(1012, 1180, 20, '#ffc0e0', 9) + D.banc(26, 520, 800, 46, 150, 15, '#e8e2ff', 1, 4, { s: '#7a7fc0' });
    // les torpilles et leur sillage
    const C = [D.CUIVRE, '#5f9f96', '#b7603c', '#8c7ab8', '#4f86a8', D.CUIVRE, '#a85f7a', '#5f9f96']; TOR.forEach(([L, b, e], i) => { const x = X(i), y = Y(i); F += D.bulles(16, Math.max(8, x - 262), y - 24, x - 188, y + 24, i + 21, { r: 9 }) + D.torpille(x, y, 1.08, C[i]) + D.plaque(x + 16, y, 178, 74, { e: 5, vis: false }) + K.f('ombrePC', ro(x - 108, y, 28, D.LAITON, D.ombre(D.LAITON, .6), 1.6)) + ro(x - 108, y, 23, '#fffdf4', D.ombre(D.LAITON, .5), 1.6); T += K.ligne(x + 16, y + 4, [{ p: b < 0 ? `(${s1(b)})` : s1(b), e: s1(e) }], 44, K.ENC, 800) + t(x - 108, y, L, 29, this.teinte, 800); });
    T += rouge(TOR.map((q, i) => { const n = ORDRE.indexOf(q), x = X(i) + 178, y = Y(i) - 58, w = K.large('= ' + dit(val(q)), 28, 800) + 26; return rr(x - w, y - 20, w, 40, 9, '#fffdf4', K.ROUGE, 2.5) + t(x - w / 2, y, '= ' + dit(val(q)), 28, K.ROUGE, 800) + (n < 5 ? ro(x - w - 16, y, 19, K.ROUGE, '#fff', 2.4) + t(x - w - 16, y, n + 1, 22, '#fff', 800) : ''); }).join(''));
    return { fond: D.chaud(F) + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Huit torpilles, cinq places : les trois plus grands nombres restent à la mer.', 'Un exposant négatif ne donne pas un nombre négatif : c\'est un nombre plus petit que 1.', 'Multiplier la base par l\'exposant donne un autre ordre, qui n\'est pas un mot.'],
  solution: ORDRE.map(q => `${q[0]} : ${dit(val(q))}`).join(' ; ') + '. Les cinq plus petits donnent R, A, N, G, E.',
  pouces: ['2 puissance 4, c\'est 2 × 2 × 2 × 2, pas 2 × 4.', '(−3) × (−3) est positif. Et (−2) × (−2) × (−2) ?', '10 puissance −2, c\'est un centième : 0,01. Il est positif, mais plus petit que 1.'] };
