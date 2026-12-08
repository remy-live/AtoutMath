// MICRO-DÉFIS — les deux banques de questions, tirées des centaines de fois.
//
// Rémy, 8 décembre (remarques 113 à 115) : « 3 jeux que j'aimerai
// intégrer ». Les défauts de sa page ont été trouvés en LISANT ; cette
// épreuve les trouve en TIRANT, et elle trouvera les suivants :
//
//   · la manche « priorités » impossible une fois sur cinq (la bonne réponse
//     coupée de la liste) ;
//   · 2³ et √64 à ranger alors qu'ils valent tous deux 8 ;
//   · des propositions en double (périmètre et aire d'un carré de côté 4 ;
//     3-4-5 qui proposait 7 et 5 deux fois) ;
//   · « complète à 0 » depuis 0 ;
//   · la géométrie hors programme de la classe.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    MentalBank, GeoBank, MentalBankBrute, poserAlea, vraiMoins, epreuvePourLeNiveau, COMPETENCE_DES_EPREUVES
} from '../js/games/microDefisBanques.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const NIVEAUX = ['6', '5', '4', '3'];
const DIFFS = [1, 2, 3];

/** Un hasard à graine (mulberry32) : la même graine rejoue le même tirage. */
function graine(n) {
    let a = n >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Tire `f` N fois sous une graine, et rend toutes les réponses. */
function tirer(f, N = 300, g = 1) {
    poserAlea(graine(g));
    const out = [];
    for (let i = 0; i < N; i++) out.push(f());
    poserAlea(null);
    return out;
}

const AVEC_OPTIONS = ['getAngleNature', 'getPerimeter', 'getArea', 'getMissingAngle', 'getPythagorasOrConv',
    'getCentralSymmetry', 'getThalesScale', 'getQuadrilateralProps'];

test('QUATRE PROPOSITIONS DISTINCTES, DONT LA BONNE — en géométrie, partout', () => {
    for (const nom of [...AVEC_OPTIONS, 'getSymmetryAxes', 'getCodedFigure', 'getSolid3D']) {
        for (const g of NIVEAUX) {
            for (const d of DIFFS) {
                const appel = nom === 'getSymmetryAxes' || nom === 'getCodedFigure' ? () => GeoBank[nom](d)
                    : nom === 'getSolid3D' ? () => GeoBank[nom](d, g) : () => GeoBank[nom](g, d);
                for (const r of tirer(appel, 120, g.charCodeAt(0) * 7 + d)) {
                    const o = r.options;
                    assert.equal(new Set(o).size, o.length, `${nom} ${g}e/${d} : en double — ${o.join(' | ')}`);
                    assert.ok(o.includes(r.ans), `${nom} ${g}e/${d} : la bonne réponse manque — ${r.ans} / ${o.join(' | ')}`);
                    assert.equal(o.length, 4, `${nom} ${g}e/${d} : ${o.length} propositions — ${o.join(' | ')}`);
                }
            }
        }
    }
});

test('LES PRIORITÉS NE SONT PLUS IMPOSSIBLES UNE MANCHE SUR CINQ', () => {
    // La page tirait la bonne réponse avec quatre leurres, puis coupait à
    // quatre : une fois sur cinq, elle n'y était plus.
    //
    // ON LIT LA BANQUE BRUTE, AVANT LE FILTRE COMMUN : le filtre répare lui
    // aussi ce défaut — mesuré, l'ancienne liste remise passait au vert à
    // travers lui. C'est la correction À LA SOURCE que cette épreuve garde.
    for (const g of NIVEAUX) {
        for (const d of DIFFS) {
            for (const r of tirer(() => MentalBankBrute.getPriority(g, d), 400, 11 + d)) {
                assert.ok(r.pool.includes(r.ans), `${g}e/${d} : ${r.expr} — ${r.ans} absent de ${r.pool}`);
                assert.equal(new Set(r.pool.map(r.fmt)).size, 4, `${g}e/${d} : ${r.pool}`);
            }
        }
    }
});

test('QUATRE NOMBRES DISTINCTS, DONT LA BONNE — en calcul mental, partout', () => {
    for (const nom of ['getQuickCalc', 'getComplement', 'getDoubleHalf', 'getPriority', 'getProportionality', 'getEquation']) {
        for (const g of NIVEAUX) {
            for (const d of DIFFS) {
                for (const r of tirer(() => MentalBank[nom](g, d), 150, 3 * d + g.charCodeAt(0))) {
                    const labels = r.pool.map(r.fmt);
                    assert.equal(new Set(labels).size, 4, `${nom} ${g}e/${d} : ${labels.join(' | ')}`);
                    assert.ok(r.pool.includes(r.ans), `${nom} ${g}e/${d} : ${r.ans} absent`);
                    // NI « -0 » NI « −0 » : un zéro n'a pas de signe.
                    assert.ok(!labels.some(l => /^[−-]0(?![,.\d])/.test(vraiMoins(l))), `${nom} : ${labels.join(' | ')}`);
                }
            }
        }
    }
});

test('« COMPLÈTE À 0 » NE PART JAMAIS DE 0', () => {
    // `!== 0` ET NON `notEqual` : la réponse de « 0 + (?) = 0 » vaut −0, et
    // l'égalité stricte de `node:assert` distingue −0 de 0 — mesuré, l'ancien
    // tirage passait au vert à travers elle.
    for (const r of tirer(() => MentalBank.getComplement('5', 3), 500, 5)) {
        assert.ok(r.ans !== 0, r.expr);
    }
});

test('ON NE RANGE PAS DEUX VALEURS ÉGALES — 2³ et √64 valent tous deux 8', () => {
    for (const g of NIVEAUX) {
        for (const items of tirer(() => MentalBank.getComparisonSet(g, 2), 400, 17)) {
            const vals = items.map(i => i.val);
            assert.equal(new Set(vals).size, vals.length, `${g}e : ${items.map(i => `${i.label}=${i.val}`).join(', ')}`);
            assert.equal(items.length, 4);
        }
    }
    // ET PLUS DE VALEUR TRUQUÉE : 2³ vaut 8.
    assert.doesNotMatch(lire('js/games/microDefisBanques.js'), /val: 8\.01/);
});

test('L\'INTRUS ET LES PAIRES : pas deux fois le même texte', () => {
    for (const g of NIVEAUX) {
        for (const r of tirer(() => MentalBank.getIntruder(g), 200, 23)) {
            const t = r.items.map(i => i.label);
            assert.equal(new Set(t).size, 4, t.join(' | '));
            assert.equal(r.items.filter(i => i.isIntruder).length, 1);
        }
        for (const p of tirer(() => MentalBank.getPairs(g), 50, 29)) {
            assert.equal(new Set(p.map(x => x.l)).size, 3);
            assert.equal(new Set(p.map(x => x.r)).size, 3);
        }
    }
});

test('LA GÉOMÉTRIE SUIT LE PROGRAMME DE LA CLASSE', () => {
    // LES SOLIDES : le cube en 6e, le prisme en 5e, la pyramide en 4e.
    const vus6 = new Set(tirer(() => GeoBank.getSolid3D(3, '6'), 200, 31).map(r => r.prompt.replace(/^.*\((.*)\)$/, '$1')));
    assert.deepEqual([...vus6], ['Cube'], `6e : ${[...vus6]}`);
    const vus5 = new Set(tirer(() => GeoBank.getSolid3D(3, '5'), 300, 37).map(r => r.prompt.replace(/^.*\((.*)\)$/, '$1')));
    assert.ok(!vus5.has('Pyramide à base carrée') && !vus5.has('Tétraèdre') && vus5.has('Prisme triangulaire'), [...vus5].join(', '));
    // L'ANGLE MANQUANT D'UN TRIANGLE ET L'AIRE DU DISQUE SONT DE 5e.
    for (const r of tirer(() => GeoBank.getMissingAngle('6', 3), 200, 41)) {
        assert.doesNotMatch(r.prompt, /triangle/i, r.prompt);
    }
    for (const r of tirer(() => GeoBank.getArea('6', 3), 200, 43)) {
        assert.doesNotMatch(r.prompt, /disque/i, r.prompt);
    }
    // LES DIAGONALES DES QUADRILATÈRES SONT DE 5e.
    assert.equal(epreuvePourLeNiveau('geo_quad_props', '6'), false);
    assert.equal(epreuvePourLeNiveau('geo_quad_props', '5'), true);
    assert.equal(epreuvePourLeNiveau('calc_flash', '6'), true);
});

test('LES CODAGES DEMANDENT LE NOM LE PLUS PRÉCIS', () => {
    // « Quel est ce quadrilatère ? » admettait deux bonnes réponses : un
    // losange codé est aussi un parallélogramme.
    for (const r of tirer(() => GeoBank.getCodedFigure(2), 100, 47)) {
        if (/4 côtés égaux|4 angles droits/.test(r.prompt)) assert.match(r.prompt, /LE PLUS PRÉCIS/, r.prompt);
    }
});

test('LE VRAI SIGNE MOINS, ET PAS LE TRAIT D\'UNION', () => {
    assert.equal(vraiMoins('-3²'), '−3²');
    assert.equal(vraiMoins('(-2)³'), '(−2)³');
    assert.equal(vraiMoins('x²-4x+4'), 'x²−4x+4');
    assert.equal(vraiMoins('3 - 7'), '3 − 7');
    assert.equal(vraiMoins("CHASSE L'INTRUS (pas égal à -4) !"), "CHASSE L'INTRUS (pas égal à −4) !");
    assert.equal(vraiMoins('peut-être'), 'peut-être', 'un mot composé ne bouge pas');
    // ET LA PARENTHÈSE N'ENTOURE PLUS UN POSITIF.
    for (const r of tirer(() => MentalBank.getTrueFalse('5', 2), 300, 53)) {
        assert.doesNotMatch(r.statement, /\(\d/, r.statement);
    }
});

test('CHAQUE ÉPREUVE DU JEU A SA COMPÉTENCE, ET « TOUCHE LE SOMMET » EST PARTIE', async () => {
    const MOTEUR = sansCommentaires(lire('js/games/microDefisMoteur.js'));
    const ids = [...MOTEUR.matchAll(/^\s+id: '([a-z0-9_]+)', category:/gm)].map(m => m[1]);
    assert.equal(ids.length, 24, ids.join(', '));
    assert.ok(!ids.includes('geo_click_vertex'), 'accord du 8 décembre : « Touche le sommet » s\'en va');
    const { SKILLS } = await import('../js/data/skills.js').catch(() => ({}));
    for (const id of ids) {
        assert.ok(COMPETENCE_DES_EPREUVES[id], `${id} n'a pas de compétence`);
    }
    void SKILLS;
});

test('LE JEU S\'ARRÊTE EN ENTIER, ET N\'ÉCRIT RIEN AU CARNET', () => {
    const M = sansCommentaires(lire('js/games/microDefisMoteur.js'));
    // La boucle, les écouteurs, la musique.
    assert.match(M, /if \(idBoucle\) cancelAnimationFrame\(idBoucle\);/);
    assert.match(M, /for \(const \[cible, type, f, o\] of ecouteurs\) cible\.removeEventListener\(type, f, o\);/);
    assert.match(M, /audio\.stopMusic\(\);/);
    assert.doesNotMatch(M, /window\.addEventListener\('resize'/);
    // LE STOCKAGE PASSE PAR `lire` ET `ecrire`, qui se taisent quand il est
    // refusé : ce sont les deux seuls endroits qui y touchent.
    assert.equal((M.match(/localStorage\./g) || []).length, 2, 'localStorage hors de lire / ecrire');
    assert.doesNotMatch(M, /document\.body/);
    // LE TEMPS MAJORÉ allonge la mèche, et « sans chrono » l'éteint.
    assert.match(M, /gameState\.durationMs = 5500 \* coefTemps;/);
    assert.match(M, /remaining <= 0 && Number\.isFinite\(coefTemps\)/);
    // CE QUI S'AFFICHE PASSE PAR `montrer` : fractions en colonnes, vrai moins.
    assert.match(M, /<span>\$\{montrer\(opt\.html\)\}<\/span>/);
    // Le pont ne remonte que les manches gagnées, sans carnet.
    const P = sansCommentaires(lire('js/games/microDefis.js'));
    assert.match(P, /this\.onCorrectAnswer\(null, COMPETENCE_DES_EPREUVES\[id\] \|\| null,/);
    assert.doesNotMatch(P, /onWrongAnswer|ajouterAuCarnet|recordError/);
});
