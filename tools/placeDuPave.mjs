// LA PLACE DU PAVÉ, DE L'ÉNONCÉ ET DU DESSIN — sur six formats d'écran.
//
// Rémy, 14 décembre : « j'ai parfois l'impression que le pavé prend beaucoup
// de place et laisse peu de place à l'énoncé et au dessin, selon l'appareil.
// Il y a parfois beaucoup de vide alors que la figure est petite. »
//
//   node tools/placeDuPave.mjs [--photos]
//   node tools/placeDuPave.mjs --tous --ecran 390x844 --sortie tools/tmp/x.json
//        TOUT LE CATALOGUE sur un écran (Rémy : « mesure TOUS les exercices »).
//        Trois écrans se lancent en parallèle, chacun avec son serveur.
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
const arg = (nom) => { const i = process.argv.indexOf(nom); return i > 0 ? process.argv[i + 1] : null; };
const TOUS = process.argv.includes('--tous');
const SORTIE = arg('--sortie') || 'tools/tmp/placeDuPave.json';
let ECRANS = [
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

if (arg('--ecran')) {
    const [L, H] = arg('--ecran').split('x').map(Number);
    ECRANS = [[`${L}×${H}`, L, H]];
}
let CAS_MESURES = CAS;
if (TOUS) {
    const { exercices } = await import('../js/data/catalog.js');
    CAS_MESURES = exercices.map(e => [e.id, {}]);
}
// `--ids a,b,c` : quelques exercices seulement, pour remesurer ce qu'on corrige.
if (arg('--ids')) CAS_MESURES = arg('--ids').split(',').map(id => [id, {}]);

const lignes = [];
for (const [nomEcran, L, H] of ECRANS) {
    const s = await ouvrirSonde({ largeur: L, hauteur: H });
    await s.identifier();
    console.log(`\n${nomEcran} ${L} × ${H}\n${'─'.repeat(92)}`);
    for (const [id, params] of CAS_MESURES) {
      // UN EXERCICE QUI PLANTE N'ARRÊTE PAS LE BALAYAGE : sur 322, il y en a
      // toujours un dont la page se ferme ou dont l'évaluation dépasse.
      try {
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
            // LE VIDE EST UNE BANDE OÙ IL N'Y A RIEN SUR TOUTE LA LARGEUR. Lu
            // d'abord sur une seule colonne de pixels, il tombait au poste dans
            // l'allée entre l'énoncé et le pavé, et sur la tablette à côté du
            // pavé centré : « 738 px vides » sur des dizaines d'exercices,
            // l'écran entier, alors que la page était pleine (balayage du
            // catalogue, 14 décembre). Une rangée est vide si AUCUN de onze
            // points, de 5 % à 95 % de la largeur, ne touche quoi que ce soit.
            // UNE BOÎTE PEINTE COMPTE AUSSI : le plateau du Pousseur est fait de
            // cases colorées en CSS, sans texte ni image, et passait pour vide.
            // On remonte jusqu'à la zone de jeu en cherchant un fond qui n'est
            // ni transparent ni celui de la page, sur une boîte plus petite
            // que l'écran.
            const peinte = (el) => {
                for (let e = el; e && e.id !== 'game-layer' && e !== document.body; e = e.parentElement) {
                    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
                    if (r.width * r.height > 0.6 * W * H) break;
                    if (cs.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) return true;
                }
                return false;
            };
            const occupe = (x, y) => {
                const el = document.elementFromPoint(x, y);
                // UN JEU DANS UNE RACINE D'OMBRE (Star Multi, PRISMA, Bomber-Math…)
                // se lit de dehors comme son hôte, une boîte vide : on le
                // compte comme plein.
                return !!el && (!!el.shadowRoot || !!el.closest('svg, canvas, button, input, img, select, textarea, .numpad-device')
                    || (el.childNodes && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
                    || peinte(el));
            };
            // LE HAUT ET LE BAS : une question centrée partage son vide en deux,
            // une question collée en haut le garde tout en dessous (Prio-Bot,
            // tablette : 760 px sous la consigne). On note les deux marges.
            let premiere = null, derniere = null;
            const vide = () => {
                const haut = (document.querySelector('.game-header, .game-top, header') || { getBoundingClientRect: () => ({ bottom: 60 }) })
                    .getBoundingClientRect().bottom;
                let pire = 0, debut = null;
                for (let y = Math.max(60, haut + 4); y < H; y += 6) {
                    let rien = true;
                    for (let k = 0; k <= 10 && rien; k++) if (occupe(W * (0.05 + 0.09 * k), y)) rien = false;
                    if (!rien) { if (premiere === null) premiere = { y, haut }; derniere = y; }
                    if (rien) { if (debut === null) debut = y; pire = Math.max(pire, y - debut); } else debut = null;
                }
                return pire;
            };
            return {
                H,
                pave: p ? { haut: Math.round(p.top), h: Math.round(p.height), part: Math.round(100 * p.height / H), dehors: Math.max(0, Math.round(p.bottom - H)) } : null,
                fig,
                vide: vide(),
                marges: premiere ? { haut: Math.round(premiere.y - premiere.haut), bas: Math.round(H - derniere) } : null,
                defile: document.scrollingElement.scrollHeight > H + 2
            };
        });
        lignes.push({ ecran: nomEcran, L, H, id, ...m });
        const f = m.fig;
        console.log(`  ${id.padEnd(22)} pavé ${m.pave ? `${String(m.pave.part).padStart(2)} % (${m.pave.h} px)` : '—'.padEnd(12)}`
            + `  dessin ${f ? `${f.w}×${f.h}${f.plein ? `, tracé ${f.plein.part} % du cadre` : ''}` : '—'}`
            + `  vide ${m.vide} px${m.pave && m.pave.dehors ? `  · ${m.pave.dehors} px DEHORS` : ''}`);
        if (PHOTOS) await s.page.screenshot({ path: `tools/tmp/place-${L}x${H}-${id}.png` });
        if (TOUS && lignes.length % 20 === 0) (await import('node:fs')).writeFileSync(SORTIE, JSON.stringify(lignes, null, 1));
      } catch (e) {
        console.log(`  !  ${id.padEnd(22)} ${String(e.message || e).split('\n')[0].slice(0, 90)}`);
        lignes.push({ ecran: nomEcran, L, H, id, erreur: String(e.message || e).split('\n')[0].slice(0, 200) });
      }
    }
    await s.fermer();
}
const fs = await import('node:fs');
fs.writeFileSync(SORTIE, JSON.stringify(lignes, null, 1));
console.log(`\nrelevé complet : ${SORTIE}`);
