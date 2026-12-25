// LE LIVRE ENTIER : la couverture, la page qui explique, les dix lieux ; et, à part, le livre du professeur.
//
//     node tools/enigmes/lieux/livre.mjs                  un seul PDF : les énigmes, les coups de pouce, les solutions
//     node tools/enigmes/lieux/livre.mjs --deux           deux PDF : les élèves d'un côté, le professeur de l'autre
//     node tools/enigmes/lieux/livre.mjs --couverture     les pages de garde en images, pour les regarder
//
// Chaque lieu est imprimé à part, puis les PDF sont réunis (pdfunite) : cent treize pages peintes d'un seul coup dépassent ce que le
// navigateur sait garder. LES FONDS SONT ALLÉGÉS : tels quels, le livre pèse 75 Mo ; à 190 points par pouce on ne voit pas de différence
// sur le papier, puisque les lettres, les nombres et les points de mesure restent des traits.
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import * as K from './kit.mjs'; import { LIEUX } from './lieux.mjs'; import { peindre, page, dossier, SORTIE } from './faire.mjs'; import { preparer, pagesEleves, pagesProf, pdf, COMMUNS } from './livret.mjs'; import { couverture, regle, sommaire, TITRE } from './couverture.mjs'; import * as C from './complet.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), VUE = process.argv.includes('--couverture'), DEUX = process.argv.includes('--deux'), b = await chromium.launch();
/** La même image, moins large et plus serrée, gardée à côté de l'originale. */
const atelier = await b.newPage(); await atelier.goto('about:blank');
const alleger = async (f, large, q) => { const s = f.replace(/\.jpg$/, `-${large}.jpg`); if (!existsSync(s)) { const u = await atelier.evaluate(async ([d, w, q]) => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * i.height / i.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); }, ['data:image/jpeg;base64,' + readFileSync(f).toString('base64'), large, q]); writeFileSync(s, Buffer.from(u.split(',')[1], 'base64')); } return s; };
const legers = async (M, large, q) => { const I = {}; for (const [n, f] of Object.entries(M.I)) I[n] = await alleger(f, large, q); return { ...M, I }; };
const uneImage = async (P, nom) => { P.lieu = 'livre'; const f = await peindre(b, P), q = await b.newPage({ viewport: { width: 1050, height: 1485 } }), h = dossier('livre') + nom + '.html'; writeFileSync(h, '<!doctype html><meta charset=utf8><body style="margin:0"><link rel=stylesheet href="file://' + new URL('../../../vendor/outfit/outfit.css', import.meta.url).pathname + '">' + page(P, f, false)); await q.goto('file://' + h); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: SORTIE + nom + '.png' }); await q.close(); };
const manque = LIEUX.filter(L => !existsSync(new URL(L.dossier + '/00.mjs', import.meta.url))).map(L => L.dossier); if (manque.length && !VUE) throw Error('lieux absents : ' + manque.join(', '));
const M = []; for (const L of LIEUX) if (!manque.includes(L.dossier)) M.push(VUE ? await (async () => { const P = (await import('./' + L.dossier + '/00.mjs')).default; P.lieu = L.dossier; return { NOM: L.dossier, LIEU: L, P: [P], I: { 0: await peindre(b, P) } }; })() : await preparer(b, L.dossier));
const premier = Object.fromEntries(LIEUX.map(L => [L.dossier, (M.find(m => m.NOM === L.dossier) || M[0]).I[0]]));
/** Quatre vraies pages, pour montrer comment on joue : une ouverture, une énigme, un carnet, une dernière page. */
const vue = async (d, n, cadre) => { const P = (await import(`./${d}/${String(n).padStart(2, '0')}.mjs`)).default; P.lieu = d; return { s: page(P, await alleger(await peindre(b, P), 1050, .8), false).replace(/^<svg[^>]*>|<\/svg>$/g, ''), cadre }; };
const VUES = [await vue('grenier', 0, [0, 200, 1050, 568]), await vue('foret', 1, [0, 140, 1050, 568]), await vue('gare', 0, [0, 872, 1050, 568]), await vue('cirque', 10, [0, 655, 1050, 568])];
const COUV = { n: 'couverture', cle: 'couverture', dessin: () => couverture(premier) }, REGLE = { n: 'regle', cle: 'regle', dessin: () => regle(VUES) };
const garde = (cle, d) => ({ n: cle, cle, lieu: 'livre', dessin: d }), VUESDOS = [(await vue('grenier', 1)).s, (await vue('cirque', 2)).s, (await vue('chateau', 10)).s];
const EXL = garde('exlibris', C.exlibris), SOM = garde('sommaire', () => C.sommaireEleve(premier)), STOP = garde('stop', C.stop), DOS = garde('dos', () => C.dos(VUESDOS));
if (VUE) { for (const P of [COUV, REGLE, EXL, SOM, STOP, DOS]) { await uneImage(P, 'garde-' + P.cle); console.log(SORTIE + 'garde-' + P.cle + '.png'); } await b.close(); process.exit(0); }
if (!DEUX) { COUV.lieu = REGLE.lieu = 'livre'; const im = async (P, l = 1575) => page(P, await alleger(await peindre(b, P), l, .78), false), L = [await pdf(b, 'livre/u-00', TITRE, await im(COUV, 1890) + await im(EXL) + await im(REGLE) + await im(SOM))], pou = [], sol = [];
  for (const m of M) { const k = String(m.LIEU.n).padStart(2, '0'); L.push(await pdf(b, 'livre/u-' + k, TITRE, C.pagesLieu(await legers(m, 1430, .72)).join(''))); pou.push(C.pagePoucesDe(m)); sol.push(await pdf(b, 'livre/s-' + k, TITRE, C.pagesSolution(await legers(m, 760, .74)).join(''))); }
  L.push(await pdf(b, 'livre/v-1', TITRE, await im(STOP) + pou.join('')), ...sol, await pdf(b, 'livre/v-2', TITRE, C.notions(M) + await im(DOS, 1890))); await b.close();
  const nom = SORTIE + 'les-dix-cles-de-mamie-jo-livre.pdf'; execFileSync('pdfunite', [...L, nom]); const n = +/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [nom]))[1]; if (n !== C.OU.dos) throw Error(`le livre a ${n} pages, le sommaire en annonce ${C.OU.dos}`); console.log(nom, n, 'pages,', Math.round(statSync(nom).size / 1e5) / 10, 'Mo'); process.exit(0); }
COUV.lieu = REGLE.lieu = 'livre'; const eleves = [await pdf(b, 'livre/e-00', TITRE, page(COUV, await peindre(b, COUV), false) + page(REGLE, await alleger(await peindre(b, REGLE), 1575, .74), false))], prof = [], folios = {}; let n = 3;
for (const m of M) { folios[m.NOM] = n; const e = await legers(m, 1575, .74), f = await legers(m, 920, .74), k = String(m.LIEU.n).padStart(2, '0'), L = pagesProf(f, { livre: true, folio: n }); n += L.length; eleves.push(await pdf(b, 'livre/e-' + k, TITRE, pagesEleves(e).join(''))); prof.push(await pdf(b, 'livre/p-' + k, TITRE, L.join(''))); }
prof.unshift(await pdf(b, 'livre/p-00', TITRE + ' : le livre du professeur', sommaire(M, folios, COMMUNS))); await b.close();
for (const [L, nom] of [[eleves, 'les-dix-cles-de-mamie-jo'], [prof, 'les-dix-cles-de-mamie-jo-professeur']]) { execFileSync('pdfunite', [...L, SORTIE + nom + '.pdf']); console.log(nom, Math.round(statSync(SORTIE + nom + '.pdf').size / 1e5) / 10 + ' Mo'); }
