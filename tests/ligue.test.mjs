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
    composerSerie, serieDeRevanche, quatreChoix, versLaSuivante, reponseEclair, brassage, apparierLaManche, cleDePaire,
    ecrireEcart, ecrireCote, QUESTIONS_PAR_DUEL, fantomeDe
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

test('LES ADVERSAIRES À SA MESURE : les trois plus proches, jamais soi', () => {
    const autres = [
        { id: 'e', cote: 1300 }, { id: 'b', cote: 1010 }, { id: 'moi', cote: 1000 },
        { id: 'd', cote: 990 }, { id: 'a', cote: 1010 }, { id: 'c', cote: 1100 }
    ];
    const l = adversairesALaMesure({ id: 'moi', cote: 1000 }, autres, 3, '2026-12-16');
    // L'ORDRE À ÉCART ÉGAL est celui du tirage du jour : on garde l'ensemble.
    assert.deepEqual(l.map(x => x.id).sort(), ['a', 'b', 'd']);
    assert.ok(l.every(x => !('tirage' in x)), 'le tirage ne sort pas de la fonction');
});

test('LE BRASSAGE EST FNV-1a SUR 32 BITS (valeurs de référence)', () => {
    // Les valeurs publiées de FNV-1a 32 : '' → 0x811c9dc5, 'a' → 0xe40c292c.
    assert.equal(brassage(''), 0x811c9dc5);
    assert.equal(brassage('a'), 0xe40c292c);
    assert.equal(brassage('foobar'), 0xbf9cf968);
});

// AU PREMIER COURS, TOUT LE MONDE EST À 1 000. Rémy : « je suis souvent en
// salle informatique avec 15 ou 25 élèves ». Départagés par l'identifiant, les
// vingt-cinq voyaient LES TROIS MÊMES adversaires — les plus petits
// identifiants —, et ces trois-là recevaient vingt-deux défis chacun.
const VINGT_CINQ = Array.from({ length: 25 }, (_, i) => ({ id: `e${String(i).padStart(2, '0')}-${(i * 7919) % 1000}`, cote: 1000 }));

test('À 25 ÉLÈVES À 1 000, LES LISTES NE SE RESSEMBLENT PAS : chacun a SES trois adversaires', () => {
    const union = new Set();
    const listes = VINGT_CINQ.map(moi => {
        const l = adversairesALaMesure(moi, VINGT_CINQ, 3, '2026-12-16').map(x => x.id);
        l.forEach(id => union.add(id));
        return l.join(',');
    });
    // MESURÉ avec l'ancien départage : 4 (les trois plus petits identifiants
    // se voient entre eux, et voient le quatrième). Un tirage propre à chacun
    // en fait apparaître presque toute la classe.
    assert.ok(union.size >= 18, `élèves distincts dans l'union des listes : ${union.size}`);
    assert.ok(new Set(listes).size >= 20, `listes différentes : ${new Set(listes).size} sur 25`);
});

test('LA LISTE NE CHANGE PAS DANS LA JOURNÉE, ET CHANGE D\'UN JOUR À L\'AUTRE', () => {
    const moi = VINGT_CINQ[4];
    const lire = (jour) => adversairesALaMesure(moi, VINGT_CINQ, 3, jour).map(x => x.id).join(',');
    assert.equal(lire('2026-12-16'), lire('2026-12-16'));
    // Sur une semaine, au moins deux listes différentes : sinon le « hasard du
    // jour » ne serait pas du jour.
    const semaine = new Set(['10', '11', '12', '13', '14', '15', '16'].map(j => lire(`2026-12-${j}`)));
    assert.ok(semaine.size >= 2, `listes différentes sur sept jours : ${semaine.size}`);
});

test('L\'ÉCART DE COTE PASSE TOUJOURS AVANT LE TIRAGE', () => {
    const autres = [...VINGT_CINQ.slice(0, 10), { id: 'proche', cote: 1004 }];
    const l = adversairesALaMesure({ id: 'moi', cote: 1004 }, autres, 3, '2026-12-16');
    assert.equal(l[0].id, 'proche');
});

// ── LA MANCHE : les paires de toute la salle, d'un coup ────────────────────

const CINQ = [{ id: 'ines', cote: 1040 }, { id: 'tom', cote: 1012 }, { id: 'leo', cote: 1000 },
    { id: 'sami', cote: 988 }, { id: 'emma', cote: 960 }];

test('UNE MANCHE APPARIE PAR COTE PROCHE : 1-2, 3-4, et le dernier seul quand le nombre est impair', () => {
    const m = apparierLaManche(CINQ, { jour: '2026-12-16' });
    assert.deepEqual(m.paires, [['ines', 'tom'], ['leo', 'sami']]);
    assert.equal(m.seul, 'emma');
    const quatre = apparierLaManche(CINQ.slice(0, 4), { jour: '2026-12-16' });
    assert.equal(quatre.seul, null);
    assert.equal(quatre.paires.length, 2);
});

test('TOUT LE MONDE JOUE UNE FOIS, ET UNE SEULE, À 25 COMME À 2', () => {
    for (const n of [2, 3, 15, 24, 25]) {
        const m = apparierLaManche(VINGT_CINQ.slice(0, n), { jour: '2026-12-16' });
        const vus = [...m.paires.flat(), ...(m.seul ? [m.seul] : [])];
        assert.equal(vus.length, n, `${n} joueurs`);
        assert.equal(new Set(vus).size, n, `${n} joueurs : personne deux fois`);
        assert.equal(m.seul === null, n % 2 === 0);
    }
});

test('À COTES ÉGALES, LA MANCHE SUIVANTE NE REMET PAS LES MÊMES PAIRES', () => {
    const jour = '2026-12-16';
    const m1 = apparierLaManche(VINGT_CINQ, { jour });
    const m2 = apparierLaManche(VINGT_CINQ, { jour, evite: m1.paires, dejaSeul: m1.seul });
    const avant = new Set(m1.paires.map(([a, b]) => cleDePaire(a, b)));
    const remises = m2.paires.filter(([a, b]) => avant.has(cleDePaire(a, b)));
    assert.deepEqual(remises, [], 'aucune paire de la manche 1 ne se rejoue');
    assert.notEqual(m2.seul, m1.seul, 'pas deux fois de suite le même seul');
});

test('UNE PAIRE RÉPÉTÉE EN BOUT DE LISTE SE RÉPARE PAR ÉCHANGE', () => {
    // A-B puis C-D au tri ; la manche d'avant était C-D : le glouton prend
    // A-B, et il ne reste que C-D. L'échange donne A-C et B-D.
    const j = [{ id: 'A', cote: 1300 }, { id: 'B', cote: 1200 }, { id: 'C', cote: 1100 }, { id: 'D', cote: 1000 }];
    const m = apparierLaManche(j, { jour: 'x', evite: [['C', 'D']] });
    assert.ok(!m.paires.some(([a, b]) => cleDePaire(a, b) === 'C|D'), JSON.stringify(m.paires));
    // ET QUAND RIEN NE L'ÉVITE, LA PAIRE SE REJOUE : mieux vaut un duel qu'aucun.
    const deux = apparierLaManche(j.slice(0, 2), { jour: 'x', evite: [['A', 'B']] });
    assert.deepEqual(deux.paires, [['A', 'B']]);
});

const MANCHES_DU_MIROIR = [
    { joueurs: CINQ, jour: '2026-12-16', evite: [], dejaSeul: null },
    { joueurs: CINQ, jour: '2026-12-16', evite: [['ines', 'tom']], dejaSeul: 'emma' },
    { joueurs: VINGT_CINQ, jour: '2026-12-16', evite: [], dejaSeul: null },
    { joueurs: VINGT_CINQ, jour: '2026-12-17', evite: apparierLaManche(VINGT_CINQ, { jour: '2026-12-17' }).paires,
        dejaSeul: apparierLaManche(VINGT_CINQ, { jour: '2026-12-17' }).seul },
    { joueurs: [{ id: 'A', cote: 1300 }, { id: 'B', cote: 1200 }, { id: 'C', cote: 1100 }, { id: 'D', cote: 1000 }],
        jour: 'x', evite: [['C', 'D']], dejaSeul: null }
];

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
            $out['mesure'] = array_column(ligueALaMesure('moi', 1000, $cas['autres'], 3, '2026-12-16'), 'id');
            $out['vingtCinq'] = array_map(fn ($m) => array_column(ligueALaMesure($m['id'], $m['cote'], $cas['vingtCinq'], 3, '2026-12-16'), 'id'), $cas['vingtCinq']);
            $out['brassage'] = array_map('ligueBrassage', $cas['textes']);
            $out['manches'] = array_map(fn ($m) => ligueApparier($m['joueurs'], $m['jour'], $m['evite'], $m['dejaSeul']), $cas['manches']);
            $out['serie'] = ligueComposerSerie('calc-add', 'g1', [['id' => 'r1', 'ex' => 'x', 'graine' => 'g', 'n' => 2, 'student_id' => 'tom']]);
            echo json_encode($out);`;
        const vs = [[4, 30000, 3, 5000], [3, 9000, 3, 8000], [3, 8000, 3, 8000], [0, 3000, 1, 99000]];
        const autres = [{ id: 'e', cote: 1300 }, { id: 'b', cote: 1010 }, { id: 'moi', cote: 1000 },
            { id: 'd', cote: 990 }, { id: 'a', cote: 1010 }, { id: 'c', cote: 1100 }];
        const textes = ['', 'a', 'foobar', 'élève|Inès|2026-12-16', VINGT_CINQ[3].id + '|' + VINGT_CINQ[9].id + '|2026-12-16'];
        const manches = MANCHES_DU_MIROIR;
        const r = spawnSync('php', ['-r', code], {
            input: JSON.stringify({ elo: cas, div: cotes, v: vs, autres, vingtCinq: VINGT_CINQ, textes, manches }), encoding: 'utf8'
        });
        assert.equal(r.status, 0, 'php a échoué : ' + r.stderr);
        const php = JSON.parse(r.stdout);
        assert.deepEqual(php.elo, cas.map(([a, b, s]) => deltaElo(a, b, s)));
        assert.deepEqual(php.div, cotes.map(divisionDe));
        assert.deepEqual(php.v, vs.map(([ba, ma, bb, mb]) => vainqueur({ bonnes: ba, ms: ma }, { bonnes: bb, ms: mb })));
        assert.deepEqual(php.mesure, adversairesALaMesure({ id: 'moi', cote: 1000 }, autres, 3, '2026-12-16').map(x => x.id));
        // LES VINGT-CINQ LISTES, élève par élève : le serveur refuse un défi
        // hors des trois proposés, il doit donc tirer les mêmes que l'écran.
        assert.deepEqual(php.vingtCinq, VINGT_CINQ.map(m => adversairesALaMesure(m, VINGT_CINQ, 3, '2026-12-16').map(x => x.id)));
        assert.deepEqual(php.brassage, textes.map(brassage));
        assert.deepEqual(php.manches, manches.map(m => apparierLaManche(m.joueurs, m)));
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

// ── LA DÉMO : les mêmes règles, sur une classe fictive ─────────────────────
//
// Rémy : « il y a un mode démo pour comprendre ? ». La démo joue sur les vrais
// écrans, branchés sur un faux serveur (js/core/ligueDeDemo.js). Ce qu'on garde
// ici : qu'elle applique les règles de la ligue, et non une imitation.

import {
    classeDeDemo, fauxServeur, jouerUneManche, etatsDeLaManche, etatDeMaLigue, MOI_DE_DEMO
} from '../js/core/ligueDeDemo.js';

test('LA DÉMO : quinze élèves, les trois divisions peuplées, et la page de Lina avec trois adversaires', () => {
    const c = classeDeDemo();
    assert.equal(c.length, 15);
    assert.deepEqual([...new Set(c.map(x => divisionDe(x.cote)))].sort(), ['argent', 'bronze', 'or']);
    const e = etatDeMaLigue(c);
    assert.equal(e.moi.id, MOI_DE_DEMO);
    assert.equal(e.adversaires.length, 3);
});

test('LA DÉMO : le faux serveur juge le duel par les règles de la ligue (Elo, revanche, entraînement)', async () => {
    const c = classeDeDemo();
    const s = fauxServeur(c);
    const adv = etatDeMaLigue(c).adversaires[0];
    const duel = s.creerDuel(MOI_DE_DEMO, adv.id);
    assert.equal(duel.serie.length, QUESTIONS_PAR_DUEL);
    const avant = { lina: c.find(x => x.id === MOI_DE_DEMO).cote, adv: c.find(x => x.id === adv.id).cote };
    // Lina rate tout : elle perd, sa revanche est verrouillée.
    const r = await s.appel('/ligue', { action: 'resultat', duelId: duel.id, ms: 20000,
        reponses: Array.from({ length: 5 }, () => ({ juste: false, donnee: 0 })) });
    assert.equal(r.duel.gagne, 'lui');
    assert.equal(r.duel.delta, deltaElo(avant.lina, avant.adv, 0));
    assert.equal(c.find(x => x.id === MOI_DE_DEMO).cote, avant.lina + r.duel.delta);
    assert.equal(c.find(x => x.id === adv.id).cote, avant.adv - r.duel.delta);
    const rev = r.duel.revanche;
    assert.equal(rev.ouverte, false);
    let e = rev;
    for (const juste of [true, false, true, true, true]) {
        e = (await s.appel('/ligue', { action: 'entrainement', revancheId: rev.id, question: e.question.n, juste })).revanche;
    }
    assert.equal(e.ouverte, true, 'trois de suite après une erreur : ouverte');
    await assert.rejects(s.appel('/ligue', { action: 'inconnu' }));
});

test('LA DÉMO : la manche fait jouer tout le monde une fois, et le fantôme ne bouge que la cote du seul', () => {
    const c = classeDeDemo();
    const m = jouerUneManche(c, 3);
    const joueurs = m.ordre.filter(r => !r.fantome).flatMap(r => [r.a, r.b]);
    assert.equal(new Set([...joueurs, m.seul]).size, 15);
    const f = m.ordre.find(r => r.fantome);
    assert.equal(f.a, m.seul);
    assert.equal(m.ordre.indexOf(f) >= 1, true, 'le fantôme arrive après un premier résultat');
    const fin = etatsDeLaManche(c, m, m.ordre.length);
    assert.equal(fin.manche.enCours, false);
    assert.equal(fin.manche.joues, m.ordre.length);
    // LE CAMARADE DONT ON A PRIS LE FANTÔME : sa cote ne bouge que par SON duel.
    const sonDuel = m.ordre.find(r => !r.fantome && (r.a === f.b || r.b === f.b));
    const seulement = etatsDeLaManche(c, { ...m, ordre: [sonDuel] }, 1).classe.find(x => x.id === f.b).cote;
    assert.equal(fin.classe.find(x => x.id === f.b).cote, seulement);
    assert.equal(c.find(x => x.id === 'ines').cote, 1236, 'la classe d\'avant n\'est pas touchée');
    const debut = etatsDeLaManche(c, m, 0);
    assert.equal(debut.manche.attente !== null, true, 'avant le premier résultat, le seul attend');
});

test('« LE FANTÔME D\'INÈS », « LE FANTÔME DE TOM » : l\'élision devant une voyelle', () => {
    assert.equal(fantomeDe('Inès'), 'le fantôme d\'Inès');
    assert.equal(fantomeDe('Émile'), 'le fantôme d\'Émile');
    assert.equal(fantomeDe('Tom'), 'le fantôme de Tom');
});
