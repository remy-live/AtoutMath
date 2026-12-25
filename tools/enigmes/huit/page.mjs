// CE QUE LES HUIT HABITS PARTAGENT : les places de la page (Z), le dessin, les cases, le titre, la phrase, le bas de la page.
// (À part de couleur.mjs, qui attend au plus haut niveau : un module que ses pages importent ne peut pas attendre ses pages.)
import { ICI, reponses } from './kit.mjs'; import { W, H, bloc, g, n1, t } from './dessins.mjs';
export const Z = { x: 62, w: 926, titre: 84, y: 330, h: 866, cases: 1218, sol: 1492, pied: 1520, FOND: 22 };
// (Le « <span> » du « -t-il » n'existe pas dans un texte SVG : il y coupait la fin du coup de pouce. Il reste donc au HTML.)
const insecable = (s) => s.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
export const propre = (s) => insecable(s).replace(/(\S+-t-il)/g, '<span style="white-space:nowrap">$1</span>');
/** Le dessin de l'énigme, le plus grand possible dans un rectangle, centré. */
export const dessin = (P, K, x, y, w, h) => { const k = Math.min(w / 648, h / (P.h + 8)); return g(x + w / 2 - 320 * k, y + h / 2 - P.h / 2 * k, P.dessin(K), n1(k * 1000) / 1000); };
/** Les cases de la réponse, centrées ; rend aussi leur largeur et leur bas. */
export const cases = (P, K, cx = 525, y = Z.cases, k = 1.42) => { const R = reponses(K, P); return { s: g(cx - 320 * k, y + (P.marque ? 0 : 20), R.s, k), bas: y + (P.marque ? 0 : 20) + R.h * k }; };
export const pied = (P, o) => `<g class="pouce" transform="rotate(180 540 ${Z.pied})">${t(540, Z.pied, insecable(P.pouce), Math.min(o.z || 18, 18 * 104 / P.pouce.length * 1.02), o.f, o.F, o.w || 500)}</g>` + t(84, Z.pied, o.folio || '', o.zf || 21, o.n || o.f, o.F, 700) + (P.solp ? t(968, Z.pied, 'sol. ' + P.solp, (o.zf || 21) * .72, o.f, o.F, 600) : '');
/** Le titre qui rétrécit quand il est long. */
export const titre = (P, x, y, max, z, f, F, w = 800, o = '') => `<text x="${x}" y="${y}" font-family="'${F}'" font-size="${n1(Math.min(z, max / (P.nom.length * .53)))}" font-weight="${w}" fill="${f}" ${o}>${P.nom}</text>`;
export const phrase = (P, x, y, w, h, F, z, f, o = '') => bloc(x, y, w, h, `<div>${propre(P.phrase)}</div>`, `font:500 ${z}px/1.3 '${F}';color:${f};justify-content:flex-start;text-wrap:pretty;${o}`);
const POL = ICI + '../../tmp/enigmes/polices/', FT = { fredoka: ['Fredoka', 400, 500, 600, 700], 'dm-sans': ['DM Sans', 400, 500, 700, 800], bangers: ['Bangers', 400], 'baloo-2': ['Baloo 2', 500, 600, 700, 800], 'patrick-hand': ['Patrick Hand', 400] };
const FF = Object.entries(FT).flatMap(([d, [n, ...w]]) => w.flatMap(k => ['latin-ext', 'latin'].map(s => `@font-face{font-family:'${n}';font-weight:${k};src:url(file://${POL}${d}/files/${d}-${s}-${k}-normal.woff2);unicode-range:${s === 'latin' ? 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212' : 'U+100-130,U+132-151,U+154-2BA,U+1E00-1E9F'}}`))).join('');
/** La page entière. Les textes des dessins prennent la police du style : c'est la feuille de style qui le fait. */
export const html = (s, F, bord = Z.FOND) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="file://${ICI}../../../vendor/outfit/outfit.css"><style>${FF}*{margin:0}body{width:${W + 2 * bord}px;height:${H + 2 * bord}px;overflow:hidden}svg{font-family:'${F}',Outfit}</style><svg width=${W + 2 * bord} height=${H + 2 * bord} viewBox="${-bord} ${-bord} ${W + 2 * bord} ${H + 2 * bord}" style="display:block">${s}</svg>`;
