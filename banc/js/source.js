// D'OÙ VIENT L'IMAGE D'UNE PAGE. Trois cas : une image déposée telle quelle, le PDF dessiné par Android, le PDF dessiné par pdf.js.
//
// POURQUOI PAS pdf.js PARTOUT. Nos livres sont faits de photos de cinq millions de points ; pdf.js les décompresse en JavaScript, ce qui
// demande une bonne seconde sur un ordinateur et plusieurs sur une liseuse. Le moteur d'Android le fait dix fois plus vite. pdf.js reste
// là pour l'ordinateur, et pour le PDF qu'Android refuserait d'ouvrir.
import * as M from './magasin.js';
import { surAndroid, pagesDe } from './pont.js';
import { ouEst } from './noyau.js';

let pdfjs = null;
/** pdf.js pèse un mégaoctet et demi : on ne le charge que si l'on en a besoin. */
function chargerPdfjs() {
    if (!pdfjs) pdfjs = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/pdfjs/pdf.min.js'; s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; ok(window.pdfjsLib); }; s.onerror = () => { pdfjs = null; ko(new Error('pdf.js absent')); }; document.head.appendChild(s); });
    return pdfjs;
}
const image = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('image illisible')); i.src = src; });
const parPdfjs = async (octets) => {
    // PAS D'ÉVALUATION DE CODE : une police piégée dans un PDF pouvait en faire exécuter (CVE-2024-4367). Le réglage ferme cette porte.
    const L = await chargerPdfjs(), d = await L.getDocument({ data: octets, isEvalSupported: false }).promise;
    return { pages: d.numPages, fermer: () => d.destroy(), dessiner: async (n, w) => { const p = await d.getPage(n), v = p.getViewport({ scale: 1 }), e = w / v.width, V = p.getViewport({ scale: e }), c = document.createElement('canvas'); c.width = Math.round(V.width); c.height = Math.round(V.height); await p.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: V, background: '#fff' }).promise; p.cleanup(); return c; } };
};
/** @returns {Promise<{ pages: number, dessiner: (n: number, largeur: number) => Promise<CanvasImageSource & { width: number, height: number }>, fermer: () => void }>} */
export async function ouvrirSource(livre, octets) {
    if (livre.parties) { // Un livre en morceaux : chacun ne s'ouvre qu'au moment où l'on y arrive.
        const s = {}; return { pages: livre.pages, fermer: () => Object.values(s).forEach(p => p.then(x => x.fermer()).catch(() => 0)), dessiner: async (n, w) => { const { i, k } = ouEst(livre, n); if (!s[i]) { s[i] = ouvrirSource({ id: livre.parties[i].id, type: 'pdf' }); s[i].catch(() => { delete s[i]; }); } return (await s[i]).dessiner(k, w); } };
    }
    if (livre.type === 'image') {
        let u; const s = surAndroid ? `fichier/${livre.id}` : (u = URL.createObjectURL(new Blob([octets || (await M.lire('octets', livre.id)).octets]))), i = await image(s); return { pages: 1, dessiner: async () => i, fermer: () => u && URL.revokeObjectURL(u) };
    }
    if (surAndroid) {
        const n = pagesDe(livre.id); if (n > 0) return { pages: n, dessiner: (k, w) => image(`page/${livre.id}/${k}?w=${Math.round(w)}`), fermer: () => 0 };
        return parPdfjs(new Uint8Array(await (await fetch(`fichier/${livre.id}`)).arrayBuffer()));
    }
    // UNE COPIE : pdf.js s'approprie le tableau qu'on lui tend et le vide ; les octets rangés doivent rester entiers.
    return parPdfjs(new Uint8Array(octets ? octets.slice(0) : (await M.lire('octets', livre.id)).octets.slice(0)));
}
/** Garder les dernières pages dessinées : revenir en arrière ne redessine rien. `fugace` ne retient pas : cent vignettes vues au passage chasseraient les vraies pages. */
export function avecMemoire(source, combien = 5) {
    const m = new Map(); return { pages: source.pages, fermer: () => { m.clear(); source.fermer(); }, fugace: source.dessiner, dessiner: (n, w) => { const k = `${n}@${Math.round(w)}`; let p = m.get(k); if (p) { m.delete(k); m.set(k, p); return p; } p = source.dessiner(n, w); m.set(k, p); p.catch(() => m.delete(k)); while (m.size > combien) m.delete(m.keys().next().value); return p; } };
}
