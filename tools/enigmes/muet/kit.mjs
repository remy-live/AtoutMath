// CENT ÉNIGMES MUETTES, AU TRAIT — tout se comprend dans le dessin ; un seul style, bleu nuit sur blanc, deux accents : corail et jaune.
//
// RÉMY, 25 décembre, avec l'image du style 5 : « peux tu me faire 100 énigmes avec toutes les idées que tu as pu utiliser en muet dans le style que
// je t'envoie ». Muet veut dire ce qu'il avait demandé la veille : « il n'y a pas de texte, juste une phrase d'introduction et on cherche ».
//
// UNE PAGE mesure 1050 × 1575 (15,24 × 22,86 cm). Le dessin vit dans 640 × h (h ≤ 590), avec la trousse K des « Huit clés » (huit/kit.mjs).
import { readdirSync } from 'node:fs'; import { trousse, n1, suite, reponses } from '../huit/kit.mjs'; import { bloc, c, g, ov, p, poly, r } from '../huit/dessins.mjs';
export { n1, suite, alea, melange, nombre, dist } from '../huit/kit.mjs'; const ICI = new URL('.', import.meta.url).pathname;
export const W = 1050, H = 1575, F = 'DM Sans', N = '#1b2440', J = '#ffd23f', R = '#ff6b57', PJ = '#fff0b8', PR = '#ffe1db', FOND = '#fffefb';
export const tr = (f, e) => `stroke="${f}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"`;
// Les couleurs par leur nom : presque tout est blanc, c'est le trait qui dessine. Deux accents forts, deux accents pâles, une ombre bleutée.
const C = { rouge: R, jaune: J, orange: PR, rose: PR, paille: PJ, sable: PJ, creme: '#fffdf3', bois: '#ffffff', bois2: PJ, bleu: '#ffffff', cyan: '#ffffff', vert: '#ffffff', violet: '#ffffff', herbe: '#ffffff', ciel: '#ffffff', eau: '#eef1fa', gris: '#e9ecf6', nuit: N, encre: N, blanc: '#ffffff' };
const HABIT = { C, trait: 1, corr: '#e0442f' };
/** Un petit dessin Fluent Emoji passé au trait : les rouges deviennent corail, les jaunes jaunes, les bruns très foncés bleu nuit, tout le reste blanc. */
const teinte = (h) => { h = h.slice(1); if (h.length === 3) h = [...h].map(q => q + q).join(''); const [a, b, d] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(a, b, d), m = Math.min(a, b, d), l = (M + m) / 2, s = M === m ? 0 : (M - m) / (1 - Math.abs(2 * l - 1)), t = M === m ? 0 : (M === a ? ((b - d) / (M - m) + 6) % 6 : M === b ? (d - a) / (M - m) + 2 : (a - b) / (M - m) + 4) * 60;
  if (.3 * a + .59 * b + .11 * d < .22) return N; if (s > .55 && l > .4 && l < .78 && (t < 19 || t > 338)) return R; if (s > .6 && l > .42 && l < .8 && t >= 34 && t <= 58) return J; return '#ffffff'; };
const auTrait = (s, accent) => s.replace(/fill="(#[0-9a-fA-F]{3,6})"( stroke="[^"]*")?/g, (q, h, t) => { const f = teinte(h); return `fill="${accent === false && f !== N ? '#ffffff' : f}"${t || ''}`; });
export const boite = ({ nb = false, sol = false } = {}) => { const K = trousse({ nb, sol, habit: HABIT }), ico = K.ico; K.F = F; K.N = K.encre;
  /** Un petit dessin. o.accent === false : tout blanc (quand une touche de couleur ferait croire à un indice). */
  if (!nb) K.ico = (n, x, y, z = 60, o = {}) => o.ombre ? ico(n, x, y, z, o).replace(/#1c1c1c/g, N) : auTrait(ico(n, x, y, z, { ...o }), o.accent);
  /** Les hachures d'une face à l'ombre : un quadrilatère [haut gauche, haut droit, bas droit, bas gauche], n traits. C'est la signature du style. */
  K.hach = (Q, n = 7, e = 1.6) => K.p(suite(n, i => { const u = (i + 1) / (n + 1), x = (a, b) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], a = x(Q[0], Q[1]), b = x(Q[3], Q[2]); return `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`; }).join(''), 'none', K.o(e));
  /** La tache pâle sous un objet : i pair corail, i impair jaune. */
  K.tache = (x, y, a, i = 0, b = a * .23) => K.ov(x, y, a, b, nb ? '#eeeeee' : i % 2 ? PJ : PR, 'stroke="none"');
  /** Une touffe d'herbe, posée en (x, y). */
  K.touffe = (x, y) => K.p(`M${x} ${y}q-2 -8 -6 -12M${x} ${y}q0 -10 1 -15M${x} ${y}q3 -8 6 -10`, 'none', K.o(1.8));
  /** Le numéro d'un objet : un gros chiffre bleu nuit, sans rond. Au-dessus d'une case : K.mq(i + 1), en corail. */
  K.gros = (x, y, s, z = 40) => K.t(x, y, s, z, { w: 800 }); K.mq = (s, z = 24) => K.t(0, 4, s, z, { w: 800, f: nb ? '#111' : '#e8503b' });
  /** Le tableau du style : trois filets, les nombres légers en haut, les lettres grasses en bas. */
  K.tableau = (x, y, w, A, B, o = {}) => { const n = A.length, k = w / n, h = o.h || 46, z = o.z || 25; return K.p(`M${x} ${y}h${w}M${x} ${y + h}h${w}M${x} ${y + 2 * h}h${w}` + suite(n - 1, i => `M${n1(x + k * (i + 1))} ${y}v${2 * h}`).join(''), 'none', K.o(1.8)) + A.map((s, i) => K.t(x + k * (i + .5), y + h / 2 + 1, s, z, { w: 500 })).join('') + B.map((s, i) => K.t(x + k * (i + .5), y + h * 1.5 + 1, s, z * 1.2, { w: 800 })).join(''); };
  /** L'encadré d'un exemple : un filet fin pointillé, un œil en coin. Il montre un cas déjà résolu ; jamais de mot. */
  K.exemple = (x, y, w, h, s) => K.r(x, y, w, h, nb ? '#fff' : '#fffdf3', 14, K.o(2.2, 'stroke-dasharray="1 7"')) + K.g(x + 4, y + 4, K.ro(0, 0, 17, nb ? '#fff' : J, K.o(2.4)) + K.p('M-10 0Q0 -10 10 0Q0 10 -10 0Z', '#fff', K.o(2)) + K.ro(0, 0, 3.6, K.encre, ''), 1) + K.g(x, y, s);
  return K; };
export const propre = (s) => s.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const Y0 = 400, texte = (x, y, s, z, f, w, o = '') => `<text x="${x}" y="${y}" font-size="${n1(z)}" font-weight="${w}" fill="${f}" ${o}>${s}</text>`;
/** La page. P : { n, nom, intro, dur (1 à 5), reponse, marque, h, dessin(K), decor(K), pouce }. o : { nb, sol, folio, solp } */
export const page = (P, o = {}) => { const K = boite(o), z = Math.min(82, 610 / (P.nom.length * .5)), k = Math.min(926 / 640, 826 / P.h), q = reponses(K, P), kc = Math.min(1.5, 926 / 640 * 1.02), yc = P.marque ? 1258 : 1290, rouge = o.nb ? '#111' : R;
  return r(-30, -30, W + 60, H + 60, o.nb ? '#fff' : FOND) + texte(62, 112, 'ÉNIGME ' + P.n, 21, rouge, 700, 'letter-spacing="5"') + suite(5, i => c(238 + String(P.n).length * 14 + i * 19, 105, 5, i < P.dur ? rouge : 'none', tr(rouge, 2))).join('') + texte(59, 122 + z * .86, P.nom, z, K.encre, 800, `letter-spacing="${n1(-z * .035)}"`)
    + `<g class="texte">${bloc(62, 146 + z * .86, 590, 126, `<div>${propre(P.intro)}</div>`, `font:500 ${P.zi || 27}px/1.32 '${F}';color:${K.encre};justify-content:flex-start;text-wrap:pretty`)}</g>`
    + p(`M62 ${Y0}H988`, 'none', tr(K.encre, 4)) + suite(11, i => 74 + i * 88).filter(x => !(P.sansHerbe || []).some(([a, b]) => x > a && x < b)).map(x => x < 670 ? p(`M${x} ${Y0}q-3 -12 -9 -17M${x} ${Y0}q0 -14 1 -21M${x} ${Y0}q4 -11 9 -15`, 'none', tr(K.encre, 2)) : '').join('') + g(840, Y0, P.decor(K))
    + `<g class="dessin">${g(525 - 320 * k, 424 + (826 - P.h * k) / 2, P.dessin(K), n1(k * 1000) / 1000)}</g>` + `<g class="cases">${g(525 - 320 * kc, yc, q.s, kc)}</g>`
    + `<g class="pouce" transform="rotate(180 540 1518)">${texte(540, 1524, propre(P.pouce), Math.min(17.5, 17.5 * 104 / P.pouce.length), '#7b8299', 500, 'text-anchor="middle"')}</g>` + texte(66, 1525, o.folio || '', 20, K.encre, 700) + (o.solp ? texte(986, 1524, 'sol. ' + o.solp, 15, '#7b8299', 600, 'text-anchor="end"') : ''); };
const POL = ICI + '../../tmp/enigmes/polices/dm-sans/files/dm-sans-';
export const html = (s, w = W, h = H) => `<!doctype html><meta charset=utf-8><style>${['latin-ext', 'latin'].flatMap(q => [500, 600, 700, 800].map(w => `@font-face{font-family:'${F}';font-weight:${w};src:url(file://${POL}${q}-${w}-normal.woff2);unicode-range:${q === 'latin' ? 'U+0-FF,U+131,U+152-153,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212' : 'U+100-130,U+132-151,U+154-2BA'}}`)).join('')}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}svg{font-family:'${F}',sans-serif;display:block}</style><svg width=${w} height=${h} viewBox="0 0 ${w} ${h}">${s}</svg>`;
export const lesEnigmes = async (n = null) => { const L = []; for (const f of readdirSync(ICI + 'pages').filter(f => /^\d{3}\.mjs$/.test(f)).sort()) { if (n && !n.includes(+f.slice(0, 3))) continue; const P = (await import(ICI + 'pages/' + f)).default; P.n = +f.slice(0, 3); L.push(P); } return L; };
