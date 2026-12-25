// node tools/enigmes/lieux/faire.mjs <lieu> [--c] [--plier] [n…] : une image par page (le fond peint, puis les traits), et ce qui cloche.
import { createRequire } from 'node:module'; import { createHash } from 'node:crypto'; import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import * as K from './kit.mjs';
const ICI = new URL('.', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright'), S = ICI + '../../tmp/enigmes/lieux/'; mkdirSync(S, { recursive: true });
export const SORTIE = S;
export const POLICE = '<link rel=stylesheet href="file://' + ICI + '../../../vendor/outfit/outfit.css">';
/** Les pages d'un lieu, dans l'ordre : 0 l'ouverture, 1 à 9 les énigmes, 10 la feuille à plier. */
export async function lesPages(lieu) { const L = []; for (const f of readdirSync(ICI + lieu).filter(f => f.endsWith('.mjs')).sort()) L.push((await import(ICI + lieu + '/' + f)).default); return L.sort((a, b) => a.n - b.n); }
export const svg = (s, w = 1050, h = 1485) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1050 1485" width="${w}" height="${h}" font-family="Outfit">${s}</svg>`;
/** Le fond en image, refait seulement s'il a changé. */
export async function peindre(b, P) { K.remise(); const { fond } = P.dessin(), s = svg(K.FILTRES + fond), h = createHash('sha1').update(s).digest('hex').slice(0, 12), fich = `${S}fond-${P.cle}-${h}.jpg`; if (!existsSync(fich)) { const q = await b.newPage({ viewport: { width: 1050, height: 1485 }, deviceScaleFactor: 1.8 }); writeFileSync(S + `fond-${P.cle}.html`, '<!doctype html><meta charset=utf8><body style="margin:0;background:#fff">' + POLICE + s); await q.goto('file://' + S + `fond-${P.cle}.html`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: fich, type: 'jpeg', quality: 86 }); await q.close(); } return fich; }
/** L'apostrophe d'imprimerie, dans les textes seulement. */
export const courbes = (s) => s.replace(/>[^<>]*'[^<>]*</g, m => m.replaceAll("'", '’'));
export const page = (P, img, corrige) => { K.etat.corrige = corrige; const { trait } = P.dessin(); K.etat.corrige = false; return courbes(svg(`<image href="file://${img}" width="1050" height="1485"/>` + trait).replace('<svg ', '<svg class="feuille" ')); };
if (process.argv[1].endsWith('faire.mjs')) {
  const A = process.argv.slice(2), cor = A.includes('--c'), N = A.filter(a => /^\d+$/.test(a)).map(Number), L = (await lesPages(A.find(a => /^[a-z]/.test(a)) || 'ile')).filter(P => !N.length || N.includes(P.n)), b = await chromium.launch();
  for (let i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map(async P => { const v = P.verifier ? P.verifier() : '?'; if (v !== P.reponse) console.log('✗ PAGE', P.n, 'le solveur trouve', v, 'et pas', P.reponse);
    const img = await peindre(b, P), s = page(P, img, cor); if (/undefined|NaN/.test(s)) console.log('✗', P.n, s.match(/.{60}(undefined|NaN).{40}/)?.[0]);
    const q = await b.newPage({ viewport: { width: 1050, height: 1485 } }), h = S + `p-${P.cle}.html`; writeFileSync(h, '<!doctype html><meta charset=utf8><body style="margin:0">' + POLICE + s); await q.goto('file://' + h); await q.evaluate(() => document.fonts.ready);
    const pb = await q.evaluate(() => { const T = [...document.querySelectorAll('text')].filter(x => x.textContent.trim()).map(x => { const r = x.getBoundingClientRect(); return { s: x.textContent, l: r.left + 1, r: r.right - 1, t: r.top + r.height * .24, b: r.bottom - r.height * .2, z: +x.getAttribute('font-size') }; }), out = []; for (const a of T) { if (a.l < 14 || a.r > 1036 || a.t < 10 || a.b > 1476) out.push('SORT « ' + a.s + ' »'); if (a.z < 13.4) out.push('PETIT « ' + a.s + ' »'); } for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], c = T[j]; if (a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b) out.push('SE CROISENT « ' + a.s + ' » et « ' + c.s + ' »'); } return out; });
    if (pb.length) console.log('PAGE', P.n, pb.slice(0, 10).join(' | ')); await q.screenshot({ path: S + `${P.cle}${cor ? '-c' : ''}.png` }); await q.close(); console.log('fait', P.n, P.nom); }));
  if (A.includes('--plier')) { const k = L.at(-1), [x1, x2] = k.plis, q = await b.newPage({ viewport: { width: 1050 - (x2 - x1), height: 1485 } }), h = S + 'plie.html'; writeFileSync(h, `<body style="margin:0;display:flex"><div style="width:${x1}px;height:1485px;background:url(${k.cle}.png)"></div><div style="width:${1050 - x2}px;height:1485px;background:url(${k.cle}.png) -${x2}px 0"></div>`); await q.goto('file://' + h); await q.screenshot({ path: S + 'plie.png' }); }
  await b.close();
}
