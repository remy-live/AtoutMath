// node rendre.mjs [--muettes|--enfants] [--c] [--gris] n… : une image par page, et ce qui cloche.
import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync } from 'node:fs';
import { charger, dessiner } from './outils.mjs';
const ICI = new URL('.', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright');
/** Là où tout s'écrit : hors de git. */
export const SORTIE = ICI + '../tmp/enigmes/'; mkdirSync(SORTIE, { recursive: true });
export const police = '<link rel=stylesheet href="file://' + ICI + '../../vendor/outfit/outfit.css"><style>@page{size:A4;margin:0}body{margin:0}svg.feuille{display:block;width:210mm;height:297mm;break-after:page;font-family:Outfit}svg.feuille:last-child{break-after:auto}</style>';
/** [nom, titre, feuilles SVG]… : un PDF par document, tous en même temps. */
export async function enPdf(L) { const b = await chromium.launch(); await Promise.all(L.map(async ([nom, titre, s]) => { writeFileSync(SORTIE + nom + '.html', '<!doctype html><meta charset=utf8><title>' + titre + '</title>' + police + s); const q = await b.newPage(); await q.goto('file://' + SORTIE + nom + '.html'); await q.evaluate(() => document.fonts.ready); await q.pdf({ path: SORTIE + nom + '.pdf', preferCSSPageSize: true, printBackground: true }); })); await b.close(); }
if (process.argv[1].endsWith('rendre.mjs')) {
  const A = process.argv.slice(2), D = A.includes('--enfants') ? 'enfants' : A.includes('--muettes') ? 'muettes' : 'pages', pre = { enfants: 'e', muettes: 'm', pages: '' }[D], cor = A.includes('--c'), gris = A.includes('--gris'), N = A.filter(a => /^\d+$/.test(a)).map(Number), P = (await charger(D)).filter(q => !N.length || N.includes(q.n));
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1050, height: 1485 } }); let tout = '';
  for (const k of P) { const v = k.verifier ? k.verifier.call(k) : '?'; if (v !== k.reponse) console.log('✗ PAGE', k.n, 'le solveur trouve', v, 'et pas', k.reponse);
    const s = dessiner(k, cor); if (/undefined|NaN/.test(s)) console.log('✗ PAGE', k.n, 'undefined ou NaN :', s.match(/.{60}(undefined|NaN).{40}/)?.[0]); if (/TITRE TROP LONG/.test(s)) console.log('✗ PAGE', k.n, 'titre trop long');
    writeFileSync(SORTIE + `v${pre}.html`, '<!doctype html><meta charset=utf8>' + police.replace('210mm', '1050px').replace('297mm', '1485px') + s); await q.goto('file://' + SORTIE + `v${pre}.html`); await q.evaluate(() => document.fonts.ready);
    const pb = await q.evaluate(() => { const T = [...document.querySelectorAll('text')].filter(x => x.textContent.trim()).map(x => { const r = x.getBoundingClientRect(), z = +x.getAttribute('font-size') * (x.getCTM ? Math.hypot(x.getCTM().a, x.getCTM().b) : 1); return { s: x.textContent, l: r.left + 1, r: r.right - 1, t: r.top + r.height * .24, b: r.bottom - r.height * .2, z, ok: x.closest('[data-ok]') }; }), out = []; for (const a of T) { if (!a.ok && (a.l < 14 || a.r > 1036 || a.t < 10 || a.b > 1476)) out.push('SORT « ' + a.s + ' »'); if (a.z < 13.4 && !a.ok) out.push('PETIT « ' + a.s + ' » ' + a.z.toFixed(1)); } for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], c = T[j]; if (a.ok || c.ok) continue; if (a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b) out.push('SE CROISENT « ' + a.s + ' » et « ' + c.s + ' »'); } return out; });
    if (pb.length) console.log('PAGE', k.n, k.titre || k.nom, '\n   ' + pb.slice(0, 12).join('\n   ') + (pb.length > 12 ? '\n   … ' + pb.length : ''));
    if (gris) await q.addStyleTag({ content: 'svg{filter:grayscale(1)}' }); await q.screenshot({ path: SORTIE + `${pre}${String(k.n).padStart(2, '0')}${cor ? 'c' : ''}${gris ? 'g' : ''}.png` }); tout += k.n + ' '; }
  await b.close(); console.log('fait', tout);
}
