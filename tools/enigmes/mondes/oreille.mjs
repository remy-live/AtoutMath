// node tools/enigmes/mondes/oreille.mjs [--cinquieme | --sixieme | --quatrieme | --classe | --petits | --facile] [n…]
// CE QUE LES LETTRES D'UNE PAGE DISENT QUAND ON LES LIT À LA FILE. Une classe de quatrième lit à voix haute la rangée de boutons, la colonne de casiers, les arrêts du monorail… et rit.
// En sixième puis en quatrième, les lecteurs en ont trouvé un ou deux par chapitre (« F-A-G » sur une règle, « B-I-T » sur une ligne de train, « P-D » en bout de ligne) ; l'épreuve, elle, ne lisait que la réponse. Ici, on relève chaque lettre seule
// de la page avec sa place, on suit les voisines (à droite, en bas, en biais, puis par hauteur et par largeur, comme l'œil), et l'on compare aux mots qu'on ne veut pas voir. Un avertissement, pas un refus : c'est à l'auteur de juger.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';

// La liste existe pour ÉCARTER ces mots des feuilles d'élèves. Trois lettres au moins pour un morceau ; à deux lettres, seulement ce qui se lit d'un trait en bout de rangée.
export const MALSONNANTS = ('BITE BIT TEUB ZOB ZIZI PENIS VERGE COUILL BURNE ANUS ANAL CUL CU CHATTE TEUCH VAGIN CLITO SEXE SEX PORN VIOL PUTE PUTA PUT PETASS SALOP SALAU CATIN CONNE CONNA CON ENCUL NIQUE NIQ NIC NICH BAISE BRANL SUCE PIPE PISSE PIPI CACA CHIE MERD PROUT FESSE FESS '
  + 'PEDE PD GOUIN TAPETT TARLOU FAG NEGR NAIGR NAIG BICO BICOT BOUGN YOUP YOUD BAMBOU RACAIL NAZI HITL KKK FLN OAS SS FN TG FDP NTM PQ LSD SHIT COKE CRACK SIDA FUCK FUK CUM DICK COCU MONGOL DEBIL IDIOT GOGOL TARE MORUE TRUIE GARCE MQ KQ LKQ').split(' ');
// Un sigle ne se voit que s'il est seul : au milieu de douze lettres, « O-A-S » n'est qu'un bruit (vu sur les quatre premiers tomes).
const DEUX = new Set(['PD', 'SS', 'FN', 'TG', 'PQ', 'MQ', 'KQ', 'CU']), SIGLES = new Set(['KKK', 'FLN', 'OAS', 'FDP', 'NTM', 'LSD', 'FAG']);

/** Les morceaux malsonnants d'une suite de lettres, dans les deux sens. Deux lettres ne comptent qu'au bout d'une rangée, ou si la rangée n'en a que deux. */
export const dansLaSuite = (s) => { const R = new Set(), voir = (t, sens) => { for (const m of MALSONNANTS) { const i = t.indexOf(m); if (i < 0 || SIGLES.has(m) && t.length > 5 || m.length === 2 && sens || m.length === 2 && !(DEUX.has(m) && (i === t.length - 2 || t.length === 2))) continue; R.add(m + (sens ? ' (à l’envers)' : '')); } }; voir(s, 0); voir([...s].reverse().join(''), 1); const L = [...R]; return L.filter(a => !L.some(b => b !== a && b.includes(a.split(' ')[0]) && / /.test(a) === / /.test(b))); };

/** Les débuts du mot juste : l'élève écrit les lettres une à une. */
export const debuts = (mot) => { const R = []; for (let k = 3; k < mot.length; k++) if (MALSONNANTS.includes(mot.slice(0, k))) R.push(mot.slice(0, k)); return R; };

/** lettres : [{ c, x, y, h }], le centre et la hauteur de chaque lettre seule. Rend [[la suite lue, ce qu'on y entend, où : rangée, colonne, biais, zigzag]]. */
export const ecouter = (lettres) => { const vues = new Map(), dire = (L, ou) => { const s = L.map(l => l.c).join(''); if (s.length < 2) return; const q = dansLaSuite(s); if (q.length && !vues.has(s)) vues.set(s, [q, ou]); };
  for (const [ux, uy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const suivant = new Map(), dejaSuivi = new Set(), n = Math.hypot(ux, uy); for (const a of lettres) { let mieux = null, d0 = Math.max(260, a.h * 5); for (const b of lettres) { if (b === a) continue; const dx = b.x - a.x, dy = b.y - a.y, le = (dx * ux + dy * uy) / n, ec = Math.abs(dx * uy - dy * ux) / n; if (le <= a.h * .3 || ec > Math.min(a.h, b.h) * (ux && uy ? .35 : .55) || le >= d0) continue; mieux = b; d0 = le; } if (mieux) { suivant.set(a, mieux); dejaSuivi.add(mieux); } }
    for (const a of lettres) { if (dejaSuivi.has(a)) continue; const L = [a]; while (suivant.has(L.at(-1)) && L.length < 40) L.push(suivant.get(L.at(-1))); dire(L, ux && uy ? 'biais' : ux ? 'rangée' : 'colonne'); } }
  if (lettres.length <= 14) { dire([...lettres].sort((a, b) => a.y - b.y || a.x - b.x), 'zigzag'); dire([...lettres].sort((a, b) => a.x - b.x || a.y - b.y), 'zigzag'); }
  return [...vues].map(([s, [q, ou]]) => [s, q, ou]); };

/** Dans la page : chaque lettre écrite seule (dessin ou paragraphe), sauf le pied et le décor. */
export const relever = () => { const R = []; for (const e of document.querySelectorAll('svg text, foreignObject *')) { const s = e.textContent.trim(); if (!/^[A-Z]$/.test(s) || e.children.length && e.tagName !== 'text' || e.closest('.pied,.decor,defs,.cases')) continue; const q = e.getBoundingClientRect(); if (e.tagName !== 'text') { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); if (b.width) { R.push({ c: s, x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2, h: parseFloat(getComputedStyle(e).fontSize) }); continue; } } if (q.width) R.push({ c: s, x: (q.left + q.right) / 2, y: (q.top + q.bottom) / 2, h: q.height * .75 }); } return R; };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { H, TMP, W, html, lesEnigmes, page, polices } = await import('./kit.mjs'), { chromium } = createRequire(import.meta.url)('playwright'), a = (x) => process.argv.includes(x), livre = a('--quatrieme') ? 7 : a('--sixieme') ? 6 : a('--cinquieme') ? 5 : a('--classe') ? 4 : a('--petits') ? 3 : a('--facile') ? 2 : 1, N = process.argv.slice(2).filter(x => /^\d+$/.test(x)).map(Number);
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: W, height: H } }); let n = 0, m = 0;
  for (const P of await lesEnigmes(N.length ? N : null, livre)) { const f = `${TMP}oreille-${livre}.html`; writeFileSync(f, html(page(P, { folio: P.n, solp: 199 }), polices(P))); await pg.goto('file://' + f); const L = await pg.evaluate(relever), R = ecouter(L), D = debuts(P.reponse); n++; if (R.length || D.length) { m++; console.log(P.n, P.nom, '—', P.reponse, '—', [...R.map(([s, q, ou]) => `${ou} ${s} : ${q.join(', ')}`), ...(D.length ? ['le mot commence par ' + D.join(', ')] : [])].join(' ; ')); } }
  console.log(`${n} pages lues, ${m} à relire`); await nav.close(); }
