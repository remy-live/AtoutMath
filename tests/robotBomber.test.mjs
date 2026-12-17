// LE ROBOT DE BOMBER-MATH (remarque 223) — il joue l'aperçu du volet tout seul.
//
// Rémy : « oui commence par Bomber-Math et MultiKart ». Le robot ne fait que ce
// qu'un élève peut faire ; on éprouve ici son calcul PUR, `prochainGeste`, sur
// des arènes posées à la main.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prochainGeste, casesDuCorps, ABRI_MAX } from '../js/games/bomberMathRobot.js';
import { grilleVide, CAISSE } from '../js/games/bomberMathRegles.js';
import { sansCommentaires } from './helpers.mjs';

/** Une arène vide, des caisses { "c,r": valide }, le héros en (x, y). */
function arene({ x, y, caisses = {}, bombes = [], flammes = [], monstres = [], actives = 0 }) {
    const grid = grilleVide();
    const cratesMap = new Map();
    for (const [k, valide] of Object.entries(caisses)) {
        const [c, r] = k.split(',').map(Number);
        grid[r][c] = CAISSE;
        cratesMap.set(k, { isValid: valide });
    }
    return {
        grid, cratesMap, portal: null, boss: null,
        bombs: bombes.map(([c, r]) => ({ c, r, range: 2 })),
        explosions: flammes.length ? [{ cells: flammes.map(([c, r]) => ({ c, r })) }] : [],
        enemies: monstres.map(([mx, my]) => ({ x: mx, y: my })),
        player: { x, y, activeBombs: actives, flameRange: 2 },
    };
}

test('LE ROBOT POSE SA BOMBE quand elle ne touche que des caisses valides et qu’un abri est à portée', () => {
    const g = arene({ x: 1.5, y: 1.5, caisses: { '3,1': true } });
    assert.deepEqual(prochainGeste(g), { poser: true });
});

test('JAMAIS DE BOMBE quand un piège est dans le souffle : c’est la règle que le jeu montre', () => {
    const g = arene({ x: 1.5, y: 1.5, caisses: { '3,1': false } });
    assert.notDeepEqual(prochainGeste(g), { poser: true });
});

test('DANS LE SOUFFLE DE SA BOMBE, il fuit vers une case hors du souffle', () => {
    const g = arene({ x: 1.5, y: 1.5, bombes: [[1, 1]], actives: 1 });
    const geste = prochainGeste(g);
    assert.ok(geste.aller, `il devait partir, il fait ${JSON.stringify(geste)}`);
    assert.ok(['2,1', '1,2'].includes(geste.aller.join(',')), `premier pas : ${geste.aller}`);
});

test('LE CORPS, PAS LE CENTRE : à cheval sur la ligne d’une flamme, il se recentre au lieu de s’arrêter', () => {
    // Centre en x = 2,02 : case (2, 1), sûre. Mais le corps déborde sur (1, 1),
    // où brûle la flamme — c'est ainsi qu'il perdait ses vies (mesuré, v1453).
    // Le portail ouvert plus loin : le robot qui ne regarde que son centre
    // filerait vers lui, le corps encore dans la flamme.
    const g = arene({ x: 2.02, y: 1.5, flammes: [[1, 1]] });
    g.portal = { c: 5, r: 1, active: true };
    assert.ok(casesDuCorps(2.02, 1.5).includes('1,1'));
    assert.deepEqual(prochainGeste(g), { aller: [2, 1] });
});

test('IL ATTEND SA BOMBE AU CENTRE DE SA CASE, pas sur une ligne', () => {
    const loin = arene({ x: 5.2, y: 1.5, actives: 1 });
    assert.deepEqual(prochainGeste(loin), { aller: [5, 1] });
    const centre = arene({ x: 5.5, y: 1.5, actives: 1 });
    assert.deepEqual(prochainGeste(centre), { attendre: true });
});

test('UN MONSTRE ET SES VOISINES SONT DES CASES À FUIR', () => {
    const g = arene({ x: 1.5, y: 1.5, monstres: [[2.5, 1.5]] });
    const geste = prochainGeste(g);
    assert.deepEqual(geste.aller, [1, 2]);
});

test('L’ABRI EST À PORTÉE DE MÈCHE (2,35 s à 4,3 cases par seconde)', () => {
    assert.ok(ABRI_MAX >= 3 && ABRI_MAX <= 8, `ABRI_MAX = ${ABRI_MAX}`);
});

test('LE JEU DE L’APERÇU EST DONNÉ AU ROBOT, et le robot s’arrête avec le jeu', () => {
    const src = sansCommentaires(readFileSync(new URL('../js/games/bomberMath.js', import.meta.url), 'utf8'));
    assert.match(src, /if \(this\.isDemo\) this\.arreterRobot = demarrerRobotBomber\(/);
    const pause = src.slice(src.indexOf('pause()'));
    assert.match(pause.slice(0, pause.indexOf('}') + 1), /arreterRobot/);
});

test('LE MOTEUR SE MESURE À SA TAILLE DE MISE EN PAGE, pas à sa boîte réduite par l’aperçu', () => {
    const src = sansCommentaires(readFileSync(new URL('../js/games/bomberMathMoteur.js', import.meta.url), 'utf8'));
    const debut = src.indexOf('resizeCanvas() {');
    const corps = src.slice(debut, src.indexOf('\n    }', debut));
    assert.doesNotMatch(corps, /getBoundingClientRect/);
    assert.match(corps, /offsetWidth/);
});

test('IL NE FUIT PAS PAR UNE FLAMME ENCORE ALLUMÉE', () => {
    // Sa bombe en (1, 3) ; l'abri le plus proche est (4, 3), par (2, 3) et
    // (3, 3) — où brûle encore la flamme de la bombe d'avant (mesuré, v1453).
    const g = arene({ x: 1.5, y: 3.5, bombes: [[1, 3]], actives: 1, flammes: [[2, 3], [3, 3]] });
    const geste = prochainGeste(g);
    assert.ok(geste.aller, JSON.stringify(geste));
    assert.notDeepEqual(geste.aller, [2, 3]);
});
