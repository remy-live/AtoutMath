// PROBLÈMES EN ÉQUIPE — le jeu à part (dossier `equipe/`).
//
// Rémy : « C'est une super idée mais j'aimerai que tu me le fasses à part pour
// voir ». Ce qui est gardé ici : des maths justes, un partage des cartes qui
// oblige à coopérer, une partie qui ne se bloque pas, et un serveur qui ne
// laisse passer aucun message.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { valeur, hasard, fr } from '../equipe/js/calcul.js';
import { PROBLEMES, tirerLesNombres } from '../equipe/js/problemes.js';
import {
    nouvellePartie, appliquer, former, calculateur, gesteDuRobot, attenduDe, surLaTable, accordsVoulus, rejouer
} from '../equipe/js/partie.js';

const RACINE = new URL('..', import.meta.url).pathname;
const membres = (n) => Array.from({ length: n }, (_, i) => ({ id: `e${i}`, p: `P${i}` }));
const partie = (pb = 'chambre', n = 3, graine = 4) => nouvellePartie({ pb, graine, membres: membres(n) });
/** Pose toutes les cartes utiles à la question en cours. */
const toutPoser = (S, t = 1) => S.membres.forEach((m) => S.mains[m.id].forEach((id) => {
    const c = S.cartes.find((x) => x.id === id);
    if (c.q !== undefined && c.q <= S.q) appliquer(S, [t, m.id, 'poser', id]);
}));
const autres = (S) => S.membres.map((m) => m.id).filter((id) => id !== calculateur(S));

test('LE CALCUL SE LIT SANS ÊTRE EXÉCUTÉ', () => {
    assert.equal(valeur('2×(4+3)×2,5'), 35);
    assert.equal(valeur('35−2−3'), 30);
    assert.equal(valeur('90+45÷60×60+20'), 155);
    for (const faux of ['', '3×', '(4+3', '4)', 'alert(1)', '3**2', '2 fois 3', '5÷0']) assert.ok(Number.isNaN(valeur(faux)), faux);
});

test('CHAQUE CORRIGÉ TOMBE SUR SA RÉPONSE, ET AUCUN PIÈGE NE DONNE LA BONNE', () => {
    for (const p of PROBLEMES) {
        for (let g = 0; g < 600; g++) {
            const d = tirerLesNombres(p, hasard(g));
            for (const q of p.questions(d)) {
                const c = valeur(q.calc);
                const attendu = q.arrondi === 'au-dessus' ? Math.ceil(c - 1e-9) : q.arrondi ? Math.floor(c + 1e-9) : c;
                assert.ok(Math.abs(attendu - q.v) < 1e-6, `${p.id} : ${q.calc} donne ${c}, annoncé ${q.v}`);
                assert.ok(q.v > 0 && Math.abs(q.v * 100 - Math.round(q.v * 100)) < 1e-6, `${p.id} : ${q.v} a plus de deux décimales`);
                for (const x of q.pieges) {
                    const v = x.c !== undefined ? valeur(x.c) : x.v;
                    assert.ok(Number.isFinite(v), `${p.id} : le piège « ${x.c} » ne se calcule pas`);
                    assert.ok(Math.abs(v - q.v) > 0.005, `${p.id} : le raisonnement faux « ${x.c ?? x.v} » donne la bonne réponse`);
                }
            }
        }
    }
});

test('LE PARTAGE OBLIGE À COOPÉRER : le calculateur n\'a pas la carte, chacun en a une utile', () => {
    for (const p of PROBLEMES) for (const n of [2, 3, 4]) for (let g = 0; g < 60; g++) {
        const S = partie(p.id, n, g);
        assert.equal(Object.values(S.mains).flat().length, S.cartes.length, 'toutes les cartes sont données, une fois');
        S.membres.forEach((m, i) => {
            const mes = S.mains[m.id].map((id) => S.cartes.find((c) => c.id === id));
            assert.ok(mes.some((c) => c.q !== undefined), `${p.id} à ${n} : ${m.id} n'a rien d'indispensable`);
            assert.ok(!mes.some((c) => c.q !== undefined && c.q % n === i), `${p.id} à ${n} : ${m.id} calcule avec sa propre carte`);
        });
    }
});

test('LES ÉQUIPES : trois par trois, quatre quand ça ne tombe pas juste, niveaux mélangés', () => {
    const tailles = (n) => former(Array.from({ length: n }, (_, i) => ({ id: i }))).map((e) => e.length).sort().join('');
    assert.equal(tailles(15), '33333');
    assert.equal(tailles(14), '3344');
    assert.equal(tailles(16), '33334');
    assert.equal(tailles(5), '23');
    assert.equal(tailles(4), '4');
    for (let n = 6; n <= 40; n++) assert.ok(/^3*4*$/.test(tailles(n)), `${n} élèves : ${tailles(n)}`);
    const quinze = Array.from({ length: 15 }, (_, i) => ({ id: i, niv: i % 3 }));
    for (const e of former(quinze)) assert.deepEqual(e.map((id) => id % 3).sort(), [0, 1, 2], 'un de chaque niveau');
});

test('LA RÉPONSE NE PART QUE SI TOUTE L\'ÉQUIPE EST D\'ACCORD', () => {
    const S = partie();
    toutPoser(S);
    const w = calculateur(S);
    const [a, b] = autres(S);
    appliquer(S, [2, a, 'proposer', ['1+1', '2']]);
    assert.equal(S.prop, null, 'seul celui qui calcule propose');
    appliquer(S, [2, w, 'proposer', [S.questions[0].calc, fr(S.questions[0].v)]]);
    appliquer(S, [3, w, 'oui', S.prop.no]);
    appliquer(S, [3, a, 'oui', S.prop.no]);
    appliquer(S, [3, a, 'oui', S.prop.no]);
    assert.equal(S.q, 0, 'un accord répété, ou le sien, ne compte pas');
    appliquer(S, [4, b, 'oui', S.prop.no]);
    assert.equal(S.q, 1);
    assert.equal(S.points, 100);
});

test('UN ACCORD ARRIVÉ TROP TARD NE VALIDE PAS LA PROPOSITION SUIVANTE', () => {
    const S = partie();
    const w = calculateur(S);
    const [a, b] = autres(S);
    appliquer(S, [1, w, 'proposer', ['4×3', '12']]);
    const ancien = S.prop.no;
    appliquer(S, [2, a, 'non', [ancien, 1]]);
    appliquer(S, [3, w, 'proposer', ['5×3', '15']]);
    appliquer(S, [4, b, 'oui', ancien]);
    assert.deepEqual(S.ok, []);
});

test('DEUX RÉPONSES FAUSSES : la bonne valeur est donnée et l\'équipe continue', () => {
    const S = partie();
    const w = calculateur(S);
    for (let k = 0; k < 2; k++) {
        appliquer(S, [k, w, 'proposer', ['1+1', '2']]);
        for (const x of autres(S)) if (S.prop) appliquer(S, [k, x, 'oui', S.prop.no]);
        assert.equal(S.q, k);
    }
    assert.equal(S.points, 0);
    assert.equal(S.res[0].v, S.questions[0].v);
    assert.equal(S.res[0].essai, 0, 'elle est comptée « à revoir »');
});

test('UN ÉLÈVE QUI REFUSE TOUT NE BLOQUE PAS LES DEUX AUTRES', () => {
    const S = partie();
    const w = calculateur(S);
    const [tetu, b] = autres(S);
    const juste = [S.questions[0].calc, fr(S.questions[0].v)];
    for (let k = 0; k < 3; k++) {
        appliquer(S, [k, w, 'proposer', juste]);
        appliquer(S, [k, tetu, 'non', [S.prop.no, 2]]);
        assert.equal(S.prop, null);
    }
    appliquer(S, [5, w, 'proposer', juste]);
    appliquer(S, [6, tetu, 'non', [S.prop.no, 2]]);
    assert.ok(S.prop, 'au quatrième refus, la proposition reste');
    assert.equal(accordsVoulus(S), 1);
    appliquer(S, [7, b, 'oui', S.prop.no]);
    assert.equal(S.q, 1);
});

test('UNE TABLETTE COUPÉE : ses cartes utiles se posent, sans pénalité, et un autre calcule', () => {
    const S = partie('trajet');
    const w = calculateur(S);
    appliquer(S, [30, w, 'parti', null]);
    assert.notEqual(calculateur(S), w);
    for (const id of S.mains[w]) assert.equal(surLaTable(S, id), S.cartes.find((c) => c.id === id).q !== undefined);
    assert.equal(S.points, 0);
    assert.equal(S.inutiles, 0);
    appliquer(S, [60, w, 'revenu', null]);
    assert.equal(calculateur(S), w);
});

test('ON NE SIGNALE QUE CELUI DONT L\'ÉQUIPE A BESOIN', () => {
    const S = partie();
    const w = calculateur(S);
    assert.equal(attenduDe(S, w), null, 'sans les cartes, le calculateur attend, et c\'est normal');
    assert.match(attenduDe(S, autres(S).find((x) => S.mains[x].some((id) => S.cartes.find((c) => c.id === id).q === 0))), /carte utile/);
    toutPoser(S);
    assert.match(attenduDe(S, w), /proposer un calcul/);
    assert.equal(attenduDe(S, autres(S)[0]), null);
    appliquer(S, [9, w, 'proposer', ['4×3', '12']]);
    assert.equal(attenduDe(S, w), null);
    assert.match(attenduDe(S, autres(S)[0]), /avis/);
});

test('TROIS TABLETTES QUI REJOUENT LE MÊME JOURNAL RACONTENT LA MÊME PARTIE', () => {
    for (const p of PROBLEMES) for (const n of [2, 3, 4]) {
        const depart = { pb: p.id, graine: 77, membres: membres(n) };
        const S = nouvellePartie(depart);
        const r = hasard(5);
        const journal = [];
        for (let t = 0; t < 500 && !S.finie; t++) {
            const w = `e${Math.floor(r() * n)}`;
            const g = gesteDuRobot(S, w, r);
            if (g) { journal.push([t, w, ...g]); appliquer(S, journal.at(-1)); }
        }
        assert.ok(S.finie, `${p.id} à ${n} va au bout`);
        const T = rejouer(depart, JSON.parse(JSON.stringify(journal)));
        assert.deepEqual([T.points, T.q, T.table, T.res, T.fil], [S.points, S.q, S.table, S.res, S.fil]);
    }
});

test('LE DOSSIER EST À PART, ET SES ADRESSES PORTENT TOUTES LE MÊME NUMÉRO', () => {
    for (const f of ['index.html', 'sw.js']) assert.ok(!readFileSync(RACINE + f, 'utf8').includes('equipe/'), `${f} ne mène pas au dossier`);
    const numeros = new Set();
    for (const f of ['index.html', ...readdirSync(`${RACINE}equipe/js`).map((x) => `js/${x}`)]) {
        const texte = readFileSync(`${RACINE}equipe/${f}`, 'utf8');
        for (const m of texte.matchAll(/(?:from |href=|src=)["'](?!\.\.\/vendor)([^"']+\.(?:js|css))(\?e=\d+)?["']/g)) {
            assert.ok(m[2], `${f} : ${m[1]} sans numéro resterait dans le cache du site`);
            numeros.add(m[2]);
        }
    }
    assert.equal(numeros.size, 1, [...numeros].join(' '));
});

test('LE SERVEUR : pas de message, pas de geste perdu, chacun ne voit que son équipe', async (t) => {
    const dossier = mkdtempSync(`${tmpdir()}/equipe-`);
    const port = 20000 + Math.floor(Math.random() * 20000);
    const php = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', `${RACINE}equipe`], {
        env: { ...process.env, EQUIPE_DATA: dossier, PHP_CLI_SERVER_WORKERS: '6' }, stdio: 'ignore', detached: true
    });
    t.after(() => { try { process.kill(-php.pid); } catch { /* arrêté */ } rmSync(dossier, { recursive: true, force: true }); });
    const demande = async (corps) => {
        const r = await fetch(`http://127.0.0.1:${port}/serveur.php`, { method: 'POST', body: JSON.stringify(corps) });
        return { statut: r.status, ...(await r.json()) };
    };
    let p;
    for (let k = 0; k < 40 && !p; k++) p = await demande({ ordre: 'creer' }).catch(() => new Promise((ok) => { setTimeout(ok, 50); }));
    const { code, cle } = p;
    assert.match(code, /^[B-DF-HJ-NPR-TV-XZ]{4}$/);

    const E = await Promise.all(['Léa', 'Tom', 'Inès', 'Paul', 'Zoé', 'Noé'].map((prenom) => demande({ ordre: 'entrer', code, prenom })));
    assert.equal(new Set(E.map((e) => e.id)).size, 6, 'six entrées en même temps, six places');
    assert.equal((await demande({ ordre: 'entrer', code, prenom: 'léa' })).statut, 409, 'un prénom déjà là ne se prend pas');
    assert.equal((await demande({ ordre: 'prof', code, cle: 'x', quoi: 'etat' })).statut, 403);

    const equipes = [E.slice(0, 3).map((e) => e.id), E.slice(3).map((e) => e.id)];
    const v = await demande({ ordre: 'prof', code, cle, quoi: 'lancer', avec: { equipes, pb: 'cuve', mode: 'voix' } });
    assert.equal(v.phase, 'jeu');

    const agir = (e, quoi, avec) => demande({ ordre: 'agir', code, jeton: e.jeton, manche: 1, depuis: 0, quoi, avec });
    for (const [quoi, avec] of [['dire', 'salut'], ['poser', 'coucou toi'], ['poser', '<b>x</b>'], ['proposer', ['t nul', '3']], ['proposer', ['3+3', 'nul']], ['non', [1, 'nul']], ['demander', 'nul'], ['signe', null], ['parti', null]]) {
        assert.equal((await agir(E[0], quoi, avec)).statut, 400, `${quoi} ${JSON.stringify(avec)} est refusé`);
    }

    // TRENTE GESTES À LA FOIS : sans verrou, chacun effacerait ceux des autres.
    await Promise.all(Array.from({ length: 30 }, (_, k) => agir(E[k % 3], 'demander', k)));
    const moi = await demande({ ordre: 'etat', code, jeton: E[0].jeton, manche: 1, depuis: 0 });
    assert.deepEqual(moi.equipe.gestes.map((g) => g[3]).sort((a, b) => a - b), Array.from({ length: 30 }, (_, k) => k));
    assert.deepEqual(moi.equipe.membres.map((m) => m.p), ['Léa', 'Tom', 'Inès']);
    assert.ok(!JSON.stringify(moi).includes('Paul'), 'rien de l\'autre équipe');
    assert.ok(!/jeton|cle|niv/.test(JSON.stringify(moi)), 'ni les clés, ni les niveaux');

    // LE FICHIER NE SE LIT PAS PAR SON ADRESSE, même si `.htaccess` n'est pas suivi.
    assert.ok(readFileSync(`${dossier}/${code}.php`, 'utf8').startsWith('<?php http_response_code(404); exit; ?>'));
    assert.ok(readFileSync(`${dossier}/.htaccess`, 'utf8').includes('denied'));

    await demande({ ordre: 'prof', code, cle, quoi: 'pause', avec: { oui: true } });
    await agir(E[0], 'demander', 1);
    assert.equal((await demande({ ordre: 'etat', code, jeton: E[0].jeton, manche: 1, depuis: 30 })).equipe.gestes.length, 0, 'rien ne passe pendant la pause');
    await demande({ ordre: 'prof', code, cle, quoi: 'effacer' });
    assert.equal((await demande({ ordre: 'etat', code, jeton: E[0].jeton })).statut, 404);
});
