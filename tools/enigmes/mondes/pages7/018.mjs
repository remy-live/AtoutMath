// LE ROBOT BARMAN — six colonnes de pistons, six programmes de calcul à trois étapes. On y verse toujours −3 ; cinq clients demandent chacun un nombre, donc un verre, donc une lettre.
// Les pièges : les colonnes O et E ont les trois mêmes pistons, dans un autre ordre ; la colonne N passe par 21 sans s'y arrêter ; un quotient de deux négatifs est positif. C ne sert personne : avec six lettres on écrit aussi CONTE, TRONC, CORNE ou NOTRE, il faut donc bien calculer.
// Unicité : verifier() fait descendre −3 dans les six colonnes ; les six verres sont différents, chaque client n'en trouve qu'un. Toute suite qui se trompe d'un, deux ou trois verres a été passée au dictionnaire.
import { RIEN, crayon, doux, exige, nb as ecrit, seul, signes, tenu, valeur } from '../outils-7-02.mjs';
const ENTREE = -3, COLONNES = [['R', '× 5', '− 6', ': (−7)'], ['C', '− 6', '× 5', ': (−9)'], ['E', '+ 5', '× (−2)', '× 3'], ['O', '× (−2)', '+ 5', '× 3'], ['T', '− 9', ': 4', '× (−7)'], ['N', '− 4', '× (−3)', '− 1']], CLIENTS = [21, -12, 20, 33, 3];
/** Ce qui coule dans le verre : chaque piston agit sur ce qui sort du précédent. */
const verre = ([, ...P]) => P.reduce((v, p) => valeur(`(${ecrit(v)}) ${p}`), ENTREE);
export default { nom: 'Le robot barman', reponse: 'TENOR', dur: 2, maths: ['appliquer un programme de calcul avec des relatifs'], mecanisme: 'six colonnes de pistons, cinq clients', monde: 'le comptoir à sirops d’un robot des années soixante, cinq clients vus de dos sur leurs tabourets', source: '4e, chapitre 2',
  police: 'rubik', polices: ['bungee'], C: { encre: '#17303a', menthe: '#a6dfc8', menthe2: '#8ed1b7', cuivre: '#ee8748', cuivre2: '#d96f31', creme: '#fff7e6', acier: '#dfe8ea', acier2: '#b4c4c9', jaune: '#ffd24d', bleu: '#7fb4d9', rose: '#e58fa2', corr: '#cf1238' }, NB: { menthe: '#ffffff', menthe2: '#ffffff', cuivre: '#ffffff', cuivre2: '#dddddd', creme: '#ffffff', acier: '#ffffff', acier2: '#d5d5d5', jaune: '#ffffff', bleu: '#ffffff', rose: '#ffffff' },
  consigne: 'Fais descendre −3 dans chaque colonne de pistons et note le résultat dans le verre. Puis écris la lettre du verre que chaque client demande.', pouce: 'Un piston à la fois : écris au crayon ce qui sort de chacun, avec son signe.',
  verifier: () => { const V = COLONNES.map(verre); exige(new Set(V).size === 6, 'six verres différents'); return CLIENTS.map(v => seul(COLONNES, k => verre(k) === v, 'le client ' + v)[0]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, Av, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), X = (j) => 143 + j * 152.8;
    let s = K.fond(c('menthe')) + C(K.suite(7, i => K.ro(820, 250, 90 + i * 110, 'none', K.o(36, 'opacity=".5"', c('menthe2')))).join(''));
    const enseigne = { F: 'bungee', a: 'start', f: nb ? '#111' : c('cuivre2'), halo: nb ? undefined : c('creme'), he: 14 }; s += K.t(66, 96, 'Le robot', 74, enseigne) + K.t(66, 174, 'barman', 74, enseigne);
    s += K.p('M526 138L534 124', 'none', K.o(6)) + F('M462 136H566L554 214H474Z', c('creme'), '#ffffff', 4.6) + K.t(514, 176, K.n, 48, { w: 800 });
    s += signes(K, 500, 84, 44, (p) => F('M-15 -20H15L10 22H-10Z', p ? c('cuivre') : c('creme'), p ? '#111111' : '#ffffff', 3.4) + K.p('M2 -20L10 -34', 'none', K.o(3.6)));
    s += robot();
    s += K.consigne(66, 226, 580, 244, { z: 42, w: 500, lh: 1.13, css: 'letter-spacing:-1px' });
    // ── Le torse : un tuyau qui porte −3 partout, trois rangs de pistons, les verres. ──
    s += F(doux([[44, 478], [1006, 478], [1006, 1088], [44, 1088]], 40), c('cuivre'), '#ffffff', 5) + [[66, 1066], [984, 1066], [984, 500], [66, 500]].map(([x, y]) => Fr(x, y, 8, c('acier2'), '#ffffff', 3)).join('');
    s += Fq(103, 508, 844, 20, c('acier2'), 10, '#dddddd', 4) + COLONNES.map((k, j) => colonne(k, j)).join('');
    // ── Le comptoir, puis les clients. ──
    s += A('M-40 1112H1090V1640H-40Z', c('menthe2')) + Fq(-30, 1088, 1110, 26, c('acier'), 6, '#ffffff', 5);
    s += CLIENTS.map((v, i) => client(i, 143 + i * 191, v)).join('');
    s += K.cases(1370, { cote: 106, jeu: 85, rx: 10, z: 78 });
    return s + A('M-40 1498H1090V1640H-40Z', c('menthe')) + D('M-40 1498H1090', 4) + K.pied({ w: 600, z: 19 });
    /** Une colonne : l'entonnoir, trois pistons, le verre à remplir et sa lettre. */
    function colonne([l, ...P], j) { const x = X(j), v = verre(COLONNES[j]), bon = CLIENTS.includes(v); let g = K.p(`M${x} 540V880`, 'none', K.o(22)) + K.p(`M${x} 540V880`, 'none', K.o(14, '', nb ? '#ddd' : c('acier2')));
      g += Fq(x - 40, 492, 80, 54, c('creme'), 12, '#ffffff', 4.4) + K.t(x - 3, 521, ecrit(ENTREE), 42, { w: 700 });
      g += P.map((p, k) => { const y = 572 + k * 92; return Fq(x - 52, y + 62, 104, 14, c('acier2'), 4, '#dddddd', 3.4) + Fq(x - 60, y, 120, 68, c('acier'), 10, '#ffffff', 4.4) + K.t(x, y + 36, tenu(p), 40, { w: 700, ls: -1.4 }); }).join('');
      g += F(`M${x - 13} 852H${x + 13}L${x + 8} 874H${x - 8}Z`, c('acier'), '#ffffff', 4);
      g += F(`M${x - 56} 882H${x + 56}L${x + 46} 1004H${x - 46}Z`, '#ffffff', '#ffffff', 5) + C(K.p(`M${x - 44} 896L${x - 37} 988`, 'none', K.o(5, '', '#cfe9f2'))) + K.corr(K.t(x + 1, 946, ecrit(v), 48, { w: 700, f: K.ROUGE }));
      return g + Fr(x, 1036, 27, c('jaune'), '#ffffff', 4) + K.t(x, 1038, l, 40, { w: 800 }) + (bon ? K.corr(K.ro(x, 1036, 27, 'none', K.o(8, '', K.ROUGE))) : ''); }
    /** Un client, de dos (un chat, un insecte, un lapin, un oiseau, une souris) : une bulle avec ce qu'il veut, et sa case dans le dos. */
    function client(i, x, v) { const f = [c('jaune'), c('cuivre'), c('creme'), c('bleu'), c('rose')][i], queue = i === 4 ? T(`M${x + 58} 1478C${x + 86} 1484 ${x + 98} 1462 ${x + 88} 1444C${x + 80} 1430 ${x + 96} 1416 ${x + 104} 1424`, 7, f) : ''; let g = queue + F(`M${x - 72} 1520V1400C${x - 72} 1350 ${x - 48} 1330 ${x} 1330C${x + 48} 1330 ${x + 72} 1350 ${x + 72} 1400V1520Z`, f, '#ffffff', 4.6);
      g += [() => F(`M${x - 42} 1266L${x - 48} 1212L${x - 14} 1238ZM${x + 42} 1266L${x + 48} 1212L${x + 14} 1238Z`, f) + Fv(x, 1288, 50, 52, f) + D(`M${x - 14} 1248V1268M${x} 1244V1270M${x + 14} 1248V1268`, 4),
        () => K.p(`M${x - 14} 1248Q${x - 26} 1218 ${x - 40} 1218M${x + 14} 1248Q${x + 26} 1218 ${x + 40} 1218`, 'none', K.o(5)) + Fr(x - 42, 1217, 9, c('jaune')) + Fr(x + 42, 1217, 9, c('jaune')) + Fv(x, 1290, 58, 48, f),
        () => F(`M${x - 18} 1252C${x - 46} 1216 ${x - 42} 1196 ${x - 28} 1198C${x - 12} 1204 ${x - 8} 1232 ${x - 6} 1248ZM${x + 18} 1252C${x + 46} 1216 ${x + 42} 1196 ${x + 28} 1198C${x + 12} 1204 ${x + 8} 1232 ${x + 6} 1248Z`, f) + Fv(x, 1290, 48, 48, f),
        () => F(`M${x - 8} 1250L${x - 24} 1222L${x - 3} 1234L${x + 6} 1217L${x + 14} 1250Z`, c('cuivre'), '#dddddd') + Fv(x, 1290, 52, 50, f),
        () => Fr(x - 41, 1250, 28, f) + Fr(x + 41, 1250, 28, f) + Fv(x, 1291, 46, 47, f)][i]();
      return g + F(`M${x - 62} 1126H${x + 62}Q${x + 74} 1126 ${x + 74} 1138V1176Q${x + 74} 1188 ${x + 62} 1188H${x + 14}L${x + 4} 1206L${x - 8} 1188H${x - 62}Q${x - 74} 1188 ${x - 74} 1176V1138Q${x - 74} 1126 ${x - 62} 1126Z`, '#ffffff', '#ffffff', 4.4) + K.t(x - (v < 0 ? 4 : 0), 1159, ecrit(v), 46, { w: 800 }); }
    /** Le robot : deux gros yeux, un nœud papillon, une carafe d'orange pressée à la pince. */
    function robot() { const X0 = 800; let g = '';
      g += T('M962 492C1002 440 1026 350 1010 256', 24, c('acier')) + D('M1025 282L999 286M1027 324L1001 324M1022 366L997 361M1010 406L986 397M993 444L970 432', 4);
      // La carafe d'orange pressée : le jus, sa tranche sur le bord, l'anse dans la pince.
      g += K.g(946, 206, K.p('M34 -22C66 -26 66 34 30 32', 'none', K.o(19)) + K.p('M34 -22C66 -26 66 34 30 32', 'none', K.o(10, '', nb ? '#fff' : '#f4fbfb')) + F('M-34 -46L-42 -56H34L30 -40C28 -18 40 0 38 30C36 56 26 62 0 62C-26 62 -36 56 -38 30C-40 0 -28 -18 -34 -46Z', nb ? '#fff' : '#f4fbfb', '#ffffff', 4.4) + F('M-34 0C-22 -8 -10 8 4 0C16 -6 26 4 36 0C40 14 39 24 37 34C34 54 26 60 0 60C-26 60 -34 54 -37 34C-39 24 -38 14 -34 0Z', '#ffb02e', '#e8e8e8', 3.4) + Fr(-26, -58, 21, '#ffb02e', '#ffffff', 4) + K.p('M-26 -73V-43M-41 -58H-11M-37 -69L-15 -47M-15 -69L-37 -47', 'none', K.o(3, '', nb ? '#111' : c('creme'))) + F('M46 14H74V32L68 44H52L46 32Z', c('acier2'), '#dddddd', 4), 1, -6);
      g += Fq(X0 - 46, 408, 92, 40, c('acier2'), 8, '#dddddd', 4.4) + D(`M${X0 - 46} 421H${X0 + 46}M${X0 - 46} 434H${X0 + 46}`, 3.4) + F(`M${X0 - 150} 480C${X0 - 150} 446 ${X0 - 110} 440 ${X0} 440C${X0 + 110} 440 ${X0 + 150} 446 ${X0 + 150} 480Z`, c('cuivre2'), '#ffffff', 5);
      g += K.li(X0, 192, X0, 152, 6) + Fr(X0, 142, 13, c('jaune')) + F(`M${X0 - 112} 300V262C${X0 - 112} 210 ${X0 - 70} 190 ${X0} 190C${X0 + 70} 190 ${X0 + 112} 210 ${X0 + 112} 262V376Q${X0 + 112} 412 ${X0 + 76} 412H${X0 - 76}Q${X0 - 112} 412 ${X0 - 112} 376Z`, c('acier'), '#ffffff', 5) + Fq(X0 - 134, 272, 24, 64, c('cuivre'), 8, '#ffffff', 4.4) + Fq(X0 + 110, 272, 24, 64, c('cuivre'), 8, '#ffffff', 4.4);
      g += [-1, 1].map(d => Fr(X0 + d * 48, 276, 36, c('creme'), '#ffffff', 5) + K.ro(X0 + d * 48 + 9, 272, 16, E, RIEN) + K.ro(X0 + d * 48 + 15, 266, 5.6, '#fff', RIEN)).join('') + D(`M${X0 - 88} 226Q${X0 - 50} 214 ${X0 - 20} 232M${X0 + 88} 222Q${X0 + 50} 206 ${X0 + 20} 224`, 6);
      g += F(`M${X0 - 62} 342H${X0 + 62}Q${X0 + 62} 386 ${X0} 388Q${X0 - 62} 386 ${X0 - 62} 342Z`, c('creme'), '#ffffff', 4.4) + D(`M${X0 - 36} 342V378M${X0 - 12} 342V387M${X0 + 12} 342V387M${X0 + 36} 342V378`, 3.4);
      g += F(`M${X0} 446L${X0 - 50} 420V472ZM${X0} 446L${X0 + 50} 420V472Z`, c('jaune'), '#ffffff', 4.4) + Fr(X0, 446, 12, c('jaune'), '#ffffff', 4.4);
      return g; } },
  etapes: ['Verre R : −3 × 5 = −15, puis −21, puis 3. Verre C : −9, −45, 5. Verre E : 2, −4, −12. Verre O : 6, 11, 33. Verre T : −12, −3, 21. Verre N : −7, 21, 20.', 'Les clients veulent 21, −12, 20, 33 et 3, donc T, E, N, O, R. O et E ont les mêmes pistons : l’ordre change tout. Au micro ce soir : un TÉNOR.'] };
