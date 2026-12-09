// LES DERNIERS MENUS « TOUT, OU UN SEUL » DEVENUS DES CASES (remarque 145).
//
// Rémy : « je peux avoir envie de faire la marche 4 et 6 ». Ce que les jeux
// montrent à l'écran est mesuré dans tools/casesDernierGroupe.mjs ; ici, les
// noyaux : une liste cochée est honorée, et un ANCIEN réglage — un mot seul —
// donne exactement ce qu'il donnait, au tirage près. Un parcours enregistré ne
// doit pas changer de questions parce qu'on a ajouté des cases.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { tirerDesPaires, famillesDesPaires } from '../js/core/pairesPuissances.js';
import { tirerQuestion } from '../js/core/solides.js';
import { famillesDe } from '../js/core/problemes.js';
import { tirerPointAPoint } from '../js/core/pointAPoint.js';
import { faitsDesTables } from '../js/games/arcadeLabBanques.js';
import { chapitresCoches, themesCoches, verrousPrisma } from '../js/games/prismaRegles.js';
import { createHash } from 'node:crypto';

// LES EMPREINTES DU CODE D'AVANT LES CASES — relevées le 9 décembre sur le
// commit 23dabb5, par `git show` des trois noyaux et le même tirage (graine
// « g1 »). Comparer le nouveau code à LUI-MÊME ne voyait rien : retirer le
// garde-fou d'un tirage au sort de plus laissait l'épreuve verte (mesuré par
// tools/epreuveTombe.mjs). Un parcours enregistré doit poser les MÊMES
// questions qu'avant : c'est ce que ces empreintes gardent.
const AVANT = {
    'paires:puissances': '55f8e9078037', 'paires:scientifique': '64df1729918f',
    'paires:prefixes': 'e45c871d54ef', 'paires:mots': '8676e588f414', 'paires:melange': 'dc222b879b96',
    // Les solides : CINQ questions de suite avec le même tirage — une pioche de
    // trop en fin de question ne change pas celle-ci, mais toutes les suivantes.
    'solides:faces': '5792818e9915', 'solides:sommets': '5dccaff669c3', 'solides:tous': '9040d36f9ca1',
    'points:doubles': '98e70b1c1a11', 'points:melange': 'aa9748f555bc', 'points:tables': '00e38ead73eb'
};
const empreinte = (x) => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 12);

test('UN ANCIEN RÉGLAGE POSE LES MÊMES QUESTIONS QU\'AVANT LES CASES — mot seul ou liste d\'un seul', () => {
    for (const f of ['puissances', 'scientifique', 'prefixes', 'mots', 'melange']) {
        assert.equal(empreinte(tirerDesPaires({ famille: f }, makeRng('g1'))), AVANT[`paires:${f}`], `paires « ${f} »`);
        if (f !== 'melange') assert.equal(empreinte(tirerDesPaires({ famille: [f] }, makeRng('g1'))), AVANT[`paires:${f}`], `paires [${f}]`);
    }
    assert.equal(empreinte(tirerDesPaires({ famille: ['puissances', 'scientifique', 'prefixes', 'mots'] }, makeRng('g1'))),
        AVANT['paires:melange'], 'les quatre cochées = « de tout »');
    const suite = (aspect) => { const r = makeRng('g1'); return Array.from({ length: 5 }, () => tirerQuestion(r, { aspect })); };
    for (const a of ['faces', 'sommets', 'tous']) assert.equal(empreinte(suite(a)), AVANT[`solides:${a}`], `solides « ${a} »`);
    assert.equal(empreinte(suite(['faces'])), AVANT['solides:faces'], 'solides [faces]');
    for (const f of ['doubles', 'melange', 'tables']) {
        assert.equal(empreinte(tirerPointAPoint({ rng: makeRng('g1'), famille: f })), AVANT[`points:${f}`], `points « ${f} »`);
        assert.equal(empreinte(tirerPointAPoint({ rng: makeRng('g1'), famille: [f] })), AVANT[`points:${f}`], `points [${f}]`);
    }
});

const memes = (f) => {
    // Le même tirage, avec la même graine : deux appels identiques.
    const a = JSON.stringify(f(makeRng('g1'))), b = JSON.stringify(f(makeRng('g1')));
    assert.equal(a, b);
    return a;
};

test('Puissances à relier : un mot seul donne les mêmes cartes, une liste fait l\'union', () => {
    // Une famille cochée seule = l'ancien menu sur cette famille, carte pour carte.
    for (const f of ['puissances', 'scientifique', 'prefixes', 'mots', 'melange']) {
        assert.equal(memes(r => tirerDesPaires({ famille: [f] }, r)), memes(r => tirerDesPaires({ famille: f }, r)), f);
    }
    // Les quatre cochées = « de tout ».
    assert.equal(memes(r => tirerDesPaires({ famille: ['puissances', 'scientifique', 'prefixes', 'mots'] }, r)),
        memes(r => tirerDesPaires({ famille: 'melange' }, r)));
    assert.deepEqual([...famillesDesPaires(['scientifique', 'mots'])].sort(), ['mots', 'scientifique']);
    assert.deepEqual([...famillesDesPaires([])], ['puissances']);
    // PRÉFIXES ET MOTS NE COHABITENT JAMAIS dans un jeu de cartes.
    for (let i = 0; i < 40; i++) {
        // PAR LA CLÉ, PAS PAR LE TEXTE : `x…` un préfixe, `m…` un mot. Le
        // texte trompe — en JavaScript, `\b` voit une frontière avant « è »,
        // et « un millième » passait pour le préfixe « milli ».
        const cartes = tirerDesPaires({ famille: ['prefixes', 'mots'], combien: 8 }, makeRng(`pm${i}`));
        const cles = cartes.map(c => c.cle);
        assert.ok(!(cles.some(k => k.startsWith('x')) && cles.some(k => k.startsWith('m'))),
            `tirage ${i} : préfixes ET mots — ${cles.join(' ')}`);
    }
    // ET COCHÉS ENSEMBLE, ILS ALTERNENT : les deux familles se voient.
    const sortes = new Set();
    for (let i = 0; i < 40; i++) {
        for (const c of tirerDesPaires({ famille: ['prefixes', 'mots'], combien: 8 }, makeRng(`alt${i}`))) sortes.add(c.cle[0]);
    }
    assert.ok(sortes.has('x') && sortes.has('m'), `une seule des deux familles sort : ${[...sortes].join(', ')}`);
});

test('Solides : ce qu\'on compte, une liste ou un mot', () => {
    const vus = new Set();
    for (let i = 0; i < 60; i++) vus.add(tirerQuestion(makeRng(`s${i}`), { aspect: ['sommets', 'aretes'] }).aspect);
    assert.deepEqual([...vus].sort(), ['aretes', 'sommets'], 'les faces sortent, ou une catégorie cochée manque');
    // Un mot seul : la même question qu'avant les cases.
    assert.equal(memes(r => tirerQuestion(r, { aspect: ['faces'] })), memes(r => tirerQuestion(r, { aspect: 'faces' })));
    assert.equal(memes(r => tirerQuestion(r, { aspect: [] })), memes(r => tirerQuestion(r, { aspect: 'tous' })));
});

test('Problèmes : les niveaux cochés font l\'union de leurs familles', () => {
    const cm2 = famillesDe('CM2'), cinq = famillesDe('5ème');
    assert.deepEqual(famillesDe(['CM2']), cm2);
    const les2 = famillesDe(['CM2', '5ème']);
    for (const f of [...cm2, ...cinq]) assert.ok(les2.includes(f), f);
    assert.ok(les2.length < famillesDe(null).length || famillesDe('6ème').every(f => les2.includes(f)));
    assert.deepEqual(famillesDe([]), famillesDe(null));
});

test('Point à point : chaque point tire sa famille parmi les cochées ; une seule, rien ne change', () => {
    assert.equal(memes(r => tirerPointAPoint({ rng: r, famille: ['doubles'] })),
        memes(r => tirerPointAPoint({ rng: r, famille: 'doubles' })));
    const ex = tirerPointAPoint({ rng: makeRng('pp'), dessin: 'cle', famille: ['addition', 'soustraction'] });
    assert.ok(ex.points.every(p => /[+−]/.test(p.texte)), ex.points.map(p => p.texte).join(' ; '));
    assert.ok(ex.points.some(p => p.texte.includes('+')) && ex.points.some(p => p.texte.includes('−')));
});

test('Bubble Math : la 7 et la 8, en entier ; les anciens paquets inchangés', () => {
    const faits = faitsDesTables([7, 8]);
    assert.ok(faits.length === 16 && faits.every(f => /^[78]×/.test(f.expr)), faits.map(f => f.expr).join(' '));
    assert.equal(faitsDesTables('hard').length, 32);
    assert.ok(faitsDesTables('easy').every(f => Number(f.expr.split('×')[1]) <= 6));
});

test('PRISMA : chapitres et thèmes cochés, et les verrous qui suivent', () => {
    assert.deepEqual(chapitresCoches(['3', '5']), ['3', '5']);
    assert.equal(chapitresCoches(['1', '2', '3', '4', '5', '6', '7']), null, 'tout coché, c\'est « tous »');
    assert.deepEqual(chapitresCoches('3'), ['3'], 'l\'ancien menu se relit');
    assert.equal(chapitresCoches('all'), null);
    assert.equal(themesCoches(['div', 'dec', 'frac']), null);
    const v = verrousPrisma({ depart: 'campagne', chapitre: ['3', '5'] });
    assert.match(v, /\.chap-filter-btn:not\(\[data-chap="3"\]\):not\(\[data-chap="5"\]\)/);
    // L'ancien verrou d'un seul chapitre s'écrit comme avant.
    assert.match(verrousPrisma({ depart: 'campagne', chapitre: '3' }), /\.chap-filter-btn:not\(\[data-chap="3"\]\) \{/);
    assert.match(verrousPrisma({ depart: 'infini', theme: ['div', 'dec', 'frac'] }), /\.endless-theme-btn:not\(\[data-theme="all"\]\)/);
});
