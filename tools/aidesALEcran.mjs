// LES AIDES À L'ÉCRAN — l'inventaire par le chemin du professeur et de l'élève (remarque 140).
//
// Rémy : « pour l'aide tu as bien regardé partout ? ». `tools/bullesDAide.mjs`
// lit les textes écrits dans le code ; il ne voit pas ceux qu'une fonction
// bâtit (le code de classe « porte fermée »), ni les notes posées dans les
// gabarits. Celui-ci ouvre les écrans et relève ce qui S'AFFICHE :
//   · les bulles (title, data-infobulle, data-tip) de plus de 220 signes d'un
//     seul tenant, ou qui crient en capitales ;
//   · les notes visibles (p, li, .…note…, .…aide…) de plus de 300 signes, ou
//     en capitales.
// Écrans : Préparer (et le panneau d'une étape, Mode & barème, Code élève,
// Présenter, les quatre fenêtres du menu Réglages), Mes classes, une classe et
// ses onglets, l'accueil de l'élève. Il dit aussi combien de signes chaque
// fenêtre montrait : une fenêtre qui ne s'ouvre pas rend zéro, comme une
// fenêtre sans défaut.
//
//   node tools/aidesALEcran.mjs

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const CRI = /\b[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ]{4,}(?:[\s'’,-]+[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ]{2,}){1,}\b/;
const s = await ouvrirSonde({ largeur: 1430, hauteur: 900 });
const releve = new Map();
const vus = [];

async function relever(page, ecran) {
    const r = await page.evaluate((cri) => {
        const CRI = new RegExp(cri);
        const out = [];
        for (const el of document.querySelectorAll('[title], [data-infobulle], [data-tip]')) {
            const t = el.getAttribute('title') || el.dataset.infobulle || el.dataset.tip || '';
            if ((t.length > 220 && !/\n\s*\n/.test(t)) || (t.length > 30 && CRI.test(t))) out.push({ sorte: 'bulle', t });
        }
        const vu = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
        for (const el of document.querySelectorAll('p, li, [class*="note"], [class*="aide"], [class*="explic"], [class*="consigne"], [class*="dit"]')) {
            if (!vu(el) || el.closest('.infobulle, .cfg-tip, #game-layer')) continue;
            const t = (el.innerText || '').trim();
            if (t.length > 300 || (t.length > 30 && CRI.test(t))) out.push({ sorte: 'note', t, classe: el.className.toString().slice(0, 40) });
        }
        const fen = [...document.querySelectorAll('.modal-overlay, [role=dialog]')].filter(e => e.getBoundingClientRect().height > 0);
        return { out, signes: fen.reduce((n, e) => n + e.innerText.length, 0) };
    }, CRI.source);
    vus.push(`${ecran} (${r.signes} signes en fenêtre)`);
    for (const x of r.out) { const k = x.t.slice(0, 80); if (!releve.has(k)) releve.set(k, { ...x, ecran }); }
}
const fermer = async (page) => { for (let k = 0; k < 3; k++) { await page.keyboard.press('Escape'); await dormir(200); } };

try {
    await s.identifier();
    await s.poserParcours(['calc-add', 'calc-prisma', 'num-rang']);
    await dormir(800);
    await relever(s.page, 'Préparer');
    await s.cliquer('.path-step', 'une étape');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click().catch(() => {});
    await dormir(900);
    await relever(s.page, 'Préparer · réglages d\'une étape');
    await fermer(s.page);
    for (const [sel, nom] of [['#btn-path-policy', 'Mode & barème'], ['#btn-generate-code', 'Code élève'], ['#btn-presentation', 'Présenter']]) {
        if (await s.page.$(sel)) { await s.page.click(sel).catch(() => {}); await dormir(1500); await relever(s.page, `Préparer · ${nom}`); await fermer(s.page); }
    }
    for (const ligne of ['Réglages par défaut', 'Organiser mes chapitres', 'Accès aux jeux', 'Importer']) {
        await s.page.click('#btn-outils-prof').catch(() => {}); await dormir(300);
        const l = s.page.locator('#outils-menu .outils-item', { hasText: ligne });
        if (await l.count()) { await l.click().catch(() => {}); await dormir(1500); await relever(s.page, `Réglages · ${ligne}`); }
        await fermer(s.page);
    }
    await s.page.evaluate(async () => { const { ouvrirEspaceClasses } = await import('./js/ui/espaceClasses.js'); await ouvrirEspaceClasses(); });
    await dormir(2500);
    await relever(s.page, 'Mes classes');
    const carte = s.page.locator('.ec-carte:not(.ec-carte--ajout)').first();
    if (await carte.count()) {
        await carte.click(); await dormir(2500);
        await relever(s.page, 'La classe · Le direct');
        for (const nom of ['Les élèves', 'Les séances', 'Les bilans']) {
            const o = s.page.locator('button', { hasText: nom }).first();
            if (await o.count()) { await o.click().catch(() => {}); await dormir(1800); await relever(s.page, `La classe · ${nom}`); }
        }
    }
    await s.donnerUneSeance(['calc-add'], { imposer: true });
    const e = await s.entrerCommeEleve();
    await dormir(1500);
    await relever(e.page, 'Élève · accueil');
    await e.fermer();

    const liste = [...releve.values()].sort((a, b) => b.t.length - a.t.length);
    console.log(`Écrans parcourus : ${vus.length}\n  ${vus.join('\n  ')}`);
    console.log(`\n${liste.length} aide(s) à revoir`);
    for (const x of liste) console.log(`\n[${x.sorte}] ${x.ecran} · ${x.t.length} signes${CRI.test(x.t) ? ' · CAPITALES' : ''}${x.classe ? ' · .' + x.classe : ''}\n  ${x.t.replace(/\s+/g, ' ').slice(0, 220)}`);
    console.log(`\nerreurs de page : ${s.erreurs.length}`);
    process.exitCode = liste.length ? 1 : 0;
} finally { await s.fermer(); }
