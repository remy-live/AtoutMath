// L'INTRUS DU GRENIER — six étagères de brocante, quatre objets chacune ; trois vont ensemble (ils roulent, ils volent, ils jouent, ils coiffent, ils éclairent, ils coupent), le quatrième non. Sa lettre compte.
// Le piège : l'intrus ressemble aux autres de loin (la raquette a des cordes comme la guitare, la loupe a le manche de la lampe). Sur la dernière étagère, un marteau laissait défendre « trois outils et un couteau de cuisine » : c'est maintenant un ours en peluche.
// Unicité : FAMILLES dit, pour chaque objet dessiné, tout ce qu'il sait faire ; verifier() cherche les qualités partagées par exactement trois objets d'une étagère et exige qu'elles désignent toujours le même intrus.
import { aplats, doux } from '../outils-4B.mjs';
const RANGS = [
  [['bicycle', 'L'], ['kick-scooter', 'A'], ['sled', 'P'], ['skateboard', 'M']],
  [['sailboat', 'O'], ['airplane', 'E'], ['helicopter', 'R'], ['rocket', 'T']],
  [['trumpet', 'I'], ['guitar', 'S'], ['accordion', 'N'], ['tennis', 'U']],
  [['top-hat', 'C'], ['hiking-boot', 'P'], ['billed-cap', 'O'], ['rescue-workers-helmet', 'D']],
  [['candle', 'A'], ['flashlight', 'T'], ['magnifying-glass-tilted-left', 'E'], ['light-bulb', 'V']],
  [['teddy-bear', 'E'], ['scissors', 'G'], ['carpentry-saw', 'U'], ['kitchen-knife', 'R']]];
const FAMILLES = { roues: ['bicycle', 'kick-scooter', 'skateboard'], vole: ['airplane', 'helicopter', 'rocket'], musique: ['trumpet', 'guitar', 'accordion'], tête: ['top-hat', 'billed-cap', 'rescue-workers-helmet'], éclaire: ['candle', 'flashlight', 'light-bulb'], coupe: ['scissors', 'carpentry-saw', 'kitchen-knife'],
  moteur: ['airplane', 'helicopter', 'rocket'], cordes: ['guitar', 'tennis'], électrique: ['flashlight', 'light-bulb'], tissu: ['top-hat', 'billed-cap'] };
const intrus = (L) => { const S = new Set(Object.values(FAMILLES).flatMap(f => { const d = L.filter(([o]) => f.includes(o)); return d.length === 3 ? [L.find(q => !d.includes(q))] : []; })); if (S.size !== 1) throw new Error(S.size + ' intrus sur une étagère'); return [...S][0]; };
export default { nom: 'L’intrus du grenier', reponse: 'POUPEE', dur: 1, maths: ['classer', 'trouver un point commun'], mecanisme: 'trois ensemble, un de trop', monde: 'une brocante du dimanche, objets étiquetés à la ficelle', source: 'classe 15',
  police: 'josefin-sans', polices: ['ultra'], C: { encre: '#1f2a52', ocre: '#f5b83d', ocre2: '#e9a21f', creme: '#fff6df', paille: '#ffe6ab', rouille: '#dc5530', petrole: '#1f8a8c', corr: '#d3124f' }, NB: { ocre: '#ffffff', ocre2: '#e8e8e8', creme: '#ffffff', paille: '#ffffff', rouille: '#cfcfcf', petrole: '#bbbbbb' },
  consigne: 'Sur chaque étagère, trois objets vont bien ensemble. Écris la lettre de celui qui est de trop.', pouce: 'Demande-toi ce que font les objets : ils roulent ? Ils volent ? Ils coupent ?',
  verifier: () => RANGS.map(L => intrus(L)[1]).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('rouille'), K.o(3.6)) + K.t(0, 3, i + 1, 38, { w: 700, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'ultra', n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4, nb: 3.6 }), sans = 'stroke="none"', RO = c('rouille'), PE = c('petrole'), CR = c('creme');
    let s = K.fond(c('ocre'));
    // Le dimanche matin : un grand soleil en rayons, et des fanions d'un bord à l'autre.
    s += D(K.suite(20, i => K.p('M0 0L-70 -1700H70Z', '#f9c95c', 'stroke="none" opacity=".75"').replace('<path', `<path transform="translate(140 1330) rotate(${i * 18})"`)).join(''));
    // ── L'enseigne, tout du long. ──
    s += Q(118, -30, 12, 1040, '#8c4a21', 0, '#ddd') + D(K.p(doux([[64, 66], [200, 66], [200, 926], [64, 926]], 24), '#c9821a', 'stroke="none" opacity=".6"'));
    s += F(doux([[54, 52], [194, 52], [194, 912], [54, 912]], 22), '#1f2a52', '#ffffff', 5) + K.p(doux([[66, 64], [182, 64], [182, 900], [66, 900]], 12), 'none', K.o(3.4, '', nb ? '#111' : '#ffcf66'));
    // L'outil mesure la boîte de la police, bien plus large que ses capitales : l'encre du titre, elle, va de 74 à 174.
    s += K.decor(K.g(124, 482, K.t(0, 3, 'L’INTRUS', 139, { F: G, f: nb ? '#fff' : '#ffcf66', q: nb ? 'stroke="#111" stroke-width="4"' : '' }), 1, -90));
    s += F(doux([[56, 932], [194, 932], [194, 1034], [56, 1034]], 14), CR, '#ffffff', 4.4) + K.t(126, 962, 'du', 37, { w: 700 }) + K.t(126, 1001, 'grenier', 37, { w: 700, ls: -1.2 });
    s += K.ro(86, 1080, 29, nb ? '#fff' : RO, K.o(4.4)) + K.t(86, 1083, K.n, 38, { w: 700, f: nb ? '#111' : '#fff' });
    // La difficulté : trois toupies.
    s += K.points(131, 1080, { pas: 26, signe: (x, y, p) => K.p(`M${x} ${y - 20}V${y - 11}M${x - 10} ${y - 8}Q${x} ${y - 15} ${x + 10} ${y - 8}Q${x + 9} ${y + 6} ${x} ${y + 18}Q${x - 9} ${y + 6} ${x - 10} ${y - 8}Z`, p ? (nb ? '#111' : RO) : nb ? '#fff' : CR, K.o(3)) });
    // ── La consigne : une étiquette géante. ──
    s += D(K.p('M258 56H988V216H258L214 176V96Z', '#c9821a', 'stroke="none" opacity=".6" transform="translate(6 9)"')) + F('M258 50H980Q988 50 988 58V208Q988 216 980 216H258L214 174V92Z', CR, '#ffffff', 4.4) + K.ro(246, 133, 12, nb ? '#fff' : c('ocre'), K.o(4)) + L('M246 133C226 120 214 90 192 86M246 133C222 134 210 112 186 118', 4, '#8c4a21', '#777');
    s += K.consigne(272, 54, 706, 160, { z: 42, w: 600, lh: 1.14, a: 'center', v: 'center' });
    // Où la ficelle se noue, sur l'objet même ; mesuré depuis son centre, dans une boîte de 118.
    const NOEUD = { bicycle: [-14, 26], 'kick-scooter': [-10, 38], sled: [-22, 18], skateboard: [-22, 26], sailboat: [-24, 32], airplane: [-12, 18], helicopter: [-16, 26], rocket: [-14, 26], trumpet: [-22, 24], guitar: [-20, 34], accordion: [-22, 34], tennis: [-14, 28], 'top-hat': [-10, 6], 'hiking-boot': [-24, 30], 'billed-cap': [-12, 14], 'rescue-workers-helmet': [-24, 12], candle: [-14, 36], flashlight: [4, 14], 'magnifying-glass-tilted-left': [-14, 16], 'light-bulb': [-8, 34], 'teddy-bear': [-22, 32], scissors: [-20, 28], 'carpentry-saw': [6, 16], 'kitchen-knife': [4, 14] };
    // ── Le meuble : six étagères, un numéro sur chacune ; les étiquettes pendent au bord de la planche, juste sous leur objet. ──
    const X0 = 206, L0 = 786, Y0 = 238, P = 171, NI = 116, teintes = nb ? null : ['#1f2a52', '#dc5530', '#1f8a8c', '#f5b83d', '#ffe6ab', '#fffdf6'];
    s += D(K.r(X0 + 12, Y0 + 14, L0, 6 * P + 14, '#c9821a', 14, 'stroke="none" opacity=".6"')) + Q(X0, Y0 - 6, L0, 6 * P + 14, '#8c4a21', 14, '#dddddd', 4.4) + F(`M${X0 - 14} ${Y0 - 8}H${X0 + L0 + 6}V${Y0 + 8}H${X0 - 14}Z`, '#a85c2b', '#fff');
    s += RANGS.map((L4, r) => { const y = Y0 + 10 + r * P, bon = intrus(L4); let t = Q(X0 + 14, y, L0 - 28, NI, r % 2 ? '#fff0cb' : CR, 4, '#ffffff', 3.4) + D(K.p(`M${X0 + 16} ${y + 2}h${L0 - 32}v10h${-(L0 - 32)}Z`, '#1f2a52', 'stroke="none" opacity=".13"'));
      t += L4.map(([d, l], i) => { const x = 338 + i * 186, z = 118, gy = y + NI - z / 2 + 5, [nx, ny] = NOEUD[d], ty = y + NI + 26, hx = x - 36; return D(K.ov(x, y + NI - 4, 54, 6, '#1f2a52', 'stroke="none" opacity=".22"')) + K.ico(d, x, gy, z, { teintes, cerne: nb ? '#111' : E, ce: 3.2 })
        // L'étiquette : un carton pointu, sa ficelle passe dans l'œillet et fait le tour de l'objet.
        + K.p(`M${x - 58} ${ty}L${x - 38} ${ty - 24}H${x + 42}Q${x + 46} ${ty - 24} ${x + 46} ${ty - 20}V${ty + 20}Q${x + 46} ${ty + 24} ${x + 42} ${ty + 24}H${x - 38}Z`, '#fff', K.o(3.4)) + K.ro(hx, ty, 5, nb ? '#fff' : c('ocre'), K.o(2.4)) + K.t(x + 8, ty + 3, l, 49, { w: 700 })
        + L(`M${hx} ${ty}C${hx - 12} ${ty - 22} ${n1((hx + x + nx) / 2 - 14)} ${n1((ty + gy + ny) / 2)} ${x + nx} ${n1(gy + ny)}`, 4, '#1f2a52', '#111111') + K.ro(x + nx, gy + ny, 4.4, E, sans) + (l === bon[1] && d === bon[0] ? K.corr(K.r(x - 72, y + 4, 144, P - 12, 'none', 18, K.o(8, '', K.ROUGE))) : ''); }).join('');
      return t + K.ro(X0 + 18, y + 26, 25, nb ? '#fff' : RO, K.o(3.6)) + K.t(X0 + 18, y + 29, r + 1, 38, { w: 700, f: nb ? '#111' : '#fff' }); }).join('');
    // ── Le brocanteur, qui dort sur sa chaise longue. ──
    s += K.g(122, 1306, brocanteur(K, { F, R, V, Q, T, L, D }));
    // ── Le bas : des caisses de bois. ──
    s += Q(-30, 1296, 1110, 336, nb ? '#fff' : '#f0a92b', 0, '#ffffff', 4) + D(K.r(-30, 1296, 1110, 10, '#ffd274', 0, sans));
    return s + K.cases(1364, { cote: 106, jeu: 45, z: 80, marque: 39, dessin: (x, y, k) => K.r(x - 11, y - 11, k + 22, k + 22, nb ? '#e2e2e2' : '#a85c2b', 6, K.o(4)) + K.r(x, y, k, k, '#fff', 3, K.o(3.6)) }) + K.pied({ z: 21, w: 600 }); },
  etapes: ['La luge n’a pas de roues, le voilier ne vole pas, la raquette ne joue pas de musique, la chaussure ne se met pas sur la tête, la loupe n’éclaire pas et l’ours en peluche ne coupe rien du tout.', 'Tout au fond d’un carton, une vieille poupée dit merci.'] };
/** Le vieux rat brocanteur, chapeau de paille sur les yeux ; le bas de sa chaise en (0, 0). */
function brocanteur(K, { F, R, V, Q, T, L, D }) { const E = K.encre, nb = K.nb, sans = 'stroke="none"', PO = '#b9a58c', PA = '#ffe08a';
  return D(K.ov(0, 2, 84, 9, '#1f2a52', 'stroke="none" opacity=".25"')) + T('M40 -22C78 -14 80 -46 66 -60', 7, '#e8a08c', '#ddd') + Q(-60, -50, 120, 50, '#a85c2b', 4, '#ffffff', 4) + L('M-60 -26H60M-20 -50V-26M22 -26V0', 3.2)
    + F('M-46 -48C-54 -104 -32 -122 0 -122C32 -122 54 -104 46 -48Z', '#1f8a8c', '#dddddd') + F('M-13 -122L0 -92L13 -122Z', '#ffffff') + F('M-52 -4V-20Q-52 -30 -40 -30H-24V-50H-6V-4ZM52 -4V-20Q52 -30 40 -30H24V-50H6V-4Z', '#1f2a52', '#ffffff')
    + R(-38, -152, 17, PO) + R(38, -152, 17, PO) + D(K.ro(-38, -152, 8, '#e8a08c', sans) + K.ro(38, -152, 8, '#e8a08c', sans)) + F('M-36 -140C-36 -172 36 -172 36 -140C36 -118 18 -104 0 -104C-18 -104 -36 -118 -36 -140Z', PO) + V(0, -118, 17, 12, '#fff6df') + V(0, -126, 7, 5, E, '#111') + L('M-7 -112Q0 -107 7 -112', 3.2) + L('M-20 -120L-44 -124M-20 -114L-42 -110M20 -120L44 -124M20 -114L42 -110', 2.6)
    + V(0, -148, 58, 13, PA, '#ffffff') + F('M-30 -152C-32 -190 -14 -188 0 -184C14 -188 32 -190 30 -152Q0 -142 -30 -152Z', PA) + F('M-31 -160Q0 -150 31 -160V-150Q0 -140 -31 -150Z', '#dc5530', '#777')
    + T('M-40 -92C-48 -68 -30 -62 -6 -68M40 -92C48 -68 28 -60 4 -62', 13, '#1f8a8c', '#dddddd') + R(0, -65, 10, PO) + R(-9, -69, 9, PO); }
