// LES AMARRES — relier à la règle les sommes et leurs résultats ; les bouées que rien ne touche restent.
import * as K from '../kit.mjs'; const { t, li, rr, ro, g, suite, hasard, melange, dDroite, rouge, etat } = K;
const Y = i => 235 + i * 128, XG = 262, XD = 788, N = 8;
const GAUCHE = [['4 − 7', -3], ['−2 − 4', -6], ['−3 + 8', 5], ['−5 + 5', 0], ['7 − 9', -2], ['−6 + 10', 4], ['−1 − 7', -8], ['−9 + 11', 2]], DROITE = [5, -2, -3, 2, -6, -8, 0, 4];
const FILS = GAUCHE.map(([, v], i) => [[XG, Y(i)], [XD, Y(DROITE.indexOf(v))]]), R0 = 25;
// Les bouées : six libres (de haut en bas, on lit le mot), les autres posées SUR un fil.
const { LIBRES, PRISES } = (() => { let best = null; for (let s = 1; s < 40000 && !best; s++) { const r = hasard(s), L = [], mot = [...'PRENDS']; for (let i = 0; i < 6; i++) { let ok = false; for (let k = 0; k < 200 && !ok; k++) { const q = [345 + r() * 360, Y(0) + 15 + i * 146 + r() * 140]; if (FILS.every(f => dDroite(q, ...f) > R0 + 15) && L.every(m => K.dist(m, q) > 84 && q[1] - m[1] > 50)) { L.push([...q, mot[i]]); ok = true; } } if (!ok) break; } if (L.length < 6) continue;
    const Pz = [], lettres = melange(r, [...'ASTOUVLMICGHBE']); for (let k = 0; k < 4000 && Pz.length < 14; k++) { const f = FILS[k % N], u = .12 + r() * .76, q = [f[0][0] + u * (f[1][0] - f[0][0]), f[0][1] + u * (f[1][1] - f[0][1])]; if ([...L, ...Pz].every(m => K.dist(m, q) > 72)) Pz.push([...q, lettres[Pz.length]]); }
    if (Pz.length === 14) best = { LIBRES: L, PRISES: Pz }; } return best; })();
const ponton = (x, w, gr) => { let s = ''; for (let i = 0; i < 9; i++) s += K.f('flou7', K.ov(x + w / 2, 260 + i * 130, w * .62, 26, '#04233a', '', 0, 'opacity=".5"')); s += K.f('flou7', rr(x + 4, 110, w + 16, 1400, 0, '#04233a', '', 0, 'opacity=".5"')); const r = hasard(gr); for (let y = 118, i = 0; y < 1500; y += 47, i++) s += K.bois(x + r() * 7 - 3, y, w + r() * 6 - 3, 44, { c: K.mele('#b88250', i % 2 ? '#8d5e33' : '#d3a26c', r() * .6), clous: true, ombre: 'ombreP', nu: true }); return s + K.texture(K.boite(Math.max(0, x), 118, w - (x < 0 ? -x : 0) - (x > 500 ? 14 : 0), 1367), 'bois', .8); };
const pieu = (x, y) => { const [D, u] = K.rdl([[0, '#d9ab70'], [.7, '#9c6a37'], [1, '#5b3a1b']], .4, .35, .7); return K.f('ombreP', D + ro(x, y, 25, u, '#4a2e14', 2.5) + ro(x, y, 16, 'none', '#6b4524', 1.6) + ro(x, y, 8, 'none', '#6b4524', 1.6)) ; };
export default { n: 1, cle: 'p01', nom: 'Les amarres', reponse: 'PRENDS', teinte: '#a4452a', dur: 1, niveau: '5', geste: 'relier', materiel: 'une règle',
  maths: ['additions de relatifs', 'tracer une droite'],
  phrase: 'Relie à la règle chaque calcul à son résultat, d\'un point rouge à l\'autre, puis lis de haut en bas les bouées que tu n\'as pas touchées.',
  verifier() { const F = GAUCHE.map(([c], i) => { const v = eval(c.replace(/−/g, '-')), j = DROITE.indexOf(v); return [[XG, Y(i)], [XD, Y(j)]]; }); return [...LIBRES, ...PRISES].filter(q => { const d = Math.min(...F.map(f => dDroite(q, ...f))); if (d > 3 && d < R0 + 14) throw Error('bouée frôlée'); return d > 3; }).sort((a, b) => a[1] - b[1]).map(q => q[2]).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this), r = hasard(5); let F = K.mer(K.TOUT, { c: [[0, '#1a86a8'], [.5, '#23a3b8'], [1, '#3bbcc0']], k: .55 }), T = '';
    // le fond de l'eau : des rochers et des algues qu'on devine
    F += K.f('flou7', suite(12, () => K.ov(300 + r() * 450, 180 + r() * 1150, 30 + r() * 60, 20 + r() * 34, '#0b5570', '', 0, 'opacity=".32"')).join('')) + suite(9, i => K.ico(['tropical-fish', 'fish', 'blowfish'][i % 3], 330 + r() * 400, 200 + r() * 1100, 34 + r() * 14, { m: r() < .5, ombre: false })).join('').replace(/^/, '<g opacity=".34">') + '</g>' + K.reflets(34, 280, 170, 770, 1330, 3, .5);
    F += K.barqueHaut(560, 1255, 200, -14, '#c0472e'); F += ponton(-14, 262, 3) + ponton(802, 262, 8);
    // des choses de port, sur les planches
    F += K.ico('coconut', 40, 1290, 44) + K.ico('crab', 985, 1300, 66) + K.ico('anchor', 70, 152, 58, { a: -18 }) + K.ico('spiral-shell', 968, 150, 44, { a: 20 });
    GAUCHE.forEach(([c], i) => { F += pieu(XG, Y(i)) + K.f('ombreP', rr(22, Y(i) - 32, 186, 64, 12, '#fff8e2', '#7a5226', 3)) + K.corde(`M208 ${Y(i)}H${XG - 22}`, 7); T += t(115, Y(i), c, 35, K.ENC, 800) + K.pt(XG, Y(i)); });
    DROITE.forEach((v, j) => { F += pieu(XD, Y(j)) + K.f('ombreP', rr(866, Y(j) - 32, 126, 64, 12, '#fff8e2', '#7a5226', 3)) + K.corde(`M${XD + 22} ${Y(j)}H866`, 7); T += t(929, Y(j), String(v).replace('-', '−'), 38, K.ENC, 800) + K.pt(XD, Y(j)); });
    const C = ['#e4502e', '#f0a21c', '#2f7fd0', '#2f9e5b']; const Bz = K.joindre([...LIBRES, ...PRISES].sort((a, b) => a[1] - b[1]).map(([x, y, L], i) => K.bouee(x, y, L, R0, C[i % 4])));
    T += rouge(FILS.map(f => li(...f[0], ...f[1], K.ROUGE, 4)).join('')); T += Bz.trait + rouge(LIBRES.map(([x, y]) => ro(x, y, 34, 'none', K.ROUGE, 6)).join(''));
    return { fond: F + Bz.fond + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Une seule corde à la règle par calcul.', 'Quatorze bouées sont sous une corde, six sont libres.'],
  solution: '4 − 7 = −3 ; −2 − 4 = −6 ; −3 + 8 = 5 ; −5 + 5 = 0 ; 7 − 9 = −2 ; −6 + 10 = 4 ; −1 − 7 = −8 ; −9 + 11 = 2. Les six bouées libres se lisent de haut en bas : P, R, E, N, D, S.',
  pouces: ['Combien vaut le premier calcul ? Son résultat est en face, sur l\'autre ponton.', 'Trace d\'un point rouge à l\'autre, à la règle. Une bouée traversée est perdue.', 'Il reste six bouées : lis-les de haut en bas.'] };
