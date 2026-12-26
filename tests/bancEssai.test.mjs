// LE BANC D'ESSAI — ce qui ferait perdre un rapport de deux cents pages, ou l'enverrait sur le mauvais fichier.
import test from 'node:test'; import assert from 'node:assert/strict'; import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { sansCommentaires } from './helpers.mjs';
import * as N from '../banc/js/noyau.js'; import { graver } from '../tools/enigmes/carte.mjs'; import { carteDuLivre } from '../tools/enigmes/cartes.mjs';
const RACINE = new URL('..', import.meta.url).pathname, lire = (f) => readFileSync(RACINE + f, 'utf8');
const livre = (plus = {}) => ({ id: 'ab', nom: 'livre.pdf', pages: 12, taille: 1000, empreinte: 'abcdef012345', carte: null, ...plus }), avis = (page, plus) => [page, { ...N.avisVide('ab', page), ...plus }];
const carte = { livre: 'Une page, un monde', version: 'v9', pages: [[3, 1, 'L’étang « gelé » (très)', 'mondes/pages/001.mjs', 9], [4, 2, 'Œufs', 'mondes/pages/002.mjs', 9]] };

test('la carte gravée dans un PDF se relit, accents compris, et le PDF d’avant est intact', () => {
    const d = mkdtempSync(join(tmpdir(), 'banc-')), f = join(d, 'l.pdf'), avant = Buffer.from(N.pdfDImages([{ w: 2, h: 3, jpeg: new Uint8Array([1, 2, 3]) }])); writeFileSync(f, avant); graver(f, carte); const b = readFileSync(f);
    assert.ok(b.subarray(0, avant.length).equals(avant), 'on ajoute à la fin, on ne réécrit rien'); const c = N.lireCarte(new Uint8Array(b.buffer, b.byteOffset, b.length)); assert.equal(c.livre, carte.livre); assert.deepEqual(c.pages.get(3), { n: '1', titre: 'L’étang « gelé » (très)', source: 'mondes/pages/001.mjs', sol: 9 });
    // La table ajoutée désigne bien l'objet ajouté : un lecteur de PDF s'y rend à l'octet près.
    const t = b.toString('latin1'), x = Number([...t.matchAll(/startxref\s+(\d+)/g)].pop()[1]); assert.equal(t.slice(x, x + 4), 'xref'); const o = Number(t.slice(x).match(/\n(\d{10}) 00000 n/)[1]), n = t.slice(x).match(/xref\n(\d+) 1/)[1]; assert.ok(t.slice(o).startsWith(`${n} 0 obj`)); rmSync(d, { recursive: true });
});
test('un PDF sans carte, ou une carte abîmée, ne casse rien', () => { assert.equal(N.lireCarte(new Uint8Array([37, 80, 68, 70])), null); assert.equal(N.lireCarte(new TextEncoder().encode('/AtoutMathCarte (pasduBase64!!)')), null); });
test('la carte des livres suit l’ordre de leur fabricant', async () => {
    const s = lire('tools/enigmes/fil/livre.mjs'); assert.match(s, /DEB = 4, PAR = 4, SOL = DEB \+ NB \+ 1/); const m = lire('tools/enigmes/mondes/livre.mjs'); assert.match(m, /DEB = 3, PAR = 4, SOL = DEB \+ NB \+ 1/);
    for (const [q, dossier, combien] of [['fil', 'fil/pages', 100], ['demi', 'fil/pages2', 60]]) { const c = await carteDuLivre(q); assert.equal(c.pages.length, combien); for (const [p, n, titre, source, sol] of c.pages) { assert.equal(p, n + 3); assert.equal(source, `${dossier}/${String(n).padStart(3, '0')}.mjs`); assert.equal(sol, 4 + combien + 1 + Math.floor((n - 1) / 4)); assert.ok(titre); lire('tools/enigmes/' + source); } }
});
test('le rapport nomme la page, l’énigme, le fichier, et met d’abord ce qu’il faut reprendre', () => {
    const c = { ...carte, pages: new Map(carte.pages.map(([p, n, titre, source, sol]) => [p, { n: String(n), titre, source, sol }])) }, t = N.rapportDe(livre({ carte: c }), new Map([avis(3, { verdict: 'garder', note: 5 }), avis(4, { verdict: 'revoir', difficulte: 3, trouve: 'aide', etiquettes: ['Trop petit'], remarque: 'Ligne une\nligne deux', secondes: 130, dessins: { page: true } })]), new Date(2026, 11, 26));
    assert.match(t, /Livre : Une page, un monde \(v9\)/); assert.match(t, /livre\.pdf · 12 pages · 1000 octets · empreinte abcdef012345/); assert.match(t, /- p\. 4 · n° 2 « Œufs » \[mondes\/pages\/002\.mjs\] · dur · avec de l’aide · 2 min\n    Trop petit\n    « Ligne une \/ ligne deux »\n    \(la page est annotée/); assert.ok(t.indexOf('À REVOIR') < t.indexOf('ON GARDE'));
});
test('seules les énigmes attendent un avis quand le livre a sa carte ; toutes les pages sinon', () => {
    const c = { livre: 'x', version: '', pages: new Map([[3, {}], [4, {}], [5, {}]]) }, A = new Map([avis(3, { verdict: 'non' }), avis(9, { verdict: 'garder' })]); assert.deepEqual(N.bilan(livre({ carte: c }), A), { total: 3, juges: 1, garder: 0, revoir: 0, non: 1, remarques: 0 }); assert.equal(N.bilan(livre(), A).total, 12); assert.equal(N.prochaineSansAvis(livre({ carte: c }), A, 5), 4); assert.equal(N.intervalles([1, 2, 3, 5, 7, 8]), '1 à 3, 5, 7, 8');
});
test('une page regardée sans rien dire ne compte pas pour un avis', () => { assert.equal(N.aUnAvis({ ...N.avisVide('a', 1), vu: true, secondes: 90 }), false); assert.equal(N.aUnAvis({ ...N.avisVide('a', 1), dessins: { remarque: true } }), true); });
test('la gomme touche un trait entre deux points éloignés, pas à côté', () => { const p = [0, 0, 1000, 0]; assert.ok(N.touche(p, 500, 8, 10)); assert.ok(!N.touche(p, 500, 12, 10)); assert.ok(!N.touche(p, 1020, 0, 10)); assert.ok(N.touche([5, 5], 8, 9, 5)); });
test('le banc ne parle à personne : ni adresse extérieure, ni fenêtre native, ni évaluation de code dans un PDF', () => {
    for (const f of readdirSync(RACINE + 'banc/js')) { const s = sansCommentaires(lire('banc/js/' + f)); assert.doesNotMatch(s, /https?:\/\//, f); assert.doesNotMatch(s, /(^|[^.\w])(alert|confirm|prompt)\s*\(/, f); } assert.match(lire('banc/js/source.js'), /isEvalSupported: false/);
    const m = lire('tools/banc-apk/AndroidManifest.xml').replace(/<!--[\s\S]*?-->/g, ''); assert.doesNotMatch(m, /uses-permission/); assert.match(m, /Sortie"[^>]*exported="false"/);
});
test('la page et l’application Android se parlent avec les mêmes mots', () => {
    const j = lire('tools/banc-apk/src/fr/atoutmath/banc/Activite.java'), dits = new Set([...j.matchAll(/@JavascriptInterface public \w+ (\w+)\(/g)].map(m => m[1])), app = lire('banc/js/app.js'), appels = [...lire('banc/js/pont.js').matchAll(/\bP\.(\w+)\(/g), ...app.matchAll(/\bPont\.(\w+)\(/g)]; assert.ok(appels.length > 8); for (const m of appels) assert.ok(dits.has(m[1]), `Pont.${m[1]} n’existe pas côté Android`); for (const f of ['recu', 'tournerPage', 'retourArriere']) { assert.ok(j.includes('window.' + f)); assert.ok(app.includes('window.' + f + ' = ')); }
});
test('ni « gap » dans une boîte souple, ni animation : une liseuse de 2020 ne connaît pas l’un et salit l’autre', () => { const c = lire('banc/banc.css').replace(/\/\*[\s\S]*?\*\//g, ''); assert.doesNotMatch(c, /(^|[^-])\bgap\s*:/m); assert.doesNotMatch(c, /transition|animation|box-shadow|:has\(|inset\s*:/); });
test('un livre en morceaux se recolle : le nom, ce qui manque, et la page du bon morceau', () => {
    assert.deepEqual(N.partieDe('de-fil-en-aiguille-partie-2-sur-6.pdf'), { base: 'de-fil-en-aiguille', i: 2, n: 6 }); assert.deepEqual(N.partieDe('a-demi-mot-partie-1-sur-2 (1).pdf'), { base: 'a-demi-mot', i: 1, n: 2 }); assert.equal(N.partieDe('a-demi-mot.pdf'), null); assert.equal(N.partieDe('x-partie-7-sur-6.pdf'), null);
    const l = { combien: 3, parties: { 1: { pages: 40 }, 3: { pages: 5 } } }; assert.deepEqual(N.manquants(l), [2]); l.parties[2] = { pages: 38 }; assert.deepEqual(N.manquants(l), []); assert.deepEqual(N.ouEst(l, 40), { i: 1, k: 40 }); assert.deepEqual(N.ouEst(l, 41), { i: 2, k: 1 }); assert.deepEqual(N.ouEst(l, 83), { i: 3, k: 5 }); assert.deepEqual(N.manquants({}), []);
});
