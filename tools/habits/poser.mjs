// Pose chaque habit sur le vrai logiciel et photographie les mêmes écrans. node poser.mjs [lettres] [écrans]
import { ouvrirSonde } from '../sonde.mjs';
import { readFileSync, mkdirSync, existsSync } from 'fs';
import { HABITS as PREMIERS } from './habits.mjs';
import { HABITS2 } from './habits2.mjs';
const HABITS = [...PREMIERS, ...HABITS2];
const D = 'tools/tmp/habits/vues/', POL = 'tools/tmp/enigmes/polices/', seuls = process.argv[2] || '0ABCDEFGHIJK', ecrans = process.argv[3] || '123456', L = HABITS.filter(h => seuls.includes(h.id)); mkdirSync(D, { recursive: true });
const t0 = Date.now(), dit = (m) => console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', m);
const polices = [...new Map(L.flatMap(h => h.P.flatMap(([d, n, ...w]) => w.map(k => [d + k, [n, k, readFileSync(`${POL}${d}/files/${d}-latin-${k}-normal.woff2`).toString('base64')]])))).values()];
const preparer = (p) => p.evaluate(async (P) => { await Promise.all(P.map(async ([n, k, b]) => { const f = new FontFace(n, Uint8Array.from(atob(b), c => c.charCodeAt(0)), { weight: String(k) }); document.fonts.add(await f.load()); })); window.__h = new CSSStyleSheet(); document.adoptedStyleSheets = [...document.adoptedStyleSheets, window.__h]; const q = document.querySelector('.ec-qui'); if (q) q.textContent = 'Rémy'; }, polices);
const tirer = async (p, no) => { for (const h of L) { await p.evaluate((c) => window.__h.replaceSync(c), h.css); await p.waitForTimeout(140); await p.screenshot({ path: `${D}${h.id}-${no}.jpg`, type: 'jpeg', quality: 92 }); } dit('écran ' + no); };
const s = await ouvrirSonde({ largeur: 1366, hauteur: 820 }), v = (n) => ecrans.includes(n);
try {
  await s.identifier();
  await s.poserParcours(['calc-add', ['num-rang', { nbItems: 3 }], 'geo-cubes-compter', 'geo-trigo-calcul'], { nom: 'Révisions du lundi' }); await s.page.waitForTimeout(900); await preparer(s.page);
  if (v('1')) await tirer(s.page, 1);
  await s.donnerUneSeance([['geo-cubes-compter', { nbItems: 4 }], 'calc-add', ['num-rang', { nbItems: 3 }]], { nom: 'Révisions du lundi', politique: { mode: 'apprentissage' }, accueil: { actif: false } });
  if (/[345]/.test(ecrans)) {
    const e = await s.entrerCommeEleve({ largeur: 1366, hauteur: 820 }); await e.page.waitForTimeout(500); await preparer(e.page);
    if (await e.page.$('.acs-go')) { await e.page.waitForFunction(() => { const b = document.querySelector('.acs-go'); return b && !b.disabled; }, null, { timeout: 15000 }); await e.page.click('.acs-go'); await e.page.waitForTimeout(400); }
    if (v('3')) await tirer(e.page, 3);
    const tel = async (no) => { await e.page.setViewportSize({ width: 390, height: 844 }); await e.page.waitForTimeout(500); await tirer(e.page, no); await e.page.setViewportSize({ width: 1366, height: 820 }); await e.page.waitForTimeout(400); };
    if (v('5')) await tel(5);
    if (v('4')) { await e.page.evaluate(() => window.__h.replaceSync('')); await e.page.click('.path-ouvrir-seance'); await e.page.waitForTimeout(1500); await e.page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetWidth).find(x => /C.est parti/.test(x.innerText)); if (b) b.click(); }); await e.page.waitForTimeout(1500); await tirer(e.page, 4); await tel(6); }
    await e.fermer(); }
  if (v('2')) { await s.page.evaluate(() => window.__h.replaceSync('')); await s.page.click('#top-btn-classe'); await s.page.waitForTimeout(1300); await s.page.evaluate(() => { const q = document.querySelector('.ec-qui'); if (q) q.textContent = 'Rémy'; }); await tirer(s.page, 2); }
} catch (x) { console.log('ARRÊT', x.message.slice(0, 700)); }
console.log('erreurs', s.erreurs?.length || 0, (s.erreurs || []).slice(0, 2).join(' / ').slice(0, 300)); await s.fermer();
