// LA PLACE DU PAVÉ, DE L'ÉNONCÉ ET DU DESSIN — sur six formats d'écran.
//
// Rémy, 14 décembre : « j'ai parfois l'impression que le pavé prend beaucoup
// de place et laisse peu de place à l'énoncé et au dessin, selon l'appareil.
// Il y a parfois beaucoup de vide alors que la figure est petite. »
//
//   node tools/placeDuPave.mjs [--photos]
//
// CE QU'ON RELÈVE, par exercice et par écran, sur la première question au
// pavé (celle qui porte le bandeau d'annonce, donc la plus haute) :
//   · pavé    la part de la hauteur de l'écran prise par le pavé ;
//   · dessin  la hauteur à laquelle la figure est RENDUE, et la part de son
//             cadre que le tracé occupe vraiment (getBBox du contenu, rapportée
//             au cadre) — une figure de 120 px au milieu d'un cadre de 400 px,
//             c'est le « beaucoup de vide » de Rémy ;
//   · vide    la plus grande bande verticale où il n'y a RIEN (ni texte, ni
//             dessin, ni touche), lue au point par `elementFromPoint` sur la
//             colonne du milieu ;
//   · dehors  ce qui dépasse le bas de l'écran.

import { ouvrirSonde } from './sonde.mjs';

const PHOTOS = process.argv.includes('--photos');
const ECRANS = [
    ['petit téléphone', 360, 640], ['téléphone', 390, 844], ['tablette debout', 768, 1024],
    ['tablette couchée', 1024, 768], ['portable', 1280, 800], ['poste', 1440, 900]
];
const CAS = [
    ['geo-pythagore', { aide: 'clavier' }],
    ['mes-aire', { aide: 'clavier' }],
    ['geo-angles-manquants', { aide: 'clavier' }],
    ['geo-thales', { aide: 'clavier' }],
    ['frac-graduation', { aide: 'clavier' }],
    ['don-statistiques', { aide: 'clavier' }],
    ['calc-add', { aide: 'clavier' }]
];

const lignes = [];
for (const [nomEcran, L, H] of ECRANS) {
    const s = await ouvrirSonde({ largeur: L, hauteur: H });
    await s.identifier();
    console.log(`\n${nomEcran} ${L} × ${H}\n${'─'.repeat(92)}`);
    for (const [id, params] of CAS) {
        const raté = await s.ouvrirExercice(id, params, { questions: 4 });
        if (raté) { console.log(`  ?  ${id.padEnd(22)} ${raté}`); continue; }
        await s.page.waitForTimeout(500);
        const m = await s.page.evaluate(() => {
            const H = innerHeight, W = innerWidth;
            const pave = document.querySelector('.numpad-device');
            const p = pave && pave.getBoundingClientRect();
            // LA FIGURE : le plus grand SVG ou canevas visible hors du pavé.
            const figures = [...document.querySelectorAll('#game-layer svg, #game-layer canvas')]
                .filter(el => !(pave && pave.contains(el)))
                .map(el => ({ el, r: el.getBoundingClientRect() }))
                .filter(x => x.r.width > 60 && x.r.height > 60 && x.r.bottom > 0 && x.r.top < H)
                .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
            let fig = null;
            if (figures.length) {
                const { el, r } = figures[0];
                let plein = null;
                if (el.tagName.toLowerCase() === 'svg' && el.getBBox) {
                    try {
                        // LE TRACÉ RAPPORTÉ AU CADRE : la boîte du contenu, en
                        // pixels d'écran, divisée par la boîte du SVG.
                        const b = el.getBBox(), ctm = el.getScreenCTM();
                        if (ctm && b.width) {
                            const w = b.width * ctm.a, h = b.height * ctm.d;
                            plein = { w: Math.round(w), h: Math.round(h), part: Math.round(100 * (w * h) / (r.width * r.height)) };
                        }
                    } catch (e) { /* pas de boîte */ }
                }
                fig = { w: Math.round(r.width), h: Math.round(r.height), haut: Math.round(r.top), plein };
            }
            // LE PLUS GRAND VIDE VERTICAL, sur trois colonnes (¼, ½, ¾).
            const vide = (x) => {
                let pire = 0, debut = null;
                for (let y = 60; y < H; y += 6) {
                    const el = document.elementFromPoint(x, y);
                    const rien = !el || (!el.closest('svg, canvas, button, input, img, .numpad-device')
                        && !(el.childNodes && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())));
                    if (rien) { if (debut === null) debut = y; pire = Math.max(pire, y - debut); } else debut = null;
                }
                return pire;
            };
            return {
                H,
                pave: p ? { haut: Math.round(p.top), h: Math.round(p.height), part: Math.round(100 * p.height / H), dehors: Math.max(0, Math.round(p.bottom - H)) } : null,
                fig,
                vide: Math.max(vide(W * 0.5), vide(W * 0.3)),
                defile: document.scrollingElement.scrollHeight > H + 2
            };
        });
        lignes.push({ ecran: nomEcran, L, H, id, ...m });
        const f = m.fig;
        console.log(`  ${id.padEnd(22)} pavé ${m.pave ? `${String(m.pave.part).padStart(2)} % (${m.pave.h} px)` : '—'.padEnd(12)}`
            + `  dessin ${f ? `${f.w}×${f.h}${f.plein ? `, tracé ${f.plein.part} % du cadre` : ''}` : '—'}`
            + `  vide ${m.vide} px${m.pave && m.pave.dehors ? `  · ${m.pave.dehors} px DEHORS` : ''}`);
        if (PHOTOS) await s.page.screenshot({ path: `tools/tmp/place-${L}x${H}-${id}.png` });
    }
    await s.fermer();
}
const fs = await import('node:fs');
fs.writeFileSync('tools/tmp/placeDuPave.json', JSON.stringify(lignes, null, 1));
console.log('\nrelevé complet : tools/tmp/placeDuPave.json');
