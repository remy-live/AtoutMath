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
