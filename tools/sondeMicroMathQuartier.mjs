// MICRO MATH — « NOTRE QUARTIER », DE LA CARTE DU PROFESSEUR AU VOLANT DE L'ÉLÈVE.
//
//     node tools/sondeMicroMathQuartier.mjs [largeur]
//
// 1 · CHEZ LE PROFESSEUR, dans Préparer : l'étape Micro Math, ses réglages, le
//     bouton « Choisir sur la carte… ». La recherche et le plan sont servis
//     par le QUARTIER FACTICE (tools/quartierFactice.mjs) à la place de
//     nominatim.openstreetmap.org et overpass-api.de — ce conteneur n'a pas le
//     droit de les appeler. Tout le reste est le vrai chemin : la politique de
//     sécurité de la page, le module chargé à la demande, la fenêtre, le champ
//     caché, le circuit réglé tout seul.
// 2 · CHEZ L'ÉLÈVE : l'exercice ouvert avec le plan que le panneau a rangé,
//     sans aucune réponse du réseau (toute requête vers OpenStreetMap est
//     COMPTÉE, et doit rester à zéro). La sonde conduit à la souris comme un
//     élève qui suit la flèche : elle cherche son chemin dans le plan des rues
//     (jamais la réponse), jusqu'à l'écran de fin.
//
// Photos : tools/tmp/mcm-quartier-<largeur>-*.png.
//
// LE QUARTIER EST RETIRÉ DES RÉGLAGES depuis la remarque 247 (Rémy : « pour
// l'instant on désactive le quartier ») : la partie 1 de cette sonde ne
// passe plus tant qu'il n'est pas remis (voir js/data/calcul.js).

import { ouvrirSonde } from './sonde.mjs';
import { osmFactice, rechercheFactice } from './quartierFactice.mjs';

const largeur = Number(process.argv[2]) || 1280;
const hauteur = largeur < 768 ? 844 : 820;
// DEUX `.mcm-hote` DANS LA PAGE : la vignette de l'aperçu de Préparer (qui
// montre, elle aussi, le quartier) et le jeu. On ne mesure que le jeu.
const JEU = '#game-layer .mcm-hote';
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur, hauteur });
let appelsOsm = 0;
let phaseEleve = false;
await s.page.route(/nominatim\.openstreetmap\.org|overpass-api\.de/, async (route) => {
    if (phaseEleve) appelsOsm++;
    const url = route.request().url();
    const corps = url.includes('nominatim') ? rechercheFactice() : osmFactice();
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(corps) });
});
const violations = [];
s.page.on('console', (m) => { if (/Content Security Policy|Refused to connect/i.test(m.text())) violations.push(m.text().slice(0, 200)); });

try {
    await s.identifier();

    // ── 1 · LE PROFESSEUR CHOISIT LE QUARTIER ─────────────────────────────
    console.log('\n── 1 · DANS PRÉPARER, L\'ÉTAPE MICRO MATH ──');
    await s.poserParcours(['calc-micro-math']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape Micro Math');
    // « Réglages » : au poste, une ICÔNE sur la ligne (son nom est dans
    // `aria-label`) ; sous 820 px, un geste ÉCRIT dans le détail ouvert.
    const roue = largeur < 820 ? '.path-step [data-geste="reglages"]' : '.path-step .path-step-head button[aria-label="Réglages"]';
    await s.doitSeVoir(roue);
    await s.page.locator(roue).first().click();
    await s.page.waitForSelector('.cfg-quartier', { timeout: 10000 });
    await s.doitEtreUnique('[data-quartier-choisir]', 'le bouton de la carte');
    dire((await s.page.locator('[data-quartier-resume]').innerText()).includes('Aucun quartier'), 'au départ : « Aucun quartier choisi »');
    await s.photo('.cfg-quartier', `tools/tmp/mcm-quartier-${largeur}-reglage-vide.png`, 10).catch(() => {});
    await s.page.click('[data-quartier-choisir]');
    await s.page.waitForSelector('[data-quartier-fenetre]', { timeout: 10000 });
    await s.page.fill('[data-qrt="q"]', 'collège des essais');
    await s.page.click('[data-qrt="chercher"]');
    await s.page.waitForSelector('[data-qrt-lieu="0"]', { timeout: 10000 });
    const lieux = await s.page.locator('.qrt-lieu').count();
    dire(lieux === 2, 'la recherche propose les lieux trouvés', `${lieux}`);
    await s.page.click('[data-qrt-lieu="0"]');
    await s.page.waitForSelector('[data-qrt="apercu"]:not([hidden])', { timeout: 15000 });
    const apercu = await s.page.evaluate(() => {
        const c = document.querySelector('[data-qrt="carte"]');
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        const couleurs = new Set();
        for (let i = 0; i < d.length; i += 4 * 97) couleurs.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
        return { couleurs: couleurs.size, resume: document.querySelector('[data-qrt="resume"]').textContent,
            titre: document.querySelector('[data-qrt="titre"]').value };
    });
    console.log('   aperçu :', JSON.stringify(apercu));
    dire(apercu.couleurs >= 4, 'l\'aperçu dessine des rues, des toits, un parc', `${apercu.couleurs} teintes`);
    dire(/7 rues/.test(apercu.resume), 'le résumé compte les rues', apercu.resume);
    await s.photo('[data-quartier-fenetre]', `tools/tmp/mcm-quartier-${largeur}-fenetre.png`, 12).catch(() => {});
    await s.page.fill('[data-qrt="titre"]', 'Autour du collège');
    await s.page.click('[data-qrt="garder"]');
    await dormir(700);
    const panneau = await s.page.evaluate(() => ({
        resume: document.querySelector('[data-quartier-resume]').textContent,
        plan: document.querySelector('input[data-kind="quartier"]').value,
        circuit: document.querySelector('select[data-param="circuit"]').value,
        retirer: !document.querySelector('[data-quartier-retirer]').hidden
    }));
    dire(panneau.resume.startsWith('Autour du collège — 7 rues'), 'le panneau résume le plan, sous le nom choisi', panneau.resume);
    dire(panneau.circuit === 'quartier', 'le circuit passe tout seul sur « Notre quartier »', panneau.circuit);
    dire(panneau.retirer, '« Retirer » apparaît');
    dire(panneau.plan.length > 300 && panneau.plan.length < 30000, 'le plan est dans le champ caché', `${panneau.plan.length} octets`);
    await s.photo('.cfg-quartier', `tools/tmp/mcm-quartier-${largeur}-reglage-plein.png`, 10).catch(() => {});
    dire(violations.length === 0, 'aucune requête refusée par la politique du site', violations.join(' / '));

    // ── 2 · L'ÉLÈVE ROULE DANS LE QUARTIER ────────────────────────────────
    console.log('\n── 2 · L\'ÉLÈVE, AVEC LE PLAN RANGÉ DANS L\'ÉTAPE ──');
    phaseEleve = true;
    const rate = await s.ouvrirExercice('calc-micro-math', { calculs: ['tables', 'relatifs'], circuit: 'quartier', quartier: panneau.plan }, { questions: 1 });
    if (rate) throw new Error(`ouverture : ${rate}`);
    await s.doitEtreUnique(JEU, 'le jeu de l\'élève');
    const ombre = (sel) => s.page.locator(`${JEU} >> ${sel}`);
    await dormir(800);
    const depart = await s.page.evaluate(() => {
        const r = document.querySelector('#game-layer .mcm-hote').shadowRoot;
        const m = document.querySelector('#game-layer .mcm-hote').jeuMicroMath.jeu.moteur;
        return { circuit: m.trackId, bouton: r.querySelector('[data-mcm-circuit="quartier"]')?.textContent,
            presse: r.querySelector('[data-mcm-circuit="quartier"]')?.getAttribute('aria-pressed'),
            osm: !r.querySelector('[data-mcm="osm"]').hidden, carte: r.querySelector('.mcm-petit')?.textContent };
    });
    console.log('   départ :', JSON.stringify(depart));
    dire(depart.circuit === 'quartier' && depart.presse === 'true', 'le jeu part dans le quartier');
    dire(depart.bouton === 'Autour du collège', 'le circuit porte le nom donné par le professeur', depart.bouton);
    dire(depart.osm && /OpenStreetMap/.test(depart.carte || ''), 'OpenStreetMap est cité');
    await s.photo(JEU, `tools/tmp/mcm-quartier-${largeur}-depart.png`, 0);
    await ombre('[data-mcm-bouton="partir"]').click();
    await dormir(3000);

    // LE PLAN DES RUES, en graphe : les sommets des rues et leurs croisements.
    const rues = await s.page.evaluate(() => document.querySelector('#game-layer .mcm-hote').jeuMicroMath.jeu.moteur.track.streetMap.roads.map((r) => r.points));
    const graphe = construireGraphe(rues);
    console.log(`   graphe des rues : ${graphe.noeuds.length} nœuds`);

    await s.page.evaluate(() => {
        const m = document.querySelector('#game-layer .mcm-hote').jeuMicroMath.jeu.moteur;
        window.__chocs = 0;
        const avant = m.sound.playBump.bind(m.sound);
        m.sound.playBump = (i) => { window.__chocs++; return avant(i); };
    });
    const etat = () => s.page.evaluate(() => {
        const m = document.querySelector('#game-layer .mcm-hote').jeuMicroMath.jeu.moteur;
        const v = m.cars[0];
        const g = m.track.gates[0];
        const rc = m.canvas.getBoundingClientRect();
        return { x: v.x, y: v.y, gx: g && g.x, gy: g && g.y, gate: g && g.id, phase: m.phase, rep: m.answeredCount,
            camX: m.camX, camY: m.camY, zoom: m.camZoom, w: m.viewportW, h: m.viewportH, left: rc.left, top: rc.top,
            ecart: g ? Math.round(Math.hypot(g.x - v.x, g.y - v.y)) : 0 };
    });
    let e = await etat();
    const versEcran = (wx, wy) => ({ x: e.left + e.w / 2 + (wx - e.camX) * e.zoom, y: e.top + e.h / 2 + (wy - e.camY) * e.zoom });
    let chemin = [], porte = null;
    const debut = Date.now();
    let dernierRep = 0, depuis = Date.now(), photos = 0, coince = 0, dernierePos = null;
    const durees = [];
    await s.page.mouse.move(e.left + e.w / 2, e.top + e.h / 2 - 100);
    await s.page.mouse.down();
    while (Date.now() - debut < 300000) {
        e = await etat();
        if (e.phase === 'gameover') break;
        if (e.gate !== porte || !chemin.length) { chemin = itineraire(graphe, e, { x: e.gx, y: e.gy }); porte = e.gate; }
        while (chemin.length > 1 && Math.hypot(chemin[0].x - e.x, chemin[0].y - e.y) < 70) chemin.shift();
        const cible = chemin[0] || { x: e.gx, y: e.gy };
        const dx = cible.x - e.x, dy = cible.y - e.y, d = Math.hypot(dx, dy) || 1;
        const r = Math.min(200, Math.max(90, d));
        const p = versEcran(e.x + (dx / d) * r, e.y + (dy / d) * r);
        await s.page.mouse.move(p.x, p.y);
        // Coincé contre un mur : on recalcule l'itinéraire depuis là.
        if (dernierePos && Math.hypot(e.x - dernierePos.x, e.y - dernierePos.y) < 2) { if (++coince > 25) { chemin = []; coince = 0; } } else coince = 0;
        dernierePos = { x: e.x, y: e.y };
        if (e.rep !== dernierRep) { durees.push(Math.round((Date.now() - depuis) / 1000)); depuis = Date.now(); dernierRep = e.rep; chemin = []; }
        if (photos < 3 && Date.now() - debut > 6000 + photos * 20000) { await s.photo(JEU, `tools/tmp/mcm-quartier-${largeur}-balade-${photos}.png`, 0); photos++; }
        await dormir(90);
    }
    await s.page.mouse.up();
    const chocs = await s.page.evaluate(() => window.__chocs);
    console.log(`   calculs : ${e.rep} ; secondes entre deux portiques : ${durees.join(', ')} ; chocs contre les maisons : ${chocs}`);
    dire(e.phase === 'gameover', 'la balade va jusqu\'à l\'écran de fin', `${e.rep} calculs, phase ${e.phase}`);
    await dormir(700);
    await s.photo(JEU, `tools/tmp/mcm-quartier-${largeur}-fin.png`, 0);
    const fin = (await ombre('[data-mcm="fin"]').innerText().catch(() => '')).replace(/\s+/g, ' ');
    console.log('   FIN :', fin.slice(0, 200));
    dire(appelsOsm === 0, 'l\'élève n\'a rien demandé à OpenStreetMap', `${appelsOsm} requête(s)`);
} catch (err) {
    console.log('ERREUR :', err.message);
    rouges++;
}
console.log(`\nerreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} · fenêtres natives : ${s.fenetresNatives.length}`);
rouges += s.erreurs.length + s.fenetresNatives.length;
console.log(rouges ? `${rouges} ROUGE(S)` : 'TOUT EST VERT');
await s.fermer();
process.exit(rouges ? 1 : 0);

// ── Le plan des rues, en graphe, et le plus court chemin ─────────────────
function construireGraphe(rues) {
    const segs = [];
    rues.forEach((pts) => { for (let i = 0; i < pts.length - 1; i++) segs.push({ a: pts[i], b: pts[i + 1], coupes: [0, 1] }); });
    for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
        const { a, b } = segs[i], { a: c, b: d } = segs[j];
        const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
        if (Math.abs(den) < 1e-9) continue;
        const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
        const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { segs[i].coupes.push(t); segs[j].coupes.push(u); }
    }
    const noeuds = [], index = new Map(), voisins = [];
    const id = (p) => {
        const k = `${Math.round(p.x / 8)},${Math.round(p.y / 8)}`;
        if (!index.has(k)) { index.set(k, noeuds.length); noeuds.push(p); voisins.push([]); }
        return index.get(k);
    };
    for (const s of segs) {
        const ts = [...new Set(s.coupes)].sort((x, y) => x - y);
        const pts = ts.map((t) => ({ x: s.a.x + t * (s.b.x - s.a.x), y: s.a.y + t * (s.b.y - s.a.y) }));
        for (let k = 0; k < pts.length - 1; k++) {
            const u = id(pts[k]), v = id(pts[k + 1]);
            if (u === v) continue;
            const l = Math.hypot(pts[k].x - pts[k + 1].x, pts[k].y - pts[k + 1].y);
            voisins[u].push([v, l]); voisins[v].push([u, l]);
        }
    }
    return { noeuds, voisins };
}
function itineraire(g, de, vers) {
    const proche = (p) => g.noeuds.reduce((best, n, i) => (Math.hypot(n.x - p.x, n.y - p.y) < Math.hypot(g.noeuds[best].x - p.x, g.noeuds[best].y - p.y) ? i : best), 0);
    const a = proche(de), b = proche(vers);
    const dist = new Array(g.noeuds.length).fill(Infinity), prec = new Array(g.noeuds.length).fill(-1);
    dist[a] = 0;
    const faits = new Set();
    while (true) {
        let u = -1;
        for (let i = 0; i < dist.length; i++) if (!faits.has(i) && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0 || u === b) break;
        faits.add(u);
        for (const [v, l] of g.voisins[u]) if (dist[u] + l < dist[v]) { dist[v] = dist[u] + l; prec[v] = u; }
    }
    const pts = [];
    for (let u = b; u >= 0; u = prec[u]) pts.unshift(g.noeuds[u]);
    // Le portique est au milieu d'un tronçon : on finit dessus.
    return [...pts, vers];
}
