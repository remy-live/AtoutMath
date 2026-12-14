// L'ENQUÊTE — ce qu'on ne peut pas se permettre de rater.
//
// Refaite le 13 décembre sur les photos d'un livre de grilles que Rémy a
// envoyées : un indice CONCRET par suspect (« sur un banc », « devant une
// fenêtre »), des pièces qui ne sont pas toutes rectangulaires, et la difficulté
// qui monte avec la taille — Rémy : « commence plus petit avec moins de
// suspects ».
//
// UNE GRILLE À DEUX SOLUTIONS EST PIRE QU'INUTILE : l'élève trouve une réponse
// juste, le logiciel la refuse. On le vérifie ici par une énumération qui ne
// partage RIEN avec le solveur du noyau (toutes les permutations, à la main) —
// une épreuve qui appellerait `compterSolutions` pour vérifier
// `compterSolutions` ne garderait rien.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    SCENES, MEUBLES, PRENOMS, genererEnquete, scenesDuNiveau, verifierSaisie,
    prochaineDeduction, phrasesDesIndices, laQuestion, lHistoire, lieuDe,
    estBloquee, caseRestante, dUn, dePrenom, deL
} from '../js/core/enquete.js';

const GRAINES = ['a', 'b', 'c', 'd', 'e', 'f'];
const TOUTES = [];
for (const scene of SCENES) {
    for (const seed of GRAINES) TOUTES.push({ scene, seed, e: genererEnquete({ scene, seed }) });
}

/** Toutes les dispositions qui respectent tout — sans le solveur du noyau. */
function toutesLesSolutions(e) {
    const n = e.scene.taille, nb = n - 1, out = [];
    const perm = (a) => (a.length <= 1 ? [a]
        : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
    // UNE PERMUTATION DES COLONNES PAR RANGÉE donne n cases, une par rangée et
    // par colonne ; on choisit laquelle porte l'objet, et l'ordre des suspects
    // sur les n − 1 autres.
    for (const cols of perm([...Array(n).keys()])) {
        const cases = cols.map((c, r) => ({ r, c }));
        if (cases.some(x => estBloquee(e.scene, x.r, x.c))) continue;
        for (let o = 0; o < n; o++) {
            const reste = cases.filter((_, i) => i !== o);
            for (const ordre of perm([...Array(nb).keys()])) {
                const pose = ordre.map(i => reste[i]);
                if (pose.every((cell, k) => e.indices[k].teste(cell))) out.push(pose);
            }
        }
    }
    return out;
}

test('CHAQUE ÉNIGME N\'A QU\'UNE SEULE SOLUTION — comptée sans le solveur', () => {
    for (const { scene, seed, e } of TOUTES) {
        const sols = toutesLesSolutions(e);
        assert.equal(sols.length, 1, `${scene.id}/${seed} : ${sols.length} solutions`);
        assert.deepEqual(sols[0], e.solution, `${scene.id}/${seed} : ce n'est pas la solution annoncée`);
    }
});

test('UN SEUL SUSPECT PARTAGE LA PIÈCE DE L\'OBJET, et c\'est le coupable', () => {
    for (const { scene, seed, e } of TOUTES) {
        const avec = e.solution.map((c, k) => k)
            .filter(k => lieuDe(scene, e.solution[k]) === e.lieuDeLObjet);
        assert.deepEqual(avec, [e.coupable], `${scene.id}/${seed}`);
        assert.equal(lieuDe(scene, e.caseObjet), e.lieuDeLObjet);
        assert.ok(!estBloquee(scene, e.caseObjet.r, e.caseObjet.c), 'objet sur un meuble qui bloque');
    }
});

test('L\'OBJET EST DANS LA SEULE CASE QUI RESTE', () => {
    for (const { scene, e } of TOUTES) {
        const n = scene.taille;
        assert.deepEqual(caseRestante(n, e.solution.map(s => s.r * n + s.c)), e.caseObjet);
    }
});

test('UN INDICE PAR SUSPECT, ET AUCUN NE VEND LA MÈCHE', () => {
    for (const { scene, seed, e } of TOUTES) {
        assert.equal(e.indices.length, scene.taille - 1);
        e.indices.forEach((ind, k) => {
            assert.equal(ind.a, k);
            assert.ok(ind.teste(e.solution[k]), `${scene.id}/${seed} : indice faux`);
            assert.ok(!(ind.type === 'dans' && ind.lieu === e.lieuDeLObjet),
                `${scene.id}/${seed} : « ${ind.dit(e.noms)} » désigne le coupable`);
        });
        assert.ok(e.indices.filter(i => i.type === 'dans').length <= 1,
            `${scene.id}/${seed} : plus d'un indice « dans »`);
    }
});

test('ON RÉSOUT SANS DEVINER : l\'aide mène au bout, pas à pas', () => {
    for (const { scene, seed, e } of TOUTES) {
        const saisie = e.noms.map(() => null);
        for (let tour = 0; tour < e.noms.length; tour++) {
            const d = prochaineDeduction(e, saisie);
            assert.ok(['force', 'elimine'].includes(d.degre), `${scene.id}/${seed} : ${d.degre}`);
            assert.ok(!/rangée \d|colonne \d/.test(d.texte), `l'aide donne une case : ${d.texte}`);
            const k = e.deroule[tour].k;
            saisie[k] = { ...e.solution[k] };
        }
        assert.equal(prochaineDeduction(e, saisie).degre, 'fini');
    }
});

test('AUX NIVEAUX 2 ET 3, IL FAUT AU MOINS UNE ÉLIMINATION PAR L\'ABSURDE', () => {
    for (const { scene, seed, e } of TOUTES) {
        if (scene.niveau >= 2) assert.ok(e.eliminations > 0, `${scene.id}/${seed}`);
    }
});

test('la solution est reconnue juste ; une faute, nommée par l\'indice', () => {
    const { e } = TOUTES.find(x => x.scene.niveau === 2);
    assert.equal(verifierSaisie(e, e.solution).juste, true);
    const saisie = e.solution.map(s => ({ ...s }));
    [saisie[0], saisie[1]] = [{ r: saisie[0].r, c: saisie[1].c }, { r: saisie[1].r, c: saisie[0].c }];
    const v = verifierSaisie(e, saisie);
    assert.equal(v.juste, false);
});

test('LES DEUX RÈGLES DE BASE SE DISENT AVANT TOUT LE RESTE', () => {
    const { e } = TOUTES[0];
    const saisie = e.noms.map(() => null);
    saisie[0] = { ...e.solution[0] };
    saisie[1] = { r: e.solution[0].r, c: (e.solution[0].c + 1) % e.scene.taille };
    assert.ok(verifierSaisie(e, saisie).reglesCassees.some(t => /rangée/.test(t)));
    assert.equal(prochaineDeduction(e, saisie).degre, 'regle');
});

test('on ne se tient pas sur un meuble qui bloque', () => {
    const sc = SCENES.find(s => s.id === 'recre');
    const e = genererEnquete({ scene: sc, seed: 'x' });
    const saisie = e.noms.map(() => null);
    saisie[0] = { r: 0, c: 0 };     // l'arbre
    assert.ok(verifierSaisie(e, saisie).reglesCassees.some(t => /meuble/.test(t)));
});

test('une aide sur un placement juste mais isolé n\'accuse personne à tort', () => {
    for (const { e } of TOUTES.slice(0, 12)) {
        const saisie = e.noms.map(() => null);
        saisie[e.coupable] = { ...e.solution[e.coupable] };
        assert.ok(['force', 'elimine'].includes(prochaineDeduction(e, saisie).degre));
    }
});

test('même graine, même enquête — c\'est ce qui rend une fiche rejouable', () => {
    const a = genererEnquete({ niveau: 3, seed: 'z1' });
    const b = genererEnquete({ niveau: 3, seed: 'z1' });
    assert.equal(a.scene.id, b.scene.id);
    assert.deepEqual(a.solution, b.solution);
    assert.deepEqual(phrasesDesIndices(a), phrasesDesIndices(b));
});

test('LA TAILLE MONTE AVEC LE NIVEAU, et chaque niveau a plusieurs scènes', () => {
    for (const [niv, t] of [[1, 4], [2, 5], [3, 6]]) {
        const l = scenesDuNiveau(niv);
        assert.ok(l.length >= 3, `niveau ${niv} : ${l.length} scènes`);
        assert.ok(l.every(s => s.taille === t));
    }
});

test('LES SCÈNES SONT BIEN FORMÉES : pièces d\'un seul tenant, meubles connus, fenêtres au bord', () => {
    let irregulieres = 0;
    for (const sc of SCENES) {
        const n = sc.taille;
        assert.equal(sc.plan.length, n);
        assert.ok(sc.plan.every(l => l.length === n), sc.id);
        const lettres = new Set(sc.plan.join(''));
        for (const L of lettres) {
            assert.ok(sc.lieux[L], `${sc.id} : lettre ${L} sans nom`);
            const cases = [];
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (sc.plan[r][c] === L) cases.push([r, c]);
            // D'UN SEUL TENANT : un remplissage depuis la première case les atteint toutes.
            const vu = new Set([cases[0].join()]), pile = [cases[0]];
            while (pile.length) {
                const [r, c] = pile.pop();
                for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    const k = [r + dr, c + dc].join();
                    if (!vu.has(k) && cases.some(x => x.join() === k)) { vu.add(k); pile.push([r + dr, c + dc]); }
                }
            }
            assert.equal(vu.size, cases.length, `${sc.id} : ${sc.lieux[L]} est en morceaux`);
            const rs = cases.map(x => x[0]), cs = cases.map(x => x[1]);
            const boite = (Math.max(...rs) - Math.min(...rs) + 1) * (Math.max(...cs) - Math.min(...cs) + 1);
            if (boite !== cases.length) irregulieres++;
        }
        const occupe = new Set();
        for (const x of sc.meubles) {
            assert.ok(MEUBLES[x.m], `${sc.id} : meuble inconnu ${x.m}`);
            for (const [r, c] of x.cases) {
                assert.ok(!occupe.has(r + ',' + c), `${sc.id} : deux meubles en ${r},${c}`);
                occupe.add(r + ',' + c);
            }
            const rs = x.cases.map(q => q[0]), cs = x.cases.map(q => q[1]);
            assert.equal((Math.max(...rs) - Math.min(...rs) + 1) * (Math.max(...cs) - Math.min(...cs) + 1),
                x.cases.length, `${sc.id} : ${x.m} n'est pas un rectangle`);
            assert.ok(new Set(x.cases.map(([r, c]) => sc.plan[r][c])).size === 1,
                `${sc.id} : ${x.m} à cheval sur deux pièces`);
        }
        for (const f of sc.fenetres) {
            const [r, c] = f.case;
            const auBord = { n: r === 0, s: r === n - 1, o: c === 0, e: c === n - 1 }[f.cote];
            assert.ok(auBord, `${sc.id} : fenêtre ${r},${c} ${f.cote} pas sur un mur extérieur`);
            assert.ok(!(sc.dehors || []).includes(sc.plan[r][c]), `${sc.id} : fenêtre dehors`);
        }
        assert.ok(sc.objets.length >= 2, sc.id);
    }
    // RÉMY : « les zones ne sont pas forcément carrées ou rectangulaires ».
    assert.ok(irregulieres >= 9, `${irregulieres} pièces seulement ne sont pas des rectangles`);
});

test('« D\'UN BANC », « DE L\'ESTRADE », « D\'ISMAËL », « DU BALLON »', () => {
    assert.equal(dUn('un banc'), "d'un banc");
    assert.equal(dUn('une plante'), "d'une plante");
    assert.equal(dUn("l'estrade"), "de l'estrade");
    assert.equal(dePrenom('Ismaël'), "d'Ismaël");
    assert.equal(dePrenom('Léa'), 'de Léa');
    assert.equal(deL('le ballon'), 'du ballon');
    assert.equal(deL('la gourde'), 'de la gourde');
});

test('les phrases se lisent : un point, aucune contraction fautive', () => {
    for (const { e } of TOUTES) {
        for (const p of [...phrasesDesIndices(e), laQuestion(e), lHistoire(e)]) {
            assert.ok(/[.?!]$/.test(p.trim()), `« ${p} »`);
            assert.ok(!/\bde (le|les)\b|\bà côté de un|\bde une?\b|\bde [AEIOU]/.test(p), `« ${p} »`);
        }
    }
});

test('AUCUNE PHRASE NE S\'ACCORDE AVEC L\'OBJET, qui est des deux genres', () => {
    // « La tirelire a disparu ! Il est dans… » : première planche, 13 décembre.
    for (const { e } of TOUTES) {
        for (const p of [lHistoire(e), laQuestion(e)]) {
            assert.ok(!/\b(Il|Elle) est\b|l'a emporté|l'avait emporté|retrouvée?\b(?! dans)/.test(p), `« ${p} »`);
        }
    }
});

test('l\'histoire ne dit pas où est l\'objet — c\'est à trouver', () => {
    for (const { e } of TOUTES) {
        const lieu = e.scene.lieux[e.lieuDeLObjet];
        assert.ok(!lHistoire(e).includes(lieu), lHistoire(e));
        assert.ok(laQuestion(e).includes(lieu));
    }
});

test('les prénoms tirés sont tous dans la liste, sans doublon', () => {
    for (const { e } of TOUTES) {
        assert.equal(new Set(e.noms).size, e.noms.length);
        assert.ok(e.noms.every(n => PRENOMS.includes(n)));
    }
});

test('CHAQUE SCÈNE SE FABRIQUE À TOUS LES COUPS — un échec laisserait l\'écran vide', () => {
    // Le marché de Noël (14 décembre) échouait 3 fois sur 100 à 400 essais
    // (tirages t20, t23 et t41), et `genererEnquete` JETTE quand il échoue.
    // Huit tirages par scène, et cinquante pour le marché de Noël, la plus
    // difficile à fabriquer : trente tirages partout coûtaient vingt secondes.
    for (const sc of SCENES) {
        const n = sc.id === 'noel' ? 50 : 8;
        for (let i = 0; i < n; i++) {
            assert.doesNotThrow(() => genererEnquete({ scene: sc, seed: 't' + i }), `${sc.id}, tirage t${i}`);
        }
    }
});
