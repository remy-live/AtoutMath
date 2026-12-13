// BOMBER-MATH ET DIVI-BULLES AU DOIGT — ce que Rémy a demandé le 13 décembre.
//
// « Pour Bomber-Math, quand on met une bombe et qu'on se déplace, ça bloque ;
// et ce serait bien que ça suive aussi le doigt. Pour le Pang, si le doigt est
// sur le personnage pour le déplacer et qu'on clique sur un nombre, ça tire. »
//
//   node tools/sondeDeuxDoigts.mjs
//
// LES DOIGTS SONT DE VRAIS TOUCHERS (Input.dispatchTouchEvent), plusieurs à la
// fois : le navigateur en fabrique les événements de pointeur comme sur une
// tablette, et c'est précisément le chemin qui était cassé — un second doigt
// que le moteur prenait pour le premier.
//
// AVANT / APRÈS :
//   node tools/avantApres.mjs tools/sondeDeuxDoigts.mjs -- js/games/bomberMathMoteur.js js/games/arcadeLabMoteur.js

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
const cdp = await s.page.context().newCDPSession(s.page);
const toucher = (type, points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(p => ({ x: Math.round(p.x), y: Math.round(p.y), id: p.id, radiusX: 4, radiusY: 4, force: 1 }))
});

try {
    await s.identifier();

    // ── BOMBER-MATH ────────────────────────────────────────────────────────
    console.log('\nBomber-Math');
    await s.ouvrirExercice('calc-bomber-math', {}, { questions: 3 });
    await dormir(1500);
    const bm = (code, a) => s.page.evaluate(([c, arg]) => {
        const hote = document.querySelector('#game-layer .bm-hote');
        // eslint-disable-next-line no-new-func
        return new Function('r', 'g', 'a', c)(hote.shadowRoot, hote.jeuBomberMath.jeu.jeu(), arg);
    }, [code, a]);
    // LE BOUTON « JOUER » DE L'ACCUEIL : sans lui, on mesure le menu (et le
    // héros n'y bouge pas — c'est ce que la première version de cette sonde a
    // pris pour un défaut du jeu).
    await bm(`r.getElementById('btn-play').click();`);
    await dormir(2600);
    dire(await bm(`return g.state;`) === 'PLAYING', 'la partie est lancée');
    // UN COULOIR DÉGAGÉ VERS LA DROITE, sans ennemis : on ne mesure que le pas.
    const depart = await bm(`
        g.enemies = []; g.spawners = []; g.player.invulnTimer = 999;
        for (let y = 1; y < g.grid.length - 1; y++) for (let x = 1; x < g.grid[0].length - 4; x++) {
            if ([0, 1, 2, 3].every(k => g.grid[y][x + k] === 0)) {
                g.player.x = x + 0.5; g.player.y = y + 0.5; g.bombs = []; g.player.activeBombs = 0;
                return { x, y };
            }
        }
        return null;`);
    dire(!!depart, 'un couloir de quatre cases libres', depart ? `${depart.x}, ${depart.y}` : '');

    // 1 · BOMBE, PUIS DROITE AU CLAVIER : le héros doit sortir de sa case.
    //
    // À PETITS PAS, COMME SUR UNE TABLETTE. Le blocage tient dans une bande de
    // 0,12 case (entre 0,72 et 0,84 du centre de la bombe) : le navigateur sans
    // écran, qui peint peu d'images, la franchissait d'un seul pas et la sonde
    // ne voyait rien. Un héros quatre fois plus lent fait les pas d'un écran à
    // 120 images par seconde — ceux où Rémy restait figé.
    await bm(`g.__vitesse = g.player.speed; g.player.speed = 1.1;`);
    await s.page.keyboard.press('Space');
    await s.page.keyboard.down('ArrowRight');
    await dormir(1600);
    await s.page.keyboard.up('ArrowRight');
    const apres = await bm(`const r0 = { x: g.player.x, bombes: g.bombs.length }; g.player.speed = g.__vitesse; return r0;`);
    dire(apres.bombes === 1 && apres.x - (depart.x + 0.5) > 1,
        'bombe posée puis droite : le héros quitte sa case', `il a avancé de ${(apres.x - depart.x - 0.5).toFixed(2)} case`);
    await bm(`g.bombs = []; g.player.activeBombs = 0; g.player.x = a.x + 0.5; g.player.y = a.y + 0.5;`, depart);
    // LA CAMÉRA SE RECALE À L'IMAGE SUIVANTE : viser tout de suite, c'est
    // viser avec la caméra d'avant la téléportation (le doigt tombait deux
    // cases trop tôt, et la sonde accusait le jeu).
    await dormir(400);

    // 2 · LE DOIGT : posé trois cases à droite du héros, tenu, puis levé.
    const ecran = (c, r) => bm(`const t = r.getElementById('game-canvas').getBoundingClientRect();
        return { x: t.left + (a[0] + 0.5) * g.tileSize - g.camX, y: t.top + (a[1] + 0.5) * g.tileSize - g.camY };`, [c, r]);
    const cible = await ecran(depart.x + 3, depart.y);
    await toucher('touchStart', [{ ...cible, id: 1 }]);
    await dormir(1300);
    await toucher('touchEnd', []);
    const suivi = await bm(`return { x: g.player.x, y: g.player.y };`);
    dire(Math.abs(suivi.x - (depart.x + 3.5)) < 0.4 && Math.abs(suivi.y - (depart.y + 0.5)) < 0.3,
        'le héros va là où le doigt est posé', `de x = ${depart.x + 0.5} à x = ${suivi.x.toFixed(2)} (doigt en ${depart.x + 3.5})`);
    await dormir(400);
    const immobile = await bm(`return g.player.x;`);
    dire(Math.abs(immobile - suivi.x) < 0.01, 'doigt levé, il s\'arrête');

    // 3 · UNE TAPE SUR LE HÉROS POSE UNE BOMBE.
    const surLui = await bm(`const t = r.getElementById('game-canvas').getBoundingClientRect();
        return { x: t.left + g.player.x * g.tileSize - g.camX, y: t.top + g.player.y * g.tileSize - g.camY };`);
    await toucher('touchStart', [{ ...surLui, id: 2 }]);
    await dormir(90);
    await toucher('touchEnd', []);
    await dormir(100);
    dire(await bm(`return g.bombs.length;`) === 1, 'une tape sur le héros pose une bombe');
    await bm(`g.bombs = []; g.player.activeBombs = 0;`);
    dire(s.erreurs.length === 0, `erreurs de page : ${s.erreurs.length}`);

    // ── DIVI-BULLES ────────────────────────────────────────────────────────
    console.log('\nDivi-Bulles');
    await s.page.reload();
    await s.ouvrirExercice('calc-divi-bulles', { mode: 'arith', rythme: 'pose' }, { questions: 3 });
    await dormir(1500);
    const dv = (code) => s.page.evaluate((c) => {
        const h = document.querySelector('#game-layer .aml-hote');
        // eslint-disable-next-line no-new-func
        return new Function('r', 'g', c)(h.shadowRoot, h.jeuArcadeLab.jeu.jeu());
    }, code);
    await dv(`g.invuln = 999; g.lives = 9; g.__tirs = []; const f = g.fireHarpoon.bind(g);
        g.fireHarpoon = function () { g.__tirs.push(g.divisors[g.selectedIdx]); return f(); }; g.selectedIdx = 0; g.setupBottomControls();`);
    const pos = await dv(`const c = r.getElementById('gameCanvas').getBoundingClientRect();
        const b = r.querySelector('[data-diviseur="3"]').getBoundingClientRect();
        return { heros: { x: c.left + g.player.x, y: c.top + g.player.y - 10 }, b3: { x: b.left + b.width / 2, y: b.top + b.height / 2 },
                 ailleurs: { x: c.left + c.width * 0.8, y: c.top + c.height * 0.4 } };`);

    // 1 · UN DOIGT SUR LE HÉROS, QUI GLISSE ; UN AUTRE TOUCHE ÷3.
    await toucher('touchStart', [{ ...pos.heros, id: 1 }]);
    await dormir(80);
    await toucher('touchMove', [{ x: pos.heros.x + 30, y: pos.heros.y, id: 1 }]);
    await dormir(80);
    await toucher('touchStart', [{ x: pos.heros.x + 30, y: pos.heros.y, id: 1 }, { ...pos.b3, id: 2 }]);
    await dormir(80);
    await toucher('touchEnd', [{ x: pos.heros.x + 30, y: pos.heros.y, id: 1 }]);
    await dormir(150);
    let e = await dv(`return { tirs: g.__tirs.slice(), div: g.divisors[g.selectedIdx], roue: g.aimLock.active };`);
    dire(e.tirs.length === 1 && e.tirs[0] === 3, 'un doigt conduit, l\'autre touche ÷3 : un harpon ÷3 part aussitôt', JSON.stringify(e.tirs));

    // 2 · LE PREMIER DOIGT RESTE POSÉ, IMMOBILE, PLUS LONGTEMPS QUE L'APPUI LONG :
    // pas de roue — il ne fait plus que conduire.
    await dormir(900);
    e = await dv(`return { tirs: g.__tirs.slice(), roue: g.aimLock.active };`);
    dire(!e.roue, 'le doigt qui conduit n\'ouvre pas la roue après coup');

    // 3 · UN AUTRE DOIGT TOUCHE LE JEU : un tir avec le diviseur choisi.
    await toucher('touchStart', [{ x: pos.heros.x + 30, y: pos.heros.y, id: 1 }, { ...pos.ailleurs, id: 3 }]);
    await dormir(60);
    await toucher('touchEnd', [{ x: pos.heros.x + 30, y: pos.heros.y, id: 1 }]);
    await dormir(120);
    e = await dv(`return { tirs: g.__tirs.slice(), x: g.player.x };`);
    dire(e.tirs.length === 2 && e.tirs[1] === 3, 'un second doigt sur le jeu tire aussi, sans déplacer le héros', JSON.stringify(e.tirs));

    // 4 · ON LÈVE LE DOIGT QUI CONDUISAIT : rien ne part de plus.
    await toucher('touchEnd', []);
    await dormir(150);
    e = await dv(`return { tirs: g.__tirs.slice() };`);
    dire(e.tirs.length === 2, 'lever le doigt qui conduisait ne tire pas', JSON.stringify(e.tirs));

    // 5 · SANS DOIGT SUR LE JEU, ÷5 CHOISIT SEULEMENT (remarque 143).
    const b5 = await dv(`const b = r.querySelector('[data-diviseur="5"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 };`);
    await toucher('touchStart', [{ ...b5, id: 4 }]);
    await dormir(60);
    await toucher('touchEnd', []);
    await dormir(400);
    e = await dv(`return { tirs: g.__tirs.slice(), div: g.divisors[g.selectedIdx] };`);
    dire(e.tirs.length === 2 && e.div === 5, 'sans doigt sur le jeu, ÷5 choisit sans tirer', `diviseur ${e.div}`);
    dire(s.erreurs.length === 0 && s.fenetresNatives.length === 0, `erreurs de page : ${s.erreurs.length}, fenêtres natives : ${s.fenetresNatives.length}`);
} catch (err) {
    dire(false, 'la sonde a jeté : ' + err.message);
} finally {
    await s.fermer();
}
console.log(rouges ? `\n✗ ${rouges} constat(s) en défaut` : '\nTOUT PASSE');
process.exit(rouges ? 1 : 0);
