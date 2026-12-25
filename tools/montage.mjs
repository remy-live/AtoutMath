// PLUSIEURS PHOTOS SUR UNE SEULE IMAGE, pour comparer d'un coup d'œil.
//
//     node tools/montage.mjs <sortie.png> <hauteur> <image1.png> <image2.png> …
//
// Trois téléphones et un poste se regardaient en quatre lectures ; Pillow ne
// marche pas ici. Le navigateur, lui, sait coller des images côte à côte.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const [sortie, hauteur, ...images] = process.argv.slice(2);
if (!sortie || !Number(hauteur) || !images.length) {
    console.error('Usage : node tools/montage.mjs <sortie.png> <hauteur> <image.png> …');
    process.exit(1);
}
const nav = await chromium.launch();
const page = await nav.newPage({ viewport: { width: 2600, height: Number(hauteur) + 10 } });
await page.setContent(`<body style="margin:0;background:#777;display:inline-flex;gap:10px">${images.map((f) =>
    `<img style="height:${Number(hauteur)}px" src="data:image/png;base64,${readFileSync(f).toString('base64')}">`).join('')}</body>`);
await page.locator('body').screenshot({ path: sortie });
await nav.close();
console.log(`${sortie} — ${images.length} image(s) côte à côte`);
