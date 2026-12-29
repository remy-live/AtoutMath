// LES MORCEAUX QUI BOUGENT — un foulard carré découpé en quatre morceaux ; neuf créations cousues avec des morceaux des trois mêmes formes. On garde celles qui ont la même aire que le foulard : un rectangle vaut deux carrés, deux triangles valent un carré.
// Les pièges : quatre morceaux comme le foulard, mais pas la même aire (la maison, la botte, le bonbon) ; cinq morceaux et pourtant la même aire (le papillon, le chat) ; la plus longue des créations, qui paraît plus grande.
// Unicité : verifier() relit l'aire de chaque création sur les sommets DESSINÉS, exige que les morceaux ne se chevauchent pas et se touchent par un côté. Une faute (une création en trop ou en moins) ne donne aucun autre mot de cinq lettres.
import { RIEN, aire, crayon, enseigne, exige, suite, trace } from '../outils-6-12.mjs';
/** Un morceau en unités : R, le rectangle couché ; V, le même debout ; Q, le carré ; T, le triangle, avec le coin de son angle droit. */
const P4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], sommets = ([t, x, y, c]) => t === 'R' ? P4(x, y, 2, 1) : t === 'V' ? P4(x, y, 1, 2) : t === 'Q' ? P4(x, y, 1, 1) : P4(x, y, 1, 1).filter((_, i) => i !== (['hg', 'hd', 'bd', 'bg'].indexOf(c) + 2) % 4);
const FOULARD = [['R', 0, 0], ['Q', 0, 1], ['T', 1, 1, 'hg'], ['T', 1, 1, 'bd']];
const CREATIONS = [['J', 'le bateau', [['T', 0, 1, 'hd'], ['R', 1, 1], ['T', 3, 1, 'hg'], ['Q', 1, 0]]], ['I', 'la maison', [['T', 0, 0, 'bd'], ['T', 1, 0, 'bg'], ['R', 0, 1], ['R', 0, 2]]], ['U', 'le papillon', [['T', 0, 0, 'hd'], ['T', 0, 1, 'bd'], ['V', 1, 0], ['T', 2, 0, 'hg'], ['T', 2, 1, 'bg']]],
  ['S', 'la botte', [['V', 0, 0], ['Q', 0, 2], ['Q', 1, 2], ['T', 2, 2, 'bg']]], ['P', 'la chenille', [['T', 0, 0, 'bd'], ['R', 1, 0], ['Q', 3, 0], ['T', 4, 0, 'hg']]], ['A', 'le canard', [['T', 0, 0, 'bd'], ['Q', 1, 0], ['T', 0, 1, 'hd'], ['Q', 1, 1], ['T', 2, 1, 'bg']]],
  ['O', 'la fusée', [['Q', 1, 0], ['V', 1, 1], ['T', 0, 2, 'bd'], ['T', 2, 2, 'bg']]], ['T', 'le bonbon', [['T', 0, 0, 'bd'], ['Q', 1, 0], ['Q', 2, 0], ['T', 3, 0, 'bg']]], ['N', 'le chat', [['T', 0, 0, 'bg'], ['T', 2, 0, 'bd'], ['Q', 0, 1], ['Q', 1, 1], ['Q', 2, 1]]]];
/** L'aire d'un assemblage, en carrés : la somme des lacets ; les demi-carreaux occupés prouvent que rien ne se recouvre, les côtés communs que tout se tient. */
const mesure = (M) => { const S = M.map(sommets), pris = new Set(), cotes = new Map(); M.forEach((m, k) => { for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) { const p = [i / 4 + .11, j / 4 + .17]; if (S[k].every((a, q) => { const b = S[k][(q + 1) % S[k].length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0; })) { exige(!pris.has(i + '|' + j), 'deux morceaux se recouvrent'); pris.add(i + '|' + j); } } S[k].forEach((a, q) => { const b = S[k][(q + 1) % S[k].length], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); suite(n, i => { const e = [0, 1].map(d => [a[0] + (b[0] - a[0]) * (i + d) / n, a[1] + (b[1] - a[1]) * (i + d) / n].join(',')).sort().join(' '); cotes.set(e, [...(cotes.get(e) || []), k]); }); }); });
  const vu = new Set([0]); for (let t = 0; t < 9; t++) for (const L of cotes.values()) if (L.some(k => vu.has(k))) L.forEach(k => vu.add(k)); exige(vu.size === M.length, 'un morceau se détache'); return S.reduce((s, Q) => s + aire(Q), 0); };
export default { nom: 'Les morceaux qui bougent', reponse: 'JUPON', dur: 1, maths: ['comparer des aires par découpage et recollement'], mecanisme: 'garder ce qui a l’aire du foulard', monde: 'la table d’une hérissonne couturière, ses épingles, ses ciseaux et neuf créations', source: '6e, chapitre 12',
  police: 'fredoka', polices: ['chewy'], C: { encre: '#3a2130', rose: '#f8b8b0', rose2: '#f29a95', creme: '#fff8ec', bleu: '#2f6f8f', moutarde: '#f3b33d', menthe: '#a9dcc6', brun: '#9a5f4d', corr: '#c2002f' }, NB: { rose: '#ffffff', rose2: '#ffffff', creme: '#ffffff', bleu: '#dddddd', moutarde: '#ffffff', menthe: '#ffffff', brun: '#dddddd' },
  consigne: 'Quelles créations ont la même aire que le foulard ? Écris leurs lettres, ligne par ligne.',
  pouce: 'Combien de triangles pour faire un carré ? Et combien de carrés pour un rectangle ?',
  verifier: () => { const but = mesure(FOULARD); exige(but === 4, 'le foulard vaut quatre carrés'); return CREATIONS.filter(c => mesure(c[2]) === but).map(c => c[0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, P = crayon(K, 4), T = 'chewy';
    // Le tissu de la table : un rose de corail semé de petites croix ; la règle de bois au bord.
    let s = K.fond(nb ? '#fff' : c('rose')) + P.S(K.fond(K.motif('croix', 64, 64, '<path d="M12 6v12M6 12h12M44 38v12M38 44h12" stroke="#ee8f8a" stroke-width="3" stroke-linecap="round" opacity=".55"/>', 12))) + K.grain(.05, '#7a2a30');
    // Trois tissus : des pois, des rayures, des chevrons. Le motif double la forme, il n'apprend rien de plus.
    const TISSU = { R: K.motif('pois', 24, 24, nb ? '<rect width="24" height="24" fill="#fff"/><circle cx="12" cy="12" r="4" fill="#9a9a9a"/>' : '<rect width="24" height="24" fill="#2f6f8f"/><circle cx="12" cy="12" r="4.4" fill="#fff8ec"/>', 45), Q: K.motif('raies', 18, 18, nb ? '<rect width="18" height="18" fill="#fff"/><path d="M0 0V18" stroke="#8a8a8a" stroke-width="5"/>' : '<rect width="18" height="18" fill="#f3b33d"/><path d="M0 0V18" stroke="#fff1c9" stroke-width="9"/>', 0), T: nb ? '#ececec' : '#ef6f6c' }; TISSU.V = TISSU.R;
    const piece = (m, u) => K.p(trace(sommets(m).map(([x, y]) => [x * u, y * u])), TISSU[m[0]], K.o(4.4));
    // ── Le titre, et le foulard coupé en quatre, les ciseaux dedans. ──
    s += enseigne(K, 66, 104, 'Les morceaux', 100, { F: T, a: 'start', f: c('creme'), bord: '#b03a45', be: 14, ombre: '#8a2c3a', nb: '#111' }) + enseigne(K, 106, 200, 'qui bougent', 100, { F: T, a: 'start', f: c('creme'), bord: '#b03a45', be: 14, ombre: '#8a2c3a', nb: '#111' });
    // Le foulard est dessiné à la MÊME échelle que les créations : plus grand, il n'aurait la même aire qu'aucune d'elles.
    const u = 54, F0 = [768, 176];
    s += P.S(K.r(F0[0] - 52, F0[1] - 88, 226, 254, '#8a2c3a', 16, `${RIEN} opacity=".3"`)) + K.r(F0[0] - 59, F0[1] - 97, 226, 254, nb ? '#fff' : c('creme'), 16, K.o(4.4)) + K.t(F0[0] + 54, F0[1] - 52, 'le foulard', 40, { w: 700 });
    s += K.g(F0[0], F0[1], FOULARD.map(m => piece(m, u)).join(''));
    s += K.g(F0[0] + 168, F0[1] + 68, ciseaux(K, P), .82, -104);
    // ── La consigne, sur le tissu. ──
    s += K.consigne(66, 262, 636, 166, { z: 42, w: 600, lh: 1.15, v: 'center', ls: -.3 });
    // ── Les neuf créations, chacune sur son carton, la lettre sur un bouton. ──
    s += CREATIONS.map(([l, nom, M], i) => { const x = 66 + (i % 3) * 309, y = 446 + ((i / 3) | 0) * 262, w = 300, h = 250, S = M.map(sommets).flat(), L = Math.max(...S.map(p => p[0])), H = Math.max(...S.map(p => p[1])), X = x + (w - L * u) / 2 + (L > 4 ? 0 : 22), Y = y + (h - H * u) / 2 + (L > 4 ? 30 : L > 3 ? 20 : 0), bon = mesure(M) === 4;
      return P.S(K.r(x + 6, y + 8, w, h, '#8a2c3a', 18, `${RIEN} opacity=".25"`)) + K.r(x, y, w, h, nb ? '#fff' : c('creme'), 18, K.o(4)) + P.S(K.r(x + 9, y + 9, w - 18, h - 18, 'none', 12, K.o(2.6, 'stroke-dasharray="11 9"', '#f29a95')))
        + K.g(X, Y, M.map(m => piece(m, u)).join('')) + K.ro(x + 44, y + 44, 33, nb ? '#fff' : c('menthe'), K.o(4)) + K.t(x + 44, y + 46, l, 48, { w: 700 }) + K.corr(bon ? K.ro(x + 44, y + 44, 37, 'none', K.o(9, '', K.ROUGE)) : '') + K.corr(K.t(x + 46, y + h - 34, String(mesure(M)).replace('.', ','), 38, { w: 700, f: bon ? K.ROUGE : nb ? '#777' : '#8c7a80' })); }).join('');
    s += K.corr(K.t(F0[0] + 54, F0[1] + 134, '4 carrés', 36, { w: 700, f: K.ROUGE }));
    // ── La couturière se penche au coin de la table. ──
    s += K.g(868, 1330, herissonne(K, P));
    s += P.F('M-40 1494H1090V1640H-40Z', '#e8a868', '#ffffff', 4.4) + P.S(K.p(suite(56, i => `M${-30 + i * 20} 1494v${i % 5 ? 9 : 16}`).join(''), 'none', K.o(2.4, 'opacity=".6"')));
    s += [0, 1, 2].map(i => epingle(K, P, 80 + i * 40, 1282, i < K.dur ? (nb ? '#111' : '#b03a45') : '#ffffff')).join('');
    return s + K.cases(1348, { x: 380, cote: 108, jeu: 18, z: 82, dessin: (x, y, k) => P.S(K.r(x + 5, y + 7, k, k, '#8a2c3a', 16, `${RIEN} opacity=".35"`)) + K.r(x, y, k, k, '#ffffff', 16, K.o(4.6)) + K.p(`M${x + 12} ${y + 24}V${y + 12}H${x + 24}M${x + k - 24} ${y + 12}H${x + k - 12}V${y + 24}`, 'none', K.o(2.6, '', nb ? '#999' : '#f29a95')) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Je compte tout en carrés : un rectangle vaut 2 carrés, et deux triangles valent 1 carré. Le foulard : 2 + 1 + 1 = 4 carrés.', 'Même aire : le bateau J, le papillon U, la longue bande P, la fusée O et le chat N. Aucun morceau perdu, aucun ajouté : l’aire ne change pas.', 'La maison I vaut 5 carrés, la botte S 4,5, le canard A 3,5 et le bonbon T 3.', 'Avec un foulard, on peut donc coudre un JUPON.'] };
/** Une épingle à tête ronde, plantée de biais. */
function epingle(K, P, x, y, f) { return K.p(`M${x} ${y}L${x + 14} ${y + 44}`, 'none', K.o(4.4)) + K.ro(x, y, 13, f, K.o(3.8)); }
/** De grands ciseaux ouverts, la pointe vers la droite. */
function ciseaux(K, P) { const nb = K.nb, lame = '#d9e3e8', m = '#b03a45'; return P.F('M-10 -6L118 -34Q104 -8 8 12Z', lame, '#ffffff', 4) + P.F('M-10 6L118 34Q104 8 8 -12Z', lame, '#ffffff', 4) + [-1, 1].map(g => K.p(`M-14 ${g * 4}L-50 ${g * 24}`, 'none', K.o(17)) + K.p(`M-14 ${g * 4}L-50 ${g * 24}`, 'none', K.o(9, '', nb ? '#fff' : m)) + K.ov(-80, g * 34, 34, 24, 'none', K.o(17)) + K.ov(-80, g * 34, 34, 24, 'none', K.o(9, '', nb ? '#fff' : m))).join('') + P.Fr(4, 0, 7, '#f3b33d', '#fff', 3.4); }
/** La hérissonne : des épingles à têtes de couleur dans ses piquants, un mètre ruban au cou, une aiguille à la main. (0, 0) : le milieu de sa poitrine. */
function herissonne(K, P) { const nb = K.nb, E = K.encre, B = '#9a5f4d', cr = '#ffe9cf', pic = (R, r, n, a0) => 'M' + suite(n, i => { const a = (a0 + i * 360 / n) * Math.PI / 180, b = a + Math.PI / n; return `${K.n1(R * Math.cos(a))} ${K.n1(R * 1.02 * Math.sin(a))}L${K.n1(r * Math.cos(b))} ${K.n1(r * 1.02 * Math.sin(b))}`; }).join('L') + 'Z';
  let s = '';
  s += [[-64, '#2f6f8f', 142], [-104, '#f3b33d', 146], [-32, '#ef6f6c', 138], [-140, '#a9dcc6', 142]].map(([a, f, l]) => { const t = a * Math.PI / 180; return K.p(`M0 -20L${K.n1(l * Math.cos(t))} ${K.n1(l * Math.sin(t) - 20)}`, 'none', K.o(4)) + K.ro(l * Math.cos(t), l * Math.sin(t) - 20, 12, nb ? '#fff' : f, K.o(3.6)); }).join('');
  s += K.g(0, -14, P.F(pic(122, 92, 22, 4), B, '#cfcfcf', 4.4) + P.S(K.p(pic(98, 76, 18, 0), '#7c4738', RIEN)));
  // Le corps en tablier, le visage en cœur.
  s += P.F('M-62 176C-74 90 -56 34 0 34S74 90 62 176Z', cr, '#ffffff', 4) + P.F('M-44 176C-50 110 -40 72 0 72S50 110 44 176Z', '#2f6f8f', '#e2e2e2', 3.8) + P.F('M-22 112H22V146Q0 156 -22 146Z', '#f3b33d', '#ffffff', 3.4);
  s += [-1, 1].map(g => P.Fr(g * 62, -72, 20, B, '#cfcfcf', 4) + P.Ar(g * 62, -70, 10, '#f29a95', '#ffffff', 'opacity=".9"')).join('') + P.F('M0 -62C-22 -88 -76 -74 -78 -24C-79 22 -36 54 0 54S79 22 78 -24C76 -74 22 -88 0 -62Z', cr, '#ffffff', 4);
  s += [-31, 31].map(x => P.oeil(x, -18, 13, -.5, .5)).join('') + P.S([-52, 52].map(x => K.ov(x, 12, 12, 8, '#f8a9a0', RIEN)).join('')) + P.Fv(0, 6, 11, 8.5, E, '#111111', 2) + K.p('M0 14V22M-16 26Q-8 34 0 24Q8 34 16 26', 'none', K.o(3.8)) + K.p('M-44 -38q12 -9 24 -3M44 -38q-12 -9 -24 -3', 'none', K.o(3.6));
  // Le mètre ruban, et les deux pattes : l'une tient une aiguille enfilée, l'autre le numéro.
  s += K.p('M-46 46C-44 72 -30 84 -26 112M46 46C44 76 34 92 38 126', 'none', K.o(17)) + K.p('M-46 46C-44 72 -30 84 -26 112M46 46C44 76 34 92 38 126', 'none', K.o(10, '', nb ? '#fff' : '#ffd86b')) + K.p('M-46 54l8 -3M-41 68l8 -4M-34 82l8 -5M-28 96l8 -3M42 60l8 2M39 76l8 3M35 92l8 2M33 108l8 0', 'none', K.o(2.4));
  s += K.p('M-150 -66L-104 70', 'none', K.o(7)) + K.p('M-150 -66L-104 70', 'none', K.o(3, '', nb ? '#fff' : '#d9e3e8')) + K.p('M-149 -62C-176 -30 -150 -6 -168 26S-150 70 -172 96', 'none', K.o(4, '', nb ? '#777' : '#ef6f6c'));
  s += P.T('M-58 92C-82 98 -98 84 -114 64', 18, cr, '#ffffff', 4) + P.Fr(-117, 60, 14, cr, '#ffffff', 4) + P.T('M58 92C74 104 74 118 60 128', 18, cr, '#ffffff', 4);
  return s + K.g(46, 122, K.ro(0, 0, 41, '#ffffff', K.o(4.4)) + K.ro(0, 0, 33, 'none', K.o(2.4, 'stroke-dasharray="7 6"', nb ? '#999' : '#f29a95')) + K.t(0, 2, K.n, 36, { w: 700 })); }
