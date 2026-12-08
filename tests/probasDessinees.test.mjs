// LES PROBABILITÉS À DEUX ÉPREUVES, DESSINÉES (remarque 120).
//
// Rémy, 8 décembre : « Pour probabilités deux épreuves, illustre avec un arbre
// par exemple pour le lancer de deux dés ou un tableau, car c'est pas
// évident ». Avant, les six marches n'avaient aucun dessin : les indices
// DEMANDAIENT de dessiner ce qui n'était pas évident.
//
// La mesure en jouant, au téléphone et au poste : `node tools/probasDessinees.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { sansCommentaires, sansCommentairesCss } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { tableauDeuxDesSvg, arbreSvg } from '../js/core/figuresProba.js';
import { probabilitesGenerator as G } from '../js/core/generators/probabilites.js';
import { enonceEtOutils } from '../js/core/activities/outils.js';
import { OUTILS_ICI } from '../js/core/items.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const item = (marche, i) => G.generate({ marches: [marche] }, { rng: makeRng(`pd-${marche}-${i}`), index: 0, total: 1 });
const compte = (svg, motif) => (String(svg).match(motif) || []).length;
/** Les fractions d'un arbre, dans l'ordre du dessin : [[num, den], …]. */
const fractionsDe = (svg) => [...String(svg).matchAll(
    /<g class="pdx-frac">[\s\S]*?<text[^>]*>(\d+)<\/text>[\s\S]*?<text[^>]*>(\d+)<\/text>/g)]
    .map(m => [Number(m[1]), Number(m[2])]);

test('LE TABLEAU : 36 cases, les sommes si on les demande, les cases marquées', () => {
    const vide = tableauDeuxDesSvg();
    assert.equal(compte(vide, /class="pdx-case[" ]/g), 36);
    assert.equal(compte(vide, /class="pdx-nb/g), 0, 'vide, il ne dit que « 36 cases »');
    const sept = tableauDeuxDesSvg({ sommes: true, marquer: (a, b) => a + b === 7 });
    assert.equal(compte(sept, /class="pdx-nb/g), 36);
    assert.equal(compte(sept, /pdx-case--marquee/g), 6, '7 se fait de six façons');
});

test('L\'ARBRE : une feuille par issue, et des fractions EN COLONNES, jamais à plat', () => {
    const a = arbreSvg({ premiers: [{ nom: 'Pile', p: [1, 2] }, { nom: 'Face', p: [1, 2] }],
        seconds: () => [1, 2, 3, 4, 5, 6].map(n => ({ nom: String(n), p: [1, 6] })), probas: true });
    assert.equal(compte(a, /class="pdx-feuille/g), 12);
    assert.equal(fractionsDe(a).length, 14, '2 + 12 branches');
    // Rémy : « je ne veux que des fractions en colonnes ».
    assert.doesNotMatch(a.replace(/<[^>]+>/g, ' '), /\d\s*\/\s*\d/, 'une fraction à plat dans le dessin');
});

test('DEUX DÉS : le tableau à la demande, les sommes, puis les cases de la somme', () => {
    let sommes = 0, doubles = 0;
    for (let i = 0; i < 40; i++) {
        const it = item('deux-des', i);
        assert.deepEqual(it.meta.outils.map(o => o.id), ['tableau']);
        assert.equal(compte(it.meta.outils[0].html, /class="pdx-nb/g), 0, 'l\'outil gratuit est VIDE');
        assert.equal(it.schemas.length, 2);
        const s = (it.prompt.text.match(/égale à (\d+)/) || [])[1];
        if (s) {
            sommes++;
            assert.equal(compte(it.schemas[0], /class="pdx-nb/g), 36, 'premier indice : les 36 sommes');
            assert.equal(compte(it.schemas[0], /pdx-case--marquee/g), 0, 'sans rien colorer encore');
            assert.equal(compte(it.schemas[1], /pdx-case--marquee/g), 6 - Math.abs(7 - Number(s)),
                `somme ${s}`);
            assert.equal(it.answer, `${6 - Math.abs(7 - Number(s))}|36`, 'le dessin dit la même chose que la réponse');
        } else {
            doubles++;
            assert.equal(compte(it.schemas[1], /pdx-case--marquee/g), 6, 'la diagonale');
        }
    }
    assert.ok(sommes && doubles, 'les deux sortes de questions ont été vues');
});

test('UNE PIÈCE PUIS UN DÉ : l\'arbre nu à la demande, puis pondéré, puis le chemin', () => {
    for (let i = 0; i < 30; i++) {
        const it = item('piece-de', i);
        assert.deepEqual(it.meta.outils.map(o => o.id), ['arbre']);
        assert.equal(fractionsDe(it.meta.outils[0].html).length, 0, 'l\'outil : l\'arbre sans probabilités');
        assert.equal(fractionsDe(it.schemas[0]).length, 14);
        const k = Number(String(it.answer).split('|')[0]);
        assert.equal(compte(it.schemas[1], /pdx-feuille pdx-noeud--marque/g), k,
            `${it.prompt.text} — ${k} issue(s) favorable(s)`);
    }
});

test('SANS REMISE : le second tirage se fait dans un sac qui a perdu un objet', () => {
    for (const marche of ['avec-remise', 'sans-remise']) {
        for (let i = 0; i < 25; i++) {
            const it = item(marche, i);
            assert.ok(!it.meta.outils, `${marche} : pas d'outil, le sac est déjà dessiné`);
            const { favorables: f, autres: a } = it.meta.dessin;
            const t = f + a;
            const fr = fractionsDe(it.schemas[0]);
            const attendu = marche === 'avec-remise'
                ? [[f, t], [a, t], [f, t], [a, t], [f, t], [a, t]]
                : [[f, t], [a, t], [f - 1, t - 1], [a, t - 1], [f, t - 1], [a - 1, t - 1]];
            assert.deepEqual(fr, attendu, `${marche}, ${f} et ${a}`);
            // LE CHEMIN MARQUÉ EST CELUI DE LA RÉPONSE : son produit la donne.
            const [n, d] = String(it.answer).split('|').map(Number);
            assert.equal(fr[0][0] * fr[2][0] * d, n * fr[0][1] * fr[2][1]);
            assert.equal(compte(it.schemas[1], /pdx-feuille pdx-noeud--marque/g), 1);
        }
    }
});

test('« AU MOINS UN » : l\'arbre, puis le SEUL chemin du contraire', () => {
    for (let i = 0; i < 20; i++) {
        const it = item('au-moins-un', i);
        const fr = fractionsDe(it.schemas[0]);
        assert.equal(fr.length, 6);
        const [n, d] = String(it.answer).split('|').map(Number);
        // 1 − P(aucun) : le chemin « non, non » est le dernier.
        assert.equal((d - n) * fr[1][1] * fr[5][1], fr[1][0] * fr[5][0] * d);
        assert.equal(compte(it.schemas[1], /pdx-feuille pdx-noeud--marque/g), 1);
    }
});

test('COMBIEN D\'ISSUES : l\'arbre dont on compte les bouts — ou le tableau pour deux dés', () => {
    for (let i = 0; i < 30; i++) {
        const it = item('issues', i);
        const n = Number(it.answer);
        if (/pdx-tableau/.test(it.schemas[0])) assert.equal(n, 36);
        else assert.equal(compte(it.schemas[0], /class="pdx-feuille/g), n, it.prompt.text);
    }
});

test('LA BARRE D\'OUTILS À CÔTÉ DE LA FRACTION, et non sur une ligne à elle', () => {
    const it = item('deux-des', 1);
    assert.ok(it.prompt.html.includes(OUTILS_ICI), 'l\'énoncé dit où poser la barre');
    const posee = enonceEtOutils(it.prompt.html, it);
    assert.ok(!posee.includes(OUTILS_ICI));
    assert.ok(posee.indexOf('np-outils') > posee.indexOf('fraction-den'), 'après la fraction, dans sa rangée');
    // UN ÉNONCÉ QUI NE DIT RIEN reçoit la barre après lui, comme avant.
    const ailleurs = { meta: { outils: [{ id: 'x', label: 'X', html: '' }] } };
    assert.ok(enonceEtOutils('<p>énoncé</p>', ailleurs).startsWith('<p>énoncé</p><div class="np-outils">'));
    const css = sansCommentairesCss(lire('css/modules.css'));
    assert.match(css, /\.pp-reponse\.pdx-avec-outil \{[^}]*grid-template-columns: 1fr auto 1fr/);
});

test('UN GÉNÉRATEUR N\'IMPORTE PAS UNE ACTIVITÉ', () => {
    // L'écran tiré dans un générateur fait tomber les épreuves qui tournent
    // sans lui. La marque OUTILS_ICI vit donc dans core/items.js.
    const dossier = new URL('../js/core/generators/', import.meta.url);
    for (const f of readdirSync(dossier).filter(x => x.endsWith('.js'))) {
        const src = sansCommentaires(readFileSync(new URL(f, dossier), 'utf8'));
        // « import … from » ET « import '…' » : le second, sans nom, tire
        // l'écran tout autant — et la première version de cette garde ne le
        // voyait pas (vue verte sur le défaut remis).
        assert.doesNotMatch(src, /(?:from|import)\s*['"]\.\.\/activities\//, f);
    }
});
