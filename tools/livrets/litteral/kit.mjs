// CALCUL LITTÉRAL — vingt fiches pour comprendre, développer, factoriser. Le papier, les mathématiques composées, et le vérificateur.
//
// RÉMY, 25 décembre : « 20 pages qui permettent d être et de bien comprendre le calcul littéral le développement et la factorisation il faut que ce
// soit clair et détaillé ».
//
// CE QUI S'ÉCRIT ENTRE DOLLARS EST VÉRIFIÉ. $3(x + 4) = 3x + 12$ se compose (la lettre en italique, la fraction en colonne) ET s'essaie avec des
// nombres : une égalité fausse arrête la fabrication. $!…$ : une erreur montrée exprès, qui doit bien être fausse. $?…$ : une équation, une valeur ; on ne vérifie pas.
import { boite } from '../../enigmes/muet/kit.mjs';
export const N = '#1b2440', J = '#ffd23f', R = '#e8503b', B = '#2f62d6', PJ = '#fff0b8', PR = '#ffe1db', PB = '#dfe7fd', GR = '#f1f3fa', K = boite();
const POL = new URL('../../tmp/enigmes/polices/', import.meta.url).pathname;
// ─── Le vérificateur ───
export const soucis = [], compte = { egalites: 0, erreurs: 0 }; let ou = ''; export const enPage = (t) => { ou = t; };
export const nu = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0|\u202f/g, ' ');
const enJs = (s) => { let t = nu(s).replace(/\{([^|{}]*)\|([^{}]*)\}/g, '(($1)/($2))').replace(/(\d) (?=\d{3})/g, '$1').replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\[/g, '(').replace(/\]/g, ')').replace(/ /g, '');
  t = t.replace(/(^|[(*/+])-/g, '$1-1*').replace(/²/g, '**2').replace(/³/g, '**3').replace(/([a-z)]|\*\*[23]|\d)(?=[a-z(])/g, '$1*'); if (/[^a-z0-9.()*/+-]/.test(t)) throw new Error('illisible : ' + s); return t; };
export const valeur = (s, V) => { const L = Object.keys(V); return new Function(...L, 'return ' + enJs(s))(...L.map(l => V[l])); };
const ESSAIS = [2, -3, 5.5, 7].map((v, i) => Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((l, j) => [l, v + j * (i % 2 ? .37 : -.21)])));
/** Les membres disent-ils toujours le même nombre ? */
export const pareils = (M, avec = null) => (avec ? [avec] : ESSAIS).every(V => { const a = valeur(M[0], V); return M.every(m => Math.abs(valeur(m, V) - a) < 1e-6 * (1 + Math.abs(a))); });
const membres = (s) => s.split('=').map(q => q.trim()).filter(q => q && !/^[A-Z]$/.test(nu(q)));
export const controle = (s, faux = false) => { const M = membres(s); if (M.length < 2) return; compte[faux ? 'erreurs' : 'egalites']++; try { if (pareils(M) === faux) soucis.push(`${ou} : ${nu(s)} ${faux ? 'est vrai, et montré comme une erreur' : 'est FAUX'}`);
  // Le livret dit « teste avec 3, puis avec 5 » : aucune erreur montrée ne doit passer ce test-là. (Avec 2, x + x = x² passait.)
  if (faux && [3, 5].every(v => pareils(M, Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map(l => [l, v]))))) soucis.push(`${ou} : tester avec 3 puis 5 ne montre pas que ${nu(s)} est faux`); } catch (e) { soucis.push(`${ou} : ${e.message}`); } };
// ─── Les mathématiques composées ───
export const m = (s) => '<span class="m">' + s.split(/(<[^>]+>)/).map(q => q[0] === '<' ? q : q.replace(/\{([^|{}]*)\|([^{}]*)\}/g, '⟨$1|$2⟩').replace(/([a-z])/g, '<i>$1</i>').replace(/…/g, '<u></u>').replace(/²/g, '<sup>2</sup>').replace(/³/g, '<sup>3</sup>').replace(/⟨([^|]*)\|([^⟩]*)⟩/g, '<span class="fr"><span>$1</span><span>$2</span></span>')).join('') + '</span>';
/** Une phrase : $maths$, **gras**. */
export const T = (s) => s.replace(/\$([!?]?)([^$]+)\$/g, (q, d, e) => { if (d !== '?') controle(e, d === '!'); return m(e); }).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/ ([?:!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
// ─── Les morceaux d'une page ───
export const texte = (s, c = '') => `<p class="${c}">${T(s)}</p>`;
export const deux = (a, b, c = '1fr 1fr') => `<div class="deux" style="grid-template-columns:${c}"><div>${a}</div><div>${b}</div></div>`;
export const fig = (w, h, s, c = '') => `<svg class="fig ${c}" viewBox="0 0 ${w} ${h}" style="max-width:${w}px">${s}</svg>`;
/** Un exemple : [ligne, ce que je fais]. Toutes les lignes disent le même nombre ; o.pour : { x: 4 } quand on remplace la lettre. */
export const exemple = (titre, L, o = {}) => { const M = L.map(l => l[0]).filter(l => !/^\?/.test(l)).flatMap(membres); compte.egalites += M.length - 1; try { if (!pareils(M, o.pour ? { ...ESSAIS[0], ...o.pour } : null)) soucis.push(`${ou} : l'exemple « ${nu(titre)} » ne tient pas : ${M.map(nu).join(' | ')}`); } catch (e) { soucis.push(`${ou} : ${e.message}`); }
  return `<div class="ex">${titre ? `<h4>${T(titre)}</h4>` : ''}<div class="lignes">${L.map(([a, b]) => `<div class="l">${m(a.replace(/^\?/, ''))}</div><div class="c">${b ? T(b) : ''}</div>`).join('')}</div></div>`; };
export const piege = (faux, vrai, s, t = 'Le piège') => `<div class="piege"><h3>${t}</h3><div class="pv">${faux ? `<div class="faux">${T(faux)}</div>` : ''}${vrai ? `<div class="vrai">${T(vrai)}</div>` : ''}</div><p>${T(s)}</p></div>`;
export const astuce = (t, s) => `<div class="astuce"><h3>${T(t)}</h3><p>${T(s)}</p></div>`;
export const regle = (s) => `<div class="regle">${T(s)}</div>`;
/** « À toi » : des groupes { t, q: [[question, réponse, o]], cols, h }. Question et réponse en maths ('m') sont comparées. Le corrigé se fabrique tout seul. */
export const corriges = {};
export const atoi = (n, G) => { corriges[n] = G; return `<div class="atoi"><h3>À toi</h3>${G.map((g, k) => `<div class="gr"><h4><b>${k + 1}</b>${T(g.t)}</h4>${g.fig || ''}<div class="qs" style="grid-template-columns:repeat(${g.cols || 2},1fr)">${g.q.map(([a, r, o = {}], i) => { if (g.m && !o.libre) controle(a + ' = ' + r); return `<div class="q ${g.boite ? 'bq' : ''}"><span class="n">${g.q.length > 1 ? 'abcdefghijklmnop'[i] + '.' : ''}</span><span class="e">${g.m ? m(a) + (g.eg === false ? '' : '<span class="m"> = </span>') : T(a)}</span>${g.sans ? '' : g.boite ? '<span class="bo"></span>' : '<span class="pts"></span>'}</div>` + `<div class="pts2" style="grid-column:1/-1"></div>`.repeat(o.lignes || g.lignes || 0); }).join('')}</div></div>`).join('')}</div>`; };
/** La réponse, dans le corrigé : des maths si le groupe en est, sinon une phrase. */
export const reponse = (g, r) => g.m ? m(r) : T(r);
// ─── Les dessins ───
/** Des maths dans un dessin, centrées en (x, y). */
export const ma = (x, y, s, z = 20, f = N, o = '') => `<foreignObject x="${x - 340}" y="${y - z}" width="680" height="${z * 2}"><div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:flex;align-items:center;justify-content:center;font-size:${z}px;font-weight:700;color:${f};white-space:nowrap;${o}">${/^".*"$/.test(s) ? s.slice(1, -1) : m(s)}</div></foreignObject>`;
/** Une phrase centrée en (x, y) dans un dessin, avec des $maths$ dedans. */
export const dit = (x, y, s, z = 15, f = N, w = 600) => ma(x, y, `"<span>${T(s)}</span>"`, z, f, `font-weight:${w}`);
export const mot = (x, y, s, z = 15, f = N, a = 'middle', w = 600) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${a}" dominant-baseline="central">${s.replace(/ ([?:!;»])/g, '\u00a0$1')}</text>`;
export const tr = (e = 2.4, f = N, o = '') => `stroke="${f}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round" ${o}`;
export const r = (x, y, w, h, f = '#fff', rx = 0, o = tr()) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
export const p = (d, f = 'none', o = tr()) => `<path d="${d}" fill="${f}" ${o}/>`;
export const c = (x, y, R0, f = '#fff', o = tr()) => `<circle cx="${x}" cy="${y}" r="${R0}" fill="${f}" ${o}/>`;
export const g = (x, y, s, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`;
export const ico = (n, x, y, z) => K.ico(n, x, y, z);
export const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Une accolade au-dessus (o = 'h') ou à gauche (o = 'g') d'une longueur, avec sa mesure. */
export const cote = (x, y, l, s, o = 'h', z = 20, f = N) => o === 'h' ? p(`M${x + 3} ${y}q0 -8 8 -8H${x + l / 2 - 7}q7 0 7 -7q0 7 7 7H${x + l - 11}q8 0 8 8`, 'none', tr(2, f)) + ma(x + l / 2, y - 30, s, z, f) : p(`M${x} ${y + 3}q-8 0 -8 8V${y + l / 2 - 7}q0 7 -7 7q7 0 7 7V${y + l - 11}q0 8 8 8`, 'none', tr(2, f)) + ma(x - 32, y + l / 2, s, z, f);
/** Le rectangle découpé. cols, rows : [longueur, mesure] ; cells[ligne][colonne] : [ce qui est écrit, couleur]. */
export const aire = (x, y, cols, rows, cells, o = {}) => { let s = '', Y = y; rows.forEach(([h, ml], j) => { let X = x; cols.forEach(([w, mc], i) => { const [t, f] = cells[j][i]; s += r(X, Y, w, h, f || '#fff', 0, tr(2.6)) + (t ? ma(X + w / 2, Y + h / 2, t, o.z || 22) : ''); if (!j && mc) s += cote(X, y - 8, w, mc, 'h', o.zc || 20); X += w; }); if (ml) s += cote(x - 8, Y, h, ml, 'g', o.zc || 20); Y += h; }); return s; };
export const X2 = 52, U = 17, PX = PJ, PBx = PR, P1 = PB;
/** Les trois pièces : le carré x², la bande x, le petit carré 1. neg : la même, hachurée. */
const hach = (w, h) => p(suite(Math.ceil((w + h) / 7), i => { const k = (i + 1) * 7; return `M${Math.max(0, k - h)} ${Math.min(h, k)}L${Math.min(w, k)} ${Math.max(0, k - w)}`; }).join(''), 'none', tr(1.3));
export const p2 = (x, y, neg) => g(x, y, r(0, 0, X2, X2, neg ? '#fff' : PX, 2) + (neg ? hach(X2, X2) : ma(X2 / 2, X2 / 2, 'x²', 19)));
export const px = (x, y, neg, debout = true) => g(x, y, debout ? r(0, 0, U, X2, neg ? '#fff' : PBx, 2) + (neg ? hach(U, X2) : ma(U / 2, X2 / 2, 'x', 17)) : r(0, 0, X2, U, neg ? '#fff' : PBx, 2) + (neg ? hach(X2, U) : ma(X2 / 2, U / 2, 'x', 16)));
export const p1 = (x, y, neg) => g(x, y, r(0, 0, U, U, neg ? '#fff' : P1, 2) + (neg ? hach(U, U) : ''));
export const fleche = (a, b, x, y, e = 3, f = N, t = 11) => { const L = Math.hypot(x - a, y - b), u = (x - a) / L, v = (y - b) / L; return p(`M${a} ${b}L${x - u * 3} ${y - v * 3}`, 'none', tr(e, f)) + p(`M${x - u * t - v * t * .6} ${y - v * t + u * t * .6}L${x} ${y}L${x - u * t + v * t * .6} ${y - v * t - u * t * .6}`, 'none', tr(e, f)); };
// ─── La page ───
export const css = `${[500, 600, 700, 800].flatMap(w => ['latin-ext', 'latin'].map(q => `@font-face{font-family:'DM Sans';font-weight:${w};src:url(file://${POL}dm-sans/files/dm-sans-${q}-${w}-normal.woff2);unicode-range:${q === 'latin' ? 'U+0-FF,U+131,U+152-153,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215' : 'U+100-130,U+132-151,U+154-2BA'}}`)).join('')}
${[500, 600, 700].map(w => `@font-face{font-family:STIX;font-style:italic;font-weight:${w};src:url(file://${POL}stix-two-text/files/stix-two-text-latin-${w}-italic.woff2)}`).join('')}
@page{size:210mm 297mm;margin:0}*{margin:0;box-sizing:border-box}body{font:500 14.6px/1.42 'DM Sans',sans-serif;color:${N};-webkit-print-color-adjust:exact}
.page{width:794px;height:1122px;padding:40px 52px 44px;position:relative;overflow:hidden;break-after:page;background:#fff;display:flex;flex-direction:column}
.contenu{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:10px}
.tete{display:flex;gap:16px;align-items:center;margin-bottom:10px}.tete .no{flex:none;width:58px;height:58px;border-radius:50%;border:3px solid ${N};background:${J};font-weight:800;font-size:27px;display:grid;place-items:center;line-height:1}
.tete .pa{font-weight:700;font-size:12.5px;color:${R}}.tete h1{font-size:33px;line-height:1.08;font-weight:800;letter-spacing:-1px}
.idee{font-size:17px;line-height:1.36;font-weight:600;border-top:3px solid ${N};padding-top:9px;margin-bottom:10px;text-wrap:pretty}
p{text-wrap:pretty}strong{font-weight:800}.m{white-space:nowrap;font-weight:600;font-size:1.08em}.m i{font-family:STIX,serif;font-style:italic;font-weight:600;font-size:1.14em;line-height:1;padding:0 .02em}.m sup{font-size:.66em;line-height:0;vertical-align:.52em;margin-left:.04em}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.12;font-size:.92em;margin:0 .12em}.fr span:first-child{border-bottom:1.6px solid currentColor;padding:0 .2em .06em}.fr span:last-child{padding:.06em .2em 0}
.fig{display:block;width:100%;margin:0 auto;overflow:visible;font-family:'DM Sans',sans-serif}
.deux{display:grid;gap:20px;align-items:start}.deux>div{display:flex;flex-direction:column;gap:9px;min-width:0}
h3{font-size:16px;font-weight:800;line-height:1.2;margin-bottom:5px}h4{font-size:14.6px;font-weight:700;line-height:1.3}
.ex{border:2.2px solid ${N};border-radius:12px;padding:9px 14px 10px}.ex h4{margin-bottom:6px}.lignes{display:grid;grid-template-columns:auto 1fr;column-gap:20px;row-gap:5px;align-items:center}.l{font-size:17.5px}.c{font-size:13.2px;line-height:1.3;color:#46507a;text-wrap:balance}
r,b1,k1{font-style:normal}r{color:${R};font-weight:700}b1{color:${B};font-weight:700}j{background:${PJ};border-radius:4px;padding:.04em .16em;box-decoration-break:clone}v{background:${PB};border-radius:4px;padding:.04em .16em}o{background:${PR};border-radius:4px;padding:.04em .16em}
.piege{background:${PR};border-radius:12px;padding:10px 15px 11px}.piege h3{color:${R}}.pv{display:flex;gap:26px;flex-wrap:wrap;margin-bottom:4px;font-size:16.5px}.faux::before,.vrai::before{font-weight:800;margin-right:7px}.faux::before{content:'✗';color:${R}}.vrai::before{content:'✓';color:#17805a}
.astuce{background:${PJ};border-radius:12px;padding:10px 15px 11px}.regle{border:2.6px solid ${N};border-radius:12px;background:#fff;padding:9px 16px;font-size:20px;font-weight:700;text-align:center;box-shadow:4px 4px 0 ${N};margin-right:4px}
.atoi{border-top:2px dashed ${N};padding-top:8px}.atoi>h3{display:inline-block;background:${N};color:#fff;border-radius:99px;padding:4px 15px 5px;margin-bottom:7px}.gr{margin-bottom:8px}.gr:last-child{margin-bottom:0}.gr h4{margin-bottom:5px}.gr h4 b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;border:1.8px solid ${N};font-size:12px;margin-right:7px}
.qs{display:grid;column-gap:15px;row-gap:9px}.q{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 6px;min-width:0}.q .n{font-weight:700;color:${R};flex:none}.q .e{flex:0 1 auto;max-width:calc(100% - 22px)}.q .pts{flex:1 1 50px;min-width:50px;border-bottom:1.6px dotted #8b94b5;height:1em}.pts2{border-bottom:1.6px dotted #8b94b5;height:24px}.bq{flex-wrap:nowrap;align-items:center}.qs:has(.bq){column-gap:9px}.bq .m{font-size:1em}.q .bo{flex:none;width:21px;height:21px;border:1.8px solid ${N};border-radius:6px;align-self:center}
.pied{position:absolute;left:52px;right:52px;bottom:17px;display:flex;justify-content:space-between;font-size:11.5px;font-weight:600;color:#6b7597}
table.t{border-collapse:collapse;width:100%;font-size:14.6px}table.t td,table.t th{border:1.8px solid ${N};padding:3px 9px;text-align:center}table.t th{font-weight:700;background:${GR}}
.m u{display:inline-block;width:26px;height:1em;border-bottom:1.6px dotted #8b94b5;text-decoration:none;vertical-align:baseline;margin:0 2px}
.arcs{position:relative;display:inline-block}.arcs svg{position:absolute;overflow:visible;pointer-events:none;left:0;top:0}.haut{padding-top:22px}.bas{padding-bottom:20px}`;
export const page = (P) => { const h = P.html(); return `<section class="page" data-n="${P.n}"><div class="tete"><div class="no">${P.n}</div><div><div class="pa">${P.partie}</div><h1>${P.titre}</h1></div></div><div class="idee">${T(P.idee)}</div><div class="contenu">${h}</div><div class="pied"><span>Calcul littéral · fiche ${P.n}</span><span>Corrigé à la fin du livret</span></div></section>`; };
/** Les flèches de la distributivité : de chaque <d> vers chaque <e>, au-dessus ; de <d2> vers <e>, en dessous. Dessinées dans la page, sur le texte composé. */
export const fleches = () => { for (const b of document.querySelectorAll('.arcs')) { const o = b.getBoundingClientRect(), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', o.width); svg.setAttribute('height', o.height); let s = '';
  for (const [d, sens, f] of [['d', -1, '#e8503b'], ['d2', 1, '#2f62d6']]) for (const D of b.querySelectorAll(d)) for (const [i, E] of [...b.querySelectorAll('e')].entries()) { const a = D.getBoundingClientRect(), z = E.getBoundingClientRect(), x = a.left + a.width / 2 - o.left, X = z.left + z.width / 2 - o.left, y = (sens < 0 ? a.top + 3 : a.bottom - 3) - o.top, H = 13 + i * 10;
    s += `<path d="M${x} ${y}C${x + 4} ${y + sens * H} ${X - 4} ${y + sens * H} ${X} ${y + sens}" fill="none" stroke="${f}" stroke-width="2.2" stroke-linecap="round"/><path d="M${X - 5.5} ${y + sens * 5}L${X} ${y}L${X + 3} ${y + sens * 7.5}" fill="none" stroke="${f}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; }
  svg.innerHTML = s; b.append(svg); } };
export const arcs = (s, bas = false) => `<span class="arcs haut ${bas ? 'bas' : ''}">${m(s)}</span>`;
