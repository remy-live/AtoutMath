// LES PROBLÈMES TYPE BREVET — quatre questions sur une seule histoire.
//
// Ce qu'on garde ici, c'est ce qui ne se voit pas en jouant une fois : que les
// nombres restent justes sur des centaines de tirages, que les quatre questions
// parlent bien de la même histoire, et que chacune compte pour une.
import './busDOM.mjs';   // la session lit l'état du logiciel, qui écoute la page
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { PROBLEMES, PAR_PROBLEME, tirerLesNombres, dejaTrouve, avecUnite } from '../js/core/problemesEnchaines.js';
import { problemesEnchainesGenerator as G, problemesEnchainesFicheGenerator as F, lireGraine } from '../js/core/generators/problemesEnchaines.js';
import { schemaBrevet } from '../js/core/schemasBrevet.js';
import { ItemSession } from '../js/core/itemSession.js';
import { getExerciseById } from '../js/data/catalog.js';
import { SKILLS } from '../js/data/skills.js';
import { makeRng } from '../js/core/ids.js';
import { enonceCourt } from '../js/core/items.js';
import { questionsConseilleesDe } from '../js/core/path.js';
import { questionsSurPapier } from '../js/core/registry.js';

const EXO = getExerciseById('num-problemes-brevet');
const TIRAGES = 300;
const chaque = (faire) => PROBLEMES.forEach((p) => {
    for (let i = 0; i < TIRAGES; i++) { const d = tirerLesNombres(p, makeRng(`essai${i}`)); faire(p, d, p.questions(d), i); }
});
/** Le calcul du corrigé, refait par la machine. */
const refaire = (calc) => Function(`return ${calc.split('≈')[0].replace(/\u00a0/g, '').replace(/1 000/g, '1000').replace(/(\d) (\d{3})/g, '$1$2')
    .replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'Math.PI')}`)();
const jouer = (n, params = {}, o = {}) => {
    const s = new ItemSession({ exercise: EXO, generator: G, params, nbItems: n, ...o });
    const items = [];
    for (let i = 0; i < n; i++) { items.push(s.next()); }
    return items;
};

test('sept problèmes, quatre questions chacun, et le calcul du corrigé donne bien la réponse', () => {
    assert.equal(PROBLEMES.length, 7);
    chaque((p, d, Q) => {
        assert.equal(Q.length, PAR_PROBLEME, p.id);
        for (const q of Q) {
            assert.ok(SKILLS[q.skill], `${p.id} : compétence « ${q.skill} » inconnue`);
            assert.equal(q.aides.length, 2, `${p.id} : « ${q.t} » a deux aides`);
            if (q.choix) { assert.equal(q.choix.filter((c) => c.juste).length, 1); continue; }
            const x = refaire(q.calc);
            // Trois réponses s'arrondissent — des pots, des séances, des euros —, et le corrigé le dit.
            const arrondi = /≈/.test(q.calc) || /environ/.test(q.phrase) ? [Math.ceil(x), Math.floor(x), Math.round(x)].includes(q.v) : false;
            assert.ok(Math.abs(x - q.v) < 0.0051 || arrondi, `${p.id} : ${q.calc} donne ${x}, on attend ${q.v}`);
            assert.ok(Math.abs(q.v * 100 - Math.round(q.v * 100)) < 1e-6, `${p.id} : ${q.v} a plus de deux décimales`);
        }
    });
});

test('un piège n’est jamais la bonne réponse, et chacun dit pourquoi', () => {
    chaque((p, d, Q, i) => {
        if (i % 5) return;
        Q.forEach((q, k) => {
            const it = G.generate({}, { rng: makeRng(`${p.id}~essai${i}~${k}`) });
            for (const x of it.diagnostics || []) {
                assert.ok(Math.abs(x.value - it.answer) > 0.005, `${p.id} (${k + 1}) : le piège ${x.value} est la réponse`);
                assert.ok(x.why.length > 8);
            }
        });
    });
});

test('l’énoncé donne des nombres qui ne servent à rien : il faut trier', () => {
    // Le programme de calcul, lui, n'est pas une histoire : toutes ses lignes servent.
    for (const p of PROBLEMES.filter((x) => x.id !== 'programme')) {
        const d = tirerLesNombres(p, makeRng('tri')), Q = p.questions(d);
        const lus = p.enonce(d).join(' ').match(/\d+(?:,\d+)?/g).map((n) => n.replace(/,(\d)0$/, ',$1'));
        const servis = new Set(Q.map((q) => `${q.calc} ${q.aides.join(' ')}`).join(' ').match(/\d+(?:,\d+)?/g).map((n) => n.replace(/,(\d)0$/, ',$1')));
        assert.ok(lus.some((n) => !servis.has(n)), `${p.id} : tous les nombres de l'énoncé servent`);
    }
});

test('quatre questions de suite parlent de la même histoire, et chacune a sa propre graine', () => {
    for (let essai = 0; essai < 80; essai++) {
        const items = jouer(8), graines = items.map((it) => it.seed);
        assert.equal(new Set(graines).size, 8, 'deux questions sous une seule graine se compteraient pour une');
        for (const debut of [0, 4]) {
            const g = graines.slice(debut, debut + 4).map(lireGraine);
            assert.deepEqual(g.map((x) => x.k), [0, 1, 2, 3]);
            assert.equal(new Set(g.map((x) => `${x.id}~${x.base}`)).size, 1, 'mêmes nombres pendant quatre questions');
        }
        assert.notEqual(items[0].meta.probleme, items[4].meta.probleme, 'le second problème est un autre');
    }
});

test('la question suivante part du BON résultat, quoi que l’élève ait répondu', () => {
    const [q1, q2, q3] = jouer(4, { marches: ['cuve'] });
    const p = PROBLEMES.find((x) => x.id === 'cuve'), Q = p.questions(tirerLesNombres(p, makeRng('cuve' + lireGraine(q1.seed).base)));
    assert.equal(q1.answer, Q[0].v);
    assert.doesNotMatch(q1.prompt.html, /Ce que tu sais déjà/);
    for (const s of dejaTrouve(Q, 1)) assert.ok(q2.prompt.html.includes(s.vaut));
    assert.equal(dejaTrouve(Q, 2).length, 2);
    for (const s of dejaTrouve(Q, 2)) assert.ok(q3.prompt.html.includes(s.vaut));
    assert.ok(q3.prompt.text.includes(p.titre) && q3.prompt.text.length > 200, 'le texte se suffit à lui-même');
    assert.ok(enonceCourt(q3).length < 140, 'et le bilan du professeur n’en reçoit qu’une ligne');
});

test('les problèmes cochés se suivent dans l’ordre ; cochés en trop, chaque élève en reçoit d’autres', () => {
    assert.deepEqual(jouer(8, { marches: ['trajet', 'arbre'] }).filter((_, i) => i % 4 === 0).map((it) => it.meta.probleme), ['trajet', 'arbre']);
    const vus = new Set();
    for (let i = 0; i < 40; i++) vus.add(jouer(4)[0].meta.probleme);
    assert.ok(vus.size >= 5, `sept cochés, un seul joué : toute la classe tomberait sur les mêmes (${[...vus]})`);
});

test('« une question semblable » : le même problème, la même question, d’autres nombres', () => {
    const s = new ItemSession({ exercise: EXO, generator: G, params: {}, nbItems: 2, forceSeed: 'piscine~abc~2', rejeu: { index: 6, total: 8, suite: true } });
    const a = s.next(), b = s.next();
    assert.equal(a.seed, 'piscine~abc~2');
    assert.deepEqual([lireGraine(b.seed).id, lireGraine(b.seed).k], ['piscine', 2]);
    assert.notEqual(b.seed, a.seed);
});

test('une étape neuve porte deux problèmes entiers, et la feuille aussi', () => {
    assert.equal(questionsConseilleesDe('num-problemes-brevet'), 2 * PAR_PROBLEME);
    assert.equal(questionsSurPapier(F, 8), 2);
    assert.equal(questionsSurPapier(G, 8), 8);
    for (let i = 0; i < 7; i++) {
        const it = F.generate({}, { index: i, rng: makeRng('feuille' + i), papier: true });
        assert.equal((it.prompt.papier.match(/^\d\) /gm) || []).length, 4, 'quatre questions numérotées');
        assert.equal((it.explanation.match(/^\d\) /gm) || []).length, 4, 'et quatre calculs au corrigé');
    }
});

test('le brouillon reste pendant les quatre questions, et repart blanc au problème suivant', () => {
    assert.deepEqual([1, 2, 3, 4, 5, 8].map(G.continueLaPrecedente), [true, true, true, false, true, false]);
    const meneur = sansCommentaires(readFileSync(new URL('../js/core/runner.js', import.meta.url), 'utf8'));
    assert.match(meneur, /if \(!memeProbleme\) oublierLeBrouillon\(\);/);
});

test('chaque question a son dessin, et le dessin ne donne pas la réponse', () => {
    chaque((p, d, Q, i) => {
        if (i >= 60) return;
        const histoire = p.enonce(d).join(' ').replace(/\u00a0/g, ' ');
        Q.forEach((q, k) => {
            const dit = schemaBrevet(p.id, d, k);
            assert.match(dit, /^<svg class="pbe-dessin"[^>]*aria-label="[^"]{12,}"/, `${p.id} ${k + 1}`);
            assert.doesNotMatch(dit, /undefined|NaN|\bid="/, `${p.id} ${k + 1} : un trou, ou un identifiant qui se volerait d'un dessin à l'autre`);
            assert.ok(dit.includes('>?<') || ['mes.aire.rectangle', 'num.probleme.enchaine', 'num.probleme.division', 'mes.volume.pave', 'mes.volume.contenance',
                'mes.grandeurs.composees', 'don.stat.lire', 'don.stat.moyenne', 'don.stat.frequence', 'num.probleme.multiplication', 'num.probleme.etapes', 'alg.fonction.affine'].includes(q.skill), `${p.id} ${k + 1} : que cherche-t-on ?`);
            if (q.choix) return;
            const textes = [...dit.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1].replace(/\u00a0/g, ' ').trim());
            const reponse = avecUnite(q.v, q.u).replace(/\u00a0/g, ' ');
            // Une réponse peut tomber sur un nombre de l'énoncé : celui-là a le droit d'être dessiné.
            if (!histoire.includes(reponse) && !Q.slice(0, k).some((x) => avecUnite(x.v, x.u).replace(/\u00a0/g, ' ') === reponse)) assert.ok(!textes.includes(reponse), `${p.id} ${k + 1} : le dessin écrit la réponse, ${reponse}`);
        });
    });
    const it = G.generate({}, { rng: makeRng('cuve~abc~0') });
    assert.equal(it.schemas.length, it.hints.length, 'il s’ouvre dès le premier indice, et reste au second');
    assert.match(it.prompt.html, /data-schema-ici/, 'et il a sa place dans la carte de l’histoire');
});
