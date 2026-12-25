// LES BLASONS — le vrai code des graveurs : sans encre de couleur, des hachures disent la couleur d'un écu. Puis un tableau à double entrée.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, p, suite, hasard, rouge, mele } = K;
const COULEURS = [['gueules', 'rouge', '#d2402f'], ['azur', 'bleu', '#3b7fd0'], ['sable', 'noir', '#7d828e'], ['sinople', 'vert', '#3f9a58'], ['or', 'jaune', '#f2c23c'], ['argent', 'blanc', '#f4f6fa']], BETES = ['lion', 'eagle', 'unicorn', 'boar', 'dragon'];
const TABLEAU = ['GMOLR', 'IOSDB', 'CUTHN', 'LPEAI', 'NRDSU', 'MGABO']; // une ligne par couleur, une colonne par animal
const MOT = [...'TONCOMPAS'], ECUS = [['sable', 'unicorn'], ['azur', 'eagle'], ['or', 'lion'], ['sable', 'lion'], ['gueules', 'unicorn'], ['gueules', 'eagle'], ['sinople', 'eagle'], ['argent', 'unicorn'], ['or', 'boar']];
const lire = ([c, b]) => TABLEAU[COULEURS.findIndex(q => q[0] === c)][BETES.indexOf(b)], ECHANGE = { gueules: 'azur', azur: 'gueules', sable: 'sinople', sinople: 'sable', or: 'argent', argent: 'or' };
export default { n: 2, cle: 'p02', nom: 'Les blasons', reponse: 'TON COMPAS', teinte: '#a8402c', dur: 2, niveau: '4', geste: 'décoder', materiel: 'un crayon',
  maths: ['tableau à double entrée', 'lire un code'],
  phrase: 'Ces blasons sont gravés sans couleur, mais leurs traits ou leurs points la disent. Croise la couleur et l\'animal dans le tableau.',
  verifier() { if (new Set(ECUS.map(e => e.join())).size < 9) throw Error('deux écus pareils'); for (const e of ECUS) if (lire([ECHANGE[e[0]], e[1]]) === lire(e)) throw Error('se tromper de hachures ne change rien'); if (new Set(ECUS.map(e => e[0])).size < 6) throw Error('une couleur ne sert pas'); const m = ECUS.map(lire).join(''); return m.slice(0, 3) + ' ' + m.slice(3); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 72, hm: 56, marque: (i, x, y) => D.rond(x, y, i + 1, this.teinte, 23) }), r = hasard(6); let T = '', C = [];
    let F = D.GRAVE + D.mur(0, 0, 1050, 800, { c: D.PIERRE.forge, a: 46, gr: 4, grain: .5 }) + K.f('flou30', rr(-60, 90, 1170, 90, 0, '#1a0f0a', '', 0, 'opacity=".5"'));
    F += D.dalles(752, 1485, 600, { c: ['#6d5b50', '#5f4f47', '#7a675a', '#574840'], n: 7, l: 330, gr: 3 }) + D.lueur(130, 560, 620, '#ff8a3a', .95) + D.lueur(525, 430, 460, '#ffd9a0', .5);
    F += D.foyer(122, 772, 214, 640) + D.lueur(150, 900, 380, '#ff8a3a', .8);
    // le mur des écus : trois barres de bois, neuf écus gravés
    F += [160, 372, 584].map(y => D.poutre(262, y, 526, 22, '#6f4a2c', y)).join('');
    ECUS.forEach(([c, b], i) => { const x = 348 + (i % 3) * 177, y = 262 + Math.floor(i / 3) * 212, w = 146, h = 176; F += D.chaine(x - 50, y - 84, x - 50, y - 106, '#8b93a3', 4) + D.chaine(x + 50, y - 84, x + 50, y - 106, '#8b93a3', 4) + D.ecu(x, y, w, h, '#eef1f6', { m: '#b9c0cc', e: 9, champ: D.hachures(c, x, y, w, h, 11, 2.3) }) + K.f('grave', K.ico(b, x, y - 8, 76, { ombre: false })); C.push(D.rond(x - 66, y - 82, i + 1, this.teinte, 21)); });
    F += D.armure(894, 758, 420, { panache: '#b8402f', emb: 'fleur-de-lis' }) + D.enclume(226, 806, 124) + K.ico('hammer', 214, 706, 66, { a: -24 }) + D.epee(872, 262, 128, 38) + D.epee(918, 262, 128, -38) + D.lueur(930, 330, 260, '#ffd9a0', .7) + D.poussiere(46, 10, 330, 420, 740, 4, '#ffb24a', .9);
    // le tableau
    const X0 = 60, Y0 = 836, LX = 262, CW = 132, H0 = 74, LH = 58, W = LX + 5 * CW, H = H0 + 6 * LH; F += D.parchemin(X0 - 12, Y0 - 12, W + 24 + 20, H + 26); const gx = (j) => X0 + 10 + LX + j * CW, gy = (i) => Y0 + H0 + i * LH;
    F += suite(6, i => rr(X0 + 10, gy(i), W, LH, 0, i % 2 ? '#fffaf0' : '#efdcae', '', 0, 'opacity=".55"')).join('') + suite(7, i => rr(X0 + 10, gy(i) - 1, W, 2, 0, '#8a6232')).join('') + suite(6, j => rr(gx(j) - 1, Y0 + 6, 2, H - 6, 0, '#8a6232')).join('');
    BETES.forEach((b, j) => { F += K.ico(b, gx(j) + CW / 2, Y0 + H0 / 2 + 2, 58); });
    COULEURS.forEach(([n, m, c], i) => { const y = gy(i) + LH / 2; F += D.ecu(X0 + 50, y, 46, 52, c, { m: '#8a93a3', e: 3, clous: false, champ: D.hachures(n, X0 + 50, y, 46, 52, 7, 1.7, '#1c1f27') }); T += t(X0 + 88, y, m, 24, K.ENC, 800, 'start') + t(X0 + 88 + K.large(m, 24, 800) + 9, y + 1, n, 18, '#6b4a1e', 700, 'start');
      [...TABLEAU[i]].forEach((L, j) => { const k = ECUS.some(e => e[0] === n && e[1] === BETES[j]); T += t(gx(j) + CW / 2, y, L, 32, K.ENC, 800) + (k ? rouge(ro(gx(j) + CW / 2, y, 24, 'none', K.ROUGE, 4.5)) : ''); }); });
    const Q = K.joindre(C); return { fond: D.brun(F + Q.fond + B.fond + P.fond), trait: T + Q.trait + B.trait + P.trait }; },
  voir: ['Traits debout : rouge ; couchés : bleu ; croisés : noir ; penchés : vert ; des points : or ; rien : argent.', 'C\'est le vrai code des graveurs de blasons, avec les vrais noms : gueules, azur, sable, sinople.', 'Confondre deux hachures donne toujours une autre lettre.'],
  solution: ECUS.map((e, i) => `Blason ${i + 1} : ${COULEURS.find(c => c[0] === e[0])[1]}, ${{ lion: 'lion', eagle: 'aigle', unicorn: 'licorne', boar: 'sanglier', dragon: 'dragon' }[e[1]]}, ${lire(e)}`).join('. ') + '.',
  pouces: ['Les petits blasons, à gauche du tableau, portent les mêmes hachures que les grands.', 'Blason 1 : ses traits se croisent. Quelle ligne du tableau lui ressemble ?', 'Sur cette ligne, avance jusqu\'à la colonne de la licorne.'] };
