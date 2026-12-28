// Les dessins des livres 3 et 4 (et le ciel du 10), rendus en SVG transparents pour habiller le logiciel.
import { mkdirSync, writeFileSync } from 'fs';
import * as M from '../enigmes/muet/kit.mjs';
import * as D from '../enigmes/huit/dessins.mjs';
import { tr, touffes } from '../enigmes/huit/habits.mjs';
const { p, c, r, g, n1, suite, sapin, cabane, nuage, chouette, ecureuil, champignon } = D, svg = (x, y, w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x} ${y} ${w} ${h}">${s}</svg>`, I = {};
// 1. Les petits décors du livre 3 : un objet au trait, posé sur son sol.
const K = M.boite();
for (const n of [3, 10, 4, 7, 9, 12, 20, 35]) { const P = (await M.lesEnigmes([n]))[0]; try { I['m' + n] = svg(-150, -300, 300, 306, P.decor(K)); } catch (e) { console.log(n, e.message); } }
const N = '#1b2440', o = `stroke="${N}" stroke-width="4" stroke-linecap="round" fill="none"`;
I.sol = svg(0, 0, 264, 30, `<path d="M0 26H264" ${o}/>` + [30, 118, 206].map(x => `<path d="M${x} 26q-3 -12 -9 -17M${x} 26q0 -14 1 -21M${x} 26q4 -11 9 -15" ${o.replace('"4"', '"2.4"')}/>`).join(''));
// 2. Le paysage du livre 4, recomposé en large pour un écran.
{ const N = '#23305c', o = tr(N, 4), C = ['#ff9d8a', '#8fc7f5', '#ffd977', '#9fdcb4', '#cdb2f0'], V = ['#9fdcb4', '#b4e4c1', '#c6ecd0'], T = { tronc: '#d9b08c', bois: '#f4d3a6', bois2: '#c99a72', toit: '#ff9d8a', toit2: N, vert: V, fenetre: '#fff3c4', porte: '#c99a72', fanions: C, corde: N, barreau: '#f4d3a6' };
  I.paysage = svg(0, 0, 1600, 520, p('M-20 330Q160 250 380 300T820 290T1260 270T1640 300V540H-20Z', '#cfe9d6', o)
    + suite(15, i => sapin(40 + i * 112 + (i % 3) * 18, 336 - (i % 4) * 8, 96 + (i % 3) * 22, ['#9fd3b0', '#8cc8a2'][i % 2], '#c99a72', o)).join('')
    + p('M-20 420Q300 350 700 392T1640 380V540H-20Z', '#d2edc0', o) + g(1330, 452, cabane(T, tr(N, 5)), .66) + touffes([[90, 440], [260, 470], [470, 438], [690, 470], [900, 440], [1100, 480], [1540, 450]], N)
    + g(1080, 492, ecureuil({ queue: '#f0a878', corps: '#f7bd92', ventre: '#fff', encre: N, gland: '#e2b68f', chapeau: '#c99a72' }, o), .82) + [[180, 486], [214, 500]].map(([x, y], k) => champignon(x, y, .8, { pied: '#fff', chapeau: C[k], pois: '#fff' }, o)).join('')
    + g(560, 500, chouette({ corps: '#b79be8', ventre: '#efe6fd', aile: '#9a7bd6', oeil: '#fff', encre: N, bec: '#ffd977' }, o), .8));
  // Le même paysage sans la cabane, tout bas : pour l'exercice, où rien ne doit passer derrière les boutons.
  I.pre = svg(0, -12, 1600, 182, p('M-20 96Q160 50 380 78T820 74T1260 62T1640 84V200H-20Z', '#cfe9d6', o) + suite(13, i => sapin(46 + i * 126 + (i % 3) * 18, 96 - (i % 3) * 7, 66 + (i % 3) * 12, ['#9fd3b0', '#8cc8a2'][i % 2], '#c99a72', o)).join('') + p('M-20 132Q300 96 700 124T1640 116V200H-20Z', '#d2edc0', o) + touffes([[90, 156], [470, 150], [900, 158], [1280, 150], [1500, 158]], N)
    + g(214, 166, ecureuil({ queue: '#f0a878', corps: '#f7bd92', ventre: '#fff', encre: N, gland: '#e2b68f', chapeau: '#c99a72' }, o), .6) + g(1420, 168, chouette({ corps: '#b79be8', ventre: '#efe6fd', aile: '#9a7bd6', oeil: '#fff', encre: N, bec: '#ffd977' }, o), .62));
  // La vitrine : le même lieu en bandeau, le mot de bienvenue à gauche, la cabane à droite.
  I.vitrine = svg(0, 0, 1286, 200, c(1010, 62, 34, '#fff3c4', o) + p('M560 214C640 130 760 150 860 148T1300 118V214Z', '#cfe9d6', o) + [[690, 84], [770, 104], [846, 88], [930, 108], [1262, 96]].map(([x, h], i) => sapin(x, 160 - (i % 2) * 3, h, ['#9fd3b0', '#8cc8a2'][i % 2], '#c99a72', o)).join('') + p('M430 214C640 158 860 186 1000 176T1300 164V214Z', '#d2edc0', o) + g(1130, 194, cabane({ ...T }, tr(N, 9)), .305) + g(964, 192, ecureuil({ queue: '#f0a878', corps: '#f7bd92', ventre: '#fff', encre: N, gland: '#e2b68f', chapeau: '#c99a72' }, tr(N, 5)), .52) + champignon(846, 192, .62, { pied: '#fff', chapeau: C[0], pois: '#fff' }, tr(N, 5)) + touffes([[740, 190], [900, 192], [1040, 192], [1240, 188]], N));
  I.nuage = svg(-120, -70, 240, 100, nuage(0, 0, .7, '#fff', o)); }
// 3. Le ciel du livre 10 : les étoiles, la lune.
const h = (i, a) => { const v = Math.sin(i * a) * 43758.5453; return v - Math.floor(v); };
I.etoiles = svg(0, 0, 1366, 820, suite(150, i => `<circle cx="${n1(h(i + 1, 12.9898) * 1366)}" cy="${n1(h(i + 1, 78.233) * 820)}" r="${n1(.5 + h(i + 3, 3.77) * 1.1)}" fill="#fff" opacity="${n1(.15 + h(i + 5, 9.1) * .4)}"/>`).join(''));
I.lune = svg(-110, -110, 220, 220, `<circle r="100" fill="#f4ead2"/><path d="M-100 0A100 100 0 0 0 100 0A125 125 0 0 1 -100 0Z" fill="#d9c79f" opacity=".55"/>` + [[-.55, -.38, .13], [.5, .4, .15], [-.3, .56, .09], [.62, -.3, .08], [.05, -.1, .17], [-.05, -.7, .07]].map(([x, y, q]) => `<circle cx="${x * 100}" cy="${y * 100}" r="${q * 100}" fill="#cdb98c" opacity=".6"/>`).join(''));
// Un attribut écrit deux fois passe en HTML, mais casse une image SVG : on garde le premier.
for (const k in I) I[k] = I[k].replace(/<[a-z][^>]*>/g, t => { const vus = new Set(); return t.replace(/\s([a-z:-]+)="[^"]*"/gi, (q, a) => vus.has(a) ? '' : (vus.add(a), q)); });
mkdirSync('tools/tmp/habits', { recursive: true }); writeFileSync('tools/tmp/habits/images.json', JSON.stringify(I)); console.log(Object.entries(I).map(([k, v]) => k + ' ' + v.length).join(' · '));
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/x.js')('playwright'); const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), q = await b.newPage({ viewport: { width: 1500, height: 900 } });
await q.setContent('<body style="margin:10px;background:#e8f4fb;display:flex;flex-wrap:wrap;gap:10px">' + Object.entries(I).map(([k, v]) => `<div style="width:${k === 'paysage' ? 1300 : 170}px;font:12px sans-serif;${/etoiles|lune/.test(k) ? 'background:#123' : ''}">${k}${v}</div>`).join('')); await q.screenshot({ path: 'tools/tmp/habits/images.png' }); await b.close();
