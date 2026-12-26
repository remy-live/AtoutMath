// UN LIVRE EN MORCEAUX DE SIX MÉGAOCTETS :  node tools/enigmes/morceaux.mjs <livre> <dossier des pages> <préfixe : a, p ou n> <largeur en mm> <sortie>
//
// Le chemin qui mène au Drive de Rémy refuse plus de sept mégaoctets d'un coup. On prend les pages déjà photographiées par livre.mjs, on les répartit sans jamais
// dépasser la limite, et chaque morceau porte la carte du livre ENTIER : le Banc d'essai les recolle (« -partie-2-sur-7.pdf ») et sait où il est.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { basename, dirname } from 'node:path'; import { pdfDImages } from '../../banc/js/noyau.js'; import { graver } from './carte.mjs'; import { carteDuLivre } from './cartes.mjs';
const [, , quoi, D, pre, mm, sortie] = process.argv, MAX = 6.2 * 1048576, pt = Math.round(Number(mm) / 25.4 * 7200) / 100;
/** À photocopier : l'image fait 182 × 273 mm au milieu d'un A4, sinon la feuille du collège couperait les bords. */
const u = (v) => Math.round(v / 25.4 * 7200) / 100, cadre = pre === 'n' ? [u(210), u(297), u(14), u(12), u(182), u(273)] : undefined;
/** La taille d'un JPEG se lit dans son en-tête : le premier marqueur SOF. */
const taille = (b) => { for (let i = 2; i < b.length;) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xC0 && m <= 0xC3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; i += 2 + l; } throw new Error('JPEG illisible'); };
const P = readdirSync(D).filter(f => new RegExp(`^${pre}\\d{3}\\.jpg$`).test(f)).sort().map(f => { const jpeg = readFileSync(`${D}/${f}`); return { ...taille(jpeg), jpeg, pt, cadre }; }), total = P.reduce((s, p) => s + p.jpeg.length, 0), N = Math.ceil(total / MAX * 1.04), lots = []; let lot = [], poids = 0;
for (const p of P) { if (poids + p.jpeg.length > total / N * 1.02 && lots.length < N - 1) { lots.push(lot); lot = []; poids = 0; } lot.push(p); poids += p.jpeg.length; } lots.push(lot); const carte = await carteDuLivre(quoi); mkdirSync(dirname(sortie), { recursive: true });
lots.forEach((l, i) => { const f = `${sortie}-partie-${i + 1}-sur-${lots.length}.pdf`; writeFileSync(f, pdfDImages(l)); graver(f, carte); const t = readFileSync(f).length; if (t > 6.9 * 1048576) throw new Error('trop lourd : ' + f); console.log(basename(f), l.length, 'pages', (t / 1048576).toFixed(1), 'Mo'); });
