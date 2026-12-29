// UNE PAGE, UN MONDE : CENT VINGT ÉNIGMES, CENT VINGT DÉCORS — remarque 282.
//
// RÉMY : « tu me fais un livret avec les 120 idées d'énigmes avec des design différents poru chaque qui s'adapte le mieux ».
// Une grille à deux solutions, et la page est perdue : personne n'est là pour le dire à l'enfant. Un décor qui sert deux fois, et la promesse du titre ne tient plus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lesEnigmes, page } from '../tools/enigmes/mondes/kit.mjs';
import { lesEnigmes as duFil } from '../tools/enigmes/fil/kit.mjs';

const nu = (s) => s.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase(), TOUT = await lesEnigmes(), nom = (P) => `énigme ${P.n} (${P.nom})`, source = (P) => readFileSync(new URL(`../tools/enigmes/mondes/pages/${String(P.n).padStart(3, '0')}.mjs`, import.meta.url), 'utf8');

test('CENT VINGT ÉNIGMES, et chacune se résout sur les données dessinées', () => {
    assert.deepEqual(TOUT.map(P => P.n), Array.from({ length: 120 }, (_, i) => i + 1)); for (const P of TOUT) assert.equal(nu(P.verifier()), nu(P.reponse), nom(P));
});
test('CENT VINGT MONDES ET CENT VINGT MÉCANISMES, tirés des cent vingt idées de la liste', () => {
    for (const quoi of ['mecanisme', 'monde', 'source']) { const vus = new Map(); for (const P of TOUT) { const m = String(P[quoi] || '').toLowerCase().trim(); assert.ok(m, `${nom(P)} : pas de ${quoi}`); assert.ok(!vus.has(m), `${nom(P)} : même ${quoi} que ${vus.get(m)}`); vus.set(m, nom(P)); } }
});
test('UN MOT NE SERT QU’UNE FOIS, dans ce livre comme dans les deux d’avant, et la page ne l’écrit pas', async () => {
    const vus = new Map(); for (const t of [1, 2]) for (const P of await duFil(null, t)) vus.set(nu(P.reponse), `« ${P.nom} », livre ${t}`); const titres = new Set();
    for (const P of TOUT) {
        assert.ok(!vus.has(nu(P.reponse)), `${nom(P)} : même mot que ${vus.get(nu(P.reponse))}`); vus.set(nu(P.reponse), nom(P)); const t = nu(P.nom).replace(/^(LES|LE|LA|L|UN|UNE)(?=[A-Z]{4})/, ''); assert.ok(!titres.has(t), nom(P) + ' : titre déjà pris'); titres.add(t);
        for (const s of [P.nom, P.consigne, P.pouce]) assert.ok(!s.split(/[^\p{L}]+/u).some(m => nu(m) === nu(P.reponse)), `${nom(P)} : « ${s} »`);
    }
});
test('DE LA PLUS SIMPLE À LA PLUS CORIACE : la difficulté ne recule jamais de plus d’un point', () => { let max = 1; for (const P of TOUT) { assert.ok(P.dur >= 1 && P.dur <= 5, nom(P)); assert.ok(P.dur >= max - 1, `${nom(P)} : ${P.dur} après ${max}`); max = Math.max(max, P.dur); } });
test('LES TEXTES SONT COURTS, sans fraction à plat, et l’on ne plie ni ne découpe rien', () => {
    for (const P of TOUT) { assert.ok(P.consigne.replace(/<[^>]+>/g, '').length <= 260, `${nom(P)} : consigne de ${P.consigne.length} signes`); assert.ok(P.pouce.length <= 110, `${nom(P)} : coup de pouce de ${P.pouce.length} signes`); assert.ok(P.etapes.join('').length <= 530, `${nom(P)} : solution de ${P.etapes.join('').length} signes`);
        for (const s of [P.consigne, P.pouce, ...P.etapes]) { assert.doesNotMatch(s, /\d\s*\/\s*\d/, nom(P) + ' : fraction à plat'); assert.doesNotMatch(s, /\d - \d/, nom(P) + ' : un tiret pour un signe moins'); assert.doesNotMatch(s, /\b(plie|pliez|découpe|découpez) (la|le|ta|cette|sur) (page|feuille|bande|pointillé)/i, nom(P)); } }
});
test('LA SOLUTION MONTRE PLUS QUE LA PAGE, et le dessin ne contient rien d’indéfini, en couleur comme en photocopie', () => {
    for (const P of TOUT) { const a = page(P, { folio: 1, solp: 1 }), b = page(P, { sol: true, folio: 1, solp: 1 }), c = page(P, { nb: true, folio: 1, solp: 1 }); assert.notEqual(a, b, nom(P)); for (const s of [a, b, c]) assert.doesNotMatch(s, /undefined|NaN/, nom(P)); }
});
test('AUCUN MOT MALHEUREUX dans les lettres écrites', () => {
    const NON = ['CUL', 'PUTE', 'PUTAIN', 'MERDE', 'BITE', 'ANUS', 'NAZI', 'PEDE', 'SALOPE', 'NIQUE', 'CONNE', 'SEXE', 'ZIZI', 'CACA', 'PIPI', 'ETRON', 'FESSE'];
    for (const P of TOUT) for (const [, l] of source(P).matchAll(/'([A-ZŒ·.]{3,})'/g)) for (const v of [l, l.replace(/[·.]/g, '')]) for (const m of NON) assert.ok(!v.includes(m), `${nom(P)} : « ${m} » dans ${l}`); // à l'endroit seulement : LUCARNE, lue à l'envers, n'a jamais choqué personne
});
test('LES PETITS DESSINS SONT AU DÉPÔT : une page se dessine sans rien télécharger', () => { const I = JSON.parse(readFileSync(new URL('../tools/enigmes/mondes/icones.json', import.meta.url), 'utf8')); assert.ok(Object.keys(I).length > 50); });

// RÉMY : « oui », pour deux tomes de 60 énigmes à moins de dix euros. L'imprimeur facture la page et refuse un livre dont le compte ne tombe pas juste avec sa couverture : la tranche en dépend.
test('DEUX TOMES : chaque énigme dans un seul, 80 pages chacun, et la carte nomme la bonne page', async () => {
    const { TOMES } = await import('../tools/enigmes/mondes/couverture.mjs'), { carteDuLivre } = await import('../tools/enigmes/cartes.mjs'), vues = [];
    for (const t of [1, 2]) {
        const T = TOMES[t], L = TOUT.filter(P => P.n >= T.de && P.n <= T.a), c = await carteDuLivre(`mondes-t${t}`); vues.push(...L.map(P => P.n)); assert.equal(L.length, 60);
        assert.equal(3 + 60 + 1 + Math.ceil(60 / 4) + Math.ceil(60 / 64), 80, 'la tranche est calculée pour 80 pages'); assert.equal(c.livre, `Une page, un monde, tome ${t}`);
        c.pages.forEach(([p, n, nomP, f, sol], i) => { assert.equal(p, 3 + i); assert.equal(n, L[i].n); assert.equal(nomP, L[i].nom); assert.match(f, new RegExp(`${String(n).padStart(3, '0')}\\.mjs$`)); assert.equal(sol, 64 + Math.floor(i / 4)); });
        assert.ok(Math.min(...L.map(P => P.dur)) >= T.dur[0] && Math.max(...L.map(P => P.dur)) <= T.dur[1], `tome ${t} : la couverture annonce une difficulté de ${T.dur.join(' à ')}`); for (const n of T.cartes) assert.ok(L.some(P => P.n === n), `tome ${t} : la page ${n} montrée au dos n’est pas dedans`);
    }
    assert.deepEqual(vues, TOUT.map(P => P.n));
});

// RÉMY : « j'adore le bouquin une page un monde, peux tu me refaire le même mais un peu plus facile avec d'autres énigmes mais en t'inspirant quand même ». — remarque 286.
// « Plus facile » se mesure : la consigne qu'un enfant de sept ans lit seul, le mot court, trois niveaux au lieu de cinq. « D'autres énigmes » aussi : rien du premier livre ne revient.
const FACILE = await lesEnigmes(null, 2), brut = (s) => s.replace(/<[^>]+>/g, ''), sourceFacile = (P) => readFileSync(new URL(`../tools/enigmes/mondes/pages2/${String(P.n).padStart(3, '0')}.mjs`, import.meta.url), 'utf8');
test('PREMIERS VOYAGES : soixante énigmes, et chacune se résout sur les données dessinées', () => {
    assert.deepEqual(FACILE.map(P => P.n), Array.from({ length: 60 }, (_, i) => i + 1)); for (const P of FACILE) { assert.equal(nu(P.verifier()), nu(P.reponse), nom(P)); assert.equal(+P.source.match(/^facile (\d+)$/)?.[1], P.n, nom(P)); }
});
test('PREMIERS VOYAGES : D’AUTRES énigmes — ni un mot, ni un titre, ni un décor, ni une règle des livres d’avant', async () => {
    const mots = new Map(); for (const t of [1, 2]) for (const P of await duFil(null, t)) mots.set(nu(P.reponse), `« ${P.nom} », livre ${t}`); for (const P of TOUT) mots.set(nu(P.reponse), `« ${P.nom} », premier livre`);
    const vus = { mecanisme: new Map(), monde: new Map(), nom: new Map() }, clef = (P, q) => q === 'nom' ? nu(P.nom).replace(/^(LES|LE|LA|L|UN|UNE)(?=[A-Z]{4})/, '') : String(P[q] || '').toLowerCase().trim(); for (const P of TOUT) for (const q in vus) vus[q].set(clef(P, q), 'le premier livre, ' + nom(P));
    for (const P of FACILE) { const m = nu(P.reponse); assert.ok(!mots.has(m), `${nom(P)} : même mot que ${mots.get(m)}`); mots.set(m, nom(P)); for (const q in vus) { const c = clef(P, q); assert.ok(c, `${nom(P)} : pas de ${q}`); assert.ok(!vus[q].has(c), `${nom(P)} : même ${q} que ${vus[q].get(c)}`); vus[q].set(c, nom(P)); }
        for (const s of [P.nom, P.consigne, P.pouce]) assert.ok(!brut(s).split(/[^\p{L}]+/u).some(v => nu(v) === m), `${nom(P)} : la page écrit sa réponse, « ${s} »`); }
});
test('PREMIERS VOYAGES : PLUS FACILE — consignes de 140 signes, mots de cinq à huit lettres, trois niveaux qui montent sans jamais redescendre', () => {
    let max = 1; for (const P of FACILE) { assert.ok(brut(P.consigne).length <= 140, `${nom(P)} : consigne de ${brut(P.consigne).length} signes`); assert.ok(P.pouce.length <= 96, `${nom(P)} : coup de pouce de ${P.pouce.length} signes`); assert.ok(P.etapes.join(' ').length <= 440, `${nom(P)} : solution trop longue`); assert.ok(P.reponse.length >= 5 && P.reponse.length <= 8, nom(P) + ' : ' + P.reponse); assert.ok(P.dur >= max && P.dur <= 3, `${nom(P)} : ${P.dur} après ${max}`); max = P.dur;
        for (const s of [P.consigne, P.pouce, ...P.etapes]) { assert.doesNotMatch(s, /\d\s*\/\s*\d/, nom(P) + ' : fraction à plat'); assert.doesNotMatch(s, /\d - \d/, nom(P) + ' : un tiret pour un signe moins'); assert.doesNotMatch(s, /\b(plie|pliez|découpe|découpez) (la|le|ta|cette|sur) (page|feuille|bande|pointillé)/i, nom(P)); } }
    assert.ok(FACILE.filter(P => P.dur === 1).length >= 25, 'presque la moitié du livre est au premier niveau');
});
test('PREMIERS VOYAGES : la solution montre plus que la page, rien d’indéfini, aucun mot malheureux', () => {
    const NON = ['CUL', 'PUTE', 'PUTAIN', 'MERDE', 'BITE', 'ANUS', 'NAZI', 'PEDE', 'SALOPE', 'NIQUE', 'CONNE', 'SEXE', 'ZIZI', 'CACA', 'PIPI', 'ETRON', 'FESSE'];
    for (const P of FACILE) { const a = page(P, { folio: 1, solp: 1 }), b = page(P, { sol: true, folio: 1, solp: 1 }), c = page(P, { nb: true, folio: 1, solp: 1 }); assert.notEqual(a, b, nom(P)); for (const s of [a, b, c]) assert.doesNotMatch(s, /undefined|NaN/, nom(P)); for (const [, l] of sourceFacile(P).matchAll(/'([A-ZŒ·.]{3,})'/g)) for (const v of [l, l.replace(/[·.]/g, '')]) for (const m of NON) assert.ok(!v.includes(m), `${nom(P)} : « ${m} » dans ${l}`); }
});
test('PREMIERS VOYAGES : 80 pages, la carte nomme la bonne page, et le dos ne montre que des pages du livre', async () => {
    const { TOMES } = await import('../tools/enigmes/mondes/couverture.mjs'), { carteDuLivre } = await import('../tools/enigmes/cartes.mjs'), T = TOMES[3], c = await carteDuLivre('mondes-t3'); assert.equal(T.livre, 2); assert.equal(T.a - T.de + 1, 60); assert.match(c.livre, /premiers voyages/); assert.equal(c.pages.length, 60);
    c.pages.forEach(([p, n, nomP, f, sol], i) => { assert.equal(p, 3 + i); assert.equal(n, i + 1); assert.equal(nomP, FACILE[i].nom); assert.match(f, new RegExp(`pages2/${String(n).padStart(3, '0')}\\.mjs$`)); assert.equal(sol, 64 + Math.floor(i / 4)); });
    assert.deepEqual([Math.min(...FACILE.map(P => P.dur)), Math.max(...FACILE.map(P => P.dur))], T.dur); for (const n of T.cartes) assert.ok(FACILE.some(P => P.n === n));
});

// RÉMY : « Pourrais tu en faire un encore plus simple avec 60 énigmes, j'adore ce que tu fais ». — remarque 292.
// À cinq ans on connaît ses lettres, on ne lit pas : une seule phrase, qu'un grand dit ; un mot de trois à cinq lettres ; et trois dessins, pour savoir qu'on a gagné sans savoir lire.
const PETITS = await lesEnigmes(null, 3), FLUENT = (n) => JSON.parse(readFileSync(new URL('../tools/enigmes/mondes/icones.json', import.meta.url), 'utf8'))[n];
test('PREMIERS PAS : soixante énigmes, et chacune se résout sur les données dessinées', () => {
    assert.deepEqual(PETITS.map(P => P.n), Array.from({ length: 60 }, (_, i) => i + 1)); for (const P of PETITS) { assert.equal(nu(P.verifier()), nu(P.reponse), nom(P)); assert.equal(+P.source.match(/^petits (\d+)$/)?.[1], P.n, nom(P)); }
});
test('PREMIERS PAS : ni un mot, ni un titre, ni un décor, ni une règle des cent quatre-vingts pages d’avant', async () => {
    const mots = new Map(); for (const t of [1, 2]) for (const P of await duFil(null, t)) mots.set(nu(P.reponse), `« ${P.nom} », livre ${t}`); const vus = { mecanisme: new Map(), monde: new Map(), nom: new Map() }, clef = (P, q) => q === 'nom' ? nu(P.nom).replace(/^(LES|LE|LA|L|UN|UNE)(?=[A-Z]{4})/, '') : String(P[q] || '').toLowerCase().trim();
    for (const P of [...TOUT, ...FACILE]) { mots.set(nu(P.reponse), nom(P)); for (const q in vus) vus[q].set(clef(P, q), nom(P)); }
    for (const P of PETITS) { const m = nu(P.reponse); assert.ok(!mots.has(m), `${nom(P)} : même mot que ${mots.get(m)}`); mots.set(m, nom(P)); for (const q in vus) { const c = clef(P, q); assert.ok(c, `${nom(P)} : pas de ${q}`); assert.ok(!vus[q].has(c), `${nom(P)} : même ${q} que ${vus[q].get(c)}`); vus[q].set(c, nom(P)); }
        for (const s of [P.nom, P.consigne, P.pouce]) assert.ok(!brut(s).split(/[^\p{L}]+/u).some(v => nu(v) === m), `${nom(P)} : la page écrit sa réponse, « ${s} »`); }
});
test('PREMIERS PAS : DÈS 5 ANS — une phrase de 70 signes, trois à cinq lettres, trois niveaux qui montent', () => {
    let max = 1; for (const P of PETITS) { assert.ok(brut(P.consigne).length <= 70, `${nom(P)} : phrase de ${brut(P.consigne).length} signes`); assert.ok(P.pouce.length <= 80, `${nom(P)} : coup de pouce de ${P.pouce.length} signes`); assert.ok(P.etapes.join(' ').length <= 240, `${nom(P)} : solution trop longue`); assert.ok(P.reponse.length >= 3 && P.reponse.length <= 5, nom(P) + ' : ' + P.reponse); assert.equal(P.sur, 3); assert.ok(P.dur >= max - 1 && P.dur <= 3, `${nom(P)} : ${P.dur} après ${max}`); max = Math.max(max, P.dur); }
    // Une page plus facile peut se glisser au milieu (le lecteur à l'aveugle a baissé la 39 et la 54) : c'est la moyenne, tiers après tiers, qui doit monter.
    const tiers = [0, 20, 40].map(d => PETITS.slice(d, d + 20).reduce((t, P) => t + P.dur, 0)); assert.ok(tiers[0] < tiers[1] && tiers[1] < tiers[2], `la difficulté ne monte pas : ${tiers}`);
    assert.ok(PETITS.filter(P => P.dur === 1).length >= 30, 'la moitié du livre est au premier niveau');
});
test('PREMIERS PAS : « et c’est quoi ? » — trois dessins, un seul bon, et la page les montre tous les trois', () => {
    for (const P of PETITS) { assert.equal(new Set(P.quoi).size, 3, nom(P)); assert.ok(P.quoi.includes(P.quoiBon), nom(P)); for (const d of P.quoi) assert.ok(FLUENT(d), `${nom(P)} : ${d} n’est pas au dépôt`); const s = page(P, { folio: 1, solp: 1 }), g = s.slice(s.indexOf('class="quoi"')); for (const d of P.quoi) assert.ok(g.includes(`data-ico="${d}"`), `${nom(P)} : ${d} n’est pas dessiné`); assert.equal(s.split(`data-ico="${P.quoiBon}"`).length, 2, `${nom(P)} : le dessin du mot est ailleurs dans la page`); }
    const places = [0, 1, 2].map(i => PETITS.filter(P => P.quoi.indexOf(P.quoiBon) === i).length); for (const k of places) assert.ok(k >= 10, `le bon dessin est trop souvent à la même place : ${places}`);
});
test('PREMIERS PAS : la solution montre plus que la page, rien d’indéfini, aucun mot malheureux', () => {
    const NON = ['CUL', 'PUTE', 'PUTAIN', 'MERDE', 'BITE', 'ANUS', 'NAZI', 'PEDE', 'SALOPE', 'NIQUE', 'CONNE', 'SEXE', 'ZIZI', 'CACA', 'PIPI', 'ETRON', 'FESSE'], source = (P) => readFileSync(new URL(`../tools/enigmes/mondes/pages3/${String(P.n).padStart(3, '0')}.mjs`, import.meta.url), 'utf8');
    for (const P of PETITS) { const a = page(P, { folio: 1, solp: 1 }), b = page(P, { sol: true, folio: 1, solp: 1 }), c = page(P, { nb: true, folio: 1, solp: 1 }); assert.notEqual(a, b, nom(P)); for (const s of [a, b, c]) assert.doesNotMatch(s, /undefined|NaN/, nom(P)); for (const [, l] of source(P).matchAll(/'([A-ZŒ·.]{3,})'/g)) for (const v of [l, l.replace(/[·.]/g, '')]) for (const m of NON) assert.ok(!v.includes(m), `${nom(P)} : « ${m} » dans ${l}`); }
});
test('PREMIERS PAS : 80 pages, la carte nomme la bonne page, et le nom de l’auteur est celui que Rémy a choisi', async () => {
    const { AUTEUR, TOMES } = await import('../tools/enigmes/mondes/couverture.mjs'), { carteDuLivre } = await import('../tools/enigmes/cartes.mjs'), T = TOMES[4], c = await carteDuLivre('mondes-t4'); assert.equal(T.livre, 3); assert.match(c.livre, /premiers pas/); assert.equal(c.pages.length, 60);
    c.pages.forEach(([p, n, nomP, f, sol], i) => { assert.equal(p, 3 + i); assert.equal(n, i + 1); assert.equal(nomP, PETITS[i].nom); assert.match(f, new RegExp(`pages3/${String(n).padStart(3, '0')}\\.mjs$`)); assert.equal(sol, 64 + Math.floor(i / 4)); });
    assert.deepEqual([Math.min(...PETITS.map(P => P.dur)), Math.max(...PETITS.map(P => P.dur))], T.dur); for (const n of T.cartes) assert.ok(PETITS.some(P => P.n === n)); assert.equal(`${AUTEUR.nom}, ${AUTEUR.metier}`, 'Rémy D., professeur de mathématiques');
});

// RÉMY : « oui fais m'en 120 nouvelles pour ce format A4. Honnêtement c'est génial », puis « Tu pourrais m'en faire 10 par chapitre de 5ème , angle/priorité/etc.. en un seul bouquin ». — remarques 294 et 296.
// Réduite à quatre par feuille, la page perd plus du tiers : un texte trop petit se voit au contrôle de faire.mjs. Ici, ce qu'aucune image ne dit : un mot qui revient d'un livre à l'autre, une fraction à plat, un chapitre où il manque une carte.
const { egalites, enClair } = await import('../tools/enigmes/mondes/maths.mjs'), CLASSES = [['NOUVEAUX VOYAGES', await lesEnigmes(null, 4), 120, 4, 140], ['EN CINQUIÈME', await lesEnigmes(null, 5), 190, 5, 170], ['EN SIXIÈME', await lesEnigmes(null, 6), 200, 6, 170], ['EN QUATRIÈME', await lesEnigmes(null, 7), 200, 7, 170]], ANNEE = { 5: '5e', 6: '6e', 7: '4e' }, nomC = (P, t) => `${t}, ${nom(P)}`;
for (const [titre, L, combien, livre, long] of CLASSES) {
    test(`${titre} : ${combien} énigmes, et chacune se résout sur les données dessinées`, () => {
        assert.deepEqual(L.map(P => P.n), Array.from({ length: combien }, (_, i) => i + 1)); for (const P of L) { assert.equal(nu(P.verifier()), nu(P.reponse), nom(P)); assert.equal(P.source, livre > 4 ? `${ANNEE[livre]}, chapitre ${Math.ceil(P.n / 10)}` : `classe ${P.n}`, nom(P)); }
    });
    test(`${titre} : ${livre > 4 ? 'quatre à huit lettres, ou un code' : 'cinq à huit lettres'}, une consigne courte, trois niveaux, et aucune fraction à plat`, () => {
        for (const P of L) { const code = /^\d+$/.test(P.reponse), l = P.reponse.length, max = P.carte === 'grande' ? 260 : long; assert.equal(P.reponse, nu(P.reponse), nom(P)); assert.ok(l <= 8 && l >= (livre === 4 ? 5 : code ? 3 : 4), `${nom(P)} : ${P.reponse}`); assert.ok(livre > 4 || !code, `${nom(P)} : un code dans un livre de mots`);
            assert.ok(brut(P.consigne).length <= max, `${nom(P)} : consigne de ${brut(P.consigne).length} signes`); assert.ok(P.pouce.length <= 96, `${nom(P)} : coup de pouce de ${P.pouce.length} signes`); assert.ok(brut(P.etapes.join(' ')).length <= 440, `${nom(P)} : solution trop longue`); assert.ok(P.dur >= 1 && P.dur <= 3 && P.sur === 3, nom(P)); assert.ok(P.maths.length && P.maths.every(m => m.trim()), `${nom(P)} : que travaille-t-on ?`);
            assert.doesNotMatch(P.pouce, /</, `${nom(P)} : une balise dans le coup de pouce`); assert.doesNotMatch([P.consigne, P.pouce, ...P.etapes].join(' ').replace(/<[^>]*>/g, ' '), /\d ?\/ ?\d/, `${nom(P)} : une fraction à plat`); }
    });
    test(`${titre} : la solution montre plus que la page, rien d’indéfini, aucun mot malheureux`, () => {
        const NON = ['CUL', 'PUTE', 'PUTAIN', 'MERDE', 'BITE', 'ANUS', 'NAZI', 'PEDE', 'SALOPE', 'NIQUE', 'CONNE', 'SEXE', 'ZIZI', 'CACA', 'PIPI', 'ETRON', 'FESSE'], source = (P) => readFileSync(new URL(`../tools/enigmes/mondes/pages${livre}/${String(P.n).padStart(3, '0')}.mjs`, import.meta.url), 'utf8');
        for (const P of L) { const o = { folio: 1, solp: 1 }, a = page(P, o), b = page(P, { ...o, sol: true }), c = page(P, { ...o, nb: true }); assert.notEqual(a, b, nom(P)); for (const s of [a, b, c]) assert.doesNotMatch(s, /undefined|NaN/, nom(P)); for (const [, l] of source(P).matchAll(/'([A-ZŒ·.]{3,})'/g)) for (const v of [l, l.replace(/[·.]/g, '')]) for (const m of NON) assert.ok(!v.includes(m), `${nom(P)} : « ${m} » dans ${l}`); }
    });
}
test('LES LIVRES DE CLASSE : ni un mot, ni un titre, ni une règle, ni un décor déjà pris, chez l’autre ou chez les livres d’avant', async () => {
    const mots = new Map(); for (const t of [1, 2]) for (const P of await duFil(null, t)) mots.set(nu(P.reponse), `« ${P.nom} », livre ${t}`); const vus = { mecanisme: new Map(), monde: new Map(), nom: new Map() }, clef = (P, q) => q === 'nom' ? nu(P.nom).replace(/^(LES|LE|LA|L|UN|UNE)(?=[A-Z]{4})/, '') : String(P[q] || '').toLowerCase().trim();
    for (const P of [...TOUT, ...FACILE, ...PETITS]) { mots.set(nu(P.reponse), nom(P)); for (const q in vus) vus[q].set(clef(P, q), nom(P)); }
    const mal = []; for (const [titre, L] of CLASSES) for (const P of L) { const m = nu(P.reponse); if (mots.has(m)) mal.push(`${nomC(P, titre)} : même réponse que ${mots.get(m)}, ${m}`); mots.set(m, nomC(P, titre)); for (const q in vus) { const c = clef(P, q); if (!c) mal.push(`${nomC(P, titre)} : pas de ${q}`); if (vus[q].has(c)) mal.push(`${nomC(P, titre)} : même ${q} que ${vus[q].get(c)}`); vus[q].set(c, nomC(P, titre)); }
        for (const s of [P.nom, P.consigne, P.pouce]) if (brut(s).split(/[^\p{L}\d]+/u).some(v => nu(v) === m)) mal.push(`${nomC(P, titre)} : la page écrit sa réponse, « ${s} »`); }
    assert.deepEqual(mal, []);
});
// RÉMY : « tu me feras cela aussi pour le programme de 6ème et 4ème en math ». — remarque 299.
for (const [titre, L, combien, livre] of CLASSES.slice(1)) test(`${titre} : ${combien / 10} chapitres de dix, deux défis en grand à la fin de chacun, et des codes qui restent l’exception`, async () => {
    const { TOMES } = await import('../tools/enigmes/mondes/couverture.mjs'), T = TOMES[livre + 1]; assert.equal(T.livre, livre); assert.equal(T.chapitres.length, combien / 10); assert.equal(new Set(T.chapitres.map(c => c.nom)).size, combien / 10);
    T.chapitres.forEach((c, i) => { const q = L.filter(P => Math.ceil(P.n / 10) === i + 1); assert.equal(q.length, 10, c.nom); assert.deepEqual(q.map(P => P.carte), [...Array(8).fill('petite'), 'grande', 'grande'], c.nom); assert.ok(q.filter(P => /^\d+$/.test(P.reponse)).length <= 3, `${c.nom} : trop de codes`); assert.ok(q.slice(0, 4).reduce((t, P) => t + P.dur, 0) < q.slice(6).reduce((t, P) => t + P.dur, 0), `${c.nom} : la difficulté ne monte pas`); });
});
test('LES SOLUTIONS IMPRIMÉES : le numéro d’une question est en gras, une division ne l’est pas, et la ponctuation suit sa fraction', () => {
    assert.match(enClair('1 : 5 + 3 = 8. 2 : 4 + 4 = 8.'), /^<b class="nq">1\.<\/b> 5 .* <b class="nq">2\.<\/b> 4/); assert.match(enClair('Bloc 1 : 3 × 3 = 9. B : 4 sacs.'), /^<b class="nq">Bloc 1\.<\/b> 3 .* <b class="nq">B\.<\/b> 4/);
    // « 5³ = 125 : 225 cubes » se lit « 125 divisé par 225 » : vu trente fois par les relecteurs, dans les solutions de cinquième.
    for (const [titre, L] of CLASSES) for (const P of L) for (const m of enClair(P.etapes.join(' ')).replace(/<[^>]+>/g, '').matchAll(/= ?[\d\u00a0\u202f]*\d[ \u00a0]: \d+(?!\d|[^.;=]*[=×+−])/g)) assert.fail(`${nomC(P, titre)} : « ${m[0]} » se lit comme une division`);
    // « Puis 35 : 7 = 5 » s'imprimait « Puis 35. 7 = 5 » : un mot de liaison n'est pas une étiquette (énigme 130 de cinquième, vue sur la page de texte).
    assert.doesNotMatch(enClair('On a 7 cm. Puis 35 : 7 = 5, 20 : 5 = 4. Donc 12 : 4 = 3.'), /nq/);
    // Un point, puis une minuscule : vu sur les solutions 72, 83 et 98 de sixième. Une inconnue, elle, garde sa minuscule.
    assert.match(enClair('Manche 1 : toutes les parts. Fiche 2 : à gauche. 1 : l’aire. 2 : x = 5.'), /<b class="nq">Manche 1\.<\/b> Toutes .*<\/b> À gauche\. .*<\/b> L’aire\. .*<\/b> x = 5/);
    assert.doesNotMatch(enClair('On cherche. 24 : 6 × 2 se lit de gauche à droite. 4 : 4 + 4 : 4 = 2.'), /nq/);
});

// Les pages sont corrigées après leur lecture, les solutions sont réécrites à la main : une lettre bouge, un nombre reste. Aucun lecteur ne refait cinq cents calculs.
test('LES SOLUTIONS ÉCRITES : chaque égalité de calcul, refaite, tombe juste', () => {
    assert.deepEqual(egalites('8 × 3 = 24, puis 24 + 1 = 26. 2 : 4 + 3 = 7. 6 × x = 42. Balance 4 : 15 = 4x + 3.'), { justes: 2, fausses: ['24 + 1 = 26'] }); const dix4 = '<span style="font-size:.68em;vertical-align:super">4</span>'; assert.deepEqual(egalites(`10${dix4} = 10 000 et 3${dix4} = 34.`), { justes: 1, fausses: ['3^4 = 34'] }, 'un exposant se lit, quel qu’il soit'); assert.deepEqual(egalites('√25 = 5. √(9 + 16) = 5, mais √9 + √16 = 5. Et 7 = √49.'), { justes: 3, fausses: ['√9 + √16 = 5'] }, 'une racine aussi : « √25 = 5 » se lisait « 25 = 5 »'); let justes = 0; const mal = [], EXPRES = ['4 + 4 = 18']; // les allumettes du premier livre
    for (const [titre, L] of [['MONDES', TOUT], ['PREMIERS VOYAGES', FACILE], ['PREMIERS PAS', PETITS], ...CLASSES]) for (const P of L) for (const t of [...P.etapes, P.pouce]) { const r = egalites(t); justes += r.justes; for (const f of r.fausses) if (!EXPRES.includes(f)) mal.push(`${titre}, ${nom(P)} : ${f}`); }
    assert.deepEqual(mal, []); assert.ok(justes > 450, `${justes} égalités lues`);
});

// RÉMY : « Tu me fais une version aperçu pour que je puisse présenter le projet et donner envie de l acheter ». — remarque 287.
// L'extrait se plie en deux et se laisse à quelqu'un : une page au mauvais endroit du livret, et c'est la solution qui tombe en face de l'énigme.
test('L’EXTRAIT : douze énigmes, quatre par livre, chacune son numéro, et la carte nomme la bonne page', async () => {
    const { CHOIX, PAGES, PAR, PREMIERE, SOLUTIONS, lesDouze } = await import('../tools/enigmes/mondes/choix.mjs'), { carteDuLivre } = await import('../tools/enigmes/cartes.mjs'), L = await lesDouze(), c = await carteDuLivre('mondes-extrait');
    assert.equal(L.length, 12); for (const t of [1, 2, 3]) assert.equal(CHOIX.filter(q => q[0] === t).length, 4, `livre ${t}`); assert.equal(new Set(CHOIX.map(q => q[1])).size, 12, 'deux énigmes au même numéro');
    L.forEach(({ t, P }, i) => { assert.ok(P, CHOIX[i].join(', ') + ' : page introuvable'); assert.ok(t === 3 || (P.n <= 60) === (t === 1), nom(P) + ' : pas dans ce tome'); assert.equal(nu(P.verifier()), nu(P.reponse)); if (i) assert.ok(P.dur >= L[i - 1].P.dur - 1, nom(P) + ' : la difficulté retombe'); const [p, n, nomP, f, sol] = c.pages[i]; assert.equal(p, PREMIERE + i); assert.equal(n, P.n); assert.equal(nomP, P.nom); assert.match(f, new RegExp(`pages${t === 3 ? '2' : ''}/${String(P.n).padStart(3, '0')}\\.mjs$`)); assert.equal(sol, SOLUTIONS + Math.floor(i / PAR)); });
    assert.ok(PREMIERE + 12 <= SOLUTIONS && SOLUTIONS + 12 / PAR <= PAGES);
});
test('LE LIVRET : vingt pages sur cinq feuilles, chacune une fois, et le verso de la page 1 est la page 2', async () => {
    const { PAGES, livret } = await import('../tools/enigmes/mondes/choix.mjs'), F = livret(PAGES); assert.equal(PAGES % 4, 0); assert.equal(F.length, PAGES / 2); assert.deepEqual(F.flat().sort((a, b) => a - b), Array.from({ length: PAGES }, (_, i) => i + 1));
    F.forEach(([g, d], i) => { assert.equal(g + d, PAGES + 1); assert.equal(d % 2, 1, 'une page impaire est toujours à droite'); if (i % 2) assert.equal(g, F[i - 1][1] + 1, 'retournée sur le petit côté, la gauche du verso est derrière la droite du recto'); });
});
test('L’OREILLE : une rangée, une colonne ou un quinconce de lettres qui sonne mal se repère, et un bruit ne se signale pas', async () => {
    const { dansLaSuite, debuts, ecouter } = await import('../tools/enigmes/mondes/oreille.mjs'), suite = (t, dx, dy, x = 0, y = 0) => [...t].map((c, i) => ({ c, x: x + i * dx, y: y + i * dy, h: 40 }));
    assert.deepEqual(dansLaSuite('EICUL'), ['CUL']); assert.deepEqual(dansLaSuite('RLUC'), ['CUL (à l’envers)']); assert.deepEqual(dansLaSuite('EOPD'), ['PD']); assert.deepEqual(dansLaSuite('DPA'), [], 'deux lettres à l’envers : personne ne les lit'); assert.deepEqual(dansLaSuite('RTOASNIEVP'), [], 'un sigle noyé dans dix lettres'); assert.deepEqual(debuts('NICHE'), ['NIC', 'NICH']); assert.deepEqual(debuts('TOPAZE'), []);
    // Page 45 de quatrième : deux rangées de vases décalées d'une demi-largeur. Chaque rangée est innocente, et deux lecteurs l'ont laissée passer ; l'œil, lui, les lit en zigzag.
    const vases = [...suite('VBTNOR', 100, 0), ...suite('SIEMA', 100, 0, 50, 130)]; assert.deepEqual(ecouter(vases).map(([, q, ou]) => [q[0], ou]), [['BITE', 'zigzag']]); assert.deepEqual(ecouter([...suite('NTRVOE', 100, 0), ...suite('ISBMA', 100, 0, 50, 130)]), [], 'les mêmes lettres, dans l’ordre retenu'); assert.equal(ecouter(suite('PUT', 0, 90))[0][2], 'colonne');
});
test('L’OREILLE SUIT DU DOIGT : un mot qui tourne dans un tableau de lettres se repère, un retour en arrière non', async () => {
    const { cheminer } = await import('../tools/enigmes/mondes/oreille.mjs'), tableau = (...R) => R.flatMap((r, j) => [...r].map((c, i) => ({ c, x: 370 + i * 184, y: 1143 + j * 88, h: 44 })));
    // Page 154 de quatrième, telle qu'un lecteur l'a trouvée : C et O sur la rangée du bas, N juste au-dessus. Aucune rangée, aucune colonne, aucun biais ne la montre.
    assert.deepEqual(cheminer(tableau('SATNP', 'ICOHB')).map(([m]) => m), ['CON']); assert.deepEqual(cheminer(tableau('SATNP', 'IGOHB')), [], 'le C changé, plus rien');
    // Le doigt n'ira pas de droite à gauche : le même mot à l'envers ne sonne pas, et sans cette règle une page sur cinq serait signalée.
    assert.deepEqual(cheminer(tableau('PNTAS', 'HHOCI')), []); assert.deepEqual(cheminer([...tableau('C'), { c: 'O', x: 900, y: 1143, h: 44 }, { c: 'N', x: 1040, y: 1143, h: 44 }]), [], 'une lettre trop loin n’est pas une voisine');
});
