// LES DESSINS EN RELIEF DES PETITS — refait enigmes/relief/*.webp avec les seuls dessins employés par enfants/.
//
//     npm pack @iconify-json/fluent-emoji   puis   node tools/enigmes/relief.mjs <…/package/icons.json>
//
// RÉMY, 24 décembre : « Améliore les graphismes de la partie enfant ». Ce sont les mêmes dessins, en version à lumières et
// dégradés. Leurs ombres sont des filtres SVG, que le PDF rend en escalier : on les peint une fois pour toutes en image, à la
// taille où la page la plus grande les emploie (200 points par pouce), et pas davantage : le PDF doit rester envoyable.

import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { charger, dessiner, TAILLES } from './outils-enfants.mjs';
const ICI = new URL('.', import.meta.url).pathname, source = process.argv[2], D = ICI + '../../enigmes/relief/', { chromium } = createRequire(import.meta.url)('playwright');
if (!source) { console.log('usage : node tools/enigmes/relief.mjs <icons.json du paquet @iconify-json/fluent-emoji>'); process.exit(1); }
const TOUS = JSON.parse(readFileSync(source, 'utf8')).icons; for (const q of await charger('enfants')) dessiner(q, true);
const L = Object.entries(TAILLES).map(([n, s]) => { if (!TOUS[n]) throw Error('le paquet n\'a pas : ' + n); return [n, Math.round(Math.min(640, Math.max(128, s * 1.575))), TOUS[n].body]; });
mkdirSync(D, { recursive: true }); for (const f of readdirSync(D)) if (!TAILLES[f.replace('.webp', '')]) rmSync(D + f);
const b = await chromium.launch(), q = await b.newPage(); let poids = 0;
for (const [n, px, corps] of L) { const u = await q.evaluate(async ([px, s]) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(i, 0, 0, px, px); return c.toDataURL('image/webp', .93); }, [px, `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 32 32">${corps}</svg>`]); writeFileSync(D + n + '.webp', Buffer.from(u.split(',')[1], 'base64')); poids += statSync(D + n + '.webp').size; }
await b.close(); console.log(L.length, 'dessins,', Math.round(poids / 1024), 'Ko');
