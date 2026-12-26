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
