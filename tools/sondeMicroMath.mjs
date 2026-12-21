// MICRO MATH, JOUÉ POUR DE VRAI — au poste ou au doigt.
//
//     node tools/sondeMicroMath.mjs [largeur] [calculs,séparés,par,virgules] [--entiere]
//     node tools/sondeMicroMath.mjs 1280 tables,fractions,relatifs
//     node tools/sondeMicroMath.mjs 390 fractions --entiere
//
// LA SONDE CLIQUE « Départ ! », puis RÉPOND EN TOUCHANT LES RÉPONSES sous le
// calcul (le geste de l'élève qui n'a pas le temps de viser), une sur quatre
// fausse exprès. Elle lit la bonne réponse dans la question du moteur — c'est
// la seule chose qu'elle lit dans l'état du jeu — et clique le bouton.
//
// AVEC --entiere, ELLE FAIT TOUTE LA COURSE. Elle ne sait pas conduire : le
// volant de la voiture de l'élève est confié au pilote des rivaux
// (`computeAiInput`). Les portiques, les tours, l'arrivée et le verdict sont
// alors ceux du jeu, sans raccourci. Photos dans tools/tmp/mcm-<largeur>-*.png.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const calculs = (process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : 'tables,fractions,relatifs').split(',');
const entiere = process.argv.includes('--entiere');
const hauteur = largeur < 768 ? 844 : 800;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const photo = (s, nom) => s.photo('.mcm-hote', `tools/tmp/mcm-${largeur}-${nom}.png`, 0);

const s = await ouvrirSonde({ largeur, hauteur });
await s.identifier();
const rate = await s.ouvrirExercice('calc-micro-math', { calculs }, { questions: 1 });
if (rate) { console.log('ouverture ratée :', rate); process.exit(1); }
await s.doitExister('.mcm-hote');
const ombre = (sel) => s.page.locator(`.mcm-hote >> ${sel}`);
if (await ombre('[data-mcm-bouton="partir"]').count() !== 1) throw new Error('« Départ ! » : pas exactement un bouton');
await dormir(600);
await photo(s, 'depart');

// LE CIRCUIT SE CHOISIT : on prend le deuxième, et l'ambiance « Nuit ».
await ombre('[data-mcm-circuit="geometrie"]').click();
await ombre('[data-mcm-decor="nuit"]').click();
const choisi = await s.page.evaluate(() => {
    const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur;
    return `${m.trackId}/${m.decor}`;
});
console.log('choisi :', choisi);
// LE CARNET : on compte ce que le jeu remet à `recordAttempt`, la porte
// unique des statistiques et du carnet.
await s.page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const avant = state.recordAttempt.bind(state);
    window.__mcmCarnet = [];
    state.recordAttempt = (a) => { window.__mcmCarnet.push({ correct: !!a.correct, skillId: a.skillId || null, partiel: !!a.partiel, q: a.questionText }); return avant(a); };
});
await ombre('[data-mcm-bouton="partir"]').click();
await dormir(1200);
await photo(s, 'compte');

if (entiere) {
    await s.page.evaluate(async () => {
        const { computeAiInput } = await import('./js/games/microMath/physics.js');
        const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur;
        m.getPlayerInput = () => computeAiInput(m.cars[0], m.cars[0].progress, m.track, 1 / 60, false);
    });
}

const lireQ = () => s.page.evaluate(() => {
    const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur;
    const q = m.activeQuestion;
    return q && { rang: q.rang, bonne: q.correctIndex, expr: q.expression, phase: m.phase, justes: m.correctCount, repondues: m.answeredCount };
});

let reponses = 0, vu = new Set();
const debut = Date.now();
const limite = entiere ? 240000 : 9000;
while (Date.now() - debut < limite) {
    const q = await lireQ();
    if (!q || q.phase === 'gameover') break;
    if (q.phase === 'playing' && !vu.has(q.rang) && (Date.now() - debut > 2600)) {
        vu.add(q.rang);
        // En course entière, on laisse un portique sur deux à la VOIE (le
        // passage dessous), l'autre au bouton.
        if (entiere && q.rang % 2 === 0) { await dormir(300); continue; }
        const faux = reponses % 4 === 3;
        const i = faux ? (q.bonne + 1) % 3 : q.bonne;
        await ombre(`[data-mcm-choix="${i}"]`).dispatchEvent('pointerdown');
        reponses++;
        if (reponses === 2) { await dormir(250); await photo(s, 'course'); }
        if (reponses === 4) { await dormir(250); await photo(s, 'faux'); }
    }
    await dormir(entiere ? 400 : 700);
}
const etat = await lireQ();
console.log(`réponses données au bouton : ${reponses} ; moteur : ${etat.justes} justes sur ${etat.repondues}, phase ${etat.phase}`);
const texteQ = await ombre('[data-mcm="question"]').innerHTML();
console.log('bandeau :', texteQ.slice(0, 160));

if (entiere) {
    await dormir(800);
    await photo(s, 'arrivee');
    // UNE COURSE RÉUSSIE CLÔT L'ÉTAPE : le parcours reprend la main, et
    // l'écran d'arrivée s'en va avec le jeu. On le dit au lieu d'attendre.
    const fin = await ombre('[data-mcm="fin"]').innerText({ timeout: 3000 })
        .catch(async () => `(jeu fermé : étape close) ${(await s.page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160)}`);
    console.log('ARRIVÉE :', fin.replace(/\s+/g, ' ').slice(0, 400));
} else {
    // LA PAUSE, PAR LA TOUCHE ÉCHAP, puis la reprise par le bouton.
    await s.page.keyboard.press('Escape');
    await dormir(300);
    await photo(s, 'pause');
    const pause = await ombre('[data-mcm="pause-voile"]').isVisible();
    await ombre('[data-mcm-bouton="reprendre"]').click();
    await dormir(300);
    const reprise = await s.page.evaluate(() => document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur.phase);
    console.log(`pause vue : ${pause} ; après « Reprendre » : ${reprise}`);
}

// LE CARNET A-T-IL REÇU LES PORTIQUES ?
const carnet = await s.page.evaluate(() => window.__mcmCarnet);
console.log(`carnet : ${carnet.length} tentative(s) — ${carnet.map((a) => `${a.correct ? '✓' : '✗'} ${a.skillId}${a.partiel ? '' : ' (FIN)'}`).join(' ; ')}`);
console.log(`erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} ; fenêtres natives : ${s.fenetresNatives.length}`);
await s.fermer();
process.exit(s.erreurs.length ? 1 : 0);
