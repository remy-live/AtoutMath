// PAR LE HUBLOT — le grand paysage du salon, et six hublots qui en agrandissent chacun un morceau.
//
// Le paysage n'est peint qu'une fois : les hublots montrent le même dessin, deux fois plus grand. Une retouche du décor ne peut donc pas les
// faire mentir. Chaque bonne lettre a une fausse jumelle, posée sur un objet presque pareil dont l'entourage est différent.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, p, suite, hasard, rouge, dist } = K;
const ZOOM = 2.05, R = 96, H = [[186, 922], [525, 922], [864, 922], [186, 1160], [525, 1160], [864, 1160]];
const LETTRES = [[204, 480, 'H'], [352, 442, 'R'], [436, 262, 'U'], [566, 330, 'A'], [596, 672, 'B'], [330, 662, 'D'], [826, 590, 'L'], [736, 612, 'I'], [462, 606, 'O'], [946, 714, 'E'], [650, 208, 'T'], [130, 262, 'S'], [505, 714, 'P'], [748, 718, 'C'], [262, 300, 'N'], [846, 330, 'M'], [905, 452, 'V'], [96, 612, 'G'], [668, 442, 'X']];
const MOT = [...'HUBLOT'], DEC = [[-14, 16], [16, 14], [-15, -12], [14, -14], [-16, 8], [12, 16]]; // de combien le centre du hublot s'écarte du point rouge, sur le paysage
const VUES = MOT.map((L, i) => { const q = LETTRES.find(z => z[2] === L); return { c: [q[0] + DEC[i][0], q[1] + DEC[i][1]], p: [H[i][0] - DEC[i][0] * ZOOM, H[i][1] - DEC[i][1] * ZOOM] }; });
const scene = () => { const bas = 850; let F = D.eau(K.boite(0, 100, 1050, 720), { c: [[0, '#a9efe4'], [.3, '#58cdd2'], [.7, '#2f9fbc'], [1, '#23809f']], t: .25, lx: 640, o: .42, n: 13 });
    F += K.f('flou1', D.crete(560, 60, '#4bb6c4', 7, { bas }) + D.crete(620, 40, '#3aa3b6', 12, { bas })) + `<g opacity=".7">${D.nautilus(890, 238, .24, { eteint: 1, m: 1 })}</g><g transform="translate(0 -28)">`;
    // à gauche, le temple englouti ; à droite, l'épave
    F += D.crete(700, 26, '#5fb3ae', 4, { bas }) + D.colonne(120, 720, 250, 44, { casse: 1 }) + D.colonne(204, 716, 186, 44) + D.colonne(352, 708, 216, 44) + D.colonne(278, 712, 110, 44, { casse: 1 });
    F += D.epave(812, 706, 330, '#94765a', { a: -6 }) + D.raie(668, 458, .78, -14) + D.ancre(905, 512, .7, 14);
    // le sable et ce qui s'y pose
    F += D.sable(724, 12, 5, { bas, c: [[0, '#f7eec9'], [.5, '#dcc994'], [1, '#a9a67c']] }) + K.rocher(462, 742, 150, 96, 6, '#6f9f9f') + K.etoileMer(214, 494, 15, 10, '#ef7f4a') + D.algue(40, 770, 260, '#2f9a80', 4, { n: 6 }) + D.varech(96, 760, 190, '#8fae3e', 3) + D.algue(1010, 780, 300, '#2f9a80', 9, { n: 6 });
    F += D.corail(462, 668, 62, '#f08a3c', 5) + D.boule(424, 676, 18, '#5f8fd0', 3) + D.corail(946, 778, 66, '#f08a3c', 5) + D.boule(986, 784, 19, '#e98fb4', 6) + D.coffre(505, 790, .74) + K.ico('amphora', 596, 716, 78, { a: 78 }) + K.ico('coin', 566, 766, 24) + K.ico('coin', 640, 752, 20) + K.ico('amphora', 330, 706, 74, { a: 8 }) + K.ico('spiral-shell', 376, 770, 34) + K.ico('skull', 748, 756, 50, { a: -12 }) + D.corail(690, 786, 58, '#e98fb4', 8) + D.boule(812, 786, 26, '#f0b35c', 4) + K.ico('crab', 236, 776, 46) + D.boule(160, 784, 24, '#e98fb4', 2) + '</g>';
    // les vivants
    F += D.meduse(436, 240, 42, '#ff9ec4', 3) + D.poisson(484, 268, 30, '#f7c845', -1) + D.poisson(500, 246, 22, '#f7c845', -1) + D.meduse(566, 312, 34, '#ff9ec4', 8) + D.meduse(520, 420, 20, '#fff0b8', 5) + K.ico('turtle', 650, 206, 82) + K.ico('turtle', 130, 260, 82, { m: 1 }) + D.banc(14, 736, 196, 60, 24, 17, '#f2a93b', 1, 6) + D.baudroie(262, 310, .66, 1) + K.ico('octopus', 846, 340, 84) + D.banc(18, 370, 380, 70, 34, 15, '#e6fbff', -1, 9, { s: '#5fa7b8' }) + D.scaphandrier(604, 590, .42, { bg: 30, bd: 100, main: D.lanterne(1.2), tuyau: false }) + D.bulles(34, 40, 160, 1010, 700, 9);
    return F; };
export default { n: 7, cle: 'p07', nom: 'Par le hublot', reponse: 'HUBLOT', teinte: '#7a3b22', dur: 2, niveau: '4', geste: 'repérer', materiel: 'un bon œil',
  maths: ['agrandissement', 'se repérer dans un plan'],
  phrase: 'Chaque hublot agrandit un petit morceau du grand paysage. Quelle lettre se trouve à la place du point rouge ?',
  verifier() { for (const [i, a] of LETTRES.entries()) for (const b of LETTRES.slice(i + 1)) if (dist(a, b) < 60) throw Error('lettres trop proches : ' + a[2] + b[2]); return VUES.map((v, i) => { const q = [v.c[0] + (v.p[0] - H[i][0]) / ZOOM, v.c[1] + (v.p[1] - H[i][1]) / ZOOM], k = [...LETTRES].sort((a, b) => dist(a, q) - dist(b, q)); if (dist(k[0], q) > .5 || dist(k[1], q) < 60) throw Error('point douteux'); return k[0][2]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 46, cote: 78, gap: 18, marque: (i, x, y) => D.pastille(x, y, i + 1, 19, this.teinte) }); let T = '';
    // le salon : une boiserie, une grande vitre cintrée
    let F = D.DEFS + D.acajou(-20, -20, 1090, 1530, { r: 0, filet: false, c: '#a65f38' }) + suite(3, i => D.acajou(20 + i * 339, 812, 331, 466, { r: 10, c: '#a65f38', t: .3 })).join(''); const vit = 'M36 132H1014V786H36Z', id = K.uid();
    F += `<defs><g id="paysage-hublots">${scene()}</g><clipPath id="${id}"><path d="${vit}"/></clipPath></defs>` + K.f('ombreC', p(vit, D.LAITON, D.LAITON, 26)) + `<g clip-path="url(#${id})"><use href="#paysage-hublots"/></g>` + p('M36 132H460L250 786H36Z', '#ffffff', '', 0, 'opacity=".07"') + p(vit, 'none', D.ombre(D.LAITON, .55), 18) + p(vit, 'none', D.LAITON, 13) + p(vit, 'none', K.clair(D.LAITON, .6), 3.4, 'transform="translate(-3 -3)"') + D.rivets(60, 799, 990, 799, 62, 4.5);
    H.forEach(([x, y], i) => { const v = VUES[i], q = D.pastille(x - 104, y - 84, i + 1, 24, this.teinte); F += D.hublot(x, y, R, `<g transform="translate(${x} ${y}) scale(${ZOOM}) translate(${-v.c[0]} ${-v.c[1]})"><use href="#paysage-hublots"/></g>`, { n: 14, k: 1.2, verre: .28 }) + q.fond; T += K.pt(...v.p, 7) + q.trait; });
    F += [[355, 1040], [695, 1040]].map(([x, y]) => D.lampe(x, y, 1.05, { h: 130 })).join('');
    const L = K.joindre(LETTRES.map(([x, y, l]) => ({ fond: K.f('ombreP', ro(x, y, 18, '#fffdf4', '#17506a', 2.2)), trait: t(x, y, l, 21, K.ENC, 800) })));
    T += L.trait + rouge(MOT.map((l, i) => { const q = LETTRES.find(z => z[2] === l); return ro(q[0], q[1], 23, 'none', K.ROUGE, 5) + ro(q[0] + 24, q[1] - 22, 13, K.ROUGE, '#fff', 2) + t(q[0] + 24, q[1] - 22, i + 1, 16, '#fff', 800); }).join(''));
    F += K.ico('teacup-without-handle', 90, 1415, 76) + K.ico('potted-plant', 968, 1405, 108);
    return { fond: D.chaud(F) + L.fond + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les hublots montrent le vrai paysage, deux fois plus grand.', 'Chaque bon endroit a son jumeau : deux tortues, deux méduses roses, deux jarres, deux coraux orange. Il faut regarder autour, et cela se voit aussi en gris.'],
  solution: '1 : le haut de la colonne à l\'étoile de mer, H. 2 : la méduse aux deux poissons jaunes, U. 3 : la jarre couchée, B. 4 : les côtes de l\'épave, sous la voile, L. 5 : le corail posé sur le rocher, O. 6 : la tortue suivie par des poissons, T.',
  pouces: ['Que vois-tu dans le premier hublot ? Une colonne, et quoi d\'autre ?', 'Il y a deux tortues, deux méduses, deux jarres : regarde ce qu\'il y a autour.', 'Hublot 5 : le corail est posé sur un rocher. L\'autre est planté dans le sable.'] };
