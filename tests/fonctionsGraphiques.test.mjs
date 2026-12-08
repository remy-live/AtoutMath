// LES GRAPHIQUES DES FONCTIONS : associer, et lire une courbe (remarques 123, 124).
//
// Rémy, 8 décembre : « pour les fonctions affines, ce serait bien aussi
// d'avoir des graphiques et il faut trouver quel graphique pour quelle
// fonction » ; « Pour lire un tableau, lire un graphique, on peut aussi avoir
// autre chose que des fonctions linéaires et affines ».
//
// La mesure en jouant, au téléphone et au poste : `node tools/fonctionsGraphiques.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, sansCommentairesCss } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { memeEnsemble, evaluate } from '../js/core/items.js';
import { fonctionsAffinesGenerator as G, ecrireAffine } from '../js/core/generators/fonctionsAffines.js';
import { repereSvg } from '../js/core/generators/fonctionsDessins.js';
import { seTape } from '../js/core/automatismes.js';
import { getExerciseById } from '../js/data/catalog.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const item = (marche, i, ctx = {}) => G.generate({ marches: [marche] }, { rng: makeRng(`fg-${marche}-${i}`), index: 0, total: 1, ...ctx });
const paire = (v) => String(v).split(';').map(Number);

test('DEUX ANTÉCÉDENTS SE DONNENT DANS L\'ORDRE QU\'ON VEUT', () => {
    assert.ok(memeEnsemble('2|-2', '-2|2'));
    assert.ok(!memeEnsemble('2|2', '-2|2'), 'deux fois le même ne fait pas les deux');
    assert.ok(!memeEnsemble('2', '-2|2'), 'un seul ne suffit pas');
    const it = item('graph-courbe-antecedents', 3);
    const [x1, x2] = String(it.answer).split('|');
    assert.ok(evaluate(it, `${x2}|${x1}`).correct, 'dans l\'autre ordre');
    assert.ok(!evaluate(it, `${x1}|${x1}`).correct);
});

test('QUELLE DROITE : quatre repères, un seul juste, trois fautes du chapitre', () => {
    for (let i = 0; i < 40; i++) {
        const it = item('assoc-droite', i);
        assert.equal(it.answerKind, 'choice');
        assert.equal(it.choices.length, 4);
        assert.ok(it.choices.every(c => /class="fd-repere"/.test(c.label)), 'chaque proposition est un repère');
        assert.equal(it.choices.filter(c => c.correct).length, 1);
        assert.equal(new Set(it.choices.map(c => c.value)).size, 4, 'quatre droites différentes');
        const [a, b] = paire(it.answer);
        assert.ok(it.prompt.text.includes(ecrireAffine(a, b)));
        for (const c of it.choices.filter(x => !x.correct)) {
            const [u, v] = paire(c.value);
            // UNE FAUTE NOMMÉE : un signe, l'autre, les deux, ou a et b échangés.
            const faute = (u === -a && v === b) || (u === a && v === -b) || (u === -a && v === -b) || (u === b && v === a);
            assert.ok(faute, `${c.value} n'est pas une faute du chapitre pour ${it.answer}`);
            assert.ok(c.why && c.why.length > 20, 'le leurre dit pourquoi');
            assert.ok(c.texte, 'et se dit en mots, pour qui ne voit pas le dessin');
        }
    }
});

test('LA VALEUR D\'UNE DROITE NE PASSE PAS POUR UN NOMBRE', () => {
    // « 1,3 » se lisait comme le décimal 1,3 : la question entrait dans
    // l'épreuve d'automatismes, qui ne se joue qu'au pavé.
    for (let i = 0; i < 40; i++) {
        for (const m of ['assoc-droite', 'assoc-formule']) {
            const it = item(m, i);
            assert.ok(!seTape(it), `${m} : « ${it.answer} » se tape`);
        }
    }
});

test('QUELLE FONCTION : la droite dessinée, quatre écritures', () => {
    for (let i = 0; i < 30; i++) {
        const it = item('assoc-formule', i);
        assert.match(it.prompt.html, /class="fd-repere"/);
        const [a, b] = paire(it.answer);
        assert.equal(it.choices.find(c => c.correct).label, `f(x) = ${ecrireAffine(a, b)}`);
        assert.ok(it.choices.every(c => /^f\(x\) = /.test(c.label)));
    }
});

test('SUR LA FEUILLE, L\'ASSOCIATION DEVIENT « LIRE a ET b »', () => {
    // MESURÉ : sans jumelle, la fiche imprimait « Quelle droite la représente ? »
    // sans aucune droite — une question impossible.
    for (const m of ['assoc-droite', 'assoc-formule']) {
        const it = item(m, 1, { papier: true });
        assert.equal(it.meta.marche, 'aff-lire', m);
        assert.equal(it.answerKind, 'numeric');
    }
});

test('LA COURBE : deux antécédents, tous deux sur la courbe et dans le cadre', () => {
    for (let i = 0; i < 40; i++) {
        const it = item('graph-courbe-antecedents', i);
        const [x1, x2] = String(it.answer).split('|').map(Number);
        assert.notEqual(x1, x2);
        assert.ok(it.casesSansOrdre);
        assert.equal(it.meta.cases, 2);
        assert.equal((it.prompt.html.match(/data-trou=/g) || []).length, 2, 'deux cases au pavé');
        assert.ok(seTape(it), 'elle entre dans l\'épreuve d\'automatismes');
        // Le texte nomme les nœuds de la courbe : f(x1) = f(x2) se lit dedans.
        const y = Number(String(it.prompt.text.match(/pour image (−?\d+)/)[1]).replace('−', '-'));
        for (const x of [x1, x2]) {
            const nb = (v) => String(v).replace('-', '−');
            assert.ok(it.prompt.text.includes(`(${nb(x)} ; ${nb(y)})`), `(${x} ; ${y}) sur la courbe`);
        }
    }
});

test('UNE IMAGE SUR UNE COURBE : un nœud, ni sur un axe, ni lisible à l\'envers', () => {
    for (let i = 0; i < 40; i++) {
        const it = item('graph-courbe-image', i);
        const x = Number(String(it.prompt.text.match(/l'image de (−?\d+)/)[1]).replace('−', '-'));
        const y = Number(it.answer);
        const nb = (v) => String(v).replace('-', '−');
        assert.ok(it.prompt.text.includes(`(${nb(x)} ; ${nb(y)})`));
        assert.match(it.prompt.html, /stroke-linejoin="round"/, 'une courbe, pas une droite');
    }
});

test('UN TABLEAU OÙ L\'IMAGE EST ÉCRITE DEUX FOIS, ET DEUX FOIS SEULEMENT', () => {
    for (let i = 0; i < 40; i++) {
        const it = item('tab-antecedents', i);
        const [xs, ys] = it.prompt.tableau.lignes.map(l => l.slice(1).map(v => Number(String(v).replace('−', '-'))));
        const v = Number(String(it.prompt.text.match(/pour image (−?\d+)/)[1]).replace('−', '-'));
        const ou = ys.map((y, k) => (y === v ? xs[k] : null)).filter(x => x !== null);
        assert.equal(ou.length, 2);
        assert.ok(memeEnsemble(it.answer, ou.join('|')));
    }
});

test('LE REPÈRE COUPE LA COURBE À SON CADRE', () => {
    const svg = repereSvg({ xmin: -3, xmax: 3, ymin: -2, ymax: 4, courbes: [{ f: (x) => x * x - 1 }] });
    const d = (svg.match(/<path d="([^"]+)" stroke="#2563eb" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/) || [])[1];
    assert.ok(d, 'la courbe est tracée');
    // x² − 1 sort du cadre (y > 4) aux deux bouts : le tracé commence par un M
    // à l'intérieur, et ne descend jamais sous le bas du quadrillage.
    const ys = [...d.matchAll(/[ML] [\d.]+ ([\d.]+)/g)].map(m => Number(m[1]));
    const haut = 14, bas = 14 + 6 * 20;
    assert.ok(ys.every(y => y >= haut - 0.1 && y <= bas + 0.1));
});

test('LE CATALOGUE : deux exercices neufs, et les anciens n\'ont pas bougé', () => {
    const assoc = getExerciseById('alg-fonction-associer');
    assert.equal(assoc.activityId, 'buttons');
    // QUATRE PROPOSITIONS D'EMBLÉE, JAMAIS LE CLAVIER — l'escalier en montrait deux.
    assert.equal(assoc.params.aide, 'propositions');
    assert.deepEqual(assoc.params.marches, ['assoc-droite', 'assoc-formule']);
    assert.deepEqual(getExerciseById('alg-fonction-courbes').params.marches,
        ['tab-antecedents', 'graph-courbe-image', 'graph-courbe-antecedents']);
    // LES SÉANCES DÉJÀ DONNÉES restent ce qu'elles étaient.
    assert.deepEqual(getExerciseById('alg-fonction-lectures').params.marches,
        ['tab-image', 'tab-antecedent', 'graph-image', 'graph-antecedent']);
    assert.deepEqual(getExerciseById('alg-fonction-affine').params.marches,
        ['aff-image', 'aff-lire', 'aff-coef', 'aff-equation', 'graph-b', 'graph-a']);
});

test('LE QCM RANGE LES REPÈRES EN GRILLE, ET LUI SEUL', () => {
    const qcm = sansCommentaires(lire('js/core/activities/choice.js'));
    assert.match(qcm, /choices\.some\(c => \/class="fd-repere"\/\.test\(String\(c\.label\)\)\) \? 'choix-dessins' : ''/);
    const css = sansCommentairesCss(lire('css/games.css'));
    assert.match(css, /\.choix-dessins \{[^}]*flex-wrap: wrap/);
    assert.match(css, /\.choix-dessins > \.prio-btn \{ width: calc\(50% - 5px\)/);
});
