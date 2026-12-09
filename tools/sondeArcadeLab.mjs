// DIVI-BULLES ET BUBBLE MATH DANS LE LOGICIEL — ce qui compte, ce qui se lit.
//
//   node tools/sondeArcadeLab.mjs [largeur hauteur]
//
// Rémy, remarque 130. Elle ouvre chaque jeu comme une séance (mode imposé), et
// exige :
//   · Divi-Bulles : une vague nettoyée en tirant AU CLAVIER (2, 3, 5, 7) —
//     ou, au téléphone, au DOIGT par la roue des diviseurs — compte pour
//     l'étape ; un mauvais diviseur dit « 2 ne divise pas 35 » ; en Fractions,
//     « 12/18 = 6/9 », peint empilé ;
//   · Bubble Math : des associations justes, tirées à la touche Entrée,
//     comptent ; les couleurs ne suivent pas les familles ; la descente du
//     plafond finit par toucher la ligne de danger ;
//   · aucune fraction peinte À PLAT sur le canevas (chaque fillText est lu) ;
//   · rien au carnet ; en quittant, plus rien ne bouge.
//
// LES RACCOURCIS, ET POURQUOI : la sonde place le héros sous la bulle (une
// bulle rebondit, on ne la suit pas à la flèche sans une boucle d'asservis-
// sement qui mesurerait autre chose) ; elle vise la bille par `updateAim`, le
// chemin même de la souris. Le TIR, lui, part de la touche de l'élève.
// Photos : tools/tmp/lab-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const auDoigt = largeur < 768;
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/lab-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
// CHAQUE TEXTE PEINT SUR UN CANEVAS est relevé, avec sa police : une fraction
// peinte à plat (« 12/18 » en un seul fillText) se voit ici.
await s.page.addInitScript(() => {
    window.__peint = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t) {
        if (window.__peint.length < 20000) window.__peint.push({ t: String(t), font: this.font });
        return f.apply(this, arguments);
    };
});
const dansLeJeu = (code, arg) => s.page.evaluate(([c, a]) => {
    const h = document.querySelector('#game-layer .aml-hote');
    if (!h) return { disparu: true };
    // eslint-disable-next-line no-new-func
    return new Function('r', 'lab', 'g', 'a', c)(h.shadowRoot, h.jeuArcadeLab.jeu, h.jeuArcadeLab.jeu.jeu(), a);
}, [code, arg]);
const journal = (motif) => s.page.evaluate(async (m) => {
    const { journal: j } = await import('./js/core/journal.js');
    const essais = j.all().filter((e) => e.type === 'attempt' && new RegExp(m).test((e.payload && e.payload.questionText) || e.questionText || ''));
    // LE CARNET EST `state.errorHistory`, et l'on JETTE s'il n'est pas un
    // tableau. La première version lisait `state.errors || state.carnet` :
    // aucun des deux n'existe, et « rien au carnet » valait 0 quoi qu'il
    // arrive (docs/frictions.md, 8 décembre).
    const { state } = await import('./js/core/state.js');
    const carnet = state.errorHistory;
    if (!Array.isArray(carnet)) throw new Error('state.errorHistory n\'est pas un tableau : le carnet a changé de nom');
    return { essais: essais.length, faux: essais.filter((e) => !((e.payload || e).correct)).length,
        carnet: carnet.filter((x) => /divi-bulles|bubble-math/i.test(String(x.exoId))).length,
        textes: essais.slice(0, 3).map((e) => (e.payload || e).questionText) };
}, motif);
const peintAPlat = () => s.page.evaluate(() => {
    const plat = window.__peint.filter((p) => /\d\s*\/\s*\d/.test(p.t)).map((p) => p.t);
    window.__peint = [];
    return [...new Set(plat)].slice(0, 6);
});

/**
 * Un tir au doigt, en DEUX GESTES (remarque 143) : un appui LONG ouvre la roue,
 * on glisse vers le diviseur et l'on relâche — il est choisi, rien ne part ;
 * puis un appui COURT au même endroit tire. Avant, le relâché de la roue
 * tirait : choisir et tirer étaient le même geste.
 */
async function tirerAuDoigt(x, y, sens, { choisir = true, tirer = true } = {}) {
    const cdp = await s.page.context().newCDPSession(s.page);
    const t = await s.page.evaluate(() => {
        const c = document.querySelector('#game-layer .aml-hote').shadowRoot.getElementById('gameCanvas').getBoundingClientRect();
        return { x: c.left, y: c.top };
    });
    const [dx, dy] = { 2: [0, -40], 3: [40, 0], 5: [0, 40], 7: [-40, 0] }[sens];
    const p = { x: t.x + x, y: t.y + y };
    // 1 · CHOISIR : appui long (au-delà des 350 ms du moteur), glisser, relâcher.
    // LOIN DES BORDS : la roue s'ouvre centrée sur l'appui mais à 86 px au
    // moins du bord ; appuyer à x = 60 la centrait à 86, et un glissé de 40 px
    // n'en faisait plus que 14 depuis son centre — sous les 16 px du choix.
    // L'élève glisse vers la roue dessinée ; la sonde, elle, doit s'en écarter.
    if (choisir) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
        await dormir(480);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + dx / 2, y: p.y + dy / 2 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + dx, y: p.y + dy }] });
        await dormir(60);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await dormir(40);
    }
    // 2 · TIRER : un appui court, sans bouger.
    if (tirer) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
        await dormir(60);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await cdp.detach();
}

/** Nettoyer la vague en cours de Divi-Bulles, comme un élève qui sait ses tables. */
async function nettoyerUneVague(vagueAttendue) {
    const debut = Date.now();
    let tirs = 0;
    while (Date.now() - debut < 60000) {
        const v = await dansLeJeu(`
            if (g.wave !== a) return { fini: true, vague: g.wave };
            g.invuln = 99; g.lives = 3;
            const b = g.bubbles.find((x) => x.graceTimer <= 0) || g.bubbles[0];
            if (!b) return { attendre: true };
            const cible = g.mathMode === 'frac' ? (function pg(x, y) { return y ? pg(y, x % y) : x; })(b.num, b.den) : b.val;
            const d = [2, 3, 5, 7].find((p) => cible % p === 0);
            g.player.x = Math.max(28, Math.min(lab.dimensions().W - 28, b.x + b.vx * 0.04));
            g.mouseFollowActive = false;
            return { d, x: b.x, y: Math.max(90, b.y + 60) };`, vagueAttendue);
        if (v.disparu) return { tirs, disparu: true };
        if (v.fini) return { tirs, vague: v.vague };
        if (v.attendre || !v.d) { await dormir(150); continue; }
        if (auDoigt) {
            // EN DEUX TEMPS, COMME L'ÉLÈVE (remarque 143) : on ne rouvre la roue
            // que si le diviseur doit changer, puis on relit où est une bulle
            // qu'il divise — elle a bougé pendant l'appui long — et l'on tape.
            const actuel = await dansLeJeu('return g.divisors[g.selectedIdx];');
            if (actuel !== v.d) await tirerAuDoigt(150, 250, v.d, { tirer: false });
            const p = await dansLeJeu(`
                const pg = (x, y) => (y ? pg(y, x % y) : x);
                const b = g.bubbles.find((x) => x.graceTimer <= 0
                    && (g.mathMode === 'frac' ? pg(x.num, x.den) : x.val) % a === 0);
                if (!b) return null;
                return { x: Math.max(28, Math.min(lab.dimensions().W - 28, b.x + b.vx * 0.04)), y: Math.max(90, b.y + 60) };`, v.d);
            if (p) await tirerAuDoigt(p.x, p.y, v.d, { choisir: false });
        } else await s.page.keyboard.press(String(v.d));
        tirs++;
        await dormir(auDoigt ? 260 : 200);
    }
    return { tirs, temps: true };
}

try {
    await s.identifier();

    // ── DIVI-BULLES, NOMBRES ──────────────────────────────────────────────
    let rate = await s.ouvrirExercice('calc-divi-bulles', { mode: 'arith', rythme: 'pose' }, { questions: 3 });
    exiger(!rate, 'Divi-Bulles s\'ouvre', rate || '');
    await s.doitExister('#game-layer .aml-hote', 'la boîte du jeu');
    await dormir(800);
    const pills = await dansLeJeu(`return { modes: r.querySelectorAll('[data-action="mode"]').length,
        rythme: r.querySelectorAll('[data-action="rythme"]').length, titre: r.getElementById('lab-titre').textContent,
        couleurs: g.bubbles.map((b) => b.couleur) };`);
    exiger(pills.modes === 0 && pills.rythme === 0 && /DIVI-BULLES/.test(pills.titre),
        'le mode et le rythme imposés quittent le bandeau ; le jeu s\'appelle Divi-Bulles', JSON.stringify({ ...pills, couleurs: undefined }));
    exiger(pills.couleurs.every((c) => !['#38bdf8', '#a855f7', '#f59e0b', '#10b981'].includes(c)),
        'aucune bulle n\'a la couleur d\'un bouton de diviseur', pills.couleurs.join(' '));
    await s.photo('#game-layer .aml-hote', nom('divi'));

    const v1 = await nettoyerUneVague(1);
    exiger(v1.vague === 2, `la vague 1 se nettoie ${auDoigt ? 'au doigt, par la roue' : 'au clavier'}`, JSON.stringify(v1));
    // UN MAUVAIS DIVISEUR : 2 sur 35 (vague 2 : 24 et 35).
    await dormir(400);
    // AU DOIGT, ON CHOISIT ÷2 D'ABORD (appui long), PUIS on lit où est la bulle
    // et l'on tire d'un appui court : le geste en deux temps dure 600 ms, et
    // une bulle qui rebondit n'attend pas sous le héros (remarque 143).
    if (auDoigt) await tirerAuDoigt(150, 250, 2, { tirer: false });
    const mauvais = await dansLeJeu(`
        const b = g.bubbles.find((x) => x.val % 2 !== 0);
        if (!b) return null;
        g.player.x = b.x; g.mouseFollowActive = false; g.invuln = 99;
        return { val: b.val, x: b.x, y: Math.max(90, b.y + 60) };`);
    if (mauvais) {
        if (auDoigt) await tirerAuDoigt(mauvais.x, mauvais.y, 2, { choisir: false });
        else await s.page.keyboard.press('2');
        let vu = [];
        for (let k = 0; k < 12 && !vu.some((t) => /ne divise pas/.test(t)); k++) { await dormir(80); vu = await dansLeJeu('return lab.textes();'); }
        exiger(vu.includes(`2 ne divise pas ${mauvais.val} ✗`), 'un mauvais diviseur dit « 2 ne divise pas … », plus « … ÷ 2 ✗ »', vu.join(' | '));
    } else exiger(false, 'aucune bulle impaire pour essayer un mauvais diviseur');
    const cDivi = await journal('Divi-Bulles');
    exiger(cDivi.essais === 1 && cDivi.faux === 0 && cDivi.carnet === 0,
        'la vague nettoyée compte pour l\'étape, une fois, et rien au carnet', JSON.stringify(cDivi));
    await s.fermerExercice();

    // ── DIVI-BULLES, FRACTIONS ────────────────────────────────────────────
    rate = await s.ouvrirExercice('calc-divi-bulles', { mode: 'frac', rythme: 'pose' }, { questions: 3 });
    await s.doitExister('#game-layer .aml-hote', 'la boîte du jeu');
    await dormir(800);
    await peintAPlat();
    await dormir(300);
    await s.photo('#game-layer .aml-hote', nom('divi-fractions'));
    const textesFrac = [];
    const f1 = await (async () => {
        const debut = Date.now();
        let r = null;
        while (Date.now() - debut < 2500 && !textesFrac.some((t) => / = \d+\/\d+/.test(t))) {
            r = await nettoyerUneVague(99);
            textesFrac.push(...(await dansLeJeu('return lab.textes();')));
        }
        return r;
    })();
    void f1;
    for (let k = 0; k < 20 && !textesFrac.some((t) => /^\d+\/\d+ = \d+\/\d+$/.test(t)); k++) {
        const v = await dansLeJeu(`g.invuln = 99; const b = g.bubbles[0]; if (!b) return null;
            const pg = (x, y) => (y ? pg(y, x % y) : x); const d = [2, 3, 5, 7].find((p) => pg(b.num, b.den) % p === 0);
            g.player.x = b.x + b.vx * 0.04; g.mouseFollowActive = false; return { d, x: b.x, y: Math.max(90, b.y + 60) };`);
        if (v && v.d) { if (auDoigt) await tirerAuDoigt(v.x, v.y, v.d); else await s.page.keyboard.press(String(v.d)); }
        await dormir(120);
        textesFrac.push(...(await dansLeJeu('return lab.textes();')));
    }
    const egalite = textesFrac.find((t) => /^\d+\/\d+ = \d+\/\d+$/.test(t));
    exiger(!!egalite, 'en Fractions, une simplification s\'écrit « 12/18 = 6/9 »', egalite || [...new Set(textesFrac)].slice(0, 4).join(' | '));
    const platDivi = await peintAPlat();
    exiger(!platDivi.length, 'aucune fraction peinte à plat sur le canevas de Divi-Bulles', platDivi.join(' | '));
    await s.fermerExercice();

    // ── BUBBLE MATH, ÉQUIVALENCES ─────────────────────────────────────────
    rate = await s.ouvrirExercice('calc-bubble-math', { mode: 'equiv' }, { questions: 12 });
    exiger(!rate, 'Bubble Math s\'ouvre', rate || '');
    await s.doitExister('#game-layer .aml-hote', 'la boîte du jeu');
    await dormir(800);
    await peintAPlat();
    await dormir(300);
    await s.photo('#game-layer .aml-hote', nom('bubble-equiv'));
    const platBubble = await peintAPlat();
    exiger(!platBubble.length, 'aucune fraction peinte à plat sur le canevas de Bubble Math', platBubble.join(' | '));
    const lien = await dansLeJeu(`
        const parCle = {};
        for (const ligne of g.grid) for (const it of ligne) if (it) (parCle[it.key] ||= new Set()).add(it.color);
        const cles = Object.keys(parCle);
        const rack = g.rack.filter(Boolean).map((it) => it.label);
        return { cles: cles.length, plusieursCouleurs: cles.filter((k) => parCle[k].size > 1).length, cols: g.cols, rack,
                 ruleHtml: r.getElementById('hud-rule').innerHTML.includes('class="fraction"'),
                 boutons: [...r.querySelectorAll('[data-bille]')].some((b) => b.innerHTML.includes('class="fraction"')) };`);
    exiger(lien.plusieursCouleurs >= Math.min(3, lien.cles), 'les couleurs ne suivent pas les familles (une famille, plusieurs couleurs)', JSON.stringify(lien));
    exiger(lien.ruleHtml, 'la consigne du bas empile « 1/2 »');

    // DES ASSOCIATIONS JUSTES, à la touche Entrée.
    let associations = 0, tirs = 0;
    for (let k = 0; k < 40 && associations < 3; k++) {
        const vise = await dansLeJeu(`
            if (g.gameOver || g.projectile) return null;
            const it = g.rack[g.selectedSlot];
            for (let row = g.rows - 1; row >= 0; row--) for (let col = 0; col < g.cols; col++) {
                const b = g.grid[row] && g.grid[row][col];
                if (!b || !g.isMatch(it, b)) continue;
                const libre = g.getNeighbors(row, col).some(([nr, nc]) => !g.grid[nr][nc] && nr > row);
                if (!libre) continue;
                const p = g.getCellCenter(row, col);
                g.updateAim(p.x, p.y);
                return { row, col };
            }
            g.cycleSlot(1);
            return { suivante: true };`);
        if (vise && !vise.suivante) { await s.page.keyboard.press('Enter'); tirs++; await dormir(700); }
        else await dormir(120);
        associations = (await journal('Bubble Math')).essais;
    }
    const cBubble = await journal('Bubble Math');
    exiger(cBubble.essais >= 3 && cBubble.faux === 0 && cBubble.carnet === 0,
        'chaque association juste compte pour l\'étape, et rien au carnet', `${tirs} tir(s) — ${JSON.stringify(cBubble)}`);

    // LE PLAFOND QUI DESCEND FINIT PAR TOUCHER LA LIGNE DE DANGER — sa page la
    // faisait descendre avec lui.
    const danger = await dansLeJeu(`
        g.resetBoard();
        const m0 = g.getMetrics();
        let bas = 0;
        for (let row = 0; row < g.rows; row++) for (let col = 0; col < g.cols; col++) if (g.grid[row][col]) bas = Math.max(bas, row);
        let k = 0;
        while (g.getCellCenter(bas, 0).y < m0.dangerY - 2 && k < 60) { g.ceilingDrops++; k++; }
        const m1 = g.getMetrics();
        g.updateAim(m1.cannonX, 0);
        return { descentes: k, dangerAvant: m0.dangerY, dangerApres: m1.dangerY };`);
    await s.page.keyboard.press('Enter');
    await dormir(1200);
    const fin = await dansLeJeu(`return { gameOver: g.gameOver, titre: r.getElementById('modal-title').textContent };`);
    exiger(danger.dangerAvant === danger.dangerApres && fin.gameOver && /PLAFOND/.test(fin.titre),
        'la ligne de danger ne bouge pas, et le plafond descendu fait perdre', JSON.stringify({ ...danger, ...fin }));

    // ── AU TÉLÉPHONE : RIEN NE DÉBORDE ────────────────────────────────────
    const bords = await s.page.evaluate(() => {
        const h = document.querySelector('#game-layer .aml-hote'), r = h.shadowRoot, b = h.getBoundingClientRect();
        const hors = [...r.querySelectorAll('#topbar > *, .right-hud > *, #bottom-bar *')].filter((e) => {
            const x = e.getBoundingClientRect();
            return x.width && (x.right > b.right + 1 || x.left < b.left - 1);
        }).map((e) => e.className || e.tagName).slice(0, 6);
        return { hors, page: document.documentElement.scrollWidth - innerWidth };
    });
    exiger(!bords.hors.length && bords.page <= 0, 'les barres du haut et du bas tiennent dans la boîte', JSON.stringify(bords));
    const tailles = await s.page.evaluate(() => window.__peint.filter((p) => /^\d+[×,]?\d*°?$|^\d+$/.test(p.t))
        .map((p) => ({ t: p.t, px: Number(/(\d+(?:\.\d+)?)px/.exec(p.font)[1]) })));
    const plusPetit = tailles.length ? Math.min(...tailles.map((x) => x.px)) : 0;
    const qui = [...new Set(tailles.filter((x) => x.px === plusPetit).map((x) => x.t))].slice(0, 6).join(' ');
    exiger(plusPetit >= 10, 'le texte des billes ne descend pas sous 10 px', `${plusPetit} px (${qui})`);

    // ── EN QUITTANT, PLUS RIEN NE BOUGE ───────────────────────────────────
    await s.fermerExercice();
    rate = await s.ouvrirExercice('calc-divi-bulles', { mode: 'arith' }, { questions: 3 });
    await dormir(600);
    await s.page.evaluate(() => { const h = document.querySelector('#game-layer .aml-hote'); window.__lab = h.jeuArcadeLab.jeu; window.__g = window.__lab.jeu(); });
    await s.fermerExercice();
    await dormir(300);
    const arret = await s.page.evaluate(async () => {
        const g = window.__g;
        const avant = g.bubbles.map((b) => [b.x, b.y]).join();
        await new Promise((ok) => setTimeout(ok, 1200));
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2', key: '2', cancelable: true }));
        return { bouge: g.bubbles.map((b) => [b.x, b.y]).join() !== avant, harpons: g.harpoons.length };
    });
    exiger(!arret.bouge && arret.harpons === 0, 'en quittant : les bulles s\'arrêtent, et le clavier ne tire plus', JSON.stringify(arret));

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nDIVI-BULLES ET BUBBLE MATH TIENNENT DANS LE LOGICIEL.');
