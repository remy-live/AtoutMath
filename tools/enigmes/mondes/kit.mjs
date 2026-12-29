// UNE PAGE, UN MONDE — cent vingt énigmes, et pour chacune le décor qui lui va.
//
// RÉMY, 26 décembre, devant la liste des 120 idées : « et bien tu me fais un livret avec les 120 idées d'énigmes avec des design différents
// poru chaque qui s'adapte le mieux ».
//
// Dans les autres livres, un kit dessinait la page et l'énigme n'en remplissait que le milieu. Ici c'est l'inverse : `feuille(K)` rend la page
// ENTIÈRE, fond compris, et le kit n'apporte que des outils. Quatre choses seulement sont partout les mêmes, parce qu'un enfant doit les
// retrouver sans chercher : un numéro et sa difficulté en haut, les cases de la réponse en bas, le coup de pouce la tête en bas, le renvoi à
// la solution.
//
// UNE PAGE mesure 1050 × 1575 (15,24 × 22,86 cm), et son fond déborde de 30 de chaque côté (l'imprimeur coupe). Rien d'utile hors de
// 66…984 en largeur : le livre a cent soixante pages, sa reliure mange dix millimètres.
import { existsSync, readFileSync, readdirSync } from 'node:fs'; import { trousse, n1, suite } from '../huit/kit.mjs';
export { alea, dist, melange, nombre, n1, suite } from '../huit/kit.mjs';
export const W = 1050, H = 1575, ICI = new URL('.', import.meta.url).pathname, TMP = new URL('../../tmp/enigmes/', import.meta.url).pathname;
const POLICES = JSON.parse(readFileSync(ICI + 'polices.json', 'utf8')), rvb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }, hexa = (a) => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const lum = (h) => { const [a, b, c] = rvb(h); return (.3 * a + .59 * b + .11 * c) / 255; };
/** Deux couleurs mêlées : k = 0 la première, k = 1 la seconde. */
export const mele = (a, b, k) => { const A = rvb(a), B = rvb(b); return hexa(A.map((v, i) => v + (B[i] - v) * k)); };
export const famille = (id) => { if (!POLICES[id]) throw new Error('police inconnue : ' + id + ' (voir mondes/polices.json)'); return POLICES[id].fam; };
/** Les espaces qu'on ne coupe pas : avant ; : ! ?, dans les guillemets, et entre un nombre et son mot. */
export const propre = (s) => s.replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=[a-zé€])/g, '$1\u00a0');

// ─── Les petits dessins. Quatre collections libres : « cat » (Fluent, en couleurs, MIT), « noir:cat » (la même au pochoir, MIT), « ph:cat », « ph:cat-fill »,
// « ph:cat-duotone », « ph:cat-thin » (Phosphor, MIT) et « tabler:cat » (Tabler, MIT). icones.json garde ceux que les pages emploient, pour que les épreuves tournent sans réseau.
const PETITS = existsSync(ICI + 'icones.json') ? JSON.parse(readFileSync(ICI + 'icones.json', 'utf8')) : {}, COL = { '': ['fluent-flat.json', 32], noir: ['icones/fluent-emoji-high-contrast/icons.json', 32], ph: ['icones/ph/icons.json', 256], tabler: ['icones/tabler/icons.json', 24] }, _C = {};
export const petit = (nom) => { if (globalThis.dessinsVus) globalThis.dessinsVus.add(nom); if (PETITS[nom]) return PETITS[nom]; const [c, n] = nom.includes(':') ? nom.split(':') : ['', nom]; if (!COL[c]) throw new Error('collection inconnue : ' + c); if (!_C[c] && existsSync(TMP + COL[c][0])) _C[c] = JSON.parse(readFileSync(TMP + COL[c][0], 'utf8')).icons; if (!_C[c]?.[n]) throw new Error('dessin inconnu : ' + nom); return _C[c][n].body; };

/** La trousse d'une page. P : la page ; o : { nb: photocopie, sol: solution montrée, folio, solp }. */
export function boite(P, { nb = false, sol = false, folio = null, solp = null } = {}) {
  const C = P.C || {}, NB = P.NB || {}, K = trousse({ nb, sol, habit: { C: { encre: C.encre || '#1b1b1b' } } }), pre = `m${P.n || 0}${nb ? 'n' : sol ? 's' : ''}-`; K.W = W; K.H = H; K.nb = nb; K.P = P; K.n = P.n; K.dur = P.dur; K.lum = lum; K.mele = mele; K.defs = {};
  /** Une couleur de la page, par son nom dans P.C (ou un #code). En photocopie : celle de P.NB si elle y est, sinon un gris clair ; le presque noir reste noir. */
  const gris = (h) => { const l = lum(h); return l < .3 ? '#111111' : l > .86 ? '#ffffff' : hexa([.6 + .4 * l, .6 + .4 * l, .6 + .4 * l].map(v => v * 255)); };
  K.c = (n) => { if (nb && NB[n]) return NB[n]; const h = n[0] === '#' ? n : C[n]; if (!h) throw new Error('couleur inconnue : ' + n); return nb ? gris(h) : h; };
  K.encre = K.c(C.encre ? 'encre' : '#1b1b1b'); K.ROUGE = nb ? '#111111' : C.corr || '#d62839'; K.rouge = `stroke="${nb ? '#555' : K.ROUGE}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
  K.entoure = (x, y, r = 28, e = 5) => K.corr(`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${nb ? '#555' : K.ROUGE}" stroke-width="${e}"/>`);
  /** Le trait : K.o(épaisseur, suite d'attributs, couleur). */
  K.o = (e = 3, q = '', f = K.encre) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" stroke-linecap="round" ${q}`;

  // ── Écrire ──
  const police = (o) => famille(o.F || P.police);
  /** Un texte centré sur (x, y). o : { F: police, w: graisse, f: couleur, a: 'start'|'end', ls: espacement, i: italique, halo: couleur d'un liseré, he: son épaisseur, q: attributs } */
  K.t = (x, y, s, z = 30, o = {}) => `<text x="${n1(x)}" y="${n1(y)}" font-family="'${police(o)}'" font-size="${n1(z)}" font-weight="${o.w || 400}" text-anchor="${o.a || 'middle'}" dominant-baseline="central" fill="${o.f || K.encre}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.i ? ' font-style="italic"' : ''}${o.halo ? ` stroke="${o.halo}" stroke-width="${n1(o.he || z * .22)}" stroke-linejoin="round" paint-order="stroke"` : ''} ${o.q || ''}>${s}</text>`;
  /** Un paragraphe qui se range seul dans sa boîte. o : { F, z, f, w, a: 'left'|'center'|'right'|'justify', v: 'top'|'center'|'bottom', lh, ls, css } ; s peut porter du HTML simple (<b>, <i>, <br>). */
  K.txt = (x, y, w, h, s, o = {}) => `<foreignObject x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:flex;flex-direction:column;justify-content:${{ center: 'center', bottom: 'flex-end' }[o.v] || 'flex-start'};font:${o.w || 400} ${o.z || 28}px/${o.lh || 1.32} '${police(o)}';color:${o.f || K.encre};text-align:${o.a || 'left'};${o.ls ? `letter-spacing:${o.ls}px;` : ''}text-wrap:${o.a === 'justify' ? 'wrap' : 'pretty'};${o.css || ''}"><div>${propre(s)}</div></div></foreignObject>`;
  /** La consigne de la page (P.consigne), à l'endroit et dans l'écriture qu'on veut. */
  K.consigne = (x, y, w, h, o = {}) => `<g class="texte">${K.txt(x, y, w, h, P.consigne, o)}</g>`;
  /** La difficulté : cinq signes (trois dans le livre des tout petits : P.sur), P.dur pleins. o : { r, pas, f: couleur, signe(x, y, plein) => svg } */
  K.points = (x, y, o = {}) => suite(P.sur || 5, i => { const X = x + i * (o.pas || 24), p = i < P.dur; return o.signe ? o.signe(X, y, p) : K.ro(X, y, o.r || 7, p ? o.f || K.encre : 'none', K.o(2.4, '', o.f || K.encre)); }).join('');
  /** Les cases de la réponse, centrées sur x, leur haut en y. o : { cote, jeu, fond, rx, F, z, f (la lettre de la solution), dessin(x, y, c, i) => la case à ta façon, marque: écart entre la case et P.marque(K, i) } */
  K.cases = (y, o = {}) => { const L = [...P.reponse], jeu = o.jeu ?? 12, cote = o.cote || Math.min(86, (900 - (L.length - 1) * jeu) / L.length), x0 = (o.x || W / 2) - (L.length * cote + (L.length - 1) * jeu) / 2; return `<g class="cases">${L.map((c, i) => { const x = x0 + i * (cote + jeu); return (P.marque ? K.g(x + cote / 2, y - (o.marque ?? 30), P.marque(K, i)) : '') + (o.dessin ? o.dessin(x, y, cote, i) : K.r(x, y, cote, cote, o.fond || '#fff', o.rx ?? 8, K.o(3.4))) + K.corr(K.t(x + cote / 2, y + cote / 2 + 1, c, o.z || cote * .66, { F: o.F, w: 700, f: o.f || K.ROUGE })); }).join('')}</g>`; };
  /** « ET C'EST QUOI ? » — le livre dès 5 ans seulement. Trois petits dessins ronds (P.quoi) ; l'enfant entoure celui de son mot. À cinq ans on écrit des lettres avant de savoir les lire :
   *  sans ces images, il ne saurait pas s'il a gagné. x, y : le centre du premier ; o : { r: rayon, pas, vertical, fond, z: taille du dessin, dessin(x, y, r, i) => le rond à ta façon } */
  K.quoi = (x, y, o = {}) => { const r = o.r || 50, pas = o.pas || r * 2 + 14; return `<g class="quoi">${P.quoi.map((d, i) => { const X = x + (o.vertical ? 0 : i * pas), Y = y + (o.vertical ? i * pas : 0); return (o.dessin ? o.dessin(X, Y, r, i) : K.ro(X, Y, r, o.fond || '#fff', K.o(3.4))) + K.ico(d, X, Y, o.z || r * 1.45) + (d === P.quoiBon ? K.corr(`<circle cx="${n1(X)}" cy="${n1(Y)}" r="${n1(r + 5)}" fill="none" stroke="${nb ? '#555' : K.ROUGE}" stroke-width="9"/>`) : ''); }).join('')}</g>`; };
  /** Le bas de la page : le coup de pouce la tête en bas, le numéro de page, « sol. 142 ». Toujours là, à sa place ; seules l'encre et l'écriture changent. */
  K.pied = (o = {}) => { const f = o.f || K.encre, F = o.F || P.police, z = o.z || 18; return `<g class="pied"><g transform="rotate(180 525 1520)">${K.t(525, 1520, propre(P.pouce), Math.min(z, z * 96 / P.pouce.length), { F, f, w: o.w })}</g>` + (folio ? K.t(70, 1521, folio, 21, { F: o.Ff || F, f, w: 700, a: 'start' }) : '') + (solp ? K.t(980, 1521, 'sol. ' + solp, 16, { F: o.Ff || F, f, a: 'end' }) : '') + '</g>'; };
  /** Tout ce qui est écrit pour faire décor (une fausse colonne de journal, une étiquette) : on n'y mesure rien, et rien d'utile ne doit s'y trouver. */
  K.decor = (s) => `<g class="decor">${s}</g>`;

  // ── Peindre ──
  /** Le fond, débordant : une couleur, ou url(#…). */
  K.fond = (f) => `<rect x="-30" y="-30" width="${W + 60}" height="${H + 60}" fill="${f}"/>`;
  /** Une définition à toi (dégradé, motif, filtre, découpe) : K.def('nom', id => `<filter id="${id}">…</filter>`) rend l'identifiant. */
  K.def = (nom, f) => { const id = pre + nom; K.defs[id] = f(id); return id; };
  /** Un dégradé : arrêts [[0, '#…'], [1, '#…', opacité]], a : angle en degrés (0 = vers la droite, 90 = vers le bas) ou 'rond'. */
  K.degrade = (nom, A, a = 90) => { const s = A.map(([k, f, q]) => `<stop offset="${k}" stop-color="${f}"${q === undefined ? '' : ` stop-opacity="${q}"`}/>`).join(''), t = a * Math.PI / 180; return `url(#${K.def(nom, id => a === 'rond' ? `<radialGradient id="${id}">${s}</radialGradient>` : `<linearGradient id="${id}" x1="${n1(50 - 50 * Math.cos(t))}%" y1="${n1(50 - 50 * Math.sin(t))}%" x2="${n1(50 + 50 * Math.cos(t))}%" y2="${n1(50 + 50 * Math.sin(t))}%">${s}</linearGradient>`)})`; };
  /** Un motif qui se répète, de w × h. a : son inclinaison, k : son échelle. */
  K.motif = (nom, w, h, s, a = 0, k = 1) => `url(#${K.def(nom, id => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="rotate(${a}) scale(${k})">${s}</pattern>`)})`;
  /** Des hachures de graveur ; une trame de points d'imprimeur ; un vichy ; des lignes de cahier. */
  K.hachures = (nom, f, o = {}) => K.motif(nom, o.pas || 7, o.pas || 7, `<path d="M0 0V${o.pas || 7}" stroke="${f}" stroke-width="${o.e || 1.6}"/>`, o.a ?? 45);
  K.trame = (nom, f, o = {}) => { const p = o.pas || 10, r = o.r || 2.4; return K.motif(nom, p, p, `<circle cx="${p / 2}" cy="${p / 2}" r="${r}" fill="${f}"/>`, o.a ?? 45); };
  K.vichy = (nom, f, p = 60, q = .32) => K.motif(nom, p, p, `<rect width="${p}" height="${p / 2}" fill="${f}" opacity="${q}"/><rect width="${p / 2}" height="${p}" fill="${f}" opacity="${q}"/>`);
  /** Découper : K.g(...) entouré de K.dans('nom', forme, contenu). forme : un svg sans trait. */
  K.dans = (nom, forme, s) => `<g clip-path="url(#${K.def(nom, id => `<clipPath id="${id}">${forme}</clipPath>`)})">${s}</g>`;
  // Les matières. Chacune rend un attribut à poser sur un <g> : `<g ${K.fx.craie()}>…</g>` ; ou K.avec(K.fx.craie(), contenu). En photocopie elles restent, sauf les ombres et les lueurs.
  const filtre = (nom, s, m = 20) => `filter="url(#${K.def(nom, id => `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%" color-interpolation-filters="sRGB">${s}</filter>`)})"`;
  K.avec = (a, s) => `<g ${a}>${s}</g>`; K.filtre = filtre;
  K.fx = {
    /** Un bord qui tremble : papier découpé, encre, bois gravé. e : l'ampleur ; b : la finesse. */
    rugueux: (e = 4, b = .04, g = 1) => filtre(`rug${e}-${b}-${g}`.replace(/\./g, '_'), `<feTurbulence type="fractalNoise" baseFrequency="${b}" numOctaves="2" seed="${g}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${e}" xChannelSelector="R" yChannelSelector="G"/>`),
    /** La craie, le crayon gras : le trait se troue. */
    craie: (q = .55, g = 2) => filtre(`craie${q}-${g}`.replace(/\./g, '_'), `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${g}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4 ${2.2 + q}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feDisplacementMap in="s" in2="n" scale="3"/>`),
    /** Le tampon, la vieille affiche : l'encre manque par endroits. q : plus c'est grand, plus il en reste. */
    tampon: (q = .9, g = 5) => filtre(`tampon${q}-${g}`.replace(/\./g, '_'), `<feTurbulence type="fractalNoise" baseFrequency=".05 .06" numOctaves="4" seed="${g}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 ${3.6 + q}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/>`),
    /** L'aquarelle : la couleur s'étale, plus claire par places. */
    aquarelle: (g = 3, e = 14) => filtre(`aqua${g}-${e}`, `<feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="${g}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${e}" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -.45" result="b"/><feComposite in="b" in2="d" operator="in" result="c"/><feMerge><feMergeNode in="d"/><feMergeNode in="c"/></feMerge>`),
    /** L'ombre portée d'un papier posé. */
    ombre: (dx = 4, dy = 6, b = 5, q = .35, f = '#000') => nb ? '' : filtre(`omb${dx}-${dy}-${b}-${q}`.replace(/\./g, '_'), `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${b}" flood-color="${f}" flood-opacity="${q}"/>`),
    /** Le néon. */
    lueur: (b = 8, f = '#fff') => nb ? '' : filtre(`lue${b}-${f.slice(1)}`, `<feGaussianBlur in="SourceAlpha" stdDeviation="${b}" result="a"/><feFlood flood-color="${f}"/><feComposite in2="a" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge>`, 40),
    /** Un relief doux : cuir, plâtre, dorure, pâte à sel. */
    relief: (h = 3, b = 1.6) => filtre(`rel${h}-${b}`.replace(/\./g, '_'), `<feGaussianBlur in="SourceAlpha" stdDeviation="${b}" result="a"/><feSpecularLighting in="a" surfaceScale="${h}" specularConstant=".7" specularExponent="18" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="42"/></feSpecularLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="l2"/><feComposite in="SourceGraphic" in2="l2" operator="arithmetic" k1="0" k2="1" k3=".8" k4="0"/>`),
    flou: (b = 4) => filtre('flou' + String(b).replace('.', '_'), `<feGaussianBlur stdDeviation="${b}"/>`) };
  /** Le grain d'un papier, sur toute la page (ou dans la boîte o.b = [x, y, w, h]). q : sa force ; f : sa couleur ; fin : la finesse. À poser juste après le fond. */
  K.grain = (q = .18, f = '#000', o = {}) => { if (nb) return ''; const [r, v, b] = rvb(f).map(x => x / 255), id = K.def(`grain${String(q).replace('.', '_')}-${f.slice(1)}-${String(o.fin || .8).replace('.', '_')}`, i => `<filter id="${i}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${o.fin || .8}" numOctaves="3" seed="${o.g || 4}"/><feColorMatrix type="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${v}  0 0 0 0 ${b}  0 0 0 ${n1(q * 40) / 10} ${n1(-q * 20) / 10}"/></filter>`), [x, y, w, h] = o.b || [-30, -30, W + 60, H + 60]; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#${id})"/>`; };
  /** Un petit dessin, centré, de z de côté. o : { a: rotation, miroir, f: couleur (collections noir, ph, tabler, ou « ombre »), ombre: la silhouette d'un dessin en couleurs,
   *  teintes: [foncé … clair] repeint un dessin Fluent dans les couleurs de la page, cerne: couleur d'un contour, ce: son épaisseur }. */
  K.ico = (nom, x, y, z = 80, o = {}) => { const T = nom.startsWith('ph:') ? 256 : nom.startsWith('tabler:') ? 24 : 32, f = o.f || K.encre; let b = petit(nom); if (nom.includes(':')) b = b.replace(/currentColor/g, f); else if (o.ombre) b = b.replace(/fill="(?!none)[^"]*"/g, `fill="${f}"`); else { const ts = o.teintes || (nb ? ['#111111', '#c9c9c9', '#ffffff'] : null), e = (o.ce || 2.2) * T / z; b = b.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (q, h) => { const l = lum(h), c = ts ? ts[l < .24 ? 0 : Math.min(ts.length - 1, 1 + Math.floor((l - .24) / .77 * (ts.length - 1)))] : h; return `fill="${c}"${o.cerne || nb ? ` stroke="${o.cerne || '#111'}" stroke-width="${n1(e * 100) / 100}" stroke-linejoin="round"` : ''}`; }); }
    if (o.ep && nom.startsWith('tabler:')) b = b.replace(/stroke-width="2"/g, `stroke-width="${o.ep}"`); const k = Math.round(z / T * 10000) / 10000; return `<g data-ico="${nom}" transform="translate(${n1(x)} ${n1(y)}) rotate(${o.a || 0}) scale(${o.miroir ? -k : k} ${k}) translate(${-T / 2} ${-T / 2})">${b}</g>`; };
  return K; }

/** La page prête : son dessin, précédé de ce qu'il a défini. */
export const page = (P, o = {}) => { const K = boite(P, o), s = P.feuille(K); return `<defs>${Object.values(K.defs).join('')}</defs>${s}`; };
const POL = TMP + 'polices/', etendue = { latin: 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212', 'latin-ext': 'U+100-130,U+132-151,U+154-2BA,U+1E00-1E9F' };
/** Les polices d'une page (P.police et P.polices), dans toutes leurs graisses : le navigateur ne charge que celles qu'on emploie. */
export const faces = (ids) => [...new Set(ids)].flatMap(id => { const { fam, w } = POLICES[id] || (() => { throw new Error('police inconnue : ' + id); })(); return ['latin-ext', 'latin'].flatMap(s => w.map(k => `@font-face{font-family:'${fam}';font-weight:${k};src:url(file://${POL}${id}/files/${id}-${s}-${k}-normal.woff2);unicode-range:${etendue[s]}}`)); }).join('');
export const html = (s, ids, w = W, h = H, b = 0) => `<!doctype html><meta charset=utf-8><style>${faces(ids)}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}svg{display:block;font-variant-numeric:lining-nums}</style><svg width="${w}" height="${h}" viewBox="${-b} ${-b} ${w} ${h}">${s}</svg>`;
export const polices = (P) => [P.police, ...(P.polices || [])];
/** livre : 1, les 120 pages de `pages/` ; 2, le livre plus facile, `pages2/` ; 3, le livre dès 5 ans, `pages3/`, où la difficulté se compte sur trois ; 4, les pages de classe ; 5, 6 et 7 : la cinquième, la sixième et la quatrième, dix énigmes par chapitre. */
export const lesEnigmes = async (n = null, livre = 1) => { const D = livre === 1 ? 'pages' : 'pages' + livre, L = []; if (!existsSync(ICI + D)) return L; for (const f of readdirSync(ICI + D).filter(f => /^\d{3}\.mjs$/.test(f)).sort()) { if (n && !n.includes(+f.slice(0, 3))) continue; const P = (await import(`${ICI}${D}/${f}`)).default; P.n = +f.slice(0, 3); if (livre >= 3) P.sur = 3; if (livre >= 4) P.carte = livre >= 5 && [9, 0].includes(P.n % 10) ? 'grande' : 'petite'; L.push(P); } return L; };
