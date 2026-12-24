// Tangram : la découpe est exacte, et chaque figure est un vrai pavage.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { tangramFicheGenerator } from '../js/core/generators/tangramFiche.js';
import {
    PIECES, FIGURES, AIRE_TOTALE, QUESTIONS, pieceDe, figureDe, retournable,
    aire, boite, tourner, retourner, sommetsPlaces, piecesPlacees, verifierFigure, verifierPavage,
    FAMILLES, NIVEAUX, carreaux, memeFigure, perimetre, figuresPour, questionsSur, piecesVues, contoursVus
} from '../js/core/tangram.js';

const LONG = (p) => p.map((_, i) => {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    return Math.round(Math.hypot(x2 - x1, y2 - y1) * 1000) / 1000;
});

test('sept pièces, et leurs aires font exactement le carré', () => {
    assert.equal(PIECES.length, 7);
    assert.equal(PIECES.reduce((s, p) => s + p.aire, 0), AIRE_TOTALE);
    PIECES.forEach(p => assert.equal(aire(p.sommets), p.aire, `${p.id} : aire annoncée fausse`));
    // Les fractions annoncées doivent coller à l'aire, sinon la leçon ment.
    PIECES.forEach(p => {
        const [num, den] = p.fraction.split('/').map(Number);
        assert.equal(p.aire / AIRE_TOTALE, num / den, `${p.id} : ${p.fraction} ne vaut pas son aire`);
    });
});

test('les formes sont bien celles du tangram', () => {
    // Deux grands triangles rectangles isocèles de côtés 4√2, un moyen de
    // côtés 4, deux petits de côtés 2√2, un carré de côté 2√2, un
    // parallélogramme de côtés 2√2 et 4.
    const c = (id) => LONG(pieceDe(id).sommets).sort((a, b) => a - b);
    const r2 = Math.round(2 * Math.SQRT2 * 1000) / 1000;      // 2,828
    const r4 = Math.round(4 * Math.SQRT2 * 1000) / 1000;      // 5,657
    assert.deepEqual(c('grand1'), [r4, r4, 8]);
    assert.deepEqual(c('grand2'), [r4, r4, 8]);
    assert.deepEqual(c('moyen'), [4, 4, r4]);
    assert.deepEqual(c('petit1'), [r2, r2, 4]);
    assert.deepEqual(c('petit2'), [r2, r2, 4]);
    assert.deepEqual(c('carre'), [r2, r2, r2, r2]);
    assert.deepEqual(c('parallelo'), [r2, r2, 4, 4]);
    // Une seule pièce se retourne : c'est ce qui la rend difficile.
    assert.deepEqual(PIECES.filter(p => retournable(p.id)).map(p => p.id), ['parallelo']);
});

test('chaque figure est un pavage exact : ni trou, ni chevauchement, ni débordement', () => {
    // C'est le test qui protège le jeu : une figure fausse serait injouable,
    // et rien à l'écran ne le dirait avant qu'un élève ne s'y casse les dents.
    assert.ok(FIGURES.length >= 70, `${FIGURES.length} figures`);
    assert.equal(new Set(FIGURES.map(f => f.id)).size, FIGURES.length, 'deux figures portent le même identifiant');
    for (const f of FIGURES) {
        assert.equal(f.placements.length, 7, `${f.id} : il faut les sept pièces`);
        assert.deepEqual([...f.placements.map(p => p[0])].sort(),
            PIECES.map(p => p.id).sort(), `${f.id} : chaque pièce une fois et une seule`);
        assert.equal(carreaux(f.contours).length, AIRE_TOTALE, `${f.id} : la silhouette n'a pas la bonne aire`);
        const bilan = verifierFigure(f);
        assert.equal(bilan.trous, 0, `${f.id} : ${bilan.trous} trous`);
        assert.equal(bilan.doubles, 0, `${f.id} : ${bilan.doubles} chevauchements`);
        assert.equal(bilan.dehors, 0, `${f.id} : ${bilan.dehors} débordements`);
    }
});

test('aucune figure n\'exige une rotation de 45°', () => {
    // Le jeu ne propose que des quarts de tour : si une figure en demandait un
    // huitième, elle serait impossible à monter.
    FIGURES.forEach(f => f.placements.forEach(([id, q, flip]) => {
        assert.ok(Number.isInteger(q) && q >= 0 && q <= 3, `${f.id}/${id} : quart de tour ${q}`);
        assert.ok(!flip || retournable(id), `${f.id}/${id} : seule le parallélogramme se retourne`);
    }));
});

test('tourner quatre fois ramène la pièce, retourner deux fois aussi', () => {
    const p = pieceDe('parallelo').sommets;
    assert.deepEqual(tourner(p, 4), p);
    assert.deepEqual(retourner(retourner(p)), p);
    // Un quart de tour conserve l'aire et échange les dimensions de la boîte.
    const b0 = boite(p), b1 = boite(tourner(p, 1));
    assert.equal(aire(tourner(p, 1)), aire(p));
    assert.equal(Math.round((b1.x1 - b1.x0) * 100), Math.round((b0.y1 - b0.y0) * 100));
});

test('les pièces posées tiennent dans la boîte de leur silhouette', () => {
    for (const f of FIGURES) {
        const b = boite(f.contours.flat());
        for (const p of piecesPlacees(f)) {
            const pb = boite(p.sommets);
            assert.ok(pb.x0 >= b.x0 - 1e-9 && pb.x1 <= b.x1 + 1e-9
                && pb.y0 >= b.y0 - 1e-9 && pb.y1 <= b.y1 + 1e-9,
            `${f.id}/${p.id} déborde de la silhouette`);
        }
    }
});

test('les questions d\'aire disent vrai', () => {
    assert.ok(QUESTIONS.length >= 5);
    QUESTIONS.forEach(q => {
        assert.ok(q.choix.includes(q.reponse), `${q.id} : la réponse n'est pas dans les choix`);
        assert.ok(new Set(q.choix).size === q.choix.length, `${q.id} : un choix en double`);
        assert.ok(q.explication.length > 30, `${q.id} : explication trop courte`);
    });
    // Les deux questions numériques se recalculent depuis les pièces.
    const grand = pieceDe('grand1').aire, petit = pieceDe('petit1').aire;
    assert.equal(String(grand / petit), QUESTIONS.find(q => q.id === 'petits-dans-grand').reponse);
    assert.equal(pieceDe('carre').aire, pieceDe('moyen').aire);
    assert.equal(2 * grand, AIRE_TOTALE / 2);
});

test('sommetsPlaces suit bien rotation, retournement et décalage', () => {
    const s = sommetsPlaces('petit1', 0, 0, 3, 5);
    assert.deepEqual(s, [[3, 5], [5, 7], [3, 9]]);
    assert.equal(aire(sommetsPlaces('grand1', 2, 0, 10, 10)), 16);
    assert.equal(figureDe('inconnue').id, FIGURES[0].id, 'figure inconnue : on repart de la première');
});

// --- Plusieurs solutions pour une même silhouette ----------------------------
//
// Rémy : « fais attention, pour une même figure il peut y avoir plusieurs
// solutions ; du coup l'aimantation ne fonctionne pas si c'est une autre
// solution ». Le jeu ne compare donc plus à la disposition du catalogue : il
// vérifie que le pavage EN COURS couvre la silhouette. Ce qu'on teste ici,
// c'est cette bascule — la règle du tangram, pas notre corrigé.

test('la solution du catalogue passe le contrôle de pavage', () => {
    FIGURES.forEach(f => {
        const polys = piecesPlacees(f).map(p => p.sommets);
        const bilan = verifierPavage(f.contours, polys, 0.1);
        assert.equal(bilan.trous, 0, `${f.id} : des trous`);
        assert.equal(bilan.doubles, 0, `${f.id} : des chevauchements`);
        assert.equal(bilan.dehors, 0, `${f.id} : ça déborde`);
    });
});

test('ÉCHANGER DEUX PIÈCES DE MÊME FORME RESTE UNE SOLUTION', () => {
    // Les deux grands triangles sont interchangeables, et les deux petits
    // aussi : c'est la plus simple des « autres solutions », et elle était
    // pourtant refusée dès lors qu'on n'occupait pas le bon emplacement.
    FIGURES.forEach(f => {
        const posees = piecesPlacees(f);
        const echange = (a, b) => {
            const i = posees.findIndex(p => p.id === a);
            const j = posees.findIndex(p => p.id === b);
            if (i < 0 || j < 0) return;
            const t = posees[i].sommets; posees[i].sommets = posees[j].sommets; posees[j].sommets = t;
        };
        echange('grand1', 'grand2');
        echange('petit1', 'petit2');
        const bilan = verifierPavage(f.contours, posees.map(p => p.sommets), 0.1);
        assert.equal(bilan.trous + bilan.doubles + bilan.dehors, 0,
            `${f.id} : l'échange de deux pièces identiques devrait rester juste`);
    });
});

test('une pièce décalée d\'un carreau est refusée', () => {
    const f = FIGURES[0];
    const polys = piecesPlacees(f).map(p => p.sommets);
    polys[0] = polys[0].map(([x, y]) => [x + 1, y]);
    const bilan = verifierPavage(f.contours, polys, 0.1);
    assert.ok(bilan.trous > 0 || bilan.doubles > 0 || bilan.dehors > 0,
        'un décalage d\'un carreau doit se voir');
});

// --- Les figures nouvelles ---------------------------------------------------

test('DEUX FIGURES N\'ONT JAMAIS LE MÊME CONTOUR', () => {
    // « Le tee-shirt » était d'abord la lettre T, au carreau près : l'élève
    // aurait monté deux fois la même figure sous deux noms.
    FIGURES.forEach((f, i) => FIGURES.slice(i + 1).forEach(g => {
        if (f.tour !== g.tour) return;
        assert.ok(!memeFigure(carreaux(f.contours), carreaux(g.contours)), `${f.id} et ${g.id} : la même figure`);
    }));
});

test('IL Y A TREIZE POLYGONES CONVEXES, et ils le sont', () => {
    const c = FIGURES.filter(f => f.famille === 'convexes');
    assert.equal(c.length, 13);
    c.forEach(f => {
        assert.equal(f.contours.length, 1, `${f.id} : un convexe n'a qu'un bord`);
        const l = f.contours[0];
        const tours = l.map(([x, y], i) => { const [X, Y] = l[(i + 1) % l.length], [U, V] = l[(i + 2) % l.length];
            return Math.sign((X - x) * (V - Y) - (Y - y) * (U - X)); });
        assert.equal(new Set(tours).size, 1, `${f.id} n'est pas convexe`);
    });
});

test('chaque figure a sa famille, son niveau, son nom et son conseil', () => {
    const F = FAMILLES.map(f => f.id), N = NIVEAUX.map(n => n.rang);
    FIGURES.forEach(f => {
        assert.ok(F.includes(f.famille), `${f.id} : famille ${f.famille}`);
        assert.ok(N.includes(f.niveau), `${f.id} : niveau ${f.niveau}`);
        assert.match(f.nom, /^(Le |La |L')/, `${f.id} : « ${f.nom} »`);
        assert.ok(f.indice.length > 15, `${f.id} : sans conseil`);
        // Les sommets restent des nœuds pairs : c'est ce qui permet à l'aimant et
        // au contrôle de se faire au compte, sans arrondi.
        f.placements.forEach(([id, , , x, y]) => assert.ok(x % 2 === 0 && y % 2 === 0, `${f.id}/${id} : nœud impair`));
    });
});

test('les figures sortent de la plus facile à la plus difficile, et jamais aucune', () => {
    const l = figuresPour({ familles: ['animaux', 'convexes'], niveaux: ['facile', 'difficile'] }, makeRng('a'));
    assert.ok(l.length > 5);
    assert.ok(l.every(f => ['animaux', 'convexes'].includes(f.famille) && f.niveau !== 2));
    assert.deepEqual(l.map(f => f.niveau), l.map(f => f.niveau).sort());
    // Les convexes sont tous difficiles : demander les faciles ne vide pas l'étape.
    assert.equal(figuresPour({ familles: ['convexes'], niveaux: ['facile'] }).length, 13);
    assert.equal(figuresPour({ familles: [], niveaux: [] }).length, FIGURES.length);
    const ordre = (g) => figuresPour({}, makeRng(g)).map(f => f.id).join();
    assert.equal(ordre('x'), ordre('x'));
    assert.notEqual(ordre('x'), ordre('y'), 'deux élèves voisins auraient la même suite');
});

test('le modèle reproduit se reconnaît où qu\'on l\'ait construit, pas tourné ni à moitié', () => {
    const f = figureDe('chat'), base = carreaux(f.contours);
    const pose = (dx, dy, q = 0) => piecesPlacees(f).flatMap(p => carreaux(tourner(p.sommets, q).map(([x, y]) => [x + dx, y + dy])));
    assert.ok(memeFigure(pose(0, 0), base));
    assert.ok(memeFigure(pose(6, -4), base), 'construit plus loin dans le cadre');
    assert.ok(!memeFigure(pose(0, 0, 1), base), 'couché sur le côté');
    const casse = piecesPlacees(f).flatMap((p, i) => carreaux(p.sommets.map(([x, y]) => [x + (i ? 0 : 2), y])));
    assert.ok(!memeFigure(casse, base), 'une pièce décalée');
});

test('AIRE ET PÉRIMÈTRE : la question dit vrai pour chaque figure', () => {
    assert.equal(perimetre(figureDe('carre')), 32);
    const vus = new Set();
    FIGURES.filter(f => f.id !== 'carre').forEach(f => {
        const [a, p] = questionsSur(f);
        assert.equal(a.reponse, 'Ils ont la même aire');
        const attendu = perimetre(f) > 32 ? 'La figure montée' : 'Le grand carré';
        assert.equal(p.reponse, attendu, f.id); vus.add(p.reponse);
        [a, p].forEach(q => assert.ok(q.choix.includes(q.reponse)));
    });
    // Deux hexagones font moins de tour que le carré : la réponse n'est donc pas
    // toujours la même, et l'on ne peut pas la réciter.
    assert.equal(vus.size, 2);
});

test('LA FEUILLE suit les familles cochées, le numéro de départ et l\'échelle commune', () => {
    const g = (params, n) => Array.from({ length: n }, (_, index) => tangramFicheGenerator.generate(params, { rng: makeRng('f'), index, total: n }));
    const une = g({ depart: 'decouper', familles: ['animaux'] }, 6);
    assert.equal(une[0].meta.quoi, 'decouper');
    assert.ok(une.slice(1).every(it => figureDe(it.meta.theme).famille === 'animaux'));
    const commun = une[0].meta.commun;
    une.forEach(it => {
        assert.deepEqual(it.meta.commun, commun, 'toute la feuille est au même millimètre');
        const b = it.meta.boite; assert.ok(b.x1 - b.x0 <= commun.w + 1e-9 && b.y1 - b.y0 <= commun.h + 1e-9, `${it.meta.nom} déborde`);
    });
    const deux = g({ depart: 'silhouettes', familles: ['animaux'], premiere: 6, aide: 'traits' }, 3);
    assert.equal(deux[0].meta.theme, figuresPour({ familles: ['animaux'] })[5].id);
    assert.ok(deux[0].meta.traits && !une[1].meta.traits);
    // UNE MAISON EST DROITE, et ses pièces avec elle.
    const m = g({ depart: 'silhouettes', familles: ['objets'], premiere: 1 }, 20).find(it => it.meta.theme === 'maison');
    const bas = Math.max(...m.meta.contours.flat().map(p => p[1]));
    assert.equal(m.meta.contours.flat().filter(p => Math.abs(p[1] - bas) < 1e-6).length, 2, 'la maison est penchée');
    assert.deepEqual(boite(piecesVues(figureDe('maison')).flatMap(p => p.sommets)).y1.toFixed(6), bas.toFixed(6));
    assert.equal(contoursVus(figureDe('lettreR')).length, 2, 'la lettre R a un trou');
});

test('LES PIÈCES DÉCOUPÉES RECOUVRENT VRAIMENT LES SILHOUETTES de la même feuille', async () => {
    // MESURÉ sur le PDF : le carré sortait 8 % trop grand. On lit donc l'aire des
    // dessins, dans l'aperçu, et non les réglages : sept pièces, une figure.
    const { RENDUS_FIGURES } = await import('../js/ui/fiches/figures.js');
    const slot = { boite: { x: 10, y: 10, w: 88, h: 75 } };
    const lire = (html, motif) => [...html.matchAll(motif)].map(m => aire(m[1].split(/[ L]/).map(p => p.split(',').map(Number))));
    const item = (index, params) => tangramFicheGenerator.generate({ depart: 'decouper', familles: ['animaux'], ...params }, { rng: makeRng('f'), index, total: 6 });
    const pieces = lire(RENDUS_FIGURES.tangram.previewGrille(item(0), slot, 3, false), /polygon points="([^"]+)"/g);
    const total = pieces.reduce((a, b) => a + b, 0);
    assert.equal(pieces.length, 7);
    const chien = item(1);
    assert.equal(chien.meta.contours.length, 1);
    const [ombre] = lire(RENDUS_FIGURES.tangram.previewGrille(chien, slot, 3, false), /path d="M([^"Z]+)Z"/g);
    assert.ok(Math.abs(ombre / total - 1) < 0.002, `la silhouette fait ${(ombre / total).toFixed(3)} fois les pièces`);
    // Les traits de découpe ne paraissent que si on les demande.
    assert.doesNotMatch(RENDUS_FIGURES.tangram.previewGrille(chien, slot, 3, false), /stroke-dasharray/);
    assert.match(RENDUS_FIGURES.tangram.previewGrille(item(1, { aide: 'traits' }), slot, 3, false), /stroke-dasharray/);
});
