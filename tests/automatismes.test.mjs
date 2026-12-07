// L'ÉPREUVE D'AUTOMATISMES — dix questions, dix thèmes, une copie.
//
// Rémy, 28 novembre : « des épreuves à automatismes comme c'est demandé. 10
// questions de 10 thèmes différents », puis « Tous niveau », « Propose 10
// thèmes et je peux choisir », le même sujet pour toute la classe, réponses
// « tapé », note « sur 10 ». Mesuré dans le navigateur
// (`tools/sondeAutomatismes.mjs`, `tools/sondeAutomatismesClasse.mjs`) ; ce
// fichier garde les règles qui l'ont été.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import {
    THEMES, NIVEAUX, themesParDefaut, themesDuNiveau, questionDuTheme, seTape, renvoieAuxChoix,
    automatismesGenerator as G, faireUneEpreuve, niveauDe, PROGRAMME
} from '../js/core/automatismes.js';
import { ItemSession } from '../js/core/itemSession.js';
import { makeItem } from '../js/core/items.js';
import { makeRng } from '../js/core/ids.js';

const GRAINES = Array.from({ length: 25 }, (_, i) => `g${i * 7 + 1}`);

test('À CHAQUE NIVEAU : DIX THÈMES COCHÉS, ET D\'AUTRES À CHOISIR', () => {
    for (const n of NIVEAUX) {
        assert.equal(themesParDefaut(n).length, 10, `${n} : ${themesParDefaut(n).length} thèmes par défaut`);
        assert.ok(themesDuNiveau(n).length > 10, `${n} : rien à choisir au-delà des dix proposés`);
    }
});

test('CHAQUE THÈME, À CHAQUE NIVEAU, DONNE UNE QUESTION QUI SE TAPE', () => {
    for (const n of NIVEAUX) {
        for (const t of THEMES.filter(x => x.niveaux.includes(n))) {
            for (const [k, g] of GRAINES.entries()) {
                const q = questionDuTheme(t.id, n, g, k % 10);
                assert.ok(q, `${n} « ${t.id} » graine ${g} : aucune question`);
                assert.ok(seTape(q.item), `${n} « ${t.id} » : « ${q.item.answer} » ne se tape pas`);
                // UN CHOIX DÉGUISÉ a plusieurs bonnes réponses une fois tapé.
                assert.ok(!renvoieAuxChoix(q.item), `${n} « ${t.id} » : « ${q.item.prompt.text} » renvoie à des propositions`);
                // SANS CALCULATRICE : pas d'aire de disque « arrondie au cm² ».
                // La règle ne dépend PAS de `exclure` — écrite d'abord ainsi,
                // l'épreuve se taisait dès qu'on retirait ce qu'elle gardait.
                // Seul le thème « Arrondir » a le droit au mot : c'est sa question.
                if (t.id !== 'arrondi') assert.ok(!/arrondi/i.test(q.item.prompt.text), `${n} « ${t.id} » demande une calculatrice : « ${q.item.prompt.text} »`);
            }
        }
    }
});

test('LE MÊME SUJET POUR TOUTE LA CLASSE : la question ne dépend que de la graine et du rang', () => {
    for (const n of NIVEAUX) {
        const params = { niveau: n, graine: 'sujet-du-jour' };
        for (let i = 0; i < 10; i++) {
            const a = G.generate(params, { index: i, rng: makeRng(1) });
            const b = G.generate(params, { index: i, rng: makeRng(987654) });
            assert.equal(a.prompt.text, b.prompt.text, `${n} rang ${i} : deux élèves, deux questions`);
            assert.equal(String(a.answer), String(b.answer));
            assert.equal(a.meta.clef, `auto-${i}`, 'une clef par rang, pour que la session ne re-tire rien');
        }
        // Et deux sujets différents ne se ressemblent pas.
        const autre = Array.from({ length: 10 }, (_, i) => G.generate({ niveau: n, graine: 'autre' }, { index: i }).prompt.text);
        const meme = Array.from({ length: 10 }, (_, i) => G.generate(params, { index: i }).prompt.text);
        assert.ok(autre.some((t, i) => t !== meme[i]), `${n} : deux graines, le même sujet`);
    }
});

test('DIX THÈMES DIFFÉRENTS, DANS L\'ORDRE COCHÉ', () => {
    const themes = themesParDefaut('4ème');
    const vus = themes.map((_, i) => G.generate({ niveau: '4ème', themes, graine: 'x' }, { index: i }).meta.automatisme.theme);
    assert.deepEqual(vus, themes);
});

test('LA SÉANCE DU PROFESSEUR : une copie, notée sur 10, corrigée une fois rendue', () => {
    const p = faireUneEpreuve({ niveau: '5ème' });
    assert.equal(p.steps.length, 1);
    assert.equal(p.steps[0].exerciseId, 'auto-epreuve');
    assert.equal(p.steps[0].nbItems, 10);
    assert.ok(p.steps[0].overrides.graine, 'pas de graine : chaque élève aurait son sujet');
    assert.equal(p.policy.mode, 'evaluation');
    assert.equal(p.policy.grading.scale, 10, 'Rémy : « sur 10 »');
    assert.equal(p.policy.correction, 'reponse');
    const choisis = faireUneEpreuve({ niveau: '3ème', themes: ['fractions', 'thales', 'inconnu'] });
    assert.deepEqual(choisis.steps[0].overrides.themes, ['fractions', 'thales']);
    assert.equal(choisis.steps[0].nbItems, 2);
});

test('LE NIVEAU DE LA CLASSE SE LIT COMME ON L\'ÉCRIT', () => {
    assert.equal(niveauDe('6e B'), '6ème');
    assert.equal(niveauDe('4ème A'), '4ème');
    assert.equal(niveauDe('Cinquième'), '5ème');
    assert.equal(niveauDe(''), '3ème');
});

// ── UNE COPIE RENDUE NE SE REPREND PAS ──────────────────────────────────────

const genSomme = () => ({
    id: 'test.copie', label: 'Copie', answerKinds: ['numeric'], resolvedSkills: ['num.add.entiers'], params: [],
    generate(params, ctx) {
        const a = ctx.rng.int(1, 9);
        return makeItem({ seed: ctx.rng.seed, generatorId: 'test.copie', skillId: 'num.add.entiers',
            answerKind: 'numeric', prompt: { text: `${a} + ${a}`, html: '' }, answer: a * 2 });
    }
});

test('UNE RÉPONSE FAUSSE RENDUE SUR LA COPIE EST DÉFINITIVE, MÊME À DEUX ESSAIS PERMIS', async () => {
    const { journal } = await import('../js/core/journal.js');
    const s = new ItemSession({ generator: genSomme(), params: {}, policy: { maxAttemptsPerItem: 2 } });
    s.next();
    const r = s.submit('999', { copie: true });
    assert.equal(r.correct, false);
    assert.equal(r.done, true, 'la question reste ouverte : la copie attendrait un second essai');
    const dernier = journal.all().filter(e => e.payload && e.payload.generatorId === 'test.copie').pop();
    assert.ok(dernier && dernier.payload.definitif, 'le meneur ne saura pas que la question est close');
    // LA CONTRE-ÉPREUVE : sans `copie`, le second essai reste dû.
    const t = new ItemSession({ generator: genSomme(), params: {}, policy: { maxAttemptsPerItem: 2 } });
    t.next();
    assert.equal(t.submit('999').done, false);
});

test('LE MENEUR CLÔT UNE QUESTION RENDUE SUR UNE COPIE', () => {
    // Sans cela, la copie corrigée restait affichée et « Voir mon bilan » ne
    // menait nulle part : l'étape attendait trois questions qui ne
    // reviendraient jamais. Vu par la sonde.
    const src = sansCommentaires(readFileSync(new URL('../js/core/runner.js', import.meta.url), 'utf8'));
    assert.match(src, /const resolved = payload\.correct \|\| payload\.definitif \|\|/);
    const copie = sansCommentaires(readFileSync(new URL('../js/core/activities/epreuveAutomatismes.js', import.meta.url), 'utf8'));
    assert.match(copie, /session\.submit\([^)]*\{ copie: true/);
});

// ── LE BILAN, THÈME PAR THÈME ───────────────────────────────────────────────
// Rémy : « reprends », sur le tableau élèves × thèmes proposé.

test('CHAQUE RÉPONSE D\'AUTOMATISMES EMPORTE SON THÈME JUSQU\'AU JOURNAL', async () => {
    const { journal } = await import('../js/core/journal.js');
    const gen = {
        id: 'test.theme', label: 'Thème', answerKinds: ['numeric'], resolvedSkills: ['num.add.entiers'], params: [],
        generate(params, ctx) {
            const it = makeItem({ seed: ctx.rng.seed, generatorId: 'test.theme', skillId: 'num.add.entiers',
                answerKind: 'numeric', prompt: { text: '1 + 1', html: '' }, answer: 2 });
            return { ...it, meta: { ...(it.meta || {}), automatisme: { theme: 'fractions' } } };
        }
    };
    const s = new ItemSession({ generator: gen, params: {} });
    s.next();
    s.submit('2', { copie: true });
    const e = journal.all().filter(x => x.payload && x.payload.generatorId === 'test.theme').pop();
    assert.equal(e && e.payload.theme, 'fractions', 'sans thème, le bilan ne saurait pas QUOI reprendre');
});

test('LE TABLEAU ÉLÈVES × THÈMES : colonnes dans l\'ordre des thèmes, la classe en bas, ce qu\'il faut reprendre', async () => {
    const { bilanDesAutomatismes, niveauDuTaux } = await import('../js/core/automatismes.js');
    const lignes = [
        { firstName: 'Léa', automatismes: { epreuves: 2, themes: {
            volumes: { posees: 2, justes: 2 }, fractions: { posees: 2, justes: 0 } } } },
        { firstName: 'Tom', automatismes: { epreuves: 1, themes: {
            fractions: { posees: 1, justes: 0 }, pourcentages: { posees: 1, justes: 1 } } } },
        // L'élève sans épreuve : le serveur rend une LISTE vide, pas une table.
        { firstName: 'Zoé', automatismes: { epreuves: 0, themes: [] } }
    ];
    const b = bilanDesAutomatismes(lignes);
    assert.deepEqual(b.themes, ['fractions', 'pourcentages', 'volumes'], 'les colonnes suivent la liste des thèmes');
    assert.deepEqual(b.classe.fractions, { posees: 3, justes: 0, taux: 0 });
    assert.deepEqual(b.aReprendre, ['fractions']);
    // DEUX QUESTIONS NE FONT PAS UN VERDICT : « volumes » (2/2) ne « tient » pas encore.
    assert.deepEqual(b.tient, []);
    assert.equal(b.eleves[2].epreuves, 0);
    assert.equal(b.epreuves, 2);
    assert.equal(niveauDuTaux(3, 4), 'acquis');
    assert.equal(niveauDuTaux(1, 2), 'moyen');
    assert.equal(niveauDuTaux(0, 3), 'fragile');
    assert.equal(niveauDuTaux(0, 0), '');
});

// ── LE SUJET SUR PAPIER ─────────────────────────────────────────────────────

test('LE SUJET IMPRIMÉ EST CELUI DE L\'ÉCRAN, AVEC SON CORRIGÉ', async () => {
    const { sujetDeLEpreuve, reponseLisible } = await import('../js/core/automatismes.js');
    const themes = themesParDefaut('5ème');
    const papier = sujetDeLEpreuve({ niveau: '5ème', themes, graine: 'imprime' });
    assert.equal(papier.length, 10);
    papier.forEach((q, i) => {
        const ecran = G.generate({ niveau: '5ème', themes, graine: 'imprime' }, { index: i });
        assert.equal(q.texte, ecran.prompt.text, `question ${i + 1} : le papier et l'écran divergent`);
        // LE CORRIGÉ SE LIT DEPUIS LA QUESTION ENTIÈRE, plus depuis la seule
        // clé : « 6 h 19 » et non « 6/19 », « 7 € » et non « 7 » — l'unité
        // est sur l'écran, à côté de la case (balayage de décembre, ligne A6).
        assert.equal(q.reponse, reponseLisible(ecran));
    });
    // Le corrigé s'écrit comme on l'écrit à la main.
    assert.equal(reponseLisible('3|8'), '3/8');
    assert.equal(reponseLisible('-2.5'), '−2,5');
    assert.equal(reponseLisible('24π'), '24π');
});

test('LA PAGE IMPRIMÉE N\'A AUCUN GESTIONNAIRE D\'ATTRIBUT (la CSP les refuse)', async () => {
    const src = sansCommentaires(readFileSync(new URL('../js/ui/sujetAutomatismes.js', import.meta.url), 'utf8'));
    assert.doesNotMatch(src, /\son[a-z]+="/, 'un onclick dans la page serait mort chez Rémy, vivant chez nous');
    assert.doesNotMatch(src, /<script/, 'aucun script dans la page : on branche depuis l\'ouvreur');
});

// ── S'AMÉLIORER APRÈS UNE QUESTION RATÉE ────────────────────────────────────
// Rémy : « Comment un élève qui se plante à une question peut s'améliorer ? »,
// puis « les 4 ».

test('UNE QUESTION RATÉE SE REJOUE À L\'IDENTIQUE DANS SON EXERCICE D\'ORIGINE', async () => {
    const { questionDuTheme } = await import('../js/core/automatismes.js');
    const { getExerciseById } = await import('../js/data/catalog.js');
    const { getGenerator } = await import('../js/core/registry.js');
    let vus = 0;
    for (const n of NIVEAUX) {
        for (const t of THEMES.filter(x => x.niveaux.includes(n))) {
            for (let g = 0; g < 5; g++) {
                const q = questionDuTheme(t.id, n, `rejeu${g}`, g);
                const exo = getExerciseById(q.exerciseId);
                // LES RÉGLAGES DU REJEU, comme « M'améliorer » les pose (les
                // marches du niveau) : sans eux, l'exercice tirerait dans toutes.
                const s = new ItemSession({ generator: getGenerator(exo.generatorId), params: { ...(exo.params || {}), ...(q.rejeu.params || {}) },
                    nbItems: 2, sansTrace: true, forceSeed: q.rejeu.seed,
                    rejeu: { index: q.rejeu.index, total: q.rejeu.total, preferredKind: 'numeric' } });
                const it = s.next();
                assert.equal(it.prompt.text, q.item.prompt.text, `${n} « ${t.id} » (${q.exerciseId}) : le rejeu pose une autre question`);
                vus++;
            }
        }
    }
    assert.ok(vus > 200, `${vus} rejeux seulement`);
});

test('« M\'AMÉLIORER » APRÈS UNE ÉPREUVE OUVRE L\'EXERCICE D\'ORIGINE, PAS UNE AUTRE ÉPREUVE', async () => {
    const { gradeRun } = await import('../js/core/grading.js');
    const { etapesDAmelioration } = await import('../js/core/amelioration.js');
    const ratee = G.generate({ niveau: '6ème', graine: 'm' }, { index: 2 });
    const a = ratee.meta.automatisme;
    const run = { attempts: [{ itemSeed: 's1', stepId: 'auto', skillId: ratee.skillId, exerciseId: 'auto-epreuve',
        questionText: ratee.prompt.text, expected: ratee.answer, given: '999', correct: false, attemptIndex: 0,
        automatisme: { theme: a.theme, rang: a.rang, graine: a.graine, niveau: a.niveau, exercice: a.exercice, rejeu: a.rejeu } }] };
    const bilan = gradeRun(run, faireUneEpreuve({ niveau: '6ème' }).policy);
    const etapes = etapesDAmelioration(bilan);
    assert.ok(etapes.length >= 1);
    assert.ok(etapes.every(e => e.exerciseId !== 'auto-epreuve'), 'la révision rouvre une épreuve au hasard');
    assert.equal(etapes[0].exerciseId, a.exercice);
    assert.equal(etapes[0].forceSeed, a.rejeu.seed);
    assert.deepEqual(etapes[0].rejeu, { index: a.rejeu.index, total: a.rejeu.total, preferredKind: 'numeric' });
    assert.deepEqual(etapes[0].overrides, a.rejeu.params || {}, 'les marches du niveau voyagent avec le rejeu');
});

test('RIEN AU-DESSUS DU NIVEAU : pas de cône en sixième', async () => {
    // Rémy : « il y a des choses un peu chaudes pour le niveau 6ème, volume
    // d'un cône ! » Mesuré avant : 45 questions de volume sur 60.
    const rangDe = (nom) => { const m = String(nom || '').match(/\((\d)ème\)/); return m ? NIVEAUX.indexOf(`${m[1]}ème`) : -1; };
    for (const n of NIVEAUX) {
        for (const t of THEMES.filter(x => x.niveaux.includes(n))) {
            for (let g = 0; g < 30; g++) {
                const q = questionDuTheme(t.id, n, `niv${g}`, g);
                if (!q) continue;
                assert.ok(rangDe(q.item.meta && q.item.meta.titre) <= NIVEAUX.indexOf(n),
                    `${n} « ${t.id} » : ${q.item.meta.titre} — ${q.item.prompt.text}`);
                const interdit = (PROGRAMME[n] || {})[q.exerciseId];
                assert.ok(!Array.isArray(interdit) || interdit.length, `${n} : ${q.exerciseId} ne se pose pas à ce niveau`);
                if (n === '6ème') assert.doesNotMatch(q.item.prompt.text, /cône|cylindre|pyramide|boule|TVA|vitesse/i);
            }
        }
    }
});

test('LA CORRECTION AU TABLEAU : la dernière épreuve, question par question, toute la classe ensemble', async () => {
    const { correctionDeLaDerniere, questionDuTheme } = await import('../js/core/automatismes.js');
    const copie = (graine, ts, reps) => ({ graine, niveau: '5ème', ts, reponses: reps });
    const lignes = [
        { automatismes: { copies: [copie('neuve', 200, { 0: { theme: 'calcul', juste: true }, 1: { theme: 'fractions', juste: false } }),
            copie('ancienne', 100, { 0: { theme: 'calcul', juste: false } })] } },
        // Le serveur rend une LISTE quand les rangs se suivent depuis 0.
        { automatismes: { copies: [copie('neuve', 210, [{ theme: 'calcul', juste: true }, { theme: 'fractions', juste: true }])] } },
        { automatismes: { copies: [] } }
    ];
    const c = correctionDeLaDerniere(lignes);
    assert.equal(c.graine, 'neuve', 'la DERNIÈRE épreuve, pas la plus ancienne');
    assert.equal(c.copies, 2);
    assert.deepEqual(c.questions.map(q => [q.rang, q.theme, q.justes, q.posees]), [[0, 'calcul', 2, 2], [1, 'fractions', 1, 2]]);
    // L'énoncé se régénère de la graine : c'est celui que la classe a eu.
    assert.equal(c.questions[1].texte, questionDuTheme('fractions', '5ème', 'neuve', 1).item.prompt.text);
    assert.equal(correctionDeLaDerniere([{ automatismes: { copies: [] } }]), null);
});

test('LA CORRECTION DIT QUELLES RÉPONSES FAUSSES ONT ÉTÉ DONNÉES — balayage de décembre, F6', async () => {
    // « 0 / 1 » disait qu'une question était ratée, jamais comment. Le
    // serveur garde maintenant la réponse fausse (`donnee`) ; la correction
    // les compte, la plus donnée d'abord. Une copie d'avant n'en a pas.
    const { correctionDeLaDerniere } = await import('../js/core/automatismes.js');
    const copie = (ts, rep) => ({ graine: 'g', niveau: '5ème', ts, reponses: { 0: rep } });
    const lignes = [
        { automatismes: { copies: [copie(1, { theme: 'fractions', juste: false, donnee: '3/11' })] } },
        { automatismes: { copies: [copie(2, { theme: 'fractions', juste: false, donnee: '1' })] } },
        { automatismes: { copies: [copie(3, { theme: 'fractions', juste: false, donnee: '3/11' })] } },
        { automatismes: { copies: [copie(4, { theme: 'fractions', juste: false })] } },
        { automatismes: { copies: [copie(5, { theme: 'fractions', juste: true })] } }
    ];
    const q = correctionDeLaDerniere(lignes).questions[0];
    assert.deepEqual(q.fausses, [{ donnee: '3/11', n: 2 }, { donnee: '1', n: 1 }]);
    assert.equal(q.posees, 5);
});
