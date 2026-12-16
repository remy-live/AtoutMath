// SPRINT NUMÉRIQUE — les règles qui doivent être les mêmes sur trente tablettes.
//
// Rémy, 16 décembre : « j'ai fait ce jeu, j'aimerais bien l'adapter en
// exercice pour parcours mais aussi à un jeu en groupe, où il faudrait aller
// le plus vite possible ». Voir js/games/sprintNumeriqueRegles.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    creerTirage, suiteDeCalculs, verifier, ecrire, themesCoches, MOINS,
    ALLURE, vitesseCible, apresBonneReponse, apresErreur, apresAccrochage, rapprocher,
    ecartEntrePortiques, metresEnPx, pxEnMetres, PX_PAR_METRE,
    classer, courseReussie, justesse, robotsDeDemo, competenceDuCalcul, estSautEnHauteur
} from '../js/games/sprintNumeriqueRegles.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('chaque calcul se résout d\'UNE touche, et la réponse est juste', () => {
    for (const themes of [['muldiv'], ['addsub'], ['muldiv', 'addsub']]) {
        for (let k = 0; k < 30; k++) {
            for (const c of suiteDeCalculs(`g-${k}`, themes, 40)) {
                assert.ok(Number.isInteger(c.reponse) && c.reponse >= 0 && c.reponse <= 9, `${c.texte} → ${c.reponse}`);
                assert.ok(verifier(c), `faux : ${c.texte} → ${c.reponse}`);
                assert.equal((c.texte.match(/\?/g) || []).length, 1, c.texte);
                assert.ok(!c.resolu.includes('?'), c.resolu);
            }
        }
    }
});

test('les thèmes cochés sont respectés, et le moins est le vrai signe moins', () => {
    for (const c of suiteDeCalculs('mul', ['muldiv'], 200)) assert.ok(['×', ':'].includes(c.op), c.texte);
    const add = suiteDeCalculs('add', ['addsub'], 200);
    for (const c of add) assert.ok(['+', MOINS].includes(c.op), c.texte);
    assert.ok(add.some((c) => c.op === MOINS));
    assert.ok(!add.some((c) => c.texte.includes('-')), 'un tiret à la place du signe moins');
    assert.deepEqual(themesCoches([]), ['muldiv', 'addsub']);
    assert.deepEqual(themesCoches('mixed'), ['muldiv', 'addsub']);
});

test('même graine, même suite ; autre graine, autre suite', () => {
    const a = suiteDeCalculs('classe-5B', ['muldiv', 'addsub'], 50).map((c) => c.texte);
    const b = suiteDeCalculs('classe-5B', ['muldiv', 'addsub'], 50).map((c) => c.texte);
    const c = suiteDeCalculs('classe-5C', ['muldiv', 'addsub'], 50).map((x) => x.texte);
    assert.deepEqual(a, b);
    assert.notDeepEqual(a, c);
    // Tirer un à un ou d'un coup donne la même chose : le moteur tire au fil des portiques.
    const t = creerTirage('classe-5B', ['muldiv', 'addsub']);
    assert.deepEqual(Array.from({ length: 50 }, () => t.suivant().texte), a);
});

test('jamais deux fois de suite le même calcul', () => {
    for (let k = 0; k < 20; k++) {
        const s = suiteDeCalculs(`r-${k}`, ['addsub'], 120).map((c) => c.texte);
        for (let i = 1; i < s.length; i++) assert.notEqual(s[i], s[i - 1]);
    }
});

test('un portique sur trois est un saut en hauteur', () => {
    assert.deepEqual([1, 2, 3, 4, 5, 6].map(estSautEnHauteur), [false, false, true, false, false, true]);
});

test('l\'allure : une bonne réponse monte, une erreur et un accrochage freinent', () => {
    const depart = { palier: 0, vitesse: ALLURE.DEPART, serie: 1 };
    const bon = apresBonneReponse(depart);
    assert.equal(bon.palier, 1);
    assert.equal(bon.serie, 2);
    assert.ok(bon.vitesse > vitesseCible(1), 'le sursaut passe au-dessus de l\'allure de croisière');
    const err = apresErreur(bon);
    assert.equal(err.palier, -1);
    assert.equal(err.serie, 1);
    assert.ok(err.vitesse < bon.vitesse);
    const acc = apresAccrochage(bon);
    assert.equal(acc.palier, -1);
    assert.ok(acc.vitesse <= err.vitesse, 'l\'accrochage freine au moins autant qu\'une erreur');
    // Les bornes de sa page : de −4 à +12, jamais sous 115 px/s ni au-delà de 1 080.
    let e = depart;
    for (let i = 0; i < 30; i++) e = apresBonneReponse(e);
    assert.equal(e.palier, 12);
    assert.ok(e.vitesse <= ALLURE.MAX);
    for (let i = 0; i < 30; i++) e = apresAccrochage(e);
    assert.equal(e.palier, -4);
    assert.ok(e.vitesse >= ALLURE.MIN);
    // La vitesse rejoint sa cible sans la dépasser.
    assert.equal(rapprocher(5, 7, 10), 7);
    assert.equal(rapprocher(20, 7, 100), 7);
});

test('les mètres de sa page : 38 px, et les portiques ne se chevauchent pas', () => {
    assert.equal(PX_PAR_METRE, 38);
    assert.equal(metresEnPx(10), 380);
    assert.equal(pxEnMetres(380), 10);
    assert.ok(Math.abs(ALLURE.DEPART - 295 / 38) < 1e-9);
    assert.ok(Math.abs(ecartEntrePortiques(ALLURE.DEPART) - 820 / 38) < 1e-9);
    assert.ok(ecartEntrePortiques(ALLURE.DEPART, true) >= 15);
    assert.ok(ecartEntrePortiques(ALLURE.MAX, true) > 15, 'plus on va vite, plus ils s\'écartent');
});

test('le classement : les arrivés par temps, puis les autres par distance', () => {
    const cl = classer([
        { id: 'a', metres: 60 },
        { id: 'b', metres: 100, arrive: true, tempsArrivee: 14.2 },
        { id: 'c', metres: 100, arrive: true, tempsArrivee: 12.9 },
        { id: 'd', metres: 85 },
        { id: 'e', metres: 99.9 }
    ]);
    assert.deepEqual(cl.map((c) => c.id), ['c', 'b', 'e', 'd', 'a']);
    assert.deepEqual(cl.map((c) => c.rang), [1, 2, 3, 4, 5]);
    // À égalité parfaite, l'ordre d'entrée : deux tablettes affichent le même podium.
    assert.deepEqual(classer([{ id: 'x', metres: 5 }, { id: 'y', metres: 5 }]).map((c) => c.id), ['x', 'y']);
});

test('la réussite se juge sur la justesse, accrochages comptés comme ratés', () => {
    assert.equal(courseReussie({ justes: 7, erreurs: 2, accrochages: 1 }, 70), true);
    assert.equal(courseReussie({ justes: 6, erreurs: 2, accrochages: 2 }, 70), false);
    assert.equal(courseReussie({ justes: 0, erreurs: 0, accrochages: 6 }, 50), false, 'ne rien répondre ne réussit pas');
    assert.equal(courseReussie({ justes: 0, erreurs: 0, accrochages: 0 }, 0), false);
    // Un 100 m n'a que quelques portiques : quatre justes sur quatre suffisent.
    assert.equal(courseReussie({ justes: 4, erreurs: 0, accrochages: 0 }, 90), true);
    assert.equal(justesse({ justes: 3, erreurs: 1, accrochages: 0 }), 75);
});

test('chaque calcul a sa compétence', () => {
    for (const c of suiteDeCalculs('comp', ['muldiv', 'addsub'], 200)) {
        const k = competenceDuCalcul(c);
        if (c.op === '×') assert.match(k, /^num\.mult\.table\.[2-9]$/);
        else if (c.op === ':') assert.equal(k, 'num.div.quotient');
        else if (c.op === '+') assert.equal(k, 'num.add.entiers');
        else assert.equal(k, 'num.sub.entiers');
    }
});

test('les robots de la démonstration : même graine, même course, et ils s\'arrêtent à la ligne', () => {
    const a = robotsDeDemo('demo', 4, { distanceArrivee: 100 });
    const b = robotsDeDemo('demo', 4, { distanceArrivee: 100 });
    for (const t of [0, 3, 7.5, 20]) assert.deepEqual(a.map((r) => r.position(t)), b.map((r) => r.position(t)));
    for (const r of a) {
        const fin = r.position(120);
        assert.equal(fin.arrive, true);
        assert.equal(fin.metres, 100);
        assert.ok(fin.tempsArrivee > 0 && fin.tempsArrivee < 120);
        assert.ok(r.position(5).metres < r.position(6).metres, 'ils avancent');
    }
});

const MOTEUR = sansCommentaires(lire('js/games/sprintNumeriqueMoteur.js'));

test('le moteur ne touche ni la fenêtre ni un CDN, n\'ouvre aucune fenêtre native, et s\'arrête en quittant', () => {
    assert.doesNotMatch(MOTEUR, /window\.inner(Width|Height)|window\.onload|document\.getElementById/);
    assert.doesNotMatch(MOTEUR, /fonts\.googleapis|cdn\./);
    assert.doesNotMatch(MOTEUR, /\b(alert|confirm|prompt)\s*\(/);
    assert.match(MOTEUR, /cancelAnimationFrame\(idBoucle\)/);
    assert.match(MOTEUR, /if \(!clavierPourNous\(ev\) \|\| ev\.repeat\) return;/);
});

test('les portiques se placent en MÈTRES, pas au bord de l\'écran', () => {
    // Sur sa page, le suivant naissait « juste hors de l'écran » : plus loin
    // sur un grand écran. Une course de classe aurait avantagé les petits.
    const pose = MOTEUR.slice(MOTEUR.indexOf('function poserPortique'), MOTEUR.indexOf('const portiqueVise'));
    assert.match(pose, /e\.metres \+ 14/);
    assert.doesNotMatch(pose, /L\.W|L\.Wv|largeur/);
});

test('l\'exercice est au catalogue, compté en courses, sans note', () => {
    const index = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(index, /\['sprint-numerique', 'Sprint numérique', 'sprintNumerique', 'engineSprintNumerique', 'course', 1\]/);
    const sansNote = index.slice(index.indexOf('const SANS_NOTE'), index.indexOf('SANS_NOTE.forEach'));
    assert.match(sansNote, /'sprint-numerique'/);
    assert.match(lire('js/data/calcul.js'), /id: 'calc-sprint-numerique'/);
    assert.match(lire('js/data/codesExercices.js'), /'calc-sprint-numerique':\s+'SB'/);
});
