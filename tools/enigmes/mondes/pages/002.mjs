// LE BOULIER — six tiges, trente perles à lettres qui coulissent sans se doubler ; bien calées, chaque colonne montre d'un seul tenant une marchandise. Les places cerclées donnent le mot.
// Le piège : s'arrêter trop tôt (JAD, BAL, FAR…) ou trop tard. verifier() place les perles de toutes les façons possibles, colonne par colonne, contre quatre-vingts marchandises : une seule marche.
// Et contre le grand dictionnaire (318 883 formes, mots de trois lettres au moins) : une seule aussi (mondes-A/p2b.mjs).
import { veines } from '../outils-A.mjs';
const T = ['BJTF', 'AAACA', 'LDBPPLR', 'LEOIAEI', 'ELSIN', 'NE'], N = 7, OR = [0, 1, 4, 1, 5, 1, 5];
const MOTS = new Set('RIZ THE SEL CLOU SOIE JADE MIEL LAINE PERLE SUCRE POIVRE CUIVRE ENCRE VASE BOL TASSE TAPIS LAMPE SAVON HUILE PAIN LIN CUIR BIJOU BAGUE COLLE CORDE SABRE MASQUE BALAI FARINE CHALE JOUET PANIER PEIGNE BOUGIE MIROIR POUPEE RUBAN ROBE CLEF PLUME VERRE POT NATTE COTON SALADE RADIS NAVET PIMENT ORANGE CITRON DATTE FIGUE POIRE PECHE PRUNE NOIX CLE PLAT SEAU LAIT BEURRE DRAP TISSU TIMBRE CARTE STYLO BILLE SIROP SAC COFFRE CANNE VESTE GANT BOTTE LACET BALLE AIL FIL LOUPE TABLE MAIS'.split(' '));
/** Toutes les façons de caler les perles : pour chaque colonne, un mot et la tige où il commence. */
const calages = () => { const S = []; (function va(c, p, o) { if (c === N) { if (p.every((q, r) => q === T[r].length)) S.push(o); return; } for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { let m = ''; for (let r = a; r <= b; r++) m += T[r][p[r]] || '?'; if (!MOTS.has(m)) continue; const q = p.map((v, r) => r >= a && r <= b ? v + 1 : v); if (q.every((v, r) => T[r].length - v <= N - c - 1)) va(c + 1, q, [...o, [m, a]]); } })(0, [0, 0, 0, 0, 0, 0], []); if (S.length !== 1) throw new Error(S.length + ' calages'); return S[0]; };
export default { nom: 'Le boulier', reponse: 'BALANCE', dur: 2, maths: ['ordre', 'déduction'], mecanisme: 'des perles qui coulissent sur leur tige', monde: 'boulier laqué dans l’échoppe d’un marchand', source: 'idée 2',
  police: 'cormorant-garamond', polices: ['elsie-swash-caps'], C: { encre: '#2b1310', nuit: '#2a100e', laque: '#8f1a17', laque2: '#c0301f', or: '#e3b45a', perle: '#f8ecd2', ombre: '#cfa873', papier: '#f6e7c6', corr: '#d3411b' }, NB: { nuit: '#ffffff', laque: '#ffffff', laque2: '#ffffff', or: '#111111', perle: '#ffffff', ombre: '#ffffff', papier: '#ffffff' },
  consigne: 'Fais coulisser les perles sur leur tige, sans changer leur ordre. Dans chaque colonne, de haut en bas et sans trou, apparaît une marchandise. Les places cerclées donnent le mot.', pouce: 'Les deux tiges pleines ne bougent pas : pars de leurs lettres, colonne par colonne.',
  verifier: () => calages().map(([m, a], c) => m[OR[c] - a] || '?').join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 32, { w: 700, f: K.c('or') }),
  feuille(K) { const E = K.encre, O = K.c('or'), L = K.c('laque'), nb = K.nb, S = calages(), bille = K.degrade('bille', [[0, K.c('perle')], [.62, K.c('perle')], [1, K.c('ombre')]], 'rond');
    // Une perle : une boule d'ivoire végétal, son reflet, sa lettre.
    const perle = (x, y, r, l, z = r * 1.5) => K.ro(x, y, r, nb ? '#fff' : bille, K.o(nb ? 2.6 : 2, '', nb ? E : '#7a4a24')) + (nb ? '' : K.ov(x - r * .34, y - r * .52, r * .3, r * .15, '#ffffff', 'opacity=".85"')) + (l ? K.t(x, y + 2, l, z, { w: 700 }) : ''), tige = (x, X, y, e = 7) => K.li(x, y, X, y, e).replace(E, nb ? '#111' : '#b98a3c') + (nb ? '' : K.p(`M${x} ${y - 1.6}H${X}`, 'none', K.o(1.8, '', '#ffe9a8')));
    // Une poutre laquée, ses filets d'or, ses veines sous la laque.
    const poutre = (x, y, w, h, f = L) => { const r = K.r(x, y, w, h, f, 10, K.o(4, '', nb ? '#111' : '#1a0706')); return r + (nb ? '' : K.r(x + 6, y + 5, w - 12, Math.min(10, h * .2), '#ffffff', 5, 'opacity=".13"')) + K.r(x + 11, y + 11, w - 22, h - 22, 'none', 5, K.o(2.2, '', O)); };
    const treillis = K.motif('treillis', 72, 72, `<path d="M0 18H54V54H18V36H36M72 18V72M0 54V72H72M54 0V0" fill="none" stroke="${O}" stroke-width="3"/>`, 0);
    let s = K.fond(nb ? '#fff' : K.degrade('salle', [[0, '#1c0a09'], [.45, '#4a1a12'], [1, '#1c0a09']], 90)) + (nb ? '' : `<rect x="-30" y="-30" width="1110" height="1635" fill="${treillis}" opacity=".1"/>`);
    // Les montants, puis la poutre du haut : c'est l'enseigne.
    s += [14, 980].map(x => poutre(x, 60, 56, 1290) + K.ro(x + 28, 40, 26, nb ? '#fff' : O, K.o(4, '', nb ? '#111' : '#1a0706'))).join('');
    s += poutre(-24, 84, 1098, 190, K.c('laque2')) + K.t(552, 178, 'Le boulier', 145, { F: 'elsie-swash-caps', w: 900, f: nb ? E : O, q: nb ? '' : K.fx.ombre(0, 5, 2, .6) });
    s += K.ro(118, 179, 56, nb ? '#fff' : '#5c0f0d', K.o(4, '', O)) + K.ro(118, 179, 47, 'none', K.o(1.6, '', O)) + K.t(118, 180, K.n, 66, { F: 'elsie-swash-caps', w: 900, f: O });
    s += K.suite(5, i => { const y = 121 + i * 29; return i < K.dur ? nb ? K.ro(946, y, 12.5, E, K.o(2.4)) : perle(946, y, 12.5) : K.ro(946, y, 11.5, 'none', K.o(2.4, '', O)); }).join('');
    // En haut, les perles telles que le marchand les a laissées : toutes poussées à gauche.
    const y1 = 334, h1 = 69, x1 = 116, p1 = 63; s += T.map((t, r) => tige(70, 980, y1 + r * h1) + [...t].map((l, i) => perle(x1 + i * p1, y1 + r * h1, 31, l)).join('')).join('');
    // La consigne pend à la poutre : une étiquette de papier, avec son petit boulier d'exemple.
    const X = 596, Y = 302; s += K.p(`M${X + 60} 262L${X + 60} ${Y + 18}M${X + 312} 262V${Y + 18}`, 'none', K.o(4, '', nb ? '#111' : '#d9483a')) + K.avec(K.fx.ombre(5, 8, 6, .55), K.p(`M${X} ${Y + 16}l16 -16h340l16 16v374l-16 16h-340l-16 -16Z`, K.c('papier'), K.o(3))) + K.p(`M${X + 10} ${Y + 22}l12 -12h328l12 12v362l-12 12h-328l-12 -12Z`, 'none', K.o(1.6, '', nb ? '#111' : '#b98a3c')) + K.ro(X + 60, Y + 20, 6, E, '') + K.ro(X + 312, Y + 20, 6, E, '');
    s += K.consigne(X + 28, Y + 30, 322, 250, { z: 28.5, w: 700, lh: 1.12, v: 'center' });
    const ex = (x, Q) => ['B', 'OO', 'RL'].map((t, r) => tige(x - 26, x + 74, Y + 298 + r * 39, 4) + [...t].map((l, i) => perle(x + (i + (Q && !r ? 1 : 0)) * 44, Y + 298 + r * 39, 19, l, 28)).join('')).join('');
    s += ex(X + 66, 0) + ex(X + 262, 1) + K.p(`M${X + 158} ${Y + 337}h50m-14 -13l15 13l-15 13`, 'none', K.o(4.5));
    // En bas, les places vides ; sept d'entre elles sont cerclées.
    const y2 = 812, h2 = 82, p2 = 118, x2 = 525 - 3 * p2; s += poutre(44, 736, 962, 34) + K.suite(N, c => K.r(x2 + c * p2 - 43, 778, 86, 480, nb ? 'none' : '#ffffff', 43, nb ? K.o(1.4, 'stroke-dasharray="5 7"') : 'opacity=".09"')).join('');
    s += T.map((_, r) => tige(70, 980, y2 + r * h2) + K.suite(N, c => { const x = x2 + c * p2, y = y2 + r * h2, m = S[c][0][r - S[c][1]]; return OR[c] === r ? K.ro(x, y, 38, nb ? '#111' : O, K.o(2)) + K.ro(x, y, 29, K.c('papier'), K.o(2)) + K.corr(K.t(x, y + 2, m, 44, { w: 700, f: K.ROUGE })) : K.ro(x, y, 30, nb ? '#fff' : '#e9d3a8', K.o(2, '', nb ? '#555' : '#7a4a24')) + K.corr(m ? K.t(x, y + 2, m, 44, { w: 700 }) : ''); }).join('')).join('');
    // La dernière tige porte la réponse, sous les sept colonnes.
    s += poutre(-24, 1274, 1098, 46, K.c('laque2')) + tige(-40, 1090, 1404, 9);
    s += K.cases(1360, { cote: 88, jeu: p2 - 88, marque: 20, F: 'cormorant-garamond', z: 66, dessin: (x, y, c, i) => K.ro(x + c / 2, y + c / 2, c / 2 + 2, nb ? '#fff' : bille, K.o(3, '', nb ? '#111' : '#7a4a24')) });
    return s + K.pied({ F: 'cormorant-garamond', w: 700, z: 22, f: nb ? E : '#f0cf86' }); },
  etapes: ['Les tiges 3 et 4 sont pleines : leurs perles sont déjà à leur place, et donnent deux lettres de chaque mot.', 'On avance de gauche à droite, avec la première perle libre de chaque tige : BALLE, JADE, BOL, TAPIS, PAIN, CLÉ, FARINE.', 'Les places cerclées se lisent alors : c’est justement l’outil du marchand.'] };
