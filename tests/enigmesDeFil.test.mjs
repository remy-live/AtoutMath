// DE FIL EN AIGUILLE : CENT ÉNIGMES, CENT MÉCANISMES — remarque 279.
//
// RÉMY : « Fais moi une centaine de page avec toutes les idées possibles […] Je veux toutes les possibilités d énigme possibilité avec tous les mécanismes possibles ».
// Une grille à deux solutions, ou un fil qui répond trop tôt, et la page est perdue : personne n'est là pour le dire à l'enfant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avantDe, lesEnigmes, page } from '../tools/enigmes/fil/kit.mjs';

const nu = (s) => s.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
// DEUX LIVRES : « De fil en aiguille » (100) et sa suite « À demi-mot » (60), que Rémy a voulue pour « les mots cachés les jeux on on remplace les chiffres par des lettres
// les anagrammes les rébus les dingbats ». La règle vaut d'un livre à l'autre : qui a le premier ne doit retrouver ni un mot, ni un jeu, dans le second.
const UN = await lesEnigmes(null, 1), DEUX = await lesEnigmes(null, 2); for (const [L, t] of [[UN, ''], [DEUX, 'suite, ']]) for (const P of L) P.livre = t;
const TOUT = [...UN, ...DEUX], nom = (P) => `${P.livre}énigme ${P.n} (${P.nom})`;

test('CENT ÉNIGMES, PUIS SOIXANTE, et chacune se résout sur les données dessinées', () => {
    assert.deepEqual(UN.map(P => P.n), Array.from({ length: 100 }, (_, i) => i + 1)); assert.deepEqual(DEUX.map(P => P.n), Array.from({ length: 60 }, (_, i) => i + 1));
    for (const P of TOUT) assert.equal(nu(P.verifier()), nu(P.reponse), nom(P));
});

test('LE MOT N’EST ÉCRIT NI DANS LE TITRE, NI DANS L’HISTOIRE, NI DANS LE COUP DE POUCE, et il ne sert qu’une fois', () => {
    const vus = new Map(), titres = new Map();
    for (const P of TOUT) { // deux dessinateurs avaient choisi, sans se voir, « Coup de vent » et « Le coup de vent »
        const t = nu(P.nom).replace(/^(LES|LE|LA|L|UN|UNE)(?=[A-Z]{4})/, ''); assert.ok(!titres.has(t), `${nom(P)} : même titre que ${titres.get(t)}`); titres.set(t, nom(P));
        assert.ok(!vus.has(nu(P.reponse)), `${nom(P)} : même mot que ${vus.get(nu(P.reponse))}`); vus.set(nu(P.reponse), nom(P));
        for (const s of [P.nom, P.intro, P.pouce]) assert.ok(!s.split(/[^\p{L}]+/u).some(m => nu(m) === nu(P.reponse)), `${nom(P)} : « ${s} »`);
    }
});

test('CENT SOIXANTE MÉCANISMES DIFFÉRENTS : c’est la demande', () => {
    const vus = new Map();
    for (const P of TOUT) { const m = P.mecanisme.toLowerCase().trim(); assert.ok(m, nom(P)); assert.ok(!vus.has(m), `${nom(P)} : même mécanisme que ${vus.get(m)}, « ${m} »`); vus.set(m, nom(P)); }
});

test('LE FIL RÉPOND APRÈS, jamais pendant : les images des deux pages d’avant, et seulement en tournant la page', () => {
    // l'énigme 1 est page 4 : les numéros impairs tombent à gauche, et l'on ne voit pas une réponse en face de sa question
    assert.match(readFileSync(new URL('../tools/enigmes/fil/livre.mjs', import.meta.url), 'utf8'), /DEB = 4\b/);
    for (const L of [UN, DEUX]) { assert.deepEqual(avantDe(L, 1), []); assert.deepEqual(avantDe(L, 6), []); assert.deepEqual(avantDe(L, 7).map(P => P.n), [5, 6]); }
    for (const P of TOUT) assert.equal(typeof P.image, 'function', nom(P));
});

test('DE LA PLUS SIMPLE À LA PLUS CORIACE : la difficulté ne recule jamais de plus d’un point', () => {
    for (const L of [UN, DEUX]) { let max = 1; for (const P of L) { assert.ok(P.dur >= 1 && P.dur <= 5, nom(P)); assert.ok(P.dur >= max - 1, `${nom(P)} : ${P.dur} après ${max}`); max = Math.max(max, P.dur); } }
});

test('RIEN À PLIER NI À DÉCOUPER, et aucune fraction à plat', () => {
    for (const P of TOUT) for (const s of [P.intro, P.pouce, ...P.etapes]) {
        assert.doesNotMatch(s, /\d\s*\/\s*\d/, nom(P) + ' : fraction à plat'); assert.doesNotMatch(s, /\d - \d/, nom(P) + ' : un tiret pour un signe moins');
        assert.doesNotMatch(s, /\b(plie|pliez|découpe|découpez) (la|le|ta|cette|sur) (page|feuille|bande|pointillé)/i, nom(P));
    }
});

test('LA SOLUTION MONTRE PLUS QUE LA PAGE, et le dessin ne contient rien d’indéfini, en couleur comme en photocopie', () => {
    for (const P of TOUT) {
        const a = page(P, { folio: 1 }), b = page(P, { sol: true, folio: 1 }), c = page(P, { nb: true, folio: 1 });
        assert.notEqual(a, b, nom(P)); for (const s of [a, b, c]) assert.doesNotMatch(s, /undefined|NaN/, nom(P));
    }
});

test('AUCUN MOT MALHEUREUX dans une grille : ni en rangée, ni en colonne, ni à l’envers', () => {
    // un lecteur l'a vu dans un tableau de lettres prises au hasard ; aucune vérification ne le cherchait
    const NON = ['CUL', 'PUTE', 'PUTAIN', 'MERDE', 'BITE', 'ANUS', 'NAZI', 'PEDE', 'SALOPE', 'NIQUE', 'CONNE', 'SEXE', 'ZIZI', 'CACA', 'PIPI', 'ETRON', 'FESSE'];
    const juge = (l, P) => { for (const v of [l, [...l].reverse().join('')]) for (const m of NON) assert.ok(!v.includes(m), `${nom(P)} : « ${m} » dans ${l}`); };
    for (const P of TOUT) { const src = readFileSync(new URL(`../tools/enigmes/fil/${P.livre ? 'pages2' : 'pages'}/${String(P.n).padStart(3, '0')}.mjs`, import.meta.url), 'utf8');
        for (const [, l] of src.matchAll(/'([A-ZŒ·.]{3,})'/g)) { juge(l, P); juge(l.replace(/[·.]/g, ''), P); }
        for (const [, b] of src.matchAll(/\[((?:'[A-ZŒ·.]{3,}',?\s*){3,})\]/g)) { const R = [...b.matchAll(/'([^']+)'/g)].map(q => q[1]); for (let i = 0; i < Math.max(...R.map(q => q.length)); i++) juge(R.map(q => q[i] || ' ').join(''), P); }
    }
});

test('UNE SOLUTION SE LIT : au-delà de 530 signes, elle s’imprime sous les 7 points', () => {
    // neuf solutions du premier livre étaient tombées à 5,6 points sans que rien ne le dise ; la fabrique le dit maintenant, et cette épreuve le voit sans la lancer
    for (const P of TOUT) assert.ok(P.etapes.join('').length <= 530, `${nom(P)} : ${P.etapes.join('').length} signes`);
});
