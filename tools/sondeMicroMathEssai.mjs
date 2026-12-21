// MICRO MATH — LE TOUR D'ESSAI, CONDUIT À LA SOURIS, SUR LA GRANDE COUR.
//
//     node tools/sondeMicroMathEssai.mjs [largeur] [circuit]
//     node tools/sondeMicroMathEssai.mjs 1280 cour
//
// LE GESTE EST CELUI DE L'ÉLÈVE : bouton de la souris ENFONCÉ sur la piste,
// et le pointeur qu'on promène un peu devant la voiture. La sonde lit
// seulement où est la route (la ligne médiane du circuit, et la caméra) pour
// savoir où poser le pointeur ; la voiture, elle, ne reçoit que la souris.
//
// Elle note chaque bulle du tour d'essai dans l'ordre où elle apparaît,
// touche UNE réponse sous le calcul (l'étape 4 le demande), finit le tour,
// puis lance « La vraie course ! » et vérifie qu'on n'est plus à l'essai.
// Photos : tools/tmp/mcm-essai-<largeur>-*.png.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const circuit = process.argv[3] || 'cour';
const hauteur = largeur < 768 ? 844 : 800;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const photo = (s, nom) => s.photo('.mcm-hote', `tools/tmp/mcm-essai-${largeur}-${nom}.png`, 0);

const s = await ouvrirSonde({ largeur, hauteur });
await s.identifier();
await s.page.evaluate(() => { try { localStorage.removeItem('atoutmath.microMath.essai'); } catch { /* rien */ } });
const rate = await s.ouvrirExercice('calc-micro-math', { calculs: ['tables', 'fractions'] }, { questions: 1 });
if (rate) { console.log('ouverture ratée :', rate); process.exit(1); }
await s.doitExister('.mcm-hote');
const ombre = (sel) => s.page.locator(`.mcm-hote >> ${sel}`);
const moteur = (f) => s.page.evaluate(f);

// LA PREMIÈRE FOIS, LE BOUTON PRINCIPAL EST LE TOUR D'ESSAI.
const principal = await ombre('.mcm-go').innerText();
console.log('bouton principal, première fois :', principal);
await ombre(`[data-mcm-circuit="${circuit}"]`).click();
await dormir(400);
await photo(s, 'depart');
// LE CARNET PENDANT L'ESSAI : on compte ce qui passe par recordAttempt.
await s.page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const avant = state.recordAttempt.bind(state);
    window.__carnet = [];
    state.recordAttempt = (a) => { window.__carnet.push(a.questionText); return avant(a); };
});
await ombre('.mcm-go').click();
await dormir(300);
console.log('tours de l\'essai :', await moteur(() => document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur.maxLaps));

// OÙ POSER LE POINTEUR : un point de la ligne médiane, 10 échantillons devant.
const cibleEcran = () => moteur(() => {
    const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur;
    const v = m.cars[0];
    const pts = m.track.points;
    const p = pts[(v.sampleIndex + 10) % pts.length];
    const r = m.canvas.getBoundingClientRect();
    return {
        x: r.left + m.viewportW / 2 + (p.x - m.camX) * m.camZoom,
        y: r.top + m.viewportH / 2 + (p.y - m.camY) * m.camZoom,
        phase: m.phase, compte: m.countdownTimer, rep: m.answeredCount
    };
});

const bulles = [];
const noterBulle = async () => {
    const vis = await ombre('[data-mcm="bulle"]').isVisible();
    if (!vis) return;
    const t = await ombre('[data-mcm="bulle"] b').innerText();
    if (bulles[bulles.length - 1] !== t) bulles.push(t);
};

await dormir(2800);                       // le compte à rebours
let c = await cibleEcran();
await s.page.mouse.move(c.x, c.y);
await s.page.mouse.down();
let touche = false, photos = 0;
const debut = Date.now();
while (Date.now() - debut < 150000) {
    c = await cibleEcran();
    if (c.phase === 'gameover') break;
    // La bulle et le bandeau couvrent le haut : on ne pose pas le pointeur dessus.
    await s.page.mouse.move(c.x, Math.max(c.y, 230));
    await noterBulle();
    // On touche quand la bulle le DEMANDE, comme un élève qui lit.
    if (!touche && /AUTRE/i.test(bulles[bulles.length - 1] || '')) {
        // L'ÉTAPE 4 : toucher une réponse sous le calcul. Le doigt de la
        // souris est pris : on relâche, on touche, on reprend la conduite.
        await s.page.mouse.up();
        await ombre('[data-mcm-choix="0"]').click();
        touche = true;
        await dormir(150);
        c = await cibleEcran();
        await s.page.mouse.move(c.x, Math.max(c.y, 230));
        await s.page.mouse.down();
    }
    if (photos < 3 && (Date.now() - debut) > 4000 + photos * 7000) { await photo(s, `conduite-${photos}`); photos++; }
    await dormir(120);
}
await s.page.mouse.up();
await noterBulle();
console.log('bulles vues, dans l\'ordre :', bulles.join(' → '));
const etat = await moteur(() => { const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur; return { phase: m.phase, tour: m.cars[0].lap, rep: m.answeredCount, t: Math.round(m.elapsedMs / 1000) }; });
console.log('fin de l\'essai :', JSON.stringify(etat));
await dormir(500);
await photo(s, 'fin');
const fin = (await ombre('[data-mcm="fin"]').innerText()).replace(/\s+/g, ' ');
console.log('écran de fin :', fin.slice(0, 220));
const carnetEssai = await s.page.evaluate(() => (window.__carnet || []).length);

// LA VRAIE COURSE : plus d'essai, plus de bulle, les tours du circuit.
await ombre('[data-mcm-bouton="vraie"]').click();
await dormir(600);
const vraie = await moteur(() => { const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur; return { tours: m.maxLaps, phase: m.phase }; });
console.log('vraie course :', JSON.stringify(vraie), '; bulle visible :', await ombre('[data-mcm="bulle"]').isVisible());
await s.page.keyboard.press('Escape');
await dormir(300);
await ombre('[data-mcm-bouton="recommencer"]').click().catch(() => { });
// Revenu au départ par un rechargement de l'exercice : le bouton principal a changé.
const r2 = await s.ouvrirExercice('calc-micro-math', { calculs: ['tables'] }, { questions: 1 });
if (!r2) console.log('bouton principal, ensuite :', await s.page.locator('.mcm-hote >> .mcm-go').last().innerText());
console.log(`carnet pendant l'essai : ${carnetEssai} ; erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} ; fenêtres natives : ${s.fenetresNatives.length}`);
await s.fermer();
process.exit(s.erreurs.length ? 1 : 0);
