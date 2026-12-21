// MICRO MATH — LES TROIS GRANDS CIRCUITS, COURUS JUSQU'AU BOUT.
//
//     node tools/sondeMicroMathCircuits.mjs [largeur]
//
// Rémy : « tu peux faire d'autres circuits un peu plus grand ». Pour chacun
// (stade, grande salle, tableau noir) : l'exercice ouvert avec le circuit en
// réglage, la course lancée, le volant confié au pilote des rivaux
// (`computeAiInput`) — la sonde ne sait pas conduire, mais tout le reste est
// le vrai jeu : portiques, tours, arrivée. Elle note la durée de la course,
// les calculs posés, les tours, et photographie le départ et la mi-course.
//
// Photos : tools/tmp/mcm-circuit-<id>-<largeur>-*.png.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const hauteur = largeur < 768 ? 844 : 800;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const JEU = '#game-layer .mcm-hote';
let rouges = 0;
const dire = (ok, quoi, detail = '') => { console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`); if (!ok) rouges++; };

const s = await ouvrirSonde({ largeur, hauteur });
await s.identifier();
for (const id of ['stade', 'salle', 'tableau']) {
    console.log(`\n── ${id} ──`);
    const rate = await s.ouvrirExercice('calc-micro-math', { circuit: id, calculs: ['tables', 'addition'] }, { questions: 1 });
    if (rate) { dire(false, 'ouverture', rate); continue; }
    await s.doitEtreUnique(JEU, 'le jeu');
    await dormir(700);
    const depart = await s.page.evaluate((J) => {
        const m = document.querySelector(J).jeuMicroMath.jeu.moteur;
        const r = document.querySelector(J).shadowRoot;
        return { circuit: m.trackId, presse: r.querySelector(`[data-mcm-circuit="${m.trackId}"]`)?.getAttribute('aria-pressed'),
            nom: r.querySelector(`[data-mcm-circuit="${m.trackId}"]`)?.textContent };
    }, JEU);
    dire(depart.circuit === id && depart.presse === 'true', `l'écran de départ choisit « ${depart.nom} »`);
    await s.photo(JEU, `tools/tmp/mcm-circuit-${id}-${largeur}-depart.png`, 0);
    await s.page.locator(`${JEU} >> [data-mcm-bouton="partir"]`).click();
    await s.page.evaluate(async (J) => {
        const { computeAiInput } = await import('./js/games/microMath/physics.js');
        const m = document.querySelector(J).jeuMicroMath.jeu.moteur;
        m.getPlayerInput = () => computeAiInput(m.cars[0], m.cars[0].progress, m.track, 1 / 60, false);
    }, JEU);
    const debut = Date.now();
    let e, photo = false;
    while (Date.now() - debut < 240000) {
        e = await s.page.evaluate((J) => {
            const m = document.querySelector(J).jeuMicroMath.jeu.moteur;
            return { phase: m.phase, rep: m.answeredCount, tour: m.cars[0].lap, tours: m.maxLaps };
        }, JEU);
        if (e.phase === 'gameover') break;
        if (!photo && e.rep >= 5) { await s.photo(JEU, `tools/tmp/mcm-circuit-${id}-${largeur}-course.png`, 0); photo = true; }
        await dormir(500);
    }
    const duree = Math.round((Date.now() - debut) / 1000);
    dire(e.phase === 'gameover', `la course va jusqu'à l'arrivée`, `${duree} s, ${e.rep} calculs, ${e.tours} tour(s)`);
    dire(e.rep === 12, 'douze calculs posés', String(e.rep));
}
console.log(`\nerreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.slice(0, 3).join(' / ') : ''} · fenêtres natives : ${s.fenetresNatives.length}`);
rouges += s.erreurs.length + s.fenetresNatives.length;
console.log(rouges ? `${rouges} ROUGE(S)` : 'TOUT EST VERT');
await s.fermer();
process.exit(rouges ? 1 : 0);
