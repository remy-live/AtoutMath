// LE ROBOT DE BOMBER-MATH — il joue l'aperçu tout seul (remarque 223).
//
// Rémy, sur l'aperçu des jeux dans le volet de Préparer : « oui commence par
// Bomber-Math et MultiKart ». MultiKart avait déjà son pilote de démonstration ;
// Bomber-Math restait sur son écran d'accueil, « ▶ JOUER » en attente
// (`runDemoSequence` vide). Le professeur ne voyait donc jamais le jeu.
//
// IL NE FAIT QUE CE QU'UN ÉLÈVE PEUT FAIRE. Il appuie sur les mêmes touches
// (`game.keys`) et pose ses bombes par le même geste (`placeBomb`) : il ne
// touche ni à la grille ni au score. Ce qu'il montre est donc le jeu tel qu'il
// se joue — et non un film.
//
// CE QU'IL CHERCHE, DANS L'ORDRE :
//   1. s'il est dans le souffle d'une bombe, une flamme ou au contact d'un
//      monstre : la case sûre la plus proche ;
//   2. si sa bombe n'a pas encore sauté : attendre, à l'abri ;
//   3. si le portail est ouvert : le portail ;
//   4. sinon, la case la plus proche d'où sa bombe ne touche QUE des caisses
//      valides — c'est la règle du jeu qu'il montre : on ne fait pas sauter un
//      piège — et d'où l'on peut fuir le souffle.
//
// LE CALCUL EST PUR (`prochainGeste`) et s'éprouve sous Node ; seule
// `demarrerRobotBomber` touche au jeu.

import { souffle, COLS, ROWS, VIDE } from './bomberMathRegles.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const ABRI_MAX = 5;
const cle = (c, r) => `${c},${r}`;

/**
 * LES CASES DANGEREUSES : souffle des bombes posées, flammes, monstres et
 * leurs voisines (un monstre avance pendant qu'on traverse).
 */
export function casesDangereuses(g) {
    const d = new Set();
    for (const b of g.bombs || []) {
        if (b.detonated) continue;
        for (const [c, r] of souffle(g.grid, b.c, b.r, b.range).cases) d.add(cle(c, r));
    }
    // UNE FLAMME PORTE SES CASES (`cells`, voir `detonateBomb`).
    for (const e of g.explosions || []) {
        for (const x of e.cells || []) d.add(cle(x.c, x.r));
    }
    const monstres = [...(g.enemies || []), ...(g.boss ? [g.boss] : [])];
    for (const m of monstres) {
        const c = Math.floor(m.x), r = Math.floor(m.y);
        if (!Number.isFinite(c) || !Number.isFinite(r)) continue;
        // DEUX CASES DE MARGE : un monstre qui chasse avance pendant que le
        // robot se recentre ; avec une seule, quatre blessures sur cinq
        // venaient d'eux (mesuré sur une minute et demie, v1453).
        for (let dc = -2; dc <= 2; dc++) {
            for (let dr = -2; dr <= 2; dr++) if (Math.abs(dc) + Math.abs(dr) <= 2) d.add(cle(c + dc, r + dr));
        }
    }
    return d;
}

/** Un parcours en largeur depuis `depart` ; rend les prédécesseurs et l'ordre de visite. */
function largeur(g, depart, passable) {
    const prec = new Map([[cle(...depart), null]]);
    const dist = new Map([[cle(...depart), 0]]);
    const ordre = [depart];
    for (let i = 0; i < ordre.length; i++) {
        const [c, r] = ordre[i];
        for (const [dc, dr] of DIRS) {
            const nc = c + dc, nr = r + dr, k = cle(nc, nr);
            if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS || prec.has(k)) continue;
            if (!passable(nc, nr)) continue;
            prec.set(k, [c, r]);
            dist.set(k, dist.get(cle(c, r)) + 1);
            ordre.push([nc, nr]);
        }
    }
    return { prec, ordre, dist };
}

/** Le premier pas vers `but`, d'après les prédécesseurs. */
function premierPas(prec, depart, but) {
    let k = cle(...but), pas = but;
    while (prec.get(k) && cle(...prec.get(k)) !== cle(...depart)) {
        pas = prec.get(k);
        k = cle(...pas);
    }
    return pas;
}

/**
 * LE PROCHAIN GESTE DU ROBOT, à partir de l'état du jeu.
 *
 * @returns {{ aller?: [number, number], poser?: boolean, attendre?: boolean }}
 */
export function prochainGeste(g) {
    const ici = [Math.floor(g.player.x), Math.floor(g.player.y)];
    const danger = casesDangereuses(g);
    // LE CORPS DU HÉROS, PAS SON CENTRE. Une flamme le touche à 0,52 case de
    // son centre (`|x − cx| < 0,52`, voir les explosions du moteur). Le robot
    // qui ne regardait que la case de son centre s'arrêtait dès la ligne
    // franchie — x = 2,0 — et brûlait à moitié dans le souffle : deux vies
    // perdues en une minute, toutes deux par une flamme (mesuré, v1453).
    const touchees = casesDuCorps(g.player.x, g.player.y);
    // ATTENDRE, C'EST ATTENDRE AU CENTRE DE SA CASE : on y revient d'abord.
    const auCentre = Math.abs(g.player.x - ici[0] - 0.5) < 0.12 && Math.abs(g.player.y - ici[1] - 0.5) < 0.12;
    const patienter = () => (auCentre ? { attendre: true } : { aller: ici });
    const bombeEn = (c, r) => (g.bombs || []).some(b => !b.detonated && b.c === c && b.r === r);
    // ON NE TRAVERSE PAS UNE FLAMME ALLUMÉE. La bombe d'avant vient de sauter,
    // sa flamme brûle encore la rangée : le robot posait la suivante et fuyait
    // par là (mesuré, v1453).
    const flammes = new Set();
    for (const e of g.explosions || []) for (const x of e.cells || []) flammes.add(cle(x.c, x.r));
    const libre = (c, r) => g.grid[r] && g.grid[r][c] === VIDE && !bombeEn(c, r) && !flammes.has(cle(c, r));
    const { prec, ordre } = largeur(g, ici, libre);

    // 1. À L'ABRI D'ABORD.
    if (touchees.some(k => danger.has(k))) {
        const sur = ordre.find(([c, r]) => !danger.has(cle(c, r)));
        // La case sûre peut être la sienne : on s'y recentre (premierPas rend ici).
        return sur ? { aller: premierPas(prec, ici, sur) } : { attendre: true };
    }
    // 2. SA BOMBE N'A PAS SAUTÉ : on reste où l'on est, hors du souffle.
    if ((g.player.activeBombs || 0) > 0) return patienter();
    // Un pas qui ne mène pas dans le danger.
    const sansDanger = (pas) => (pas && !danger.has(cle(...pas)) ? { aller: pas } : patienter());

    // 3. LE PORTAIL OUVERT.
    if (g.portal && g.portal.active) {
        const p = [g.portal.c, g.portal.r];
        if (cle(...p) === cle(...ici)) return patienter();
        if (prec.has(cle(...p))) return sansDanger(premierPas(prec, ici, p));
    }
    // 4. UNE CASE D'OÙ LA BOMBE NE TOUCHE QUE DES CAISSES VALIDES, avec une fuite.
    const portee = g.player.flameRange || 2;
    for (const [c, r] of ordre) {
        if (danger.has(cle(c, r))) continue;
        const s = souffle(g.grid, c, r, portee);
        if (!s.caisses.length) continue;
        const toutesValides = s.caisses.every(([kc, kr]) => {
            const k = g.cratesMap && g.cratesMap.get(cle(kc, kr));
            return k && k.isValid;
        });
        if (!toutesValides) continue;
        const brule = new Set(s.cases.map(([a, b]) => cle(a, b)));
        // UN ABRI À PORTÉE DE MÈCHE : 2,35 s à 4,3 cases par seconde, moins le
        // temps de se recentrer à chaque coude — cinq cases. Avec quarante, le
        // robot posait sa bombe loin de tout abri et sautait avec elle.
        const f = largeur(g, [c, r], (a, b) => libre(a, b) && !(a === c && b === r));
        const fuite = f.ordre.slice(1).some(([a, b]) => f.dist.get(cle(a, b)) <= ABRI_MAX
            && !brule.has(cle(a, b)) && !danger.has(cle(a, b)));
        if (!fuite) continue;
        if (c === ici[0] && r === ici[1]) return auCentre ? { poser: true } : { aller: ici };
        return sansDanger(premierPas(prec, ici, [c, r]));
    }
    return patienter();
}

/** Les cases que touche le corps du héros (marge de la flamme : 0,52, plus un rien). */
export function casesDuCorps(x, y) {
    const proches = (v) => [Math.floor(v) - 1, Math.floor(v), Math.floor(v) + 1].filter(n => Math.abs(v - n - 0.5) < 0.56);
    const out = [];
    for (const c of proches(x)) for (const r of proches(y)) out.push(cle(c, r));
    return out;
}

/**
 * DONNER LE JEU AU ROBOT. Rend une fonction qui l'arrête.
 *
 * @param {() => object} jeu  rend l'état du jeu (`monterBomberMath(...).jeu`)
 * @param {object} [o]  { pas: millisecondes entre deux décisions }
 */
export function demarrerRobotBomber(jeu, o = {}) {
    const pas = o.pas || 90;
    let finiDepuis = 0;
    const lacher = (g) => { g.keys.up = g.keys.down = g.keys.left = g.keys.right = false; };
    const id = setInterval(() => {
        const g = jeu();
        if (!g) return;
        // L'ACCUEIL ET LA FIN : on (re)lance une partie, comme l'élève qui
        // touche « ▶ JOUER » ou « 🔄 REJOUER ».
        if (g.state === 'MENU') { g.startNewGame(); return; }
        if (g.state === 'GAME_OVER') {
            if (!finiDepuis) finiDepuis = Date.now();
            if (Date.now() - finiDepuis > 2500) { finiDepuis = 0; g.startNewGame(); }
            return;
        }
        if (g.state !== 'PLAYING' || !g.player || !g.grid) return;
        const geste = prochainGeste(g);
        lacher(g);
        if (geste.poser) { g.placeBomb(); return; }
        if (!geste.aller) return;
        // VERS LE CENTRE DE LA CASE SUIVANTE, un axe à la fois : on se recentre
        // d'abord sur l'autre axe, sans quoi l'angle d'un pilier arrête le héros.
        const [nc, nr] = geste.aller;
        const dx = nc + 0.5 - g.player.x, dy = nr + 0.5 - g.player.y;
        if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) return;
        if (Math.abs(dx) >= Math.abs(dy)) {
            if (Math.abs(dy) > 0.12) { if (dy > 0) g.keys.down = true; else g.keys.up = true; }
            else if (dx > 0) g.keys.right = true; else g.keys.left = true;
        } else {
            if (Math.abs(dx) > 0.12) { if (dx > 0) g.keys.right = true; else g.keys.left = true; }
            else if (dy > 0) g.keys.down = true; else g.keys.up = true;
        }
    }, pas);
    return () => {
        clearInterval(id);
        const g = jeu();
        if (g && g.keys) lacher(g);
    };
}
