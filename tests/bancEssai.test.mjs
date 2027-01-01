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

// RÉMY : « un bouton qui permet un copier coller de tous les avis selon le nom du fichier car par praticité j'ai tout mis dans un répertoire ».
test('tous les avis d’un coup : chaque fichier sous son nom, dans l’ordre des noms, et ceux qui n’en ont pas sont dits', () => {
    const l = (nom, id) => livre({ nom, id }), r = N.tousLesAvis([{ livre: l('10-coffres.pdf', 'c'), avis: new Map([avis(2, { verdict: 'garder' })]) }, { livre: l('vide.pdf', 'v'), avis: new Map([avis(1, { vu: true, secondes: 40 })]) }, { livre: l('2-boulier.pdf', 'b'), avis: new Map([avis(4, { verdict: 'revoir', remarque: 'Trop sombre', dessins: { page: true } }), avis(5, { dessins: { remarque: true } })]) }], new Date(2026, 11, 27));
    assert.deepEqual([r.fichiers, r.pages, r.main], [2, 3, 1], 'les traits du jeu ne sont pas une remarque écrite à la main'); const i = (t) => { assert.ok(r.texte.includes(t), t); return r.texte.indexOf(t); };
    assert.ok(i('=== 2-boulier.pdf ===') < i('« Trop sombre »') && i('« Trop sombre »') < i('=== 10-coffres.pdf ===') && i('=== 10-coffres.pdf ===') < i('=== Fichiers sans avis (1) ===\nvide.pdf')); assert.equal(r.texte.match(/BANC D'ESSAI/g).length, 1, 'un seul en-tête'); assert.equal(N.tousLesAvis([{ livre: l('a.pdf', 'a'), avis: new Map() }]).fichiers, 0);
});
test('l’étagère : la liste suit les noms, les couvertures montrent d’abord ce qui a été ouvert', () => {
    const L = [{ nom: 'b10.pdf', ajoute: 1000, ouvert: 1000 }, { nom: 'b2.pdf', ajoute: 1000, ouvert: 1500 }, { nom: 'z.pdf', ajoute: 1000, ouvert: 90000 }]; assert.deepEqual(N.ranger(L, 'liste').map(l => l.nom), ['b2.pdf', 'b10.pdf', 'z.pdf']); assert.deepEqual(N.ranger(L, 'petites').map(l => l.nom), ['z.pdf', 'b2.pdf', 'b10.pdf']); assert.equal(L[0].nom, 'b10.pdf', 'la liste reçue reste comme elle était');
    const i = lire('banc/js/icones.js'); for (const v of N.VUES) { assert.match(i, new RegExp(`\\b${v.icone}: '`)); assert.match(lire('banc/banc.css'), new RegExp(`\\.${v.id === 'grandes' ? 'etag main' : v.id} `)); }
});
test('ce qui part : le nouveau seulement, et une page feuilletée n’est pas nouvelle', () => {
    const a = (p) => ({ ...N.avisVide('ab', 1), ...p }); assert.equal(N.estNouveau(a({ verdict: 'garder' })), true); assert.equal(N.estNouveau(a({ vu: true, modifie: 9 })), false); assert.equal(N.estNouveau(a({ verdict: 'garder', change: 5, envoye: 7, modifie: 99 })), false, 'revue après l’envoi, sans rien écrire'); assert.equal(N.estNouveau(a({ change: 8, envoye: 7 })), true, 'vidée après l’envoi : il faut le dire');
    const vieux = { page: 1, verdict: 'revoir', etiquettes: [], remarque: '', dessins: {}, modifie: 3 }; assert.equal(N.estNouveau(vieux), true, 'un avis d’avant la 1.2 n’a jamais été marqué envoyé'); assert.equal(N.aUneRemarque(vieux), false); assert.match(N.ligneDe(livre(), vieux), /p\. 1/);
    const t = N.rapportDe(livre(), new Map([avis(2, { verdict: 'garder', change: 1, envoye: 5 }), avis(3, { change: 9, envoye: 5 })]), new Date(2026, 11, 30), true); assert.match(t, /SEULEMENT LE NOUVEAU depuis le dernier envoi : 1 page\n/); assert.doesNotMatch(t, /- p\. 2/); assert.match(t, /avis retiré/);
});
test('le calque, les épingles et la réponse se disent dans le rapport, et les traits se relisent au point près', () => {
    const [, a] = avis(4, { reponse: 'CHAMEAU', epingles: [{ k: 2, x: 2500, y: 7500, h: 1.5, etiquettes: ['À déplacer'], texte: 'plus haut' }], dessins: { claude: true, 'epingle-2': true } }), t = N.ligneDe(livre(), a); assert.match(t, /Sa réponse : CHAMEAU/); assert.match(t, /Épingle 2, à 25 % de la gauche et 50 % du haut : À déplacer « plus haut » \(écrite à la main/); assert.match(t, /annotée pour Claude/); assert.ok(N.aUneRemarque(a) && N.estALaMain(a));
    const T = [{ c: 'claude', e: 64, p: [10, 20, 13, 18, 400, 900] }, { c: 'noir', e: 26, p: [5, 5] }]; assert.deepEqual(N.desserrer(N.serrer(T)), T); const c = { banc: 1, mot: 'é' }, o = Buffer.from(N.pdfDImages([{ w: 2, h: 3, jpeg: new Uint8Array([1]) }], c)), l = o.toString('latin1'), m = l.match(/BancEssai 1\/Length (\d+)>>stream\n/); assert.deepEqual(JSON.parse(o.subarray(m.index + m[0].length, m.index + m[0].length + +m[1]).toString()), c);
    const x = Number(l.match(/startxref\n(\d+)/)[1]); assert.equal(l.slice(x, x + 4), 'xref'); assert.match(l, /\/BancTraits 6 0 R/); assert.match(l, /\n6 0 obj/);
});
test('la clé : de l’énigme à sa solution, et retour, même dans les livres de classe', async () => {
    const q = livre({ nom: 'en-quatrieme-A4-quatre-par-feuille-couleurs (1).pdf', pages: 144 }); assert.deepEqual([7, 66].map(n => N.solutionDe(q, n)), [67, 126]); assert.equal(N.estSolution(q, 66), false); assert.equal(N.estSolution(q, 67), true); assert.equal(N.enigmeDe(q, 70), 10); assert.equal(N.enigmeDe({ ...q, enigme: 33 }, 70), 33, 'sa dernière énigme d’abord');
    assert.equal(N.solutionDe(livre({ nom: 'en-quatrieme-A4-quatre-par-feuille-noir-et-blanc.pdf' }), 6), 66); assert.equal(N.solutionDe(livre({ nom: 'premiers-pas-A4-quatre-par-feuille-noir-et-blanc.pdf' }), 2), 17);
    const c = livre({ carte: { pages: new Map([[3, { sol: 9 }], [4, { sol: 9 }], [5, { sol: 10 }]]) } }); assert.equal(N.solutionDe(c, 5), 10); assert.equal(N.estSolution(c, 8), false); assert.equal(N.estSolution(c, 9), true); assert.equal(N.enigmeDe(c, 10), 5);
    const x = livre(); assert.equal(N.livreConnu(x), false); assert.equal(N.solutionDe(x, 2), 0, 'un livre inconnu : il cherche'); Object.assign(x, { vueSol: 10, sols: { 2: 9 } }); assert.equal(N.solutionDe(x, 2), 9); assert.equal(N.solutionDe(x, 3), 10); assert.equal(N.estSolution(x, 9), true); assert.equal(N.estSolution(x, 11), false);
    // Le nombre de feuilles vient des livres eux-mêmes : un chapitre de plus, et la clé tomberait à côté.
    const { TOMES } = await import('../tools/enigmes/mondes/couverture.mjs'); for (const [t, nom] of [[6, 'en-cinquieme'], [7, 'en-sixieme'], [8, 'en-quatrieme']]) { const l = livre({ nom: nom + '-A4-x-couleurs.pdf' }); assert.equal(N.solutionDe(l, 20) - 20, TOMES[t].chapitres.length * 3, nom); assert.equal(TOMES[t].fichier, nom); }
});
// Rémy : « pour de fil en aiguille ça ne va pas directement à la solution ». Ses copies HD n'ont pas de carte ; on y va par le nom et le nombre de pages. Les noms sont ceux de ses fichiers.
test('la clé connaît tous nos livres, même sans carte', async () => {
    const CARTES = [['1. De fil en aiguille HD.pdf', 132, 'fil'], ['de-fil-en-aiguille-a-photocopier.pdf', 125, 'fil-nb'], ['2. À demi-mot HD.pdf', 81, 'demi'], ['a-demi-mot-a-photocopier.pdf', 75, 'demi-nb'], ['10. Une page, un monde - Tome 1 HD.pdf', 80, 'mondes-t1'], ['10. Une page, un monde - Tome 2 HD.pdf', 80, 'mondes-t2'], ['11. Une page, un monde - Premiers voyages HD.pdf', 80, 'mondes-t3'], ['une-page-un-monde.pdf', 156, 'mondes'], ['une-page-un-monde-a-photocopier.pdf', 150, 'mondes-nb']];
    for (const [nom, pages, quoi] of CARTES) { const l = livre({ nom, pages }), c = await carteDuLivre(quoi); assert.ok(N.livreConnu(l), nom); for (const [p, , , , sol] of c.pages) assert.equal(N.solutionDe(l, p), sol, `${nom}, p. ${p}`); }
    // Relevé à l'œil sur ses PDF : [nom, pages, page d'énigme, page de solution…]. Le nom est tapé en accents décomposés une fois sur deux : un Mac les écrit ainsi.
    for (const [nom, pages, ...vu] of [['3. Cent énigmes muettes HD.pdf', 129, 3, 104, 102, 128], ['4. Les huit clés de Mamie Jo HD.pdf', 114, 5, 94, 14, 96, 16, 96, 91, 113], ['6. Le carnet du détective Lapatate HD.pdf', 44, 4, 34, 33, 43], ['7. Le livre aux 50 cadenas.pdf', 74, 5, 59, 53, 71, 54, 71], ['8a. 26 jeux en décor avec solutions.pdf', 40, 1, 28, 26, 40], ['8b. 50 énigmes muettes avec solutions.pdf', 78, 10, 56, 11, 59, 27, 67, 50, 78], ['8c. 50 énigmes pour enfants avec solutions.pdf', 69, 50, 69], ['8d. 50 pages à mot caché avec solutions.pdf', 68, 31, 62, 49, 68]])
        for (const n of [nom, nom.normalize('NFD')]) { const l = livre({ nom: n, pages }); for (let i = 0; i < vu.length; i += 2) assert.equal(N.solutionDe(l, vu[i]), vu[i + 1], `${nom}, p. ${vu[i]}`); }
    // « Les dix clés » : un fichier entier, ou les solutions dans un second.
    const { pageDe, pageSolution } = await import('../tools/enigmes/lieux/complet.mjs'), entier = livre({ nom: '5. Les dix clés de Mamie Jo.pdf', pages: 158 }); for (let L = 1; L <= 10; L++) for (let n = 1; n <= 10; n++) assert.equal(N.solutionDe(entier, pageDe({ n: L }, n)), pageSolution({ n: L }, n), `lieu ${L}, énigme ${n}`);
    const e = livre({ nom: 'Les dix clés de Mamie Jo - énigmes.pdf', pages: 111 }), s = livre({ nom: 'Les dix clés de Mamie Jo - solutions.pdf', pages: 60 }); assert.equal(N.livreDesSolutions(e, [e, s]), s); assert.equal(N.livreDesSolutions(e, [e]), undefined); assert.equal(N.livreDesSolutions(entier, []), null); assert.equal(N.solutionDe(e, 17), 10); assert.equal(N.estSolution(e, 111), false, 'aucune page de ce fichier n’est une solution');
    assert.equal(N.livreConnu(livre({ nom: 'Le livre de Paul.pdf', pages: 80 })), false); assert.equal(N.livreConnu(livre({ nom: 'De fil en aiguille.pdf', pages: 20 })), false, 'un extrait n’a pas la disposition du livre');
});

// Rémy : « permet d'écrire des commentaires globaux pour le livre ». Son avis est celui de la page 0 : en tête du rapport, jamais compté comme une page.
test('l’avis sur le livre entier vient en tête, et ne compte pas pour une page', () => {
    const l = livre(), avis = new Map([[0, { ...N.avisVide(l.id, 0), note: 4, remarque: 'Trop de texte.' }], [3, { ...N.avisVide(l.id, 3), verdict: 'garder' }]]), t = N.rapportDe(l, avis);
    assert.match(t, /SUR LE LIVRE ENTIER\n- Le livre entier · 4\/5\n {4}« Trop de texte\. »/); assert.ok(t.indexOf('LIVRE ENTIER') < t.indexOf('p. 3')); assert.doesNotMatch(t, /p\. 0|SANS DÉCISION/); assert.equal(N.bilan(l, avis).juges, 1);
    assert.equal(N.combien([...avis.values()]), '1 page et le livre entier'); assert.equal(N.combien([avis.get(0)]), 'le livre entier'); assert.equal(N.combien([]), '0 page');
});
