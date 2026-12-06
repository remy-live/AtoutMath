// LA SÉQUENCE LABOMEP DE RÉMY — 6 décembre : « On a ce genre d exercice la c
// est sur labomep », puis « oui pour les 3 » : le brouillon testé, reconnaître
// un carré remarquable, le bilan des identités avec un coefficient.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRng } from '../js/core/ids.js';
import * as fx from '../js/core/maths/formule.js';
import * as P from '../js/core/maths/polynome.js';
import { developpementGenerator as DEV, identitesGenerator as IDENT, BROUILLON } from '../js/core/generators/developpement.js';
import { factorisationGenerator as FAC, carreRemarquableGenerator as CARRE } from '../js/core/generators/factorisation.js';
import { sansCommentaires } from './helpers.mjs';

const tirer = (G, params, graine, index = 0, total = undefined) =>
    G.generate(params, { rng: makeRng(graine), index, ...(total ? { total } : {}) });
const enonceDe = (item) => item.prompt.text.split(': ').slice(1).join(': ');
const verdict = (texte) => P.verdictSurArbre(fx.analyser(texte.replace(/\s+/g, '')), fx);

test('l\'exemple de la photo : (x − 2)(−4x + 6) n\'est pas fini, −2(x − 2)(2x − 3) l\'est', () => {
    const depart = P.lireSaisie('(-4x+2)(x-2)+4(x-2)', fx);
    for (const t of ['(x-2)(-4x+6)', '-2(x-2)(2x-3)']) assert.ok(P.egaux(P.lireSaisie(t, fx), depart), t);
    assert.equal(verdict('(x−2)(−4x+6)').complet, false);
    assert.equal(verdict('−2(x−2)(2x−3)').complet, true);
});

test('les exercices d\'avant ne changent pas : onze marches pour développer, sept pour factoriser', () => {
    const vuesD = new Set(), vuesF = new Set();
    for (let i = 0; i < 44; i++) {
        vuesD.add(tirer(DEV, {}, `d${i}`, i, 44).meta.marche);
        vuesF.add(tirer(FAC, {}, `f${i}`, i, 44).meta.marche);
    }
    assert.deepEqual([...vuesD].map(Number).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    assert.deepEqual([...vuesF].map(Number).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7]);
    // ONZE ET SEPT CASES, TOUTES COCHÉES : le panneau de ces deux exercices
    // est celui d'hier. Le bilan et le carré ont leur générateur.
    const cases = (G) => G.params.find(p => p.id === 'marches');
    assert.equal(cases(DEV).marches.length, 11);
    assert.equal(cases(FAC).marches.length, 7);
    assert.deepEqual(cases(IDENT).default, ['10', '11', '12', '13']);
    assert.deepEqual(cases(CARRE).default, ['8', '9']);
    const vuesI = new Set(), vuesC = new Set();
    for (let i = 0; i < 16; i++) {
        vuesI.add(tirer(IDENT, {}, `i${i}`, i, 16).meta.marche);
        vuesC.add(tirer(CARRE, {}, `c${i}`, i, 16).meta.marche);
    }
    assert.deepEqual([...vuesI].sort(), ['10', '11', '12', '13']);
    assert.deepEqual([...vuesC].sort(), ['8', '9']);
    assert.equal(tirer(IDENT, {}, 'g').generatorId, 'lit.identites');
    assert.equal(tirer(CARRE, {}, 'g').generatorId, 'lit.carre-remarquable');
    // Et un parcours enregistré à l'ancienne — « barreau » — se relit toujours.
    assert.equal(tirer(FAC, { barreau: '3' }, 'vieux').meta.marche, '3');
});

test('le bilan : (ax ± b)² dans ses huit configurations, et la réponse est le développement', () => {
    const formes = new Set();
    for (let k = 0; k < 400; k++) {
        const item = tirer(IDENT, { marches: ['12'] }, `b${k}`);
        const e = enonceDe(item);
        const m = /^\((−?)(\d*x|\d+) ([+−]) (\d*x|\d+)\)²$/.exec(e);
        assert.ok(m, e);
        formes.add(`${m[1] ? 'moins' : 'plus'}|${m[2].includes('x') ? 'x devant' : 'nombre devant'}|${m[3]}`);
        const juste = item.choices.find(c => c.correct);
        const attendu = P.lireSaisie(e.replace('²', '^2'), fx);
        assert.ok(P.egaux(P.lireSaisie((juste.texte || juste.label).replace(/<[^>]+>/g, ''), fx) || attendu, attendu));
        assert.equal(item.verifieTexte(fx.texte(P.versArbre(attendu, fx))).juste, true);
        // Le coefficient de x n'est jamais 1 : c'est ce que le bilan ajoute.
        assert.ok(Math.abs(P.coefficients(attendu)[2]) >= 4, e);
    }
    assert.equal(formes.size, 8, [...formes].join(' · '));
    for (let k = 0; k < 100; k++) {
        const e = enonceDe(tirer(IDENT, { marches: ['13'] }, `c${k}`));
        const p = P.coefficients(P.lireSaisie(e, fx));
        assert.equal(p[1] || 0, 0, `${e} : le terme en x doit s'annuler`);
        assert.ok(p[0] < 0 && p[2] >= 4, e);
    }
});

test('reconnaître un carré remarquable : le juge accepte (a ± b)², refuse le signe contraire et l\'énoncé recopié', () => {
    for (const marche of ['8', '9']) {
        const signes = new Set();
        for (let k = 0; k < 200; k++) {
            const item = tirer(CARRE, { marches: [marche] }, `k${marche}${k}`);
            const e = enonceDe(item);
            const rep = item.reponsePapier;
            const m = /^\((\d*)x ([+−]) (\d+)\)²$/.exec(rep);
            assert.ok(m, rep);
            signes.add(m[2]);
            assert.equal(marche === '8' ? m[1] === '' : Number(m[1]) >= 2, true, rep);
            assert.ok(P.egaux(P.lireSaisie(rep, fx), P.lireSaisie(e, fx)), `${e} ≠ ${rep}`);
            assert.equal(item.verifieTexte(rep).juste, true);
            assert.equal(item.verifieTexte(rep.replace(/[+−]/, s => (s === '+' ? '−' : '+'))).juste, false);
            assert.equal(item.verifieTexte(e).juste, false, 'recopier l\'énoncé n\'est pas factoriser');
            // Écrit en produit de deux parenthèses, c'est la même réponse.
            const nu = rep.replace('²', '');
            assert.equal(item.verifieTexte(nu + nu).juste, true);
            assert.equal(item.skillId, 'lit.factoriser.identite');
            assert.match(item.hints[0], /double produit/);
            assert.equal(new Set(item.choices.map(c => c.texte || c.label)).size, 4);
        }
        assert.equal(signes.size, 2);
    }
});

test('le brouillon : un réglage, six essais, deux validations, et un test qui ne dit que « égal »', () => {
    assert.deepEqual(BROUILLON, { essais: 6, validations: 2 });
    for (const G of [DEV, FAC, IDENT, CARRE]) {
        for (let k = 0; k < 60; k++) {
            const libre = tirer(G, { etapes: 'libre' }, `l${k}`, k, 60);
            assert.deepEqual(libre.meta.brouillon, BROUILLON);
            assert.equal(libre.meta.saisieSeule, true);
            assert.equal(libre.meta.parentheses, true);
            assert.ok(!libre.meta.etapes, 'le brouillon ne donne pas la forme des lignes');
            const e = enonceDe(libre);
            assert.equal(libre.testeTexte(e), true, e);
            assert.equal(libre.testeTexte(`${e} + 1`), false);
            assert.equal(libre.testeTexte('(x +'), null);
            // UNE LIGNE ÉGALE N'EST PAS LA RÉPONSE : l'énoncé recopié se teste
            // « égal » et ne se valide pas.
            assert.equal(libre.verifieTexte(e).juste, false, e);
        }
        assert.equal(tirer(G, {}, 'sans').meta.brouillon, undefined);
        assert.equal(tirer(G, { etapes: 'oui' }, 'pas').meta.brouillon, undefined);
        assert.ok(G.params.find(p => p.id === 'etapes').options.some(o => o.value === 'libre'));
    }
});

test('l\'écran du brouillon : Entrée teste, l\'illisible et la redite ne coûtent rien, la dernière validation soumet', () => {
    const SRC = sansCommentaires(readFileSync(new URL('../js/core/activities/litteralSaisie.js', import.meta.url), 'utf8'));
    const corps = (nom) => {
        const i = SRC.indexOf(`const ${nom} = () => {`);
        assert.ok(i > 0, `${nom} introuvable`);
        return SRC.slice(i, SRC.indexOf('\n        };', i));
    };
    assert.match(SRC, /if \(e\.key === 'Enter'\) \{ \(brouillon \? testerLaLigne : valider\)\(\)/);
    const tester = corps('testerLaLigne');
    assert.ok(tester.indexOf('if (v === null)') < tester.indexOf('brouillon.essais -= 1'), 'illisible : avant de compter');
    assert.match(tester, /if \(!deja\) \{\s*brouillon\.essais -= 1;/);
    assert.doesNotMatch(tester, /session\.submit/);
    const rendre = corps('rendreLeBrouillon');
    assert.match(rendre, /if \(juste \|\| brouillon\.validations <= 1\) return true;/);
    assert.doesNotMatch(rendre, /session\.submit/);
    assert.match(SRC, /if \(brouillon && !rendreLeBrouillon\(\)\) return;/);
    // La démonstration montre la réponse, pas un brouillon.
    assert.match(SRC, /const brouillon = \(!session\.isDemo && m\.brouillon/);
});

test('développer : l\'énoncé recopié n\'est pas un développement, et la ligne demandée passe d\'abord', () => {
    // TROUVÉS EN MESURANT (tools/sondePasAPas.mjs) : « (x + 6)(x + 6) » tapé
    // pour (x + 6)² était compté juste ; et la première ligne du pas à pas,
    // « x×x + x×7 + 4×x + 4×7 », était refusée comme « inachevée » sans issue.
    for (const marche of ['1', '4', '6', '9', '10', '11', '12', '13']) {
        for (let k = 0; k < 40; k++) {
            const item = tirer(Number(marche) > 11 ? IDENT : DEV, { marches: [marche], etapes: 'oui' }, `r${marche}${k}`);
            const v = item.verifieTexte(enonceDe(item));
            assert.equal(v.juste, false, enonceDe(item));
            assert.equal(v.inacheve, true, 'égal, donc « pas fini » — pas « faux »');
            assert.match(v.pourquoi, /parenthèse/);
        }
    }
    // Un nombre négatif entre parenthèses n'est pas une somme à ouvrir.
    const item = tirer(DEV, { marches: ['6'] }, 'neg');
    const dev = fx.texte(P.versArbre(P.lireSaisie(enonceDe(item), fx), fx));
    assert.equal(item.verifieTexte(dev).juste, true);
    const SRC = sansCommentaires(readFileSync(new URL('../js/core/activities/litteralSaisie.js', import.meta.url), 'utf8'));
    assert.match(SRC, /const vLigne = jugerEtape\(laLigne, saisie\);/);
    assert.match(SRC, /if \(!ligneJuste && presque && typeof presque === 'object' && presque\.inacheve\)/);
});

test('les quatre cartes du catalogue', () => {
    const num = readFileSync(new URL('../js/data/numeration.js', import.meta.url), 'utf8');
    const sec = readFileSync(new URL('../js/data/seconde.js', import.meta.url), 'utf8');
    assert.match(num, /id: 'dev-bilan'[\s\S]{0,400}generatorId: 'lit\.identites'/);
    assert.match(num, /id: 'dev-brouillon'[\s\S]{0,400}etapes: 'libre'/);
    assert.match(sec, /id: 'fac-carre'[\s\S]{0,400}generatorId: 'lit\.carre-remarquable'/);
    assert.match(sec, /id: 'fac-brouillon'[\s\S]{0,400}etapes: 'libre'/);
});
