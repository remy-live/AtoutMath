// CE QUE L'ÉLÈVE LIT DE SA RÉPONSE — balayage de décembre, lignes A1 à A5 et A7
// (docs/audit-2026-12.md).
//
// Chaque épreuve garde un défaut VU au navigateur par un auditeur puis rejoué
// par un vérificateur :
//
//   A1  « La bonne réponse était : ok » en interrogation, 74 exercices sur 309 ;
//   A2  « Ta réponse : faux1 — attendu : ok », « attendu : 8.01 » au bilan et
//       au carnet ;
//   A3  « (5 × 7)/(8 × 9) » à plat entre deux fractions empilées ;
//   A4  « dizaines de mille et undefined » dans Chasse au Chiffre ;
//   A5  « 0,7 = 0.700 » dans l'indice qui apprend à compléter par des zéros ;
//   A7  le bouche-trou « 8 + 7/9 » à plat parmi trois fractions en colonnes.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import '../js/core/activities/index.js';
import { getGenerator, getActivity } from '../js/core/registry.js';
import { exercices, getExerciseById } from '../js/data/catalog.js';
import { makeRng } from '../js/core/ids.js';
import { toChoices } from '../js/core/items.js';
import { ItemSession } from '../js/core/itemSession.js';
import { evaluationPolicy } from '../js/core/policy.js';
import { state } from '../js/core/state.js';
import { reponseLisibleDe, valeurLisible, texteDuLibelle } from '../js/core/reponseLisible.js';
import { lectureDuCarnet } from '../js/core/visuelQuestion.js';
import { afficherEnColonnes } from '../js/core/maths/fractionColonne.js';

// UNE FORME RANGÉE, C'EST-À-DIRE CE QU'UN ÉLÈVE NE DOIT JAMAIS LIRE : un mot
// de code, deux cases collées par une barre verticale, un décimal à point.
// (« |x + 1| < 5 » est une valeur absolue, pas deux cases : la barre y est
// suivie ou précédée d'un blanc ou d'une lettre seule.)
const RANGEE = /^(ok|faux\d+|vrai\d*)$|\d\|[−-]?\d|\d\.\d|undefined/;

const defautsDe = (g) => Object.fromEntries((g.params || [])
    .filter(p => p.default !== undefined).map(p => [p.id, p.default]));

/** La question telle que la session la sert à l'activité de l'exercice. */
function questionDe(exo, k) {
    const g = getGenerator(exo.generatorId);
    const act = getActivity(exo.activityId);
    const rng = makeRng(`lisible|${exo.id}|${k}`);
    let it = g.generate({ ...defautsDe(g), ...(exo.params || {}) },
        { rng, index: k % 10, total: 10, preferredKind: act.accepts[0] });
    if (act.accepts[0] === 'choice' && it.answerKind !== 'choice') it = toChoices(it, rng);
    return it;
}

test('A1 — toute bonne réponse du catalogue se dit avec les mots du bouton', () => {
    let lues = 0;
    const fautes = [];
    for (const exo of exercices) {
        const g = getGenerator(exo.generatorId);
        const act = getActivity(exo.activityId);
        if (!g || !act || act.supports.autonomous) continue;
        for (let k = 0; k < 6; k++) {
            let it;
            try { it = questionDe(exo, k); } catch { continue; }
            const lu = reponseLisibleDe(it);
            if (lu == null) continue;           // une grille, une figure : rien à écrire
            lues++;
            const bonne = (it.choices || []).find(c => c.correct);
            const bouton = bonne ? (bonne.texte || texteDuLibelle(bonne.label ?? bonne.value)) : null;
            if (RANGEE.test(lu) || (bouton && bouton !== lu)) {
                fautes.push(`${exo.id} : « ${lu} »${bouton ? ` (le bouton dit « ${bouton} »)` : ''}`);
            }
        }
    }
    assert.ok(lues > 1000, `trop peu de réponses lues (${lues}) : le balayage ne mesure plus rien`);
    assert.deepEqual(fautes.slice(0, 12), [], `${fautes.length} réponse(s) dite(s) sous leur forme rangée`);
});

/** Joue une question en interrogation, se trompe, et rend ce que l'élève lit. */
function seTromperEnInterrogation(exoId) {
    const exo = getExerciseById(exoId);
    const g = getGenerator(exo.generatorId);
    const act = getActivity(exo.activityId);
    const s = new ItemSession({
        generator: g, params: { ...defautsDe(g), ...(exo.params || {}) },
        policy: evaluationPolicy(), preferredKind: act.accepts[0]
    });
    const item = s.next();
    const fausse = item.choices
        ? item.choices.find(c => !c.correct).value
        : String(Number(String(item.answer).replace(',', '.')) + 1);

    const annonces = [];
    const enregistrees = [];
    const dispatch = document.dispatchEvent;
    const record = state.recordAttempt;
    document.dispatchEvent = (e) => { if (e.type === 'game_feedback') annonces.push(e.detail); return true; };
    state.recordAttempt = (a) => { enregistrees.push(a); };
    try {
        s.submit(fausse);
    } finally {
        document.dispatchEvent = dispatch;
        state.recordAttempt = record;
    }
    return { item, annonce: annonces.find(a => a.kind === 'error'), essai: enregistrees[0] };
}

test('A1 — en interrogation, la carte d\'erreur dit la réponse que l\'élève a pu voir', () => {
    // Un exemplaire de chaque forme rangée vue à l'écran par l'auditeur :
    // « ok » (développer, calcul de fractions, racines, appartenance),
    // « 8|35 » (produit de fractions), « prisme » (solides), « secantes »
    // (droites), « N » (ensembles), « 16 » sans son unité (périmètre).
    for (const id of ['dev', 'cf-1', 'rc-1', 'geo-appartenance', 'frac-produit',
        'geo-solides-nommer', 'geo-droites', 'sec-ensembles', 'mes-perimetre']) {
        const { item, annonce } = seTromperEnInterrogation(id);
        assert.ok(annonce, `${id} : aucune carte d'erreur`);
        const m = /^La bonne réponse était : (.*)$/.exec(annonce.msg);
        assert.ok(m, `${id} : « ${annonce.msg} »`);
        assert.ok(!RANGEE.test(m[1]), `${id} : la carte dit « ${m[1]} », une forme rangée`);
        assert.equal(m[1], reponseLisibleDe(item), `${id} : la carte ne dit pas la réponse lisible`);
    }
});

test('A2 — le journal garde les deux réponses en français, pas « faux1 » et « ok »', () => {
    for (const id of ['dev', 'cf-1', 'frac-produit', 'mes-duree', 'geo-solides-nommer']) {
        const { item, essai } = seTromperEnInterrogation(id);
        assert.ok(essai, `${id} : rien n'a été enregistré`);
        assert.ok(!RANGEE.test(String(essai.given)), `${id} : « ta réponse : ${essai.given} »`);
        assert.ok(!RANGEE.test(String(essai.expected)), `${id} : « attendu : ${essai.expected} »`);
        assert.equal(essai.expected, reponseLisibleDe(item), `${id} : l'attendu n'est pas lisible`);
    }
});

test('A2 — un décimal attendu s\'écrit avec une virgule', () => {
    const item = { answerKind: 'numeric', answer: 8.01, meta: {}, prompt: { text: 'Écris 801/100 avec une virgule.' } };
    assert.equal(reponseLisibleDe(item), '8,01');
    assert.equal(valeurLisible(item, '8,02'), '8,02');
    assert.equal(valeurLisible({ answerKind: 'numeric', answer: -3, meta: {} }, '-3'), '−3');
});

test('A2 — deux cases se lisent selon ce qu\'elles sont : une fraction, une durée', () => {
    const fraction = {
        answerKind: 'numeric', answer: '3|8', meta: {},
        prompt: { html: '<span class="fraction"><span class="fraction-num"><u data-trou="0"></u></span>'
            + '<span class="fraction-den"><u data-trou="1"></u></span></span>' }
    };
    assert.equal(valeurLisible(fraction, '3|8'), '3/8');
    assert.equal(valeurLisible({ answerKind: 'numeric', answer: '4|30', meta: { lectureDesCases: '{0} h {1} min' } }, '4|30'),
        '4 h 30 min');
    // À défaut, un point-virgule : jamais faux, alors qu'une barre verticale
    // n'est pas un signe qu'on écrit en mathématiques.
    assert.equal(valeurLisible({ answerKind: 'numeric', answer: '-3|-7', meta: {} }, '-3|-7'), '−3 ; −7');
});

test('A2 — une erreur ANCIENNE du carnet se relit depuis sa graine', () => {
    const exo = getExerciseById('dev');
    const g = getGenerator(exo.generatorId);
    const seed = 'carnet|dev|1';
    const item = g.generate({ ...defautsDe(g), ...(exo.params || {}) }, { rng: makeRng(seed), index: 0 });
    const faux = item.choices.find(c => !c.correct);
    const relu = lectureDuCarnet({
        generatorId: exo.generatorId, itemSeed: seed, questionText: item.prompt.text,
        input: faux.value, expected: item.answer
    }, 'dev');
    assert.ok(relu, 'la carte n\'a pas été relue');
    assert.equal(relu.expected, reponseLisibleDe(item));
    assert.equal(relu.given, texteDuLibelle(faux.label));
    assert.ok(!RANGEE.test(relu.given) && !RANGEE.test(relu.expected));
});

// ── A3 : les fractions qui restaient à plat ────────────────────────────────
test('A3 — les corrections du produit, de l\'inverse et des racines s\'empilent toutes', () => {
    const restes = [];
    for (const genId of ['frac.produit', 'frac.division', 'nb.racines']) {
        const exo = exercices.find(e => e.generatorId === genId);
        const g = getGenerator(genId);
        for (let k = 0; k < 40; k++) {
            const it = g.generate({ ...defautsDe(g), ...(exo.params || {}) },
                { rng: makeRng(`plat|${genId}|${k}`), index: k % 10, total: 10 });
            for (const t of [it.explanation, ...(it.hints || []), ...(it.choices || []).map(c => c.why)]) {
                if (!t) continue;
                // Ce qui reste du texte une fois les fractions empilées retirées.
                const reste = afficherEnColonnes(t)
                    .replace(/<span class="fraction">[\s\S]*?<\/span><\/span>/g, '■')
                    .replace(/<[^>]+>/g, '');
                const plat = /[\w)√]\s*\/\s*[\w(√]/.exec(reste);
                if (plat) restes.push(`${genId} : « ${reste.slice(Math.max(0, plat.index - 20), plat.index + 20)} »`);
            }
        }
    }
    assert.deepEqual(restes.slice(0, 8), [], `${restes.length} fraction(s) encore à plat`);
});

// ── A4 : Chasse au Chiffre en grands nombres ──────────────────────────────
test('A4 — en millions et en milliards, ni « undefined » ni leurre absent du nombre', () => {
    const g = getGenerator('num.chiffre-rang');
    for (const taille of ['millions', 'milliards']) {
        for (let k = 0; k < 400; k++) {
            const it = g.generate({ taille, partie: 'les deux', decimales: 3 },
                { rng: makeRng(`rang|${taille}|${k}`), index: k % 10, total: 10 });
            const nombre = /de (.+) \?$/.exec(it.prompt.text)[1];
            const chiffres = new Set([...nombre.replace(/[^0-9]/g, '')].map(Number));
            for (const c of it.choices) {
                assert.ok(!/undefined/.test(c.why || ''), `${taille} : « ${c.why} »`);
                assert.ok(chiffres.has(Number(c.value)), `${taille} : le leurre ${c.value} n'est pas dans ${nombre}`);
            }
        }
    }
});

// ── A5 : l'indice qui apprend à compléter par des zéros ───────────────────
test('A5 — comparer des décimaux : l\'indice écrit « 0,700 », pas « 0.700 »', () => {
    const exo = getExerciseById('dec-compare');
    const g = getGenerator(exo.generatorId);
    for (let k = 0; k < 60; k++) {
        const it = g.generate({ ...defautsDe(g), ...(exo.params || {}) }, { rng: makeRng(`cmp|${k}`), index: k % 10 });
        for (const h of it.hints) assert.ok(!/\d\.\d/.test(h), `indice à l'anglaise : « ${h} »`);
    }
});

// ── A7 : le bouche-trou de Quotient et Reste ──────────────────────────────
test('A7 — « entier + fraction » : les quatre propositions sont empilées', () => {
    const g = getGenerator('num.euclidienne');
    for (let k = 0; k < 80; k++) {
        const it = g.generate({ ...defautsDe(g), marches: ['fraction'] }, { rng: makeRng(`eucl|${k}`), index: k % 10 });
        if (!it.choices) continue;
        for (const c of it.choices) {
            assert.match(String(c.label), /class="fraction"/, `proposition à plat : « ${c.label} »`);
        }
    }
});

// ── A2 : l'affichage, là où l'élève et le professeur lisent ses erreurs ────
test('A2 — bilan, carnet et liste du professeur empilent l\'énoncé et les deux réponses', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    for (const [fichier, interdits] of [
        ['js/ui/reportUI.js', [/escapeHtml\(q\.questionText\)/, /escapeHtml\(q\.donne\)/, /escapeHtml\(q\.attendu\)/]],
        ['js/ui/profileUI.js', [/escapeHtml\(q\.questionText/, /escapeHtml\(donne\)/, /escapeHtml\(attendu\)/]],
        ['js/ui/classesUI.js', [/esc\(x\.questionText\)/, /esc\(x\.given\)/, /esc\(x\.expected\)/]]
    ]) {
        const src = sansCommentaires(readFileSync(fichier, 'utf8'));
        for (const motif of interdits) {
            assert.ok(!motif.test(src), `${fichier} écrit encore ${motif.source} à plat, sans afficherEnColonnes`);
        }
    }
    const carnet = sansCommentaires(readFileSync('js/ui/profileUI.js', 'utf8'));
    assert.match(carnet, /lectureDuCarnet\(q, err\.exoId\)/, 'le carnet ne relit plus les erreurs anciennes');
});

// ── A6 : les automatismes lisaient toute réponse en deux cases comme une fraction
test('A6 — automatismes : « 379 minutes » se corrige « 6 h 19 », pas « 6/19 »', async () => {
    const { automatismesGenerator, reponseLisible: lisibleAuto } = await import('../js/core/automatismes.js');
    let durees = 0;
    for (const niveau of ['6ème', '5ème', '4ème', '3ème']) {
        for (let g = 0; g < 30; g++) {
            for (let i = 0; i < 10; i++) {
                let it;
                try { it = automatismesGenerator.generate({ niveau, graine: `a6|${g}` }, { index: i }); } catch { continue; }
                if (!/minutes|min\b/.test(it.prompt.text) || !String(it.answer).includes('|')) continue;
                durees++;
                const lu = lisibleAuto(it);
                assert.ok(!/^\d+\/\d+$/.test(lu), `« ${it.prompt.text} » corrigé « ${lu} », comme une fraction`);
                assert.match(lu, /h|min/, `« ${it.prompt.text} » corrigé « ${lu} »`);
            }
        }
    }
    assert.ok(durees > 5, `trop peu de durées tirées (${durees}) : l'épreuve ne mesure plus rien`);
});
