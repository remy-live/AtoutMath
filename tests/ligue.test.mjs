// LA LIGUE DE LA CLASSE — les règles pures, et le miroir JS ↔ PHP.
//
// RÉMY : « je sens que les élèves adorent s'affronter […] il faut vraiment axer
// la motivation sur l'apprentissage ». Le serveur (`api/lib/ligue.php`) DÉCIDE
// des cotes ; `js/core/ligue.js` les MONTRE. Deux fichiers qui disent la même
// règle finissent par diverger si personne ne les compare : on les compare ici,
// sur une grille de cotes, et non sur un exemple choisi pour tomber juste.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    COTE_DEPART, K, arrondi, deltaElo, divisionDe, vainqueur, adversairesALaMesure,
    composerSerie, serieDeRevanche, quatreChoix, versLaSuivante, reponseEclair,
    ecrireEcart, ecrireCote, QUESTIONS_PAR_DUEL
} from '../js/core/ligue.js';

test('DEUX ÉGAUX : LE GAGNANT PREND K/2, LE PERDANT LES PERD, LE NUL NE CHANGE RIEN', () => {
    assert.equal(K, 24);
    assert.equal(deltaElo(1000, 1000, 1), 12);
    assert.equal(deltaElo(1000, 1000, 0), -12);
    assert.equal(deltaElo(1000, 1000, 0.5), 0);
});

test('BATTRE PLUS FORT QUE SOI RAPPORTE PLUS QUE BATTRE PLUS FAIBLE', () => {
    assert.ok(deltaElo(1000, 1200, 1) > deltaElo(1200, 1000, 1));
    // Et à 400 points d'écart, le favori ne gagne presque rien.
    assert.ok(deltaElo(1400, 1000, 1) <= 3);
});

test('L\'ARRONDI EST LE MÊME DANS LES DEUX SENS (floor(x + 0,5), pas Math.round)', () => {
    assert.equal(arrondi(2.5), 3);
    assert.equal(arrondi(-2.5), -2);
    assert.equal(arrondi(-2.6), -3);
});

test('LES DIVISIONS : Bronze < 1100 ≤ Argent < 1200 ≤ Or', () => {
    assert.equal(divisionDe(COTE_DEPART), 'bronze');
    assert.equal(divisionDe(1099), 'bronze');
    assert.equal(divisionDe(1100), 'argent');
    assert.equal(divisionDe(1199), 'argent');
    assert.equal(divisionDe(1200), 'or');
    assert.deepEqual(versLaSuivante(1250), { part: 1, reste: 0, suivante: null });
    assert.equal(versLaSuivante(1160).reste, 40);
    assert.equal(versLaSuivante(1160).suivante, 'or');
});

test('LE VAINQUEUR : les bonnes réponses, puis le temps, puis le nul', () => {
    assert.equal(vainqueur({ bonnes: 4, ms: 30000 }, { bonnes: 3, ms: 5000 }), 'a');
    assert.equal(vainqueur({ bonnes: 3, ms: 9000 }, { bonnes: 3, ms: 8000 }), 'b');
    assert.equal(vainqueur({ bonnes: 3, ms: 8000 }, { bonnes: 3, ms: 8000 }), 'nul');
});

test('LES ADVERSAIRES À SA MESURE : les trois plus proches, jamais soi, ordre fixe à écart égal', () => {
    const autres = [
        { id: 'e', cote: 1300 }, { id: 'b', cote: 1010 }, { id: 'moi', cote: 1000 },
        { id: 'd', cote: 990 }, { id: 'a', cote: 1010 }, { id: 'c', cote: 1100 }
    ];
    const l = adversairesALaMesure({ id: 'moi', cote: 1000 }, autres);
    assert.deepEqual(l.map(x => x.id), ['a', 'b', 'd']);
});

test('LA SÉRIE : cinq specs de la notion, et les rappels à la 2ᵉ puis à la 4ᵉ place', () => {
    const s = composerSerie('calc-add', 'g1', [
        { id: 'r1', ex: 'num-relatifs-addition', graine: 'vieille', n: 3, pour: 'tom' },
        null,
        { id: 'r2', ex: 'calc-mult-flash', graine: 'autre', n: 1, pour: 'ines' }
    ]);
    assert.equal(s.length, QUESTIONS_PAR_DUEL);
    assert.deepEqual(s[0], { ex: 'calc-add', graine: 'g1', n: 0 });
    assert.deepEqual(s[1], { ex: 'num-relatifs-addition', graine: 'vieille', n: 3, pour: 'tom', rappel: 'r1' });
    assert.equal(s[3].pour, 'ines');
    assert.deepEqual(s[4], { ex: 'calc-add', graine: 'g1', n: 4 });
});

test('LA REVANCHE : trois DE SUITE, une erreur remet à zéro', () => {
    let e = { serie: 0, ouverte: false };
    e = serieDeRevanche(e, true);
    e = serieDeRevanche(e, true);
    assert.deepEqual(e, { serie: 2, ouverte: false });
    e = serieDeRevanche(e, false);
    assert.deepEqual(e, { serie: 0, ouverte: false });
    e = serieDeRevanche(serieDeRevanche(serieDeRevanche(e, true), true), true);
    assert.deepEqual(e, { serie: 3, ouverte: true });
});

test('QUATRE PROPOSITIONS, ET LA BONNE EN FAIT TOUJOURS PARTIE', () => {
    const six = [1, 2, 3, 4, 5, 6].map(v => ({ value: v, correct: v === 6 }));
    const q = quatreChoix(six);
    assert.equal(q.length, 4);
    assert.ok(q.some(c => c.correct));
    // Quand elle est déjà parmi les quatre premières, c'est exactement le défi.
    const quatre = [1, 2, 3, 4, 5].map(v => ({ value: v, correct: v === 2 }));
    assert.deepEqual(quatreChoix(quatre).map(c => c.value), [1, 2, 3, 4]);
});

test('L\'ANTI-HASARD : une erreur en moins de 1,2 s est un éclair, une bonne jamais', () => {
    assert.equal(reponseEclair(false, 800), true);
    assert.equal(reponseEclair(false, 1500), false);
    assert.equal(reponseEclair(true, 300), false);
});

test('LES NOMBRES S\'ÉCRIVENT AVEC LE VRAI SIGNE MOINS', () => {
    assert.equal(ecrireEcart(-8), '−8');
    assert.equal(ecrireEcart(12), '+12');
    assert.equal(ecrireCote(1240), '1 240');
});

// ── LE MIROIR ─────────────────────────────────────────────────────────────

const phpDisponible = spawnSync('php', ['-v'], { encoding: 'utf8' }).status === 0;

test('LE MIROIR : LE SERVEUR ET L\'ÉCRAN CALCULENT LE MÊME ELO, LA MÊME DIVISION, LE MÊME VAINQUEUR',
    { skip: !phpDisponible && 'php absent' }, () => {
        const cotes = [880, 950, 1000, 1012, 1099, 1100, 1150, 1199, 1200, 1260, 1420];
        const cas = [];
        for (const a of cotes) for (const b of cotes) for (const s of [0, 0.5, 1]) cas.push([a, b, s]);
        const code = `require 'api/lib/ligue.php';
            $cas = json_decode(stream_get_contents(STDIN), true);
            $out = ['elo' => [], 'div' => [], 'v' => [], 'mesure' => []];
            foreach ($cas['elo'] as [$a, $b, $s]) $out['elo'][] = ligueDeltaElo($a, $b, $s);
            foreach ($cas['div'] as $c) $out['div'][] = ligueDivision($c);
            foreach ($cas['v'] as $x) $out['v'][] = ligueVainqueur(...$x);
            $out['mesure'] = array_column(ligueALaMesure('moi', 1000, $cas['autres']), 'id');
            $out['serie'] = ligueComposerSerie('calc-add', 'g1', [['id' => 'r1', 'ex' => 'x', 'graine' => 'g', 'n' => 2, 'student_id' => 'tom']]);
            echo json_encode($out);`;
        const vs = [[4, 30000, 3, 5000], [3, 9000, 3, 8000], [3, 8000, 3, 8000], [0, 3000, 1, 99000]];
        const autres = [{ id: 'e', cote: 1300 }, { id: 'b', cote: 1010 }, { id: 'moi', cote: 1000 },
            { id: 'd', cote: 990 }, { id: 'a', cote: 1010 }, { id: 'c', cote: 1100 }];
        const r = spawnSync('php', ['-r', code], {
            input: JSON.stringify({ elo: cas, div: cotes, v: vs, autres }), encoding: 'utf8'
        });
        assert.equal(r.status, 0, 'php a échoué : ' + r.stderr);
        const php = JSON.parse(r.stdout);
        assert.deepEqual(php.elo, cas.map(([a, b, s]) => deltaElo(a, b, s)));
        assert.deepEqual(php.div, cotes.map(divisionDe));
        assert.deepEqual(php.v, vs.map(([ba, ma, bb, mb]) => vainqueur({ bonnes: ba, ms: ma }, { bonnes: bb, ms: mb })));
        assert.deepEqual(php.mesure, adversairesALaMesure({ id: 'moi', cote: 1000 }, autres).map(x => x.id));
        assert.deepEqual(php.serie, composerSerie('calc-add', 'g1', [{ id: 'r1', ex: 'x', graine: 'g', n: 2, pour: 'tom' }]));
    });

test('LES CONSTANTES DU MIROIR SONT LES MÊMES DES DEUX CÔTÉS', () => {
    const php = sansCommentaires(readFileSync('api/lib/ligue.php', 'utf8'));
    const lire = (nom) => Number((php.match(new RegExp(`const ${nom} = (\\d+)`)) || [])[1]);
    assert.equal(lire('LIGUE_COTE_DEPART'), COTE_DEPART);
    assert.equal(lire('LIGUE_K'), K);
    assert.equal(lire('LIGUE_SEUIL_ARGENT'), 1100);
    assert.equal(lire('LIGUE_SEUIL_OR'), 1200);
    assert.equal(lire('LIGUE_DE_SUITE'), 3);
    assert.equal(lire('LIGUE_BONUS_ENTRAINEMENT'), 6);
});
