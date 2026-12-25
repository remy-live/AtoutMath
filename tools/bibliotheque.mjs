// REMPLIR LA BIBLIOTHÈQUE LIVRÉE (api/lib/bibliotheque/) : node tools/bibliotheque.mjs [--mot-secret]
//
// Les PDF viennent des fabricants d'énigmes (tools/enigmes/) et se posent à la
// main dans le dossier ; ce fichier fait le reste : une vignette par document,
// et il dit ce que le catalogue annonce et qui manque. Avec `--mot-secret`, il
// redemande au logiciel les cinquante pages et leurs corrigés.
// Rien de tout cela n'entre au dépôt (.gitignore) : l'archive livrée le porte.
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { ouvrirSonde } from './sonde.mjs';
const D = 'api/lib/bibliotheque';
const s = await ouvrirSonde({ largeur: 1050, hauteur: 1000 });
try {
    if (process.argv.includes('--mot-secret')) {
        for (const quoi of ['', '-solutions']) {
            const b = await s.page.evaluate(async (corrige) => {
                const { chargerJsPDF } = await import('/js/ui/printSheet.js');
                const m = await import('/js/ui/fiches/motSecret.js'); await m.chargerMotSecret();
                const { teindreDoc, reglerModePolycopie } = await import('/js/ui/ficheRendu.js'); reglerModePolycopie('couleur');
                const J = await chargerJsPDF(); const doc = teindreDoc(new J({ unit: 'mm', format: 'a4', compress: true }));
                const R = m.RENDUS_MOT_SECRET['mot-secret'], boite = { boite: { x: 0, y: 0, w: 210, h: 297 } };
                const items = Array.from({ length: 50 }, (_, i) => ({ meta: { motSecret: { page: i + 1, graine: 'fid', mot: '' } } }));
                (corrige ? R.pagesCorrige(items) : items).forEach((x, i) => { if (i) doc.addPage('a4', 'portrait');
                    if (corrige) R.pdfPage(doc, x, boite); else R.pdfGrille(doc, x, boite, false); });
                return doc.output('datauristring').split(',')[1];
            }, !!quoi);
            writeFileSync(`${D}/mot-secret${quoi}.pdf`, Buffer.from(b, 'base64'));
        }
    }
    for (const doc of JSON.parse(readFileSync(`${D}/catalogue.json`, 'utf8'))) {
        const manque = doc.fichiers.filter(f => !existsSync(`${D}/${f.fichier}`)).map(f => f.fichier);
        if (manque.length) { console.log(`MANQUE  ${doc.id} : ${manque.join(', ')}`); if (manque.length === doc.fichiers.length) continue; }
        const t = mkdtempSync(tmpdir() + '/bib-');
        execFileSync('pdftoppm', ['-r', '50', '-f', '1', '-l', '1', '-singlefile', '-png', `${D}/${doc.fichiers[0].fichier}`, `${t}/v`]);
        const webp = await s.page.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode();
            const c = document.createElement('canvas'); c.width = 260; c.height = Math.round(260 * i.height / i.width);
            const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .8).split(',')[1]; }, readFileSync(`${t}/v.png`).toString('base64'));
        writeFileSync(`${D}/${doc.id}.webp`, Buffer.from(webp, 'base64'));
        console.log(`ok  ${doc.titre} — ` + doc.fichiers.map(f => `${execFileSync('pdfinfo', [`${D}/${f.fichier}`]).toString().match(/Pages:\s+(\d+)/)[1]} p., ${(statSync(`${D}/${f.fichier}`).size / 1048576).toFixed(1)} Mo`).join(' + '));
    }
} finally { await s.fermer(); }
