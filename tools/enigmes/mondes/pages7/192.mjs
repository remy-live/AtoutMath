// LE BAL DES PATTES — un seul programme, « si… alors… sinon » avec un second « si » dans le sinon : on le déroule pour six invités, il envoie chacun vers une danse, et la danse donne la lettre.
// Les pièges : 4 pattes et 6 pattes, les deux bornes (4 n'est pas plus petit que 4, 6 n'est pas plus grand que 6) ; lire « < » à l'envers ; faire le « alors » ET le « sinon ».
// Unicité : verifier() exécute le programme dessiné pour chaque nombre de pattes et exige une danse, une seule. Les 729 façons de se tromper ont été passées au dictionnaire : VERROU est le seul mot.
import { RIEN, crayon, dessine, exige, joue, lis, n1, seul, signes, suite, titre } from '../outils-7-20.mjs';
const PROG = lis(`demander « Combien de pattes ? »
si réponse < 4 alors
  dire « Tango ! »
sinon
  si réponse > 6 alors
    dire « Rock ! »
  sinon
    dire « Valse ! »`);
const INVITES = ['chat', 'araignee', 'serpent', 'fourmi', 'toucan', 'lithobie'], PATTES = [4, 8, 0, 6, 2, 30], DANSES = [['Tango', 'MFRCOO'], ['Valse', 'VIIRUD'], ['Rock', 'EETLMU']];
const danse = (p) => { const { dits } = joue(PROG, { rep: [p] }); exige(dits.length === 1, 'une seule danse pour ' + p); return DANSES.indexOf(seul(DANSES, ([d]) => dits[0] === d + ' !', dits[0])); };
export default { nom: 'Le bal des pattes', reponse: 'VERROU', dur: 1, maths: ['exécuter un programme avec « si… alors… sinon »'], mecanisme: 'dérouler un programme pour six invités', monde: 'l’entrée d’un bal masqué bleu et or, six invités à pattes et un taureau videur très chic', source: '4e, chapitre 20',
  police: 'dm-sans', polices: ['yeseva-one', 'overpass'], C: { encre: '#1b2342', mur: '#cfe4ee', mur2: '#e3f0f5', or: '#e8b64c', nuit: '#25305c', creme: '#fff9ec', prune: '#b8325e', taureau: '#a65a3c', mufle: '#f1cfa8', costume: '#39456f', corr: '#d1153f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', or: '#ffffff', nuit: '#ffffff', creme: '#ffffff', prune: '#bbbbbb', taureau: '#ffffff', mufle: '#ffffff', costume: '#8d8d8d' },
  consigne: 'À la porte du bal, ce programme envoie chaque invité vers une danse. Sous chaque colonne, écris la lettre de cette danse.',
  pouce: 'Est-ce que 4 est plus petit que 4 ? Si c’est faux, saute tout droit au « sinon ».',
  verifier: () => { exige(new Set(DANSES.map(d => d[1].length)).size === 1 && DANSES[0][1].length === PATTES.length, 'six colonnes'); return PATTES.map((p, i) => DANSES[danse(p)][1][i]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'yeseva-one', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.2), OR = c('or');
    let s = K.fond(c('mur'));
    // ── Les six invités, en buste derrière la rambarde, chacun son loup. (0, 0) : le milieu du bas. ──
    const loup = (x, y, w, f, r = 11, u = 0) => F(`M${x - w} ${y - 4}C${x - w * .7} ${y - 24} ${x - w * .2} ${y - 20} ${x} ${y - 9}C${x + w * .2} ${y - 20} ${x + w * .7} ${y - 24} ${x + w} ${y - 4}C${x + w * .95} ${y + 20} ${x + w * .3} ${y + 22} ${x} ${y + 7}C${x - w * .3} ${y + 22} ${x - w * .95} ${y + 20} ${x - w} ${y - 4}Z`, f, '#cfcfcf', 3.4) + oeil(x - w * .46, y - 1, r, u, .3) + oeil(x + w * .46, y - 1, r, u, .3);
    const invite = {
      chat: () => F('M-46 0C-48 -30 -26 -46 0 -46C26 -46 48 -30 46 0Z', '#f2924a') + F('M-47 -78L-50 -142L-20 -120Q0 -125 20 -120L50 -142L47 -78C46 -34 -46 -34 -47 -78Z', '#f2924a') + F('M-41 -126L-40 -108L-28 -115ZM41 -126L40 -108L28 -115Z', '#ffd9b8', '#ffffff', 2.4) + D('M-9 -119v13M0 -121v17M9 -119v13', 4, nb ? '#111' : '#b9591f') + loup(0, -84, 47, c('prune')) + F('M-7 -62h14l-7 8Z', '#e0566f', '#111111', 2) + D('M0 -54q-8 9 -15 2M0 -54q8 9 15 2M-52 -58l-14 -4M-52 -50l-14 4M52 -58l14 -4M52 -50l14 4', 3) + F('M0 -28C-8 -38 -24 -40 -26 -28C-24 -16 -8 -18 0 -28C8 -18 24 -16 26 -28C24 -40 8 -38 0 -28Z', c('nuit'), '#ffffff', 3),
      araignee: () => [-1, 1].map(k => [[-70, 40, -104, 60, -132], [-58, 46, -74, 62, -86], [-46, 48, -48, 62, -44], [-34, 42, -24, 60, -4]].map(([y, x1, y1, x2, y2]) => K.p(`M${k * 26} ${y}Q${k * x1} ${y1} ${k * x2} ${y2}`, 'none', K.o(7))).join('')).join('') + Fr(0, -62, 41, '#8d6bd1') + F('M-30 -90C-22 -108 22 -108 30 -90C16 -98 -16 -98 -30 -90Z', '#6b4bb0', '#cccccc', 3) + loup(0, -66, 39, OR, 10) + D('M-15 -38q15 12 30 0', 4) + F('M-9 -33l3 9l5 -8ZM9 -33l-3 9l-5 -8Z', '#ffffff', '#ffffff', 2.2) + F('M0 -10C-8 -20 -22 -20 -22 -10C-22 0 -8 0 0 -10C8 0 22 0 22 -10C22 -20 8 -20 0 -10Z', c('prune'), '#cfcfcf', 3),
      serpent: () => F('M-60 0C-62 -26 -30 -34 4 -30C40 -26 62 -20 58 0Z', '#5fae57') + F('M-26 -16C-34 -50 8 -56 -6 -96L24 -102C44 -56 12 -44 18 -14Z', '#5fae57') + D('M-13 -36l24 6M2 -56l20 4M4 -76l22 -2', 4, nb ? '#111' : '#2f7a3a') + F('M-40 -112C-42 -146 38 -152 46 -114C48 -90 20 -84 2 -84C-18 -84 -38 -92 -40 -112Z', '#5fae57') + loup(3, -116, 40, '#ffffff', 10, .2) + D('M-12 -92q16 8 32 -1', 3.4) + D('M4 -88v14l-7 9M4 -74l7 9', 3.6, nb ? '#111' : c('prune')),
      fourmi: () => [-1, 1].map(k => K.p(`M${k * 14} -30Q${k * 42} -54 ${k * 56} -30M${k * 14} -20Q${k * 44} -34 ${k * 58} -6M${k * 12} -10Q${k * 26} -18 ${k * 36} 0`, 'none', K.o(7))).join('') + Fv(0, -20, 23, 27, '#e2603f') + K.p('M-17 -122C-20 -146 -34 -152 -46 -148M17 -122C20 -146 34 -152 46 -148', 'none', K.o(5)) + Fr(-47, -148, 6, '#e2603f') + Fr(47, -148, 6, '#e2603f') + F('M-46 -96C-48 -138 48 -138 46 -96C44 -64 24 -48 0 -48C-24 -48 -44 -64 -46 -96Z', '#e2603f') + loup(0, -94, 44, '#8fd3e8') + D('M-13 -64q13 9 26 0', 4),
      toucan: () => F('M-52 0C-60 -60 -46 -132 -10 -142C22 -148 40 -120 34 -92C30 -60 40 -30 36 0Z', '#33448a', '#8d8d8d') + F('M-26 -92C-30 -128 24 -138 30 -100C32 -70 26 -48 2 -46C-16 -46 -24 -66 -26 -92Z', '#ffffff') + F('M10 -114C44 -138 74 -112 60 -56C50 -76 34 -84 10 -86Z', '#ff9d3a') + F('M62 -84C66 -70 64 -62 60 -56C56 -64 52 -70 46 -75Z', nb ? '#111' : E, '#111111', 3) + D('M12 -100C34 -106 50 -98 57 -82', 3) + F('M-26 -104C-22 -122 4 -124 12 -112C16 -98 4 -84 -8 -86C-20 -88 -26 -94 -26 -104Z', c('prune'), '#cfcfcf', 3.4) + oeil(-6, -104, 11, .5, .2) + D('M-26 -106Q-42 -110 -48 -98', 3.4),
      lithobie: () => suite(4, i => { const y = -6 - i * 24, x = [-6, 8, 12, 4][i]; return K.p(`M${x - 22} ${y}q-18 -8 -24 8M${x + 22} ${y}q18 -8 24 8`, 'none', K.o(6)) + Fv(x, y, 26, 15, i % 2 ? '#f6c445' : '#eda52c', i % 2 ? '#ffffff' : '#dddddd'); }).join('') + K.p('M-14 -132Q-22 -158 -40 -156M14 -132Q22 -158 40 -156', 'none', K.o(4.6)) + F('M-42 -104C-44 -142 44 -142 42 -104C40 -80 22 -70 0 -70C-22 -70 -40 -80 -42 -104Z', '#f6c445') + loup(0, -108, 41, '#7f63c9', 10) + D('M-14 -84q14 9 28 0', 4) };
    // ── Les panneaux moulurés du salon, un lustre. ──
    s += C([[-20, 236], [246, 236], [512, 236], [778, 300]].map(([x, w]) => K.r(x, 330, w, 900, c('mur2'), 14, K.o(5, '', '#ffffff')) + K.r(x + 14, 344, w - 28, 870, 'none', 8, K.o(2.6, '', '#b7d3e0'))).join(''));
    s += titre(K, 66, 104, 'Le bal des pattes', 90, { F: T, a: 'start', f: c('nuit'), bord: '#ffffff', be: 14 }) + Fr(922, 104, 54, c('nuit')) + K.ro(922, 104, 43, 'none', K.o(3.4, '', nb ? '#111' : OR)) + K.t(922, 106, K.n, 42, { F: T, f: nb ? '#111' : '#ffffff' });
    s += K.consigne(66, 168, 918, 158, { z: 43, w: 600, lh: 1.2, v: 'center' });
    // ── Le videur, puis le programme. ──
    s += taureau(818, 842) + Fq(648, 852, 340, 160, c('creme'), 0) + [664, 830].map(x => K.r(x, 884, 142, 110, 'none', 6, K.o(3.4, '', nb ? '#111' : OR))).join('') + Fq(630, 836, 376, 30, OR, 8);
    const Q = dessine(K, PROG, 66, 336, 36); s += Q.svg;
    s += signes(K, 880, 366, 44, (p) => F('M-18 -4C-13 -14 -4 -12 0 -6C4 -12 13 -14 18 -4C17 11 5 13 0 4C-5 13 -17 11 -18 -4Z', p ? (nb ? '#333' : c('prune')) : '#ffffff', p ? '#333333' : '#ffffff', 3));
    // ── Le carnet de bal : une colonne par invité, trois danses, et la case au bout. ──
    const X = 208, w = 129.4, y0 = 1020, h0 = 66, h = 72, mx = (i) => X + (i + .5) * w;
    s += C(K.r(-30, 1254, 1110, 400, c('nuit'), 0, RIEN)) + Fq(-40, 1006, 1130, 26, OR, 0);
    INVITES.forEach((n, i) => { s += K.g(mx(i), 1006, invite[n]()); });
    s += C(K.r(60, y0 + 8, 932, h0 + 3 * h, '#1b2342', 12, `${RIEN} opacity=".3"`)) + K.r(56, y0, 930, h0 + 3 * h, '#ffffff', 12, K.o(5)) + K.p(`M56 ${y0 + h0}V${y0 + 12}q0 -12 12 -12H974q12 0 12 12v${h0 - 12}Z`, nb ? '#e4e4e4' : '#ffe3a1', K.o(4));
    s += K.t(132, y0 + h0 / 2 + 2, 'pattes', 38, { w: 700 }) + PATTES.map((p, i) => K.t(mx(i), y0 + h0 / 2 + 2, p, 46, { w: 800 })).join('');
    DANSES.forEach(([d, L], r) => { const y = y0 + h0 + (r + .5) * h; s += K.t(132, y + 1, d, 42, { w: 700 }) + [...L].map((l, i) => K.t(mx(i), y + 2, l, 48, { w: 600 })).join('') + (r ? K.p(`M56 ${y - h / 2}H986`, 'none', K.o(2.6)) : ''); });
    s += suite(6, i => K.p(`M${n1(X + i * w)} ${y0}V${y0 + h0 + 3 * h}`, 'none', K.o(i ? 2.6 : 4))).join('') + K.r(56, y0, 930, h0 + 3 * h, 'none', 12, K.o(5));
    s += PATTES.map((p, i) => K.corr(K.ro(mx(i), y0 + h0 + (danse(p) + .5) * h, 32, 'none', K.o(6.5, '', K.ROUGE)))).join('');
    s += suite(6, i => K.p(`M${n1(mx(i) - 15)} 1326h30l-15 17z`, nb ? '#111' : OR, RIEN)).join('');
    s += K.cases(1356, { cote: 108, jeu: w - 108, x: X + 3 * w, z: 78, rx: 10, dessin: (x, y, q) => K.r(x, y, q, q, '#ffffff', 10, K.o(6, '', nb ? '#111' : OR)) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' });
    /** Le videur, en buste ; (x, y) : le bas de sa veste. */
    function taureau(x, y) { const P = c('taureau'), M = c('mufle'), S = c('costume'); let g = '';
      g += F('M-168 10C-176 -96 -150 -176 -66 -196H66C150 -176 176 -96 168 10Z', S) + F('M-46 -198L0 -78L46 -198Z', '#ffffff') + F('M-66 -198L-46 -204L0 -84L-22 -60C-46 -100 -62 -150 -66 -198ZM66 -198L46 -204L0 -84L22 -60C46 -100 62 -150 66 -198Z', S, '#777777');
      // La tête : les cornes, les oreilles, le mufle et son anneau.
      g += [-1, 1].map(k => K.g(k * 48, -350, F('M-10 6C22 6 50 -8 58 -46C76 -22 62 32 6 40Z', c('creme')) + D('M44 -8C50 -16 55 -26 57 -40', 3, nb ? '#111' : '#cdb98d'), 1, 0, k)).join('');
      g += [-1, 1].map(k => F(`M${k * 58} -326C${k * 84} -346 ${k * 116} -334 ${k * 122} -312C${k * 104} -296 ${k * 76} -298 ${k * 58} -306Z`, P) + F(`M${k * 70} -320C${k * 86} -330 ${k * 100} -326 ${k * 108} -314C${k * 96} -306 ${k * 82} -306 ${k * 70} -312Z`, M, '#ffffff', 2.4)).join('');
      g += F('M-64 -310C-72 -376 72 -376 64 -310C66 -276 58 -252 52 -230C46 -200 -46 -200 -52 -230C-58 -252 -66 -276 -64 -310Z', P);
      g += Fv(0, -232, 56, 38, M) + [-1, 1].map(k => Fv(k * 24, -242, 9, 7, nb ? '#111' : '#6d3423', '#111111', 2)).join('') + D('M-26 -214Q0 -204 26 -216', 4);
      g += K.p('M-13 -236C-22 -206 22 -206 13 -236', 'none', K.o(11)) + K.p('M-13 -236C-22 -206 22 -206 13 -236', 'none', K.o(5, '', nb ? '#ffffff' : OR));
      g += F('M-30 -362C-20 -384 -6 -372 0 -386C6 -372 22 -384 30 -362C22 -346 12 -354 0 -340C-12 -354 -22 -346 -30 -362Z', nb ? '#999' : '#6d3423', '#999999');
      g += F('M-60 -318H-8V-300C-10 -276 -52 -274 -56 -300ZM60 -318H8V-300C10 -276 52 -274 56 -300Z', nb ? '#333' : '#1b2342', '#333333') + D('M-8 -312H8', 5) + C(K.p('M-48 -311l14 0l-12 16ZM20 -311l14 0l-12 16Z', '#ffffff', `${RIEN} opacity=".5"`));
      g += K.p('M66 -300q12 6 6 14q12 6 4 14q12 6 2 14q10 7 -2 15q8 8 -8 18', 'none', K.o(3.4));
      g += F('M0 -178C-10 -192 -34 -200 -40 -188C-44 -176 -42 -164 -36 -158C-22 -154 -8 -164 0 -172C8 -164 22 -154 36 -158C42 -164 44 -176 40 -188C34 -200 10 -192 0 -178Z', c('prune')) + Fr(0, -175, 9, c('prune'), '#bbbbbb');
      // Les bras croisés.
      g += F('M-168 6C-176 -40 -160 -84 -136 -92C-90 -92 -20 -76 34 -62C52 -56 52 -22 32 -18C-30 -14 -110 2 -168 6Z', S) + F('M30 -64C48 -72 74 -70 78 -52C80 -34 58 -22 32 -18C44 -28 44 -54 30 -64Z', P) + F('M168 6C176 -40 160 -84 136 -92C96 -80 40 -56 -6 -34C-20 -24 -14 6 6 8C60 10 130 12 168 6Z', S) + F('M-4 -36C-28 -46 -56 -36 -58 -16C-58 2 -28 12 4 8C-12 0 -16 -24 -4 -36Z', P) + D('M150 -70q8 24 4 48M-150 -66q-8 20 -5 44', 3);
      return K.g(x, y, g, 1.02); } },
  etapes: ['On teste d’abord « plus petit que 4 ». Si c’est faux, on passe au « sinon », et l’on teste « plus grand que 6 ».', '4 pattes : 4 n’est pas plus petit que 4, ni plus grand que 6, donc Valse (V). 8 pattes : Rock (E). 0 patte : Tango (R). 6 pattes : 6 n’est pas plus grand que 6, donc Valse (R). 2 pattes : Tango (O). 30 pattes : Rock (U). Le mot : VERROU.'] };
