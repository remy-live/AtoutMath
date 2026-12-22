// LE LIEN COURT, DES DEUX CÔTÉS : le professeur partage, un inconnu ouvre.
//
// Rémy, 22 décembre : « un lien mais qui ne fait pas 1000 caractères. […] Le
// lien le plus court sera le mieux. »
//
//   node tools/sondeLienCourt.mjs [largeur]      (1280 par défaut, 390 au doigt)
//
// Le professeur clique dans SA fenêtre ; la seconde personne est un navigateur
// neuf, sans compte, qui n'a que l'adresse. Rien n'est posé à la main entre les
// deux.

import { resolve } from 'node:path';
import { attendreVrai, ouvrirSonde } from './sonde.mjs';
import { cameraBlanche, cameraQr } from './qrEnCamera.mjs';

const L = Number(process.argv[2]) || 1280;
// LA CAMÉRA DE PAPIER est ouverte vide : le QR n'existe qu'une fois le lien
// donné, et Chromium relit le fichier à chaque ouverture de la caméra.
const CAMERA = `tools/tmp/camera-court-${L}.y4m`;
cameraBlanche(CAMERA);
const s = await ouvrirSonde({ largeur: L, hauteur: L < 768 ? 844 : 900,
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
        `--use-file-for-fake-video-capture=${resolve(CAMERA)}`] });
let mal = 0;
const dit = (ok, quoi, detail = '') => {
    if (!ok) mal++;
    console.log(`  ${ok ? 'ok  ' : 'RATÉ'}  ${quoi}${detail ? '  — ' + detail : ''}`);
};
const S = 'tools/tmp/lien-court-' + L;

// ── LE PROFESSEUR ─────────────────────────────────────────────────────────
await s.identifier();
await s.page.evaluate(async () => {
    (await import('./js/ui/navigation.js')).setTopNavMode('teacher');
});
const attendreLeLien = async () => {
    await s.page.waitForSelector('#partage-lien', { timeout: 10000 });
    return s.page.evaluate(() => ({
        lien: document.querySelector('#partage-lien').value,
        lettres: (document.querySelector('#partage-code') || {}).value || '',
        complet: (document.querySelector('#partage-lien-complet') || {}).value || '',
        panne: (document.querySelector('#partage-panne') || {}).textContent || ''
    }));
};
const fermer = async () => {
    await s.page.click('#partage-fermer');
    await s.page.waitForSelector('#partage-lien', { state: 'detached' });
};
const court = (l) => new RegExp(`^http://127\\.0\\.0\\.1:${s.port}/[A-Z]{4}$`).test(l);

console.log(`\nLE PROFESSEUR (${L} px)`);
await s.poserParcours([
    ['calc-micro-math', { circuit: 'stade', vitesse: 'lente', nbItems: 8 }],
    ['geo-pythagore', { marches: ['1', '2'] }]
], { nom: 'Pour Zoé' });

// 1. UN SEUL EXERCICE, AVEC SES RÉGLAGES : le geste « Lien » de l'étape.
await s.page.click('.path-step:nth-of-type(2) .path-step-toggle, .path-step[data-step-id="e2"] .path-step-toggle');
const boutonLien = s.page.locator('.path-step-gestes button', { hasText: /^Lien$/ }).locator('visible=true');
dit(await boutonLien.count() === 1, 'l\'étape ouverte porte le geste « Lien »');
await boutonLien.click();
const exo = await attendreLeLien();
dit(court(exo.lien), 'un exercice réglé : quatre lettres', `${exo.lien} (sans internet : ${exo.complet.length} caractères)`);
await s.page.screenshot({ path: `${S}-exercice.png` });
await fermer();

// 2. LA SÉANCE ENTIÈRE, puis LA MÊME EN BOÎTE.
const partagerLaSeance = () => s.page.evaluate(() => document.getElementById('btn-generate-code').click());
await partagerLaSeance();
const seance = await attendreLeLien();
dit(court(seance.lien) && seance.lien !== exo.lien, 'la séance : une autre clé', seance.lien);
await fermer();

const jeux = ['calc-sudoku', 'calc-mathodu', 'calc-add', 'calc-micro-math', 'num-rang',
    'calc-bubble-math', 'num-relatifs-addition', 'geo-pythagore', 'calc-mul', 'calc-sub'];
const vrais = await s.page.evaluate(async (ids) => {
    const { getExerciseById } = await import('./js/data/catalog.js');
    return ids.filter(i => getExerciseById(i));
}, jeux);
await s.poserParcours(vrais.map((id, i) => (id === 'geo-pythagore'
    ? [id, { marches: ['1', '2'] }] : id === 'calc-sudoku' ? [id, { taille: 4 }] : [id, { nbItems: 5 + i }])),
{ nom: 'Les jeux de la 6e B' });
await partagerLaSeance();
await attendreLeLien();
await s.page.click('#partage-boite');
// L'ANCIENNE FENÊTRE MET UN INSTANT À PARTIR, case cochée : lue trop tôt, elle
// donnait le lien de la SÉANCE sous le nom de la boîte. On attend qu'il n'en
// reste qu'une, et que son titre dise « boîte ».
await s.page.waitForFunction(() => {
    const l = document.querySelectorAll('#partage-lien');
    return l.length === 1 && /la boîte/.test(l[0].closest('.modal-overlay').textContent);
}, null, { timeout: 10000 });
const boite = await attendreLeLien();
dit(court(boite.lien), `une boîte de ${vrais.length} jeux : quatre lettres`,
    `${boite.lien} (sans internet : ${boite.complet.length} caractères)`);
await s.page.screenshot({ path: `${S}-boite.png` });
// L'ADRESSE DU VRAI SITE EST PLUS LONGUE QUE CELLE D'ESSAI : on la pose dans
// le champ, avec les lettres les plus larges, et rien ne doit être coupé.
const coupe = await s.page.evaluate(() => {
    const c = document.querySelector('#partage-lien'), v = c.value;
    c.value = 'https://atout-math.fr/MWMW';
    const n = c.scrollWidth - c.clientWidth;
    c.value = v;
    return n;
});
dit(coupe <= 0, '« https://atout-math.fr/MWMW » tient dans le champ', `${coupe} px de trop`);
await s.doitSeVoir('#partage-sans-internet summary', '', { defiler: true });
await s.page.click('#partage-sans-internet summary');
await s.doitSeVoir('#partage-lien-complet', '', { defiler: true });
await s.page.screenshot({ path: `${S}-sans-internet.png` });
// DEUX AFFICHES, ET CHACUNE LA SIENNE : le lien court en bas, le lien qui porte
// tout ici. Une seule affiche pour les deux laissait des tablettes sans rien.
const affiche = async (bouton) => {
    const [f] = await Promise.all([s.ctx.waitForEvent('page'), s.page.click(bouton)]);
    const t = await f.evaluate(() => ({ lien: document.querySelector('.lien').textContent, qr: !!document.querySelector('svg'), texte: document.body.innerText }));
    await f.close();
    return t;
};
const horsLigne = await affiche('#partage-imprimer-complet');
dit(horsLigne.lien === boite.complet && horsLigne.qr && /Scanner le QR code/.test(horsLigne.texte), 'l\'affiche des tablettes sans internet porte tout le travail');
const ordinaire = await affiche('#partage-imprimer');
dit(ordinaire.lien === boite.lien && !/Sans internet/.test(ordinaire.texte), 'l\'affiche ordinaire porte le lien court');
const deborde = await s.page.evaluate(() => {
    const m = document.querySelector('#partage-lien').closest('.modal-overlay').firstElementChild;
    return m.scrollWidth - m.clientWidth;
});
dit(deborde <= 0, 'la fenêtre ne déborde pas en largeur', `${deborde} px`);
await fermer();

// 3. LE MÊME TRAVAIL REDONNE LE MÊME LIEN, même après un rechargement.
const enLong = await s.page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const { faireUneBoite } = await import('./js/core/boite.js');
    const p = state.currentPath;
    const lien = Shortcodes.shareUrl(faireUneBoite({ nom: p.name,
        exercices: p.steps.map(x => ({ id: x.exerciseId, overrides: x.overrides, nbItems: x.nbItems })) }));
    const { auServeur } = await import('./js/core/espaceProf.js');
    return { lien, cle: (await auServeur('/teacher/lien', { code: decodeURIComponent(lien.split('code=')[1]) })).cle };
});
const bis = enLong.cle;
dit(bis === boite.lettres, 'partagé deux fois, le même lien', bis);

// 4. SERVEUR MUET : un lien quand même, et on le dit.
await s.page.route('**/api/teacher/lien', r => r.abort());
await s.page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    state.currentPath.name = 'Autre nom';
});
await partagerLaSeance();
const muet = await attendreLeLien();
dit(/\?code=/.test(muet.lien) && /ne répond pas/.test(muet.panne), 'serveur muet : le lien long, et la phrase', muet.panne.trim().slice(0, 80));
await s.page.screenshot({ path: `${S}-panne.png` });
await s.page.unroute('**/api/teacher/lien');
await s.page.click('#partage-reessayer');
await s.page.waitForSelector('#partage-panne', { state: 'detached', timeout: 10000 });
dit(court((await attendreLeLien()).lien), '« Réessayer » rend le lien court');
await fermer();

// ── CELUI QUI REÇOIT ──────────────────────────────────────────────────────
console.log('\nCELUI QUI REÇOIT LE LIEN (aucun compte)');
const erreurs = [];
const inconnu = async () => {
    const ctx = await s.nav.newContext({ viewport: { width: L, height: 844 }, deviceScaleFactor: 2,
        hasTouch: L < 768, isMobile: L < 768 });
    const p = await ctx.newPage();
    p.on('pageerror', e => erreurs.push(String(e).slice(0, 160)));
    p.on('dialog', async d => { erreurs.push('FENÊTRE NATIVE ' + d.message()); await d.dismiss(); });
    return { ctx, p };
};
const pret = (p) => p.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 });

const a = await inconnu();
let voile = null;
a.p.on('domcontentloaded', async () => {
    voile = await a.p.evaluate(() => document.documentElement.classList.contains('depuis-code')).catch(() => null);
});
const t0 = Date.now();
await a.p.goto(exo.lien);
await a.p.waitForFunction(() => document.documentElement.classList.contains('parcours-pret'), null, { timeout: 20000 });
const recu = await a.p.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const sp = state.studentPath;
    return { n: sp.steps.length, id: sp.steps[0].exerciseId, o: sp.steps[0].overrides, adresse: location.href,
        porte: !!document.getElementById('portail') && document.getElementById('portail').offsetParent !== null };
});
dit(recu.n === 1 && recu.id === 'geo-pythagore' && JSON.stringify(recu.o.marches) === '["1","2"]',
    'l\'exercice s\'ouvre, avec ses réglages', `${JSON.stringify(recu.o)} en ${Date.now() - t0} ms`);
dit(voile === true && !recu.porte, 'le voile d\'abord, jamais la porte');
await a.p.screenshot({ path: `${S}-recu-exercice.png` });
await a.ctx.close();

const b = await inconnu();
// La politique du site interdit de relire un `blob:` par `fetch` : on garde
// donc le manifeste au moment où la page le fabrique.
await b.p.addInitScript(() => {
    const faire = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (o) => {
        if (o && /manifest/.test(o.type || '')) o.text().then(t => { window.__manifeste = JSON.parse(t); });
        return faire(o);
    };
});
await b.p.goto(boite.lien.toLowerCase());
await b.p.waitForSelector('#boite-layer .bj-jeu', { timeout: 20000 });
const vu = await b.p.evaluate(async () => ({
    cartes: document.querySelectorAll('.bj-jeu').length,
    titre: (document.querySelector('.bj-titre') || {}).textContent || '',
    adresse: location.href,
    depart: (window.__manifeste || {}).start_url || ''
}));
dit(vu.cartes === vrais.length && /Les jeux de la 6e B/.test(vu.titre), 'la boîte s\'ouvre (lettres en minuscules)', `${vu.cartes} jeux, « ${vu.titre.trim()} »`);
dit(new RegExp(`/\\?${boite.lettres}$`, 'i').test(vu.depart), 'installée, elle se rouvre par le lien court', vu.depart);
await b.p.screenshot({ path: `${S}-recu-boite.png` });
// DÉJÀ OUVERTE UNE FOIS, LE SERVEUR PEUT SE TAIRE : l'icône du téléphone
// ouvre `start_url`, dans un train.
await b.p.route('**/api/**', r => r.abort());
await b.p.goto(vu.depart);
dit(await b.p.waitForSelector('#boite-layer .bj-jeu', { timeout: 15000 }).then(() => true, () => false),
    'rouverte sans serveur : elle s\'ouvre encore');
await b.ctx.close();

// LES LETTRES TAPÉES À LA PORTE, justes puis fausses ; et l'adresse collée.
const c = await inconnu();
await c.p.goto(`http://127.0.0.1:${s.port}/`);
await pret(c.p);
await c.p.waitForSelector('#portail-code', { timeout: 10000 });
const taper = async (t) => { await c.p.fill('#portail-code', t); await c.p.click('#portail-ouvrir'); };
const etat = () => c.p.evaluate(() => (document.getElementById('portail-etat-code') || {}).textContent || '');
const faux = boite.lettres === 'ZZZZ' ? 'XXXX' : 'ZZZZ';
await taper('adieu');
await c.p.waitForTimeout(300);
dit(/aucun parcours/.test(await etat()), 'un mot quelconque est refusé', await etat());
await c.p.route('**/api/lien', r => r.abort());
await taper(seance.lettres.toLowerCase());
await c.p.waitForFunction(() => /internet/.test((document.getElementById('portail-etat-code') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {});
const sansReseau = await etat();
dit(/internet/.test(sansReseau), 'sans réseau, on dit « internet » et non « code faux »', sansReseau || '(rien)');
await c.p.unroute('**/api/lien');
await taper(seance.lettres.toLowerCase());
dit(!!await attendreVrai(c.p, async () => {
    const { state } = await import('./js/core/state.js');
    return !!state.studentPath && state.studentPath.steps.length === 2;
}), 'les quatre lettres tapées ouvrent la séance', seance.lettres.toLowerCase());
await c.ctx.close();
// L'ADRESSE ENTIÈRE, COLLÉE DANS LA FENÊTRE DU CODE. On écrit par le clavier :
// `fill` passerait outre une longueur maximale, qui coupait ici à douze signes.
const k = await inconnu();
await k.p.goto(`http://127.0.0.1:${s.port}/`);
await pret(k.p);
await k.p.evaluate(() => {
    document.getElementById('portail')?.remove();
    document.getElementById('code-modal').style.display = 'flex';
});
await k.p.click('#student-code-input');
await k.p.keyboard.insertText(exo.lien);
await k.p.click('#btn-submit-code');
dit(!!await attendreVrai(k.p, async () => {
    const { state } = await import('./js/core/state.js');
    return !!state.studentPath && state.studentPath.steps.length === 1;
}), 'l\'adresse collée dans « Entrer un code » ouvre l\'exercice');
await k.ctx.close();
// ET DANS LA MAUVAISE CASE, sans identifiant.
const g = await inconnu();
await g.p.goto(`http://127.0.0.1:${s.port}/`);
await g.p.waitForSelector('#portail-code-eleve', { timeout: 15000 });
await pret(g.p);
await g.p.fill('#portail-code-eleve', exo.lettres);
await g.p.click('#portail-connecter');
dit(!!await attendreVrai(g.p, async () => {
    const { state } = await import('./js/core/state.js');
    return !!state.studentPath && state.studentPath.steps.length === 1;
}), 'tapées dans la case du billet, elles ouvrent aussi');
await g.ctx.close();

// LE QR DE LA FENÊTRE, VISÉ AVEC LE SCANNER DE LA PORTE.
const qr = cameraQr(boite.lien, CAMERA);
const h = await inconnu();
await h.p.goto(`http://127.0.0.1:${s.port}/`);
await pret(h.p);
await h.p.click('#portail-scanner');
dit(await h.p.waitForSelector('#boite-layer .bj-jeu', { timeout: 15000 }).then(() => true, () => false),
    'le QR scanné ouvre la boîte', `${qr.taille} × ${qr.taille} carreaux`);
await h.ctx.close();

// UN LIEN FAUX REND LA PORTE, avec la phrase.
const d = await inconnu();
await d.p.goto(`http://127.0.0.1:${s.port}/${faux}`);
const rendu = await d.p.waitForFunction(() => /Aucun travail/.test(
    (document.getElementById('portail-etat-code') || {}).textContent || ''), null, { timeout: 10000 }).then(() => true, () => false);
dit(rendu, 'un lien aux lettres fausses rend la porte, et le dit');
await d.p.screenshot({ path: `${S}-faux.png` });
// L'ANCIEN LIEN ET LE PETIT CODE s'ouvrent toujours.
for (const [nom, adresse] of [['l\'ancien lien « ?code= »', enLong.lien], ['le lien condensé des tablettes', boite.complet], ['un exercice tel quel, « /LETTRES »', null]]) {
    const e = await inconnu();
    const u = adresse || await s.page.evaluate(async () => {
        const { codeCourt } = await import('./js/core/shortcodes.js');
        return `${location.origin}/${codeCourt('calc-add')}-12`;
    });
    await e.p.goto(u);
    const ok = await e.p.waitForFunction(() => document.documentElement.classList.contains('parcours-pret'), null, { timeout: 15000 }).then(() => true, () => false);
    dit(ok, `${nom} s'ouvre`, u.length > 60 ? u.slice(0, 50) + '…' : u);
    await e.ctx.close();
}
await d.ctx.close();

dit(!s.erreurs.length && !erreurs.length && !s.fenetresNatives.length, 'erreurs de page et fenêtres natives : 0',
    [...s.erreurs, ...erreurs, ...s.fenetresNatives].slice(0, 3).join(' | '));
await s.fermer();
console.log(mal ? `\n${mal} RATÉ(S)` : '\nTOUT TIENT');
process.exit(mal ? 1 : 0);
