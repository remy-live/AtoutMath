// BOMBER-MATH DANS LE LOGICIEL — ce qu'on lit, ce qui coûte, ce qui compte.
//
//   node tools/sondeBomberMath.mjs [largeur hauteur] [niveau]
//
// Rémy, remarques 113 à 115. Elle ouvre l'exercice comme une séance (niveau
// imposé), regarde l'accueil du jeu, lance une partie, puis exige :
//   · LISIBLE : aucun calcul de caisse sous 10 px ni plus large que sa caisse,
//     sur une quinzaine d'arènes du niveau (sa page : 7 px, et des calculs à
//     cheval sur la caisse voisine) ; « Devant toi » écrit la caisse que la
//     chouette regarde, avec le vrai moins ; au téléphone, l'arène défile ;
//   · UN PIÈGE COÛTE 100 POINTS, par une vraie bombe posée à la touche Espace ;
//   · TROIS STAGES RÉUSSIS comptent pour l'étape, et rien au carnet ;
//   · en quittant, la boucle et le clavier s'arrêtent.
//
// DEUX RACCOURCIS, ET POURQUOI : la chouette est POSÉE à côté d'un piège (la
// mener à pied à travers une arène tirée au hasard, monstres compris, ferait
// une sonde qui échoue pour d'autres raisons que celle qu'elle mesure) ; et
// les bonnes caisses d'un stage tombent par `destroyCrate`, le chemin même
// que prend la flamme. La bombe, elle, est posée par la touche de l'élève.
// Photos : tools/tmp/bomber-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800', NIVEAU = '5e'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/bomber-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-bomber-math', { niveau: NIVEAU }, { questions: 3 });
    exiger(!rate, 'l\'exercice s\'ouvre', rate || '');
    await s.doitExister('#game-layer .bm-hote', 'la boîte du jeu');
    const dansLOmbre = (f, arg) => s.page.evaluate(([code, a]) => {
        const hote = document.querySelector('#game-layer .bm-hote');
        if (!hote) return { disparu: true };
        // eslint-disable-next-line no-new-func
        return new Function('r', 'pont', 'g', 'a', code)(hote.shadowRoot, hote.jeuBomberMath, hote.jeuBomberMath.jeu.jeu(), a);
    }, [f, arg]);

    // ── L'ACCUEIL DU JEU ──────────────────────────────────────────────────
    const menu = await dansLOmbre(`
        const vu = (sel) => { const el = r.querySelector(sel); return !!el && el.getClientRects().length > 0; };
        return { niveaux: vu('#grade-zone'), jouer: vu('#btn-play'), grade: g.grade,
                 legende: r.querySelector('.legend-box').textContent.replace(/\\s+/g, ' ') };`);
    exiger(!menu.niveaux && menu.jouer && menu.grade === NIVEAU, 'le niveau imposé quitte l\'accueil ; JOUER reste', JSON.stringify({ ...menu, legende: undefined }));
    exiger(/−100 points/.test(menu.legende), 'l\'accueil annonce ce que coûte un piège', menu.legende.slice(0, 120));
    await s.photo('#game-layer .bm-hote', nom('accueil'));

    await dansLOmbre(`r.getElementById('btn-play').click();`);
    await dormir(2600);
    await dansLOmbre(`g.enemies = []; g.spawners = []; g.player.invulnTimer = 999;`);
    await s.photo('#game-layer .bm-hote', nom('jeu'));

    // ── LISIBLE ───────────────────────────────────────────────────────────
    const lecture = await dansLOmbre(`
        const toile = r.getElementById('game-canvas').getBoundingClientRect();
        const hud = r.getElementById('hud').getBoundingClientRect();
        const ctx = g.ctx;
        let min = 99, pire = '', deborde = [], vus = 0, lignes2 = 0;
        const zone = Math.floor(g.tileSize - 2 * 0.07 * g.tileSize - 4);
        for (let k = 0; k < 15; k++) {
            if (k) g.loadStage(1 + (k % 2));
            g.render();
            for (const [cle, m] of g.misesEnCaisse) {
                if (m.empile) continue;
                vus++;
                if (m.lignes.length > 1) lignes2++;
                if (m.taille < min) { min = m.taille; pire = cle.split('|')[0]; }
                ctx.font = '800 ' + m.taille + 'px system-ui, -apple-system, sans-serif';
                const large = Math.max(...m.lignes.map(l => ctx.measureText(l).width));
                if (large > zone + 0.5 || m.lignes.length * m.taille * 1.06 > zone + 0.5) deborde.push(cle.split('|')[0]);
            }
        }
        g.loadStage(1);
        g.enemies = []; g.spawners = []; g.player.invulnTimer = 999;
        return { case: g.tileSize, vue: [g.viewW, g.viewH], toile: [Math.round(toile.width), Math.round(toile.height)],
                 hud: Math.round(hud.height), min, pire, deborde: [...new Set(deborde)], vus, lignes2,
                 tactile: r.getElementById('touch-controls').getClientRects().length > 0 };`);
    console.log(`    case ${lecture.case} px, fenêtre ${lecture.vue.join(' × ')}, bandeau ${lecture.hud} px, ${lecture.vus} calculs vus (${lecture.lignes2} sur plusieurs lignes)`);
    exiger(lecture.case >= 54, 'des cases de 54 px au moins', `${lecture.case} px`);
    exiger(lecture.min >= 10, 'aucun calcul de caisse sous 10 px', `le plus petit : ${lecture.min} px (« ${lecture.pire} »)`);
    exiger(!lecture.deborde.length, 'aucun calcul plus large ou plus haut que sa caisse', lecture.deborde.join(' | '));

    // « DEVANT TOI » : la chouette posée sous une caisse, et la flèche du clavier.
    const devant = await dansLOmbre(`
        for (const [cle, k] of g.cratesMap) {
            const [c, rr] = cle.split(',').map(Number);
            for (const [dc, dr, fleche] of [[0, 1, 'ArrowUp'], [-1, 0, 'ArrowRight'], [1, 0, 'ArrowLeft'], [0, -1, 'ArrowDown']]) {
                const x = c + dc, y = rr + dr;
                if (g.grid[y] && g.grid[y][x] === 0) { g.player.x = x + 0.5; g.player.y = y + 0.5; g.player.dir = 'down'; return { cle, texte: k.text, fleche }; }
            }
        }
        return null;`);
    if (devant) {
        await s.page.keyboard.down(devant.fleche);
        await dormir(140);
        await s.page.keyboard.up(devant.fleche);
        await dormir(120);
        const lu = await dansLOmbre(`return { html: r.getElementById('hud-en-vue').textContent, cle: g.cleDevant };`);
        const attendu = devant.texte.replace(/(^|[\s(])-(?=[\d(x√])/g, '$1−').replace(/ - /g, ' − ');
        exiger(lu.cle === devant.cle && lu.html.includes(attendu) && !/(^|[\s(])-\d/.test(lu.html),
            '« Devant toi » écrit la caisse que la chouette regarde, avec le vrai moins', `${lu.html}`);
        const p = await dansLOmbre(`const t = r.getElementById('game-canvas').getBoundingClientRect();
            return { x: t.left + g.player.x * g.tileSize - g.camX, y: t.top + g.player.y * g.tileSize - g.camY, ts: g.tileSize };`);
        const d = await s.page.evaluate(() => window.devicePixelRatio);
        await s.page.screenshot({ path: nom('chouette'), clip: { x: Math.max(0, p.x - p.ts * 1.6), y: Math.max(0, p.y - p.ts * 1.6), width: p.ts * 3.2, height: p.ts * 3.2 }, scale: 'device' });
        void d;
    } else exiger(false, '« Devant toi » : aucune caisse accessible trouvée');

    // AU TÉLÉPHONE, L'ARÈNE DÉFILE avec la chouette.
    if (lecture.vue[0] < 13 * lecture.case) {
        const cam = await dansLOmbre(`
            g.player.x = 1.5; g.player.y = 1.5; g.render(); const gauche = g.camX;
            g.player.x = 11.5; g.player.y = 9.5; g.render(); const droite = g.camX;
            const dedans = g.player.x * g.tileSize - droite > 0 && g.player.x * g.tileSize - droite < g.viewW;
            g.player.x = 1.5; g.player.y = 1.5;
            return { gauche, droite, dedans };`);
        exiger(cam.gauche === 0 && cam.droite > 0 && cam.dedans, 'au téléphone, l\'arène défile et la chouette reste à l\'écran', JSON.stringify(cam));
    }

    // ── AU DOIGT : la croix fait marcher la chouette, BOMBE pose une bombe ─
    // Un vrai toucher (Input.dispatchTouchEvent), tenu 450 ms sur la flèche
    // droite : sa croix n'écoutait que « touchstart », la nôtre le pointeur.
    if (lecture.tactile) {
        const cdp = await s.page.context().newCDPSession(s.page);
        const centre = async (sel) => s.page.evaluate((q) => {
            const el = document.querySelector('#game-layer .bm-hote').shadowRoot.querySelector(q);
            const b = el.getBoundingClientRect();
            return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
        }, sel);
        await dansLOmbre(`g.loadStage(1); g.enemies = []; g.spawners = []; g.player.invulnTimer = 999; g.grid[1][2] = 0; g.grid[1][3] = 0; g.cratesMap.delete('3,1');`);
        const x0 = await dansLOmbre(`return g.player.x;`);
        const droite = await centre('#dpad-right');
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: droite.x, y: droite.y }] });
        await dormir(450);
        const pendant = await dansLOmbre(`return r.getElementById('dpad-right').classList.contains('active');`);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await dormir(120);
        const x1 = await dansLOmbre(`return { x: g.player.x, lache: !g.touchInput.right };`);
        const bombe = await centre('#btn-touch-bomb');
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bombe.x, y: bombe.y }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await dormir(100);
        const bombes = await dansLOmbre(`const n = g.bombs.length; g.bombs = []; g.player.activeBombs = 0; return n;`);
        exiger(pendant && x1.x - x0 > 0.8 && x1.lache && bombes === 1,
            'au doigt, la croix fait marcher la chouette et le bouton BOMBE pose une bombe',
            `x ${x0.toFixed(2)} → ${x1.x.toFixed(2)}, flèche allumée : ${pendant}, relâchée : ${x1.lache}, bombes : ${bombes}`);
    }

    // ── UN PIÈGE COÛTE 100 POINTS, par une vraie bombe ────────────────────
    const place = await dansLOmbre(`
        g.loadStage(1); g.enemies = []; g.spawners = []; g.player.invulnTimer = 999;
        const souffle = (c, rr) => { const out = []; for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            for (let p = 1; p <= g.player.flameRange; p++) { const x = c + dc * p, y = rr + dr * p;
                if (!g.grid[y] || g.grid[y][x] === 1 || g.grid[y][x] === undefined) break;
                if (g.grid[y][x] === 2) { out.push(x + ',' + y); break; } } } return out; };
        for (let rr = 1; rr < 10; rr++) for (let c = 1; c < 12; c++) {
            if (g.grid[rr][c] !== 0) continue;
            const t = souffle(c, rr);
            if (t.length === 1 && g.cratesMap.get(t[0]).isValid === false) {
                g.player.x = c + 0.5; g.player.y = rr + 0.5; return { c, rr, piege: g.cratesMap.get(t[0]).text, avant: g.score };
            }
        }
        return null;`);
    if (place) {
        await s.page.keyboard.press('Space');
        await dormir(100);
        const posee = await dansLOmbre(`const n = g.bombs.length; g.player.x = 1.5; g.player.y = 1.5; return n;`);
        await dormir(2700);
        const apres = await dansLOmbre(`return { score: g.score, pieges: g.totalTrapsDestroyed, hud: r.getElementById('hud-score').textContent };`);
        exiger(posee === 1 && apres.score - place.avant === -100 && apres.pieges === 1 && /^−100 pts$/.test(apres.hud),
            'une bombe posée à la touche Espace sur un piège coûte 100 points, affichés avec le vrai moins',
            `piège « ${place.piege} » : ${place.avant} → ${apres.score} (« ${apres.hud} »)`);
        await s.photo('#game-layer .bm-hote', nom('piege'));
    } else exiger(false, 'aucune case d\'où ne viser qu\'un piège (relancer)');

    // ── TROIS STAGES RÉUSSIS COMPTENT ─────────────────────────────────────
    for (let k = 0; k < 3; k++) {
        await dansLOmbre(`
            g.enemies = []; g.spawners = []; g.boss = null;
            for (const [cle, v] of [...g.cratesMap]) if (v.isValid) { const [c, rr] = cle.split(',').map(Number); g.destroyCrate(c, rr); }
            g.checkPortalActivation();
            g.player.x = g.portal.c + 0.5; g.player.y = g.portal.r + 0.5;`);
        await dormir(400);
    }
    const compte = await s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js');
        const essais = journal.all().filter(e => e.type === 'attempt' && /Bomber-Math/.test((e.payload && e.payload.questionText) || e.questionText || ''));
        const { state } = await import('./js/core/state.js');
        const carnet = (state.errors || state.carnet || []);
        return { essais: essais.length, faux: essais.filter(e => !((e.payload || e).correct)).length,
                 carnet: Array.isArray(carnet) ? carnet.filter(x => /Bomber/i.test(JSON.stringify(x))).length : 0,
                 exemple: essais[0] && ((essais[0].payload || essais[0]).questionText) };
    });
    exiger(compte.essais === 3 && compte.faux === 0, 'trois stages réussis comptent pour l\'étape, comme des réussites', JSON.stringify(compte));
    exiger(compte.carnet === 0, 'rien au carnet d\'erreurs');

    const page = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    exiger(page <= 0, 'la page ne défile pas en largeur', `${page} px`);

    // ── EN QUITTANT, TOUT S'ARRÊTE ────────────────────────────────────────
    await s.page.evaluate(() => { const h = document.querySelector('#game-layer .bm-hote'); window.__bmJeu = h && h.jeuBomberMath.jeu && h.jeuBomberMath.jeu.jeu(); });
    await s.fermerExercice();
    await dormir(400);
    const fin = await s.page.evaluate(async () => {
        const g = window.__bmJeu;
        if (!g) return { absent: true };
        const t0 = g.globalTime, b0 = g.bombs.length;
        g.state = 'PLAYING';
        await new Promise(ok => setTimeout(ok, 1500));
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', cancelable: true }));
        return { horloge: g.globalTime - t0, bombes: g.bombs.length - b0 };
    });
    exiger(fin.horloge === 0 && fin.bombes === 0, 'en quittant : l\'horloge du jeu s\'arrête et le clavier ne pose plus de bombe', JSON.stringify(fin));

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nBOMBER-MATH TIENT DANS LE LOGICIEL.');
