// LE DIAPORAMA DE NOTION — peu de mots, et des images qui tiennent debout.
//
// Rémy, 30 novembre : « une sorte de diaporama animé qui présente la notion.
// Il faut éviter trop de textes mais faire quelque chose de joli, sobre et qui
// explique. » Le JOLI se regarde (`tools/sondeDiaporama.mjs`, photos de chaque
// vue) ; ce fichier garde ce qui se compte.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/core/activities/index.js';
import { DIAPORAMAS, diaporamaPour, diaporamaDe, PAS } from '../js/core/diaporama.js';
import { ongletsPour } from '../js/core/aideExercice.js';
import { getGenerator } from '../js/core/registry.js';
import { exercices } from '../js/data/catalog.js';

const tous = DIAPORAMAS.map(d => diaporamaDe(d.id));

test('PEU DE TEXTE : un titre court, UNE phrase, et rien d\'autre', () => {
    for (const d of tous) {
        assert.ok(d.vues.length >= 3 && d.vues.length <= 6, `${d.id} : ${d.vues.length} vues`);
        for (const v of d.vues) {
            assert.ok(v.titre && v.titre.length <= 40, `${d.id} : titre trop long — « ${v.titre} »`);
            assert.ok(v.legende && v.legende.length <= 90, `${d.id} : phrase trop longue — « ${v.legende} »`);
            // UNE phrase : pas trois idées collées par des points.
            assert.ok((v.legende.match(/[.!?](\s|$)/g) || []).length <= 2, `${d.id} : « ${v.legende} »`);
            // Dans le dessin, des nombres et des mots isolés — pas des phrases.
            for (const m of v.svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)) {
                const mot = m[1].replace(/<[^>]+>/g, '');
                assert.ok(mot.length <= 20, `${d.id} « ${v.titre} » : « ${mot} » est une phrase dans le dessin`);
            }
        }
    }
});

test('chaque vue est un dessin entier, décrit pour qui ne le voit pas, et dit combien de temps il dure', () => {
    for (const d of tous) {
        for (const v of d.vues) {
            assert.match(v.svg, /^<svg class="dp-svg" viewBox="0 0 800 420" role="img" aria-label="[^"]{12,}">/);
            for (const b of ['g', 'text', 'svg']) {
                assert.equal((v.svg.match(new RegExp(`<${b}[ >]`, 'g')) || []).length,
                    (v.svg.match(new RegExp(`</${b}>`, 'g')) || []).length, `${d.id} « ${v.titre} » : <${b}> mal fermé`);
            }
            // LA PHRASE ARRIVE APRÈS LE DERNIER MORCEAU : `pas` couvre tous les instants du dessin.
            const instants = [...v.svg.matchAll(/animation-delay:([\d.]+)s/g)].map(m => Number(m[1]));
            assert.ok(instants.length >= 1, `${d.id} « ${v.titre} » : rien ne bouge`);
            assert.ok(v.pas * PAS >= Math.max(...instants), `${d.id} « ${v.titre} » : la phrase arrive avant la fin du dessin`);
        }
    }
});

test('les générateurs cités existent, et leurs exercices reçoivent l\'onglet « En images »', () => {
    let servis = 0;
    for (const d of DIAPORAMAS) {
        for (const g of d.generateurs) assert.ok(getGenerator(g), `${d.id} : générateur inconnu « ${g} »`);
    }
    for (const exo of exercices) {
        const a = !!diaporamaPour(exo);
        const onglet = ongletsPour({ exo }).some(o => o.id === 'notion');
        assert.equal(onglet, a, exo.id);
        if (a) servis++;
    }
    assert.ok(servis >= 5, `${servis} exercices servis`);
    assert.equal(diaporamaPour({ generatorId: 'calc.addition' }), null);
});

// UNE IMAGE JUSTE SOUS LA MAUVAISE QUESTION EST UNE IMAGE FAUSSE. Mesuré le
// 30 novembre en listant les exercices servis : « 5. Fraction × fraction »
// recevait le diaporama de l'ADDITION, parce que les douze barreaux du calcul
// fractionnaire sortent d'un seul générateur.
test('un générateur à plusieurs notions ne donne son diaporama qu\'aux réglages qui le concernent', () => {
    const exo = (id) => exercices.find(e => e.id === id);
    for (const id of ['cf-1', 'cf-2', 'cf-3']) {
        assert.equal(diaporamaPour(exo(id))?.id, 'somme-fractions', id);
    }
    // Les barreaux qui multiplient et divisent ont reçu LEUR notion ensuite.
    for (const id of ['cf-4', 'cf-5', 'cf-6']) assert.equal(diaporamaPour(exo(id))?.id, 'produit-fractions', id);
    for (const id of ['cf-7', 'cf-8']) assert.equal(diaporamaPour(exo(id))?.id, 'division-fractions', id);
    for (const id of ['cf-9', 'cf-10', 'cf-12']) {
        assert.equal(diaporamaPour(exo(id)), null, `${id} n'additionne pas`);
        assert.ok(!ongletsPour({ exo: exo(id) }).some(o => o.id === 'notion'), `${id} : pas d'onglet`);
    }
});

// LA FRACTION DESSINÉE SUIT LA TAILLE DE SES CHIFFRES. Vu sur la planche : en
// 46 px, avec les écarts faits pour 26, les chiffres étaient posés SUR la barre.
test('une fraction dessinée en grand écarte ses chiffres de sa barre', async () => {
    const { frac } = await import('../js/core/diaporamaOutils.js');
    const ys = (svg) => [...svg.matchAll(/<text[^>]* y="([\d.]+)"/g)].map(m => Number(m[1]));
    const [hautP, basP] = ys(frac(100, 200, '1', '2'));
    const [hautG, basG] = ys(frac(100, 200, '1', '2', 'dp-formule'));
    assert.ok(200 - hautG > 200 - hautP, 'le numérateur monte avec la taille');
    assert.ok(basG - 200 >= 46, `le dénominateur descend d'au moins sa hauteur (${basG - 200})`);
    assert.ok(basP - 200 < 34, 'et la petite fraction reste serrée');
});

// ── LA PLANCHE DES NOTIONS ───────────────────────────────────────────────
//
// Rémy : « il faudrait que tu me fasse un parcours diaporama pour que je puiss
// vérifier tout ce que tu as fait ». La planche annonce, sous chaque notion,
// les exercices qu'elle sert : elle doit le demander au MÊME guichet que
// l'aide, sans quoi elle promettrait une image que l'exercice n'offre pas.
test('la planche range toutes les notions, chacune avec les exercices que l\'aide sert vraiment', async () => {
    const { notionsEnImages, ouReprendre, regardeesLues, direLesExercices } = await import('../js/core/galerieDiaporamas.js');
    const notions = notionsEnImages();
    assert.deepEqual(notions.map(n => n.id), DIAPORAMAS.map(d => d.id));
    for (const n of notions) {
        assert.ok(n.exercices.length >= 1, `${n.id} ne sert aucun exercice`);
        assert.equal(n.vues, diaporamaDe(n.id).vues.length);
        for (const e of n.exercices) {
            const exo = exercices.find(x => x.id === e.id);
            assert.equal(diaporamaPour(exo).id, n.id, `${e.id} est annoncé sous ${n.id}`);
            assert.ok(ongletsPour({ exo }).some(o => o.id === 'notion'), `${e.id} : l'onglet « En images »`);
        }
    }
    // « 5. Fraction × fraction » est rangé sous le PRODUIT, pas sous l'addition.
    const sous = (id) => notions.find(n => n.exercices.some(e => e.id === id)).id;
    assert.equal(sous('cf-5'), 'produit-fractions');
    assert.equal(sous('cf-2'), 'somme-fractions');

    // REPRENDRE OÙ L'ON EN ÉTAIT, et ne jamais tomber sur une mémoire abîmée.
    assert.equal(ouReprendre(notions, {}), 0);
    assert.equal(ouReprendre(notions, { [notions[0].id]: true, [notions[1].id]: true }), 2);
    assert.equal(ouReprendre(notions, Object.fromEntries(notions.map(n => [n.id, true]))), 0, 'tout regardé : on repart du début');
    assert.deepEqual(regardeesLues('{"arrondir":true,"disparue":true,"pythagore":false}'), { arrondir: true });
    assert.deepEqual(regardeesLues('pas du json'), {});
    assert.equal(direLesExercices([{ titre: 'A' }, { titre: 'B' }, { titre: 'C' }, { titre: 'D' }, { titre: 'E' }]), 'A, B, C, et 2 autres');
    assert.equal(direLesExercices([{ titre: 'A' }]), 'A');
});
