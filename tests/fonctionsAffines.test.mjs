// FONCTIONS LINÉAIRES ET AFFINES — calculer, lire, croiser.
//
// Rémy, 2 décembre : « fais moi des exercices sur les fonctions (image
// antécédent), explique bien, fonction affine, fonctione linéaire,
// intersection, dessin en calculant, lire sur un tableau, résoudre des
// équations, il faut que les indices soit visuel et clair et que ca puiise
// rentrer dans les automatismes. »
//
// Ce fichier garde ce qui tourne SANS ÉCRAN : que chaque question soit juste
// (on la recalcule depuis son propre énoncé), que chaque indice ait son
// dessin, que tout se tape — donc entre dans une épreuve d'automatismes —, et
// que la feuille ne reçoive rien qu'elle ne sache poser. Ce qui se VOIT — la
// taille des dessins, le pavé sur un téléphone, l'indice posé à la place de
// la figure — est regardé par `node tools/sondeFonctions.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { getGenerator } from '../js/core/registry.js';
import '../js/core/activities/index.js';
import { getExerciseById } from '../js/data/catalog.js';
import { SKILLS } from '../js/data/skills.js';
import { CODES_EXERCICES } from '../js/data/codesExercices.js';
import { composerBlocs } from '../js/core/fiche.js';
import { seTape, renvoieAuxChoix } from '../js/core/automatismes.js';
import {
    fonctionsAffinesGenerator as G, MARCHES, FAMILLES, marchesDeLaFamille, ecrireAffine
} from '../js/core/generators/fonctionsAffines.js';
import {
    machineSvg, tableauSvg, repereSvg, equationSvg, boutsDansLeCadre, fenetrePour
} from '../js/core/generators/fonctionsDessins.js';

const lire = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const TIRAGES = 120;
const tirer = (marche, i, plus = {}) =>
    G.generate({ marches: [marche] }, { rng: makeRng(`${marche}-essai-${i}`), index: 0, total: 1, ...plus });
const pour = (marche, fn) => { for (let i = 0; i < TIRAGES; i++) fn(tirer(marche, i), i); };
/** « −3 » écrit dans un énoncé redevient −3. */
const n = (t) => Number(String(t).replace('−', '-'));
/** Les deux nombres d'une écriture « f(x) = −2x + 5 », « = x − 3 », « = 4x ». */
function affineDe(texte, nom = 'f') {
    const m = texte.match(new RegExp(`${nom}\\(x\\) = (−?\\d*)x(?: ([+−]) (\\d+))?`));
    assert.ok(m, `pas d'écriture de ${nom} dans « ${texte} »`);
    const a = m[1] === '' ? 1 : (m[1] === '−' ? -1 : n(m[1]));
    const b = m[2] ? (m[2] === '−' ? -Number(m[3]) : Number(m[3])) : 0;
    return { a, b };
}
/** La droite dite en mots : « passe par les points (0 ; b) et (1 ; a + b) ». */
function droiteDe(texte, debut = 'Elle') {
    const m = texte.match(new RegExp(`${debut} passe par les points \\(0 ; (−?\\d+)\\) et \\(1 ; (−?\\d+)\\)`));
    assert.ok(m, `pas de droite dite dans « ${texte} »`);
    return { a: n(m[2]) - n(m[1]), b: n(m[1]) };
}

// VINGT-TROIS DEPUIS LE 8 DÉCEMBRE : deux pour ASSOCIER un graphique et une
// écriture (famille G, remarque 123), trois pour LIRE UNE COURBE (famille C,
// remarque 124). Voir tests/fonctionsGraphiques.test.mjs.
test('VINGT-TROIS MARCHES, SIX FAMILLES — et chaque marche a sa fabrique', () => {
    assert.equal(MARCHES.length, 23);
    assert.deepEqual(Object.keys(FAMILLES), ['L', 'A', 'T', 'X', 'G', 'C']);
    assert.deepEqual(marchesDeLaFamille('L'), ['lin-image', 'lin-coef', 'lin-proportion', 'lin-antecedent']);
    assert.deepEqual(marchesDeLaFamille('G'), ['assoc-droite', 'assoc-formule']);
    assert.equal(new Set(MARCHES.map(m => m.id)).size, 23);
    for (const m of MARCHES) {
        const it = tirer(m.id, 0);
        assert.equal(it.meta.marche, m.id, `${m.id} rend une autre marche`);
        assert.equal(it.skillId, m.skill);
        assert.equal(it.generatorId, 'alg.fonctions-affines');
        assert.ok(SKILLS[m.skill], `la compétence ${m.skill} n'existe pas`);
    }
    assert.equal(getGenerator('alg.fonctions-affines').id, G.id, 'le générateur est au registre');
});

test('TOUT SE TAPE : un nombre entier, avec son signe — c\'est ce qui fait entrer ces questions dans les automatismes', () => {
    for (const m of MARCHES) {
        pour(m.id, (it) => {
            // SAUF L'ASSOCIATION (famille G) : ses propositions sont des
            // DESSINS, elle se choisit — et `seTape` la tient hors de l'épreuve.
            if (m.choix) {
                assert.equal(it.answerKind, 'choice', m.id);
                assert.ok(!seTape(it), `${m.id} entrerait dans l'épreuve tapée`);
                return;
            }
            // DEUX ANTÉCÉDENTS : deux entiers, deux cases.
            assert.ok(String(it.answer).split('|').every(v => Number.isInteger(Number(v))), `${m.id} : réponse « ${it.answer} »`);
            assert.equal(it.answerKind, 'numeric');
            assert.ok(seTape(it), `${m.id} ne se tape pas : ${it.prompt.text}`);
            assert.ok(!renvoieAuxChoix(it), `${m.id} a l'air d'un choix : ${it.prompt.text}`);
            // LE PAVÉ GARDE SA FORME : la touche « − », pas de virgule.
            assert.equal(it.meta.signe, true);
            assert.equal(it.meta.decimal, false);
        });
    }
});

test('CHAQUE INDICE A SON DESSIN : trois indices, trois SVG, et aucun mot cassé', () => {
    for (const m of MARCHES) {
        pour(m.id, (it) => {
            assert.equal(it.hints.length, 3, m.id);
            assert.equal(it.schemas.length, 3, `${m.id} : un indice sans dessin`);
            for (const s of it.schemas) {
                assert.match(s, /^<svg class="fd-(machine|tableau|repere|equation)" viewBox="0 0 [\d.]+ [\d.]+" role="img" aria-label="[^"]+">/, m.id);
                assert.match(s, /<\/svg>$/);
            }
            const tout = it.prompt.text + it.hints.join(' ') + it.explanation + it.schemas.join('');
            assert.doesNotMatch(tout, /undefined|NaN|\+ −|− −|--|\+ \+/, `${m.id} : ${it.prompt.text}`);
            // LE MOINS EST TYPOGRAPHIQUE dans tout ce qui se lit.
            assert.doesNotMatch(it.prompt.text + it.hints.join(' ') + it.explanation, /(^|[\s(;=])-\d/, `${m.id} : un trait d'union pour un moins`);
            // UN DIAGNOSTIC NE DÉCRIT JAMAIS LA BONNE RÉPONSE.
            for (const d of it.diagnostics || []) {
                assert.notEqual(Number(d.value), Number(it.answer), `${m.id} : le diagnostic « ${d.why} » vise la bonne réponse`);
                assert.ok(d.why.length > 30);
            }
        });
    }
});

test('LE DERNIER INDICE MONTRE LA RÉPONSE DANS LE DESSIN — c\'est celui qui reste posé sous l\'énoncé', () => {
    for (const id of ['lin-image', 'lin-antecedent', 'aff-image', 'aff-equation', 'inter-axe', 'graph-image', 'graph-antecedent']) {
        pour(id, (it) => {
            const r = String(it.answer).replace('-', '−');
            assert.ok(it.schemas[2].includes(`>${r}<`), `${id} : « ${r} » n'est pas écrit dans le troisième dessin`);
        });
    }
});

/* ───────────────────── CHAQUE QUESTION, RECALCULÉE DEPUIS SON ÉNONCÉ ──── */

test('LINÉAIRE : image, coefficient, proportionnalité, antécédent — recalculés depuis l\'énoncé', () => {
    pour('lin-image', (it) => {
        const { a, b } = affineDe(it.prompt.text);
        assert.equal(b, 0, 'une fonction linéaire n\'a pas de « + b »');
        const x = n(it.prompt.text.match(/Calcule f\((−?\d+)\)/)[1]);
        assert.equal(Number(it.answer), a * x);
    });
    pour('lin-coef', (it) => {
        const m = it.prompt.text.match(/f\((\d+)\) = (−?\d+)/);
        assert.equal(Number(it.answer) * Number(m[1]), n(m[2]));
    });
    pour('lin-proportion', (it) => {
        const m = it.prompt.text.match(/f\((\d+)\) = (−?\d+)\.\nCalcule f\((\d+)\)/);
        assert.notEqual(m[1], m[3], 'on ne redemande pas l\'image qu\'on vient de donner');
        assert.equal(Number(it.answer) * Number(m[1]), n(m[2]) * Number(m[3]), 'les produits en croix');
    });
    pour('lin-antecedent', (it) => {
        const { a } = affineDe(it.prompt.text);
        const y = n(it.prompt.text.match(/a pour image (−?\d+)/)[1]);
        assert.equal(a * Number(it.answer), y);
    });
});

test('AFFINE : image, lecture de a et b, coefficient depuis deux images, équation', () => {
    pour('aff-image', (it) => {
        const { a, b } = affineDe(it.prompt.text);
        assert.notEqual(b, 0, 'sans « + b », ce serait une fonction linéaire');
        const x = n(it.prompt.text.match(/Calcule f\((−?\d+)\)/)[1]);
        assert.equal(Number(it.answer), a * x + b);
    });
    let lusA = 0, lusB = 0;
    pour('aff-lire', (it) => {
        const { a, b } = affineDe(it.prompt.text);
        assert.notEqual(a, b, 'a et b égaux : la question ne distinguerait plus rien');
        if (/coefficient directeur/.test(it.prompt.text)) { lusA++; assert.equal(Number(it.answer), a); }
        else { lusB++; assert.match(it.prompt.text, /ordonnée à l'origine/); assert.equal(Number(it.answer), b); }
        // L'AUTRE NOMBRE EST L'ERREUR ATTENDUE, et elle est nommée.
        assert.equal(Number(it.diagnostics[0].value), /coefficient directeur/.test(it.prompt.text) ? b : a);
    });
    assert.ok(lusA > 20 && lusB > 20, `les deux se demandent (a : ${lusA}, b : ${lusB})`);
    pour('aff-coef', (it) => {
        const m = it.prompt.text.match(/f\((\d+)\) = (−?\d+) et f\((\d+)\) = (−?\d+)/);
        const dx = Number(m[3]) - Number(m[1]);
        assert.ok(dx >= 2, 'à un seul pas d\'écart, il n\'y a plus de division à faire');
        assert.equal(Number(it.answer) * dx, n(m[4]) - n(m[2]));
    });
    pour('aff-equation', (it) => {
        const { a, b } = affineDe(it.prompt.text);
        const k = n(it.prompt.text.match(/f\(x\) = (−?\d+)\.$/m)[1]);
        assert.equal(a * Number(it.answer) + b, k);
        // LE DERNIER DESSIN EST L'ÉQUATION, et sa dernière ligne dit x.
        assert.match(it.schemas[2], /class="fd-equation"/);
        assert.match(it.schemas[2], /de chaque côté/);
    });
});

test('LIRE UN TABLEAU : le nombre demandé est écrit DANS LES DEUX LIGNES, et l\'erreur de sens est nommée', () => {
    pour('tab-image', (it) => {
        const [xs, ys] = it.prompt.tableau.lignes.map(l => l.slice(1).map(n));
        assert.equal(xs.length, 4, 'quatre colonnes : à cinq, la fiche repassait sur une seule colonne');
        const t = n(it.prompt.text.match(/l'image de (−?\d+)/)[1]);
        const i = xs.indexOf(t);
        assert.ok(i >= 0);
        assert.equal(Number(it.answer), ys[i]);
        // LE PIÈGE : t est aussi dans la ligne du bas, ailleurs.
        const j = ys.indexOf(t);
        assert.ok(j >= 0 && j !== i, `${t} n'est écrit qu'en haut : le tableau se lirait juste sans rien comprendre`);
        assert.equal(Number(it.diagnostics[0].value), xs[j], 'la lecture à l\'envers est reconnue');
        assert.equal(new Set(ys).size, 4, 'deux images égales : « l\'antécédent » ne serait plus unique');
        // L'ÉCRAN A UN VRAI TABLEAU, et l'indice allume la bonne colonne.
        assert.match(it.prompt.html, /<table class="fn-valeurs">/);
        assert.match(it.schemas[2], /opacity="\.22"/);
    });
    pour('tab-antecedent', (it) => {
        const [xs, ys] = it.prompt.tableau.lignes.map(l => l.slice(1).map(n));
        const v = n(it.prompt.text.match(/a pour image (−?\d+)/)[1]);
        const i = ys.indexOf(v);
        assert.equal(ys.lastIndexOf(v), i, 'une seule colonne porte cette image');
        assert.equal(Number(it.answer), xs[i]);
        const j = xs.indexOf(v);
        assert.ok(j >= 0 && j !== i, 'le nombre demandé est aussi un x du tableau');
        assert.equal(Number(it.diagnostics[0].value), ys[j]);
    });
});

test('LIRE UN GRAPHIQUE : la droite est dite en mots, et ce qu\'on y lit tombe sur un nœud', () => {
    const textes = new Set();
    pour('graph-image', (it) => {
        const { a, b } = droiteDe(it.prompt.text);
        const x = n(it.prompt.text.match(/l'image de (−?\d+)/)[1]);
        assert.equal(Number(it.answer), a * x + b);
        assert.notEqual(Number(it.answer), x, 'abscisse = ordonnée : lire à l\'envers donnerait la bonne réponse');
        textes.add(it.prompt.text);
        // À L'ÉCRAN, LA PHRASE EST COURTE : la figure est sous les yeux.
        assert.doesNotMatch(it.prompt.html, /passe par les points/);
        assert.match(it.prompt.html, /<div class="fd-figure"><svg class="fd-repere"/);
        // ET LE CHEMIN DU DOIGT EST EN POINTILLÉS, à partir du deuxième indice.
        assert.doesNotMatch(it.schemas[0], /stroke-dasharray/);
        assert.match(it.schemas[1], /stroke-dasharray="5 3"/);
    });
    assert.ok(textes.size > 40, `des graphiques différents ont des textes différents (${textes.size})`);
    pour('graph-antecedent', (it) => {
        const { a, b } = droiteDe(it.prompt.text);
        const y = n(it.prompt.text.match(/a pour image (−?\d+)/)[1]);
        assert.equal(a * Number(it.answer) + b, y);
    });
    pour('graph-b', (it) => assert.equal(Number(it.answer), droiteDe(it.prompt.text).b));
    pour('graph-a', (it) => {
        const { a } = droiteDe(it.prompt.text);
        assert.equal(Number(it.answer), a);
        // LA MARCHE EST DESSINÉE : « +1 », puis ce qu'on monte ou descend.
        assert.match(it.schemas[2], />\+1<\/text>/);
        assert.ok(it.schemas[2].includes(`>${a >= 0 ? '+' : '−'}${Math.abs(a)}</text>`));
    });
});

test('LE REPÈRE RESTE À PEU PRÈS CARRÉ, et montre toujours l\'origine', () => {
    for (const id of ['graph-b', 'graph-a', 'graph-image', 'graph-antecedent', 'graph-inter', 'inter-axe', 'aff-lire']) {
        pour(id, (it) => {
            for (const s of [it.prompt.html, ...it.schemas].filter(x => x.includes('fd-repere'))) {
                const [, L, H] = s.match(/class="fd-repere" viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
                // DIX CARREAUX DE HAUT POUR HUIT DE LARGE, au plus : au-delà, sur
                // un téléphone, un carreau tombe sous quinze pixels.
                assert.ok(L / H > 0.8 && L / H < 1.4, `${id} : un repère de ${L} × ${H} est une colonne`);
                assert.ok(L >= 188 && H >= 188, `${id} : moins de huit carreaux de côté`);
                assert.match(s, />0<\/text>/, 'pas d\'origine');
            }
        });
    }
});

test('DEUX DROITES : elles se coupent sur un nœud, franchement, et les deux fonctions y donnent la même image', () => {
    pour('inter-y', (it) => {
        const f = affineDe(it.prompt.text, 'f'), g = affineDe(it.prompt.text, 'g');
        const x = n(it.prompt.text.match(/d'abscisse (−?\d+)/)[1]);
        assert.equal(Number(it.answer), f.a * x + f.b);
        assert.equal(Number(it.answer), g.a * x + g.b, 'g n\'y passe pas');
    });
    pour('inter-x', (it) => {
        const f = affineDe(it.prompt.text, 'f'), g = affineDe(it.prompt.text, 'g');
        const x = Number(it.answer);
        assert.equal(f.a * x + f.b, g.a * x + g.b);
        // f A LE PLUS GRAND COEFFICIENT : les x rassemblés à gauche, il en
        // reste un nombre POSITIF — jamais « −x = −1 ».
        assert.ok(f.a > g.a, `${it.prompt.text}`);
        assert.doesNotMatch(it.schemas[1], />−\d*x<\/text><text[^>]*>=<\/text><text[^>]*>[^<]*<\/text>(?![\s\S]*de chaque côté)/);
        // FRANCHEMENT : vingt-trois degrés au moins.
        assert.ok(Math.abs(Math.atan(f.a) - Math.atan(g.a)) >= 0.4, `${f.a} et ${g.a} se frôlent`);
    });
    pour('graph-inter', (it) => {
        const lue = (re) => { const m = it.prompt.text.match(re); assert.ok(m, it.prompt.text); return { a: n(m[2]) - n(m[1]), b: n(m[1]) }; };
        const f = lue(/celle de f passe par \(0 ; (−?\d+)\) et \(1 ; (−?\d+)\)/);
        const g = lue(/celle de g par \(0 ; (−?\d+)\) et \(1 ; (−?\d+)\)/);
        assert.ok(it.prompt.text.length <= 160, `${it.prompt.text.length} caractères : le catalogue en accorde 160`);
        const x = (g.b - f.b) / (f.a - g.a);
        assert.ok(Number.isInteger(x), 'le point d\'intersection n\'est pas sur un nœud');
        const y = f.a * x + f.b;
        assert.notEqual(x, y);
        assert.equal(Number(it.answer), /abscisse/.test(it.prompt.text) ? x : y);
        // À L'ÉCRAN, UNE SEULE PHRASE : sur un téléphone, quatre lignes
        // d'énoncé poussaient « Valider » hors de l'écran.
        assert.equal((it.prompt.html.match(/<br>/g) || []).length, 0);
        // LES DEUX DROITES ONT LEUR LETTRE, pas seulement leur couleur.
        assert.match(it.prompt.html, />f<\/text>/);
        assert.match(it.prompt.html, />g<\/text>/);
    });
    pour('inter-axe', (it) => {
        const { a, b } = affineDe(it.prompt.text);
        assert.equal(a * Number(it.answer) + b, 0);
        assert.ok(Math.abs(a) >= 2, '« ÷ 1 de chaque côté » ne se dit pas');
    });
});

/* ────────────────────────────── LES DESSINS ───────────────────────────── */

test('LA MACHINE : des cases, l\'opération sur la flèche — et le retour, dessous, en pointillés', () => {
    const aller = machineSvg({ cases: ['4', '12', '?'], fleches: ['× 3', '+ 5'], cherche: [2] });
    assert.equal((aller.match(/<rect /g) || []).length, 3);
    assert.match(aller, />× 3<\/text>/);
    assert.match(aller, />\+ 5<\/text>/);
    assert.doesNotMatch(aller, /stroke-dasharray/);
    assert.match(aller, /viewBox="0 0 260 72"/);
    const retour = machineSvg({ cases: ['?', '6', '11'], fleches: ['× 3', '+ 5'], retour: ['÷ 3', '− 5'], cherche: [0] });
    assert.equal((retour.match(/stroke-dasharray="5 3"/g) || []).length, 2, 'une flèche de retour par opération');
    assert.match(retour, />÷ 3<\/text>/);
    assert.match(retour, /viewBox="0 0 260 118"/, 'la machine s\'agrandit pour le retour');
    // UN TEXTE VENU D'AILLEURS NE CASSE PAS LE DESSIN.
    assert.doesNotMatch(machineSvg({ cases: ['<b>'], fleches: [] }), /<b>/);
});

test('LE TABLEAU DESSINÉ : une colonne allumée, et la flèche dit le sens', () => {
    const bas = tableauSvg({ xs: [0, 1, 2, 3], ys: [5, -2, 7, 1], vu: 1, sens: 'image' });
    assert.match(bas, /opacity="\.22"/);
    assert.match(bas, />−2<\/text>/, 'le moins est typographique');
    const haut = tableauSvg({ xs: [0, 1, 2, 3], ys: [5, -2, 7, 1], vu: 1, sens: 'antecedent' });
    assert.notEqual(bas, haut, 'la flèche change de sens');
    assert.doesNotMatch(tableauSvg({ xs: [1, 2], ys: [3, 4] }), /opacity="\.22"/);
    const ecarts = tableauSvg({ xs: [1, 4], ys: [5, 14], ecarts: { rangs: [0, 1], haut: '+3', bas: '+9' } });
    assert.match(ecarts, />\+3<\/text>/);
    assert.match(ecarts, />\+9<\/text>/);
});

test('LE REPÈRE : la droite est coupée au cadre, la fenêtre a toujours l\'origine et huit carreaux', () => {
    assert.deepEqual(boutsDansLeCadre(2, 1, -3, 5, -2, 6), [{ x: -1.5, y: -2 }, { x: 2.5, y: 6 }]);
    assert.deepEqual(boutsDansLeCadre(0, 3, -3, 5, -2, 6), [{ x: -3, y: 3 }, { x: 5, y: 3 }]);
    assert.equal(boutsDansLeCadre(1, 50, -3, 5, -2, 6), null, 'une droite hors du cadre ne se trace pas');
    const f = fenetrePour([{ x: 4, y: 6 }]);
    assert.ok(f.xmin <= -1 && f.ymin <= -1 && f.xmax >= 5 && f.ymax >= 7);
    assert.ok(f.xmax - f.xmin >= 8 && f.ymax - f.ymin >= 8);
    const s = repereSvg({ ...f, droites: [{ a: 1, b: 2, nom: 'f' }], lectures: [{ x: 4, y: 6, sens: 'image' }] });
    assert.match(s, />f<\/text>/);
    assert.equal((s.match(/stroke-dasharray="5 3"/g) || []).length, 2, 'un chemin en deux traits : vers la droite, puis vers l\'axe');
    assert.match(s, /stroke="currentColor"/, 'les axes prennent la couleur du texte : la carte d\'indice a son fond');
});

test('L\'ÉQUATION : les « = » alignés, et entre deux lignes ce qu\'on fait AUX DEUX MEMBRES', () => {
    const s = equationSvg([
        { gauche: '2x + 3', droite: '11', note: '− 3 de chaque côté' },
        { gauche: '2x', droite: '8', note: '÷ 2 de chaque côté' },
        { gauche: 'x', droite: '4' }
    ]);
    assert.equal((s.match(/text-anchor="middle"[^>]*>=<\/text>/g) || []).length, 3);
    assert.equal((s.match(/de chaque côté/g) || []).length, 2, 'pas de note sous la dernière ligne');
    // LE « = » A DE L'AIR : collé, « 2x + 3=11 » se lit comme un seul mot.
    assert.match(s, /x="117" y="\d+" text-anchor="end"/);
    assert.match(s, /x="143" y="\d+" font-size/);
});

test('ecrireAffine : ni « 1x », ni « + −3 », ni « + 0 »', () => {
    assert.equal(ecrireAffine(1, 0), 'x');
    assert.equal(ecrireAffine(-1, 4), '−x + 4');
    assert.equal(ecrireAffine(3, -2), '3x − 2');
    assert.equal(ecrireAffine(-2, 0), '−2x');
});

/* ─────────────────────────── LA FEUILLE ET LE CATALOGUE ───────────────── */

test('SUR LA FEUILLE, UNE LECTURE DE GRAPHIQUE DEVIENT SA JUMELLE — la fiche ne sait pas poser un repère', () => {
    for (const m of MARCHES.filter(x => x.id.startsWith('graph-'))) {
        assert.ok(m.papier && !m.papier.startsWith('graph-'), `${m.id} n'a pas de jumelle pour la feuille`);
        for (let i = 0; i < 20; i++) {
            const it = tirer(m.id, i, { papier: true });
            assert.equal(it.meta.marche, m.papier);
            assert.doesNotMatch(it.prompt.papier, /graphique|Voici la droite/);
        }
    }
    // ET L'ÉCRAN, LUI, GARDE SA MARCHE.
    assert.equal(tirer('graph-image', 0).meta.marche, 'graph-image');
});

test('SOUS UN TABLEAU PLEIN, LE TRAIT DE RÉPONSE PASSE DESSOUS — il traversait la rangée des x', () => {
    const mesurer = (t, taille) => String(t).length * taille * 0.5;
    const it = tirer('tab-image', 3, { papier: true });
    const questions = Array.from({ length: 4 }, () => ({
        texte: it.prompt.papier, reponse: String(it.answer), tableau: it.prompt.tableau
    }));
    const mise = composerBlocs([{ titre: 'Lire', id: 'q', consigne: 'Lis.', questions, colonnes: 2, numeroter: true }],
        { orientation: 'portrait' }, mesurer);
    const q = mise.pages.flatMap(p => p.items.filter(i => i.type === 'q'));
    assert.equal(q.length, 4);
    for (const c of q) {
        assert.ok(c.tableau && c.rep, 'un tableau PLEIN garde sa ligne de réponse : on y lit, on répond dessous');
        assert.ok(c.rep.y > c.tableau.y + c.tableau.h, `le trait (${c.rep.y.toFixed(1)}) est dans le tableau (${c.tableau.y.toFixed(1)} à ${(c.tableau.y + c.tableau.h).toFixed(1)})`);
    }
    // ET DEUX COLONNES : le tableau à quatre colonnes tient dans une demi-page.
    assert.ok(new Set(q.map(c => Math.round(c.x))).size >= 2, 'la fiche est repassée sur une seule colonne');
    // UN TABLEAU À REMPLIR, LUI, N'A TOUJOURS PAS DE POINTILLÉS : il est la place pour répondre.
    const trou = composerBlocs([{ titre: 'T', id: 't', consigne: '', colonnes: 2, numeroter: true,
        questions: [{ texte: 'Complète.', reponse: '6', tableau: { lignes: [['x', '2', '3'], ['f(x)', '4', '']] } }] }],
        { orientation: 'portrait' }, mesurer);
    assert.equal(trou.pages[0].items.find(i => i.type === 'q').rep, null);
});

test('QUATRE EXERCICES AU CATALOGUE, chacun avec SA famille, son code dicté et ses compétences', () => {
    const attendus = {
        'alg-fonction-lineaire': ['L', 'FL'], 'alg-fonction-affine': ['A', 'FF'],
        'alg-fonction-lectures': ['T', 'FV'], 'alg-fonction-intersection': ['X', 'FX']
    };
    for (const [id, [famille, code]] of Object.entries(attendus)) {
        const exo = getExerciseById(id);
        assert.ok(exo, `${id} n'est pas au catalogue`);
        assert.equal(exo.generatorId, 'alg.fonctions-affines');
        assert.equal(exo.activityId, 'numpad');
        assert.deepEqual(exo.params.marches, marchesDeLaFamille(famille), `${id} ne coche pas sa famille`);
        assert.equal(CODES_EXERCICES[id], code);
        for (const s of exo.skills) assert.ok(SKILLS[s], `${id} cite ${s}, qui n'existe pas`);
        assert.ok(exo.instruction.length > 200, 'l\'explication d\'ouverture est écrite');
        // CHAQUE EXERCICE, TEL QU'IL EST AU CATALOGUE, REND SES MARCHES — toutes.
        const vues = new Set();
        for (let i = 0; i < 12; i++) {
            vues.add(G.generate(exo.params, { rng: makeRng(`${id}-${i}`), index: i, total: 12 }).meta.marche);
        }
        assert.deepEqual([...vues].sort(), [...exo.params.marches].sort(), `${id} : douze questions`);
    }
    for (const s of ['alg.fonction.lineaire', 'alg.fonction.affine', 'alg.fonction.intersection']) {
        assert.ok(SKILLS[s].lesson.length > 150);
        assert.match(lire('js/data/chapitres.js'), new RegExp(`'${s.replace(/\./g, '\\.')}'`), `${s} n'est accrochée à aucun chapitre`);
    }
});

test('À L\'ÉCRAN : l\'indice posé REMPLACE la figure, et une seule borne règle les deux', () => {
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /\.hint-schema--pose:has\(svg\.fd-repere\) ~ \.fd-figure,\s*\.hint-schema--pose:has\(svg\.fd-tableau\) ~ table\.fn-valeurs \{ display: none; \}/);
    // UNE SEULE VALEUR POUR LA FIGURE ET L'INDICE POSÉ : écrites à deux
    // endroits, elles s'étaient séparées, et le pavé ressortait de 29 px.
    assert.match(css, /\.fd-figure svg \{[^}]*max-height: var\(--fd-haut, 210px\);/);
    assert.match(css, /\.hint-schema--pose svg\.fd-repere \{ width: 100%;[^}]*max-height: var\(--fd-haut, 210px\); \}/);
    assert.match(css, /@media \(max-width: 600px\) \{\s*\.numpad-context \{ --fd-haut: 20vh; \}\s*\}/);
    // LA SESSION RECONNAÎT UNE QUESTION À SA CLEF : deux graphiques différents
    // ne sont pas la même question parce qu'ils portent la même phrase.
    const src = sansCommentaires(lire('js/core/generators/fonctionsAffines.js'));
    assert.match(src, /clef: `\$\{marche\}\|\$\{question\(o\.lignes\)\}`/);
});
