// LE STUDIO SCRATCH — cinq programmes à ouvrir, à lancer, à défaire.
//
// Un studio vide n'apprend rien à qui ne sait pas par où commencer. Chacun montre
// UNE idée : la boucle, la variable, la question, le bloc fabriqué, le jeu.

import { blocNeuf, lutinNeuf, neufId, projetNeuf } from './projet.js';

const b = (op, a = {}, c = {}, d, e) => { const x = blocNeuf(op, { a, c }); if (!Object.keys(x.a || {}).length) delete x.a; if (!Object.keys(x.c || {}).length) delete x.c; if (d) x.d = d; if (e) x.e = e; return x; };
const neuf = (id, nom, f) => { const p = projetNeuf(); p.nom = nom; p.exemple = id; p.lutins[0].scripts = []; f(p, p.lutins[0]); return p; };
const temoin = (p, id, x = 6, y = 6, mode = 'normal') => p.temoins.push({ cle: `variable|${id}|`, op: 'variable', c: { V: id }, qui: 'scene', x, y, mode, visible: true });
const v = (V) => b('variable', {}, { V });

export const EXEMPLES = [
    { id: 'rosace', nom: 'La rosace', projet: () => neuf('rosace', 'La rosace', (p, l) => {
        l.taille = 40;
        l.scripts = [{ x: 40, y: 40, blocs: [b('drapeau'), b('effacerTout'), b('allerXY', { X: 0, Y: 0 }), b('orienter', { N: 90 }), b('metTailleStylo', { N: 2 }), b('styloBas'),
            b('repeter', { N: 12 }, {}, [b('repeter', { N: 4 }, {}, [b('avancer', { N: 90 }), b('droite', { N: 90 })]), b('droite', { N: 30 }), b('ajStylo', { N: 8 }, { Q: 'couleur' })]), b('styloHaut')] }];
    }) },
    { id: 'table', nom: 'La table de multiplication', projet: () => neuf('table', 'La table de multiplication', (p, l) => {
        const a = neufId('v'), c = neufId('v'), s = neufId('v'); p.scene.vars = [{ id: a, nom: 'a', v: 0 }, { id: c, nom: 'b', v: 0 }, { id: s, nom: 'score', v: 0 }]; temoin(p, s);
        l.scripts = [{ x: 40, y: 40, blocs: [b('drapeau'), b('metVar', { N: 0 }, { V: s }), b('repeter', { N: 5 }, {}, [b('metVar', { N: b('hasard', { A: 2, B: 9 }) }, { V: a }), b('metVar', { N: b('hasard', { A: 2, B: 9 }) }, { V: c }),
            b('demander', { T: b('regrouper', { A: v(a), B: b('regrouper', { A: ' × ', B: b('regrouper', { A: v(c), B: ' ?' }) }) }) }),
            b('sinon', { C: b('egal', { A: b('reponse'), B: b('fois', { A: v(a), B: v(c) }) }) }, {}, [b('ajVar', { N: 1 }, { V: s }), b('direSec', { T: 'Bravo !', S: 1 })], [b('direSec', { T: b('regrouper', { A: 'Non, c\'est ', B: b('fois', { A: v(a), B: v(c) }) }), S: 2 })])]),
            b('dire', { T: b('regrouper', { A: 'Score : ', B: b('regrouper', { A: v(s), B: ' sur 5' }) }) })] }];
    }) },
    { id: 'polygones', nom: 'Un bloc « polygone »', projet: () => neuf('polygones', 'Un bloc « polygone »', (p, l) => {
        const id = neufId('p'); l.taille = 40; l.procs = { [id]: { m: [{ mot: 'polygone à' }, { p: 's', nom: 'n' }, { mot: 'côtés de' }, { p: 's', nom: 'longueur' }, { mot: 'pas' }], rapide: false } };
        const P = (V) => b('param', {}, { V }), appel = (n, k) => ({ id: neufId(), op: 'appel', proc: id, a: { P1: n, P3: k } });
        l.scripts = [{ x: 40, y: 60, blocs: [{ id: neufId(), op: 'definition', proc: id }, b('styloBas'), b('repeter', { N: P('n') }, {}, [b('avancer', { N: P('longueur') }), b('gauche', { N: b('divise', { A: 360, B: P('n') }) })]), b('styloHaut')] },
            { x: 40, y: 500, blocs: [b('drapeau'), b('effacerTout'), b('orienter', { N: 90 }), b('allerXY', { X: -190, Y: -40 }), appel(3, 90), b('allerXY', { X: -60, Y: -40 }), appel(5, 60), b('allerXY', { X: 90, Y: -60 }), appel(8, 50)] }];
    }) },
    { id: 'balle', nom: 'Le jeu de la balle', projet: () => neuf('balle', 'Le jeu de la balle', (p) => {
        const s = neufId('v'); p.scene.vars = [{ id: s, nom: 'score', v: 0 }]; temoin(p, s); p.scene.costumes = [{ nom: 'arrière-plan1', dessin: 'fond-prairie' }];
        const balle = lutinNeuf('Balle', 'balle', { y: 120 }), raq = lutinNeuf('Raquette', 'raquette', { y: -140, rot: 'non' }); p.lutins = [raq, balle];
        raq.scripts = [{ x: 40, y: 40, blocs: [b('drapeau'), b('indefiniment', {}, {}, [b('metX', { N: b('sourisX') })])] }];
        balle.scripts = [{ x: 40, y: 40, blocs: [b('drapeau'), b('metVar', { N: 0 }, { V: s }), b('allerXY', { X: 0, Y: 120 }), b('orienter', { N: 150 }), b('indefiniment', {}, {}, [b('avancer', { N: 8 }), b('rebondir'),
            b('si', { C: b('toucheObjet', { QUI: 'Raquette' }) }, {}, [b('ajVar', { N: 1 }, { V: s }), b('jouer', { S: 'pop' }), b('orienter', { N: b('hasard', { A: -50, B: 50 }) }), b('avancer', { N: 20 })]),
            b('si', { C: b('inferieur', { A: b('y'), B: -155 }) }, {}, [b('jouer', { S: 'perdu' }), b('direSec', { T: 'Perdu !', S: 2 }), b('stop', {}, { Q: 'tout' })])])] }];
    }) },
    { id: 'moyenne', nom: 'La moyenne d\'une liste', projet: () => neuf('moyenne', 'La moyenne d\'une liste', (p, l) => {
        const L = neufId('v'), i = neufId('v'), s = neufId('v'); p.scene.listes = [{ id: L, nom: 'notes', v: [] }]; p.scene.vars = [{ id: i, nom: 'i', v: 0 }, { id: s, nom: 'somme', v: 0 }];
        p.temoins.push({ cle: `liste|${L}|`, op: 'liste', c: { L }, qui: 'scene', x: 330, y: 8, mode: 'normal', visible: true }); temoin(p, s); l.x = -120; l.y = -60;
        l.scripts = [{ x: 40, y: 40, blocs: [b('drapeau'), b('videListe', {}, { L }), b('repeter', { N: 6 }, {}, [b('ajListe', { T: b('hasard', { A: 5, B: 20 }) }, { L }), b('attendre', { S: .3 })]), b('metVar', { N: 0 }, { V: s }), b('metVar', { N: 1 }, { V: i }),
            b('repeter', { N: b('longListe', {}, { L }) }, {}, [b('ajVar', { N: b('element', { N: v(i) }, { L }) }, { V: s }), b('ajVar', { N: 1 }, { V: i })]), b('dire', { T: b('regrouper', { A: 'Moyenne : ', B: b('divise', { A: v(s), B: b('longListe', {}, { L }) }) }) })] }];
    }) }
];
