// LE MOT SECRET — cinquante pages, et chacune se résout.
//
// RÉMY, 24 décembre, à partir de sa propre page (labyrinthes, table de
// Pythagore, bibliothèque) : « tu m'en fais 50 différentes qui peuvent se
// résoudre en plusieurs étapes », puis « je veux bien que tu intègres les jeux
// […] sous la forme d'exercice pour que je puisse l'inclure dans un parcours ».
//
// CE QUE CES ÉPREUVES GARDENT D'ABORD : aucune page sans solution, aucune page
// à deux solutions. Un exercice faux dans un questionnaire se voit ; dans une
// énigme à trois étapes, l'élève croit que c'est lui.

import './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, fabriquer, disposer, consignes, solution, nettoyerMot, lire } from '../js/core/motSecret/pages.js';
import { DEBUTS } from '../js/core/motSecret/debuts.js';
import { MILIEUX } from '../js/core/motSecret/milieux.js';
import { FINS } from '../js/core/motSecret/fins.js';
import { DESSINS } from '../js/core/motSecret/dessins.js';
import { resoudre } from './motSecretSolveur.mjs';
import { readFileSync } from 'node:fs';
import { suiteDePages } from '../js/games/motSecret.js';
import { etatPourLeServeur, graineDeLEleve } from '../js/ui/motSecretDeClasseUI.js';
import { rangerLaClasse } from '../js/ui/motSecretProjeteUI.js';
import { alleger, chemin, touche } from '../js/games/motSecretEncre.js';
import { suiviEnCourse, direLeResultat } from '../js/core/suiviDuJeu.js';

test('LES CINQUANTE PAGES SE RÉSOLVENT, douze tirages chacune, par un programme qui ne voit que le dessin', () => {
    const rates = [];
    for (const p of PAGES) {
        for (let g = 0; g < 12; g++) {
            const P = fabriquer(p.n, 'epreuve' + g);
            if (!P) { rates.push(`${p.n} : pas de tirage`); continue; }
            let m; try { m = resoudre(P); } catch (e) { m = e.message; }
            if (m !== p.mot) rates.push(`${p.n} ${p.titre} (${p.D}/${p.M}/${p.F}) : ${m}`);
        }
    }
    assert.deepEqual(rates, []);
});

test('L\'ÉPREUVE SAIT VOIR UNE PAGE FAUSSE : une étape prise à un autre tirage ne donne plus le mot', () => {
    let vues = 0, total = 0;
    for (const p of PAGES) {
        const A = fabriquer(p.n, 'a'), B = fabriquer(p.n, 'b');
        for (const quoi of ['vd', 'vm']) {
            total++;
            let m; try { m = resoudre({ ...A, [quoi]: B[quoi] }); } catch (e) { m = '!'; }
            if (m !== p.mot) vues++;
        }
    }
    assert.equal(vues, total);
});

test('LA MÊME GRAINE REDONNE LA MÊME PAGE, une autre en donne une autre', () => {
    for (const n of [1, 14, 33, 50]) {
        const a = JSON.stringify(fabriquer(n, 'x1')), b = JSON.stringify(fabriquer(n, 'x1')), c = JSON.stringify(fabriquer(n, 'x2'));
        assert.equal(a, b, 'sans cela, une page quittée ne se reprend pas');
        assert.notEqual(a, c, 'sans cela, deux voisins ont les mêmes nombres');
    }
});

test('LE MOT DU PROFESSEUR SE CACHE DANS PRESQUE TOUTES LES PAGES, et la page reste juste', () => {
    assert.equal(nettoyerMot('élève'), 'ELEVE');
    assert.equal(nettoyerMot('Noël !'), 'NOEL');
    assert.equal(nettoyerMot('non'), '', 'trois lettres : trop court');
    assert.equal(nettoyerMot('anniversaire'), '', 'plus de huit lettres : trop long');
    const refus = [];
    for (const mot of ['NOEL', 'SECRET', 'KAYAK', 'MATHS']) {
        for (const p of PAGES) {
            const P = fabriquer(p.n, 'prof', mot);
            if (!P) { refus.push(p.n + ' ' + mot); continue; }
            assert.equal(resoudre(P), mot, `${p.titre} cache mal ${mot}`);
        }
    }
    assert.ok(refus.length <= 4, `trop de refus : ${refus.join(', ')}`);
});

test('CINQUANTE PAGES DIFFÉRENTES : ni deux enchaînements, ni deux mots, ni deux titres pareils', () => {
    assert.equal(PAGES.length, 50);
    for (const cle of [p => p.D + p.M + p.F, p => p.mot, p => p.titre]) assert.equal(new Set(PAGES.map(cle)).size, 50);
    assert.deepEqual(PAGES.map(p => p.n), PAGES.map((_, i) => i + 1));
});

test('LA LISTE LÉGÈRE DIT LA MÊME CHOSE QUE LES MÉCANISMES', () => {
    for (const p of PAGES) {
        const D = DEBUTS[p.D], M = MILIEUX[p.M];
        assert.ok(D && M && FINS[p.F], `mécanisme inconnu, page ${p.n}`);
        assert.equal(p.niveau, Math.min(lire(D.niv, p.dv), M.niv), `niveau de la page ${p.n}`);
        const maths = [lire(D.maths, p.dv), M.maths].filter((x, i, l) => l.indexOf(x) === i && x !== 'observation');
        assert.deepEqual(p.maths, maths, `notions de la page ${p.n}`);
        for (const d of [...p.ic, ...p.tete]) assert.ok(DESSINS[d], `dessin « ${d} » absent, page ${p.n}`);
        assert.ok(p.ic.length >= D.k, `pas assez de dessins, page ${p.n}`);
    }
});

test('CHAQUE PAGE A UN SENS : une histoire en trois temps, et une consigne par panneau', () => {
    // RÉMY : « Je ne comprends pas le bateau du capitaine », puis « revois les
    // énigmes pour être sûr qu'elles aient un sens et un bon déroulement ».
    for (const p of PAGES) {
        assert.match(p.phrase, /^[^.]+\. [^,]+, [^,]+, [^,]+\.$/, `page ${p.n} : ce qui est fermé, puis trois étapes`);
        assert.ok(p.phrase.length <= 118, `page ${p.n} : histoire trop longue (${p.phrase.length})`);
        const l = consignes(fabriquer(p.n, 'sens'));
        assert.equal(l.length, 3);
        for (const c of l) assert.ok(typeof c === 'string' && c.length > 20 && c.length < 150 && /[.?]$/.test(c), `page ${p.n} : « ${c} »`);
        for (const c of l) assert.ok(!/ [?!:;]/.test(c), `page ${p.n} : le signe partirait seul à la ligne, « ${c} »`);
    }
});

test('EN 6e, AUCUN NOMBRE NÉGATIF : les relatifs ne se voient qu\'en 5e', () => {
    for (const p of PAGES.filter(x => x.niveau === 6)) for (let i = 0; i < 20; i++) {
        const P = fabriquer(p.n, 'sixieme' + i);
        assert.ok(P.T.every(x => !(x < 0)), `page ${p.n} : ${P.T}`);
        const nombres = JSON.stringify(P.vd).match(/-\d+/g);
        if (p.D === 'suites') assert.equal(nombres, null, `page ${p.n} : ${nombres}`);
    }
});

test('LES DESSINS SONT ENTIERS : chaque commande de chaque tracé a son compte de nombres', () => {
    // Arrondis pour gagner 6 % de poids, 36 dessins sur 254 perdaient un
    // morceau : l'araignée n'avait plus de pattes, la coccinelle plus de rouge.
    // Un drapeau d'arc est UN SEUL signe, 0 ou 1, souvent collé à la suite
    // (« 01.123 ») : on lit donc comme le navigateur, signe par signe.
    const COMPTE = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
    const NOMBRE = /^[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/i, DRAPEAU = /^[\s,]*([01])/;
    let vus = 0;
    for (const [nom, corps] of Object.entries(DESSINS)) for (const [, d] of corps.matchAll(/ d="([^"]+)"/g)) {
        vus++;
        for (const [, c, suite] of d.matchAll(/([a-df-z])([^a-df-z]*)/gi)) {
            const k = COMPTE[c.toLowerCase()];
            assert.notEqual(k, undefined, `${nom} : commande « ${c} »`);
            let reste = suite, i = 0;
            while (reste.replace(/^[\s,]+/, '')) {
                const m = reste.match(c.toLowerCase() === 'a' && (i % 7 === 3 || i % 7 === 4) ? DRAPEAU : NOMBRE);
                assert.ok(m, `${nom} : « ${c}${suite} » illisible`);
                reste = reste.slice(m[0].length); i++;
            }
            assert.ok(k ? i && i % k === 0 : !i, `${nom} : « ${c}${suite.slice(0, 60)} » a ${i} nombres`);
        }
    }
    assert.ok(vus > 1000, `${vus} tracés seulement`);
});

test('À L\'ÉCRAN : trois panneaux qui tiennent, du téléphone au grand écran, et un corrigé', () => {
    for (const p of PAGES) {
        const P = fabriquer(p.n, 'ecran');
        for (const W of [330, 500, 760, 1080]) {
            const l = disposer(P, W).flat();
            assert.deepEqual(l.map(q => q.etape), ['D', 'M', 'F'].slice(0, l.length), 'les étapes se lisent dans l\'ordre');
            assert.equal(disposer(P, W, true).flat().length, l.length);
            assert.equal(l.length, FINS[p.F].des ? 3 : 2, `page ${p.n} à ${W}`);
            for (const q of l) {
                assert.ok(q.ech >= .55, `page ${p.n} à ${W} px, étape ${q.etape} : trop petit (${q.ech.toFixed(2)})`);
                assert.ok(!/undefined|NaN/.test(q.s), `page ${p.n}, étape ${q.etape} : trou dans le dessin`);
            }
        }
        // UN TROU PAR CARTE, DANS L'ORDRE DES CARTES : c'est là que l'élève écrit.
        const M = disposer(P, 1080).flat().find(q => q.etape === 'M');
        assert.equal((M.s.match(/class="trou"/g) || []).length, P.n, `page ${p.n} : un trou par carte`);
        assert.ok(solution(P).s.length > 500);
    }
});

// ── LE CRAYON (js/games/motSecretEncre.js) ──────────────────────────────────

test('LE CRAYON : un trait allégé garde ses bouts, et la gomme ne prend que ce qu\'elle touche', () => {
    const p = Array.from({ length: 200 }, (_, i) => (i % 2 ? 10 : i / 4));        // une ligne droite, 100 points
    const l = alleger(p, 2.2);
    assert.ok(l.length < p.length / 3, `${l.length / 2} points gardés sur 100`);
    assert.deepEqual([l[0], l[1], l.at(-2), l.at(-1)], [p[0], p[1], p.at(-2), p.at(-1)]);
    const trait = { p: [0, 0, 100, 0] }, mot = { t: '= 7', z: 20, p: [0, 60] };
    assert.ok(touche(trait, 50, 5, 11), 'entre deux points éloignés, on touche aussi');
    assert.ok(!touche(trait, 50, 30, 11));
    assert.ok(touche(mot, 10, 52, 5) && !touche(mot, 90, 52, 5));
    assert.match(chemin([3, 4]), /^M3 4h/, 'un simple point se voit');
});

// ── LE JEU DE CLASSE ET LE PARCOURS ─────────────────────────────────────────

test('APRÈS LA PAGE CHOISIE, LES AUTRES DU MÊME NIVEAU ; au hasard, chacun la sienne', () => {
    const niveau = (n) => PAGES[n - 1].niveau;
    const l = suiteDePages('14');
    assert.equal(l[0], 14);
    assert.ok(l.every(n => niveau(n) === 5) && new Set(l).size === PAGES.filter(p => p.niveau === 5).length);
    assert.notEqual(suiteDePages('niveau-6', 0)[0], suiteDePages('niveau-6', 3)[0]);
    assert.ok(suiteDePages('niveau-3', 41).every(n => niveau(n) === 3));
    assert.equal(suiteDePages('n\'importe quoi').length, 50);
});

test('LE SERVEUR REÇOIT : cadenas dans `points`, avancement dans `nombre`, un temps seulement à l\'arrivée', () => {
    assert.deepEqual(etatPourLeServeur({ ouverts: 2, part: .714, fini: false, temps: 9000 }), { x: 0, y: 0, malus: 0, nombre: 71, points: 2, temps: 0 });
    assert.equal(etatPourLeServeur({ ouverts: 3, part: 1, fini: true, temps: 61234.6 }).temps, 61235);
    assert.deepEqual(etatPourLeServeur(null), { x: 0, y: 0, malus: 0, nombre: 0, points: 0, temps: 0 });
    assert.equal(graineDeLEleve('g', { pareils: true }, 7), 'g');
    assert.notEqual(graineDeLEleve('g', {}, 7), graineDeLEleve('g', {}, 8));
});

test('LE SUIVI : les arrivés au temps, puis les plus avancés, et un résultat qui se lit en minutes', () => {
    const liste = [{ id: 1, prenom: 'Sam', points: 0, nombre: 5, temps: 0 }, { id: 2, prenom: 'Léa', points: 2, nombre: 70, temps: 0 },
        { id: 3, prenom: 'Tom', points: 3, nombre: 100, temps: 725000 }, { id: 4, prenom: 'Zoé', points: 3, nombre: 100, temps: 601000 }];
    const v = suiviEnCourse({ type: 'mot', liste });
    assert.deepEqual(v.coureurs.map(c => c.prenom), ['Zoé', 'Tom', 'Léa', 'Sam']);
    assert.equal(v.coureurs[2].mesure, '2 cadenas sur 3');
    assert.match(direLeResultat(v).titre, /^Zoé a trouvé le mot en premier, en 10 min 01 s$/);
    assert.match(direLeResultat(suiviEnCourse({ type: 'mot', liste: liste.slice(0, 2) })).titre, /personne n'a trouvé/);
    const mur = rangerLaClasse([{ id: 1, prenom: 'Sam', justes: 0, portiques: 5 }, { id: 2, prenom: 'Léa', justes: 2, portiques: 70 }, { id: 3, prenom: 'Tom', justes: 3, temps: 725000 }]);
    assert.deepEqual(mur.map(k => [k.prenom, k.cadenas]), [['Tom', 3], ['Léa', 2], ['Sam', 0]]);
});

test('UNE PAGE DURE PLUS QU\'UNE COURSE : le serveur accepte jusqu\'à une heure, pour ce jeu seulement', () => {
    const php = readFileSync(new URL('../api/lib/jeu.php', import.meta.url), 'utf8');
    assert.match(php, /return \$type === 'mot' \? 3600 : 600;/);
    assert.match(php, /max\(30, min\(dureeLaPlusLongue\(\$type\), \$secondes\)\)/);
    assert.match(php, /JEUX_DE_COURSE = \[[^\]]*'mot'\]/);
});

test('UN SEUL BROUILLON À L\'ÉCRAN : celui du logiciel s\'efface à chaque question, celui de la page dure', () => {
    const cat = readFileSync(new URL('../js/data/calcul.js', import.meta.url), 'utf8');
    const i = cat.indexOf("id: 'logi-mot-secret'");
    assert.match(cat.slice(i, cat.indexOf('paramSchema', i)), /brouillonDansLeJeu: true/);
    assert.match(readFileSync(new URL('../js/ui/brouillon.js', import.meta.url), 'utf8'), /b\.hidden = !exo \|\| !!exo\.brouillonDansLeJeu/);
});
