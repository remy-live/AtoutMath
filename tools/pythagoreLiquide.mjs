// LA MARCHE DE L'EAU DE PYTHAGORE, au doigt — remarque 154.
//
// Rémy : « tu peux l'améliorer et l'intégrer en marche pour Pythagore où on
// doit remplir les deux petits carrés ».
//
//   1. Le professeur : la marche « 0 » est dans la liste, DÉCOCHÉE ; cochée,
//      elle prend sa place dans la barre et dans la grille de l'aide.
//   2. L'élève, au téléphone : le geste suit le doigt, la figure lâchée à
//      l'envers se pose, les deux petits carrés se remplissent, la question
//      suivante arrive avec un autre triangle.
//   3. Le geste qui rate : penchée du mauvais côté au clavier, la figure garde
//      de l'eau en haut ; l'indice dit de quel côté pencher, et en le suivant
//      on remplit.
//   4. L'élève par sa porte, dans une séance donnée : jusqu'au bilan.
//   5. Le rythme sous un processeur quatre fois plus lent, et deux photos de
//      plus (le poste, le thème sombre).
//
//   node tools/pythagoreLiquide.mjs

import { ouvrirSonde } from './sonde.mjs';

const dormir = (ms) => new Promise(ok => setTimeout(ok, ms));
let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};
const DEG = Math.PI / 180;
const CASE = 'input[type="checkbox"][data-param="marches"]';

/** Ce que la toile et la note disent. */
const lireEau = (page) => page.evaluate(() => {
    const t = document.querySelector('.pyl-toile');
    return t ? {
        angle: Number(t.getAttribute('aria-valuenow')),
        miroir: t.dataset.miroir === '1',
        rempli: t.dataset.rempli === '1',
        rythme: t.dataset.rythme || '',
        compte: (document.querySelector('[data-eau-compte]') || {}).textContent || '',
        note: (document.querySelector('.py-note') || {}).textContent || '',
        lettres: (document.querySelector('.py-consigne') || {}).textContent || ''
    } : null;
});

/** Un tour au doigt, autour du centre de la toile, de `de` à `a` (en degrés, sens trigonométrique). */
async function tourner(page, de, a, pas = 24) {
    const b = await page.locator('.pyl-toile').boundingBox();
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * 0.35;
    const point = (deg) => [cx + r * Math.cos(deg * DEG), cy - r * Math.sin(deg * DEG)];
    await page.mouse.move(...point(de));
    await page.mouse.down();
    for (let i = 1; i <= pas; i++) { await page.mouse.move(...point(de + (a - de) * i / pas)); await dormir(16); }
    await page.mouse.up();
}

/** Attend la toile pleine ; rend le temps mis, ou null. */
async function attendreRempli(page, plafond = 30000) {
    const t0 = Date.now();
    for (; Date.now() - t0 < plafond; await dormir(250)) {
        const e = await lireEau(page);
        if (e && e.rempli) return (Date.now() - t0) / 1000;
    }
    return null;
}

/**
 * SUIVRE L'INDICE, comme l'élève qui le lit. Rend le temps qu'il a fallu pour
 * remplir après l'avoir suivi, ou null. `miroir` : la figure vue en miroir.
 */
async function suivreIndice(page, indice, miroir) {
    const sens = miroir ? -1 : 1;
    const e = await lireEau(page);
    const nom = (indice.match(/du côté du carré de \[(\w+)\]/) || [])[1];
    if (nom) {
        // Le premier compté est le carré de 3 : le pencher, c'est tourner la
        // simulation dans le sens positif.
        const nomA = (e.compte.match(/^\[(\w+)\]/) || [])[1];
        const signe = nom === nomA ? 1 : -1;
        await auClavier(page, ((180 + signe * sens * 25) % 360 + 360) % 360);
        return attendreRempli(page, 40000);
    }
    if (/trop d'eau/.test(indice)) {
        await auClavier(page, 0);
        await dormir(14000);
        await auClavier(page, miroir ? 190 : 170);
        return attendreRempli(page, 40000);
    }
    if (/Berce/.test(indice)) {
        for (let k = 0; k < 6; k++) {
            await auClavier(page, ((180 + (k % 2 ? 1 : -1) * 15) % 360 + 360) % 360);
            const t = await attendreRempli(page, 2000);
            if (t !== null) return t;
        }
    }
    return null;
}

/** Attend l'indice, ou la toile pleine. */
async function attendreIndice(page, plafond = 30000) {
    const t0 = Date.now();
    for (; Date.now() - t0 < plafond; await dormir(500)) {
        const e = await lireEau(page);
        if (e.rempli) return { rempli: true, indice: '' };
        if (/[Pp]enche|trop d'eau|Retourne|Berce/.test(e.note)) return { rempli: false, indice: e.note, apres: (Date.now() - t0) / 1000 };
    }
    return { rempli: false, indice: '' };
}

/** Au clavier, jusqu'à l'angle d'écran `cible` (multiple de 5). */
async function auClavier(page, cible) {
    await page.locator('.pyl-toile').focus();
    for (let garde = 0; garde < 80; garde++) {
        const a = (await lireEau(page)).angle;
        let d = ((cible - a) % 360 + 540) % 360 - 180;
        if (Math.abs(d) < 3) return;
        await page.keyboard.press(d > 0 ? 'ArrowLeft' : 'ArrowRight');
        await dormir(25);
    }
}

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();

    console.log('\n── 1 · LE PROFESSEUR : LA MARCHE 0, DÉCOCHÉE, PUIS COCHÉE ──');
    await s.poserParcours(['geo-pythagore']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape Pythagore');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.page.waitForSelector(CASE, { timeout: 10000 });
    const lireCases = () => s.page.evaluate((sel) => ({
        cases: [...document.querySelectorAll(sel)].map(c => ({
            v: c.value, coche: c.checked, mot: ((c.closest('label') || {}).innerText || '').trim()
        })),
        // Les bandes de la grille de l'aide : une par marche cochée.
        bandes: [...document.querySelectorAll('[data-apercu] .cfg-g-marche')].length,
        colonnes: [...document.querySelectorAll('[data-apercu] .cfg-g-col')].length,
        sansQcm: [...document.querySelectorAll('[data-apercu] .cfg-g-sans')].map(x => x.textContent.trim())
    }), CASE);
    const avant = await lireCases();
    console.log('   cases :', avant.cases.map(c => `${c.coche ? '☑' : '☐'} ${c.mot}`).join(' · '));
    dire(avant.cases.length === 8, 'huit cases : l\'eau et le pari s\'ajoutent aux six', String(avant.cases.length));
    dire(avant.cases.slice(0, 2).map(c => `${c.v}${c.coche ? '+' : '-'}`).join(' ') === '0- 10-',
        'elles viennent en premier, DÉCOCHÉES — les séances prêtes ne changent pas');
    dire(avant.cases.slice(2).every(c => c.coche), 'les six autres cochées, comme avant');
    // LES RÉGLAGES DE L'EAU NE PARAISSENT QU'AVEC LEUR MARCHE (remarque 156).
    // `atteignable` : visible, ou visible en défilant — le panneau est long au
    // téléphone, et « il faut défiler » n'est pas « caché ».
    const voit = async (sel) => (await s.page.$(sel)) ? (await s.vu(sel)).atteignable : false;
    dire(!(await voit('[data-param="houle"]')) && !(await voit('[data-param="angleEcrit"]')),
        'sans l\'eau ni le pari, ni « l\'équilibriste » ni « écrire la mesure »');
    await s.page.locator(`${CASE}[value="0"]`).check();
    await dormir(500);
    const apres = await lireCases();
    dire(apres.cases[0].coche, 'cochée d\'un geste');
    dire(await voit('[data-param="houle"]') && !(await voit('[data-param="angleEcrit"]')),
        'l\'eau cochée : « l\'équilibriste » paraît, « écrire la mesure » non');
    console.log(`   barre : ${avant.bandes} → ${apres.bandes} bandes ; grille : ${apres.colonnes} colonnes ; « pas de QCM » : ${apres.sansQcm.length}`);
    dire(avant.bandes === 6 && apres.bandes === 7, 'la grille de l\'aide lui donne sa bande', `${avant.bandes} → ${apres.bandes}`);
    await s.page.locator(`${CASE}[value="10"]`).check();
    await dormir(500);
    dire(await voit('[data-param="angleEcrit"]'), 'le pari coché : « écrire la mesure » paraît');
    await s.page.locator('[data-apercu]').scrollIntoViewIfNeeded().catch(() => {});
    await s.photo('[data-apercu]', 'tools/tmp/r154-1-panneau.png', 6).catch(e => console.log('   (photo :', e.message.slice(0, 80), ')'));
    await s.page.keyboard.press('Escape');

    console.log('\n── 2 · L\'ÉLÈVE AU TÉLÉPHONE : TOURNER, LÂCHER, REMPLIR ──');
    await s.ouvrirExercice('geo-pythagore', { marches: ['0'] }, { questions: 3 });
    await s.doitExister('.pyl-toile');
    await dormir(600);
    await s.photo('.py-wrap', 'tools/tmp/r154-2-depart.png');
    const e0 = await lireEau(s.page);
    await tourner(s.page, -90, -60, 10);
    const e1 = await lireEau(s.page);
    dire(e1.angle === 30, 'la figure suit le doigt : 30° dans le sens inverse des aiguilles se lisent 30', `${e1.angle}`);
    const t0 = Date.now();
    await tourner(s.page, -60, 100, 30);         // un demi-tour un peu trop loin : 190°
    await dormir(900);
    const e2 = await lireEau(s.page);
    const attendu = e2.miroir ? 189 : 171;
    dire(Math.abs(e2.angle - attendu) <= 1, 'lâchée à 190°, elle se pose sur sa pente', `${e2.angle}° (miroir : ${e2.miroir})`);
    await s.photo('.py-wrap', 'tools/tmp/r154-3-coule.png');
    // COMME L'ÉLÈVE : il regarde couler, et si l'eau s'arrête avant, il lit
    // l'indice et le suit. Sur seize gestes (tools/bancLiquide.mjs), dix
    // remplissent seuls, six avec l'indice ; la graine de la question change
    // à chaque passage, et l'on tombe tantôt sur l'un, tantôt sur l'autre.
    const vu2 = await attendreIndice(s.page, 30000);
    let duree = vu2.rempli ? 0 : null;
    if (!vu2.rempli && vu2.indice) {
        console.log(`   indice : ${vu2.indice}`);
        duree = await suivreIndice(s.page, vu2.indice, e2.miroir);
    }
    const e3 = await lireEau(s.page);
    console.log(`   compte : ${e3.compte} · rythme (sous-pas, ms par image) : ${e3.rythme}`);
    dire(duree !== null, `les deux petits carrés se remplissent${vu2.rempli ? ', seuls' : ', en suivant l\'indice'}`,
        duree !== null ? `${((Date.now() - t0) / 1000).toFixed(1)} s après le geste` : 'plafond');
    dire(/25 = 16 \+ 9/.test(e3.note) && /HYPOTÉNUSE/.test(e3.note), 'la note dit 25 = 16 + 9, et nomme l\'hypoténuse', e3.note.slice(0, 120));
    dire(/9 sur 9.*16 sur 16.*0 sur 25/.test(e3.compte), 'les carreaux disent 9, 16 et 0', e3.compte);
    await s.photo('.py-wrap', 'tools/tmp/r154-4-rempli.png');

    console.log('\n── 3 · LE GESTE QUI RATE, PUIS L\'INDICE ──');
    for (let i = 0; i < 20 && (await lireEau(s.page) || {}).rempli !== false; i++) await dormir(300);
    const q2 = await lireEau(s.page);
    dire(!!q2 && !q2.rempli, 'la question suivante est posée, l\'eau en bas');
    // Penchée de 25° du côté du petit carré (le carré de 3), AU CLAVIER : la
    // pose ne joue qu'au doigt, et l'on veut le geste raté tel quel.
    const versA = (q2.miroir ? -1 : 1) * 25;
    await auClavier(s.page, ((180 + versA) % 360 + 360) % 360);
    const tRate = Date.now();
    const vu = await attendreIndice(s.page);
    const e4 = await lireEau(s.page);
    console.log(`   au bout de ${((Date.now() - tRate) / 1000).toFixed(0)} s : ${e4.compte}`);
    console.log(`   indice : ${vu.indice}`);
    dire(!vu.rempli && !!vu.indice, 'mal penchée, elle ne se remplit pas, et l\'indice vient quand l\'eau ne bouge plus',
        vu.apres !== undefined ? `${vu.apres.toFixed(0)} s` : '');
    await s.photo('.py-wrap', 'tools/tmp/r154-5-indice.png');
    const tSuivi = await suivreIndice(s.page, vu.indice, q2.miroir);
    dire(tSuivi !== null, 'en suivant l\'indice, les deux se remplissent',
        tSuivi !== null ? `${tSuivi.toFixed(1)} s` : (await lireEau(s.page)).compte);
    dire(s.erreurs.length === 0 && s.fenetresNatives.length === 0, 'aucune erreur de page, aucune fenêtre native',
        [...s.erreurs, ...s.fenetresNatives].join(' | '));

    console.log('\n── 4 · L\'ÉLÈVE PAR SA PORTE : DEUX QUESTIONS, PUIS LE BILAN ──');
    await s.donnerUneSeance([['geo-pythagore', { marches: ['0'], nbItems: 2 }]],
        { imposer: true, politique: { mode: 'apprentissage' } });
    const el = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
    let ici = null;
    for (let k = 0; k < 4 && !ici; k++) {
        await el.faireLaSeance({ immobileMs: 3000, plafondMs: 60000 });
        for (const fin = Date.now() + 4000; !ici && Date.now() < fin; await dormir(300)) ici = await lireEau(el.page);
    }
    dire(!!ici, 'l\'élève est devant la toile');
    let faites = 0;
    for (let q = 0; q < 2 && ici; q++) {
        for (let i = 0; i < 30; i++) { const x = await lireEau(el.page); if (x && !x.rempli) break; await dormir(300); }
        await tourner(el.page, -90, 95, 30);
        if (await attendreRempli(el.page, 35000) !== null) faites++;
        await dormir(3600);
    }
    dire(faites === 2, 'deux questions remplies, au doigt', `${faites}`);
    const fin = await el.faireLaSeance({ immobileMs: 6000, plafondMs: 60000 });
    dire(fin.fin === 'bilan', 'jusqu\'au bilan', fin.fin);
    const journal = await el.page.evaluate(async () => {
        const { journal, EventTypes } = await import('./js/core/journal.js');
        return journal.byType(EventTypes.ATTEMPT).map(ev => ev.payload || ev)
            .filter(p => /Remplir les deux petits carrés/.test(p.questionText || p.question || ''))
            .map(p => p.correct === undefined ? p.isCorrect : p.correct);
    });
    dire(journal.length >= 2 && journal.slice(-2).every(Boolean), 'le journal garde deux réussites « Remplir les deux petits carrés »',
        JSON.stringify(journal.slice(-2)));
    dire(el.erreurs.length === 0, 'aucune erreur de page chez l\'élève', el.erreurs.join(' | '));
    await el.fermer();

    console.log('\n── 4 bis · LE PARI, PAR SA PORTE : UN GAGNÉ, UN PERDU, PUIS LE BILAN ──');
    // UN SEUIL D'UNE BONNE RÉPONSE : sans lui, l'étape de deux questions dont
    // l'une est perdue se termine — à juste titre — sur « Presque… Réessayer »,
    // et la sonde lit « immobile » (vu, remarque 156).
    await s.donnerUneSeance([['geo-pythagore', { marches: ['10'], nbItems: 2, threshold: 1 }]],
        { imposer: true, politique: { mode: 'apprentissage' } });
    const ep = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
    let devant = null;
    for (let k = 0; k < 4 && !devant; k++) {
        await ep.faireLaSeance({ immobileMs: 3000, plafondMs: 60000 });
        for (const fin = Date.now() + 4000; !devant && Date.now() < fin; await dormir(300)) devant = await ep.page.$('[data-pari="pile"]');
    }
    dire(!!devant, 'l\'élève est devant le pari');
    const verdicts = [];
    for (let q = 0; q < 2 && devant; q++) {
        for (let i = 0; i < 30 && !(await ep.page.$('[data-pari="pile"]:not([disabled])')); i++) await dormir(300);
        // L'élève LIT l'angle sous la figure : 90° pile, moins il en manque, plus il en reste.
        const angle = Number(await ep.page.getAttribute('.pyl-toile', 'data-angle'));
        const bon = Math.abs(angle - 90) < 0.01 ? 'pile' : angle < 90 ? 'manque' : 'reste';
        const pari = q === 0 ? bon : (bon === 'pile' ? 'reste' : 'pile');
        await ep.page.locator(`[data-pari="${pari}"]`).click();
        await tourner(ep.page, -90, 95, 30);
        let note = '';
        for (const fin = Date.now() + 30000; Date.now() < fin && !/Pari/.test(note); await dormir(300)) note = await ep.page.textContent('.py-note');
        verdicts.push(`${angle.toFixed(1)}° · parié « ${pari} » · ${note.slice(0, 18)}`);
        if (q === 0) await ep.photo('.py-wrap', 'tools/tmp/r156-1-pari-gagne.png').catch(() => {});
        if (q === 1) await ep.photo('.py-wrap', 'tools/tmp/r156-2-pari-perdu.png').catch(() => {});
        const suite = await ep.page.$('[data-suite]');
        if (suite) await suite.click().catch(() => {}); else await dormir(4800);
    }
    console.log('   ' + verdicts.join('\n   '));
    dire(verdicts.length === 2 && /gagné/.test(verdicts[0]) && /perdu/.test(verdicts[1]), 'le premier pari gagné, le second perdu');
    const finP = await ep.faireLaSeance({ immobileMs: 6000, plafondMs: 60000 });
    dire(finP.fin === 'bilan', 'jusqu\'au bilan — le pari perdu ne se rejoue pas', finP.fin);
    const jp = await ep.page.evaluate(async () => {
        const { journal, EventTypes } = await import('./js/core/journal.js');
        return journal.byType(EventTypes.ATTEMPT).map(ev => ev.payload || ev)
            .filter(p => /Parier sur l'eau/.test(p.questionText || ''))
            .map(p => `${p.correct ? 'juste' : 'faux'}${p.definitif ? ' (définitif)' : ''}`);
    });
    dire(jp.slice(-2).join(' · ') === 'juste · faux (définitif)', 'le carnet garde un pari juste et un pari faux, définitif', jp.slice(-2).join(' · '));
    dire(ep.erreurs.length === 0, 'aucune erreur de page chez l\'élève', ep.erreurs.join(' | '));
    await ep.fermer();

    console.log('\n── 4 ter · L\'ÉQUILIBRISTE : LA FIGURE TANGUE TOUTE SEULE ──');
    await s.ouvrirExercice('geo-pythagore', { marches: ['0'], houle: 'tempete' }, { questions: 2 });
    await s.doitExister('.pyl-toile');
    await dormir(500);
    const lu = () => s.page.getAttribute('.pyl-toile', 'aria-valuenow').then(Number);
    const repos = [await lu(), (await dormir(1500), await lu())];
    dire(repos[0] === repos[1], 'avant le premier geste, rien ne bouge', repos.join(' → '));
    await tourner(s.page, -90, 81, 30);
    const derive = [];
    for (let i = 0; i < 5; i++) { await dormir(700); derive.push(await lu()); }
    console.log(`   lâchée à 171°, sans toucher : ${derive.join(' · ')}`);
    dire(Math.max(...derive) - Math.min(...derive) >= 10, 'en tempête, elle dérive d\'elle-même');
    await s.photo('.pyl-toile', 'tools/tmp/r156-3-tempete.png');

    console.log('\n── 5 · LE RYTHME, PROCESSEUR QUATRE FOIS PLUS LENT ──');
    const cdp = await s.page.context().newCDPSession(s.page);
    await s.ouvrirExercice('geo-pythagore', { marches: ['0'] }, { questions: 2 });
    await s.doitExister('.pyl-toile');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await tourner(s.page, -90, 95, 30);
    await dormir(5000);
    const images = await s.page.evaluate(() => new Promise(ok => {
        let n = 0; const t0 = performance.now();
        const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(n / 2); };
        requestAnimationFrame(f);
    }));
    const lent = await lireEau(s.page);
    const vuLent = await attendreIndice(s.page, 40000);
    let tLent = vuLent.rempli ? 0 : null;
    if (!vuLent.rempli && vuLent.indice) {
        console.log(`   indice : ${vuLent.indice}`);
        tLent = await suivreIndice(s.page, vuLent.indice, lent.miroir);
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log(`   ${images.toFixed(0)} images par seconde ; sous-pas et ms par image : ${lent.rythme} ; `
        + (vuLent.rempli ? 'rempli sans indice' : tLent !== null ? 'rempli en suivant l\'indice' : 'PAS REMPLI'));
    // QUINZE, PAS VINGT : sur cette machine partagée, le même essai a donné 19,
    // 23 et 25 images par seconde d'un passage à l'autre. Quinze est le bas de
    // ce qui coule encore sans à-coups à l'œil.
    dire(images >= 15, 'au moins quinze images par seconde', `${images.toFixed(0)}`);
    dire(tLent !== null, 'et les carrés se remplissent — seuls, ou en suivant l\'indice');

    // Le poste, puis le thème sombre.
    const poste = await ouvrirSonde({ largeur: 1280, hauteur: 800 });
    try {
        await poste.identifier();
        await poste.ouvrirExercice('geo-pythagore', { marches: ['0'] }, { questions: 2 });
        await poste.doitExister('.pyl-toile');
        await tourner(poste.page, -90, 95, 30);
        await dormir(4500);
        await poste.photo('.py-wrap', 'tools/tmp/r154-6-poste.png');
        await poste.page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
        await poste.ouvrirExercice('geo-pythagore', { marches: ['0'] }, { questions: 2 });
        await poste.doitExister('.pyl-toile');
        await tourner(poste.page, -90, 95, 30);
        await dormir(4500);
        await poste.photo('.py-wrap', 'tools/tmp/r154-7-sombre.png');
        dire(poste.erreurs.length === 0, 'au poste et en sombre : aucune erreur de page', poste.erreurs.join(' | '));
    } finally { await poste.fermer(); }
} finally {
    await s.fermer();
}
console.log(rouges ? `\n${rouges} ROUGE(S)` : '\nTOUT EST VERT');
process.exit(rouges ? 1 : 0);
