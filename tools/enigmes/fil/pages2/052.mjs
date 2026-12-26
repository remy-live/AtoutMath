// DES TÉMOINS ÉTOURDIS — trois vols, huit portraits, quatre témoins par vol ; chacun cite trois détails, et UN SEUL est vrai. Le piège : garder un portrait qui a deux détails justes sur trois.
// La fausse lecture « au moins un détail vrai » laisse quatre à six portraits par vol : la règle dit bien que les deux autres sont faux. verifier() essaie les huit portraits, vol par vol, et vérifie que
// chaque témoin sert : sans lui, deux portraits au moins resteraient. Les syllabes font aussi MARMITE et CUISINE, avec les mêmes longueurs : le mot ne se devine pas.
import { coiffe, perso } from '../outils-E.mjs';
// Les détails : H haut-de-forme, C casquette, B bonnet, L lunettes, M moustache, N nœud papillon, E écharpe. Le reste du visage ne se dit pas.
const SUSPECTS = [['SE', 'HE', { t: 'boucles', f: 'J', r: 1 }], ['CUI', 'BLN', { t: 'long', f: 'N' }], ['MI', 'HL', { t: 'couettes', f: 'P', n: 'pointu' }], ['MAR', 'HMN', { t: 'cotes', f: 'N', n: 'long' }],
  ['TE', 'CLE', { t: 'tresses', f: 'N', d: 'plat' }], ['CHE', 'BM', { t: 'cotes', f: 'W', n: 'rond' }], ['NE', 'HLN', { t: 'cotes', f: 'J', n: 'long', d: 'coin' }], ['SI', 'CLME', { t: 'cotes', f: 'W', n: 'rond' }]];
const VOLS = [['gem-stone', ['BNE', 'HLM', 'LME', 'CMN']], ['amphora', ['CLM', 'HME', 'BLN', 'BLM']], ['trophy', ['MNE', 'CLE', 'HMN', 'BLE']]];
const EX = { p: ['', 'BE', { t: 'raie', f: 'N', n: 'long', d: 'coin' }], dits: ['LEM', 'BCN'] };
const vrais = (p, t) => [...t].filter(c => p.includes(c)).length;
const voleurs = () => VOLS.map(([, T], v) => { const ok = (L) => SUSPECTS.filter(([, p]) => L.every(t => vrais(p, t) === 1)), S = ok(T); if (S.length !== 1) throw new Error(`vol ${v + 1} : ${S.length} voleurs`); T.forEach((t, i) => { if (ok(T.filter((_, j) => j !== i)).length < 2) throw new Error(`vol ${v + 1} : le témoin ${t} ne sert à rien`); }); return S[0]; });
const GR = (() => { let a = 0; return ['CHE', 'MI', 'SE'].map(s => { const d = a; a += s.length; return [d, s.length]; }); })(); // la longueur des syllabes, pour les accolades au-dessus des cases
const HABIT = { H: { h: 'haut', hf: 'N' }, C: { h: 'casquette', hf: 'J' }, B: { h: 'bonnet', hf: 'R' }, L: { l: 1 }, M: { m: 1 }, N: { p: 1 }, E: { e: 1 } };
const tete = (K, [, p, o], x, y, k) => perso(K, Object.assign({}, o, ...[...p].map(c => HABIT[c])), x, y, k);
/** Un détail tout seul, dans un carré de 44 : le même dessin que sur les portraits. */
const detail = (K, c, x, y, k = 1) => K.g(x, y, c === 'H' ? coiffe(K, 'haut', 'N', 0, 25, .56) : c === 'C' ? coiffe(K, 'casquette', 'J', -5, 21, .6) : c === 'B' ? coiffe(K, 'bonnet', 'R', 0, 23, .58)
  : c === 'L' ? [-11, 11].map(u => K.ro(u, 1, 9, '#fff', K.o(3))).join('') + K.p('M-2.500 -1Q0 -4 2.500 -1M-19 -2L-24 -6M19 -2L24 -6', 'none', K.o(2.8))
  : c === 'M' ? K.g(0, -13, K.p('M0 13C-6 8 -16 10 -20 16C-23 20 -28 18 -28 14C-32 24 -20 28 -12 25C-6 24 -2 21 0 17C2 21 6 24 12 25C20 28 32 24 28 14C28 18 23 20 20 16C16 10 6 8 0 13Z', K.encre, K.o(1.4)), .74)
  : c === 'N' ? K.p('M0 0L-20 -12V12ZM0 0L20 -12V12Z', K.c('rouge'), K.o(2.8)) + K.ro(0, 0, 5, '#fff', K.o(2.6))
  : K.g(0, -33, K.p('M-24 26Q0 38 24 26L27 38Q0 51 -27 38Z', K.c('rouge'), K.o(2.8)) + K.p('M8 41L11 58H23L18 39', K.c('rouge'), K.o(2.8)), .8), k);
export default { nom: 'Des témoins étourdis', reponse: 'CHEMISE', dur: 4, maths: ['logique'], mecanisme: 'une seule chose vraie par témoin', h: 590, source: 'nouveau',
  intro: 'Trois vols, trois voleurs. Chaque témoin cite trois détails du voleur, mais un seul est vrai : les deux autres sont faux !',
  pouce: 'Essaie chaque portrait : chaque témoin du vol doit avoir juste une fois, jamais deux.',
  verifier: () => voleurs().map(s => s[0]).join(''),
  marque: (K, i) => { const g = GR.findIndex(([d]) => d === i); return g < 0 ? '' : K.g((GR[g][1] - 1) * 37, 0, K.p(`M${-(GR[g][1] - 1) * 37 - 27} 19v-8H${(GR[g][1] - 1) * 37 + 27}v8`, 'none', K.o(3)) + K.ro(0, 5, 14, '#fff', 'stroke="none"') + K.t(0, 5, g + 1, 25, { w: 800, f: K.nb ? '#111' : '#e8503b' })); },
  image: (K) => { const o = K.o(3.8); return K.p('M-18 -36L-42 -22L-46 24L-30 26L-28 -2V42H28V-2L30 26L46 24L42 -22L18 -36Q0 -22 -18 -36Z', '#fff', o) + K.p('M0 -24V42', 'none', K.o(2.8)) + K.p('M-18 -38L-22 -22L-8 -12L0 -26L8 -12L22 -22L18 -38Q0 -28 -18 -38Z', K.c('rouge'), o) + [-6, 10, 26].map(y => K.ro(6, y, 2.6, K.encre, '')).join('') + K.p('M-22 6h13v12h-13Z', K.c('jaune'), K.o(2.6)); },
  decor: (K) => { const o = K.o(4), R = K.c('rouge'); // la loupe, et l'empreinte
    return K.ro(-20, -128, 112, K.c('paille'), 'stroke="none"') + K.p('M52 -66L64 -78L120 -22Q126 -10 118 -4Q108 0 100 -8L44 -62Z', R, o) + K.hach([[70, -56], [82, -62], [116, -22], [104, -18]], 4, 1.5) + K.ro(-20, -130, 88, '#fff', o) + K.ro(-20, -130, 76, '#fff', o)
      + K.g(-20, -130, [10, 22, 34, 46].map((r, i) => K.p(`M${-r} ${r * .9 + 4}C${-r - 3} ${-r * .3} ${-r * .8} ${-r * 1.25} 0 ${-r * 1.3}C${r * .8} ${-r * 1.25} ${r + 3} ${-r * .3} ${r - (i % 2 ? 7 : 0)} ${r * .9 + (i % 2 ? 12 : 4)}`, 'none', K.o(4.4))).join('') + K.p('M0 -2V30M-12 40Q-10 52 -12 58M12 38Q14 48 10 58', 'none', K.o(4.4)), .98) + K.p('M-74 -168Q-62 -190 -38 -196', 'none', `stroke="${K.nb ? '#111' : K.c('jaune')}" stroke-width="6" stroke-linecap="round"`); },
  dessin: (K) => { const S = K.sol ? voleurs() : [], RG = K.nb ? '#111' : '#e8503b'; let s = '';
    const signe = (ok, x, y) => K.ro(x, y, 10.5, ok ? K.c('jaune') : '#fff', K.o(2.4)) + K.p(ok ? `M${x - 5} ${y}l4 4.500l6 -8.500` : `M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8`, 'none', K.o(3));
    /** Ce que dit un témoin : une bulle, trois détails. q : le côté de la pointe. voir : le portrait qui sert à cocher, ou rien. */
    const bulle = (t, x, y, w, h, q, voir) => K.p(`M${x + 11} ${y}H${x + w - 11}Q${x + w} ${y} ${x + w} ${y + 11}` + (q > 0 ? `V${y + h * .36}L${x + w + 13} ${y + h * .56}L${x + w} ${y + h * .68}` : '') + `V${y + h - 11}Q${x + w} ${y + h} ${x + w - 11} ${y + h}H${x + 11}Q${x} ${y + h} ${x} ${y + h - 11}` + (q < 0 ? `V${y + h * .68}L${x - 13} ${y + h * .56}L${x} ${y + h * .36}` : '') + `V${y + 11}Q${x} ${y} ${x + 11} ${y}Z`, '#fff', K.o(3))
      + [1, 2].map(i => K.li(x + w * i / 3, y + 9, x + w * i / 3, y + h - 9, 1.5)).join('') + [...t].map((c, i) => { const X = x + w * (i + .5) / 3; return detail(K, c, X, y + (voir ? 23 : h / 2), voir ? .92 : .92) + (voir ? signe(voir.includes(c), X, y + h - 14) : ''); }).join('');
    // l'exemple : un visage, deux témoins, une coche chacun
    s += K.exemple(0, 6, 640, 104, tete(K, EX.p, 320, 55, .74) + bulle(EX.dits[0], 56, 14, 186, 74, 1, EX.p[1]) + bulle(EX.dits[1], 398, 14, 186, 74, -1, EX.p[1]));
    // les huit portraits
    SUSPECTS.forEach((p, i) => { const x = (i % 4) * 162.7, y = 118 + ((i / 4) | 0) * 119, k = S.indexOf(p); s += K.r(x, y, 152, 112, '#fff', 10, K.o(3.2)) + K.g(x + 91, y + 57.5, tete(K, p, 0, 0, .77)) + K.p(`M${x} ${y + 36}V${y + 10}q0 -10 10 -10H${x + (p[0].length > 2 ? 64 : 44)}V${y + 28}q0 8 -8 8Z`, K.c('jaune'), K.o(2.8)) + K.t(x + (p[0].length > 2 ? 32 : 22), y + 19, p[0], 25, { w: 800 })
      + (k >= 0 ? K.r(x, y, 152, 112, 'none', 10, K.rouge) + K.t(x + 22, y + 84, k + 1, 40, { w: 800, f: K.ROUGE }) : ''); });
    // les trois vols : l'objet volé, quatre témoins
    VOLS.forEach(([ob, T], v) => { const x = v * 218, y = 368; s += K.p(`M${x} ${y + 26}V${y + 2}Q${x} ${y - 6} ${x + 8} ${y - 6}H${x + 84}L${x + 100} ${y + 26}H${x + 196}Q${x + 204} ${y + 26} ${x + 204} ${y + 34}V${y + 214}Q${x + 204} ${y + 222} ${x + 196} ${y + 222}H${x + 8}Q${x} ${y + 222} ${x} ${y + 214}Z`, K.c('paille'), K.o(3.2)) + K.t(x + 24, y + 13, v + 1, 30, { w: 800, f: RG }) + K.ico(ob, x + 62, y + 12, 31);
      T.forEach((t, i) => { const Y = y + 33 + i * 46.7; s += bulle(t, x + 22, Y, 172, 42, -1); if (K.sol) [...t].forEach((c, j) => { if (S[v][1].includes(c)) s += K.ro(x + 22 + 172 * (j + .5) / 3, Y + 21, 25, 'none', `stroke="${K.ROUGE}" stroke-width="4"`); }); }); });
    return s; },
  etapes: ['Pour chaque vol, on essaie les portraits un par un, et l’on compte les détails justes de chaque témoin : il en faut exactement un. Zéro ou deux, et le portrait est barré.', (() => { const V = voleurs(); return `Il ne reste qu’un portrait par vol : ${V[0][0]} pour le premier, ${V[1][0]} pour le deuxième, ${V[2][0]} pour le troisième.`; })(), 'Les syllabes, dans l’ordre des vols, font CHEMISE.'] };
