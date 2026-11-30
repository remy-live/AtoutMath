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
                assert.ok(mot.length <= 16, `${d.id} « ${v.titre} » : « ${mot} » est une phrase dans le dessin`);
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
