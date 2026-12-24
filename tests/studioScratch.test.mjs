// LE STUDIO SCRATCH — trente programmes, joués par la machine sans écran.
//
// RÉMY : « presque comme le scratch d'origine et surtout qu'il n'y ait aucun
// bug ». Chaque épreuve est un programme qu'un élève écrit, et ce que Scratch en
// fait. L'heure est donnée par l'épreuve : une image vaut 33 millièmes.

import './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCS, PALETTE, FAMILLES, morceaux, estReponse, estChapeau, aUneBouche } from '../js/core/studio/blocs.js';
import { Machine, FAIT, REPOND, nombre, comparer, texte, montrerValeur } from '../js/core/studio/machine.js';
import { projetNeuf, lutinNeuf, blocNeuf, relire, parcourir, copier } from '../js/core/studio/projet.js';
import { pile, rendrePile, contour, mesure, hauteur } from '../js/core/studio/dessin.js';
import { EXEMPLES } from '../js/core/studio/exemples.js';
import { LUTINS, FONDS } from '../js/core/studio/costumes.js';
import { DESSINS } from '../js/core/motSecret/dessins.js';

const b = (op, a, c, d, e) => { const x = blocNeuf(op, { ...(a ? { a } : {}), ...(c ? { c } : {}) }); if (d) x.d = d; if (e) x.e = e; return x; };
const v = (V) => b('variable', null, { V }), D = () => b('drapeau');

/** Monte un projet, lance le drapeau, avance de `n` images au plus. */
function jouer(scripts, o = {}) {
    const p = projetNeuf(), l = p.lutins[0]; let t = 1e12;
    p.scene.vars = (o.vars || []).map(id => ({ id, nom: id, v: 0 })); p.scene.listes = (o.listes || []).map(id => ({ id, nom: id, v: [] }));
    if (o.avant) o.avant(p, l);
    l.scripts = scripts.map(blocs => ({ x: 0, y: 0, blocs }));
    const traits = [], des = o.des || [], hote = { maintenant: () => t, hasard: () => (des.length ? des.shift() : .5), ligne: (x, y, X, Y) => traits.push([x, y, X, Y].map(Math.round)), ...o.hote };
    const m = new Machine(p, hote), a = m.acteurs[1], avancer = (n = 1) => { for (let i = 0; i < n; i++) { m.image(); t += 33; } };
    if (!o.sansDrapeau) m.drapeau();
    let images = 0; while (m.tourne && images < (o.images ?? 400)) { avancer(); images++; }
    return { p, m, a, l, traits, images, avancer, V: (id) => m.scene.vars.get(id), L: (id) => m.scene.listes.get(id) };
}

// ── LA LISTE ─────────────────────────────────────────────────────────────────

test('CHAQUE BLOC DESSINÉ S\'EXÉCUTE, et rien ne s\'exécute qu\'on ne puisse poser', () => {
    for (const x of Object.values(BLOCS)) {
        assert.deepEqual(morceaux(x.texte).filter(k => k.case).map(k => k.case).sort(), Object.keys(x.args).sort(), `les cases de « ${x.texte} »`);
        if (estChapeau(x.op)) continue;
        assert.ok((estReponse(x.op) ? REPOND : FAIT)[x.op], `« ${x.texte} » ne fait rien`);
    }
    for (const k of [...Object.keys(FAIT), ...Object.keys(REPOND)]) assert.ok(BLOCS[k], `« ${k} » s'exécute, mais ne se pose pas`);
    assert.equal(Object.keys(BLOCS).length, 131);
    assert.equal(FAMILLES.length, 11);
    for (const [f] of FAMILLES) assert.ok(PALETTE[f].length || f === 'mesblocs', f);
    // LES TROIS DEMANDES DE RÉMY : les variables, et ce qui manquait d'abord.
    for (const op of ['metVar', 'ajVar', 'si', 'sinon', 'jusqua', 'attendreQue', 'indefiniment', 'demander', 'plus', 'egal', 'envoyer', 'cloner', 'ajListe', 'definition']) assert.ok(BLOCS[op], op);
});

// ── LES PROGRAMMES ───────────────────────────────────────────────────────────

test('UN CARRÉ, UNE ROSACE, UN COMPTEUR', () => {
    const r = jouer([[D(), b('styloBas'), b('repeter', { N: 4 }, null, [b('avancer', { N: 50 }), b('droite', { N: 90 })])]]);
    assert.deepEqual(r.traits.slice(1), [[0, 0, 50, 0], [50, 0, 50, -50], [50, -50, 0, -50], [0, -50, 0, 0]]);
    assert.deepEqual([Math.round(r.a.x), Math.round(r.a.y), r.a.dir], [0, 0, 90]);
    const c = jouer([[D(), b('repeter', { N: 1000 }, null, [b('ajVar', { N: 1 }, { V: 'n' })])]], { vars: ['n'] });
    assert.equal(c.V('n'), 1000); assert.ok(c.images < 5, `compter jusqu'à 1000 sans rien bouger est instantané (${c.images} images)`);
    const lent = jouer([[D(), b('repeter', { N: 10 }, null, [b('avancer', { N: 1 })])]]);
    assert.ok(lent.images >= 10, 'une boucle qui bouge se VOIT bouger : un tour par image');
});

test('« ALLER À » TRACE, stylo posé — comme dans Scratch', () => {
    const r = jouer([[D(), b('styloBas'), b('allerXY', { X: 40, Y: 30 }), b('styloHaut'), b('allerXY', { X: 0, Y: 0 })]]);
    assert.deepEqual(r.traits.slice(1), [[0, 0, 40, 30]]);
});

test('SI, SINON, JUSQU\'À, ATTENDRE JUSQU\'À', () => {
    const r = jouer([[D(), b('metVar', { N: 3 }, { V: 'n' }),
        b('sinon', { C: b('superieur', { A: v('n'), B: 2 }) }, null, [b('metVar', { N: 'grand' }, { V: 'r' })], [b('metVar', { N: 'petit' }, { V: 'r' })]),
        b('jusqua', { C: b('egal', { A: v('n'), B: 0 }) }, null, [b('ajVar', { N: -1 }, { V: 'n' })]), b('si', {}, null, [b('metVar', { N: 'jamais' }, { V: 'r' })])]], { vars: ['n', 'r'] });
    assert.equal(r.V('n'), 0); assert.equal(r.V('r'), 'grand', 'une condition vide est fausse');
    const w = jouer([[D(), b('attendreQue', { C: b('egal', { A: v('n'), B: 1 }) }), b('metVar', { N: 'vu' }, { V: 'r' })], [D(), b('attendre', { S: 1 }), b('metVar', { N: 1 }, { V: 'n' })]], { vars: ['n', 'r'] });
    assert.equal(w.V('r'), 'vu'); assert.ok(w.images >= 30 && w.images < 40, `une seconde fait trente images (${w.images})`);
});

test('INDÉFINIMENT S\'ARRÊTE AU STOP, et « stop tout » arrête tout', () => {
    const r = jouer([[D(), b('indefiniment', null, null, [b('avancer', { N: 1 })])], [D(), b('indefiniment', null, null, [])]], { images: 50 });
    assert.equal(r.m.fils.length, 2); r.m.arreter(); const x = r.a.x; r.avancer(5); assert.equal(r.a.x, x); assert.ok(!r.m.tourne);
    const s = jouer([[D(), b('indefiniment', null, null, [b('ajVar', { N: 1 }, { V: 'n' }), b('si', { C: b('egal', { A: v('n'), B: 7 }) }, null, [b('stop', null, { Q: 'tout' })])])], [D(), b('indefiniment', null, null, [b('attendre', { S: 1 })])]], { vars: ['n'] });
    assert.equal(s.V('n'), 7); assert.ok(!s.m.tourne);
    const a = jouer([[D(), b('attendre', { S: .5 }), b('stop', null, { Q: 'autres' }), b('metVar', { N: 'fin' }, { V: 'r' })], [D(), b('indefiniment', null, null, [b('avancer', { N: 1 })])]], { vars: ['r'] });
    assert.equal(a.V('r'), 'fin'); assert.ok(!a.m.tourne, '« autres scripts » laisse vivre le sien');
});

test('LE DRAPEAU RELANCE : un programme lancé deux fois n\'en fait pas deux', () => {
    const r = jouer([[D(), b('indefiniment', null, null, [b('avancer', { N: 1 })])]], { images: 5 });
    r.m.drapeau(); assert.equal(r.m.fils.length, 1);
});

test('LES MESSAGES : à tous, et attendre la fin de ceux qui répondent', () => {
    const r = jouer([[D(), b('envoyerAttendre', { M: 'Go' }), b('ajListe', { T: 'après' }, { L: 'l' })], [b('recevoir', null, { M: 'go' }), b('attendre', { S: .3 }), b('ajListe', { T: 'réponse' }, { L: 'l' })]], { listes: ['l'] });
    assert.deepEqual(r.L('l'), ['réponse', 'après']);
    const s = jouer([[D(), b('envoyer', { M: 'go' }), b('ajListe', { T: 'tout de suite' }, { L: 'l' })], [b('recevoir', null, { M: 'go' }), b('ajListe', { T: 'reçu' }, { L: 'l' })]], { listes: ['l'] });
    assert.deepEqual(s.L('l'), ['tout de suite', 'reçu']);
});

test('LES CLONES : ils naissent, ils ont leurs variables, ils s\'en vont, ils ne dépassent pas trois cents', () => {
    const r = jouer([[D(), b('repeter', { N: 3 }, null, [b('ajVar', { N: 1 }, { V: 'moi' }), b('cloner')])], [b('quandClone'), b('ajListe', { T: v('moi') }, { L: 'l' }), b('avancer', { N: 5 }), b('supprimerClone'), b('ajListe', { T: 'jamais' }, { L: 'l' })]],
        { listes: ['l'], avant: (p, l) => { l.vars = [{ id: 'moi', nom: 'moi', v: 0 }]; } });
    assert.deepEqual(r.L('l'), [1, 2, 3]); assert.equal(r.m.acteurs.length, 2); assert.equal(r.a.x, 0, 'l\'original n\'a pas bougé');
    const n = jouer([[D(), b('repeter', { N: 400 }, null, [b('cloner')])], [b('quandClone'), b('indefiniment', null, null, [])]], { images: 420 });
    assert.equal(n.m.acteurs.filter(a => a.clone).length, 300); n.m.drapeau(); assert.equal(n.m.acteurs.filter(a => a.clone).length, 0, 'le drapeau les retire');
});

test('DEMANDER ET ATTENDRE : le programme s\'arrête à la question, deux questions font la queue', () => {
    const posees = []; let rendre = null;
    const r = jouer([[D(), b('demander', { T: 'Ton nom ?' }), b('dire', { T: b('regrouper', { A: 'Bonjour ', B: b('reponse') }) })], [D(), b('demander', { T: 'Et toi ?' }), b('metVar', { N: b('reponse') }, { V: 'r' })]],
        { vars: ['r'], images: 20, hote: { demander: (t, f) => { posees.push(t); rendre = f; } } });
    assert.equal(posees.length, 1); assert.equal(r.a.bulle.texte, 'Ton nom ?', 'un lutin visible pose sa question en bulle');
    rendre('Léa'); r.avancer(3); assert.equal(posees.length, 2); rendre('Sam'); r.avancer(3);
    assert.equal(r.V('r'), 'Sam'); assert.ok(!r.m.tourne);
});

test('LES LISTES : ajouter, insérer, remplacer, supprimer, chercher — et les places qui n\'existent pas', () => {
    const L = { L: 'l' }, r = jouer([[D(), b('videListe', null, L), ...['a', 'b', 'c'].map(T => b('ajListe', { T }, L)), b('insListe', { T: 'z', N: 1 }, L), b('remListe', { N: 2, T: 'A' }, L), b('supListe', { N: 9 }, L), b('supListe', { N: 'dernier' }, L), b('insListe', { T: 'fin', N: 'dernier' }, L),
        b('metVar', { N: b('position', { T: 'B' }, L) }, { V: 'p' }), b('metVar', { N: b('element', { N: 99 }, L) }, { V: 'e' }), b('metVar', { N: b('longListe', null, L) }, { V: 'n' })]], { listes: ['l'], vars: ['p', 'e', 'n'] });
    assert.deepEqual(r.L('l'), ['z', 'A', 'b', 'fin']); assert.equal(r.V('p'), 3, 'sans regarder les majuscules'); assert.equal(r.V('e'), ''); assert.equal(r.V('n'), 4);
    assert.equal(REPOND.contListe(r.m, { qui: r.a }, b('contListe', { T: 'fin' }, L)), true);
});

test('MES BLOCS : des paramètres, un bloc qui s\'appelle lui-même, « stop ce script » qui n\'arrête que lui', () => {
    const procs = { f: { m: [{ mot: 'compte' }, { p: 's', nom: 'n' }], rapide: false } }, P = () => b('param', null, { V: 'n' }), appel = (x) => ({ id: 'a' + Math.random(), op: 'appel', proc: 'f', a: { P1: x } });
    const r = jouer([[{ id: 'def', op: 'definition', proc: 'f' }, b('si', { C: b('egal', { A: P(), B: 0 }) }, null, [b('stop', null, { Q: 'script' })]), b('ajListe', { T: P() }, { L: 'l' }), appel(b('moins', { A: P(), B: 1 })), b('ajListe', { T: P() }, { L: 'l' })], [D(), appel(3), b('ajListe', { T: 'suite' }, { L: 'l' })]], { listes: ['l'], avant: (p, l) => { l.procs = procs; } });
    assert.deepEqual(r.L('l'), [3, 2, 1, 1, 2, 3, 'suite'], 'chaque appel garde SON n');
    let dit = null;
    const inf = jouer([[{ id: 'def', op: 'definition', proc: 'f' }, appel(P()), b('droite')], [D(), appel(1)]], { images: 30, avant: (p, l) => { l.procs = { f: { ...procs.f, rapide: true } }; }, hote: { erreur: (e) => { dit = e; } } });
    assert.ok(dit instanceof RangeError && !inf.m.tourne, 'un appel sans fin s\'arrête et le dit, au lieu de geler la page');
});

test('UN BLOC QUI SE RAPPELLE EN DERNIER est une boucle : elle ne s\'arrête pas toute seule', () => {
    const procs = { f: { m: [{ mot: 'jouer' }, { p: 's', nom: 'n' }], rapide: false } }, appel = (x) => ({ id: 'a' + Math.random(), op: 'appel', proc: 'f', a: { P1: x } });
    const r = jouer([[{ id: 'def', op: 'definition', proc: 'f' }, b('metVar', { N: b('param', null, { V: 'n' }) }, { V: 'v' }), b('si', { C: b('egal', { A: v('v'), B: 5000 }) }, null, [b('stop', null, { Q: 'script' })]), appel(b('plus', { A: b('param', null, { V: 'n' }), B: 1 }))], [D(), appel(1), b('ajVar', { N: .5 }, { V: 'v' })]], { vars: ['v'], avant: (p, l) => { l.procs = procs; }, hote: { erreur: (e) => { throw e; } } });
    assert.equal(r.V('v'), 5000.5, 'cinq mille rappels, puis la suite du programme');
});

test('SANS RAFRAÎCHISSEMENT : cent pas en une image', () => {
    const def = (rapide) => jouer([[{ id: 'def', op: 'definition', proc: 'f' }, b('repeter', { N: 100 }, null, [b('avancer', { N: 1 })])], [D(), { id: 'x', op: 'appel', proc: 'f', a: {} }]], { avant: (p, l) => { l.procs = { f: { m: [{ mot: 'file' }], rapide } }; } });
    assert.ok(def(true).images <= 3); assert.ok(def(false).images >= 100);
});

test('BOUGER : glisser en une seconde, rebondir, s\'orienter vers, ne jamais sortir tout à fait', () => {
    const g = jouer([[D(), b('glisserXY', { S: 1, X: 100, Y: 0 })]], { images: 15 }); assert.ok(g.a.x > 35 && g.a.x < 60, `à la moitié du temps, la moitié du chemin (${g.a.x})`); g.avancer(20); assert.equal(g.a.x, 100);
    const bornes = (a) => ({ g: a.x - 20, d: a.x + 20, h: a.y + 20, b: a.y - 20 });
    const r = jouer([[D(), b('allerXY', { X: 215, Y: 0 }), b('orienter', { N: 90 }), b('avancer', { N: 10 }), b('rebondir')]], { hote: { bornes } }); assert.equal(r.a.dir, -90); assert.equal(r.a.x, 220);
    const f = jouer([[D(), b('allerXY', { X: 9999, Y: 0 })]], { hote: { bornes } }); assert.ok(f.a.x < 260 && f.a.x > 220, `il en reste un bout à l'écran (${f.a.x})`);
    const o = jouer([[D(), b('orienterVers', { QUI: 'Balle' })]], { avant: (p) => p.lutins.push(lutinNeuf('Balle', 'balle', { x: 0, y: -50 })) }); assert.equal(o.a.dir, 180);
});

test('L\'APPARENCE : une bulle qui s\'en va, un costume qui suit, un décor qui prévient, les plans', () => {
    const d = jouer([[D(), b('direSec', { T: 'Salut', S: .5 })]], { images: 5 }); assert.equal(d.a.bulle.texte, 'Salut'); d.avancer(20); assert.equal(d.a.bulle, null);
    const c = jouer([[D(), b('costumeSuivant'), b('costumeSuivant'), b('costumeSuivant')]]); assert.equal(c.a.costume, 1, 'deux costumes : on tourne en rond');
    const f = jouer([[D(), b('fond', { F: 'nuit' })], [b('quandFond', null, { F: 'nuit' }), b('metVar', { N: 'vu' }, { V: 'r' })]], { vars: ['r'], avant: (p) => p.scene.costumes.push({ nom: 'nuit', dessin: 'fond-nuit' }) }); assert.equal(f.V('r'), 'vu'); assert.equal(f.m.scene.costume, 1);
    const l = jouer([[D(), b('plan', null, { P: 'avant' })]], { avant: (p) => p.lutins.push(lutinNeuf('Balle')) }); assert.equal(l.m.acteurs.at(-1).nom, 'Chat');
});

test('LE CHRONOMÈTRE ET LES TOUCHES LANCENT DES SCRIPTS, une fois chacun', () => {
    const r = jouer([[b('quandPlus', { N: .5 }, { Q: 'chrono' }), b('ajVar', { N: 1 }, { V: 'n' })], [b('quandTouche', null, { T: 'espace' }), b('ajVar', { N: 10 }, { V: 'n' })]], { vars: ['n'], images: 1 });
    r.avancer(60); assert.equal(r.V('n'), 1, 'au passage de 0,5 s, pas à chaque image'); r.m.touche('espace'); r.m.touche('haut'); r.avancer(2); assert.equal(r.V('n'), 11);
});

// ── LES VALEURS ──────────────────────────────────────────────────────────────

test('LES NOMBRES : la virgule compte, 0,1 + 0,2 fait 0,3, et un mot vaut 0', () => {
    assert.equal(nombre('2,5'), 2.5); assert.equal(nombre('douze'), 0); assert.equal(nombre(''), 0); assert.equal(nombre(true), 1);
    assert.equal(comparer('10', 9), 1, 'en nombres, pas en mots'); assert.equal(comparer('Pomme', 'pomme'), 0); assert.equal(comparer('', 0) !== 0, true, 'vide n\'est pas zéro');
    const m = jouer([], { sansDrapeau: true }), val = (x) => m.m.val({ qui: m.a, params: null }, x);
    assert.equal(val(b('plus', { A: .1, B: .2 })), .3); assert.equal(val(b('modulo', { A: -7, B: 3 })), 2); assert.equal(val(b('divise', { A: 1, B: 0 })), Infinity); assert.equal(val(b('fonction', { N: 60 }, { F: 'cos' })), .5);
    assert.equal(val(b('lettre', { N: 2, T: 'été' })), 't'); assert.equal(val(b('longueur', { T: 'été' })), 3); assert.equal(val(b('contient', { A: 'Pomme', B: 'OM' })), true);
    assert.equal(val(b('regrouper', { A: 'il reste ', B: b('divise', { A: 1, B: 4 }) })), 'il reste 0,25'); assert.equal(montrerValeur(1 / 3), '0,33'); assert.equal(texte(-0), '0');
    assert.equal(val(b('et', { A: b('egal', { A: 1, B: 1 }) })), false, 'une case vide est fausse');
});

test('LE HASARD : entier entre deux entiers, bornes comprises ; à virgule s\'il y en a une', () => {
    const tire = (A, B, h) => { const m = jouer([], { sansDrapeau: true, hote: { hasard: () => h } }); return m.m.val({ qui: m.a }, b('hasard', { A, B })); };
    assert.equal(tire(1, 6, 0), 1); assert.equal(tire(1, 6, .999), 6); assert.equal(tire(6, 1, .999), 6); assert.equal(tire(1, '1,5', .5), 1.25);
});

test('TOUS LES BLOCS, UN PAR UN : aucun ne jette, sur un lutin comme sur la scène', () => {
    for (const x of Object.values(BLOCS)) {
        if (['definition', 'appel'].includes(x.op)) continue;
        const bloc = blocNeuf(x.op), blocs = estChapeau(x.op) ? [bloc] : estReponse(x.op) ? [D(), x.forme === 'hexa' ? b('si', { C: bloc }, null, []) : b('dire', { T: bloc })] : [D(), bloc];
        const erreurs = [], r = jouer([blocs], { images: 4, listes: ['l'], hote: { erreur: (e) => erreurs.push(e) } });
        assert.deepEqual(erreurs.map(String), [], x.texte);
        const s = jouer([], { sansDrapeau: true, hote: { erreur: (e) => erreurs.push(e) } }); s.p.scene.scripts = [{ x: 0, y: 0, blocs: copier(blocs) }]; s.m.drapeau(); s.avancer(3);
        assert.deepEqual(erreurs.map(String), [], `${x.texte} (scène)`); assert.ok(r);
    }
});

// ── LE PROJET ────────────────────────────────────────────────────────────────

test('ENREGISTRER PUIS ROUVRIR rend le même programme ; un bloc inconnu s\'en va seul', () => {
    for (const E of EXEMPLES) {
        const p = E.projet(), r = relire(JSON.stringify(p)); assert.equal(r.perdus, 0, E.nom);
        const plat = (q) => q.lutins.map(l => l.scripts.map(s => [...parcourir(s.blocs)].map(x => [x.op, x.c || {}, Object.values(x.a || {}).map(y => (y && y.op) || y)])));
        assert.deepEqual(JSON.parse(JSON.stringify(plat(r.projet))), JSON.parse(JSON.stringify(plat(p))), E.nom);
    }
    const p = projetNeuf(); p.lutins[0].scripts = [{ x: 0, y: 0, blocs: [D(), { id: 'x', op: 'inventé' }, b('avancer', { N: { id: 'y', op: 'faux' } })] }];
    const r = relire(JSON.stringify(p)); assert.equal(r.perdus, 2); assert.deepEqual(r.projet.lutins[0].scripts[0].blocs.map(x => x.op), ['drapeau', 'avancer']); assert.equal(r.projet.lutins[0].scripts[0].blocs[1].a.N, 10);
    assert.equal(relire('{'), null); assert.equal(relire('{"v":99}'), null); assert.equal(relire('[]'), null);
});

test('LES CINQ EXEMPLES TOURNENT, sans erreur, et la table se gagne', () => {
    for (const E of EXEMPLES) {
        const p = E.projet(), erreurs = []; let t = 1e12, k = 0;
        const m = new Machine(p, { maintenant: () => t, erreur: (e) => erreurs.push(e), demander: (q, f) => { const [x, y] = m.acteurs[1].bulle.texte.match(/\d+/g).map(Number); f(String(x * y)); } });
        m.drapeau(); while (m.tourne && k++ < 700) { m.image(); t += 33; }
        assert.deepEqual(erreurs, [], E.nom); if (E.id === 'table') assert.equal(m.acteurs[1].bulle.texte, 'Score : 5 sur 5');
        if (E.id === 'polygones') assert.ok(Math.hypot(m.acteurs[1].x - 90, m.acteurs[1].y + 60) < .01, 'l\'octogone se referme');
    }
});

test('LES LUTINS ET LES DÉCORS EXISTENT', () => {
    const maison = new Set(['chat', 'balle', 'balle-bleue', 'carre', 'raquette', 'fleche', 'crayon', 'coeur']);
    for (const l of LUTINS) assert.ok(maison.has(l) || DESSINS[l], `lutin « ${l} »`);
    assert.ok(LUTINS.length > 70 && new Set(LUTINS).size === LUTINS.length); assert.ok(FONDS['fond-repere']);
});

// ── LE DESSIN : « bien serrer les blocs » ────────────────────────────────────

const ctx = (o = {}) => ({ objet: { procs: {} }, mesurer: (t) => String(t).length * 8, nomDe: (m, x) => String(x), boites: new Map(), sites: [], ...o });

test('L\'ÉCART ENTRE DEUX BLOCS EST NUL, en pile, dans une bouche, après une boucle', () => {
    const l = [D(), b('avancer', { N: b('plus', { A: b('x'), B: 3 }) }), b('repeter', { N: 3 }, null, [b('droite'), b('gauche')]), b('sinon', { C: b('et', { A: b('egal') }) }, null, [b('avancer')], [b('droite')]), b('avancer')], c = ctx();
    rendrePile(pile(l, c), 10, 20, 10, 20, c, l);
    const B = (x) => c.boites.get(x.id); let y = 20;
    for (const x of l) { assert.equal(B(x).x, 10); assert.equal(B(x).y, y, BLOCS[x.op].texte); y += B(x).h; }
    assert.equal(B(l[2].d[0]).x, 26, 'la bouche rentre de 16'); assert.equal(B(l[2].d[0]).y, B(l[2]).y + 48); assert.equal(B(l[2].d[1]).y, B(l[2].d[0]).y + 48);
    assert.equal(B(l[3].e[0]).y, B(l[3].d[0]).y + 48 + 32, 'entre « alors » et « sinon », une barre de 32'); assert.equal(B(l[3].e[0]).x, 26);
    assert.ok(B(l[1]).h > 48, 'un bloc grandit avec ce qu\'il porte');
});

test('L\'OMBRE PREND LA PLACE DU BLOC, et un « répéter » vide enveloppe la suite', () => {
    const l = [D(), b('avancer'), b('droite')], tenu = b('repeter', null, null, []), h = (a) => hauteur(pile(l, ctx({ apercu: a })));
    const nu = h(null); assert.equal(h({ liste: l, index: 1, bloc: b('gauche') }), nu + 48);
    assert.equal(h({ liste: l, index: 1, bloc: tenu, enveloppe: true }), nu + 48 + 32, 'la barre du haut, celle du bas : les deux blocs sont dedans');
    assert.equal(h({ liste: l, index: 3, bloc: tenu, enveloppe: false }), nu + 48 + 24 + 32);
});

test('SOUS UN BLOC QUI FINIT, la boucle ne se creuse pas : on y voyait le fond', () => {
    const creux = (x) => (contour(mesure(x, ctx())).match(/c2 0 3 1 4 2l4 4/g) || []).length, d = (...l) => b('repeter', null, null, l), i = (...l) => b('indefiniment', null, null, l);
    assert.equal(creux(d()), 2, 'vide, une bouche attend un bloc : son creux et celui du haut'); assert.equal(creux(d(b('avancer'))), 2, 'un bloc ordinaire a une bosse qui remplit le creux');
    assert.equal(creux(d(i())), 1, '« répéter indéfiniment » n\'a pas de bosse'); assert.equal(creux(d(b('avancer'), b('stop'))), 1, '« stop tout » non plus'); assert.equal(creux(i(i())), 1);
    assert.equal(creux(b('sinon', null, null, [i()], [b('avancer')])), 2, 'chaque bouche de « si … sinon » pour elle-même'); assert.equal(creux(b('sinon', null, null, [i()], [i()])), 1);
});

test('AUCUN CONTOUR N\'EST TROUÉ, à aucune taille', () => {
    for (const x of Object.values(BLOCS)) { if (['definition', 'appel'].includes(x.op)) continue; const n = mesure(blocNeuf(x.op), ctx()); assert.doesNotMatch(contour(n), /NaN|undefined|Infinity/, x.texte); assert.ok(n.w >= 48 && n.h >= 40); if (aUneBouche(x.op)) assert.ok(n.h >= 104); }
});
