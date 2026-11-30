// LA COMPOSITION DE L'ÉPREUVE D'AUTOMATISMES — ce que la classe a vu, et la feuille.
//
// Rémy, 29 novembre : « il y a qqch à repenser dans ce que l'on met dedans,
// j'ai du mal […] et puis il y a des choses un peu chaude pour le niveau 6eme,
// volume d'un cone ! » ; le 30 : « Ok allons-y pour les automatismes je te
// fais confiance ».
//
// Ce que ces épreuves gardent :
//   · l'épreuve ne pioche QUE dans les chapitres cochés ;
//   · six récentes, quatre révisions, jamais plus de deux par chapitre tant
//     qu'il y en a d'autres — et toujours dix questions ;
//   · les révisions commencent par ce que la classe rate ;
//   · LA CLEF FAIT LA QUESTION : la feuille réglée par le professeur est celle
//     que l'élève reçoit, celle qu'on imprime et celle qu'on corrige au tableau.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../js/core/activities/index.js';
import {
    automatismesGenerator, faireUneEpreuve, sujetDeLEpreuve, correctionDeLaDerniere, questionDuTheme,
    casesDesParams, themesDesParams, themesParDefaut
} from '../js/core/automatismes.js';
import {
    QUESTIONS, reglageLu, cocher, vusParRecence, composer, feuille, autreQuestion, changerDeTheme, deplacer,
    sujetDesCases, direDepuis
} from '../js/core/compositionAutomatismes.js';
import { sansCommentaires } from './helpers.mjs';

const TRIMESTRE = { recentes: 6, themes: {
    nombres: '2026-09-10', calcul: '2026-09-20', angles: '2026-09-25', fractions: '2026-09-28', decimaux: '2026-10-05',
    perimetres: '2026-10-20', donnees: '2026-10-25', durees: '2026-11-20' } };
const compte = (liste) => liste.reduce((m, x) => ({ ...m, [x]: (m[x] || 0) + 1 }), {});

test('le réglage revenu du serveur est nettoyé : un thème inconnu, une date qui n\'en est pas une, un dosage absurde', () => {
    const r = reglageLu({ recentes: 42, themes: { fractions: '2026-11-12', licornes: '2026-11-12', angles: 'hier', volumes: 20261112 } });
    assert.deepEqual(r.themes, { fractions: '2026-11-12' });
    assert.equal(r.recentes, 6);
    assert.deepEqual(reglageLu(null), { themes: {}, recentes: 6 });
    assert.deepEqual(reglageLu('n\'importe quoi').themes, {});
});

test('cocher date le chapitre du jour, une fois ; décocher l\'oublie', () => {
    let r = cocher(null, 'fractions', true, '2026-11-12');
    r = cocher(r, 'fractions', true, '2026-12-01');
    assert.equal(r.themes.fractions, '2026-11-12', 'recocher ne rajeunit pas le chapitre');
    r = cocher(r, 'durees', true, '2026-11-20');
    assert.deepEqual(vusParRecence(r, '6ème').map(t => t.id), ['durees', 'fractions']);
    assert.deepEqual(cocher(r, 'fractions', false, '2026-12-01').themes, { durees: '2026-11-20' });
});

test('rien de coché : la fenêtre propose les dix du niveau, et le dit', () => {
    const c = composer({ reglage: null, niveau: '6ème', graine: 'g1' });
    assert.equal(c.source, 'defaut');
    assert.deepEqual(c.cases.map(x => x.theme), themesParDefaut('6ème'));
});

test('l\'épreuve ne pioche que dans ce qui est coché : six récentes, quatre révisions, deux par chapitre au plus', () => {
    for (const graine of ['a', 'b', 'c', 'd', 'e', 'f']) {
        const c = composer({ reglage: TRIMESTRE, niveau: '6ème', graine });
        assert.equal(c.source, 'vus');
        assert.equal(c.cases.length, QUESTIONS);
        assert.ok(c.cases.every(x => TRIMESTRE.themes[x.theme]), `${graine} : ${c.cases.map(x => x.theme).join(' ')}`);
        assert.ok(!c.cases.some(x => x.theme === 'volumes'), 'jamais le volume d\'un cône sans l\'avoir coché');
        assert.equal(c.cases.filter(x => x.recent).length, 6);
        assert.ok(Math.max(...Object.values(compte(c.cases.map(x => x.theme)))) <= 2);
        // Les récentes d'abord, le plus récent en tête.
        assert.equal(c.cases[0].theme, 'durees');
        assert.ok(c.cases.slice(0, 6).every(x => x.recent) && c.cases.slice(6).every(x => !x.recent));
        assert.equal(new Set(c.cases.map(x => x.clef)).size, QUESTIONS, 'une clef par question');
    }
    // D'UNE ÉPREUVE À L'AUTRE, TOUTES LES RÉVISIONS FINISSENT PAR REVENIR.
    const vues = new Set();
    for (let i = 0; i < 12; i++) composer({ reglage: TRIMESTRE, niveau: '6ème', graine: `s${i}` }).cases.filter(x => !x.recent).forEach(x => vues.add(x.theme));
    assert.deepEqual([...vues].sort(), ['angles', 'calcul', 'decimaux', 'fractions', 'nombres']);
});

test('les révisions commencent par ce que la classe rate', () => {
    for (const graine of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
        const c = composer({ reglage: TRIMESTRE, niveau: '6ème', graine, fragiles: ['fractions'] });
        assert.equal(c.cases.filter(x => !x.recent)[0].theme, 'fractions', graine);
    }
});

test('un seul chapitre récent : deux questions sur lui, pas six — le reste part en révisions', () => {
    const r = { recentes: 6, themes: { ...TRIMESTRE.themes, perimetres: '2026-09-01', donnees: '2026-09-02' } };
    const c = composer({ reglage: r, niveau: '6ème', graine: 'g' });
    assert.equal(c.recents, 1);
    assert.deepEqual(compte(c.cases.filter(x => x.recent).map(x => x.theme)), { durees: 2 });
    assert.equal(c.cases.length, QUESTIONS);
});

test('trois chapitres seulement : dix questions quand même, et jamais deux fois la même', () => {
    const r = { themes: { fractions: '2026-11-12', durees: '2026-11-12', calcul: '2026-11-12' } };
    for (const graine of ['a', 'b', 'c', 'd']) {
        const c = composer({ reglage: r, niveau: '6ème', graine });
        assert.equal(c.cases.length, QUESTIONS);
        assert.equal(c.anciens, 0, 'tout a été coché le même jour : rien n\'est une révision');
        const lignes = feuille(c.cases, '6ème', graine);
        assert.ok(lignes.every(l => !l.manque && l.texte));
        assert.equal(new Set(lignes.map(l => `${l.theme}|${l.texte}|${l.reponse}`)).size, QUESTIONS, graine);
    }
});

test('« vu en novembre », « révision d\'octobre » : la feuille dit d\'où vient chaque question', () => {
    assert.equal(direDepuis('2026-11-20', true), 'vu en novembre');
    assert.equal(direDepuis('2026-10-05', false), 'révision d\'octobre');
    assert.equal(direDepuis('2026-09-10', false), 'révision de septembre');
    assert.equal(direDepuis('2026-04-02', false), 'révision d\'avril');
});

// ── LES TROIS GESTES SUR UNE QUESTION ────────────────────────────────────

test('« Autre question » change CETTE question, et aucune autre ; la flèche emporte l\'énoncé', () => {
    const graine = 'feuille1';
    const c = composer({ reglage: TRIMESTRE, niveau: '6ème', graine }).cases;
    const avant = feuille(c, '6ème', graine).map(l => l.texte);
    const autre = autreQuestion(c, 2, '6ème', graine);
    const apres = feuille(autre, '6ème', graine);
    assert.equal(apres[2].theme, c[2].theme);
    assert.notEqual(`${apres[2].texte}|${apres[2].reponse}`, `${avant[2]}|${feuille(c, '6ème', graine)[2].reponse}`);
    apres.forEach((l, i) => { if (i !== 2) assert.equal(l.texte, avant[i], `la question ${i + 1} n'a pas bougé`); });

    const descendue = feuille(deplacer(c, 2, +1), '6ème', graine).map(l => l.texte);
    assert.equal(descendue[3], avant[2]);
    assert.equal(descendue[2], avant[3]);
    assert.deepEqual(deplacer(c, 0, -1), c, 'la première ne monte pas plus haut');

    const change = changerDeTheme(c, 4, 'calcul', '6ème', graine, '2026-09-20');
    assert.equal(change[4].theme, 'calcul');
    assert.equal(new Set(change.map(x => x.clef)).size, QUESTIONS);
    assert.deepEqual(changerDeTheme(c, 4, 'licornes', '6ème', graine), c);
});

// ── LA CLEF FAIT LA QUESTION, de la fenêtre à la correction ──────────────

test('la feuille réglée par le professeur est celle de la copie, du papier et du tableau', () => {
    const graine = 'feuille2', niveau = '6ème';
    let c = composer({ reglage: TRIMESTRE, niveau, graine }).cases;
    c = autreQuestion(c, 1, niveau, graine);
    c = changerDeTheme(c, 5, 'calcul', niveau, graine);
    c = deplacer(c, 7, -1);
    const attendus = feuille(c, niveau, graine).map(l => l.texte);
    const sujet = { niveau, graine, ...sujetDesCases(c) };

    // LA COPIE : l'étape de la séance porte les clefs, et le générateur les suit.
    const seance = faireUneEpreuve(sujet);
    const params = seance.steps[0].overrides;
    assert.deepEqual(params.clefs, sujet.clefs);
    assert.equal(seance.steps[0].nbItems, QUESTIONS);
    const copie = attendus.map((_, i) => automatismesGenerator.generate(params, { index: i }));
    assert.deepEqual(copie.map(it => it.prompt.text), attendus);
    assert.deepEqual(copie.map(it => it.meta.automatisme.clef), sujet.clefs, 'la clef part avec la réponse de l\'élève');

    // LE PAPIER.
    assert.deepEqual(sujetDeLEpreuve(sujet).map(q => q.texte), attendus);

    // LE TABLEAU : les copies reviennent du serveur avec le rang ET la clef.
    const reponses = Object.fromEntries(copie.map((it, i) => [String(i), { theme: it.meta.automatisme.theme, juste: i % 2 === 0, clef: it.meta.automatisme.clef }]));
    const corr = correctionDeLaDerniere([{ automatismes: { copies: [{ graine, niveau, ts: 5, reponses }] } }]);
    assert.deepEqual(corr.questions.map(q => q.texte), attendus);
});

test('sans clefs, rien n\'a changé : la clef d\'une question est son rang, comme avant le 30 novembre', () => {
    const p = { niveau: '6ème', themes: ['fractions', 'durees', 'calcul'], graine: 'ancien' };
    assert.deepEqual(casesDesParams(p), [{ theme: 'fractions', clef: '0' }, { theme: 'durees', clef: '1' }, { theme: 'calcul', clef: '2' }]);
    for (let i = 0; i < 3; i++) {
        assert.equal(automatismesGenerator.generate(p, { index: i }).prompt.text,
            questionDuTheme(p.themes[i], '6ème', 'ancien', i).item.prompt.text);
    }
    // Un thème d'un autre niveau s'en va AVEC sa clef : les suivantes ne se décalent pas.
    const q = { niveau: '6ème', themes: ['fractions', 'pythagore', 'calcul'], clefs: ['a', 'b', 'c'], graine: 'g' };
    assert.deepEqual(casesDesParams(q), [{ theme: 'fractions', clef: 'a' }, { theme: 'calcul', clef: 'c' }]);
    assert.deepEqual(themesDesParams(q), ['fractions', 'calcul']);
});

// ── LA FENÊTRE ───────────────────────────────────────────────────────────

test('la fenêtre : ni fenêtre native, ni fraction à plat, et une case cochée est gardée sans bouton', () => {
    const SRC = sansCommentaires(readFileSync(new URL('../js/ui/fenetreAutomatismes.js', import.meta.url), 'utf8'));
    assert.ok(!/\b(alert|confirm|prompt)\s*\(/.test(SRC), 'showModal et showToast, jamais une fenêtre native');
    assert.match(SRC, /afficherEnColonnes\(l\.texte\)/, 'un énoncé sans mise en forme passe par afficherEnColonnes');
    assert.ok(!/esc\(l\.texte\)/.test(SRC));
    assert.match(SRC, /cocher\(etat\.reglage, c\.value, c\.checked, aujourdhui\(\)\);\s*garder\(\);/, 'cocher garde tout de suite');
    const API = readFileSync(new URL('../api/index.php', import.meta.url), 'utf8');
    assert.match(API, /\$action === 'automatismes'/);
    assert.match(API, /'automatismes' => json_decode/, 'la liste de la classe rend ce qui a été gardé');
});

// DEUX CLEFS DIFFÉRENTES TIRENT PARFOIS LE MÊME ÉNONCÉ. Mesuré le 30 novembre :
// 210 doublons sur 12 720 questions tirées quatre par thème — dont celui-ci,
// « Quelle fraction est marquée par la croix rouge ? » deux fois avec la même
// réponse. Sur une feuille de dix, le doublon saute aux yeux.
test('deux questions d\'un même chapitre ne sont jamais la même, même quand le tirage les donne égales', async () => {
    const { sansDoublon } = await import('../js/core/compositionAutomatismes.js');
    const brutes = ['0', '1', '2', '3'].map(clef => ({ theme: 'fractions', clef, recent: true, depuis: '2026-11-12' }));
    const dire = (cases) => feuille(cases, '6ème', 'g4').map(l => `${l.texte}|${l.reponse}`);
    assert.ok(new Set(dire(brutes)).size < 4, 'la prémisse : ce tirage contient bien un doublon');
    const propres = sansDoublon(brutes, '6ème', 'g4');
    assert.equal(new Set(dire(propres)).size, 4);
    assert.equal(new Set(propres.map(c => c.clef)).size, 4);
});
