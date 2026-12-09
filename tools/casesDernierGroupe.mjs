// LES DERNIERS MENUS « TOUT, OU UN SEUL » DEVENUS DES CASES (remarque 145).
//
// Rémy : « je peux avoir envie de faire la marche 4 et 6 ». Six exercices
// offraient un menu qui ne prenait qu'une valeur, ou toutes : Bubble Math (les
// tables), Point à point (les calculs), PRISMA (chapitres et thèmes),
// Puissances à relier (les cartes), Solides à dénombrer (ce qu'on compte),
// Problèmes (les niveaux).
//
//   node tools/casesDernierGroupe.mjs
//
// 1 · DANS PRÉPARER : chaque étape offre des cases, plus un menu.
// 2 · DANS LES JEUX : deux valeurs cochées, et le jeu ne pose qu'elles — on le
//     lit à l'écran (les calculs sur les points, les cartes, les niveaux de la
//     campagne) ou dans l'état du jeu (les tables de Bubble Math).

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur: 1280, hauteur: 900 });
try {
    await s.identifier();

    // ── 1 · LES PANNEAUX ────────────────────────────────────────────────────
    console.log('\n── 1 · DANS PRÉPARER ──');
    for (const [exo, ids] of [
        ['calc-bubble-math', { tables: 8 }], ['calc-point-a-point', { famille: 5 }],
        ['calc-prisma', { chapitre: 7, theme: 3 }], ['num-puissances-relier', { famille: 4 }],
        ['geo-solides-denombrer', { aspect: 3 }], ['num-problemes', { niveau: 3 }]
    ]) {
        await s.poserParcours([exo]);
        await dormir(500);
        await s.cliquer('.path-step', `la rangée de ${exo}`);
        await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
        await s.page.waitForSelector('.cfg-field', { state: 'attached', timeout: 10000 });
        await dormir(400);
        for (const [id, n] of Object.entries(ids)) {
            const vu = await s.page.evaluate((id) => ({
                cases: document.querySelectorAll(`input[type="checkbox"][data-param="${id}"]`).length,
                menu: !!document.querySelector(`select[data-param="${id}"]`)
            }), id);
            dire(vu.cases === n && !vu.menu, `${exo} · « ${id} » : ${vu.cases} cases`, vu.menu ? 'le menu est encore là' : '');
        }
        await s.page.reload();
        await dormir(1500);
    }

    // ── 2 · LES JEUX ────────────────────────────────────────────────────────
    console.log('\n── 2 · DANS LES JEUX ──');
    const ouvrir = async (exo, params) => {
        const rate = await s.ouvrirExercice(exo, params, { questions: 4 });
        if (rate) throw new Error(`${exo} : ${rate}`);
        await dormir(1200);
    };

    // POINT À POINT : additions et soustractions, sans le reste.
    await ouvrir('calc-point-a-point', { famille: ['addition', 'soustraction'] });
    const calculs = await s.page.$$eval('.pp-point span', els => els.map(e => e.textContent.trim()));
    const etrangers = calculs.filter(c => !/[+−]/.test(c) || /×|moitié|double|÷/.test(c));
    dire(calculs.length > 0 && !etrangers.length && calculs.some(c => c.includes('+')) && calculs.some(c => c.includes('−')),
        `Point à point, additions + soustractions : ${calculs.length} points, les deux, et rien d'autre`,
        etrangers.length ? `hors choix : ${etrangers.slice(0, 4).join(' ; ')}` : calculs.slice(0, 5).join(' ; '));

    // PUISSANCES À RELIER : l'écriture scientifique et les mots, sans les préfixes.
    await ouvrir('num-puissances-relier', { famille: ['scientifique', 'mots'] });
    const cartes = await s.page.$$eval('.pa-carte', els => els.map(e => e.textContent.trim()));
    const prefixes = cartes.filter(c => /\b(kilo|méga|giga|téra|milli|micro|nano|centi|déci|hecto|déca)\b/i.test(c));
    dire(cartes.length > 0 && !prefixes.length && cartes.some(c => /×/.test(c)) && cartes.some(c => /[a-z]{4}/i.test(c)),
        `Puissances à relier, scientifique + mots : ${cartes.length} cartes, les deux familles, aucun préfixe`,
        prefixes.length ? `préfixes : ${prefixes.join(' ; ')}` : cartes.slice(0, 6).join(' ; '));

    // PRISMA : la campagne, chapitres 3 et 5.
    await ouvrir('calc-prisma', { depart: 'campagne', chapitre: ['3', '5'] });
    await s.page.waitForFunction(() => {
        const h = document.querySelector('.pr-hote');
        return h && h.shadowRoot && /Ch\.\d • Niv\./.test(h.shadowRoot.textContent || '');
    }, null, { timeout: 30000 }).catch(() => {});
    const chapitres = await s.page.evaluate(() => {
        const h = document.querySelector('.pr-hote');
        const t = (h && h.shadowRoot && h.shadowRoot.textContent) || '';
        return [...new Set([...t.matchAll(/Ch\.(\d) • Niv\./g)].map(m => m[1]))].sort();
    });
    dire(chapitres.join(',') === '3,5', 'PRISMA, chapitres 3 et 5 : la campagne ne montre que leurs niveaux',
        chapitres.join(',') || '(aucun niveau)');

    // BUBBLE MATH : la 7 et la 8.
    await ouvrir('calc-bubble-math', { mode: 'tables', tables: [7, 8] });
    const filtre = await s.page.evaluate(() => {
        const h = document.querySelector('#game-layer .aml-hote');
        const g = h && h.jeuArcadeLab && h.jeuArcadeLab.jeu && h.jeuArcadeLab.jeu.jeu();
        return g ? JSON.stringify(g.tableFilter) : '(pas de partie)';
    });
    dire(filtre === '[7,8]', 'Bubble Math, la 7 et la 8 : le jeu tire dans ces deux tables', filtre);

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const e of s.erreurs.slice(0, 3)) console.log('  !', e);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nLES DERNIERS MENUS SE COCHENT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);
