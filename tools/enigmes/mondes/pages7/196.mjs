// GRAND COMME ÇA ? — cinq attractions, cinq règles de taille (« plus de », « au moins », « moins de », « au plus », « pile ») ; un seul programme avec un trou : quelle condition faut-il y mettre pour chacune ?
// Les pièges : « au moins 1,40 m » laisse passer 140, donc réponse > 139 ; « au plus » : réponse < 141 ; < et > échangés ; garder 1,40 quand le programme demande des centimètres. Chaque erreur a son bloc et sa lettre.
// Unicité : verifier() met chaque condition dans le trou, exécute le programme pour toutes les tailles de 60 à 220 cm et compare à la règle de la pancarte : une condition, une seule, laisse monter les bonnes personnes. Toutes les combinaisons d'erreurs ont été passées au dictionnaire : SOLDE est le seul mot.
import { RIEN, boite, cerne, crayon, dessine, etoile, exige, jeton, joue, lis, lisExpr, mesureJeton, n1, pastille, seul, signes, suite, titre } from '../outils-7-20.mjs';
const PROG = lis(`demander « Ta taille en cm ? »
si ? alors
  dire « Monte ! »
sinon
  dire « Désolé ! »`), OUI = 'Monte !';
const PANCARTES = [['plus de', (t) => t > 140], ['au moins', (t) => t >= 140], ['moins de', (t) => t < 140], ['au plus', (t) => t <= 140], ['pile', (t) => t === 140]];
const CONDITIONS = [['réponse = 1,40', 'C'], ['réponse > 139', 'O'], ['réponse > 140', 'S'], ['réponse > 1,40', 'V'], ['réponse < 141', 'D'], ['réponse > 141', 'H'], ['réponse = 140', 'E'], ['réponse < 139', 'F'], ['réponse < 1,40', 'B'], ['réponse < 140', 'L']], TAILLES = suite(161, i => 60 + i);
const passe = (cond, t) => joue(PROG, { rep: [t], trou: lisExpr(cond) }).dits[0] === OUI, bonne = ([, regle]) => CONDITIONS.indexOf(seul(CONDITIONS, ([cd]) => TAILLES.every(t => passe(cd, t) === regle(t)), 'condition'));
export default { nom: 'Grand comme ça ?', reponse: 'SOLDE', dur: 2, maths: ['choisir la condition d’un « si », avec ou sans l’égalité'], mecanisme: 'choisir la condition qui manque', monde: 'une fête foraine en plein soleil, et trois cochons d’Inde empilés dans un imperméable, dont un ne montre que ses pieds', source: '4e, chapitre 20',
  police: 'nunito', polices: ['luckiest-guy', 'overpass'], C: { encre: '#1f2547', ciel: '#8fdcf2', ciel2: '#b8ebf7', soleil: '#ffd84f', rouge: '#ee4b3a', bleu: '#2f62c9', herbe: '#6cc36a', herbe2: '#4fa857', creme: '#fffaec', imper: '#d9b27a', imper2: '#b98d52', roux: '#d9793f', corr: '#d10d56' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', rouge: '#cfcfcf', bleu: '#ffffff', herbe: '#ffffff', herbe2: '#dddddd', creme: '#ffffff', imper: '#e6e6e6', imper2: '#bdbdbd', roux: '#bbbbbb' },
  consigne: 'Pour chaque pancarte, quelle condition mettre dans le trou ? Écris sa lettre. Une taille est un nombre entier de cm.',
  pouce: 'Essaie avec 140 : la pancarte dit-elle oui ? Et ta condition, est-elle vraie ?',
  verifier: () => { const L = PANCARTES.map(bonne); exige(new Set(L).size === 5, 'cinq conditions différentes'); return L.map(i => CONDITIONS[i][1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'luckiest-guy', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.4);
    let s = K.fond(c('ciel'));
    // ── Le ciel en rayons, l'herbe. ──
    s += C(suite(14, i => { const a = (i * 2) * Math.PI / 14, b = a + Math.PI / 14; return K.p(`M960 470L${n1(960 + 1500 * Math.cos(a))} ${n1(470 + 1500 * Math.sin(a))}L${n1(960 + 1500 * Math.cos(b))} ${n1(470 + 1500 * Math.sin(b))}Z`, c('ciel2'), RIEN); }).join('') + K.ro(960, 470, 120, c('soleil'), RIEN));
    s += titre(K, 66, 112, 'Grand comme ça ?', 89, { F: T, a: 'start', f: c('soleil'), bord: '#1f2547', be: 18, ombre: '#ee4b3a', dx: 7, dy: 9 }) + K.g(936, 100, K.p(etoile(0, 0, 66, 12, .82), c('rouge'), K.o(4.4)) + K.ro(0, 0, 43, '#ffffff', K.o(3)) + K.t(0, 2, K.n, 41, { w: 900 }));
    s += K.consigne(66, 160, 918, 164, { z: 43, w: 800, lh: 1.2, v: 'center' });
    // ── Les montagnes russes, derrière. ──
    s += circuit();
    s += dessine(K, PROG, 66, 334, 36).svg;
    // ── Les cinq pancartes. ──
    s += C(K.p('M-30 800Q300 740 600 790T1080 760V1640H-30Z', c('herbe'), RIEN)) + (nb ? D('M-30 800Q300 740 600 790T1080 760', 3.4) : '');
    PANCARTES.forEach(([t], i) => { const x = 56 + i * 189, y = 656; s += Fq(x + 82, y + 150, 20, 50, c('imper2'), 0) + F(boite(x, y, 182, 172, 14), '#ffffff') + K.g(x + 108, y + 48, icone(i)) + K.t(x + 91, y + 103, t, 36, { w: 800 }) + K.t(x + 91, y + 145, '1,40 m', 41, { w: 900 }) + pastille(K, x + 30, y + 31, i + 1, 24, { f: E, t: '#ffffff', z: 36, w: 800 }); });
    // ── Les dix conditions. ──
    const bons = PANCARTES.map(bonne);
    CONDITIONS.forEach(([cd, l], i) => { const x = i < 5 ? 52 : 442, y = 884 + (i % 5) * 75, e = lisExpr(cd), m = mesureJeton(e, 36), k = bons.indexOf(i); s += C(K.p(boite(x + 5, y - 28, 384, 68, 34), '#1f2547', `${RIEN} opacity=".2"`)) + K.r(x, y - 34, 384, 68, c('creme'), 34, K.o(4)) + pastille(K, x + 33, y, l, 26, { f: c('soleil'), z: 40, w: 900, dy: 2 }) + jeton(K, e, x + 58 + (316 - m.w) / 2, y, 36) + (k >= 0 ? K.corr(K.r(x - 2, y - 36, 388, 72, 'none', 36, K.o(8, '', K.ROUGE))) : ''); });
    s += toise(928, 1262);
    // ── Les cases : cinq wagonnets. ──
    s += K.p('M-30 1454H1080', 'none', K.o(14)) + K.p('M-30 1454H1080', 'none', K.o(6, '', nb ? '#ffffff' : '#c9d3e6')) + suite(22, i => K.p(`M${-12 + i * 50} 1462v18`, 'none', K.o(6))).join('');
    s += K.cases(1318, { cote: 108, jeu: 62, x: 494, z: 80, rx: 8, F: 'nunito', dessin: (x, y, q, i) => (i < 4 ? K.p(`M${x + q + 16} ${y + 92}h34`, 'none', K.o(8)) : '') + F(`M${x - 18} ${y - 6}h${q + 36}l-8 122h${-(q + 20)}Z`, c('rouge'), '#e2e2e2') + [30, q - 30].map(a => Fr(x + a, y + 122, 15, '#ffffff')).join('') + K.r(x, y, q, q, '#ffffff', 8, K.o(4.6)) + pastille(K, x - 10, y - 2, i + 1, 26, { f: E, t: '#ffffff', z: 38, w: 800 }) });
    s += signes(K, 940, 1326, 47, (p) => K.p(etoile(0, 0, 23), p ? c(nb ? 'imper2' : 'soleil') : '#ffffff', K.o(3.6)), true);
    s += C(K.r(-30, 1482, 1110, 160, c('herbe2'), 0, RIEN));
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#10231a' });
    /** Une boucle et une bosse, leur charpente, et trois wagonnets de poussins. */
    function circuit() { const V = 'M400 660C470 610 520 470 600 470C690 470 700 600 780 610C900 620 930 420 840 416C760 416 770 600 900 606C980 606 1010 520 1090 500'; let g = suite(9, i => { const x = 470 + i * 70, y = [560, 478, 512, 590, 606, 590, 604, 600, 540][i]; return K.p(`M${x} ${y}V790M${x} ${y + 40}L${x + 60} 780`, 'none', K.o(3.4, nb ? '' : 'opacity=".5"', nb ? '#999' : '#ffffff')); }).join('');
      g += K.p(V, 'none', K.o(19)) + K.p(V, 'none', K.o(11, '', nb ? '#ffffff' : c('rouge'))) + K.p(V, 'none', K.o(11, 'stroke-dasharray="2 20"', nb ? '#777' : '#ffffff'));
      g += [[534, 508, -48], [588, 462, -10], [642, 474, 30]].map(([x, y, a], i) => K.g(x, y, Fr(0, -36, 21, nb ? '#ffffff' : '#ffe14d') + K.ro(-7, -41, 3.6, E, RIEN) + K.ro(7, -41, 3.6, E, RIEN) + F('M-6 -33L0 -26L6 -33Q0 -38 -6 -33Z', c('roux'), '#111111', 2.4) + D(`M-17 -44q-12 -6 -11 -18M17 -44q12 -6 11 -18`, 4, nb ? '#111' : '#d9a900') + F('M-28 -20H28L23 8H-23Z', c('bleu')), 1, a)).join(''); return g; }
    /** Le petit dessin de chaque pancarte. */
    function icone(i) { return [() => K.p('M-46 26C-20 26 24 24 24 -6C24 -34 -16 -34 -16 -6C-16 20 20 26 52 26', 'none', K.o(6, '', nb ? '#111' : c('rouge'))) + Fq(-46, 6, 26, 14, c('bleu'), 4, '#cccccc', 3),
      () => F('M-26 28V-6C-26 -42 26 -42 26 -6V28L13 18L0 28L-13 18Z', '#ffffff', '#ffffff', 3.6) + K.ov(-9, -8, 5, 7, E, RIEN) + K.ov(9, -8, 5, 7, E, RIEN) + K.ov(0, 8, 6, 5, E, RIEN),
      () => D('M-30 28V-26M-14 28V-26M-30 -12H-14M-30 2H-14M-30 16H-14', 4.4) + Tb('M-14 -24C16 -20 6 18 48 22', 11, c('soleil')),
      () => F('M-34 10C-34 32 34 32 36 4C24 10 14 4 8 2C16 -20 6 -34 -10 -32C-24 -30 -26 -14 -20 -2C-26 2 -34 4 -34 10Z', c('soleil')) + F('M-22 -22L-40 -16L-22 -10Z', c('roux'), '#cccccc', 3) + K.ro(-10, -20, 3.6, E, RIEN) + D('M-4 14q12 6 22 -2', 3),
      () => K.g(2, 4, Fv(-34, -34, 9, 7, '#ffffff', '#ffffff', 2.8) + Fv(-18, -30, 5, 4, '#ffffff', '#ffffff', 2.6) + F('M-34 -22h14l-3 16h-8Z', c('bleu'), '#999999', 3.4) + F('M-46 14V-2q0 -6 6 -6H6V-30H34V14Z', c('rouge'), '#cfcfcf', 3.4) + Fq(13, -21, 14, 13, '#ffffff', 2, '#ffffff', 3) + Fq(1, -36, 40, 8, c('soleil'), 3, '#ffffff', 3) + F('M-46 14L-56 22H-44Z', c('soleil'), '#ffffff', 3) + [[-30, 8], [-8, 8], [20, 11]].map(([a, r]) => Fr(a, 24 - r + 1, r, '#ffffff', '#ffffff', 3.6)).join(''))][i](); }
    /** La toise, et le grand monsieur : trois cochons d'Inde, un chapeau, un imperméable. (x, y) : le sol. */
    function toise(x, y) { let g = ''; const I = c('imper'), J = c('imper2'), R = c('roux');
      /** Une tête de cochon d'Inde ; f : le pelage, t : la tache. */
      const tete = (a, b, r, f, t, u = 0, v = 0) => K.g(a, b, [-1, 1].map(k => F(`M${k * 26} -28C${k * 40} -46 ${k * 58} -34 ${k * 54} -16C${k * 50} -4 ${k * 40} -4 ${k * 36} -10Z`, '#e9a58a', '#dddddd', 3.4)).join('') + F('M-46 0C-50 -48 50 -48 46 0C48 34 24 44 0 44C-24 44 -48 34 -46 0Z', f) + K.p('M6 -36C40 -38 50 -10 45 8C30 14 14 2 10 -10C6 -20 4 -28 6 -36Z', t, RIEN) + D('M-46 0C-50 -48 50 -48 46 0C48 34 24 44 0 44C-24 44 -48 34 -46 0Z', 4) + oeil(-20, -6, 10.5, u, v) + oeil(20, -6, 10.5, u, v) + Fv(0, 13, 8, 5.4, '#e0687a', '#111111', 2) + D('M0 18V25M0 25q-9 6 -14 0M0 25q9 6 14 0', 3) + Fq(-5.5, 26, 11, 9, '#ffffff', 2, '#ffffff', 2.2), r);
      g += Fq(-92, -424, 30, 424, '#ffffff', 4) + suite(20, i => D(`M-90 ${-20 - i * 20}h${i % 5 === 4 ? 20 : 11}`, 3)).join('') + Fq(-98, -408, 128, 13, c('rouge'), 4, '#ffffff', 3.6);
      // En bas, deux paires de pieds : on ne voit pas la tête du troisième. Le manteau est fermé jusqu'à l'ourlet.
      g += [-38, -14, 14, 38].map(k => Fv(k, -9, 13, 9, '#f2b9a2', '#ffffff', 3.4)).join('') + F('M-54 -276C-84 -240 -70 -120 -82 -30C-40 -16 40 -16 82 -30C70 -120 84 -240 54 -276Z', I) + D('M0 -168V-20', 3.4) + D('M-52 -30Q-50 -70 -54 -104M52 -30Q50 -70 54 -104', 2.6, nb ? '#999' : J, '#999999');
      // Le deuxième regarde par la boutonnière, entre les deux rangs de boutons du haut.
      g += Fv(0, -210, 40, 34, nb ? '#777' : '#5b3d22', '#777777') + K.dans('trou', '<ellipse cx="0" cy="-210" rx="38" ry="32"/>', tete(0, -205, .78, R, nb ? '#ffffff' : '#f7ead2', .7, .3));
      g += Fq(-74, -150, 148, 20, J, 4) + Fq(-17, -155, 34, 30, 'none', 4, 'none', 4) + [[-50, -250], [50, -250], [-54, -170], [54, -170], [-26, -106], [26, -106], [-26, -66], [26, -66]].map(([a, b]) => K.ro(a, b, 5.5, J, K.o(2.6))).join('');
      // Une main tient le ticket, l'autre fait bonjour.
      const main = (a, b, r) => K.g(a, b, [-26, 0, 26].map(q => K.g(0, 0, Fv(0, -13, 4.6, 7, '#f2b9a2', '#ffffff', 3), 1, q)).join('') + Fr(0, 0, 11, '#f2b9a2', '#ffffff', 3.4) + C(K.ro(0, -4, 8, '#f2b9a2', RIEN)), 1, r);
      g += Tb('M58 -250C88 -236 104 -262 94 -294', 20, I) + main(93, -312, 8) + Tb('M-58 -250C-94 -214 -92 -152 -54 -122', 20, I) + K.g(-34, -98, Fq(-15, -21, 30, 42, c('soleil'), 3, '#ffffff', 3.4) + D('M-8 -8h16M-8 2h16M-8 12h10', 2.6), 1, 14) + main(-44, -112, 130) + [-1, 1].map(k => F(`M${k * 4} -262L${k * 54} -280L${k * 46} -240Z`, J)).join('');
      g += tete(0, -312, .98, '#f7ead2', nb ? '#ffffff' : R, -.6, -.4) + F('M0 -294C-10 -302 -26 -302 -34 -290C-24 -286 -8 -286 0 -290C8 -286 24 -286 34 -290C26 -302 10 -302 0 -294Z', '#3d2a1b', '#555555', 2.6);
      g += F('M-66 -338C-40 -350 40 -350 66 -338C60 -326 -60 -326 -66 -338Z', '#4a5a8c', '#a0a0a0') + F('M-38 -342C-40 -394 -14 -392 0 -384C14 -392 40 -394 38 -342C20 -336 -20 -336 -38 -342Z', '#4a5a8c', '#a0a0a0') + K.p('M-37 -354Q0 -346 37 -354V-344Q0 -336 -37 -344Z', nb ? '#444444' : '#1f2547', RIEN);
      return K.g(x, y, g, .95); } },
  etapes: ['On teste avec 140 : la pancarte dit-elle oui ? Le programme parle en centimètres, et 1,40 m, c’est 140 cm.', '1 : plus de 140, donc réponse &gt; 140 (S). 2 : « au moins 140 » accepte 140, refuse 139, donc réponse &gt; 139 (O). 3 : moins de 140, donc réponse &lt; 140 (L). 4 : « au plus 140 » accepte 140, refuse 141, donc réponse &lt; 141 (D). 5 : pile 140, donc réponse = 140 (E). Le mot : SOLDE.'] };
