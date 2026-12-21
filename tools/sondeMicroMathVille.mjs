// MICRO MATH — LA BALADE EN VILLE, CONDUITE À LA SOURIS JUSQU'AU BOUT.
//
//     node tools/sondeMicroMathVille.mjs [largeur]
//
// La sonde choisit « La ville », passe le tour d'essai, et conduit comme un
// élève qui suit la flèche : bouton ENFONCÉ, pointeur posé un peu devant la
// voiture, dans la direction du prochain carrefour. Elle lit le plan des rues
// et la place du portique actif (pour savoir où tourner), jamais la réponse :
// la voie prise est celle du milieu, juste ou fausse selon le hasard du
// tirage ; un portique sur trois, elle touche plutôt une réponse en haut.
//
// Elle note les chocs contre les maisons, le temps entre deux portiques, et
// va jusqu'à l'écran de fin. Photos : tools/tmp/mcm-ville-<largeur>-*.png.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const hauteur = largeur < 768 ? 844 : 800;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const photo = (s, nom) => s.photo('.mcm-hote', `tools/tmp/mcm-ville-${largeur}-${nom}.png`, 0);

const s = await ouvrirSonde({ largeur, hauteur });
await s.identifier();
const rate = await s.ouvrirExercice('calc-micro-math', { calculs: ['tables', 'relatifs'] }, { questions: 1 });
if (rate) { console.log('ouverture ratée :', rate); process.exit(1); }
await s.doitExister('.mcm-hote');
const ombre = (sel) => s.page.locator(`.mcm-hote >> ${sel}`);
await ombre('[data-mcm-circuit="ville"]').click();
await dormir(600);
await photo(s, 'depart');
await ombre('[data-mcm-bouton="partir"]').click();   // « Passer » ou « Départ ! »
await dormir(3000);

// LE TRAJET : carrefour le plus proche, puis le long des rues (x d'abord, y
// ensuite) jusqu'au bout du tronçon du portique, puis le portique.
const etatEtPointeur = () => s.page.evaluate(() => {
    const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur;
    const v = m.cars[0];
    const g = m.track.gates[0];
    const { xs, ys } = m.track.ville;
    const proche = (t, a) => t.reduce((b, c) => (Math.abs(c - a) < Math.abs(b - a) ? c : b));
    // Le bout du tronçon du portique le plus proche de la voiture.
    const bouts = g.angle === 0
        ? [{ x: g.x - 300, y: g.y }, { x: g.x + 300, y: g.y }]
        : [{ x: g.x, y: g.y - 300 }, { x: g.x, y: g.y + 300 }];
    const bout = bouts.sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y))[0];
    const surVerticale = xs.some((x) => Math.abs(v.x - x) < 130);
    const surHorizontale = ys.some((y) => Math.abs(v.y - y) < 130);
    let cible;
    const memeRue = (g.angle === 0 && Math.abs(v.y - g.y) < 100) || (g.angle !== 0 && Math.abs(v.x - g.x) < 100);
    if (!surVerticale && !surHorizontale) {
        // Montée sur le trottoir : d'abord revenir sur la rue la plus proche,
        // au lieu de viser à travers les maisons.
        const px = proche(xs, v.x), py = proche(ys, v.y);
        cible = Math.abs(px - v.x) < Math.abs(py - v.y) ? { x: px, y: v.y } : { x: v.x, y: py };
    } else if (memeRue) cible = { x: g.x, y: g.y };
    else if (surHorizontale && Math.abs(v.x - bout.x) > 90) cible = { x: bout.x, y: proche(ys, v.y) };
    else if (surVerticale && Math.abs(v.y - bout.y) > 90) cible = { x: proche(xs, v.x), y: bout.y };
    else cible = bout;
    // Le pointeur : dans la direction de la cible, à 220 au plus de la voiture.
    const dx = cible.x - v.x, dy = cible.y - v.y, d = Math.hypot(dx, dy) || 1;
    const r = Math.min(220, d);
    const wx = v.x + (dx / d) * r, wy = v.y + (dy / d) * r;
    const rc = m.canvas.getBoundingClientRect();
    return {
        px: rc.left + m.viewportW / 2 + (wx - m.camX) * m.camZoom,
        py: rc.top + m.viewportH / 2 + (wy - m.camY) * m.camZoom,
        phase: m.phase, rep: m.answeredCount, justes: m.correctCount, gate: g && g.id,
        vitesse: Math.round(Math.abs(v.speed)), x: Math.round(v.x), y: Math.round(v.y)
    };
});

let chocs = 0;
await s.page.evaluate(() => {
    const m = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur;
    window.__chocs = 0;
    const avant = m.sound.playBump.bind(m.sound);
    m.sound.playBump = (i) => { window.__chocs++; return avant(i); };
});
let e = await etatEtPointeur();
await s.page.mouse.move(e.px, e.py);
await s.page.mouse.down();
const debut = Date.now();
let dernierRep = 0, depuis = Date.now(), photos = 0;
const durees = [];
while (Date.now() - debut < 240000) {
    e = await etatEtPointeur();
    if (e.phase === 'gameover') break;
    await s.page.mouse.move(e.px, e.py);
    if (e.rep !== dernierRep) {
        durees.push(Math.round((Date.now() - depuis) / 1000));
        depuis = Date.now(); dernierRep = e.rep;
        if (e.rep % 3 === 2) {
            // Une réponse touchée en haut, de temps en temps.
            await s.page.mouse.up();
            await ombre('[data-mcm-choix="1"]').dispatchEvent('pointerdown');
            await s.page.mouse.down();
        }
    }
    if (photos < 3 && Date.now() - debut > 5000 + photos * 15000) { await photo(s, `balade-${photos}`); photos++; }
    await dormir(100);
}
await s.page.mouse.up();
chocs = await s.page.evaluate(() => window.__chocs);
console.log(`calculs : ${e.rep} ; secondes entre deux portiques : ${durees.join(', ')} ; chocs contre les maisons : ${chocs}`);
await dormir(700);
await photo(s, 'fin');
const fin = (await ombre('[data-mcm="fin"]').innerText().catch(() => '')).replace(/\s+/g, ' ');
console.log('FIN :', fin.slice(0, 300));
console.log(`erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} ; fenêtres natives : ${s.fenetresNatives.length}`);
await s.fermer();
process.exit(s.erreurs.length ? 1 : 0);
