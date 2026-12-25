// LE VOLET DE DROITE NE CACHE JAMAIS CE QU'IL OUVRE (remarque 270).
//
//     node tools/sondeVolet.mjs [largeur …]        sans largeur : 390, 720, 1024 et 1366
//
// RÉMY, 25 décembre, capture de sa tablette : « Je ne peux replier sur tablette ». On ouvre « Tester », on touche chaque geste du
// volet, et l'on demande au navigateur QUI est au centre de l'écran et à la place du volet : c'est la seule question qui compte,
// un élément endormi (`inert`) continue de se dessiner alors qu'il ne répond plus.
import { ouvrirSonde } from './sonde.mjs';
const L = process.argv.slice(2).map(Number), TAILLES = [[390, 844], [720, 984], [1024, 768], [1366, 900]].filter(([l]) => !L.length || L.includes(l)); let rate = 0;
const dire = (ok, quoi, detail = '') => { if (!ok) rate++; console.log((ok ? '  oui ' : '  NON ') + quoi + (ok || !detail ? '' : ' — ' + detail)); };
/** Ce qui est VRAIMENT peint à la place du volet : on y pointe, en réveillant la page une seconde, sinon `inert` ment. */
const peint = (p, sel) => p.evaluate((sel) => { const E = ['#top-navbar', '#app-body', '#bottom-nav'].map(q => document.querySelector(q)).filter(e => e && e.hasAttribute('inert')); E.forEach(e => e.removeAttribute('inert')); const style = document.createElement('style'); E.forEach(e => e.setAttribute('data-inert-mesure', '')); const out = []; const v = document.getElementById('builder-properties-panel'), cible = document.querySelector(sel);
    // la règle du volet se lit sur `inert` : on le remet pour lire sa visibilité, on l'ôte pour pointer
    E.forEach(e => e.setAttribute('inert', '')); const cache = !v || getComputedStyle(v).visibility === 'hidden' || !v.classList.contains('mob-open'); E.forEach(e => e.removeAttribute('inert')); if (cache && v) v.style.visibility = 'hidden';
    for (const [x, y] of [[.5, .5], [.75, .3], [.95, .1], [.95, .5]]) { const q = document.elementFromPoint(innerWidth * x, innerHeight * y); out.push(!!(q && cible && cible.contains(q))); } if (v) v.style.visibility = ''; E.forEach(e => e.setAttribute('inert', '')); style.remove(); return { sur: out.filter(Boolean).length, volet: !cache }; }, sel);
await Promise.all(TAILLES.map(async ([largeur, hauteur]) => { const s = await ouvrirSonde({ largeur, hauteur }), p = s.page, R = []; const note = (...a) => R.push(a); p.setDefaultTimeout(6000);
    const appui = (sel) => largeur < 1024 ? p.tap(sel) : p.click(sel);
    try { await s.identifier(); await s.poserParcours(['logi-enquete', 'calc-add']); if (largeur < 700) await p.evaluate(() => document.querySelector('[data-target="builder-panel"], [data-mobile="builder"]')?.click());
        const tester = async () => { if (!await p.evaluate(() => document.getElementById('builder-properties-panel').classList.contains('mob-open'))) await p.evaluate(() => document.getElementById('btn-test-sequence').click()); await p.waitForTimeout(450); };
        await tester(); await appui('[data-volet-onglet="parcours"]'); await appui('[data-volet-fermer]'); await p.waitForTimeout(450); note(!await s.seVoit('.volet-replier').catch(() => false), '« › » replie le volet, sans jeu');
        await tester(); await appui('[data-volet-onglet="parcours"]'); await appui('[data-volet-jouer]'); await p.waitForFunction(() => getComputedStyle(document.getElementById('game-layer')).display !== 'none'); await p.waitForTimeout(1200);
        const j = await peint(p, '#game-layer'); note(largeur >= 1024 || !j.volet, 'le jeu ouvert, le volet ne se voit plus', JSON.stringify(j)); note(j.sur >= 3, 'le jeu est au premier plan partout', JSON.stringify(j)); await p.screenshot({ path: `tools/tmp/volet-${largeur}.png` });
        await p.evaluate(() => { const g = document.getElementById('game-layer'); g.style.display = 'none'; }); await p.waitForTimeout(300); note(await p.evaluate(() => { const v = document.getElementById('builder-properties-panel'); return v.classList.contains('mob-open') && getComputedStyle(v).visibility === 'visible'; }), 'le jeu fermé, le volet est là où on l\'avait laissé'); await appui('[data-volet-fermer]'); await p.waitForTimeout(300); note(await p.evaluate(() => !document.getElementById('builder-properties-panel').classList.contains('mob-open')), '« › » répond après le jeu');
        await tester(); await appui('[data-volet-onglet="parcours"]'); await appui('[data-volet-clic="btn-path-policy"]'); await p.waitForTimeout(700); const f = await p.evaluate(() => { const m = document.getElementById('path-policy-modal'), out = [[.5, .5], [.8, .3], [.95, .1]].map(([x, y]) => { const q = document.elementFromPoint(innerWidth * x, innerHeight * y); return !!(m && q && m.contains(q)); }); return out; }); note(f.every(Boolean), '« Mode et barème » s\'ouvre par-dessus le volet', JSON.stringify(f));
    } catch (e) { note(false, 'la sonde s\'arrête', String(e.message).slice(0, 300)); }
    note(!s.erreurs.length && !s.fenetresNatives.length, 'aucune erreur de page', s.erreurs.join(' | ')); console.log(`— ${largeur} × ${hauteur}`); R.forEach(r => dire(...r)); await s.fermer(); }));
console.log(rate ? `VOLET : ${rate} DÉFAUT(S)` : 'VOLET : TOUT RÉPOND'); process.exit(rate ? 1 : 0);
